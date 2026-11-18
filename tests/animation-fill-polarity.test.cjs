/**
 * tests/animation-fill-polarity.test.cjs —— 行为 cTn 的 fill 极性回归
 * （debug 会话 node-demo-animation-noop 的守卫测试）。
 *
 * 背景：D3-13 的家族推导把仓外规范 `animation-format.md` §2.6 的 CSS
 * animation-fill-mode 规则（in/attention ⇒ remove）搬到了 OOXML 的
 * `<p:cTn fill>`（ST_TLTimeFillState：hold = 行为终态保留、remove = 行为终态丢弃）
 * 上，两者在入场/强调上恰好相反。真实 PowerPoint 样本 52/52 入场行为都是
 * `fill="hold"`，而引擎把它覆写成 `remove`，于是 PowerPoint 在行为结束丢弃终态 ——
 * 动画窗格里有条目，点击却不播放。
 *
 * 本文件把四条不变式钉死（任何一条被破坏都必须变红）：
 *   1. 四个家族（in / out / attention / path）的派生值都是 `hold`；
 *   2. 调用方显式写的 `config.fill` 仍然优先；
 *   3. 模板本来没有 `fill` 属性时不注入；
 *   4. 端到端渲染出的行为 cTn（带 `presetID=` 的那段）必须带 `fill="hold"`，
 *      且外层 / 中层骨架 cTn 不受影响。
 *
 * 写法沿用 tests/animation-engine.test.cjs：`let failures = 0` + `check()` /
 * `checkTrue()` + 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * Run with: node tests/animation-fill-polarity.test.cjs
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层（与 animation-engine.test.cjs 同款，保持输出格式一致）───────

/** 失败信息要短：拼出来的 XML 有几千字符，截断后仍然够定位。 */
const MAX_LOGGED = 160;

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

let failures = 0;
let checks = 0;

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

/** `src/animations/engine.ts` 加载失败时留 null，据此软失败而不是整文件崩掉。 */
let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
}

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
 * 调用 `genXmlAnimation` 并把结果 / 异常收成一对，便于断言。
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
    return { xml: '', error };
  }
}

// ── XML 扫描工具（仓内没有 OOXML 解析器，只有字符串扫描）──────────────────

/**
 * 取出一段 XML 里所有带 `presetID=` 的 `<p:cTn …>` 开始标签。
 *
 * @param {string} xml XML 文本
 * @returns {string[]} 每个开始标签
 */
function presetCtnStartTags(xml) {
  const found = [];
  const re = /<p:cTn\b[^>]*>/g;
  let match = re.exec(String(xml));
  while (match !== null) {
    if (match[0].indexOf('presetID=') !== -1) found.push(match[0]);
    match = re.exec(String(xml));
  }
  return found;
}

/**
 * 取一个开始标签上的 `fill` 值（没写属性时返回 null）。
 *
 * @param {string} tag `<p:cTn …>` 开始标签
 * @returns {string|null} fill 的取值
 */
function fillOf(tag) {
  const match = / fill="([^"]*)"/.exec(String(tag));
  return match ? match[1] : null;
}

/** 四个家族各自的代表性效果（注册表里 type 分别是 in / attention / out / path）。 */
const FAMILY_SAMPLES = [
  { family: 'in', effect: 'fadeIn', note: '入场（真实样本 52/52 = hold）' },
  { family: 'attention', effect: 'pulse', note: '强调（真实样本 23 hold / 2 remove / 5 无 fill）' },
  { family: 'out', effect: 'fadeOut', note: '退场（样本无对照，按 OOXML 终态语义 = hold）' },
  { family: 'path', effect: 'fxMotionPathLine', note: '路径（样本无对照，按 OOXML 终态语义 = hold）' },
];

// ── 断言 ──────────────────────────────────────────────────────────────────

checkTrue('引擎模块已就位（deriveFillForEffect 已导出）', Boolean(engine && engine.deriveFillForEffect));

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

if (engine) {
  // ── 1. 四个家族的派生值都是 hold（本会话修的就是这一条）────────────────
  //
  // 修复前：deriveFillForEffect 对 in / attention 返回 'remove'，对 out / path
  // 返回 'hold'（D3-13 的家族映射），与真实 PowerPoint 样本相反。
  for (const sample of FAMILY_SAMPLES) {
    check(
      `FILL-01：deriveFillForEffect("${sample.family}") 推导为 hold（${sample.note}）`,
      engine.deriveFillForEffect(sample.family),
      'hold'
    );
  }

  // ── 2. 显式 config.fill 仍然优先（D3-13 的另一半，必须保住）────────────
  check('FILL-02：deriveFillForEffect("in", "remove") 显式值优先', engine.deriveFillForEffect('in', 'remove'), 'remove');
  check('FILL-02：deriveFillForEffect("out", "hold") 显式值优先', engine.deriveFillForEffect('out', 'hold'), 'hold');
  check('FILL-02：deriveFillForEffect("attention", "remove") 显式值优先', engine.deriveFillForEffect('attention', 'remove'), 'remove');
  check('FILL-02：deriveFillForEffect("path", "remove") 显式值优先', engine.deriveFillForEffect('path', 'remove'), 'remove');

  // ── 3. 模板本来就没有 fill 属性：一个字都不许注入 ───────────────────────
  const noFillFragment =
    '<p:cTn id="9" presetID="10" presetClass="entr" presetSubtype="0" grpId="0" nodeType="clickEffect">' +
    '<p:set><p:cBhvr><p:cTn id="10" dur="500"/></p:cBhvr></p:set></p:cTn>';
  for (const fill of ['hold', 'remove']) {
    const out = engine.rewriteInnerFill(noFillFragment, fill);
    check(`FILL-03：模板没有 fill 属性时，rewriteInnerFill(..., "${fill}") 输出与输入逐字符相同`, out, noFillFragment);
    checkTrue(`FILL-03：模板没有 fill 属性时，输出里没有被注入 fill=（fill="${fill}"}）`, out.indexOf('fill=') === -1);
  }

  // ── 4. 端到端：每个家族渲染出的行为 cTn 都必须带 fill="hold" ─────────────
  if (slide) {
    for (const sample of FAMILY_SAMPLES) {
      const result = generate(slide, 'card-a', { effect: sample.effect, duration: 500 });
      checkTrue(
        `FILL-04：${sample.family}/${sample.effect} 渲染不抛错`,
        result.error === null,
        result.error ? result.error.message : ''
      );
      const tags = presetCtnStartTags(result.xml);
      check(`FILL-04：${sample.family}/${sample.effect} 恰好一个带 presetID 的行为 cTn`, tags.length, 1);
      check(
        `FILL-04：${sample.family}/${sample.effect} 行为 cTn 是 fill="hold"（${sample.note}）`,
        fillOf(tags[0]),
        'hold'
      );
    }

    // ── 5. 骨架不受影响：外层 / 中层 cTn 仍是 fill="hold"，且只有行为那一段被改 ──
    const fadeIn = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500 });
    checkTrue(
      'FILL-05：外层 par 的 cTn（id=3）仍是 fill="hold"',
      fadeIn.xml.indexOf('<p:cTn id="3" fill="hold">') !== -1
    );
    checkTrue(
      'FILL-05：中层 par 的 cTn（id=4）仍是 fill="hold"',
      fadeIn.xml.indexOf('<p:cTn id="4" fill="hold">') !== -1
    );
    const removeTags = fadeIn.xml.match(/<p:cTn\b[^>]*fill="remove"[^>]*>/g) || [];
    check('FILL-05：整段 XML 里不残留任何 fill="remove" 的 cTn', removeTags.length, 0);

    // ── 6. 显式覆盖在端到端链路上也生效（config.fill = 'remove'）──────────
    const forced = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500, fill: 'remove' });
    checkTrue(
      'FILL-06：显式 config.fill="remove" 在端到端链路上仍然优先',
      fillOf(presetCtnStartTags(forced.xml)[0]) === 'remove',
      brief(presetCtnStartTags(forced.xml)[0])
    );
  } else {
    checks += 1;
    failures += 1;
    console.log('FAIL  FILL-04：src/slide.ts 不可用，端到端断言无法执行');
  }
}

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}  ${checks - failures}/${checks} 项断言通过`);
process.exit(failures === 0 ? 0 : 1);
