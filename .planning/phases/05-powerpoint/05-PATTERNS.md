# Phase 5: 静态校验、PowerPoint 实测与回归测试 — Pattern Map（2026-12-02 刷新版）

**Mapped:** 2026-12-02
**Phase directory:** `.planning/phases/05-powerpoint/`
**Files analyzed:** 22（3 new · 8 modified code/script · 11 doc-only）
**Analogs found:** 全部 analog 路径均已用 `git ls-files -- <path>` 验证为 **git-tracked**
**Source docs:** `.planning/phases/05-powerpoint/05-CONTEXT.md`（D5-01 ~ D5-18，2026-12-02 修订版）、`.planning/phases/05-powerpoint/05-RESEARCH.md`（v1.1 刷新版，1169 行）

> **本文件整体覆盖 2026-11-19 的旧版**。旧版映射的是**第一轮**已交付的工作（05-01 ~ 05-08：校验器 / 写盘闸门 / 真实语料 / COM harness / 回归套件 / 收口回写 / G-1 闭合 / 错误契约）。那一轮的文件**本轮绝大多数不再改动**，因此下表**不重复列出**它们。
>
> **本轮定位**：**BASELINE-REFRESH + GATE-HARDENING** —— 不是新增能力，而是把 Phase 5 已交付的三道闸门**修回真的能挡住问题**，并把「已锁基线」刷新到当前事实（103 模板基线）。
>
> **Tracked-source gate（#3645）**：每个 analog 路径都用 `git ls-files -- <path>` 验过（输出非空 = tracked）。构建产物 `src/bld/pptxgen.cjs.js` **未被跟踪**（`.gitignore:10` 忽略 `src/bld`），只作为 *modified build artifact* 列出，其 tracked source-of-truth analog 是 `src/slide.ts`。

---

## 本轮与第一轮的差异（为什么要整份重写）

| 维度 | 第一轮（2026-11-19，已交付 05-01..05-08） | 本轮（2026-12-02） |
|---|---|---|
| 库容基线 | 168 模板 / 117 效果名 | **103 模板 / 103 实例键**（entr 56 / emph 22 / exit 24 / path 1） |
| demo 基线 | 122 页 / 134 效果 | **108 页 / 111 效果**（5 场景页 + 103 效果页；8 场景效果 + 103） |
| 真实语料 | 41 页（作废口径） | **42 页** = `tests/fixtures/real-samples/`（84 份）**已进 `npm test` 常态** |
| 语料来源 | 混用 | **104 页** = `specs/wps-office-animation/动画XML配置/`（库内模板唯一来源） |
| 门控 | 全部关键段都门控 ⇒ 「17 文件 / 0 失败」是**假绿** | **只依赖仓内夹具的一律常态**；只留 COM 门控 |
| demo 行为 | 失败只记 `failures`、仍写产物、exit 1 | **fail fast**：立即失败、不写产物、非零退出 |
| demo 时长 | 全部硬编码 500 | **按模板能力取**（`chainLength === 0` ⇒ 1；否则 500） |
| COM 族判定 | `EffectType` 数值区间启发式 | **读产物 XML 的 `presetClass`**（启发式整条退役） |
| COM accel/decel | 期望值来自配置 | **期望值按实测重生**（cBhvr 层读回恒 0） |
| code review | WR-01/02/03 **登记为 open** | **本轮修**（D5-18） |
| 零链回归 | 仅引擎层钉住 | **补一条「按能力取时长」的链路断言**（D5-12） |

---

## File Inventory

| # | File | Exists? | Role | Data flow | Closest existing analog (git-tracked) |
|---|------|---------|------|-----------|--------------------------|
| 1 | `demos/node/demo_animation_baseline.cjs` | **No (new)** | config — demo 基线常量单一真相源 | transform (registry → 常量) → 被 demo(ESM) + 测试(CJS) 双读 | `scripts/gen-animation-templates.cjs` 的导出面（`LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES`，:1317-1348）—— **D5-03 的现成范式** |
| 2 | `demos/node/demo_animation.js` | Yes | demo — 生成整份动画演示 deck | transform (registry → 103 页 deck) + file-I/O (writeFile) | 自身：`attachAnimation()`（:97）、效果循环（:210-227）、基线断言（:408-427） |
| 3 | `tests/animation-phase05-audit.test.cjs` | Yes | test — Nyquist 审计补测（组 1/2/3/4/5） | batch (spawn demo / spawn 生成器) → 断言 | 自身组 2 结构契约（:277-345，**永远执行**的样板）+ `tests/animation-regression.test.cjs:145-160`（读生成器导出面） |
| 4 | `tests/animation-validation.test.cjs` | Yes | test — R1..R7 静态校验 + 42 页真实语料段 | transform (XML → 报告 → 断言) | 自身 `runRealCorpusChecks()`（:820-900）+ `runRuleInjectionChecks()`（:906-1010，**非空洞反例样板**） |
| 5 | `tests/animation-regression.test.cjs` | Yes | test — 库完整性 / 三种触发 / 编号唯一性 / 非空洞 | transform (模板表 → 断言) | 自身第 8 节落点 + `tests/animation-engine.test.cjs:798-838`（**零链引擎层既有断言**） |
| 6 | `tests/com-animation.test.cjs` | Yes | test — COM 套件编排（fixture / 负例 / `--full`） | batch (spawn PowerShell COM → JSON → 比对) | 自身 `dumpSlideXml()`（:321-336，**jszip 读 pptx 的仓内先例**）+ `compareDeck()`（:225-282） |
| 7 | `scripts/com-verify.ps1` | Yes | script — PowerShell COM harness | file-I/O (pptx in → JSON stdout / 诊断 stderr) | 自身 `Get-EffectFamily()`（:43-61，**本轮退役**）+ `Get-TriggerName()`（:67-78，**保留**） |
| 8 | `tests/fixtures/com/generate-fixture.cjs` | Yes | config — fixture + expected.json 同源产出 | transform (配置 → deck + 期望清单) | 自身 `FAMILY_BY_PRESET_CLASS`（:58）+ `toFraction()`（:66-72）+ `buildFixture()`（:219-337） |
| 9 | `tests/fixtures/com/expected.json` | Yes | config — COM 期望清单（**产物，非快照**） | transform (由 #8 写出) → 被 #6 读 | 自身 `caliberNotes` 块（:3-9） |
| 10 | `src/gen-xml.ts` | Yes | service — XML writer / 写盘闸门 / 校验上下文 | transform (slide → slide XML → 报告) | 自身 `makeXmlSlide()`（:2272-2292，**WR-01 落点**）、`applyAnimationValidation()`（:2198-2222，**WR-02 落点**）、`resolveAnimationContextEffect()`（:2104-2151，**WR-03 落点**） |
| 11 | `src/pptxgen.ts` | Yes | controller — 册级公开入口 | request-response (pages → 汇总报告) | 自身 `validateAnimations()`（:804-862，summary 拼接处 :852-861，**WR-02 联动**） |
| 12 | `src/core-interfaces.ts` | Yes | model — 内部公开类型 | transform (types only) | 自身 `AnimationValidationReport`（:2351-2360） |
| 13 | `types/index.d.ts` | Yes | model — 公开 `.d.ts` 镜像 | transform (types only) | 自身 `AnimationValidationReport` 镜像（:3131-3134 附近） |
| 14 | `src/animations/validate.ts` | Yes | model — 静态校验器 | transform (slide XML → 报告) | 自身 `evaluateR7()` 注释（:1002-1008，**唯一陈旧数字**） |
| 15 | `src/animations/registry.ts` | Yes | model — 注册表（**本轮只读引用，不改**） | request-response (查表) | 自身 `FAMILY_BY_CLASS`（:196-201，**族映射唯一一份**）+ `listEffects()`（:379-386） |
| 16 | `src/animations/engine.ts` | Yes | service — 行为树引擎（**本轮不改一个字**） | transform (config → timing XML) | 自身 `scaleChain()` 零链分支（:1536-1569）—— **D5-10 明确不动** |
| 17 | `src/animations/MANIFEST.json` | Yes | model — 库容审计快照（**免改**） | read-only | 自身 `counts` 块（:16-26，已是 103） |
| 18 | `scripts/gen-animation-templates.cjs` | Yes | config — 模板库生成器（**本轮不改**） | transform (语料 → 103 模板) | 自身导出面（:1317-1348） |
| 19 | `tests/run-all.cjs` | Yes | config — 测试入口（**本轮不改**，只影响断言总数） | batch (discover + spawn) | 自身 `discover()`（:35-41） |
| 20 | `src/bld/pptxgen.cjs.js` | Yes (**untracked build artifact**) | config — rollup 产物 | transform (src → bundle) | tracked origin: `src/slide.ts`（`getAnimationWarnings()` / `validateAnimations()`）；**只列不手改** |
| 21 | `dist/pptxgen.cjs.js` | Yes (**tracked build artifact**) | config — gulp `cjs` 任务产物 | transform (src/bld → dist) | tracked origin: `src/slide.ts` + `src/gen-xml.ts`；**由 `npm run build` 重生，勿手改** |
| 22 | `.planning/{PROJECT,ROADMAP,REQUIREMENTS,STATE}.md` · `.planning/phases/03-xml/{03-UAT,03-VERIFICATION}.md` · `.planning/phases/04-api/04-VERIFICATION.md` · `.planning/phases/05-powerpoint/{05-VERIFICATION,05-VALIDATION,deferred-items,05-CONTEXT}.md` | Yes | doc | n/a (口径回写) | 既有文档结构（逐文件行号见 §Baseline Refresh Surface） |

**未列入但受影响（只读引用，本轮不改）**：`src/animations/{entrance,emphasis,exit,path}.ts`（**生成物，勿手改**）、`tests/load-animation-module.cjs`（进程内 `.ts` 转译加载器）、`scripts/paths.cjs`（语料目录唯一出口）、`scripts/copy-real-samples.cjs`（42 份入库护栏）、`scripts/assert-registry-contract.cjs`（7 符号导出面守卫）、`scripts/assert-publish-surface.cjs`（发布面守卫）、`scripts/compare-wps-corpus.cjs`（`main` 入口守卫样板）、`tests/fixtures/real-samples/`（84 份夹具）、`demos/node/package.json`（`"type": "module"`）。

---

## Shared Patterns

跨切面约定 —— 本轮每一个文件都必须遵守。

### 1. 单一真相源导出（D5-03 的硬性要求）

回归期望值**只能**来自「被测系统之外」的常量。本轮的落点是一个**极小的 CJS 基线模块**：

```js
// scripts/gen-animation-templates.cjs:1317-1348 —— 既有样板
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
```

**测试侧只读不改**（既有样板）：

```js
// tests/animation-regression.test.cjs:144-160
const generator = require('../scripts/gen-animation-templates.cjs');

const LIBRARY_COUNTS = generator.LIBRARY_COUNTS || {};
const EXPECTED_LIBRARY_TOTAL = generator.EXPECTED_LIBRARY_TOTAL || 0;
const EXPECTED_CORPUS_PAGES = generator.EXPECTED_CORPUS_PAGES || 0;

check('语料页数 == 104', EXPECTED_CORPUS_PAGES, 104);
check('模板总数 == 103', EXPECTED_LIBRARY_TOTAL, 103);
```

> ⚠️ **反面教材（新增断言不得模仿）**：`tests/animation-regression.test.cjs:159-160` 与 `tests/animation-exit.test.cjs:91-92` 把 104 / 103 **又抄了一份**做断言期望值 —— 数字仍会漂移。**本轮新增的断言一律走导出常量。**

### 2. ESM demo ↔ CJS 测试的边界（D5-09 的机制约束）

`demos/node/` 是 ESM（`demos/node/package.json:8` `"type": "module"`），且 `demo_animation.js` **有顶层 await**。已实测的三条边界：

| 机制 | 实测结果 | 结论 |
|---|---|---|
| `require('demos/node/demo_animation.js')` | **FAILED `ERR_REQUIRE_ASYNC_MODULE`** | CJS 测试**不能** require 这个 demo |
| `await import('.../demo_animation.js')` | 能 import，但**会执行整个 demo** | 直接 import 有副作用 ⇒ 不能走这条路 |
| ESM 里 `import mod from './x.cjs'` | **OK** | **ESM demo 可以 import CJS 模块** ⇒ 共享常量放 `.cjs` 是最短路径 |

> ⚠️ `demos/node/demo_animation.js:425` 有 `process.exit(1)`（基线断言失败时）—— **任何 import 它的进程都会被一起杀掉**。⇒ 共享常量**不要**放在 demo 的执行路径上。

### 3. 零运行时依赖（硬规则）

不引 XML 解析库、不引测试框架。读 `.pptx` 里的 slide XML 用**仓内已有**的 `jszip`（`tests/com-animation.test.cjs:321-336` 的 `dumpSlideXml()` 已是先例）；读 `.ts` 源码用 `tests/load-animation-module.cjs` 的 `loadTsModule()`。

### 4. 公开类型双写（硬规则）

任何公开类型语义变化 ⇒ `src/core-interfaces.ts` + `types/index.d.ts` **两处同步**。既有双写一致性断言在 `tests/animation-phase05-audit.test.cjs:449-553`（组 5）。**注意 `types/index.d.ts` 不在 `tsconfig.json` 的 `include` 里** ⇒ 声明文件从不被类型检查，组 5 单跑一次 tsc 补上。

### 5. 错误契约

`ERROR: <api>() error: …` —— 引擎只换前缀、**不改原因文本**。写盘路径用 `ERROR: write() error: `。**非动画错误必须原样冒泡**（本轮 WR-01 修的就是这个）。

### 6. 退役面必须主动拒绝 / 降级必须出声

`direction` / `params` 一律抛错（`registry.ts:561-589` 的 `E-ANIM-104` / `E-ANIM-105`）；降级走 `degraded` → `getAnimationWarnings()`。

### 7. 门控原则（D5-13）

**只依赖仓内夹具的断言 ⇒ 一律进 `npm test` 常态；只依赖外部环境的才门控。**
唯一保留的门控是 **COM 套件**（`PPTX_TEST_COM_RUN=1`）—— 无 Office 的机器会挂。
**后果**：`npm test` 的断言总数会显著上升，验证命令的期望值必须**重取**，不得沿用 31 / 209 / 50 / 801 这些旧计数。

### 8. 测试风格

纯 Node `.cjs` + `check(label, actual, expected)` + `checkTrue(label, cond, detail)` + `noteNa(label, reason)`（`na` ≠ `pass`，也不算失败），失败 `process.exit(1)`。

---

## Pattern Assignments

### 1. `demos/node/demo_animation_baseline.cjs` — **NEW**（demo 基线常量单一真相源）

**Role.** D5-03 / D5-09 的落点：一个**极小的 CJS 模块**，自己从注册表算出效果数，并导出两个派生常量。它同时被 ESM demo 与 CJS 测试读取 ⇒ **一份数，三处用**（demo 内部断言、审计测试组 4、COM `--full`）。

**Data flow.** `loadTsModule('src/animations/registry.ts')` → `listEffects().length` ⇒ `EFFECT_COUNT` → `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL` → 被 `demo_animation.js`（ESM 默认导入）与 `tests/animation-phase05-audit.test.cjs` / `tests/com-animation.test.cjs`（`require`）读取。

**为什么必须是 `.cjs` 而不是 demo 自身 export.** 见共享模式 2：demo 是 ESM + TLA + 末尾 `process.exit(1)`，CJS 测试 **require 不了**它；`await import()` 又会执行整个 demo。⇒ 共享常量独立成 `.cjs`，demo 与测试都从它读。

**Verbatim excerpts（模板：照 `scripts/gen-animation-templates.cjs` 的导出面形状写）。**

```js
// 形状参照 —— scripts/gen-animation-templates.cjs:144-145, 185-187
const LIBRARY_COUNTS = { entr: 56, emph: 22, exit: 24, path: 1 };
const EXPECTED_LIBRARY_TOTAL = 103;
const EXPECTED_CORPUS_PAGES = 104;
```

```js
// 形状参照 —— tests/animation-regression.test.cjs:144-160（测试侧只读不改）
const generator = require('../scripts/gen-animation-templates.cjs');
const EXPECTED_LIBRARY_TOTAL = generator.EXPECTED_LIBRARY_TOTAL || 0;
```

**Pattern constraints.**
1. **必须自己算 `EFFECT_COUNT`，不抄 103**（否则又变成第二份真相源）。取数走 `listEffects().length`。
2. **导出面必须先于任何 CLI / 执行块赋值**（`gen-animation-templates.cjs:1317-1348` 的注释写明了原因：harness 会在一次 CLI 运行内部回 require 本文件）。
3. **同源（D5-09 硬要求）**：`EXPECTED_PAGE_COUNT` 与 `EXPECTED_EFFECT_TOTAL` 必须由本模块的公式导出，demo 内部判定基线时**用同一份常量**，不再另算一遍。
4. **数值自检**：`EFFECT_COUNT = 103` ⇒ `EXPECTED_PAGE_COUNT = 5 + 103 = 108`、`EXPECTED_EFFECT_TOTAL = 103 + 8 = 111`。
5. **不引第三方依赖**：只用 `node:path` + `tests/load-animation-module.cjs`。
6. **零 `process.exit`**：本模块被 require 时绝不能退出宿主进程（对照 `scripts/compare-wps-corpus.cjs:795-802` 的入口守卫写法）。

**Closest existing analog.** `scripts/gen-animation-templates.cjs` 的导出面（:1317-1348）+ `scripts/compare-wps-corpus.cjs` 的「被 require 时只导出 `main`」入口守卫（:795-802）。

---

### 2. `demos/node/demo_animation.js` — MODIFIED（fail fast + 能力取时长 + 导出基线）

**Role.** 生成「每效果一页」的动画演示 deck（5 场景页 + 103 效果页 = 108 页 / 111 效果）。本轮三处改动：**D5-07 fail fast**、**D5-08 按模板能力给 duration**、**D5-09 用共享基线常量**。

**Data flow.** `loadTsModule('src/animations/registry.ts')` → `listEffects()`（103 个）→ 逐个 `addSlide()` + `addShape()` + `attachAnimation()` → `await pptx.writeFile()` → `pptx.validateAnimations()` → 基线断言 → 非零退出。

**D5-08 的取数路径（三选一，成本递增）**

| 路径 | 取数方式 | 成本 / 风险 |
|---|---|---|
| **A（推荐）** 模板记录 | `loadTsModule('src/animations/entrance.ts')` 等四个模块，直接读 `entranceTemplates[key].chainLength` / `.defaultDuration` | **零 API 变更**；demo 本来就在用 `loadTsModule` |
| B MANIFEST | `JSON.parse(fs.readFileSync('src/animations/MANIFEST.json'))` 按 key 查 `chainLength` | 零 API 变更；但 MANIFEST 自称「**审计快照，不是引擎的运行期输入**」（`MANIFEST.json:14`），作运行期数据源语义不合 |
| C 注册表加字段 | `EffectMapping` 加 `chainLength` 并从模板记录透传 | **要双写公开类型**（`src/core-interfaces.ts:2154-2185` + `types/index.d.ts`），且改变 103 条注册表条目的形状（`tests/animation-registry.test.cjs:162-185` 逐条断言）⇒ **成本最高** |

> **`chainLength` 不在注册表条目里**（只在模板记录里）—— 这是路径 A 的根据：
>
> ```ts
> // src/animations/registry.ts:229-241（注册表条目构造）
> ANIMATION_REGISTRY[key] = {
>   effect: key, type, presetKeys: [key],
>   presetClass: template.presetClass, presetId: template.presetId, presetSubtype: template.presetSubtype,
>   directionEncoding: 'none', match: 'exact', defaultFill: 'hold',
>   defaultDuration: template.defaultDuration,   // ← 只有 defaultDuration
>   source: 'corpus',
> };
> ```
>
> 而模板记录里有：
>
> ```ts
> // src/animations/entrance.ts:41-48
> 'entrance_appear': {
>   presetKey: 'entrance_appear',
>   presetClass: 'entr',
>   presetId: 1,
>   presetSubtype: 0,
>   xml: '…',
>   source: 'corpus',
>   defaultDuration: 1,
>   chainLength: 0,          // ← 判定零链必须用这个字段
>   segments: [ { dur: 1, delay: 0, scales: false } ],
>   hasFormula: false,
> },
> ```

> ⚠️ **`defaultDuration` ≠ D5-08 要的 500**：它是「整条链的总长」（`entrance_fade`=500 / `entrance_bounce`=1822 / `emphasis_teeter`=560）。判定条件**必须**是 `chainLength === 0`，不能只看 `defaultDuration`。

**Verbatim excerpts（现状 → 目标形状）。**

现状（硬编码 500 + 只记不中断）：

```js
// demos/node/demo_animation.js:210-227
effects.forEach((effect, index) => {
	const slide = pptx.addSlide();
	const slideNo = index + 6;
	annotate(slide, `第 ${slideNo} 页 ｜ ${index + 1}. ${effect}`, 'F5 连播：每页一个效果，动画只挂在这个蓝块上。');
	const elId = `fx-${index}`;
	slide.addShape('rect', { id: elId, x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '5B9BD5' } });
	try {
		const xml = attachAnimation(slide, slideNo, elId, { effect, duration: 500 });   // ← :215 硬编码 500
		…
	} catch (err) {
		failures.push({ effect, message: err && err.message ? err.message : String(err) });   // ← :225 只记录，不中断
	}
});
```

目标形状（D5-08 + D5-07）：

```js
// demos/node/demo_animation.js（改法示意）
import baseline from './demo_animation_baseline.cjs';

const entrance = loadTsModule('src/animations/entrance.ts').entranceTemplates;
const emphasis = loadTsModule('src/animations/emphasis.ts').emphasisTemplates;
const exitT = loadTsModule('src/animations/exit.ts').exitTemplates;
const pathT = loadTsModule('src/animations/path.ts').pathTemplates;
const TEMPLATE_RECORDS = Object.assign({}, entrance, emphasis, exitT, pathT);

/** 零链模板只接受原生 1ms；其余给 500（D5-08）。不新增第二份例外名单。 */
function durationFor(effect) {
	const record = TEMPLATE_RECORDS[effect];
	return record && record.chainLength === 0 ? 1 : 500;
}
```

```js
// demos/node/demo_animation.js（改法示意 —— D5-07 fail fast）
try {
	const xml = attachAnimation(slide, slideNo, elId, { effect, duration: durationFor(effect) });
	…
} catch (err) {
	// D5-07：任何效果生成失败 ⇒ 立即失败、不写产物、退出码非零。
	console.error(`DEMO-GENERATE-FAIL  ${effect}: ${err && err.message ? err.message : String(err)}`);
	process.exit(1);
}
```

现状（基线常量是**第二份**硬编码）：

```js
// demos/node/demo_animation.js:405-410
// EFFECT_COUNT 是**注册表效果数**的基线：Phase 2 重建后库里是 103 个效果
// （重建前这个 demo 录的是 122 页 / 134 效果，是旧库的数，早已过时）。
const EFFECT_COUNT = 103;
const EXPECTED_PAGE_COUNT = 5 + EFFECT_COUNT;
const EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + 8;
```

目标形状（D5-09 同源）：

```js
// demos/node/demo_animation.js（改法示意）
const EXPECTED_PAGE_COUNT = baseline.EXPECTED_PAGE_COUNT;
const EXPECTED_EFFECT_TOTAL = baseline.EXPECTED_EFFECT_TOTAL;
```

**Pattern constraints.**
1. **`process.exit(1)` 必须发生在 `await pptx.writeFile()` 之前**（当前 `writeFile` 在 :233）⇒ 失败时**不写产物**（D5-07 的字面要求）。
2. **场景页的 5 页 / 8 效果**是 demo 自身的结构常量（`demo_animation.js:150-202` 五个场景块）；把它放进基线模块的 `SCENARIO_PAGE_COUNT` / `SCENARIO_EFFECT_COUNT`，**与 `EXPECTED_*` 同源**（D5-09）。
3. **不改引擎**（D5-10）：零链模板只接受 1ms 是**正确行为**，demo 必须迁就引擎，不能放宽引擎。
4. **失败信息要点名该效果**（引擎已经这么做了：`entrance_appear 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。`）。
5. **场景页的 `duration: 500`（:156/157/169/170/180/189/199/200）不必改** —— 它们都是非零链模板。
6. **不要在 demo 里留任何 122 / 134 / 168 字样**（除明确标注「早已过时」的历史注释）。

**Closest existing analog.** 自身 `attachAnimation()`（:97-110）+ `listEffects()` 取效果名（:207）+ `scripts/gen-animation-templates.cjs` 的导出面（常量导出范式）。

---

### 3. `tests/animation-phase05-audit.test.cjs` — MODIFIED（组 4 读共享常量 + 组 4 转常态）

**Role.** Nyquist 审计补测。五组：组 1（42 页真实语料守门）/ 组 2（期望清单结构契约 + 同源产出）/ 组 3（生成器 `--check`）/ 组 4（demo 基线闸门）/ 组 5（公开类型双写）。本轮：**组 4 的基线常量改读共享模块**（D5-05）+ **组 4 从门控里挪出来**（D5-06）。

**Data flow.** `spawnSync(process.execPath, ['demos/node/demo_animation.js', outPath])` → 解析 stdout 的「页数：N（基线 N）」「效果总数：N（基线 N）」「R1..R7 pass/fail/na」行 → 断言。

**现状（硬编码 122 / 134）。**

```js
// tests/animation-phase05-audit.test.cjs:380-390
// ── 组 4：05-06-01 demo 基线闸门 ────────────────────────────────────────

const DEMO_BASELINE_PAGES = 122;
const DEMO_BASELINE_EFFECTS = 134;
const RULE_COUNT = 7;

function group4() {
  console.log('\n--- 组 4：05-06-01 demo 基线闸门（122 页 / 134 效果 / 7 条规则）---');
```

**目标形状（D5-05）。**

```js
// tests/animation-phase05-audit.test.cjs（改法示意）
const DEMO_BASELINE = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));
const DEMO_BASELINE_PAGES = DEMO_BASELINE.EXPECTED_PAGE_COUNT;
const DEMO_BASELINE_EFFECTS = DEMO_BASELINE.EXPECTED_EFFECT_TOTAL;
```

**逐规则断言保持不变**（D5-05 明文：「组 4 的逐规则断言（`R1..R7` 全覆盖、`fail` 全 0、`pass + na` == 页数）保持不变，只把页数/效果数两个常量换成从 demo 脚本读」）：

```js
// tests/animation-phase05-audit.test.cjs:409-430（现状，保留）
const ruleLines = stdout.split('\n').filter((line) => /^\s*R\d+\s+.*pass=\d+\s+fail=\d+\s+na=\d+\s*$/.test(line));
const rules = ruleLines.map((line) => line.trim().split(/\s+/)[0]);
const expectedRules = [];
for (let i = 1; i <= RULE_COUNT; i += 1) expectedRules.push('R' + i);
check('逐规则状态覆盖 R1..R7', rules, expectedRules);
…
const inconsistent = ruleLines
  .map((line) => line.trim())
  .filter((line) => {
    const m = line.match(/pass=(\d+)\s+fail=(\d+)\s+na=(\d+)/);
    return !m || parseInt(m[1], 10) + parseInt(m[3], 10) !== DEMO_BASELINE_PAGES;
  });
check('逐规则 pass + na 等于页数基线 ' + DEMO_BASELINE_PAGES, inconsistent, []);
```

**门控调整（D5-06 / D5-13）。**

现状：

```js
// tests/animation-phase05-audit.test.cjs:559-574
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
  …
}
```

目标形状：**组 1 / 组 2 之二 / 组 4 全部移出 `PHASE05_GATE`**，进 `npm test` 常态（D5-13：它们**只依赖仓内夹具**）。

**Pattern constraints.**
1. **不新开测试文件** —— 一切在既有 `animation-phase05-audit.test.cjs` 内改。
2. **期望值只读不改**：`DEMO_BASELINE_PAGES` / `DEMO_BASELINE_EFFECTS` 来自共享基线模块，**测试里不再出现 108 / 111 字面量**。
3. **组 4 的标题串改动态**：`--- 组 4：05-06-01 demo 基线闸门（${DEMO_BASELINE_PAGES} 页 / ${DEMO_BASELINE_EFFECTS} 效果 / ${RULE_COUNT} 条规则）---`。
4. **文件头注释（:23 / :37 / :45）里的「122 页 / 134 效果」必须刷成当前口径**（或改成动态措辞）。
5. **组 1 仍需保留 `REAL_SAMPLES_SLIDES` / `REAL_SAMPLES_FRAGS` 环境变量读取**（:190-191）：仓外源语料不存在时逐字节比对**按 `na` 记**（不算 pass、不算失败）—— 这是既有的正确行为，不改。
6. **`ANIMATION_VALIDATION_PHASE05` 门控整体退役**（或保留为「强制重跑」的兼容开关，但默认路径必须已包含这些组）。
7. **组 4 的 `spawnSync` 超时 300000ms / maxBuffer 64MB 保持**（:388-393）—— demo 跑满 108 页需要时间。

**Closest existing analog.** 自身组 2 结构契约（:277-345，**永远执行**的样板：只读仓内夹具、不需要外部环境 ⇒ 正是 D5-13「进常态」的样板）+ `tests/animation-regression.test.cjs:144-160`（读生成器导出面的既有写法）。

---

### 4. `tests/animation-validation.test.cjs` — MODIFIED（42 页语料段转常态）

**Role.** 静态校验的回归入口：R1..R7 正例 + 场景七（写盘闸门开关）+ 场景八（错误契约）+ **场景八之后：42 页真实语料自检** + 场景九（逐规则非空洞注入）。

**Data flow.** `loadTsModule('src/animations/validate.ts')` → `validateAnimationTiming(xml, ctx)` → 断言；42 页语料段直接读 `tests/fixtures/real-samples/` 的 84 份 XML。

**门控现状。**

```js
// tests/animation-validation.test.cjs:41-46
/**
 * Phase-5 语料段的开关（与 COM 套件 `PPTX_TEST_COM_RUN` 同一套做法）。
 *
 * 不设（或不是 '1'）时，依赖 42 页真实语料的那一段整体跳过 —— 不算断言、不算失败。
 */
const CORPUS_GATE = process.env.ANIMATION_VALIDATION_CORPUS === '1';
```

```js
// tests/animation-validation.test.cjs:1190-1201（入口分发）
.then(() => {
  // 真实语料自检（05-03 Task 2）需要 Phase 5 的 42 页夹具：默认门控跳过，
  // 显式设 ANIMATION_VALIDATION_CORPUS=1 才进这一段（与 COM 套件同一套做法）。
  if (CORPUS_GATE) {
    runRealCorpusChecks();
  } else {
    console.log(
      'SKIP  场景八：42 页 + 42 片段真实语料自检 —— 需要 Phase 5 夹具；' +
        '设 ANIMATION_VALIDATION_CORPUS=1 才跑（语料段不计入本套件的断言数）。'
    );
  }
  runRuleInjectionChecks();
  …
});
```

**目标形状（D5-13）。** `runRealCorpusChecks()` **无条件执行**（夹具 84 份已在仓内 ⇒ 门控已无正当理由）；`CORPUS_GATE` 常量退役。

**Pattern constraints.**
1. **不改规则表、不改校验器语义** —— 本文件只改「哪一段什么时候跑」。
2. **42 页语料段的规则分布是固定的**（整页 `R1/R3/R4/R5 = pass`、`R2/R6/R7 = na`；片段 `R1/R2/R4/R5 = pass`、`R3/R6/R7 = na`）—— **`na` 不是 `pass`**，断言里不能把 na 当通过。
3. **夹具目录不在盘上时按 `na` 记**（既有行为，见 :1023-1032 的注入用例收尾写法）。
4. **不写盘**：42 页语料段与注入用例都只读内存里的字符串副本。
5. **`ANIMATION_VALIDATION_CORPUS` 门控退役后，断言总数会从 209 升到 801** ⇒ 验证命令的期望值**重取**。

**Closest existing analog.** 自身 `runRuleInjectionChecks()`（:906-1010，**永远执行**的非空洞反例段）+ `runRealCorpusChecks()`（:820-900，本轮只是把它的调用点从门控里挪出来）。

---

### 5. `tests/animation-regression.test.cjs` — MODIFIED（D5-12 零链回归断言落点之一）

**Role.** 回归套件：库完整性（103 = 56+22+24+1）/ 注册表 103 键分族 / 三种触发结构 / 页内编号唯一性 / D-89 `fill` 极性 / 三条非空洞反例 / R2 条件门。**本轮加第 8 节：零链按能力取时长**。

**Data flow.** `loadTsModule` 四张模板表 + `require('../scripts/gen-animation-templates.cjs')` 导出面 → 断言。

**D5-12 要补的是哪一层。** 引擎层的零链行为**已被钉住**：

```js
// tests/animation-engine.test.cjs:798-838
// ── 零链：entrance_appear 只有一段 1ms 的显隐 set，只接受原生 1ms ────────
checkTrue('零链：entrance_appear 缺 duration 抛错', appearNoDuration.error !== null);
checkTrue(
  '零链：缺 duration 的文案是「duration 必填」并建议 1ms',
  appearNoDuration.error !== null &&
    appearNoDuration.error.message.indexOf('duration 必填') !== -1 &&
    appearNoDuration.error.message.indexOf('1ms') !== -1,
  appearNoDuration.error ? appearNoDuration.error.message : ''
);
…
checkTrue('零链：duration=1 原生渲染不抛错', appearNative.error === null, …);
check('零链：原生渲染只有一段数值 dur 节点', chainParts(appearNative.xml).length, 1);
check('零链：原生渲染跨度精确为 1ms', chainSpan(appearNative.xml), 1);
checkTrue(
  '零链：duration=500 抛错并说明「只接受原生 1ms」',
  appearScaled.error !== null && appearScaled.error.message.indexOf('只接受原生 1ms') !== -1,
  appearScaled.error ? appearScaled.error.message : ''
);
```

⇒ **D5-12 要补的是「按模板能力取时长」这一层**：零链模板用非 1ms duration ⇒ **报错且点名该效果**；用 1ms ⇒ **通过**。这条断言走的是**能力取数链路**（模板记录 `chainLength === 0` ⇒ duration 取 1），而不是硬编码效果名。

**Verbatim excerpts.**

```js
// tests/animation-templates.test.cjs:383-394（既有：模板记录侧的零链事实）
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
```

**目标形状（示意 —— 断言方向，具体写法由规划定）。**

```js
// tests/animation-regression.test.cjs（新增第 8 节，示意）
// 能力取数：零链模板 ⇒ duration 取原生 1ms；非零链 ⇒ 500。
const zeroChainKeys = templates
  .filter((template) => template.chainLength === 0)
  .map((template) => template.presetKey);
check('零链模板恰好一条', zeroChainKeys.length, 1);

for (const key of zeroChainKeys) {
  const scaled = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', { effect: key, duration: 500 });
  checkTrue(
    '零链模板用非 1ms duration 抛错并点名该效果：' + key,
    scaled.error !== null && scaled.error.message.indexOf(key) !== -1,
    scaled.error ? scaled.error.message : ''
  );
  const native = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', { effect: key, duration: 1 });
  checkTrue('零链模板用 1ms 通过：' + key, native.error === null, native.error ? native.error.message : '');
}
```

**Pattern constraints.**
1. **不新开测试文件**（D5-12 明文：「由规划阶段选，不新开测试文件」）—— 落点二选一：本文件 或 `tests/animation-validation.test.cjs`。本文件更自然（已有七节，加第 8 节）。
2. **判定必须用 `chainLength === 0`**，不能写死 `entrance_appear` —— 否则新增零链模板时断言失效。
3. **两条断言都要有**：① 非 1ms ⇒ 报错**且点名该效果**；② 1ms ⇒ 通过。
4. **期望值不抄**：`chainLength` / `defaultDuration` 从模板记录读，**不从 `MANIFEST.json` 读**（MANIFEST 是审计快照，不是运行期输入）。
5. **引擎一个字不改**（D5-10）—— 本文件只断言，不改引擎行为。

**Closest existing analog.** 自身七节结构 + `tests/animation-engine.test.cjs:798-838`（零链引擎层既有断言，**已覆盖的部分不要重复**）+ `tests/animation-templates.test.cjs:383-394`（模板记录侧的零链事实）。

---

### 6. `tests/com-animation.test.cjs` — MODIFIED（`--full` 基线 + 族判定改源）

**Role.** COM 套件编排：fixture 正例 → 静态前置 → COM 比对 → 负向用例 → `--full`（整份 demo）。本轮：**`--full` 基线改读共享常量**（D5-14）+ **族判定改读产物 XML**（D5-16）。

**Data flow.** `spawnSync(powershell, ['-File', 'scripts/com-verify.ps1', '-Pptx', deck])` → 解析 stdout JSON → `compareDeck()` 逐条比对。

**D5-14 —— `--full` 基线改读共享常量。**

现状：

```js
// tests/com-animation.test.cjs:423-424（注释）
/**
 * 场景四（--full）：整份 demo —— 122 页 / 134 效果 / 触发计数 1:123、2:11、3:0（D-83）。
```

```js
// tests/com-animation.test.cjs:456-459（现状硬编码）
check('full：总页数', got.json.slides.length, 122);
check('full：总效果数', effects, 134);
check('full：triggerType 分布（1:click / 2:with / 3:after）', triggers, { click: 123, with: 11, after: 0 });
```

目标形状：

```js
// tests/com-animation.test.cjs（改法示意，替换 :457-459）
const DEMO = require(path.join(REPO_ROOT, 'demos', 'node', 'demo_animation_baseline.cjs'));
check('full：总页数', got.json.slides.length, DEMO.EXPECTED_PAGE_COUNT);
check('full：总效果数', effects, DEMO.EXPECTED_EFFECT_TOTAL);
```

> `triggerType` 分布同样是作废值 ⇒ 改为**从产物 XML 统计**（不要抄数字）。当前实测 `click 108 / with 2 / after 0`；修好后应为 `click 109 / with 2 / after 0`（`entrance_appear` 补回 ⇒ +1 click）。

**D5-16 —— 族判定改用库内 `presetClass`，由 harness 直接解 pptx 读 `ppt/slides/slideN.xml`。**

**要退役的启发式（现状）**：

```powershell
# scripts/com-verify.ps1:43-61
<#
  msoAnimEffect → 四族粗分类区间表（D-75 / D76）。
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
```

**它为什么错**（实测：`emphasis_blink` 的 presetID=35 / presetClass=emph，但 `EffectType=0` ⇒ 被判成 `in`）。而且 `fadeIn` 与 `fadeOut` **同为 10** —— 同一个数值在不同效果上代表不同族，**数值区间根本不是族**。

**改法可行性（两条路都已实测可行）**：

- **Node 侧解 zip**（改动面更小，仓内已有先例）：

```js
// tests/com-animation.test.cjs:321-336 —— 仓内既有的 jszip 用法
async function dumpSlideXml(deckPath, pageNumber, outDir) {
  try {
    const JSZip = require('jszip');
    const zip = await JSZip.loadAsync(fs.readFileSync(deckPath));
    const entry = zip.file(`ppt/slides/slide${pageNumber}.xml`);
    if (!entry) return null;
    const xml = await entry.async('string');
    …
```

- **PowerShell 侧解 zip**（`Add-Type -AssemblyName System.IO.Compression.FileSystem` + `[System.IO.Compression.ZipFile]::OpenRead()`）—— 已实测可取到 `presetClass`。

**顺序口径**：`MainSequence` 的顺序 = slide 内**文档序**里带 `presetID` 的行为节点顺序（14 页 fixture 全量核对 14/14 一致，含第 9 页的三效果页 `["in","out","in"]`）。

**族名映射表已经在仓内有两份，不要新建第三份**：

```ts
// src/animations/registry.ts:196-201（唯一一份「全仓唯一」的映射）
/** 家族 ↔ presetClass 的换算（全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致）。 */
const FAMILY_BY_CLASS: Record<string, EffectMapping['type']> = {
  entr: 'in',
  emph: 'attention',
  exit: 'out',
  path: 'path',
};
```

```js
// tests/fixtures/com/generate-fixture.cjs:57-59（第二份）
/** 静态校验报告的 presetClass ⇒ 期望清单的家族名。 */
const FAMILY_BY_PRESET_CLASS = { entr: 'in', exit: 'out', emph: 'attention', path: 'path' };
```

**目标形状（Node 侧，示意）**：

```js
// tests/com-animation.test.cjs（改法示意 —— D5-16）
const classes = [...xml.matchAll(/<p:cTn\b[^>]*\bpresetID="\d+"[^>]*\bpresetClass="([a-z]+)"/g)]
  .map((m) => FAMILY_BY_PRESET_CLASS[m[1]]);   // entr→in / emph→attention / exit→out / path→path
```

**Pattern constraints.**
1. **不采用 COM 的 `Effect.EffectInformation`**（按 UI 分类，与库内 OOXML 家族口径不一定对齐）。
2. **不采用**「把 `presetClass` 写进 expected.json」—— 那样族判定依赖期望清单而非产物，产物族错了就查不出来。
3. **族判定必须与静态校验清单同源同口径**（产物 XML 的 `presetClass`）。
4. **`Get-TriggerName()` 保留**（:67-78）—— trigger 翻译是对的（D5-16 只退役族判定）。
5. **COM 套件继续留门控**（`PPTX_TEST_COM_RUN=1`），保留「无 Office ⇒ SKIPPED + exit 0；`PPTX_TEST_COM_REQUIRED=1` ⇒ 失败」的既有机制（:475-492）。
6. **10 条失败全部修完**（D5-14）：9 条 accel/decel（见 §7 / §8）+ 1 条族判定。

**Closest existing analog.** 自身 `dumpSlideXml()`（:321-336，jszip 先例）+ 自身 `compareDeck()`（:225-282，`family` 断言在 :243）+ `tests/fixtures/com/generate-fixture.cjs:58` 的族映射。

---

### 7. `scripts/com-verify.ps1` — MODIFIED（族判定退役）

**Role.** COM harness：PowerShell 5.1 + PowerPoint COM 无窗口打开 `.pptx`，回读 `Slide.TimeLine.MainSequence` 的效果数 / `Timing.Duration` / `TriggerType` / `Accelerate` / `Decelerate` / `RepeatCount` / `AutoReverse` / `TriggerDelayTime`，输出纯 JSON 到 stdout、诊断到 stderr。

**Data flow.** `-PptxPath` 参数 → `New-Object -ComObject PowerPoint.Application` → `Presentations.Open($file.FullName, $true, $false, $false)` → 逐页 `MainSequence` → JSON。

**本轮唯一改动：`Get-EffectFamily()` 整条退役**（D5-16）。要么删除该函数，要么改为读产物 XML 的 `presetClass`（见 §6 的两条可行路径）。

**Pattern constraints.**
1. **stdout 必须保持纯 JSON**（诊断走 `Write-Diag` → stderr）—— 契约不变。
2. **`DisplayAlerts = 1`（ppAlertsNone）+ `WithWindow = $false`** —— 不弹窗、不抢焦点。
3. **try-finally 严格清理**：`Close()` + `Quit()` + `ReleaseComObject`。
4. **不放映**：不调 `SlideShowSettings.Run()`（放映级留给人工 UAT）。
5. **不使用 `Invoke-Expression`**；路径一律按参数传入并加引号。
6. 若改成 PowerShell 侧解 zip：`Add-Type -AssemblyName System.IO.Compression.FileSystem` + `[System.IO.Compression.ZipFile]::OpenRead()`（已实测可用）。

**Closest existing analog.** 自身 `Get-TriggerName()`（:67-78，**保留**的同类小函数）+ 自身 stdout/stderr 分流（:34-39）。

---

### 8. `tests/fixtures/com/generate-fixture.cjs` + `tests/fixtures/com/expected.json` — MODIFIED（accel/decel 期望值重生）

**Role.** fixture 生成器**同源产出** deck + 期望清单（期望**不是快照**）。本轮：**`accelerate` / `decelerate` 期望值按实测重生**（D5-15）。

**Data flow.** `buildFixture()` → 写 deck 到临时目录 + 产出 `expected` 对象 → `--update` 写回 `expected.json`。

**D5-15 的取证链（决定性）。**

| 文件 | accel/decel 个数 | 落层 | COM 读回 |
|---|---|---|---|
| `specs/…/slide063_path_right.xml` | 2 | **效果级 cTn** | **0.5 ✔** |
| `specs/…/slide079_entrance_bounce.xml` | 4 | **cBhvr 层** | **0 ✘** |
| `specs/…/slide093_entrance_spinner.xml` | 1 | 效果级 | 可读 |
| `tests/fixtures/real-samples/slide30.xml`（path_right） | 2 | 效果级 | **0.5 ✔** |
| `tests/fixtures/real-samples/slide34.xml`（entrance_bounce） | 4 | cBhvr 层 | **0 ✘** |
| `tests/fixtures/real-samples/slide38.xml`（entrance_spinner） | 1 | 效果级 | 可读 |

⇒ **引擎落层与真实语料逐条一致**；差别在 **COM 读回能力**，不在引擎。**COM 只读得出效果级 cTn 上的曲线；cBhvr 层的曲线读出来恒为 0。**

**引擎落层（本轮不改）**：

```ts
// src/animations/engine.ts:606-615
// ② accel / decel / autoRev：落在每个计时行为的 <p:cBhvr> 层。
const useBehaviorLayer = BEHAVIOR_ATTR_TARGET === 'behavior';   // engine.ts:190 → 'behavior'
const behaviorStarts = useBehaviorLayer ? behaviorCtnStarts(segment) : [];
const fellBack = useBehaviorLayer && behaviorStarts.length === 0;
```

**库内唯一的效果级例外**：

```ts
// src/animations/path.ts:40
'<p:cTn id="__ID__" presetID="63" presetClass="path" presetSubtype="0" accel="50000" decel="50000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__">…'
```

**当前 `expected.json` 里被推翻的值（10 条失败中的 9 条）**：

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

**已存在的 `MachineVerifiable` 逃生阀**：

```js
// tests/fixtures/com/generate-fixture.cjs:269-292
const accelerateMachineVerifiable = def.expect.accelerateMachineVerifiable !== false;
const decelerateMachineVerifiable = def.expect.decelerateMachineVerifiable !== false;
…
accelerate: toFraction(config.accelerate),
accelerateMachineVerifiable,
decelerate: toFraction(config.decelerate),
decelerateMachineVerifiable,
machineVerifiable: autoReverse ? false : accelerateMachineVerifiable && decelerateMachineVerifiable,
```

**目标形状（D5-15 的直译 —— 路线 C：改期望值 + 标不可机读 + 写 caliberNote）。**

```js
// tests/fixtures/com/generate-fixture.cjs（改法示意）
// cBhvr 层的曲线 COM 读不回 ⇒ 期望值取实测 0，并标注机器不可验证。
expect: { accelerateMachineVerifiable: false, decelerateMachineVerifiable: false },
```

```js
// tests/fixtures/com/expected.json 的 caliberNotes 增加一条（既有结构 :3-9）
"accelerate": "cBhvr 层曲线 COM 读不回（恒 0）⇒ 期望值取实测；效果级 path_right 读得 0.5",
```

**Pattern constraints.**
1. **不采用「把曲线改写到效果级让 COM 读得出」** —— 那会偏离已验证过的真实语料落层，且可能影响实际播放节奏。
2. **引擎一个字不改**（D5-15 明文）。
3. **`expected.json` 是生成物**（`generatedBy: "tests/fixtures/com/generate-fixture.cjs"`），改法应是**改生成器 + `--update` 重生**，不是手改 JSON。
4. **`caliberNotes` 必须写明「机器不可验证 ⇒ 转人工 UAT」**（D5-15）。
5. **`accelerate` / `decelerate` 的语义仍由 `toFraction()` 折算**（:66-72）—— 不要改成裸百分比。
6. **`repeatCountComCandidates` 的双候选口径不动**（D-80 尚未收敛）。

**Closest existing analog.** 自身 `toFraction()`（:66-72）+ `caliberNotes` 结构（:301-307）+ `expected.json:3-9`。

---

### 9. `src/gen-xml.ts` — MODIFIED（WR-01 / WR-02 / WR-03）

**Role.** XML writer + 写盘闸门 + 校验上下文构建。本轮修三条 code review warning（D5-18）。

#### WR-01 —— 写盘 catch 把**整页渲染**异常都改写成「动画时序渲染失败」

现状（`makeXmlSlide()`）：

```ts
// src/gen-xml.ts:2272-2292
export function makeXmlSlide(slide: PresSlide): string {
  const pageNumber = animationValidationPageNumber(slide);
  let slideXml: string;
  try {
    slideXml = renderSlideXml(slide);
  } catch (error) {
    // WR-02：写盘路径上抛出的异常一律以 'ERROR: write() error: ' 开头，
    // 引擎内部的 'ERROR: addAnimation() error: ' 前缀只留在 addAnimation() 本身。
    // 原始原因已经写进 message，`ErrorOptions.cause` 需要 ES2022 lib（本仓库 lib 不含）。
    // eslint-disable-next-line preserve-caught-error
    throw new Error(
      `ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`
    );
  }
  // 静态校验闸门：本页 `<p:timing>` 拼好之后校验（理由见上面的注释块）。
  const report = buildSlideValidationReport(slide, slideXml);
  if (!report.ok) {
    throw new Error(buildAnimationValidationError(slide, report));
  }
  return slideXml;
}
```

**症状**：非法超链接（`src/gen-xml.ts:1290` / `src/gen-objects.ts:697` 抛错）被写成「第 1 页动画时序渲染失败：ERROR: 'hyperlink requires either …'」，并配一条只谈 `addAnimation()` 的 fixHint（`ANIMATION_RENDER_FAILURE_FIX_HINT`，:2029-2032）。

**修法形状（评审给的方案）**：**只给动画渲染段加保护**，非动画错误保持原样冒泡：

```ts
// src/gen-xml.ts:2272-2292（示意）
const slideXml = renderSlideXml(slide);           // 非动画错误保持原样冒泡
let report: AnimationValidationReport;
try {
  report = buildSlideValidationReport(slide, slideXml);
} catch (error) {
  throw new Error(`ERROR: write() error: 第 ${pageNumber} 页动画时序渲染失败：${animationRenderCause(error)}`);
}
```

> ⚠️ **规划注意**：`renderSlideXml()` 渲染的是**整页**（`slideObjectToXml(slide)` + `clrMapOvr` + 时序）。**动画渲染本身**在 `buildSlideValidationReport()` 里重入（→ `validateAnimationTiming`）（:2325-2331）。⇒ 要精确区分「动画失败」与「整页失败」，需要把渲染拆成「非动画部分」与「动画部分」两段，或按错误来源分流（评审给了两条备选）。

#### WR-02 —— 闸门关闭时渲染失败被折算成 `ok=true`

现状（`applyAnimationValidation()`）：

```ts
// src/gen-xml.ts:2198-2222
if (!enabled) {
  const skipMessage = `动画静态校验已跳过：第 ${pageNumber} 页（pptx.options.validateAnimations = false）`;
  pushAnimationValidationWarning(slide, skipMessage);
  return {
    ok: true,                 // ← 渲染失败时也是 true
    pageNumber,
    skipped: true,
    skipReason: skipMessage,
    rules: report.rules.map(
      (rule): AnimationValidationRuleResult => ({
        ...rule,
        status: 'na',
        violations: [],
      })
    ),
    effects: [],
    errors: report.errors,    // ← 渲染错误仍留在 errors 里
  };
}
```

**契约矛盾**：`src/animations/validate.ts:139-144` 写明「渲染根本没跑起来时……原因记在这里，**`ok 恒为 `false`**」，双写位置 `src/core-interfaces.ts:2351-2360` 与 `types/index.d.ts`。

**修法形状**：

```ts
// src/gen-xml.ts:2204-2222（示意）
if (!enabled) {
  const hasRenderError = report.errors.length > 0;
  return {
    ok: !hasRenderError,
    pageNumber,
    skipped: true,
    skipReason: skipMessage,
    rules: …,
    effects: [],
    errors: report.errors,
  };
}
```

并给 `src/pptxgen.ts:855-856` 的 summary 带上错误计数（例如「……，未执行任何规则，**1 项渲染错误**，共 N 个动画效果。」）。

> ⚠️ **公开类型联动**：`ok` 的语义在 `src/core-interfaces.ts` + `types/index.d.ts` **双写**（`AnimationValidationReport`），改动若涉及字段语义要在**两处**同步（既有的双写一致性断言在 `tests/animation-phase05-audit.test.cjs:449-553` 的组 5）。

#### WR-03 —— 校验上下文未套用引擎的方向落地

现状（`resolveAnimationContextEffect()`）：注释说「查表口径与引擎一致（`src/animations/engine.ts` 的 `resolveEffectConfig()`）」（:2095-2103），但 effect 分支只做 `resolveEffect(config.effect, { params: config.params })`（**没有方向落地**，:2123-2145）。

> **但方向面在 Phase 4 已被物理退役**：`src/animations/registry.ts:568-576` 的 `resolveEffect()` 对 `options.direction !== undefined` **直接抛错**（`E-ANIM-104`），`params` 白名单为空也抛错（`E-ANIM-105`）；`src/animations/engine.ts:1177-1180` 同样拒绝 `config.direction`；四个方向落地符号（`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `listParamsKeysForPresetKey` / `validateParamsForPresetKey`）已**从 registry.ts 物理删除**并由守卫钉死（`scripts/assert-registry-contract.cjs:45-56, 798-806`）。`DIRECTION_LANDINGS` / `applyDirectionPreset` 在 `src/` 下 **0 命中**。

**⇒ WR-03 的原始复现路径已不存在**（`fxWipeIn` + `--ppt-wipe-left` 这类方向参数在库内已被拒）。修法因此变成：

1. **删除/改正** `gen-xml.ts:2098` 的「与引擎一致」注释，让它描述**当前**口径（无方向落地、方向折进键名）；
2. **补一条断言：方向面已退役**（传 `direction` / `params` ⇒ 抛错）—— 这是 D5-18「修完更新 deferred-items.md」的落点；
3. 若保留「上下文必须与实际渲染同源」的**一般性**保障 ⇒ 把断言做成「ctx 的 presetKey 必须等于引擎实际渲染用的模板键」，在当前库内等价于「ctx 的 presetKey 等于 `resolveEffect` 命中的唯一键」（可断言、不引入新 API）。

**Pattern constraints.**
1. **只动这三处**，不顺手重构整页渲染管线。
2. **错误前缀契约不变**：写盘路径 `ERROR: write() error: `；引擎内部 `ERROR: addAnimation() error: ` 只留在 `addAnimation()` 本身（`animationRenderCause()`，:2034-2042，剥掉引擎前缀）。
3. **`eslint-disable-next-line preserve-caught-error` 保留**（仓库 lib 不含 ES2022，`ErrorOptions.cause` 不可用）。
4. **不改 `src/animations/validate.ts` 的规则表**（R1..R7 一字不动）。

**Closest existing analog.** 自身 `makeXmlSlide()`（:2272-2292）、`applyAnimationValidation()`（:2198-2222）、`resolveAnimationContextEffect()`（:2104-2151）、`buildRenderFailureReport()`（:2057-2070）、`animationRenderCause()`（:2034-2042）。

---

### 10. `src/pptxgen.ts` — MODIFIED（WR-02 的 summary 联动）

**Role.** 册级公开入口 `validateAnimations()`。本轮只因 WR-02 联动：**「全部跳过」分支的 summary 要带上渲染错误计数**。

现状：

```ts
// src/pptxgen.ts:852-861
} else if (skipReason !== null) {
  summary = `${skipReason}，未执行任何规则，共 ${effectTotal} 个动画效果。`;
} else {
  const skippedNote = skippedPages > 0 ? `（其中 ${skippedPages} 页已跳过校验）` : '';
  const errorNote = errors.length > 0 ? `，${errors.length} 项渲染错误` : '';
  summary = `共 ${pages.length} 页${skippedNote}，${failedRules.length} 条规则未通过${errorNote}，共 ${effectTotal} 个动画效果。`;
}
```

**目标形状**：跳过分支也要带 `errorNote`（与「正常执行」分支同口径）。

**Pattern constraints.**
1. **不改公开类型形状**（`PresentationAnimationValidationReport` 的键集合固定）。
2. **错误前缀契约不变**。
3. **`ok` 的语义与页级一致**（一页出问题只让这一页失败，整份报告不中断 —— 既有 `try/catch` 双保险，:813-836）。

**Closest existing analog.** 自身 `validateAnimations()`（:804-862）。

---

### 11. `src/core-interfaces.ts` + `types/index.d.ts` — MODIFIED（仅在 WR-02 触及 `ok` 语义时同步）

**Role.** 公开类型双写位置。本轮**大概率不改**（`ok` 的字段形状没变，只变语义）—— 但**语义注释若要改，必须两处同步**。

现状（`src/core-interfaces.ts:2351-2360`）：

```ts
/** 单页的动画静态校验报告。 */
export interface AnimationValidationReport {
  /**
   * 是否全部通过（没有任何规则判 fail）。
   *
   * 与 `skipped` **相互独立**：`skipped` 表示「这一页没有可校验的数据」
   * （既没有 <p:timing>，也没有配置任何效果），`ok` 只回答「有没有规则判 fail」。
   */
  ok: boolean;
  …
}
```

**Pattern constraints.**
1. **双写铁律**：一侧漂移会让组 5 的逐字比对断言翻红。
2. `types/index.d.ts` **不在 `tsconfig.json` 的 `include` 里** ⇒ 声明文件从不被类型检查 ⇒ 组 5 单跑一次 tsc 补上。
3. `types/index.d.ts` 的成员按**字母序**排列 ⇒ 新增成员要插入到字母序正确的位置。
4. 每个公共成员都要有 JSDoc（`@param` / `@return`）。

**Closest existing analog.** 自身 `AnimationValidationReport`（:2351-2360）+ `types/index.d.ts` 的同名镜像（:3117-3160 附近）。

---

### 12. `src/animations/validate.ts` — MODIFIED（一处陈旧注释）

**Role.** 静态校验器（R1..R7）。**本轮规则表一个字不改** —— 唯一要改的是 R7 注释里的作废数字。

现状：

```ts
// src/animations/validate.ts:1002-1008
/**
 * R7：配置里的效果段数必须等于页面上渲染出来的行为段数。
 *
 * 期望值 = 配置里各条 `segmentCount` 之和（缺省算 1）；
 * 实测值 = 页面上带 presetID 的行为节点个数（D-26：与 COM MainSequence
 * 的口径一致，实测 134 = 134）。
 */
```

**目标形状**：把「实测 134 = 134」改成当前口径（或直接去掉具体数字，只留「与 COM MainSequence 的口径一致」）。

**Pattern constraints.**
1. **`VALIDATION_RULES` 文件内常量、不导出**（:164-209）—— 不动。
2. **规则状态只有 `pass` / `fail` / `na`** 三档（:39-42）。
3. **返回值键集合固定**（`ok` / `pageNumber` / `skipped` / `skipReason` / `rules` / `effects` / `errors`）。
4. **自写轻量 XML 扫描器**（:44-51）—— 不引 XML 解析库。

**Closest existing analog.** 自身 `evaluateR7()`（:1009-1040）。

---

### 13. `src/animations/registry.ts` / `src/animations/engine.ts` / `src/animations/MANIFEST.json` / `scripts/gen-animation-templates.cjs` — **READ-ONLY（免改清单）**

本轮**一个字都不改**。理由与依据：

| 文件 | 为何免改 | 依据 |
|---|---|---|
| `src/animations/registry.ts` | 只被**引用**（`listEffects()` 取效果数、`FAMILY_BY_CLASS` 取族映射）；运行时导出面**恰 7 个符号**，加导出即红 | `scripts/assert-registry-contract.cjs:59`（`EXPECTED_RUNTIME_EXPORT_COUNT = 7`）、:226-230、:798-806 |
| `src/animations/engine.ts` | **D5-10 明文：引擎一个字都不改**。零链分支（`chainLength === 0` ⇒ 只接受 1ms）是**正确行为** | `src/animations/engine.ts:1536-1569` |
| `src/animations/MANIFEST.json` | `counts` 块已是 103 / 56·22·24·1 / 104 页 ✔；且它自述「**审计快照，不是引擎的运行期输入**」⇒ 不作运行期数据源 | `MANIFEST.json:14`、:16-26 |
| `scripts/gen-animation-templates.cjs` | `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` 已是 103 / 104 ✔；模板改动只走它 + `npm run gen:animations:check` 幂等闸门 | `gen-animation-templates.cjs:144-145, 185-187` |

**`chainLength` 的取数路径（路径 A，零 API 变更）**：

```ts
// src/animations/registry.ts:229-241（注册表条目构造）
ANIMATION_REGISTRY[key] = {
  effect: key, type, presetKeys: [key],
  presetClass: template.presetClass, presetId: template.presetId, presetSubtype: template.presetSubtype,
  directionEncoding: 'none', match: 'exact', defaultFill: 'hold',
  defaultDuration: template.defaultDuration,   // ← 只有 defaultDuration，没有 chainLength
  source: 'corpus',
};
```

⇒ `chainLength` **只在模板记录里**（`src/animations/{entrance,emphasis,exit,path}.ts`）⇒ 能力取数走模板表，不走注册表、不走 MANIFEST。

**`FAMILY_BY_CLASS`（族映射唯一一份，勿新建第三份）**：

```ts
// src/animations/registry.ts:196-201
const FAMILY_BY_CLASS: Record<string, EffectMapping['type']> = {
  entr: 'in',
  emph: 'attention',
  exit: 'out',
  path: 'path',
};
```

---

### 14. `src/bld/pptxgen.cjs.js` / `dist/pptxgen.cjs.js` — MODIFIED BUILD ARTIFACTS（只列不改）

| 路径 | tracked? | 来源 | 本轮处理 |
|---|---|---|---|
| `src/bld/pptxgen.cjs.js` | **否**（`.gitignore:10` 忽略 `src/bld`；`git ls-files -- src/bld` = 0 行） | `npm run build` → `rollup.config.js` 的 `output[1]` | **不手改**；tracked source-of-truth analog = `src/slide.ts`（`getAnimationWarnings()` / `validateAnimations()`） |
| `dist/pptxgen.cjs.js` | **是**（`git ls-files -- dist` 含它） | `gulp cjs` 任务把 `src/bld/pptxgen.cjs.js` 搬到 `dist/` | **不手改**；由 `npm run build` 重生 |

**Verified.** `git ls-files -- src/bld` → 0 行；`git ls-files -- dist` → 含 `dist/pptxgen.cjs.js`。`rollup.config.js` 的 `input: 'src/pptxgen.ts'`、`output[1].file: './src/bld/pptxgen.cjs.js'`；`gulpfile.js` 的 `cjs` 任务 = `gulp.src(['./src/bld/pptxgen.cjs.js'])` → `gulp.dest('./dist/')`。

**约束**：`src/bld/**` 与 `dist/**` 都是**产物**；本轮改了 `src/slide.ts` / `src/gen-xml.ts` / `src/pptxgen.ts` 之后，产物由 `npm run build` 重生，**严禁手改产物**。

---

## Baseline Refresh Surface（本轮的口径回写清单）

### A. 代码与脚本里仍带作废数字的位置（**必须改**）

| 文件:行 | 内容 | 必须变成 |
|---|---|---|
| `tests/animation-phase05-audit.test.cjs:382` | `const DEMO_BASELINE_PAGES = 122;` | 从共享基线模块读（D5-05）⇒ **108** |
| `tests/animation-phase05-audit.test.cjs:383` | `const DEMO_BASELINE_EFFECTS = 134;` | 从共享基线模块读（D5-05）⇒ **111** |
| `tests/animation-phase05-audit.test.cjs:387` | 组 4 标题串「（122 页 / 134 效果 / 7 条规则）」 | 动态文案 |
| `tests/animation-phase05-audit.test.cjs:401-407` | 用 `DEMO_BASELINE_PAGES/EFFECTS` 断言 demo stdout | 期望值来源改为导出常量 |
| `tests/animation-phase05-audit.test.cjs:428-430` | 「逐规则 pass + na 等于页数基线」 | 同上 |
| `tests/animation-phase05-audit.test.cjs:570` | SKIP 文案「组 4（demo 122 页 134 效果基线）」 | 改为新基线（或动态生成） |
| `tests/animation-phase05-audit.test.cjs:23 / 37 / 45` | 文件头注释里的「122 页 / 134 效果」 | 刷成当前口径 |
| `tests/com-animation.test.cjs:457` | `check('full：总页数', got.json.slides.length, 122);` | 从共享基线模块读（D5-14）⇒ **108** |
| `tests/com-animation.test.cjs:458` | `check('full：总效果数', effects, 134);` | 从共享基线模块读（D5-14）⇒ **111** |
| `tests/com-animation.test.cjs:459` | `check('full：triggerType 分布', triggers, { click: 123, with: 11, after: 0 });` | 从产物 XML 统计（或从基线模块导出）；当前实测 click 108 / with 2 / after 0，修好后 click 109 / with 2 / after 0 |
| `tests/com-animation.test.cjs:21 / 44 / 424` | 注释里的「122 页 / 134 效果」 | 刷成当前口径 |
| `demos/node/demo_animation.js:405` | 注释「重建前这个 demo 录的是 122 页 / 134 效果，是旧库的数，早已过时」 | **可保留**（明确说作废）；但同处的硬编码 500（D5-08）要改 |
| `demos/node/demo_animation.js:408-410` | `const EFFECT_COUNT = 103; EXPECTED_PAGE_COUNT = 5 + EFFECT_COUNT; EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + 8;` | 改为从共享基线模块读（D5-09 同源） |
| `demos/node/demo_animation.js:215` | `duration: 500`（103 个效果共用一处） | 按模板能力给（D5-08） |
| `src/animations/validate.ts:1007` | 注释「实测 134 = 134」 | 改为当前口径（或去掉具体数） |

### B. 规划文档里仍带作废数字的位置（D5-01 / D5-02 落地范围）

| 文件 | 168 | 117 | 122 | 134 | 实测行号 |
|---|---|---|---|---|---|
| `.planning/PROJECT.md` | 10 | 12 | 2 | 2 | 11, 32, 33, 55, 56, 66, 67, 80, 100, 108, 120, 140, 141, 156, 157, 158, 159, 191, 192, 193, 194, 232 |
| `.planning/ROADMAP.md` | 4 | 7 | 1 | 1 | 24, 46, 50, 51, 146, 169, 170, 210, 212, 220 |
| `.planning/REQUIREMENTS.md` | 1 | 5 | 0 | 0 | 9, 14, 17, 69, 111 |
| `.planning/STATE.md` | 7 | 6 | 3 | 3 | 69, 70, 77, 82, 98, 125, 127, 155, 254, 269, 330, 335 |
| `.planning/WINDOWS.md` | 1 | 0 | 0 | 0 | 29, 189（**历史记录，建议不改**） |
| `.planning/archive/**` | 大量 | 大量 | — | — | **历史归档，不改** |

**另需按本轮实测修的文档**：

| 文件 | 需要刷新的内容 |
|---|---|
| `.planning/phases/03-xml/03-UAT.md` | 9 项 pending 逐条重判定（D5-17）：6 项 machine-verifiable / 2 项已退役（#7 #9 组合体）/ 需人眼部分转人工 UAT |
| `.planning/phases/03-xml/03-VERIFICATION.md` / `04-api/04-VERIFICATION.md` | 加一行「已由 Phase 5 实测修订：新口径是…」（保留历史脉络） |
| `.planning/phases/05-powerpoint/05-VERIFICATION.md` | 基线（32/33 must-haves 里的 122/134/168/117 全部作废） |
| `.planning/phases/05-powerpoint/05-VALIDATION.md` | 基线（168 条模板 / 782 项 / 52 项 / 58 项 / 206 断言 全部过时） |
| `.planning/phases/05-powerpoint/deferred-items.md` | WR-01/02/03 → **closed**（+ 处置结论）；两条 eslint 存量债 → 保持 open 并**更新计数**（现值 **10 / 7**，不是 22 / 7） |
| `.planning/phases/05-powerpoint/05-CONTEXT.md` | D5-01 提到的落地范围已含 PROJECT / ROADMAP / REQUIREMENTS / 05-CONTEXT 本身 |

### C. **没有**作废数字的地方（**免改清单**）

- `src/animations/MANIFEST.json`：counts 已是 103 / 56·22·24·1 / 104 页 ✔（:16-26）
- `scripts/gen-animation-templates.cjs`：`LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` 已是 103 / 104 ✔（:144-145, 185-187）
- `scripts/paths.cjs`：`EXPECTED_CORPUS_SLIDES = 104` ✔
- `src/animations/registry.ts` / `engine.ts`：**0 处** 117/168 注释 ✔
- `tests/animation-regression.test.cjs` / `animation-exit.test.cjs` / `animation-params.test.cjs` / `animation-direction.test.cjs` / `animation-combo-group.test.cjs` / `animation-templates.test.cjs`：**全部已是 103 口径** ✔
- `specs/wps-office-animation/KEY-MAPPING.md`：标题已是「103 键 ↔ 104 实例」 ✔
- **「41 页真实语料」旧口径：仓内已无** ✔

> ⚠️ **KEY-MAPPING 的族计数是「实例页」口径**（entr 56 / emph **23** / exit 24 / path 1 = 104 实例页），**别把 emph 23 当成库容**（库容是 emph **22**）。

---

## Common Pitfalls（本轮高危项）

1. **`npm test` 的绿是假绿**：失败证据全在环境变量门控之后。D5-13 之后**门控段必须真的进常态**，且断言总数会变（31→50、209→801 量级）⇒ 验证命令期望值**重取**。
2. **`EffectType` 不是族**：`fadeIn` 与 `fadeOut` 同为 10、`emphasis_blink` 为 0 ⇒ 数值区间启发式必然错（D5-16 退役它）。
3. **`accel` / `decel` 只在效果级读得回**：cBhvr 层恒读 0 ⇒ 期望值重生 + 标注人工 UAT，**不要改引擎落层**。
4. **零链模板只有 1ms 一个合法值**：给 500 会被引擎点名拒绝（**正确行为**，D5-10）⇒ demo 必须按能力取时长。
5. **`defaultDuration` ≠ 500**：它是「整条链总长」（500 / 700 / 1822 / 560）⇒ 判定零链必须用 `chainLength === 0`。
6. **demo 的失败不阻断写盘**（现状）⇒ D5-07 要改的正是这个：`process.exit(1)` 必须在 `writeFile()` **之前**。
7. **demo 是 ESM + 顶层 await**：CJS 测试**不能** require 它；`import()` 会执行整个 demo（且末尾 `process.exit(1)` 会连带杀掉 import 方进程）⇒ 共享常量走独立 `.cjs`。
8. **`chainLength` 不在注册表条目里**：想用注册表拿链长就得改公开类型（双写）+ 破 7 符号导出面守卫 ⇒ **成本最高，不要走**。
9. **注册表运行时导出面恰 7 个符号**（`scripts/assert-registry-contract.cjs:59`）⇒ 任何「给 registry 加个导出」的想法都会红。
10. **方向面已退役**：`direction` / `params` 一律抛错 ⇒ **WR-03 的复现路径已不存在**，修法要重新表述。
11. **`types/index.d.ts` 不在 tsconfig 的 `include` 里** ⇒ 声明文件从不被类型检查（组 5 单跑 tsc）。
12. **`dist/` 与 `src/bld/` 都是产物**：`npm test` 里 `tests/custom-id.test.cjs` 直接 require `dist/pptxgen.cjs.js`，干净检出必须先 `npm run build`。
13. **历史产物（`05-0x-PLAN.md` / `05-0x-SUMMARY.md`）保留不改**，但它们含 122/134/168/117 的**历史陈述** ⇒ 不得被当作当前事实引用；建议在阶段 SUMMARY 里统一登记「这些是历史基线，已作废」。
14. **`deferred-items.md` 的 eslint 计数已是旧值**：现值 `registry.ts` 单独跑 = 10 errors / 3 warnings、`gen-xml.ts + slide.ts` = 7 errors / 38 warnings、合计 58 problems（17 errors, 41 warnings）⇒ 更新计数，**但本轮仍不修**（属另一个计划的范围）。

---

## Verification Command Inventory（规划时须重取期望值）

| # | 命令 | 当前实测 | D5-13 之后的期望 |
|---|---|---|---|
| 1 | `node tests/run-all.cjs` | 17 files / 0 failed（**假绿**） | 17 files / 0 failed，**断言总数显著上升** |
| 2 | `node tests/animation-validation.test.cjs` | 合计 209 项，0 失败（语料段 SKIP） | ≈ **801 项**，0 失败（语料段转常态） |
| 3 | `node tests/animation-regression.test.cjs` | ALL ANIMATION REGRESSION TESTS PASS (61 checks) | 61 + **D5-12 新增断言** |
| 4 | `node tests/animation-phase05-audit.test.cjs` | 合计 31 项，0 失败（组 1/2 之二/组 4 SKIP） | ≈ **50 项**，0 失败（组 4 转常态） |
| 5 | `ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs` | **合计 50 项，失败 5 项** | 门控退役后默认即 50 项 / **0 失败** |
| 6 | `ANIMATION_VALIDATION_CORPUS=1 node tests/animation-validation.test.cjs` | 合计 801 项，0 失败 | 门控退役后默认即 801 项 / 0 失败 |
| 7 | `node tests/com-animation.test.cjs` | SKIPPED exit 0（**不验任何东西**） | 不变（COM 仍门控） |
| 8 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | **175 条断言，10 条失败** | **175 条断言，0 失败** |
| 9 | `node scripts/gen-animation-templates.cjs --check` | exit 0（5 行 OK） | 不变 |
| 10 | `npm run gen:animations:check` | exit 0（= #9 同一脚本） | 不变 |
| 11 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | exit 0（干净） | 不变 |
| 12 | `node demos/node/demo_animation.js` | **exit 1**，仍写出 pptx（1028675 字节 / 108 页 / 107 页带动画） | **exit 0**，**111 效果 / 108 页**，无失败项 |
| 13 | `npm run test:com` | SKIPPED exit 0 ⇒ **默认什么都不验** | 不变；真跑需 `PPTX_TEST_COM_RUN=1 npm run test:com` |
| 14 | `node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` | exit 1，58 problems（17 errors, 41 warnings） | 登记数字更新为 **10 / 7**；**本轮不修** |

> **规划提示**：D5-13 之后命令 #1 / #4 / #5 的**断言总数**会变 ⇒ 验证命令的期望值在**实施时重取**，不要沿用本表的旧计数。

---

## Don't Hand-Roll

| 需求 | **用仓内已有的** | 不要自己写 |
|---|---|---|
| 读 `.ts` 源码 | `tests/load-animation-module.cjs` 的 `loadTsModule()` | 临时 ts-node / tsx / 编译产物 |
| 读 pptx 里的 slide XML | `jszip` + `tests/com-animation.test.cjs:321-336` 的 `dumpSlideXml()`；或 PowerShell `System.IO.Compression.ZipFile` | 引入 unzip / 7z / 新的 zip 库 |
| XML 扫描 | `src/animations/validate.ts` 自带的轻量扫描器（:44-51） | 引入 XML 解析库（违反「零运行时依赖」） |
| 模板 / 语料路径 | `scripts/paths.cjs` | 各处拼 `__dirname` |
| 库容 / 语料页数常量 | `scripts/gen-animation-templates.cjs` 的导出面 | 在测试里再抄一份 |
| 族名映射 | `src/animations/registry.ts:196-201` 的 `FAMILY_BY_CLASS`；`tests/fixtures/com/generate-fixture.cjs:58` 的 `FAMILY_BY_PRESET_CLASS` | **第三份**映射表 |
| COM 读回 | `scripts/com-verify.ps1`（stdout 纯 JSON / 诊断 stderr / try-finally 清理） | 另起一套 PowerShell |
| fixture + 期望清单同源 | `tests/fixtures/com/generate-fixture.cjs` 的 `buildFixture()` | 手抄快照 |
| 进程内加载 `.cjs` | `require(path.join(REPO_ROOT, 'scripts', 'x.cjs'))`（审计测试就是这么 require fixture 生成器的，:266） | 复制生成器逻辑 |
| 入口守卫（被 require 不跑副作用） | `scripts/compare-wps-corpus.cjs:795-802`（`if (require.main === module) main(); module.exports = { main }`） | 在导出面之后写 CLI 块（会导致空对象，见 `gen-animation-templates.cjs:1317-1320` 注释） |

---

## Security Domain

- **无网络**：本阶段所有代码（demo / 测试 / harness）离线运行。
- **无凭据**：不引入密钥 / token / 证书；PowerPoint COM 用当前登录用户的 Office 会话。
- **COM 权限最小化**：`DisplayAlerts = 1`（ppAlertsNone）+ `WithWindow = $false` ⇒ 不弹窗、不抢焦点；try-finally 里 `Close()` + `Quit()` + `ReleaseComObject`。
- **临时文件**：fixture pptx / JSON 写系统临时目录并跑完即删；demo 写到 `os.tmpdir()`（审计组 4 与 COM `--full` 都是），**不落仓内**。
- **危险操作**：负向用例故意生成结构损坏的 deck（只在临时目录，必被删除）。
- **脚本安全**：PowerShell 不使用 `Invoke-Expression`；路径一律按参数传入并加引号；Node 侧用 `spawnSync` 的**参数数组**形式。
- **供应链**：不新增 npm 依赖 ⇒ 无新增许可证 / 漏洞面。
- **数据外泄面**：报告只含 XML 结构摘要（id / spid / nodeType / presetClass），不含用户文档正文。
- **仓库卫生**：仓库不存二进制；真实语料是静态 XML（84 份已入库）。

---

## Metadata

| 项 | 值 |
|---|---|
| 映射日期 | 2026-12-02（Asia/Shanghai） |
| 阶段 | Phase 5 — 静态校验、PowerPoint 实测与回归测试（本轮：BASELINE-REFRESH + GATE-HARDENING） |
| 仓库 | `E:\git\PptxGenJS` |
| 锁定决策来源 | `.planning/phases/05-powerpoint/05-CONTEXT.md`（D5-01 ~ D5-18，2026-12-02 修订版） |
| 技术研究 | `.planning/phases/05-powerpoint/05-RESEARCH.md`（v1.1，2026-12-02 刷新版） |
| 本文件取代 | 2026-11-19 的同名文件（**整体作废**） |
| 需求 | VLD-01 / VLD-02 / VLD-03 |


