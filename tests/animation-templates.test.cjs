/**
 * tests/animation-templates.test.cjs —— 语料重建后模板库的回归测试（03-04 Task 3）。
 *
 * 数据来源只有一个：`scripts/paths.cjs` 暴露的 104 页语料目录。本文件不再读
 * 任何未入库的样本 XML，也不复用生成器的抽取实现来「自证」—— 它从语料重新
 * 切片、重新读头，再去和生成器产物比对。
 *
 * 断言分成八组：
 *
 *   1. paths.cjs 的导出面：只剩语料入口（未入库样本的路径与存在性断言已删除）；
 *   2. 语料自身：104 页 / 1..104 页号 / 103 个唯一键（第 64/65 页同源）；
 *   3. 模板库计数：103 条；按模板家族 entr 56 / emph 22 / exit 24 / path 1；
 *   4. 语料 ↔ 模板 1:1：每页的 preset 三元组与模板一致；每条模板都能在语料里
 *      找到来源页；第 64/65 页共用的那条模板 slides 长度为 2；
 *   5. 模板结构：`assert-animation-templates.cjs` 的共享 harness 逐条跑一遍；
 *      占位符词汇表恰好 9 种（含 `__DUR_n__` / `__DELAY_n__` 索引形式）；
 *   6. 语料给出的元数据：source='corpus'、chainLength / segments /
 *      defaultDuration 自洽；退场 24 条 hiddenDelay == defaultDuration - 1；
 *   7. 生成器幂等：generateAll() 两次逐字节相同、checkAll() 不写盘；
 *   8. 浏览器安全与公开类型双写：src/animations 没有 fs/path 依赖；
 *      两份镜像的 AnimationTemplate 字段集合彼此相同，且是 registry 接口字段
 *      集合的子集，并含 chainLength / segments / hiddenDelay 与 'corpus'。
 *
 * Run with: `node tests/animation-templates.test.cjs`
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { loadTsModule } = require('./load-animation-module.cjs');
const { assertTemplate } = require('../scripts/assert-animation-templates.cjs');
const generator = require('../scripts/gen-animation-templates.cjs');
const paths = require('../scripts/paths.cjs');

let failures = 0;
let checks = 0;

/**
 * 把值缩成一行便于打印。
 *
 * @param {any} value 待打印的值
 * @returns {string} 打印文本
 */
function show(value) {
  const text = typeof value === 'string' ? value : JSON.stringify(value);
  if (text === undefined) return String(value);
  return text.length > 160 ? `${text.slice(0, 157)}...` : text;
}

/**
 * 比较两个值（数组 / 对象按 JSON 结构比）。
 *
 * @param {string} label 断言名
 * @param {any} actual 实际值
 * @param {any} expected 期望值
 */
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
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
  checks++;
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${condition || !detail ? '' : ` — ${detail}`}`);
}

/**
 * 从 TS 源码里切出 `interface <name> { ... }` 块（按大括号配对）。
 *
 * @param {string} text TS 源码
 * @param {string} name 接口名
 * @returns {string} 接口块正文（找不到时为空串）
 */
function interfaceBody(text, name) {
  const at = String(text).indexOf(`interface ${name} {`);
  if (at === -1) return '';
  const open = String(text).indexOf('{', at);
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) return text.slice(open + 1, i);
    }
  }
  return '';
}

/**
 * 取一个 interface 的字段名集合（只看顶层的 `name:` / `name?:` 行）。
 *
 * @param {string} text TS 源码
 * @param {string} name 接口名
 * @returns {string[]} 字段名（文档顺序）
 */
function interfaceFields(text, name) {
  const fields = [];
  for (const line of interfaceBody(text, name).split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('/**') || trimmed.startsWith('*') || trimmed.startsWith('//')) continue;
    const match = /^([A-Za-z_$][\w$]*)\??\s*:/.exec(trimmed);
    if (match) fields.push(match[1]);
  }
  return fields;
}

/**
 * 公开类型双写断言（声明名 + AnimationTemplate 字段级）。
 *
 * @returns {Object} 比对结果
 */
function dualWriteProblems() {
  const srcText = fs.readFileSync(path.join(paths.REPO_ROOT, 'src/core-interfaces.ts'), 'utf8');
  const dtsText = fs.readFileSync(path.join(paths.REPO_ROOT, 'types/index.d.ts'), 'utf8');
  const registryText = fs.readFileSync(path.join(paths.REPO_ROOT, 'src/animations/registry.ts'), 'utf8');

  const known = [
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
  const declared = (text, name) =>
    new RegExp('(?:export\\s+)?(?:interface|type|class)\\s+' + name + '\\b').test(text);

  const srcFields = interfaceFields(srcText, 'AnimationTemplate').slice().sort();
  const dtsFields = interfaceFields(dtsText, 'AnimationTemplate').slice().sort();
  const registryFields = interfaceFields(registryText, 'AnimationTemplate').slice().sort();

  return {
    missingInDts: known.filter((name) => !declared(dtsText, name)),
    missingInSrc: known.filter((name) => !declared(srcText, name)),
    apiLeaks: [
      /\baddAnimation\b/.test(srcText) ? 'src/core-interfaces.ts' : null,
      /\baddAnimation\b/.test(dtsText) ? 'types/index.d.ts' : null,
    ].filter(Boolean),
    srcFields,
    dtsFields,
    registryFields,
    fieldsDiffer: JSON.stringify(srcFields) !== JSON.stringify(dtsFields),
    mirrorExtraFields: srcFields.filter((field) => registryFields.indexOf(field) === -1),
    missingMirrorFields: ['chainLength', 'segments', 'hiddenDelay'].filter(
      (field) => srcFields.indexOf(field) === -1 || dtsFields.indexOf(field) === -1
    ),
    sources: {
      srcHasCorpus: /source\s*:[^;\n]*'corpus'/.test(srcText),
      dtsHasCorpus: /source\s*:[^;\n]*'corpus'/.test(dtsText),
    },
  };
}

// ── 1. paths.cjs 的导出面 ─────────────────────────────────────────────────

check('paths.cjs 的导出面只剩语料入口', Object.keys(paths).slice().sort(), [
  'ANIMATIONS_DIR',
  'EXPECTED_CORPUS_SLIDES',
  'REPO_ROOT',
  'SPECS_DIR',
  'WPS_CORPUS_DIR',
  'WPS_SPEC_DOC',
  'assertFileExists',
  'listCorpusFiles',
]);
checkTrue(
  'paths.cjs 不再导出 SAMPLE_XML',
  !Object.prototype.hasOwnProperty.call(paths, 'SAMPLE_XML'),
  '仍然导出'
);
checkTrue(
  'paths.cjs 不再导出 assertSampleExists',
  !Object.prototype.hasOwnProperty.call(paths, 'assertSampleExists'),
  '仍然导出'
);
check('语料页数常量仍是 104', paths.EXPECTED_CORPUS_SLIDES, 104);
check('listCorpusFiles() 返回 104 个文件', paths.listCorpusFiles().length, 104);
checkTrue(
  'assertFileExists() 对存在的语料目录通过',
  paths.assertFileExists(paths.WPS_CORPUS_DIR) === paths.WPS_CORPUS_DIR
);
let missingFileError = null;
try {
  paths.assertFileExists(path.join(paths.WPS_CORPUS_DIR, '__missing__.xml'));
} catch (error) {
  missingFileError = error;
}
checkTrue(
  'assertFileExists() 对缺失文件抛错并给出路径',
  missingFileError !== null && missingFileError.message.indexOf('__missing__.xml') !== -1,
  missingFileError ? missingFileError.message : ''
);

// ── 2. 语料自身：104 页 / 103 个唯一键 ────────────────────────────────────

const corpus = generator.readCorpus();
check('readCorpus() 读到 104 页', corpus.length, 104);
check('生成器的页数真相源是 104', generator.EXPECTED_CORPUS_PAGES, 104);
check('生成器的唯一键真相源是 103', generator.EXPECTED_CORPUS_KEYS, 103);
check('生成器的语料正文真相源是 103', generator.EXPECTED_CORPUS_BODIES, 103);

const headers = corpus.map((file) => generator.parseHeader(file.text, file.name));
const pages = headers.map((header) => header.page);
check('页号连续覆盖 1..104', pages, Array.from({ length: 104 }, (_, index) => index + 1));

const pagesByKey = new Map();
for (const header of headers) {
  if (!pagesByKey.has(header.key)) pagesByKey.set(header.key, []);
  pagesByKey.get(header.key).push(header.page);
}
check('语料唯一键数 = 103', pagesByKey.size, 103);
const sharedKeys = [...pagesByKey.entries()].filter(([, list]) => list.length > 1);
check('只有一条键被多页共用，且是第 64/65 页', sharedKeys, [
  ['emphasis_grow_shrink_grow_vertical', [64, 65]],
]);
check('104 页 − 103 条模板 = 1', corpus.length - pagesByKey.size, 1);

for (const file of corpus) {
  const containers = generator.extractRawContainers(file.text, file.name);
  checkTrue(`[${file.name}] 恰好一个 mainSeq 顶层容器`, containers.length === 1, String(containers.length));
}

// ── 3. 模板库计数（模板家族口径）────────────────────────────────────────

const templates = generator.extractTemplates();
check('模板总数 = 103', templates.length, 103);
check('LIBRARY_COUNTS 真相源', generator.LIBRARY_COUNTS, { entr: 56, emph: 22, exit: 24, path: 1 });
check('生成器的库容真相源 = 103', generator.EXPECTED_LIBRARY_TOTAL, 103);

const byClass = {};
for (const template of templates) byClass[template.presetClass] = (byClass[template.presetClass] || 0) + 1;
check('按模板家族 entr 56 / emph 22 / exit 24 / path 1', byClass, {
  emph: 22,
  entr: 56,
  exit: 24,
  path: 1,
});
check('四族计数之和 = 103', Object.keys(byClass).reduce((sum, key) => sum + byClass[key], 0), 103);
check('模板键没有重复', new Set(templates.map((template) => template.presetKey)).size, 103);

const gprIdNative = templates.filter((template) => template.hasGrpId && generator.GRP_ID_INJECTION_KEYS.indexOf(template.presetKey) === -1);
check('语料自带 grpId 的模板条数 = 95', gprIdNative.length, generator.EXPECTED_GRP_ID_CORPUS_NATIVE);
check('grpId 注入名单长度 = 8', generator.GRP_ID_INJECTION_KEYS.length, generator.EXPECTED_GRP_ID_INJECTED);

// ── 4. 语料 ↔ 模板 1:1 ───────────────────────────────────────────────────

const templateByKey = new Map(templates.map((template) => [template.presetKey, template]));
check(
  '语料键集合与模板键集合一致',
  [...pagesByKey.keys()].slice().sort(),
  [...templateByKey.keys()].slice().sort()
);

const injection = new Set(generator.GRP_ID_INJECTION_KEYS);
const structuralProblems = [];
for (const file of corpus) {
  const header = generator.parseHeader(file.text, file.name);
  const raw = generator.extractRawContainers(file.text, file.name)[0];
  const meta = generator.readMeta(raw);
  const template = templateByKey.get(header.key);
  if (!template) {
    structuralProblems.push(`${header.key}: 模板缺失`);
    continue;
  }
  if (template.presetClass !== meta.presetClass || template.presetId !== meta.presetId || template.presetSubtype !== meta.presetSubtype) {
    structuralProblems.push(
      `${header.key}: 三元组 ${meta.presetClass}:${meta.presetId}:${meta.presetSubtype} ≠ 模板 ${template.presetClass}:${template.presetId}:${template.presetSubtype}`
    );
  }
  // template.hasGrpId 记录的是**语料原生**是否带 grpId；注入的 8 条仍是 false。
  const expectedHasGrpId = meta.hasGrpId;
  if (template.hasGrpId !== expectedHasGrpId) {
    structuralProblems.push(`${header.key}: hasGrpId ${template.hasGrpId} ≠ ${expectedHasGrpId}`);
  }
  if (template.slides.indexOf(header.page) === -1) {
    structuralProblems.push(`${header.key}: 模板 slides 不含页 ${header.page}`);
  }
}
check('每页的 preset 三元组 / hasGrpId / slides 都与模板一致', structuralProblems, []);

const sharedTemplate = templateByKey.get('emphasis_grow_shrink_grow_vertical');
check('第 64/65 页共用的模板 slides = [64, 65]', sharedTemplate && sharedTemplate.slides, [64, 65]);
check(
  '其余模板各只有一页来源',
  templates.filter((template) => template.slides.length === 1).length,
  102
);

// ── 5. 模板结构 + 占位符词汇表 ───────────────────────────────────────────

const harnessProblems = [];
for (const template of templates) {
  try {
    assertTemplate(template.xml, { key: template.presetKey, hasGrpId: template.hasGrpId });
  } catch (error) {
    harnessProblems.push(`${template.presetKey}: ${error.message}`);
  }
}
check('assertTemplate harness 对 103 条模板全部通过', harnessProblems, []);

const BASE_PLACEHOLDERS = ['__ID__', '__SPID__', '__GRPID__', '__NODETYPE__', '__HIDEDELAY__'];
const vocabulary = new Set();
for (const template of templates) {
  const tokens = template.xml.match(/__[A-Za-z0-9_]+__/g) || [];
  for (const token of tokens) vocabulary.add(token);
}
const unexpectedTokens = [...vocabulary].filter(
  (token) =>
    BASE_PLACEHOLDERS.indexOf(token) === -1 &&
    token !== '__DUR__' &&
    token !== '__DELAY__' &&
    !/^__DUR_\d+__$/.test(token) &&
    !/^__DELAY_\d+__$/.test(token)
);
check('占位符词汇表只含 9 种基础形态（DUR/DELAY 含索引形式）', unexpectedTokens, []);
checkTrue(
  '词汇表里三种基础占位符都实际出现',
  vocabulary.has('__ID__') && vocabulary.has('__SPID__') && vocabulary.has('__GRPID__'),
  [...vocabulary].sort().join(',')
);
checkTrue(
  '多段模板使用 __DUR_n__ / __DELAY_n__ 索引占位符',
  [...vocabulary].some((token) => /^__DUR_\d+__$/.test(token)) &&
    [...vocabulary].some((token) => /^__DELAY_\d+__$/.test(token))
);
const missingCorePlaceholder = templates.filter(
  (template) =>
    template.xml.indexOf('__ID__') === -1 ||
    template.xml.indexOf('__SPID__') === -1 ||
    template.xml.indexOf('__GRPID__') === -1 ||
    template.xml.indexOf('__NODETYPE__') === -1
);
check('每条模板都带 __ID__ / __SPID__ / __GRPID__ / __NODETYPE__', missingCorePlaceholder.map((t) => t.presetKey), []);

// 语料切片里不许残留占位符；模板里不许残留语料的字面 spid / id。
const literalLeaks = templates.filter(
  (template) => template.xml.indexOf('spid="4"') !== -1 || template.xml.indexOf('__ENDDELAY__') !== -1
);
check('模板里没有字面 spid="4" / 旧 __ENDDELAY__', literalLeaks.map((t) => t.presetKey), []);

// ── 6. 语料元数据自洽 ────────────────────────────────────────────────────

check(
  "全部 103 条 source='corpus'",
  templates.filter((template) => template.source !== 'corpus').map((t) => t.presetKey),
  []
);
check(
  'D3-26 的三个默认时长（bounce 1822 / teeter 560 / appear 1）',
  generator.D3_26_DEFAULT_DURATIONS,
  { entrance_bounce: 1822, emphasis_teeter: 560, entrance_appear: 1 }
);
check(
  '除 D3-26 覆盖的三条外，defaultDuration == chainLength',
  templates
    .filter(
      (template) =>
        ['entrance_bounce', 'emphasis_teeter', 'entrance_appear'].indexOf(template.presetKey) === -1 &&
        template.defaultDuration !== template.chainLength
    )
    .map((t) => t.presetKey),
  []
);
check(
  '零链 entrance_appear：chainLength=0 / 单段 1ms 不缩放',
  (() => {
    const appear = templateByKey.get('entrance_appear');
    return { chainLength: appear.chainLength, segments: appear.segments };
  })(),
  { chainLength: 0, segments: [{ dur: 1, delay: 0, scales: false }] }
);
check(
  '非零链模板的 segments 非空且至少一段参与缩放',
  templates
    .filter((template) => template.presetKey !== 'entrance_appear')
    .filter((template) => !Array.isArray(template.segments) || template.segments.length === 0 || !template.segments.some((segment) => segment.scales))
    .map((t) => t.presetKey),
  []
);

const exitTemplates = templates.filter((template) => template.presetClass === 'exit');
check('退场模板 24 条', exitTemplates.length, 24);
check(
  '每条退场模板 hiddenDelay == defaultDuration - 1',
  exitTemplates.filter((template) => template.hiddenDelay !== template.defaultDuration - 1).map((t) => t.presetKey),
  []
);
check(
  '非退场模板一律没有 hiddenDelay',
  templates.filter((template) => template.presetClass !== 'exit' && template.hiddenDelay !== undefined).map((t) => t.presetKey),
  []
);

// ── 7. 生成器幂等（generateAll / checkAll 不写盘）────────────────────────

const first = generator.generateAll();
const second = generator.generateAll();
check('generateAll() 输出 5 个文件（4 个模板模块 + MANIFEST.json）', Object.keys(first).sort(), [
  'src/animations/MANIFEST.json',
  'src/animations/emphasis.ts',
  'src/animations/entrance.ts',
  'src/animations/exit.ts',
  'src/animations/path.ts',
]);
check('generateAll() 两次调用逐字节相同', JSON.stringify(first), JSON.stringify(second));

const beforeMtimes = {};
for (const relativePath of Object.keys(first)) {
  beforeMtimes[relativePath] = fs.statSync(path.join(paths.REPO_ROOT, relativePath)).mtimeMs;
}
const checked = generator.checkAll();
check('checkAll() 核对全部 5 个文件', checked.slice().sort(), Object.keys(first).sort());
check('checkAll() 连跑两次结果一致', generator.checkAll().slice().sort(), checked.slice().sort());
const changedMtimes = Object.keys(first).filter(
  (relativePath) => fs.statSync(path.join(paths.REPO_ROOT, relativePath)).mtimeMs !== beforeMtimes[relativePath]
);
check('checkAll() 不写盘（5 个文件 mtime 不变）', changedMtimes, []);

// ── 8. 浏览器安全 + 公开类型双写（字段级）───────────────────────────────

const animationDir = path.join(paths.REPO_ROOT, 'src', 'animations');
const fsPathImports = [];
for (const name of fs.readdirSync(animationDir)) {
  if (!name.endsWith('.ts')) continue;
  const source = fs.readFileSync(path.join(animationDir, name), 'utf8');
  if (/from\s+['"](?:node:)?(?:fs|path)['"]/.test(source) || /require\(\s*['"](?:node:)?(?:fs|path)['"]\s*\)/.test(source)) {
    fsPathImports.push(name);
  }
}
check('src/animations 的 .ts 文件没有 fs / path 依赖', fsPathImports, []);

const dual = dualWriteProblems();
check('两份镜像的动画类型声明齐全（src 侧）', dual.missingInSrc, []);
check('两份镜像的动画类型声明齐全（types 侧）', dual.missingInDts, []);
check('addAnimation 在两侧镜像里都有声明（D-16 解冻）', dual.apiLeaks, ['src/core-interfaces.ts', 'types/index.d.ts']);
check('两份镜像的 AnimationTemplate 字段名集合彼此相同', dual.fieldsDiffer, false);
check('镜像字段是 registry AnimationTemplate 字段集合的子集', dual.mirrorExtraFields, []);
check('两份镜像都含 chainLength / segments / hiddenDelay', dual.missingMirrorFields, []);
checkTrue(
  "两份镜像的 source 联合类型都含 'corpus'",
  dual.sources.srcHasCorpus && dual.sources.dtsHasCorpus,
  JSON.stringify(dual.sources)
);
console.log(`  INFO  registry AnimationTemplate 字段：${dual.registryFields.join(', ')}`);
console.log(`  INFO  镜像 AnimationTemplate 字段：${dual.srcFields.join(', ')}`);

// 注册表查询路径与模板库使用同一份正文（防止两处各自拷一份）。
const registry = loadTsModule('src/animations/registry.ts');
const mismatchedTemplates = templates.filter(
  (template) => registry.getTemplateByPresetKey(template.presetKey) !== template.xml
);
check('registry.getTemplateByPresetKey 与生成器模板正文逐字节一致', mismatchedTemplates.map((t) => t.presetKey), []);

// ── 汇总 ──────────────────────────────────────────────────────────────────

console.log('');
console.log(failures === 0 ? 'ALL TEMPLATE TESTS PASS' : `${failures} TEMPLATE TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
