/**
 * tests/animation-exit.test.cjs —— 退场模板族（计划 02-02）的断言。
 *
 * 退场的 42 条模板体由 `scripts/derive-templates.cjs` 从同族入场模板派生
 * （D-08），46 个退场效果名逐字取自效果目录 `animation-format.md` §4.2
 * （D-18：唯一权威出处）。本文件断言：
 *
 *   1. 退场模板恰好 42 条，每条 presetClass 为 'exit'；
 *   2. 每条都满足 TPL-04 特征之一：visibility→hidden ∣ transition="out" ∣ 反向运动；
 *   3. 每条的 source 为 'derived' 且 sourcePresetKey 非空、可回溯到入场模板；
 *   4. 每条派生件都过共享闸门 `assertTemplate`（D-03 ①–⑤、⑤-b + 两条附加断言）；
 *   5. 46 个退场效果名全部可经 `resolveEffect` 查到，且其 presetKeys 全部
 *      可经 `getTemplateByPresetKey` 命中；
 *   6. 4 个 backOut* 是 D-13 的组合体：presetKeys 长度为 2 且两个模板都命中；
 *   7. 退场模板里不存在空 `<p:attrName/>` 的 `<p:anim>`。
 *
 * 不依赖 `dist/`：用 `tests/load-animation-module.cjs` 在进程内转译 `.ts`。
 */

'use strict';

const path = require('path');
const { loadTsModule } = require('./load-animation-module.cjs');
const { assertTemplate } = require('../scripts/assert-animation-templates.cjs');

const exitModule = loadTsModule('src/animations/exit.ts');
const entranceModule = loadTsModule('src/animations/entrance.ts');
const emphasisModule = loadTsModule('src/animations/emphasis.ts');
const pathModule = loadTsModule('src/animations/path.ts');
const registry = loadTsModule('src/animations/registry.ts');

const exitTemplates = exitModule.exitTemplates;
const entranceTemplates = entranceModule.entranceTemplates;
const emphasisTemplates = emphasisModule.emphasisTemplates;

/** 退场效果名 —— 逐字取自 `animation-format.md` §4.2（D-18）。 */
const EXIT_EFFECT_NAMES = [
  'bounceOut',
  'bounceOutLeft',
  'bounceOutRight',
  'bounceOutUp',
  'bounceOutDown',
  'fadeOut',
  'fadeOutDown',
  'fadeOutDownBig',
  'fadeOutLeft',
  'fadeOutLeftBig',
  'fadeOutRight',
  'fadeOutRightBig',
  'fadeOutUp',
  'fadeOutUpBig',
  'fadeOutTopLeft',
  'fadeOutTopRight',
  'fadeOutBottomLeft',
  'fadeOutBottomRight',
  'rotateOut',
  'rotateOutDownLeft',
  'rotateOutDownRight',
  'rotateOutUpLeft',
  'rotateOutUpRight',
  'zoomOut',
  'zoomOutDown',
  'zoomOutLeft',
  'zoomOutRight',
  'zoomOutUp',
  'slideOutDown',
  'slideOutLeft',
  'slideOutRight',
  'slideOutUp',
  'flipOutX',
  'flipOutY',
  'backOutDown',
  'backOutLeft',
  'backOutRight',
  'backOutUp',
  'lightSpeedOutRight',
  'lightSpeedOutLeft',
  'fxWipeOut',
  'fxBoxOut',
  'fxWheelOut1',
  'fxWheelOut2',
  'fxWheelOut4',
  'fxWheelOut8',
];

/** D-13 的组合体：位移模板 + 弹跳模板。 */
const COMBO_EFFECT_NAMES = ['backOutDown', 'backOutLeft', 'backOutRight', 'backOutUp'];

let failures = 0;

function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(
    `${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`
  );
}

/** 特征一：`style.visibility` 的终值是 `hidden`。 */
function hasVisibilityHidden(xml) {
  return /<p:attrName>style\.visibility<\/p:attrName>/.test(xml) && /<p:strVal val="hidden"\/>/.test(xml);
}

/** 特征二：带 `transition="out"`。 */
function hasTransitionOut(xml) {
  return /transition="out"/.test(xml);
}

/**
 * 运动节点的取值签名 —— 用来比对「退场的运动与入场是否已经不是同一条」。
 *
 * 顺序敏感：反向运动会把取值的先后次序调换，所以只看签名不同即可判定
 * 「运动被改写过」。
 *
 * @param {string} xml 模板正文
 * @returns {string} 签名
 */
function motionSignature(xml) {
  const signature = [];
  const nodeRe = /<p:(anim|animScale|animRot)\b([^>]*)>([\s\S]*?)<\/p:\1>/g;
  let node = nodeRe.exec(xml);
  while (node !== null) {
    const attributes = node[2];
    const body = node[3];
    signature.push(`${node[1]}[${attributes.replace(/\s+/g, ' ').trim()}]`);

    const attributeRe = /(from|to|by)="([^"]*)"/g;
    let attribute = attributeRe.exec(attributes);
    while (attribute !== null) {
      signature.push(`${attribute[1]}=${attribute[2]}`);
      attribute = attributeRe.exec(attributes);
    }

    const valueRe = /<p:(?:strVal|fltVal) val="([^"]*)"\/>/g;
    let value = valueRe.exec(body);
    while (value !== null) {
      signature.push(value[1]);
      value = valueRe.exec(body);
    }

    const childRe = /<p:(?:from|to|by)\b[^>]*\/>/g;
    let child = childRe.exec(body);
    while (child !== null) {
      signature.push(child[0]);
      child = childRe.exec(body);
    }

    node = nodeRe.exec(xml);
  }
  return signature.join('|');
}

/** 模板正文里有没有运动节点。 */
function hasMotion(xml) {
  return /<p:(anim|animScale|animRot)\b/.test(xml);
}

/** 空 `<p:attrName/>` —— 不指名任何可动画属性的 `<p:anim>`（断言 ⑤-b）。 */
function hasEmptyAttrName(xml) {
  return /<p:attrName\s*\/>|<p:attrName><\/p:attrName>/.test(xml);
}

// --- 1. 条数与形态 ------------------------------------------------------

const exitKeys = Object.keys(exitTemplates);
check('exitTemplates exports 42 templates', exitKeys.length, 42);

const notExit = exitKeys.filter((key) => exitTemplates[key].presetClass !== 'exit');
check('every exit template carries presetClass "exit"', notExit, []);

const notDerived = exitKeys.filter(
  (key) => exitTemplates[key].source !== 'derived' || !exitTemplates[key].sourcePresetKey
);
check('every exit template is derived and names its source', notDerived, []);

const unknownSources = exitKeys.filter(
  (key) => !entranceTemplates[exitTemplates[key].sourcePresetKey]
);
check('every sourcePresetKey points at a stored entrance template', unknownSources, []);

// --- 2. TPL-04 特征 + 共享闸门 -------------------------------------------

const featureProblems = [];
const harnessProblems = [];
const motionProblems = [];
const emptyAttrNameProblems = [];

for (const key of exitKeys) {
  const template = exitTemplates[key];
  const xml = template.xml;

  const features = [
    hasVisibilityHidden(xml),
    hasTransitionOut(xml),
    hasMotion(xml) &&
      motionSignature(xml) !== motionSignature(entranceTemplates[template.sourcePresetKey].xml),
  ];
  if (!features.some((on) => on)) {
    featureProblems.push(key);
  }

  const sourceXml = entranceTemplates[template.sourcePresetKey].xml;

  try {
    assertTemplate(xml, {
      key,
      hasGrpId: sourceXml.indexOf('grpId=') !== -1,
    });
  } catch (error) {
    harnessProblems.push(`${key}: ${error.message}`);
  }

  if (hasMotion(sourceXml) && motionSignature(xml) === motionSignature(sourceXml)) {
    motionProblems.push(key);
  }

  if (hasEmptyAttrName(xml)) {
    emptyAttrNameProblems.push(key);
  }
}

check('every exit template shows a TPL-04 feature', featureProblems, []);
check('every derived template passes the shared harness', harnessProblems, []);
check('every derived template rewrote the motion of its source', motionProblems, []);
check('no exit template carries an empty <p:attrName/>', emptyAttrNameProblems, []);

// --- 3. 注册表：46 个退场名 ----------------------------------------------

check('the catalogue lists 46 exit effect names', EXIT_EFFECT_NAMES.length, 46);
check('the catalogue has no duplicates', new Set(EXIT_EFFECT_NAMES).size, 46);
check('the registry exposes 46 "out" effects', registry.listEffects('out').length, 46);

const unresolvable = [];
const unhitKeys = [];
const missingSource = [];
const degradedWithoutWarning = [];

for (const effect of EXIT_EFFECT_NAMES) {
  let resolved = null;
  try {
    resolved = registry.resolveEffect(effect);
  } catch (error) {
    unresolvable.push(`${effect}: ${error.message}`);
    continue;
  }

  if (!resolved.presetKeys.length) {
    unresolvable.push(`${effect}: no preset keys`);
    continue;
  }

  for (const presetKey of resolved.presetKeys) {
    try {
      registry.getTemplateByPresetKey(presetKey);
    } catch (error) {
      unhitKeys.push(`${effect}: ${presetKey}`);
    }
    if (!exitTemplates[presetKey]) {
      missingSource.push(`${effect}: ${presetKey}`);
    }
  }

  const entry = registry.getRegistryEntry(effect);
  if (entry.type !== 'out') {
    missingSource.push(`${effect}: type ${entry.type}`);
  }
  if (entry.match !== 'exact' && !entry.note) {
    degradedWithoutWarning.push(`${effect}: approx without a note`);
  }
  if (entry.degraded && !entry.degrade) {
    degradedWithoutWarning.push(`${effect}: degraded without a warning`);
  }
}

check('every exit effect name resolves', unresolvable, []);
check('every preset key of an exit effect hits the template table', unhitKeys, []);
check('every exit effect maps onto exit templates', missingSource, []);
check('every approx exit effect carries a note / degraded warning', degradedWithoutWarning, []);

// --- 4. 4 个 backOut* 组合体 --------------------------------------------

const comboProblems = [];
for (const effect of COMBO_EFFECT_NAMES) {
  const resolved = registry.resolveEffect(effect);
  if (resolved.presetKeys.length !== 2) {
    comboProblems.push(`${effect}: ${resolved.presetKeys.length} preset keys`);
    continue;
  }
  for (const presetKey of resolved.presetKeys) {
    try {
      registry.getTemplateByPresetKey(presetKey);
    } catch (error) {
      comboProblems.push(`${effect}: ${presetKey} misses`);
    }
  }
}
check('the four backOut* effects are two-template combos', comboProblems, []);

// --- 5. 库容与覆盖率 ----------------------------------------------------

check(
  'the library stores 88 + 37 + 42 + 1 = 168 templates',
  Object.keys(entranceTemplates).length +
    Object.keys(emphasisTemplates).length +
    Object.keys(exitTemplates).length +
    Object.keys(pathModule.pathTemplates).length,
  168
);

const usedKeys = Object.create(null);
for (const effect of registry.listEffects('out')) {
  for (const presetKey of registry.resolveEffect(effect).presetKeys) {
    usedKeys[presetKey] = true;
  }
}
const unusedKeys = exitKeys.filter((key) => !usedKeys[key]);
check('every exit template is reachable from the registry', unusedKeys, []);

console.log(
  failures === 0
    ? '\nALL ANIMATION EXIT TESTS PASS'
    : `\n${failures} ANIMATION EXIT TEST(S) FAILED`
);
process.exit(failures === 0 ? 0 : 1);
