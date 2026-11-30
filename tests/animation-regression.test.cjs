/**
 * tests/animation-regression.test.cjs —— 语料重建后的回归闸门（ROADMAP SC4）。
 *
 * 这个文件把「回归」做成**可被破坏检验的**三层结构：
 *
 *   1. 真库断言 —— 库容 103（四族 entr 56 / emph 22 / exit 24 / path 1）、
 *      注册表 103 个实例键、三种触发（click / meantime / auto）拼出的三层骨架、
 *      编号唯一性、D-89 的 fill 极性；
 *   2. 检测器 —— 每类断言都抽成一个纯函数 `detect*()`，返回错误列表（不直接
 *      console.log），这样同一个检测器既能跑真产物、也能跑注入过的副本；
 *   3. 非空洞注入 —— 对内存里的副本做破坏（少一条模板 / 注册表少一条键 /
 *      一条实例键挂两张模板 / 把 with 段搬到顶层 / 制造重复编号），逐个断言
 *      **检测器**报了错。注入只改内存里的字符串，不写盘、不动生成器。
 *
 * 期望值的来源（PATTERNS 口径：不要在测试里重抄数字）：
 *   - 库容 56 / 22 / 24 / 1 与总数 103、语料 104 页 —— 取自
 *     `scripts/gen-animation-templates.cjs` 导出的 LIBRARY_COUNTS /
 *     EXPECTED_LIBRARY_TOTAL / EXPECTED_CORPUS_PAGES（D-19 的唯一真相源）；
 *   - 注册表面按**条目的 presetClass** 分族（56 / 22 / 24 / 1），不再按名字前缀；
 *     名字前缀口径（emphasis 14 / entrance 64 / exit 24 / path 1）作为**对照**
 *     一并断言 —— 两个口径合计都是 103，差额恰为 8 条 `entrance_spin_*`
 *     （名字前缀是 entrance，模板的 presetClass 是 emph）。
 *
 * Run with: `node tests/animation-regression.test.cjs`
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层 ────────────────────────────────────────────────────────────

const MAX_LOGGED = 160;

function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(value);
  return text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…(${text.length} chars)` : text;
}

let failures = 0;
let checks = 0;

function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${brief(actual)} expected ${brief(expected)}`);
}

function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

function countMatches(xml, re) {
  const flags = re.flags.indexOf('g') === -1 ? `${re.flags}g` : re.flags;
  const found = String(xml).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

/** 取出一批标签的属性表（文档顺序）。 */
function attrsOf(xml, tagPattern) {
  const text = String(xml);
  const flags = tagPattern.flags.indexOf('g') === -1 ? `${tagPattern.flags}g` : tagPattern.flags;
  const re = new RegExp(tagPattern.source, flags);
  const found = [];
  let tag = re.exec(text);
  while (tag !== null) {
    const attrs = {};
    const attrRe = /([A-Za-z_:][-A-Za-z0-9_:.]*)="([^"]*)"/g;
    let attr = attrRe.exec(tag[0]);
    while (attr !== null) {
      attrs[attr[1]] = attr[2];
      attr = attrRe.exec(tag[0]);
    }
    found.push(attrs);
    tag = re.exec(text);
  }
  return found;
}

/**
 * 逐 token 跟踪 `<p:par>` 嵌套，返回每个 par 的区间与深度。
 *
 * 深度口径：tmRoot 的 par = 0，点击组的外层 par = 1，中层 = 2，最内层行为 par = 3。
 */
function parBlocks(xml) {
  const text = String(xml);
  const blocks = [];
  const stack = [];
  const tokenRe = /<p:par\b[^>]*>|<\/p:par>/g;
  let token = tokenRe.exec(text);
  while (token !== null) {
    if (token[0] === '</p:par>') {
      const open = stack.pop();
      if (open) blocks.push({ start: open.start, end: token.index + token[0].length, depth: open.depth });
    } else {
      stack.push({ start: token.index, depth: stack.length });
    }
    token = tokenRe.exec(text);
  }
  return blocks;
}

/** 列出每个带 nodeType 的 cTn 及其所在 par 深度。 */
function behaviourNodes(xml) {
  const text = String(xml);
  const found = [];
  const stack = [];
  const tokenRe = /<p:par\b[^>]*>|<\/p:par>|<p:cTn\b[^>]*>/g;
  let token = tokenRe.exec(text);
  while (token !== null) {
    const raw = token[0];
    if (raw === '</p:par>') {
      stack.pop();
    } else if (raw.indexOf('<p:par') === 0) {
      stack.push(token.index);
    } else {
      const attrs = {};
      const attrRe = /([A-Za-z_:][-A-Za-z0-9_:.]*)="([^"]*)"/g;
      let attr = attrRe.exec(raw);
      while (attr !== null) {
        attrs[attr[1]] = attr[2];
        attr = attrRe.exec(raw);
      }
      if (attrs.nodeType) {
        found.push({
          nodeType: attrs.nodeType,
          id: attrs.id,
          grpId: attrs.grpId,
          presetClass: attrs.presetClass,
          parDepth: stack.length,
        });
      }
    }
    token = tokenRe.exec(text);
  }
  return found;
}

// ── 生成器常量（库容的唯一真相源，D-19） ──────────────────────────────────

const generator = require('../scripts/gen-animation-templates.cjs');

checkTrue(
  '生成器导出 LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL / EXPECTED_CORPUS_PAGES',
  Boolean(generator && generator.LIBRARY_COUNTS && typeof generator.EXPECTED_LIBRARY_TOTAL === 'number'),
  generator
    ? `keys=${Object.keys(generator.LIBRARY_COUNTS || {}).join(',')} total=${generator.EXPECTED_LIBRARY_TOTAL} pages=${generator.EXPECTED_CORPUS_PAGES}`
    : 'generator=null'
);

const LIBRARY_COUNTS = generator.LIBRARY_COUNTS || {};
const EXPECTED_LIBRARY_TOTAL = generator.EXPECTED_LIBRARY_TOTAL || 0;
const EXPECTED_CORPUS_PAGES = generator.EXPECTED_CORPUS_PAGES || 0;

check('语料页数 == 104', EXPECTED_CORPUS_PAGES, 104);
check('模板总数 == 103', EXPECTED_LIBRARY_TOTAL, 103);

// ── 1. 库完整性（103 = 56 + 22 + 24 + 1） ─────────────────────────────────

const LIBRARY_MODULES = [
  { family: 'entr', file: 'src/animations/entrance.ts', exportName: 'entranceTemplates' },
  { family: 'emph', file: 'src/animations/emphasis.ts', exportName: 'emphasisTemplates' },
  { family: 'exit', file: 'src/animations/exit.ts', exportName: 'exitTemplates' },
  { family: 'path', file: 'src/animations/path.ts', exportName: 'pathTemplates' },
];

function loadLibrary() {
  const library = {};
  for (const entry of LIBRARY_MODULES) {
    const mod = loadTsModule(entry.file);
    library[entry.family] = mod[entry.exportName] || null;
  }
  return library;
}

/**
 * 库容检测器：条数、presetClass 与家族一致、presetKey 字段与键名一致、正文非空。
 *
 * @param {Record<string, Object>} library 四族模板表
 * @param {Record<string, number>} counts 每族期望条数
 * @param {number} total 期望总条数
 * @returns {Array<{code: string, message: string}>} 错误列表（空数组 = 通过）
 */
function detectLibrary(library, counts, total) {
  const errors = [];
  let sum = 0;
  for (const family of Object.keys(counts)) {
    const table = library[family];
    if (!table) {
      errors.push({ code: 'E-LIB-MISSING', message: `家族 "${family}" 的模板表不存在` });
      continue;
    }
    const keys = Object.keys(table);
    sum += keys.length;
    if (keys.length !== counts[family]) {
      errors.push({
        code: 'E-LIB-COUNT',
        message: `家族 "${family}" 有 ${keys.length} 条模板，期望 ${counts[family]} 条`,
      });
    }
    for (const key of keys) {
      const template = table[key];
      if (!template || typeof template.xml !== 'string' || !template.xml.length) {
        errors.push({ code: 'E-LIB-BODY', message: `模板 ${key} 没有正文` });
        continue;
      }
      if (template.presetKey !== key) {
        errors.push({ code: 'E-LIB-KEY', message: `模板 ${key} 的 presetKey 字段是 "${template.presetKey}"` });
      }
      if (template.presetClass !== family) {
        errors.push({
          code: 'E-LIB-FAMILY',
          message: `模板 ${key} 的 presetClass 是 "${template.presetClass}"，与家族 "${family}" 不一致`,
        });
      }
    }
  }
  if (sum !== total) {
    errors.push({ code: 'E-LIB-TOTAL', message: `库容 ${sum} 条，期望 ${total} 条` });
  }
  return errors;
}

const library = loadLibrary();
const libraryErrors = detectLibrary(library, LIBRARY_COUNTS, EXPECTED_LIBRARY_TOTAL);
check('真库：库容检测器无错误', libraryErrors, []);

check('入场族按生成器常量（entr）', Object.keys(library.entr).length, LIBRARY_COUNTS.entr);
check('强调族按生成器常量（emph）', Object.keys(library.emph).length, LIBRARY_COUNTS.emph);
check('退场族按生成器常量（exit）', Object.keys(library.exit).length, LIBRARY_COUNTS.exit);
check('路径族按生成器常量（path）', Object.keys(library.path).length, LIBRARY_COUNTS.path);
check(
  '四族模板总数 == EXPECTED_LIBRARY_TOTAL',
  Object.keys(LIBRARY_COUNTS).reduce((sum, family) => sum + Object.keys(library[family] || {}).length, 0),
  EXPECTED_LIBRARY_TOTAL
);

// ── 2. 注册表：103 个实例键，按 presetClass 分族 + 按名字前缀分族对照 ─────

const registry = loadTsModule('src/animations/registry.ts');
checkTrue('注册表模块已就位', Boolean(registry && registry.ANIMATION_REGISTRY));

/** 按条目的 presetClass 分族（新口径）。 */
const EXPECTED_CLASS_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };
/** 按名字前缀分族（对照口径；8 条 entrance_spin_* 的 presetClass 是 emph）。 */
const EXPECTED_PREFIX_COUNTS = { emphasis: 14, entrance: 64, exit: 24, path: 1 };

/**
 * 注册表检测器：总数、两个口径的分族计数、单实例键、可解析。
 *
 * @param {any} reg 注册表模块
 * @returns {Array<{code: string, message: string}>} 错误列表
 */
function detectRegistry(reg) {
  const errors = [];
  if (!reg || typeof reg.listEffects !== 'function' || typeof reg.resolveEffect !== 'function') {
    return [{ code: 'E-REG-MISSING', message: '注册表没有导出 listEffects / resolveEffect' }];
  }
  const names = Object.keys(reg.ANIMATION_REGISTRY).sort();
  if (names.length !== EXPECTED_LIBRARY_TOTAL) {
    errors.push({ code: 'E-REG-TOTAL', message: `注册表 ${names.length} 个实例键，期望 ${EXPECTED_LIBRARY_TOTAL} 个` });
  }

  const byClass = {};
  const byPrefix = {};
  for (const name of names) {
    const entry = reg.ANIMATION_REGISTRY[name];
    byClass[entry.presetClass] = (byClass[entry.presetClass] || 0) + 1;
    const cut = name.indexOf('_');
    const prefix = cut === -1 ? name : name.slice(0, cut);
    byPrefix[prefix] = (byPrefix[prefix] || 0) + 1;
  }
  for (const family of Object.keys(EXPECTED_CLASS_COUNTS)) {
    if ((byClass[family] || 0) !== EXPECTED_CLASS_COUNTS[family]) {
      errors.push({
        code: 'E-REG-CLASS',
        message: `presetClass "${family}" 有 ${byClass[family] || 0} 条，期望 ${EXPECTED_CLASS_COUNTS[family]} 条`,
      });
    }
  }
  for (const prefix of Object.keys(EXPECTED_PREFIX_COUNTS)) {
    if ((byPrefix[prefix] || 0) !== EXPECTED_PREFIX_COUNTS[prefix]) {
      errors.push({
        code: 'E-REG-PREFIX',
        message: `名字前缀 "${prefix}" 有 ${byPrefix[prefix] || 0} 条，期望 ${EXPECTED_PREFIX_COUNTS[prefix]} 条`,
      });
    }
  }

  for (const name of names) {
    const entry = reg.ANIMATION_REGISTRY[name];
    if (!Array.isArray(entry.presetKeys) || entry.presetKeys.length !== 1 || entry.presetKeys[0] !== name) {
      errors.push({ code: 'E-REG-KEYS', message: `实例键 "${name}" 的 presetKeys 不是 [自己]` });
    }
    let resolved = null;
    try {
      resolved = reg.resolveEffect(name);
    } catch (error) {
      errors.push({ code: 'E-REG-RESOLVE', message: `效果 "${name}" 解析抛错：${error && error.message}` });
      continue;
    }
    if (!Array.isArray(resolved.templates) || resolved.templates.length !== 1 || !resolved.templates[0].length) {
      errors.push({ code: 'E-REG-TEMPLATES', message: `效果 "${name}" 的模板正文不成对` });
    }
  }
  return errors;
}

check('真注册表：注册表检测器无错误', detectRegistry(registry), []);

if (registry) {
  const names = Object.keys(registry.ANIMATION_REGISTRY).sort();
  check('注册表恰好 103 个实例键', names.length, 103);
  check('listEffects() 也是 103', registry.listEffects().length, 103);

  const classCounts = {};
  const prefixCounts = {};
  for (const name of names) {
    const entry = registry.ANIMATION_REGISTRY[name];
    classCounts[entry.presetClass] = (classCounts[entry.presetClass] || 0) + 1;
    const prefix = name.slice(0, name.indexOf('_'));
    prefixCounts[prefix] = (prefixCounts[prefix] || 0) + 1;
  }
  // 按期望键序重排，避免对象键序影响 JSON.stringify 比较。
  const classCountsOrdered = {};
  for (const family of Object.keys(EXPECTED_CLASS_COUNTS)) {
    classCountsOrdered[family] = classCounts[family] || 0;
  }
  check('presetClass 口径：entr 56 / emph 22 / exit 24 / path 1', classCountsOrdered, EXPECTED_CLASS_COUNTS);
  check('名字前缀口径：emphasis 14 / entrance 64 / exit 24 / path 1', prefixCounts, EXPECTED_PREFIX_COUNTS);

  // 双口径对照：合计都是 103，差额恰为 8 条 entrance_spin_*（名字前缀 entrance、
  // 模板 presetClass emph）。
  const classTotal = Object.keys(classCounts).reduce((sum, family) => sum + classCounts[family], 0);
  const prefixTotal = Object.keys(prefixCounts).reduce((sum, prefix) => sum + prefixCounts[prefix], 0);
  const spin = names.filter((name) => /^entrance_spin_/.test(name));
  check('双口径合计：presetClass 口径 == 103', classTotal, 103);
  check('双口径合计：名字前缀口径 == 103', prefixTotal, 103);
  check('差额来自 8 条 entrance_spin_*', spin.length, 8);
  check(
    '两个口径的差额 == entrance_spin_* 条数',
    Math.abs(prefixCounts.entrance - classCounts.entr),
    spin.length
  );
  check(
    '8 条 entrance_spin_* 的 presetClass 都是 emph',
    spin.filter((name) => registry.ANIMATION_REGISTRY[name].presetClass !== 'emph'),
    []
  );
}

// ── 3. 三种触发（click / meantime / auto）的拼装结构 ─────────────────────

const engine = loadTsModule('src/animations/engine.ts');
checkTrue('引擎模块已就位（buildPageAnimationTiming 已导出）', Boolean(
  engine && typeof engine.buildPageAnimationTiming === 'function'
));

/**
 * 每个行为 cTn 外面恰好有 4 层 `<p:par>`：
 *   tmRoot(0) → 点击组外层(1) → 中层(2) → 该效果段自己的行为 par(3)。
 *
 * with / after 段挂在**中层**的 `<p:childTnLst>` 里，与点击段的行为 par 并排。
 * 「搬到顶层」会把段 par 提到 tmRoot 之下，深度塌成 2 ⇒ E-TRIG-DEPTH。
 */
const EXPECTED_PAR_DEPTH = { clickEffect: 4, withEffect: 4, afterEffect: 4 };

function detectTriggerStructure(xml, expected) {
  const errors = [];
  const nodes = behaviourNodes(xml).filter((node) =>
    Object.prototype.hasOwnProperty.call(EXPECTED_PAR_DEPTH, node.nodeType)
  );

  for (const nodeType of Object.keys(expected)) {
    const count = nodes.filter((node) => node.nodeType === nodeType).length;
    if (count !== expected[nodeType]) {
      errors.push({ code: 'E-TRIG-COUNT', message: `${nodeType} 段 ${count} 条，期望 ${expected[nodeType]} 条` });
    }
  }

  for (const node of nodes) {
    const depth = EXPECTED_PAR_DEPTH[node.nodeType];
    if (node.parDepth !== depth) {
      errors.push({
        code: 'E-TRIG-DEPTH',
        message: `${node.nodeType} 段（cTn id=${node.id}）在 ${node.parDepth} 层 <p:par> 里，期望 ${depth} 层`,
      });
    }
  }

  const topLevel = nodes.filter((node) => node.parDepth <= 2);
  if (topLevel.length) {
    errors.push({
      code: 'E-TRIG-TOPLEVEL',
      message: `有 ${topLevel.length} 段行为挂在顶层 p:par 上：${topLevel.map((node) => node.nodeType).join(',')}`,
    });
  }

  return errors;
}

function makeHost() {
  return { _slideObjects: [{ _type: 'text', options: { id: 'card-a' } }] };
}

function buildThreeTriggerPage() {
  return engine.buildPageAnimationTiming(
    makeHost(),
    [
      { elId: 'card-a', config: { effect: 'entrance_fade', duration: 1000, trigger: 'click' } },
      { elId: 'card-a', config: { effect: 'exit_fade', duration: 500, trigger: 'meantime' } },
      { elId: 'card-a', config: { effect: 'entrance_fade', duration: 800, trigger: 'auto' } },
    ],
    'addAnimation'
  );
}

if (engine && typeof engine.buildPageAnimationTiming === 'function') {
  let pageXml = '';
  let buildError = null;
  try {
    pageXml = buildThreeTriggerPage().xml;
  } catch (error) {
    buildError = error;
  }
  checkTrue('三种触发共存的一页能渲染（click + meantime + auto）', buildError === null, buildError ? buildError.message : '');

  if (!buildError) {
    const triggerErrors = detectTriggerStructure(pageXml, { clickEffect: 1, withEffect: 1, afterEffect: 1 });
    check('真页：三种触发的结构检测器无错误', triggerErrors, []);

    const nodes = behaviourNodes(pageXml).filter((node) =>
      Object.prototype.hasOwnProperty.call(EXPECTED_PAR_DEPTH, node.nodeType)
    );
    check('真页：nodeType 依次 clickEffect / withEffect / afterEffect', nodes.map((node) => node.nodeType), [
      'clickEffect',
      'withEffect',
      'afterEffect',
    ]);
    check('真页：点击组只有 1 个外层 par（深度 1）', parBlocks(pageXml).filter((block) => block.depth === 1).length, 1);
    check('真页：三个行为 cTn 都在 4 层 par 里', nodes.map((node) => node.parDepth), [4, 4, 4]);
    check('真页：最内层行为 par 恰好 3 个', parBlocks(pageXml).filter((block) => block.depth === 3).length, 3);

    // D3-33：默认不输出 bldLst / bldP。
    check('真页：默认不写 <p:bldLst>', pageXml.indexOf('<p:bldLst>'), -1);
    check('真页：默认不写 <p:bldP>', countMatches(pageXml, /<p:bldP\b/g), 0);

    // 第一个效果不能是 auto：构造期就要抛错。
    let firstAutoError = null;
    try {
      engine.buildPageAnimationTiming(
        makeHost(),
        [{ elId: 'card-a', config: { effect: 'entrance_fade', duration: 500, trigger: 'auto' } }],
        'addAnimation'
      );
    } catch (error) {
      firstAutoError = error;
    }
    checkTrue('第一个效果是 auto ⇒ 构造期抛错', Boolean(firstAutoError), firstAutoError ? firstAutoError.message : '没有抛错');
    checkTrue(
      '第一个效果是 auto ⇒ 错误前缀是 "ERROR: "',
      Boolean(firstAutoError) && /^ERROR: /.test(firstAutoError.message),
      firstAutoError ? firstAutoError.message.slice(0, 80) : ''
    );
  }
}

// ── 4. 编号唯一性（cTn id / grpId 页面内唯一；默认无 bldLst） ─────────────

/**
 * 编号检测器。
 *
 * @param {string} xml 整页 `<p:timing>` 片段
 * @returns {Array<{code: string, message: string}>} 错误列表
 */
function detectIds(xml) {
  const errors = [];

  const ctnAttrs = attrsOf(xml, /<p:cTn\b[^>]*>/);
  const ids = ctnAttrs.map((attrs) => attrs.id).filter((id) => id !== undefined);
  for (const id of ids) {
    if (!/^\d+$/.test(id)) {
      errors.push({ code: 'E-ID-NUMERIC', message: `<p:cTn id="${id}"> 不是纯数字` });
    }
  }
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) {
    errors.push({
      code: 'E-ID-DUPLICATE',
      message: `<p:cTn id> 重复：${duplicates.filter((id, i) => duplicates.indexOf(id) === i).join(',')}`,
    });
  }

  const grpIds = ctnAttrs.map((attrs) => attrs.grpId).filter((grpId) => grpId !== undefined);
  const grpDup = grpIds.filter((grpId, index) => grpIds.indexOf(grpId) !== index);
  if (grpDup.length) {
    errors.push({
      code: 'E-GRP-DUPLICATE',
      message: `grpId 在页面内重复：${grpDup.filter((id, i) => grpDup.indexOf(id) === i).join(',')}`,
    });
  }

  // 默认形态：没有 <p:bldLst>，也不该有 <p:bldP>。
  const bldLists = countMatches(xml, /<p:bldLst>/g);
  const bldPs = countMatches(xml, /<p:bldP\b/g);
  if (bldLists === 0 && bldPs !== 0) {
    errors.push({ code: 'E-BLD-STRAY', message: `没有 <p:bldLst> 却出现了 ${bldPs} 条 <p:bldP>` });
  }
  if (bldLists > 0) {
    const bldGrpIds = attrsOf(xml, /<p:bldP\b[^>]*>/).map((attrs) => attrs.grpId).filter((grpId) => grpId !== undefined);
    const grpSet = grpIds.slice().sort().join(',');
    const bldSet = bldGrpIds.slice().sort().join(',');
    if (grpSet !== bldSet) {
      errors.push({ code: 'E-BLD-MISMATCH', message: `grpId 集合 [${grpSet}] 与 <p:bldP> 的 [${bldSet}] 不一致` });
    }
  }

  return errors;
}

if (engine && typeof engine.buildPageAnimationTiming === 'function') {
  const pageXml = buildThreeTriggerPage().xml;
  check('真页：编号唯一性检测器无错误', detectIds(pageXml), []);
  check(
    '真页：cTn id 条数 == 唯一 id 数',
    attrsOf(pageXml, /<p:cTn\b[^>]*>/).length,
    attrsOf(pageXml, /<p:cTn\b[^>]*>/).filter((attrs, index, all) => all.findIndex((other) => other.id === attrs.id) === index).length
  );
}

// ── 5. D-89：退场族本体 fill 极性 ────────────────────────────────────────

const exitTemplates = Object.keys(library.exit);
check('退场族 24 条模板', exitTemplates.length, LIBRARY_COUNTS.exit);

const badFill = [];
for (const key of exitTemplates) {
  const xml = library.exit[key].xml;
  if (/fill="remove"/.test(xml)) {
    badFill.push({ key, reason: 'contains fill="remove"' });
    continue;
  }
  const inner = attrsOf(xml, /<p:cTn\b[^>]*presetID=[^>]*>/);
  if (!inner.length || inner[0].fill !== 'hold') {
    badFill.push({ key, fill: inner.length ? inner[0].fill : '<no inner cTn>' });
  }
}
check('D-89：24 条退场模板的本体内层 cTn 都是 fill="hold"', badFill, []);

// ── 6. 非空洞：注入破坏后检测器必须报错（ROADMAP SC4） ───────────────────
//
// 全部只改内存里的副本：不写盘、不改生成器、不改仓库里的任何文件。

// 6.1 少一条模板
function libraryWithoutOne(sourceLibrary, family, index) {
  const keys = Object.keys(sourceLibrary[family] || {});
  const copy = Object.assign({}, sourceLibrary);
  copy[family] = Object.assign({}, sourceLibrary[family]);
  const key = keys[index === undefined ? keys.length - 1 : index];
  delete copy[family][key];
  return { library: copy, key };
}

const missing = libraryWithoutOne(library, 'exit');
const missingErrors = detectLibrary(missing.library, LIBRARY_COUNTS, EXPECTED_LIBRARY_TOTAL);
checkTrue('注入「少一条模板」⇒ 库容检测器报错', missingErrors.length > 0, `漏掉的键 ${missing.key}，错误 ${brief(missingErrors.map((one) => one.code))}`);
checkTrue('注入「少一条模板」⇒ 错误码含 E-LIB-COUNT', missingErrors.some((one) => one.code === 'E-LIB-COUNT'), brief(missingErrors.map((one) => one.code)));
checkTrue('注入「少一条模板」⇒ 总数错误码 E-LIB-TOTAL', missingErrors.some((one) => one.code === 'E-LIB-TOTAL'), brief(missingErrors.map((one) => one.code)));

// 6.2 注册表副本：少一条 / 一条实例键挂两张模板
function registryWithoutOne(reg, name) {
  const copy = Object.create(null);
  Object.assign(copy, reg.ANIMATION_REGISTRY);
  delete copy[name];
  return {
    listEffects: () => Object.keys(copy),
    resolveEffect: reg.resolveEffect,
    ANIMATION_REGISTRY: copy,
  };
}
const droppedName = Object.keys(registry.ANIMATION_REGISTRY).sort()[0];
const regMissingErrors = detectRegistry(registryWithoutOne(registry, droppedName));
checkTrue('注入「注册表少一条实例键」⇒ 注册表检测器报错', regMissingErrors.length > 0, `漏掉的键 ${droppedName}，错误 ${brief(regMissingErrors.map((one) => one.code))}`);
checkTrue('注入「注册表少一条键」⇒ 错误码含 E-REG-TOTAL', regMissingErrors.some((one) => one.code === 'E-REG-TOTAL'), brief(regMissingErrors.map((one) => one.code)));

function registryWithCombo(reg, name) {
  const copy = Object.create(null);
  Object.assign(copy, reg.ANIMATION_REGISTRY);
  copy[name] = Object.assign({}, copy[name], { presetKeys: [name, 'entrance_bounce'] });
  return {
    listEffects: () => Object.keys(copy),
    resolveEffect: reg.resolveEffect,
    ANIMATION_REGISTRY: copy,
  };
}
const comboErrors = detectRegistry(registryWithCombo(registry, 'entrance_fade'));
checkTrue('注入「一条实例键挂两张模板」⇒ 注册表检测器报错', comboErrors.length > 0, brief(comboErrors.map((one) => one.code)));
checkTrue('注入「组合体复活」⇒ 错误码含 E-REG-KEYS', comboErrors.some((one) => one.code === 'E-REG-KEYS'), brief(comboErrors.map((one) => one.code)));

// 6.3 把 with 段从中层搬到顶层
function moveWithSegmentToTopLevel(xml) {
  const withBlocks = parBlocks(xml).filter(
    (block) => String(xml).slice(block.start, block.end).indexOf('nodeType="withEffect"') !== -1
  );
  if (!withBlocks.length) {
    throw new Error('注入夹具失效：没找到含 withEffect 的 par 块');
  }
  const segment = withBlocks.reduce((smallest, block) =>
    block.end - block.start <= smallest.end - smallest.start ? block : smallest
  );
  const blockText = String(xml).slice(segment.start, segment.end);
  const removed = String(xml).slice(0, segment.start) + String(xml).slice(segment.end);
  const groups = parBlocks(removed).filter((block) => block.depth === 1);
  if (!groups.length) {
    throw new Error('注入夹具失效：没找到点击组（深度 1 的 par）');
  }
  const target = groups[groups.length - 1];
  return removed.slice(0, target.end) + blockText + removed.slice(target.end);
}

{
  const pageXml = buildThreeTriggerPage().xml;
  let moved = '';
  let moveError = null;
  try {
    moved = moveWithSegmentToTopLevel(pageXml);
  } catch (error) {
    moveError = error;
  }
  checkTrue('注入夹具：with 段可以被搬到顶层', moveError === null, moveError ? moveError.message : '');
  if (!moveError) {
    const movedErrors = detectTriggerStructure(moved, { clickEffect: 1, withEffect: 1, afterEffect: 1 });
    checkTrue('注入「with 段搬到顶层」⇒ 触发结构检测器报错', movedErrors.length > 0, brief(movedErrors.map((one) => one.code)));
    checkTrue('注入「with 段搬到顶层」⇒ 错误码含 E-TRIG-DEPTH', movedErrors.some((one) => one.code === 'E-TRIG-DEPTH'), brief(movedErrors.map((one) => one.code)));
    checkTrue('注入后的副本确实与真页不同（夹具真的改了东西）', moved !== pageXml, `真页 ${pageXml.length} 字符 / 注入版 ${moved.length} 字符`);
  }
}

// 6.4 编号重复
function duplicateBehaviourId(xml) {
  const owner = attrsOf(xml, /<p:cTn\b[^>]*>/).filter((attrs) => attrs.nodeType === 'clickEffect')[0];
  const withRe = /<p:cTn\b[^>]*nodeType="withEffect"[^>]*>/;
  const match = withRe.exec(String(xml));
  if (!owner || !match) {
    throw new Error('注入夹具失效：没找到 clickEffect / withEffect 的行为 cTn');
  }
  const replaced = match[0].replace(/id="[^"]*"/, `id="${owner.id}"`);
  return String(xml).slice(0, match.index) + replaced + String(xml).slice(match.index + match[0].length);
}

{
  const pageXml = buildThreeTriggerPage().xml;
  let duplicated = '';
  let dupError = null;
  try {
    duplicated = duplicateBehaviourId(pageXml);
  } catch (error) {
    dupError = error;
  }
  checkTrue('注入夹具：可以制造重复的 cTn id', dupError === null, dupError ? dupError.message : '');
  if (!dupError) {
    const dupErrors = detectIds(duplicated);
    checkTrue('注入「编号重复」⇒ 编号检测器报错', dupErrors.length > 0, brief(dupErrors.map((one) => one.code)));
    checkTrue('注入「编号重复」⇒ 错误码含 E-ID-DUPLICATE', dupErrors.some((one) => one.code === 'E-ID-DUPLICATE'), brief(dupErrors.map((one) => one.code)));
    checkTrue('注入后的副本确实与真页不同（夹具真的改了东西）', duplicated !== pageXml, `真页 ${pageXml.length} 字符 / 注入版 ${duplicated.length} 字符`);
  }
}

// ── 7. R2 条件式回归门（D3-33 / D3-34）：缺省即不适用、开启即双向覆盖 ──
//
// GAP-B：validate.ts 的 R2 在 03-02（a32843a6）改成条件式，但唯一的现有测试
// tests/animation-validation.test.cjs 在本阶段是确定性 SKIP，所以这段生产行为
// 一直没有活断言。这里直接喂整页 XML（含 p:timing 与 R3 需要的 p:cNvPr）。

const validation = loadTsModule('src/animations/validate.ts');
checkTrue(
  '校验模块已就位（validateAnimationTiming 已导出）',
  Boolean(validation && typeof validation.validateAnimationTiming === 'function')
);

const SLIDE_OPEN =
  '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
  '<p:cSld><p:spTree><p:sp><p:nvSpPr><p:cNvPr id="2" name="card-a"/></p:nvSpPr></p:sp></p:spTree></p:cSld>';
const SLIDE_CLOSE = '</p:sld>';

/**
 * 用引擎生产路径渲染一页整页 XML（含 p:timing 与 p:cNvPr）。
 *
 * @param {boolean} emitBuildList 是否输出 <p:bldLst>
 * @returns {string} 整页 XML
 */
function wholePageXml(emitBuildList) {
  const timing = engine.buildPageAnimationTiming(
    makeHost(),
    [
      { elId: 'card-a', config: { effect: 'entrance_fade', duration: 1000, trigger: 'click' } },
      { elId: 'card-a', config: { effect: 'exit_fade', duration: 500, trigger: 'meantime' } },
      { elId: 'card-a', config: { effect: 'entrance_fade', duration: 800, trigger: 'auto' } },
    ],
    'addAnimation',
    emitBuildList
  );
  return `${SLIDE_OPEN}${timing.xml}${SLIDE_CLOSE}`;
}

/** 取某一条规则的结果。 */
function validationRule(report, rule) {
  return report.rules.filter((one) => one.rule === rule)[0];
}

if (validation && typeof validation.validateAnimationTiming === 'function') {
  // 情形 1：缺省形态（引擎默认不写 bldLst）⇒ R2 必须判 na，不得判 fail。
  // 若回归成旧的「没有 bldLst 就是违规」，这条断言必须变红。
  const defaultReport = validation.validateAnimationTiming(wholePageXml(false));
  const defaultR2 = validationRule(defaultReport, 'R2');
  check('R2 缺省：status === na', defaultR2.status, 'na');
  check('R2 缺省：没有违规条目', defaultR2.violations.length, 0);
  checkTrue(
    'R2 缺省：note 是非空字符串并说明「缺省」与「不适用」',
    typeof defaultR2.note === 'string' &&
      defaultR2.note.length > 0 &&
      defaultR2.note.indexOf('缺省') !== -1 &&
      defaultR2.note.indexOf('不适用') !== -1,
    brief(defaultR2.note)
  );

  // 情形 2：显式开启 bldLst（与页内 grpId 双向覆盖）⇒ R2 必须判 pass。
  const emitXml = wholePageXml(true);
  const emitReport = validation.validateAnimationTiming(emitXml);
  const emitR2 = validationRule(emitReport, 'R2');
  check('R2 开启：status === pass', emitR2.status, 'pass');
  check('R2 开启：没有违规条目', emitR2.violations.length, 0);
  check('R2 开启：整页恰好 3 条 bldP', attrsOf(emitXml, /<p:bldP\b[^>]*>/g).length, 3);

  // 情形 3：在内存里删掉 grpId="1" 的那条 bldP ⇒ 该 grpId 变成孤儿，R2 必须判 fail。
  const orphanedXml = emitXml.replace(/<p:bldP\b[^>]*\bgrpId="1"[^>]*\/>/, '');
  checkTrue('R2 注入夹具：确实删掉了一条 bldP', orphanedXml !== emitXml, `长度 ${emitXml.length} → ${orphanedXml.length}`);
  check('R2 注入夹具：删后剩 2 条 bldP', attrsOf(orphanedXml, /<p:bldP\b[^>]*>/g).length, 2);
  const orphanedReport = validation.validateAnimationTiming(orphanedXml);
  const orphanedR2 = validationRule(orphanedReport, 'R2');
  check('R2 注入：status === fail', orphanedR2.status, 'fail');
  checkTrue(
    'R2 注入：违规点名孤立的 grpId="1" 且说明没有对应 bldP',
    orphanedR2.violations.some(
      (violation) =>
        violation.message.indexOf('grpId="1"') !== -1 &&
        violation.message.indexOf('没有对应的 <p:bldP>') !== -1
    ),
    brief(orphanedR2.violations.map((violation) => violation.message))
  );
}

// ── 收尾 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(failures === 0 ? `ALL ANIMATION REGRESSION TESTS PASS (${checks} checks)` : `${failures} of ${checks} checks FAILED`);
process.exit(failures === 0 ? 0 : 1);
