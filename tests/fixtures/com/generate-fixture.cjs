/**
 * tests/fixtures/com/generate-fixture.cjs —— 生成 COM 实测用的 fixture 演示文稿
 * 与配套期望清单 `tests/fixtures/com/expected.json`（计划 05-04 / D-49、D-50、D-51、D-52）。
 *
 * 为什么要有这个脚本：
 *   - 期望值必须【同源产出】——用同一份配置同时建 deck 和写期望清单，
 *     而不是手抄一份快照。手抄的快照会随实现漂移，测出来的是「快照 vs 实现」，
 *     不是「配置 vs PowerPoint」（D-49）。
 *   - deck 是临时产物：写进 os.tmpdir() 下的随机子目录，调用方用完删除，
 *     仓库里不存二进制（D-51）。
 *   - 加载方式是进程内转译 `src/*.ts`（复用 tests/load-animation-module.cjs），
 *     不依赖 `dist/`，也不需要先 `npm run build`（D-52）。
 *
 * fixture 覆盖（D-50 / Phase 3 口径）：
 *   1. 四个家族各至少一页：入场 / 退场 / 强调 / 路径；
 *   2. 同一页出现三种触发：click / meantime / auto；
 *   3. repeatCount > 1 一页；
 *   4. autoReverse 一页；
 *   5. 缓动覆盖 linear / easeIn / easeOut / easeInOut，写法是 config 的
 *      `accelerate` / `decelerate`（0–1 分数；true ⇒ 0.5），不是 CSS 字符串；
 *   6. 组合体已退役（D3-19 / D3-39）：一条配置恒落 1 段，不再传 `segments`。
 *
 * 期望清单字段口径（与 scripts/com-verify.ps1 的 JSON 一一对应）：
 *   - `family`：取自静态校验报告的 `presetClass`（entr/exit/emph/path），
 *     不查注册表、不做 presetID → 家族映射（D-75 / D-76）；
 *   - `trigger`：静态报告是 click/meantime/auto，COM 侧是 1/2/3，
 *     期望清单统一用 click/with/after（D-74）；
 *   - `durationMs`：直接取静态报告的 `expectedDuration`（链总时长口径，D-77 /
 *     D-78：单一来源，不在这里再算一遍），读不到时写 null 让 COM 侧跳过；
 *   - `repeatCount`：XML 口径的配置值；`repeatCountComCandidates` 同时给出
 *     `N` 与 `N*1000` 两种可能（D-80：口径先测后定，收敛前两者之一命中即算通过）；
 *   - `autoReverse` / `accelerate` / `decelerate`：COM 侧不一定读得到
 *     （行为级属性），读不到的项由 `*MachineVerifiable: false` 标注，
 *     测试侧跳过比对并转人工 UAT（D-67 / D-79 / D-84）。
 *   - `accelerate` / `decelerate` 的**取值口径**（D5-15）：期望值 = COM 实测值。
 *     COM 的 Timing 只读得出**效果级** cTn 上的曲线；引擎把用户给的曲线落在
 *     **行为级**（`<p:cBhvr>` 层）的 cTn 上 ⇒ 那些项 COM 读回来恒为 0。
 *     效果级的 `path_right` 是唯一例外（模板自带 accel/decel 写在效果级）⇒ 读得 0.5。
 *     `expect` 块里的 `accelerate` / `decelerate` 是**显式的实测覆盖值**；
 *     `expect` 块里的 `*MachineVerifiable: false` 表示该端机器不可验证 ⇒ 转人工 UAT。
 *
 * 用法：
 *   node tests/fixtures/com/generate-fixture.cjs                 # 只生成 deck，打印一行摘要
 *   node tests/fixtures/com/generate-fixture.cjs --update        # 同时改写仓库里的 expected.json
 *   node tests/fixtures/com/generate-fixture.cjs --update <path> # 改写指定路径的期望清单
 *   node tests/fixtures/com/generate-fixture.cjs -Pptx <path>    # 指定 deck 输出路径
 *
 * 退出码：0 成功；非 0 生成失败（静态校验不通过也算失败，D-53：先过静态校验再见 PowerPoint）。
 */

'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const REPO_ROOT = path.join(__dirname, '..', '..', '..');
const DEFAULT_EXPECTED = path.join(__dirname, 'expected.json');
const { loadTsModule } = require(path.join(REPO_ROOT, 'tests', 'load-animation-module.cjs'));

// ── 静态报告 → 期望清单的口径翻译 ──────────────────────────────────────────

/** 静态校验报告的 presetClass ⇒ 期望清单的家族名。 */
const FAMILY_BY_PRESET_CLASS = { entr: 'in', exit: 'out', emph: 'attention', path: 'path' };

/** 静态校验报告的触发名 ⇒ COM harness 的触发名（D-74）。 */
const TRIGGER_BY_STATIC = { click: 'click', meantime: 'with', auto: 'after' };

/**
 * 把配置里的 accelerate / decelerate（true / 0–1 数值）折成 0–1 浮点。
 *
 * @param {boolean|number|undefined} value 配置值
 * @returns {number} 0–1
 */
function toFraction(value) {
  if (value === undefined || value === null || value === false) return 0;
  if (value === true) return 0.5;
  return Number(value);
}

/**
 * 实例键逐槽映射表（Phase 3 / 03-06，D3-36 / D3-37 / D3-38 / D3-39）：
 * 旧效果名 → 注册表真实实例键（src/animations/registry.ts 的 103 键之一）。
 * 槽位编号 = expected.json 里 effects 数组的顺序 1..19；组合体（segments: 2）已退役，
 * 一条配置恒落 1 段，故页 8 / 12 / 13 的「第 1 段 / 第 2 段」合并成一条配置（effectCount 2 → 1）。
 *
 *   槽 1（页 1） fadeIn          → entrance_fade
 *   槽 2（页 2） fadeIn          → entrance_fade
 *   槽 3（页 3） fxWipeIn        → entrance_wipe_top
 *   槽 4（页 4） fadeOut         → exit_fade
 *   槽 5（页 5） bounce          → entrance_bounce
 *   槽 6（页 6） flash           → emphasis_blink
 *   槽 7（页 7） fxMotionPathLine → path_right
 *   槽 8/9（页 8 两段）backInDown → entrance_bounce（单段）
 *   槽 10（页 9） fadeIn         → entrance_fade
 *   槽 11（页 9） fadeOut        → exit_fade
 *   槽 12（页 9） zoomIn         → entrance_zoom_in
 *   槽 13（页 10）fadeIn         → entrance_fade
 *   槽 14（页 11）zoomIn         → entrance_zoom_in
 *   槽 15/16（页 12 两段）backOutUp → exit_fly_top（单段）
 *   槽 17/18（页 13 两段）backOutLeft → exit_fly_left（单段）
 *   槽 19（页 14）fadeOut        → exit_fade
 *
 * 方向（direction）与 params 面已永久关闭（D3-19 / D3-38）：两者都折进了实例键名，
 * 传了会在渲染前抛错，故 fixture 一律不传。缓动只走 config 的 `accelerate` / `decelerate`
 * 扩展面（0–1 分数；easeIn 0.5 / easeOut 0.5 / easeInOut 0.25+0.25），不是 CSS 字符串，
 * 也不是 03-03 引入的 easing:{accel,decel} 千分比面 —— 单位不同，COM 读数与期望清单
 * 都是 0–1 浮点（scripts/com-verify.ps1:135-136）。
 *
 * fixture 的页面定义：一份配置同时用于建 deck 和建期望清单（同源，D-49）。
 *
 * `expect` 里只放【COM 与配置不是 1:1】的实测覆盖项，且必须写明理由：
 * 这些是 PowerPoint 自身的映射结果（例如某个效果原生带加速曲线），
 * 不是把 COM 读数抄回来当期望（那就退化成快照了）。
 */
const PAGES = [
  {
    title: '入场 · entrance_fade 500ms linear（基准页）',
    configs: [{ effect: 'entrance_fade', duration: 500 }],
  },
  {
    title: '入场 · entrance_fade 450ms easeIn（accelerate 0.5）',
    configs: [{ effect: 'entrance_fade', duration: 450, accelerate: 0.5 }],
    // D5-15（实测覆盖）：引擎把用户给的曲线落在**行为级**（`<p:cBhvr>` 层）的 cTn 上，
    // 而 COM 的 Timing 只读得出**效果级** cTn 上的曲线 ⇒ 这里 accelerate 读回来恒为 0。
    // 期望值按实测重生（accelerate = 0），并标为机器不可验证 ⇒ 转人工 UAT。
    expect: { accelerate: 0, accelerateMachineVerifiable: false },
  },
  {
    title: '入场 · entrance_wipe_top 550ms easeOut（decelerate 0.5）',
    configs: [{ effect: 'entrance_wipe_top', duration: 550, decelerate: 0.5 }],
    // D5-15（实测覆盖）：曲线落在行为级 ⇒ COM 的 decelerate 读回来恒为 0。
    expect: { decelerate: 0, decelerateMachineVerifiable: false },
  },
  {
    title: '退场 · exit_fade 400ms linear',
    configs: [{ effect: 'exit_fade', duration: 400 }],
  },
  {
    title: '入场 · entrance_bounce 800ms linear',
    configs: [{ effect: 'entrance_bounce', duration: 800 }],
  },
  {
    title: '强调 · emphasis_blink 600ms linear + autoReverse（自动反向）',
    configs: [{ effect: 'emphasis_blink', duration: 600, autoReverse: true }],
    // 自动反向会让 PowerPoint 把时长翻倍（实测），所以本页时长不参与机读比对。
    expect: { durationMachineVerifiable: false },
  },
  {
    title: '路径 · path_right 800ms linear',
    configs: [{ effect: 'path_right', duration: 800 }],
    // D5-15（实测覆盖）：path_right 是 103 条模板里**唯一**把 accel/decel 写在
    // **效果级** cTn 上的（真实导出语料 slide30 同构）⇒ COM 读得回 0.5 / 0.5。
    // 这一项保持可机读：期望值就是实测值，比对照常跑。
    expect: { accelerate: 0.5, decelerate: 0.5 },
  },
  {
    title: '入场 · entrance_bounce 700ms easeInOut（单段）',
    configs: [{ effect: 'entrance_bounce', duration: 700, accelerate: 0.25, decelerate: 0.25 }],
    // D5-15（实测覆盖）：entrance_bounce 的模板曲线与用户给的曲线都落在**行为级**
    // ⇒ COM 的 accelerate / decelerate 读回来恒为 0。期望值按实测重生（0 / 0），
    // 两端都标为机器不可验证 ⇒ 转人工 UAT。
    expect: {
      accelerate: 0,
      decelerate: 0,
      accelerateMachineVerifiable: false,
      decelerateMachineVerifiable: false,
    },
  },
  {
    title: '同一页三种触发：entrance_fade(click) / exit_fade(meantime,delay 250) / entrance_zoom_in(auto,delay 400)',
    configs: [
      { effect: 'entrance_fade', duration: 500, trigger: 'click' },
      { effect: 'exit_fade', duration: 400, trigger: 'meantime', delay: 250 },
      { effect: 'entrance_zoom_in', duration: 600, trigger: 'auto', delay: 400 },
    ],
    // entrance_zoom_in 的模板里没有原生曲线，配置也没给 ⇒ COM 读回 0。
    // accelerate 端按 D5-15 的读回限制标为机器不可验证（配置面与读数面分离）。
    expect: { accelerateMachineVerifiable: false },
  },
  {
    title: '入场 · entrance_fade 500ms easeOut + repeatCount:3',
    configs: [{ effect: 'entrance_fade', duration: 500, decelerate: 0.5, repeatCount: 3 }],
    // D5-15（实测覆盖）：曲线落在行为级 ⇒ COM 的 decelerate 读回来恒为 0。
    expect: { decelerate: 0, decelerateMachineVerifiable: false },
  },
  {
    title: '入场 · entrance_zoom_in 600ms linear（原生加速曲线的对照组）',
    configs: [{ effect: 'entrance_zoom_in', duration: 600 }],
    // entrance_zoom_in 的模板里没有原生曲线，配置也没给 ⇒ COM 读回 0；
    // accelerate 端按 D5-15 的读回限制标为机器不可验证。
    expect: { accelerateMachineVerifiable: false },
  },
  {
    title: '退场 · exit_fly_top 700ms easeInOut（单段 + 加速/减速机读）',
    configs: [{ effect: 'exit_fly_top', duration: 700, accelerate: 0.25, decelerate: 0.25 }],
    // D5-15（实测覆盖）：exit_fly_top 的模板曲线与用户给的曲线都落在**行为级**
    // ⇒ COM 的 accelerate / decelerate 读回来恒为 0。期望值按实测重生（0 / 0），
    // 两端都标为机器不可验证 ⇒ 转人工 UAT。
    expect: {
      accelerate: 0,
      decelerate: 0,
      accelerateMachineVerifiable: false,
      decelerateMachineVerifiable: false,
    },
  },
  {
    title: '退场 · exit_fly_left 600ms easeOut（单段）',
    configs: [{ effect: 'exit_fly_left', duration: 600, decelerate: 0.5 }],
    // D5-15（实测覆盖）：曲线落在行为级 ⇒ COM 的 decelerate 读回来恒为 0。
    expect: { decelerate: 0, decelerateMachineVerifiable: false },
  },
  {
    title: '退场 · exit_fade 450ms easeIn（退场缓动）',
    configs: [{ effect: 'exit_fade', duration: 450, accelerate: 0.5 }],
    // D5-15（实测覆盖）：曲线落在行为级 ⇒ COM 的 accelerate 读回来恒为 0。
    expect: { accelerate: 0, accelerateMachineVerifiable: false },
  },
];

// ── 命令行 ────────────────────────────────────────────────────────────────

/**
 * 解析本脚本的参数。
 *
 * @param {string[]} argv process.argv.slice(2)
 * @returns {{ update: boolean, expectedPath: string|null, pptxPath: string|null }} 解析结果
 */
function parseArgs(argv) {
  let update = false;
  let expectedPath = null;
  let pptxPath = null;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--update') {
      update = true;
      const next = argv[i + 1];
      if (next && next.indexOf('--') !== 0 && next.indexOf('-Pptx') !== 0) {
        expectedPath = path.resolve(next);
        i += 1;
      }
    } else if (arg === '-Pptx' || arg === '--pptx') {
      pptxPath = path.resolve(argv[i + 1]);
      i += 1;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }
  return { update, expectedPath, pptxPath };
}

/**
 * 生成 deck 与期望清单。
 *
 * @param {{ pptxPath: string|null }} options 输出选项
 * @returns {Promise<{ deckPath: string, expected: object }>} 产物
 */
async function buildFixture(options) {
  const pptxModule = loadTsModule('src/pptxgen.ts');
  const PptxGenJS = pptxModule.default || pptxModule;
  const pptx = new PptxGenJS();

  const deckDir = options.pptxPath ? path.dirname(options.pptxPath) : fs.mkdtempSync(path.join(os.tmpdir(), 'pptx-com-fixture-'));
  fs.mkdirSync(deckDir, { recursive: true });
  const deckPath = options.pptxPath || path.join(deckDir, 'com-fixture.pptx');

  // 页面与配置一一对应：后面建期望清单时按同一顺序回读（D-70 位置配对）。
  const pageDefs = [];
  PAGES.forEach((page, pageIndex) => {
    const slide = pptx.addSlide();
    page.configs.forEach((config, effectIndex) => {
      const elId = `fx-p${pageIndex + 1}-e${effectIndex + 1}`;
      slide.addText(`P${pageIndex + 1}E${effectIndex + 1}`, { id: elId, x: 0.6, y: 0.6 + effectIndex * 0.9, w: 4, h: 0.6, fontSize: 14 });
      slide.addAnimation(elId, config);
    });
    pageDefs.push({ slide, pageNumber: pageIndex + 1, configs: page.configs, expect: page.expect || {} });
  });

  // D-53：先过静态校验，全绿才谈得上交给 PowerPoint。
  const report = pptx.validateAnimations();
  if (!report.ok) {
    const failedPages = report.pages.filter((page) => !page.report.ok).map((page) => page.pageNumber);
    throw new Error(`静态校验未通过：${report.summary} 失败页 ${failedPages.join(',')} 规则 ${report.failedRules.join(',')}`);
  }

  await pptx.writeFile({ fileName: deckPath });

  const pages = [];
  let totalEffects = 0;
  pageDefs.forEach((def) => {
    const pageReport = report.pages.find((page) => page.pageNumber === def.pageNumber);
    if (!pageReport) throw new Error(`静态报告里没有第 ${def.pageNumber} 页`);
    // 一条配置可能落成多段（combo 模板两段），按 `segments` 顺序消费静态条目（D-70 位置配对）。
    const entryConfigs = [];
    def.configs.forEach((config) => {
      const segments = config.segments === undefined ? 1 : config.segments;
      for (let s = 0; s < segments; s += 1) entryConfigs.push(config);
    });
    if (entryConfigs.length !== pageReport.report.effects.length) {
      throw new Error(
        `第 ${def.pageNumber} 页条目数不一致：配置 ${entryConfigs.length} 段 vs 静态报告 ${pageReport.report.effects.length} 条`
      );
    }
    const effects = pageReport.report.effects.map((effect, index) => {
      const config = entryConfigs[index];
      const repeatCount = config.repeatCount === undefined ? 1 : config.repeatCount;
      const autoReverse = config.autoReverse === true;
      const accelerateMachineVerifiable = def.expect.accelerateMachineVerifiable !== false;
      const decelerateMachineVerifiable = def.expect.decelerateMachineVerifiable !== false;
      return {
        index,
        effect: config.effect,
        family: FAMILY_BY_PRESET_CLASS[effect.presetClass] || null,
        trigger: TRIGGER_BY_STATIC[effect.trigger] || effect.trigger,
        durationMs: effect.expectedDuration,
        // 自动反向会把 PowerPoint 的时长读数翻倍（实测），本页时长不进机读比对。
        durationMachineVerifiable: def.expect.durationMachineVerifiable !== false && !autoReverse,
        triggerDelayTimeMs: config.delay === undefined ? 0 : config.delay,
        repeatCount,
        // D-80：口径未收敛前两种可能都放过（N 或 N*1000），收敛后由 05-05/05-06 写死。
        repeatCountComCandidates: [repeatCount, repeatCount * 1000],
        repeatCountCaliber: 'uncalibrated',
        autoReverse,
        // D-79：autoRev 落在行为级，COM 的 Timing 读不到 ⇒ 转人工 UAT。
        autoReverseMachineVerifiable: false,
        // D5-15：期望值 = COM 实测值。`expect.accelerate` / `expect.decelerate`
        // 是**显式的实测覆盖值**（行为级曲线 COM 读不回 ⇒ 读数恒为 0）；
        // 没给覆盖值时退回配置口径（toFraction），与改动前一致。
        accelerate: def.expect.accelerate !== undefined ? def.expect.accelerate : toFraction(config.accelerate),
        accelerateMachineVerifiable,
        decelerate: def.expect.decelerate !== undefined ? def.expect.decelerate : toFraction(config.decelerate),
        decelerateMachineVerifiable,
        // 效果级标记：只要有一项不可机读，就说明这条效果需要人工兜底。
        machineVerifiable: autoReverse ? false : accelerateMachineVerifiable && decelerateMachineVerifiable,
      };
    });
    totalEffects += effects.length;
    pages.push({ pageNumber: def.pageNumber, title: def.title, effectCount: effects.length, effects });
  });

  const expected = {
    generatedBy: 'tests/fixtures/com/generate-fixture.cjs',
    caliberNotes: {
      durationMs: '静态校验报告的 expectedDuration（链总时长口径，D-77/D-78 单一来源）',
      trigger: 'click | with | after（D-74：COM 的 1/2/3 在 harness 内翻译）',
      family: '静态报告 presetClass 映射：entr→in / exit→out / emph→attention / path→path（D-75）',
      repeatCount: 'XML 配置口径；repeatCountCaliber 未收敛前按 candidates 之一命中即通过（D-80）',
      machineVerifiable: 'false 表示该效果的相应属性 COM 读不到，比对跳过并转人工 UAT（D-67/D-79/D-84）',
      accelerateDecelerate:
        'D5-15：期望值 = COM 实测值。COM 的 Timing 只读得出**效果级** cTn 上的曲线；' +
        '引擎把用户给的曲线落在**行为级**（<p:cBhvr> 层）的 cTn 上 ⇒ 那些项 COM 读回来恒为 0 ' +
        '（cBhvr 层曲线 COM 读不回 ⇒ 机器不可验证，转人工 UAT）。' +
        '效果级的 path_right 是唯一例外（模板自带 accel/decel 写在效果级）⇒ COM 读得 0.5 / 0.5，' +
        '该项保持可机读。引擎的 accel/decel 落层不改（与真实 PowerPoint 语料逐条一致）。',
    },
    totalSlides: pages.length,
    totalEffects,
    pages,
  };

  return { deckPath, deckDir, expected, staticReport: report };
}

/**
 * 入口。
 *
 * @returns {Promise<void>} 无返回
 */
async function main() {
  const args = parseArgs(process.argv.slice(2));
  const { deckPath, expected } = await buildFixture({ pptxPath: args.pptxPath });

  if (args.update) {
    const target = args.expectedPath || DEFAULT_EXPECTED;
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, `${JSON.stringify(expected, null, 2)}\n`, 'utf8');
    console.log(`expected.json updated: ${path.relative(REPO_ROOT, target)}`);
  }

  console.log(
    `fixture deck: ${deckPath} | pages=${expected.totalSlides} | effects=${expected.totalEffects} | expected.json ${args.update ? 'written' : 'not written'}`
  );
}

module.exports = { buildFixture, PAGES, DEFAULT_EXPECTED, REPO_ROOT };

// 被 require 时只导出函数（测试复用同一份 deck + 期望清单，D-49 同源）；
// 直接 `node` 运行才走命令行入口。
if (require.main === module) {
  main().catch((error) => {
    console.error(`FAIL ${error && error.stack ? error.stack : error}`);
    process.exit(1);
  });
}
