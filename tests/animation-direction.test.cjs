/**
 * tests/animation-direction.test.cjs —— 「方向面已退役」的拒绝套件。
 *
 * 口径（03-CONTEXT.md D3-38 / D3-39）：
 *
 *   - 104 页语料把方向固化在实例键名里（`entrance_fly_bottom` /
 *     `exit_zoom_out_right`），**没有独立的 direction 字段，也没有方向参数面**。
 *   - 传 `direction`（顶层或 `extensions.effectOptions.direction` 之外的写法）
 *     或任何 `params` 键，都必须在**渲染前抛错并点名**；不得被静默忽略，
 *     也不得落到 XML 上。
 *   - 已退役的方向取值表（fadeIn + right → fadeInLeft 一类）与
 *     `DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 等符号都已物理删除。
 *
 * 本文件只断言「拒绝」这一件事，不再断言任何方向映射到 XML。
 *
 * 写法沿用 SP-5：手搓 node + check()/checkTrue()，不引 XML 解析器。
 *
 * Run with: `node tests/animation-direction.test.cjs`
 */

'use strict';

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');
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

// ── 渲染工具 ──────────────────────────────────────────────────────────────

const host = { _slideObjects: [{ _type: 'shape', options: { id: 'card-a' } }] };

function renderPage(config) {
  return engine.buildPageAnimationTiming(host, [{ elId: 'card-a', config }], 'addAnimation');
}

// ── 1. 注册表：传 direction 一律拒绝（D3-38） ─────────────────────────────

const DIRECTION_SAMPLES = [
  'entrance_fade',
  'entrance_fly_bottom',
  'emphasis_blink',
  'exit_fade',
  'path_right',
  'entrance_spin_full_cw',
];

for (const effect of DIRECTION_SAMPLES) {
  expectThrow(
    `注册表：${effect} 传 direction 必须报错`,
    () => registry.resolveEffect(effect, { direction: 'right' }),
    ['方向', '已折进动画键名', 'direction="right"']
  );
}

// 全部 103 个实例键都拒收 direction —— 没有一条例外。
const allNames = registry.listEffects();
check('注册表恰好 103 个实例键', allNames.length, 103);
let directionAccepted = [];
for (const effect of allNames) {
  try {
    registry.resolveEffect(effect, { direction: 'up' });
    directionAccepted.push(effect);
  } catch (error) {
    // 期望的路径：一律拒绝。
  }
}
check('103 个实例键全部拒绝 direction（没有放行例外）', directionAccepted, []);

// ── 2. 引擎：config.direction 在渲染前抛错（两条入口都拒） ────────────────

expectThrow(
  '引擎效果名入口：direction 字段在渲染前抛错',
  () => renderPage({ effect: 'entrance_fade', direction: 'right', duration: 500 }),
  ['方向', '已折进动画键名', 'direction="right"']
);
expectThrow(
  '引擎 presetKey 入口：direction 字段同样在渲染前抛错',
  () => renderPage({ presetKey: 'entrance_fade', direction: 'up', duration: 500 }),
  ['方向', '已折进动画键名', 'direction="up"']
);
expectThrow(
  '引擎：非法 direction 取值也走同一条拒绝路径',
  () => renderPage({ effect: 'entrance_fade', direction: 'diagonal', duration: 500 }),
  ['方向', '已折进动画键名', 'direction="diagonal"']
);

// 错误不得是「渲染后静默忽略」：抛错时一个字节的 XML 都不该返回。
let renderedAfterDirection = '';
let directionError = null;
try {
  renderedAfterDirection = renderPage({ effect: 'entrance_fade', direction: 'right', duration: 500 }).xml;
} catch (error) {
  directionError = error;
}
checkTrue(
  '抛错发生在渲染之前（没有任何 XML 产出）',
  directionError !== null && renderedAfterDirection === '',
  directionError ? directionError.message.slice(0, 120) : '没有抛错'
);

// ── 3. 参数面：方向参数键同样拒绝（D3-38 / PRM-01） ───────────────────────

const DIRECTION_PARAM_KEYS = [
  '#ppt_x',
  '#ppt_y',
  '--ppt-wipe-left',
  '--ppt-strip-angle',
  '--ppt-motion-x',
  '--ppt-reveal-pos',
];

for (const key of DIRECTION_PARAM_KEYS) {
  expectThrow(
    `引擎效果名入口：方向参数键 "${key}" 必须报错并点名`,
    () => renderPage({ effect: 'entrance_fade', duration: 500, params: { [key]: '1' } }),
    ['不接受参数', `"${key}"`, '库内 103 条模板无参数面']
  );
  expectThrow(
    `引擎 presetKey 入口：方向参数键 "${key}" 必须报错并点名`,
    () => renderPage({ presetKey: 'entrance_fade', duration: 500, params: { [key]: '1' } }),
    ['不接受参数', `"${key}"`, '库内 103 条模板无参数面']
  );
}

// 空 params（{}）是唯一的合法输入：与不传 params 逐字节相同。
const withoutParams = renderPage({ effect: 'entrance_fade', duration: 500 }).xml;
const emptyParams = renderPage({ effect: 'entrance_fade', duration: 500, params: {} }).xml;
check('空 params（{}）不改变一个字节', emptyParams === withoutParams, true);

// ── 4. 已退役的名字 / 三元组：报错并列出 103 个可用名 ─────────────────────

expectThrow(
  '旧效果名 fadeIn 已退役 ⇒ 未知效果名，并列 103 个可用名',
  () => registry.resolveEffect('fadeIn'),
  ['未知效果名', '可用效果名（共 103 个）：', 'fadeIn']
);
expectThrow(
  '旧三元组 entr:10:0 已不是键 ⇒ 报错并列出 103 个可用名（D3-39）',
  () => registry.resolveEffect('entr:10:0'),
  ['未知效果名', '可用效果名（共 103 个）：', 'entr:10:0']
);
expectThrow(
  '已退役的方向效果名 fadeInLeft 作为效果名必须报错',
  () => registry.resolveEffect('fadeInLeft'),
  ['未知效果名', '可用效果名（共 103 个）：', 'fadeInLeft']
);

// ── 5. 已退役的方向符号：物理删除，不得残留第二条入口 ────────────────────

check('DIRECTION_PRESET_MAP 已删除', typeof registry.DIRECTION_PRESET_MAP, 'undefined');
check('deriveDirectionFromParams 已删除', typeof registry.deriveDirectionFromParams, 'undefined');
check('listParamsKeysForPresetKey 已删除', typeof registry.listParamsKeysForPresetKey, 'undefined');
check('validateParamsForPresetKey 已删除', typeof registry.validateParamsForPresetKey, 'undefined');

// ── 6. 方向确实折进键名：不同方向的键渲染出不同模板 ──────────────────────

const flyTop = renderPage({ effect: 'entrance_fly_top', duration: 500 }).xml;
const flyBottom = renderPage({ effect: 'entrance_fly_bottom', duration: 500 }).xml;
checkTrue(
  'entrance_fly_top 与 entrance_fly_bottom 是不同的模板（方向在键名里）',
  flyTop !== flyBottom,
  '两者不应相同'
);
checkTrue(
  '渲染出的 XML 里没有 direction= 属性（方向只由键名表达）',
  flyTop.indexOf('direction=') === -1 && flyBottom.indexOf('direction=') === -1
);

// ── 7. 类型层：公开镜像必须与「已退役」的事实一致 ────────────────────────
// 运行时恒抛错，公开类型就不能再把它说成可用（也不能引用不存在的
// `assertDirection` —— 仓库里根本没有这个函数）。
console.log('\n--- 类型层：公开镜像与「方向面已退役」一致 ---');

const fs = require('fs');
const coreInterfacesSource = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'core-interfaces.ts'),
  'utf8'
);
const publicDtsSource = fs.readFileSync(path.join(__dirname, '..', 'types', 'index.d.ts'), 'utf8');

/**
 * 从一份 TS 源码里切出一个 interface 的成员（按大括号配对）。
 *
 * @param {string} source TS 源码
 * @param {string} name interface 名
 * @returns {string} interface 正文（含注释）
 */
function extractInterface(source, name) {
  const at = source.indexOf('interface ' + name + ' {');
  if (at === -1) return '';
  const open = source.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < source.length; i++) {
    if (source[i] === '{') depth += 1;
    else if (source[i] === '}') {
      depth -= 1;
      if (depth === 0) return source.slice(open + 1, i);
    }
  }
  return '';
}

for (const [label, source] of [
  ['src/core-interfaces.ts', coreInterfacesSource],
  ['types/index.d.ts', publicDtsSource],
]) {
  const configBlock = extractInterface(source, 'AnimationConfig');
  checkTrue(
    `${label}：AnimationConfig.direction 标了 @deprecated`,
    configBlock.indexOf('@deprecated') !== -1 && configBlock.indexOf('direction?:') !== -1,
    configBlock.slice(0, 160)
  );
  checkTrue(
    `${label}：AnimationConfig.direction 的注释写明「运行时恒抛错」`,
    configBlock.indexOf('恒抛错') !== -1 && configBlock.indexOf('E-ANIM-104') !== -1
  );
  check(
    `${label}：不再引用不存在的 assertDirection`,
    source.indexOf('assertDirection'),
    -1
  );

  const resolveResultBlock = extractInterface(source, 'ResolveResult');
  check(
    `${label}：ResolveResult 不再声明 direction / degraded / degrade`,
    ['direction?:', 'degraded?:', 'degrade?:'].filter((key) => resolveResultBlock.indexOf(key) !== -1),
    []
  );

  const mappingBlock = extractInterface(source, 'EffectMapping');
  check(
    `${label}：EffectMapping 不再声明 direction / degraded / degrade`,
    ['direction?:', 'degraded?:', 'degrade?:'].filter((key) => mappingBlock.indexOf(key) !== -1),
    []
  );
}

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
