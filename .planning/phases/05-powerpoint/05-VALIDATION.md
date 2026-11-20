---
phase: "5"
slug: "powerpoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-19"
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded by `/gsd-plan-phase` from `05-RESEARCH.md` § Validation Architecture (layers L0–L6).
> **Task IDs reconciled on 2026-11-19** against the six final plan files (05-01 … 05-06 — 3 tasks each = 18 real tasks); waves follow each plan frontmatter (05-01 wave 0 · 05-02 wave 1 · 05-03 wave 2 · 05-04 wave 2 · 05-05 wave 3 · 05-06 wave 4).
> The executor re-checks the remaining Wave 0 items during execution (see Wave 0 Requirements) — 2026-11-20 审计时逐条核验：8 项全部落地。
> **Nyquist 审计回写（2026-11-20，`/gsd-validate-phase`）**：逐条重新推导 Per-Task Map 的 `File Exists` / `Status`（规划期的 `❌ W0` 占位已按当前代码库实况作废），补齐 5 处真空档 / 半覆盖，并新增 `tests/animation-phase05-audit.test.cjs`（52 项检查）常驻测试套件。详见 § Nyquist 审计结论。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | plain Node.js `assert` inside `tests/*.test.cjs` (repo convention — no test framework, zero runtime deps) |
| **Config file** | none — Wave 0 installs no framework |
| **Quick run command** | `node tests/animation-validation.test.cjs`（745 项检查，约 2 s） |
| **Full suite command** | `npm test` (= `node tests/run-all.cjs`，自动发现 `tests/*.test.cjs`) |
| **Phase-05 audit file** | `node tests/animation-phase05-audit.test.cjs`（52 项检查，18.3 s；由 Nyquist 审计新增，见 § Requirement → Rule → Test Map） |
| **Measured baseline** | `npm test` → **17 files / 0 failed**（2026-11-20 实测，1m23.9s）。COM 子集在本机装有 PowerPoint 时额外跑 206 条断言（`npm run test:com` = `--full` 模式）；无 Office 时整段 `SKIPPED` 且 exit 0。 |
| **Estimated runtime** | 快速跑约 2 s；`npm test` 约 84 s（含 COM 整份 122 页 demo）；审计文件约 18 s（内含 demo 生成 + 一次 `tsc` + 一次生成器 `--check`）。 |

---

## Sampling Rate

- **After every task commit:** Run that task's `<automated>` command from the Per-Task Verification Map (fallback: `node tests/run-all.cjs`)
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 逐任务快速命令 ≈ 2–20 s（全量套件含 COM 时约 84 s；quick run 约 2 s）

---

## Per-Task Verification Map

18 rows — one per task in 05-01 … 05-06 (3 tasks each). Task IDs are `05-0N-TM`.

> 2026-11-20 审计：`File Exists` 与 `Status` 已按当前代码库实况逐条重推；规划期 `❌ W0` 占位全部作废替换为实况；每行的 `Automated Command` 均为可直接复制执行、且本机跑绿的命令。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 0 | VLD-01 | T-5-01 | Registry gains a read-only query (`getEffectByPreset`) used by R6; the template-generation path is untouched | unit | `node tests/animation-registry.test.cjs` | ✅ | ✅ green — 1564/1564 checks passed |
| 05-01-02 | 01 | 0 | VLD-01 | T-5-02 | Validator core is a pure function over XML: malformed/truncated input yields `status:'fail'` with a violation entry, never an exception; rules 2/6/7 report `na` when the corpus has no `<p:bldLst>` | unit | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` + `node tests/animation-validation.test.cjs` | ✅ | ✅ green — tsc exit 0；坏 XML → R1 fail（fail-closed，不抛异常） |
| 05-01-03 | 01 | 0 | VLD-01 | T-5-02 | Rule harness: one injected violation per rule R1–R7 flips exactly that rule to `fail`; every other rule stays `pass`/`na` | unit | `node tests/animation-validation.test.cjs`（场景九：七条规则逐条注入） | ✅ | ✅ green — 745 项检查 / 0 失败 |
| 05-02-01 | 02 | 1 | VLD-01 | T-5-03 | Public API surface dual-written byte-for-byte to `src/core-interfaces.ts` + `types/index.d.ts`; the pre-existing `addAnimation` declarations stay untouched | typecheck | `node tests/animation-phase05-audit.test.cjs`（组 5：6 个公开类型字段级逐字比对 + 两个公开入口 + `types/index.d.ts` 单独类型检查） | ✅ | ✅ green — 字段级一致；`PptxGenJS.options` / `Slide.validateAnimations()` 均命中；`types/index.d.ts` 在 `tsconfig.json` 的 include 之外，故由审计文件单跑 `tsc` 兜底 |
| 05-02-02 | 02 | 1 | VLD-01 | T-5-03 | Write-time gate is default-ON; `pptx.options.validateAnimations=false` is the only opt-out; a failing page lists **every** violation, prefixed `ERROR: <api>() error: …` | integration | `node tests/animation-validation.test.cjs`（场景七 1/2/5）+ `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ✅ green — 默认抛错 / 关开关仅写「已跳过」 / 坏页整篇写盘失败 |
| 05-02-03 | 02 | 1 | VLD-01 | T-5-04 | Warning channel `slide.getAnimationWarnings()` is dedup'ed; pages without timing stay byte-identical | integration | `node tests/animation-validation.test.cjs`（场景七 3/4） | ✅ | ✅ green — 页级与整篇入口 + 无 `p:timing` 页字节一致 |
| 05-03-01 | 03 | 2 | VLD-01 | T-5-05 | 42 real slide XMLs + 42 behavior fragments are checked in as XML fixtures (no binaries), copied byte-for-byte | unit | `node tests/animation-phase05-audit.test.cjs`（组 1：42+42 库存 / 编号连续 / 与 `E:/test/ppt/analysis` 源逐字节一致 / 无二进制） | ✅ | ✅ green — 原计划只有一次性 inline oracle，现已常驻测试套件 |
| 05-03-02 | 03 | 2 | VLD-01 | T-5-05 | All 42 pages green: R1/R3/R4/R5 = `pass`; R2/R6/R7 = `na` (the corpus has 0 `<p:bldLst>`, D-20/D-31 — `na`, never `pass`) | unit | `node tests/animation-validation.test.cjs`（场景八：42 整页 + 42 片段） | ✅ | ✅ green — 整页 R1/R3/R4/R5 pass、R2/R6/R7 na；片段 R3 na、`ok:true` |
| 05-03-03 | 03 | 2 | VLD-01 | T-5-06 | Non-vacuity over the real corpus: one injected violation per rule R1–R7; only the injected rule flips to `fail` | unit | `node tests/animation-validation.test.cjs`（场景九：逐规则注入 + 夹具仍 84 份） | ✅ | ✅ green |
| 05-04-01 | 04 | 2 | VLD-02 | T-5-07 | PowerPoint driven headless: `DisplayAlerts=ppAlertsNone(1)`, `WithWindow:=msoFalse`; `Close`/`Quit`/`ReleaseComObject` + temp-file deletion in `finally`; leftover `POWERPNT.EXE` killed; no `Invoke-Expression` | integration | `node tests/com-animation.test.cjs`（内部以 `powershell.exe` 调 `scripts/com-verify.ps1`；夹具生成在 `os.tmpdir()`，不依赖仓内 `.pptx`） | ✅ | ✅ green — 本机装有 PowerPoint：206 条断言 / 0 失败 |
| 05-04-02 | 04 | 2 | VLD-02 | T-5-09 | Fixture deck + expected manifest are generated (never a stored snapshot); temp files live in a random `os.tmpdir()` subdir and are deleted afterwards | unit | `node tests/animation-phase05-audit.test.cjs`（组 2：期望清单结构契约 + 同源产出比对，D-49） | ✅ | ✅ green — 原计划只有一次性 inline oracle；现无需 Office 即可跑 |
| 05-04-03 | 04 | 2 | VLD-02 | T-5-08 | COM assertion depth: per-page effect count equal; `expectedDuration` comes from the static report (D-78 single source), COM Duration within ±0.05 s (`null` ⇒ skipped, not 0); other attributes exact; negative case: bad `spid` ⇒ PowerPoint refuses or repairs | integration | `node tests/com-animation.test.cjs`（场景一/二正例 + 场景三负例 + 场景四 `--full`） | ✅ | ✅ green — 负例：`open-failed … E_FAIL`，残留效果数 0；`--full`：122 页 / 134 效果 / triggerType 1:123、2:11、3:0 |
| 05-05-01 | 05 | 3 | VLD-03 | T-5-14 | Exit-template `fill="remove"` → `fill="hold"` flows only through `scripts/derive-templates.cjs` / `scripts/gen-animation-templates.cjs`; the generator is idempotent (no hand-edits of `src/animations/*.ts`); the gate counts `fill="remove"` occurrences in `src/animations/exit.ts` | unit | `npm run gen:animations:check` + `node tests/animation-phase05-audit.test.cjs`（组 3：CLI `--check` 入口 + `fill="remove"` 计数为 0） | ✅ | ✅ green — 4 个生成文件字节一致；`src/animations/exit.ts` 中 `fill="remove"` 计数 = 0 |
| 05-05-02 | 05 | 3 | VLD-03 | T-5-15 | Library completeness is exact, not fuzzy: 168 templates (entr 88 / emph 37 / exit 42 / path 1) and the 117 effect names counted per family against `.planning/PROJECT.md:124` (in 58 / out 46 / attention 12 / path 1) — never against `listEffects()` own length | unit | `node tests/animation-regression.test.cjs` | ✅ | ✅ green — 46 项检查 / 0 失败（期望值取自 `scripts/gen-animation-templates.cjs` 导出的 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` 与 `.planning/PROJECT.md:124`） |
| 05-05-03 | 05 | 3 | VLD-03 | T-5-15 | Non-vacuity: a missing template / wrong trigger structure / duplicated id each make `npm test` fail (in-memory injections, no repo file touched) | unit | `node tests/run-all.cjs` | ✅ | ✅ green — 17 files / 0 failed |
| 05-06-01 | 06 | 4 | VLD-01 | T-5-12 | Demo baseline unchanged after the exit-template `fill="hold"` switch: 122 pages / 134 effects, TriggerType 1:123 / 2:11 / 3:0; the demo script also calls `pptx.validateAnimations()` | unit | `node tests/animation-phase05-audit.test.cjs`（组 4：demo 输出写 `os.tmpdir()`，逐规则 R1–R7 `fail=0`） | ✅ | ✅ green — 122 页 / 134 效果 / 失败规则数 0；原命令 `node demos/node/demo_animation.js` 会把 `.pptx` 写进 `demos/node/`，故改由审计文件在临时目录执行 |
| 05-06-02 | 06 | 4 | VLD-02 | T-5-13 | Full COM re-run after the template change: the baseline must not drift | integration | `npm run test:com` | ✅ | ✅ green — 206 条断言 / 0 失败；总页数 122、总效果数 134、triggerType 分布 `{"click":123,"with":11,"after":0}`；无残留 `POWERPNT.EXE` |
| 05-06-03 | 06 | 4 | VLD-01/02/03 | — | Closeout口径 written back into 03/04 CONTEXT+VERIFICATION, Phase 5 ticked in ROADMAP, PROJECT.md grpId rule reworded | integration | `node -e "<03/04 CONTEXT+VERIFICATION write-back oracle — 05-06-PLAN.md Task 3 <automated>>"`（一次性收口检查命令，不并入 `npm test`） | ✅（03/04 CONTEXT+VERIFICATION、ROADMAP、PROJECT.md 均已写回） | ✅ green — oracle 实跑 exit 0（`closeout docs OK`） |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

> 说明：`File Exists` 一列在规划期对尚未生成的产物写成 `❌ W0` 占位，2026-11-20 审计时按当前代码库逐条重推后全部为 ✅。`05-06-03` 属仓内文档口径检查（非产品行为），若编排器后续改写 ROADMAP / PROJECT.md 措辞会假红，因此保留为独立的一次性命令，不并入 `npm test`。

---

## Wave 0 Requirements

- [x] `src/animations/validate.ts` — static validator core (R1–R7, structured report, never throws) — VLD-01
- [x] `tests/animation-validation.test.cjs` — rule harness: R1–R7, 42 real pages, 42 behavior fragments, one injected violation per rule — VLD-01
- [x] `tests/fixtures/real-samples/` — 42 real slide XMLs + 42 behavior fragments (untrimmed XML, no binaries) — VLD-01
- [x] `scripts/com-verify.ps1` — PowerShell COM driver, structured JSON on stdout, diagnostics on stderr — VLD-02
- [x] `tests/com-animation.test.cjs` — COM orchestration (fixture subset + negative case); skips with `SKIPPED` + exit 0 when PowerPoint is absent — VLD-02
- [x] `tests/fixtures/com/` — ~14-page fixture deck script + generated expected manifest (never a stored snapshot) — VLD-02
- [x] `tests/animation-regression.test.cjs` — VLD-03 regression suite: 168 templates, 117 effect names (per-family counts from `.planning/PROJECT.md:124`), three trigger structures, id uniqueness, non-vacuity — VLD-03
- [x] `demos/node/demo_animation.js` — regenerated demo deck (baseline 122 pages / 134 effects); the `.pptx` itself is NOT tracked in git, so any COM run must generate it first（COM 夹具与审计文件均在 `os.tmpdir()` 内生成，不落仓内产物）— VLD-01

*No framework to install — existing infrastructure covers all phase requirements.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| accel/decel rhythm *feel* | VLD-02 | COM exposes `Accelerate`/`Decelerate` as 0–1 floats, but the felt tempo is subjective | open the demo deck in PowerPoint, play the accel/decel pages, judge the ramp |
| WPS / Impress compatibility | VLD-02 | only Microsoft PowerPoint 15.0 is installed on this machine | install WPS or Impress, open the generated demo deck, inspect the animation timeline |
| Slideshow-level playback | VLD-02 | the COM harness deliberately drives no slideshow (D-84) | press F5 in PowerPoint and step through every trigger chain in order |
| Exit-template end-state hiding (visual) | VLD-01 | the hidden moment is structural in XML, but the visual result needs a human eye | play the exit fixture pages; the shape must disappear and *stay* hidden |
| behavior-level `autoRev` | VLD-02 | COM cannot read behavior-level `autoRev` (D-79) | play the `autoRev` fixture page and confirm the reverse pass happens |
| **升级项** — `types/index.d.ts` 既有类型诊断 `TS2320` | VLD-01 | `types/index.d.ts(2679,20): error TS2320: Interface 'ObjectOptions' cannot simultaneously extend types 'ImageProps' and 'TextPropsOptions'. Named property 'outline' of types 'ImageProps' and 'TextPropsOptions' are not identical.` —— 属仓内既有历史问题，与 Phase 5 声明区间无关；审计者禁止改动 `types/**`，故升级登记、不判红 | 由类型归属方把 `ObjectOptions.outline` 与 `ImageProps.outline` / `TextPropsOptions.outline` 收敛为同一类型，再跑 `node node_modules/typescript/bin/tsc --noEmit --lib dom,es2015,es2017.object --target ES2020 --module es6 --moduleResolution bundler types/index.d.ts` |

> 上表前 5 行是相位自身规划即声明的人工 UAT（主观感受 / 第三方软件 / 放映级播放 / 视觉隐藏 / 行为级 `autoRev`，D-79/D-84），不属于需求级自动验证缺口；第 6 行是本次审计升级登记的实现侧问题（见 § Nyquist 审计结论）。

---

## Requirement → Rule → Test Map

Authoritative table: `05-RESEARCH.md` § Validation Architecture ("需求 → 规则 → 测试 映射表"). Carried into `05-PLAN.md` as the D-39 deliverable. 2026-11-20 审计追加了 5 行新覆盖（来自 `tests/animation-phase05-audit.test.cjs`）。

| Requirement | Rule / mechanism | Test file |
|---|---|---|
| VLD-01 | R1 cTn id unique · R2 grpId ↔ bldLst (absent `<p:bldLst>` ⇒ `na`) · R3 spid exists · R4 nodeType legal · R5 first effect not `afterEffect` · R6 presetClass/presetID vs registry · R7 configured effect count == behavior segment count | `tests/animation-validation.test.cjs` |
| VLD-01 | write-time gate in `makeXmlSlide()` (default ON, opt-out, warning channel) | `tests/animation-validation.test.cjs` |
| VLD-02 | COM harness — effect count equal + all six attributes equal, positional pairing | `tests/com-animation.test.cjs` + `scripts/com-verify.ps1` |
| VLD-02 | negative case — bad `spid` ⇒ PowerPoint refuses or repairs | `tests/com-animation.test.cjs` |
| VLD-03 | library completeness (168 templates; 117 effect names counted per family against `.planning/PROJECT.md:124`) | `tests/animation-regression.test.cjs` |
| VLD-03 | three trigger structures (click / with / after) | `tests/animation-regression.test.cjs`, `tests/animation-engine.test.cjs`, `tests/animation-combo-group.test.cjs` |
| VLD-03 | id uniqueness (cTn id, grpId per page) | `tests/animation-regression.test.cjs`, `tests/animation-validation.test.cjs` |
| VLD-01/02/03 | non-vacuity — missing template / wrong trigger structure / duplicate id ⇒ `npm test` fails | `tests/animation-regression.test.cjs`, `tests/animation-validation.test.cjs` |
| VLD-01 | 真实语料夹具守门 — 42 整页 + 42 片段库存 / 编号连续 / 与源逐字节一致 / 无二进制（守 `scripts/copy-real-samples.cjs` 的 EXPECTED=42） | `tests/animation-phase05-audit.test.cjs`（组 1） |
| VLD-02 | 期望清单是生成器同源产物而非存储快照（D-49）— 结构契约 + 同源逐字节比对 | `tests/animation-phase05-audit.test.cjs`（组 2） |
| VLD-03 | 生成器 CLI `--check` 幂等闸门 + 退场族 `fill` 极性回正（`fill="remove"` 计数 = 0） | `tests/animation-phase05-audit.test.cjs`（组 3） |
| VLD-01 | demo 基线闸门 — 122 页 / 134 效果 / 失败规则数 0 / R1–R7 `fail=0`（demo 产物写临时目录） | `tests/animation-phase05-audit.test.cjs`（组 4） |
| VLD-01 | 公开类型字段级双写 + `PptxGenJS.options` / `Slide.validateAnimations()` 两个公开入口 + `types/index.d.ts` 单独类型检查 | `tests/animation-phase05-audit.test.cjs`（组 5） |

---

## Nyquist 审计结论（2026-11-20）

审计方式：逐条重推 18 行 Per-Task Map 在当前代码库的真实覆盖状态 → 对真空档 / 半覆盖补可运行的自动化测试 → 回写本文件。审计者不改任何实现文件（`src/**`、`scripts/**`、`types/**` 只读）。

### 审计发现与处置

| # | Task ID | 规划期覆盖判定 | 处置 | 审计后判定 | 证据（可复跑） |
|---|---------|----------------|------|------------|----------------|
| 1 | 05-03-01 | MISSING — 计划里只有一次性 inline 字节 oracle，测试套件内无任何守门 | FILLED | COVERED | `node tests/animation-phase05-audit.test.cjs` 组 1：42 整页 + 42 片段库存、编号连续、与 `E:/test/ppt/analysis` 源逐字节一致、无二进制；源缺失时记 `na` |
| 2 | 05-04-02 | PARTIAL — 期望清单结构契约只在装有 Office 的机器上被 `com-animation.test.cjs` 顺带覆盖 | FILLED | COVERED | 同上 组 2：期望清单结构契约（14 页 / 19 效果 / 9 条 `machineVerifiable:false`）+ 与生成器同源产出逐字节比对（D-49） |
| 3 | 05-05-01 | PARTIAL — 幂等本体已被 `tests/animation-templates.test.cjs` 组 6 覆盖，但 `npm run gen:animations:check` 的 CLI 入口不在任何测试文件里 | FILLED | COVERED | 同上 组 3：`gen-animation-templates.cjs --check` 入口 + `src/animations/exit.ts` 中 `fill="remove"` 计数 = 0 |
| 4 | 05-06-01 | PARTIAL — demo 基线只在 `npm run test:com --full` 里被间接跑到（无 Office 的机器不覆盖），且原命令会把 `.pptx` 写进仓内 | FILLED | COVERED | 同上 组 4：demo 在 `os.tmpdir()` 生成并断言 122 页 / 134 效果 / 失败规则数 0 / R1–R7 `fail=0` |
| 5 | 05-02-01 | PARTIAL — 既有 `tests/animation-templates.test.cjs` 只比对类型**名字**；且 `types/index.d.ts` 不在 `tsconfig.json` 的 include 内，从不被类型检查 | FILLED | COVERED | 同上 组 5：6 个公开类型字段级逐字一致 + 两个公开入口 + `types/index.d.ts` 单独 `tsc --noEmit`（只判 Phase 5 声明区间） |

- **Gaps found:** 5（MISSING 1 + PARTIAL 4），全部 FILLED，审计后无遗留真空档 / 半覆盖行。
- **Resolved:** 5 —— 新增 `tests/animation-phase05-audit.test.cjs`（533 行 / 52 项检查 / 全绿），由 `tests/run-all.cjs` 自动发现，现为 17 files / 0 failed。
- **Escalated:** 1 —— 既有 `types/index.d.ts:2679` 的 `TS2320`，与 Phase 5 声明区间无关且 `types/**` 禁止改动，已登记于 § Manual-Only Verifications，不判红。
- **nyquist_compliant: true** —— VLD-01 / VLD-02 / VLD-03 三条需求各自都有可运行、可复现、当前全绿的自动化验证；剩余 5 项人工项是相位规划即声明的人工 UAT（主观感受 / 第三方软件 / 放映级播放 / 视觉隐藏 / 行为级 `autoRev`，D-79/D-84），已逐条登记，不构成需求级自动验证缺口。
- **审计不改动任何既有断言**：新增文件只增不改，`tests/animation-validation.test.cjs`（745 项）、`tests/animation-regression.test.cjs`（46 项）、`tests/animation-engine.test.cjs`（299/299）、`tests/com-animation.test.cjs`（206 条断言）均原样通过。

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s（逐任务快速命令约 2–20 s；全量含 COM 约 84 s）
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** 通过 — Nyquist 审计 2026-11-20（gaps found 5 → 全部 FILLED；escalated 1 已登记）

## Validation Audit 2026-11-20

| Metric | Count |
|---|---|
| Gaps found | 5 |
| Resolved | 5 |
| Escalated | 1 |
