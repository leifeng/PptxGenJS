---
phase: "05"
slug: "powerpoint"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: draft
nyquist_compliant: false
wave_0_complete: false
created: "2026-11-19"
updated: "2026-12-03"
---

# Phase 05 — Validation Strategy（2026-12-02 刷新版）

> Per-phase validation contract for feedback sampling during execution.
> Seeded by `/gsd-plan-phase` from the REFRESHED `05-RESEARCH.md` § Validation Architecture (L0–L6).
> **本文件整体覆盖旧版**：旧版建立在 2026-11-19 的 168 模板 / 782 项 / 52 项 / 58 项 / 206 断言基线上，**该基线已作废**。现行口径见下。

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
| **Measured baseline（2026-12-03 实跑）** | `node tests/run-all.cjs` → **17 files / 0 failed**；**这次是真的绿** —— 门控已摘除（05-10），审计 53/53、验证 837/837、COM 186/186、demo exit 0 全部转常态，不再有「门控后的假象」 |
| **Estimated runtime** | 快速跑约 2 s；`node tests/run-all.cjs` 约 30 s；审计文件约 18 s；COM 套件约 4 min |

---

## Sampling Rate

- **After every task commit:** Run that task's `<automated>` command from the Per-Task Verification Map (fallback: `node tests/run-all.cjs`)
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green **AND every lifted gate must be green with its gate ON** — a green default run is not sufficient evidence this round. **本轮加强：** 绿色默认跑**不足以作证** —— 每个解除门控的段（审计组 1 / 组 2 之二 / 组 4、42 页语料段）在**门控开与关两种状态下都要绿**；门控已从代码里彻底删除，所以现在的等价判据是「该段在常态全量跑里也计入断言数」（审计 31 → 53 项、验证 209 → 837 项），不是「跑出一个 SKIP 也算过」。
- **Max feedback latency:** 逐任务快速命令 ≈ 2–20 s（全量套件约 30 s；COM 约 4 min）

---

## Per-Task Verification Map

> **本表的 Task ID 列已按 05-09…05-13 五个计划逐条回填（2026-12-03）。**
> 下方「命令与实测结果」表是**本轮可直接复用的、已实跑验证过**的命令与期望值 —— 规划与执行都应从这里取命令，不要重新发明。

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 05-09-T1 | 05-09 | 8 | VLD-03 | T-5-45 | 单一真相源：demo 与 CJS 测试都读共享基线模块 | integration | `node demos/node/demo_animation.js <路径>` ⇒ 页数 / 效果总数与共享常量相等 | ✅ | ✅ green |
| 05-09-T2 | 05-09 | 8 | VLD-01 | T-5-45 | 按模板能力取时长：零链模板给 1ms、其余 500ms | unit | `node tests/animation-validation.test.cjs`（零链断言落在此文件） | ✅ | ✅ green |
| 05-09-T3 | 05-09 | 8 | VLD-01 | T-5-45 | fail fast：失败注入时不写产物、非零退出 | integration | `node tests/animation-phase05-audit.test.cjs`（组 4 demo 段） | ✅ | ✅ green |
| 05-10-T1 | 05-10 | 9 | VLD-01 | T-5-13 | 摘除 `ANIMATION_VALIDATION_PHASE05` 门控 | integration | `node tests/animation-phase05-audit.test.cjs` ⇒ 53 项 / 0 失败 | ✅ | ✅ green |
| 05-10-T2 | 05-10 | 9 | VLD-01 | T-5-13 | 摘除 `ANIMATION_VALIDATION_CORPUS` 门控 | integration | `node tests/animation-validation.test.cjs` ⇒ 837 项 / 0 失败 | ✅ | ✅ green |
| 05-10-T3 | 05-10 | 9 | VLD-03 | T-5-12 | 零链回归断言落 `tests/animation-validation.test.cjs` | unit | `node tests/animation-validation.test.cjs` | ✅ | ✅ green |
| 05-11-T1 | 05-11 | 10 | VLD-01 | T-5-38 | WR-01：非动画渲染失败不再被改写成「动画时序渲染失败」 | unit | `node tests/animation-validation.test.cjs`（场景八第 8/9 条） | ✅ | ✅ green |
| 05-11-T2 | 05-11 | 10 | VLD-01 | T-5-38 | WR-02：关闸门时渲染失败如实判 ok=false | unit | `node tests/animation-validation.test.cjs`（场景八第 10–13 条） | ✅ | ✅ green |
| 05-11-T3 | 05-11 | 10 | VLD-03 | T-5-38 | WR-03：注释与当前口径一致 + 退役断言 | unit | `node tests/animation-validation.test.cjs`（场景八第 14 条） | ✅ | ✅ green |
| 05-12-T1 | 05-12 | 11 | VLD-02 | T-5-41 | D5-16：族判定改读产物 XML 的 `presetClass` | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | ✅ | ✅ green（186 条断言 / 0 失败） |
| 05-12-T2 | 05-12 | 11 | VLD-02 | T-5-41 | D5-15：accel/decel 期望值按 COM 实测重生 | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | ✅ | ✅ green |
| 05-12-T3 | 05-12 | 11 | VLD-02 | T-5-41 | D5-14：`--full` 基线改读共享常量 | integration | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | ✅ | ✅ green |
| 05-12-T4 | 05-12 | 11 | VLD-01/02/03 | T-5-42 | 回归兜底：全量套件 + tsc + 生成器 `--check` | integration | `node tests/run-all.cjs` ⇒ 17 files / 0 failed | ✅ | ✅ green |
| 05-13-T1 | 05-13 | 12 | VLD-03 | T-5-38 | 四份活规划文档的库容与 demo 基线刷成当前事实 | other | `node -e "<两条 grep 闸门>"` ⇒ 0 未豁免命中 | ✅ | ✅ green |
| 05-13-T2 | 05-13 | 12 | VLD-01/02 | T-5-39 | Phase 3 的 9 项 pending 逐条重判 + 人工 UAT 登记 | other | `node -e "<两条结构闸门>"` ⇒ 0 pending / 2 retired / 6 条各带 3 步 | ✅ | ✅ green |
| 05-13-T3 | 05-13 | 12 | VLD-01/02/03 | T-5-41 | Phase 5 四份文档基线刷新（本表所在文件） | other | `node -e "<标记闸门>"` ⇒ 4 份文档各带本轮标记 | ✅ | ✅ green |
| 05-13-T4 | 05-13 | 12 | VLD-01/02/03 | T-5-42 | 全量回归 + 文档回写自检 + 覆盖审计 | integration | `node tests/run-all.cjs` ⇒ 17 files / 0 failed | ✅ | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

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
| 8 | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | 0 | `=== com-animation：186 条断言，0 条失败 ===` + `PASS  PowerPoint 实测与期望一致（COM 口径）` | 绿（族判定读 XML presetClass、accel/decel 期望值按实测重生） |
| 9 | `node scripts/gen-animation-templates.cjs --check` | 0 | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` + `OK: --check wrote nothing (SHA-256 content hashes unchanged)` + registry 导出面 7 符号 + publish 面 `[dist, types]` | 绿（模板本体本轮不改） |
| 10 | `npm run gen:animations:check` | 0 | 与 #9 相同 | 绿 |
| 11 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 0 | 无输出（干净） | 绿 |
| 12 | `node demos/node/demo_animation.js <仓外临时路径>` | 0 | 「共 108 页，0 条规则未通过，共 111 个动画效果」+ `页数：108（基线 5 + 103 = 108）` + `效果总数：111（基线 103 + 8 = 111）` | 绿（按能力取 duration：零链给 1ms；fail fast ⇒ 失败时**不写产物**） |
| 12b | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | 0 | `=== com-animation：192 条断言，0 条失败 ===`；`full：总页数: got 108 expected 108` / `full：总效果数: got 111 expected 111` / `full：triggerType 分布（XML 与 COM 两侧统计一致）: got {"click":109,"with":2,"after":0}` | 绿（D5-14：`--full` 的页数 / 效果数读共享基线模块、triggerType 分布改由产物 XML 与 COM 两侧统计比对） |
| 13 | `npm run test:com` | 0 | `SKIPPED` ⇒ 默认什么都不验 | 语义不变 |
| 14 | `node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` | 1 | `58 problems (17 errors, 41 warnings)`（registry.ts 单跑 = 13 problems / 10 errors / 3 warnings；gen-xml.ts + slide.ts = 45 problems / 7 errors / 38 warnings） | **本轮不修**（D5-18 明确排除；`Object.hasOwn` 一族与仓库 tsconfig 的 `lib` 冲突，属架构级决定） |

> **规划提示（已兑现）**：D5-13 之后的断言总数**已经**上升到位 —— 审计 31 → **53** 项、验证 209 → **837** 项、COM 175 → **186** 条断言。**门控已从代码里彻底删除**（`ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 两个环境变量在 05-10 被摘掉），所以表里的 #3 / #6 两条带门控的形态**不再存在**；**本表的值是当前终态，后续只有代码改动才会让它们变** —— 变了就重取，不要抄旧数。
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

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references（Wave 0 = 无）
- [ ] No watch-mode flags
- [ ] Feedback latency < 30 s
- [ ] **每个解除门控的段，在门控「开」与「关」两种状态下都绿**（本轮的核心防假绿要求）
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
