/**
 * scripts/compare-wps-corpus.cjs —— 语料（104 页 XML）与规格文档、生成器产物的三方自检。
 *
 * 用法：node scripts/compare-wps-corpus.cjs [--check]
 *
 * 读取：
 *   - specs/wps-office-animation/动画XML配置/*.xml   （语料，每页一份 p:timing）
 *   - specs/wps-office-animation/WPS与Office动画映射说明.md （第 5 节 104 行表）
 *   - src/animations/MANIFEST.json                  （生成器产物，与四张模板表同源）
 *
 * 产出：specs/wps-office-animation/KEY-MAPPING.md（生成物，勿手改）。
 * --check 只比对不写盘：既比对语料/规格/MANIFEST 三方，也把已入库的
 * KEY-MAPPING.md 与内存里重建出来的正文逐字节比对，发现不一致时以非零码退出。
 *
 * 约定：语料是唯一权威。文档第 5 节表必须与语料逐条一致，MANIFEST.json 里的
 * 103 条模板必须与语料一一对应（实例键 + 三元组都要对上）。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const paths = require('./paths.cjs');
// 生成器是 8 键注入清单的唯一真相源（IN-05）：比较器只引用它的导出，不复制清单。
const generator = require('./gen-animation-templates.cjs');

const MANIFEST = path.join(paths.ANIMATIONS_DIR, 'MANIFEST.json');
const OUTPUT = path.join(paths.SPECS_DIR, 'KEY-MAPPING.md');

// 统一错误前缀（D-06）：比较器的全部错误站点用同一句式，上层工具可按前缀解析。
const ERROR_PREFIX = 'ERROR: compare-wps-corpus.cjs() error: ';

// 104 页 vs 103 键：差值必须恰好来自一个共享键（页 64/65 共用同一条模板）。
const EXPECTED_SHARED_KEY_COUNT = 1;
const EXPECTED_SHARED_KEY = 'emphasis_grow_shrink_grow_vertical';
const EXPECTED_SHARED_PAGES = [64, 65];

// 库内模板表：presetClass → 模板模块文件名（只读，不写盘）。
const LIBRARY_FILES = { emph: 'emphasis.ts', entr: 'entrance.ts', exit: 'exit.ts', path: 'path.ts' };

// 8 键注入清单：唯一真相源在生成器的导出面，这里只引用、不复制。
// 形状不对就 fail closed —— 比较器宁可拒绝运行，也不自造一份清单。
const INJECTION_KEYS = generator.GRP_ID_INJECTION_KEYS;
if (!Array.isArray(INJECTION_KEYS) || INJECTION_KEYS.length !== 8) {
  throw new Error(
    ERROR_PREFIX + 'GRP_ID_INJECTION_KEYS is not an 8-key array exported by gen-animation-templates.cjs'
  );
}

/**
 * 读规格文档第 5 节表。
 *
 * @returns {{page:number,key:string,triplet:string,duration:string,xml:string}[]}
 */
function readSpecRows() {
  const text = fs.readFileSync(paths.WPS_SPEC_DOC, 'utf8').replace(/\r/g, '');
  const start = text.indexOf('## 5.');
  const end = text.indexOf('\n## 6.', start === -1 ? 0 : start);
  if (start === -1) throw new Error(ERROR_PREFIX + 'section 5 not found in ' + paths.WPS_SPEC_DOC);
  const section = text.slice(start, end === -1 ? text.length : end);
  const rows = [];
  for (const line of section.split('\n')) {
    if (!/^\|\s*\d+\s*\|/.test(line)) continue;
    const cells = line.split('|').map(cell => cell.trim());
    if (cells.length < 12) continue;
    const triplet = cells[9].match(/(\d+)\s*\/\s*(\w+)\s*\/\s*(\d+)/);
    if (!triplet) continue;
    rows.push({
      page: Number(cells[1]),
      key: cells[2],
      triplet: triplet[2] + ':' + triplet[1] + ':' + triplet[3],
      duration: cells[8],
      xml: String(cells[11] || '').replace(/`/g, ''),
    });
  }
  return rows;
}

/**
 * 读一份语料 XML 的注释头。
 *
 * @param {string} file 绝对路径
 * @returns {object} { page, key, presetKey, duration, delay, file }
 */
function readCorpusFile(file) {
  const text = fs.readFileSync(file, 'utf8');
  const headEnd = text.indexOf('<p:timing');
  const head = headEnd === -1 ? text : text.slice(0, headEnd);
  const grab = (re, label) => {
    const m = head.match(re);
    if (!m) throw new Error(ERROR_PREFIX + label + ' missing from corpus header: ' + path.basename(file));
    return m;
  };
  const page = Number(grab(/页码:\s*(\d+)/, 'page')[1]);
  const key = grab(/动画键:\s*(\S+)/, 'animation key')[1];
  const triplet = grab(
    /presetID=(\d+)\s+presetClass=(\w+)\s+presetSubtype=(\d+)/,
    'preset triplet',
  );
  const duration = grab(/时长:\s*([^|]*)\|/, 'duration')[1].trim();
  const delay = grab(/延时:\s*([^|]*)\|/, 'delay')[1].trim();
  const behaviours = grab(/行为节点:\s*([^>]*?)-->/, 'behaviour nodes')[1].trim();
  return {
    page: page,
    key: key,
    triplet: triplet[2] + ':' + triplet[1] + ':' + triplet[3],
    duration: duration,
    delay: delay,
    behaviours: behaviours,
    file: path.basename(file),
  };
}

/**
 * 把一页 XML 正文规约成「占位符化」形态，用于数出真正互不相同的模板体。
 *
 * @param {string} file 语料文件绝对路径
 * @returns {string} 规约后的正文
 */
function normaliseBody(file) {
  const text = fs.readFileSync(file, 'utf8');
  const start = text.indexOf('<p:timing');
  return text
    .slice(start === -1 ? 0 : start)
    .replace(/id="(\d+)"/g, 'id="__ID__"')
    .replace(/grpId="(\d+)"/g, 'grpId="__GRPID__"')
    .replace(/spid="(\d+)"/g, 'spid="__SPID__"')
    .replace(/dur="(\d+)"/g, 'dur="__DUR__"')
    .replace(/delay="(\d+)"/g, 'delay="__DELAY__"');
}

/** 读生成器产出的模板清单（实例键 → 三元组）。 */
function readManifest() {
  const manifest = JSON.parse(fs.readFileSync(MANIFEST, 'utf8'));
  const byKey = new Map();
  for (const template of manifest.templates) byKey.set(template.key, template);
  return { total: manifest.templates.length, byKey };
}

/**
 * 按 presetClass 计数。
 *
 * @param {string[]} triplets 形如 'entr:2:4'
 * @returns {Record<string, number>}
 */
function countByClass(triplets) {
  const counts = {};
  for (const triplet of triplets) {
    const cls = triplet.split(':')[0];
    counts[cls] = (counts[cls] || 0) + 1;
  }
  return counts;
}

/**
 * 找出两段文本第一处不同的行号（1 起算）。
 *
 * @param {string} current 已入库的文本
 * @param {string} expected 重建出来的文本
 * @returns {number} 行号；两段文本相同时返回 0
 */
function firstDifferingLine(current, expected) {
  const a = current.split('\n');
  const b = expected.split('\n');
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i++) {
    if (a[i] !== b[i]) {
      return i + 1;
    }
  }
  return 0;
}


/**
 * 读四张模板表里已入库的模板正文（只读）。
 *
 * 模块形状由 scripts/gen-animation-templates.cjs 的发射器固定：每条记录以两空格
 * 缩进的 `'<key>': {` 开头，`xml:` 单独一行，正文是下一行的单引号字符串字面量，
 * 正文里没有反斜杠转义 —— 读不出这个形状就 fail closed，而不是猜。
 *
 * @returns {Map<string,string>} 键 → 模板正文
 */
function readLibraryBodies() {
  const bodies = new Map();
  for (const name of Object.values(LIBRARY_FILES)) {
    const lines = fs.readFileSync(path.join(paths.ANIMATIONS_DIR, name), 'utf8').split('\n');
    let currentKey = null;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const keyMatch = line.match(/^  '([^']+)': \{/);
      if (keyMatch) {
        currentKey = keyMatch[1];
        continue;
      }
      if (line !== '    xml:') continue;
      const literal = lines[i + 1] === undefined ? '' : lines[i + 1];
      const bodyMatch = literal.match(/^      '([^']*)',\s*$/);
      if (!bodyMatch || bodyMatch[1].indexOf('\\') !== -1) {
        throw new Error(
          ERROR_PREFIX + 'escaped XML literal is not supported in ' + name +
            ' (template ' + (currentKey === null ? '?' : currentKey) + ')'
        );
      }
      if (currentKey === null) {
        throw new Error(ERROR_PREFIX + 'template body without a key in ' + name);
      }
      if (bodies.has(currentKey)) {
        throw new Error(ERROR_PREFIX + 'duplicate template key ' + currentKey + ' in ' + name);
      }
      bodies.set(currentKey, bodyMatch[1]);
      currentKey = null;
    }
  }
  return bodies;
}

/**
 * 取一页语料的模板切片，并按生成器同一套规则规约成占位符化形态。
 *
 * 规约规则不复制第二套：容器切分用 generator.extractRawContainers()，
 * 占位符化用 generator.placeholderize()。
 *
 * @param {string} file 语料文件绝对路径
 * @returns {string} 规约后的切片
 */
function normaliseCorpusSlice(file) {
  const text = fs.readFileSync(file, 'utf8');
  const name = path.basename(file);
  const pageMatch = text.match(/页码:\s*(\d+)/);
  const page = pageMatch ? pageMatch[1] : '?';
  const containers = generator.extractRawContainers(text, name);
  if (containers.length !== 1) {
    throw new Error(ERROR_PREFIX + 'page ' + page + ' must hold exactly one template container');
  }
  return generator.placeholderize(containers[0].replace(/\s+\/>/g, '/>'));
}

/**
 * 比一条已入库模板体与一页语料切片（GAP-1 / T21 的逐键闸门）。
 *
 * 语料是唯一权威：MANIFEST 的 hasGrpId 不被信任，而是从切片重新推导后比对。
 * 库侧只允许剥离注入的那一个 grpId 占位符，其余必须逐字节相同 —— 再套一套
 * 与语料侧对称的归一化就会把真实差异抹平（T-02-48）。
 *
 * @param {object} template MANIFEST 记录
 * @param {string} body 库内模板正文
 * @param {string} slice 语料切片（占位符化后）
 * @param {number} [page] 该切片对应的页码（报错用）
 * @returns {string[]} 问题文案；空数组表示一致
 */
function compareTemplateBody(template, body, slice, page) {
  const problems = [];
  const key = template.key;
  const pageLabel = page === undefined ? template.slides[0] : page;
  const derivedHasGrpId = slice.indexOf('grpId="__GRPID__"') !== -1;
  if (template.hasGrpId !== derivedHasGrpId) {
    problems.push(
      key + ' (page ' + pageLabel + '): MANIFEST hasGrpId ' + template.hasGrpId +
        ' vs corpus ' + derivedHasGrpId
    );
  }
  const injected = INJECTION_KEYS.indexOf(key) !== -1;
  if (template.hasGrpId === injected) {
    problems.push(
      key + ' (page ' + pageLabel + '): hasGrpId ' + template.hasGrpId +
        ' contradicts the injection list'
    );
  }
  if (injected) {
    if (slice.indexOf('grpId=') !== -1) {
      problems.push('corpus slice for ' + key + ' already carries grpId (injection list is stale)');
    }
    const grpIdCount = body.split('grpId=').length - 1;
    if (grpIdCount !== 1) {
      problems.push(
        key + ' (page ' + pageLabel + '): template body carries ' + grpIdCount +
          ' grpId attribute(s) (expected exactly 1)'
      );
    }
    const inner = body.match(/<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/);
    if (!inner || inner[0].indexOf('grpId="__GRPID__"') === -1) {
      problems.push(key + ' (page ' + pageLabel + '): grpId="__GRPID__" is not on the inner p:cTn');
    }
    const stripped = body.replace(' grpId="__GRPID__"', '');
    if (stripped !== slice) {
      problems.push(
        key + ' (page ' + pageLabel + '): body differs from the corpus slice outside the injected grpId'
      );
    }
  } else if (body !== slice) {
    problems.push(key + ' (page ' + pageLabel + '): template body differs from the corpus slice');
  }
  return problems;
}

function main() {
  const checkOnly = process.argv.includes('--check');
  const specRows = readSpecRows();
  const corpusFiles = paths.listCorpusFiles();
  const instances = corpusFiles.map(readCorpusFile);
  const manifest = readManifest();
  const problems = [];

  const uniqueKeys = new Set(instances.map(item => item.key));
  const uniqueBodies = new Set(corpusFiles.map(normaliseBody));
  const uniqueTriplets = new Set(instances.map(item => item.triplet));
  const classes = countByClass(instances.map(item => item.triplet));
  const bodyClass = new Map();
  for (const item of instances) {
    const body = normaliseBody(path.join(paths.WPS_CORPUS_DIR, item.file));
    if (!bodyClass.has(body)) bodyClass.set(body, item.triplet.split(':')[0]);
  }
  const templatesByClass = countByClass([...bodyClass.values()]);
  // 生成器产物必须与语料一一对应：每个实例键在 MANIFEST.json 里都有条目，
  // 且三元组与语料注释头一致；MANIFEST 里也不许有语料外的键。
  for (const instance of instances) {
    const template = manifest.byKey.get(instance.key);
    if (!template) {
      problems.push('MANIFEST.json is missing ' + instance.key + ' (page ' + instance.page + ')');
      continue;
    }
    const triplet = template.presetClass + ':' + template.presetId + ':' + template.presetSubtype;
    if (triplet !== instance.triplet) {
      problems.push('page ' + instance.page + ': MANIFEST triplet ' + triplet + ' vs corpus ' + instance.triplet);
    }
  }
  for (const key of manifest.byKey.keys()) {
    if (!uniqueKeys.has(key)) problems.push('MANIFEST.json has ' + key + ' but the corpus does not');
  }
  if (manifest.total !== uniqueKeys.size) {
    problems.push('MANIFEST.json lists ' + manifest.total + ' templates (expected ' + uniqueKeys.size + ')');
  }

  // 硬闸门（不通过即退出 1）
  if (instances.length !== paths.EXPECTED_CORPUS_SLIDES) {
    problems.push('corpus holds ' + instances.length + ' pages (expected ' + paths.EXPECTED_CORPUS_SLIDES + ')');
  }
  if (uniqueKeys.size !== 103) problems.push('corpus holds ' + uniqueKeys.size + ' unique keys (expected 103)');
  if (uniqueTriplets.size !== 85) problems.push('corpus holds ' + uniqueTriplets.size + ' unique triplets (expected 85)');
  if (uniqueBodies.size !== 103) problems.push('corpus holds ' + uniqueBodies.size + ' distinct template bodies (expected 103)');
  const EXPECTED_CLASSES = { entr: 56, emph: 23, exit: 24, path: 1 };
  const sortedKeys = Object.keys(classes).sort().join(',');
  const expectedKeys = Object.keys(EXPECTED_CLASSES).sort().join(',');
  if (sortedKeys !== expectedKeys || expectedKeys.split(',').some(key => classes[key] !== EXPECTED_CLASSES[key])) {
    problems.push('class distribution drifted: ' + JSON.stringify(classes));
  }
  if (specRows.length !== instances.length) {
    problems.push('spec section 5 lists ' + specRows.length + ' rows (expected ' + instances.length + ')');
  }
  // 共享键断言：104 页与 103 键的差值必须恰好来自一个共享键，且共享键与共享页码
  // 都固定不变；否则 104 = 103 + 1 的关系失效，把漂移压进 problems[] 一并报出。
  const pagesByKey = new Map();
  for (const instance of instances) {
    if (!pagesByKey.has(instance.key)) pagesByKey.set(instance.key, []);
    pagesByKey.get(instance.key).push(instance.page);
  }
  const sharedKeys = [...pagesByKey.entries()].filter(entry => entry[1].length > 1);
  if (sharedKeys.length !== EXPECTED_SHARED_KEY_COUNT) {
    problems.push(
      'corpus key sharing drifted: expected ' + EXPECTED_SHARED_KEY_COUNT + ' shared key(s), found ' +
      sharedKeys.length + ' (' + sharedKeys.map(entry => entry[0] + ' -> pages ' + entry[1].join(',')).join('; ') + ')',
    );
  } else {
    const sharedKey = sharedKeys[0][0];
    const sharedPages = sharedKeys[0][1].slice().sort((a, b) => a - b);
    if (sharedKey !== EXPECTED_SHARED_KEY) {
      problems.push('corpus key sharing drifted: shared key is ' + sharedKey + ', expected ' + EXPECTED_SHARED_KEY);
    }
    if (sharedPages.join(',') !== EXPECTED_SHARED_PAGES.join(',')) {
      problems.push(
        'corpus key sharing drifted: shared key ' + sharedKey + ' covers pages ' + sharedPages.join(',') +
        ', expected ' + EXPECTED_SHARED_PAGES.join(','),
      );
    }
  }
  for (const instance of instances) {
    const spec = specRows.find(row => row.page === instance.page);
    if (!spec) {
      problems.push('no spec row for page ' + instance.page);
      continue;
    }
    if (spec.key !== instance.key) problems.push('page ' + instance.page + ': spec key ' + spec.key + ' vs corpus ' + instance.key);
    if (spec.triplet !== instance.triplet) problems.push('page ' + instance.page + ': spec triplet ' + spec.triplet + ' vs corpus ' + instance.triplet);
    if (spec.xml !== instance.file) problems.push('page ' + instance.page + ': spec file ' + spec.xml + ' vs corpus ' + instance.file);
    if (instance.key.indexOf('_' + instance.page) !== -1) problems.push('page ' + instance.page + ': key embeds a page number');
    if (instance.file.indexOf('slide' + String(instance.page).padStart(3, '0') + '_') !== 0) {
      problems.push('page ' + instance.page + ': file name does not start with slide' + String(instance.page).padStart(3, '0') + '_');
    }
  }


  // 逐键闸门（GAP-1 / T21）：库内已入库的模板体 ↔ 语料切片。
  // 期望计数全部由 manifest.total、slides 之和与 INJECTION_KEYS.length 推出，
  // 不在本文件里另抄一份数字（D-07）。
  const fileByPage = new Map();
  for (const file of paths.listCorpusFiles()) {
    const text = fs.readFileSync(file, 'utf8');
    const pageMatch = text.match(/页码:\s*(\d+)/);
    if (!pageMatch) {
      throw new Error(ERROR_PREFIX + 'corpus file without a page header: ' + path.basename(file));
    }
    fileByPage.set(Number(pageMatch[1]), file);
  }
  const bodies = readLibraryBodies();
  const libraryProblems = [];
  if (bodies.size !== manifest.total) {
    libraryProblems.push('library holds ' + bodies.size + ' template bodies (expected MANIFEST total)');
  }
  for (const key of manifest.byKey.keys()) {
    if (!bodies.has(key)) libraryProblems.push('library has no template body for ' + key);
  }
  for (const key of bodies.keys()) {
    if (!manifest.byKey.has(key)) {
      libraryProblems.push('library holds a template body MANIFEST does not list: ' + key);
    }
  }
  const slicesByPage = new Map();
  let comparisons = 0;
  let byteEqual = 0;
  let grpIdOnly = 0;
  let expectedSlices = 0;
  for (const template of manifest.byKey.values()) {
    const body = bodies.get(template.key);
    for (const page of template.slides) {
      expectedSlices += 1;
      const file = fileByPage.get(page);
      if (!file) {
        libraryProblems.push('no corpus file for page ' + page);
        continue;
      }
      const slice = normaliseCorpusSlice(file);
      slicesByPage.set(page, slice);
      comparisons += 1;
      for (const problem of compareTemplateBody(template, body, slice, page)) {
        libraryProblems.push(problem);
      }
      // 分类只依赖逐字节相等与注入清单；逐条判定在 compareTemplateBody 里，
      // 分类的完整性由下面的和式断言把住。
      if (body === slice) byteEqual += 1;
      else if (INJECTION_KEYS.indexOf(template.key) !== -1) grpIdOnly += 1;
    }
  }
  if (comparisons !== expectedSlices) {
    libraryProblems.push('compared ' + comparisons + ' slices (expected sum of MANIFEST slides)');
  }
  if (byteEqual + grpIdOnly !== comparisons) {
    libraryProblems.push(
      'compared ' + comparisons + ' slices but classified ' + (byteEqual + grpIdOnly) +
        ' (byte-equal + grpId-injection-only must cover every slice)'
    );
  }
  if (grpIdOnly !== INJECTION_KEYS.length) {
    libraryProblems.push(
      'grpId-injection-only count is ' + grpIdOnly + ' (expected the injection list length)'
    );
  }

  const lines = [];
  lines.push('# 103 键 ↔ 104 实例 对照表');
  lines.push('');
  lines.push('> 生成物，勿手改：' + '\x60node scripts/compare-wps-corpus.cjs\x60' + ' 依据语料与规格文档重建。');
  lines.push('');
  lines.push('## 统计');
  lines.push('');
  lines.push('| 项 | 值 |');
  lines.push('|---|---|');
  lines.push('| 实例页数 | ' + instances.length + ' |');
  lines.push('| 唯一动画键 | ' + uniqueKeys.size + '（第 64/65 页共用 ' + '\x60emphasis_grow_shrink_grow_vertical\x60' + '） |');
  lines.push('| 唯一 preset 三元组 | ' + uniqueTriplets.size + ' |');
  lines.push('| 唯一模板体（占位符化后） | ' + uniqueBodies.size + ' |');
  lines.push('| 按 presetClass | entr ' + classes.entr + ' / emph ' + classes.emph + ' / exit ' + classes.exit + ' / path ' + classes.path + ' |');
  lines.push('| 生成器模板数 | ' + manifest.total + '（MANIFEST.json，与语料一一对应） |');
  lines.push('| 规格文档行数 | ' + specRows.length + ' |');
  lines.push('');
  lines.push('## 逐条');
  lines.push('');
  lines.push('| 页码 | 动画键 | 三元组 | 时长 | 延时 | 行为节点 | XML |');
  lines.push('|---|---|---|---|---|---|---|');
  for (const instance of instances) {
    const row = [
      String(instance.page),
      '\x60' + instance.key + '\x60',
      '\x60' + instance.triplet + '\x60',
      instance.duration,
      instance.delay,
      instance.behaviours,
      '\x60' + instance.file + '\x60',
    ];
    lines.push('| ' + row.join(' | ') + ' |');
  }
  const report = lines.join('\n') + '\n';

  // KEY-MAPPING.md 是受跟踪的生成物：--check 必须把它一起纳入比对，否则它可以在
  // 两次生成之间静默漂移（AC-11 / AC-68：它由本脚本的 --check 把关）。
  const mappingProblems = [];
  if (checkOnly) {
    if (!fs.existsSync(OUTPUT)) {
      mappingProblems.push('KEY-MAPPING.md is missing (run: node scripts/compare-wps-corpus.cjs)');
    } else {
      const onDisk = fs.readFileSync(OUTPUT, 'utf8');
      if (onDisk !== report) {
        mappingProblems.push(
          'KEY-MAPPING.md differs from the rebuilt report at line ' +
            firstDifferingLine(onDisk, report) +
            ' (run: node scripts/compare-wps-corpus.cjs)'
        );
      }
    }
  } else {
    fs.writeFileSync(OUTPUT, report, 'utf8');
  }
  process.stdout.write(
    'pages=' + instances.length +
      ' keys=' + uniqueKeys.size +
      ' bodies=' + uniqueBodies.size +
      ' triplets=' + uniqueTriplets.size +
      ' classes=' + JSON.stringify(classes) +
      ' templates=' + JSON.stringify(templatesByClass) +
      ' manifest=' + manifest.total +
      ' library-bodies=' + bodies.size +
      ' slices=' + comparisons +
      ' byte-equal=' + byteEqual +
      ' grpId-injection-only=' + grpIdOnly +
      '\n',
  );
  if (problems.length) {
    process.stderr.write(ERROR_PREFIX + problems.length + ' corpus/spec disagreement(s):\n  ' + problems.join('\n  ') + '\n');
    process.exit(1);
  }
  if (libraryProblems.length) {
    process.stderr.write(
      ERROR_PREFIX + libraryProblems.length + ' library/corpus body disagreement(s):\n  ' +
        libraryProblems.join('\n  ') + '\n'
    );
    process.exit(1);
  }
  if (mappingProblems.length) {
    process.stderr.write(ERROR_PREFIX + mappingProblems.length + ' generated-file disagreement(s):\n  ' + mappingProblems.join('\n  ') + '\n');
    process.exit(1);
  }
  process.stdout.write('OK' + (checkOnly ? ' (check only, nothing written)' : ' -> ' + OUTPUT) + '\n');
}

main();
