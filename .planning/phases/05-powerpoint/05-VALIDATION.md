---
phase: "05"
slug: "powerpoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-19"
updated: "2026-12-03"
---

# Phase 05 — Validation Strategy（2026-12-03 Nyquist 审计刷新版）

> Per-phase validation contract for feedback sampling during execution.
> Seeded by `/gsd-plan-phase` from the REFRESHED `05-RESEARCH.md` § Validation Architecture (L0–L6).
> **本文件整体覆盖旧版**：旧版建立在 2026-11-19 的 168 模板 / 782 项 / 52 项 / 58 项 / 206 断言基线上，**该基线已作废**。现行口径见下。
>
> **2026-12-03 Nyquist 审计（本轮）**：`/gsd-validate-phase 05` 实跑复核了本阶段 13 个计划 / 41 个任务的全部 `<automated>` 闸门，逐条重测并把结果写进下方 Per-Task Verification Map。**审计前本表只覆盖 05-09…05-13 的 17 个任务** —— 05-01…05-08 的 24 个任务在表里没有落点，那是覆盖缺口；本轮已补齐为 **41 行全覆盖**，并把 frontmatter 从 `status: draft / nyquist_compliant: false` 翻为 `status: validated / nyquist_compliant: true`。

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | plain Node.js `assert` inside `tests/*.test.cjs`（repo convention — 无测试框架、零运行时依赖） |
| **Config file** | none — Wave 0 不安装框架 |
| **Quick run command** | `node tests/animation-validation.test.cjs`（**837 项**）；`node tests/animation-regression.test.cjs`（**61 checks**） |
| **Full suite command** | `npm test` (= `node tests/run-all.cjs`，自动发现 `tests/*.test.cjs`) |
| **Phase-05 audit file** | `node tests/animation-phase05-audit.test.cjs`（**53 项 / 0 失败** —— 组 1 / 组 2 之二 / 组 4 已转常态，不再 SKIP） |
| **COM file** | `node tests/com-animation.test.cjs`（不设 `PPTX_TEST_COM_RUN` ⇒ SKIPPED exit 0，不验任何东西；设了 ⇒ **186 条断言 / 0 失败**） |
| **Library gate file** | `node scripts/gen-animation-templates.cjs --check`（= `npm run gen:animations:check`；103 模板断言 entr=56 / emph=22 / exit=24 / path=1） |
| **Typecheck** | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` → exit 0（干净）；`types/index.d.ts` 不在 `tsconfig.json` 的 include 内，须单跑 tsc |
| **Measured baseline（2026-12-03 Nyquist 审计实跑）** | `node tests/run-all.cjs` → **17 files / 0 failed**；**这次是真的绿** —— 门控已摘除（05-10），审计 53/53、验证 837/837、回归 61/61、COM 186/186、COM --full 192/192、demo exit 0 全部转常态，不再有「门控后的假象」 |
| **Estimated runtime** | 快速跑约 2 s；`node tests/run-all.cjs` 约 30 s；审计文件约 18 s；COM 套件约 4 min（**必须串行跑**，见下方「COM 串行约束」） |

### COM 串行约束（本轮新增 —— 实测取证）

**`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` 与 `--full` 两个变体不能并发跑。** 本轮审计的第一遍就是并发跑的，两个进程同时去起 PowerPoint COM 实例，`probeCom()` 的探针（`tests/com-animation.test.cjs:113-131`）在争抢同一个 COM 服务器时双双判定不可用，两条命令都打印了：

```
SKIPPED: PowerPoint COM 不可用（本机未安装 Office）
```

并以 **exit 0** 退出 —— 即「静默跳过、退出码却是绿的」。本机 Office 明明在（探针输出 `COM_OK 15.0`），串行跑同一条命令立刻得到 **186 条断言 / 0 失败**。

- **这是间歇性竞态，不是确定性失败**：本轮随后又并发跑了一遍，两个变体这次都跑完了（186 / 192 条断言、0 失败）。所以并发跑出来的结果**不可信** —— 绿也可能是假绿（恰好没撞上），红也不一定是真红（撞上了）。
- **判据**：COM 套件的 SKIP 是**可接受的**语义（无 Office 的机器不挂），但**并发跑出来的 SKIP 不是证据** —— 必须串行重跑一次确认。
- **本表里所有 COM 相关的行，其绿色状态都是串行实跑取得的。**

---

## Sampling Rate

- **After every task commit:** Run that task's `<automated>` command from the Per-Task Verification Map (fallback: `node tests/run-all.cjs`)
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green **AND every lifted gate must be green with its gate ON** — a green default run is not sufficient evidence this round. **本轮加强：** 绿色默认跑**不足以作证** —— 每个解除门控的段（审计组 1 / 组 2 之二 / 组 4、42 页语料段）在**门控开与关两种状态下都要绿**；门控已从代码里彻底删除，所以现在的等价判据是「该段在常态全量跑里也计入断言数」（审计 31 → 53 项、验证 209 → 837 项），不是「跑出一个 SKIP 也算过」。
- **Max feedback latency:** 逐任务快速命令 ≈ 2–20 s（全量套件约 30 s；COM 约 4 min）

---

## Per-Task Verification Map

> **本表覆盖本阶段全部 13 个计划 / 41 个任务（05-01-T1 … 05-13-T4）** —— 2026-12-03 Nyquist 审计逐计划解析 `05-0N-PLAN.md` 的 `<task>` 块，取每条任务的 `<automated>` 命令与 `<fails_when>` 判据，并**逐条实跑复核**。
> **审计前本表只有 17 行**（只覆盖 05-09…05-13），05-01…05-08 的 24 个任务没有落点 —— 那是覆盖缺口，不是「那些任务不需要验证」。本轮已补齐。
> 下方「命令与实测结果」表是**本轮可直接复用的、已实跑验证过**的命令与期望值 —— 规划与执行都应从这里取命令，不要重新发明。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-01-T1 | 05-01 | 1 | VLD-01 | T-5-01 | 查表用 Set 快照而非 `Object.hasOwn`（仓库 tsconfig lib 只到 es2015/es2017.object）；查不到就查不到，从不抛错 | unit | `node tests/animation-registry.test.cjs` ⇒ 2007/2007 checks passed | ✅ | ✅ green |
| 05-01-T2 | 05-01 | 1 | VLD-01 | T-5-01 | 纯函数校验层只依赖 registry + 自写轻量 XML 扫描器；不引 engine、不引第三方、不解析 DTD/外部实体 | integration | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` ⇒ exit 0 | ✅ | ✅ green |
| 05-01-T3 | 05-01 | 1 | VLD-01 | T-5-02 | 七条规则逐条可单独变红（注入一个违规项 ⇒ 目标规则 fail、其余六条仍 pass）；畸形 XML 不抛错 | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-02-T1 | 05-02 | 2 | VLD-01 | T-5-21 | 公开类型双写：`src/core-interfaces.ts` 与 `types/index.d.ts` 逐字一致 | integration | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` ⇒ exit 0 | ✅ | ✅ green |
| 05-02-T2 | 05-02 | 2 | VLD-01 | T-5-03 | 写盘闸门默认开启，唯一关闭途径是 `pptx.options.validateAnimations=false` | integration | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` ⇒ exit 0 | ✅ | ✅ green |
| 05-02-T3 | 05-02 | 2 | VLD-01 | T-5-03 | 公开入口（`slide.validateAnimations()` / `pptx.validateAnimations()`）实现 + 闸门行为回归用例 | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-03-T1 | 05-03 | 3 | VLD-01 | T-5-05 | 真实语料入库：42 份整页 XML + 42 份行为片段逐字节拷贝，份数与字节自校验，源缺失即非零退出 | integration | `node -e <42 份 slide + 42 份 fragment 份数闸门>` ⇒ slides=42 fragments=42 | ✅ | ✅ green |
| 05-03-T2 | 05-03 | 3 | VLD-01 | T-5-06 | 42 页 + 42 片段逐页自检全绿（规则 2/6/7 记 N/A，不误判） | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-03-T3 | 05-03 | 3 | VLD-01 | T-5-02 | R1–R7 每条一个必然违规的注入反例，其余规则仍 pass（规则层非空洞） | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-04-T1 | 05-04 | 3 | VLD-02 | T-5-08 | COM harness 一律用 `spawnSync` 的参数数组调 powershell，JSON 只走 stdout、诊断走 stderr | integration | `powershell.exe -NoProfile -ExecutionPolicy Bypass -File scripts/com-verify.ps1 -PptxPath demos/node/PptxGenJS_Animation_Demo.pptx` ⇒ exit 0，stdout 单个 JSON | ✅ | ✅ green |
| 05-04-T2 | 05-04 | 3 | VLD-02 | T-5-09 | `expected.json` 由夹具生成器同源产出（不是手写快照）；临时文件放 `os.tmpdir()` 随机名子目录 | integration | `node -e <expected.json 结构闸门>` ⇒ OK pages=14 effects=16 | ✅ | ✅ green |
| 05-04-T3 | 05-04 | 3 | VLD-02 | T-5-10 | COM 编排回归 + 负向用例（坏 deck 被拒）+ 运行结束无残留 POWERPNT.EXE | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ 186 条断言 / 0 失败（**串行跑**） | ✅ | ✅ green |
| 05-05-T1 | 05-05 | 4 | VLD-03 | T-5-14 | 退场族 fill 极性只经 derive→generate 链产出，`--check` 字节幂等 | integration | `npm run gen:animations:check` ⇒ exit 0，103 模板断言 entr=56/emph=22/exit=24/path=1 | ✅ | ✅ green |
| 05-05-T2 | 05-05 | 4 | VLD-03 | T-5-17 | 库完整性 + 三种触发结构 + 编号唯一性回归（46 项检查） | integration | `node tests/animation-regression.test.cjs` ⇒ 61 checks / 0 失败 | ✅ | ✅ green |
| 05-05-T3 | 05-05 | 4 | VLD-03 | T-5-17 | 回归非空洞：少一条模板 / 触发结构写错 / 编号重复 ⇒ 必须变红 | integration | `node tests/run-all.cjs` ⇒ 17 files / 0 failed | ✅ | ✅ green |
| 05-06-T1 | 05-06 | 5 | VLD-01 | T-5-13 | demo 生成后自动跑一次 `pptx.validateAnimations()`，基线不符即 `DEMO-BASELINE-FAIL` 非零退出 | integration | `node demos/node/demo_animation.js <仓外临时路径>` ⇒ 108 页 / 111 效果 / 0 条规则未通过 | ✅ | ✅ green |
| 05-06-T2 | 05-06 | 5 | VLD-02 | T-5-18 | 模板改动后真实 PowerPoint 复测，基线未漂移 | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ 186 条断言 / 0 失败（**串行跑**） | ✅ | ✅ green |
| 05-06-T3 | 05-06 | 5 | VLD-01/02/03 | T-5-12 | 口径收口回写：03/04 的 CONTEXT+VERIFICATION、ROADMAP、PROJECT.md 换成实测口径 | other | `node -e <closeout 文档闸门>` ⇒ ⚠️ **原闸门已过时**（见本表下方「05-06-T3 的闸门已被 05-13 取代」） | ✅ | ⚠️ **superseded**（实质口径已由 05-13 闸门覆盖并全绿） |
| 05-07-T1 | 05-07 | 6 | VLD-01 | T-5-16 | 库内 grpId / bldLst 缺口只走唯一真相源生成器链路修复，不手改 `src/animations/*.ts` | integration | `npm run gen:animations:check` ⇒ exit 0 | ✅ | ✅ green |
| 05-07-T2 | 05-07 | 6 | VLD-01/03 | T-5-17 | 库级写盘闸门回归断言（103 条模板逐条过闸门）+ 注入式反例 | integration | `node tests/animation-regression.test.cjs` ⇒ 61 checks / 0 失败 | ✅ | ✅ green |
| 05-07-T3 | 05-07 | 6 | VLD-03 | T-5-18 | 真机复测基线未漂移（输出形态变了必须过真实 PowerPoint） | integration | `npm test` ⇒ 17 files / 0 failed | ✅ | ✅ green |
| 05-08-T1 | 05-08 | 7 | VLD-01 | T-5-40 | 闭合 G-2：ROADMAP 的 Phase 3 清单行勾选完成并补日期 | other | `git diff --numstat .planning/ROADMAP.md` + `grep -n <Phase 3: XML> .planning/ROADMAP.md` ⇒ 清单行 L25 已勾选 | ✅ | ✅ green |
| 05-08-T2 | 05-08 | 7 | VLD-01 | T-5-19 | WR-01 + WR-02：写盘错误前缀统一 + 公开校验入口不再抛引擎异常 | unit | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-08-T3 | 05-08 | 7 | VLD-01 | T-5-20/21 | WR-03：册级汇总显式标「已跳过」+ 类型双写同步 + 三条契约回归 | integration | `npm test` ⇒ 17 files / 0 failed | ✅ | ✅ green |
| 05-09-T1 | 05-09 | 8 | VLD-03 | T-5-45 | 单一真相源：demo 与 CJS 测试都读共享基线模块 | integration | `node demos/node/demo_animation.js <路径>` ⇒ 页数 / 效果总数与共享常量相等（108 / 111） | ✅ | ✅ green |
| 05-09-T2 | 05-09 | 8 | VLD-01 | T-5-45 | 按模板能力取时长：零链模板给 1ms、其余 500ms | unit | `node tests/animation-validation.test.cjs`（零链断言落在此文件）⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-09-T3 | 05-09 | 8 | VLD-01 | T-5-24 | fail fast：失败注入时不写产物、非零退出 | integration | `node tests/animation-phase05-audit.test.cjs`（组 4 demo 段）⇒ 53 项 / 0 失败 | ✅ | ✅ green |
| 05-10-T1 | 05-10 | 9 | VLD-01 | T-5-25 | 摘除 `ANIMATION_VALIDATION_PHASE05` 门控 | integration | `node tests/animation-phase05-audit.test.cjs` ⇒ 53 项 / 0 失败 | ✅ | ✅ green |
| 05-10-T2 | 05-10 | 9 | VLD-01 | T-5-25 | 摘除 `ANIMATION_VALIDATION_CORPUS` 门控 | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-10-T3 | 05-10 | 9 | VLD-03 | T-5-12 | 零链回归断言落 `tests/animation-validation.test.cjs`；R7 注释的作废数字刷新 | unit | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-11-T1 | 05-11 | 10 | VLD-01 | T-5-29/43 | WR-01：非动画渲染失败不再被改写成「动画时序渲染失败」 | unit | `node -e <错误分流探针>` ⇒ OK 非动画错误不带动画文案；动画失败保留前缀/页码/文案/原因 | ✅ | ✅ green |
| 05-11-T2 | 05-11 | 10 | VLD-01 | T-5-30 | WR-02：关闸门时渲染失败如实判 ok=false | unit | `node tests/animation-validation.test.cjs`（场景八第 10–13 条）⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-11-T3 | 05-11 | 10 | VLD-03 | T-5-31 | WR-03：注释与当前口径一致 + 方向面退役被三条断言钉住 | unit | `node tests/animation-validation.test.cjs`（场景八第 14 条）⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-12-T1 | 05-12 | 11 | VLD-02 | T-5-33/44 | D5-16：族判定改读产物 XML 的 `presetClass`（数值区间启发式整条退役） | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ 186 条断言 / 0 失败（**串行跑**） | ✅ | ✅ green |
| 05-12-T2 | 05-12 | 11 | VLD-02 | T-5-34/35 | D5-15：accel/decel 期望值按 COM 实测重生 + caliberNotes 标注机器不可验证 | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ 186 条断言 / 0 失败（**串行跑**） | ✅ | ✅ green |
| 05-12-T3 | 05-12 | 11 | VLD-02 | T-5-36 | D5-14：`--full` 基线改读共享常量，triggerType 分布由 XML 与 COM 两侧统计比对 | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` ⇒ 192 条断言 / 0 失败（**串行跑**） | ✅ | ✅ green |
| 05-12-T4 | 05-12 | 11 | VLD-01/02/03 | T-5-37/42 | 回归兜底：全量套件 + tsc + 生成器 `--check` + COM 门控语义不变 | integration | `node tests/run-all.cjs` ⇒ 17 files / 0 failed；`npm run gen:animations:check` ⇒ exit 0 | ✅ | ✅ green |
| 05-13-T1 | 05-13 | 12 | VLD-03 | T-5-38 | 四份活规划文档的库容与 demo 基线刷成当前事实 | other | `node -e <两条 grep 闸门>` ⇒ OK no stale 168 / OK no stale demo baseline asserted as current | ✅ | ✅ green |
| 05-13-T2 | 05-13 | 12 | VLD-01/02 | T-5-39 | Phase 3 的 9 项 pending 逐条重判 + 人工 UAT 登记 | other | `node -e <两条结构闸门>` ⇒ OK 9 items re-judged: 0 pending, 2 retired / OK 6 manual UAT items each carry 3 numbered steps | ✅ | ✅ green |
| 05-13-T3 | 05-13 | 12 | VLD-01/02/03 | T-5-41 | Phase 5 四份文档基线刷新（本表所在文件） | other | `node -e <标记闸门>` ⇒ 4 份文档各带本轮标记 | ✅ | ✅ green |
| 05-13-T4 | 05-13 | 12 | VLD-01/02/03 | T-5-42 | 全量回归 + 文档回写自检 + 覆盖审计 | integration | `node tests/run-all.cjs` ⇒ 17 files / 0 failed | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

### 覆盖统计（本轮审计结论）

| 维度 | 覆盖 | 说明 |
|------|------|------|
| **计划** | **13 / 13** | 05-01 … 05-13，每个计划的每个任务都有一行 |
| **任务** | **41 / 41** | 3+3+3+3+3+3+3+3+3+3+3+4+4 = 41 行，无占位行、无未回填的占位单元格 |
| **需求** | **3 / 3** | VLD-01 / VLD-02 / VLD-03 全部有自动化验证落点 |
| **自动化率** | **41 / 41 = 100%** | 每个任务都有至少一条 `<automated>` 闸门，没有「只能人工」的任务 |
| **人工项** | **6 条** | 全部登记在下方 Manual-Only Verifications，各带 1)/2)/3) 编号步骤 |
| **Wave 0** | **0 项** | 现有基础设施已覆盖全部需求 |

### 05-06-T3 的闸门已被 05-13 取代（本轮唯一的 ⚠️ 行 —— 不是缺口）

05-06-T3 的 `<automated>` 是一条 **2026-11-19 一次性的 closeout 文档闸门**，它断言的是**当时的文件形状**：

- `03-VERIFICATION.md` / `04-VERIFICATION.md` / `04-CONTEXT.md` 里各有一个**名为「Phase 5 实测修订」的小节**；
- `ROADMAP.md` 的 **Progress 表**里 `| 3. … | In Progress |` 那一行**不是** `In Progress`（当时要求它已被勾成 Complete）。

本轮实跑该闸门 **exit 1**，报 5 项：`MISSING 03-VERIFICATION.md::Phase 5 实测修订`、`MISSING 03-VERIFICATION.md::留 UAT`、`MISSING 04-CONTEXT.md::Phase 5 实测修订`、`MISSING 04-VERIFICATION.md::Phase 5 实测修订`、`ROADMAP::phase3-in-progress`。

**逐条查证后确认：这 5 项全部是「上游文档在 05-06 之后又改过版、闸门没跟着改」，不是本阶段的行为回归。**

| 闸门要求 | 现状 | 责任方与时间 |
|---------|------|-------------|
| `03-CONTEXT.md` 有「Phase 5 实测修订」小节 | ✅ 仍在（L223） | 05-06 写入，**未被动过** |
| `03-CONTEXT.md` 有「留 UAT」 | ✅ 仍在（L246 / L249） | 同上 |
| `03-VERIFICATION.md` 有「Phase 5 实测修订」小节 | ❌ 小节标题已换成 **「已由 Phase 5（2026-12-02 第二轮）实测修订：新口径是 —— …」**（L102） | **05-13 改写**（commit `ec7ac37a`）—— 口径**更严更全**，不是删掉 |
| `04-CONTEXT.md` 有「Phase 5 实测修订」小节 | ❌ 换成 **「过期文档清理（2026-12-01 决定）」**（L165） | **Phase 4 复验轮改写**（commit `16462da2`，2026-12-01）—— 04-CONTEXT 的 grpId/bldLst 口径仍在 D-24（L61 / L64） |
| `04-VERIFICATION.md` 有「Phase 5 实测修订」小节 | ❌ 换成 **「已由 Phase 5（2026-12-02 第二轮）实测修订：新口径是 —— …」**（L38） | **05-13 改写** |
| `ROADMAP.md` Progress 表 `| 3. … | In Progress |` 不是 In Progress | ❌ 仍是 `In Progress`（L204） | **Phase 3 于 2026-12-02 重规划为 6 个计划**（05-13 自己的 SUMMARY 记着「Phase 3 按 104 页 WPS 语料重建口径重规划为 6 个计划」）；ROADMAP **清单行**（L25）已勾成 `- [x] … (completed 2026-11-30)` |

**本轮以「等价实质闸门」重判，结论全绿**：

```bash
node -e <实质口径闸门>
# ⇒ OK substance: 03/04 closeout markers present, Phase 3 checklist row checked,
#   Phase 3 progress row In Progress (re-planned 2026-12-02, 6 plans)
```

即：05-06-T3 想守住的**实质**（03/04 文档带 Phase 5 口径修订 + 人工 UAT 有归属 + Phase 3 在 ROADMAP 清单行勾成完成）**全部仍然成立**，且被 **05-13-T1/T2/T3 的三条闸门以更严的形式覆盖**（两条 grep 闸门 0 未豁免命中 + 9 项 UAT 重判 + 6 条人工 UAT 结构闸门，全绿）。

**处置**：本行记 ⚠️ superseded（闸门过时），**不是** ❌ red（行为回归），**不构成 Nyquist 缺口**。旧闸门的文本留在 05-06-PLAN.md 里不动（历史归档口径，见 D5-02 / T-5-40）。

### 本轮可直接复用的验证命令（**2026-12-03 实跑基线** —— 本表的每个期望值都取自当次实跑输出，不是抄旧数）

| # | 命令 | 现状 exit | 现状输出（2026-12-03 实测） | 本轮目标 |
|---|---|---|---|---|
| 1 | `node tests/run-all.cjs` | 0 | `17 files / 0 failed` | 绿（**已是终态**：门控已摘除，断言总数不再变化） |
| 2 | `node tests/animation-validation.test.cjs` | 0 | `合计 837 项检查，失败 0 项。` | 绿（语料段已进常态，不再 SKIP） |
| 3 | ~~`ANIMATION_VALIDATION_CORPUS=1 node tests/animation-validation.test.cjs`~~ | — | **门控已从代码里彻底删除**（05-10）；该段恒在常态里跑 | 无需再跑带门控的形态 —— 常态跑即等价 |
| 4 | `node tests/animation-regression.test.cjs` | 0 | `ALL ANIMATION REGRESSION TESTS PASS (61 checks)` | 绿（含零链断言，D5-12） |
| 5 | `node tests/animation-phase05-audit.test.cjs` | 0 | `合计 53 项检查，失败 0 项。`（组 1 / 组 2 之二 / 组 4 已进常态，不再 SKIP） | 绿 |
| 6 | ~~`ANIMATION_VALIDATION_PHASE05=1 node tests/animation-phase05-audit.test.cjs`~~ | — | **门控已从代码里彻底删除**（05-10）；组 4 的 demo 基线改读共享常量模块 | 无需再跑带门控的形态 —— 常态跑即等价 |
| 7 | `node tests/com-animation.test.cjs` | 0 | `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1 —— ……` | 保持 SKIPPED 语义（无 Office 的机器不挂） |
| 8 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | 0 | `=== com-animation：186 条断言，0 条失败 ===` + `PASS  PowerPoint 实测与期望一致（COM 口径）` | 绿（族判定读 XML presetClass、accel/decel 期望值按实测重生）**—— 必须串行跑** |
| 9 | `node scripts/gen-animation-templates.cjs --check` | 0 | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` + `OK: --check wrote nothing (SHA-256 content hashes unchanged)` + registry 导出面 7 符号 + publish 面 `[dist, types]` | 绿（模板本体本轮不改） |
| 10 | `npm run gen:animations:check` | 0 | 与 #9 相同 | 绿 |
| 11 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 0 | 无输出（干净） | 绿 |
| 12 | `node demos/node/demo_animation.js <仓外临时路径>` | 0 | 「共 108 页，0 条规则未通过，共 111 个动画效果」+ `页数：108（基线 5 + 103 = 108）` + `效果总数：111（基线 103 + 8 = 111）` | 绿（按能力取 duration：零链给 1ms；fail fast ⇒ 失败时**不写产物**） |
| 12b | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | 0 | `=== com-animation：192 条断言，0 条失败 ===`；`full：总页数: got 108 expected 108` / `full：总效果数: got 111 expected 111` / `full：triggerType 分布（XML 与 COM 两侧统计一致）: got {"click":109,"with":2,"after":0}` | 绿（D5-14：`--full` 的页数 / 效果数读共享基线模块、triggerType 分布改由产物 XML 与 COM 两侧统计比对）**—— 必须串行跑** |
| 13 | `npm run test:com` | 0 | `SKIPPED` ⇒ 默认什么都不验 | 语义不变 |
| 14 | `node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` | 1 | `58 problems (17 errors, 41 warnings)`（registry.ts 单跑 = 13 problems / 10 errors / 3 warnings；gen-xml.ts + slide.ts = 45 problems / 7 errors / 38 warnings） | **本轮不修**（D5-18 明确排除；`Object.hasOwn` 一族与仓库 tsconfig 的 `lib` 冲突，属架构级决定） |

> **规划提示（已兑现）**：D5-13 之后的断言总数**已经**上升到位 —— 审计 31 → **53** 项、验证 209 → **837** 项、COM 175 → **186** 条断言、COM --full → **192** 条断言。**门控已从代码里彻底删除**（`ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 两个环境变量在 05-10 被摘掉），所以表里的 #3 / #6 两条带门控的形态**不再存在**；**本表的值是当前终态，后续只有代码改动才会让它们变** —— 变了就重取，不要抄旧数。
>
> **基线来源（单一真相源）：** 库容取 `scripts/gen-animation-templates.cjs` 导出的 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES`；demo 的页数 / 效果总数取共享基线模块 `demos/node/demo_animation_baseline.cjs`（`EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`）。**任何文档里写的 demo 基线数字都必须注明来自这个模块**（D5-03），不是抄来的数。

---

## Wave 0 Requirements

- [ ] 无 —— 现有基础设施（plain Node `.cjs` + `tests/run-all.cjs` 自动发现）已覆盖本阶段全部需求

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

> 本阶段**只登记 + 给步骤，不做**（D5-17）。每一项都要能落到人工 UAT 清单。

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| accel / decel 节奏观感（cBhvr 层曲线） | VLD-02 | COM 只读得出**效果级** cTn 上的曲线；cBhvr 层的曲线读回来恒为 0 —— 机器不可验证（D5-15；期望值已按实测重生，但**读数与观感是两件事**） | 1) `node demos/node/demo_animation.js <仓外临时路径>/demo.pptx` 生成 demo deck（**108 页 / 111 效果**，页数与效果总数读共享基线模块 `demos/node/demo_animation_baseline.cjs`）；2) 在 PowerPoint 里打开该文件 → 选一个带 `accel` / `decel` 的效果 → 打开「动画窗格 → 效果选项 → 加速 / 减速」；3) 看该效果是不是**先慢后快 / 先快后慢**地起停而不是匀速 —— 判通过的标准是：加速项明显渐快、减速项明显渐慢，且没有「忽快忽慢」的跳变 |
| WPS / Impress 兼容性 | VLD-02 | 本机只有 Microsoft PowerPoint 15.0（`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`），无 WPS / Impress ⇒ 本机不可验证 | 1) 备好同一份 demo deck（`node demos/node/demo_animation.js <路径>` 生成，或从 PowerPoint 侧另存一份）；2) 在装有 WPS / Impress 的机器上打开该文件 → 逐页放映 → 观察有无「修复文档」提示或动画丢失；3) 判通过的标准是：打开时**不提示修复**、放映时动画按预期触发、退场动画播完才消失 |
| 放映级播放观感（点 F5 能播） | VLD-02 | harness 刻意不放映（不调 `SlideShowSettings.Run()`），避免占用交互与焦点 ⇒ 放映级行为不放映、机器不可验证 | 1) `node demos/node/demo_animation.js <仓外临时路径>/demo.pptx` 生成 demo deck（108 页 / 111 效果）；2) 在 PowerPoint 里打开该文件 → 按 F5 从头放映 → 逐页点播到底；3) 判通过的标准是：每一页都能被单击推进到下一页、每个动画都能被看到、播完一页后不卡住也不跳回开头 |
| 退场终态可见性（动完才消失） | VLD-01 | 结构已自动化（`hidden@chainEnd-1`，`tests/animation-exit-visibility.test.cjs` 的 EXIT-03 / EXIT-04 / EXIT-06），但「观感」需人眼 | 1) 用同一份 demo deck（`node demos/node/demo_animation.js <路径>` 生成；退场族效果在第 6 页起）；2) 在 PowerPoint 里放映 → 逐个触发退场效果；3) 判通过的标准是：动画播放期间形状**始终可见**、播完后才消失（不是一开始就消失、也不是播一半就没了） |
| 行为级 `autoRev` 真实倒放 | VLD-01 | COM 读不回 `autoRev`（与 D5-15 的 cBhvr 层曲线同类限制）⇒ 机器不可验证 | 1) 造一页只加一个效果：`slide.addAnimation(<元素 id>, { effect: 'entrance_fade', duration: 1000, autoReverse: true })` 后写盘，其余页留空；2) 在 PowerPoint 里打开该文件 → 放映这一页 → 看该效果的完整播放过程；3) 判通过的标准是：效果**正放一遍后自动倒放一遍**（共两趟），而不是只正放一趟就停 |
| 强调族段落构建观感 | VLD-01 | 库内模板带 `grpId="__GRPID__"` ⇒ 产出 `<p:bldP animBg="1"/>`，与真实语料（42 页 / 0 条 bldP）形态不同 ⇒ 观感需人眼 | 1) 用同一份 demo deck（`node demos/node/demo_animation.js <路径>` 生成；强调族效果在退场类之前）；2) 在 PowerPoint 里放映 → 逐个触发强调效果；3) 判通过的标准是：文本**按段落逐段构建**出现、观感可接受（不是整段一次出现、也不是乱序逐段） |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies —— **41 / 41 任务有自动化闸门**（本轮逐计划解析 + 实跑复核）
- [x] Sampling continuity: no 3 consecutive tasks without automated verify —— **连续 0 个缺口**
- [x] Wave 0 covers all MISSING references（Wave 0 = 无）
- [x] No watch-mode flags
- [x] Feedback latency < 30 s（COM 串行约 4 min，是唯一超项，且它只覆盖 3 个任务）
- [x] **每个解除门控的段，在门控「开」与「关」两种状态下都绿**（本轮的核心防假绿要求）—— 门控已从代码里删除，等价判据「该段计入常态断言数」成立：审计 31 → 53、验证 209 → 837
- [x] **COM 套件串行实跑**（本轮新增的防假绿要求）—— 并发跑会让 `probeCom()` 误判「COM 不可用」并静默 SKIP + exit 0；186 / 192 两条断言数均取自串行实跑
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-12-03（`/gsd-validate-phase 05` 实跑复核：13 计划 / 41 任务 / 3 需求全覆盖，无 MISSING 缺口；唯一一条 ⚠️ 是 05-06-T3 的一次性 closeout 闸门被 05-13 取代，已用等价实质闸门重判为全绿）

## Validation Audit 2026-12-03

| Metric | Count |
|---|---|
| Gaps found | 24 |
| Resolved | 24 |
| Escalated | 1 |

> **这 24 个 gap 是什么**：审计前 Per-Task Verification Map 只有 17 行，只覆盖 05-09…05-13 五个计划；**05-01…05-08 的 24 个任务在表里没有任何落点** —— 它们的 `<automated>` 闸门都存在且实跑全绿，但没有被登记进验证策略，所以「有验证」这件事在文档上不可查。本轮逐计划解析 `05-0N-PLAN.md` 的 `<task>` 块、取出每条任务的 `<automated>` 命令与 `<fails_when>` 判据、逐条实跑复核，补齐为 **41 行全覆盖**。
>
> **这 1 个 escalation 是什么**：05-06-T3 的一次性 closeout 文档闸门（见上方「05-06-T3 的闸门已被 05-13 取代」）—— 它断言的是 2026-11-19 当时的文档形状，上游文档在 05-06 之后改过版，闸门没跟着改，故 exit 1。已用等价实质闸门重判为全绿，并被 05-13-T1/T2/T3 的三条更严的闸门覆盖。**不是行为回归，不构成 Nyquist 缺口。**
