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

const MANIFEST = path.join(paths.ANIMATIONS_DIR, 'MANIFEST.json');
const OUTPUT = path.join(paths.SPECS_DIR, 'KEY-MAPPING.md');

// 统一错误前缀（D-06）：比较器的全部错误站点用同一句式，上层工具可按前缀解析。
const ERROR_PREFIX = 'ERROR: compare-wps-corpus.cjs() error: ';

// 104 页 vs 103 键：差值必须恰好来自一个共享键（页 64/65 共用同一条模板）。
const EXPECTED_SHARED_KEY_COUNT = 1;
const EXPECTED_SHARED_KEY = 'emphasis_grow_shrink_grow_vertical';
const EXPECTED_SHARED_PAGES = [64, 65];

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
      '\n',
  );
  if (problems.length) {
    process.stderr.write(ERROR_PREFIX + problems.length + ' corpus/spec disagreement(s):\n  ' + problems.join('\n  ') + '\n');
    process.exit(1);
  }
  if (mappingProblems.length) {
    process.stderr.write(ERROR_PREFIX + mappingProblems.length + ' generated-file disagreement(s):\n  ' + mappingProblems.join('\n  ') + '\n');
    process.exit(1);
  }
  process.stdout.write('OK' + (checkOnly ? ' (check only, nothing written)' : ' -> ' + OUTPUT) + '\n');
}

main();
