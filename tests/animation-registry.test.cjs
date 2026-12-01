/**
 * tests/animation-registry.test.cjs —— 语料重建后的注册表完整性断言（03-04 Task 2）。
 *
 * 这一层只钉「表本身」的事实与三条公开查询路径，不碰渲染语义：
 *
 *   1. 注册表正好 103 条；**双族口径**：
 *      - 按 `type` 分：in 56 / out 24 / attention 22 / path 1；
 *      - 按实例键名字前缀分：entrance 64 / emphasis 14 / exit 24 / path 1；
 *      - 8 个 entrance_spin_* 的 presetClass 是 emph，因此按 type 落在 attention；
 *   2. 每条都是实例键：presetKeys === [effect]，presetClass 与 type 同族；
 *   3. 每条来自语料（source='corpus'），defaultFill='hold'，defaultDuration 是 ≥1 整数；
 *   4. resolveEffect / getTemplateByPresetKey / getEffectByPreset 三条查询路径一致；
 *   5. 错误码 E-ANIM-101/103/104/105/106 与原型名防御；
 *   6. 旧的 presetKey 参数面导出（listParamsKeysForPresetKey /
 *      validateParamsForPresetKey）**不存在**（D3-38 参数面关闭）。
 *
 * Run with: `node tests/animation-registry.test.cjs`
 */
'use strict';

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');

const MAX_LOGGED = 140;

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
 * 调用一个函数并收集异常。
 *
 * @param {Function} fn 待调用函数
 * @returns {{value: any, error: Error|null}} 结果与异常
 */
function capture(fn) {
  try {
    return { value: fn(), error: null };
  } catch (error) {
    return { value: undefined, error };
  }
}

// ── 1. 总量与双族分布 ────────────────────────────────────────────────────

const EXPECTED_TOTAL = 103;
const TYPE_COUNTS = { in: 56, out: 24, attention: 22, path: 1 };
const PREFIX_COUNTS = { emphasis: 14, entrance: 64, exit: 24, path: 1 };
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

const allEffects = registry.listEffects();
check('注册表条目总数 = 103（104 页语料 − 页面 64/65 共用一个键）', allEffects.length, EXPECTED_TOTAL);
check('listEffects() 按名字升序（稳定输出）', allEffects, allEffects.slice().sort());
check('注册表清单没有重复名', new Set(allEffects).size, EXPECTED_TOTAL);

for (const type of Object.keys(TYPE_COUNTS)) {
  check(`listEffects('${type}') 条数`, registry.listEffects(type).length, TYPE_COUNTS[type]);
}
check(
  '四类（type 口径）条数之和等于总数',
  Object.keys(TYPE_COUNTS).reduce((sum, type) => sum + registry.listEffects(type).length, 0),
  EXPECTED_TOTAL
);

const prefixOf = (name) => name.split('_')[0];
const prefixCounts = {};
for (const name of allEffects) {
  const prefix = prefixOf(name);
  prefixCounts[prefix] = (prefixCounts[prefix] || 0) + 1;
}
check('按实例键名字前缀分族的条数', prefixCounts, PREFIX_COUNTS);
check(
  '按名字前缀分族的条数之和等于总数',
  Object.keys(PREFIX_COUNTS).reduce((sum, prefix) => sum + prefixCounts[prefix], 0),
  EXPECTED_TOTAL
);

// 双族口径的差值就是 8 个 spin：名字在 entrance_* 族，presetClass 却是 emph。
const nameClassMismatches = allEffects.filter((name) => {
  const entry = registry.ANIMATION_REGISTRY[name];
  const prefix = prefixOf(name);
  const expectedClass = { entrance: 'entr', emphasis: 'emph', exit: 'exit', path: 'path' }[prefix];
  return entry.presetClass !== expectedClass;
});
check('名字前缀与 presetClass 不一致的条目恰好是 8 个 entrance_spin_*', nameClassMismatches.slice().sort(), SPIN_CROSS_FAMILY);

for (const name of SPIN_CROSS_FAMILY) {
  check(`[${name}] 的 type 是 attention（presetClass=emph）`, registry.ANIMATION_REGISTRY[name].type, 'attention');
  // 上游把这 8 条放进**入场**面板（type='in'）：同一循环里紧挨着断言「喂 in 不抛错」，
  // 让「族仍是 attention」与「type 被容忍」两句话无法被分开改回。
  const spinAsEntrance = capture(() => registry.resolveEffect(name, { type: 'in' }));
  checkTrue(
    `[${name}] 喂 type='in' 不抛错（上游面板分类）`,
    spinAsEntrance.error === null &&
      Array.isArray(spinAsEntrance.value && spinAsEntrance.value.presetKeys) &&
      spinAsEntrance.value.presetKeys.length > 0,
    spinAsEntrance.error ? spinAsEntrance.error.message : ''
  );
}

// ── 2. 每条条目的字段自洽 ────────────────────────────────────────────────

const { TYPE_TO_PRESET_CLASS } = engine;
check('TYPE_TO_PRESET_CLASS 是四类到 presetClass 的唯一映射', TYPE_TO_PRESET_CLASS, {
  in: 'entr',
  out: 'exit',
  attention: 'emph',
  path: 'path',
});

for (const name of allEffects) {
  const entry = registry.ANIMATION_REGISTRY[name];
  checkTrue(`[${name}] 按名字登记（entry.effect === key）`, entry && entry.effect === name);
  check(`[${name}] 只有一张模板（实例键）`, entry.presetKeys, [name]);
  check(`[${name}] presetClass 与 type 同族`, entry.presetClass, TYPE_TO_PRESET_CLASS[entry.type]);
  check(`[${name}] source 是 corpus`, entry.source, 'corpus');
  check(`[${name}] defaultFill 是 hold`, entry.defaultFill, 'hold');
  checkTrue(
    `[${name}] defaultDuration 是 ≥ 1 的整数`,
    Number.isInteger(entry.defaultDuration) && entry.defaultDuration >= 1,
    String(entry.defaultDuration)
  );
  checkTrue(
    `[${name}] presetId / presetSubtype 是非负整数`,
    Number.isInteger(entry.presetId) && entry.presetId >= 0 && Number.isInteger(entry.presetSubtype) && entry.presetSubtype >= 0,
    `${entry.presetId}/${entry.presetSubtype}`
  );
  check(`[${name}] match 是 exact（语料一一对应）`, entry.match, 'exact');
  check(`[${name}] directionEncoding 是 none（方向折进键名）`, entry.directionEncoding, 'none');
  checkTrue(`[${name}] 没有组合体（isCombo 不存在）`, entry.isCombo === undefined);
  checkTrue(`[${name}] 没有降级说明（degraded 不存在）`, entry.degraded === undefined);
}

// ── 3. 三条查询路径一致 ──────────────────────────────────────────────────

for (const name of allEffects) {
  const entry = registry.ANIMATION_REGISTRY[name];
  const resolved = registry.resolveEffect(name);
  check(`[${name}] resolveEffect().presetKeys === 条目 presetKeys`, resolved.presetKeys, entry.presetKeys);
  checkTrue(
    `[${name}] resolveEffect().templates 与 presetKeys 等长`,
    resolved.templates.length === entry.presetKeys.length && resolved.templates.length === 1
  );
  check(
    `[${name}] templates[0] 与 getTemplateByPresetKey(key) 逐字节一致`,
    resolved.templates[0],
    registry.getTemplateByPresetKey(entry.presetKeys[0])
  );
  check(`[${name}] 解析无警告（参数面已关闭）`, resolved.warnings, []);

  // 同一个 preset 三元组可能对应多个实例键（如 entrance_fly_* 八个方向共用
  // presetID=2）。getEffectByPreset 返回的是**整个三元组**，不是单条。
  const group = allEffects
    .filter((other) => {
      const candidate = registry.ANIMATION_REGISTRY[other];
      // getEffectByPreset 的三元组查询按 presetClass + presetId 归组
      // （presetSubtype 不参与分组，见 registry.ts 的实现）。
      return candidate.presetClass === entry.presetClass && candidate.presetId === entry.presetId;
    })
    .sort();
  const byPreset = registry.getEffectByPreset(entry.presetClass, entry.presetId);
  check(`[${name}] getEffectByPreset 命中同三元组的全部实例键`, byPreset.presetKeys.slice().sort(), group);
  check(`[${name}] getEffectByPreset 的 isCombo=${group.length > 1}`, byPreset.isCombo, group.length > 1);
  check(`[${name}] getEffectByPreset 的 isPath=${entry.type === 'path'}`, byPreset.isPath, entry.type === 'path');
  check(`[${name}] getEffectByPreset 的 templateCount=${group.length}`, byPreset.templateCount, group.length);
}

// 已知三元组抽查：旧三元组现在只是查询参数，不再是 presetKey。
check('entr:10:0 命中 entrance_fade', registry.getEffectByPreset('entr', 10, 0).presetKeys, ['entrance_fade']);
check('exit:10:0 命中 exit_fade', registry.getEffectByPreset('exit', 10, 0).presetKeys, ['exit_fade']);
check('emph:35:0 命中 emphasis_blink', registry.getEffectByPreset('emph', 35, 0).presetKeys, ['emphasis_blink']);
check('path:63:0 命中 path_right 且 isPath=true', registry.getEffectByPreset('path', 63, 0), {
  found: true,
  presetKeys: ['path_right'],
  isCombo: false,
  isPath: true,
  templateCount: 1,
});
check('未登记的 entr:999:0 返回 found=false 且空键', registry.getEffectByPreset('entr', 999, 0), {
  found: false,
  presetKeys: [],
  isCombo: false,
  isPath: false,
  templateCount: 0,
});

const flyGroup = registry.getEffectByPreset('entr', 2, 4);
checkTrue(
  'entr:2:4 是一个多实例组（entrance_fly_* 共 8 个方向）',
  flyGroup.isCombo === true && flyGroup.presetKeys.length === 8 && flyGroup.templateCount === 8,
  brief(flyGroup)
);

// ── 4. 错误码与原型名防御 ────────────────────────────────────────────────

const unknown = capture(() => registry.resolveEffect('fadeIn'));
checkTrue('未知效果名抛错', unknown.error !== null);
checkTrue(
  '未知效果名的错误码是 E-ANIM-101，并列出 103 个实例键',
  unknown.error !== null &&
    unknown.error.message.indexOf('E-ANIM-101') !== -1 &&
    unknown.error.message.indexOf('共 103 个') !== -1 &&
    unknown.error.message.indexOf('entrance_fade') !== -1 &&
    unknown.error.message.indexOf('exit_fade') !== -1,
  unknown.error ? unknown.error.message : ''
);
checkTrue(
  '未知效果名的分族清单是 emphasis / entrance / exit / path（名字前缀口径）',
  unknown.error !== null &&
    unknown.error.message.indexOf('emphasis（14 个）') !== -1 &&
    unknown.error.message.indexOf('entrance（64 个）') !== -1 &&
    unknown.error.message.indexOf('exit（24 个）') !== -1 &&
    unknown.error.message.indexOf('path（1 个）') !== -1,
  unknown.error ? unknown.error.message : ''
);

const direction = capture(() => registry.resolveEffect('entrance_fade', { direction: 'left' }));
checkTrue(
  'direction 被拒（E-ANIM-104）且指出方向已折进键名',
  direction.error !== null &&
    direction.error.message.indexOf('E-ANIM-104') !== -1 &&
    direction.error.message.indexOf('不再接受 direction') !== -1,
  direction.error ? direction.error.message : ''
);

const params = capture(() => registry.resolveEffect('entrance_fade', { params: { direction: 'left' } }));
checkTrue(
  'params 任何键都被拒（E-ANIM-105）',
  params.error !== null &&
    params.error.message.indexOf('E-ANIM-105') !== -1 &&
    params.error.message.indexOf('不接受参数') !== -1 &&
    params.error.message.indexOf('direction') !== -1,
  params.error ? params.error.message : ''
);

// D-19 路线 A：type 不读不验 —— 跨家族的 type 不再抛错，族仍取模板的 presetClass。
const typeIgnored = capture(() => registry.resolveEffect('entrance_fade', { type: 'out' }));
checkTrue(
  'type 与效果家族不符时不再抛错（D-19 路线 A）',
  typeIgnored.error === null,
  typeIgnored.error ? typeIgnored.error.message : ''
);
check(
  'entrance_fade 的族仍是 presetClass 给出的 in',
  registry.getRegistryEntry('entrance_fade').type,
  'in'
);

const legacyPresetKey = capture(() => registry.getTemplateByPresetKey('entr:10:0'));
checkTrue(
  '旧三元组 presetKey 被拒（E-ANIM-106）',
  legacyPresetKey.error !== null &&
    legacyPresetKey.error.message.indexOf('E-ANIM-106') !== -1 &&
    legacyPresetKey.error.message.indexOf('已不再作为键') !== -1,
  legacyPresetKey.error ? legacyPresetKey.error.message : ''
);

for (const name of ['toString', 'hasOwnProperty']) {
  const guarded = capture(() => registry.resolveEffect(name));
  checkTrue(
    `原型名 ${name} 按未知效果名拒绝（E-ANIM-101）`,
    guarded.error !== null && guarded.error.message.indexOf('E-ANIM-101') !== -1,
    guarded.error ? guarded.error.message : '没有抛错'
  );
}
for (const name of ['__proto__', 'constructor']) {
  const guarded = capture(() => registry.resolveEffect(name));
  checkTrue(
    `保留属性名 ${name} 被原型防御拒绝（E-ANIM-102）`,
    guarded.error !== null && guarded.error.message.indexOf('E-ANIM-102') !== -1,
    guarded.error ? guarded.error.message : '没有抛错'
  );
}

// ── 5. 参数面导出必须不存在（D3-38）─────────────────────────────────────

check('注册表不再导出 listParamsKeysForPresetKey', Object.prototype.hasOwnProperty.call(registry, 'listParamsKeysForPresetKey'), false);
check(
  '注册表不再导出 validateParamsForPresetKey',
  Object.prototype.hasOwnProperty.call(registry, 'validateParamsForPresetKey'),
  false
);
check('注册表兼容层只剩 escapeTemplateValue', typeof registry.escapeTemplateValue, 'function');
check('escapeTemplateValue 转义 XML 元字符', registry.escapeTemplateValue('<&>"'), '&lt;&amp;&gt;&quot;');

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
