/**
 * scripts/assert-registry-contract.cjs —— 注册表契约面守卫（计划 02-01 / Task 1）。
 *
 * 这道闸门钉两件事：
 *
 *   1. **运行时导出面恰 11 个**（D-14）：src/animations/registry.ts 一共 17 个
 *      export 行，其中 6 个是纯类型（AnimationDirection / AnimationTemplate /
 *      EffectMapping / ResolveOptions / ResolveResult / EffectByPresetResult），
 *      运行时不产生任何符号 —— 所以运行时导出 = 6 个契约符号 + 5 个非契约
 *      兼容符号 = 11 个（D-13）。多一个少一个都要红。
 *   2. **一条真实效果名的端到端追踪切片**（tracer）：拿 exit_fade 这一个键，
 *      把「语料页 → 占位符化模板 → 注册表条目 → 只读查询面 → 解析面 →
 *      复合查询面」整条链路一次跑完。后续计划再把这条链路横向铺开到 103 个键。
 *
 * 边界：
 *   - 只读：只加载仓库内模块，不写盘、不碰语料目录（T-02-31）。
 *   - fail-closed：加载失败即报错退出，不静默跳过（D-14 的刻意失败）。
 *   - 断言风格沿用 tests/animation-registry.test.cjs 的 check / checkTrue /
 *     brief 三段式（只借风格，不改 tests/，D-01）。
 *
 * Run with: `node scripts/assert-registry-contract.cjs`
 */

'use strict';

const path = require('path');

const { loadTsModule } = require(path.join(__dirname, '..', 'tests', 'load-animation-module.cjs'));

/** D-13 的 6 个契约符号（对外查询面的全部入口）。 */
const CONTRACT_SYMBOLS = [
  'ANIMATION_REGISTRY',
  'getRegistryEntry',
  'listEffects',
  'getTemplateByPresetKey',
  'resolveEffect',
  'getEffectByPreset',
];

/** D-13 的 5 个非契约兼容符号（D-16：物理删除延后到 Phase 03/04/05）。 */
const COMPAT_SYMBOLS = [
  'DIRECTION_PRESET_MAP',
  'deriveDirectionFromParams',
  'escapeTemplateValue',
  'listParamsKeysForPresetKey',
  'validateParamsForPresetKey',
];

/** D-14：registry.ts 的运行时导出恰 11 个。 */
const EXPECTED_RUNTIME_EXPORT_COUNT = 11;

/** tracer 切片唯一追踪的键。 */
const TRACKED_PRESET_KEY = 'exit_fade';

/**
 * 家族映射（镜像 src/animations/registry.ts 的 FAMILY_BY_CLASS）。
 *
 * registry.ts 没有导出它，这里留一份只读镜像 —— 它只用来把 entry.presetClass
 * 翻成 entry.type 做对照，不参与任何查询，也不构成第二份权威（真相仍在
 * registry.ts）。
 */
const FAMILY_BY_CLASS = { entr: 'in', emph: 'attention', exit: 'out', path: 'path' };

/** 失败信息要短：模板 XML 有几千字符，截断后仍然够定位。 */
const MAX_LOGGED = 140;

/** 统一失败前缀（D-06）。 */
const ERROR_PREFIX = 'ERROR: assert-registry-contract.cjs() error: ';

/**
 * 把任意值压成一行短文本（沿用 tests/animation-registry.test.cjs 的 brief）。
 *
 * @param {*} value 待描述的值
 * @returns {string} 短文本
 */
function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(text);
  return text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…(${text.length} chars)` : text;
}

/**
 * 统一失败出口：所有失败文案都带同一个前缀。
 *
 * @param {string} reason 失败原因
 * @throws {Error} 永远抛出
 */
function fail(reason) {
  throw new Error(`${ERROR_PREFIX}${reason}`);
}

/**
 * 对照断言：实际值与期望值不等即失败。
 *
 * @param {string} label 断言标签
 * @param {*} actual 实际值
 * @param {*} expected 期望值
 */
function check(label, actual, expected) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    fail(`${label}: got ${brief(actual)} expected ${brief(expected)}`);
  }
}

/**
 * 布尔断言：条件不成立即失败。
 *
 * @param {string} label 断言标签
 * @param {boolean} condition 条件
 * @param {string} [detail] 失败时的补充说明
 */
function checkTrue(label, condition, detail) {
  if (!condition) {
    fail(detail ? `${label}: ${detail}` : label);
  }
}

/**
 * 加载一个 TS 模块；加载失败 fail-closed（D-14）。
 *
 * @param {string} relativePath 相对 scripts/ 的模块路径
 * @param {string} label 报错时回显的模块名
 * @returns {object} 模块运行时命名空间
 */
function loadModule(relativePath, label) {
  try {
    return loadTsModule(relativePath, __dirname);
  } catch (error) {
    fail(`cannot load ${label}: ${error && error.message ? error.message : String(error)}`);
  }
}

/**
 * 守卫一：运行时导出面恰 11 个，且名单与 CONTRACT + COMPAT 完全一致。
 *
 * 计数口径是 Object.keys(module) —— 运行时的真实导出集合。registry.ts 里的
 * 纯类型 export（interface / type alias）不产生运行时符号，不计入。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkRuntimeExportSurface(registryModule) {
  const actual = Object.keys(registryModule).slice().sort();
  const expected = CONTRACT_SYMBOLS.concat(COMPAT_SYMBOLS).slice().sort();
  const sameNameList =
    actual.length === expected.length && actual.every((name, index) => name === expected[index]);
  if (actual.length !== EXPECTED_RUNTIME_EXPORT_COUNT || !sameNameList) {
    fail(
      `registry.ts exports ${actual.length} runtime symbols ` +
        `(expected ${EXPECTED_RUNTIME_EXPORT_COUNT}): ${actual.join(', ')}`
    );
  }
}

/**
 * 在模块命名空间里找出 presetKey === target 的模板记录。
 *
 * 生成物里的分表名字（entranceTemplates / exitTemplates …）会随语料演进，
 * 所以这里不写死表名 —— 只认「记录里的 presetKey」。
 *
 * @param {object} namespace 模块运行时命名空间
 * @param {string} target 目标 presetKey
 * @returns {object|undefined} 模板记录
 */
function findTemplateRecord(namespace, target) {
  const names = Object.keys(namespace);
  for (const name of names) {
    const table = namespace[name];
    if (!table || typeof table !== 'object') continue;
    for (const own of Object.keys(table)) {
      const record = table[own];
      if (record && typeof record === 'object' && record.presetKey === target) {
        return record;
      }
    }
  }
  return undefined;
}

/**
 * 守卫二：exit_fade 单键端到端追踪切片。
 *
 * 五段缺一即失败：
 *   (1) 语料派生的模板记录 → 注册表条目；
 *   (2) 只读查询面（大小写敏感、前后空格不折叠）；
 *   (3) 模板正文逐字节相等；
 *   (4) 解析面（resolveEffect）；
 *   (5) 复合查询面（presetClass + presetID）。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 * @param {object} exitModule exit.ts 的运行时命名空间
 */
function checkTrackedKey(registryModule, exitModule) {
  const key = TRACKED_PRESET_KEY;

  // (0) 语料派生的模板记录本身。
  const record = findTemplateRecord(exitModule, key);
  checkTrue(`exit template record ${key} exists`, record !== undefined, 'not found in the exit table');
  checkTrue(
    `exit template record ${key} carries a non-empty xml`,
    typeof record.xml === 'string' && record.xml.length > 0
  );

  // (1) 注册表条目。
  const registry = registryModule.ANIMATION_REGISTRY;
  checkTrue(
    `ANIMATION_REGISTRY has exactly one entry for ${key}`,
    Object.prototype.hasOwnProperty.call(registry, key)
  );
  const entry = registryModule.getRegistryEntry(key);
  checkTrue(`getRegistryEntry(${key}) returns the registry entry`, entry !== undefined);
  check(`entry.presetKeys`, entry.presetKeys, [key]);
  check(`entry.presetClass`, entry.presetClass, 'exit');
  check(`entry.type`, entry.type, FAMILY_BY_CLASS.exit);
  check(`entry.presetId`, entry.presetId, record.presetId);

  // (2) 只读查询面：大小写敏感、前后空格不折叠（AC-02 / AC-18）。
  checkTrue(
    `getRegistryEntry(${key}) is the very entry stored in ANIMATION_REGISTRY`,
    entry === registry[key]
  );
  check(
    `getRegistryEntry('${key.toUpperCase()}')`,
    registryModule.getRegistryEntry(key.toUpperCase()),
    undefined
  );
  check(`getRegistryEntry('${key} ')`, registryModule.getRegistryEntry(`${key} `), undefined);

  // (3) 模板正文逐字节相等。
  const xml = registryModule.getTemplateByPresetKey(key);
  checkTrue(
    `getTemplateByPresetKey(${key}) is byte-equal to the exit template xml`,
    xml === record.xml
  );

  // (4) 解析面。
  const resolved = registryModule.resolveEffect(key);
  check(`resolveEffect(${key}).presetKeys`, resolved.presetKeys, [key]);
  checkTrue(
    `resolveEffect(${key}).templates[0] is getTemplateByPresetKey(${key})`,
    resolved.templates[0] === xml
  );

  // (5) 复合查询面。
  const byPreset = registryModule.getEffectByPreset('exit', record.presetId);
  checkTrue(`getEffectByPreset('exit', ${record.presetId}).found`, byPreset.found === true);
  checkTrue(
    `getEffectByPreset('exit', ${record.presetId}).presetKeys contains ${key}`,
    byPreset.presetKeys.indexOf(key) !== -1
  );
}

/**
 * 跑完整道闸门。
 *
 * @returns {{ exportCount: number, trackedKey: string }} 摘要
 */
function checkRegistryContract() {
  const registryModule = loadModule('../src/animations/registry.ts', 'src/animations/registry.ts');
  const exitModule = loadModule('../src/animations/exit.ts', 'src/animations/exit.ts');
  checkRuntimeExportSurface(registryModule);
  checkTrackedKey(registryModule, exitModule);
  return { exportCount: EXPECTED_RUNTIME_EXPORT_COUNT, trackedKey: TRACKED_PRESET_KEY };
}

module.exports = {
  checkRegistryContract,
  CONTRACT_SYMBOLS,
  COMPAT_SYMBOLS,
  EXPECTED_RUNTIME_EXPORT_COUNT,
  TRACKED_PRESET_KEY,
};

if (require.main === module) {
  try {
    checkRegistryContract();
    process.stdout.write(
      `OK: registry contract guard passed (exports=${EXPECTED_RUNTIME_EXPORT_COUNT}, ` +
        `tracked key=${TRACKED_PRESET_KEY})\n`
    );
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    const text = message.indexOf(ERROR_PREFIX) === 0 ? message : `${ERROR_PREFIX}${message}`;
    process.stderr.write(`${text}\n`);
    process.exit(1);
  }
}
