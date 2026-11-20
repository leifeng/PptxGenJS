---
phase: "5"
slug: "powerpoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-19"
updated: "2026-11-20"
---

# Phase 5 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
> Seeded by `/gsd-plan-phase` from `05-RESEARCH.md` § Validation Architecture (layers L0–L6).
> **Task IDs reconciled on 2026-11-19** against the six final plan files (05-01 … 05-06 — 3 tasks each = 18 real tasks); waves follow each plan frontmatter（该行写的 wave 0…4 是执行前口径，2026-11-20 复审已按计划 frontmatter 实际值 1/2/3/3/4/5 更正，见 § Nyquist 复审结论）。
> The executor re-checks the remaining Wave 0 items during execution (see Wave 0 Requirements) — 2026-11-20 审计时逐条核验：8 项全部落地。
> **Nyquist 审计回写（2026-11-20，`/gsd-validate-phase`）**：逐条重新推导 Per-Task Map 的 `File Exists` / `Status`（规划期的 `❌ W0` 占位已按当前代码库实况作废），补齐 5 处真空档 / 半覆盖，并新增 `tests/animation-phase05-audit.test.cjs`（52 项检查）常驻测试套件。详见 § Nyquist 审计结论。
> **Nyquist 复审回写（2026-11-20，第二轮）**：本文件在 05-07 / 05-08 两个 gap_closure 计划执行完之后重算 —— 8 个计划 × 3 任务 = **24 条任务全部进表**（上一版只有 18 条，缺 05-07 / 05-08 的 6 条）；Wave 列改为计划 frontmatter 的实际值（05-01 wave 1 · 05-02 wave 2 · 05-03 wave 3 · 05-04 wave 3 · 05-05 wave 4 · 05-06 wave 5 · 05-07 wave 6 · 05-08 wave 7）。**所有断言由审计者本机实跑复验**（不引用 SUMMARY 的结论）；05-07 / 05-08 的证据与 05-VERIFICATION.md 的 G-1 / G-2 / A-01 / A-02 / A-03 处置见 § Nyquist 复审结论。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | plain Node.js `assert` inside `tests/*.test.cjs` (repo convention — no test framework, zero runtime deps) |
| **Config file** | none — Wave 0 installs no framework |
| **Quick run command** | `node tests/animation-validation.test.cjs`（**782 项检查**，约 2 s；2026-11-20 复审实跑：合计 782 项检查，失败 0 项） |
| **Full suite command** | `npm test` (= `node tests/run-all.cjs`，自动发现 `tests/*.test.cjs`) |
| **Phase-05 audit file** | `node tests/animation-phase05-audit.test.cjs`（52 项检查，18.3 s；由 Nyquist 审计新增，见 § Requirement → Rule → Test Map） |
| **Library gate file** | `node tests/animation-regression.test.cjs`（**58 项检查**，含第 7 节「库级写盘闸门」——168 条库内模板逐条过默认开启的写盘闸门 + 2 条注入式反例） |
| **Measured baseline** | `node tests/run-all.cjs` → **17 files / 0 failed**（2026-11-20 复审实跑，76.5 s）。COM 子集在本机装有 PowerPoint 时额外跑 **206 条断言 / 0 失败**（`npm run test:com` = `--full` 模式，真实 PowerPoint 回读：122 页 / 134 效果 / triggerType `{"click":123,"with":11,"after":0}`，无残留 `POWERPNT.EXE`）；无 Office 时整段 `SKIPPED` 且 exit 0。 |
| **Typecheck** | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → exit 0（2026-11-20 复审实跑）；`types/index.d.ts` 不在 `tsconfig.json` 的 include 内，须单跑 tsc（见 § Manual-Only Verifications 的 TS2320 行）。 |
| **Estimated runtime** | 快速跑约 2 s；`node tests/run-all.cjs` 约 77 s；审计文件约 18 s（内含 demo 生成 + 一次 `tsc` + 一次生成器 `--check`）。 |

---

## Sampling Rate

- **After every task commit:** Run that task's `<automated>` command from the Per-Task Verification Map (fallback: `node tests/run-all.cjs`)
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 逐任务快速命令 ≈ 2–20 s（全量套件约 77 s；quick run 约 2 s）
- **gap_closure 计划（05-07 / 05-08）额外口径:** 输出形态变化（模板补 `grpId`、写盘错误契约变更）必须过真实 PowerPoint（`npm run test:com`），静态闸门全绿不构成替代。

---

## Per-Task Verification Map

24 rows — one per task in 05-01 … 05-08（每个计划 3 个任务）。Task IDs are `05-0N-TM`。

> 2026-11-20 第一轮审计：`File Exists` 与 `Status` 已按当前代码库实况逐条重推；规划期 `❌ W0` 占位全部作废替换为实况。
> 2026-11-20 第二轮复审：新增 05-07 / 05-08 的 6 行；Wave 列改为各计划 frontmatter 的实际值（上一版写的是执行前口径 0/1/2/2/3/4，已作废）；每行的 `Automated Command` 均为本轮实跑过的命令或计划内原样登记的一次性命令。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-01 | 01 | 1 | VLD-01 | T-5-01 | Registry gains a read-only query (`getEffectByPreset`) used by R6; the template-generation path is untouched | unit | `node tests/animation-registry.test.cjs` | ✅ | ✅ green — 1564/1564 checks passed（2026-11-20 复审实跑） |
| 05-01-02 | 01 | 1 | VLD-01 | T-5-02 | Validator core is a pure function over XML: malformed/truncated input yields `status:'fail'` with a violation entry, never an exception; rules 2/6/7 report `na` when the corpus has no `<p:bldLst>` | unit | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` + `node tests/animation-validation.test.cjs` | ✅ | ✅ green — tsc exit 0；坏 XML → R1 fail（fail-closed，不抛异常） |
| 05-01-03 | 01 | 1 | VLD-01 | T-5-02 | Rule harness: one injected violation per rule R1–R7 flips exactly that rule to `fail`; every other rule stays `pass`/`na` | unit | `node tests/animation-validation.test.cjs`（场景九：七条规则逐条注入） | ✅ | ✅ green — **782 项检查 / 0 失败**（复审实跑；基线 745 → 05-08 后 782） |
| 05-02-01 | 02 | 2 | VLD-01 | T-5-03 | Public API surface dual-written byte-for-byte to `src/core-interfaces.ts` + `types/index.d.ts`; the pre-existing `addAnimation` declarations stay untouched | typecheck | `node tests/animation-phase05-audit.test.cjs`（组 5：6 个公开类型字段级逐字比对 + 两个公开入口 + `types/index.d.ts` 单独类型检查） | ✅ | ✅ green — 字段级一致；`PptxGenJS.options` / `Slide.validateAnimations()` 均命中；`types/index.d.ts` 在 `tsconfig.json` 的 include 之外，故由审计文件单跑 `tsc` 兜底 |
| 05-02-02 | 02 | 2 | VLD-01 | T-5-03 | Write-time gate is default-ON; `pptx.options.validateAnimations=false` is the only opt-out; a failing page lists **every** violation, prefixed `ERROR: <api>() error: …`（05-08 WR-02 起写盘路径前缀统一为 `ERROR: write() error: `） | integration | `node tests/animation-validation.test.cjs`（场景七 1/2/5）+ `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | ✅ | ✅ green — 默认抛错 / 关开关仅写「已跳过」 / 坏页整篇写盘失败 |
| 05-02-03 | 02 | 2 | VLD-01 | T-5-04 | Warning channel `slide.getAnimationWarnings()` is dedup'ed; pages without timing stay byte-identical | integration | `node tests/animation-validation.test.cjs`（场景七 3/4） | ✅ | ✅ green — 页级与整篇入口 + 无 `p:timing` 页字节一致 |
| 05-03-01 | 03 | 3 | VLD-01 | T-5-05 | 42 real slide XMLs + 42 behavior fragments are checked in as XML fixtures (no binaries), copied byte-for-byte | unit | `node tests/animation-phase05-audit.test.cjs`（组 1：42+42 库存 / 编号连续 / 与 `E:/test/ppt/analysis` 源逐字节一致 / 无二进制） | ✅ | ✅ green — 原计划只有一次性 inline oracle，现已常驻测试套件（52 项检查 / 0 失败，复审实跑） |
| 05-03-02 | 03 | 3 | VLD-01 | T-5-05 | All 42 pages green: R1/R3/R4/R5 = `pass`; R2/R6/R7 = `na` (the corpus has 0 `<p:bldLst>`, D-20/D-31 — `na`, never `pass`) | unit | `node tests/animation-validation.test.cjs`（场景八：42 整页 + 42 片段） | ✅ | ✅ green — 整页 R1/R3/R4/R5 pass、R2/R6/R7 na；片段 R3 na、`ok:true` |
| 05-03-03 | 03 | 3 | VLD-01 | T-5-06 | Non-vacuity over the real corpus: one injected violation per rule R1–R7; only the injected rule flips to `fail` | unit | `node tests/animation-validation.test.cjs`（场景九：逐规则注入 + 夹具仍 84 份） | ✅ | ✅ green |
| 05-04-01 | 04 | 3 | VLD-02 | T-5-07 | PowerPoint driven headless: `DisplayAlerts=ppAlertsNone(1)`, `WithWindow:=msoFalse`; `Close`/`Quit`/`ReleaseComObject` + temp-file deletion in `finally`; leftover `POWERPNT.EXE` killed; no `Invoke-Expression` | integration | `node tests/com-animation.test.cjs`（内部以 `powershell.exe` 调 `scripts/com-verify.ps1`；夹具生成在 `os.tmpdir()`，不依赖仓内 `.pptx`） | ✅ | ✅ green — 本机装有 PowerPoint：206 条断言 / 0 失败 |
| 05-04-02 | 04 | 3 | VLD-02 | T-5-09 | Fixture deck + expected manifest are generated (never a stored snapshot); temp files live in a random `os.tmpdir()` subdir and are deleted afterwards | unit | `node tests/animation-phase05-audit.test.cjs`（组 2：期望清单结构契约 + 同源产出比对，D-49） | ✅ | ✅ green — 原计划只有一次性 inline oracle；现无需 Office 即可跑 |
| 05-04-03 | 04 | 3 | VLD-02 | T-5-08 | COM assertion depth: per-page effect count equal; `expectedDuration` comes from the static report (D-78 single source), COM Duration within ±0.05 s (`null` ⇒ skipped, not 0); other attributes exact; negative case: bad `spid` ⇒ PowerPoint refuses or repairs | integration | `node tests/com-animation.test.cjs`（场景一/二正例 + 场景三负例 + 场景四 `--full`） | ✅ | ✅ green — 负例：`open-failed … E_FAIL`，残留效果数 0；`--full`：122 页 / 134 效果 / triggerType 1:123、2:11、3:0 |
| 05-05-01 | 05 | 4 | VLD-03 | T-5-14 | Exit-template `fill="remove"` → `fill="hold"` flows only through `scripts/derive-templates.cjs` / `scripts/gen-animation-templates.cjs`; the generator is idempotent (no hand-edits of `src/animations/*.ts`); the gate counts `fill="remove"` occurrences in `src/animations/exit.ts` | unit | `npm run gen:animations:check` + `node tests/animation-phase05-audit.test.cjs`（组 3：CLI `--check` 入口 + `fill="remove"` 计数为 0） | ✅ | ✅ green — 4 个生成文件字节一致（复审实跑：`OK: 4 generated file(s) match the committed sources`）；`src/animations/exit.ts` 中 `fill="remove"` 计数 = 0 |
| 05-05-02 | 05 | 4 | VLD-03 | T-5-15 | Library completeness is exact, not fuzzy: 168 templates (entr 88 / emph 37 / exit 42 / path 1) and the 117 effect names counted per family against `.planning/PROJECT.md:124` (in 58 / out 46 / attention 12 / path 1) — never against `listEffects()` own length | unit | `node tests/animation-regression.test.cjs` | ✅ | ✅ green — **58 项检查 / 0 失败**（复审实跑；原 46 项 + 05-07 第 7 节 12 项）；独立复核 `src/animations/MANIFEST.json`：168 条（88/37/42/1）、去重效果名 117（entr 58 / exit 46 / emph 12 / path 1） |
| 05-05-03 | 05 | 4 | VLD-03 | T-5-15 | Non-vacuity: a missing template / wrong trigger structure / duplicated id each make `npm test` fail (in-memory injections, no repo file touched) | unit | `node tests/run-all.cjs` | ✅ | ✅ green — 17 files / 0 failed（复审实跑） |
| 05-06-01 | 06 | 5 | VLD-01 | T-5-12 | Demo baseline unchanged after the exit-template `fill="hold"` switch: 122 pages / 134 effects, TriggerType 1:123 / 2:11 / 3:0; the demo script also calls `pptx.validateAnimations()` | unit | `node tests/animation-phase05-audit.test.cjs`（组 4：demo 输出写 `os.tmpdir()`，逐规则 R1–R7 `fail=0`） | ✅ | ✅ green — 122 页 / 134 效果 / 失败规则数 0；原命令 `node demos/node/demo_animation.js` 会把 `.pptx` 写进 `demos/node/`，故改由审计文件在临时目录执行 |
| 05-06-02 | 06 | 5 | VLD-02 | T-5-13 | Full COM re-run after the template change: the baseline must not drift | integration | `npm run test:com` | ✅ | ✅ green — 真实 PowerPoint：206 条断言 / 0 失败；总页数 122、总效果数 134、triggerType 分布 `{"click":123,"with":11,"after":0}`；无残留 `POWERPNT.EXE`（2026-11-20 复审实跑） |
| 05-06-03 | 06 | 5 | VLD-01/02/03 | — | Closeout口径 written back into 03/04 CONTEXT+VERIFICATION, Phase 5 ticked in ROADMAP, PROJECT.md grpId rule reworded | integration | `node -e "<03/04 CONTEXT+VERIFICATION write-back oracle — 05-06-PLAN.md Task 3 <automated>>"`（一次性收口检查命令，不并入 `npm test`） | ✅（03/04 CONTEXT+VERIFICATION、ROADMAP、PROJECT.md 均已写回） | ✅ green — oracle 实跑 exit 0（`closeout docs OK`） |
| 05-07-01 | 07 | 6 | VLD-01 / VLD-03 | T-5-16 | 模板侧修复只走 derive→generate 单一真相源：`scripts/gen-animation-templates.cjs` 给 `emph:1:2` / `emph:7:2` 注入 `grpId="__GRPID__"` 占位符并重新生成 `src/animations/{entrance,emphasis,exit,path}.ts`；不手改生成物；R2 判定语义一字未动 | unit | `npm run gen:animations:check` + `node tests/animation-regression.test.cjs` | ✅ | ✅ green — `OK: 4 generated file(s) match the committed sources`（复审实跑）；`src/animations/MANIFEST.json` 独立复核：168 条模板 `hasGrpId` 全为 true（缺 grpId 0 条），库计数 88/37/42/1 = 168 |
| 05-07-02 | 07 | 6 | VLD-01 / VLD-03 | T-5-17 | 库级写盘闸门断言**非空洞**：168 条库内模板逐条铺页过**默认开启**的写盘闸门；两条内存注入反例（摘掉 `grpId` 占位符 ⇒ R2×1；占位符换成不匹配的固定 `grpId` ⇒ R2×2）必须转红，且只改内存副本、不触碰仓内文件 | unit | `node tests/animation-regression.test.cjs` | ✅ | ✅ green — 58 项检查 / 0 失败；第 7 节实测：168 条逐条过闸门 `got [] expected []`、整库 `write()` 1308066 bytes 不抛错；两条注入反例均报 `E-GATE-FAIL` 并指向被改坏的那条模板 |
| 05-07-03 | 07 | 6 | VLD-01 / VLD-02 / VLD-03 | T-5-18 | 输出形态变了必须过真实 PowerPoint：模板侧补 `grpId` 后 demo 基线不得漂移（122 页 / 134 效果 / triggerType 1:123、2:11、3:0），坏页负例仍被拒 | integration | `npm run test:com` | ✅ | ✅ green — 真实 PowerPoint（本机装有 Office，非 SKIPPED）：**206 条断言 / 0 失败**；122 页 / 134 效果 / `{"click":123,"with":11,"after":0}`；临时目录已删除、残留 POWERPNT.EXE 0 个；负例 `open-failed … E_FAIL`、残留效果数 0 |
| 05-08-01 | 08 | 7 | VLD-01 | T-5-19 | ROADMAP 的 Phase 3 行勾选完成并补**真实**日期（2026-11-17，取自 git log `369040d0` / `246c55f6`），不改其它行 | unit | `git diff --numstat .planning/ROADMAP.md` + `grep -n "Phase 3: XML 拼接引擎与触发时序" .planning/ROADMAP.md` | ✅ | ✅ green — `.planning/ROADMAP.md:25` = `- [x] **Phase 3: XML 拼接引擎与触发时序** … (completed 2026-11-17)`（复审只读复核；改动 numstat 1 1，仅此一行） |
| 05-08-02 | 08 | 7 | VLD-01 | T-5-20 | 写盘路径异常前缀统一为 `ERROR: write() error: `（不再出现 `ERROR: addAnimation() error: `）；公开入口 `slide.validateAnimations()` / `pptx.validateAnimations()` 不再抛引擎异常——引擎/配置错误降级成报告条目（status fail + message + fixHint），违规不被静默吞掉 | integration | `node tests/animation-validation.test.cjs`（场景八 1–4） | ✅ | ✅ green — **782 项检查 / 0 失败**（复审实跑；基线 771 → 781 → 782）；页级 `errors[0].message` 带页码与原始原因、`fixHint` 非空；写盘前缀 = `ERROR: write() error: 第 N 页动画时序渲染失败：<原始原因>` |
| 05-08-03 | 08 | 7 | VLD-01 | T-5-21 | 闸门关闭时册级报告显式标「已跳过」（`skipped=true` + `skipReason`），不得读成 `ok=true`「全部通过」；三个动画校验类型在 `src/core-interfaces.ts` 与 `types/index.d.ts` 双写一致 | unit | `npm test` + 双写比对（`AnimationValidationReport` / `PresentationAnimationValidationReport` / `AnimationValidationViolation` 三接口逐字比对） | ✅ | ✅ green — `node tests/run-all.cjs` → 17 files / 0 failed；双写比对实测 `OK dual-write 3 interfaces match`（三条接口全部 MATCH） |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

> 说明：`File Exists` 一列在规划期对尚未生成的产物写成 `❌ W0` 占位，2026-11-20 审计时按当前代码库逐条重推后全部为 ✅。`05-06-03` 属仓内文档口径检查（非产品行为），若编排器后续改写 ROADMAP / PROJECT.md 措辞会假红，因此保留为独立的一次性命令，不并入 `npm test`。
> 2026-11-20 第二轮复审追加：`05-07-01 … 05-08-03` 六行是上一版缺失的任务（上一版只覆盖到 05-06）；`Threat Ref` 沿用两个 gap_closure 计划自己声明的 T-5-16…T-5-21（这六条威胁尚未登记进 `05-SECURITY.md` 的威胁登记表，见 § Manual-Only Verifications）。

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

> 2026-11-20 复审：05-07 / 05-08 未引入新的 Wave 0 前置项（两者的前置依赖都落在 05-01…05-06 已交付物上），上述 8 项仍全部成立，且在复审当日全部实跑复核。

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| accel/decel rhythm *feel* | VLD-02 | COM exposes `Accelerate`/`Decelerate` as 0–1 floats, but the felt tempo is subjective | open the demo deck in PowerPoint, play the accel/decel pages, judge the ramp |
| WPS / Impress compatibility | VLD-02 | only Microsoft PowerPoint 15.0 is installed on this machine | install WPS or Impress, open the generated demo deck, inspect the animation timeline |
| Slideshow-level playback | VLD-02 | the COM harness deliberately drives no slideshow (D-84) | press F5 in PowerPoint and step through every trigger chain in order |
| Exit-template end-state hiding (visual) | VLD-01 | the hidden moment is structural in XML, but the visual result needs a human eye | play the exit fixture pages; the shape must disappear and *stay* hidden |
| behavior-level `autoRev` | VLD-02 | COM cannot read behavior-level `autoRev` (D-79) | play the `autoRev` fixture page and confirm the reverse pass happens |
| **升级项** — `types/index.d.ts` 既有类型诊断 `TS2320` | VLD-01 | `types/index.d.ts(2679,20): error TS2320: Interface 'ObjectOptions' cannot simultaneously extend types 'ImageProps' and 'TextPropsOptions'. Named property 'outline' of types 'ImageProps' and 'TextPropsOptions' are not identical.` —— 属仓内既有历史问题，与 Phase 5 声明区间无关；审计者禁止改动 `types/**`，故升级登记、不判红。**2026-11-20 复审重跑 tsc 复核：仍然复现，故继续保留** | 由类型归属方把 `ObjectOptions.outline` 与 `ImageProps.outline` / `TextPropsOptions.outline` 收敛为同一类型，再跑 `node node_modules/typescript/bin/tsc --noEmit --lib dom,es2015,es2017.object --target ES2020 --module es6 --moduleResolution bundler types/index.d.ts` |
| **升级项（新增）** — 05-07 / 05-08 声明的六条新威胁 `T-5-16 … T-5-21` 尚未登记进威胁登记表 | VLD-01 | `05-SECURITY.md` 的威胁登记表由 secure-phase（安全 hook）拥有，且正在并行重建；`validate-phase` 审计者不改 `05-SECURITY.md`。复审实测：该表现存条目只有 `T-5-01 … T-5-10`、`T-5-12 … T-5-15`、`T-5-SC`，六条新威胁缺席 | 由安全 hook 把 `T-5-16 … T-5-21` 六条补进 `05-SECURITY.md` § Threat Register（含处置、缓解措施、状态），并让安全审计复核一次 |
| **开放项（可延期，非关键）** — COM 未逐条打开 168 条库内模板 | VLD-02 | 承接 `05-VERIFICATION.md` 的非关键缺口 A-04：COM 回归只打开 122 页 demo deck；168 条库内模板目前是「逐条过静态写盘闸门」覆盖（05-07 第 7 节），尚未逐条用 PowerPoint 打开回读 `MainSequence`。属覆盖面加固建议，不构成需求级自动验证缺口，故不判红、不并入本轮计数 | 在装有 PowerPoint 的机器上把 168 条模板逐条铺页生成 deck，再用 `scripts/com-verify.ps1` 逐条回读效果计数与 triggerType |

> 上表前 5 行是相位自身规划即声明的人工 UAT（主观感受 / 第三方软件 / 放映级播放 / 视觉隐藏 / 行为级 `autoRev`，D-79/D-84），不属于需求级自动验证缺口；第 6 行是第一次审计升级登记的实现侧问题（TS2320，复审后仍然成立）；第 7 行是本轮复审新增的升级登记（威胁登记表未同步）；第 8 行是承接自 `05-VERIFICATION.md` 的可延期开放项。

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
| VLD-01 / VLD-03 | **库级写盘闸门** — 168 条库内模板逐条铺页过默认开启的写盘闸门（全库 `write()` 不抛错）+ 两条注入式反例（摘 `grpId` ⇒ R2×1；错 `grpId` ⇒ R2×2）必须转红 | `tests/animation-regression.test.cjs`（第 7 节） |
| VLD-01 | **写盘错误契约** — 写盘路径前缀统一 `ERROR: write() error: ` + 渲染错误进报告（`errors[]` 带 message 与 fixHint）+ 公开校验入口不再抛引擎异常 | `tests/animation-validation.test.cjs`（场景八 1–4）、`tests/animation-api.test.cjs`（D-06） |
| VLD-01 | **册级「已跳过」语义** — 闸门关闭时 `skipped=true` + `skipReason` 明写「已跳过」，不得读成「全部通过」；三个动画校验类型双写一致 | `tests/animation-validation.test.cjs`（场景八 5–7）+ 双写比对 |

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

## Nyquist 复审结论（2026-11-20 · 第二轮 · 05-07 / 05-08 之后）

复审起因：上一版 VALIDATION.md 写于两个 gap_closure 计划（05-07 / 05-08）执行之前，既不知道这两个计划的 6 个任务，也没有对 `05-VERIFICATION.md` 判出的 G-1 / G-2 / A-01 / A-02 / A-03 给出处置。本轮按 `/gsd-validate-phase` 的 § 2–§ 6 重跑：重推 24 行 Per-Task Map、逐条实跑验证命令、把新证据与旧缺口对上。

复审方式：**不引用 SUMMARY 的结论**——每个断言都由审计者在本机重跑命令得出（命令与实测输出见下）。

### 本轮缺口清单与处置

| # | 缺口 | 来源 | 处置 | 复审后判定 | 证据（本轮实跑） |
|---|------|------|------|------------|----------------|
| 1 | **G-1** — 库内模板 `emph:1:2` / `emph:7:2` 缺 `grpId`，默认写盘闸门下 R2 fail、deck 写不出 | `05-VERIFICATION.md`（critical） | 05-07 方向 A：生成器注入 `grpId="__GRPID__"` 占位符 → 重新生成 → 库级闸门断言 | **RESOLVED** | `npm run gen:animations:check` → `OK: 4 generated file(s) match the committed sources`；`src/animations/MANIFEST.json` 独立复核：168 条模板 `hasGrpId` 全 true（缺 grpId 0 条）；`node tests/animation-regression.test.cjs` → 168 条逐条过闸门 `got [] expected []`、整库 `write()` 1308066 bytes 不抛错 |
| 2 | **G-2** — `.planning/ROADMAP.md` Phase 3 行未勾选 | `05-VERIFICATION.md`（critical） | 05-08 Task 1 勾选并补真实日期 | **RESOLVED** | `ROADMAP.md:25` = `- [x] **Phase 3: XML 拼接引擎与触发时序** … (completed 2026-11-17)`（只读复核；改动 numstat 1 1） |
| 3 | **A-01 / WR-03** — 闸门关闭时册级汇总未标「已跳过」，易被读成「全部通过」 | `05-VERIFICATION.md`（non-critical） | 05-08 Task 3：册级 `skipped` / `skipReason` | **RESOLVED** | `node tests/animation-validation.test.cjs` → 782 项检查 / 0 失败；场景八含「关掉开关后不抛错 / 页级报告 skipped=true / skipReason 写明「已跳过」/ 册级 skipped=true」等用例 |
| 4 | **A-02 / WR-01** — 公开 `validateAnimations()` 抛引擎异常 | `05-VERIFICATION.md`（non-critical） | 05-08 Task 2：引擎/配置错误降级为报告条目（`errors[]` 带 message + fixHint） | **RESOLVED** | 同上 782 项检查；场景八断言 `slide.validateAnimations` / `pptx.validateAnimations` 均不抛错、`errors[0].message` 带页码与原始原因、`fixHint` 非空 |
| 5 | **A-03 / WR-02** — 写盘路径用 `ERROR: addAnimation() error:` 前缀 | `05-VERIFICATION.md`（non-critical） | 05-08 Task 2：写盘路径统一 `ERROR: write() error: ` | **RESOLVED** | `src/gen-xml.ts` 实测在写盘分支用 `ERROR: write() error: 第 N 页动画时序渲染失败：<原始原因>`；`tests/animation-api.test.cjs`（D-06）断言新前缀且断言旧前缀不存在 |
| 6 | **05-07-01** 模板侧修复（走单一真相源链路） | 本轮新发现（上一版无此任务） | 补进 Per-Task Map 并实跑 | **RESOLVED** | 见 Per-Task Map 05-07-01 行 |
| 7 | **05-07-02** 库级写盘闸门断言 + 注入式反例 | 本轮新发现 | 补进表并实跑 | **RESOLVED** | 见 Per-Task Map 05-07-02 行（58 项检查，第 7 节 168 条 + 2 条反例） |
| 8 | **05-07-03** 真机复测与基线确认 | 本轮新发现 | 补进表并实跑 | **RESOLVED** | 见 Per-Task Map 05-07-03 行（`npm run test:com` 真实 PowerPoint，206 条断言 / 0 失败） |
| 9 | **05-08-01** ROADMAP Phase 3 完成标记 | 本轮新发现 | 补进表并实跑 | **RESOLVED** | 见 Per-Task Map 05-08-01 行 |
| 10 | **05-08-02** 写盘前缀统一 + 公开入口不抛 | 本轮新发现 | 补进表并实跑 | **RESOLVED** | 见 Per-Task Map 05-08-02 行 |
| 11 | **05-08-03** 册级「已跳过」+ 类型双写同步 | 本轮新发现 | 补进表并实跑 | **RESOLVED** | 见 Per-Task Map 05-08-03 行（双写三接口 MATCH） |
| 12 | **威胁登记表未同步** — 05-07 / 05-08 声明的 `T-5-16 … T-5-21` 六条新威胁不在 `05-SECURITY.md` 登记表内（现存仅 T-5-01…T-5-10、T-5-12…T-5-15、T-5-SC） | 本轮新发现（跨件一致性缺口） | 升级登记：`05-SECURITY.md` 归 secure-phase 所有，审计者不改该文件 | **ESCALATED** | 读 `05-SECURITY.md` § Threat Register 实测条目集合；已登记于 § Manual-Only Verifications |

### 本轮实跑证据（全部由审计者执行）

| 命令 | 实测结果 |
|---|---|
| `node tests/run-all.cjs` | **17 files / 0 failed**（76.5 s） |
| `node tests/animation-regression.test.cjs` | **ALL ANIMATION REGRESSION TESTS PASS (58 checks)**；第 7 节 168 条逐条过闸门 `got [] expected []`、整库 `write()` 1308066 bytes、两条注入反例 ⇒ `E-GATE-FAIL`（R2×1 / R2×2）、仓内 `src/animations/emphasis.ts` 未被改动 |
| `node tests/animation-validation.test.cjs` | **合计 782 项检查，失败 0 项**（基线 745 → 05-08 后 782） |
| `npm run gen:animations:check` | **OK: 4 generated file(s) match the committed sources**（emphasis / entrance / exit / path） |
| `npm run test:com` | 真实 PowerPoint（本机装有 Office，**非 SKIPPED**）：**206 条断言 / 0 失败**；122 页 / 134 效果 / triggerType `{"click":123,"with":11,"after":0}`；临时目录已删除、残留 POWERPNT.EXE 0 个；坏页负例 `open-failed … E_FAIL`、残留效果数 0 |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | **exit 0**（无输出） |
| `node node_modules/typescript/bin/tsc --noEmit --lib dom,es2015,es2017.object --target ES2020 --module es6 --moduleResolution bundler types/index.d.ts` | 仍报 `types/index.d.ts(2679,20): error TS2320` —— 既有问题复现，继续升级登记 |
| 库计数独立复核（读 `src/animations/MANIFEST.json`，期望值取自 `.planning/PROJECT.md:124/125`） | 模板 **168** = entr 88 / emph 37 / exit 42 / path 1；去重效果名 **117** = entr 58 / exit 46 / emph 12 / path 1；`hasGrpId` 缺省 0 条 |
| 双写复核（`src/core-interfaces.ts` vs `types/index.d.ts` 三接口逐字比对） | `OK dual-write 3 interfaces match`（AnimationValidationReport / PresentationAnimationValidationReport / AnimationValidationViolation 三条全 MATCH） |
| `node tests/animation-phase05-audit.test.cjs` / `node tests/animation-engine.test.cjs` / `node tests/animation-registry.test.cjs` | 52 项检查 / 0 失败 · 299/299 · 1564/1564 —— 上一版引用的计数仍成立 |

### 本轮计数（诚实口径）

- **Gaps found: 12** = 承接自 `05-VERIFICATION.md` 的 5 条（G-1、G-2、A-01、A-02、A-03）+ 本轮新发现的 7 条（05-07/05-08 的 6 个任务在上一版 Per-Task Map 里完全没有条目，按「一行一个任务」记 6 条缺口 + 1 条威胁登记表未同步）。
- **Resolved: 11** = 5 条承接缺口全部由 05-07 / 05-08 闭合且本轮实跑复验 + 6 条补表任务全部 COVERED（每条都有可复跑、当前全绿的自动化命令）。
- **Escalated: 2** = ①本轮新增：威胁登记表未收录 `T-5-16 … T-5-21`（归 secure-phase 所有，不改 `05-SECURITY.md`）；②沿用上一轮升级项：`types/index.d.ts(2679,20)` 的 `TS2320`（本轮重跑 tsc 复现，仍成立）。
- **另记 1 项开放（可延期，不计入上述三项计数）**：`05-VERIFICATION.md` 的非关键缺口 A-04 —— COM 未逐条打开 168 条库内模板；已登记于 § Manual-Only Verifications，不判红。
- **nyquist_compliant: true（维持）** —— 24 个任务各自都有可运行、可复现、本轮实跑全绿的自动化验证；VLD-01 / VLD-02 / VLD-03 三条需求均被覆盖；剩余人工项是相位规划即声明的人工 UAT + 1 条既有类型诊断 + 1 条威胁登记同步 + 1 条可延期加固建议。
- **复审不改动任何既有断言**：本轮只新增表格行与说明文字，未改任何测试文件；`tests/animation-validation.test.cjs`（782 项）、`tests/animation-regression.test.cjs`（58 项）、`tests/animation-engine.test.cjs`（299/299）、`tests/animation-registry.test.cjs`（1564/1564）、`tests/animation-phase05-audit.test.cjs`（52 项）、`tests/com-animation.test.cjs`（206 条断言）均原样通过。

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies（24 / 24 任务）
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s（逐任务快速命令约 2–20 s；全量约 77 s）
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** 通过 — Nyquist 审计 2026-11-20（gaps found 5 → 全部 FILLED；escalated 1 已登记）

**Approval（第二轮复审）:** 通过 — 2026-11-20 复审（gaps found 12 → resolved 11 / escalated 2〔新增 1 + 沿用 1〕；另有 1 项可延期开放项 A-04 已登记）；`nyquist_compliant` 维持 true。

## Validation Audit 2026-11-20

| Metric | Count |
|---|---|
| Gaps found | 5 |
| Resolved | 5 |
| Escalated | 1 |

## Validation Audit 2026-11-20

| Metric | Count |
|---|---|
| Gaps found | 12 |
| Resolved | 11 |
| Escalated | 2 |
