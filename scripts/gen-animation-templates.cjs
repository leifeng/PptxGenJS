/**
 * scripts/gen-animation-templates.cjs —— 从 WPS/Office 动画语料切出占位符化动画模板。
 *
 * 输入：`specs/wps-office-animation/动画XML配置/` 下 104 个 `slideNNN_<动画键>_<方向>.xml`
 * （每个文件是一页真实的 `p:timing` 片段 + 注释头，只读）。输出：`src/animations/*.ts`
 * 四个类别模块 + `src/animations/MANIFEST.json`。
 *
 * 与旧版（样本 `动画示例.xml` + 派生/手写三来源）的区别：
 *   1. 模板主键是实例键（`entrance_fade`），不再是 preset 三元组 `entr:10:0`；
 *      三元组降级为模板属性（presetId / presetClass / presetSubtype 仍然保留）。
 *   2. 分表按 `presetClass`，不看键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass
 *      是 `emph`，它们落在 emphasis.ts（文档 §7.2 的口径）。
 *   3. 一个键可以承载多页：第 64 / 65 页共用 `emphasis_grow_shrink_grow_vertical`，
 *      生成器按模板体去重，两页合并成一条模板（slides: [64, 65] 记在 MANIFEST 里）。
 *   4. 只有一条来源（语料），派生件与手写件不再参与，`source` 恒为 `corpus`。
 *
 * 几条硬规矩（沿用 02-01）：
 *   1. 只读语料，绝不写回。
 *   2. 不引入 XML 解析器 —— 按标签偏移扫描切分；属性顺序、实体写法、自闭合形式原样保留。
 *   3. 只改属性「值」，不改属性「顺序」。
 *   4. 输出确定性：同样的输入永远得到同样的字节，`--check` 才能当闸门用。
 *
 * 用法：
 *   node scripts/gen-animation-templates.cjs            写入 src/animations/*
 *   node scripts/gen-animation-templates.cjs --check    只比对，不写盘
 *
 * 旗标白名单：除 `--check` 外的任何参数都会被拒绝（退出码 2），不会落进写盘分支。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const { REPO_ROOT, ANIMATIONS_DIR, WPS_CORPUS_DIR, listCorpusFiles } = require('./paths.cjs');
const { assertTemplate, assertAllTemplates } = require('./assert-animation-templates.cjs');

/** 全脚本统一的错误前缀（D-06）：`ERROR: <source>() error: <reason>`。 */
const ERROR_PREFIX = 'ERROR: gen-animation-templates.cjs() error: ';

/**
 * 生成物「同一次生成运行」的批次窗口（毫秒）—— **只用于告警，不再拦闸门**。
 *
 * 5 个生成文件最好来自同一次生成运行 —— 它们的 mtime 落在同一个窗口里。
 * 窗口取 2 秒：一次 git checkout 或一次生成运行写完这 5 个文件远快于此，
 * 而任何「把某一个生成文件的 mtime 改到过去」的手工动作都会立刻越界。
 *
 * 但 mtime 是**启发式**：一个内容完全正确的工作区（分几次 checkout 得到的生成物、
 * 被复制过的语料目录）也会越界，把它当硬闸门就是把「批次不一致」误报成
 * 「--check 写了盘」（REVIEW WR-11）。所以它现在只产出警告；
 * 「--check 是否写盘」由内容哈希（SHA-256）独立判定。
 */
const GENERATED_BATCH_WINDOW_MS = 2000;

/**
 * 占位符字面量 —— 库内共 9 个名字（D3-27 / D3-31 修订 D3-17 的 6 个）。
 *
 * 两个段占位符记的是**形态名**（`__DUR_n__` / `__DELAY_n__`）：库内实际出现的
 * 是带段号的具体名字（`__DUR_0__` / `__DUR_1__` …），由 segmentDurPlaceholder()
 * 与 segmentDelayPlaceholder() 按段号拼出来。
 */
const PLACEHOLDER = {
  id: '__ID__',
  spid: '__SPID__',
  grpId: '__GRPID__',
  nodeType: '__NODETYPE__',
  dur: '__DUR__',
  delay: '__DELAY__',
  durSegment: '__DUR_n__',
  delaySegment: '__DELAY_n__',
  hiddenDelay: '__HIDEDELAY__',
};

/**
 * 第 n 段的时长占位符（`__DUR_0__` / `__DUR_1__` …）。
 *
 * @param {number} index 段号（0 起）
 * @returns {string} 占位符名字
 */
function segmentDurPlaceholder(index) {
  return PLACEHOLDER.durSegment.replace('_n_', '_' + index + '_');
}

/**
 * 第 n 段的起始延时占位符（`__DELAY_0__` / `__DELAY_1__` …）。
 *
 * @param {number} index 段号（0 起）
 * @returns {string} 占位符名字
 */
function segmentDelayPlaceholder(index) {
  return PLACEHOLDER.delaySegment.replace('_n_', '_' + index + '_');
}

/**
 * D3-26 锁定的三个 defaultDuration（毫秒）。
 *
 * 这三个模板的 defaultDuration **不取链长**，取 D3-26 点名的字面值：
 * entrance_bounce = 1822 / emphasis_teeter = 560 / entrance_appear = 1。
 * 其余 100 条模板的 defaultDuration 等于自己的 chainLength（跨度口径下 100/100 成立）。
 *
 * 两个值并存、互不覆盖：chainLength（2000 / 700 / 0）是引擎的缩放除数与审计字段，
 * defaultDuration（1822 / 560 / 1）是权威的默认时长（D3-16 的错误建议值取它）。
 */
const D3_26_DEFAULT_DURATIONS = {
  entrance_bounce: 1822,
  emphasis_teeter: 560,
  entrance_appear: 1,
};

/**
 * 行为节点（真正产生动画效果的那些节点）。
 *
 * `p:set` 不在其中：OQ-08 规定 `<p:set>` 节点的 `dur="1"` 保持字面值，
 * 只有行为节点的时长才占位符化。
 */
const BEHAVIOUR_TAGS = [
  'animEffect',
  'animScale',
  'animMotion',
  'animClr',
  'animRot',
  'anim',
  'set',
];

/**
 * 会被发射的模板类别 —— 分表依据是 presetClass，不是键名前缀。
 */
const TEMPLATE_CLASSES = [
  { presetClass: 'entr', exportName: 'entranceTemplates', fileName: 'entrance.ts', label: '入场' },
  { presetClass: 'emph', exportName: 'emphasisTemplates', fileName: 'emphasis.ts', label: '强调' },
  { presetClass: 'exit', exportName: 'exitTemplates', fileName: 'exit.ts', label: '退场' },
  { presetClass: 'path', exportName: 'pathTemplates', fileName: 'path.ts', label: '路径' },
];

/**
 * 全库条数（语料重建锁定）：
 *   entr 56 + emph 22 + exit 24 + path 1 = 103。
 *
 * emph 是 22 而不是 23 —— 第 64 / 65 页共用同一个键与同一个模板体。
 * 这是一条自校验：生成器发射出去的库必须正好是这些数，不多不少。
 */
const LIBRARY_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };
const EXPECTED_LIBRARY_TOTAL = 103;

/**
 * D-35 补齐名单：语料里内层 `<p:cTn>` **不带** `grpId` 的那 8 条模板。
 *
 * WPS 导出这 8 页时省略了内层 `cTn@grpId`（语料头里写 `grpId=None`），
 * 但库内每个效果段都会写一条 `<p:bldP spid grpId="N" animBg="1"/>` ——
 * 行为节点缺 grpId 时，R2 的「grpId ↔ bldLst 双向覆盖」在写盘闸门上直接翻红
 * （真实案例：`exit_fade` 让 `write()` 抛「第 N 页动画静态校验失败」）。
 *
 * 真实 PowerPoint 写出的内层 `<p:cTn>` 是**带** grpId 的（clickEffect=grpId 0 /
 * withEffect=grpId 1），所以这里给这 8 条补上 `grpId="__GRPID__"` 占位符，
 * 由引擎按效果段回填。改的是**生成器**这一层（唯一真相源），
 * `src/animations/*.ts` 仍然只由本脚本产出，绝不手改。
 *
 * 键名 = 语料头里的「动画键」（实例键，103 个键唯一）。
 */
const GRP_ID_INJECTION_KEYS = [
  'entrance_bounce', // entr:26:0
  'entrance_fadedswivel', // entr:45:0
  'entrance_descend', // entr:47:0
  'exit_fade', // exit:10:0
  'exit_wipe_top', // exit:22:1
  'exit_wipe_right', // exit:22:2
  'exit_wipe_bottom', // exit:22:4
  'exit_wipe_left', // exit:22:8
];

/**
 * grpId 的划分（计数真相源，D-07 —— 数字只住在生成器里）：
 *   95 条语料自带 + 8 条注入 = 103 条模板。
 *
 * 104 页语料里 96 页的内层 `<p:cTn>` 自带 grpId，其中两页共用同一个键
 * （emphasis_grow_shrink_grow_vertical），按**键**算是 95 条；剩下 8 页缺
 * grpId，对应 8 个键 —— 正是 GRP_ID_INJECTION_KEYS。
 */
const EXPECTED_GRP_ID_CORPUS_NATIVE = 95;
const EXPECTED_GRP_ID_INJECTED = 8;

/** 语料自身的条数（页 / 唯一键 / 唯一模板体）。 */
const EXPECTED_CORPUS_PAGES = 104;
const EXPECTED_CORPUS_KEYS = 103;
const EXPECTED_CORPUS_BODIES = 103;

/** 语料文件的名字前缀 —— `slideNNN_<键>.xml`。 */
const CORPUS_NAME_RE = /^slide(\d{3})_([A-Za-z0-9_-]+)\.xml$/;

/**
 * 读入全部语料文件。
 *
 * @returns {Array<{name:string,text:string}>} 文件列表（按文件名升序）
 */
function readCorpus() {
  const names = listCorpusFiles();
  if (names.length !== EXPECTED_CORPUS_PAGES) {
    throw new Error(
      `${ERROR_PREFIX}the corpus holds ${names.length} slide files ` +
        `(expected ${EXPECTED_CORPUS_PAGES}) in ${WPS_CORPUS_DIR}`
    );
  }
  return names.map((absolute) => ({
    name: path.basename(absolute),
    text: fs.readFileSync(absolute, 'utf8'),
  }));
}

/**
 * 解析语料文件的注释头。
 *
 * @param {string} text 文件全文
 * @param {string} name 文件名（报错用）
 * @returns {{page:number,key:string,presetId:number,presetClass:string,presetSubtype:number,behaviour:string}} 头部元数据
 */
function parseHeader(text, name) {
  const page = text.match(/页码:\s*(\d+)/);
  const key = text.match(/动画键:\s*([A-Za-z0-9_-]+)/);
  const triplet = text.match(/presetID=(\d+)\s+presetClass=([a-z]+)\s+presetSubtype=(\d+)/);
  const behaviour = text.match(/行为节点:\s*([^>]*?)-->/);
  if (!page || !key || !triplet) {
    throw new Error(
      `${ERROR_PREFIX}${name} header does not carry a page, an animation key and a preset triplet`
    );
  }
  const named = CORPUS_NAME_RE.exec(name);
  if (named && named[2] !== key[1]) {
    throw new Error(`${ERROR_PREFIX}${name} header key "${key[1]}" disagrees with the file name`);
  }
  return {
    page: Number(page[1]),
    key: key[1],
    presetId: Number(triplet[1]),
    presetClass: triplet[2],
    presetSubtype: Number(triplet[3]),
    behaviour: behaviour ? behaviour[1].trim() : '',
  };
}

/**
 * 定位 mainSeq 下 `childTnLst` 的起点。
 *
 * 语料里 `<p:seq>` 带属性（`<p:seq concurrent="1" nextAc="seek">`），
 * 所以不能拿 `<p:seq>` 做字面匹配，改用 `nodeType="mainSeq"` 定位。
 *
 * @param {string} xml 语料全文
 * @param {string} name 文件名（报错用）
 * @returns {number} `<p:childTnLst>` 之后的下标
 */
function findMainSequenceStart(xml, name) {
  const mainSeq = xml.indexOf('nodeType="mainSeq"');
  if (mainSeq === -1) {
    throw new Error(`${ERROR_PREFIX}no mainSeq found in ${name}`);
  }
  const open = xml.indexOf('<p:childTnLst>', mainSeq);
  if (open === -1) {
    throw new Error(`${ERROR_PREFIX}mainSeq has no <p:childTnLst> in ${name}`);
  }
  return open + '<p:childTnLst>'.length;
}

/**
 * 切出 mainSeq 下的顶层 `<p:par>` 容器（原始字符区间，不做任何改写）。
 *
 * 深度计数只看 `<p:par>` 的开闭标签：`tmRoot` 那个 `p:par` 在 mainSeq 之前，
 * 所以必须从 mainSeq 之后开始数，否则会把整棵树当成一个容器。
 *
 * @param {string} xml 语料全文
 * @param {string} name 文件名（报错用）
 * @returns {string[]} 每个容器的原始子串
 */
function extractRawContainers(xml, name) {
  const containers = [];
  const re = /<(\/?)p:par(?:\s|>)/g;
  re.lastIndex = findMainSequenceStart(xml, name || 'the corpus file');

  let depth = 0;
  let open = -1;
  let match = re.exec(xml);
  while (match !== null) {
    if (match[1] === '') {
      if (depth === 0) {
        open = match.index;
      }
      depth++;
    } else {
      depth--;
      if (depth === 0 && open !== -1) {
        const end = xml.indexOf('>', match.index) + 1;
        containers.push(xml.slice(open, end));
        open = -1;
      }
    }
    match = re.exec(xml);
  }

  if (open !== -1) {
    throw new Error(`${ERROR_PREFIX}unbalanced <p:par> in ${name || 'the corpus file'}`);
  }
  return containers;
}

/**
 * 解析一个标签上的全部属性。
 *
 * @param {string} tag 形如 `<p:cTn id="5" ...>` 的标签文本
 * @returns {Object<string,string>} 属性表
 */
function parseAttributes(tag) {
  const attrs = {};
  const re = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let match = re.exec(tag);
  while (match !== null) {
    attrs[match[1]] = match[2];
    match = re.exec(tag);
  }
  return attrs;
}

/**
 * 取出内层 `<p:cTn>` 的元数据。
 *
 * 三层骨架里第三个 `<p:cTn>` 才是带 preset 信息的那一个。
 *
 * @param {string} slice 容器原始子串
 * @returns {{presetId:number,presetClass:string,presetSubtype:number,hasGrpId:boolean,nodeType:string}} 元数据
 */
function readMeta(slice) {
  const cTnRe = /<p:cTn\b[^>]*>/g;
  const tags = [];
  let match = cTnRe.exec(slice);
  while (match !== null) {
    tags.push(match[0]);
    match = cTnRe.exec(slice);
  }
  if (tags.length < 3) {
    throw new Error(`${ERROR_PREFIX}template does not have the three-layer <p:cTn> skeleton`);
  }
  const attrs = parseAttributes(tags[2]);
  if (!attrs.presetID || !attrs.presetClass || attrs.presetSubtype === undefined) {
    throw new Error(
      `${ERROR_PREFIX}inner <p:cTn> misses presetID / presetClass / presetSubtype`
    );
  }
  return {
    presetId: Number(attrs.presetID),
    presetClass: attrs.presetClass,
    presetSubtype: Number(attrs.presetSubtype),
    hasGrpId: Object.prototype.hasOwnProperty.call(attrs, 'grpId'),
    nodeType: attrs.nodeType || '',
  };
}

/**
 * 枚举一条模板里的「链段」（按文档顺序）。
 *
 * 每一个带有限 dur 的行为节点算一段：
 *   - `<p:set dur="1">` 的显隐节点单列为**不参与缩放**的段（它恒为 1ms）；
 *   - 其余段（含 dur=700 的可见 set）参与缩放（OQ-03）。
 *
 * 每段记下它的原始 dur、原始字面起始延时，以及这两处取值在原文里的**区间** ——
 * 占位符化只改属性值（不动属性顺序 / 实体写法 / 自闭合形式），所以区间必须
 * 精确到属性值本身，不能整块替换。
 *
 * @param {string} slice 容器原始子串
 * @returns {Array<{tag:string,dur:string,delay:string|null,participates:boolean,hidden:boolean,durRange:object|null,delayRange:object|null}>} 链段列表
 */
function collectSegments(slice) {
  const segments = [];
  const behaviourRe = new RegExp(
    `<p:(${BEHAVIOUR_TAGS.join('|')})\\b[^>]*>([\\s\\S]*?)</p:\\1>`,
    'g'
  );
  let match = behaviourRe.exec(slice);
  while (match !== null) {
    const tag = match[1];
    // 开标签的 '>' 之后就是行为节点的正文（正则里 `[^>]*` 已经保证属性值里没有 '>'）。
    const bodyStart = match.index + match[0].indexOf('>') + 1;
    const body = match[2];

    // <p:cBhvr> 是行为节点里唯一带时长与起始条件的地方。
    const cBhvrRe = /<p:cBhvr\b[^>]*>([\s\S]*?)<\/p:cBhvr>/;
    const cBhvrMatch = cBhvrRe.exec(body);
    let dur = null;
    let delay = null;
    let durRange = null;
    let delayRange = null;
    if (cBhvrMatch) {
      const cBhvrAt = bodyStart + cBhvrMatch.index;
      // 在**整段** cBhvr 上找 dur / cond：偏移才是相对 `<p:cBhvr>` 的偏移。
      const cBhvr = cBhvrMatch[0];
      const durMatch = /(<p:cTn\b[^>]*?\sdur=")([^"]*)(")/.exec(cBhvr);
      if (durMatch) {
        dur = durMatch[2];
        durRange = {
          start: cBhvrAt + durMatch.index + durMatch[1].length,
          end: cBhvrAt + durMatch.index + durMatch[1].length + durMatch[2].length,
        };
      }
      // 段起始延时 = 该段 cTn 的 <p:stCondLst> 里那一条 <p:cond delay="…">。
      // 语料里很多行为节点的 cTn 干脆不写 stCondLst（起始即 0）—— 那种段没有
      // 可替换的字面延时，delay 记 0。
      const condMatch = /(<p:cond\b[^>]*?\sdelay=")([^"]*)(")/.exec(cBhvr);
      if (condMatch) {
        delay = condMatch[2];
        delayRange = {
          start: cBhvrAt + condMatch.index + condMatch[1].length,
          end: cBhvrAt + condMatch.index + condMatch[1].length + condMatch[2].length,
        };
      }
    }

    // hidden 语义只认「<p:set> + style.visibility + hidden」这一条（D3-31 / D3-32）。
    // 规则绑在 hidden 语义上，不绑 presetClass：visible 的显隐 set 不碰。
    const hidden =
      tag === 'set' &&
      body.indexOf('<p:attrName>style.visibility</p:attrName>') !== -1 &&
      body.indexOf('<p:strVal val="hidden"/>') !== -1;

    segments.push({
      tag,
      dur,
      delay,
      participates: !(tag === 'set' && dur === '1'),
      hidden,
      durRange,
      delayRange,
    });
    match = behaviourRe.exec(slice);
  }
  return segments;
}

/**
 * 按链段算出模板的链长（**跨度口径**）。
 *
 * chainLength = 参与缩放的各段里 max(该段原始起始延时 + 该段原始 dur)，
 * 即整条链占用的时间跨度；没有任何参与缩放的段时为 0。
 *
 * 跨度 ≠ 各段 dur 之和：entrance_bounce 跨度 2000 / 求和 4994，
 * emphasis_teeter 跨度 700 / 求和 630（两条链都含并行兄弟段）。
 * 单段模板的跨度恰等于求和值 —— 「不等于求和」不是全称不变式。
 *
 * @param {Array<object>} segments 链段列表
 * @returns {number} 毫秒数
 */
function computeChainLength(segments) {
  let longest = 0;
  for (const segment of segments) {
    if (!segment.participates) {
      continue;
    }
    const dur = Number(segment.dur);
    const delay = Number(segment.delay === null ? 0 : segment.delay);
    if (!Number.isFinite(dur) || !Number.isFinite(delay)) {
      continue;
    }
    longest = Math.max(longest, delay + dur);
  }
  return longest;
}

/**
 * 占位符化：只改属性值，不动属性顺序。
 *
 * @param {string} slice 容器原始子串
 * @returns {string} 占位符化后的模板
 */
function placeholderize(slice) {
  let out = slice;

  // <p:cTn id="N"> → <p:cTn id="__ID__">
  out = out.replace(/(<p:cTn\b[^>]*?)\sid="[^"]*"/g, (full, head) => `${head} id="${PLACEHOLDER.id}"`);

  // spTgt@spid → __SPID__（一个模板里有 1~15 个 spTgt）
  out = out.replace(/spid="[^"]*"/g, `spid="${PLACEHOLDER.spid}"`);

  // 内层 cTn@grpId → __GRPID__（语料 96 页自带 grpId="0"；其余 8 条由
  // GRP_ID_INJECTION_KEYS 补齐，见 injectGrpIdPlaceholder）
  out = out.replace(/grpId="[^"]*"/g, `grpId="${PLACEHOLDER.grpId}"`);

  // 内层 cTn@nodeType → __NODETYPE__
  out = out.replace(/nodeType="[^"]*"/g, `nodeType="${PLACEHOLDER.nodeType}"`);

  // 下面这一批改写全部按「原文区间」一次算清，再倒序改写 ——
  // 改写顺序就不会影响彼此的定位（区间在改写前就定好了）。
  const segments = collectSegments(out);
  const participating = segments.filter((segment) => segment.participates);
  // 单段模板保留今天的标量 __DUR__（引擎的既有替换面不必变形）；
  // 多段模板用带编号的段占位符（__DUR_0__ / __DUR_1__ …）。
  const numbered = participating.length > 1;
  const edits = [];

  // 中层与内层的 <p:cond delay="0"/> → __DELAY__
  // 外层是 delay="indefinite"（不动），行为树内部的 delay 归各段自己（下面处理），
  // 所以最先出现的两处 —— 正好是中层与内层。
  const parDelayRe = /<p:cond\b[^>]*?\sdelay="0"[^>]*\/>/g;
  let parDelay = parDelayRe.exec(out);
  let parDelayCount = 0;
  while (parDelay !== null && parDelayCount < 2) {
    const valueAt = parDelay.index + parDelay[0].indexOf('"0"') + 1;
    edits.push({ start: valueAt, end: valueAt + 1, text: PLACEHOLDER.delay });
    parDelayCount += 1;
    parDelay = parDelayRe.exec(out);
  }

  // 逐段占位符：参与缩放的段按 0 起编号。
  let segmentIndex = 0;
  for (const segment of participating) {
    const durToken = numbered ? segmentDurPlaceholder(segmentIndex) : PLACEHOLDER.dur;
    if (segment.durRange) {
      edits.push({ start: segment.durRange.start, end: segment.durRange.end, text: durToken });
    }
    // 段起始延时：只有语料里写了字面 <p:cond delay="N"> 的段才有可缩放的延时；
    // 没写的那一段起始即 0，缩放后仍是 0，正文里不需要占位符。
    if (segment.delayRange && !segment.hidden) {
      edits.push({
        start: segment.delayRange.start,
        end: segment.delayRange.end,
        text: segmentDelayPlaceholder(segmentIndex),
      });
    }
    segmentIndex += 1;
  }

  // hidden 语义（D3-31）：把形状置为 hidden 的那一条 <p:set> 的延时 → __HIDEDELAY__。
  // 该块内除这个 delay 外的属性（含 additive="base"）逐字保留。
  for (const segment of segments) {
    if (segment.hidden && segment.delayRange) {
      edits.push({
        start: segment.delayRange.start,
        end: segment.delayRange.end,
        text: PLACEHOLDER.hiddenDelay,
      });
    }
  }

  edits.sort((a, b) => b.start - a.start);
  for (const edit of edits) {
    out = out.slice(0, edit.start) + edit.text + out.slice(edit.end);
  }

  return out;
}

/**
 * 给内层 `<p:cTn>` 注入 `grpId="__GRPID__"` 占位符（D-35）。
 *
 * 语料里有 8 条模板的内层 `<p:cTn>` **不带** `grpId`（WPS 导出时省略的，
 * 语料头里写 `grpId=None`）。库内每个效果段都会写一条
 * `<p:bldP spid grpId="N" animBg="1"/>`，行为节点缺 grpId 时 R2 的
 * 「grpId ↔ bldLst 双向覆盖」在写盘闸门上直接翻红 —— 缺陷由模板本体修，
 * 不让引擎少发 `<p:bldP>`（空表本身就是 R2 的 fail）。
 *
 * 真实 PowerPoint 写出的内层 `<p:cTn>` 是**带** grpId 的
 * （clickEffect=grpId 0 / withEffect=grpId 1），所以这里补齐。属性位置跟
 * 语料自带 grpId 的那 96 页一致：`fill="hold"` 之后、`nodeType` 之前。
 *
 * @param {string} xml 占位符化后的模板正文
 * @returns {string} 注入 grpId 占位符后的模板正文
 */
function injectGrpIdPlaceholder(xml) {
  const innerRe = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/;
  const match = xml.match(innerRe);
  if (!match) {
    throw new Error(
      ERROR_PREFIX + 'the inner <p:cTn> carries no presetID (cannot inject grpId)'
    );
  }
  // 守卫只看**匹配到的内层开标签**：整段文本里别处有 grpId 与这条模板无关。
  // 旧写法是整段短路（整段里出现 grpId 就原样返回），
  // 那会让「中层带 grpId」冒充「内层带 grpId」（GAP-2 / T22）。
  const tag = match[0];
  if (Object.prototype.hasOwnProperty.call(parseAttributes(tag), 'grpId')) {
    return xml;
  }
  const injected =
    tag.indexOf('nodeType="') !== -1
      ? tag.replace(/(\snodeType=")/, ' grpId="' + PLACEHOLDER.grpId + '"$1')
      : tag.slice(0, -1) + ' grpId="' + PLACEHOLDER.grpId + '">';
  return xml.replace(innerRe, () => injected);
}

/**
 * 算出模板的默认时长（D3-26：整条链的总长）。
 *
 * 默认取本条链的 chainLength（跨度口径）；D3-26 点名的三个模板取锁定的字面值
 * （entrance_bounce = 1822 / emphasis_teeter = 560 / entrance_appear = 1）。
 * 两个值并存、互不覆盖 —— 任何地方都不得用 chainLength 覆盖 defaultDuration。
 *
 * @param {string} key 模板键（实例键）
 * @param {number} chainLength 本条链的跨度口径链长
 * @returns {number} 毫秒数
 */
function computeDefaultDuration(key, chainLength) {
  if (Object.prototype.hasOwnProperty.call(D3_26_DEFAULT_DURATIONS, key)) {
    return D3_26_DEFAULT_DURATIONS[key];
  }
  return chainLength;
}

/**
 * 读出模板里写死的缓动（accel / decel）。
 *
 * OOXML 的缓动百分比（100000 = 100%）归一成 0–1 的小数并按升序去重；
 * 语料里只有第 63 页写了 accel="50000" / decel="50000"。
 *
 * @param {string} slice 容器原始子串
 * @returns {number[]|null} 缓动取值；没有缓动时为 null
 */
function collectEasing(slice) {
  const values = new Set();
  const cTnRe = /<p:cTn\b[^>]*>/g;
  let match = cTnRe.exec(slice);
  while (match !== null) {
    const attrs = parseAttributes(match[0]);
    for (const name of ['accel', 'decel']) {
      if (attrs[name] !== undefined && /^\d+$/.test(attrs[name])) {
        values.add(Number(attrs[name]) / 100000);
      }
    }
    match = cTnRe.exec(slice);
  }
  if (!values.size) {
    return null;
  }
  return [...values].sort((a, b) => a - b);
}

/**
 * 从语料切出全部可用模板。
 *
 * @returns {Array<Object>} 模板描述列表（按 presetClass / presetId / presetSubtype / key 排序）
 */
function extractTemplates() {
  const corpus = readCorpus();
  const byKey = new Map();
  // 键冲突收集箱（D-05）：先全部收齐，循环结束后一次报出。
  const conflicts = [];

  for (const file of corpus) {
    const header = parseHeader(file.text, file.name);
    const containers = extractRawContainers(file.text, file.name);
    if (containers.length !== 1) {
      throw new Error(
        `${ERROR_PREFIX}${file.name} carries ${containers.length} top-level ` +
          `<p:par> containers (expected exactly 1)`
      );
    }

    // WPS 导出的自闭合标签带一个空格（`<p:cond delay="0" />`），统一收成 `<p:cond delay="0"/>`：
    // 属性与自闭合形式都没变，只是标签内的填充空白，assertTemplate 的骨架断言也认这一种写法。
    const raw = containers[0].replace(/\s+\/>/g, '/>');
    if (raw.indexOf('\n') !== -1) {
      throw new Error(
        `${ERROR_PREFIX}${file.name} does not keep its timing fragment on a single line`
      );
    }
    const meta = readMeta(raw);
    if (
      meta.presetId !== header.presetId ||
      meta.presetClass !== header.presetClass ||
      meta.presetSubtype !== header.presetSubtype
    ) {
      throw new Error(
        `${ERROR_PREFIX}${file.name} header triplet disagrees with its body ` +
          `(body says ${meta.presetClass}:${meta.presetId}:${meta.presetSubtype})`
      );
    }

    // D-35：语料缺 grpId 的那几条补上占位符。
    // 注入只改模板正文，**不改** hasGrpId —— hasGrpId 记的是语料内层 p:cTn 的事实，
    // 不是「注入器说自己补过」（T-02-44：注入器自证会让真相被掩盖）。
    const needsGrpIdInjection = GRP_ID_INJECTION_KEYS.indexOf(header.key) !== -1;
    const template = needsGrpIdInjection
      ? injectGrpIdPlaceholder(placeholderize(raw))
      : placeholderize(raw);
    // 两条互斥的 throw 把 95 + 8 = 103 的划分锁死：每个键要么语料自带 grpId、
    // 要么在 D-35 注入名单里；名单与语料事实对不上时报出键名，不静默取其一。
    if (needsGrpIdInjection && meta.hasGrpId) {
      throw new Error(
        `${ERROR_PREFIX}${header.key} is declared in GRP_ID_INJECTION_KEYS ` +
          'but its corpus slice already carries grpId'
      );
    }
    if (!needsGrpIdInjection && !meta.hasGrpId) {
      throw new Error(
        `${ERROR_PREFIX}${header.key} carries no grpId and is not declared for injection`
      );
    }
    const hasGrpId = meta.hasGrpId;
    // 共享 harness说了算：任何一条不变量被违反都拦下这条模板。
    assertTemplate(template, { key: header.key, hasGrpId });

    // 逐段数据（D3-25 / D3-27）：从**原始**切片采集，不从占位符化后的正文采集 ——
    // 后者已经把原始时长换成了占位符，取不回语料事实。
    const rawSegments = collectSegments(raw);
    const chainLength = computeChainLength(rawSegments);
    const segments = rawSegments.map((segment) => ({
      dur: Number(segment.dur),
      delay: Number(segment.delay === null ? 0 : segment.delay),
      scales: segment.participates,
    }));
    // hidden 语义（D3-31）：命中 hidden 语义那一处原本的字面延时；没命中就是缺省。
    const hiddenSegments = rawSegments.filter((segment) => segment.hidden);
    if (hiddenSegments.length > 1) {
      throw new Error(
        `${ERROR_PREFIX}${header.key} carries ${hiddenSegments.length} hidden-semantics ` +
          '<p:set> blocks (expected at most 1)'
      );
    }
    const hiddenDelay =
      hiddenSegments.length === 1 && hiddenSegments[0].delay !== null
        ? Number(hiddenSegments[0].delay)
        : undefined;

    if (byKey.has(header.key)) {
      const known = byKey.get(header.key);
      if (known.xml !== template) {
        // 收集而不是立刻抛（D-05）：一次把所有冲突报齐，别让人修一个跑一次。
        // 正文不回显 —— 只记键名、两个页码与首个差异行。
        conflicts.push({
          key: header.key,
          pages: [known.slides[0], header.page],
          line: firstDifferingLine(known.xml, template),
        });
      }
      known.slides.push(header.page);
      continue;
    }

    byKey.set(header.key, {
      presetKey: header.key,
      presetClass: meta.presetClass,
      presetId: meta.presetId,
      presetSubtype: meta.presetSubtype,
      slides: [header.page],
      xml: template,
      source: 'corpus',
      defaultDuration: computeDefaultDuration(header.key, chainLength),
      chainLength,
      segments,
      hiddenDelay,
      easing: collectEasing(raw),
      hasFormula: raw.indexOf('fmla="') !== -1,
      hasGrpId,
      behaviour: header.behaviour,
    });
  }

  // 键冲突一次报齐（D-05）：逐条列出键名、两个页码与首个差异行。
  if (conflicts.length > 0) {
    const details = conflicts.map(
      (conflict) =>
        `${conflict.key}（页 ${conflict.pages[0]} 与 页 ${conflict.pages[1]} ` +
        `正文不同，首个差异行 ${conflict.line}）`
    );
    throw new Error(
      `${ERROR_PREFIX}${conflicts.length} key conflict(s) in the corpus:\n` +
        details.join('\n')
    );
  }

  if (byKey.size !== EXPECTED_CORPUS_KEYS) {
    throw new Error(
      `${ERROR_PREFIX}the corpus yields ${byKey.size} animation keys ` +
        `(expected ${EXPECTED_CORPUS_KEYS})`
    );
  }
  const pages = [...byKey.values()].reduce((sum, one) => sum + one.slides.length, 0);
  if (pages !== EXPECTED_CORPUS_PAGES) {
    throw new Error(
      `${ERROR_PREFIX}the corpus templates cover ${pages} pages ` +
        `(expected ${EXPECTED_CORPUS_PAGES})`
    );
  }

  // 全库条数自校验：发射出去的库必须正好是这些数。
  const counts = Object.create(null);
  for (const template of byKey.values()) {
    counts[template.presetClass] = (counts[template.presetClass] || 0) + 1;
  }
  let total = 0;
  for (const definition of TEMPLATE_CLASSES) {
    const actual = counts[definition.presetClass] || 0;
    const expected = LIBRARY_COUNTS[definition.presetClass];
    if (actual !== expected) {
      throw new Error(
        `${ERROR_PREFIX}the ${definition.presetClass} class carries ${actual} templates ` +
          `(expected ${expected})`
      );
    }
    total += actual;
  }
  if (total !== EXPECTED_LIBRARY_TOTAL) {
    throw new Error(
      `${ERROR_PREFIX}the library stores ${total} templates (expected ${EXPECTED_LIBRARY_TOTAL})`
    );
  }
  // 「distinct bodies」必须真的去重统计：模板条数与去重后的正文条数是两个量，
  // 用同一个 total 比两次是恒真断言，等于没有断言。
  const distinctBodies = new Set([...byKey.values()].map((one) => one.xml)).size;
  if (distinctBodies !== EXPECTED_CORPUS_BODIES) {
    throw new Error(
      `${ERROR_PREFIX}the library stores ${distinctBodies} distinct bodies ` +
        `(expected ${EXPECTED_CORPUS_BODIES})`
    );
  }

  // grpId 划分的自校验：95 + 8 = 103 —— 数字只住在生成器里（D-07），
  // 库自己先对一遍账，别等下游从 MANIFEST 里数。
  const grpIdNative = [...byKey.values()].filter((one) => one.hasGrpId).length;
  const grpIdInjected = [...byKey.values()].filter((one) => !one.hasGrpId).length;
  if (
    grpIdNative !== EXPECTED_GRP_ID_CORPUS_NATIVE ||
    grpIdInjected !== EXPECTED_GRP_ID_INJECTED
  ) {
    throw new Error(
      `${ERROR_PREFIX}the library splits into ${grpIdNative} corpus-native grpId ` +
        `template(s) and ${grpIdInjected} injected one(s) ` +
        `(expected ${EXPECTED_GRP_ID_CORPUS_NATIVE} and ${EXPECTED_GRP_ID_INJECTED})`
    );
  }

  const templates = [...byKey.values()];
  templates.sort((a, b) => {
    if (a.presetClass !== b.presetClass) {
      return a.presetClass < b.presetClass ? -1 : 1;
    }
    if (a.presetId !== b.presetId) {
      return a.presetId - b.presetId;
    }
    if (a.presetSubtype !== b.presetSubtype) {
      return a.presetSubtype - b.presetSubtype;
    }
    return a.presetKey < b.presetKey ? -1 : a.presetKey > b.presetKey ? 1 : 0;
    });
  return templates;
}

/**
 * 转义单引号字符串字面量里的特殊字符。
 *
 * @param {string} value 原值
 * @returns {string} 可直接放进 `'...'` 的字面量
 */
function quoteSingle(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'");
}

/**
 * 渲染一个模板模块的源文件文本。
 *
 * @param {Object} options 渲染选项
 * @param {string} options.exportName 导出常量名
 * @param {string} options.label 类别中文名
 * @param {string} options.presetClass 类别
 * @param {Array<Object>} options.templates 该类别的模板
 * @returns {string} 文件文本
 */
function buildModuleText(options) {
  const lines = [];

  lines.push('/**');
  lines.push(` * ${options.label}类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。`);
  lines.push(' *');
  lines.push(' * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段');
  lines.push(' * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层');
  lines.push(' * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，');
  lines.push(' * 只有下列取值被换成占位符：');
  lines.push(' *   __ID__       每个 `<p:cTn>` 的 id');
  lines.push(' *   __SPID__     每个 `<p:spTgt>` 的 spid');
  lines.push(' *   __GRPID__    内层 `<p:cTn>` 的 grpId');
  lines.push(' *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType');
  lines.push(' *   __DUR__      单段模板（只有一段参与缩放）的段时长');
  lines.push(' *   __DUR_n__    多段模板第 n 段（0 起）的段时长');
  lines.push(' *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`');
  lines.push(' *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时');
  lines.push(' *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时');
  lines.push(' *');
  lines.push(' * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；');
  lines.push(' * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。');
  lines.push(' *');
  lines.push(' * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；');
  lines.push(' * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。');
  lines.push(' * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是');
  lines.push(' * `emph`，所以它们在本文件里（文档 §7.2）。');
  lines.push(' * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**');
  lines.push(' * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。');
  lines.push(' * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，');
  lines.push(' * 不在运行期解析模板 XML（D3-27）。');
  lines.push(' */');
  lines.push('');
  lines.push("import type { AnimationTemplate } from './registry';");
  lines.push('');
  lines.push(`export const ${options.exportName}: Record<string, AnimationTemplate> = {`);

  for (const template of options.templates) {
    lines.push(`  '${quoteSingle(template.presetKey)}': {`);
    lines.push(`    presetKey: '${quoteSingle(template.presetKey)}',`);
    lines.push(`    presetClass: '${template.presetClass}',`);
    lines.push(`    presetId: ${template.presetId},`);
    lines.push(`    presetSubtype: ${template.presetSubtype},`);
    lines.push('    xml:');
    lines.push(`      '${quoteSingle(template.xml)}',`);
    lines.push(`    source: '${template.source}',`);
    lines.push(`    defaultDuration: ${template.defaultDuration},`);
    lines.push(`    chainLength: ${template.chainLength},`);
    lines.push('    segments: [');
    for (const segment of template.segments) {
      lines.push(
        `      { dur: ${segment.dur}, delay: ${segment.delay}, scales: ${segment.scales} },`
      );
    }
    lines.push('    ],');
    if (template.hiddenDelay !== undefined) {
      lines.push(`    hiddenDelay: ${template.hiddenDelay},`);
    }
    lines.push(`    hasFormula: ${template.hasFormula},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');

  return lines.join('\n');
}

/**
 * 渲染模板清单（`src/animations/MANIFEST.json`）。
 *
 * @param {Array<Object>} templates 全部模板
 * @returns {string} JSON 文本
 */
function buildManifestText(templates) {
  const counts = Object.create(null);
  for (const definition of TEMPLATE_CLASSES) {
    counts[definition.presetClass] = 0;
  }
  for (const template of templates) {
    counts[template.presetClass]++;
  }

  const manifest = {
    manifestVersion: 2,
    generator: 'node scripts/gen-animation-templates.cjs (from specs/wps-office-animation/动画XML配置); never hand-edit',
    sourceOfTruth: 'the 104-slide corpus under specs/wps-office-animation/动画XML配置 (WPS/Office animation mapping, 2026-11)',
    notes: [
      '模板主键是实例键（与规格文档 §5 的「动画键」列一致），preset 三元组只作属性保留。',
      '分表按 presetClass：8 条 entrance_spin_* 的 presetClass 是 emph，落在 emphasis.ts（文档 §7.2）。',
      '第 64 / 65 页共用 emphasis_grow_shrink_grow_vertical，一个键承载两页（slides 记两页）。',
      'easing 取自模板正文 <p:cTn> 的 accel / decel（100000 = 100%，归一成 0–1 小数、升序去重）；没有则 null。',
      'emph:6:0（放大缩小族）由 12 条实例共用同一个三元组，差异在 animScale 的取值与旋转/尺寸参数上。',
      'D-35：语料缺 grpId 的 8 条模板（entrance_bounce / entrance_fadedswivel / entrance_descend / exit_fade / exit_wipe_top / exit_wipe_right / exit_wipe_bottom / exit_wipe_left）由生成器补上 grpId="__GRPID__" 占位符；引擎按效果段回填，R2 的 grpId ↔ bldLst 双向覆盖才成立。',
      'hasGrpId 记的是语料内层 p:cTn 的事实（不是注入器自证）：95 条 corpus-native 为 true，8 条注入键（entrance_bounce / entrance_fadedswivel / entrance_descend / exit_fade / exit_wipe_top / exit_wipe_right / exit_wipe_bottom / exit_wipe_left）为 false；这 8 条由 GRP_ID_INJECTION_KEYS 唯一标识，生成器仍为它们补上 grpId="__GRPID__" 占位符；来源可由「key 是否在该清单」推导，为守 D-08 不新增任何字段。',
      'D3-26 / OQ-01：defaultDuration 的语义是整条链的总长，chainLength 是链的**跨度**（参与缩放的各段里 max(该段 delay + 该段 dur)）。两个字段并存、互不覆盖 —— 任何地方都不得用 chainLength 覆盖 defaultDuration。D3-26 点名的三个模板取锁定的字面值（entrance_bounce = 1822 / emphasis_teeter = 560 / entrance_appear = 1），其余 100 条模板的 defaultDuration 等于自己的 chainLength（跨度口径下 100/100 成立）。跨度 ≠ 各段 dur 之和：entrance_bounce 跨度 2000 / 求和 4994，emphasis_teeter 跨度 700 / 求和 630（两条链都含并行兄弟段）；单段模板的跨度恰等于求和值。',
      'D3-26 / OQ-01 修订记录：MANIFEST 的记录形状由十字段扩为十一字段（新增 chainLength）。segments（逐段 dur / delay / 是否参与缩放）与 hiddenDelay 只住在四个模板模块的 AnimationTemplate 记录里，不进本清单 —— 清单是审计快照，不是引擎的运行期输入。',
    ],
    counts: {
      total: templates.length,
      byPresetClass: counts,
      slides: templates.reduce((sum, one) => sum + one.slides.length, 0),
      source: 'corpus',
    },
    templates: templates.map((template) => ({
      key: template.presetKey,
      presetClass: template.presetClass,
      presetId: template.presetId,
      presetSubtype: template.presetSubtype,
      slides: template.slides,
      defaultDuration: template.defaultDuration,
      chainLength: template.chainLength,
      easing: template.easing,
      hasFormula: template.hasFormula,
      hasGrpId: template.hasGrpId,
      behaviour: template.behaviour,
    })),
  };

  return `${JSON.stringify(manifest, null, 2)}\n`;
}

/**
 * 生成全部模板产物。
 *
 * @returns {Object<string,string>} 相对路径 → 文件文本
 */
function generateAll() {
  const templates = extractTemplates();
  const files = {};

  const byClass = Object.create(null);
  for (const definition of TEMPLATE_CLASSES) {
    byClass[definition.presetClass] = [];
  }
  for (const template of templates) {
    byClass[template.presetClass].push(template);
  }

  for (const definition of TEMPLATE_CLASSES) {
    const owned = byClass[definition.presetClass];
    if (!owned.length) {
      continue;
    }
    files[`src/animations/${definition.fileName}`] = buildModuleText({
      exportName: definition.exportName,
      label: definition.label,
      presetClass: definition.presetClass,
      templates: owned,
    });
  }

  files['src/animations/MANIFEST.json'] = buildManifestText(templates);

  return files;
}

/**
 * 逐字节比对生成结果与已入库的源文件。
 *
 * @returns {string[]} 已核对的文件相对路径（全部一致时返回）
 * @throws {Error} 存在差异时抛出，错误信息里带上差异行号
 */
function checkAll() {
  const files = generateAll();
  const checked = [];

  for (const relativePath of Object.keys(files).sort()) {
    const absolute = path.join(REPO_ROOT, relativePath);
    if (!fs.existsSync(absolute)) {
      throw new Error(
        `${ERROR_PREFIX}${relativePath} does not exist — ` +
          'run node scripts/gen-animation-templates.cjs'
      );
    }
    const current = fs.readFileSync(absolute, 'utf8');
    if (current !== files[relativePath]) {
      const line = firstDifferingLine(current, files[relativePath]);
      throw new Error(
        `${ERROR_PREFIX}${relativePath} differs from the generator output at line ${line}`
      );
    }
    checked.push(relativePath);
  }

  return checked;
}

/**
 * 找出两段文本第一处不同的行号（1 起算）。
 *
 * @param {string} current 已入库的文本
 * @param {string} expected 生成器产出的文本
 * @returns {number} 行号
 */
function firstDifferingLine(current, expected) {
  const a = current.split('\n');
  const b = expected.split('\n');
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    if (a[i] !== b[i]) {
      return i + 1;
    }
  }
  return 0;
}

/**
 * 全部生成物的仓库相对路径（5 个）。
 *
 * 顺序与 checkAll() 的比对顺序一致（按路径升序）。
 *
 * @returns {string[]} 仓库相对路径
 */
function generatedRelativePaths() {
  const relativePaths = TEMPLATE_CLASSES.map(
    (definition) => `src/animations/${definition.fileName}`
  );
  relativePaths.push('src/animations/MANIFEST.json');
  return relativePaths.sort();
}

/**
 * 单个文件的内容哈希（SHA-256，十六进制）。
 *
 * 写盘自证的**唯一硬证据**：mtime + size 会被「同尺寸、时间戳粒度不足」的写入
 * 漏掉，内容哈希不会（REVIEW WR-11）。
 *
 * @param {string} file 绝对路径
 * @returns {string} 十六进制摘要
 */
function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

/**
 * 写盘自证的快照：记录一组文件的内容哈希（SHA-256）与 mtime / 字节数。
 *
 * @param {string[]} files 绝对路径列表
 * @returns {Map<string,{mtimeMs:number,size:number,sha256:string}>} 路径 → 快照
 */
function snapshotFiles(files) {
  const snapshot = new Map();
  for (const file of files) {
    const stat = fs.statSync(file);
    snapshot.set(file, { mtimeMs: stat.mtimeMs, size: stat.size, sha256: sha256File(file) });
  }
  return snapshot;
}

/**
 * 写盘自证：--check 全程不得写盘。
 *
 * 一道硬检查 + 两道启发式告警：
 *   1. 运行内**内容比对**（SHA-256）—— 5 个生成文件与 104 个语料文件的内容
 *      必须逐字节一致，任何写盘都会被抓到；这是「未写盘」的唯一硬证据；
 *   2. 生成物批次一致（启发式，**只告警**）—— 5 个生成文件的 mtime 落在同一个
 *      批次窗口内更可信，但 mtime 越界不等于闸门写了盘（分批 checkout 得到的
 *      正确工作区也会越界），所以不再拦闸门；
 *   3. 生成物新鲜度（启发式，**只告警**）—— 生成物不得比它的来源语料旧太多；
 *      同理，语料目录被复制过会让 mtime 比内容「新」，这不是写盘证据。
 *
 * 第 2/3 道的文案刻意不写「--check modified …」—— 那个文案只属于第 1 道，
 * 混用会把「批次不一致/生成物陈旧」误报成「闸门运行期间写了盘」。
 *
 * @param {Map<string,{mtimeMs:number,size:number,sha256:string}>} before 编排前的快照
 * @param {string[]} generatedFiles 5 个生成文件的绝对路径
 * @param {string[]} corpusFiles 104 个语料文件的绝对路径
 * @returns {string[]} 告警文案（可能为空）
 * @throws {Error} 内容比对失败时抛出（统一前缀）
 */
function assertNothingWritten(before, generatedFiles, corpusFiles) {
  const watched = [...generatedFiles, ...corpusFiles];
  const after = snapshotFiles(watched);
  const warnings = [];

  // 1. 运行内内容比对（SHA-256）：这才是「未写盘」的证据。
  for (const file of watched) {
    const previous = before.get(file);
    const current = after.get(file);
    if (current.sha256 !== previous.sha256) {
      throw new Error(
        `${ERROR_PREFIX}--check modified ${path.relative(REPO_ROOT, file)}（--check 必须只读）`
      );
    }
  }

  // 2. 生成物批次一致：5 个生成文件最好来自同一次生成运行（只告警）。
  const generatedMtimes = generatedFiles.map((file) => after.get(file).mtimeMs);
  const oldestGenerated = Math.min(...generatedMtimes);
  const newestGenerated = Math.max(...generatedMtimes);
  if (newestGenerated - oldestGenerated > GENERATED_BATCH_WINDOW_MS) {
    const staleFile = generatedFiles[generatedMtimes.indexOf(oldestGenerated)];
    warnings.push(
      `WARN: 生成物批次不一致 —— ${path.relative(REPO_ROOT, staleFile)} 的 mtime 比同批生成物早 ` +
        `${newestGenerated - oldestGenerated}ms（阈值 ${GENERATED_BATCH_WINDOW_MS}ms）。` +
        `这通常只说明生成物来自不同批次的文件操作，**不是** --check 写盘；` +
        `--check 的结论以内容比对为准。`
    );
  }

  // 3. 生成物新鲜度：生成物不得比它的来源语料旧太多（只告警）。
  const newestCorpus = Math.max(...corpusFiles.map((file) => after.get(file).mtimeMs));
  for (const file of generatedFiles) {
    const age = newestCorpus - after.get(file).mtimeMs;
    if (age > GENERATED_BATCH_WINDOW_MS) {
      warnings.push(
        `WARN: 生成物比语料旧 ${age}ms —— ${path.relative(REPO_ROOT, file)}` +
          `（阈值 ${GENERATED_BATCH_WINDOW_MS}ms，语料是唯一真相源）。` +
          `这可能只是语料目录被复制过（mtime 比内容新），**不是** --check 写盘。`
      );
    }
  }

  return warnings;
}

/**
 * 把内嵌守卫的失败原因包装成生成器自己的统一前缀。
 *
 * 守卫自己的前缀（`ERROR: <守卫脚本名>() error: `）会被摘掉，避免双前缀；
 * 原因文本原样保留 —— 原始原因不得丢失。
 *
 * @param {string} label 守卫标签（registry / publish）
 * @param {*} error 守卫抛出的错误
 * @returns {Error} 包装后的错误
 */
function wrapGuardFailure(label, error) {
  const raw = error && error.message ? error.message : String(error);
  const marker = raw.indexOf('() error: ');
  const reason =
    raw.indexOf('ERROR: ') === 0 && marker !== -1 ? raw.slice(marker + '() error: '.length) : raw;
  return new Error(`${ERROR_PREFIX}${label} guard failed: ${reason}`);
}

/**
 * `--check` 的四步编排（D-02 / G-10 / D-14）。
 *
 * 第一步：5 个生成文件的逐字节比对（checkAll）。
 * 第二步：103 次 assertTemplate —— 同一进程内连跑两次，两次结论必须一致（AC-47）。
 * 第三步：registry.ts 的运行时导出面恰 7 个（内嵌守卫 D-14）。
 * 第四步：package.json 的发布面恰为 ['dist','types']（内嵌守卫 D-14）。
 *
 * 四步全过、且写盘自证确认一个字节都没写之后，才按固定顺序一次性打印五行 OK；
 * 任一步失败都只报该步的错误，五行 OK 一行都不许打印。
 *
 * @returns {void}
 * @throws {Error} 任一步失败时抛出（统一前缀）
 */
function runCheck() {
  const generatedFiles = generatedRelativePaths().map((relativePath) =>
    path.join(REPO_ROOT, relativePath)
  );
  const corpusFiles = listCorpusFiles();
  const watched = [...generatedFiles, ...corpusFiles];
  const before = snapshotFiles(watched);

  // 第一步：5 个生成文件的逐字节比对。
  const checked = checkAll();
  const okGenerated = [`OK: ${checked.length} generated file(s) match the committed sources:`]
    .concat(checked.map((relativePath) => `  - ${relativePath}`))
    .join('\n');

  // 第二步：103 次 assertTemplate。连跑两次，两次结论必须一致（AC-47）。
  const first = assertAllTemplates();
  const second = assertAllTemplates();
  if (JSON.stringify(first) !== JSON.stringify(second)) {
    throw new Error(`${ERROR_PREFIX}the two assertAllTemplates() runs disagree`);
  }
  const counts = first.counts;
  for (const definition of TEMPLATE_CLASSES) {
    if (counts[definition.presetClass] !== LIBRARY_COUNTS[definition.presetClass]) {
      throw new Error(
        `${ERROR_PREFIX}the ${definition.presetClass} class carries ` +
          `${counts[definition.presetClass]} templates ` +
          `(expected ${LIBRARY_COUNTS[definition.presetClass]})`
      );
    }
  }
  if (first.total !== EXPECTED_LIBRARY_TOTAL) {
    throw new Error(
      `${ERROR_PREFIX}the library stores ${first.total} templates (expected ${EXPECTED_LIBRARY_TOTAL})`
    );
  }
  const okTemplates =
    `OK: ${first.total} template(s) passed assertions ` +
    `(entr=${counts.entr},emph=${counts.emph},exit=${counts.exit},path=${counts.path})`;

  // 第三步：registry.ts 的运行时导出面恰 7 个（内嵌守卫 D-14）。
  let registryExportCount = 0;
  try {
    registryExportCount = require('./assert-registry-contract.cjs').checkRegistryExportSurface();
  } catch (error) {
    throw wrapGuardFailure('registry', error);
  }
  const okRegistry = `OK: registry export surface = ${registryExportCount} runtime symbols`;

  // 第四步：package.json 的发布面恰为 ['dist','types']（内嵌守卫 D-14）。
  let publishFiles = [];
  try {
    publishFiles = require('./assert-publish-surface.cjs').checkPublishSurface();
  } catch (error) {
    throw wrapGuardFailure('publish', error);
  }
  const okPublish = `OK: publish surface is exactly [${publishFiles.join(', ')}]`;

  // 写盘自证：四步跑完，5 个生成文件与 104 个语料文件一个字节都没动过。
  const writeWarnings = assertNothingWritten(before, generatedFiles, corpusFiles);
  const okNoWrite = 'OK: --check wrote nothing (SHA-256 content hashes unchanged)';

  // 五行 OK 一次性打印，顺序固定。
  console.log([okGenerated, okTemplates, okNoWrite, okRegistry, okPublish].join('\n'));

  // 启发式告警走 stderr：不影响 --check 的退出码，也不打乱上面五行的连续输出。
  for (const warning of writeWarnings) {
    console.error(warning);
  }
}

/**
 * CLI 入口。
 *
 * 旗标白名单：只认 `--check`。未知旗标（例如把 `--check` 拼成 `--chek`）一律
 * 拒绝并以退出码 2 结束 —— 绝不静默落进写盘分支去覆盖 5 个受跟踪生成物。
 *
 * @param {string[]} argv 命令行参数
 * @returns {number} 退出码（0 正常、2 参数不合法）
 */
function main(argv) {
  const args = Array.isArray(argv) ? argv : [];
  const unknownArgs = args.filter((arg) => arg !== '--check');
  if (unknownArgs.length > 0) {
    console.error(`${ERROR_PREFIX}unknown argument(s): ${unknownArgs.join(', ')}`);
    console.log('usage: node scripts/gen-animation-templates.cjs [--check]');
    return 2;
  }
  const checkOnly = args.indexOf('--check') !== -1;

  if (checkOnly) {
    runCheck();
    return;
  }

  const files = generateAll();
  for (const relativePath of Object.keys(files).sort()) {
    const absolute = path.join(REPO_ROOT, relativePath);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, files[relativePath], 'utf8');
    console.log(`wrote ${relativePath}`);
  }
  console.log(`(source of truth: ${WPS_CORPUS_DIR}, never modified)`);
  console.log(`(output directory: ${ANIMATIONS_DIR})`);
}

// 导出面必须先于 CLI 块完成赋值：harness 的 loadGenerator() 会在一次 CLI 运行
// 内部回 require 本文件（require(path.join(__dirname, 'gen-animation-templates.cjs'))），
// 导出面若还没赋值，它拿到的就是一个空对象 —— extractTemplates 会是 undefined。
// 导出的名字与取值一个没变，只是赋值的时机提前到 CLI 之前。
module.exports = {
  // 计数真相源（D-19）：回归测试对着这两个常量断言库容，不在测试里再抄数字。
  LIBRARY_COUNTS,
  // D-35 注入名单（唯一一份）：断言侧从同一个导出面读，不再各抄一份（IN-05）。
  GRP_ID_INJECTION_KEYS,
  // grpId 划分（计数真相源，D-07）：95 + 8 = 103。
  EXPECTED_GRP_ID_CORPUS_NATIVE,
  EXPECTED_GRP_ID_INJECTED,
  EXPECTED_LIBRARY_TOTAL,
  // 语料自身的条数。
  EXPECTED_CORPUS_PAGES,
  EXPECTED_CORPUS_KEYS,
  EXPECTED_CORPUS_BODIES,
  // D3-26 锁定的三个 defaultDuration（断言侧从同一个导出面读）。
  D3_26_DEFAULT_DURATIONS,
  generateAll,
  checkAll,
  extractTemplates,
  extractRawContainers,
  placeholderize,
  readMeta,
  readCorpus,
  parseHeader,
  computeDefaultDuration,
  computeChainLength,
  collectSegments,
  collectEasing,
};

if (require.main === module) {
  let exitCode = 0;
  try {
    exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error && error.message ? error.message : error);
    exitCode = 1;
  }
  if (exitCode) {
    process.exit(exitCode);
  }
}
