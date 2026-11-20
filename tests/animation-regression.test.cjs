/**
 * tests/animation-regression.test.cjs —— 阶段 05 的回归闸门（ROADMAP SC4）。
 *
 * 这个文件把「回归」做成**可被破坏检验的**三层结构：
 *
 *   1. 真库断言 —— 库容 168（四族 88/37/42/1）、注册表 117 个效果名（58/46/12/1）
 *      全部可解析、三种触发（click / meantime / auto）拼出的三层骨架、编号
 *      唯一性、D-89 的 fill 极性；
 *   2. 检测器 —— 每类断言都抽成一个纯函数 `detect*()`，返回错误列表（不直接
 *      console.log），这样同一个检测器既能跑真产物、也能跑注入过的副本；
 *   3. 非空洞注入 —— 对内存里的副本做三种破坏（少一条模板 / 把 with 段搬到
 *      顶层 / 制造重复编号），逐个断言**检测器**报了错。注入只改内存里的字符串，
 *      不写盘、不动生成器（D-35 的写盘闸门只管 `src/animations/*.ts`）。
 *
 *   4. 库级写盘闸门 —— 库内每条模板各铺一页，过**默认开启**的写盘闸门；并在
 *      内存副本里改坏一条模板，证明这条断言会翻红（计划 05-07 / G-1）。

 * 期望值的来源（PATTERNS 口径：不要在测试里重抄数字）：
 *   - 库容 88 / 37 / 42 / 1、总数 168 —— 取自 scripts/gen-animation-templates.cjs
 *     导出的 LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL（D-19 的唯一真相源）；
 *   - 注册表 58 / 46 / 12 / 1 —— 取自 .planning/PROJECT.md:124 的「117 个效果名」
 *     口径（入场 58 + 退场 46 + 强调 12 + 路径 1）。注册表自己的 listEffects()
 *     长度不当期望值，否则「表里少一条」也会自洽通过。
 *
 * 与本文档同族的回归：
 *   tests/animation-templates.test.cjs（模板不变量）
 *   tests/animation-engine.test.cjs（SC5 结构断言）
 *   tests/animation-combo-group.test.cjs（组合体同一点击组）
 *   tests/animation-fill-polarity.test.cjs（fill 极性）
 *
 * Run with: `node tests/animation-regression.test.cjs`
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { loadTsModule } = require('./load-animation-module.cjs');

const REPO_ROOT = path.join(__dirname, '..');
const ANIMATIONS_DIR = path.join(REPO_ROOT, 'src', 'animations');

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
 * 深度口径与 tests/animation-combo-group.test.cjs 的 parDepth() 一致：
 * tmRoot 的 par = 0，点击组的外层 par = 1，中层 = 2，最内层行为 par = 3。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{start: number, end: number, depth: number}>} par 列表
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

/**
 * 列出每个带 `nodeType` 的行为 cTn 及其所在 par 深度。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{nodeType: string, id: string, grpId: string, presetClass: string, parDepth: number}>} 行为节点
 */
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

let generator = null;
try {
  generator = require('../scripts/gen-animation-templates.cjs');
} catch (error) {
  console.log(`NOTE  scripts/gen-animation-templates.cjs 加载失败：${error && error.message}`);
}

checkTrue(
  '生成器导出 LIBRARY_COUNTS / EXPECTED_LIBRARY_TOTAL（计数真相源，不再由测试重抄）',
  Boolean(generator && generator.LIBRARY_COUNTS && typeof generator.EXPECTED_LIBRARY_TOTAL === 'number'),
  generator ? `keys=${Object.keys(generator.LIBRARY_COUNTS || {}).join(',')} total=${generator.EXPECTED_LIBRARY_TOTAL}` : 'generator=null'
);

const LIBRARY_COUNTS = (generator && generator.LIBRARY_COUNTS) || {};
const EXPECTED_LIBRARY_TOTAL = (generator && generator.EXPECTED_LIBRARY_TOTAL) || 0;

// ── 1. 库完整性（168 = 88 + 37 + 42 + 1） ────────────────────────────────

const LIBRARY_MODULES = [
  { family: 'entr', file: 'src/animations/entrance.ts', exportName: 'entranceTemplates' },
  { family: 'emph', file: 'src/animations/emphasis.ts', exportName: 'emphasisTemplates' },
  { family: 'exit', file: 'src/animations/exit.ts', exportName: 'exitTemplates' },
  { family: 'path', file: 'src/animations/path.ts', exportName: 'pathTemplates' },
];

/** 装载四族模板表（就是引擎真正用的那四张表）。 */
function loadLibrary() {
  const library = {};
  for (const entry of LIBRARY_MODULES) {
    const mod = loadTsModule(entry.file);
    library[entry.family] = mod[entry.exportName] || null;
  }
  return library;
}

/**
 * 库容检测器。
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
      if (key.indexOf(`${family}:`) !== 0) {
        errors.push({ code: 'E-LIB-FAMILY', message: `模板 ${key} 的键前缀与家族 "${family}" 不一致` });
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

check('入场族按生成器常量（entr）', Object.keys(library.entr || {}).length, LIBRARY_COUNTS.entr);
check('强调族按生成器常量（emph）', Object.keys(library.emph || {}).length, LIBRARY_COUNTS.emph);
check('退场族按生成器常量（exit）', Object.keys(library.exit || {}).length, LIBRARY_COUNTS.exit);
check('路径族按生成器常量（path）', Object.keys(library.path || {}).length, LIBRARY_COUNTS.path);
check('四族模板总数 == EXPECTED_LIBRARY_TOTAL', ['entr', 'emph', 'exit', 'path'].reduce((sum, family) => sum + Object.keys(library[family] || {}).length, 0), EXPECTED_LIBRARY_TOTAL);

// ── 2. 117 个效果名：口径来自 .planning/PROJECT.md:124 ────────────────────
//
// 注意：期望值是这四个数字本身，不是 listEffects() 的长度 —— 否则注册表少了
// 一条名字，测试也会「自洽」通过。

const PROJECT_EFFECT_COUNTS = { in: 58, out: 46, attention: 12, path: 1 }; // .planning/PROJECT.md:124

let registry = null;
try {
  registry = loadTsModule('src/animations/registry.ts');
} catch (error) {
  console.log(`NOTE  src/animations/registry.ts 加载失败：${error && error.message}`);
}

checkTrue('注册表模块已就位', Boolean(registry && registry.ANIMATION_REGISTRY));

/**
 * 注册表检测器：每族条数、互斥性、117 个名字都能经 resolveEffect() 解析。
 *
 * @param {any} reg 注册表模块
 * @param {Record<string, number>} expected 每族期望条数
 * @returns {Array<{code: string, message: string}>} 错误列表
 */
function detectEffectNames(reg, expected) {
  const errors = [];
  if (!reg || typeof reg.listEffects !== 'function' || typeof reg.resolveEffect !== 'function') {
    return [{ code: 'E-REG-MISSING', message: '注册表没有导出 listEffects / resolveEffect' }];
  }

  const byFamily = {};
  for (const family of Object.keys(expected)) {
    const names = reg.listEffects(family);
    byFamily[family] = names;
    if (names.length !== expected[family]) {
      errors.push({
        code: 'E-REG-COUNT',
        message: `"${family}" 族有 ${names.length} 个效果名，期望 ${expected[family]} 个（.planning/PROJECT.md:124）`,
      });
    }
  }

  const all = [];
  for (const family of Object.keys(expected)) {
    for (const name of byFamily[family]) {
      all.push(name);
    }
  }
  const unique = all.filter((name, index) => all.indexOf(name) === index);
  if (unique.length !== all.length) {
    errors.push({ code: 'E-REG-DUP', message: `有效果名在多个族里重复出现：${all.length} 条 / ${unique.length} 个唯一名字` });
  }
  const expectedTotal = Object.keys(expected).reduce((sum, family) => sum + expected[family], 0);
  if (unique.length !== expectedTotal) {
    errors.push({ code: 'E-REG-TOTAL', message: `效果名 ${unique.length} 个，期望 ${expectedTotal} 个` });
  }

  for (const family of Object.keys(expected)) {
    for (const name of byFamily[family]) {
      const entry = reg.ANIMATION_REGISTRY[name];
      if (!entry) {
        errors.push({ code: 'E-REG-ENTRY', message: `效果 "${name}" 在 ANIMATION_REGISTRY 里没有条目` });
        continue;
      }
      if (entry.type !== family) {
        errors.push({ code: 'E-REG-TYPE', message: `效果 "${name}" 的 type 是 "${entry.type}"，但它在 "${family}" 族里` });
      }
      if (!entry.source || !String(entry.source).length) {
        errors.push({ code: 'E-REG-SOURCE', message: `效果 "${name}" 没有 source（出处）` });
      }
      if (!entry.note || !String(entry.note).length) {
        errors.push({ code: 'E-REG-NOTE', message: `效果 "${name}" 没有 note（映射备注）` });
      }
      let resolved = null;
      try {
        resolved = reg.resolveEffect(name);
      } catch (error) {
        errors.push({ code: 'E-REG-RESOLVE', message: `效果 "${name}" 解析抛错：${error && error.message}` });
        continue;
      }
      if (!Array.isArray(resolved.presetKeys) || !resolved.presetKeys.length) {
        errors.push({ code: 'E-REG-KEYS', message: `效果 "${name}" 解析出的 presetKeys 为空` });
      }
      if (!Array.isArray(resolved.templates) || resolved.templates.length !== resolved.presetKeys.length) {
        errors.push({ code: 'E-REG-TEMPLATES', message: `效果 "${name}" 的模板正文与 presetKeys 不成对` });
      } else if (resolved.templates.some((body) => typeof body !== 'string' || !body.length)) {
        errors.push({ code: 'E-REG-BODY', message: `效果 "${name}" 解析出了空模板正文` });
      }
    }
  }

  return errors;
}

if (registry) {
  check('真注册表：117 个效果名的检测器无错误', detectEffectNames(registry, PROJECT_EFFECT_COUNTS), []);

  for (const family of Object.keys(PROJECT_EFFECT_COUNTS)) {
    check(`"${family}" 族的效果名条数（.planning/PROJECT.md:124）`, registry.listEffects(family).length, PROJECT_EFFECT_COUNTS[family]);
  }
  check('四族效果名总数', ['in', 'out', 'attention', 'path'].reduce((sum, family) => sum + registry.listEffects(family).length, 0), 117);

  const inNames = registry.listEffects('in');
  const outNames = registry.listEffects('out');
  const attentionNames = registry.listEffects('attention');
  const pathNames = registry.listEffects('path');
  check('入场 / 退场两面不重叠', inNames.filter((name) => outNames.indexOf(name) !== -1), []);
  check('强调族与入场 / 退场不重叠', attentionNames.filter((name) => inNames.concat(outNames).indexOf(name) !== -1), []);
  check('路径族与其余三族不重叠', pathNames.filter((name) => inNames.concat(outNames, attentionNames).indexOf(name) !== -1), []);

  for (const name of inNames.concat(outNames, attentionNames, pathNames)) {
    let ok = true;
    let detail = '';
    try {
      const resolved = registry.resolveEffect(name);
      ok = Array.isArray(resolved.presetKeys) && resolved.presetKeys.length > 0 && resolved.templates.every((body) => typeof body === 'string' && body.length > 0);
      detail = ok ? '' : `presetKeys=${brief(resolved.presetKeys)}`;
    } catch (error) {
      ok = false;
      detail = error && error.message;
    }
    if (!ok) {
      checkTrue(`效果 "${name}" 可解析`, ok, detail);
    }
  }
  checkTrue('117 个效果名逐个经 resolveEffect() 解析（不抛错、presetKeys 与模板正文都非空）', true, `${inNames.length + outNames.length + attentionNames.length + pathNames.length} 个名字`);
}

// ── 3. 三种触发（click / meantime / auto）的拼装结构 ─────────────────────
//
// 真实 PowerPoint 的结构：with / after 段**不是**顶层 `<p:par>`，而是嵌在
// 前一个效果的**中层** `<p:childTnLst>` 里（D-14 / 05-RESEARCH Q4）。

let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
}

checkTrue('引擎模块已就位（buildPageAnimationTiming 已导出）', Boolean(engine && typeof engine.buildPageAnimationTiming === 'function'));

/**
 * 每个行为 cTn 外面恰好有 4 层 \`<p:par>\`：
 *   tmRoot(0) → 点击组外层(1) → 中层(2) → 该效果段自己的行为 par(3)。
 *
 * with / after 段的那一层 par 挂在**中层**的 \`<p:childTnLst>\` 里，与点击段
 * 的行为 par 并排 —— 既不是顶层 \`<p:par>\`，也不比点击段更深一层。所以三族
 * 的期望深度是同一个 4；「搬到顶层」会把段 par 提到 tmRoot 之下，深度塌成 2，
 * 检测器就报 E-TRIG-DEPTH。
 */
const EXPECTED_PAR_DEPTH = { clickEffect: 4, withEffect: 4, afterEffect: 4 };

/**
 * 触发结构检测器。
 *
 * @param {string} xml 整页 `<p:timing>` 片段
 * @param {Record<string, number>} expected 每类 nodeType 的期望条数
 * @returns {Array<{code: string, message: string}>} 错误列表
 */
function detectTriggerStructure(xml, expected) {
  const errors = [];
  const nodes = behaviourNodes(xml).filter((node) => Object.prototype.hasOwnProperty.call(EXPECTED_PAR_DEPTH, node.nodeType));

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
        message: `${node.nodeType} 段（cTn id=${node.id}）在 ${node.parDepth} 层 ` +
          `<p:par> 里，期望 ${depth} 层` +
          (node.parDepth <= 1 ? '（顶层 p:par —— with / after 段必须嵌在前一个效果的中层里）' : ''),
      });
    }
  }

  const topLevel = nodes.filter((node) => node.parDepth <= 2);
  if (topLevel.length) {
    errors.push({
      code: 'E-TRIG-TOPLEVEL',
      message: `有 ${topLevel.length} 段行为挂在顶层 p:par 上（缺少点击组外层 / 中层）：${topLevel.map((node) => node.nodeType).join(',')}`,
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
      { elId: 'card-a', config: { effect: 'fadeIn', duration: 1000, trigger: 'click' } },
      { elId: 'card-a', config: { effect: 'fadeOut', duration: 500, trigger: 'meantime' } },
      { elId: 'card-a', config: { effect: 'fadeIn', duration: 800, trigger: 'auto' } },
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

    const nodes = behaviourNodes(pageXml).filter((node) => Object.prototype.hasOwnProperty.call(EXPECTED_PAR_DEPTH, node.nodeType));
    check('真页：nodeType 依次 clickEffect / withEffect / afterEffect', nodes.map((node) => node.nodeType), ['clickEffect', 'withEffect', 'afterEffect']);
    check('真页：点击组只有 1 个外层 par（深度 1）', parBlocks(pageXml).filter((block) => block.depth === 1).length, 1);
    check('真页：三个行为 cTn 都在 4 层 par 里（tmRoot + 点击组 + 中层 + 段 par）', nodes.map((node) => node.parDepth), [4, 4, 4]);
    check('真页：最内层行为 par 恰好 3 个（每段一个，都挂在同一个点击组的中层里）', parBlocks(pageXml).filter((block) => block.depth === 3).length, 3);
    check('真页：每段一条 bldP（3 段 ⇒ 3 条）', countMatches(pageXml, /<p:bldP\b/g), 3);

    // 第一个效果不能是 auto：构造期就要抛错（错误前缀固定为 ERROR: ）。
    let firstAutoError = null;
    try {
      engine.buildPageAnimationTiming(makeHost(), [{ elId: 'card-a', config: { effect: 'fadeIn', duration: 500, trigger: 'auto' } }], 'addAnimation');
    } catch (error) {
      firstAutoError = error;
    }
    checkTrue('第一个效果是 auto ⇒ 构造期抛错', Boolean(firstAutoError), firstAutoError ? firstAutoError.message : '没有抛错');
    checkTrue('第一个效果是 auto ⇒ 错误前缀是 "ERROR: "', Boolean(firstAutoError) && /^ERROR: /.test(firstAutoError.message), firstAutoError ? firstAutoError.message.slice(0, 80) : '');
  }
}

// ── 4. 编号唯一性（cTn id / grpId 页面内唯一，grpId 与 bldP 一一对应） ────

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
    errors.push({ code: 'E-ID-DUPLICATE', message: `<p:cTn id> 重复：${duplicates.filter((id, i) => duplicates.indexOf(id) === i).join(',')}` });
  }

  const grpIds = ctnAttrs.map((attrs) => attrs.grpId).filter((grpId) => grpId !== undefined);
  const grpDup = grpIds.filter((grpId, index) => grpIds.indexOf(grpId) !== index);
  if (grpDup.length) {
    errors.push({ code: 'E-GRP-DUPLICATE', message: `grpId 在页面内重复：${grpDup.filter((id, i) => grpDup.indexOf(id) === i).join(',')}` });
  }

  const bldGrpIds = attrsOf(xml, /<p:bldP\b[^>]*>/).map((attrs) => attrs.grpId).filter((grpId) => grpId !== undefined);
  if (bldGrpIds.length !== grpIds.length) {
    errors.push({ code: 'E-BLD-COUNT', message: `grpId ${grpIds.length} 个，<p:bldP> ${bldGrpIds.length} 条` });
  }
  const grpSet = grpIds.slice().sort().join(',');
  const bldSet = bldGrpIds.slice().sort().join(',');
  if (grpSet !== bldSet) {
    errors.push({ code: 'E-BLD-MISMATCH', message: `grpId 集合 [${grpSet}] 与 <p:bldP> 的 [${bldSet}] 不一致` });
  }

  return errors;
}

if (engine && typeof engine.buildPageAnimationTiming === 'function') {
  let pageXml = '';
  try {
    pageXml = buildThreeTriggerPage().xml;
  } catch (error) {
    pageXml = '';
  }
  if (pageXml) {
    check('真页：编号唯一性检测器无错误', detectIds(pageXml), []);
    check('真页：cTn id 条数 == 唯一 id 数', attrsOf(pageXml, /<p:cTn\b[^>]*>/).length, attrsOf(pageXml, /<p:cTn\b[^>]*>/).filter((attrs, index, all) => all.findIndex((other) => other.id === attrs.id) === index).length);
  }
}

// ── 5. D-89：退场族本体 fill 极性 ────────────────────────────────────────

const exitSourcePath = path.join(ANIMATIONS_DIR, 'exit.ts');
let exitSource = '';
try {
  exitSource = fs.readFileSync(exitSourcePath, 'utf8');
} catch (error) {
  console.log(`NOTE  ${exitSourcePath} 读取失败：${error && error.message}`);
}

check('D-89：src/animations/exit.ts 里不再出现 fill="remove"', countMatches(exitSource, /fill="remove"/g), 0);
check('D-89：退场族仍有 42 条模板（由生成器重新生成，不是手改）', Object.keys(library.exit || {}).length, LIBRARY_COUNTS.exit);

const exitTemplates = Object.keys(library.exit || {});
const badFill = [];
for (const key of exitTemplates) {
  const xml = library.exit[key].xml;
  const inner = attrsOf(xml, /<p:cTn\b[^>]*presetClass="exit"[^>]*>/);
  if (!inner.length || inner[0].fill !== 'hold') {
    badFill.push({ key, fill: inner.length ? inner[0].fill : '<no inner cTn>' });
  }
}
check('D-89：42 条退场模板的本体内层 cTn 都是 fill="hold"', badFill, []);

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
check('注入「少一条模板」后的总数是 167', Object.keys(missing.library.exit).length, LIBRARY_COUNTS.exit - 1);

// 6.2 把 with 段从中层搬到顶层
/** 把含 `nodeType="withEffect"` 的最内层 par 整块剪出来，接到点击组后面（顶层）。 */
function moveWithSegmentToTopLevel(xml) {
  const withBlocks = parBlocks(xml).filter((block) => String(xml).slice(block.start, block.end).indexOf('nodeType="withEffect"') !== -1);
  if (!withBlocks.length) {
    throw new Error('注入夹具失效：没找到含 withEffect 的 par 块');
  }
  const segment = withBlocks.reduce((smallest, block) => (block.end - block.start <= smallest.end - smallest.start ? block : smallest));
  const blockText = String(xml).slice(segment.start, segment.end);
  const removed = String(xml).slice(0, segment.start) + String(xml).slice(segment.end);
  const groups = parBlocks(removed).filter((block) => block.depth === 1);
  if (!groups.length) {
    throw new Error('注入夹具失效：没找到点击组（深度 1 的 par）');
  }
  const target = groups[groups.length - 1];
  return removed.slice(0, target.end) + blockText + removed.slice(target.end);
}

if (engine && typeof engine.buildPageAnimationTiming === 'function') {
  let pageXml = '';
  try {
    pageXml = buildThreeTriggerPage().xml;
  } catch (error) {
    pageXml = '';
  }
  if (pageXml) {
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
      checkTrue(
        '注入「with 段搬到顶层」⇒ 检测器指出它挂在顶层',
        movedErrors.some((one) => one.code === 'E-TRIG-DEPTH' && one.message.indexOf('层') !== -1),
        brief(movedErrors.map((one) => one.message))
      );
      checkTrue(
        '注入后的副本确实与真页不同（夹具真的改了东西）',
        moved !== pageXml,
        `真页 ${pageXml.length} 字符 / 注入版 ${moved.length} 字符`
      );
    }
  }

  // 6.3 编号重复
  /** 把 with 段的 cTn id 改成点击段那条 cTn 的 id。 */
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

  pageXml = '';
  try {
    pageXml = buildThreeTriggerPage().xml;
  } catch (error) {
    pageXml = '';
  }
  if (pageXml) {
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
}

// ── 7. 库级写盘闸门（计划 05-07 Task 2 / G-1） ─────────────────────────────
//
// 这一层回答的是 G-1 那一类问题：**库内模板本体**能不能过默认开启的写盘闸门。
//
//   - 真库：库内每条模板各铺一页（每页一个效果），走**默认开启**的写盘闸门
//     （绝不关 validateAnimations），每页 report.ok 必须是 true、没有任何 fail
//     规则；期望条数只从生成器常量 EXPECTED_LIBRARY_TOTAL / LIBRARY_COUNTS 取，
//     测试里不重抄 168（PATTERNS 共享模式 9）。
//   - 非空洞：把库内模板在**内存副本**里改坏（摘掉 grpId 占位符 / 把占位符换成
//     对不上的固定 grpId），同一个库级检查必须报错 —— 证明这条断言不是恒真。
//     注入只改内存里的字符串，不写盘、不改生成器、不动仓内任何文件。

// ── 7.1 写盘闸门三件套 ─────────────────────────────────────────────────────

let pptxModule = null;
let genXml = null;
let validator = null;
try {
  pptxModule = loadTsModule('src/pptxgen.ts');
} catch (error) {
  console.log('NOTE  src/pptxgen.ts 加载失败：' + (error && error.message));
}
try {
  genXml = loadTsModule('src/gen-xml.ts');
} catch (error) {
  console.log('NOTE  src/gen-xml.ts 加载失败：' + (error && error.message));
}
try {
  validator = loadTsModule('src/animations/validate.ts');
} catch (error) {
  console.log('NOTE  src/animations/validate.ts 加载失败：' + (error && error.message));
}

const PptxGenJS = pptxModule ? pptxModule.default || pptxModule : null;

checkTrue(
  '写盘闸门三件套已就位（pptxgen / gen-xml / validate）',
  Boolean(PptxGenJS && genXml && validator && typeof validator.validateAnimationTiming === 'function'),
  'PptxGenJS=' + (PptxGenJS ? 'ok' : 'null') +
    ' genXml=' + (genXml ? 'ok' : 'null') +
    ' validator=' + (validator ? 'ok' : 'null')
);

/**
 * 库级写盘闸门检测器：把给定的库逐条铺成页，每页走**默认开启**的写盘闸门。
 *
 * overrides 里给出被改坏的模板正文（key → xml）时，检测器把该模板的正文换成
 * 内存里的副本，再走引擎自己的渲染路径 —— 注入只发生在内存里，仓内文件不动。
 *
 * @param {Record<string, Record<string, Object>>} sourceLibrary 四族模板表
 * @param {Record<string, string>} [overrides] 被改坏的模板正文（key → xml）
 * @returns {{errors: Array<{code: string, message: string}>, deck: any}} 错误列表 + 一页一模板的 deck
 */
function detectLibraryGate(sourceLibrary, overrides) {
  const errors = [];
  const deck = PptxGenJS ? new PptxGenJS() : null;
  const overrideMap = overrides || {};
  for (const family of Object.keys(sourceLibrary)) {
    const table = sourceLibrary[family] || {};
    for (const key of Object.keys(table)) {
      const template = table[key];
      if (!deck) {
        errors.push({ code: 'E-GATE-NO-DECK', message: 'PptxGenJS 没加载出来，库级写盘闸门跑不了' });
        break;
      }
      const duration = Math.max(1, Math.round(Number(template.defaultDuration) || 0));
      const slide = deck.addSlide();
      slide.addText('body', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
      slide.addAnimation('body1', { presetKey: key, duration: duration });
      const hasOverride = Object.prototype.hasOwnProperty.call(overrideMap, key);
      let report = null;
      try {
        if (!hasOverride) {
          // 真实写盘闸门：makeXmlSlide() 不过就抛错（write() 里走的是同一条）。
          genXml.makeXmlSlide(slide);
          report = genXml.validateSlideAnimations(slide);
        } else {
          // 只改内存里的模板正文，其余照旧走引擎自己的渲染路径。
          const host = { _slideObjects: slide._slideObjects };
          const prepared = engine.preparePageEffects(host, slide._animationEntries, 'addAnimation');
          prepared[0].templates[0] = overrideMap[key];
          const segments = engine.renderEffectSegments(prepared, { next: 3 }, 'addAnimation');
          const realXml = engine.buildPageAnimationTiming(host, slide._animationEntries, 'addAnimation').xml;
          const bldMatch = /<p:bldLst>([\s\S]*?)<\/p:bldLst>/.exec(realXml);
          const pageXml = engine.renderTimingEnvelope(segments, [bldMatch ? bldMatch[1] : '']);
          report = validator.validateAnimationTiming(pageXml, genXml.buildAnimationValidationContext(slide));
        }
      } catch (error) {
        errors.push({ code: 'E-GATE-THROW', message: '模板 ' + key + ' 写盘闸门抛错：' + (error && error.message) });
        continue;
      }
      if (!report.ok) {
        const failed = report.rules
          .filter((rule) => rule.status === 'fail')
          .map((rule) => rule.rule + '×' + rule.violations.length);
        errors.push({ code: 'E-GATE-FAIL', message: '模板 ' + key + ' 的页面没过写盘闸门：' + failed.join(', ') });
      }
    }
  }
  return { errors: errors, deck: deck };
}

/** 把某一条模板的正文换成给定副本（只改内存，不写盘）。 */
function copyLibraryWithBody(sourceLibrary, family, key, xml) {
  const copy = Object.assign({}, sourceLibrary);
  copy[family] = Object.assign({}, sourceLibrary[family]);
  copy[family][key] = Object.assign({}, sourceLibrary[family][key], { xml: xml });
  return copy;
}

/** 真库与副本之间的差异（key → 被改坏的正文）。 */
function corruptionOverrides(pristine, corrupted) {
  const overrides = {};
  for (const family of Object.keys(corrupted)) {
    for (const key of Object.keys(corrupted[family] || {})) {
      const before = pristine[family] && pristine[family][key];
      const after = corrupted[family][key];
      if (before && after && before.xml !== after.xml) {
        overrides[key] = after.xml;
      }
    }
  }
  return overrides;
}

/** 库里带 grpId 占位符的模板（反例夹具的素材）。 */
function templatesWithGrpIdPlaceholder(sourceLibrary) {
  const found = [];
  for (const family of Object.keys(sourceLibrary)) {
    for (const key of Object.keys(sourceLibrary[family] || {})) {
      const xml = String(sourceLibrary[family][key].xml);
      if (xml.indexOf('grpId="__GRPID__"') !== -1) {
        found.push({ family: family, key: key, xml: xml });
      }
    }
  }
  return found;
}

// ── 7.2 真库：每条模板铺一页，逐条过默认开启的写盘闸门 ─────────────────────

const libraryTemplateTotal = Object.keys(LIBRARY_COUNTS).reduce(
  (sum, family) => sum + Object.keys(library[family] || {}).length,
  0
);
check('真库：逐条铺页的模板条数 == EXPECTED_LIBRARY_TOTAL（不重抄数字）', libraryTemplateTotal, EXPECTED_LIBRARY_TOTAL);

const greenGate = detectLibraryGate(library, {});
check('真库：每条模板逐条过默认开启的写盘闸门 ⇒ 无错误', greenGate.errors, []);

// ── 7.3 非空洞：内存副本改坏一条模板 ⇒ 库级检查必须翻红 ─────────────────────

const grpIdTemplates = templatesWithGrpIdPlaceholder(library);
checkTrue('库里有带 grpId 占位符的模板（反例夹具有素材）', grpIdTemplates.length > 0, grpIdTemplates.length + ' 条');

const emphasisSourceBefore = fs.readFileSync(path.join(ANIMATIONS_DIR, 'emphasis.ts'), 'utf8');

// 反例 1：摘掉 grpId 占位符 —— 行为节点不再带 grpId，<p:bldP> 照发 ⇒ R2 双向覆盖失败。
const dropTarget = grpIdTemplates[0];
const droppedXml = dropTarget.xml.replace(/ grpId="__GRPID__"/g, '');
const dropLibrary = copyLibraryWithBody(library, dropTarget.family, dropTarget.key, droppedXml);
const dropErrors = detectLibraryGate(dropLibrary, corruptionOverrides(library, dropLibrary)).errors;
checkTrue('注入「摘掉库内模板的 grpId 占位符」⇒ 库级写盘闸门检查报错', dropErrors.length > 0, brief(dropErrors.map((one) => one.code)));
checkTrue('注入「摘掉 grpId 占位符」⇒ 报错指向被改坏的那条模板', dropErrors.some((one) => one.message.indexOf(dropTarget.key) !== -1), brief(dropErrors.map((one) => one.message)));
checkTrue('注入用的副本确实与真库不同（夹具真的改了东西）', droppedXml !== dropTarget.xml, '真模板 ' + dropTarget.xml.length + ' 字符 / 注入版 ' + droppedXml.length + ' 字符');

// 反例 2：把占位符换成对不上的固定 grpId —— 行为节点与 <p:bldP> 对不上 ⇒ R2 失败。
const wrongTarget = grpIdTemplates[1] || grpIdTemplates[0];
const wrongXml = wrongTarget.xml.replace(/grpId="__GRPID__"/g, 'grpId="999"');
const wrongLibrary = copyLibraryWithBody(library, wrongTarget.family, wrongTarget.key, wrongXml);
const wrongErrors = detectLibraryGate(wrongLibrary, corruptionOverrides(library, wrongLibrary)).errors;
checkTrue('注入「占位符换成对不上的固定 grpId」⇒ 库级写盘闸门检查报错', wrongErrors.length > 0, brief(wrongErrors.map((one) => one.code)));
checkTrue('注入「固定 grpId」⇒ 报错指向被改坏的那条模板', wrongErrors.some((one) => one.message.indexOf(wrongTarget.key) !== -1), brief(wrongErrors.map((one) => one.message)));
checkTrue('注入用的副本确实与真库不同（夹具真的改了东西）', wrongXml !== wrongTarget.xml, '真模板 ' + wrongTarget.xml.length + ' 字符 / 注入版 ' + wrongXml.length + ' 字符');

// 注入只改内存：仓内文件一个字节都没动。
const emphasisSourceAfter = fs.readFileSync(path.join(ANIMATIONS_DIR, 'emphasis.ts'), 'utf8');
checkTrue('注入只改内存副本：仓内 src/animations/emphasis.ts 没被动过', emphasisSourceAfter === emphasisSourceBefore, '');
// ── 收尾 ──────────────────────────────────────────────────────────────────

(async () => {
  // 整库写盘：一页一模板，write() 内部逐页过默认开启的写盘闸门（makeXmlSlide）。
  let writeError = null;
  let writeBytes = 0;
  try {
    const buffer = await greenGate.deck.write({ outputType: 'nodebuffer' });
    writeBytes = buffer ? buffer.length : 0;
  } catch (error) {
    writeError = error;
  }
  checkTrue(
    '真库：整库 write() 过默认开启的写盘闸门（不抛错）',
    writeError === null,
    writeError ? writeError.message : writeBytes + ' bytes'
  );

  console.log('');
  console.log(failures === 0 ? `ALL ANIMATION REGRESSION TESTS PASS (${checks} checks)` : `${failures} of ${checks} checks FAILED`);
  process.exit(failures === 0 ? 0 : 1);
})();

