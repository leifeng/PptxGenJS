/**
 * tests/animation-combo-group.test.cjs —— 组合体（combo）的「同一个点击组」守卫。
 *
 * 背景（调试会话 node-demo-animation-noop，第 5 轮）：
 * 注册表里 9 个组合体（backIn* / backOut* / tada）一个效果名映射**两张模板**，
 * 两段必须**同时播放**（注册表 note：「两张模板同时播放是 Phase 3 组装的职责」；
 * 规划口径见 `.planning/phases/03-xml/03-03-PLAN.md` 口径 5）。
 *
 * 旧实现把每张模板各渲染一份完整三层骨架，于是组合体变成**两个各自
 * `cond delay="indefinite"` 的顶层点击组**：
 *   - 第二段要再点一次才播（用户看到的「点了没反应」）；
 *   - 退场组合体（backOut*）更糟 —— 第一段结束时已经把形状隐藏，
 *     第二段播在一个看不见的形状上，肉眼「没效果」。
 *
 * 正确结构：组合体的两段是**同一个点击组**里的两个最内层行为 par，
 * 第二段 `nodeType="withEffect"`（= 与前一段同时播放），**各拿一个 grpId、
 * 各有一条 `<p:bldP>`**。
 *
 * 为什么必须各拿一个 grpId（第 7 轮，PowerPoint COM 实测）：
 * 用 PowerPoint COM 建「点击 + 同时播放 + 之后播放」三个效果并存成 .pptx，
 * 真实产物是 clickEffect=grpId 0 / withEffect=grpId 1 / afterEffect=grpId 2，
 * `<p:bldLst>` 里也是三条 `<p:bldP spid="2" grpId="0|1|2"/>`。
 * 而我们第 5 轮修完「同一个点击组」之后，组合体两段**共用 grpId 0**、
 * 只有一条 `<p:bldP>` —— 用 COM 打开生成的 .pptx，`Slide.TimeLine.MainSequence`
 * 对组合体页只报 **1 条效果**（PowerPoint 把两段折叠成一个），
 * 第二段就永远不播。给第二段换成 grpId 1 并补一条 `<p:bldP>` 之后，
 * COM 立刻报 **2 条效果**（trigger=1 点击 + trigger=2 同时）。
 *
 * 与本文件同族的回归：
 *   tests/animation-engine.test.cjs（SC5 组，结构断言）
 *   tests/animation-fill-polarity.test.cjs
 *   tests/animation-seq-conditions.test.cjs
 *   tests/animation-exit-visibility.test.cjs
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
 *
 * @param {string} xml XML 文本
 * @returns {Array<{depth: number, start: number}>} par 列表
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

/**
 * 取所有 `style.visibility` 的 `<p:set>` 的延时。
 *
 * @param {string} xml XML 文本
 * @returns {number[]} 延时列表（文档顺序）
 */
function visibilityDelays(xml) {
  const out = [];
  const re = /<p:set>[\s\S]*?<\/p:set>/g;
  let match = re.exec(String(xml));
  while (match !== null) {
    const block = match[0];
    if (/style\.visibility/.test(block)) {
      const cond = /<p:cond\s+delay="([^"]*)"/.exec(block);
      out.push(cond ? Number(cond[1]) : NaN);
    }
    match = re.exec(String(xml));
  }
  return out;
}

/**
 * 整棵 timing 的动画链终点（各动画段 `delay + dur` 的最大值）。
 *
 * @param {string} xml XML 文本
 * @returns {number} 链终点
 */
function animChainEnd(xml) {
  let end = 0;
  const re = /<p:(anim|animEffect|animScale|animRot)\b[^>]*>[\s\S]*?<\/p:\1>/g;
  let match = re.exec(String(xml));
  while (match !== null) {
    const block = match[0];
    const dur = /<p:cTn[^>]*\bdur="(\d+)"/.exec(block);
    const cond = /<p:cond\s+delay="(\d+)"/.exec(block);
    if (dur) {
      const delay = cond ? Number(cond[1]) : 0;
      const segEnd = delay + Number(dur[1]);
      if (segEnd > end) end = segEnd;
    }
    match = re.exec(String(xml));
  }
  return end;
}

/**
 * 取每个最内层行为 cTn（带 presetID 的那个）自己的 `<p:cond delay>`。
 *
 * 只看**行为 cTn 自身**的 `<p:stCondLst>`：更外层的 cond 不算。
 *
 * @param {string} xml XML 文本
 * @returns {Array<string>} delay 列表（文档顺序）
 */
function behaviorDelays(xml) {
  const text = String(xml);
  const found = [];
  const ctnRe = /<p:cTn\b[^>]*presetID=[^>]*>/g;
  let hit = ctnRe.exec(text);
  while (hit !== null) {
    const body = text.slice(hit.index, hit.index + 400);
    const stCond = /<p:stCondLst>([\s\S]*?)<\/p:stCondLst>/.exec(body);
    const cond = stCond ? /<p:cond\b[^>]*delay="([^"]*)"/.exec(stCond[1]) : null;
    found.push(cond ? cond[1] : '');
    hit = ctnRe.exec(text);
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

function makeObject(type, id) {
  return { _type: type, options: { id } };
}

function generate(slide, elId, config) {
  try {
    return { xml: slide.genXmlAnimation(elId, config), error: null };
  } catch (error) {
    return { xml: '', error };
  }
}

// ── 1. 组合体清单本身 ────────────────────────────────────────────────────

checkTrue('注册表模块已就位', Boolean(registry && registry.ANIMATION_REGISTRY));

const comboEffects = [];
if (registry && registry.ANIMATION_REGISTRY) {
  for (const effect of Object.keys(registry.ANIMATION_REGISTRY)) {
    const entry = registry.ANIMATION_REGISTRY[effect];
    if (entry && Array.isArray(entry.presetKeys) && entry.presetKeys.length > 1) {
      comboEffects.push(effect);
    }
  }
}

check('组合体恰好是 backIn* / backOut* / tada（D-13 白名单）', comboEffects.slice().sort(), [
  'backInDown',
  'backInLeft',
  'backInRight',
  'backInUp',
  'backOutDown',
  'backOutLeft',
  'backOutRight',
  'backOutUp',
  'tada',
]);

// ── 2. 每个组合体：同一个点击组里的两个兄弟行为 par ──────────────────────

const slide = realSlide([makeObject('text', 'card-a')]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

if (slide && registry) {
  for (const effect of comboEffects) {
    const entry = registry.ANIMATION_REGISTRY[effect];
    const result = generate(slide, 'card-a', [{ effect, duration: 1000 }]);
    checkTrue(`[${effect}] 渲染不抛错`, result.error === null, result.error ? result.error.message : '');
    if (result.error) continue;

    const xml = result.xml;
    const pars = parDepth(xml);
    const depthOne = pars.filter((one) => one.depth === 1);
    const depthThree = pars.filter((one) => one.depth === 3);

    check(`[${effect}] 只有一个点击组（深度 1 的 par 恰有 1 个）`, depthOne.length, 1);
    check(`[${effect}] 同一组里两个最内层行为 par（深度 3 恰有 2 个）`, depthThree.length, 2);

    // 两段都在这一个点击组里（行为 par 的起点落在点击组之内）。
    checkTrue(
      `[${effect}] 两个行为 par 都在那个点击组里`,
      depthThree.length === 2 && depthThree[0].start > depthOne[0].start
    );

    const inner = attrsOf(xml, /<p:cTn\b[^>]*presetID=[^>]*>/);
    check(`[${effect}] 两个最内层 cTn`, inner.length, 2);
    check(
      `[${effect}] 第一段 clickEffect、第二段 withEffect（同时播放）`,
      inner.map((one) => one.nodeType),
      ['clickEffect', 'withEffect']
    );
    // 真实 PowerPoint：clickEffect=grpId 0 / withEffect=grpId 1 —— 各拿一个。
    // 共用一个 grpId 会被折叠成一条效果（COM 实测），第二段永远不播。
    checkTrue(
      `[${effect}] 两段各拿一个 grpId（互不相同）`,
      inner.length === 2 && inner[0].grpId !== undefined && inner[0].grpId !== inner[1].grpId,
      `grpIds=${brief(inner.map((one) => one.grpId))}`
    );
    check(`[${effect}] 每段一条 bldP（2 段 ⇒ 2 条）`, countMatches(xml, /<p:bldP\b/g), 2);

    // 同时播放 ⇒ 两段的起始延时必须一样（缺省都是 0）。
    const delays = behaviorDelays(xml);
    check(`[${effect}] 两段起始延时相同（同时起播）`, delays.length === 2 && delays[0] === delays[1], true);

    // 两段的 presetID 必须对上注册表的两张模板。
    const presetIds = inner.map((one) => one.presetID);
    check(
      `[${effect}] 两段 presetID 与注册表 presetKeys 对上`,
      presetIds,
      entry.presetKeys.map((key) => key.split(':')[1])
    );
  }

  // ── 3. 组合体 + 嵌套（meantime）子效果：仍然是**一个**点击组 ────────────

  const nested = generate(slide, 'card-a', [
    { effect: 'backInDown', duration: 1000 },
    { effect: 'fadeIn', duration: 500, trigger: 'meantime' },
  ]);
  checkTrue('组合体 + meantime 子效果渲染不抛错', nested.error === null, nested.error ? nested.error.message : '');
  if (!nested.error) {
    const pars = parDepth(nested.xml);
    check('组合体 + meantime：仍然只有一个点击组', pars.filter((one) => one.depth === 1).length, 1);
    check('组合体 + meantime：组里有 3 个最内层行为 par', pars.filter((one) => one.depth === 3).length, 3);
    const inner = attrsOf(nested.xml, /<p:cTn\b[^>]*presetID=[^>]*>/);
    check(
      '组合体 + meantime：nodeType 依次 clickEffect / withEffect / withEffect',
      inner.map((one) => one.nodeType),
      ['clickEffect', 'withEffect', 'withEffect']
    );
    // 3 段（组合体两段 + 嵌套一段）⇒ 3 条 bldP —— 每段一个 grpId、一条 bldP。
    check('组合体 + meantime：bldP 按效果段计数（3 段 ⇒ 3 条 bldP）', countMatches(nested.xml, /<p:bldP\b/g), 3);
    checkTrue(
      '组合体 + meantime：3 个 grpId 互不相同',
      inner.map((one) => one.grpId).filter((value, i, all) => all.indexOf(value) === i).length === 3,
      `grpIds=${brief(inner.map((one) => one.grpId))}`
    );
  }

  // ── 4. 对照组：两个独立 click 效果仍然是两个点击组（没被误合并） ────────

  const twoClicks = generate(slide, 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fadeOut', duration: 500 },
  ]);
  checkTrue('两个独立 click 效果渲染不抛错', twoClicks.error === null, twoClicks.error ? twoClicks.error.message : '');
  if (!twoClicks.error) {
    const pars = parDepth(twoClicks.xml);
    check('两个独立 click 效果仍是两个点击组', pars.filter((one) => one.depth === 1).length, 2);
    check('两个独立 click 效果仍是两条 bldP', countMatches(twoClicks.xml, /<p:bldP\b/g), 2);
  }
  // ── 5. 退场组合体：两段的终态隐藏落在**整组**链终点（同时消失） ──────────
  //
  // backOut* = 位移退场（链终点 500ms）+ 弹跳退场（链终点 2334ms）。两段
  // 同时播放，若各按自己那段算，第一段会在 499ms 就把形状隐藏，第二段之后
  // 全播在看不见的形状上 —— 症状是「backOut 只剩飞出、没有弹跳」。

  for (const effect of ['backOutDown', 'backOutLeft', 'backOutRight', 'backOutUp']) {
    const result = generate(slide, 'card-a', { effect, duration: 500 });
    checkTrue(`[${effect}] 渲染不抛错`, result.error === null, result.error ? result.error.message : '');
    if (result.error) continue;
    const delays = visibilityDelays(result.xml);
    check(`[${effect}] 两段各有一次隐藏（2 个 visibility set）`, delays.length, 2);
    checkTrue(
      `[${effect}] 两段的隐藏时刻相同（整组链终点）`,
      delays.length === 2 && delays[0] === delays[1],
      `delays=${brief(delays)}`
    );
    check(
      `[${effect}] 隐藏时刻 == 整组动画链终点 - 1`,
      delays.length === 2 ? delays[0] : -1,
      animChainEnd(result.xml) - 1
    );
  }
}

// ── 收尾 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(failures === 0 ? `ALL COMBO-GROUP TESTS PASS (${checks} checks)` : `${failures} of ${checks} checks FAILED`);
process.exit(failures === 0 ? 0 : 1);
