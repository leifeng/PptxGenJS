/**
 * tests/com-animation.test.cjs —— PowerPoint 实测回归（Phase 5 / VLD-02，计划 05-04）
 *
 * 这一层测的是【真 PowerPoint 读到的东西】：Node 侧生成 .pptx →
 * scripts/com-verify.ps1 无窗口打开它 → 回读每页 TimeLine.MainSequence 的效果数
 * 与时间属性 → 与同源产出的 tests/fixtures/com/expected.json 逐条比对。
 *
 * 断言范围（D-67 / D-69 / D-72）：
 *   1. 页数一致、每页效果数一致（D-54）；
 *   2. 逐条比对 trigger / family / Duration（±0.05s）/ TriggerDelayTime（±0.05s）
 *      / RepeatCount / AutoReverse / Accelerate / Decelerate；
 *   3. 再与静态校验报告交叉：效果数、expectedDuration（D-61 双向）；
 *   4. 负例：目标形状不在页面上的坏页，必须被 PowerPoint 拒绝或修复（D-66）；
 *   5. 本次反写的期望清单必须与仓库里那份逐字节等价（D-49：期望不是快照）。
 *
 * COM 读不到的属性不谎报：`*MachineVerifiable: false` 的项跳过比对，
 * 打印「机器不可验证，转人工 UAT」（D-79 / D-84）。
 *
 * 运行方式：
 *   node tests/com-animation.test.cjs          # fixture 小样（npm test 会跑到）
 *   node tests/com-animation.test.cjs --full   # 加跑整份 demo（页数 / 效果数基线读
 *                                            # demos/node/demo_animation_baseline.cjs）
 *
 * Phase 3（03-06）：不设 PPTX_TEST_COM_RUN=1 时本套件是确定性 SKIP —— 即使本机装了
 * Office，也打印 SKIPPED 并退出 0，不起 PowerPoint 进程、不读回 .pptx、不比对期望清单。
 * 只有显式设 PPTX_TEST_COM_RUN=1 才进入真实 COM 路径。真实 COM 实测由 Phase 5 负责。
 *
 * 进入 COM 路径后：本机没有 Office 时打印 SKIPPED 并退出 0；设置 PPTX_TEST_COM_REQUIRED=1 则改为失败。
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { spawnSync } = require('child_process');

const REPO_ROOT = path.join(__dirname, '..');
const PS1_PATH = path.join(REPO_ROOT, 'scripts', 'com-verify.ps1');
const EXPECTED_PATH = path.join(REPO_ROOT, 'tests', 'fixtures', 'com', 'expected.json');
const GENERATOR = require(path.join(REPO_ROOT, 'tests', 'fixtures', 'com', 'generate-fixture.cjs'));
// 共享基线模块（D5-03 / D5-09）：--full 的页数 / 效果数期望值的**单一真相源**。
// 期望值只来自被测系统之外的常量 —— 这里不再抄第二份数字。
const {
  EXPECTED_PAGE_COUNT,
  EXPECTED_EFFECT_TOTAL,
} = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));

/** fixture 小样的超时：Windows 上首次起 PowerPoint 约 3–6s，给足余量（D-57）。 */
const FIXTURE_TIMEOUT_MS = 120000;
/** 整份 demo 的读数超时（D-45 / D-57）。超时值与页数基线无关，不随基线变。 */
const FULL_TIMEOUT_MS = 600000;

// ── 断言层（沿用仓内其它 *.test.cjs 的写法：累计 failures + 退出码） ──────

let failures = 0;
let checks = 0;

/**
 * 记录一条断言。
 *
 * @param {string} label 断言名
 * @param {any} actual 实际值
 * @param {any} expected 期望值
 */
function check(label, actual, expected) {
  checks += 1;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}

/**
 * 记录一条布尔断言。
 *
 * @param {string} label 断言名
 * @param {boolean} condition 条件
 * @param {string} [detail] 失败时补充说明
 */
function checkTrue(label, condition, detail) {
  checks += 1;
  if (!condition) failures += 1;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

/**
 * 记录一条「机器不可验证」的说明：不算断言、不算失败，但必须在输出里留痕。
 *
 * @param {string} label 说明对象
 */
function noteManual(label) {
  console.log(`UAT   ${label}: 机器不可验证，转人工 UAT（D-67 / D-79）`);
}

/**
 * 毫秒口径浮点比较：±0.05s（D-73）。
 *
 * @param {number} actualSeconds COM 读到的秒
 * @param {number} expectedMs 期望毫秒
 * @returns {boolean} 是否在容差内
 */
function nearMs(actualSeconds, expectedMs) {
  return Math.abs(actualSeconds * 1000 - expectedMs) <= 50;
}

// ── COM 可用性与 harness 调用层 ───────────────────────────────────────────

/**
 * 探一次 PowerPoint COM 是否可用（起一个实例再立刻退出）。
 *
 * @returns {boolean} 可用为 true
 */
function probeCom() {
  const script = [
    'try {',
    '  $app = New-Object -ComObject PowerPoint.Application',
    '  $app.Quit()',
    '  [System.Runtime.InteropServices.Marshal]::ReleaseComObject($app) | Out-Null',
    "  Write-Output 'COM_OK'",
    '} catch {',
    "  Write-Output 'COM_MISSING'",
    '}',
  ].join('\n');
  const result = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script],
    { encoding: 'utf8', timeout: 60000 }
  );
  if (result.error) return false;
  return result.status === 0 && String(result.stdout || '').indexOf('COM_OK') !== -1;
}

/**
 * 清掉可能残留的 POWERPNT.EXE（超时或异常退出后）。
 *
 * @returns {void}
 */
function killResidualPowerPoint() {
  if (process.platform !== 'win32') return;
  try {
    spawnSync('taskkill', ['/F', '/IM', 'POWERPNT.EXE'], { encoding: 'utf8', timeout: 30000 });
  } catch (error) {
    console.error(`WARN: taskkill 失败：${error && error.message}`);
  }
}

/**
 * 数一下当前在跑的 POWERPNT.EXE 进程数。
 *
 * 只在 Windows 上有意义；其它平台返回 null（跳过残留断言）。
 *
 * @returns {number|null} 进程数；取不到时为 null
 */
function countPowerPointProcesses() {
  if (process.platform !== 'win32') return null;
  try {
    const result = spawnSync('tasklist', ['/FI', 'IMAGENAME eq POWERPNT.EXE', '/NH'], {
      encoding: 'utf8',
      timeout: 30000,
    });
    if (result.error || result.status !== 0) return null;
    const stdout = String(result.stdout || '');
    if (/No tasks are running|没有运行的任务/i.test(stdout)) return 0;
    return stdout.split('\n').filter((line) => line.indexOf('POWERPNT.EXE') !== -1).length;
  } catch (error) {
    console.error(`WARN: tasklist 失败：${error && error.message}`);
    return null;
  }
}

/**
 * 等 PowerPoint 进程数回落到基线（给 PowerPoint.Quit 一点收尾时间）。
 *
 * @param {number} baseline 本轮开始前的基线进程数
 * @param {number} timeoutMs 最长等待毫秒
 * @returns {Promise<number|null>} 最终进程数；取不到时为 null
 */
async function waitForPowerPointProcesses(baseline, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let current = countPowerPointProcesses();
  while (current !== null && current > baseline && Date.now() < deadline) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    current = countPowerPointProcesses();
  }
  return current;
}

/**
 * 用 harness 读一份 deck，返回解析后的 JSON（D-48：stdout 是唯一数据源）。
 *
 * 永远用参数数组 spawn，绝不拼 shell 字符串（T-5-08）。
 *
 * @param {string} deckPath 被测 .pptx
 * @param {number} timeoutMs 超时毫秒
 * @param {string} label 出错时打印的标签
 * @returns {{ exitCode: number|null, json: any, stderr: string }|null} 读数；失败返回 null
 */
function runHarness(deckPath, timeoutMs, label) {
  const result = spawnSync(
    'powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', PS1_PATH, '-PptxPath', deckPath],
    { encoding: 'utf8', timeout: timeoutMs, maxBuffer: 64 * 1024 * 1024 }
  );
  const stderr = String(result.stderr || '');
  if (result.error && String(result.error.code) === 'ETIMEDOUT') {
    checkTrue(`${label}：harness 在 ${timeoutMs}ms 内返回`, false, '超时');
    killResidualPowerPoint();
    return null;
  }
  const stdout = String(result.stdout || '').trim();
  let json = null;
  try {
    json = JSON.parse(stdout);
  } catch (error) {
    checkTrue(`${label}：stdout 是单个可解析 JSON`, false, `stdout 前 240 字符 ${JSON.stringify(stdout.slice(0, 240))} stderr ${JSON.stringify(stderr.slice(0, 240))}`);
    return null;
  }
  return { exitCode: result.status, json, stderr };
}

// ── 比对层 ────────────────────────────────────────────────────────────────

/**
 * 把一份 COM 读数与期望清单逐页逐条比对。
 *
 * @param {string} label 前缀（例如 'fixture'）
 * @param {any} json harness 输出
 * @param {any} expected 期望清单
 * @returns {void}
 */
function compareDeck(label, json, expected) {
  check(`${label}：页数与期望一致`, json.slides.length, expected.totalSlides);
  let comEffects = 0;
  for (const page of expected.pages) {
    const comPage = json.slides[page.pageNumber - 1];
    if (!comPage) {
      checkTrue(`${label}：第 ${page.pageNumber} 页存在`, false, 'harness 没有返回该页');
      continue;
    }
    check(`${label}：第 ${page.pageNumber} 页效果数与期望一致`, comPage.effects.length, page.effectCount);
    comEffects += comPage.effects.length;
    for (const expectedEffect of page.effects) {
      const actual = comPage.effects[expectedEffect.index];
      const where = `${label} p${page.pageNumber}e${expectedEffect.index}(${expectedEffect.effect})`;
      if (!actual) {
        checkTrue(`${where}：COM 条目存在`, false, '条数不足');
        continue;
      }
      check(`${where} trigger`, actual.trigger, expectedEffect.trigger);
      check(`${where} family`, actual.family, expectedEffect.family);
      // D5-16（来源断言）：族必须来自**产物 XML** 的 presetClass，不是 EffectType
      // 数值区间 ⇒ 每个 effect 条目都要带一个非空且合法的 presetClass。
      checkTrue(
        `${where} presetClass 来自产物 XML（取值合法）`,
        typeof actual.presetClass === 'string' &&
          ['entr', 'emph', 'exit', 'path'].indexOf(actual.presetClass) !== -1,
        `presetClass=${JSON.stringify(actual.presetClass)}`
      );
      checkTrue(`${where} targetShape 非空`, actual.targetShape === true, 'D-62：只判非空');
      if (expectedEffect.durationMachineVerifiable !== false && expectedEffect.durationMs !== null) {
        checkTrue(
          `${where} Duration ≈ ${expectedEffect.durationMs}ms（±50ms）`,
          nearMs(actual.timing.duration, expectedEffect.durationMs),
          `COM ${(actual.timing.duration * 1000).toFixed(0)}ms`
        );
      } else {
        noteManual(`${where} Duration（期望 ${expectedEffect.durationMs}ms）`);
      }
      checkTrue(
        `${where} TriggerDelayTime ≈ ${expectedEffect.triggerDelayTimeMs}ms（±50ms）`,
        nearMs(actual.timing.triggerDelayTime, expectedEffect.triggerDelayTimeMs),
        `COM ${(actual.timing.triggerDelayTime * 1000).toFixed(0)}ms`
      );
      checkTrue(
        `${where} RepeatCount ∈ ${JSON.stringify(expectedEffect.repeatCountComCandidates)}`,
        expectedEffect.repeatCountComCandidates.indexOf(actual.timing.repeatCount) !== -1,
        `COM ${actual.timing.repeatCount}`
      );
      if (expectedEffect.autoReverseMachineVerifiable === true) {
        check(`${where} AutoReverse`, actual.timing.autoReverse, expectedEffect.autoReverse);
      } else {
        noteManual(`${where} autoReverse（配置 ${expectedEffect.autoReverse}）`);
      }
      if (expectedEffect.accelerateMachineVerifiable === true) {
        check(`${where} Accelerate`, actual.timing.accelerate, expectedEffect.accelerate);
      } else {
        noteManual(`${where} accelerate`);
      }
      if (expectedEffect.decelerateMachineVerifiable === true) {
        check(`${where} Decelerate`, actual.timing.decelerate, expectedEffect.decelerate);
      } else {
        noteManual(`${where} decelerate`);
      }
    }
  }
  check(`${label}：总效果数与期望一致`, comEffects, expected.totalEffects);

  // D5-16（鉴别力断言）：emphasis_blink 的族是 attention，而它的 EffectType 是 0
  // —— 证明族**不是**由 EffectType 数值区间推出来的（0..51 的旧启发式会判成 in）。
  const blinkPage = expected.pages.find((page) =>
    page.effects.some((effect) => effect.effect === 'emphasis_blink')
  );
  const blinkExpected = blinkPage
    ? blinkPage.effects.find((effect) => effect.effect === 'emphasis_blink')
    : null;
  if (blinkExpected) {
    const blinkActual = json.slides[blinkPage.pageNumber - 1].effects[blinkExpected.index];
    checkTrue(
      `${label}：emphasis_blink 的族是 attention（不靠 EffectType 数值区间）`,
      blinkActual.family === 'attention',
      `family=${JSON.stringify(blinkActual.family)} presetClass=${JSON.stringify(blinkActual.presetClass)}`
    );
    check(
      `${label}：emphasis_blink 的 effectType 读数是 0（族与它无关）`,
      blinkActual.effectType,
      0
    );
  }
}

/**
 * 把期望清单与【静态校验报告】交叉一遍（D-61：两个方向都要对得上）。
 *
 * @param {string} label 前缀
 * @param {any} staticReport pptx.validateAnimations() 的结果
 * @param {any} expected 期望清单
 * @returns {void}
 */
function crossCheckStatic(label, staticReport, expected) {
  for (const page of expected.pages) {
    const pageReport = staticReport.pages.find((item) => item.pageNumber === page.pageNumber);
    if (!pageReport) {
      checkTrue(`${label}：静态报告含第 ${page.pageNumber} 页`, false);
      continue;
    }
    check(`${label}：第 ${page.pageNumber} 页静态条目数与期望一致`, pageReport.report.effects.length, page.effectCount);
    for (const expectedEffect of page.effects) {
      const effect = pageReport.report.effects[expectedEffect.index];
      check(
        `${label} p${page.pageNumber}e${expectedEffect.index} durationMs 取自静态 expectedDuration`,
        expectedEffect.durationMs,
        effect ? effect.expectedDuration : null
      );
    }
  }
}

// ── 失败取证（D-59）：把出问题那一页的 slideN.xml 落到临时目录 ────────────

/**
 * 导出指定页的 slide XML，供失败时人工定位。
 *
 * @param {string} deckPath 被测 .pptx
 * @param {number} pageNumber 页码（从 1 开始）
 * @param {string} outDir 输出目录
 * @returns {Promise<string|null>} 落盘路径；取不到时为 null
 */
async function dumpSlideXml(deckPath, pageNumber, outDir) {
  try {
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(fs.readFileSync(deckPath));
    const entry = zip.file(`ppt/slides/slide${pageNumber}.xml`);
    if (!entry) return null;
    const xml = await entry.async('string');
    fs.mkdirSync(outDir, { recursive: true });
    const target = path.join(outDir, `slide${pageNumber}.xml`);
    fs.writeFileSync(target, xml, 'utf8');
    return target;
  } catch (error) {
    console.error(`WARN: slide XML 导出失败：${error && error.message}`);
    return null;
  }
}

/**
 * 统计一份 deck 的**产物 XML** 里的触发分布（D5-14）。
 *
 * 口径：逐页取 `ppt/slides/slideN.xml`，按**文档序**扫出带 presetID 的行为节点，
 * 取其 `nodeType` 属性。XML 的 clickEffect / withEffect / afterEffect 与 COM 的
 * trigger 1 / 2 / 3 是同一分类的两套命名 —— 两边统计出来的计数应当相等。
 *
 * @param {string} deckPath 被测 .pptx
 * @returns {{click: number, with: number, after: number}} 触发分布
 */
async function countXmlTriggers(deckPath) {
  const counts = { click: 0, with: 0, after: 0 };
  try {
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(fs.readFileSync(deckPath));
    const slideNames = Object.keys(zip.files)
      .filter((name) => /^ppt\/slides\/slide[0-9]+[.]xml$/.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide([0-9]+)[.]xml$/)[1]);
        const nb = Number(b.match(/slide([0-9]+)[.]xml$/)[1]);
        return na - nb;
      });
    for (const name of slideNames) {
      const entry = zip.file(name);
      if (!entry) continue;
      const xml = await entry.async('string');
      // 行为节点 = 带 presetID 的 cTn（与 MainSequence 里的效果一一对应）。
      const behaviorNodes = xml.match(/<p:cTn\b[^>]*presetID=[^>]*>/g) || [];
      for (const node of behaviorNodes) {
        const typeMatch = node.match(/nodeType="([^"]+)"/);
        if (!typeMatch) continue;
        const nodeType = typeMatch[1];
        if (nodeType === 'clickEffect') counts.click += 1;
        else if (nodeType === 'withEffect') counts.with += 1;
        else if (nodeType === 'afterEffect') counts.after += 1;
      }
    }
  } catch (error) {
    console.error(`WARN: XML 触发分布统计失败：${error && error.message}`);
  }
  return counts;
}

// ── 三个场景 ──────────────────────────────────────────────────────────────

/**
 * 场景一/二：fixture 正例（静态前置 + 同源期望 + COM 比对）。
 *
 * @param {string} tempDir 临时目录
 * @returns {Promise<void>}
 */
async function runFixtureCase(tempDir) {
  const deckPath = path.join(tempDir, 'com-fixture.pptx');
  const built = await GENERATOR.buildFixture({ pptxPath: deckPath });
  const expected = built.expected;

  // D-53：先把静态校验跑绿，再谈得上交给 PowerPoint。
  checkTrue('fixture 静态校验全绿（D-53 前置）', built.staticReport.ok === true, built.staticReport.summary);
  if (built.staticReport.ok !== true) {
    const bad = built.staticReport.pages
      .filter((page) => !page.report.ok)
      .map((page) => `p${page.pageNumber}:${page.report.rules.filter((rule) => rule.status === 'fail').map((rule) => rule.rule).join('/')}`);
    checkTrue('fixture 静态校验失败页明细', false, bad.join(' '));
    return;
  }

  // D-49：期望清单必须是生成器产物，不能是手抄的快照。
  const repoExpected = JSON.parse(fs.readFileSync(EXPECTED_PATH, 'utf8'));
  checkTrue(
    'expected.json 与生成器本次产物逐字节等价（D-49）',
    JSON.stringify(repoExpected) === JSON.stringify(expected),
    '不一致时重跑：node tests/fixtures/com/generate-fixture.cjs --update'
  );

  crossCheckStatic('fixture', built.staticReport, expected);

  const got = runHarness(deckPath, FIXTURE_TIMEOUT_MS, 'fixture');
  if (!got) return;
  checkTrue('fixture：harness available 为 true', got.json.available === true, `errors ${JSON.stringify(got.json.errors)}`);
  checkTrue('fixture：harness 没有报错', (got.json.errors || []).length === 0, JSON.stringify(got.json.errors));
  compareDeck('fixture', got.json, expected);

  // 失败取证：只要这一轮有 FAIL，就把涉及页面的 XML 落盘（D-59）。
  if (failures > 0) {
    for (const pageNumber of [1, 6, 8, 9, 12]) {
      const dumped = await dumpSlideXml(deckPath, pageNumber, path.join(tempDir, 'forensics'));
      if (dumped) console.error(`INFO: 取证 XML（slide ${pageNumber}）：${dumped}`);
    }
  }
}

/**
 * 场景三：负例 —— 目标形状不在页面上的坏页必须被拒绝或修复（D-66）。
 *
 * 用 `pptx.options.validateAnimations = false` 绕过静态闸门（D-41 key_link：这是唯一绕法）。
 *
 * @param {string} tempDir 临时目录
 * @returns {Promise<void>}
 */
async function runNegativeCase(tempDir) {
  const { loadTsModule } = require(path.join(REPO_ROOT, 'tests', 'load-animation-module.cjs'));
  const pptxModule = loadTsModule('src/pptxgen.ts');
  const PptxGenJS = pptxModule.default || pptxModule;
  const pptx = new PptxGenJS();
  pptx.options.validateAnimations = false;
  const slide = pptx.addSlide();
  slide._slideObjects.push({ _type: 'ghost', options: { id: 'ghost1' } });
  slide.addText('正文', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
  slide.addAnimation('ghost1', { effect: 'entrance_fade', duration: 500 });
  const badPath = path.join(tempDir, 'com-fixture-bad.pptx');
  await pptx.writeFile({ fileName: badPath });

  const got = runHarness(badPath, FIXTURE_TIMEOUT_MS, '负例');
  if (!got) return;
  const markers = (got.json.errors || []).join(' ');
  const rejected = got.exitCode !== 0 || /open-failed|read-failed|repair|修复/i.test(markers);
  const comEffects = Array.isArray(got.json.slides) && got.json.slides.length > 0 ? got.json.slides[0].effects.length : 0;
  const repaired = comEffects < 1;
  checkTrue(
    '负例：坏页被 PowerPoint 拒绝或修复（D-66）',
    rejected || repaired,
    `exit=${got.exitCode} errors=${JSON.stringify(got.json.errors)} 残留效果数=${comEffects}`
  );
  if (repaired && !rejected) {
    console.log('INFO: PowerPoint 侧重修了坏页并丢掉了坏效果（效果数 0）');
  }
}

/**
 * 场景四（--full）：整份 demo —— 页数 / 效果数基线读共享基线模块（D5-03 / D5-14），
 * 触发计数分布从**产物 XML** 与 **COM 读数**两侧统计比对（D5-14：不再抄数字）。
 *
 * @param {string} tempDir 临时目录
 * @returns {Promise<void>}
 */
async function runFullCase(tempDir) {
  const deckPath = path.join(tempDir, 'PptxGenJS_Animation_Demo.pptx');
  const generated = spawnSync(process.execPath, [path.join(REPO_ROOT, 'demos', 'node', 'demo_animation.js'), deckPath], {
    encoding: 'utf8',
    timeout: FULL_TIMEOUT_MS,
    maxBuffer: 64 * 1024 * 1024,
  });
  checkTrue('full：demo deck 生成成功', generated.status === 0, String(generated.stderr || '').slice(-400));
  if (generated.status !== 0) return;

  const got = runHarness(deckPath, FULL_TIMEOUT_MS, 'full');
  if (!got) return;
  // harness 的 errors 里出现 file-rewritten ⇒ PowerPoint 在回读时改写了被测文件（D-45 / 计划 05-06 验收项）。
  const fullErrors = got.json.errors || [];
  checkTrue('full：harness 没有报错', fullErrors.length === 0, JSON.stringify(fullErrors));
  checkTrue(
    'full：PowerPoint 没有改写被测文件（errors 里无 file-rewritten）',
    !fullErrors.some((error) => String(error).indexOf('file-rewritten') !== -1),
    JSON.stringify(fullErrors)
  );
  const triggers = { click: 0, with: 0, after: 0 };
  let effects = 0;
  for (const page of got.json.slides) {
    for (const effect of page.effects) {
      effects += 1;
      if (Object.prototype.hasOwnProperty.call(triggers, effect.trigger)) triggers[effect.trigger] += 1;
    }
  }
  // 页数 / 效果数：期望值来自共享基线模块（自己算 EFFECT_COUNT 的那一份）。
  check('full：总页数', got.json.slides.length, EXPECTED_PAGE_COUNT);
  check('full：总效果数', effects, EXPECTED_EFFECT_TOTAL);

  // 触发分布：XML 侧统计出来的 nodeType 分布，与 COM 侧读回的 trigger 分布比对。
  // XML 的 clickEffect / withEffect / afterEffect 与 COM 的 1 / 2 / 3 是同一分类。
  const xmlTriggers = await countXmlTriggers(deckPath);
  check('full：triggerType 分布（XML 与 COM 两侧统计一致）', triggers, xmlTriggers);
}

// ── 入口 ──────────────────────────────────────────────────────────────────

/**
 * 主流程。
 *
 * @returns {Promise<void>}
 */
async function main() {
  const full = process.argv.slice(2).indexOf('--full') !== -1;

  // Phase 3 确定性 SKIP（03-06）：短路点必须在 probeCom() 之前 —— 放到 probeCom() 之后，
  // 本机装有 Office 时就会真的起 PowerPoint 进程、读回 .pptx 并比对期望清单，主验收门
  // 因此依赖本机 Office 环境。不设 PPTX_TEST_COM_RUN 时这里不起任何 COM 进程。
  if (process.env.PPTX_TEST_COM_RUN !== '1') {
    console.log('SKIPPED: 未设置 PPTX_TEST_COM_RUN=1 —— Phase 3 不跑真实 PowerPoint COM 实测（由 Phase 5 负责）。');
    console.log('  静态回归：node tests/run-all.cjs；真实 COM：设 PPTX_TEST_COM_RUN=1 后重跑。');
    process.exit(0);
  }

  checkTrue('scripts/com-verify.ps1 存在', fs.existsSync(PS1_PATH), PS1_PATH);
  if (!fs.existsSync(PS1_PATH)) process.exit(1);

  if (!probeCom()) {
    console.log('SKIPPED: PowerPoint COM 不可用（本机未安装 Office）');
    console.log('  装好 Office 后重跑；或设置 PPTX_TEST_COM_REQUIRED=1 让本机缺 Office 时直接失败。');
    console.log('  只跑静态回归：node tests/run-all.cjs');
    if (process.env.PPTX_TEST_COM_REQUIRED === '1') {
      console.log('FAIL  PPTX_TEST_COM_REQUIRED=1 但 PowerPoint COM 不可用');
      process.exit(1);
    }
    process.exit(0);
  }

  // 残留检查的基线：必须在本轮启动任何 PowerPoint 之前取（计划 05-06 验收项）。
  const powerPointBaseline = countPowerPointProcesses();

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'pptx-com-test-'));
  try {
    await runFixtureCase(tempDir);
    await runNegativeCase(tempDir);
    if (full) await runFullCase(tempDir);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  // 临时目录必须已删除（finally 清理）。
  checkTrue('临时目录已删除（无残留）', fs.existsSync(tempDir) === false, tempDir);

  // 进程列表里不得残留 POWERPNT.EXE（超时兜底 taskkill 之外，正常路径也必须干净）。
  if (powerPointBaseline === null) {
    console.log('INFO: 跳过 POWERPNT.EXE 残留检查（tasklist 不可用，取不到基线）');
  } else {
    const powerPointAfter = await waitForPowerPointProcesses(powerPointBaseline, 15000);
    if (powerPointAfter === null) {
      console.log('INFO: 跳过 POWERPNT.EXE 残留检查（tasklist 不可用）');
    } else {
      checkTrue(
        `运行结束后没有残留的 POWERPNT.EXE（基线 ${powerPointBaseline}）`,
        powerPointAfter <= powerPointBaseline,
        `残留 ${powerPointAfter} 个`
      );
    }
  }

  console.log('');
  console.log(`=== com-animation：${checks} 条断言，${failures} 条失败 ===`);
  if (failures > 0) {
    console.log('FAIL  PowerPoint 实测与期望不一致（明细见上）');
  } else {
    console.log('PASS  PowerPoint 实测与期望一致（COM 口径）');
  }
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(`FAIL  com-animation 抛出异常：${error && error.stack ? error.stack : error}`);
  process.exit(1);
});
