# Phase 5 Research — 静态校验、PowerPoint 实测与回归测试（2026-12-02 刷新版）

> 面向**规划者**的研究报告。研究日期 **2026-12-02**（Asia/Shanghai）。仓库 `E:\git\PptxGenJS`，HEAD `5078a78a`，分支 `feat/wps-corpus-animation-library`（本会话实跑 `git rev-parse --short HEAD` / `git branch --show-current`）。
> **本文件整体覆盖旧版**（旧版建于 2026-11-19 的 168 模板 / 117 效果名 / 122 页 / 134 效果基线，该基线**已作废**）。
> 全部锁定决策来自 `.planning/phases/05-powerpoint/05-CONTEXT.md`（D5-01..D5-30，本会话全文读取 244 行）。
> **本报告不推翻任何一条 D5-NN**；遇到 D5-NN 内部的空档，记入 §Open Questions 并给默认建议。
>
> **provenance 约定**：每条离散事实（计数 / 常量 / 路径 / 环境变量名 / 行号）后面都带 `[VERIFIED: <file>:<lines>]`，表示**本会话打开该文件读到原文**。命令输出用 `[OBSERVED: <cmd> → exit N]` 标注。

---

## User Constraints

本阶段的边界与决策以 `.planning/phases/05-powerpoint/05-CONTEXT.md` 为准（[VERIFIED: 05-CONTEXT.md:1-244]）。下面只列**规划时必须知道**的硬约束。

### 1. 本阶段不做（Phase Boundary）

不新增动画效果类型、不新增对外 API 能力、不做放映级（人工观感）验收、不做 WPS/Impress 等第三方播放器兼容改造、不做 `duration` 模板时间模型重构 [VERIFIED: 05-CONTEXT.md:18]。**eslint 存量债本轮明确不修**（registry.ts 22 处 / gen-xml.ts+slide.ts 7 处），因为 `Object.hasOwn` 一族与仓库 tsconfig 的 `lib`（es2015/es2017.object）冲突，属架构级决定 [VERIFIED: 05-CONTEXT.md:95, 232-233]。

### 2. 基线归一（D5-01..D5-04）

| 决策 | 内容 | 落地真相源 |
|---|---|---|
| D5-01 | 库容口径全刷成 **103**（entr 56 / emph 22 / exit 24 / path 1），168 条作废 | `src/animations/MANIFEST.json` 的 `counts` 块 [VERIFIED: MANIFEST.json:16-26] |
| D5-02 | 「117 条效果映射全部可查」表述作废，改写「**103 个实例键**全部可查」；117 是**外部文档**口径（`E:/test/ppt/analysis/传入参数说明文档/animation-format.md`），**不作回归基准** | 05-CONTEXT.md:47 |
| D5-03 | **回归期望值的唯一真相源 = 生成器 / demo 脚本导出的常量**，测试**只读不改** | `scripts/gen-animation-templates.cjs` 导出面 + demo 新导出 |
| D5-04 | 两份语料并存：**42 页** = `tests/fixtures/real-samples/`（42 整页 XML + 42 行为片段）；**104 页** = `specs/wps-office-animation/动画XML配置/`（库内 103 条模板的**唯一来源**） | 05-CONTEXT.md:49-52 |

### 3. 审计测试组 4 与 demo 回归（D5-05..D5-09）

- **D5-05**：审计测试组 4 从 demo 脚本读基线常量，不再硬编码 122/134；逐规则断言（R1..R7 全覆盖、fail 全 0、pass+na == 页数）保持不变。
- **D5-06**：组 4 进 `npm test` 常态（只 spawn demo，不依赖 PowerPoint、不依赖仓外语料）。
- **D5-07**：demo 改 **fail fast**：任何效果生成失败 ⇒ 立即失败、**不写产物**、退出码非零。
- **D5-08**：demo **按模板能力给 duration**：从注册表 / MANIFEST 元信息读 `defaultDuration` / `chainLength`；**零链模板（`chainLength === 0`）给 1（原生）**，其余给 500；**不新增第二份例外名单**；103 个效果一个不落。
- **D5-09**：demo **导出** `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`，且与脚本内部的计算式**同源**。

### 4. 零链口径（D5-10..D5-12）

- **D5-10**：零链口径不动 —— `entrance_appear` 的 `chainLength === 0`，引擎「只接受原生 1ms duration，否则报错点名」是**正确行为**；**引擎一个字都不改**。
- **D5-11**：「原生时长」只从 MANIFEST / 注册表读，**不新建第二份数据源**。
- **D5-12**：零链模板值得**单独一条回归断言**（① 非 1ms duration ⇒ 报错且点名该效果；② 1ms ⇒ 通过）；**落点：`tests/animation-regression.test.cjs` 或 `tests/animation-validation.test.cjs`，不新开测试文件**。

### 5. 环境门控与 UAT 收口（D5-13..D5-17）

- **D5-13**：**凡是只依赖仓内夹具的断言一律进 `npm test` 常态**；只依赖外部环境的才门控。
  - 42 页真实语料段（`ANIMATION_VALIDATION_CORPUS=1`）⇒ **进常态**（夹具已在仓内）。
  - 审计组 1 / 组 2 之二 / 组 4（`ANIMATION_VALIDATION_PHASE05=1`）⇒ **进常态**。
  - COM 套件（`PPTX_TEST_COM_RUN=1`）⇒ **留门控**（无 Office 的机器会挂）；保留「本机没 Office ⇒ 打印 SKIPPED + exit 0；设 `PPTX_TEST_COM_REQUIRED=1` 则改为失败」。
- **D5-14**：COM 套件的 10 条失败全部修（9 条 accel/decel + 1 条族判定 + `--full` 硬编码）。
- **D5-15**：accel/decel 定案为「**COM 读回限制**，不是引擎 bug。引擎一个字不改，期望值按实测重生」；落地到 `tests/fixtures/com/expected.json` 并在 `caliberNotes` 写明。
- **D5-16**：族判定改用库内 `presetClass`，由 harness 直接解 pptx 读 `ppt/slides/slideN.xml`；**`EffectType` 数值区间启发式整条退役**；不采用 COM 的 `Effect.EffectInformation`；**不采用**「把 `presetClass` 写进 expected.json」。
- **D5-17**：阶段级收口本轮做 —— 能机器化的都机器化；真需要人眼的明确写成「人工 UAT 项」并**给验收步骤**。

### 6. 三条 code review warning（D5-18）

**WR-01 / WR-02 / WR-03 本轮修**（不另排一轮），修完更新 `deferred-items.md` [VERIFIED: 05-CONTEXT.md:91-95]。详见 §Architecture Patterns §7。

### 7. Claude's Discretion

函数与文件命名、JSON 字段命名、PowerShell 脚本内部结构、测试组织方式与断言写法、fixHint 文案、规则常量表排布、`03-UAT.md` 9 项逐条重判定的**措辞**（**归属**已由 D5-17 锁定）[VERIFIED: 05-CONTEXT.md:99]。

---

## Phase Requirements

| ID | 要求原文 | 本阶段交付 | 归属 |
|---|---|---|---|
| **VLD-01** | 「拼接结果经静态校验（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配）」[VERIFIED: .planning/REQUIREMENTS.md:45] | `src/animations/validate.ts` 纯函数 + R1..R7 + 写盘闸门 + 双层 API | Phase 5（SC1） |
| **VLD-02** | 「生成的 `.pptx` 经 PowerPoint COM 实测可打开，且 `Slide.TimeLine.MainSequence` 效果数量与配置一致」[VERIFIED: REQUIREMENTS.md:46] | `scripts/com-verify.ps1` + `tests/com-animation.test.cjs` + fixture 生成器 + 负向用例 | Phase 5（SC2） |
| **VLD-03** | 「回归测试纳入 `npm test`，覆盖模板库完整性、三种触发方式的拼接结构、编号唯一性」[VERIFIED: REQUIREMENTS.md:47] | `tests/animation-regression.test.cjs` + `tests/animation-validation.test.cjs` + 审计组 4 常态化 | Phase 5（SC3） |

**SC 原文**（[VERIFIED: .planning/ROADMAP.md:143-147]）：

- SC1 静态校验清单覆盖 6 条（cTn@id 唯一 / grpId↔bldLst 双向覆盖 / spid 存在 / nodeType 合法 / 首个效果非 afterEffect / presetClass 与行为树匹配）；任一项不满足即不通过并指出具体项。
- SC2 真实 PowerPoint（COM）打开，`MainSequence` 效果数与配置一致。
- SC3 `npm test` 跑通回归，覆盖模板库完整性（**168 条模板 + 117 条效果映射全部可查** —— **这两个数字已作废**，应改为 103 条模板 + 103 个实例键）、三种触发结构、编号唯一性。
- SC4 回归断言非空洞。

**追踪说明**：VLD-01/02/03 → Phase 5 [VERIFIED: REQUIREMENTS.md:97-99]。REQUIREMENTS.md 已注明 VLD-01 与 Phase 3 规则 4/5 属纵深防御、**不重复计需求**，故本阶段**不得改写 Phase 3 的错误契约** [VERIFIED: REQUIREMENTS.md:105]。

---

## Summary

**一句话**：Phase 5 不是新增能力，而是把三道已存在的闸门**修回真的能挡住问题**，并把「已锁基线」刷新到当前事实 —— 现在 `npm test` 的「17 文件 / 0 失败」是**门控后的假象**。

### 本会话实跑的关键事实（全部真实观测）

| # | 事实 | 观测 |
|---|---|---|
| 1 | `npm test` = 17 files / 0 failed，但**失败证据全在环境变量门控之后** | [OBSERVED: `node tests/run-all.cjs` → exit 0, "17 files / 0 failed", ~30 s] |
| 2 | 开 `ANIMATION_VALIDATION_PHASE05=1` ⇒ 审计测试 **50 项检查失败 5 项** | [OBSERVED: exit 1, "合计 50 项检查，失败 5 项"] |
| 3 | demo 实跑 **exit 1**，但**仍写出了 pptx**（1028675 字节 / 108 页 / 107 页带动画） | [OBSERVED: `node demos/node/demo_animation.js` → exit 1, `DEMO-BASELINE-FAIL  效果总数 110 ≠ 基线 111`] |
| 4 | 开 `PPTX_TEST_COM_RUN=1` ⇒ COM **175 条断言失败 10 条** | [OBSERVED: exit 1, "=== com-animation：175 条断言，10 条失败 ==="] |
| 5 | 42 页语料段本身是绿的，只是默认不跑 | [OBSERVED: `ANIMATION_VALIDATION_CORPUS=1 node tests/animation-validation.test.cjs` → exit 0, "合计 801 项检查，失败 0 项"] |
| 6 | 库容真相源 = **103**（entr 56 / emph 22 / exit 24 / path 1），语料 **104 页** | [VERIFIED: MANIFEST.json:16-26; scripts/gen-animation-templates.cjs:144-145, 185-187] |
| 7 | 真实语料夹具 = **42 整页 + 42 片段 = 84 份**（不是 41） | [VERIFIED: 目录列举 tests/fixtures/real-samples/*.xml → 84 项，slides 42 / fragments 42] |
| 8 | 唯一零链模板 = `entrance_appear`（`chainLength: 0` / `defaultDuration: 1`） | [VERIFIED: MANIFEST.json:359-373; src/animations/entrance.ts:41-48] |
| 9 | 真实 PowerPoint 在位：`C:/Program Files/Microsoft Office/Office15/`，COM version **15.0** | [OBSERVED: `New-Object -ComObject PowerPoint.Application` → "COM_OK version=15.0"；PS 5.1.18362.1171] |

### demo 当前基线（作废值 → 目标值）

| 口径 | 旧值（VOID） | 当前实跑 | D5-07/D5-08 修完后的目标 |
|---|---|---|---|
| 页数 | 122 | **108**（= 5 场景页 + 103 效果页） | 108 |
| 效果总数 | 134 | **110**（少 1：`entrance_appear` 挂不上） | **111**（= 103 + 8 场景效果） |
| trigger 分布 | 1:123 / 2:11 / 3:0 | **click 108 / with 2 / after 0** | **click 109 / with 2 / after 0** |
| 退出码 | 0 | **1**（但仍写产物） | 1（失败时）且**不写产物** |

[OBSERVED: 扫描 demo 产物的 `ppt/slides/slideN.xml` → 110 个带 `presetID` 的行为节点，nodeType 分布 `{clickEffect:108, withEffect:2, afterEffect:0}`，presetClass 分布 `{entr:62, exit:25, emph:22, path:1}`；COM harness 读同一 deck 得 `slides=108 effects=110 trigger={click:108,with:2}` ⇒ **XML 口径与 COM 口径逐条一致**]

> **交叉印证**：COM 读出的族分布是 `{in:63, out:25, attention:21, path:1}`，XML 读出的是 `{entr:62, exit:25, emph:22, path:1}` —— 差 1 条正好是 `emphasis_blink` 被启发式误判成 `in`（D5-16 的病灶）。

---

## Architectural Responsibility Map

| 关注点 | 位置 | 谁说了算 |
|---|---|---|
| 库容 / 语料页数 / 族计数 | `scripts/gen-animation-templates.cjs` 导出面 | [VERIFIED: gen-animation-templates.cjs:1321-1348] |
| 模板正文与元信息 | `src/animations/{entrance,emphasis,exit,path}.ts`（生成物，**勿手改**） | [VERIFIED: src/animations/entrance.ts:1-29 文件头] |
| 库容审计快照 | `src/animations/MANIFEST.json`（`counts` + 每条 `defaultDuration` / `chainLength` / `hasGrpId`） | [VERIFIED: MANIFEST.json:16-26, 28-42] |
| 查询面 / 注册表 | `src/animations/registry.ts`（运行时导出**恰 7 个符号**） | [VERIFIED: registry.ts:220-243; scripts/assert-registry-contract.cjs:59, 226-230] |
| 拼装引擎 | `src/animations/engine.ts`（`scaleChain` 零链分支、`applyBehaviorAttributes` 落层） | [VERIFIED: engine.ts:1545-1569, 573-656] |
| 静态校验 | `src/animations/validate.ts`（`VALIDATION_RULES` 文件内常量、**不导出**） | [VERIFIED: validate.ts:159-209] |
| 写盘闸门 | `src/gen-xml.ts` 的 `makeXmlSlide()` | [VERIFIED: gen-xml.ts:2272-2292] |
| 公开入口 | `src/slide.ts` / `src/pptxgen.ts` | [VERIFIED: slide.ts:383-396; pptxgen.ts:804-862] |
| 公开类型（双写） | `src/core-interfaces.ts` + `types/index.d.ts` | [VERIFIED: core-interfaces.ts:2307-2386] |
| COM harness | `scripts/com-verify.ps1`（stdout 纯 JSON / 诊断走 stderr） | [VERIFIED: com-verify.ps1:6-22, 187-194] |
| 期望清单 | `tests/fixtures/com/generate-fixture.cjs` → `expected.json`（**同源产出，非快照**） | [VERIFIED: generate-fixture.cjs:299-337; com-animation.test.cjs:361-367] |
| 语料目录路径 | `scripts/paths.cjs`（**唯一出口**） | [VERIFIED: paths.cjs:28-32, 69-78] |

**唯一真相源纪律**：模板改动只走 `scripts/` + `npm run gen:animations:check` 幂等闸门，**绝不手改 `src/animations/*.ts` 生成物** [VERIFIED: 05-CONTEXT.md:177]。

---

## Standard Stack

| 项 | 值 | 证据 |
|---|---|---|
| 运行时 | Node.js **v24.22.1** | [OBSERVED: `node --version` → v24.22.1] |
| 包管理 | npm（scripts: `test` / `test:com` / `gen:animations:check` / `animations:assert` / `registry:check` / `corpus:check`） | [VERIFIED: package.json:17-35] |
| 测试框架 | **无**。纯 Node `.cjs` + `check(label, actual, expected)` + `process.exit(1)` | [VERIFIED: tests/animation-phase05-audit.test.cjs:82-93; tests/run-all.cjs:35-60] |
| 依赖 | `jszip`（写盘/读包）、`typescript`（进程内转译 .ts）；**零新增运行时依赖** | [VERIFIED: package.json:42-47; tests/load-animation-module.cjs:11-13] |
| TypeScript | `typescript@^5.9.3`；`tsconfig.json` 的 `include` 只含 `src/**/*`（`types/` **不在**类型检查范围） | [VERIFIED: package.json:72; tests/animation-phase05-audit.test.cjs:511-513] |
| COM | Windows PowerShell **5.1.18362.1171**（`powershell.exe`），Microsoft Office **15.0** | [OBSERVED: PS 探针 → PS_VERSION=5.1.18362.1171 / COM_OK version=15.0] |
| zip 能力 | PowerShell 侧 `System.IO.Compression.FileSystem` 可用（`ZipFile.OpenRead`）；Node 侧 `jszip` 可用 | [OBSERVED: 探针 → ZIPFILE_ASSEMBLY_OK / EXPAND_ARCHIVE_OK；Node 侧 require('jszip') 已在 4 个测试文件里用] |
| 代码图谱 | 仓内**无** `.codegraph/` 索引（本会话全程直接读源文件） | [OBSERVED: 目录列举 .codegraph/* → 空] |

### Package Legitimacy Audit

**本阶段不需要新增任何依赖**。所有需要的能力都已在仓内：

- 读 pptx 里的 `ppt/slides/slideN.xml` ⇒ `jszip`（已在 dependencies，package.json:46；现成用法见 `tests/com-animation.test.cjs:321-336` 的 `dumpSlideXml`）。
- 读 `.ts` 源码 ⇒ `tests/load-animation-module.cjs` 的 `loadTsModule()`（进程内转译，不依赖 `npm run build`）[VERIFIED: load-animation-module.cjs:29-86]。
- 读 `MANIFEST.json` ⇒ `require('fs').readFileSync` + `JSON.parse`（测试里已有先例：`tests/animation-phase05-audit.test.cjs:511`）。

---

## Architecture Patterns

### 1. 单源导出的真相源模式（D5-03 的落地范式）

**既有样板**（`scripts/gen-animation-templates.cjs`）：

``js
// scripts/gen-animation-templates.cjs:144-145
const LIBRARY_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };
const EXPECTED_LIBRARY_TOTAL = 103;
// :185-187
const EXPECTED_CORPUS_PAGES = 104;
const EXPECTED_CORPUS_KEYS = 103;
const EXPECTED_CORPUS_BODIES = 103;
``

**导出面**（关键是「赋值必须早于 CLI 块」，注释已写明原因）：

``js
// scripts/gen-animation-templates.cjs:1317-1348
// 导出面必须先于 CLI 块完成赋值：harness 的 loadGenerator() 会在一次 CLI 运行
// 内部回 require 本文件，导出面若还没赋值，它拿到的就是一个空对象。
module.exports = {
  LIBRARY_COUNTS,
  GRP_ID_INJECTION_KEYS,
  EXPECTED_GRP_ID_CORPUS_NATIVE,
  EXPECTED_GRP_ID_INJECTED,
  EXPECTED_LIBRARY_TOTAL,
  EXPECTED_CORPUS_PAGES,
  EXPECTED_CORPUS_KEYS,
  EXPECTED_CORPUS_BODIES,
  D3_26_DEFAULT_DURATIONS,
  generateAll, checkAll, extractTemplates, extractRawContainers, placeholderize,
  readMeta, readCorpus, parseHeader, computeDefaultDuration, computeChainLength,
  collectSegments, collectEasing,
};

if (require.main === module) { … }
``
[VERIFIED: gen-animation-templates.cjs:144-145, 185-187, 1317-1348]

**测试侧只读不改**（既有样板）：

``js
// tests/animation-regression.test.cjs:145-160
const generator = require('../scripts/gen-animation-templates.cjs');
const LIBRARY_COUNTS = generator.LIBRARY_COUNTS || {};
const EXPECTED_LIBRARY_TOTAL = generator.EXPECTED_LIBRARY_TOTAL || 0;
const EXPECTED_CORPUS_PAGES = generator.EXPECTED_CORPUS_PAGES || 0;
check('语料页数 == 104', EXPECTED_CORPUS_PAGES, 104);
check('模板总数 == 103', EXPECTED_LIBRARY_TOTAL, 103);
``
[VERIFIED: tests/animation-regression.test.cjs:145-160]

``js
// tests/animation-exit.test.cjs:90-96
check('生成器常量的退场条数 == 24', generator.LIBRARY_COUNTS.exit, 24);
check('模板总数 == 103', generator.EXPECTED_LIBRARY_TOTAL, 103);
check('语料页数 == 104', generator.EXPECTED_CORPUS_PAGES, 104);
``
[VERIFIED: tests/animation-exit.test.cjs:90-96]

> **注意**：`tests/animation-regression.test.cjs:159-160` 与 `animation-exit.test.cjs:91-92` 把 104/103 **又抄了一份**做断言期望值 —— 这是「单源」的**反面**（数字仍可能漂移）。本轮不必扩大范围，但**新增**的断言必须走导出常量，不要再抄。

### 2. demo 导出基线常量的可行机制（D5-09 的关键约束）

demo 是 **ESM**（`demos/node/package.json` 有 `"type": "module"`）[VERIFIED: demos/node/package.json:8]，脚本里用了 `import.meta.url` [VERIFIED: demos/node/demo_animation.js:53-54]。**它目前没有任何 `export`，也不导出常量** [VERIFIED: 在 demos/node/*.js 里 grep export → 0 命中]。

**本会话实测的三条机制边界**：

| 机制 | 实测结果 | 结论 |
|---|---|---|
| `require('demos/node/demo_animation.js')` | **FAILED `ERR_REQUIRE_ASYNC_MODULE`**：「require() cannot be used on an ESM graph with top-level await」 | CJS 测试**不能** require 这个 demo（它有顶层 `await`） |
| `await import('.../demo_animation.js')` | **能 import**，但**会执行整个 demo**（本会话 import 时 demo 真的建了 deck 并跑完打印） | 直接 import 会带来副作用 ⇒ 必须先给 demo 加 main-guard |
| ESM 里 `import mod from './x.cjs'` | **OK**：「ESM->CJS default import OK: 5 6」 | **ESM demo 可以 import CJS 模块** ⇒ 共享常量放 `.cjs` 是最短路径 |
| `require('x.mjs')`（无顶层 await） | OK：「require(esm no TLA) OK -> 42」 | Node 24 支持 require(ESM)，但**本 demo 有 TLA，不适用** |

[OBSERVED: 本会话探针 .planning/debug/p05-esm-probe.cjs / p05-esm-cjs-probe.cjs / p05-demo-import-probe.cjs / p05-guard-probe.cjs]

**推荐形状（供规划取舍）**：

1. 新增一个**极小的 CJS 基线模块**（如 `demos/node/demo_animation_baseline.cjs`），里面**自己**从注册表算 `EFFECT_COUNT`（`listEffects().length`）与两个派生常量，并 `module.exports = { EFFECT_COUNT, EXPECTED_PAGE_COUNT, EXPECTED_EFFECT_TOTAL }`。
2. demo（ESM）用 `import baseline from './demo_animation_baseline.cjs'` 读它（**ESM→CJS 默认导入已实测可用**），**内部计算式与导出常量同源**（D5-09 的硬要求）。
3. 测试侧（CJS）直接 `require('../demos/node/demo_animation_baseline.cjs')`。
4. 若坚持让 demo 本身 `export`，则必须同时加 main-guard（`process.argv[1]` 与 `fileURLToPath(import.meta.url)` 比对）避免 import 时跑副作用 —— 该写法本会话已验证可行（探针输出「imported EXPECTED_PAGE_COUNT=108」且**没有**副作用行）。

> ⚠️ **实测警告**：`demos/node/demo_animation.js` 末尾有 `process.exit(1)`（基线断言失败时）[VERIFIED: demo_animation.js:423-426]，**任何 import 它的进程都会被一起杀掉**（本会话 import 探针就是这样终止的）。⇒ 共享常量**不要**放在 demo 的执行路径上。

### 3. Duration-from-capability（D5-08 的确切取数路径）

**引擎零链分支**（**不改**）：

``ts
// src/animations/engine.ts:1554-1561
// 零链分支（D3-25 / PRM-01）：没有可缩放的段落。
if (!scaling.length || chainLength <= 0) {
  if (userDuration !== 1) {
    throw engineError(
      `${label} 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。`,
      api
    );
  }
``
[VERIFIED: engine.ts:1536-1569]

**零链模板的元信息**：

``json
// src/animations/MANIFEST.json:359-373
{
  "key": "entrance_appear",
  "presetClass": "entr",
  "presetId": 1,
  "presetSubtype": 0,
  "slides": [ 1 ],
  "defaultDuration": 1,
  "chainLength": 0,
  "easing": null,
  "hasFormula": false,
  "hasGrpId": true,
  "behaviour": "set"
}
``
[VERIFIED: MANIFEST.json:359-373]

``ts
// src/animations/entrance.ts:41-48
source: 'corpus',
defaultDuration: 1,
chainLength: 0,
segments: [ { dur: 1, delay: 0, scales: false } ],
hasFormula: false,
``
[VERIFIED: entrance.ts:41-48]

**关键事实：`chainLength` 在注册表条目里**没有**，只在模板记录里**有**：

``ts
// src/animations/registry.ts:229-241（注册表条目构造）
ANIMATION_REGISTRY[key] = {
  effect: key, type, presetKeys: [key],
  presetClass: template.presetClass, presetId: template.presetId, presetSubtype: template.presetSubtype,
  directionEncoding: 'none', match: 'exact', defaultFill: 'hold',
  defaultDuration: template.defaultDuration,   // ← 只有 defaultDuration
  source: 'corpus',
};
``
[VERIFIED: registry.ts:229-241；实测 registryEntryHasChainLength=false，registryEntryAppear 的 defaultDuration=1]

**⇒ 三条候选取数路径（成本递增）**：

| 路径 | 取数方式 | 成本 / 风险 |
|---|---|---|
| **A（推荐）** 模板记录 | `loadTsModule('src/animations/entrance.ts')` 等四个模块，直接读 `entranceTemplates[key].chainLength` / `.defaultDuration` | **零 API 变更**；demo 本来就在用 `loadTsModule` |
| B MANIFEST | `JSON.parse(fs.readFileSync('src/animations/MANIFEST.json'))`，按 key 查 `chainLength` | 零 API 变更；但 MANIFEST 自己声明是「**审计快照，不是引擎的运行期输入**」[VERIFIED: MANIFEST.json:14]，用作运行期数据源语义不合 |
| C 注册表加字段 | 在 `EffectMapping` 加 `chainLength` 并从模板记录透传 | **要双写公开类型**（`src/core-interfaces.ts` + `types/index.d.ts`）[VERIFIED: core-interfaces.ts:2154-2185]，且会改变 103 条注册表条目的形状（`tests/animation-registry.test.cjs:162-185` 逐条断言条目字段）—— **成本最高** |

**本会话实测的「能力取数」结果**（探针 p05-demo-sim-probe.cjs）：

- `listEffects()` = **103**；
- **每个效果名都能在模板表里找到记录**（effectsWithoutTemplateRecord=[]）；
- 零链效果 = **只有 `entrance_appear`**，`defaultDuration = 1`；
- 注册表的 `defaultDuration` 与模板记录的 `defaultDuration` **103/103 完全一致**；
- 因此 D5-08 的规则「`chainLength === 0` ⇒ 1；否则 500」可被**完整实现、103 个效果一个不落**。

> **注意 D5-08 与 `defaultDuration` 的关系**：`defaultDuration` 是「整条链的总长」（`entrance_fade`=500 / `entrance_bounce`=1822 / `emphasis_teeter`=560），**不是** D5-08 要的 500。⇒ 判定条件必须用 **`chainLength === 0`**，不能只看 `defaultDuration`。

**当前 demo 硬编码 500 的具体位置**（一处，103 个效果共用）：

``js
// demos/node/demo_animation.js:208-227
effects.forEach((effect, index) => {
  …
  try {
    const xml = attachAnimation(slide, slideNo, elId, { effect, duration: 500 });   // ← :215 硬编码
    …
  } catch (err) {
    failures.push({ effect, message: err && err.message ? err.message : String(err) });   // ← :225 只记录，不中断
  }
});
``
[VERIFIED: demo_animation.js:208-227]

⇒ `entrance_appear`（零链）拿到 500 ⇒ 引擎抛错 ⇒ 进 `failures` 数组 ⇒ **循环继续、页照建、pptx 照写** ⇒ 最终只由基线断言「效果总数 110 ≠ 基线 111」兜住 [VERIFIED: demo_animation.js:370-375, 402-427]。

### 4. 现有门控机制全表（D5-13 的落点依据）

| 环境变量 | 读取位置 | 门控什么 | 未设时语义 |
|---|---|---|---|
| `ANIMATION_VALIDATION_PHASE05` | `tests/animation-phase05-audit.test.cjs:68`：`const PHASE05_GATE = process.env.ANIMATION_VALIDATION_PHASE05 === '1';` | 组 1（42 页真实语料夹具守门）、组 2 之二（期望清单同源产出）、**组 4（demo 基线闸门）** | 整段 **SKIP**，打印「跳过的段不计入断言数」[VERIFIED: audit:564-573] |
| `ANIMATION_VALIDATION_CORPUS` | `tests/animation-validation.test.cjs:46`：`const CORPUS_GATE = process.env.ANIMATION_VALIDATION_CORPUS === '1';` | **场景八：42 整页 + 42 片段真实语料自检** | 场景八 SKIP，**其余场景照跑**（规则注入等仍进断言数）[VERIFIED: validation:1194-1201] |
| `PPTX_TEST_COM_RUN` | `tests/com-animation.test.cjs:475-479`：`if (process.env.PTX_TEST_COM_RUN !== '1') { … process.exit(0); }` | 整个 COM 套件（fixture 正例 + 负例 + `--full`） | **确定性 SKIP + exit 0**，连 COM 探测都不做 |
| `PPTX_TEST_COM_REQUIRED` | `tests/com-animation.test.cjs:488-492` | 仅当 COM **不可用**时：设 `1` ⇒ 改为失败 exit 1 | 不设 ⇒ SKIPPED + exit 0 |
| `REAL_SAMPLES_SLIDES` / `REAL_SAMPLES_FRAGS` | `tests/animation-phase05-audit.test.cjs:190-191`、`scripts/copy-real-samples.cjs:21-22` | 仓外源语料目录（逐字节比对用） | 目录不存在 ⇒ **按 na 记**（不算 pass、不算失败）[VERIFIED: audit:226-250] |

[VERIFIED: audit:68, 188-191, 564-573; validation:46, 1194-1201; com-animation:475-492; copy-real-samples:21-24]

**SKIPPED-vs-pass 的关键细节（规划必须注意）**：

- 审计测试未设门控时输出「**合计 31 项检查，失败 0 项**」——**组 1/2 之二/组 4 的断言根本没进计数** [OBSERVED: `node tests/animation-phase05-audit.test.cjs` → exit 0, "合计 31 项检查，失败 0 项"]。
- 设门控后是「**合计 50 项检查**」 ⇒ 门控段贡献 **19 项** [OBSERVED: `ANIMATION_VALIDATION_PHASE05=1 …` → exit 1, "合计 50 项检查，失败 5 项"]。
- 验证测试未设门控是「**合计 209 项检查**」，设 `ANIMATION_VALIDATION_CORPUS=1` 是「**合计 801 项检查**」 ⇒ 语料段贡献 **592 项** [OBSERVED 两个命令的 "合计 … 项检查，失败 0 项"]。

⇒ **D5-13「进常态」后 `npm test` 的断言总数会显著上升**，规划时的验证命令期望值要按新的实测总数写，不要沿用 31/209。

### 5. COM harness 族判定的现状与改法（D5-16）

**现状（要退役的启发式）**：

``powershell
# scripts/com-verify.ps1:43-61
<#
  msoAnimEffect → 四族粗分类区间表（D-75 / D-76）。
  本表只存在于本脚本内：不进库代码、不进期望清单。
  口径（Office 15 实测校准，fixture 逐条核对）：
    - 退场效果与入场效果共用 EffectType 数值（fadeOut 与 fadeIn 同为 10），
      只能靠 Effect.Exit（msoTrue = -1）区分 ⇒ Exit 非 0 一律归 'out'；
    - path 族实测 EffectType=137 ⇒ 100..199 归 'path'；
    - attention 族实测 52/59/63/64/75/80/82 ⇒ 52..99 归 'attention'；
    - 0..51 归 'in'（含个别参数化效果 PowerPoint 映射出的 0）；
    - >= 200 未实测 ⇒ 'unknown'（保留原始枚举，绝不猜）。
#>
function Get-EffectFamily {
  param([int]$EffectType, [int]$ExitFlag)
  if ($ExitFlag -ne 0) { return 'out' }
  if ($EffectType -ge 100 -and $EffectType -le 199) { return 'path' }
  if ($EffectType -ge 52 -and $EffectType -le 99) { return 'attention' }
  if ($EffectType -ge 0 -and $EffectType -le 51) { return 'in' }
  return 'unknown'
}
``
[VERIFIED: scripts/com-verify.ps1:43-61]

**它为什么错**（本会话实测：`emphasis_blink` 的 presetID=35、presetClass=emph）：

``
slide6 effectType=0 family=in trigger=click accel=0 decel=0
``
[OBSERVED: 对 fixture deck 跑 `scripts/com-verify.ps1` 后逐条打印 —— `emphasis_blink` 的 `EffectType=0` ⇒ 被区间表判成 `in`，而库内是 `emph` ⇒ 期望 `attention`]

**同时暴露的第二个问题**：`slide4 exit_fade` 的 `EffectType=10`（与入场 fade 同值），靠 `Exit` 标志才判成 `out` —— 也就是说**同一个数值在不同效果上代表不同族**，数值区间根本不是族。

**改法可行性（本会话已实测）**：

- **PowerShell 侧解 zip 可行**：`Add-Type -AssemblyName System.IO.Compression.FileSystem` + `[System.IO.Compression.ZipFile]::OpenRead($PptxPath)` → 取 entry `ppt/slides/slide6.xml` → 正则抓 `presetClass`。实测输出：`ENTRIES=91` / `MATCH presetID=35 presetClass=emph` [OBSERVED: 探针 .planning/debug/p05-zip-read.ps1]。
- **Node 侧解 zip 也可行**（仓内已有先例）：`tests/com-animation.test.cjs:321-336` 的 `dumpSlideXml` 就是 `require('jszip')` + `zip.file('ppt/slides/slide' + pageNumber + '.xml')` [VERIFIED: com-animation.test.cjs:321-336]。
- **顺序口径**：`MainSequence` 的顺序 = slide 内**文档序**里带 `presetID` 的行为节点顺序。本会话对 14 页 fixture 全量核对：xmlFamilies 与 expected **14/14 逐页逐项一致**（含第 9 页的三效果页 `["in","out","in"]`）[OBSERVED: 探针 p05-order-probe.cjs]。
- **与 COM 的口径一致性**：demo deck 上「XML 扫出的 110 个节点」与「COM 读出的 110 条效果」**完全对齐**（数量、trigger 分布都一致）[OBSERVED: 见 §Summary 表格]。

> **给规划者的落点建议**：族判定改成「从产物 XML 按 MainSequence 顺序读 `presetClass`，映射 entr→in / emph→attention / exit→out / path→path」。映射表**已经在仓内有两份**（`src/animations/registry.ts:196-201` 的 `FAMILY_BY_CLASS`；`tests/fixtures/com/generate-fixture.cjs:58` 的 `FAMILY_BY_PRESET_CLASS`）[VERIFIED]。**不要**新建第三份。

### 6. accel/decel 的读回限制（D5-15 的取证链）

**引擎落层（不改）**：

``ts
// src/animations/engine.ts:606-615
// ② accel / decel / autoRev：落在每个计时行为的 <p:cBhvr> 层。
const useBehaviorLayer = BEHAVIOR_ATTR_TARGET === 'behavior';   // engine.ts:190 → 'behavior'
const behaviorStarts = useBehaviorLayer ? behaviorCtnStarts(segment) : [];
const fellBack = useBehaviorLayer && behaviorStarts.length === 0;
…
// :639-653 ③ 效果级 cTn 上模板自带的 accel / decel 也要清掉（path_right 是唯一例外）
``
[VERIFIED: engine.ts:190, 606-615, 639-653]

**真实语料与 WPS 语料的落层取证**（本会话用探针 p05-accel-probe.cjs 逐文件抽取上下文）：

| 文件 | accel/decel 个数 | 落层 | 证据片段 |
|---|---|---|---|
| `specs/…/slide063_path_right.xml` | 2 | **效果级 cTn**（presetID=63 presetClass=path 那一层） | `<p:cTn id="5" presetID="63" presetClass="path" presetSubtype="0" accel="50000" decel="50000"` |
| `specs/…/slide079_entrance_bounce.xml` | 4 | **cBhvr 层** | `<p:cBhvr><p:cTn id="14" dur="166" decel="50000"` |
| `specs/…/slide093_entrance_spinner.xml` | 1 | **效果级 cTn** | `<p:cTn id="5" presetID="49" presetClass="entr" … decel="100000"` |
| `tests/fixtures/real-samples/slide30.xml` | 2 | **效果级**（与 path_right 同构） | 同上 |
| `tests/fixtures/real-samples/slide34.xml` | 4 | **cBhvr 层**（与 entrance_bounce 同构） | 同上 |
| `tests/fixtures/real-samples/slide38.xml` | 1 | **效果级** | 同上 |

[OBSERVED: 探针 p05-accel-probe.cjs 输出 —— WPS 语料与 42 页真实语料**逐条同构**]

**库内唯一的效果级例外**：

``ts
// src/animations/path.ts:40
'<p:cTn id="__ID__" presetID="63" presetClass="path" presetSubtype="0" accel="50000" decel="50000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__">…'
``
[VERIFIED: src/animations/path.ts:40；在 src/animations/path.ts 里 grep accel= → 1 hit]

**COM 实测读数**（本会话对 fixture deck 逐条打印）：

``
slide7 effectType=149 family=path trigger=click accel=0.5 decel=0.5   ← path_right（效果级）读得到
slide2 effectType=10  family=in   trigger=click accel=0   decel=0     ← entrance_fade（cBhvr 层）读不到
``
[OBSERVED: COM harness 逐条读数]

**⇒ 结论（与 D5-15 一致，且已被本会话复现）**：COM **只读得出效果级 cTn 上的曲线**；cBhvr 层的曲线读出来恒为 0。**引擎一个字不改**；`expected.json` 的 `accelerate` / `decelerate` 按**实测值**重生（cBhvr 层的效果读 0、效果级的 `path_right` 读 0.5），并在 `caliberNotes` 写明「cBhvr 层曲线 COM 读不回 ⇒ 机器不可验证，转人工 UAT」。

**当前 expected.json 里被这条推翻的值**（10 条失败中的 9 条来自这里）：

| 页 | 效果 | 期望 | COM 实测 | 归属 |
|---|---|---|---|---|
| p2 | entrance_fade | accelerate 0.5 | **0** | cBhvr 层 |
| p3 | entrance_wipe_top | decelerate 0.5 | **0** | cBhvr 层 |
| p7 | path_right | accelerate 0 / decelerate 0 | **0.5 / 0.5** | 效果级（模板自带） |
| p8 | entrance_bounce | decelerate 0.25 | **0** | cBhvr 层 |
| p10 | entrance_fade | decelerate 0.5 | **0** | cBhvr 层 |
| p12 | exit_fly_top | decelerate 0.25 | **0** | cBhvr 层 |
| p13 | exit_fly_left | decelerate 0.5 | **0** | cBhvr 层 |
| p14 | exit_fade | accelerate 0.5 | **0** | cBhvr 层 |

[VERIFIED: `tests/fixtures/com/expected.json`：p2 accelerate=0.5 在 :61；p7 accelerate=0 / decelerate=0 在 :201-203；p8 decelerate=0.25 在 :231；OBSERVED: COM 日志 .planning/debug/p05-com-run.log 的 9 条 FAIL 行]

**已有的 `MachineVerifiable` 逃生阀**（改期望值时可直接用）：

``js
// tests/fixtures/com/generate-fixture.cjs:269-292
const accelerateMachineVerifiable = def.expect.accelerateMachineVerifiable !== false;
const decelerateMachineVerifiable = def.expect.decelerateMachineVerifiable !== false;
…
accelerate: toFraction(config.accelerate),
accelerateMachineVerifiable,
decelerate: toFraction(config.decelerate),
decelerateMachineVerifiable,
machineVerifiable: autoReverse ? false : accelerateMachineVerifiable && decelerateMachineVerifiable,
``
[VERIFIED: generate-fixture.cjs:269-292]

⇒ 三条落地路线（规划取舍）：

- **路线 A（改期望值）**：把 cBhvr 层效果的 `accelerate` / `decelerate` 期望值改成 **0**（实测值），并在 `caliberNotes` 写明读不回。
- **路线 B（标不可机读）**：把这些效果的 `accelerateMachineVerifiable` / `decelerateMachineVerifiable` 设 `false` ⇒ 比对跳过、转人工 UAT。
- **路线 C（A+B 混合，D5-15 的直译）**：期望值改成实测 0 **且** `caliberNotes` 写明「机器不可验证，转人工 UAT」。

> D5-15 原文明确「期望值按**实测值**重生（cBhvr 层的效果读 0、效果级的 path_right 读 0.5）」⇒ 路线 A/C 是决定性口径；路线 B 单独用会与 D5-15 文字冲突。

### 7. 三条 code review warning 的现状与修法（D5-18）

#### WR-01 —— 写盘 catch 把整页渲染异常都改写成「动画时序渲染失败」

- **登记位置**：`.planning/phases/05-powerpoint/deferred-items.md:30-37`（status: open）[VERIFIED: deferred-items.md:30-37]。
- **当前代码**：`src/gen-xml.ts:2272-2292` 的 `makeXmlSlide()`，try/catch 包住 **`renderSlideXml(slide)` 整页渲染**：

``ts
// src/gen-xml.ts:2272-2291
export function makeXmlSlide(slide: PresSlide): string {
  const pageNumber = animationValidationPageNumber(slide);
  let slideXml: string;
  try {
    slideXml = renderSlideXml(slide);
  } catch (error) {
    // WR-02：写盘路径上抛出的异常一律以 'ERROR: write() error: ' 开头，…
    // eslint-disable-next-line preserve-caught-error
    throw new Error(
      `${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`
    );
  }
  const report = buildSlideValidationReport(slide, slideXml);
  if (!report.ok) {
    throw new Error(buildAnimationValidationError(slide, report));
  }
  return slideXml;
}
``
[VERIFIED: gen-xml.ts:2272-2292]

- **症状**：非法超链接（`src/gen-xml.ts:1290` / `src/gen-objects.ts:697` 抛错）被写成「第 1 页动画时序渲染失败：ERROR: 'hyperlink requires either …'」，并配一条只谈 `addAnimation()` 的 fixHint（`ANIMATION_RENDER_FAILURE_FIX_HINT`，`gen-xml.ts:2029-2032`）[VERIFIED: 05-REVIEW.md:104-110]。
- **修法形状**（评审给的方案）：**只给动画渲染段加保护**，非动画错误保持原样冒泡：

``ts
const slideXml = renderSlideXml(slide);           // 非动画错误保持原样冒泡
let report: AnimationValidationReport;
try {
  report = buildSlideValidationReport(slide, slideXml);
} catch (error) {
  throw new Error(`ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`);
}
``
[VERIFIED: 05-REVIEW.md:114-127]

> ⚠️ **规划注意**：`renderSlideXml()` 渲染的是**整页**（`slideObjectToXml(slide)` + `clrMapOvr` + 时序）[VERIFIED: 05-REVIEW.md:104]。**动画渲染本身**在 `buildSlideValidationReport()` 里重入（→ `validateAnimationTiming`）[VERIFIED: gen-xml.ts:2325-2331]。⇒ 要精确区分「动画失败」与「整页失败」，需要把渲染拆成「非动画部分」与「动画部分」两段，或按错误来源分流（评审给了两条备选）。

#### WR-02 —— 闸门关闭时渲染失败被折算成 ok=true

- **登记位置**：`deferred-items.md:39-46`（status: open）[VERIFIED: deferred-items.md:39-46]。
- **当前代码**：`src/gen-xml.ts:2198-2222` 的 `applyAnimationValidation()`：

``ts
// src/gen-xml.ts:2204-2222
if (!enabled) {
  const skipMessage = `动画静态校验已跳过：第 ${pageNumber} 页（pptx.options.validateAnimations = false）`;
  pushAnimationValidationWarning(slide, skipMessage);
  return {
    ok: true,                 // ← 渲染失败时也是 true
    pageNumber,
    skipped: true,
    skipReason: skipMessage,
    rules: report.rules.map((rule) => ({ ...rule, status: 'na', violations: [] })),
    effects: [],
    errors: report.errors,    // ← 渲染错误仍留在 errors 里
  };
}
``
[VERIFIED: gen-xml.ts:2198-2222]

- **契约矛盾**：`src/animations/validate.ts:139-144` 写明「渲染根本没跑起来时（例如动画目标 ID 在页面上找不到），原因记在这里，**ok 恒为 false**」，双写位置 `src/core-interfaces.ts:2351-2360` 与 `types/index.d.ts`（`AnimationValidationReport.ok`）[VERIFIED: validate.ts:139-144; core-interfaces.ts:2351-2360]。
- **summary 吞错误**：`src/pptxgen.ts:852-861` 的「全部跳过」分支只拼 `skipReason` + 「未执行任何规则，共 N 个动画效果。」，**不带错误条数**（只有「正常执行」分支才有「，Y 项渲染错误」）[VERIFIED: pptxgen.ts:852-861]。
- **修法形状**：

``ts
// src/gen-xml.ts:2204-2222（示意）
if (!enabled) {
  const hasRenderError = report.errors.length > 0;
  return { ok: !hasRenderError, pageNumber, skipped: true, skipReason: skipMessage, rules: …, effects: [], errors: report.errors };
}
``
并给 `src/pptxgen.ts:855-856` 的 summary 带上错误计数（例如「……，未执行任何规则，**1 项渲染错误**，共 N 个动画效果。」）
[VERIFIED: 05-REVIEW.md:167-185]

> ⚠️ **公开类型联动**：`ok` 的语义在 `src/core-interfaces.ts` + `types/index.d.ts` **双写**（`AnimationValidationReport`），改动若涉及字段语义要在**两处**同步（既有的双写一致性断言在 `tests/animation-phase05-audit.test.cjs:449-553` 的组 5）[VERIFIED: audit:449-553]。

#### WR-03 —— 校验上下文未套用引擎的方向落地

- **登记位置**：`deferred-items.md:48-54`（status: open）[VERIFIED: deferred-items.md:48-54]。
- **当前代码**：`src/gen-xml.ts:2104-2151` 的 `resolveAnimationContextEffect()` —— 注释说「查表口径与引擎一致（`src/animations/engine.ts` 的 `resolveEffectConfig()`）」[VERIFIED: gen-xml.ts:2095-2103]，但 effect 分支只做 `resolveEffect(config.effect, { params: config.params })`（**没有方向落地**）[VERIFIED: gen-xml.ts:2123-2145]。
- **但方向面在 Phase 4 已被物理退役**：`src/animations/registry.ts:568-576` 的 `resolveEffect()` 对 `options.direction !== undefined` **直接抛错**（`E-ANIM-104`），`params` 白名单为空也抛错（`E-ANIM-105`）[VERIFIED: registry.ts:561-589]；`src/animations/engine.ts:1177-1180` 同样拒绝 `config.direction` [VERIFIED: engine.ts:1177-1180]；四个方向落地符号（`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `listParamsKeysForPresetKey` / `validateParamsForPresetKey`）已**从 registry.ts 物理删除**并由守卫钉死 [VERIFIED: scripts/assert-registry-contract.cjs:45-56, 798-806]。
- **仓库现状**：`DIRECTION_LANDINGS` / `applyDirectionPreset` 在 `src/` 下 **0 命中**（只在 `.planning/archive/` 与旧文档里出现）[OBSERVED: 全仓 grep → 只命中 .planning/STATE.md、05-CONTEXT.md、archive 目录]。
- **⇒ 对规划者的结论**：**WR-03 的原始复现路径已不存在**（`fxWipeIn`、`--ppt-wipe-left` 这类方向参数在库内已被拒）。修法的形状因此变成：

  1. **删除/改正** `gen-xml.ts:2098` 的「与引擎一致」注释，让它描述**当前**口径（无方向落地、方向折进键名）；
  2. 补一条断言：**方向面已退役**（传 `direction` / `params` ⇒ 抛错）—— 这是 D5-18「修完更新 deferred-items.md」的落点；
  3. 若规划坚持保留「上下文必须与实际渲染同源」的**一般性**保障，则把断言做成「ctx 的 presetKey 必须等于引擎实际渲染用的模板键」，**在当前库内等价于「ctx 的 presetKey 等于 resolveEffect 命中的唯一键」**（可断言、且不引入新 API）。

- **评审原始描述**见 `05-REVIEW.md:187-213` [VERIFIED: 05-REVIEW.md:187-213]。

> **范围提示**：D5-18 明确「另两条 eslint 存量债**本轮仍不修**」[VERIFIED: 05-CONTEXT.md:95]。本会话实测 eslint 现状：`registry.ts` 单独跑 **10 errors / 3 warnings**；`gen-xml.ts + slide.ts` **7 errors / 38 warnings**；三文件合计 **58 problems (17 errors, 41 warnings)**，退出码 **1** [OBSERVED]。deferred-items.md 里写的「22 处」已是更早一轮的计数 [VERIFIED: deferred-items.md:7-13]，登记数字与现值不符但**性质不变**（存量债，本轮不修）。

### 8. 零链回归断言的落点（D5-12）

**现有覆盖（已经存在，但位置与 D5-12 的落点不同）**：

``js
// tests/animation-engine.test.cjs:798-838
// ── 零链：entrance_appear 只有一段 1ms 的显隐 set，只接受原生 1ms ────────
checkTrue('零链：entrance_appear 缺 duration 抛错', appearNoDuration.error !== null);
checkTrue('零链：缺 duration 的文案是「duration 必填」并建议 1ms', …);
checkTrue('零链：duration=1 原生渲染不抛错', appearNative.error === null);
check('零链：原生渲染只有一段数值 dur 节点', chainParts(appearNative.xml).length, 1);
check('零链：原生渲染跨度精确为 1ms', chainSpan(appearNative.xml), 1);
checkTrue('零链：duration=500 抛错并说明「只接受原生 1ms」', appearScaled.error !== null && appearScaled.error.message.indexOf('只接受原生 1ms') !== -1);
checkTrue('零链：duration=0 先撞整数校验（≥ 1）', …);
``
[VERIFIED: tests/animation-engine.test.cjs:798-838]

``js
// tests/animation-templates.test.cjs:384-394
'零链 entrance_appear：chainLength=0 / 单段 1ms 不缩放',
{ chainLength: 0, segments: [{ dur: 1, delay: 0, scales: false }] }
``
[VERIFIED: tests/animation-templates.test.cjs:384-394]

⇒ **引擎层（零链只接受 1ms）已被两条断言钉住**。D5-12 要补的是**「按模板能力取时长」这一层**：即「零链模板用非 1ms duration ⇒ 报错且点名该效果；用 1ms ⇒ 通过」**在 demo / 能力取数这条链路上**也成立。

**落点建议**（D5-12 允许二选一，**不新开测试文件**）：

- `tests/animation-regression.test.cjs`（已有七节：库完整性 / 注册表 / 三种触发结构 / 编号唯一性 / D-89 fill 极性 / 非空洞反例 / R2 条件门，加第 8 节最自然）[VERIFIED: animation-regression.test.cjs:143-160, 162-260, 356-380, 472-535, 535-553, 554-672, 673-755, 757-761]；或
- `tests/animation-validation.test.cjs`（已有语料段与规则注入段）。

### 9. 静态校验器与写盘闸门的现状（VLD-01 的既有骨架，不重建）

**规则表（文件内常量，不导出）**：

``ts
// src/animations/validate.ts:164-209
const VALIDATION_RULES: ValidationRuleDefinition[] = [
  { rule: 'R1', slug: 'cTn-id-unique', … },
  { rule: 'R2', slug: 'grpId<->bldLst', … },
  { rule: 'R3', slug: 'spid-exists', … },
  { rule: 'R4', slug: 'nodeType-valid', … },
  { rule: 'R5', slug: 'first-effect-not-afterEffect', … },
  { rule: 'R6', slug: 'presetClass-aligned', … },
  { rule: 'R7', slug: 'effect-count-matches', … },
];
``
[VERIFIED: validate.ts:159-209]

**写盘闸门**：

``ts
// src/gen-xml.ts:2286-2291
const report = buildSlideValidationReport(slide, slideXml);
if (!report.ok) {
  throw new Error(buildAnimationValidationError(slide, report));
}
return slideXml;
``
错误文案：`ERROR: write() error: 第 N 页动画静态校验失败（M 项）：` + 全量违规 [VERIFIED: gen-xml.ts:2250-2265]。

**公开入口**：`slide.validateAnimations()`（`src/slide.ts:396`）与 `pptx.validateAnimations()`（`src/pptxgen.ts:804-862`）[VERIFIED: slide.ts:396; pptxgen.ts:804-862]。

**R7 里有一处陈旧数字需要顺手修**：

``ts
// src/animations/validate.ts:1005-1007
 * 期望值 = 配置里各条 segmentCount 之和（缺省算 1）；
 * 实测值 = 页面上带 presetID 的行为节点个数（D-26：与 COM MainSequence
 * 的口径一致，实测 134 = 134）。
``
[VERIFIED: validate.ts:1002-1008] —— 「实测 134 = 134」是作废基线，**必须改**（否则新 RESEARCH/PLAN 里会再传一遍死数字）。

### 10. 真实语料夹具的守门形状

- 夹具库存：`tests/fixtures/real-samples/` = **84 份**（42 `slideN.xml` + 42 `fragmentN.xml`）[OBSERVED: 目录列举]。
- 入库护栏：`scripts/copy-real-samples.cjs:24` 的 `const EXPECTED = 42;`，份数不对 ⇒ **非零退出** [VERIFIED: copy-real-samples.cjs:21-24, 46-51]。
- 审计组 1 的期望常量：`tests/animation-phase05-audit.test.cjs:189` 的 `const EXPECTED_SAMPLE_COUNT = 42;` [VERIFIED: audit:188-191]。
- 逐字节比对：仓外源目录不存在 ⇒ **按 na 记**（本机即如此）[OBSERVED: 审计输出两条「NA 整页 XML：逐字节比对: 源语料目录不存在（E:/test/ppt/analysis/extracted/ppt/slides）」]。
- 42 页语料段的规则分布（**R2/R6/R7 = na，不是 pass**）：整页 `{"R1=pass":42,"R2=na":42,"R3=pass":42,"R4=pass":42,"R5=pass":42,"R6=na":42,"R7=na":42}`；片段 `{"R1":42,"R2=42,"R3=na":42,"R4=42,"R5=42,"R6=na":42,"R7=na":42}` [OBSERVED: `ANIMATION_VALIDATION_CORPUS=1 …` 输出行]。

---

## Don't Hand-Roll

| 需求 | **用仓内已有的** | 不要自己写 |
|---|---|---|
| 读 `.ts` 源码 | `tests/load-animation-module.cjs` 的 `loadTsModule()`（进程内转译，不依赖 build）[VERIFIED: load-animation-module.cjs:29-86] | 临时 ts-node / tsx / 编译产物 |
| 读 pptx 里的 slide XML | `jszip`（已在 dependencies）+ 现成写法 `tests/com-animation.test.cjs:321-336`；或 PowerShell `System.IO.Compression.ZipFile` [VERIFIED；OBSERVED: PS zip 探针] | 引入 unzip / 7z / 新的 zip 库 |
| XML 扫描 | `src/animations/validate.ts` 自带的轻量扫描器（只抽标签与属性、fail-closed、不认 DTD/外部实体）[VERIFIED: validate.ts:44-51] | 引入 XML 解析库（违反「零运行时依赖」） |
| 模板 / 语料路径 | `scripts/paths.cjs`（`WPS_CORPUS_DIR` / `listCorpusFiles()`）[VERIFIED: paths.cjs:28-32, 52-67, 69-78] | 各处拼 `__dirname` |
| 库容 / 语料页数常量 | `scripts/gen-animation-templates.cjs` 的导出面 [VERIFIED: gen-animation-templates.cjs:1321-1348] | 在测试里再抄一份 |
| 库容审计快照 | `src/animations/MANIFEST.json`（`counts` + 每条元信息）[VERIFIED: MANIFEST.json:16-26] | 新建清单 |
| 族名映射 | `registry.ts:196-201` 的 `FAMILY_BY_CLASS`；`generate-fixture.cjs:58` 的 `FAMILY_BY_PRESET_CLASS` [VERIFIED] | 第三份映射表 |
| COM 读回 | `scripts/com-verify.ps1`（stdout 纯 JSON / 诊断 stderr / try-finally 严格清理）[VERIFIED: com-verify.ps1:6-22, 169-185, 187-194] | 另起一套 PowerShell |
| fixture + 期望清单同源 | `tests/fixtures/com/generate-fixture.cjs`（`buildFixture` 同时产出 deck 与 expected）[VERIFIED: generate-fixture.cjs:219-337] | 手抄快照 |
| 进程内加载 `.cjs` | `require(path.join(REPO_ROOT, 'scripts', 'x.cjs'))`（审计测试就是这么 require fixture 生成器的）[VERIFIED: audit:265-266] | 复制生成器逻辑 |

---

## Runtime State Inventory

| 状态 | 位置 | 谁写 | 谁读 |
|---|---|---|---|
| 模板正文 + `defaultDuration` / `chainLength` / `segments` | `src/animations/{entrance,emphasis,exit,path}.ts` | `scripts/gen-animation-templates.cjs`（**生成物，勿手改**） | 引擎 `scaleChain()`、注册表构建循环、demo 取时长 |
| 库容审计快照 | `src/animations/MANIFEST.json` | 同上 | 审计 / 工具链（**运行期不读**）[VERIFIED: MANIFEST.json:14] |
| 注册表 | `src/animations/registry.ts:220-243`（模块初始化时从四张模板表派生） | 运行时派生 | 查询面 / 引擎 / demo |
| 每页动画条目 | `slide._animationEntries` | `slide.addAnimation()` | `buildPageAnimationTiming()` → `<p:timing>` |
| 动画警告通道 | `slide._animationWarnings` | `pushAnimationValidationWarning()`（去重）[VERIFIED: gen-xml.ts:2072-2080] | `slide.getAnimationWarnings()` [VERIFIED: slide.ts:383] |
| 校验开关 | `pptx.options.validateAnimations`（默认 true）[VERIFIED: pptxgen.ts:321-330] | 用户 | 写盘闸门 + 两个公开入口 |
| COM 读回结果 | `scripts/com-verify.ps1` 的 stdout JSON `{ available, slides:[{ index, effects:[…] }], errors:[] }` | harness | `tests/com-animation.test.cjs` 的 `compareDeck()` [VERIFIED: com-verify.ps1:126-142, 187-194; com-animation.test.cjs:225-282] |

---

## Common Pitfalls

1. **`npm test` 的绿是假绿**：失败证据全在环境变量门控之后（§Architecture Patterns §4）。⇒ 任何「回归已覆盖」的说法都要说清**在哪个门控下**。
2. **门控段不进断言数**：审计测试未开门控是 31 项、开了是 50 项；验证测试 209 vs 801。⇒ 改完门控策略后，**期望的断言总数会变**，验证命令的期望值要重取。
3. **`EffectType` 不是族**：`fadeIn` 与 `fadeOut` 同为 10、`emphasis_blink` 为 0 ⇒ 数值区间启发式必然错（D5-16 退役它）。
4. **`accel` / `decel` 只在效果级读得回**：cBhvr 层恒读 0（§Architecture Patterns §6）。⇒ 期望值重生 + 标注人工 UAT。
5. **零链模板只有 1ms 一个合法值**：给 500 会被引擎点名拒绝（这是**正确行为**，D5-10）。⇒ demo 必须按能力取时长，不是「都 500」。
6. **demo 的失败不阻断写盘**：当前是「记进 `failures` 数组 → 继续 → 仍写 pptx → 最后才由基线断言兜」（D5-07 要改的正是这个）。
7. **demo 是 ESM + 顶层 await**：CJS 测试 **不能** require 它；`import()` 会**执行整个 demo**（且 demo 末尾 `process.exit(1)` 会连带杀掉 import 方进程）。
8. **`chainLength` 不在注册表条目里**：只在模板记录里。想用注册表拿链长就得改公开类型（双写）—— 成本高。
9. **`defaultDuration` ≠ D5-08 想要的 500**：它是「整条链总长」（500 / 700 / 1000 / 1822 / 560 …）。判定零链必须用 `chainLength === 0`。
10. **`hasGrpId` 只在 MANIFEST 里**：模板记录与注册表条目都**没有**这个字段 [VERIFIED: 探针 templateRecordKeys=presetKey,presetClass,presetId,presetSubtype,xml,source,defaultDuration,chainLength,segments,hasFormula]。
11. **注册表运行时导出面恰 7 个符号**，由 `scripts/assert-registry-contract.cjs` 守（`EXPECTED_RUNTIME_EXPORT_COUNT = 7`）[VERIFIED: assert-registry-contract.cjs:59, 226-230, 798-806]。⇒ 任何「给 registry 加个导出」的想法都会红。
12. **方向面已退役**：`direction` / `params` 一律抛错（`E-ANIM-104` / `E-ANIM-105`）。⇒ WR-03 的复现路径已不存在，修法要重新表述（§Architecture Patterns §7）。
13. **`types/index.d.ts` 不在 tsconfig 的 `include` 里** ⇒ 声明文件从不被类型检查；必须单独跑 tsc（审计组 5 就这么做的）[VERIFIED: audit:510-552]。
14. **`dist/` 是产物目录**：`npm test` 里 `tests/custom-id.test.cjs` 直接 require `dist/pptxgen.cjs.js`，干净检出必须先 `npm run build`；其余动画回归走 `load-animation-module.cjs` 不依赖 build [VERIFIED: tests/run-all.cjs:10-14]。
15. **KEY-MAPPING 的族计数是「实例页」口径**：`specs/wps-office-animation/KEY-MAPPING.md:13` 写「按 presetClass：entr 56 / emph 23 / exit 24 / path 1」（合计 104 实例页），而模板数是 103（第 64/65 页共用一个键）[VERIFIED: KEY-MAPPING.md:9-15]。**别把 emph 23 当成库容**。

---

## Code Examples

### (1) demo 导出基线常量（推荐形状，D5-09）

``js
// demos/node/demo_animation_baseline.cjs（新增，极小）
'use strict';

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, '..', '..', 'tests', 'load-animation-module.cjs'));
const { listEffects } = loadTsModule('src/animations/registry.ts');

/** 注册表效果数（库内 103 个实例键）。 */
const EFFECT_COUNT = listEffects().length;
/** 场景页数（第 1–5 页的固定场景）。 */
const SCENARIO_PAGE_COUNT = 5;
/** 场景页上的效果数（第 1 页 2 个 + 第 2 页 2 个 + 第 3 页 1 个 + 第 4 页 1 个 + 第 5 页 2 个）。 */
const SCENARIO_EFFECT_COUNT = 8;

const EXPECTED_PAGE_COUNT = SCENARIO_PAGE_COUNT + EFFECT_COUNT;
const EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + SCENARIO_EFFECT_COUNT;

module.exports = {
  EFFECT_COUNT,
  SCENARIO_PAGE_COUNT,
  SCENARIO_EFFECT_COUNT,
  EXPECTED_PAGE_COUNT,
  EXPECTED_EFFECT_TOTAL,
};
``

> **必须同源**：demo 内部判定基线时**用同一份常量**，不再另算一遍（D5-09）。
> **数值自检**（本会话实测口径）：`EFFECT_COUNT=103` ⇒ `EXPECTED_PAGE_COUNT=108`、`EXPECTED_EFFECT_TOTAL=111`（= 当前实跑的 110 + 修好后的 1）[OBSERVED: 探针 p05-demo-sim-probe.cjs 输出「scenarioEffects=8 -> totalExpectedEffectTotal=111 pageExpected=108」]。

### (2) demo 按模板能力给 duration（D5-08）

``js
// demos/node/demo_animation.js（改法示意）
import baseline from './demo_animation_baseline.cjs';

const entrance = loadTsModule('src/animations/entrance.ts').entranceTemplates;
const emphasis = loadTsModule('src/animations/emphasis.ts').emphasisTemplates;
const exitT = loadTsModule('src/animations/exit.ts').exitTemplates;
const pathT = loadTsModule('src/animations/path.ts').pathTemplates;
const TEMPLATE_RECORDS = Object.assign({}, entrance, emphasis, exitT, pathT);

/** 零链模板只接受原生 1ms；其余给 500（D5-08）。 */
function durationFor(effect) {
  const record = TEMPLATE_RECORDS[effect];
  return record && record.chainLength === 0 ? 1 : 500;
}
``
[VERIFIED 取数路径：`chainLength` 存在于模板记录（entrance.ts:43 等），不在注册表条目（registry.ts:229-241）]

### (3) demo fail fast（D5-07）

``js
// demos/node/demo_animation.js（改法示意）
effects.forEach((effect, index) => {
  const slide = pptx.addSlide();
  …
  try {
    const xml = attachAnimation(slide, slideNo, elId, { effect, duration: durationFor(effect) });
    …
  } catch (err) {
    // D5-07：任何效果生成失败 ⇒ 立即失败、不写产物、退出码非零。
    console.error(`DEMO-GENERATE-FAIL  ${effect}: ${err && err.message ? err.message : String(err)}`);
    process.exit(1);
  }
});
``
> **注意**：`process.exit(1)` 必须**在 `await pptx.writeFile()` 之前**（当前 writeFile 在 demo_animation.js:233）。⇒ 失败时**不写产物**。

### (4) 审计测试组 4 改读 demo 常量（D5-05）

``js
// tests/animation-phase05-audit.test.cjs（改法示意）
const DEMO_BASELINE = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));
const DEMO_BASELINE_PAGES = DEMO_BASELINE.EXPECTED_PAGE_COUNT;
const DEMO_BASELINE_EFFECTS = DEMO_BASELINE.EXPECTED_EFFECT_TOTAL;
``
[既有范例：`tests/animation-regression.test.cjs:145-160` 与 `tests/animation-exit.test.cjs:90-92` 就是这么读生成器导出面的]

### (5) COM `--full` 基线改读 demo 常量（D5-14）

``js
// tests/com-animation.test.cjs（改法示意，替换 :457-459）
const DEMO = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));
check('full：总页数', got.json.slides.length, DEMO.EXPECTED_PAGE_COUNT);
check('full：总效果数', effects, DEMO.EXPECTED_EFFECT_TOTAL);
``
> `triggerType` 分布 `{click:123, with:11, after:0}` 同样是作废值 → 改为从产物 XML 统计或从 demo 常量导出（当前实测 click 108 / with 2 / after 0；修好后 click 109 / with 2 / after 0）。

### (6) 族判定改读 XML（D5-16）

``js
// tests/com-animation.test.cjs（改法示意 —— Node 侧；仓内已有 jszip 用法先例）
const JSZip = require('jszip');
const zip = await JSZip.loadAsync(fs.readFileSync(deckPath));
const entry = zip.file(`ppt/slides/slide${pageNumber}.xml`);
const xml = await entry.async('string');
const classes = [...xml.matchAll(/<p:cTn\b[^>]*\bpresetID="\d+"[^>]*\bpresetClass="([a-z]+)"/g)]
  .map((m) => FAMILY_BY_PRESET_CLASS[m[1]]);   // entr→in / emph→attention / exit→out / path→path
``
> **口径已实测**：14/14 页的 xmlFamilies 与 expected 逐项一致（含第 9 页三效果页）[OBSERVED: 探针 p05-order-probe.cjs]。
> **或**在 harness 侧做（PowerShell `ZipFile.OpenRead`），两条路都实测可行；Node 侧改动面更小。

### (7) accel/decel 期望值重生（D5-15）

``js
// tests/fixtures/com/generate-fixture.cjs（改法示意）
// cBhvr 层的曲线 COM 读不回 ⇒ 期望值取实测 0，并标注机器不可验证。
expect: { accelerateMachineVerifiable: false, decelerateMachineVerifiable: false },
``
**并**在 `caliberNotes` 增加一条：

``js
accelerate: 'cBhvr 层曲线 COM 读不回（恒 0）⇒ 期望值取实测；效果级 path_right 读得 0.5',
``
[既有 `caliberNotes` 结构：`generate-fixture.cjs:301-307` / `tests/fixtures/com/expected.json:3-9`]

---

## State of the Art

- **静态校验器**：已完备（R1..R7、纯函数、不抛错、零依赖），**本阶段不需要改规则表** [VERIFIED: validate.ts:159-209, 1134]。唯一要改的是 `validate.ts:1007` 的陈旧数字「实测 134 = 134」。
- **写盘闸门**：已完备（默认开、可关、只校验含 timing 的页、失败抛错列全量违规）[VERIFIED: gen-xml.ts:2272-2292, 2250-2265]。
- **公开类型双写**：已完备（6 个动画校验类型逐字一致断言在审计组 5）[VERIFIED: audit:449-553]。
- **COM harness 骨架**：已完备（stdout 纯 JSON、诊断 stderr、try-finally 清理、`file-rewritten` 检测、负向用例、残留 POWERPNT 检查）[VERIFIED: com-verify.ps1:6-22, 144-151, 169-185; com-animation.test.cjs:377-421, 495-524]。
- **回归套件**：库完整性 / 三种触发结构 / 编号唯一性 / 非空洞反例 / R2 条件门**已完备** [VERIFIED: animation-regression.test.cjs:162-761]。
- **真正缺的是**：① 基线常量单源化（D5-03/05/09）；② demo 的能力取时长 + fail fast（D5-07/08）；③ 门控策略转常态（D5-13）；④ COM 族判定改源（D5-16）；⑤ accel/decel 期望值重生（D5-15）；⑥ 三条 WR（D5-18）；⑦ 文档基线刷新（D5-01/02）。

---

## Assumptions Log

| # | 假设 | 依据 | 若不成立 |
|---|---|---|---|
| A1 | 本机 PowerPoint 15 继续可用（COM version 15.0） | [OBSERVED: COM_OK version=15.0] | COM 套件只能留门控 + 人工 UAT |
| A2 | `listEffects().length` 恒等于 `EXPECTED_LIBRARY_TOTAL`（103） | [VERIFIED: registry.ts:224-243 从四张模板表派生；OBSERVED: probe registryDefaultDurationEqualsTemplateDefaultDuration=true] | demo 的 `EFFECT_COUNT` 与库容脱钩 ⇒ 用 `EXPECTED_LIBRARY_TOTAL` 兜底 |
| A3 | demo 的场景页 / 场景效果数恒为 5 页 / 8 效果 | [VERIFIED: demo_animation.js:150-202（5 个场景块）、:390 与 :395 基线公式「5 + effects.length」/「effects.length + 8」] | demo 结构变更时两个常量要同步 |
| A4 | 每个注册表效果名都能在模板表里找到记录 | [OBSERVED: effectsWithoutTemplateRecord=[]] | 能力取数会漏掉某个效果 ⇒ demo 退化为报错的例外 |
| A5 | 零链模板恒为唯一（`entrance_appear`） | [VERIFIED: MANIFEST.json 里 `"chainLength": 0` 计数 = 1；`"defaultDuration": 1,` 计数 = 1；OBSERVED: probe zeroChainEffects=["entrance_appear"]] | 新增零链模板时规则仍成立（按 `chainLength === 0` 判，不写名单） |
| A6 | PowerShell 5.1 的 `System.IO.Compression.FileSystem` 可用 | [OBSERVED: ZIPFILE_ASSEMBLY_OK / EXPAND_ARCHIVE_OK / COMPRESS_ARCHIVE_OK] | 族判定改走 Node 侧 `jszip`（已实测可行） |
| A7 | Node 24 的 `require(ESM)` 语义在本仓稳定（但 demo 有 TLA，不适用） | [OBSERVED: require(esm no TLA) OK / require(esm with TLA) FAILED ERR_REQUIRE_ASYNC_MODULE] | 共享常量走 `.cjs` 文件，避开 ESM/CJS 边界 |
| A8 | 仓外真实语料目录在本机**不存在**（逐字节比对只能记 na） | [OBSERVED: 审计输出两条 NA] | 若恢复，组 1 的 NA 转 PASS ⇒ 断言数 +2 |

---

## Open Questions (RESOLVED)

| 问题 | 结论 | 依据 |
|---|---|---|
| demo 怎么把常量导出给 CJS 测试？ | 共享 **`.cjs`** 基线模块 + ESM 默认导入（已实测可行）；或 demo 加 main-guard 后 `import()`（会执行副作用，需 guard） | [OBSERVED: ESM→CJS 默认导入 OK / require(ESM+TLA) 失败] |
| 零链时长怎么读？ | 读**模板记录**的 `chainLength`（注册表条目没有该字段）；或用 MANIFEST（但它是审计快照） | [VERIFIED: registry.ts:229-241 / entrance.ts:41-48 / MANIFEST.json:14] |
| 族判定在哪一层解 zip？ | Node 侧 `jszip`（已有先例）或 harness 侧 PowerShell `ZipFile`；两者都实测可行 | [VERIFIED: com-animation.test.cjs:321-336；OBSERVED: PS zip 探针] |
| MainSequence 顺序 = XML 文档序吗？ | **是**（14/14 页逐条一致；demo deck 110 节点与 COM 110 条完全对齐） | [OBSERVED: 探针 p05-order-probe.cjs / deck 扫描 vs COM] |
| 「41 页真实语料」这个旧口径还有谁在用？ | **仓内已无**（grep「41 页」在 live 规划文档 → 0 命中；tests/ 下只有 `fragment41.xml` 文件名与一个 `D-41` 决策号） | [OBSERVED: grep] |
| 旧 122/134 在**代码**里还有谁在用？ | 只有两处：`tests/animation-phase05-audit.test.cjs:382-383`（硬编码常量）与 `tests/com-animation.test.cjs:457-458`（`--full` 硬编码）；另有一处注释 `demos/node/demo_animation.js:405` 明确说「早已过时」 | [VERIFIED: 见 §Baseline Refresh Surface] |

---

## Environment Availability

| 能力 | 可用 | 证据 |
|---|---|---|
| Node.js | ✅ **v24.22.1** | [OBSERVED: `node --version`] |
| npm | ✅ | [OBSERVED: `npm run gen:animations:check` exit 0] |
| Windows PowerShell | ✅ **5.1.18362.1171** | [OBSERVED: PS 探针] |
| 真实 PowerPoint (COM) | ✅ **version 15.0**（`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`） | [OBSERVED: COM_OK version=15.0] |
| PowerShell zip 能力 | ✅ `System.IO.Compression.FileSystem` / `Expand-Archive` / `Compress-Archive` | [OBSERVED: PS 探针] |
| `jszip` | ✅ 已在 dependencies | [VERIFIED: package.json:46] |
| `typescript` | ✅ ^5.9.3（`tsc --noEmit -p tsconfig.json` exit 0） | [OBSERVED: tsc exit 0] |
| WPS / Office 语料 | ✅ **104 页** `specs/wps-office-animation/动画XML配置/` | [OBSERVED: 目录列举 → 104 个 .xml] |
| 真实语料夹具 | ✅ **84 份**（42 + 42） | [OBSERVED: 目录列举] |
| 仓外真实语料源目录 | ❌ 不存在（本机） | [OBSERVED: 审计输出 NA] |
| Office 16 | ❌ 未安装（本会话只见 Office15） | [OBSERVED: COM version=15.0] |
| 代码图谱索引 | ❌ 无 `.codegraph/` | [OBSERVED: 目录列举 → 空] |
| 仓库工作区状态 | ⚠️ **脏**（`git status --porcelain` 28 行，含本会话探针文件） | [OBSERVED: git status] |

---

## Validation Architecture

> 本节是 Phase 5 的验证骨架，编排器据此决定是否生成 `05-VALIDATION.md`。

### L0 · 配置面（既有，不动）

`validateAnimationConfig()`（`src/animations/engine.ts:1168`）在 `slide.addAnimation()` 调用时跑，错误前缀 `ERROR: addAnimation() error: …`。**本阶段不动它**（既有边界）[VERIFIED: engine.ts:1168; registry.ts:561-589 的四道闸门]。

### L1 · 静态结构面（既有，VLD-01）

- **输入**：整页 slide XML → `<p:timing>` 子树 + 页内全部 `<p:cNvPr id>`。
- **输出**：`{ ok, pageNumber, skipped, skipReason, rules[7], effects[], errors[] }`（键集合固定）[VERIFIED: validate.ts:126-145; 公开类型 core-interfaces.ts:2351-2360]。
- **规则表**（顺序固定，不导出）：

| # | rule | slug | 判定 | 状态来源 |
|---|---|---|---|---|
| 1 | R1 | `cTn-id-unique` | 同一页 `<p:cTn>` 的 id 唯一 | XML |
| 2 | R2 | `grpId<->bldLst` | grpId 页内唯一；无 `<p:bldLst>` 判 **na**（不是 pass） | XML |
| 3 | R3 | `spid-exists` | spid 指向页内真实存在的元素 | XML |
| 4 | R4 | `nodeType-valid` | nodeType 合法（9 个取值） | XML |
| 5 | R5 | `first-effect-not-afterEffect` | 首个效果非 afterEffect | XML |
| 6 | R6 | `presetClass-aligned` | presetClass/presetID 对齐模板库；**无配置上下文判 na** | XML + 配置 |
| 7 | R7 | `effect-count-matches` | 配置效果数 == 渲染行为段数 | XML + 配置 |

[VERIFIED: validate.ts:164-209]

- **状态语义**：只有 `pass` / `fail` / `na`（无 warn 档）[VERIFIED: validate.ts:39-42]。
- **效果清单**：`{ index, presetID, presetClass, trigger, expectedDuration, targetSpid }`，`expectedDuration` 是 COM 侧期望值的**单一数据源** [VERIFIED: core-interfaces.ts:2335-2350; generate-fixture.cjs:276]。

### L2 · 写盘闸门（VLD-01 落地）

- 位置：`src/gen-xml.ts` 的 `makeXmlSlide()`，timing 拼好之后 [VERIFIED: gen-xml.ts:2286-2291]。
- 默认开；关闭 = `pptx.options.validateAnimations = false`（**不是环境变量**）[VERIFIED: pptxgen.ts:321-330]。
- 只校验含 `<p:timing>` 的页；关闭时报告写「已跳过」并进告警通道（**但 WR-02 要修 ok 语义**）。
- 失败抛错，前缀 `ERROR: write() error: 第 N 页动画静态校验失败（M 项）`，**列全量违规** [VERIFIED: gen-xml.ts:2250-2265]。

### L3 · API 面（VLD-01 可观测）

- `slide.validateAnimations()` → 单页报告（`src/slide.ts:396`）。
- `pptx.validateAnimations()` → `{ ok, skipped, skipReason, pages, failedRules, errors, summary }`（`src/pptxgen.ts:804-862`）。
- 清单同时进 `slide.getAnimationWarnings()`（`src/slide.ts:383`）。
- 类型双写 `src/core-interfaces.ts` + `types/index.d.ts`（`AnimationValidation*` 6 个类型）[VERIFIED: audit:440-447]。

### L4 · 真实 PowerPoint 实测（VLD-02）

- 形态：`scripts/com-verify.ps1`（stdout 纯 JSON）+ `tests/com-animation.test.cjs`（编排）+ npm `test:com`。
- 语料：fixture **14 页 / 16 效果**（进 `npm test`，但需 COM）[VERIFIED: expected.json:10-11]；demo **108 页 / 111 效果**（`--full`）。
- 前置：静态校验全绿才开 PowerPoint [VERIFIED: generate-fixture.cjs:240-245]。
- 断言：页数 + 每页效果数 + 目标形状非空；逐条 trigger / family / Duration(±50ms) / TriggerDelayTime(±50ms) / RepeatCount / Accelerate / Decelerate [VERIFIED: com-animation.test.cjs:225-282]。
- 期望值来源：fixture 生成器**同源产出**（不是快照）+ 静态清单的 `expectedDuration`。
- 负向用例：坏 deck（spid 指向不存在的形状、绕过闸门）必须被拒或被修复 [VERIFIED: com-animation.test.cjs:377-421；OBSERVED: 「负例：坏页被 PowerPoint 拒绝或修复（D-66）: exit=1 errors=[…E_FAIL…] 残留效果数=0」]。
- 环境不可用 ⇒ SKIPPED + exit 0；`PPTX_TEST_COM_REQUIRED=1` ⇒ 失败 [VERIFIED: com-animation.test.cjs:484-493]。

### L5 · 回归测试（VLD-03）

`npm test`（`node tests/run-all.cjs`）自动发现 `tests/*.test.cjs`（17 个文件）[VERIFIED: run-all.cjs:35-40; OBSERVED: "17 files / 0 failed"]。

| 文件 | 覆盖 | 现状（实跑） |
|---|---|---|
| `tests/animation-regression.test.cjs` | 库完整性（103 = 56+22+24+1）/ 注册表 103 键分族 / 三种触发结构 / 编号唯一性 / D-89 fill 极性 / 三条非空洞反例 / R2 条件门 | **61 checks / 0 failed** [OBSERVED] |
| `tests/animation-validation.test.cjs` | R1..R7 + 逐规则非空洞注入 + 闸门开关 + 42 页语料段（**门控**） | 未开语料门控 **209 checks**；开了 **801 checks** / 0 failed [OBSERVED] |
| `tests/animation-phase05-audit.test.cjs` | 组 2 期望清单结构 / 组 3 生成器 `--check` / 组 5 公开类型双写（**常跑**）；组 1 / 组 2 之二 / 组 4（**门控**） | 未开门控 **31 checks**；开了 **50 checks / 5 failed** [OBSERVED] |
| `tests/com-animation.test.cjs` | COM fixture + 负例 + `--full`（**门控**） | 不设 `PPTX_TEST_COM_RUN` ⇒ SKIPPED exit 0；设了 ⇒ **175 断言 / 10 失败** [OBSERVED] |
| 其余 13 个测试文件 | 既有动画回归 | 全绿 [OBSERVED: run-all 汇总 17 files / 0 failed] |

### L6 · 模板完整性（非空洞的核心）

- **精确计数**：entr **56** / emph **22** / exit **24** / path **1**，合计 **103**（与生成器自校验同源）[VERIFIED: gen-animation-templates.cjs:144-145; MANIFEST.json:16-26]。
- **注册表 103 个实例键**，按 `presetClass` 与按名字前缀**双口径**分族（`emphasis` 14 / `entrance` 64 / `exit` 24 / `path` 1）[VERIFIED: animation-regression.test.cjs:248-250]。
- **103 个键全部可经 `resolveEffect()` 解析**，错误文案列全 103 个可用名 [VERIFIED: tests/animation-params.test.cjs:110; animation-combo-group.test.cjs:172, 207]。
- **非空洞**：少一条模板 / 触发结构写错 / 编号重复 ⇒ `npm test` 必须失败（已有三条内存注入反例）[VERIFIED: animation-regression.test.cjs:554-672]。

### 需求 → 规则 → 测试 映射表（D5-17 要求落地）

| 需求 | SC | 规则 / 机制 | 测试用例所在文件 | 门控 |
|---|---|---|---|---|
| VLD-01 | SC1① | R1 | `tests/animation-validation.test.cjs` | 常跑 |
| VLD-01 | SC1② | R2（无 bldLst ⇒ na） | 同上 + `tests/animation-regression.test.cjs` §7 | 常跑 |
| VLD-01 | SC1③ | R3（片段 ⇒ na） | 同上 | 常跑（语料段转常态） |
| VLD-01 | SC1④ | R4 | 同上 | 常跑 |
| VLD-01 | SC1⑤ | R5 | 同上 | 常跑 |
| VLD-01 | SC1⑥ | R6 + R7 | 同上 | 常跑 |
| VLD-01 | — | 写盘闸门（默认开 / 可关 / 关时告警） | `tests/animation-validation.test.cjs` 场景七 | 常跑 |
| VLD-01 | — | **WR-01/02/03 修复后的新断言** | 本轮新增（位置由规划定） | 常跑 |
| VLD-01 | — | **零链按能力取时长**（D5-12） | `tests/animation-regression.test.cjs` 或 `animation-validation.test.cjs`（不新开文件） | 常跑 |
| VLD-02 | SC2 | COM harness（数量相等 + 逐条属性 + 顺序配对） | `tests/com-animation.test.cjs` | `PPTX_TEST_COM_RUN=1` |
| VLD-02 | SC2 | **族判定改读 XML presetClass**（D5-16） | 同上 + harness | `PPTX_TEST_COM_RUN=1` |
| VLD-02 | — | **accel/decel 期望值重生**（D5-15） | `tests/fixtures/com/generate-fixture.cjs` + `expected.json` | `PPTX_TEST_COM_RUN=1`（期望清单本身是仓内产物） |
| VLD-02 | — | 负向用例（spid 指向不存在形状） | `tests/com-animation.test.cjs` | `PPTX_TEST_COM_RUN=1` |
| VLD-03 | SC3 | 模板库完整性（103 条 / 103 键全可查） | `tests/animation-regression.test.cjs` + `animation-templates.test.cjs` + `animation-exit.test.cjs` | 常跑 |
| VLD-03 | SC3 | 三种触发方式的拼接结构 | `tests/animation-regression.test.cjs` §3 | 常跑 |
| VLD-03 | SC3 | 编号唯一性 | `tests/animation-regression.test.cjs` §4 | 常跑 |
| VLD-03 | SC3 | **demo 基线常量单源**（D5-03/05/09） | `tests/animation-phase05-audit.test.cjs` 组 4 + `tests/com-animation.test.cjs` `--full` | 组 4 转常态 |
| VLD-01/02/03 | SC4 | 非空洞（逐条注入违规必须失败） | `tests/animation-validation.test.cjs` 场景九 | 常跑 |

### 人工 UAT 保留项（本阶段只登记 + 给步骤，不做）

1. **accel/decel 节奏观感** —— COM 只读得出效果级曲线；cBhvr 层的节奏**读不回也看不掉**，必须人眼。
2. **WPS / Impress 兼容性** —— 本机只有 Microsoft PowerPoint 15.0。
3. **放映级播放观感** —— harness 刻意不放映（不调 `SlideShowSettings.Run()`）。
4. **退场终态可见性（观感）** —— 结构已自动化（`hidden@chainEnd-1`），「动完才消失」要人眼。
5. **行为级 `autoRev` 真实倒放** —— COM 读不回 `autoRev`。
6. **强调族段落构建观感** —— 库内模板带 `grpId="__GRPID__"` ⇒ 会产出 `<p:bldP animBg="1"/>`，与真实语料（42 页 / 0 条 bldP）形态不同。

### 阶段收口的文档回写清单（D5-01 / D5-02 / D5-17）

| 文件 | 需要刷新的内容 |
|---|---|
| `.planning/PROJECT.md` | **10 处 168 / 12 处 117 / 2 处 122 / 2 处 134**（实测计数）→ 103 条模板（56/22/24/1）、103 个实例键、demo 108 页 / 111 效果 |
| `.planning/ROADMAP.md` | **4 处 168 / 7 处 117 / 1 处 122 / 1 处 134**；SC3 的「168 条模板 + 117 条效果映射全部可查」 |
| `.planning/REQUIREMENTS.md` | **1 处 168 / 5 处 117**（TPL-02 / TPL-05 / Out-of-Scope 表 / 首段 / 尾注） |
| `.planning/STATE.md` | **7 处 168 / 6 处 117 / 3 处 122 / 3 处 134**；另加 WR-01/02/03 的处置结论（D5-18 修完 → closed）与 accel/decel / 族判定的口径修订（D5-15/16） |
| `.planning/phases/03-xml/03-UAT.md` | 9 项 pending 逐条重判定（D5-17） |
| `.planning/phases/03-xml/03-VERIFICATION.md` / `04-api/04-VERIFICATION.md` | 加一行「已由 Phase 5 实测修订：新口径是…」（保留历史脉络） |
| `.planning/phases/05-powerpoint/05-VERIFICATION.md` | 基线（32/33 must-haves 里的 122/134/168/117 全部作废） |
| `.planning/phases/05-powerpoint/05-VALIDATION.md` | 基线（168 条模板 / 782 项 / 52 项 / 58 项 / 206 断言 全部过时） |
| `.planning/phases/05-powerpoint/deferred-items.md` | WR-01/02/03 → closed（+ 处置结论）；两条 eslint 存量债 → 保持 open 并更新计数（现值 10 / 7，不是 22 / 7） |
| `.planning/phases/05-powerpoint/05-CONTEXT.md` | D5-01 提到的落地范围已含 PROJECT / ROADMAP / REQUIREMENTS / 05-CONTEXT 本身（**本文件**） |
| `.planning/phases/05-powerpoint/05-PATTERNS.md` | 数字引用（若含） |
| **历史产物**（`05-0x-PLAN.md` / `05-0x-SUMMARY.md`） | **保留历史脉络不改**（首轮计划记录当时的决策）；但它们含 122/134/168/117 的**历史陈述**，不得被当作当前事实引用 —— 建议在阶段 SUMMARY 里统一登记「这些是历史基线，已作废」 |

---

## Baseline Refresh Surface（研究目标 1 的完整清单）

### A. 代码与脚本里仍带作废数字的位置（**必须改**）

| 文件:行 | 内容 | 必须变成 |
|---|---|---|
| `tests/animation-phase05-audit.test.cjs:382` | `const DEMO_BASELINE_PAGES = 122;` | 从 demo 导出常量读（D5-05）⇒ **108** |
| `tests/animation-phase05-audit.test.cjs:383` | `const DEMO_BASELINE_EFFECTS = 134;` | 从 demo 导出常量读（D5-05）⇒ **111** |
| `tests/animation-phase05-audit.test.cjs:387` | 组 4 标题串「（122 页 / 134 效果 / 7 条规则）」 | 改成动态文案或新基线 |
| `tests/animation-phase05-audit.test.cjs:401-407` | 用 `DEMO_BASELINE_PAGES/EFFECTS` 断言 demo stdout | 期望值来源改为导出常量 |
| `tests/animation-phase05-audit.test.cjs:428-430` | 「逐规则 pass + na 等于页数基线」 | 同上 |
| `tests/animation-phase05-audit.test.cjs:570` | SKIP 文案「组 4（demo 122 页 134 效果基线）」 | 改为新基线（或动态生成） |
| `tests/animation-phase05-audit.test.cjs:23 / 37 / 45` | 文件头注释里的「122 页 / 134 效果」 | 刷成当前口径 |
| `tests/com-animation.test.cjs:457` | `check('full：总页数', got.json.slides.length, 122);` | 从 demo 导出常量读（D5-14）⇒ **108** |
| `tests/com-animation.test.cjs:458` | `check('full：总效果数', effects, 134);` | 从 demo 导出常量读（D5-14）⇒ **111** |
| `tests/com-animation.test.cjs:459` | `check('full：triggerType 分布', triggers, { click: 123, with: 11, after: 0 });` | 新基线（当前 click 108 / with 2 / after 0；修好后 109 / 2 / 0） |
| `tests/com-animation.test.cjs:21 / 44 / 424` | 注释里的「122 页 / 134 效果」 | 刷成当前口径 |
| `demos/node/demo_animation.js:405` | 注释「重建前这个 demo 录的是 122 页 / 134 效果，是旧库的数，早已过时」 | **可保留**（它明确说作废）；但同处的硬编码 500（D5-08）要改 |
| `src/animations/validate.ts:1007` | 注释「实测 134 = 134」 | 改为当前口径（或去掉具体数） |

[全部 VERIFIED: 见上各行的逐条引用]

### B. 规划文档里仍带作废数字的位置（D5-01/D5-02 的落地范围）

| 文件 | 168 | 117 | 122 | 134 | 行号（实测） |
|---|---|---|---|---|---|
| `.planning/PROJECT.md` | 10 | 12 | 2 | 2 | 11, 32, 33, 55, 56, 66, 67, 80, 100, 108, 120, 140, 141, 156, 157, 158, 159, 191, 192, 193, 194, 232 |
| `.planning/ROADMAP.md` | 4 | 7 | 1 | 1 | 24, 46, 50, 51, 146, 169, 170, 210, 212, 220 |
| `.planning/REQUIREMENTS.md` | 1 | 5 | 0 | 0 | 9, 14, 17, 69, 111 |
| `.planning/STATE.md` | 7 | 6 | 3 | 3 | 69, 70, 77, 82, 98, 125, 127, 155, 254, 269, 330, 335 |
| `.planning/WINDOWS.md` | 1 | 0 | 0 | 0 | 29, 189（历史记录，建议不改） |
| `.planning/archive/**` | 大量 | 大量 | — | — | **历史归档，不改**（本会话未纳入扫描范围） |

[VERIFIED: 逐文件 count 统计（ops_grep outputMode=count）+ 具体行号来自本会话的 content grep；PROJECT/ROADMAP/REQUIREMENTS/STATE 的行号逐条读过原文]

### C. **没有**作废数字的地方（免改清单）

- `src/animations/MANIFEST.json`：counts 已是 103 / 56·22·24·1 / 104 页 ✔ [VERIFIED: MANIFEST.json:16-26]。
- `scripts/gen-animation-templates.cjs`：`LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` 已是 103 / 104 ✔ [VERIFIED: :144-145, 185-187]。
- `scripts/paths.cjs`：`EXPECTED_CORPUS_SLIDES = 104` ✔ [VERIFIED: :31-32]。
- `src/animations/registry.ts` / `engine.ts`：**0 处** 117/168 注释 ✔ [OBSERVED: 在 src/ 下 grep「117 条 / 168 张 / 168 条 / 117 个」→ 0 命中]。
- `tests/animation-regression.test.cjs` / `animation-exit.test.cjs` / `animation-params.test.cjs` / `animation-direction.test.cjs` / `animation-combo-group.test.cjs` / `animation-templates.test.cjs`：**全部已是 103 口径** ✔ [VERIFIED: 各文件的 103 断言行]。
- `specs/wps-office-animation/KEY-MAPPING.md`：标题已是「103 键 ↔ 104 实例」 ✔ [VERIFIED: KEY-MAPPING.md:1-15]。
- **「41 页真实语料」旧口径：仓内已无** ✔ [OBSERVED: grep]。

---

## Phase 3 的九项 pending UAT 逐条重判定（研究目标 9，D5-17）

来源：`.planning/phases/03-xml/03-UAT.md`（`total: 9 / passed: 0 / pending: 9`）[VERIFIED: 03-UAT.md:73-80]。原文说明「这 9 项共同点是**程序只能断言 XML 文本形状，判不出真实播放器的接受性与实时行为**」[VERIFIED: 03-UAT.md:13-15]。

| # | 项（原文 expected） | 原文结论 | **本轮判定** | 依据 / 落点 |
|---|---|---|---|---|
| 1 | 同 spid 多条 `<p:bldP>` 的播放器接受性 | `[pending]` | **machine-verifiable（数量/分组）** + 人工看「各自独立成组」 | COM `MainSequence` 效果数 + 触发类别可机读；分组观感需人眼。**注：103 条库内模板不产 `<p:bldP>`**（模板记录里没有 grpId 字段 —— 实测 templateRecordKeys 无 grpId）⇒ 该项的前提已变 |
| 2 | `click + meantime` 的播放时序 | `[pending]` | **machine-verifiable** | COM 读 trigger=1/2；demo deck 实测 `click 108 / with 2`；静态层的 `<p:seq>` 条件表已有专测（`tests/animation-seq-conditions.test.cjs`） |
| 3 | `fill` 极性（入场/强调 hold；退场/路径待真机） | `[machine-verified]`（入场/强调部分） | **入场/强调 = machine-verified**；**退场/路径 = 人工 UAT** | 结构断言已在 `tests/animation-fill-polarity.test.cjs` + `animation-exit-visibility.test.cjs`；退场终态可见性观感仍是人工项 |
| 4 | 87 条派生动画模板的播放表现 | `[pending]` | **machine-verifiable（数量）**；每条模板「能播」需人工 | **87 条已作废**（库内是 103 条实例键，全部来自 104 页语料，无「派生/新写」之分）[VERIFIED: registry.ts:224-243 全部 `source: 'corpus'`]；COM 覆盖：demo deck 108 页含全部 103 个效果 |
| 5 | 整体可播放性（demo deck 点 F5 能播） | `[pending]` | **machine-verifiable（能打开 + 效果数一致）**；**「点 F5 能播」是人工 UAT** | COM 打开 + 110 条效果读回 ✔；放映级不自动化（harness 刻意不放映） |
| 6 | 退场动画的可见性时序 | `[machine-verified]`（代码与样本一致，待人眼） | **结构 = machine-verified**；**观感 = 人工 UAT** | 既有 `tests/animation-exit-visibility.test.cjs`（EXIT-03/04/06）已钉住 `hidden@chainEnd-1` |
| 7 | 组合体效果的同组同时播放 | `[machine-verified]`（待人眼） | **N/A —— 已退役** | 组合体已退役（一条实例键恒落 1 段）[VERIFIED: generate-fixture.cjs:21-22「组合体已退役（D3-19 / D3-39）」；tests/animation-combo-group.test.cjs:6「104 页 WPS/Office 语料里 **0 个组合体**」] |
| 8 | 多段递进退场的隐藏时刻 | `[machine-verified]`（与 9/9 真实退场样本一致，待人眼） | **结构 = machine-verified**；**观感 = 人工 UAT** | 既有 `tests/animation-exit-visibility.test.cjs` EXIT-03/06 |
| 9 | 组合体两段的独立成组 | `[machine-verified]`（COM 实测 + 放映截屏） | **N/A —— 已退役** | 同 #7；COM 分组语义的回归价值消失 |

**结论**：9 项里 **6 项可机器化**（#1 数量面、#2、#3 入场/强调面、#4 数量面、#5 机器面、#6/#8 结构面）、**2 项已退役**（#7、#9）、**人眼部分归入 §人工 UAT 保留项**（放映观感 / accel-decel 节奏 / WPS-Impress / autoRev 倒放 / 退场终态可见性 / 强调族段落构建观感）。D5-17 要求的「给验收步骤」可从 §人工 UAT 保留项直接复用。

---

## Verification Command Inventory（研究目标 10）

**全部为本会话实跑的真实观测**（exit code 与 stdout 摘要）。

| # | 命令 | exit | 观察到的输出 |
|---|---|---|---|
| 1 | `node tests/run-all.cjs` | **0** | `17 files / 0 failed`（~30 s） |
| 2 | `node tests/animation-validation.test.cjs` | **0** | `合计 209 项检查，失败 0 项。`（语料段 SKIP） |
| 3 | `node tests/animation-regression.test.cjs` | **0** | `ALL ANIMATION REGRESSION TESTS PASS (61 checks)` |
| 4 | `node tests/animation-phase05-audit.test.cjs` | **0** | `合计 31 项检查，失败 0 项。` + `SKIP  组 1 / 组 2 之二 / 组 4 …`（组 1/2 之二/组 4 未进计数） |
| 5 | `ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs` | **1** | `合计 50 项检查，失败 5 项。` —— FAIL：demo 退出码 / demo 页数基线 122 / demo 效果总数基线 134 / demo 全部效果都拼出了 timing / 逐规则 pass+na 等于页数基线 122 |
| 6 | `ANIMATION_VALIDATION_CORPUS=1 node tests/animation-validation.test.cjs` | **0** | `合计 801 项检查，失败 0 项。`（42 页 + 42 片段全绿） |
| 7 | `node tests/com-animation.test.cjs` | **0** | `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1 …`（**不验任何东西**） |
| 8 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | **1** | `=== com-animation：175 条断言，10 条失败 ===`（9 条 accel/decel + 1 条 family） |
| 9 | `node scripts/gen-animation-templates.cjs --check` | **0** | 5 行 OK（5 份产物逐字节一致 / 103 模板断言 entr=56,emph=22,exit=24,path=1 / 写了 nothing / registry 导出面 7 符号 / publish 面 [dist, types]） |
| 10 | `npm run gen:animations:check` | **0** | 与 #9 完全相同（同一脚本） |
| 11 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | **0** | 无输出（干净） |
| 12 | `node demos/node/demo_animation.js` | **1** | `DEMO-BASELINE-FAIL  效果总数 110 ≠ 基线 111`；**仍写出 pptx**（1028675 字节 / 108 页 / 107 页带动画）；`生成失败 1 条: entrance_appear: ERROR: addAnimation() error: entrance_appear 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。` |
| 13 | `npm run test:com` | **0** | `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1` ⇒ **默认什么都不验** |
| 14 | `node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` | **1** | `58 problems (17 errors, 41 warnings)`；单独跑 registry.ts = 10 errors / 3 warnings，gen-xml.ts+slide.ts = 7 errors / 38 warnings |

> **规划提示**：D5-13 之后（组 1/2 之二/组 4 与 42 页语料段转常态），命令 #1 的**断言总数**会从「31 + 209」显著上升，#4 也会从 31 项上升。**验证命令的期望值要在实施时重取**，不要沿用本表的旧计数。

---

## Security Domain

- **无网络**：本阶段所有代码（校验器、测试、harness）离线运行；不下载任何东西、不访问外部 URL。
- **无凭据**：不引入密钥 / token / 证书；PowerPoint COM 用当前登录用户的 Office 会话。
- **COM 权限最小化**：`DisplayAlerts = 1`（ppAlertsNone）+ `WithWindow = $false` ⇒ 不弹窗、不抢焦点 [VERIFIED: com-verify.ps1:98-109]；try-finally 里 `Close()` + `Quit()` + `ReleaseComObject` [VERIFIED: com-verify.ps1:169-185]。
- **临时文件**：fixture pptx / JSON 写系统临时目录并跑完即删 [VERIFIED: com-animation.test.cjs:498-508]；本会话的探针文件写在 `.planning/debug/`（**规划阶段要清理**）。
- **仓库卫生**：仓库不存二进制；真实语料是静态 XML。
- **脚本安全**：PowerShell 不使用 `Invoke-Expression`；路径一律按参数传入并加引号；Node 侧用 `spawnSync` 的**参数数组**形式 [VERIFIED: com-verify.ps1:6-22; com-animation.test.cjs:431-435]。
- **供应链**：不新增 npm 依赖 ⇒ 无新增许可证 / 漏洞面。
- **数据外泄面**：报告只含 XML 结构摘要（id / spid / nodeType / presetClass），不含用户文档正文。
- **危险操作**：本阶段会写盘生成 pptx（临时目录）并启动 Office 进程（无窗口）；负向用例故意生成结构损坏的 deck（只在临时目录，必被删除）。

---

## Sources

**本会话实际打开/执行过的来源**：

- 规划文档：`.planning/debug/phase05-research-brief.md`（全 75 行）、`.planning/phases/05-powerpoint/05-CONTEXT.md`（全 244 行）、`.planning/REQUIREMENTS.md`（全 111 行）、`.planning/phases/05-powerpoint/deferred-items.md`（全 54 行）、`.planning/phases/05-powerpoint/05-REVIEW.md`（WR-01..03 段 :91-213）、`.planning/phases/05-powerpoint/05-REVIEW-DISPOSITION.md`、`.planning/phases/03-xml/03-UAT.md`（全 84 行）、`.planning/ROADMAP.md`（Phase 5 块）、`.planning/PROJECT.md`（grep 命中行）、`.planning/STATE.md`（grep 命中行）、`.planning/WINDOWS.md`、`.planning/phases/05-powerpoint/05-VERIFICATION.md`（头部）、`.planning/phases/05-powerpoint/05-VALIDATION.md`（头部）、`package.json`。
- 源码：`src/animations/MANIFEST.json`（counts 块 + entrance_appear + emphasis_blink 条目）、`src/animations/registry.ts`（:47-124 / :196-243 / :266-284 / :355-388 / :440-520 / :556-611）、`src/animations/engine.ts`（:190 / :555-656 / :765-801 / :1168-1200 / :1500-1569）、`src/animations/validate.ts`（:1-70 / :118-209 / :588 / :995-1019 / :1002-1008 / :1134）、`src/animations/entrance.ts`（:1-64）、`src/animations/path.ts`（:33-49）、`src/animations/emphasis.ts`（:33+）、`src/animations/exit.ts`（:33+）、`src/animations/index.ts`（全 67 行）、`src/gen-xml.ts`（:2028-2093 / :2104-2151 / :2164-2188 / :2198-2265 / :2272-2292 / :2306-2331）、`src/pptxgen.ts`（:321-330 / :760-870）、`src/slide.ts`（:383-396）、`src/core-interfaces.ts`（:2128-2185 / :2307-2400）。
- 测试与脚本：`tests/run-all.cjs`（全 87 行）、`tests/load-animation-module.cjs`（全 88 行）、`tests/animation-phase05-audit.test.cjs`（:1-90 / :188-191 / :206-265 / :280-315 / :323-345 / :360-436 / :449-553 / :555-583）、`tests/animation-validation.test.cjs`（:14-46 / :1191-1201）、`tests/animation-regression.test.cjs`（:29-160 / :162-260 / :356-380 / :535-761）、`tests/animation-engine.test.cjs`（:790-849）、`tests/animation-templates.test.cjs`（:370-394）、`tests/animation-exit.test.cjs`（:86-98）、`tests/animation-params.test.cjs`（:110）、`tests/animation-combo-group.test.cjs`（:6-13 / :166-207）、`tests/animation-registry.test.cjs`（:130-215）、`tests/com-animation.test.cjs`（:1-120 / :225-336 / :377-421 / :423-460 / :462-539）、`tests/fixtures/com/generate-fixture.cjs`（:1-120 / :110-180 / :219-337）、`tests/fixtures/com/expected.json`（:1-300）、`scripts/com-verify.ps1`（全 206 行）、`scripts/gen-animation-templates.cjs`（:144-145 / :185-187 / :1317-1348）、`scripts/paths.cjs`（全 78 行）、`scripts/copy-real-samples.cjs`（:1-70）、`scripts/assert-registry-contract.cjs`（:1-60 / :220-256 / :798-806）、`scripts/compare-wps-corpus.cjs`（:476 / :800）。
- 语料与文档：`specs/wps-office-animation/动画XML配置/`（104 个 .xml；README.md 前 50 行）、`specs/wps-office-animation/KEY-MAPPING.md`（前 20 行）、`tests/fixtures/real-samples/`（84 份）。
- 演示：`demos/node/demo_animation.js`（:1-120 / :124-250 / :256-330 / :354-427）、`demos/node/package.json`。
- **本会话自建探针**（位于 `.planning/debug/`，规划阶段应清理）：`p05-accel-probe.cjs`、`p05-com-run.log`、`p05-demo-import-probe.cjs`、`p05-esm-cjs-probe.cjs`、`p05-esm-probe.cjs`、`p05-order-probe.cjs`、`p05-ps-probe.ps1`、`p05-zip-read.ps1`、`p05-build-fixture.cjs`、`p05-capability-probe.cjs`、`p05-deck-scan.cjs`、`p05-demo-sim-probe.cjs`、`p05-grpid-probe.cjs`、`p05-guard-probe.cjs`。
- 实测命令：见 §Verification Command Inventory（14 条）。

**未取信为事实的来源**：`.planning/debug/resolved/**` 与 `.planning/archive/**` 里的旧口径（168 / 117 / 121 / 122 / 132 / 134 / 41）一律**不作为当前事实**引用。

---

## Metadata

| 项 | 值 |
|---|---|
| 研究日期 | 2026-12-02（Asia/Shanghai） |
| 阶段 | Phase 5 — 静态校验、PowerPoint 实测与回归测试（v1.1） |
| 仓库 | `E:\git\PptxGenJS` |
| HEAD | `5078a78a`（分支 `feat/wps-corpus-animation-library`） |
| Node | v24.22.1 |
| PowerShell / Office | 5.1.18362.1171 / 15.0 |
| 本文件取代 | 2026-11-19 的同名文件（**整体作废**） |
| 锁定决策来源 | `.planning/phases/05-powerpoint/05-CONTEXT.md`（D5-01..D5-30） |
| 需求 | VLD-01 / VLD-02 / VLD-03 |
