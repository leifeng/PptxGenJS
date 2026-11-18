/**
 * tests/animation-seq-conditions.test.cjs —— mainSeq 的 `<p:seq>` 条件表回归
 * （debug 会话 node-demo-animation-noop 的第 2 个根因守卫测试）。
 *
 * 背景：`<p:seq>` 上原来只写了 `<p:cTn>`，没写 `<p:prevCondLst>` / `<p:nextCondLst>`。
 * `mainSeq` 下挂的点击组用的都是 `<p:cond delay="indefinite"/>`（等一次点击），
 * 而把「用户点击」推进进 mainSeq 的条件源正是 `<p:seq>` 的
 * `<p:nextCondLst><p:cond evt="onNext" ...><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>`。
 * 少了它，点击组永远等不到触发 —— 症状是「动画窗格里有条目，但放映时点击不播放」，
 * 与 fill 极性反了时的表现完全一样，只看动画窗格分辨不出来。
 *
 * 证据：真实 PowerPoint 15.0 导出样本
 * （`demos/node/PptxGenJS_Demo_Node/ppt/slides/slide1.xml`，= 仓根 `动画示例.xml`，
 * 82 个效果、实测可正常播放）里 `<p:prevCondLst>` / `<p:nextCondLst>` **各恰好 1 次**，
 * 都在 mainSeq 的 `<p:seq>` 上，字节见下面两个常量。
 * OOXML schema（ECMA-376 `CT_TLTimeNodeSequence`）把两者定义成 `minOccurs="0"`，
 * 所以少写不会让文件非法 —— 但 PowerPoint 自己的产物从不省。
 *
 * 本文件把不变式钉死（任何一条被破坏都必须变红）：
 *   1. `<p:seq>` 的头（到 `<p:childTnLst>` 为止）与真实样本逐字节一致；
 *   2. `<p:seq>` 的尾（含两个条件表）与真实样本逐字节一致；
 *   3. 全文恰好各 1 个 `<p:prevCondLst>` / `<p:nextCondLst>`；
 *   4. 两者都挂在 `<p:seq>` 上（夹在 mainSeq 的 `</p:cTn>` 与 `</p:seq>` 之间），
 *      且顺序是 prev 在前、next 在后；
 *   5. 条件语义正确：`evt="onPrev"` / `evt="onNext"` + `<p:sldTgt/>`；
 *   6. 条件表**不在**任何 `<p:stCondLst>` 里（它们是序列级条件，不是节点起始条件）。
 *
 * 写法沿用 tests/animation-engine.test.cjs：`let failures = 0` + `check()` /
 * `checkTrue()` + 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * Run with: node tests/animation-seq-conditions.test.cjs
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层（与 animation-engine.test.cjs 同款，保持输出格式一致）───────

/** 失败信息要短：拼出来的 XML 有几千字符，截断后仍然够定位。 */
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

// ── 模块装载 ──────────────────────────────────────────────────────────────

/** `src/slide.ts` 加载失败时留 null，据此软失败而不是整文件崩掉。 */
let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

/**
 * 造一个真的 `Slide` 实例（走类本身，而不是假对象）。
 *
 * @param {Array<Object>} objects 对象数组
 * @returns {Object|null} Slide 实例（类加载失败时返回 null）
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
 * 调 `genXmlAnimation` 并把结果 / 异常收成一对，便于断言。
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

// ── 用例 ──────────────────────────────────────────────────────────────────

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
const result = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500 });

if (result.error || !slide) {
  failures++;
  checks++;
  console.log(`FAIL  生成失败：${result.error ? result.error.message : 'Slide 模块加载失败'}`);
} else {
  const xml = result.xml;

  const seqStart = xml.indexOf('<p:seq ');
  const seqEnd = xml.indexOf('</p:seq>');
  const seq = seqStart === -1 ? '' : xml.slice(seqStart, seqEnd + '</p:seq>'.length);

  // 1) <p:seq> 的头与真实样本逐字节一致
  checkTrue('`<p:seq>` 存在', seq !== '', 'timing 里找不到 `<p:seq>`');
  check('`<p:seq>` 头部与真实 PowerPoint 样本逐字节一致', seq.slice(0, seq.indexOf('<p:par>')), REAL_SEQ_HEAD);

  // 2) <p:seq> 的尾与真实样本逐字节一致（含两个条件表）
  const tailStart = seq.lastIndexOf('</p:childTnLst></p:cTn>');
  check('`<p:seq>` 尾部与真实 PowerPoint 样本逐字节一致', seq.slice(tailStart), REAL_SEQ_TAIL);

  // 3) 全文恰好各 1 个条件表
  check('全文 `<p:prevCondLst>` 恰好 1 个', (xml.match(/<p:prevCondLst>/g) || []).length, 1);
  check('全文 `<p:nextCondLst>` 恰好 1 个', (xml.match(/<p:nextCondLst>/g) || []).length, 1);

  // 4) 顺序：prev 在 next 之前，且都夹在 mainSeq 的 `</p:cTn>` 与 `</p:seq>` 之间
  const prevAt = xml.indexOf('<p:prevCondLst>');
  const nextAt = xml.indexOf('<p:nextCondLst>');
  const mainSeqEnd = xml.indexOf('</p:cTn>', seqStart);
  checkTrue('prevCondLst 在 nextCondLst 之前', prevAt !== -1 && nextAt !== -1 && prevAt < nextAt);
  checkTrue(
    '两个条件表都挂在 `<p:seq>` 上（mainSeq 的 `</p:cTn>` 之后、`</p:seq>` 之前）',
    prevAt > mainSeqEnd && nextAt < seqEnd
  );

  // 5) 条件语义
  checkTrue(
    'prevCondLst 用 evt="onPrev" + `<p:sldTgt/>`',
    xml.indexOf('<p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>') !== -1
  );
  checkTrue(
    'nextCondLst 用 evt="onNext" + `<p:sldTgt/>`',
    xml.indexOf('<p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond>') !== -1
  );

  // 6) 条件表不在任何 `<p:stCondLst>` 里 —— 它们是序列级条件，不是节点起始条件
  const stCondBlocks = xml.match(/<p:stCondLst>[\s\S]*?<\/p:stCondLst>/g) || [];
  checkTrue(
    '两个条件表都不在 `<p:stCondLst>` 内',
    stCondBlocks.every((block) => block.indexOf('<p:prevCondLst>') === -1 && block.indexOf('<p:nextCondLst>') === -1)
  );

  // 7) 骨架没被这次改动带歪
  checkTrue('tmRoot 仍在 id="1"', xml.indexOf('<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">') !== -1);
  checkTrue('mainSeq 仍是 nodeType="mainSeq"', xml.indexOf('nodeType="mainSeq"') !== -1);
  checkTrue('`<p:bldLst>` 仍在 `<p:timing>` 内', xml.indexOf('<p:bldLst>') !== -1 && xml.indexOf('</p:bldLst>') !== -1);
}

// ── 汇总 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(`=== ${checks - failures}/${checks} checks passed ===`);
process.exit(failures === 0 ? 0 : 1);
