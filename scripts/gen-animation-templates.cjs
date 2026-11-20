/**
 * scripts/gen-animation-templates.cjs —— 从只读样本切出占位符化动画模板。
 *
 * 输入：`动画示例.xml`（单行 XML，一份真实的 PPT 动画时间线，只读）。
 * 输出：`src/animations/*.ts` —— 每个顶层 `<p:par>` 容器一条模板。
 *
 * 几条硬规矩（来自计划 02-01）：
 *
 *   1. 只读样本，绝不写回 `动画示例.xml`。
 *   2. 不引入 XML 解析器。样本是单行、没有 CDATA、没有注释、没有
 *      `mc:AlternateContent`，所以按标签偏移扫描就能精确切分；引一个解析器
 *      反而会破坏 `presetID` / `presetClass` 的大小写和自闭合写法。
 *   3. 只改属性「值」，不改属性「顺序」，不改实体写法，不改自闭合形式 ——
 *      模板必须能逐字节还原回样本片段。
 *   4. 输出确定性：同样的输入永远得到同样的字节，`--check` 才能当闸门用。
 *
 * 用法：
 *   node scripts/gen-animation-templates.cjs            写入 src/animations/*.ts
 *   node scripts/gen-animation-templates.cjs --check    只比对，不写盘
 *
 * 模板有三个来源（计划 02-03 起），但只有一条入库路径：
 *   - `动画示例.xml` 的顶层 `<p:par>` 容器（source: sample）；
 *   - 同族模板的确定性改写（scripts/derive-templates.cjs，source: derived）——
 *     退场族（D-08）与方向变体族（D-09）；
 *   - 手写模板的原始形态（scripts/handwritten-templates.cjs，source: handwritten）。
 * 三者都走同一条占位符化 + assertTemplate 闸门（D-03），没有哪一类被放宽。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { REPO_ROOT, SAMPLE_XML, ANIMATIONS_DIR, assertSampleExists } = require('./paths.cjs');
const { assertTemplate } = require('./assert-animation-templates.cjs');
const {
  deriveExitTemplates,
  deriveDirectionVariants,
  derivePathTemplates,
} = require('./derive-templates.cjs');
const { HANDWRITTEN_TEMPLATES, HANDWRITTEN_META } = require('./handwritten-templates.cjs');

/** 占位符字面量 —— 与 `xml拆解说明.md` §三 的表格一致。 */
const PLACEHOLDER = {
  id: '__ID__',
  spid: '__SPID__',
  grpId: '__GRPID__',
  nodeType: '__NODETYPE__',
  dur: '__DUR__',
  delay: '__DELAY__',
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

/** 不产生动画效果的行为节点（占位符化 `dur` 时排除）。 */
const DURATION_PLACEHOLDER_TAGS = BEHAVIOUR_TAGS.filter((tag) => tag !== 'set');

/**
 * 会被发射的模板类别 —— 每个类别一个文件。
 *
 * 这张表就是「按 presetClass 分文件」的约定本身：往里加第二个类别，
 * 也就把这条约定跑通了第二遍（计划 02-01 的 Task 3 做这件事）。
 */
const TEMPLATE_CLASSES = [
  {
    presetClass: 'entr',
    exportName: 'entranceTemplates',
    fileName: 'entrance.ts',
    label: '入场',
    // 入场文件里混着三种来源：样本切片、方向变体派生件（D-09）、手写件。
    origin: 'mixed',
  },
  {
    presetClass: 'emph',
    exportName: 'emphasisTemplates',
    fileName: 'emphasis.ts',
    label: '强调',
    // 强调文件里混着样本切片与手写件（计划 02-03 的 Task 2）。
    origin: 'mixed',
  },
  {
    presetClass: 'exit',
    exportName: 'exitTemplates',
    fileName: 'exit.ts',
    label: '退场',
    // 退场模板不是样本切片，而是从同族入场模板派生出来的（计划 02-02 / D-08）。
    origin: 'derived',
  },
  {
    presetClass: 'path',
    exportName: 'pathTemplates',
    fileName: 'path.ts',
    label: '路径',
    // 路径模板由样本里那条带 `p:animMotion` 的入场模板派生（计划 02-03 / D-04）。
    origin: 'path',
  },
];

/**
 * 全库条数（计划 02-03 锁定）：入场 88 + 强调 37 + 退场 42 + 路径 1 = 168。
 *
 * 这是一条自校验：生成器发射出去的库必须正好是这些数，不多不少。
 */
const LIBRARY_COUNTS = { entr: 88, emph: 37, exit: 42, path: 1 };
const EXPECTED_LIBRARY_TOTAL = 168;

/**
 * 需要补 grpId 占位符的模板（计划 05-07 · 方向 A · D-35）。
 *
 * 背景：样本里 `emph:1:2` / `emph:7:2` 这两条容器的行为节点**没有** grpId，
 * 而引擎的 `<p:bldP>` 按 segmentGrpIds 产出 —— 缺 grpId 的行为节点会让 R2
 * 「grpId ↔ bldP 双向覆盖」判 fail，默认开启的写盘闸门因此对这两条模板抛错。
 *
 * D-35 要求「违规来自库内 168 条模板本体就在本阶段一并修模板」，所以这里给
 * 这两条模板的内层 `<p:cTn>` 补上 grpId 占位符：属性位置与真实样本一致
 * （fill 与 nodeType 之间），其他内容一个字都不动。这是全库**唯一**一处
 * 偏离「模板与样本逐字节一致」的地方。
 */
const GRPID_INJECTION_KEYS = new Set(['emph:1:2', 'emph:7:2']);

/**
 * 读入只读样本。
 *
 * @returns {string} 样本全文
 */
function readSample() {
  assertSampleExists();
  return fs.readFileSync(SAMPLE_XML, 'utf8');
}

/**
 * 定位 mainSeq 下 `childTnLst` 的起点。
 *
 * 样本里 `<p:seq>` 带属性（`<p:seq concurrent="1" nextAc="seek">`），
 * 所以不能拿 `<p:seq>` 做字面匹配，改用 `nodeType="mainSeq"` 定位。
 *
 * @param {string} xml 样本全文
 * @returns {number} `<p:childTnLst>` 之后的下标
 */
function findMainSequenceStart(xml) {
  const mainSeq = xml.indexOf('nodeType="mainSeq"');
  if (mainSeq === -1) {
    throw new Error(`ERROR: no mainSeq found in ${SAMPLE_XML}`);
  }
  const open = xml.indexOf('<p:childTnLst>', mainSeq);
  if (open === -1) {
    throw new Error(`ERROR: mainSeq has no <p:childTnLst> in ${SAMPLE_XML}`);
  }
  return open + '<p:childTnLst>'.length;
}

/**
 * 切出 mainSeq 下的顶层 `<p:par>` 容器（原始字符区间，不做任何改写）。
 *
 * 深度计数只看 `<p:par>` 的开闭标签：`tmRoot` 那个 `p:par` 在 mainSeq 之前，
 * 所以必须从 mainSeq 之后开始数，否则会把整棵树当成一个容器。
 *
 * @param {string} xml 样本全文
 * @returns {string[]} 每个容器的原始子串
 */
function extractRawContainers(xml) {
  const containers = [];
  const re = /<(\/?)p:par(?:\s|>)/g;
  re.lastIndex = findMainSequenceStart(xml);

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
    throw new Error(`ERROR: unbalanced <p:par> in ${SAMPLE_XML}`);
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
 * @returns {{presetId:number,presetClass:string,presetSubtype:number,hasGrpId:boolean,nodeType:string}}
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
    throw new Error('ERROR: template does not have the three-layer <p:cTn> skeleton');
  }
  const attrs = parseAttributes(tags[2]);
  if (!attrs.presetID || !attrs.presetClass || attrs.presetSubtype === undefined) {
    throw new Error('ERROR: inner <p:cTn> misses presetID / presetClass / presetSubtype');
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
 * 把容器里所有行为节点的 `dur` 读出来。
 *
 * @param {string} slice 容器原始子串
 * @returns {Array<{tag:string,dur:string}>} 行为节点及其时长
 */
function collectBehaviourDurations(slice) {
  const result = [];
  const behaviourRe = new RegExp(
    `<p:(${BEHAVIOUR_TAGS.join('|')})\\b[^>]*>([\\s\\S]*?)</p:\\1>`,
    'g'
  );
  const durRe = /<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"/;
  let match = behaviourRe.exec(slice);
  while (match !== null) {
    const dur = durRe.exec(match[2]);
    if (dur) {
      result.push({ tag: match[1], dur: dur[1] });
    }
    match = behaviourRe.exec(slice);
  }
  return result;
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

  // 内层 cTn@grpId → __GRPID__（源切片没有 grpId 的模板自然不带这个占位符）
  out = out.replace(/grpId="[^"]*"/g, `grpId="${PLACEHOLDER.grpId}"`);

  // 内层 cTn@nodeType → __NODETYPE__
  out = out.replace(/nodeType="[^"]*"/g, `nodeType="${PLACEHOLDER.nodeType}"`);

  // 行为节点的时长 → __DUR__（`<p:set>` 的 dur="1" 保持字面值，OQ-08）
  const durationRe = new RegExp(
    `(<p:(?:${DURATION_PLACEHOLDER_TAGS.join('|')})\\b[^>]*>\\s*<p:cBhvr\\b[^>]*>\\s*<p:cTn\\b[^>]*?)\\sdur="[^"]*"`,
    'g'
  );
  out = out.replace(durationRe, (full, head) => `${head} dur="${PLACEHOLDER.dur}"`);

  // 中层与内层的 <p:cond delay="0"/> → __DELAY__
  // 外层是 delay="indefinite"（不动），行为树内部的 delay="0" 是预设数学的一部分
  //（不动），所以只替换最先出现的两处 —— 正好是中层与内层。
  const delayNeedle = '<p:cond delay="0"/>';
  for (let i = 0; i < 2; i++) {
    const at = out.indexOf(delayNeedle);
    if (at === -1) {
      break;
    }
    out = out.slice(0, at) + `<p:cond delay="${PLACEHOLDER.delay}"/>` + out.slice(at + delayNeedle.length);
  }

  return out;
}

/**
 * 给模板的内层行为 `<p:cTn>` 补上 grpId 占位符。
 *
 * 只用于源切片本身没有 grpId 的那两条模板（GRPID_INJECTION_KEYS）：
 * 占位符插在 `fill` 与 `nodeType` 之间 —— 与真实样本的属性顺序一致。
 *
 * @param {string} xml 占位符化后的模板
 * @returns {string} 补上 grpId 占位符的模板
 */
function injectGrpIdPlaceholder(xml) {
  const behaviourRe = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/g;
  const match = behaviourRe.exec(xml);
  if (!match) {
    throw new Error('ERROR: no behaviour <p:cTn> found — cannot inject the grpId placeholder');
  }
  const tag = match[0];
  if (tag.indexOf('grpId=') !== -1) {
    return xml;
  }
  const injected =
    tag.indexOf(' nodeType=') !== -1
      ? tag.replace(' nodeType=', ' grpId="__GRPID__" nodeType=')
      : tag.replace(/>$/, ' grpId="__GRPID__">');
  return xml.slice(0, match.index) + injected + xml.slice(match.index + tag.length);
}

/**
 * 算出模板的默认时长。
 *
 * 取样本自身的时长：第一个非 `<p:set>` 行为节点的有限 `dur`；
 * 没有的话退回第一个行为节点的有限 `dur`；再没有就是 0。
 *
 * @param {string} slice 容器原始子串
 * @returns {number} 毫秒数
 */
function computeDefaultDuration(slice) {
  const durations = collectBehaviourDurations(slice);
  const candidates = durations.filter((entry) => entry.tag !== 'set');
  const pool = candidates.length ? candidates : durations;
  for (const entry of pool) {
    const value = Number(entry.dur);
    if (Number.isFinite(value)) {
      return value;
    }
  }
  return 0;
}

/**
 * 从样本切出全部可用模板。
 *
 * @returns {Array<Object>} 模板描述列表（已按 presetId / presetSubtype 排序）
 */
function extractTemplates() {
  const xml = readSample();
  const containers = extractRawContainers(xml);

  const indefiniteCount = (xml.match(/<p:cond delay="indefinite"\/>/g) || []).length;
  if (containers.length !== indefiniteCount) {
    throw new Error(
      `ERROR: cut ${containers.length} <p:par> containers but found ${indefiniteCount} ` +
        '<p:cond delay="indefinite"/> markers in the sample'
    );
  }

  const templates = [];
  const seen = Object.create(null);

  for (const slice of containers) {
    const occurrences = (slice.match(/presetClass=/g) || []).length;
    if (occurrences !== 1) {
      throw new Error(`ERROR: a container carries ${occurrences} presetClass attributes (expected 1)`);
    }
    const meta = readMeta(slice);
    const presetKey = `${meta.presetClass}:${meta.presetId}:${meta.presetSubtype}`;
    if (Object.prototype.hasOwnProperty.call(seen, presetKey)) {
      throw new Error(`ERROR: duplicated presetKey ${presetKey} in the sample`);
    }
    seen[presetKey] = true;

    let template = placeholderize(slice);

    // D-35 / 计划 05-07 方向 A：源切片没有 grpId 的那两条模板，生成器在这里
    // 给它们补上占位符（唯一真相源，不手改生成物）。
    const injectGrpId = GRPID_INJECTION_KEYS.has(presetKey);
    if (injectGrpId) {
      template = injectGrpIdPlaceholder(template);
    }
    const hasGrpId = meta.hasGrpId || injectGrpId;

    // 共享 harness 说了算：任何一条不变量被违反都拦下这条模板。
    //
    // 其中 ⑤-b（「`<p:anim>` 的 `<p:attrName/>` 为空 ⇒ 不指名任何可动画属性」）
    // 是「排除」而非「错误」—— 这条模板不产生任何动画效果，不入库。
    // 于是「82 个容器 ⇒ 81 条入库」是断言跑出来的结果，
    // 抽取器里没有任何针对某个 presetKey 的跳过名单。
    try {
      assertTemplate(template, { key: presetKey, hasGrpId });
    } catch (error) {
      if (error && error.code === 'E-ANIM-005B') {
        continue;
      }
      throw error;
    }

    templates.push({
      presetKey,
      presetClass: meta.presetClass,
      presetId: meta.presetId,
      presetSubtype: meta.presetSubtype,
      hasGrpId,
      xml: template,
      source: 'sample',
      defaultDuration: computeDefaultDuration(slice),
      hasFormula: slice.indexOf('fmla="') !== -1,
    });
  }

  templates.sort((a, b) => {
    if (a.presetClass !== b.presetClass) {
      return a.presetClass < b.presetClass ? -1 : 1;
    }
    if (a.presetId !== b.presetId) {
      return a.presetId - b.presetId;
    }
    return a.presetSubtype - b.presetSubtype;
  });

  return templates;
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
  const exportName = options.exportName;
  const label = options.label;
  const lines = [];

  lines.push('/**');
  lines.push(` * ${label}类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。`);
  lines.push(' *');
  if (options.origin === 'derived') {
    lines.push(' * 每条模板都由同族入场模板派生而来（scripts/derive-templates.cjs）：');
    lines.push(' * 行为树被反向（位移 / 缩放 / 旋转取反），末尾追加终态隐藏节点；');
    lines.push(' * 属性顺序、实体写法、自闭合形式仍与样本逐字节一致，只有下列取值被换成占位符：');
  } else if (options.origin === 'mixed') {
    lines.push(' * 每条模板来自三个来源，但都走同一条占位符化 + 断言路径：');
    lines.push(' *   source: sample      —— `动画示例.xml` 里一个顶层 `<p:par>` 容器的原文；');
    lines.push(' *   source: derived     —— 同族模板的确定性改写（scripts/derive-templates.cjs）；');
    lines.push(' *   source: handwritten —— 手写模板的原始形态（scripts/handwritten-templates.cjs）；');
    lines.push(' * 属性顺序、实体写法、自闭合形式都与样本逐字节一致，只有下列取值被换成占位符：');
  } else if (options.origin === 'path') {
    lines.push(' * 每条模板都由样本里那条带 `p:animMotion` 的入场模板派生（scripts/derive-templates.cjs）：');
    lines.push(' * 路径载荷逐字节保留，只把内层 `<p:cTn>` 的 presetClass 换成 path；');
    lines.push(' * 属性顺序、实体写法、自闭合形式仍与样本逐字节一致，只有下列取值被换成占位符：');
  } else {
    lines.push(' * 每条模板都是 `动画示例.xml` 里一个顶层 `<p:par>` 容器的占位符化原文：');
    lines.push(' * 属性顺序、实体写法、自闭合形式都与样本逐字节一致，只有下列取值被换成占位符：');
  }
  lines.push(' *   __ID__       每个 `<p:cTn>` 的 id');
  lines.push(' *   __SPID__     每个 `<p:spTgt>` 的 spid');
  lines.push(' *   __GRPID__    内层 `<p:cTn>` 的 grpId（源切片没有 grpId 的模板不带这个占位符；');
  lines.push(' *                emph:1:2 / emph:7:2 由生成器按 D-35 补齐）');
  lines.push(' *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType');
  lines.push(' *   __DUR__      行为节点（p:anim / p:animEffect / p:animScale / p:animRot /');
  lines.push(' *                p:animClr / p:animMotion）的时长');
  lines.push(' *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`');
  if (options.templates.some((one) => GRPID_INJECTION_KEYS.has(one.presetKey))) {
    lines.push(' *');
    lines.push(' * 唯一一处偏离「与样本逐字节一致」的地方：D-35 要求给本模块的');
    lines.push(' * emph:1:2 / emph:7:2 补 grpId 占位符 —— 属性位置与样本一致，只多这一个属性。');
  }
  lines.push(' *');
  if (options.origin === 'derived') {
    lines.push(' * `defaultDuration` 取自效果目录（D-23）：animate.css 家族 1000ms，fx* 家族 700ms。');
    lines.push(' * `sourcePresetKey` 记着这条退场模板的来源入场模板（Phase 5 的 COM 校验按它回溯）。');
  } else if (options.origin === 'mixed') {
    lines.push(' * `defaultDuration`：抽取件取样本自身的时长；派生件与手写件取自效果目录');
    lines.push(' * （D-23：animate.css 家族 1000ms，fx* 家族 700ms）。');
    lines.push(' * `sourcePresetKey` 记着派生件的来源模板（Phase 5 的 COM 校验按它回溯）。');
  } else if (options.origin === 'path') {
    lines.push(' * `defaultDuration` 取自效果目录（D-23）：路径类属 fx* 家族，700ms。');
    lines.push(' * `sourcePresetKey` 记着这条路径模板的来源入场模板（Phase 5 的 COM 校验按它回溯）。');
  } else {
    lines.push(' * `defaultDuration` 是样本自身的时长（第一个非 `<p:set>` 行为节点的有限 `dur`）。');
  }
  lines.push(' */');
  lines.push('');
  lines.push("import type { AnimationTemplate } from './registry';");
  lines.push('');
  lines.push(`export const ${exportName}: Record<string, AnimationTemplate> = {`);

  for (const template of options.templates) {
    lines.push(`  '${template.presetKey}': {`);
    lines.push(`    presetKey: '${template.presetKey}',`);
    lines.push(`    presetClass: '${template.presetClass}',`);
    lines.push(`    presetId: ${template.presetId},`);
    lines.push(`    presetSubtype: ${template.presetSubtype},`);
    lines.push('    xml:');
    lines.push(`      '${template.xml}',`);
    lines.push(`    source: '${template.source}',`);
    if (template.sourcePresetKey) {
      lines.push(`    sourcePresetKey: '${template.sourcePresetKey}',`);
    }
    lines.push(`    defaultDuration: ${template.defaultDuration},`);
    lines.push(`    hasFormula: ${template.hasFormula},`);
    lines.push('  },');
  }

  lines.push('};');
  lines.push('');

  return lines.join('\n');
}

/**
 * 把手写模板（原始形态）变成一条入库模板。
 *
 * 手写件走的是与抽取件、派生件完全相同的一条路径：
 * 占位符化 → assertTemplate 闸门（D-03）。手写件里不写占位符，
 * 占位符由这一步统一替换。
 *
 * @param {string} presetKey 模板的 presetKey
 * @param {string} raw 原始 `<p:par>` 文本
 * @returns {Object} 入库模板
 */
function buildHandwrittenTemplate(presetKey, raw) {
  const meta = readMeta(raw);
  const parts = presetKey.split(':');
  const presetClass = parts[0];
  const presetId = Number(parts[1]);
  const presetSubtype = Number(parts[2]);

  if (
    meta.presetClass !== presetClass ||
    meta.presetId !== presetId ||
    meta.presetSubtype !== presetSubtype
  ) {
    throw new Error(
      `ERROR: handwritten template "${presetKey}" disagrees with its own body ` +
        `(body says ${meta.presetClass}:${meta.presetId}:${meta.presetSubtype})`
    );
  }

  const xml = placeholderize(raw);
  assertTemplate(xml, { key: presetKey, hasGrpId: meta.hasGrpId });

  const info = HANDWRITTEN_META[presetKey] || {};
  return {
    presetKey,
    presetClass,
    presetId,
    presetSubtype,
    hasGrpId: meta.hasGrpId,
    xml,
    source: 'handwritten',
    defaultDuration:
      info.defaultDuration === undefined ? computeDefaultDuration(raw) : info.defaultDuration,
    hasFormula: raw.indexOf('fmla="') !== -1,
  };
}

/**
 * 模板排序：先 presetID，再 presetSubtype。
 *
 * @param {Object} a 模板 a
 * @param {Object} b 模板 b
 * @returns {number} 比较结果
 */
function compareTemplates(a, b) {
  if (a.presetId !== b.presetId) {
    return a.presetId - b.presetId;
  }
  return a.presetSubtype - b.presetSubtype;
}

/**
 * 生成全部模板模块。
 *
 * 三个来源合并进同一张按类别分的表：
 *   - 样本切片（source: sample）；
 *   - 派生件（source: derived）：退场族（D-08）与方向变体族（D-09）；
 *   - 手写件（source: handwritten）。
 *
 * @returns {Object<string,string>} 相对路径 → 文件文本
 */
function generateAll() {
  const templates = extractTemplates();
  const files = {};

  const extracted = Object.create(null);
  for (const template of templates) {
    extracted[template.presetKey] = template;
  }

  // 退场模板由同族入场模板派生（D-08），方向变体也是（D-09）——
  // 两张派生池走的都是同一道占位符化 + assertTemplate 闸门。
  const exitTemplates = deriveExitTemplates(extracted);
  const directionTemplates = deriveDirectionVariants(extracted);
  const pathTemplates = derivePathTemplates(extracted);

  const byClass = Object.create(null);
  for (const definition of TEMPLATE_CLASSES) {
    byClass[definition.presetClass] = [];
  }

  for (const template of templates) {
    byClass[template.presetClass].push(template);
  }
  for (const key of Object.keys(directionTemplates)) {
    byClass.entr.push(directionTemplates[key]);
  }
  for (const key of Object.keys(exitTemplates)) {
    byClass.exit.push(exitTemplates[key]);
  }
  for (const key of Object.keys(pathTemplates)) {
    byClass.path.push(pathTemplates[key]);
  }
  for (const presetKey of Object.keys(HANDWRITTEN_TEMPLATES)) {
    const template = buildHandwrittenTemplate(presetKey, HANDWRITTEN_TEMPLATES[presetKey]);
    byClass[template.presetClass].push(template);
  }

  // 全库条数自校验（计划 02-03）：发射出去的库必须正好是这些数。
  let total = 0;
  for (const definition of TEMPLATE_CLASSES) {
    const actual = byClass[definition.presetClass].length;
    const expected = LIBRARY_COUNTS[definition.presetClass];
    if (expected === undefined) {
      throw new Error(`ERROR: the library counts do not know the class "${definition.presetClass}"`);
    }
    if (actual !== expected) {
      throw new Error(
        `ERROR: the ${definition.presetClass} class carries ${actual} templates (expected ${expected})`
      );
    }
    total += actual;
  }
  if (total !== EXPECTED_LIBRARY_TOTAL) {
    throw new Error(`ERROR: the library stores ${total} templates (expected ${EXPECTED_LIBRARY_TOTAL})`);
  }

  for (const definition of TEMPLATE_CLASSES) {
    const owned = byClass[definition.presetClass];
    if (!owned.length) {
      continue;
    }
    owned.sort(compareTemplates);
    files[`src/animations/${definition.fileName}`] = buildModuleText({
      exportName: definition.exportName,
      label: definition.label,
      origin: definition.origin,
      templates: owned,
    });
  }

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
      throw new Error(`ERROR: ${relativePath} does not exist — run node scripts/gen-animation-templates.cjs`);
    }
    const current = fs.readFileSync(absolute, 'utf8');
    if (current !== files[relativePath]) {
      const line = firstDifferingLine(current, files[relativePath]);
      throw new Error(`ERROR: ${relativePath} differs from the generator output at line ${line}`);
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
 * CLI 入口。
 *
 * @param {string[]} argv 命令行参数
 */
function main(argv) {
  const checkOnly = argv.indexOf('--check') !== -1;

  if (checkOnly) {
    const checked = checkAll();
    console.log(`OK: ${checked.length} generated file(s) match the committed sources:`);
    for (const relativePath of checked) {
      console.log(`  - ${relativePath}`);
    }
    return;
  }

  const files = generateAll();
  for (const relativePath of Object.keys(files).sort()) {
    const absolute = path.join(REPO_ROOT, relativePath);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, files[relativePath], 'utf8');
    console.log(`wrote ${relativePath}`);
  }
  console.log(`(source of truth: ${SAMPLE_XML}, never modified)`);
  console.log(`(output directory: ${ANIMATIONS_DIR})`);
}

if (require.main === module) {
  try {
    main(process.argv.slice(2));
  } catch (error) {
    console.error(error && error.message ? error.message : error);
    process.exit(1);
  }
}

module.exports = {
  // 计数真相源（D-19 / 计划 05-05）：回归测试对着这两个常量断言库容，
  // 而不是在测试里再抄一份数字 —— 库一改，断言的期望值跟着走。
  LIBRARY_COUNTS,
  EXPECTED_LIBRARY_TOTAL,
  // D-35 补 grpId 占位符的那两条模板（计划 05-07 方向 A）——
  // 测试对着这一个常量断言，不在测试里再抄一份名单。
  GRPID_INJECTION_KEYS,
  generateAll,
  checkAll,
  extractTemplates,
  extractRawContainers,
  placeholderize,
  readMeta,
  readSample,
  computeDefaultDuration,
};
