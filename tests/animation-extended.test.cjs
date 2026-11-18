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

console.log(`\n${failures === 0 ? 'ALL ANIMATION EXTENDED TESTS PASS' : `${failures} FAILED`}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
