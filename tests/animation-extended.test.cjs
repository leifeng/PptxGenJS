/**
 * 计划 04-04 —— 扩展参数断言（PRM-03 / PRM-04）。
 *
 * 这一层只回答两件事：
 *
 *   1. **PRM-03**：`repeatCount` / `autoReverse` / `accelerate` / `decelerate`
 *      到底怎么写进 `<p:timing>` —— 属性名（`repeatCount` / `autoRev` / `accel` /
 *      `decel`）、单位（`p:ST_TLTime` 千分之一）、落层（行为 par 还是 `<p:cBhvr>` 层）、
 *      以及 `easing` 怎么映射到 `accel` / `decel`；
 *   2. **PRM-04**：`extensions` 里的**未识别字段被静默忽略** —— 不抛错、不告警、
 *      也不改变渲染结果。
 *
 * 口径来源：`.planning/phases/04-api/04-04-PLAN.md`（含对 D-14 的落层修正、
 * 对 D-16 的 swing 取值修正），以及 `04-CONTEXT.md` 的 D-13 / D-15 / D-17。
 *
 * Run with: `node tests/animation-extended.test.cjs`
 */
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const engine = loadTsModule('src/animations/engine.ts');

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
/** 只挑出曲线相关的三个字段（`resolved` 里还有 repeatCount / autoReverse）。 */
function curveOf(spec) {
  return { accelerate: spec.accelerate, decelerate: spec.decelerate, hasCurve: spec.hasCurve };
}
/** 一条最短的合法配置（`duration` 是必填）。 */
function base(extra) {
  return Object.assign({ duration: 500 }, extra);
}

// ── 1. pickExtension：顶层优先，其次 extensions（D-13）────────────────────
check('顶层字段优先于 extensions', engine.pickExtension({ accelerate: 0.5, extensions: { accelerate: 1 } }, 'accelerate'), 0.5);
check('顶层没有时读 extensions', engine.pickExtension({ extensions: { repeatCount: 2 } }, 'repeatCount'), 2);
check('两处都没有 ⇒ undefined', engine.pickExtension({ duration: 500 }, 'accelerate'), undefined);
check('extensions 是 null ⇒ 当作没给', engine.pickExtension({ extensions: null }, 'repeatCount'), undefined);
check('extensions 是字符串 ⇒ 当作没给', engine.pickExtension({ extensions: 'nope' }, 'repeatCount'), undefined);
check('extensions 是数组 ⇒ 当作没给', engine.pickExtension({ extensions: [1, 2] }, 'repeatCount'), undefined);
check('false 也算「给了」，不会被嵌套值盖掉', engine.pickExtension({ accelerate: false, extensions: { accelerate: 0.5 } }, 'accelerate'), false);
check('未识别的键不会被读进 spec（不抛错、也不出现）', engine.resolveExtendedBehavior(base({ extensions: { sound: { name: 'applause' }, rewind: true } })), { hasCurve: false });

// ── 2. EASING_CURVES：easing → accel/decel（D-16，修正 2）──────────────────
check('映射表覆盖 EASING_VALUES 的全部取值', Object.keys(engine.EASING_CURVES).sort(), engine.EASING_VALUES.slice().sort());
check('linear ⇒ 两端都清（0）', engine.EASING_CURVES.linear, { accel: 0, decel: 0 });
check('easeIn ⇒ accel=50000、decel=0', engine.EASING_CURVES.easeIn, { accel: 50000, decel: 0 });
check('easeOut ⇒ accel=0、decel=50000', engine.EASING_CURVES.easeOut, { accel: 0, decel: 50000 });
check('easeInOut ⇒ 25000 + 25000', engine.EASING_CURVES.easeInOut, { accel: 25000, decel: 25000 });
check('swing ⇒ 50000 + 50000（旧 D-16 的 decel=30000 已废弃）', engine.EASING_CURVES.swing, { accel: 50000, decel: 50000 });
check('落层开关默认行为层', engine.BEHAVIOR_ATTR_TARGET, 'behavior');

// ── 3. resolveExtendedBehavior：取值语义（D-15 / 口径决定 3、4、8）────────
check(
  'repeatCount 是 API 语义（含首次，未乘 1000）',
  engine.resolveExtendedBehavior(base({ repeatCount: 3 }), 'addAnimation').repeatCount,
  3
);
check('repeatCount=1 也合法', engine.resolveExtendedBehavior(base({ repeatCount: 1 }), 'addAnimation').repeatCount, 1);
check('accelerate=true ⇒ 50000', engine.resolveExtendedBehavior(base({ accelerate: true })).accelerate, 50000);
check('accelerate=false ⇒ 0（显式清零）', engine.resolveExtendedBehavior(base({ accelerate: false })).accelerate, 0);
check('accelerate=0.25 ⇒ 25000', engine.resolveExtendedBehavior(base({ accelerate: 0.25 })).accelerate, 25000);
check('accelerate=0 ⇒ 0', engine.resolveExtendedBehavior(base({ accelerate: 0 })).accelerate, 0);
check('accelerate=1 ⇒ 100000', engine.resolveExtendedBehavior(base({ accelerate: 1 })).accelerate, 100000);
check('decelerate=0.75 ⇒ 75000', engine.resolveExtendedBehavior(base({ decelerate: 0.75 })).decelerate, 75000);
check('autoReverse=true ⇒ true', engine.resolveExtendedBehavior(base({ autoReverse: true })).autoReverse, true);
check('autoReverse=false ⇒ 不写（undefined）', engine.resolveExtendedBehavior(base({ autoReverse: false })).autoReverse, undefined);
check('autoReverse=1（非布尔）⇒ 不写', engine.resolveExtendedBehavior(base({ autoReverse: 1 })).autoReverse, undefined);

check('easing=linear ⇒ 两端清零且接管曲线', curveOf(engine.resolveExtendedBehavior(base({ easing: 'linear' }))), { accelerate: 0, decelerate: 0, hasCurve: true });
check('easing=easeIn ⇒ accel=50000、decel=0', curveOf(engine.resolveExtendedBehavior(base({ easing: 'easeIn' }))), { accelerate: 50000, decelerate: 0, hasCurve: true });
check('easing=easeOut ⇒ decel=50000、accel=0', curveOf(engine.resolveExtendedBehavior(base({ easing: 'easeOut' }))), { accelerate: 0, decelerate: 50000, hasCurve: true });
check('easing=swing ⇒ 两端 50000', curveOf(engine.resolveExtendedBehavior(base({ easing: 'swing' }))), { accelerate: 50000, decelerate: 50000, hasCurve: true });
check('显式 accelerate 赢过 easing，easing 只填另一端', curveOf(engine.resolveExtendedBehavior(base({ easing: 'easeIn', accelerate: 0.1 }))), { accelerate: 10000, decelerate: 0, hasCurve: true });
check('两端都显式 ⇒ easing 完全不起作用', curveOf(engine.resolveExtendedBehavior(base({ easing: 'swing', accelerate: 0.1, decelerate: 0.2 }))), { accelerate: 10000, decelerate: 20000, hasCurve: true });
check('没给任何曲线 ⇒ hasCurve=false，两端 undefined', curveOf(engine.resolveExtendedBehavior(base({}))), { accelerate: undefined, decelerate: undefined, hasCurve: false });

check('extensions 里的扩展参数同样生效', engine.resolveExtendedBehavior(base({ extensions: { repeatCount: 2, accelerate: true } })).repeatCount, 2);
check('扩展参数顶层优先于 extensions', engine.resolveExtendedBehavior(base({ repeatCount: 3, extensions: { repeatCount: 2 } })).repeatCount, 3);

// ── 4. 校验与报错文案（口径决定 7，前缀 D3-04）────────────────────────────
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
  'decelerate 越界（负数）',
  () => engine.resolveExtendedBehavior(base({ decelerate: -0.1 }), 'addAnimation'),
  [ERROR_PREFIX, 'decelerate 必须在 0–1 之间', '收到 -0.1。']
);
expectThrow(
  'repeatCount=0',
  () => engine.resolveExtendedBehavior(base({ repeatCount: 0 }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数', '收到 0。']
);
expectThrow(
  'repeatCount 非整数',
  () => engine.resolveExtendedBehavior(base({ repeatCount: 1.5 }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数', '收到 1.5。']
);
expectThrow(
  'repeatCount 是字符串',
  () => engine.resolveExtendedBehavior(base({ repeatCount: '3' }), 'addAnimation'),
  [ERROR_PREFIX, 'repeatCount 必须是大于等于 1 的整数']
);

// ── 5. 属性落层：repeatCount 在行为 par，accel/decel/autoRev 在 <p:cBhvr> 层 ─────────
//
// 只有真模板能证明「落在哪一层」。`entr:22:4`（wipe down）是一张理想的探针：
// 它同时有 `<p:set>` 的瞬时 cBhvr（`dur="1"`）和 `animEffect` 的计时 cBhvr（`dur="__DUR__"`，
// 自闭合），还带着带 presetID 的行为 par 层 —— 三种落点互相能区分开。
const pageHost = { _slideObjects: [{ _type: 'shape', options: { id: 'card-a' } }] };
function build(config) {
  return engine.buildPageAnimationTiming(pageHost, [{ elId: 'card-a', config }], 'addAnimation');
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

const wipe = build({ presetKey: 'entr:22:4', duration: 500, repeatCount: 3 }).xml;
const wipePresetTag = startTagOf(wipe, 'presetID=');
checkTrue('wipe：效果级（带 presetID）的 cTn 带上 repeatCount="3000"', wipePresetTag.indexOf('repeatCount="3000"') !== -1, wipePresetTag);
checkTrue(
  'wipe：<p:cBhvr> 层的 cTn 一律没有 repeatCount',
  cBhvrTags(wipe).every((tag) => tag.indexOf('repeatCount') === -1),
  cBhvrTags(wipe).join(' | ')
);
check('wipe：整段只有 1 个 repeatCount 属性', countOf(wipe, 'repeatCount='), 1);
check('wipe：repeatCount=1 不省略，落成 1000（p:ST_TLTime 默认值）', startTagOf(build({ presetKey: 'entr:22:4', duration: 500, repeatCount: 1 }).xml, 'presetID=').indexOf('repeatCount="1000"') !== -1, true);

const wipeAccel = build({ presetKey: 'entr:22:4', duration: 500, accelerate: 0.5 }).xml;
const wipeTimedTags = cBhvrTags(wipeAccel).filter((tag) => tag.indexOf('dur="500"') !== -1);
const wipeSetTags = cBhvrTags(wipeAccel).filter((tag) => tag.indexOf('dur="1"') !== -1);
check('wipe：计时用的 cBhvr cTn 恰好 1 个', wipeTimedTags.length, 1);
checkTrue('wipe：accel 落在 dur="500" 的 cBhvr cTn 上', wipeTimedTags[0].indexOf('accel="50000"') !== -1, wipeTimedTags[0]);
checkTrue('wipe：0.5 的自闭合标签仍是自闭合（accel 插在 `/` 之前）', /accel="50000"\s*\/>$/.test(wipeTimedTags[0]), wipeTimedTags[0]);
checkTrue('wipe：<p:set> 的瞬时 cBhvr（dur="1"）不被写 accel', wipeSetTags.length > 0 && wipeSetTags.every((tag) => tag.indexOf('accel=') === -1), wipeSetTags.join(' | '));
checkTrue('wipe：带 presetID 的行为 par 层不被写 accel', startTagOf(wipeAccel, 'presetID=').indexOf('accel=') === -1, startTagOf(wipeAccel, 'presetID='));

const wipeAuto = build({ presetKey: 'entr:22:4', duration: 500, autoReverse: true }).xml;
check('wipe：autoRev="1" 只出现 1 次', countOf(wipeAuto, 'autoRev="1"'), 1);
checkTrue('wipe：autoRev 落在 cBhvr 层而不是行为 par 层', cBhvrTags(wipeAuto).some((tag) => tag.indexOf('autoRev="1"') !== -1) && startTagOf(wipeAuto, 'presetID=').indexOf('autoRev=') === -1);

const wipeSwing = build({ presetKey: 'entr:22:4', duration: 500, easing: 'swing' }).xml;
const swingTag = cBhvrTags(wipeSwing).filter((tag) => tag.indexOf('dur="500"') !== -1)[0];
checkTrue('swing：accel=50000 与 decel=50000 都在 cBhvr 层（修正 D-16）', swingTag.indexOf('accel="50000"') !== -1 && swingTag.indexOf('decel="50000"') !== -1, swingTag);

const wipeEaseIn = build({ presetKey: 'entr:22:4', duration: 500, easing: 'easeIn' }).xml;
checkTrue('easeIn：只写 accel', wipeEaseIn.indexOf('accel="50000"') !== -1 && wipeEaseIn.indexOf('decel="') === -1, wipeEaseIn.indexOf('decel="'));
const wipeEaseOut = build({ presetKey: 'entr:22:4', duration: 500, easing: 'easeOut' }).xml;
checkTrue('easeOut：只写 decel', wipeEaseOut.indexOf('decel="50000"') !== -1 && wipeEaseOut.indexOf('accel="') === -1, wipeEaseOut.indexOf('accel="'));

// 模板自带的曲线：不给曲线参数 ⇒ 一个字都不动；给了就能接管并被清掉。
const nativeCurve = build({ presetKey: 'emph:34:0', duration: 250 }).xml;
check('模板原生曲线不被改动：accel="50000" 仍只有 1 处', countOf(nativeCurve, 'accel="50000"'), 1);
check('模板原生曲线不被改动：decel="50000" 仍只有 1 处', countOf(nativeCurve, 'decel="50000"'), 1);
const clearedCurve = build({ presetKey: 'emph:34:0', duration: 250, easing: 'linear' }).xml;
checkTrue('linear：清掉模板自带的 accel/decel', clearedCurve.indexOf('accel="') === -1 && clearedCurve.indexOf('decel="') === -1, clearedCurve.indexOf('accel="'));
checkTrue('linear：autoRev 不属于曲线，原样保留', clearedCurve.indexOf('autoRev="1"') !== -1);

// 落层回退：`entr:1:0` 只有一个瞬时 <p:set>，没有带 dur 的 cBhvr ⇒ 回退效果级 + 一条 warning。
const fallback = build({ presetKey: 'entr:1:0', duration: 500, accelerate: true });
checkTrue('回退：没有带 dur 的 cBhvr 时不崩，accel 落到效果级 cTn', startTagOf(fallback.xml, 'presetID=').indexOf('accel="50000"') !== -1, startTagOf(fallback.xml, 'presetID='));
checkTrue('回退：warnings 里有一条说明为什么回退', fallback.warnings.some((w) => String(w).indexOf('回退') !== -1), JSON.stringify(fallback.warnings));

// 幂等：同一段连跑两次逐字节相同（重复渲染 / 双写盘不该翻倍）。
const idemSpec = { repeatCount: 3, accelerate: 50000, decelerate: 50000, autoReverse: true, hasCurve: true };
const idemOnce = engine.applyBehaviorAttributes(wipe, idemSpec, 'addAnimation');
check('幂等：同段跑两次结果逐字节相同', engine.applyBehaviorAttributes(idemOnce, idemSpec, 'addAnimation') === idemOnce, true);
check('幂等：同段里每个属性仍只出现 1 次', countOf(idemOnce, 'accel="50000"') + countOf(idemOnce, 'autoRev="1"'), 2);
check('空 spec：一个字节都不改（保住 04-01 的冻结哈希）', engine.applyBehaviorAttributes(wipe, { hasCurve: false }, 'addAnimation') === wipe, true);

// ── 6. PRM-04：未识别的 extensions 键静默忽略（SC4 / D-17）────────────────────
//
// 「忽略」的判据不是「没抛错」，而是**渲染结果一个字节都不变、也不产生 warning**：
// 这些键是 COM 形状的残留（`originalEffect` 之类），引擎只认自己那 4 个。
const plainXml = build({ presetKey: 'entr:22:4', duration: 500 });
const unknownExt = build({
  presetKey: 'entr:22:4',
  duration: 500,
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
});
check('SC4：未识别 extensions 不改变一个字节的渲染结果', unknownExt.xml === plainXml.xml, true);
check('SC4：未识别 extensions 不产生任何 warning', JSON.stringify(unknownExt.warnings), JSON.stringify(plainXml.warnings));
checkTrue(
  'SC4：未识别 extensions 也不会偷偷写属性',
  plainXml.xml.indexOf('accel="') === -1 && plainXml.xml.indexOf('repeatCount') === -1 && plainXml.xml.indexOf('autoRev=') === -1
);

// 认识的那四个键，写进 extensions 与写在顶层必须等价（顶层优先）。
const extKnown = build({
  presetKey: 'entr:22:4',
  duration: 500,
  extensions: { repeatCount: 2, autoReverse: true, accelerate: true, decelerate: 0.25 },
});
const topKnown = build({ presetKey: 'entr:22:4', duration: 500, repeatCount: 2, autoReverse: true, accelerate: true, decelerate: 0.25 });
check('已知键：写在 extensions 与写在顶层逐字符相同', extKnown.xml === topKnown.xml, true);
checkTrue('已知键：extensions 里的四个键确实生效了', extKnown.xml.indexOf('repeatCount="2000"') !== -1 && extKnown.xml.indexOf('decel="25000"') !== -1 && extKnown.xml.indexOf('autoRev="1"') !== -1);
checkTrue(
  '已知键：顶层优先（顶层 repeatCount=3 压过 extensions.repeatCount=2）',
  build({ presetKey: 'entr:22:4', duration: 500, repeatCount: 3, extensions: { repeatCount: 2 } }).xml.indexOf('repeatCount="3000"') !== -1
);

// `extensions` 本身不是普通对象 ⇒ 当作没给。
for (const bad of [null, 'x', [], 42]) {
  const builtExt = build({ presetKey: 'entr:22:4', duration: 500, extensions: bad });
  check(`extensions=${JSON.stringify(bad)} 视同未给`, builtExt.xml === plainXml.xml, true);
}

// 04-03 的写法 A 不回归：`extensions.effectOptions.direction` 仍会被读。
const dirViaExt = build({ effect: 'fadeIn', duration: 500, extensions: { effectOptions: { direction: 'right' } } });
const dirViaTop = build({ effect: 'fadeIn', duration: 500, direction: 'right' });
const dirNone = build({ effect: 'fadeIn', duration: 500 });
check('effectOptions.direction 兜底：与顶层 direction 逐字符相同', dirViaExt.xml === dirViaTop.xml, true);
checkTrue('effectOptions.direction 兜底：确实改变了模板（不是被忽略）', dirViaExt.xml !== dirNone.xml);

console.log(`\n${failures === 0 ? 'ALL ANIMATION EXTENDED TESTS PASS' : `${failures} FAILED`}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
