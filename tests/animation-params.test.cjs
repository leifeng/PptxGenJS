/**
 * 计划 02-04 / Task 3 —— 参数校验断言（逐条钉文档 §6 / §8 第⑦项与 D-20）。
 *
 * 规矩：参数（params）是「效果的可调旋钮」，不是自由字段。这一层要求 ——
 *
 *   1. 键必须在该效果的 D-20 清单里，未知键直接抛错，绝不忽略后继续；
 *   2. 值一律是字符串（数字、对象、数组都不收）；
 *   3. 值的形状要在白名单里：裸数字、px、%、deg、`var(--ppt-*)`、
 *      `calc(var(--ppt-*) * -1)`，以及两段坐标（如 `"0% 0%"`）；
 *   4. 带 min/max 的参数必须是有限数值并落在文档 §6 的区间内；
 *   5. 会破坏 XML 的字符（`<` `>` `"` `'` 与换行）一律拒绝。
 *
 * 另外把 D-23 的默认时长一并钉住：animate.css 家族 1000 ms、`fx*` 700 ms、
 * `fxAppear` 100 ms；退场与路径的结束填充是 hold（§8 第⑨项）。
 *
 * Run with: `node tests/animation-params.test.cjs`
 */
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');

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

// ── 1. 键必须来自 D-20 清单 ─────────────────────────────────────────
expectThrow(
  '完全不认识的参数键必须抛错',
  () => registry.resolveEffect('fadeIn', { params: { '--ppt-bogus': '1' } }),
  ['不接受参数', '--ppt-bogus', 'D-20']
);
expectThrow(
  'D-20 里有、但不是这个效果的键也必须抛错',
  () => registry.resolveEffect('fxStretch', { params: { '--ppt-slat': '24px' } }),
  ['不接受参数', '--ppt-slat']
);
expectThrow(
  '没有参数的效果传任何参数都要抛错',
  () => registry.resolveEffect('fadeInRight', { params: { '--ppt-scale': '1' } }),
  ['不接受参数']
);

// ── 2. 值必须是字符串 ───────────────────────────────────────────────
for (const bad of [1.4, { value: '1' }, ['1.4'], null]) {
  expectThrow(
    `非字符串参数值（${typeof bad}）必须抛错`,
    () => registry.resolveEffect('fxStretch', { params: { '--ppt-scale': bad } }),
    ['必须是字符串']
  );
}

// ── 3. 形状白名单：六种写法都能过 ───────────────────────────────────
const ACCEPTED_SHAPES = [
  ['fxStretch', '--ppt-scale', '1.4'],
  ['fxBlindsH', '--ppt-slat', '24px'],
  ['fxBoxIn', '--ppt-inset', '45%'],
  ['fxStrips', '--ppt-strip-angle', '135deg'],
  ['fxMotionPathLine', '--ppt-motion-x', 'var(--ppt-motion-distance)'],
  ['fxMotionPathLine', '--ppt-motion-y', 'calc(var(--ppt-motion-distance) * -1)'],
  ['fxCheckerboardDown', '--ppt-reveal-pos', '0% 0%'],
];
for (const [effect, key, value] of ACCEPTED_SHAPES) {
  const params = registry.resolveEffect(effect, { params: { [key]: value } }).params;
  check(`${effect} 接受 ${key}="${value}"`, params[key], value);
}

// ── 4. 破坏 XML 的字符必须拒绝 ──────────────────────────────────────
for (const bad of ['1<2', '1>2', '1"2', "1'2", '1\n2']) {
  expectThrow(
    `参数值含非法字符 ${JSON.stringify(bad)} 必须抛错`,
    () => registry.resolveEffect('fxStrips', { params: { '--ppt-strip-angle': bad } }),
    ['含非法字符']
  );
}

// ── 5. 数值区间（文档 §6 的 min/max）────────────────────────────────
const RANGE_CASES = [
  ['fxStretch', '--ppt-scale', '0.05', '下限'],
  ['fxStretch', '--ppt-scale', '3.5', '上限'],
  ['fxBlindsH', '--ppt-slat', '2', '下限'],
  ['fxBlindsH', '--ppt-slat', '70', '上限'],
  ['fxMotionPathLine', '--ppt-motion-distance', '1', '下限'],
  ['fxMotionPathLine', '--ppt-motion-distance', '95', '上限'],
  ['fxBoxIn', '--ppt-inset', '-1', '下限'],
  ['fxDissolve', '--ppt-dissolve-levels', '41', '上限'],
];
for (const [effect, key, value, keyword] of RANGE_CASES) {
  expectThrow(
    `${effect} 的 ${key}=${value} 超出 §6 区间必须抛错`,
    () => registry.resolveEffect(effect, { params: { [key]: value } }),
    [keyword, key]
  );
}

const RANGE_OK = [
  ['fxStretch', '--ppt-scale', '1.4'],
  ['fxBlindsH', '--ppt-slat', '24'],
  ['fxMotionPathLine', '--ppt-motion-distance', '25'],
  ['fxBoxIn', '--ppt-inset', '0'],
  ['fxDissolve', '--ppt-dissolve-levels', '2'],
  ['fxPeek', '--ppt-peek', '200%'],
];
for (const [effect, key, value] of RANGE_OK) {
  const params = registry.resolveEffect(effect, { params: { [key]: value } }).params;
  check(`${effect} 的 ${key}=${value} 在 §6 区间内可接受`, params[key], value);
}

// ── 6. 非有限数值必须拒绝 ──────────────────────────────────────────
for (const bad of ['NaN', 'Infinity', '-Infinity']) {
  expectThrow(
    `参数值 ${bad} 不是有限数值必须抛错`,
    () => registry.resolveEffect('fxStretch', { params: { '--ppt-scale': bad } }),
    ['形状不合法']
  );
}

// ── 7. 效果名大小写敏感（§8 第①项）─────────────────────────────────
expectThrow('FadeIn 必须按未知效果名处理', () => registry.resolveEffect('FadeIn'), ['未知效果名', 'FadeIn']);
expectThrow('fadein 必须按未知效果名处理', () => registry.resolveEffect('fadein'), ['未知效果名', 'fadein']);

// 错误信息必须列全 117 个名字（不截断），并且被拒的名字要在里面。
const allEffects = registry.listEffects();
check('可用效果名共 117 个', allEffects.length, 117);
let unknownMessage = '';
try {
  registry.resolveEffect('noSuchEffect');
} catch (error) {
  unknownMessage = error.message;
}
const missingNames = allEffects.filter((name) => unknownMessage.indexOf(name) === -1);
check('未知效果名的错误信息列全部 117 个名字', missingNames, []);
checkTrue('未知效果名的错误信息点名被拒的名字', unknownMessage.indexOf('noSuchEffect') !== -1);

// ── 8. type 必须与效果族一致（§8 第②项）───────────────────────────
expectThrow('fadeIn 请求成 out 必须抛错', () => registry.resolveEffect('fadeIn', { type: 'out' }), ['type', '§8']);
expectThrow('fxMotionPathLine 请求成 in 必须抛错', () => registry.resolveEffect('fxMotionPathLine', { type: 'in' }), ['type']);

// ── 9. 默认填充与默认时长（D-23）──────────────────────────────────
const outOfFamilyFill = [];
const durationProblems = [];
for (const effect of allEffects) {
  const entry = registry.ANIMATION_REGISTRY[effect];
  if (entry.type === 'out' || entry.type === 'path') {
    if (entry.defaultFill !== 'hold') outOfFamilyFill.push(`${effect}:${entry.defaultFill}`);
  }
  const expected = effect === 'fxAppear' ? 100 : effect.indexOf('fx') === 0 ? 700 : 1000;
  if (entry.defaultDuration !== expected) {
    durationProblems.push(`${effect}:${entry.defaultDuration}≠${expected}`);
  }
}
check('退场与路径的 defaultFill 全是 hold（§8 第⑨项）', outOfFamilyFill, []);
check('默认时长符合 D-23（animate.css 1000 / fx* 700 / fxAppear 100）', durationProblems, []);

// ── 10. 原型属性名不是效果名 ───────────────────────────────────────
for (const forbidden of ['__proto__', 'constructor', 'prototype']) {
  expectThrow(
    `${forbidden} 必须抛错，不能返回模板`,
    () => registry.resolveEffect(forbidden),
    [forbidden, '117']
  );
}

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
