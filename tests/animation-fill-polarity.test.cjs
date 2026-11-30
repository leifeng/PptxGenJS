/**
 * tests/animation-fill-polarity.test.cjs —— fill 的 hold 单极套件（D3-36）。
 *
 * 口径：语料 479 处 `fill` **全是 `hold`**，模板本体自带的就是对的。
 * D3-36 之后**不再按家族推导**（旧的「in / attention ⇒ remove」作废）：
 *
 *   1. 四个家族（in / out / attention / path）默认都渲染模板自带的 `hold`；
 *   2. 显式 `fill="remove"` 时才定点改写成 remove（覆写能力保留）；
 *   3. 显式 `fill="hold"` 与不给 fill 的输出**逐字节相同**；
 *   4. 非法 fill 取值抛错（绝不静默忽略）；
 *   5. 模板本来没有 `fill` 属性时不注入。
 *
 * 写法沿用 SP-5：手搓 node + check()/checkTrue()，不引 XML 解析器。
 *
 * Run with: `node tests/animation-fill-polarity.test.cjs`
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
  const ok = Boolean(condition);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || detail === undefined ? '' : `: ${detail}`}`);
}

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

// ── 模块装载 ──────────────────────────────────────────────────────────────

let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
}

let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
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

// ── XML 扫描工具 ──────────────────────────────────────────────────────────

/** 取出所有带 presetID= 的行为 cTn 开始标签。 */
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

/** 取一个开始标签上的 fill 值（没写属性时返回 null）。 */
function fillOf(tag) {
  const match = / fill="([^"]*)"/.exec(String(tag));
  return match ? match[1] : null;
}

function countMatches(xml, re) {
  const flags = re.flags.indexOf('g') === -1 ? `${re.flags}g` : re.flags;
  const found = String(xml).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

// ── 四个家族的代表性实例键（族取模板的 presetClass） ──────────────────────
const FAMILY_SAMPLES = [
  { family: 'in', effect: 'entrance_fade' },
  { family: 'attention', effect: 'emphasis_blink' },
  { family: 'out', effect: 'exit_fade' },
  { family: 'path', effect: 'path_right' },
];

// ── 1. 派生值：不再按家族推导，只有显式值 ────────────────────────────────

checkTrue('引擎模块已就位（deriveFillForEffect / rewriteInnerFill 已导出）', Boolean(
  engine && engine.deriveFillForEffect && engine.rewriteInnerFill
));

if (engine) {
  for (const sample of FAMILY_SAMPLES) {
    check(
      `FILL-01：deriveFillForEffect("${sample.family}") 不再推导（返回 undefined，保留模板自带的 hold）`,
      engine.deriveFillForEffect(sample.family),
      undefined
    );
  }

  for (const sample of FAMILY_SAMPLES) {
    check(
      `FILL-02：deriveFillForEffect("${sample.family}", "hold") 显式值优先`,
      engine.deriveFillForEffect(sample.family, 'hold'),
      'hold'
    );
    check(
      `FILL-02：deriveFillForEffect("${sample.family}", "remove") 显式值优先`,
      engine.deriveFillForEffect(sample.family, 'remove'),
      'remove'
    );
  }

  // ── 2. 模板本来没有 fill：不注入 ─────────────────────────────────────────
  const noFillFragment =
    '<p:cTn id="9" presetID="10" presetClass="entr" presetSubtype="0" grpId="0" nodeType="clickEffect">' +
    '<p:set><p:cBhvr><p:cTn id="10" dur="500"/></p:cBhvr></p:set></p:cTn>';
  check(
    'FILL-03：fill=undefined 时 rewriteInnerFill 原样返回',
    engine.rewriteInnerFill(noFillFragment, undefined),
    noFillFragment
  );
  for (const fill of ['hold', 'remove']) {
    const out = engine.rewriteInnerFill(noFillFragment, fill);
    check(`FILL-03：模板没有 fill 属性时，rewriteInnerFill(..., "${fill}") 输出与输入逐字符相同`, out, noFillFragment);
    checkTrue(`FILL-03：模板没有 fill 属性时，输出里没有被注入 fill=（fill="${fill}"）`, out.indexOf('fill=') === -1);
  }
}

// ── 3. 端到端：四个家族默认都渲染 hold ────────────────────────────────────

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

if (engine && slide) {
  for (const sample of FAMILY_SAMPLES) {
    const result = generate(slide, 'card-a', { effect: sample.effect, duration: 500 });
    checkTrue(
      `FILL-04：${sample.family}/${sample.effect} 渲染不抛错`,
      result.error === null,
      result.error ? result.error.message : ''
    );
    if (result.error) continue;
    const tags = presetCtnStartTags(result.xml);
    check(`FILL-04：${sample.family}/${sample.effect} 恰好一个带 presetID 的行为 cTn`, tags.length, 1);
    check(
      `FILL-04：${sample.family}/${sample.effect} 行为 cTn 是 fill="hold"（模板自带）`,
      fillOf(tags[0]),
      'hold'
    );
    check(
      `FILL-04：${sample.family}/${sample.effect} 整段 XML 不残留 fill="remove"`,
      countMatches(result.xml, /fill="remove"/g),
      0
    );
  }

  // ── 4. 显式 fill="remove" 才改写；显式 hold 与不给逐字节相同 ─────────────
  for (const sample of FAMILY_SAMPLES) {
    const plain = generate(slide, 'card-a', { effect: sample.effect, duration: 500 });
    const explicitHold = generate(slide, 'card-a', { effect: sample.effect, duration: 500, fill: 'hold' });
    check(
      `FILL-05：${sample.effect} 显式 fill="hold" 与不给 fill 逐字节相同`,
      explicitHold.xml === plain.xml,
      true
    );

    const forced = generate(slide, 'card-a', { effect: sample.effect, duration: 500, fill: 'remove' });
    checkTrue(
      `FILL-05：${sample.effect} 显式 fill="remove" 渲染不抛错`,
      forced.error === null,
      forced.error ? forced.error.message : ''
    );
    if (!forced.error) {
      check(
        `FILL-05：${sample.effect} 显式 fill="remove" 时行为 cTn 是 remove`,
        fillOf(presetCtnStartTags(forced.xml)[0]),
        'remove'
      );
      check(
        `FILL-05：${sample.effect} 显式 fill="remove" 只改写带 presetID 的那一处`,
        countMatches(forced.xml, /fill="remove"/g),
        1
      );
      checkTrue(
        `FILL-05：${sample.effect} 显式 fill="remove" 确实改变了输出`,
        forced.xml !== plain.xml
      );
    }
  }

  // ── 5. 非法 fill 取值：抛错，绝不静默忽略 ────────────────────────────────
  for (const bad of ['removed', 'hold ', 'REMOVE']) {
    expectThrow(
      `FILL-06：非法 fill="${bad}" 抛错并点名`,
      () => slide.genXmlAnimation('card-a', { effect: 'entrance_fade', duration: 500, fill: bad }),
      ['fill 只接受 hold、remove', bad]
    );
  }
}

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}  ${checks - failures}/${checks} 项断言通过`);
process.exit(failures === 0 ? 0 : 1);
