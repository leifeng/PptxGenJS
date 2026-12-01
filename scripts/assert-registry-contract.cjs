/**
 * scripts/assert-registry-contract.cjs —— 注册表契约面守卫（计划 02-01 / Task 1）。
 *
 * 这道闸门钉两件事：
 *
 *   1. **运行时导出面恰 7 个**（D-14 / D3-39）：src/animations/registry.ts 一共 17 个
 *      纯类型 export（interface / type alias）运行时不产生任何符号 —— 运行时
 *      导出 = 6 个契约符号 + 1 个非契约兼容符号（转义工具 escapeTemplateValue）
 *      = 7 个。多一个少一个都要红；四个已删除的兼容符号逐个断言不得出现在导出面。
 *   2. **一条真实效果名的端到端追踪切片**（tracer）：拿 exit_fade 这一个键，
 *      把「语料页 → 占位符化模板 → 注册表条目 → 只读查询面 → 解析面 →
 *      复合查询面」整条链路一次跑完。后续计划再把这条链路横向铺开到 103 个键。
 *   3. **错误契约与边界断言**（D-10 / D-11 / D-12）：七个错误站点逐个断言错误码
 *      与文案要点；D-12 的五条边界与「只读面不抛」逐条钉住。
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

const fs = require('fs');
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

/** D-13 / D3-38：非契约兼容符号只剩转义工具一项。 */
const COMPAT_SYMBOLS = ['escapeTemplateValue'];

/**
 * D3-38 / D3-39：已从运行时导出面物理删除的兼容符号。
 *
 * 守卫逐个断言这些名字**不得**出现在 `Object.keys(registryModule)` 里 ——
 * 删掉的符号重新冒出来会让导出面漂回旧口径。
 */
const REMOVED_SYMBOLS = [
  'DIRECTION_PRESET_MAP',
  'deriveDirectionFromParams',
  'listParamsKeysForPresetKey',
  'validateParamsForPresetKey',
];

/** D-14 / D3-39：registry.ts 的运行时导出恰 7 个。 */
const EXPECTED_RUNTIME_EXPORT_COUNT = 7;

/** tracer 切片唯一追踪的键。 */
const TRACKED_PRESET_KEY = 'exit_fade';

/**
 * D-10 的机器可读错误码（期望值写死在本守卫里）。
 *
 * 这里刻意**不**从 registry.ts 读期望值：守卫是外部契约的独立副本；改了
 * registry.ts 的错误码表就必须红（反向验证：把 UNKNOWN_EFFECT 改成
 * E-ANIM-999 后本守卫以退出码 1 失败）。
 */
const EXPECTED_ERROR_CODES = {
  UNKNOWN_EFFECT: 'E-ANIM-101',
  RESERVED_NAME: 'E-ANIM-102',
  TYPE_MISMATCH: 'E-ANIM-103',
  DIRECTION_REJECTED: 'E-ANIM-104',
  PARAMS_REJECTED: 'E-ANIM-105',
  UNKNOWN_PRESET_KEY: 'E-ANIM-106',
  INVALID_TYPE: 'E-ANIM-107',
};

/** 兼容层区块的标题（registry.ts 里唯一出现，用来定位区块起点）。 */
const COMPAT_LAYER_BLOCK_HEADER = '非契约兼容层（D-13 / D-16 / X-02）';

/** AC-31：可用名清单的数量必须逐字为 103。 */
const EXPECTED_AVAILABLE_NAME_COUNT = 103;

/**
 * D-09 / X-03：分族轴是**名字前缀**（键名第一个下划线之前的片段）。
 *
 * 族序按前缀字典序；族计数固定为 14 / 64 / 24 / 1，合计 103。
 */
const EXPECTED_NAME_FAMILIES = [
  { prefix: 'emphasis', count: 14 },
  { prefix: 'entrance', count: 64 },
  { prefix: 'exit', count: 24 },
  { prefix: 'path', count: 1 },
];

/** AC-31：两条清单的第一行必须逐字命中（一个字都不能改、不能插别的字）。 */
const AVAILABLE_EFFECT_HEADER = `可用效果名（共 ${EXPECTED_AVAILABLE_NAME_COUNT} 个）：`;
const AVAILABLE_PRESET_KEY_HEADER = `可用 presetKey（共 ${EXPECTED_AVAILABLE_NAME_COUNT} 个）：`;

/** 清单第二行：分族说明（逐字）。 */
const AVAILABLE_LIST_DESCRIPTION =
  `按名字前缀分族（${EXPECTED_NAME_FAMILIES.map((family) => family.prefix).join(' / ')}），` +
  '每族一行并标注条数。';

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
 * 守卫一：运行时导出面恰 7 个，且名单与 CONTRACT + COMPAT 完全一致。
 *
 * 计数口径是 Object.keys(module) —— 运行时的真实导出集合。registry.ts 里的
 * 纯类型 export（interface / type alias）不产生运行时符号，不计入。
 * 同时逐个断言 REMOVED_SYMBOLS 已从导出面消失（D3-38 / D3-39）。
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
      `registry.ts runtime export surface does not match the expected ` +
        `${EXPECTED_RUNTIME_EXPORT_COUNT} symbols ` +
        `(got ${actual.length}: ${actual.join(', ')})`
    );
  }
  for (const removed of REMOVED_SYMBOLS) {
    checkTrue(
      `${removed} is absent from the runtime export surface`,
      actual.indexOf(removed) === -1,
      'it was physically deleted in 03-03 (D3-38 / D3-39)'
    );
  }
}

/**
 * 窄接口：只断言 registry.ts 的运行时导出面恰 7 个符号（D-14 / D3-39）。
 *
 * 供 `node scripts/gen-animation-templates.cjs --check` 内嵌调用：只加载
 * src/animations/registry.ts 并核对「6 个契约符号 + 1 个非契约兼容符号」，
 * 不触发 103 键 / 错误文案 / 排序等其余守卫，也不打印任何输出。
 *
 * @returns {number} 运行时导出符号数（恰 7）
 * @throws {Error} 导出面不符时抛出（统一前缀）
 */
function checkRegistryExportSurface() {
  const registryModule = loadModule('../src/animations/registry.ts', 'src/animations/registry.ts');
  checkRuntimeExportSurface(registryModule);
  return EXPECTED_RUNTIME_EXPORT_COUNT;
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
 * 捕获一次调用的错误对象；没抛就失败。
 *
 * @param {string} label 断言标签
 * @param {Function} fn 待执行的调用
 * @returns {Error} 捕获到的错误对象
 */
function captureError(label, fn) {
  try {
    fn();
  } catch (error) {
    if (error instanceof Error) return error;
    fail(`${label}: threw a non-Error value: ${brief(error)}`);
  }
  return fail(`${label}: expected a throw but the call returned normally`);
}

/**
 * 断言一个错误的形态：文案前缀 + 错误码（D-10）。
 *
 * 文案逐字为 `ERROR: <api>() error: [<code>] <原因>`，错误码挂在 `error.code` 上。
 *
 * @param {string} label 断言标签
 * @param {Error} error 捕获到的错误
 * @param {string} api 期望的 API 名
 * @param {string} code 期望的错误码
 */
function checkErrorShape(label, error, api, code) {
  const prefix = `ERROR: ${api}() error: [${code}] `;
  checkTrue(
    `${label}: 文案前缀是 ${prefix}`,
    typeof error.message === 'string' && error.message.indexOf(prefix) === 0,
    `got ${brief(error.message)}`
  );
  check(`${label}: error.code`, error.code, code);
}

/**
 * 守卫三：七个错误站点逐个断言（错误码 + 文案要点）。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkErrorContract(registryModule) {
  const codes = EXPECTED_ERROR_CODES;

  // (1) 未知名。
  const unknown = captureError('resolveEffect("nope_not_real")', () =>
    registryModule.resolveEffect('nope_not_real')
  );
  checkErrorShape('resolveEffect(unknown)', unknown, 'resolveEffect', codes.UNKNOWN_EFFECT);
  checkTrue(
    'resolveEffect(unknown): 文案说明效果名大小写敏感',
    unknown.message.indexOf('效果名大小写敏感') !== -1
  );
  checkTrue(
    'resolveEffect(unknown): 文案回显被拒值',
    unknown.message.indexOf('nope_not_real') !== -1
  );
  checkTrue(
    `resolveEffect(unknown): 文案列出 ${EXPECTED_AVAILABLE_NAME_COUNT} 个可用效果名`,
    unknown.message.indexOf(`可用效果名（共 ${EXPECTED_AVAILABLE_NAME_COUNT} 个）：`) !== -1
  );

  // (2) 三个保留名：原型防御分支。
  for (const reserved of ['__proto__', 'constructor', 'prototype']) {
    const error = captureError(`resolveEffect("${reserved}")`, () =>
      registryModule.resolveEffect(reserved)
    );
    checkErrorShape(
      `resolveEffect(reserved ${reserved})`,
      error,
      'resolveEffect',
      codes.RESERVED_NAME
    );
    checkTrue(
      `resolveEffect(reserved ${reserved}): 文案提到原型链`,
      error.message.indexOf('原型链') !== -1
    );
  }

  // (3) 非法 type：D-19 路线 A 下 type 不读不验 —— 不再抛错，解析结果仍可用。
  let ignoredInvalidTypeError = null;
  let ignoredInvalidTypeResult = null;
  try {
    ignoredInvalidTypeResult = registryModule.resolveEffect('exit_fade', { type: 'bogus' });
  } catch (error) {
    ignoredInvalidTypeError = error;
  }
  checkTrue(
    'resolveEffect(非法 type) 不抛错',
    ignoredInvalidTypeError === null,
    ignoredInvalidTypeError ? ignoredInvalidTypeError.message : ''
  );
  // 回归真的发生时 resolveEffect 可能返回 null（而不是抛错），先收成具名失败再解引用 ——
  // 否则这两条断言会在上面「不抛错」通过之后崩成 TypeError，丢掉最有用的一句失败文案。
  check(
    'resolveEffect(非法 type): presetKeys',
    ignoredInvalidTypeResult ? ignoredInvalidTypeResult.presetKeys : null,
    ['exit_fade']
  );
  checkTrue(
    'resolveEffect(非法 type): templates 长度为 1',
    Boolean(ignoredInvalidTypeResult) && ignoredInvalidTypeResult.templates.length === 1,
    ignoredInvalidTypeResult ? '' : '解析结果为 null（回归：resolveEffect 不再返回条目）'
  );

  // (4) 家族不符：同样不抛错 —— 条目的族仍取模板的 presetClass（exit ⇒ out）。
  //     FAMILY_BY_CLASS 是本文件对 registry.ts 的镜像常量（只做 presetClass →
  //     type 的换算，不构成第二份权威），这里直接拿它做对照。
  let ignoredMismatchError = null;
  let ignoredMismatchEntry = null;
  try {
    registryModule.resolveEffect('exit_fade', { type: 'in' });
    ignoredMismatchEntry = registryModule.getRegistryEntry('exit_fade');
  } catch (error) {
    ignoredMismatchError = error;
  }
  checkTrue(
    'resolveEffect(跨家族 type) 不抛错',
    ignoredMismatchError === null,
    ignoredMismatchError ? ignoredMismatchError.message : ''
  );
  check(
    'resolveEffect(跨家族 type): 条目的族仍是 out',
    ignoredMismatchEntry ? ignoredMismatchEntry.type : null,
    FAMILY_BY_CLASS.exit
  );

  // (5) direction。
  const direction = captureError('resolveEffect(exit_fade, direction="left")', () =>
    registryModule.resolveEffect('exit_fade', { direction: 'left' })
  );
  checkErrorShape(
    'resolveEffect(direction)',
    direction,
    'resolveEffect',
    codes.DIRECTION_REJECTED
  );
  checkTrue(
    'resolveEffect(direction): 文案说明方向已折进键名',
    direction.message.indexOf('方向已折进动画键名') !== -1
  );

  // (6) params。
  const params = captureError('resolveEffect(exit_fade, params={foo:1})', () =>
    registryModule.resolveEffect('exit_fade', { params: { foo: '1' } })
  );
  checkErrorShape('resolveEffect(params)', params, 'resolveEffect', codes.PARAMS_REJECTED);
  checkTrue(
    'resolveEffect(params): 文案点名被拒的参数键',
    params.message.indexOf('foo') !== -1
  );
  checkTrue(
    'resolveEffect(params): 文案含 D3-38 参数面关闭措辞',
    params.message.indexOf('库内 103 条模板无参数面') !== -1
  );

  // (7) 未知 presetKey。
  const presetKey = captureError('getTemplateByPresetKey("entr:10:0")', () =>
    registryModule.getTemplateByPresetKey('entr:10:0')
  );
  checkErrorShape(
    'getTemplateByPresetKey(unknown)',
    presetKey,
    'getTemplateByPresetKey',
    codes.UNKNOWN_PRESET_KEY
  );
  checkTrue(
    `getTemplateByPresetKey(unknown): 文案列出 ${EXPECTED_AVAILABLE_NAME_COUNT} 个可用 presetKey`,
    presetKey.message.indexOf(`可用 presetKey（共 ${EXPECTED_AVAILABLE_NAME_COUNT} 个）：`) !== -1
  );

  // 守卫顺序：direction → params，先触发的独占报错；type 已不参与校验
  //（D-19 路线 A：不读、不验、不透传）。
  const orderAll = captureError('resolveEffect(type+direction+params)', () =>
    registryModule.resolveEffect('exit_fade', {
      type: 'bogus',
      direction: 'left',
      params: { foo: '1' },
    })
  );
  check(
    'resolveEffect(direction 压过 params，type 不参与): error.code',
    orderAll.code,
    codes.DIRECTION_REJECTED
  );

  const orderTwo = captureError('resolveEffect(direction+params)', () =>
    registryModule.resolveEffect('exit_fade', { direction: 'left', params: { foo: '1' } })
  );
  check(
    'resolveEffect(direction 压过 params): error.code',
    orderTwo.code,
    codes.DIRECTION_REJECTED
  );
}

/**
 * 守卫四：D-12 的五条边界断言。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkD12Boundaries(registryModule) {
  // ① direction 为 null 抛。
  const nullDirection = captureError('resolveEffect(direction=null)', () =>
    registryModule.resolveEffect('exit_fade', { direction: null })
  );
  check(
    'resolveEffect(direction=null): error.code',
    nullDirection.code,
    EXPECTED_ERROR_CODES.DIRECTION_REJECTED
  );

  // ② direction 为空串抛。
  const emptyDirection = captureError('resolveEffect(direction="")', () =>
    registryModule.resolveEffect('exit_fade', { direction: '' })
  );
  check(
    'resolveEffect(direction=""): error.code',
    emptyDirection.code,
    EXPECTED_ERROR_CODES.DIRECTION_REJECTED
  );

  // ③ params 为 {} 不抛。
  let emptyParamsError = null;
  try {
    registryModule.resolveEffect('exit_fade', { params: {} });
  } catch (error) {
    emptyParamsError = error;
  }
  checkTrue(
    'resolveEffect(params={}) 不抛错',
    emptyParamsError === null,
    emptyParamsError ? emptyParamsError.message : ''
  );

  // ④ 缺省 params 不抛。
  let defaultParamsError = null;
  try {
    registryModule.resolveEffect('exit_fade');
  } catch (error) {
    defaultParamsError = error;
  }
  checkTrue(
    'resolveEffect(effect) 缺省 opts 不抛错',
    defaultParamsError === null,
    defaultParamsError ? defaultParamsError.message : ''
  );

  // ⑤ 公共契约面：任何 params 键一律被拒（D3-38 参数面永久关闭）。
  const rejected = captureError('resolveEffect(exit_fade, params={foo:1})', () =>
    registryModule.resolveEffect('exit_fade', { params: { foo: '1' } })
  );
  check(
    'resolveEffect(params={foo:1}): error.code',
    rejected.code,
    EXPECTED_ERROR_CODES.PARAMS_REJECTED
  );
  checkTrue(
    'resolveEffect(params={foo:1}): 文案点名被拒的键 foo',
    rejected.message.indexOf('foo') !== -1
  );
  checkTrue(
    'resolveEffect(params={foo:1}): 文案含「库内 103 条模板无参数面」',
    rejected.message.indexOf('库内 103 条模板无参数面') !== -1
  );
}

/**
 * 守卫五：只读面不抛（查不到就是查不到，D-11）。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkReadOnlySurface(registryModule) {
  check("getRegistryEntry('')", registryModule.getRegistryEntry(''), undefined);
  check('getRegistryEntry(123)', registryModule.getRegistryEntry(123), undefined);
}

/**
 * 守卫六：可用名清单按名字前缀分族、带每族计数、不截断（D-09 / AC-28..AC-31）。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkAvailableNameLists(registryModule) {
  const expectedNames = registryModule.listEffects();
  check('listEffects() 恰有 103 项', expectedNames.length, EXPECTED_AVAILABLE_NAME_COUNT);

  const cases = [
    {
      label: '可用效果名',
      header: AVAILABLE_EFFECT_HEADER,
      error: captureError('resolveEffect(nope_not_real)', () =>
        registryModule.resolveEffect('nope_not_real')
      ),
    },
    {
      label: '可用 presetKey',
      header: AVAILABLE_PRESET_KEY_HEADER,
      error: captureError('getTemplateByPresetKey(entr:10:0)', () =>
        registryModule.getTemplateByPresetKey('entr:10:0')
      ),
    },
  ];

  for (const item of cases) {
    const message = item.error.message;
    const start = message.indexOf(item.header);
    checkTrue(`${item.label}: 文案含清单首行`, start !== -1, brief(message.slice(0, 200)));
    const lines = message.slice(start).split('\n');
    check(`${item.label}: 清单第一行逐字`, lines[0], item.header);
    check(`${item.label}: 清单第二行是分族说明`, lines[1], AVAILABLE_LIST_DESCRIPTION);

    const families = [];
    for (const line of lines.slice(2)) {
      const match = /^ {2}(\S+)（(\d+) 个）：(.*)$/.exec(line);
      checkTrue(
        `${item.label}: 族行格式为「两空格 + 前缀（N 个）：名字」`,
        match !== null,
        brief(line)
      );
      families.push({ prefix: match[1], count: Number(match[2]), names: match[3].split('、') });
    }
    check(`${item.label}: 族数`, families.length, EXPECTED_NAME_FAMILIES.length);

    const flattened = [];
    families.forEach((family, index) => {
      const expected = EXPECTED_NAME_FAMILIES[index];
      check(`${item.label}: 第 ${index + 1} 族前缀`, family.prefix, expected.prefix);
      check(`${item.label}: ${family.prefix} 族计数`, family.count, expected.count);
      checkTrue(
        `${item.label}: 含族头「${expected.prefix}（${expected.count} 个）：」`,
        message.indexOf(`  ${expected.prefix}（${expected.count} 个）：`) !== -1
      );
      flattened.push(...family.names);
    });

    check(`${item.label}: 展平后的名字数`, flattened.length, EXPECTED_AVAILABLE_NAME_COUNT);
    check(`${item.label}: 展平序列与 listEffects() 逐项相同`, flattened, expectedNames);
  }

  // 被拒值必须经 escapeForMessage 转义后再进入文案（AC-29）。
  const escaped = captureError('resolveEffect(a&b<c>"d")', () =>
    registryModule.resolveEffect('a&b<c>"d"')
  );
  const text = escaped.message;
  checkTrue('被拒值：出现 &amp;', text.indexOf('&amp;') !== -1);
  checkTrue('被拒值：出现 &lt;', text.indexOf('&lt;') !== -1);
  checkTrue('被拒值：出现 &gt;', text.indexOf('&gt;') !== -1);
  checkTrue('被拒值：不出现未转义的 & 片段', text.indexOf('a&b') === -1);
  checkTrue('被拒值：不出现未转义的 < 片段', text.indexOf('b<c') === -1);
  checkTrue('被拒值：不出现未转义的 > 片段', text.indexOf('c>') === -1);
}

/**
 * 守卫七：非契约兼容层区块（X-02 / D-16 / D3-38）。
 *
 * 断言 @deprecated 恰 1 处（只剩转义工具 escapeTemplateValue）、该兼容符号在区块内、
 * 六个契约符号都不在区块内，文件头有指向区块的指针注释，运行时导出集仍恰 7。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkCompatLayer(registryModule) {
  const source = fs.readFileSync(
    path.join(__dirname, '..', 'src', 'animations', 'registry.ts'),
    'utf8'
  );

  // ① 弃用标注恰 1 处（一个兼容符号一处）。
  check(
    'registry.ts 的 @deprecated 标注恰为 1 处',
    source.split('@deprecated').length - 1,
    COMPAT_SYMBOLS.length
  );

  // ② 兼容层区块存在，文件头有指向它的指针注释。
  const blockAt = source.indexOf(COMPAT_LAYER_BLOCK_HEADER);
  checkTrue('registry.ts 有「非契约兼容层」区块', blockAt !== -1);
  const headerEnd = source.indexOf('import { entranceTemplates }');
  checkTrue(
    'registry.ts 文件头有指向「非契约兼容层」的指针注释',
    headerEnd !== -1 && source.slice(0, headerEnd).indexOf('非契约兼容层') !== -1
  );

  // ③ 兼容符号都在区块内，且各自的 JSDoc 块带弃用标注。
  for (const symbol of COMPAT_SYMBOLS) {
    const marker = `export function ${symbol}`;
    const at = source.indexOf(marker);
    checkTrue(`${symbol} 仍导出`, at !== -1);
    checkTrue(`${symbol} 位于「非契约兼容层」区块内`, at > blockAt);
    const block = source.slice(source.lastIndexOf('/**', at), at);
    checkTrue(
      `${symbol} 的 JSDoc 块含 @deprecated`,
      block.indexOf('@deprecated') !== -1,
      brief(block.slice(-200))
    );
  }

  // ④ 六个契约符号都不在兼容层区块内（位置不动）。
  for (const symbol of CONTRACT_SYMBOLS) {
    const fnAt = source.indexOf(`export function ${symbol}`);
    const constAt = source.indexOf(`export const ${symbol}`);
    const at = fnAt !== -1 ? fnAt : constAt;
    checkTrue(`${symbol} 是契约符号且仍导出`, at !== -1);
    checkTrue(`${symbol} 不在「非契约兼容层」区块内`, at < blockAt);
  }

  // ⑤ 运行时导出集仍恰 7 且名字集合不变。
  checkRuntimeExportSurface(registryModule);
}

/**
 * 守卫八：getEffectByPreset 的返回序（X-01）与未命中语义（AC-25）。
 *
 * @param {object} registryModule registry.ts 的运行时命名空间
 */
function checkEffectByPresetOrdering(registryModule) {
  const emph = registryModule.getEffectByPreset('emph', 6);
  checkTrue("getEffectByPreset('emph', 6).found", emph.found === true);
  check("getEffectByPreset('emph', 6).presetKeys 恰 12 个", emph.presetKeys.length, 12);
  check("getEffectByPreset('emph', 6).templateCount", emph.templateCount, 12);
  check(
    "getEffectByPreset('emph', 6).presetKeys 已按默认 sort() 排序",
    emph.presetKeys,
    emph.presetKeys.slice().sort()
  );

  const exit = registryModule.getEffectByPreset('exit', 2);
  checkTrue("getEffectByPreset('exit', 2).found", exit.found === true);
  check(
    "getEffectByPreset('exit', 2).presetKeys 已按默认 sort() 排序",
    exit.presetKeys,
    exit.presetKeys.slice().sort()
  );

  // 未命中：只读面不抛，返回 found=false、templateCount=0。
  const misses = [
    { label: "getEffectByPreset('entr', 9999)", result: registryModule.getEffectByPreset('entr', 9999) },
    { label: "getEffectByPreset('bogus', 1)", result: registryModule.getEffectByPreset('bogus', 1) },
    { label: "getEffectByPreset('exit', 'abc')", result: registryModule.getEffectByPreset('exit', 'abc') },
  ];
  for (const miss of misses) {
    check(`${miss.label}.found`, miss.result.found, false);
    check(`${miss.label}.templateCount`, miss.result.templateCount, 0);
    check(`${miss.label}.presetKeys`, miss.result.presetKeys, []);
  }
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
  checkErrorContract(registryModule);
  checkD12Boundaries(registryModule);
  checkReadOnlySurface(registryModule);
  checkAvailableNameLists(registryModule);
  checkCompatLayer(registryModule);
  checkEffectByPresetOrdering(registryModule);
  return { exportCount: EXPECTED_RUNTIME_EXPORT_COUNT, trackedKey: TRACKED_PRESET_KEY };
}

module.exports = {
  checkRegistryContract,
  checkRegistryExportSurface,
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
