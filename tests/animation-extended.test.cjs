/**
 * tests/animation-extended.test.cjs —— 扩展参数（PRM-03 / PRM-04）与数值缓动（D3-37）。
 *
 * 这一层回答四件事：
 *
 *   1. **PRM-03**：`repeatCount` / `autoReverse` / `accelerate` / `decelerate`
 *      怎么写进 `<p:timing>` —— 属性名（`repeatCount` / `autoRev` / `accel` /
 *      `decel`）、单位（`p:ST_TLTime` 千分之一）、落层（效果级 cTn 还是 `<p:cBhvr>` 层）；
 *   2. **D3-37**：`easing` 只接受数值型 `{ accel?, decel? }`（千分比 0–100000），
 *      CSS 字符串（linear / easeIn / easeOut / easeInOut / swing）一律被拒并点名；
 *      数值落点是**行为层 cTn 的同名数值属性**，取 0 表示该端不要曲线（清掉模板自带值），
 *      不给 easing 时模板自带的 accel / decel 逐字节不变；
 *   3. **PRM-04**：`extensions` 里未识别的字段被静默忽略 —— 不抛错、不告警、
 *      也不改变渲染结果；
 *   4. `extensions` 与顶层写同一组已知键时逐字节等价（顶层优先）；
 *   5. **写盘期**校验上下文不因未知 `extensions` 键降级（04-02）：`effects.length` 仍为 1，
 *      于是 R6 / R7 在写盘期仍是 `pass` 而不是静默变 `na`。
 *
 * 口径来源：`.planning/phases/03-xml/03-CONTEXT.md` D3-37 / D3-38，
 * `.planning/phases/04-api/04-04-PLAN.md`（落层与单位）。
 *
 * Run with: `node tests/animation-extended.test.cjs`
 */
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const engine = loadTsModule('src/animations/engine.ts');
const genXmlModule = loadTsModule('src/gen-xml.ts');
const validateModule = loadTsModule('src/animations/validate.ts');
const SlideClass = loadTsModule('src/slide.ts').default;

let failures = 0;
let checks = 0;
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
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

const ERROR_PREFIX = 'ERROR: addAnimation() error: ';

/** 一条最短的合法配置（`duration` 是必填）。 */
function base(extra) {
  return Object.assign({ duration: 500 }, extra);
}

const host = { _slideObjects: [{ _type: 'shape', options: { id: 'card-a' } }] };

function build(config) {
  return engine.buildPageAnimationTiming(host, [{ elId: 'card-a', config }], 'addAnimation');
}

/** 取含 needle 的那个 `<p:cTn …>` 开始标签（含收尾的 `>` 或 `/>`）。 */
function startTagOf(xml, needle) {
  const at = xml.indexOf(needle);
  if (at === -1) return '';
  const start = xml.lastIndexOf('<p:cTn', at);
  if (start === -1) return '';
  const end = xml.indexOf('>', start);
  return end === -1 ? '' : xml.slice(start, end + 1);
}

/** 每个 `<p:cBhvr>` 之后紧跟的那个 `<p:cTn …>` 开始标签。 */
function cBhvrTags(xml) {
  const tags = [];
  const re = /<p:cBhvr\b/g;
  let match;
  while ((match = re.exec(xml))) {
    const start = xml.indexOf('<p:cTn', match.index);
    if (start === -1) continue;
    const end = xml.indexOf('>', start);
    if (end === -1) continue;
    tags.push(xml.slice(start, end + 1));
  }
  return tags;
}

function countOf(xml, needle) {
  return (xml.match(new RegExp(needle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
}

/** 取第一个 `<p:set>…</p:set>` 整块（可见性布尔写入）。 */
function visibilitySetBlock(xml) {
  const match = /<p:set>[\s\S]*?<\/p:set>/.exec(xml);
  return match ? match[0] : '';
}

// ── 1. pickExtension：顶层优先，其次 extensions（D-13）────────────────────
check('顶层字段优先于 extensions', engine.pickExtension({ accelerate: 0.5, extensions: { accelerate: 1 } }, 'accelerate'), 0.5);
check('顶层没有时读 extensions', engine.pickExtension({ extensions: { repeatCount: 2 } }, 'repeatCount'), 2);
check('两处都没有 ⇒ undefined', engine.pickExtension({ duration: 500 }, 'accelerate'), undefined);
check('extensions 是 null ⇒ 当作没给', engine.pickExtension({ extensions: null }, 'repeatCount'), undefined);
check('extensions 是字符串 ⇒ 当作没给', engine.pickExtension({ extensions: 'nope' }, 'repeatCount'), undefined);
check('extensions 是数组 ⇒ 当作没给', engine.pickExtension({ extensions: [1, 2] }, 'repeatCount'), undefined);
check('false 也算「给了」，不会被嵌套值盖掉', engine.pickExtension({ accelerate: false, extensions: { accelerate: 0.5 } }, 'accelerate'), false);

// ── 2. D3-37：CSS 字符串缓动一律被拒并点名 ───────────────────────────────
console.log('\n[D3-37] easing 只接受数值型 accel / decel');
for (const css of ['linear', 'easeIn', 'easeOut', 'easeInOut', 'swing']) {
  expectThrow(
    `easing="${css}"（CSS 字符串）必须在渲染前抛错`,
    () => build(base({ effect: 'entrance_fade', easing: css })),
    [ERROR_PREFIX, 'easing 只接受数值型 accel / decel', `"${css}"`]
  );
}
expectThrow(
  'easing 带未知键必须在渲染前抛错',
  () => build(base({ effect: 'entrance_fade', easing: { accel: 1000, cubicBezier: 1 } })),
  [ERROR_PREFIX, 'easing 只接受数值型 accel / decel', 'cubicBezier']
);
expectThrow(
  'easing.accel 越界（>100000）必须抛错',
  () => build(base({ effect: 'entrance_fade', easing: { accel: 100001 } })),
  [ERROR_PREFIX, 'easing 只接受数值型 accel / decel', '100001']
);
expectThrow(
  'easing.accel 非整数必须抛错',
  () => build(base({ effect: 'entrance_fade', easing: { accel: 1.5 } })),
  [ERROR_PREFIX, 'easing 只接受数值型 accel / decel']
);

// ── 3. D3-37：数值 accel / decel 落到行为层 cTn 的同名数值属性 ────────────
const plain = build(base({ effect: 'entrance_fade' })).xml;
const plainTimed = cBhvrTags(plain).filter((tag) => tag.indexOf('dur="500"') !== -1);
check('不给 easing：行为层计时 cTn 恰好 1 个', plainTimed.length, 1);
checkTrue('不给 easing：模板没有 accel 属性', plain.indexOf('accel=') === -1, plain.indexOf('accel='));
checkTrue('不给 easing：模板没有 decel 属性', plain.indexOf('decel=') === -1, plain.indexOf('decel='));

const accelOnly = build(base({ effect: 'entrance_fade', easing: { accel: 50000 } })).xml;
const accelTag = cBhvrTags(accelOnly).filter((tag) => tag.indexOf('dur="500"') !== -1)[0] || '';
checkTrue('easing.accel=50000 ⇒ 行为层 cTn 带 accel="50000"', accelTag.indexOf('accel="50000"') !== -1, accelTag);
checkTrue('easing.accel 单独给时不写 decel', accelOnly.indexOf('decel="') === -1, accelOnly.indexOf('decel="'));
checkTrue('accel 不落在带 presetID 的效果级 cTn 上', startTagOf(accelOnly, 'presetID=').indexOf('accel=') === -1, startTagOf(accelOnly, 'presetID='));

const decelOnly = build(base({ effect: 'entrance_fade', easing: { decel: 25000 } })).xml;
const decelTag = cBhvrTags(decelOnly).filter((tag) => tag.indexOf('dur="500"') !== -1)[0] || '';
checkTrue('easing.decel=25000 ⇒ 行为层 cTn 带 decel="25000"', decelTag.indexOf('decel="25000"') !== -1, decelTag);
checkTrue('easing.decel 单独给时不写 accel', decelOnly.indexOf('accel="') === -1, decelOnly.indexOf('accel="'));

const both = build(base({ effect: 'entrance_fade', easing: { accel: 25000, decel: 75000 } })).xml;
const bothTag = cBhvrTags(both).filter((tag) => tag.indexOf('dur="500"') !== -1)[0] || '';
checkTrue(
  'easing 两端都给 ⇒ 同一个行为层 cTn 同时带 accel / decel',
  bothTag.indexOf('accel="25000"') !== -1 && bothTag.indexOf('decel="75000"') !== -1,
  bothTag
);

// 模板自带曲线：不给 easing ⇒ 逐字节不变；取 0 ⇒ 清掉该端。
const pathPlain = build(base({ effect: 'path_right' })).xml;
check('path_right 不给 easing：模板自带的 accel="50000" 仍恰好 1 处', countOf(pathPlain, 'accel="50000"'), 1);
check('path_right 不给 easing：模板自带的 decel="50000" 仍恰好 1 处', countOf(pathPlain, 'decel="50000"'), 1);

const bouncePlain = build(base({ effect: 'entrance_bounce', duration: 1000 })).xml;
const bounceCleared = build(base({ effect: 'entrance_bounce', duration: 1000, easing: { accel: 0, decel: 0 } })).xml;
checkTrue('entrance_bounce 不给 easing：模板自带的 decel="50000" 仍在', bouncePlain.indexOf('decel="50000"') !== -1);
checkTrue('entrance_bounce 取 0 ⇒ 模板自带的 decel 被清掉', bounceCleared.indexOf('decel="') === -1, bounceCleared.indexOf('decel="'));

// path_right 是 103 条模板里唯一一条把 accel/decel 写在**效果级** cTn 上的：
// 行为层的清零够不着它，显式清零必须连效果级一起清。
const pathCleared = build(base({ effect: 'path_right', easing: { accel: 0, decel: 0 } })).xml;
checkTrue(
  'path_right 显式清零 ⇒ 整段不再有 accel/decel',
  pathCleared.indexOf('accel="') === -1 && pathCleared.indexOf('decel="') === -1,
  pathCleared.indexOf('accel="') !== -1 ? pathCleared.slice(pathCleared.indexOf('accel="') - 80, pathCleared.indexOf('accel="') + 40) : pathCleared.indexOf('decel="') !== -1 ? pathCleared.slice(pathCleared.indexOf('decel="') - 80, pathCleared.indexOf('decel="') + 40) : ''
);
checkTrue(
  'path_right 不给 easing：模板自带的 accel/decel 仍原样保留（逐字节不变）',
  countOf(pathPlain, 'accel="50000"') === 1 && countOf(pathPlain, 'decel="50000"') === 1
);

// 给了非零曲线时，模板自带的效果级曲线不能与用户的曲线叠加。
const pathCurved = build(base({ effect: 'path_right', easing: { accel: 25000 } })).xml;
check('path_right 显式给 accel=25000 ⇒ 整段只有 1 处 accel', countOf(pathCurved, 'accel="'), 1);
checkTrue('path_right 显式给 accel=25000 ⇒ 该值就是 25000', pathCurved.indexOf('accel="25000"') !== -1);
checkTrue('path_right 显式给 accel ⇒ 模板自带的 decel="50000" 被清掉', pathCurved.indexOf('decel="') === -1);

// ── 3b. 缓动不许落在可见性写入（<p:set>）上 ─────────────────────────────
// 四条 entrance_stretch_* 模板的可见性 <p:set> 写的是 dur="__DUR_0__"
// （不是 1），只靠 dur="1" 识别 set 会把它当成计时行为 ⇒ 用户只为运动段
// 请求的缓动被撒到了显隐写入上。
const stretchEased = build(base({ effect: 'entrance_stretch_top', easing: { accel: 25000 } })).xml;
const stretchSet = visibilitySetBlock(stretchEased);
checkTrue('entrance_stretch_top 渲染出了可见性 <p:set>', stretchSet.length > 0);
checkTrue(
  'entrance_stretch_top 的 <p:set> 不带 accel / decel / autoRev',
  stretchSet.indexOf('accel=') === -1 && stretchSet.indexOf('decel=') === -1 && stretchSet.indexOf('autoRev=') === -1,
  stretchSet.slice(0, 200)
);
check('entrance_stretch_top 的 4 个运动段各带一份 accel', countOf(stretchEased, 'accel="25000"'), 4);

const stretchAutoRev = build(base({ effect: 'entrance_stretch_top', autoReverse: true })).xml;
checkTrue(
  'entrance_stretch_top 的 <p:set> 不带 autoRev',
  visibilitySetBlock(stretchAutoRev).indexOf('autoRev=') === -1,
  visibilitySetBlock(stretchAutoRev).slice(0, 200)
);

// ── 4. resolveExtendedBehavior 的取值语义（D-15 / 口径决定 3、4、8）──────
check(
  'repeatCount 是 API 语义（含首次，未乘 1000）',
  engine.resolveExtendedBehavior(base({ repeatCount: 3 }), 'addAnimation').repeatCount,
  3
);
check('repeatCount=1 也合法', engine.resolveExtendedBehavior(base({ repeatCount: 1 }), 'addAnimation').repeatCount, 1);
check('accelerate=true ⇒ 50000', engine.resolveExtendedBehavior(base({ accelerate: true })).accelerate, 50000);
check('accelerate=false ⇒ 0（显式清零）', engine.resolveExtendedBehavior(base({ accelerate: false })).accelerate, 0);
check('decelerate=0.75 ⇒ 75000', engine.resolveExtendedBehavior(base({ decelerate: 0.75 })).decelerate, 75000);
check('autoReverse=true ⇒ true', engine.resolveExtendedBehavior(base({ autoReverse: true })).autoReverse, true);
check('autoReverse=false ⇒ 不写（undefined）', engine.resolveExtendedBehavior(base({ autoReverse: false })).autoReverse, undefined);
check(
  'easing={accel:25000,decel:75000} ⇒ 数值直接透传',
  { accelerate: engine.resolveExtendedBehavior(base({ easing: { accel: 25000, decel: 75000 } })).accelerate,
    decelerate: engine.resolveExtendedBehavior(base({ easing: { accel: 25000, decel: 75000 } })).decelerate },
  { accelerate: 25000, decelerate: 75000 }
);
check(
  'easing={} ⇒ 视同未给（hasCurve=false）',
  engine.resolveExtendedBehavior(base({ easing: {} })).hasCurve,
  false
);

expectThrow(
  'accelerate 类型错（字符串百分比）',
  () => engine.resolveExtendedBehavior(base({ accelerate: '50%' }), 'addAnimation'),
  [ERROR_PREFIX, 'accelerate 只接受布尔或 0–1 之间的数值', '收到 "50%"。']
);
expectThrow(
  'accelerate 越界（>1）',
  () => engine.resolveExtendedBehavior(base({ accelerate: 1.5 }), 'addAnimation'),
  [ERROR_PREFIX, 'accelerate 必须在 0–1 之间', '收到 1.5。']
);
expectThrow(
  'repeatCount=0',
  () => engine.resolveExtendedBehavior(base({ repeatCount: 0 }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数', '收到 0。']
);
// 上界（REVIEW WR-12）：写入层是 repeatCount × 1000（p:ST_TLTime 千分之一，
// xsd:unsignedInt 上界 4294967295）—— 1e9 次会写出 1000000000000，超界。
expectThrow(
  'repeatCount 乘以 1000 后超过 32 位上界',
  () => engine.resolveExtendedBehavior(base({ repeatCount: 1e9 }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数', 'p:ST_TLTime 上界']
);
expectThrow(
  'repeatCount 是指数形式的大数',
  () => engine.resolveExtendedBehavior(base({ repeatCount: 1e21 }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数', 'p:ST_TLTime 上界']
);

// ── 5. 落层：repeatCount 在效果级 cTn，autoRev 在 <p:cBhvr> 层 ────────────
const wipe = build(base({ effect: 'entrance_wipe_bottom', repeatCount: 3 })).xml;
const wipePresetTag = startTagOf(wipe, 'presetID=');
checkTrue('效果级（带 presetID）的 cTn 带上 repeatCount="3000"', wipePresetTag.indexOf('repeatCount="3000"') !== -1, wipePresetTag);
checkTrue(
  '<p:cBhvr> 层的 cTn 一律没有 repeatCount',
  cBhvrTags(wipe).every((tag) => tag.indexOf('repeatCount') === -1),
  cBhvrTags(wipe).join(' | ')
);
check('整段只有 1 个 repeatCount 属性', countOf(wipe, 'repeatCount='), 1);
check(
  'repeatCount=1 不省略，落成 1000（p:ST_TLTime 默认值）',
  startTagOf(build(base({ effect: 'entrance_wipe_bottom', repeatCount: 1 })).xml, 'presetID=').indexOf('repeatCount="1000"') !== -1,
  true
);

const wipeAuto = build(base({ effect: 'entrance_wipe_bottom', autoReverse: true })).xml;
check('autoRev="1" 只出现 1 次', countOf(wipeAuto, 'autoRev="1"'), 1);
checkTrue(
  'autoRev 落在 cBhvr 层而不是行为 par 层',
  cBhvrTags(wipeAuto).some((tag) => tag.indexOf('autoRev="1"') !== -1) &&
    startTagOf(wipeAuto, 'presetID=').indexOf('autoRev=') === -1
);

// ── 6. PRM-04：未识别的 extensions 键静默忽略（SC4 / D-17）────────────────
const plainWipe = build(base({ effect: 'entrance_wipe_bottom' }));
const unknownExt = build(
  base({
    effect: 'entrance_wipe_bottom',
    extensions: {
      originalEffect: 'fadeIn',
      originalTrigger: 'withPrevious',
      originalOrder: 2,
      effectOptions: { direction: 'right' },
      sound: 'click.wav',
      rewind: true,
      bounceEnd: true,
      restart: 'always',
      afterEffect: 'dim',
      repeatDuration: 2000,
    },
  })
);
check('SC4：未识别 extensions 不改变一个字节的渲染结果', unknownExt.xml === plainWipe.xml, true);
check('SC4：未识别 extensions 不产生任何 warning', JSON.stringify(unknownExt.warnings), JSON.stringify(plainWipe.warnings));
checkTrue(
  'SC4：未识别 extensions 也不会偷偷写属性',
  plainWipe.xml.indexOf('accel="') === -1 && plainWipe.xml.indexOf('repeatCount') === -1 && plainWipe.xml.indexOf('autoRev=') === -1
);
checkTrue(
  'extensions.effectOptions.direction 已退役：被静默忽略，不改变输出',
  unknownExt.xml.indexOf('direction=') === -1 && unknownExt.xml === plainWipe.xml
);

// 认识的那四个键，写进 extensions 与写在顶层必须等价（顶层优先）。
const extKnown = build(
  base({
    effect: 'entrance_wipe_bottom',
    extensions: { repeatCount: 2, autoReverse: true, accelerate: true, decelerate: 0.25 },
  })
);
const topKnown = build(
  base({ effect: 'entrance_wipe_bottom', repeatCount: 2, autoReverse: true, accelerate: true, decelerate: 0.25 })
);
check('已知键：写在 extensions 与写在顶层逐字符相同', extKnown.xml === topKnown.xml, true);
checkTrue(
  '已知键：extensions 里的四个键确实生效了',
  extKnown.xml.indexOf('repeatCount="2000"') !== -1 &&
    extKnown.xml.indexOf('decel="25000"') !== -1 &&
    extKnown.xml.indexOf('autoRev="1"') !== -1
);
checkTrue(
  '已知键：顶层优先（顶层 repeatCount=3 压过 extensions.repeatCount=2）',
  build(base({ effect: 'entrance_wipe_bottom', repeatCount: 3, extensions: { repeatCount: 2 } })).xml.indexOf('repeatCount="3000"') !== -1
);

// `extensions` 本身不是普通对象 ⇒ 当作没给。
for (const bad of [null, 'x', [], 42]) {
  const builtExt = build(base({ effect: 'entrance_wipe_bottom', extensions: bad }));
  check(`extensions=${JSON.stringify(bad)} 视同未给`, builtExt.xml === plainWipe.xml, true);
}


// ── 7. 写盘期校验上下文不降级（PRM-04 写盘期 / 04-02）──────────────────
// 口径：配置里带未知 `extensions` 键（含已退役的 `effectOptions.direction`）时，写盘期的
// ctx 必须保持完整（`effects.length === 1`），R6 / R7 才有数据可与渲染结果对照。
// 改前实测：ctx 退化成只剩 `pageNumber`、R6 / R7 静默变 `na` —— 本节的非空洞依据。

/** 造一个真的 Slide 实例（走类本身，而不是假对象）。 */
function realWriteTimeSlide() {
  const slide = new SlideClass({
    addSlide: () => null,
    getSlide: () => null,
    presLayout: 'LAYOUT_16x9',
    setSlideNum: () => undefined,
    slideId: 1,
    slideRId: 2,
    slideNumber: 1,
  });
  slide._slideObjects = [{ _type: 'text', options: { id: 'card-a' } }];
  return slide;
}

/** 写盘期的一页：加一条动画，取写盘期 ctx、警告与 `makeXmlSlide()` 的产出。 */
function writeTimePage(extensions) {
  const slide = realWriteTimeSlide();
  const config = { effect: 'entrance_wipe_bottom', duration: 500 };
  if (extensions !== undefined) config.extensions = extensions;
  slide.addAnimation('card-a', config);
  const ctx = genXmlModule.buildAnimationValidationContext(slide);
  const warnings = slide.getAnimationWarnings();
  let xml = null;
  let thrown = null;
  try {
    xml = genXmlModule.makeXmlSlide(slide);
  } catch (error) {
    thrown = String(error && error.message);
  }
  return { ctx, warnings, xml, thrown };
}

/** 取某条规则的状态（规则不存在时返回 'missing'，不静默当通过）。 */
function ruleStatusOf(report, rule) {
  const found = (report.rules || []).filter((item) => item.rule === rule)[0];
  return found ? found.status : 'missing';
}

const plainWrite = writeTimePage();
const plainEffects = plainWrite.ctx.effects || [];
const unknownWrite = writeTimePage({
  effectOptions: { direction: 'right' },
  sound: true,
  originalEffect: 'fadeIn',
});

const unknownEffects = unknownWrite.ctx.effects || [];
checkTrue('写盘期 ctx：干净页面的 effects 仍是数组', Array.isArray(plainWrite.ctx.effects));
check('写盘期 ctx：干净页面的 effects.length', plainEffects.length, 1);
checkTrue(
  '写盘期 ctx：带未知 extensions 的页面 effects 仍是数组（改前只剩 pageNumber）',
  Array.isArray(unknownWrite.ctx.effects),
  JSON.stringify(unknownWrite.ctx)
);
check(
  '写盘期 ctx：带未知 extensions 的页面 effects.length 仍为 1（改前实测 0）',
  unknownEffects.length,
  1
);
check('写盘期 ctx：presetClass 仍是 entr', (unknownEffects[0] || {}).presetClass, 'entr');
check('写盘期 ctx：trigger 仍是 click', (unknownEffects[0] || {}).trigger, 'click');
check('写盘期 ctx：segmentCount 仍是 1', (unknownEffects[0] || {}).segmentCount, 1);
checkTrue(
  '写盘期 ctx：不再写「有 N 条动画配置无法解析」的降级 warning',
  JSON.stringify(unknownWrite.warnings).indexOf('条动画配置无法解析') === -1,
  JSON.stringify(unknownWrite.warnings)
);
check(
  '写盘期 ctx：未知 extensions 键对 ctx 零影响（两页 ctx 逐字段相同）',
  JSON.stringify(unknownWrite.ctx),
  JSON.stringify(plainWrite.ctx)
);
checkTrue(
  '写盘期 ctx：两页写盘字节完全相同（未知 extensions 键不影响渲染）',
  unknownWrite.xml === plainWrite.xml,
  'plain=' + String(plainWrite.xml && plainWrite.xml.length) + ' ext=' + String(unknownWrite.xml && unknownWrite.xml.length)
);

// R6 / R7 的数据只在「整页 XML + ctx 同时在场」时才成立：单独调
// buildAnimationValidationContext() 时这两条只能是 na（gen-xml.ts 的
// buildRenderFailureReport 就用 '' 当 XML）。所以这里走 makeXmlSlide() 这条写盘路径。
checkTrue(
  '写盘期 R6/R7 不再是 na：makeXmlSlide() 不抛错（闸门通过）',
  unknownWrite.thrown === null,
  unknownWrite.thrown || ''
);
const writeTimeReport = validateModule.validateAnimationTiming(unknownWrite.xml || '', unknownWrite.ctx);
check('写盘期 R6 的状态（改前为 na）', ruleStatusOf(writeTimeReport, 'R6'), 'pass');
checkTrue('写盘期 R6 显式不是 na', ruleStatusOf(writeTimeReport, 'R6') !== 'na');
check('写盘期 R7 的状态（改前为 na）', ruleStatusOf(writeTimeReport, 'R7'), 'pass');
checkTrue('写盘期 R7 显式不是 na', ruleStatusOf(writeTimeReport, 'R7') !== 'na');
check('写盘期报告 ok', writeTimeReport.ok, true);
console.log(`\n${failures === 0 ? 'ALL ANIMATION EXTENDED TESTS PASS' : `${failures} FAILED`}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
