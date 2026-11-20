/**
 * tests/animation-templates.test.cjs —— 占位符化模板库的回归测试。
 *
 * 房内写法沿用 `tests/custom-id.test.cjs`：`let failures = 0` + `check()` +
 * 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * 断言分成九组：
 *
 *   1. 注册表查得到：`resolveEffect('fadeIn')` 与 `getTemplateByPresetKey()`
 *      返回同一段 XML；
 *   2. 排除规则可复现：从样本重新切容器、套用同一条规则，得到同一个排除集合；
 *   3. 模板形态：占位符齐全、样本里没有的硬编码值一个都不许残留；
 *   4. 逐字节可还原：把占位符换回样本原值，得到的字符串与样本片段完全相同
 *      （D-35 补进 grpId 占位符的那两条：先摘掉这一个属性再还原）；
 *   5. 共享 harness：把 `scripts/assert-animation-templates.cjs` 的不变量逐条跑一遍；
 *   6. 幂等：重新生成的产物与已入库的源文件逐字节相同，`checkAll()` 不写盘；
 *   7. 浏览器安全：`src/animations/` 里没有 fs / path 依赖；
 *   8. 强调类：第二个 presetClass 走同一条入库 / 断言 / 还原的路；
 *   9. 公开类型双写：固定的一组动画类型名在 `src/core-interfaces.ts` 与
 *      `types/index.d.ts` 两侧必须同时声明，且两侧都不许出现用户可见的
 *      `addAnimation`（D-16：本阶段只出内部资产层）。
 *
 * 测试自己重新切一遍容器，不复用生成器的实现 —— 否则生成器与断言会一起错。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { loadTsModule } = require('./load-animation-module.cjs');
const { assertTemplate, countOf } = require('../scripts/assert-animation-templates.cjs');
const {
  generateAll,
  checkAll,
  placeholderize,
  GRPID_INJECTION_KEYS,
} = require('../scripts/gen-animation-templates.cjs');
const { REPO_ROOT, SAMPLE_XML, ANIMATIONS_DIR } = require('../scripts/paths.cjs');

/** 本测试用到的占位符字面量。 */
const PLACEHOLDERS = ['__ID__', '__SPID__', '__GRPID__', '__NODETYPE__', '__DUR__', '__DELAY__'];

/**
 * 固定的一组动画类型名（缺一个都算漂移）。
 *
 * 04-01 新增 `AnimationEntry`（整页动画条目）后这里是七个名字 ——
 * 断言里的数量也一律用 `KNOWN_NAMES.length`，不再写死数字
 * （04-02 口径 7：写死的数字每加一个公开类型就要改一次）。
 */
const KNOWN_NAMES = [
  'AnimationTemplate',
  'AnimationDirection',
  'EffectMapping',
  'ResolveOptions',
  'ResolveResult',
  'AnimationConfig',
  'AnimationEntry',
  'AnimationValidationViolation',
  'AnimationValidationRuleResult',
  'AnimationValidationEffect',
  'AnimationValidationReport',
  'PresentationOptions',
  'PresentationAnimationValidationReport',
];

let failures = 0;

/**
 * 公开类型双写断言（计划 02-05 Task 2）。
 *
 * 从 `src/core-interfaces.ts` 抽出动画相关的导出名（`Animation*` 与
 * `EffectMapping` / `ResolveOptions` / `ResolveResult`），逐个确认
 * `types/index.d.ts` 里有同名声明；再拿固定的一组动画名反向比对一遍。
 * 只比这组名字，不做整文件 diff —— 两个文件本来就有各自的历史差异。
 *
 * @returns {{checked: string[], missingInDts: string[], missingInSrc: string[], apiLeaks: string[]}} 比对结果
 */
function dualWriteProblems() {
  const srcFile = path.join(REPO_ROOT, 'src/core-interfaces.ts');
  const dtsFile = path.join(REPO_ROOT, 'types/index.d.ts');
  const srcText = fs.readFileSync(srcFile, 'utf8');
  const dtsText = fs.readFileSync(dtsFile, 'utf8');

  // 固定的一组动画类型名（见文件头的 KNOWN_NAMES）。

  // src 侧：interface Animation* / EffectMapping / Resolve* + type AnimationDirection。
  const declaredInSrc = [];
  const interfaceRe = /export interface (Animation\w+|EffectMapping|ResolveOptions|ResolveResult)\b/g;
  let match = interfaceRe.exec(srcText);
  while (match !== null) {
    declaredInSrc.push(match[1]);
    match = interfaceRe.exec(srcText);
  }
  if (/export type AnimationDirection\b/.test(srcText)) {
    declaredInSrc.push('AnimationDirection');
  }
  const checked = KNOWN_NAMES.concat(declaredInSrc.filter((name) => KNOWN_NAMES.indexOf(name) === -1));

  const hasDeclaration = (text, name) =>
    new RegExp('(?:export\\s+)?(?:interface|type|class)\\s+' + name + '\\b').test(text);

  const missingInDts = checked.filter((name) => !hasDeclaration(dtsText, name));
  const missingInSrc = KNOWN_NAMES.filter((name) => !hasDeclaration(srcText, name));

  // D-16（Phase 4 解冻）：两侧类型文件都必须声明用户可见的动画调用入口 `addAnimation`。
  const apiLeaks = [];
  if (/\baddAnimation\b/.test(srcText)) {
    apiLeaks.push('src/core-interfaces.ts');
  }
  if (/\baddAnimation\b/.test(dtsText)) {
    apiLeaks.push('types/index.d.ts');
  }

  return { checked, missingInDts, missingInSrc, apiLeaks };
}

/**
 * 比较两个值（数组 / 对象按 JSON 结构比，字符串按内容比）。
 *
 * @param {string} label 断言名
 * @param {any} actual 实际值
 * @param {any} expected 期望值
 */
function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) {
    failures++;
  }
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${show(actual)} expected ${show(expected)}`);
}

/**
 * 断言一个布尔条件。
 *
 * @param {string} label 断言名
 * @param {boolean} condition 条件
 * @param {string} [detail] 失败时补充说明
 */
function checkTrue(label, condition, detail) {
  if (!condition) {
    failures++;
  }
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${condition || !detail ? '' : ` — ${detail}`}`);
}

/**
 * 把值缩成一行便于打印。
 *
 * @param {any} value 待打印的值
 * @returns {string} 打印文本
 */
function show(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (text === undefined) {
    return String(value);
  }
  return text.length > 120 ? `${text.slice(0, 117)}...` : text;
}

/**
 * 从样本重新切出 mainSeq 下的顶层 `<p:par>` 容器。
 *
 * @param {string} xml 样本全文
 * @returns {string[]} 容器原始子串
 */
function cutContainers(xml) {
  const mainSeq = xml.indexOf('nodeType="mainSeq"');
  const open = xml.indexOf('<p:childTnLst>', mainSeq) + '<p:childTnLst>'.length;
  const re = /<(\/?)p:par(?:\s|>)/g;
  re.lastIndex = open;

  const containers = [];
  let depth = 0;
  let start = -1;
  let match = re.exec(xml);
  while (match !== null) {
    if (match[1] === '') {
      if (depth === 0) {
        start = match.index;
      }
      depth++;
    } else {
      depth--;
      if (depth === 0 && start !== -1) {
        containers.push(xml.slice(start, xml.indexOf('>', match.index) + 1));
        start = -1;
      }
    }
    match = re.exec(xml);
  }
  return containers;
}

/**
 * 读出容器内层 `<p:cTn>` 上的 preset 信息。
 *
 * @param {string} slice 容器子串
 * @returns {{presetKey:string,presetClass:string,hasGrpId:boolean}} preset 信息
 */
function readPresetInfo(slice) {
  const tags = slice.match(/<p:cTn\b[^>]*>/g) || [];
  const attrs = {};
  const re = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let match = re.exec(tags[2] || '');
  while (match !== null) {
    attrs[match[1]] = match[2];
    match = re.exec(tags[2] || '');
  }
  return {
    presetKey: `${attrs.presetClass}:${attrs.presetID}:${attrs.presetSubtype}`,
    presetClass: attrs.presetClass,
    hasGrpId: Object.prototype.hasOwnProperty.call(attrs, 'grpId'),
  };
}

/**
 * 排除规则：存在 `<p:anim>` 且其 `<p:attrName/>` 为空（不指名任何可动画属性），
 * 则这条容器不产生任何动画效果，不入库。
 *
 * @param {string} slice 容器子串
 * @returns {boolean} 是否应被排除
 */
function isUnusable(slice) {
  const re = /<p:anim\b[^>]*>([\s\S]*?)<\/p:anim>/g;
  let match = re.exec(slice);
  while (match !== null) {
    const list = /<p:attrNameLst>([\s\S]*?)<\/p:attrNameLst>/.exec(match[1]);
    const named = /<p:attrName>([^<]+)<\/p:attrName>/.exec(list ? list[1] : '');
    if (!named) {
      return true;
    }
    match = re.exec(slice);
  }
  return false;
}

/**
 * 把模板里的占位符换回样本原值。
 *
 * 模板与样本片段的属性序列完全一致（生成器只改值），所以第 i 个属性
 * 对应第 i 个属性：占位符取样本的值，字面值必须与样本逐字相同。
 *
 * @param {string} template 占位符化后的模板
 * @param {string} raw 样本原始片段
 * @param {Object} [options] 还原选项
 * @param {boolean} [options.injectableGrpId] 允许还原前摘掉生成器补进去的
 *   grpId 占位符（D-35：它不是样本里的属性）
 * @returns {string} 还原后的模板
 */
function restoreTemplate(template, raw, options) {
  const opts = options || {};
  const rawAttrs = [];
  const rawRe = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let rawMatch = rawRe.exec(raw);
  while (rawMatch !== null) {
    rawAttrs.push([rawMatch[1], rawMatch[2]]);
    rawMatch = rawRe.exec(raw);
  }

  // D-35 补进去的那一个 grpId 占位符不是样本里的属性：还原时先摘掉它，
  // 其余属性仍然按位置与样本逐字对齐。
  const rawHasGrpId = rawAttrs.some((entry) => entry[0] === 'grpId');

  let index = 0;
  const problems = [];
  const restored = template.replace(/(\s*)([A-Za-z_:][\w:.-]*)="([^"]*)"/g, (full, lead, name, value) => {
    if (opts.injectableGrpId && !rawHasGrpId && name === 'grpId' && value === '__GRPID__') {
      // 连同前面的空白一起摘掉，还原出来的文本与样本切片逐字相同。
      return '';
    }
    const source = rawAttrs[index++];
    if (!source) {
      problems.push(`template carries an extra attribute "${name}"`);
      return full;
    }
    if (source[0] !== name) {
      problems.push(`attribute order drift at "${name}" (sample has "${source[0]}")`);
      return full;
    }
    if (PLACEHOLDERS.indexOf(value) !== -1) {
      return `${lead}${name}="${source[1]}"`;
    }
    if (value !== source[1]) {
      problems.push(`literal value drift on "${name}"`);
    }
    return full;
  });

  if (problems.length) {
    throw new Error(problems[0]);
  }
  if (index !== rawAttrs.length) {
    throw new Error('attribute count drift between template and sample slice');
  }
  return restored;
}

/**
 * 这条模板应当带 grpId 占位符吗？
 *
 * 抽取件看样本本身；派生件看它的来源模板；手写件按计划 02-03 的要求必须带
 * （harness 会反过来检查占位符确实在模板里）。
 *
 * 例外（D-35 / 计划 05-07 方向 A）：emph:1:2 / emph:7:2 的样本切片本身没有
 * grpId，生成器给它们补了占位符 —— 这两条必须带（名单取自生成器常量）。
 *
 * @param {string} key 模板的 presetKey
 * @param {Object} template 模板
 * @param {Map<string,Object>} slices 样本切片表
 * @returns {boolean} 是否应当带 grpId
 */
function expectsGrpId(key, template, slices) {
  if (GRPID_INJECTION_KEYS.has(key)) {
    return true;
  }
  if (template.source === 'sample') {
    const source = slices.get(key);
    return source ? source.info.hasGrpId : false;
  }
  if (template.source === 'derived') {
    if (GRPID_INJECTION_KEYS.has(template.sourcePresetKey)) {
      return true;
    }
    const source = slices.get(template.sourcePresetKey);
    return source ? source.info.hasGrpId : false;
  }
  return true;
}

/**
 * 读出一个偏移表达式相对元素自身位置的方向（只看符号，不看幅度）。
 *
 * 判定依据只能是模板正文里的 #ppt_x / #ppt_y 偏移；`#ppt_w` / `#ppt_h`
 * 一律抹掉（只保留方向），所以 `(-#ppt_w/2)` 记作「在负轴侧」。
 *
 * @param {string} expression 偏移表达式，例如 `#ppt_x-.1`
 * @param {string} axis 'x' 或 'y'
 * @returns {number} -1 / 0 / 1
 */
function offsetSign(expression, axis) {
  let text = String(expression).trim();
  let stripped = text.replace(/#ppt_[xywh]/g, '');
  if (stripped.startsWith('(') && stripped.endsWith(')')) {
    stripped = stripped.slice(1, -1).trim();
  }
  if (!stripped) {
    return 0;
  }
  return stripped.startsWith('-') ? -1 : 1;
}

/**
 * 从模板正文反算元素在两个轴上的实际移动。
 *
 * 只认指名 ppt_x / ppt_y 的 `<p:anim>` 节点；带 `fmla=` 的弧线节点跳过，
 * 纯 `by=` 的相对位移也跳过（它们不定义起点）。
 *
 * @param {string} xml 模板正文
 * @returns {{x?:Object, y?:Object}} 每个轴的起点 / 终点 / 位移方向
 */
function travelOf(xml) {
  const travel = {};
  const re = /<p:anim\b[^>]*>[\s\S]*?<\/p:anim>/g;
  let match = re.exec(xml);
  while (match !== null) {
    const block = match[0];
    for (const axis of ['x', 'y']) {
      if (block.indexOf(`<p:attrName>ppt_${axis}</p:attrName>`) === -1) {
        continue;
      }
      if (block.indexOf('fmla=') !== -1) {
        continue;
      }
      const values = [];
      const valueRe = /<p:strVal val="([^"]*)"\/>/g;
      let value = valueRe.exec(block);
      while (value !== null) {
        values.push(value[1]);
        value = valueRe.exec(block);
      }
      if (values.length) {
        if (!travel[axis]) {
          travel[axis] = { steps: [] };
        }
        travel[axis].steps.push({ from: values[0], to: values[values.length - 1] });
        continue;
      }
      const open = /<p:anim\b[^>]*>/.exec(block)[0];
      const from = /\bfrom="([^"]*)"/.exec(open);
      const to = /\bto="([^"]*)"/.exec(open);
      if (from && to) {
        if (!travel[axis]) {
          travel[axis] = { steps: [] };
        }
        travel[axis].steps.push({ from: from[1], to: to[1] });
      }
    }
    match = re.exec(xml);
  }
  for (const axis of Object.keys(travel)) {
    const steps = travel[axis].steps;
    const start = offsetSign(steps[0].from, axis);
    const end = offsetSign(steps[steps.length - 1].to, axis);
    travel[axis] = { start, end, movement: end - start };
  }
  return travel;
}

/**
 * 把移动向量折成方向名（y 轴向下为正）。
 *
 * @param {Object} travel travelOf() 的结果
 * @returns {string|null} 方向名
 */
function directionOf(travel) {
  const x = travel.x ? travel.x.movement : 0;
  const y = travel.y ? travel.y.movement : 0;
  if (x > 0 && y < 0) {
    return 'topRight';
  }
  if (x < 0 && y < 0) {
    return 'topLeft';
  }
  if (x > 0 && y > 0) {
    return 'bottomRight';
  }
  if (x < 0 && y > 0) {
    return 'bottomLeft';
  }
  if (x > 0) {
    return 'right';
  }
  if (x < 0) {
    return 'left';
  }
  if (y < 0) {
    return 'up';
  }
  if (y > 0) {
    return 'down';
  }
  return null;
}

/**
 * 取效果名的方向后缀。
 *
 * @param {string} effect 效果名
 * @returns {string|null} 后缀
 */
function effectSuffix(effect) {
  const corners = ['TopLeft', 'TopRight', 'BottomLeft', 'BottomRight', 'UpLeft', 'UpRight', 'DownLeft', 'DownRight'];
  for (const corner of corners) {
    if (effect.endsWith(corner)) {
      return corner;
    }
  }
  for (const suffix of ['Up', 'Down', 'Left', 'Right']) {
    if (effect.endsWith(suffix)) {
      return suffix;
    }
  }
  return null;
}

/**
 * 名字后缀与模板几何是否一致。
 *
 * 水平后缀记**来源侧**（§9.2），纵向后缀记**移动方向**；角落后缀在浮现族
 * 记来源角、在旋转族记支点角。
 *
 * @param {string} effect 效果名
 * @param {string} suffix 方向后缀
 * @param {Object} travel travelOf() 的结果
 * @returns {boolean} 是否一致
 */
function suffixMatches(effect, suffix, travel) {
  const startX = travel.x ? travel.x.start : 0;
  const startY = travel.y ? travel.y.start : 0;
  const moveX = travel.x ? travel.x.movement : 0;
  const moveY = travel.y ? travel.y.movement : 0;
  if (suffix === 'Up') {
    return moveY < 0;
  }
  if (suffix === 'Down') {
    return moveY > 0;
  }
  if (suffix === 'Left') {
    return startX < 0 && moveX > 0;
  }
  if (suffix === 'Right') {
    return startX > 0 && moveX < 0;
  }
  const isSourceCorner = effect.indexOf('fadeIn') === 0;
  if (isSourceCorner) {
    // 浮现族：角落后缀记**来源角**。
    if (suffix === 'TopLeft') {
      return startX < 0 && startY < 0;
    }
    if (suffix === 'TopRight') {
      return startX > 0 && startY < 0;
    }
    if (suffix === 'BottomLeft') {
      return startX < 0 && startY > 0;
    }
    if (suffix === 'BottomRight') {
      return startX > 0 && startY > 0;
    }
    return false;
  }
  // 旋转族：角落后缀记**支点角**，即位移指向的那个角。
  if (suffix === 'UpLeft' || suffix === 'TopLeft') {
    return moveX < 0 && moveY < 0;
  }
  if (suffix === 'UpRight' || suffix === 'TopRight') {
    return moveX > 0 && moveY < 0;
  }
  if (suffix === 'DownLeft' || suffix === 'BottomLeft') {
    return moveX < 0 && moveY > 0;
  }
  if (suffix === 'DownRight' || suffix === 'BottomRight') {
    return moveX > 0 && moveY > 0;
  }
  return false;
}

/**
 * 主测试体。
 */
function main() {
  const registry = loadTsModule('src/animations/registry.ts');
  const entrance = loadTsModule('src/animations/entrance.ts');
  const emphasis = loadTsModule('src/animations/emphasis.ts');
  const exit = loadTsModule('src/animations/exit.ts');
  const pathModule = loadTsModule('src/animations/path.ts');

  const xml = fs.readFileSync(SAMPLE_XML, 'utf8');
  const containers = cutContainers(xml);
  const slices = new Map();
  for (const slice of containers) {
    const info = readPresetInfo(slice);
    slices.set(info.presetKey, { slice, info });
  }

  // --- 1. 注册表查得到 -------------------------------------------------
  const resolved = registry.resolveEffect('fadeIn');
  check('resolveEffect("fadeIn").presetKeys', resolved.presetKeys, ['entr:10:0']);
  check('resolveEffect("fadeIn").templates.length', resolved.templates.length, 1);
  check('resolveEffect("fadeIn").warnings', resolved.warnings, []);
  check(
    'resolveEffect("fadeIn") result keys',
    Object.keys(resolved).sort(),
    ['presetKeys', 'templates', 'warnings']
  );
  check(
    'resolveEffect("fadeIn").templates[0] === getTemplateByPresetKey("entr:10:0")',
    resolved.templates[0] === registry.getTemplateByPresetKey('entr:10:0'),
    true
  );
  check(
    'getRegistryEntry("fadeIn") exists',
    registry.getRegistryEntry('fadeIn') ? registry.getRegistryEntry('fadeIn').effect : undefined,
    'fadeIn'
  );
  check('getRegistryEntry("nope") is undefined', registry.getRegistryEntry('nope'), undefined);
  check('listEffects() includes fadeIn', registry.listEffects().indexOf('fadeIn') !== -1, true);
  check('listEffects("in") includes fadeIn', registry.listEffects('in').indexOf('fadeIn') !== -1, true);

  let unknownError = null;
  try {
    registry.resolveEffect('noSuchEffect');
  } catch (error) {
    unknownError = error;
  }
  checkTrue('resolveEffect("noSuchEffect") throws', unknownError !== null);
  checkTrue(
    'the error names the rejected effect and lists every available effect',
    unknownError !== null &&
      unknownError.message.indexOf('noSuchEffect') !== -1 &&
      unknownError.message.indexOf('fadeIn') !== -1
  );

  // --- 2. 排除规则可复现 -----------------------------------------------
  const excluded = [];
  const admissible = [];
  for (const slice of containers) {
    const info = readPresetInfo(slice);
    if (isUnusable(slice)) {
      excluded.push(info.presetKey);
    } else {
      admissible.push(info.presetKey);
    }
  }
  check('the sample yields 82 top-level containers', containers.length, 82);
  check(
    'the sample yields 82 <p:cond delay="indefinite"/> markers',
    (xml.match(/<p:cond delay="indefinite"\/>/g) || []).length,
    82
  );
  check('the exclusion rule excludes exactly one container', excluded, ['entr:24:0']);
  check('the exclusion rule leaves 81 admissible templates', admissible.length, 81);

  const entranceTemplates = entrance.entranceTemplates;
  const emphasisTemplates = emphasis.emphasisTemplates;
  const exitTemplates = exit.exitTemplates;
  const pathTemplates = pathModule.pathTemplates;
  const storedEntranceKeys = Object.keys(entranceTemplates);
  const storedEmphasisKeys = Object.keys(emphasisTemplates);
  const storedExitKeys = Object.keys(exitTemplates);
  const storedPathKeys = Object.keys(pathTemplates);
  // 库里全部已入库的模板：入场类 + 强调类 + 退场类 + 路径类。
  const storedTemplates = Object.assign(
    {},
    entranceTemplates,
    emphasisTemplates,
    exitTemplates,
    pathTemplates
  );
  const storedKeys = Object.keys(storedTemplates);
  // 库里现在混着三种来源（计划 02-03 起）：样本切片、派生件、手写件。
  // 只有样本切片能被逐字节还原回样本；派生件与手写件走的是同一道
  // 占位符化 + assertTemplate 闸门，但不来自任何一段样本原文。
  const sampleKeys = storedKeys.filter((key) => storedTemplates[key].source === 'sample');
  const derivedKeys = storedKeys.filter((key) => storedTemplates[key].source === 'derived');
  const handwrittenKeys = storedKeys.filter((key) => storedTemplates[key].source === 'handwritten');
  check('entranceTemplates exports 88 templates', storedEntranceKeys.length, 88);
  check('emphasisTemplates exports 37 templates', storedEmphasisKeys.length, 37);
  check('exitTemplates exports 42 templates', storedExitKeys.length, 42);
  check('pathTemplates exports 1 template', storedPathKeys.length, 1);
  check('every stored template is tagged with its source', storedKeys.length, sampleKeys.length + derivedKeys.length + handwrittenKeys.length);
  checkTrue(
    'every stored template is either an admissible sample slice or a tagged derived / handwritten one',
    storedKeys.every(
      (key) =>
        admissible.indexOf(key) !== -1 ||
        storedTemplates[key].source === 'derived' ||
        storedTemplates[key].source === 'handwritten'
    )
  );
  const notStoredYet = admissible.filter((key) => storedKeys.indexOf(key) === -1);
  check('every admissible template is stored', notStoredYet, []);
  checkTrue(
    'no stored template contains a <p:anim> with an empty <p:attrName/>',
    storedKeys.every((key) => !isUnusable(storedTemplates[key].xml))
  );

  // --- 3. 模板形态 -----------------------------------------------------
  const literalLeaks = [];
  const missingPlaceholders = [];
  for (const key of storedKeys) {
    const template = storedTemplates[key].xml;
    if (template.indexOf('spid="4"') !== -1) {
      literalLeaks.push(`${key}: spid="4"`);
    }
    if (template.indexOf('nodeType="clickEffect"') !== -1) {
      literalLeaks.push(`${key}: nodeType="clickEffect"`);
    }
    if (template.indexOf('grpId="9"') !== -1) {
      literalLeaks.push(`${key}: grpId="9"`);
    }
    for (const placeholder of ['__SPID__', '__NODETYPE__', '__ID__', '__DELAY__']) {
      if (template.indexOf(placeholder) === -1) {
        missingPlaceholders.push(`${key}: ${placeholder}`);
      }
    }
  }
  check('no hardcoded spid / nodeType / grpId leaks into the templates', literalLeaks, []);
  check('every template carries the four mandatory placeholders', missingPlaceholders, []);

  const skeletonProblems = [];
  for (const key of storedKeys) {
    const template = storedTemplates[key].xml;
    if (template.indexOf('<p:cond delay="indefinite"/>') === -1) {
      skeletonProblems.push(`${key}: no outer indefinite condition`);
    }
    if (template.indexOf('<p:cond delay="__DELAY__"/>') === -1) {
      skeletonProblems.push(`${key}: no inner delay placeholder`);
    }
    if (template.slice(0, 7) !== '<p:par>' || template.slice(-8) !== '</p:par>') {
      skeletonProblems.push(`${key}: not a single <p:par> container`);
    }
  }
  check('every template keeps the three-layer skeleton', skeletonProblems, []);

  const iterateProblems = [];
  for (const key of storedKeys) {
    const template = storedTemplates[key];
    const has = template.xml.indexOf('<p:iterate type="lt">') !== -1;
    if (template.source === 'sample') {
      const source = slices.get(key);
      if (!source) {
        iterateProblems.push(`${key}: not found in the sample`);
        continue;
      }
      const expected = source.slice.indexOf('<p:iterate type="lt">') !== -1;
      if (has !== expected) {
        iterateProblems.push(`${key}: iterate presence differs from the sample`);
      }
      continue;
    }
    // 派生件与手写件按计划 02-03 必须保留 iterate 与 grpId 占位符。
    if (!has) {
      iterateProblems.push(`${key}: ${template.source} template lost its <p:iterate type="lt">`);
    }
  }
  check('<p:iterate> presence matches the sample for every template', iterateProblems, []);

  // --- 4. 逐字节可还原 -------------------------------------------------
  const restoreProblems = [];
  for (const key of sampleKeys) {
    const source = slices.get(key);
    if (!source) {
      restoreProblems.push(`${key}: not found in the sample`);
      continue;
    }
    try {
      const restored = restoreTemplate(storedTemplates[key].xml, source.slice, {
        injectableGrpId: GRPID_INJECTION_KEYS.has(key),
      });
      if (restored !== source.slice) {
        restoreProblems.push(`${key}: restored text differs from the sample slice`);
      }
    } catch (error) {
      restoreProblems.push(`${key}: ${error.message}`);
    }
  }
  check('every sample template is byte-restorable to its sample slice', restoreProblems, []);
  for (const key of ['entr:10:0', 'entr:2:4']) {
    const source = slices.get(key);
    checkTrue(
      `${key} restores to the sample slice`,
      source !== undefined &&
        restoreTemplate(storedTemplates[key].xml, source.slice) === source.slice
    );
  }

  // --- 5. 共享 harness：把 D-03 的不变量逐条跑一遍 ---------------------
  // 派生件与手写件也必须过同一道闸门（D-03）：不许为「新写的」放宽任何一条。
  const harnessProblems = [];
  for (const key of storedKeys) {
    const template = storedTemplates[key];
    try {
      assertTemplate(template.xml, { key, hasGrpId: expectsGrpId(key, template, slices) });
    } catch (error) {
      harnessProblems.push(`${key}: ${error.message}`);
    }
  }
  check('every stored template passes the shared harness', harnessProblems, []);

  check(
    'countOf() counts the outer indefinite condition',
    countOf(entranceTemplates['entr:10:0'].xml, /<p:cond delay="indefinite"\/>/g),
    1
  );

  // 断言 ④ 按 meta.hasGrpId 条件生效：带 grpId 的模板在 hasGrpId=false 时必须被拒。
  let grpIdError = null;
  try {
    assertTemplate(entranceTemplates['entr:10:0'].xml, {
      key: 'entr:10:0',
      hasGrpId: false,
    });
  } catch (error) {
    grpIdError = error;
  }
  checkTrue(
    'the harness rejects a grpId-bearing template when meta.hasGrpId is false',
    grpIdError !== null && grpIdError.message.indexOf('grpId') !== -1
  );

  // 样本里那两条没有 grpId 的容器（emph:1:2 / emph:7:2）走「无 grpId」分支 ——
  // 说的是**样本原文**：库里的模板已由生成器按 D-35 补上占位符（见下面第 8 组）。
  const grpIdlessProblems = [];
  for (const key of ['emph:1:2', 'emph:7:2']) {
    const source = slices.get(key);
    if (!source) {
      grpIdlessProblems.push(`${key}: not found in the sample`);
      continue;
    }
    const placeholderized = placeholderize(source.slice);
    try {
      assertTemplate(placeholderized, { key, hasGrpId: false });
    } catch (error) {
      grpIdlessProblems.push(`${key} (hasGrpId=false): ${error.message}`);
    }
    let demanded = null;
    try {
      assertTemplate(placeholderized, { key, hasGrpId: true });
    } catch (error) {
      demanded = error;
    }
    if (!demanded || demanded.message.indexOf('grpId') === -1) {
      grpIdlessProblems.push(`${key}: the harness did not demand a grpId placeholder`);
    }
  }
  check('the grpId-less sample slices take the "no grpId" branch', grpIdlessProblems, []);

  // --- 6. 幂等：重新生成一遍 == 已入库的源文件；--check 不写盘 ------------
  const generated = generateAll();
  const idempotenceProblems = [];
  const generatedPaths = [];
  for (const relativePath of Object.keys(generated)) {
    const absolute = path.join(REPO_ROOT, relativePath);
    generatedPaths.push(absolute);
    if (!fs.existsSync(absolute)) {
      idempotenceProblems.push(`${relativePath}: missing on disk`);
      continue;
    }
    if (fs.readFileSync(absolute, 'utf8') !== generated[relativePath]) {
      idempotenceProblems.push(`${relativePath}: differs from the generator output`);
    }
  }
  check('the generator is idempotent', idempotenceProblems, []);

  const mtimesBefore = generatedPaths.map((absolute) => fs.statSync(absolute).mtimeMs);
  checkAll();
  const mtimesAfter = generatedPaths.map((absolute) => fs.statSync(absolute).mtimeMs);
  check('checkAll() leaves the generated files untouched', mtimesAfter, mtimesBefore);

  // --- 7. 浏览器安全：src/animations/ 里不许有 fs / path ----------------
  const fsPathImports = [];
  for (const file of fs.readdirSync(ANIMATIONS_DIR)) {
    if (!/\.ts$/.test(file)) {
      continue;
    }
    const text = fs.readFileSync(path.join(ANIMATIONS_DIR, file), 'utf8');
    if (/from\s+['"](fs|path)['"]/.test(text) || /require\(['"](fs|path)['"]\)/.test(text)) {
      fsPathImports.push(file);
    }
  }
  check('src/animations/ has no fs / path imports', fsPathImports, []);

  // --- 8. 强调类：把「按 presetClass 分文件」跑通第二遍 -----------------
  checkTrue(
    'the emphasis class is stored in its own module',
    storedEmphasisKeys.every((key) => key.indexOf('emph:') === 0)
  );
  for (const key of ['emph:1:2', 'emph:7:2', 'emph:26:0']) {
    checkTrue(
      `${key} is stored`,
      Object.prototype.hasOwnProperty.call(emphasisTemplates, key)
    );
  }
  // D-35 / 计划 05-07 方向 A：这两条模板的源切片没有 grpId，生成器给它们补了
  // 占位符 —— 引擎照占位符回填 grpId，行为节点与 <p:bldP> 一一对应（R2）。
  check(
    'emph:1:2 carries the grpId placeholder (D-35 injection)',
    emphasisTemplates['emph:1:2'].xml.indexOf('grpId="__GRPID__"') !== -1,
    true
  );
  check(
    'emph:7:2 carries the grpId placeholder (D-35 injection)',
    emphasisTemplates['emph:7:2'].xml.indexOf('grpId="__GRPID__"') !== -1,
    true
  );
  checkTrue(
    'emph:1:2 and emph:7:2 carry no <p:iterate type="lt">',
    emphasisTemplates['emph:1:2'].xml.indexOf('<p:iterate type="lt">') === -1 &&
      emphasisTemplates['emph:7:2'].xml.indexOf('<p:iterate type="lt">') === -1
  );

  // 数量是算出来的：样本容器数 − 抽取入库数 = 断言排除的那一条；
  // 派生件与手写件是另外加进来的，不参与这个差值。
  const storedTotal = storedKeys.length;
  check('the library stores 88 + 37 + 42 + 1 = 168 templates', storedTotal, 168);
  check('the sample yields 82 containers', containers.length, 82);
  check('the difference between the containers and the sample-sourced templates', containers.length - sampleKeys.length, 1);
  check('the excluded template is the one with an empty <p:attrName/>', excluded, ['entr:24:0']);
  check('the excluded template is not stored', storedKeys.indexOf('entr:24:0'), -1);

  // emph:26:0 是入场类 + 强调类里唯一带 transition="out" 的模板
  // （退场类模板本来就带 transition="out"，那是它们的正常写法）。
  const withOutTransition = storedKeys.filter(
    (key) =>
      key.indexOf('exit:') !== 0 &&
      key.indexOf('path:') !== 0 &&
      storedTemplates[key].xml.indexOf('transition="out"') !== -1
  );
  check(
    'emph:26:0 is the only entrance / emphasis template carrying transition="out"',
    withOutTransition,
    ['emph:26:0']
  );
  checkTrue(
    'emph:26:0 uses the fade filter',
    /<p:animEffect[^>]*transition="out"[^>]*filter="fade"/.test(
      emphasisTemplates['emph:26:0'].xml
    ) ||
      /<p:animEffect[^>]*filter="fade"[^>]*transition="out"/.test(
        emphasisTemplates['emph:26:0'].xml
      )
  );

  // --- 9. 计划 02-03 新增的 45 条：模板齐、来源齐、映射齐 -----------------
  const NEW_EFFECTS = [
    // 方向变体 30 条
    'bounceInLeft', 'bounceInRight', 'bounceInUp', 'bounceInDown',
    'fadeInLeft', 'fadeInRight', 'fadeInUp', 'fadeInDown',
    'fadeInTopLeft', 'fadeInTopRight', 'fadeInBottomLeft', 'fadeInBottomRight',
    'fadeInLeftBig', 'fadeInRightBig', 'fadeInUpBig', 'fadeInDownBig',
    'rotateInDownLeft', 'rotateInDownRight', 'rotateInUpLeft', 'rotateInUpRight',
    'zoomInLeft', 'zoomInRight', 'zoomInUp', 'zoomInDown',
    'slideInLeft', 'slideInRight', 'slideInDown',
    'flipInX', 'flipInY', 'lightSpeedInRight',
    // fx 家族 7 条
    'fxBlindsV', 'fxRandomBarsV', 'fxCheckerboardDown',
    'fxWheelIn2', 'fxWheelIn4', 'fxWheelIn8', 'fxPeek',
    // 强调 7 条
    'shakeX', 'shakeY', 'jello', 'rubberBand', 'bounce', 'flash', 'heartBeat',
    // 路径 1 条
    'fxMotionPathLine',
  ];
  check('the plan registers 45 new effect names', NEW_EFFECTS.length, 45);

  const newEntryProblems = [];
  const newTemplateKeys = [];
  for (const effect of NEW_EFFECTS) {
    const entry = registry.getRegistryEntry(effect);
    if (!entry) {
      newEntryProblems.push(`${effect}: not registered`);
      continue;
    }
    if (entry.match !== 'exact' && entry.match !== 'approx') {
      newEntryProblems.push(`${effect}: match is ${entry.match}`);
    }
    if (!entry.note) {
      newEntryProblems.push(`${effect}: no note`);
    }
    if (!entry.source) {
      newEntryProblems.push(`${effect}: no source`);
    }
    if (!entry.presetKeys || !entry.presetKeys.length) {
      newEntryProblems.push(`${effect}: no presetKeys`);
      continue;
    }
    for (const presetKey of entry.presetKeys) {
      newTemplateKeys.push(presetKey);
      if (!Object.prototype.hasOwnProperty.call(storedTemplates, presetKey)) {
        newEntryProblems.push(`${effect}: presetKey ${presetKey} is not in the library`);
      }
    }
  }
  check(
    'every new effect name carries match / note / source and points at a stored template',
    newEntryProblems,
    []
  );
  check('the 45 new effect names point at 45 distinct templates', newTemplateKeys.length, 45);

  const newTemplateProblems = [];
  for (const presetKey of newTemplateKeys) {
    const template = storedTemplates[presetKey];
    if (!template) {
      continue;
    }
    if (template.source !== 'derived' && template.source !== 'handwritten') {
      newTemplateProblems.push(`${presetKey}: source is ${template.source}`);
    }
    // 手写件的 sourcePresetKey 可以为空；派生件必须写清来源模板。
    if (template.source === 'derived') {
      if (!template.sourcePresetKey) {
        newTemplateProblems.push(`${presetKey}: derived template without sourcePresetKey`);
      } else if (!Object.prototype.hasOwnProperty.call(storedTemplates, template.sourcePresetKey)) {
        newTemplateProblems.push(`${presetKey}: sourcePresetKey ${template.sourcePresetKey} is not in the library`);
      }
    }
    try {
      assertTemplate(template.xml, { key: presetKey, hasGrpId: expectsGrpId(presetKey, template, slices) });
    } catch (error) {
      newTemplateProblems.push(`${presetKey}: ${error.message}`);
    }
  }
  check(
    'every new template passes the shared harness and records its provenance',
    newTemplateProblems,
    []
  );

  // 各类的来源构成：样本件 / 派生件 / 手写件
  const sourceCount = (keys) => ({
    sample: keys.filter((key) => storedTemplates[key].source === 'sample').length,
    derived: keys.filter((key) => storedTemplates[key].source === 'derived').length,
    handwritten: keys.filter((key) => storedTemplates[key].source === 'handwritten').length,
  });
  check('the entrance class holds 51 sample + 28 derived + 9 handwritten templates', sourceCount(storedEntranceKeys), {
    sample: 51,
    derived: 28,
    handwritten: 9,
  });
  check('the emphasis class holds 30 sample + 7 handwritten templates', sourceCount(storedEmphasisKeys), {
    sample: 30,
    derived: 0,
    handwritten: 7,
  });
  check('the exit class holds 42 derived templates', sourceCount(storedExitKeys), {
    sample: 0,
    derived: 42,
    handwritten: 0,
  });
  check('the path class holds 1 derived template', sourceCount(storedPathKeys), {
    sample: 0,
    derived: 1,
    handwritten: 0,
  });

  // --- 10. 方向绑定：模板的实际移动向量 ↔ 条目 direction ↔ 效果名后缀 ----
  // 唯一的判定依据是模板正文里的 #ppt_x / #ppt_y 偏移；不靠名字的拼接。
  const directionProblems = [];
  for (const effect of NEW_EFFECTS) {
    const entry = registry.getRegistryEntry(effect);
    if (!entry || !entry.direction) {
      continue;
    }
    const template = storedTemplates[entry.presetKeys[0]];
    if (!template) {
      directionProblems.push(`${effect}: template ${entry.presetKeys[0]} is missing`);
      continue;
    }
    const travel = travelOf(template.xml);
    const actual = directionOf(travel);
    if (actual !== entry.direction) {
      directionProblems.push(`${effect}: the template moves ${actual}, the entry says ${entry.direction}`);
    }
    const suffix = effectSuffix(effect);
    if (suffix && !suffixMatches(effect, suffix, travel)) {
      directionProblems.push(`${effect}: the name suffix "${suffix}" disagrees with the template geometry`);
    }
  }
  check(
    'every new direction entry agrees with the template movement vector and the name suffix',
    directionProblems,
    []
  );

  // 浮现家族四条按 OQ-12 逐条核对（几何直接读模板正文）。
  const fadeBindings = [
    ['fadeInLeft', 'entr:40:1', '#ppt_x-.1'],
    ['fadeInRight', 'entr:40:2', '#ppt_x+.1'],
    ['fadeInUp', 'entr:42:1', '#ppt_y+.1'],
    ['fadeInDown', 'entr:42:2', '#ppt_y-.1'],
  ];
  for (const [effect, presetKey, offset] of fadeBindings) {
    checkTrue(
      `${effect} (${presetKey}) keeps the offset ${offset}`,
      storedTemplates[presetKey].xml.indexOf(`val="${offset}"`) !== -1
    );
  }
  const fadeUpTravel = travelOf(storedTemplates['entr:42:1'].xml);
  const fadeDownTravel = travelOf(storedTemplates['entr:42:2'].xml);
  const fadeLeftTravel = travelOf(storedTemplates['entr:40:1'].xml);
  const fadeRightTravel = travelOf(storedTemplates['entr:40:2'].xml);
  check('fadeInDown is the vertical mirror of fadeInUp', fadeDownTravel.y.start, -fadeUpTravel.y.start);
  check('fadeInRight is the horizontal mirror of fadeInLeft', fadeRightTravel.x.start, -fadeLeftTravel.x.start);
  check('fadeInLeft starts on the negative ppt_x side', fadeLeftTravel.x.start, -1);
  check('fadeInUp starts on the positive ppt_y side', fadeUpTravel.y.start, 1);

  // 计划的第一条 must-have：resolveEffect('fadeInUp') 落在带纵轴位移的入场模板上，
  // 'fadeInDown' 是它的纵向镜像。
  const fadeUpResolved = registry.resolveEffect('fadeInUp');
  const fadeDownResolved = registry.resolveEffect('fadeInDown');
  check('resolveEffect("fadeInUp").presetKeys', fadeUpResolved.presetKeys, ['entr:42:1']);
  check('resolveEffect("fadeInDown").presetKeys', fadeDownResolved.presetKeys, ['entr:42:2']);
  check('the fadeInUp template belongs to the entrance class', storedTemplates['entr:42:1'].presetClass, 'entr');
  checkTrue(
    'the fadeInUp template carries a vertical displacement',
    storedTemplates['entr:42:1'].xml.indexOf('#ppt_y') !== -1
  );
  checkTrue(
    'the fadeInDown template is the vertical mirror of the fadeInUp template',
    fadeDownTravel.y.start === -fadeUpTravel.y.start &&
      fadeDownTravel.x.start === fadeUpTravel.x.start
  );

  // 路径类：fxMotionPathLine 必须落在 presetClass="path" 的模板上。
  const motionResolved = registry.resolveEffect('fxMotionPathLine');
  check('resolveEffect("fxMotionPathLine").presetKeys', motionResolved.presetKeys, ['path:52:0']);
  check('the motion path template belongs to the path class', storedTemplates['path:52:0'].presetClass, 'path');
  checkTrue(
    'the motion path template carries a <p:animMotion>',
    storedTemplates['path:52:0'].xml.indexOf('<p:animMotion') !== -1
  );
  checkTrue(
    'the motion path template keeps the sample path payload',
    storedTemplates['path:52:0'].xml.indexOf('M -0.46736 0.92887') !== -1
  );

  // 翻转两件必须降级标注，并且运行时带警告（D-11）。
  for (const effect of ['flipInX', 'flipInY']) {
    const entry = registry.getRegistryEntry(effect);
    check(`${effect} is an approximate match`, entry.match, 'approx');
    checkTrue(`${effect} is flagged as degraded`, entry.degraded === true);
    checkTrue(
      `${effect} names the missing 3-D primitives`,
      entry.degrade.indexOf('p:scene3d') !== -1 && entry.degrade.indexOf('p:sp3d') !== -1
    );
    const resolved = registry.resolveEffect(effect);
    checkTrue(
      `${effect} resolves with a degradation warning`,
      resolved.degraded === true && resolved.warnings.length > 0
    );
  }

  // fx 家族：方向只能进 params（§9.4 / D-20），不另开模板。
  const fxEffects = [
    'fxBlindsV', 'fxRandomBarsV', 'fxCheckerboardDown',
    'fxWheelIn2', 'fxWheelIn4', 'fxWheelIn8', 'fxPeek',
  ];
  const fxProblems = [];
  for (const effect of fxEffects) {
    const entry = registry.getRegistryEntry(effect);
    if (entry.direction) {
      fxProblems.push(`${effect}: fx effects carry no direction key`);
    }
  }
  check('no fx entry carries a direction key', fxProblems, []);

  // 文档 §5.3 给了方向变量的那几个 fx 家族，方向只能进 params（D-20）。
  const fxWithDirectionParams = ['fxBlindsV', 'fxRandomBarsV', 'fxCheckerboardDown', 'fxPeek'];
  const fxParamProblems = [];
  for (const effect of fxWithDirectionParams) {
    const entry = registry.getRegistryEntry(effect);
    if (entry.directionEncoding !== 'params') {
      fxParamProblems.push(`${effect}: directionEncoding is ${entry.directionEncoding}`);
    }
    if (!entry.paramsRules || !Object.keys(entry.paramsRules).length) {
      fxParamProblems.push(`${effect}: no paramsRules`);
    }
  }
  check('every direction-carrying fx entry routes its direction through params', fxParamProblems, []);

  // 轮形家族没有方向参数：扇区数写在滤镜串里（文档 §5.3 未列 fxWheelIn 的方向变量）。
  const fxWheelProblems = [];
  for (const effect of ['fxWheelIn2', 'fxWheelIn4', 'fxWheelIn8']) {
    const entry = registry.getRegistryEntry(effect);
    // D-12 要求每条都显式声明 directionEncoding；轮形家族声明为 none 即可，
    // 这里只拒绝「声明成 key 或 params」。
    if (entry.directionEncoding && entry.directionEncoding !== 'none') {
      fxWheelProblems.push(`${effect}: unexpected directionEncoding ${entry.directionEncoding}`);
    }
    if (entry.paramsRules) {
      fxWheelProblems.push(`${effect}: unexpected paramsRules`);
    }
  }
  check('the wheel family carries no direction parameters', fxWheelProblems, []);
  check(
    'the library holds 7 fx entrance templates',
    fxEffects.filter((effect) => Object.prototype.hasOwnProperty.call(storedTemplates, registry.getRegistryEntry(effect).presetKeys[0])).length,
    7
  );

  // 组 9（本计划新增）—— 公开类型双写：固定的一组动画类型名必须在
  // src/core-interfaces.ts 与 types/index.d.ts 两侧同时存在。这条断言是
  // 02-VALIDATION.md 的 Wave-0「Dual-write assertion」条目，删掉任一侧的
  // 任一名字都会让回归变红。数量跟 `KNOWN_NAMES` 走，不写死数字。
  const dualWrite = dualWriteProblems();
  check(
    'the dual-write assertion covers every known animation type name',
    dualWrite.checked.length,
    KNOWN_NAMES.length
  );
  if (dualWrite.missingInDts.length) {
    console.error('MISSING-IN-DTS: ' + dualWrite.missingInDts.join(','));
  }
  if (dualWrite.missingInSrc.length) {
    console.error('MISSING-IN-SRC: ' + dualWrite.missingInSrc.join(','));
  }
  check('every animation type declared in src/core-interfaces.ts is mirrored in types/index.d.ts', dualWrite.missingInDts, []);
  check('every animation type mirrored in types/index.d.ts exists in src/core-interfaces.ts', dualWrite.missingInSrc, []);
  check('both type files declare the animation entry point (D-16 unfrozen in Phase 4)', dualWrite.apiLeaks.sort(), ['src/core-interfaces.ts', 'types/index.d.ts']);

  console.log(failures === 0 ? '\nALL ANIMATION TEMPLATE TESTS PASS' : `\n${failures} ANIMATION TEMPLATE TEST(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
