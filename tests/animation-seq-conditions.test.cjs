/**
 * tests/animation-seq-conditions.test.cjs —— mainSeq 的 `<p:seq>` 条件表与触发嵌套。
 *
 * 背景：`<p:seq>` 上必须同时有 `<p:prevCondLst>` / `<p:nextCondLst>`。mainSeq
 * 下挂的点击组用 `<p:cond delay="indefinite"/>` 等一次点击，而把「用户点击」
 * 推进 mainSeq 的条件源正是 `<p:nextCondLst>` 里的 `evt="onNext"` + `<p:sldTgt/>`。
 * 少了它，动画窗格有条目但放映时点击不播放。
 *
 * 本文件钉住的不变式（任何一条被破坏都必须变红）：
 *   1. `<p:seq>` 的头 / 尾与真实 PowerPoint 样本逐字节一致；
 *   2. 全文恰好各 1 个 `<p:prevCondLst>` / `<p:nextCondLst>`，都在 `<p:seq>` 上；
 *   3. 条件语义正确（onPrev / onNext + sldTgt），且不在任何 `<p:stCondLst>` 里；
 *   4. 默认不写 `<p:bldLst>`；
 *   5. 触发嵌套：click / meantime / auto 三个行为 par 都是中层 par 的
 *      `<p:childTnLst>` 直接子节点（par 深度 = 2），nodeType 依次是
 *      clickEffect / withEffect / afterEffect，grpId 依次 0 / 1 / 2；
 *   6. 第一个效果不能是 auto（没有可依附的前一个触发源）。
 *
 * Run with: `node tests/animation-seq-conditions.test.cjs`
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层 ────────────────────────────────────────────────────────────

const MAX_LOGGED = 200;

let failures = 0;
let checks = 0;

/**
 * 把取值压成单行可打印文本。
 *
 * @param {any} value 取值
 * @returns {string} 单行文本
 */
function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(value);
  return text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…(${text.length} chars)` : text;
}

/**
 * 比较两个值（按 JSON 结构比）。
 *
 * @param {string} label 断言名
 * @param {any} actual 实际值
 * @param {any} expected 期望值
 */
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${brief(actual)} expected ${brief(expected)}`);
}

/**
 * 断言一个布尔条件。
 *
 * @param {string} label 断言名
 * @param {boolean} condition 条件
 * @param {string} [detail] 失败时补一句细节
 */
function checkTrue(label, condition, detail) {
  checks++;
  const ok = Boolean(condition);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || detail === undefined ? '' : `: ${detail}`}`);
}

/**
 * 走一遍 `<p:par>` 的嵌套深度，并标出带 presetID 的行为 par。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{depth: number, inner: boolean}>} 每个 `<p:par>` 一条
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
      if (open) {
        const body = text.slice(open.start, token.index + token[0].length);
        found.push({ depth: open.depth, inner: body.indexOf('presetID=') !== -1 });
      }
    }
    token = tokenRe.exec(text);
  }
  return found;
}

/**
 * 按标签正则逐个抓属性。
 *
 * @param {string} xml XML 文本
 * @param {RegExp} tagPattern 标签正则
 * @returns {Array<Object>} 每个标签一个属性对象
 */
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

// ── 模块装载 ──────────────────────────────────────────────────────────────

let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
}

/**
 * 造一个真的 `Slide` 实例。
 *
 * @param {Array<Object>} objects 对象数组
 * @returns {Object|null} Slide 实例
 */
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

/**
 * 调 `genXmlAnimation` 并把结果 / 异常收成一对。
 *
 * @param {Object} slide Slide 实例
 * @param {string} elId 目标 ID
 * @param {Object} config 动画配置
 * @returns {{xml: string, error: Error|null}} 结果与异常
 */
function generate(slide, elId, config) {
  try {
    return { xml: slide.genXmlAnimation(elId, config), error: null };
  } catch (error) {
    return { xml: '', error: error };
  }
}

// ── 真实样本里的字节（PowerPoint 15.0 导出，可正常播放）────────────────────

/** `<p:seq>` 的头：`<p:seq>` → mainSeq 的 `<p:childTnLst>`。 */
const REAL_SEQ_HEAD =
  '<p:seq concurrent="1" nextAc="seek">' +
  '<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>';

/** `<p:seq>` 的尾：mainSeq 的 `</p:cTn>` → `</p:seq>`（含两个条件表）。 */
const REAL_SEQ_TAIL =
  '</p:childTnLst></p:cTn>' +
  '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>' +
  '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>' +
  '</p:seq>';

// ── 用例 1：单效果（实例键 entrance_fade）的 seq 条件表 ────────────────────

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
const result = generate(slide, 'card-a', { effect: 'entrance_fade', duration: 500 });

if (result.error || !slide) {
  failures++;
  checks++;
  console.log(`FAIL  生成失败：${result.error ? result.error.message : 'Slide 模块加载失败'}`);
} else {
  const xml = result.xml;

  const seqStart = xml.indexOf('<p:seq ');
  const seqEnd = xml.indexOf('</p:seq>');
  const seq = seqStart === -1 ? '' : xml.slice(seqStart, seqEnd + '</p:seq>'.length);

  checkTrue('`<p:seq>` 存在', seq !== '', 'timing 里找不到 `<p:seq>`');
  check('`<p:seq>` 头部与真实 PowerPoint 样本逐字节一致', seq.slice(0, seq.indexOf('<p:par>')), REAL_SEQ_HEAD);

  const tailStart = seq.lastIndexOf('</p:childTnLst></p:cTn>');
  check('`<p:seq>` 尾部与真实 PowerPoint 样本逐字节一致', seq.slice(tailStart), REAL_SEQ_TAIL);

  check('全文 `<p:prevCondLst>` 恰好 1 个', (xml.match(/<p:prevCondLst>/g) || []).length, 1);
  check('全文 `<p:nextCondLst>` 恰好 1 个', (xml.match(/<p:nextCondLst>/g) || []).length, 1);

  const prevAt = xml.indexOf('<p:prevCondLst>');
  const nextAt = xml.indexOf('<p:nextCondLst>');
  const mainSeqEnd = xml.indexOf('</p:cTn>', seqStart);
  checkTrue('prevCondLst 在 nextCondLst 之前', prevAt !== -1 && nextAt !== -1 && prevAt < nextAt);
  checkTrue(
    '两个条件表都挂在 `<p:seq>` 上（mainSeq 的 `</p:cTn>` 之后、`</p:seq>` 之前）',
    prevAt > mainSeqEnd && nextAt < seqEnd
  );

  checkTrue(
    'prevCondLst 用 evt="onPrev" + `<p:sldTgt/>`',
    xml.indexOf('<p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>') !== -1
  );
  checkTrue(
    'nextCondLst 用 evt="onNext" + `<p:sldTgt/>`',
    xml.indexOf('<p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>') !== -1
  );

  const stCondBlocks = xml.match(/<p:stCondLst>[\s\S]*?<\/p:stCondLst>/g) || [];
  checkTrue(
    '两个条件表都不在 `<p:stCondLst>` 内',
    stCondBlocks.every((block) => block.indexOf('<p:prevCondLst>') === -1 && block.indexOf('<p:nextCondLst>') === -1)
  );

  checkTrue('tmRoot 仍在 id="1"', xml.indexOf('<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">') !== -1);
  checkTrue('mainSeq 仍是 nodeType="mainSeq"', xml.indexOf('nodeType="mainSeq"') !== -1);
  check('默认不写 `<p:bldLst>`', xml.indexOf('<p:bldLst>'), -1);
  check('默认不写 `<p:bldP>`', (xml.match(/<p:bldP\b/g) || []).length, 0);
}

// ── 用例 2：click / meantime / auto 的嵌套位置与 nodeType ──────────────────

if (engine) {
  const multiXml = engine.buildAnimationTiming(realSlide([{ _type: 'text', options: { id: 'card-a' } }]), 'card-a', [
    { effect: 'entrance_fade', duration: 500, trigger: 'click' },
    { effect: 'exit_fade', duration: 500, trigger: 'meantime' },
    { effect: 'entrance_fade', duration: 500, trigger: 'auto' },
  ]).xml;

  const behaviorPars = parDepth(multiXml).filter((par) => par.depth === 3);
  check('三个触发效果各有一个行为 par', behaviorPars.length, 3);
  check(
    '三个行为 par 都是中层 par 的 childTnLst 直接子节点（深度 3）',
    behaviorPars.map((par) => par.depth),
    [3, 3, 3]
  );

  const behaviors = attrsOf(multiXml, /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/g);
  check(
    '三个行为的 nodeType 依次是 clickEffect / withEffect / afterEffect',
    behaviors.map((one) => one.nodeType),
    ['clickEffect', 'withEffect', 'afterEffect']
  );
  check(
    '三个行为的 grpId 依次是 0 / 1 / 2',
    behaviors.map((one) => one.grpId),
    ['0', '1', '2']
  );
  check(
    '三个行为都带 presetClass（entr / exit / entr）',
    behaviors.map((one) => one.presetClass),
    ['entr', 'exit', 'entr']
  );
}

// ── 用例 3：第一个效果不能是 auto ─────────────────────────────────────────

if (engine) {
  let firstAutoError = null;
  try {
    engine.buildAnimationTiming(realSlide([{ _type: 'text', options: { id: 'card-a' } }]), 'card-a', {
      effect: 'entrance_fade',
      duration: 500,
      trigger: 'auto',
    });
  } catch (error) {
    firstAutoError = error;
  }
  checkTrue('第一个效果 trigger=auto 抛错', firstAutoError !== null);
  checkTrue(
    '错误文案说明第一个效果不能是 afterEffect、没有可依附的触发源',
    firstAutoError !== null &&
      firstAutoError.message.indexOf('第一个效果不能是 afterEffect') !== -1 &&
      firstAutoError.message.indexOf('没有可依附的前一个触发源') !== -1,
    firstAutoError ? firstAutoError.message : ''
  );
}

// ── 汇总 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(`=== ${checks - failures}/${checks} checks passed ===`);
process.exit(failures === 0 ? 0 : 1);
