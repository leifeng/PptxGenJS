/**
 * scripts/assert-animation-templates.cjs —— 模板产物的共享断言 harness。
 *
 * 生成器与测试共同引用这一个文件：生成器在发射前逐条断言，测试在回归时
 * 逐条断言。断言以「抛异常」的方式表达（而不是只 `process.exit`），
 * 这样调用方既能捕获异常、也能自己决定退出码。
 *
 * 断言集合 = D-03 的 ①–⑤ + ⑤-b + 两条附加断言：
 *
 *   ① 每个 `<p:spTgt>` 的 spid 都是 `__SPID__`，模板里不残留 `spid="4"`；
 *   ② `nodeType=` 只出现一次，且值为 `__NODETYPE__`；
 *   ③ 模板里没有 `xmlns:`，元素名只用 `p:` / `a:` 前缀，没有
 *      `p14:` / `mc:` / `AlternateContent`；
 *   ④ 三层骨架：`<p:par>` 开头 `</p:par>` 结尾、恰好三层嵌套、恰好一处
 *      `<p:cond delay="indefinite"/>`、内层 `<p:cond delay="__DELAY__"/>`、
 *      内层 `<p:cTn>` 保留字面量的 presetID / presetClass / presetSubtype、
 *      `__ID__` 的个数等于 `<p:cTn>` 的个数；
 *      `grpId="__GRPID__"` 按 `meta.hasGrpId` 条件生效 —— 为真时必须有，
 *      为假时模板里不许出现任何 `grpId=`（绝不凭空造一个）；
 *   ⑤ 每个元素名的开标签与闭标签数量配平，内层行为树里至少有一个
 *      p:set / p:anim / p:animEffect / p:animScale / p:animRot / p:animClr /
 *      p:animMotion；
 *   ⑤-b 每一条 `<p:anim>` 都必须指名至少一个可动画属性（`<p:attrNameLst>`
 *      里至少有一个带非空文本的 `<p:attrName>`）——「`<p:attrName/>` 为空」
 *      意味着这条 `<p:anim>` 不指名任何属性、不产生任何效果；
 *   附加一：带 ppt_x / ppt_y / ppt_w / ppt_h 的 `fmla` 取值必须带 `#` 前缀；
 *   附加二：行为节点的 `<p:cBhvr><p:cTn … dur>` 必须是 `__DUR__`，
 *      而 `<p:set>` 节点的 `dur` 必须保持字面值（OQ-08 的两半都要守住）。
 *
 * 本文件同时是 Phase 02 的闸门 CLI：`node scripts/assert-animation-templates.cjs --all`
 * 先逐条断言全库模板，再跑六组聚合探针（占位符覆盖 / 退场特征 / 属性白名单 /
 * 占位符位置与空值 / MANIFEST 形状与分表顺序 / 库容边界），成功打印单行 OK 摘要，
 * 失败抛带统一前缀的错误。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { ANIMATIONS_DIR } = require('./paths.cjs');

/** 全仓统一的错误前缀（D-06）：'ERROR: <source>() error: <reason>'。 */
const ERROR_PREFIX = 'ERROR: assert-animation-templates.cjs() error: ';

/** 允许出现在模板里的元素名前缀。 */
const ALLOWED_PREFIXES = ['p:', 'a:'];

/** 内层行为树里必须至少出现一个的行为节点。 */
const BEHAVIOUR_ELEMENTS = [
  'p:set',
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/** 会带时长占位符的行为节点（`<p:set>` 不在其中）。 */
const DURATION_ELEMENTS = [
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/**
 * MANIFEST 的顶层键集合（形状契约）。
 *
 * @type {string[]}
 */
const MANIFEST_TOP_LEVEL_KEYS = [
  'manifestVersion',
  'generator',
  'sourceOfTruth',
  'notes',
  'counts',
  'templates',
];

/**
 * MANIFEST 里每条模板记录的键集合（形状契约）。
 *
 * @type {string[]}
 */
const MANIFEST_TEMPLATE_KEYS = [
  'key',
  'presetClass',
  'presetId',
  'presetSubtype',
  'slides',
  'defaultDuration',
  'easing',
  'hasFormula',
  'hasGrpId',
  'behaviour',
];

/**
 * MANIFEST 的分表顺序（AC-57：先 emph，再 entr，再 exit，最后 path —— 不是字典序）。
 *
 * @type {string[]}
 */
const MANIFEST_CLASS_ORDER = ['emph', 'entr', 'exit', 'path'];

/**
 * 四类分表的期望条数。
 *
 * @type {{entr:number,emph:number,exit:number,path:number}}
 */
const EXPECTED_CLASS_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };

/**
 * 唯一允许承载两页的模板（第 64 / 65 页同源）。
 *
 * @type {{key:string, slides:number[]}}
 */
const EXPECTED_MULTI_SLIDE_TEMPLATE = {
  key: 'emphasis_grow_shrink_grow_vertical',
  slides: [64, 65],
};

/**
 * 统计匹配数。
 *
 * @param {string} s 待统计的文本
 * @param {RegExp} re 匹配用的正则（需要带 g 标志）
 * @returns {number} 匹配次数
 */
const countOf = (s, re) => (s.match(re) || []).length;

/**
 * 扫描一段文本里的所有标签（对属性值里的引号敏感）。
 *
 * @param {string} frag 文本
 * @returns {Array<{name:string,closing:boolean,selfClosing:boolean,start:number,end:number}>} 标签列表
 */
function scanTags(frag) {
  const tags = [];
  let i = 0;

  while (i < frag.length) {
    const lt = frag.indexOf('<', i);
    if (lt === -1) {
      break;
    }

    if (frag.slice(lt, lt + 2) === '</') {
      const gt = frag.indexOf('>', lt);
      if (gt === -1) {
        break;
      }
      tags.push({
        name: frag.slice(lt + 2, gt).trim(),
        closing: true,
        selfClosing: false,
        start: lt,
        end: gt + 1,
      });
      i = gt + 1;
      continue;
    }

    let j = lt + 1;
    let quote = null;
    while (j < frag.length) {
      const ch = frag[j];
      if (quote) {
        if (ch === quote) {
          quote = null;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j++;
    }

    const inner = frag.slice(lt + 1, j);
    const selfClosing = inner.endsWith('/');
    const name = (inner.match(/^[A-Za-z_][\w:.-]*/) || [''])[0];
    tags.push({ name, closing: false, selfClosing, start: lt, end: j + 1 });
    i = j + 1;
  }

  return tags;
}

/**
 * 解析一个标签文本上的全部属性。
 *
 * @param {string} tag 标签文本（不含 `<` `>`）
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
 * 取第 n 个 `<p:cTn>` 标签的文本。
 *
 * @param {string} frag 模板正文
 * @param {number} index 序号（0 起算）
 * @returns {string} 标签文本（含尖括号）
 */
function nthCTn(frag, index) {
  const re = /<p:cTn\b[^>]*>/g;
  let found = 0;
  let match = re.exec(frag);
  while (match !== null) {
    if (found === index) {
      return match[0];
    }
    found++;
    match = re.exec(frag);
  }
  return '';
}

/**
 * 抛出带统一前缀的错误。
 *
 * @param {string} reason 原因（不含前缀）
 * @param {string} [code] 机器可读的错误码，如 E-ANIM-005B
 * @throws {Error} 总是抛错
 */
function failWithPrefix(reason, code) {
  const error = new Error(`${ERROR_PREFIX}${reason}`);
  if (code) {
    error.code = code;
  }
  throw error;
}

/**
 * 断言一条模板满足全部不变量。
 *
 * @param {string} frag 模板正文
 * @param {{key:string, hasGrpId:boolean}} meta 模板元数据
 * @throws {Error} 任何一条不变量被违反时抛错
 */
function assertTemplate(frag, meta) {
  const key = meta && meta.key ? meta.key : '<unknown>';
  const fail = (message, code) => {
    failWithPrefix(`Template ${key}: ${message}`, code);
  };

  if (typeof frag !== 'string' || !frag.length) {
    fail('the template body is empty');
    return;
  }

  const tags = scanTags(frag);

  // ① spTgt 的 spid 必须全是 __SPID__，模板里不许残留样本的 spid="4"。
  if (frag.indexOf('spid="4"') !== -1) {
    fail('a literal spid="4" leaked into the template');
  }
  for (const tag of tags) {
    if (tag.name !== 'p:spTgt' || tag.closing) {
      continue;
    }
    const attrs = parseAttributes(frag.slice(tag.start, tag.end).replace(/^<|>$/g, ''));
    if (attrs.spid !== '__SPID__') {
      fail(`<p:spTgt> carries spid="${attrs.spid}" (expected __SPID__)`);
    }
  }

  // ② nodeType 只许出现一次，且值必须是 __NODETYPE__。
  const nodeTypeCount = countOf(frag, /nodeType="/g);
  if (nodeTypeCount !== 1) {
    fail(`nodeType= appears ${nodeTypeCount} times (expected exactly 1)`);
  }
  if (frag.indexOf('nodeType="__NODETYPE__"') === -1) {
    fail('nodeType is not the __NODETYPE__ placeholder');
  }

  // ③ 不许带 xmlns，不许出现 p: / a: 之外的元素名，不许有 AlternateContent。
  if (/xmlns[:=]/.test(frag)) {
    fail('the template declares an xmlns: attribute');
  }
  if (frag.indexOf('AlternateContent') !== -1) {
    fail('the template contains an AlternateContent block');
  }
  for (const tag of tags) {
    if (!tag.name) {
      continue;
    }
    const allowed = ALLOWED_PREFIXES.some((prefix) => tag.name.indexOf(prefix) === 0);
    if (!allowed) {
      fail(`element <${tag.name}> uses a prefix other than p: / a:`);
    }
  }

  // ④ 三层骨架。
  if (frag.slice(0, '<p:par>'.length) !== '<p:par>') {
    fail('the template does not start with <p:par>');
  }
  if (frag.slice(-'</p:par>'.length) !== '</p:par>') {
    fail('the template does not end with </p:par>');
  }
  if (countOf(frag, /<p:par(?:\s|>)/g) !== 3) {
    fail(`the template has ${countOf(frag, /<p:par(?:\s|>)/g)} <p:par> layers (expected 3)`);
  }
  if (countOf(frag, /<\/p:par>/g) !== 3) {
    fail(`the template has ${countOf(frag, /<\/p:par>/g)} </p:par> closers (expected 3)`);
  }
  const indefiniteCount = countOf(frag, /<p:cond delay="indefinite"\/>/g);
  if (indefiniteCount !== 1) {
    fail(`the template has ${indefiniteCount} <p:cond delay="indefinite"/> (expected exactly 1)`);
  }
  if (countOf(frag, /<p:cond delay="__DELAY__"\/>/g) < 1) {
    fail('the inner layer has no <p:cond delay="__DELAY__"/>');
  }
  const innerCTn = nthCTn(frag, 2);
  if (!innerCTn) {
    fail('the template has no inner <p:cTn>');
  }
  const innerAttrs = parseAttributes(innerCTn.replace(/^<|>$/g, ''));
  if (!/^\d+$/.test(innerAttrs.presetID || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetID ("${innerAttrs.presetID}")`);
  }
  if (!/^[a-z]+$/.test(innerAttrs.presetClass || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetClass ("${innerAttrs.presetClass}")`);
  }
  if (!/^\d+$/.test(innerAttrs.presetSubtype || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetSubtype ("${innerAttrs.presetSubtype}")`);
  }
  const cTnCount = countOf(frag, /<p:cTn\b/g);
  const idCount = countOf(frag, /__ID__/g);
  if (idCount !== cTnCount) {
    fail(`__ID__ appears ${idCount} times but the template has ${cTnCount} <p:cTn> elements`);
  }

  const hasGrpId = !!(meta && meta.hasGrpId);
  if (hasGrpId) {
    if (frag.indexOf('grpId="__GRPID__"') === -1) {
      fail('grpId="__GRPID__" is missing although the source slice carries a grpId');
    }
  } else if (frag.indexOf('grpId=') !== -1) {
    fail('the template carries a grpId attribute although the source slice has none');
  }

  // ⑤ 标签配平 + 内层行为树。
  // 自闭合标签（<p:cond …/>）自成一体：它既不需要闭标签，也不该有闭标签，
  // 所以配平只比较「成对开标签」与「闭标签」两类。
  const opens = Object.create(null);
  const closes = Object.create(null);
  const selfClosed = Object.create(null);
  for (const tag of tags) {
    if (tag.closing) {
      closes[tag.name] = (closes[tag.name] || 0) + 1;
    } else if (tag.selfClosing) {
      selfClosed[tag.name] = (selfClosed[tag.name] || 0) + 1;
    } else {
      opens[tag.name] = (opens[tag.name] || 0) + 1;
    }
  }
  const names = Object.keys(opens).concat(Object.keys(closes), Object.keys(selfClosed));
  for (const name of names.filter((value, index) => names.indexOf(value) === index)) {
    const opened = opens[name] || 0;
    const closed = closes[name] || 0;
    if (opened !== closed) {
      fail(`<${name}> opens ${opened} times but closes ${closed} times`);
    }
  }

  const innerTree = frag.slice(frag.lastIndexOf('<p:childTnLst>'));
  const behaviour = BEHAVIOUR_ELEMENTS.filter((name) => innerTree.indexOf(`<${name}`) !== -1);
  if (!behaviour.length) {
    fail('the inner behaviour tree carries no behaviour element');
  }

  // ⑤-b 每一条 <p:anim> 都必须指名至少一个可动画属性。
  const animRe = /<p:anim\b[^>]*>([\s\S]*?)<\/p:anim>/g;
  let anim = animRe.exec(frag);
  while (anim !== null) {
    const list = /<p:attrNameLst>([\s\S]*?)<\/p:attrNameLst>/.exec(anim[1]);
    const named = /<p:attrName>([^<]+)<\/p:attrName>/.exec(list ? list[1] : '');
    if (!named) {
      fail('a <p:anim> names no animatable property (empty <p:attrName/>)', 'E-ANIM-005B');
    }
    anim = animRe.exec(frag);
  }

  // 附加一：fmla 里引用 ppt_x / ppt_y / ppt_w / ppt_h 时必须带 # 前缀。
  const fmlaRe = /fmla="([^"]*)"/g;
  let fmla = fmlaRe.exec(frag);
  while (fmla !== null) {
    const value = fmla[1];
    if (/ppt_[xywh]/.test(value) && /ppt_[xywh]/.test(value.replace(/#ppt_[xywh]/g, ''))) {
      fail(`a fmla value references a shape property without the # prefix ("${value}")`);
    }
    fmla = fmlaRe.exec(frag);
  }

  // 附加二：行为节点的时长是 __DUR__，<p:set> 的时长保持字面值。
  const behaviourRe = /<p:(set|animEffect|animScale|animMotion|animClr|animRot|anim)\b[^>]*>([\s\S]*?)<\/p:\1>/g;
  let behaviourNode = behaviourRe.exec(frag);
  while (behaviourNode !== null) {
    const tag = `p:${behaviourNode[1]}`;
    const durMatch = /<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"/.exec(behaviourNode[2]);
    if (durMatch) {
      if (DURATION_ELEMENTS.indexOf(tag) !== -1 && durMatch[1] !== '__DUR__') {
        fail(`<${tag}> keeps a literal duration ("${durMatch[1]}") instead of __DUR__`);
      }
      if (tag === 'p:set' && durMatch[1] === '__DUR__') {
        fail('<p:set> carries the __DUR__ placeholder (its duration must stay literal)');
      }
    }
    behaviourNode = behaviourRe.exec(frag);
  }
}

/**
 * 全库模板记录（懒加载后的缓存）。
 *
 * @type {Array<object>|null}
 */
let templateRecords = null;

/**
 * 懒加载生成器模块。
 *
 * 必须在函数体内调用：生成器在模块顶层 require 本文件，本文件若在模块顶层再
 * require 生成器，就会形成「生成器 → harness → 生成器」的循环引用。
 *
 * @returns {object} scripts/gen-animation-templates.cjs 的导出命名空间
 */
function loadGenerator() {
  return require(path.join(__dirname, 'gen-animation-templates.cjs'));
}

/**
 * 取出全库模板记录（带缓存，保证结论与调用次数无关）。
 *
 * @returns {Array<object>} extractTemplates() 的 103 条记录
 */
function loadTemplateRecords() {
  if (!templateRecords) {
    templateRecords = loadGenerator().extractTemplates();
  }
  return templateRecords;
}

/**
 * 对全库模板逐条跑 assertTemplate。
 *
 * @returns {{total:number, counts:{entr:number, emph:number, exit:number, path:number}}} 条数与分类计数
 * @throws {Error} 首个违反不变量的模板
 */
function assertAllTemplates() {
  const records = loadTemplateRecords();
  const counts = { entr: 0, emph: 0, exit: 0, path: 0 };
  for (const record of records) {
    assertTemplate(record.xml, { key: record.presetKey, hasGrpId: record.hasGrpId });
    if (Object.prototype.hasOwnProperty.call(counts, record.presetClass)) {
      counts[record.presetClass] += 1;
    }
  }
  return { total: records.length, counts };
}

/**
 * 模板里是否存在把 style.visibility 置为 hidden 的 `<p:set>`。
 *
 * @param {string} xml 模板正文
 * @returns {boolean} 是否存在这样的 `<p:set>`
 */
function hasVisibilityHide(xml) {
  const blocks = xml.match(/<p:set\b[^>]*>[\s\S]*?<\/p:set>/g) || [];
  return blocks.some(
    (block) =>
      block.indexOf('<p:attrName>style.visibility</p:attrName>') !== -1 &&
      block.indexOf('<p:strVal val="hidden"/>') !== -1
  );
}

/**
 * 探针一：占位符覆盖。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 2026-11-24 实测基线
 * @throws {Error} 任一占位符覆盖与实测基线不符
 */
function probePlaceholderCoverage(records, baseline) {
  const expectedTotal = baseline.total;
  const expectedDelayPerTemplate = baseline.delayPerTemplate;
  const expectedDelayTotal = baseline.delayTotal;
  const expectedDurTemplates = baseline.durTemplates;
  const expectedDurAbsent = baseline.durAbsent;
  const expectedGrpIdTemplates = baseline.grpIdTemplates;
  const expectedPlaceholders = baseline.placeholders;

  const seen = new Set();
  const durAbsent = [];
  let delayTotal = 0;
  let durTemplates = 0;
  let grpIdTemplates = 0;

  for (const record of records) {
    const xml = record.xml;
    for (const token of xml.match(/__[A-Z]+__/g) || []) {
      seen.add(token);
    }
    for (const required of ['__ID__', '__SPID__', '__NODETYPE__']) {
      if (xml.indexOf(required) === -1) {
        failWithPrefix(`Template ${record.presetKey}: placeholder ${required} is missing`);
      }
    }
    const delays = countOf(xml, /__DELAY__/g);
    if (delays !== expectedDelayPerTemplate) {
      failWithPrefix(
        `Template ${record.presetKey}: carries ${delays} __DELAY__ (expected ${expectedDelayPerTemplate})`
      );
    }
    delayTotal += delays;
    if (xml.indexOf('__DUR__') === -1) {
      durAbsent.push(record.presetKey);
    } else {
      durTemplates += 1;
    }
    if (xml.indexOf('__GRPID__') !== -1) {
      grpIdTemplates += 1;
    }
  }

  const actualPlaceholders = Array.from(seen).sort();
  const sortedExpected = expectedPlaceholders.slice().sort();
  if (JSON.stringify(actualPlaceholders) !== JSON.stringify(sortedExpected)) {
    failWithPrefix(
      `Library: the placeholder set is [${actualPlaceholders.join(', ')}] ` +
        `(expected [${sortedExpected.join(', ')}])`
    );
  }
  if (records.length !== expectedTotal) {
    failWithPrefix(`Library: ${records.length} template(s) (expected ${expectedTotal})`);
  }
  if (delayTotal !== expectedDelayTotal) {
    failWithPrefix(
      `Library: ${delayTotal} __DELAY__ in total (expected ${expectedDelayTotal})`
    );
  }
  if (durTemplates !== expectedDurTemplates) {
    failWithPrefix(
      `Library: ${durTemplates} template(s) carry __DUR__ (expected ${expectedDurTemplates})`
    );
  }
  const sortedAbsent = durAbsent.slice().sort();
  const sortedDurAbsent = expectedDurAbsent.slice().sort();
  if (JSON.stringify(sortedAbsent) !== JSON.stringify(sortedDurAbsent)) {
    failWithPrefix(
      `Library: the template(s) without __DUR__ are [${sortedAbsent.join(', ')}] ` +
        `(expected [${sortedDurAbsent.join(', ')}])`
    );
  }
  if (grpIdTemplates !== expectedGrpIdTemplates) {
    failWithPrefix(
      `Library: ${grpIdTemplates} template(s) carry __GRPID__ (expected ${expectedGrpIdTemplates})`
    );
  }
}

/**
 * 探针二：退场特征。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 2026-11-24 实测基线
 * @throws {Error} 任一退场特征与实测基线不符
 */
function probeExitCharacteristics(records, baseline) {
  const expectedExitTemplates = baseline.exitTemplates;
  const expectedTransitionOut = baseline.transitionOut;
  const expectedTransitionOutKeys = baseline.transitionOutKeys;

  const exits = records.filter((record) => record.presetClass === 'exit');
  if (exits.length !== expectedExitTemplates) {
    failWithPrefix(
      `Library: ${exits.length} template(s) are presetClass "exit" (expected ${expectedExitTemplates})`
    );
  }

  const transitionOut = [];
  for (const record of records) {
    const hides = hasVisibilityHide(record.xml);
    if (record.presetClass === 'exit') {
      if (!hides) {
        failWithPrefix(
          `Template ${record.presetKey}: the exit template has no <p:set> hiding style.visibility`
        );
      }
      if (record.xml.indexOf('transition="out"') !== -1) {
        transitionOut.push(record.presetKey);
      }
      continue;
    }
    if (record.xml.indexOf('presetClass="exit"') !== -1) {
      failWithPrefix(
        `Template ${record.presetKey}: a non-exit template declares presetClass="exit"`
      );
    }
    if (hides) {
      failWithPrefix(
        `Template ${record.presetKey}: a non-exit template hides style.visibility`
      );
    }
  }

  const actualKeys = transitionOut.slice().sort();
  const sortedExpected = expectedTransitionOutKeys.slice().sort();
  if (actualKeys.length !== expectedTransitionOut) {
    failWithPrefix(
      `Library: ${actualKeys.length} exit template(s) carry transition="out" ` +
        `(expected ${expectedTransitionOut})`
    );
  }
  if (JSON.stringify(actualKeys) !== JSON.stringify(sortedExpected)) {
    failWithPrefix(
      `Library: the transition="out" exit templates are [${actualKeys.join(', ')}] ` +
        `(expected [${sortedExpected.join(', ')}])`
    );
  }
}

/**
 * 探针三：属性白名单。
 *
 * @param {Array<object>} records 全库模板记录
 * @param {object} baseline 2026-11-24 实测基线
 * @throws {Error} 任一属性名越界或正文里混入文本节点
 */
function probeAttributeAllowlist(records, baseline) {
  const allowed = baseline.attrNames;

  for (const record of records) {
    const tags = record.xml.match(/<p:attrName>([^<]*)<\/p:attrName>/g) || [];
    for (const tag of tags) {
      const value = tag.slice('<p:attrName>'.length, tag.length - '</p:attrName>'.length);
      if (allowed.indexOf(value) === -1) {
        failWithPrefix(
          `Template ${record.presetKey}: <p:attrName>${value}</p:attrName> is outside the allow list`
        );
      }
    }
    if (record.xml.indexOf('<a:t') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: the template body carries a text run (<a:t)`);
    }
    if (record.xml.indexOf('<p:txBody') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: the template body carries a <p:txBody>`);
    }
  }
}

/**
 * 探针四：占位符位置与空值。
 *
 * @param {Array<object>} records 全库模板记录
 * @throws {Error} 任一占位符位置错位或出现空替换值
 */
function probePlaceholderPlacement(records) {
  for (const record of records) {
    const xml = record.xml;
    const indefinite = countOf(xml, /delay="indefinite"/g);
    if (indefinite !== 1) {
      failWithPrefix(
        `Template ${record.presetKey}: ${indefinite} delay="indefinite" condition(s) (expected 1)`
      );
    }
    let cursor = xml.indexOf('__DELAY__');
    while (cursor !== -1) {
      const tagStart = xml.lastIndexOf('<p:cond', cursor);
      const tagEnd = xml.indexOf('>', cursor);
      const tag = tagStart === -1 || tagEnd === -1 ? '' : xml.slice(tagStart, tagEnd + 1);
      if (tag !== '<p:cond delay="__DELAY__"/>') {
        failWithPrefix(
          `Template ${record.presetKey}: __DELAY__ does not sit on a <p:cond delay="__DELAY__"/> ` +
            `(found ${tag || '<none>'})`
        );
      }
      cursor = xml.indexOf('__DELAY__', cursor + 1);
    }
    if (xml.indexOf('spid=""') !== -1) {
      failWithPrefix(`Template ${record.presetKey}: carries an empty spid="" replacement`);
    }
    if (/(?<![\w:])id=""/.test(xml)) {
      failWithPrefix(`Template ${record.presetKey}: carries an empty id="" replacement`);
    }
  }
}

/**
 * 把一个普通对象拆成排序后的键值对（比较时忽略键序）。
 *
 * @param {object} value 待拆分的对象
 * @returns {Array<[string, *]>} 排序后的键值对
 */
function sortedEntries(value) {
  return Object.keys(value)
    .sort()
    .map((key) => [key, value[key]]);
}

/**
 * 把 presetClass 序列压成「类×条数」的短描述。
 *
 * @param {string[]} sequence presetClass 序列
 * @returns {string} 短描述（例：emph×22, entr×56, exit×24, path×1）
 */
function describeClassRuns(sequence) {
  const runs = [];
  for (const name of sequence) {
    const last = runs[runs.length - 1];
    if (last && last.name === name) {
      last.count += 1;
      continue;
    }
    runs.push({ name, count: 1 });
  }
  return runs.map((run) => `${run.name}×${run.count}`).join(', ');
}

/**
 * 读出 MANIFEST.json 的原始字节与解析结果。
 *
 * @returns {{raw:Buffer, parsed:object}} 原始字节与解析后的清单
 * @throws {Error} 文件缺失、带 BOM 或不是合法 JSON
 */
function readManifest() {
  const manifestPath = path.join(ANIMATIONS_DIR, 'MANIFEST.json');
  let raw;
  try {
    raw = fs.readFileSync(manifestPath);
  } catch (error) {
    failWithPrefix(`Manifest: cannot read ${manifestPath} (${error.message})`);
  }
  if (raw.length >= 3 && raw[0] === 0xef && raw[1] === 0xbb && raw[2] === 0xbf) {
    failWithPrefix('Manifest: the file starts with a UTF-8 BOM');
  }
  try {
    return { raw, parsed: JSON.parse(raw.toString('utf8')) };
  } catch (error) {
    failWithPrefix(`Manifest: the file is not valid JSON (${error.message})`);
  }
  return null;
}

/**
 * 探针五：MANIFEST 的形状与分表顺序。
 *
 * @returns {number} 清单里的模板条数
 * @throws {Error} 任一形状 / 顺序契约被违反
 */
function probeManifestShapeAndOrder() {
  const manifest = readManifest();
  const data = manifest.parsed;
  const templates = Array.isArray(data.templates) ? data.templates : [];

  if (data.manifestVersion !== 2) {
    failWithPrefix(
      `Manifest: manifestVersion is ${JSON.stringify(data.manifestVersion)} (expected 2)`
    );
  }

  const topKeys = Object.keys(data).sort();
  const expectedTopKeys = MANIFEST_TOP_LEVEL_KEYS.slice().sort();
  if (JSON.stringify(topKeys) !== JSON.stringify(expectedTopKeys)) {
    failWithPrefix(
      `Manifest: the top-level keys are [${topKeys.join(', ')}] ` +
        `(expected [${expectedTopKeys.join(', ')}])`
    );
  }

  const counts = data.counts && typeof data.counts === 'object' ? data.counts : {};
  if (counts.total !== 103) {
    failWithPrefix(`Manifest: counts.total is ${JSON.stringify(counts.total)} (expected 103)`);
  }
  if (counts.total !== templates.length) {
    failWithPrefix(
      `Manifest: counts.total is ${counts.total} but the templates array holds ${templates.length} entr(y)`
    );
  }
  if (counts.slides !== 104) {
    failWithPrefix(`Manifest: counts.slides is ${JSON.stringify(counts.slides)} (expected 104)`);
  }
  const byPresetClass =
    counts.byPresetClass && typeof counts.byPresetClass === 'object' ? counts.byPresetClass : {};
  if (
    JSON.stringify(sortedEntries(byPresetClass)) !== JSON.stringify(sortedEntries(EXPECTED_CLASS_COUNTS))
  ) {
    failWithPrefix(
      `Manifest: counts.byPresetClass is ${JSON.stringify(byPresetClass)} ` +
        `(expected ${JSON.stringify(EXPECTED_CLASS_COUNTS)})`
    );
  }
  if (counts.source !== 'corpus') {
    failWithPrefix(`Manifest: counts.source is ${JSON.stringify(counts.source)} (expected "corpus")`);
  }

  const multiSlide = [];
  for (const template of templates) {
    const key = template && typeof template.key === 'string' ? template.key : '<unknown>';
    const keys = Object.keys(template).sort();
    const expectedKeys = MANIFEST_TEMPLATE_KEYS.slice().sort();
    if (JSON.stringify(keys) !== JSON.stringify(expectedKeys)) {
      failWithPrefix(
        `Manifest: template ${key} has the keys [${keys.join(', ')}] ` +
          `(expected [${expectedKeys.join(', ')}])`
      );
    }
    for (const name of MANIFEST_TEMPLATE_KEYS) {
      if (name === 'easing') {
        continue;
      }
      const value = template[name];
      if (value === undefined || value === null) {
        failWithPrefix(`Manifest: template ${key} has no ${name}`);
      }
      if (typeof value === 'string' && !value.trim()) {
        failWithPrefix(`Manifest: template ${key} has an empty ${name}`);
      }
    }
    const easing = template.easing;
    if (easing !== null) {
      if (!Array.isArray(easing)) {
        failWithPrefix(`Manifest: template ${key} has a non-array easing ${JSON.stringify(easing)}`);
      }
      let previous = null;
      for (const value of easing) {
        if (typeof value !== 'number' || !isFinite(value) || value < 0 || value > 1) {
          failWithPrefix(
            `Manifest: template ${key} carries the easing ${JSON.stringify(value)} ` +
              `(expected a number in [0, 1])`
          );
        }
        if (previous !== null && value <= previous) {
          failWithPrefix(
            `Manifest: template ${key} carries the easing ${JSON.stringify(easing)} ` +
              `(expected strictly ascending, de-duplicated values)`
          );
        }
        previous = value;
      }
    }
    const slides = template.slides;
    if (!Array.isArray(slides) || !slides.length) {
      failWithPrefix(`Manifest: template ${key} has no slide list`);
    }
    if (slides.length > 1) {
      multiSlide.push(template);
    }
  }

  // 分表顺序：先 emph，再 entr，再 exit，最后 path（AC-57 —— 不是字典序）。
  const classSequence = templates.map((template) => template.presetClass);
  const expectedSequence = [];
  for (const name of MANIFEST_CLASS_ORDER) {
    for (let index = 0; index < EXPECTED_CLASS_COUNTS[name]; index += 1) {
      expectedSequence.push(name);
    }
  }
  if (JSON.stringify(classSequence) !== JSON.stringify(expectedSequence)) {
    failWithPrefix(
      `Manifest: the presetClass sequence is ${describeClassRuns(classSequence)} ` +
        `(expected emph×22, entr×56, exit×24, path×1)`
    );
  }

  // 唯一允许承载两页的模板。
  if (multiSlide.length !== 1) {
    failWithPrefix(
      `Manifest: ${multiSlide.length} template(s) span more than one slide (expected exactly 1)`
    );
  }
  const onlyMulti = multiSlide[0];
  if (
    onlyMulti.key !== EXPECTED_MULTI_SLIDE_TEMPLATE.key ||
    JSON.stringify(onlyMulti.slides) !== JSON.stringify(EXPECTED_MULTI_SLIDE_TEMPLATE.slides)
  ) {
    failWithPrefix(
      `Manifest: the multi-slide template is ${onlyMulti.key} ${JSON.stringify(onlyMulti.slides)} ` +
        `(expected ${EXPECTED_MULTI_SLIDE_TEMPLATE.key} ${JSON.stringify(EXPECTED_MULTI_SLIDE_TEMPLATE.slides)})`
    );
  }

  return templates.length;
}

/**
 * 探针六：库容边界（103 条记录的键、正文与分表归属）。
 *
 * @param {Array<object>} records 全库模板记录
 * @returns {number} 通过边界检查的记录条数
 * @throws {Error} 任一边界契约被违反
 */
function probeLibraryCapacityBoundaries(records) {
  const keys = new Set();
  const bodies = new Set();
  const classCounts = { entr: 0, emph: 0, exit: 0, path: 0 };

  for (const record of records) {
    const key = record && record.presetKey ? record.presetKey : '<unknown>';
    if (keys.has(key)) {
      failWithPrefix(`Library: the template key ${key} appears more than once`);
    }
    keys.add(key);

    if (typeof record.xml !== 'string' || !record.xml.trim()) {
      failWithPrefix(`Template ${key}: the template body is empty`);
    }
    if (bodies.has(record.xml)) {
      failWithPrefix(`Library: the template body of ${key} duplicates another template`);
    }
    bodies.add(record.xml);

    const presetClass = record.presetClass;
    if (
      typeof presetClass !== 'string' ||
      !Object.prototype.hasOwnProperty.call(classCounts, presetClass)
    ) {
      failWithPrefix(
        `Template ${key}: the presetClass ${JSON.stringify(presetClass)} is not one of entr / emph / exit / path`
      );
    }
    classCounts[presetClass] += 1;

    const childTnLstAt = record.xml.lastIndexOf('<p:childTnLst>');
    const innerTree = childTnLstAt === -1 ? '' : record.xml.slice(childTnLstAt);
    const behaviour = BEHAVIOUR_ELEMENTS.filter((name) => innerTree.indexOf(`<${name}`) !== -1);
    if (!behaviour.length) {
      failWithPrefix(`Template ${key}: the inner behaviour tree carries no behaviour element`);
    }
  }

  if (
    JSON.stringify(sortedEntries(classCounts)) !== JSON.stringify(sortedEntries(EXPECTED_CLASS_COUNTS))
  ) {
    failWithPrefix(
      `Library: the presetClass counts are ${JSON.stringify(classCounts)} ` +
        `(expected ${JSON.stringify(EXPECTED_CLASS_COUNTS)})`
    );
  }
  if (records.length !== 103) {
    failWithPrefix(`Library: ${records.length} template record(s) (expected 103)`);
  }
  return records.length;
}

/**
 * 跑六组聚合探针（先跑全库断言，再跑探针）。
 *
 * @returns {number} 通过的模板条数
 * @throws {Error} 任一聚合断言与实测基线不符
 */
function probeLibrary() {
  const result = assertAllTemplates();
  const records = loadTemplateRecords();
  const baseline = {
    total: 103,
    delayPerTemplate: 2,
    delayTotal: 206,
    durTemplates: 102,
    durAbsent: ['entrance_appear'],
    grpIdTemplates: 95,
    placeholders: ['__ID__', '__SPID__', '__GRPID__', '__NODETYPE__', '__DUR__', '__DELAY__'],
    exitTemplates: 24,
    transitionOut: 10,
    transitionOutKeys: [
      'exit_fade',
      'exit_wheel_1',
      'exit_wheel_2',
      'exit_wheel_3',
      'exit_wheel_4',
      'exit_wheel_8',
      'exit_wipe_top',
      'exit_wipe_right',
      'exit_wipe_bottom',
      'exit_wipe_left',
    ],
    attrNames: [
      'ppt_x',
      'ppt_y',
      'ppt_w',
      'ppt_h',
      'r',
      'style.rotation',
      'style.visibility',
    ],
  };
  probePlaceholderCoverage(records, baseline);
  probeExitCharacteristics(records, baseline);
  probeAttributeAllowlist(records, baseline);
  probePlaceholderPlacement(records);
  probeManifestShapeAndOrder();
  probeLibraryCapacityBoundaries(records);
  return result.total;
}

/**
 * CLI 入口。
 *
 * @param {string[]} argv 命令行参数
 * @returns {number} 退出码（0 通过、2 缺少 --all）
 */
function main(argv) {
  const args = Array.isArray(argv) ? argv : [];
  if (args.indexOf('--all') === -1) {
    process.stdout.write('usage: node scripts/assert-animation-templates.cjs --all\n');
    return 2;
  }
  const result = assertAllTemplates();
  probeLibrary();
  const counts = result.counts;
  process.stdout.write(
    `OK: ${result.total} template(s) passed assertions ` +
      `(entr=${counts.entr},emph=${counts.emph},exit=${counts.exit},path=${counts.path})\n`
  );
  return 0;
}

module.exports = { assertTemplate, countOf, assertAllTemplates, probeLibrary };

if (require.main === module) {
  let exitCode = 0;
  try {
    exitCode = main(process.argv.slice(2));
  } catch (error) {
    process.stderr.write(`${error && error.message ? error.message : String(error)}\n`);
    exitCode = 1;
  }
  if (exitCode) {
    process.exit(exitCode);
  }
}
