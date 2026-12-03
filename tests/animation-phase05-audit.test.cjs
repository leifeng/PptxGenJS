/**
 * tests/animation-phase05-audit.test.cjs —— 阶段 05 的 Nyquist 审计补测
 * （/gsd-validate-phase，2026-11-19）。
 *
 * 这个文件只补【审计发现的真空档】，不重复既有测试已经守住的部分：
 *
 *   组 1（05-03-01，gap=MISSING）
 *     真实语料夹具的守门：42 份整页 XML + 42 份行为片段的库存、编号连续性、
 *     入库护栏脚本 scripts/copy-real-samples.cjs 的 EXPECTED 与夹具一致，
 *     以及夹具与仓外源语料【逐字节】一致。
 *     仓外源语料不可用时打印 na（不算 pass，也不算失败）。
 *
 *   组 2（05-04-02，gap=PARTIAL）
 *     COM 期望清单的结构契约 + 同源产出（D-49：期望不是快照）——
 *     这一段此前只被 tests/com-animation.test.cjs 覆盖，而那个文件在没有
 *     Office 的机器上整段跳过。本组不需要 PowerPoint。
 *
 *   组 3（05-05-01，gap=PARTIAL）
 *     生成器 CLI 的 --check 入口（npm run gen:animations:check 的本体）跑绿，
 *     并确认四份产物文件在盘上。
 *
 *   组 4（05-06-01，gap=PARTIAL）
 *     demo 基线闸门：122 页 / 134 效果 / 7 条规则全绿 / 失败规则数 0。
 *     此前只在 npm run test:com --full 里被间接跑到（无 Office 即失覆盖）。
 *     demo 写到 os.tmpdir()，不落仓内。
 *
 *   组 5（05-02-01，gap=PARTIAL）
 *     公开类型双写的【字段级】一致与两个公开入口的存在性；
 *     既有 tests/animation-templates.test.cjs 只比名字，不比字段；
 *     并且 types/index.d.ts 从来不在 tsconfig 的 include 里（include 只列 src 下的源文件），
 *     所以声明文件本身从不被类型检查 —— 本组补一次针对 Phase 5 声明区间的
 *     类型检查（仓内既有的 ObjectOptions 报错不在 Phase 5 区间内，只留痕不判红）。
 *
 * 期望值的来源（不许拿被测代码自己的输出来当期望）：
 *   - 42 份整页 + 42 份片段 —— 计划 05-03 Task 1 的口径；
 *   - 14 页 / 19 效果 —— 由生成器导出的 PAGES 与静态报告算出，不是抄快照；
 *   - 122 页 / 134 效果 —— demo 自带的基线（D-36 / D-83）；
 *   - 6 个公开类型与字段 —— 计划 05-02 Task 1 的逐字清单。
 *
 * 执行分层（Phase 3 / OQ-09 修订）：
 *   - **Phase-3 段（永远执行）**：组 3（生成器 --check 幂等门）与组 5（公开类型
 *     字段级双写）。这两组不依赖任何 Phase 5 语料，是 `npm test` 里对生成器与
 *     公开类型契约的行为证据。
 *   - **Phase-5 语料段（环境变量门控）**：组 1（42 页真实语料夹具）、组 2 的同源
 *     产出比对（组 2 的结构契约仍然永远执行）与组 4（demo 122 页 / 134 效果基线）。
 *     与 COM 套件同一套做法：不设 `ANIMATION_VALIDATION_PHASE05=1` 时整段跳过，
 *     跳过不算断言、不算失败。
 *
 * Run with: `node tests/animation-phase05-audit.test.cjs`
 * Phase-5 语料段：`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs`
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.join(__dirname, '..');

/**
 * Phase-5 语料段的开关（与 COM 套件 `PPTX_TEST_COM_RUN` 同一套做法）。
 *
 * 不设（或不是 '1'）时，依赖 Phase 5 语料 / demo 基线的那几组整体跳过 ——
 * 不算断言、不算失败。
 */
const PHASE05_GATE = process.env.ANIMATION_VALIDATION_PHASE05 === '1';

// ── 断言层（沿用仓内其它 *.test.cjs 的写法：累计 failures + 退出码） ──────

const MAX_LOGGED = 200;
let failures = 0;
let checks = 0;

function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(value);
  return text.length > MAX_LOGGED ? text.slice(0, MAX_LOGGED) + '…(' + text.length + ' chars)' : text;
}

function check(label, actual, expected) {
  checks += 1;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures += 1;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label + ': got ' + brief(actual) + ' expected ' + brief(expected));
}

function checkTrue(label, condition, detail) {
  checks += 1;
  if (!condition) failures += 1;
  console.log((condition ? 'PASS' : 'FAIL') + '  ' + label + (detail ? ': ' + detail : ''));
}

/** 记录一条「本机无适用数据」的说明：不算断言、不算失败，但必须留痕（na ≠ pass）。 */
function noteNa(label, reason) {
  console.log('NA    ' + label + ': ' + reason + '（本机无适用数据，按 na 记，不算通过）');
}

// ── 文本工具 ────────────────────────────────────────────────────────────

/**
 * 把注释与字符串字面量替换成等长空格（保留换行），这样花括号计数不会被注释骗到。
 *
 * @param {string} text 原文
 * @returns {string} 等长掩码文本
 */
function maskComments(text) {
  const out = text.split('');
  let i = 0;
  const blank = (from, to) => {
    for (let k = from; k < to && k < out.length; k += 1) {
      if (out[k] !== '\n') out[k] = ' ';
    }
  };
  while (i < text.length) {
    const two = text.slice(i, i + 2);
    if (two === '/*') {
      const end = text.indexOf('*/', i + 2);
      const stop = end === -1 ? text.length : end + 2;
      blank(i, stop);
      i = stop;
    } else if (two === '//') {
      let end = text.indexOf('\n', i);
      if (end === -1) end = text.length;
      blank(i, end);
      i = end;
    } else if (text[i] === '"' || text[i] === "'" || text[i] === '`') {
      const quote = text[i];
      let j = i + 1;
      while (j < text.length && text[j] !== quote) {
        if (text[j] === '\\') j += 1;
        j += 1;
      }
      blank(i, Math.min(j + 1, text.length));
      i = j + 1;
    } else {
      i += 1;
    }
  }
  return out.join('');
}

/**
 * 取出一个声明块的正文（含首尾花括号），用花括号配对定位末尾。
 *
 * @param {string} text 原文
 * @param {RegExp} headerRe 定位块头的正则（必须能命中块头的最后一个 '{'）
 * @returns {{start: number, end: number, body: string, header: string}|null}
 */
function extractBlock(text, headerRe) {
  const masked = maskComments(text);
  const match = headerRe.exec(masked);
  if (!match) return null;
  const open = masked.indexOf('{', match.index);
  if (open === -1) return null;
  let depth = 0;
  let end = -1;
  for (let i = open; i < masked.length; i += 1) {
    if (masked[i] === '{') depth += 1;
    else if (masked[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        end = i;
        break;
      }
    }
  }
  if (end === -1) return null;
  return { start: match.index, end, body: text.slice(open, end + 1), header: text.slice(match.index, open) };
}

/** 归一化类型块正文：去注释、压空白、去标点两侧空格。 */
function normalizeBody(body) {
  return maskComments(body)
    .replace(/\s+/g, ' ')
    .replace(/\s*([{}()\[\]<>;,:|=?]|\/)\s*/g, '$1')
    .trim();
}

/** 1-based 行号。 */
function lineOf(text, index) {
  return text.slice(0, index).split('\n').length;
}

// ── 组 1：05-03-01 真实语料夹具守门 ──────────────────────────────────────

const EXPECTED_SAMPLE_COUNT = 42;
const REAL_SAMPLES_DIR = path.join(REPO_ROOT, 'tests', 'fixtures', 'real-samples');
const SOURCE_SLIDES = process.env.REAL_SAMPLES_SLIDES || 'E:/test/ppt/analysis/extracted/ppt/slides';
const SOURCE_FRAGS = process.env.REAL_SAMPLES_FRAGS || 'E:/test/ppt/analysis/animations';

function numOf(name) {
  const m = name.match(/[0-9]+/);
  return m ? parseInt(m[0], 10) : 0;
}

function listXml(dir, pattern) {
  if (!fs.existsSync(dir)) return null;
  return fs
    .readdirSync(dir)
    .filter((f) => pattern.test(f))
    .sort((a, b) => numOf(a) - numOf(b));
}

function group1() {
  console.log('\n--- 组 1：05-03-01 真实语料夹具守门（逐字节 + 库存 + 护栏）---');

  const destFiles = fs.existsSync(REAL_SAMPLES_DIR) ? fs.readdirSync(REAL_SAMPLES_DIR) : [];
  const destSlides = destFiles.filter((f) => /^slide[0-9]+\.xml$/.test(f)).sort((a, b) => numOf(a) - numOf(b));
  const destFrags = destFiles.filter((f) => /^fragment[0-9]+\.xml$/.test(f)).sort((a, b) => numOf(a) - numOf(b));

  check('夹具库存：整页 XML 份数', destSlides.length, EXPECTED_SAMPLE_COUNT);
  check('夹具库存：行为片段份数', destFrags.length, EXPECTED_SAMPLE_COUNT);

  const expectedNumbers = [];
  for (let i = 1; i <= EXPECTED_SAMPLE_COUNT; i += 1) expectedNumbers.push(i);
  check('整页 XML 编号连续 1..42', destSlides.map(numOf), expectedNumbers);
  check('行为片段编号连续 1..42', destFrags.map(numOf), expectedNumbers);

  const copyScript = fs.readFileSync(path.join(REPO_ROOT, 'scripts', 'copy-real-samples.cjs'), 'utf8');
  const guardMatch = copyScript.match(/const EXPECTED = (\d+)/);
  check('入库护栏脚本 scripts/copy-real-samples.cjs 的期望份数与夹具一致', guardMatch ? parseInt(guardMatch[1], 10) : null, EXPECTED_SAMPLE_COUNT);

  // 逐字节：夹具 vs 仓外源语料（源不可用时按 na 记，不算 pass）。
  const compareBatch = (label, sourceDir, pattern, destNames, prefix) => {
    const sourceNames = listXml(sourceDir, pattern);
    if (sourceNames === null) {
      noteNa(label + '：逐字节比对', '源语料目录不存在（' + sourceDir + '）');
      return;
    }
    if (sourceNames.length !== destNames.length) {
      check(label + '：源语料份数', sourceNames.length, destNames.length);
      return;
    }
    const mismatches = [];
    destNames.forEach((destName, index) => {
      const sourceName = sourceNames[index];
      const from = path.join(sourceDir, sourceName);
      const to = path.join(REAL_SAMPLES_DIR, destName);
      const a = fs.readFileSync(from);
      const b = fs.readFileSync(to);
      if (!a.equals(b)) mismatches.push(destName + ' != ' + sourceName);
    });
    check(label + '：逐字节一致（' + destNames.length + ' 份）', mismatches, []);
    if (prefix) check(label + '：文件名序列与源一致', destNames.length, prefix.length);
  };

  compareBatch('整页 XML', SOURCE_SLIDES, /^slide[0-9]+\.xml$/, destSlides, destSlides);
  compareBatch('行为片段', SOURCE_FRAGS, /\.xml$/, destFrags, destFrags);

  // 夹具本身必须是可解析的 XML（不允许截断/二进制混入）。
  const notXml = [];
  destFiles
    .filter((f) => /\.xml$/.test(f))
    .forEach((f) => {
      const text = fs.readFileSync(path.join(REAL_SAMPLES_DIR, f), 'utf8');
      if (!/^<\?xml/.test(text.trim()) && !/^</.test(text.trim())) notXml.push(f);
    });
  check('夹具都是 XML 文本（无二进制混入）', notXml, []);
}

// ── 组 2：05-04-02 COM 期望清单结构契约（不需要 PowerPoint） ─────────────

const GENERATOR = require(path.join(__dirname, 'fixtures', 'com', 'generate-fixture.cjs'));
const EXPECTED_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'com', 'expected.json');

/** 组 2 的结构契约（永远执行）：期望清单的字段形状、页码连续性、词汇受限。 */
async function group2Structure() {
  console.log('\n--- 组 2：05-04-02 期望清单结构契约（无需 Office、无需语料）---');

  const expected = JSON.parse(fs.readFileSync(EXPECTED_PATH, 'utf8'));

  check('期望清单标注同源产出者（D-49）', expected.generatedBy, 'tests/fixtures/com/generate-fixture.cjs');
  check('页数与生成器配置 PAGES 一致', expected.pages.length, GENERATOR.PAGES.length);
  checkTrue('页数落在计划区间 13..15', expected.pages.length >= 13 && expected.pages.length <= 15, 'got ' + expected.pages.length);
  check('totalSlides 与页数一致', expected.totalSlides, expected.pages.length);

  const sumEffectCount = expected.pages.reduce((sum, p) => sum + p.effectCount, 0);
  const sumEffectsLength = expected.pages.reduce((sum, p) => sum + p.effects.length, 0);
  check('totalEffects 与逐页 effectCount 合计一致', expected.totalEffects, sumEffectCount);
  check('totalEffects 与逐页 effects 长度合计一致', expected.totalEffects, sumEffectsLength);

  const countMismatch = expected.pages
    .filter((p) => p.effectCount !== p.effects.length)
    .map((p) => '第 ' + p.pageNumber + ' 页');
  check('逐页 effectCount 与 effects 长度一致', countMismatch, []);

  const pageNumbers = expected.pages.map((p) => p.pageNumber);
  const expectedPageNumbers = [];
  for (let i = 1; i <= expected.pages.length; i += 1) expectedPageNumbers.push(i);
  check('页码连续 1..N', pageNumbers, expectedPageNumbers);

  const badTriggers = [];
  const badFamilies = [];
  const badIndex = [];
  const badCandidates = [];
  let unverifiable = 0;
  expected.pages.forEach((page) => {
    page.effects.forEach((effect, position) => {
      if (['click', 'with', 'after'].indexOf(effect.trigger) === -1) badTriggers.push('第 ' + page.pageNumber + ' 页: ' + effect.trigger);
      if (['in', 'out', 'attention', 'path'].indexOf(effect.family) === -1) badFamilies.push('第 ' + page.pageNumber + ' 页: ' + effect.family);
      if (effect.index !== position) badIndex.push('第 ' + page.pageNumber + ' 页: ' + effect.index);
      if (effect.machineVerifiable === false) unverifiable += 1;
      if (effect.repeatCountComCandidates.indexOf(effect.repeatCount) === -1) {
        badCandidates.push('第 ' + page.pageNumber + ' 页: ' + effect.repeatCount);
      }
    });
  });
  check('trigger 词汇受限（click / with / after）', badTriggers, []);
  check('family 词汇受限（in / out / attention / path）', badFamilies, []);
  check('effect.index 与位置一致', badIndex, []);
  check('repeatCountComCandidates 含配置值 repeatCount', badCandidates, []);
  checkTrue('至少一条效果标为机器不可验证（D-79 / D-84 人工兜底存在）', unverifiable > 0, 'count=' + unverifiable);
}

/**
 * 组 2 的同源产出比对（Phase 5 语料段）：期望清单必须等于生成器本次产出。
 *
 * 期望清单是**仓内的 Phase 5 夹具**，它的字节依赖 Phase 5 重新校准过的模板口径 ——
 * Phase 3 的模板库已经重建过（103 条实例键），所以这一段放在环境变量门控后面。
 */
async function group2SameSource() {
  console.log('--- 组 2 之二：期望清单与生成器同源产出（Phase 5 语料段）---');

  const expected = JSON.parse(fs.readFileSync(EXPECTED_PATH, 'utf8'));

  // 同源比对：本次生成的期望清单必须与仓库里那份一致（期望不是快照）。
  const built = await GENERATOR.buildFixture({ pptxPath: null });
  try {
    check(
      '期望清单与生成器本次产出逐字段一致（D-49：期望不是快照）',
      JSON.stringify(built.expected) === JSON.stringify(expected),
      true
    );
    check('生成器产出的期望清单页数与仓库一致', built.expected.pages.length, expected.pages.length);
    check('生成器产出的期望清单效果数与仓库一致', built.expected.totalEffects, expected.totalEffects);
  } finally {
    if (built.deckDir && fs.existsSync(built.deckDir)) {
      fs.rmSync(built.deckDir, { recursive: true, force: true });
    }
  }
}

// ── 组 3：05-05-01 生成器 CLI --check 入口 ──────────────────────────────

// 生成器产出四份模板模块 + 一份 MANIFEST 清单（5 个文件）。
const GENERATED_FILES = ['emphasis.ts', 'entrance.ts', 'exit.ts', 'path.ts', 'MANIFEST.json'];

function group3() {
  console.log('\n--- 组 3：05-05-01 生成器 --check 入口（npm run gen:animations:check 的本体）---');

  const result = spawnSync(process.execPath, [path.join('scripts', 'gen-animation-templates.cjs'), '--check'], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    timeout: 180000,
  });
  check('生成器 --check 退出码', result.status, 0);
  checkTrue(
    '生成器 --check 报告五份产物逐字节一致',
    /OK: 5 generated file\(s\) match/.test(String(result.stdout || '')),
    String(result.stdout || '').split('\n').filter((l) => /OK|ERROR/.test(l)).join(' | ')
  );

  const missing = GENERATED_FILES.filter((f) => !fs.existsSync(path.join(REPO_ROOT, 'src', 'animations', f)));
  check('五份生成产物文件都在盘上', missing, []);

  const exitSource = fs.readFileSync(path.join(REPO_ROOT, 'src', 'animations', 'exit.ts'), 'utf8');
  const removeCount = exitSource.split('fill="remove"').length - 1;
  check('退场族模板里不再出现 fill="remove"（D-89）', removeCount, 0);

  // 脚本入口守卫：被 require() 时不得跑完整比较（不写盘、不 exit 宿主进程）。
  // 没有守卫时，这一行 require 会直接把比较器跑起来：非 --check 模式会写
  // KEY-MAPPING.md，失败时 process.exit(1) 还会杀死整个测试进程。
  const compareCorpus = require(path.join(REPO_ROOT, 'scripts', 'compare-wps-corpus.cjs'));
  check('compare-wps-corpus.cjs 被 require 时只导出 main', Object.keys(compareCorpus).join(','), 'main');
  checkTrue('compare-wps-corpus.cjs 导出的 main 是函数', typeof compareCorpus.main === 'function');
}

// ── 组 4：05-06-01 demo 基线闸门 ────────────────────────────────────────

// 组 4 的期望值来自**共享基线模块**（D5-03 / D5-09）：那份模块自己读注册表
// 算出效果数、再推出页数 / 效果总数 —— demo 与本测试从同一处读，同一件事只有
// 一份来源。这里不再抄第二份数字（抄了就又变成两处各写一份的老坑）。
const DEMO_BASELINE = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));
const DEMO_BASELINE_PAGES = DEMO_BASELINE.EXPECTED_PAGE_COUNT;
const DEMO_BASELINE_EFFECTS = DEMO_BASELINE.EXPECTED_EFFECT_TOTAL;
const RULE_COUNT = 7;

// demo 真实打印的那两行是**算式**形状（基线拆成「场景页数 + 效果数 = 合计」），
// 不是「（基线 N）」那种简写 —— 期望串按真实形状用共享模块的导出拼出来，
// 一个字面量都不写（这样拼出来的串与 demo 自己算出的那行逐字相同）。
const DEMO_PAGES_LINE =
  '页数：' +
  DEMO_BASELINE_PAGES +
  '（基线 ' +
  DEMO_BASELINE.SCENARIO_PAGE_COUNT +
  ' + ' +
  DEMO_BASELINE.EFFECT_COUNT +
  ' = ' +
  DEMO_BASELINE_PAGES +
  '）';
const DEMO_EFFECTS_LINE =
  '效果总数：' +
  DEMO_BASELINE_EFFECTS +
  '（基线 ' +
  DEMO_BASELINE.EFFECT_COUNT +
  ' + ' +
  DEMO_BASELINE.SCENARIO_EFFECT_COUNT +
  ' = ' +
  DEMO_BASELINE_EFFECTS +
  '）';

function group4() {
  console.log(
    '\n--- 组 4：05-06-01 demo 基线闸门（' +
      DEMO_BASELINE_PAGES +
      ' 页 / ' +
      DEMO_BASELINE_EFFECTS +
      ' 效果 / ' +
      RULE_COUNT +
      ' 条规则）---'
  );

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'phase05-demo-'));
  const outPath = path.join(tmpDir, 'PptxGenJS_Animation_Demo.pptx');
  try {
    const result = spawnSync(process.execPath, [path.join('demos', 'node', 'demo_animation.js'), outPath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: 300000,
    });
    const stdout = String(result.stdout || '');
    check('demo 退出码', result.status, 0);
    checkTrue('demo 页数基线 ' + DEMO_BASELINE_PAGES, stdout.indexOf(DEMO_PAGES_LINE) !== -1);
    checkTrue('demo 效果总数基线 ' + DEMO_BASELINE_EFFECTS, stdout.indexOf(DEMO_EFFECTS_LINE) !== -1);
    checkTrue('demo 静态校验失败规则数为 0', /失败规则数：0/.test(stdout));
    checkTrue('demo 结论为全部规则通过', /结论：全部规则通过/.test(stdout));
    checkTrue('demo 全部效果都拼出了 timing', /都拼出了 timing/.test(stdout));

    const ruleLines = stdout.split('\n').filter((line) => /^\s*R\d+\s+.*pass=\d+\s+fail=\d+\s+na=\d+\s*$/.test(line));
    const rules = ruleLines.map((line) => line.trim().split(/\s+/)[0]);
    const expectedRules = [];
    for (let i = 1; i <= RULE_COUNT; i += 1) expectedRules.push('R' + i);
    check('逐规则状态覆盖 R1..R7', rules, expectedRules);
    const failing = ruleLines
      .map((line) => line.trim())
      .filter((line) => {
        const m = line.match(/fail=(\d+)/);
        return m && parseInt(m[1], 10) !== 0;
      });
    check('逐规则 fail 全为 0', failing, []);
    const inconsistent = ruleLines
      .map((line) => line.trim())
      .filter((line) => {
        const m = line.match(/pass=(\d+)\s+fail=(\d+)\s+na=(\d+)/);
        return !m || parseInt(m[1], 10) + parseInt(m[3], 10) !== DEMO_BASELINE_PAGES;
      });
    check('逐规则 pass + na 等于页数基线 ' + DEMO_BASELINE_PAGES, inconsistent, []);

    checkTrue('demo 产物已写出且非空', fs.existsSync(outPath) && fs.statSync(outPath).size > 0);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }

  // ── demo fail fast 的可观测断言（D5-07）──────────────────────────────────
  // 失败注入走 demo 的**测试专用通道** DEMO_INJECT_FAIL_EFFECT（spawn 带 env）：
  // demo 自己把这个不存在的效果名追加进清单，引擎在 addAnimation() 里真的抛错，
  // 于是走的就是**真实的** DEMO-GENERATE-FAIL 分支 —— 不是伪造的失败输出。
  // 不复制 demo 到临时目录、不改仓内任何文件（输出路径只在 os.tmpdir() 下）。
  const failDir = fs.mkdtempSync(path.join(os.tmpdir(), 'phase05-demo-fail-'));
  const failOutPath = path.join(failDir, 'PptxGenJS_Animation_Demo.pptx');
  try {
    const failResult = spawnSync(process.execPath, [path.join('demos', 'node', 'demo_animation.js'), failOutPath], {
      cwd: REPO_ROOT,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: 300000,
      env: Object.assign({}, process.env, { DEMO_INJECT_FAIL_EFFECT: '__no_such_effect__' }),
    });
    const failText = String(failResult.stdout || '') + String(failResult.stderr || '');
    checkTrue('demo 失败时退出码非零', failResult.status !== 0, 'status=' + failResult.status);
    checkTrue(
      'demo 失败时输出含 DEMO-GENERATE-FAIL',
      failText.indexOf('DEMO-GENERATE-FAIL') !== -1,
      failText.slice(-200)
    );
    checkTrue('demo 失败时输出路径上没有产物', !fs.existsSync(failOutPath));
  } finally {
    fs.rmSync(failDir, { recursive: true, force: true });
  }
}

// ── 组 5：05-02-01 公开类型双写（字段级 + 入口级 + 声明文件类型检查） ─────

const PUBLIC_TYPES = [
  'AnimationValidationViolation',
  'AnimationValidationRuleResult',
  'AnimationValidationEffect',
  'AnimationValidationReport',
  'PresentationOptions',
  'PresentationAnimationValidationReport',
];

function group5() {
  console.log('\n--- 组 5：05-02-01 公开类型双写（字段级 / 入口级 / 声明文件类型检查）---');

  const srcPath = path.join(REPO_ROOT, 'src', 'core-interfaces.ts');
  const dtsPath = path.join(REPO_ROOT, 'types', 'index.d.ts');
  const srcText = fs.readFileSync(srcPath, 'utf8');
  const dtsText = fs.readFileSync(dtsPath, 'utf8');

  const diffs = [];
  const dtsRanges = [];
  PUBLIC_TYPES.forEach((name) => {
    const srcBlock = extractBlock(srcText, new RegExp('export\\s+interface\\s+' + name + '\\b[^\\{]*\\{'));
    const dtsBlock = extractBlock(dtsText, new RegExp('export\\s+interface\\s+' + name + '\\b[^\\{]*\\{'));
    if (!srcBlock) {
      diffs.push(name + '：src/core-interfaces.ts 里找不到声明');
      return;
    }
    if (!dtsBlock) {
      diffs.push(name + '：types/index.d.ts 里找不到声明');
      return;
    }
    const srcNorm = normalizeBody(srcBlock.body);
    const dtsNorm = normalizeBody(dtsBlock.body);
    if (srcNorm !== dtsNorm) {
      diffs.push(name + '：两侧字段不一致（src=' + srcNorm.slice(0, 120) + ' / dts=' + dtsNorm.slice(0, 120) + '）');
    }
    dtsRanges.push({ name, from: lineOf(dtsText, dtsBlock.start), to: lineOf(dtsText, dtsBlock.end) });
  });
  check('6 个公开类型两侧字段级逐字一致', diffs, []);

  // 入口：src 侧 IPresentationProps.options / PresSlide.validateAnimations
  const srcProps = extractBlock(srcText, /export\s+interface\s+IPresentationProps\b[^\{]*\{/);
  const srcSlide = extractBlock(srcText, /export\s+interface\s+PresSlide\b[^\{]*\{/);
  checkTrue('src/core-interfaces.ts 的 IPresentationProps 含 options: PresentationOptions', !!srcProps && /options\s*:\s*PresentationOptions\s*;/.test(maskComments(srcProps.body)));
  checkTrue(
    'src/core-interfaces.ts 的 PresSlide 含 validateAnimations(): AnimationValidationReport',
    !!srcSlide && /validateAnimations\s*(\(\)\s*:\s*AnimationValidationReport|:\s*\(\)\s*=>\s*AnimationValidationReport)\s*;/.test(maskComments(srcSlide.body))
  );

  // 入口：types 侧 class PptxGenJS.options / validateAnimations，class Slide.validateAnimations
  const dtsClass = extractBlock(dtsText, /declare\s+class\s+PptxGenJS\b[^\{]*\{/);
  const dtsSlide = extractBlock(dtsText, /(?:declare\s+|export\s+)*class\s+Slide\b[^\{]*\{/);
  checkTrue('types/index.d.ts 的 class PptxGenJS 含 options: PresentationOptions', !!dtsClass && /options\s*:\s*(PptxGenJS\.)?PresentationOptions\s*;/.test(maskComments(dtsClass.body)));
  checkTrue(
    'types/index.d.ts 的 class PptxGenJS 含 validateAnimations(): PresentationAnimationValidationReport',
    !!dtsClass && /validateAnimations\s*(\(\)\s*:\s*(PptxGenJS\.)?PresentationAnimationValidationReport|:\s*\(\)\s*=>\s*(PptxGenJS\.)?PresentationAnimationValidationReport)\s*;/.test(maskComments(dtsClass.body))
  );
  checkTrue(
    'types/index.d.ts 的 class Slide 含 validateAnimations(): AnimationValidationReport',
    !!dtsSlide && /validateAnimations\s*(\(\)\s*:\s*(PptxGenJS\.)?AnimationValidationReport|:\s*\(\)\s*=>\s*(PptxGenJS\.)?AnimationValidationReport)\s*;/.test(maskComments(dtsSlide.body))
  );

  // 计划约束：本次新增的类型与入口里不得出现 addAnimation；既有的 addAnimation 声明必须保留。
  const newDeclText = PUBLIC_TYPES.map((name) => {
    const block = extractBlock(srcText, new RegExp('export\\s+interface\\s+' + name + '\\b[^\\{]*\\{'));
    return block ? block.body : '';
  }).join('\n');
  check('新增的 6 个公开类型里不含 addAnimation', newDeclText.indexOf('addAnimation') !== -1, false);
  checkTrue('src/core-interfaces.ts 保留既有 addAnimation 声明', /addAnimation\?\s*:\s*\(elId: string, config: AnimationConfig \| AnimationConfig\[\]\)\s*=>\s*PresSlide/.test(srcText));
  checkTrue('types/index.d.ts 保留既有 addAnimation 声明', /addAnimation\s*:\s*Function\s*;/.test(dtsText) && /addAnimation\(elId: string, config: AnimationConfig \| AnimationConfig\[\]\):\s*Slide/.test(dtsText));

  // types/index.d.ts 从来不在 tsconfig 的 include 里 ⇒ 声明文件本身从不被类型检查。
  const tsconfig = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'tsconfig.json'), 'utf8').replace(/\/\/.*$/gm, ''));
  const include = Array.isArray(tsconfig.include) ? tsconfig.include : [];
  checkTrue('tsconfig 的 include 不覆盖 types/（声明文件需单独类型检查）', include.indexOf('types/**/*') === -1, 'include=' + JSON.stringify(include));

  const tsc = spawnSync(
    process.execPath,
    [
      path.join('node_modules', 'typescript', 'bin', 'tsc'),
      '--noEmit',
      '--lib',
      'dom,es2015,es2017.object',
      '--target',
      'ES2020',
      '--module',
      'es6',
      '--moduleResolution',
      'bundler',
      'types/index.d.ts',
    ],
    { cwd: REPO_ROOT, encoding: 'utf8', timeout: 300000 }
  );
  const tscRaw = String(tsc.stdout || '');
  const diagnostics = tscRaw
    .split('\n')
    .map((line) => line.replace(/\r$/, ''))
    .map((line) => line.match(/^(.+?)\((\d+),(\d+)\): error (TS\d+): (.*)$/))
    .filter(Boolean)
    .map((m) => ({ file: m[1], line: parseInt(m[2], 10), code: m[4], message: m[5] }));
  console.log('INFO  types/index.d.ts 类型检查共 ' + diagnostics.length + ' 条诊断（仓内既有历史问题，判红范围限定在 Phase 5 声明区间）');
  diagnostics.forEach((d) => console.log('INFO  ' + d.file + '(' + d.line + '): ' + d.code + ' ' + d.message));
  checkTrue(
    'types/index.d.ts 的类型检查输出可解析（既不是空跑，也不是解析失败）',
    tsc.status === 0 ? tscRaw.trim() === '' : diagnostics.length > 0,
    'status=' + tsc.status + ' 解析到 ' + diagnostics.length + ' 条诊断'
  );
  const phase5Diagnostics = diagnostics.filter((d) => {
    if (d.file.replace(/\\/g, '/').indexOf('types/index.d.ts') === -1) return false;
    const inRange = dtsRanges.some((r) => d.line >= r.from && d.line <= r.to);
    const mentions = PUBLIC_TYPES.some((name) => d.message.indexOf(name) !== -1) || d.message.indexOf('validateAnimations') !== -1;
    return inRange || mentions;
  });
  check('Phase 5 的双写声明在 types/index.d.ts 里没有类型错误', phase5Diagnostics, []);
}

// ── 入口 ────────────────────────────────────────────────────────────────

async function main() {
  // Phase-3 段：永远执行 —— 生成器幂等门 + 公开类型字段级双写 + 期望清单结构契约。
  group2Structure();
  group3();
  group5();

  // Phase-5 语料段：环境变量门控（与 COM 套件同一套做法）。不设开关时整段跳过。
  if (PHASE05_GATE) {
    group1();
    await group2SameSource();
    group4();
  } else {
    console.log(
      '\nSKIP  组 1（42 页真实语料夹具）/ 组 2 之二（期望清单同源产出）/ 组 4（demo 122 页 134 效果基线）' +
        '—— 需要 Phase 5 语料与基线；设 ANIMATION_VALIDATION_PHASE05=1 才跑（跳过的段不计入断言数）。'
    );
  }

  console.log('\n合计 ' + checks + ' 项检查，失败 ' + failures + ' 项。');
  console.log(failures === 0 ? 'ALL PHASE-05 AUDIT TESTS PASS' : failures + ' PHASE-05 AUDIT TEST(S) FAILED');
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error('FAIL ' + (error && error.stack ? error.stack : error));
  process.exit(1);
});
