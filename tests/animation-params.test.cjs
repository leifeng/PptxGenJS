/**
 * tests/animation-params.test.cjs —— 参数面关闭与 easing 数值化的断言（03-04 Task 2）。
 *
 * 语料重建后（D3-38）动画参数面**整体关闭**：
 *
 *   1. `params` 里出现任何键都抛 E-ANIM-105，并说明「库内 103 条模板无参数面，
 *      效果参数已折进实例键名」；
 *   2. `params: {}` 是唯一的合法形态，效果与不传 params 逐字节相同（零影响）；
 *   3. `easing` 只接受数值型 `{ accel?, decel? }`（千分比 0–100000），
 *      CSS 字符串（ease-in / linear…）一律拒绝（D3-37）；
 *   4. 未知效果名的错误信息列全 103 个实例键；大小写敏感；
 *   5. type 被忽略（D-19 路线 A：族恒由 presetClass 决定）；原型名 / 保留属性名走防御分支。
 *
 * Run with: `node tests/animation-params.test.cjs`
 */
'use strict';

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');

const MAX_LOGGED = 200;

/**
 * 把取值压成单行可打印文本。
 *
 * @param {any} value 取值
 * @returns {string} 单行文本
 */
function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(text);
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
 * @param {string} [detail] 失败时补充说明
 */
function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

/**
 * 断言一次调用抛错，并且错误文案包含全部 needle。
 *
 * @param {string} label 断言名
 * @param {Function} run 待调用函数
 * @param {Array<string>} needles 必须出现的子串
 */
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
    console.log(`FAIL  ${label}: 错误信息缺少 ${JSON.stringify(missing)}；实际：${error.message.slice(0, 240)}`);
    return;
  }
  console.log(`PASS  ${label}: ${error.message.slice(0, 96)}…`);
}

/**
 * 造一个只带 `_slideObjects` 的假 slide。
 *
 * @param {string} id 目标 ID
 * @returns {{_slideObjects: Array<Object>}} 假 slide
 */
function makeSlide(id) {
  return { _slideObjects: [{ _type: 'text', options: { id } }] };
}

// ── 1. 任何 params 键都拒绝（D3-38）────────────────────────────────────

const ALL = registry.listEffects();
check('注册表共 103 条实例键', ALL.length, 103);

for (const effect of ALL) {
  expectThrow(
    `[${effect}] params 任意键都抛 E-ANIM-105`,
    () => registry.resolveEffect(effect, { params: { '--ppt-anything': '1' } }),
    ['E-ANIM-105', '不接受参数', '--ppt-anything', '103', '实例键名']
  );
}

for (const key of ['direction', '--ppt-scale', '--ppt-slat', 'x', '0']) {
  expectThrow(
    `旧参数键 ${JSON.stringify(key)} 也不再接受`,
    () => registry.resolveEffect('entrance_fade', { params: { [key]: '1' } }),
    ['E-ANIM-105', '不接受参数', key]
  );
}

// 多个键同时出现时，错误必须点名其中一个（不是静默忽略）。
expectThrow(
  'params 多个键同时出现仍然抛错并点名',
  () => registry.resolveEffect('entrance_fade', { params: { alpha: '1', beta: '2' } }),
  ['E-ANIM-105', '不接受参数']
);

// ── 2. params: {} 是唯一合法形态（零影响）──────────────────────────────

for (const effect of ['entrance_fade', 'exit_fade', 'emphasis_teeter', 'path_right']) {
  const without = registry.resolveEffect(effect);
  const empty = registry.resolveEffect(effect, { params: {} });
  check(`[${effect}] params={} 不改变 presetKeys`, empty.presetKeys, without.presetKeys);
  check(`[${effect}] params={} 不改变模板正文`, empty.templates, without.templates);
  check(`[${effect}] params={} 不产生警告`, empty.warnings, []);
}

const baselineXml = engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
}).xml;
const emptyParamsXml = engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  params: {},
}).xml;
check('params={} 与不传 params 的渲染 XML 逐字节相同', emptyParamsXml, baselineXml);

// ── 3. easing：只收数值型 accel / decel（D3-37）────────────────────────

const eased = engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  easing: { accel: 5000, decel: 25000 },
}).xml;
checkTrue(
  'easing 数值型 accel/decel 写进行为 cTn',
  eased.indexOf('accel="5000"') !== -1 && eased.indexOf('decel="25000"') !== -1
);

for (const css of ['linear', 'ease-in', 'easeOut', 'ease-in-out', 'swing', 'cubic-bezier(0.1, 0.2, 0.3, 1)']) {
  expectThrow(
    `CSS easing ${JSON.stringify(css)} 被拒`,
    () =>
      engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
        effect: 'entrance_fade',
        duration: 500,
        easing: css,
      }),
    ['只接受数值型 accel / decel', '0–100000', JSON.stringify(css)]
  );
}

for (const bad of [-1, 1.5, 100001, '5000', NaN, Infinity, [5000], { accel: '5000' }]) {
  expectThrow(
    `非法 easing 值 ${brief(bad)} 被拒`,
    () =>
      engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
        effect: 'entrance_fade',
        duration: 500,
        easing: { accel: bad },
      }),
    ['easing 只接受数值型 accel / decel']
  );
}

// 只给一端也合法；两端都缺省等于没给。
const accelOnly = engine.buildAnimationTiming(makeSlide('card-a'), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  easing: { accel: 0 },
}).xml;
check('easing.accel=0 是显式清零（不写 accel="0"）', accelOnly.indexOf('accel="0"'), -1);

// ── 4. 未知效果名：列全 103 个实例键、大小写敏感 ───────────────────────

let unknownMessage = '';
try {
  registry.resolveEffect('noSuchEffect');
} catch (error) {
  unknownMessage = error.message;
}
const missingNames = ALL.filter((name) => unknownMessage.indexOf(name) === -1);
check('未知效果名的错误信息列全 103 个实例键', missingNames, []);
checkTrue('未知效果名的错误信息点名被拒的名字', unknownMessage.indexOf('noSuchEffect') !== -1);
checkTrue(
  '未知效果名的错误码是 E-ANIM-101 并说明大小写敏感',
  unknownMessage.indexOf('E-ANIM-101') !== -1 && unknownMessage.indexOf('大小写敏感') !== -1,
  brief(unknownMessage)
);

for (const name of ['Entrance_Fade', 'ENTRANCE_FADE', 'entrance_Fade']) {
  expectThrow(
    `大小写变体 ${JSON.stringify(name)} 必须按未知效果名处理`,
    () => registry.resolveEffect(name),
    ['未知效果名', name]
  );
}

// ── 5. type 被忽略，族由 presetClass 决定（D-19 路线 A）─────────────────

// 跨家族 / 非法 type 都不再抛错：命中照旧，族恒取模板的 presetClass
//（§8 第②项已废止；8 条 entrance_spin_* 上游归 in、库内族是 attention）。
for (const [effect, requestedType, expectedFamily] of [
  ['entrance_fade', 'out', 'in'],
  ['exit_fade', 'in', 'out'],
  ['path_right', 'attention', 'path'],
  ['entrance_spin_full_cw', 'in', 'attention'],
]) {
  const resolved = registry.resolveEffect(effect, { type: requestedType });
  check(`[${effect}] 跨家族 type 仍命中一条模板`, resolved.templates.length, 1);
  check(`[${effect}] 跨家族 type 不改变 presetKeys`, resolved.presetKeys, [effect]);
  check(
    `[${effect}] 族仍是 presetClass 给出的 ${expectedFamily}`,
    registry.getRegistryEntry(effect).type,
    expectedFamily
  );
}

// ── 5b. 8 条 entrance_spin_* 与全库 103 键的跨家族 type（PRM-02 / D-20）────

// 这 8 条名字在 entrance_* 族，presetClass 却是 emph —— 上游把它们放进入场面板
// （type='in'），库内族是 attention。逐键断言「不抛错 + 族不变」，比 4 个样例更严。
const SPIN_CROSS_FAMILY = [
  'entrance_spin_full_ccw',
  'entrance_spin_full_cw',
  'entrance_spin_half_ccw',
  'entrance_spin_half_cw',
  'entrance_spin_quarter_ccw',
  'entrance_spin_quarter_cw',
  'entrance_spin_two_turns_ccw',
  'entrance_spin_two_turns_cw',
];

// 取值式写法：解析抛错时记成具名 FAIL，而不是让整个套件崩掉（证据必须可读）。
const tryResolve = (effect, type) => {
  try {
    return { value: registry.resolveEffect(effect, { type }), error: null };
  } catch (error) {
    return { value: null, error };
  }
};

for (const name of SPIN_CROSS_FAMILY) {
  const spin = tryResolve(name, 'in');
  checkTrue(
    `[${name}] 喂 type='in' 不抛错（上游面板分类）`,
    spin.error === null,
    spin.error ? spin.error.message : ''
  );
  check(`[${name}] 喂 type='in' 仍命中一条模板`, spin.value ? spin.value.templates.length : 0, 1);
  check(`[${name}] 喂 type='in' 后族仍是 attention`, registry.getRegistryEntry(name).type, 'attention');
}

// 全量：103 条逐键喂一个「一定不符」的跨家族 type。任一条的族被改动、或哪条开始
// 按 type 抛错，这个清单都会非空 —— 这才是「全库成立」的证据，而不是 4 个样例。
const FAMILY_TYPES = ['in', 'out', 'attention', 'path'];
const crossFamilyProblems = [];
for (const effect of ALL) {
  const ownFamily = registry.getRegistryEntry(effect).type;
  const foreignType = FAMILY_TYPES.filter((type) => type !== ownFamily)[0];
  try {
    const resolved = registry.resolveEffect(effect, { type: foreignType });
    if (!resolved.templates || resolved.templates.length !== 1) {
      crossFamilyProblems.push(`${effect}: templates=${resolved.templates && resolved.templates.length}`);
    }
  } catch (error) {
    crossFamilyProblems.push(`${effect}: threw ${error && error.message}`);
  }
  if (registry.getRegistryEntry(effect).type !== ownFamily) {
    crossFamilyProblems.push(`${effect}: family=${registry.getRegistryEntry(effect).type}`);
  }
}
check(`全部 ${ALL.length} 条喂跨家族 type 后模板仍是 1 条且族不变`, crossFamilyProblems, []);
// ── 6. 原型名 / 保留属性名 ─────────────────────────────────────────────

for (const name of ['toString', 'valueOf', 'hasOwnProperty']) {
  expectThrow(
    `原型方法名 ${name} 按未知效果名拒绝`,
    () => registry.resolveEffect(name),
    ['E-ANIM-101', name]
  );
}
for (const name of ['__proto__', 'constructor', 'prototype']) {
  expectThrow(
    `保留属性名 ${name} 走原型防御`,
    () => registry.resolveEffect(name),
    ['E-ANIM-102', name, '原型']
  );
}

// ── 7. 语料默认值：fill 一律 hold、duration 为 ≥1 整数 ──────────────────

const fillProblems = [];
const durationProblems = [];
for (const effect of ALL) {
  const entry = registry.ANIMATION_REGISTRY[effect];
  if (entry.defaultFill !== 'hold') fillProblems.push(`${effect}:${entry.defaultFill}`);
  if (!Number.isInteger(entry.defaultDuration) || entry.defaultDuration < 1) {
    durationProblems.push(`${effect}:${entry.defaultDuration}`);
  }
}
check('全部 103 条的 defaultFill 都是 hold', fillProblems, []);
check('全部 103 条的 defaultDuration 都是 ≥1 整数', durationProblems, []);
check(
  '入口 / 退场 / 强调 / 路径四类默认时长都有值（非空）',
  ALL.filter((effect) => registry.ANIMATION_REGISTRY[effect].defaultDuration > 0).length,
  103
);

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
