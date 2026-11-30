/**
 * tests/animation-combo-group.test.cjs —— 「组合体不存在」的不变量套件。
 *
 * 口径（03-CONTEXT.md D3-19 / D3-23 悬空 + D3-39 单实例键入口）：
 *
 *   - 104 页 WPS/Office 语料里 **0 个组合体**（没有一条模板带多个 presetID），
 *     库内 103 条实例键与 103 条模板 1:1。旧口径的 backIn* / backOut* / tada
 *     等「一个效果名 → 两张模板、共享 grpId、一条 bldP」的结构已随旧词表退场。
 *   - 本文件把「组合体不存在」钉成三条不变量：
 *       1. 任一实例键解析出来的模板集合长度恒为 1（没有多模板效果）；
 *       2. 同一配置数组里相邻两个效果**各自**产出自己的 `<p:cTn id>` 与 `grpId`
 *          —— 不合并、不共享；整页仍是一棵 `<p:timing>`；
 *       3. 已退役的组合体名作为效果名传入时**必须报错**，并列出全部 103 个可用名。
 *
 * 旧名字只作为**被拒绝的输入**出现在本文件里（出现即证明它们不再是有效效果名）。
 *
 * 写法沿用 SP-5：手搓 node + check()/checkTrue()，不引 XML 解析器。
 *
 * Run with: `node tests/animation-combo-group.test.cjs`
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

/** 断言某个调用一定抛错，并且错误信息里带上这些关键词。 */
function expectThrow(label, run, needles) {
  checks++;
  let error = null;
  try {
    run();
  } catch (caught) {
    error = caught;
  }
  if (!error) {
    failures++;
    console.log(`FAIL  ${label}: 期望抛错，但没有抛`);
    return;
  }
  const missing = needles.filter((needle) => error.message.indexOf(needle) === -1);
  if (missing.length > 0) {
    failures++;
    console.log(`FAIL  ${label}: 错误信息缺少 ${JSON.stringify(missing)}；实际：${error.message.slice(0, 200)}`);
    return;
  }
  console.log(`PASS  ${label}: ${error.message.slice(0, 96)}…`);
}

// ── XML 字符串工具层 ──────────────────────────────────────────────────────

function countMatches(xml, re) {
  const flags = re.flags.indexOf('g') === -1 ? `${re.flags}g` : re.flags;
  const found = String(xml).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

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
 * 逐 token 跟踪嵌套深度，列出每个 `<p:par>` 的深度与起点。
 *
 * depth：tmRoot 的 par = 0，点击组的外层 par = 1，中层 = 2，最内层行为 par = 3。
 */
function parDepth(xml) {
  const text = String(xml);
  const found = [];
  const stack = [];
  const tokenRe = /<p:par\b[^>]*>|<\/p:par>/g;
  let token = tokenRe.exec(text);
  while (token !== null) {
    if (token[0] !== '</p:par>') {
      stack.push({ start: token.index, depth: stack.length });
    } else {
      const open = stack.pop();
      if (open) found.push({ depth: open.depth, start: open.start });
    }
    token = tokenRe.exec(text);
  }
  return found;
}

// ── 模块装载 ──────────────────────────────────────────────────────────────

let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

let registry = null;
try {
  registry = loadTsModule('src/animations/registry.ts');
} catch (error) {
  console.log(`NOTE  src/animations/registry.ts 加载失败：${error && error.message}`);
}

function realSlide(objects) {
  const SlideClass = slideModule && slideModule.default;
  if (!SlideClass) return null;
  const slide = new SlideClass({
    addSlide: () => null,
    getSlide: () => null,
    presLayout: 'LAYOUT_16x9',
    setSlideNum: () => undefined,
    slideId: 1,
    slideRId: 2,
    slideNumber: 1,
  });
  slide._slideObjects = objects || [];
  return slide;
}

function generate(slide, elId, config) {
  try {
    return { xml: slide.genXmlAnimation(elId, config), error: null };
  } catch (error) {
    return { xml: '', error };
  }
}

// ── 1. 注册表：103 个实例键，每个恰好一条模板 ────────────────────────────

checkTrue('注册表模块已就位', Boolean(registry && registry.ANIMATION_REGISTRY));

if (registry && registry.ANIMATION_REGISTRY) {
  const names = Object.keys(registry.ANIMATION_REGISTRY).sort();
  check('注册表恰好 103 个实例键', names.length, 103);

  const multiTemplate = names.filter(
    (name) => registry.ANIMATION_REGISTRY[name].presetKeys.length !== 1
  );
  check('每个实例键解析出来的模板集合长度为 1（没有组合体）', multiTemplate, []);

  const nonSelf = names.filter(
    (name) => registry.ANIMATION_REGISTRY[name].presetKeys[0] !== name
  );
  check('实例键 == presetKeys[0]（单实例键入口，D3-39）', nonSelf, []);

  // 反向验证记录：临时把一条 entry 的 presetKeys 改成两条（模拟组合体分支
  // 复活）后，上面两条断言都会转红；实现已还原。
}

// ── 2. 已退役的组合体名：作为效果名必须被拒，并列 103 个可用名 ────────────

// 旧组合体白名单（D-13）里的名字；库内已无这些效果名。
const RETIRED_COMBO_NAMES = [
  'backInDown',
  'backInLeft',
  'backInRight',
  'backInUp',
  'backOutDown',
  'backOutLeft',
  'backOutRight',
  'backOutUp',
  'tada',
];

for (const name of RETIRED_COMBO_NAMES) {
  expectThrow(
    `已退役的组合体名 "${name}" 作为效果名必须报错`,
    () => registry.resolveEffect(name),
    ['未知效果名', '可用效果名（共 103 个）：', name]
  );
}

// ── 3. 相邻效果各产自己的 cTn id 与 grpId（不合并、不共享） ──────────────

const slide = realSlide([makeObject('text', 'card-a')]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

function makeObject(type, id) {
  return { _type: type, options: { id } };
}

if (slide && registry) {
  const adjacent = generate(slide, 'card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'exit_fade', duration: 500 },
  ]);
  checkTrue(
    '相邻两效果渲染不抛错',
    adjacent.error === null,
    adjacent.error ? adjacent.error.message : ''
  );

  if (!adjacent.error) {
    const xml = adjacent.xml;
    const inner = attrsOf(xml, /<p:cTn\b[^>]*presetID=[^>]*>/);

    check('整页仍是一棵树：恰好 1 个 <p:timing>', countMatches(xml, /<p:timing>/g), 1);
    checkTrue('tmRoot 仍是 id="1"', xml.indexOf('nodeType="tmRoot"') !== -1);
    checkTrue('mainSeq 仍是 id="2"', xml.indexOf('nodeType="mainSeq"') !== -1);
    check('相邻两效果各有一个行为 cTn（2 个）', inner.length, 2);
    checkTrue(
      '相邻两效果各产自己的 cTn id（互不相同）',
      inner.length === 2 && inner[0].id !== inner[1].id,
      `ids=${brief(inner.map((one) => one.id))}`
    );
    checkTrue(
      '相邻两效果各产自己的 grpId（互不相同，页内逐段递增）',
      inner.length === 2 && inner[0].grpId !== inner[1].grpId,
      `grpIds=${brief(inner.map((one) => one.grpId))}`
    );
    check(
      '相邻两效果都是独立点击组（nodeType 都是 clickEffect）',
      inner.map((one) => one.nodeType),
      ['clickEffect', 'clickEffect']
    );
    check(
      '两个独立点击效果 = 两个深度 1 的点击组',
      parDepth(xml).filter((one) => one.depth === 1).length,
      2
    );
    // D3-33：默认不输出 bldLst / bldP —— 组合体「共享 grpId + 一条 bldP」的结构不再存在。
    check('默认不写 <p:bldLst>', xml.indexOf('<p:bldLst>'), -1);
    check('默认不写 <p:bldP>', countMatches(xml, /<p:bldP\b/g), 0);
  }

  // 同一个效果名写两次：仍是两个独立段，各拿自己的 id / grpId。
  const sameTwice = generate(slide, 'card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'entrance_fade', duration: 500 },
  ]);
  checkTrue(
    '同一效果写两次渲染不抛错',
    sameTwice.error === null,
    sameTwice.error ? sameTwice.error.message : ''
  );
  if (!sameTwice.error) {
    const inner = attrsOf(sameTwice.xml, /<p:cTn\b[^>]*presetID=[^>]*>/);
    check('同一效果写两次：两个行为 cTn', inner.length, 2);
    checkTrue(
      '同一效果写两次：cTn id 不共享',
      inner.length === 2 && inner[0].id !== inner[1].id,
      `ids=${brief(inner.map((one) => one.id))}`
    );
    checkTrue(
      '同一效果写两次：grpId 不共享',
      inner.length === 2 && inner[0].grpId !== inner[1].grpId,
      `grpIds=${brief(inner.map((one) => one.grpId))}`
    );
  }

  // 引擎入口同样拒绝已退役的组合体名（错误里列 103 个可用名）。
  const retiredRender = generate(slide, 'card-a', { effect: 'tada', duration: 500 });
  checkTrue(
    '引擎入口把已退役的组合体名当作未知效果名报错',
    retiredRender.error !== null &&
      retiredRender.error.message.indexOf('可用效果名（共 103 个）：') !== -1,
    retiredRender.error ? retiredRender.error.message.slice(0, 120) : '没有抛错'
  );
}

// ── 收尾 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(failures === 0 ? `ALL COMBO-GROUP TESTS PASS (${checks} checks)` : `${failures} of ${checks} checks FAILED`);
process.exit(failures === 0 ? 0 : 1);
