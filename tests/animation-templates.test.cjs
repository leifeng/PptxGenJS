/**
 * tests/animation-templates.test.cjs —— 占位符化模板库的回归测试。
 *
 * 房内写法沿用 `tests/custom-id.test.cjs`：`let failures = 0` + `check()` +
 * 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * 断言分成八组：
 *
 *   1. 注册表查得到：`resolveEffect('fadeIn')` 与 `getTemplateByPresetKey()`
 *      返回同一段 XML；
 *   2. 排除规则可复现：从样本重新切容器、套用同一条规则，得到同一个排除集合；
 *   3. 模板形态：占位符齐全、样本里没有的硬编码值一个都不许残留；
 *   4. 逐字节可还原：把占位符换回样本原值，得到的字符串与样本片段完全相同；
 *   5. 共享 harness：把 `scripts/assert-animation-templates.cjs` 的不变量逐条跑一遍；
 *   6. 幂等：重新生成的产物与已入库的源文件逐字节相同，`checkAll()` 不写盘；
 *   7. 浏览器安全：`src/animations/` 里没有 fs / path 依赖；
 *   8. 强调类：第二个 presetClass 走同一条入库 / 断言 / 还原的路。
 *
 * 测试自己重新切一遍容器，不复用生成器的实现 —— 否则生成器与断言会一起错。
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { loadTsModule } = require('./load-animation-module.cjs');
const { assertTemplate, countOf } = require('../scripts/assert-animation-templates.cjs');
const { generateAll, checkAll, placeholderize } = require('../scripts/gen-animation-templates.cjs');
const { REPO_ROOT, SAMPLE_XML, ANIMATIONS_DIR } = require('../scripts/paths.cjs');

/** 本测试用到的占位符字面量。 */
const PLACEHOLDERS = ['__ID__', '__SPID__', '__GRPID__', '__NODETYPE__', '__DUR__', '__DELAY__'];

let failures = 0;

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
 * @returns {string} 还原后的模板
 */
function restoreTemplate(template, raw) {
  const rawAttrs = [];
  const rawRe = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let rawMatch = rawRe.exec(raw);
  while (rawMatch !== null) {
    rawAttrs.push([rawMatch[1], rawMatch[2]]);
    rawMatch = rawRe.exec(raw);
  }

  let index = 0;
  const problems = [];
  const restored = template.replace(/([A-Za-z_:][\w:.-]*)="([^"]*)"/g, (full, name, value) => {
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
      return `${name}="${source[1]}"`;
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
 * @param {string} key 模板的 presetKey
 * @param {Object} template 模板
 * @param {Map<string,Object>} slices 样本切片表
 * @returns {boolean} 是否应当带 grpId
 */
function expectsGrpId(key, template, slices) {
  if (template.source === 'sample') {
    const source = slices.get(key);
    return source ? source.info.hasGrpId : false;
  }
  if (template.source === 'derived') {
    const source = slices.get(template.sourcePresetKey);
    return source ? source.info.hasGrpId : false;
  }
  return true;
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
      const restored = restoreTemplate(storedTemplates[key].xml, source.slice);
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

  // 样本里那两条没有 grpId 的容器（emph:1:2 / emph:7:2）走「无 grpId」分支。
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
  check('the grpId-less templates take the "no grpId" branch', grpIdlessProblems, []);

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
  check('emph:1:2 carries no grpId at all', emphasisTemplates['emph:1:2'].xml.indexOf('grpId='), -1);
  check('emph:7:2 carries no grpId at all', emphasisTemplates['emph:7:2'].xml.indexOf('grpId='), -1);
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

  console.log(failures === 0 ? '\nALL ANIMATION TEMPLATE TESTS PASS' : `\n${failures} ANIMATION TEMPLATE TEST(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main();
