/**
 * 计划 02-04 / Task 1 —— 注册表完整性断言。
 *
 * 这一层只钉「表本身」的事实，不碰解析器的校验语义（那是 Task 2/3 的两个
 * dedicated 断言文件的事）：
 *
 *   1. 注册表正好 117 条，四类分布 in 58 / out 46 / attention 12 / path 1；
 *   2. 清单逐名对照（防止改名、漏名、多写一个不在目录里的名字，D-18）；
 *   3. 每条 presetKeys 非空、每个 key 都能查到模板；
 *   4. 模板的 presetClass 与条目的 type 同族 —— 两侧都走 `PRESET_CLASS` 枚举，
 *      不做字符串比较；
 *   5. match / degraded / note / degrade / directionEncoding / defaultFill 的
 *      组合自洽（D-11、D-12、D-23）；
 *   6. 组合体（D-13）只有 backIn* / backOut* / tada 这些名字，其它条目必须一张模板；
 *   7. `getTemplateByPresetKey(entry.presetKeys[0])` 与
 *      `resolveEffect(name).templates[0]` 逐字节相同（D-15 两条查询路径必须一致）。
 *
 * Run with: `node tests/animation-registry.test.cjs`
 */
const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');
const templateTables = {
  entr: loadTsModule('src/animations/entrance.ts').entranceTemplates,
  emph: loadTsModule('src/animations/emphasis.ts').emphasisTemplates,
  exit: loadTsModule('src/animations/exit.ts').exitTemplates,
  path: loadTsModule('src/animations/path.ts').pathTemplates,
};

const MAX_LOGGED = 140;

/** 失败信息要短：模板 XML 有几千字符，截断后仍然够定位。 */
function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(text);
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
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

/** 效果类别 ⇒ presetClass（家族映射只有一份，由引擎导出；D-12 / 03-04 T1）。 */
const { TYPE_TO_PRESET_CLASS } = engine;

/** 目录 §4 的 117 个效果名（52 + 46 之外的 12 强调 + 1 路径都在这）。 */
const EXPECTED_EFFECTS = {
  in: [
    'backInDown', 'backInLeft', 'backInRight', 'backInUp', 'bounceIn', 'bounceInDown',
    'bounceInLeft', 'bounceInRight', 'bounceInUp', 'fadeIn', 'fadeInBottomLeft',
    'fadeInBottomRight', 'fadeInDown', 'fadeInDownBig', 'fadeInLeft', 'fadeInLeftBig',
    'fadeInRight', 'fadeInRightBig', 'fadeInTopLeft', 'fadeInTopRight', 'fadeInUp',
    'fadeInUpBig', 'flipInX', 'flipInY', 'fxAppear', 'fxBlindsH', 'fxBlindsV', 'fxBoxIn',
    'fxCheckerboardAcross', 'fxCheckerboardDown', 'fxDissolve', 'fxPeek', 'fxRandomBarsH',
    'fxRandomBarsV', 'fxSplit', 'fxStretch', 'fxStrips', 'fxWheelIn1', 'fxWheelIn2',
    'fxWheelIn4', 'fxWheelIn8', 'fxWipeIn', 'lightSpeedInLeft', 'lightSpeedInRight',
    'rotateIn', 'rotateInDownLeft', 'rotateInDownRight', 'rotateInUpLeft', 'rotateInUpRight',
    'slideInDown', 'slideInLeft', 'slideInRight', 'slideInUp', 'zoomIn', 'zoomInDown',
    'zoomInLeft', 'zoomInRight', 'zoomInUp',
  ],
  out: [
    'backOutDown', 'backOutLeft', 'backOutRight', 'backOutUp', 'bounceOut', 'bounceOutDown',
    'bounceOutLeft', 'bounceOutRight', 'bounceOutUp', 'fadeOut', 'fadeOutBottomLeft',
    'fadeOutBottomRight', 'fadeOutDown', 'fadeOutDownBig', 'fadeOutLeft', 'fadeOutLeftBig',
    'fadeOutRight', 'fadeOutRightBig', 'fadeOutTopLeft', 'fadeOutTopRight', 'fadeOutUp',
    'fadeOutUpBig', 'flipOutX', 'flipOutY', 'fxBoxOut', 'fxWheelOut1', 'fxWheelOut2',
    'fxWheelOut4', 'fxWheelOut8', 'fxWipeOut', 'lightSpeedOutLeft', 'lightSpeedOutRight',
    'rotateOut', 'rotateOutDownLeft', 'rotateOutDownRight', 'rotateOutUpLeft',
    'rotateOutUpRight', 'slideOutDown', 'slideOutLeft', 'slideOutRight', 'slideOutUp',
    'zoomOut', 'zoomOutDown', 'zoomOutLeft', 'zoomOutRight', 'zoomOutUp',
  ],
  attention: [
    'bounce', 'flash', 'headShake', 'heartBeat', 'jello', 'pulse', 'rubberBand',
    'shakeX', 'shakeY', 'swing', 'tada', 'wobble',
  ],
  path: ['fxMotionPathLine'],
};

const EXPECTED_COUNTS = { in: 58, out: 46, attention: 12, path: 1 };
const EXPECTED_TOTAL = 117;
const FAMILIES = ['in', 'out', 'attention', 'path'];

// ── 1. 总量与分布 ────────────────────────────────────────────────────
const allEffects = registry.listEffects();
check('注册表条目总数（§4 目录共 117 个效果名）', allEffects.length, EXPECTED_TOTAL);

for (const family of FAMILIES) {
  check(`listEffects('${family}') 条数`, registry.listEffects(family).length, EXPECTED_COUNTS[family]);
}

const summed = FAMILIES.reduce((sum, family) => sum + registry.listEffects(family).length, 0);
check('四类条数之和等于总数', summed, EXPECTED_TOTAL);

// ── 2. 逐名对照 ──────────────────────────────────────────────────────
for (const family of FAMILIES) {
  const actual = registry.listEffects(family).slice().sort();
  const expected = EXPECTED_EFFECTS[family].slice().sort();
  check(`listEffects('${family}') 清单与目录一致`, actual, expected);
}

const flattened = FAMILIES.reduce((acc, family) => acc.concat(EXPECTED_EFFECTS[family]), []);
check('117 名清单自身没有重复名', new Set(flattened).size, EXPECTED_TOTAL);
check('注册表清单没有重复名', new Set(allEffects).size, EXPECTED_TOTAL);

// ── 3. 每条的 presetKeys / 模板 / presetClass ────────────────────────
const comboEffects = [];
for (const effect of allEffects) {
  const entry = registry.ANIMATION_REGISTRY[effect];
  checkTrue(`[${effect}] 条目按名字登记`, entry && entry.effect === effect);
  checkTrue(`[${effect}] presetKeys 非空`, Array.isArray(entry.presetKeys) && entry.presetKeys.length > 0);

  for (const presetKey of entry.presetKeys) {
    let xml = '';
    try {
      xml = registry.getTemplateByPresetKey(presetKey);
    } catch (error) {
      checkTrue(`[${effect}] presetKey ${presetKey} 可解析`, false, error.message);
      continue;
    }
    checkTrue(`[${effect}] presetKey ${presetKey} 返回非空模板`, typeof xml === 'string' && xml.length > 0);

    const className = presetKey.split(':')[0];
    const template = templateTables[className] && templateTables[className][presetKey];
    checkTrue(`[${effect}] presetKey ${presetKey} 在 ${className} 模板表里`, Boolean(template));
    if (!template) continue;
    check(
      `[${effect}] ${presetKey} 的 presetClass 与 type='${entry.type}' 同族（PRESET_CLASS）`,
      template.presetClass,
      TYPE_TO_PRESET_CLASS[entry.type]
    );
  }

  checkTrue(
    `[${effect}] match 取值合法`,
    ['exact', 'approx', 'none'].indexOf(entry.match) !== -1,
    entry.match
  );
  checkTrue(
    `[${effect}] directionEncoding 取值合法`,
    ['key', 'params', 'none'].indexOf(entry.directionEncoding) !== -1,
    entry.directionEncoding
  );
  check(`[${effect}] defaultFill 为 hold（D-23）`, entry.defaultFill, 'hold');

  if (entry.match !== 'exact') {
    checkTrue(`[${effect}] 非精确映射带 note`, typeof entry.note === 'string' && entry.note.length > 0);
  }
  if (entry.degraded) {
    checkTrue(`[${effect}] degraded 必须带 degrade 说明（D-11）`, typeof entry.degrade === 'string' && entry.degrade.length > 0);
  }

  // ── 4. D-13 组合体白名单 ────────────────────────────────────────────
  if (entry.presetKeys.length > 1) {
    comboEffects.push(effect);
  }
  const isCombo = entry.presetKeys.length === 2;
  const allowedCombo = /^back(In|Out)/.test(effect) || effect === 'tada';
  checkTrue(
    `[${effect}] 组合体规则（D-13）：${allowedCombo ? '两张模板' : '一张模板'}`,
    allowedCombo ? isCombo : entry.presetKeys.length === 1,
    `presetKeys=${JSON.stringify(entry.presetKeys)}`
  );
}

check('组合体恰好是 backIn* / backOut* / tada', comboEffects.slice().sort(), [
  'backInDown', 'backInLeft', 'backInRight', 'backInUp',
  'backOutDown', 'backOutLeft', 'backOutRight', 'backOutUp',
  'tada',
]);

// ── 5. 两条查询路径必须一致（D-15）───────────────────────────────────
for (const effect of allEffects) {
  const entry = registry.ANIMATION_REGISTRY[effect];
  const resolved = registry.resolveEffect(effect);
  check(`[${effect}] resolveEffect().presetKeys 与条目一致`, resolved.presetKeys, entry.presetKeys);
  check(
    `[${effect}] templates[0] 与 getTemplateByPresetKey(presetKeys[0]) 逐字节一致`,
    resolved.templates[0],
    registry.getTemplateByPresetKey(entry.presetKeys[0])
  );
  checkTrue(
    `[${effect}] templates 数量与 presetKeys 数量一致`,
    resolved.templates.length === entry.presetKeys.length
  );
}

// ── 6. presetKey 入口的参数面（03-04 T1）───────────────────────────────
// presetKey 入口过去绕过注册表的参数校验；03-04 起由 registry 提供
// listParamsKeysForPresetKey / validateParamsForPresetKey 两个导出兜底，
// 键白名单取「命中该 presetKey 的效果条目的 paramsRules」。
check(
  'entr:3:10 的参数白名单 = --ppt-reveal-pos + --ppt-slat',
  registry.listParamsKeysForPresetKey('entr:3:10'),
  ['--ppt-reveal-pos', '--ppt-slat']
);
check(
  'entr:10:0 命中的效果没有 paramsRules ⇒ 白名单为空',
  registry.listParamsKeysForPresetKey('entr:10:0'),
  []
);

check(
  'entr:3:10 接受 --ppt-reveal-pos 并返回转义副本',
  registry.validateParamsForPresetKey('entr:3:10', { '--ppt-reveal-pos': '0% 0%' }),
  { '--ppt-reveal-pos': '0% 0%' }
);

let presetKeyUnknownKeyError = null;
try {
  registry.validateParamsForPresetKey('entr:3:10', { '--ppt-nope': '1px' });
} catch (err) {
  presetKeyUnknownKeyError = err;
}
checkTrue('entr:3:10 拒绝未知参数键', presetKeyUnknownKeyError !== null);
checkTrue(
  'entr:3:10 的未知参数错误消息列出可用键',
  presetKeyUnknownKeyError !== null &&
    presetKeyUnknownKeyError.message.indexOf('--ppt-reveal-pos') !== -1 &&
    presetKeyUnknownKeyError.message.indexOf('--ppt-slat') !== -1,
  presetKeyUnknownKeyError ? presetKeyUnknownKeyError.message : ''
);
checkTrue(
  'entr:3:10 的未知参数错误前缀是 validateParamsForPresetKey',
  presetKeyUnknownKeyError !== null &&
    presetKeyUnknownKeyError.message.indexOf('ERROR: validateParamsForPresetKey() error:') === 0
);

let presetKeyEmptyError = null;
try {
  registry.validateParamsForPresetKey('entr:10:0', { '--ppt-reveal-pos': '0% 0%' });
} catch (err) {
  presetKeyEmptyError = err;
}
checkTrue('entr:10:0 拒绝任何参数键', presetKeyEmptyError !== null);

let presetKeyRangeError = null;
try {
  registry.validateParamsForPresetKey('entr:3:10', { '--ppt-slat': '1px' });
} catch (err) {
  presetKeyRangeError = err;
}
checkTrue(
  'entr:3:10 的 --ppt-slat 复用键自身的区间规则（下限 4）',
  presetKeyRangeError !== null && presetKeyRangeError.message.indexOf('小于下限 4') !== -1,
  presetKeyRangeError ? presetKeyRangeError.message : ''
);

let presetKeyNonStringError = null;
try {
  registry.validateParamsForPresetKey('entr:3:10', { '--ppt-slat': 16 });
} catch (err) {
  presetKeyNonStringError = err;
}
checkTrue(
  'entr:3:10 的参数值非字符串时报错',
  presetKeyNonStringError !== null &&
    presetKeyNonStringError.message.indexOf('必须是字符串') !== -1,
  presetKeyNonStringError ? presetKeyNonStringError.message : ''
);

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
