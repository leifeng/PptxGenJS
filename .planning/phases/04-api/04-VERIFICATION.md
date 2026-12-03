---
phase: 04-api
verified: 2026-12-01T15:45:00Z
status: passed
score: 27/27 truths verified
behavior_unverified: 0
requirements_covered: 4/4 (GEN-03, PRM-02, PRM-03, PRM-04)
prohibitions_flagged: 8
human_verification_items: 11
covered_files:
  - .planning/PROJECT.md
  - .planning/phases/04-api/04-01-PLAN.md
  - .planning/phases/04-api/04-01-SUMMARY.md
  - .planning/phases/04-api/04-02-PLAN.md
  - .planning/phases/04-api/04-02-SUMMARY.md
  - .planning/phases/04-api/04-03-PLAN.md
  - .planning/phases/04-api/04-03-SUMMARY.md
  - .planning/phases/04-api/04-04-PLAN.md
  - .planning/phases/04-api/04-04-SUMMARY.md
  - scripts/assert-animation-templates.cjs
  - scripts/assert-registry-contract.cjs
  - src/animations/engine.ts
  - src/animations/registry.ts
  - src/core-interfaces.ts
  - src/gen-xml.ts
  - src/slide.ts
  - tests/animation-api.test.cjs
  - tests/animation-extended.test.cjs
  - tests/animation-params.test.cjs
  - tests/animation-registry.test.cjs
  - tests/animation-templates.test.cjs
  - types/index.d.ts
covered_digest: "v4:sha256:3f3a4070817991e71b0d25629ac32841bcaf39f34e1ffa9fb160d30219fa6269"
---

# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 Verification Report

> **已由 Phase 5（2026-12-02 第二轮）实测修订：新口径是 —— accel / decel 的读回限制是「**COM 只读得出效果级 cTn 上的曲线；cBhvr 层的曲线读回恒为 0**」，这是 COM 的**读回限制**而非引擎缺陷（引擎落层与真实 PowerPoint 语料逐条一致）；期望值已按实测重生（行为级 cBhvr 层读回 0、效果级 `path_right` 读回 0.5），读不回来的项标**机器不可验证**并转人工 UAT（D5-15）。族判定已改为**读产物 XML 的 `presetClass`**（`EffectType` 数值区间启发式整条退役，D5-16）。另：方向面与 `type` 透传已退役、库容为 103 条模板 / 103 个实例键。本报告按首轮口径写的「206 断言 / 122 页 / 134 效果」等数字**已作废**，保留原文作历史脉络。**依据：** `.planning/phases/05-powerpoint/05-RESEARCH.md` §6 / §8 与 `05-VALIDATION.md`（2026-12-03 实跑基线）。本报告 27/27 truths 的结论本身未改。

**Phase Goal:** 开发者用 `slide.addAnimation(elementId, config)` 声明动画，库把配置里的每项细节渲染出来，并随幻灯片写进最终 `.pptx`。
**Verified:** 2026-12-01T23:45+08:00（HEAD `d39e4196`，分支 `feat/wps-corpus-animation-library`）
**Status:** human_needed —— 代码面无缺口（27/27 truths 全部按真实代码与实跑证据确认）；8 条 judgment-tier prohibition 与 3 项 COM 观感需人工签核/移交 Phase 5。

> 本轮是 **路线 A（上游契约口径）** 的 2026-12-01 轮。归档目录 `.planning/archive/phase-04-2026-11-18/` 下的旧 PLAN/SUMMARY/VERIFICATION **未作为事实源**：本文所有结论都来自 `.planning/phases/04-api/` 下 2026-12-01 之后的计划/摘要与 HEAD 上的源码、以及本次实跑输出。

## Goal Achievement

### Observable Truths

来源：ROADMAP Phase 4 的 5 条 Success Criteria（不可削减的路线图契约）+ 四份 PLAN frontmatter 的 `must_haves.truths`（22 条，含与 SC 重叠者，按计划原样保留）。

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| SC1 | `addAnimation` 后写盘的 `slideX.xml` 含完整 `<p:timing>`；同页多次调用合并进一棵；`cTn@id`/`grpId` 唯一；`<p:bldLst>` 缺省不输出 | ✓ VERIFIED | 真实写盘用例：`tests/animation-api.test.cjs:749-791`（`writeSlideXml()` 走 `pptx.write({outputType:'nodebuffer'})` + JSZip 取 `ppt/slides/slide1.xml`：`:759` 一棵 timing、`:762` 两个效果、`:786` cTn id 不重复、`:778-784` spid↔cNvPr 对应）。实跑 `node tests/animation-api.test.cjs` = 100 PASS / 0 FAIL / exit 0。`grpId`/`bldLst` 由引擎层既有断言覆盖（`tests/animation-engine.test.cjs` 24 处 `grpId` 断言，run-all 全绿） |
| SC2 | 方向折进效果名；传 `direction` 或任何 `params` 键一律抛错（渲染前） | ✓ VERIFIED | 实跑探针：`resolveEffect('exit_fade',{direction:'left',params:{dx:1}})` → `E-ANIM-104`（`src/animations/registry.ts:568-576` 先于参数校验）；`{params:{dx:1}}` → `E-ANIM-105`（`:578-579`）。引擎侧 `validateAnimationConfig()` 对顶层 `direction` 先拒（`src/animations/engine.ts:1177-1184`），`params` 随后（`:1269-1284`）；`slide.addAnimation` 实跑抛 `ERROR: addAnimation() error: 方向已折进动画键名…` / `不接受参数 "dx"`。`tests/animation-direction.test.cjs` 44 PASS（103 键逐个拒 direction） |
| SC3 | `repeatCount`/`autoReverse`/`accelerate`/`decelerate` 渲染进行为树属性 | ✓ VERIFIED | 真实写盘断言 `tests/animation-api.test.cjs:878-896`：`repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"`，并四条反向断言「不给就不落」；`tests/animation-extended.test.cjs:117-155` 覆盖 `pickExtension` 顶层优先/回退。两套件实跑 100 / 84 PASS |
| SC4 | 未识别的 `extensions` 字段被忽略、不抛错、不影响动画 | ✓ VERIFIED | 实跑探针：`resolveEffect` 的选项对象只接受 `direction`/`params`（`src/animations/registry.ts:561-588`）；写盘期 `resolveAnimationContextEffect` 只传 `params`（`src/gen-xml.ts:2129-2131`），嵌套 `extensions.effectOptions.direction` 无读取路径（源码 `readAnimationDirection` 计数 0）。断言 `tests/animation-api.test.cjs:901-925`（未知 extensions 逐字节相同 + 无降级 warning）、`tests/animation-extended.test.cjs:415-457` |
| SC5 | 未调 `addAnimation` 的幻灯片逐字节不变 | ✓ VERIFIED | 5 份黄金样本逐字节断言 `tests/animation-api.test.cjs:587-682`；本次实跑语料闸门 `node scripts/compare-wps-corpus.cjs --check` → `pages=104 keys=103 byte-equal=96 grpId-injection-only=8`；另有真实写盘断言 `:927-934`（无动画页不含 `<p:timing>`） |
| SC1-D19 | 跨家族 `type` 从声明走到写盘仍不抛错，产物族属性按模板 `presetClass`，且 `<p:timing>` 内无独立 `type=` 属性（04-01 truth 1） | ✓ VERIFIED | 真实写盘 `tests/animation-api.test.cjs:793-820`：一棵 timing、`presetClass="entr"`、timing 子树 `/\stype="/` 为假；实跑 PASS |
| 01-T2 | 注册表不读/不验/不透传 `config.type`：`opts.type` 任意取值不改变返回的 presetKeys/templates | ✓ VERIFIED | 实跑探针：`{type:'out'}`、`{type:'bogus'}`、`{type:'in'}`（陀螺旋）三者均返回 `presetKeys` 数组 + `templates.length===1`；源码计数 `options.type`=0、`VALID_TYPES`=0（`src/animations/registry.ts`），引擎 `config.type`=0、`gen-xml.ts` `config.type`=0 |
| 01-T3 | 族唯一真相源 = 条目 `type`（由 `presetClass` 经 `FAMILY_BY_CLASS` 赋值）；8 条 `entrance_spin_*` 仍是 attention | ✓ VERIFIED | 实跑 `reg.getRegistryEntry('entrance_spin_full_cw').type === 'attention'`；`tests/animation-registry.test.cjs:90-145`（`SPIN_CROSS_FAMILY` 恰好 8 条）2007 PASS、`tests/animation-params.test.cjs:251-271` 191 PASS |
| 01-T4 | `E-ANIM-103`/`E-ANIM-107` 定义仍各 1 处、已无 throw 点；守卫 `EXPECTED_ERROR_CODES` 零 churn | ✓ VERIFIED | `src/animations/registry.ts:275` / `:283` 各 1 处；源码对 `ERROR_CODES` 的 TYPE_MISMATCH / INVALID_TYPE 引用数 0（即无 throw 点，实跑探针）。`git diff e8703b17..HEAD -- scripts/assert-registry-contract.cjs` 对 `E-ANIM-1*` 行零差异；七行表逐字为 101/102/103/104/105/106/107；守卫实跑 `OK: registry contract guard passed (exports=7, tracked key=exit_fade)` |
| 01-T5 | `direction`/`params` 拒绝与守卫顺序（direction 先于 params）逐字成立 | ✓ VERIFIED | 同 SC2 的实跑探针（`E-ANIM-104` 先触发）+ 注册表 `src/animations/registry.ts:568-579` 与引擎 `src/animations/engine.ts:1177-1284` 原文；`scripts/assert-registry-contract.cjs` 守卫顺序断言期望码 `DIRECTION_REJECTED`（`:540,550`） |
| 02-T1 | 写盘期 `buildAnimationValidationContext(slide)` 在配置带 `extensions.effectOptions.direction` 时仍给 `effects.length===1`，不写「无法解析」降级 warning | ✓ VERIFIED | `src/gen-xml.ts:2123-2131` 只传 `params`；断言 `tests/animation-extended.test.cjs:361-435`（`:422` effects.length 仍为 1、`:430` 无降级 warning），该节所在套件实跑 84 PASS |
| 02-T2 | 读 `extensions.effectOptions.direction` 的函数及其调用点整段删除，方向键写盘期无读取路径 | ✓ VERIFIED | `src/**/*.ts` 的 `readAnimationDirection` 计数 0（实跑探针；HEAD 基线 2）；`src/gen-xml.ts` 里只剩解释性注释（`:2124-2128`） |
| 02-T3 | 两个死码 type 导入移除、`AnimationEntry` 保留；`tsc --noEmit` 退出码 0 | ✓ VERIFIED | `src/gen-xml.ts:19-20` 的 `import type` 只含 `AnimationEntry`；`AnimationDirection`/`AnimationConfig` 计数 0；`./node_modules/.bin/tsc --noEmit -p tsconfig.json` 实跑无 `error TS` |
| 02-T4 | R6/R7 在带未知 extensions 键的页面上恢复 `pass` 而非 `na` | ✓ VERIFIED | `tests/animation-extended.test.cjs:449-457`：`validateAnimationTiming(makeXmlSlide(slide), ctx)` 的 R6/R7 均为 `'pass'` 且显式不等于 `'na'`；实跑 PASS |
| 02-T5 | SC5 逐字节口径不受影响（5 份黄金样本仍绿） | ✓ VERIFIED | 同 SC5：`tests/animation-api.test.cjs:587-682` 全绿 + 语料闸门 `byte-equal=96` |
| 03-T1 | 公开类型注释与行为一致：`ResolveOptions.type`/`AnimationConfig.type` 写明「容忍但不生效、族恒由 presetClass 决定、传错不抛错不告警」，两份镜像逐字一致 | ✓ VERIFIED | `src/core-interfaces.ts:2188-2195`、`:2239-2244` 与 `types/index.d.ts:3010-3015`、`:3059-3064`；两份镜像里「家族一致」「Expected effect family」「必须与解析出的家族」三类旧措辞命中数均为 0（grep）；`node tests/animation-templates.test.cjs` 159 PASS（含 `:451-457` 双写断言全空） |
| 03-T2 | 两份镜像仍逐字同步（missingInSrc/missingInDts/apiLeaks/fieldsDiffer 全空）；`type?` 四值联合字段（in / out / attention / path）在两份里都保留 | ✓ VERIFIED | `src/core-interfaces.ts:2195,2244`、`types/index.d.ts:3015,3064`；`tests/animation-templates.test.cjs:451-457` 实跑通过（`apiLeaks` 期望恰为两份镜像路径） |
| 03-T3 | `AnimationConfig` 的索引签名 `[key: string]: unknown;` 逐字保留 | ✓ VERIFIED | `src/core-interfaces.ts:2278`、`types/index.d.ts:3098` |
| 03-T4 | `slide.ts` 与 `core-interfaces.ts` 的 `addAnimation` JSDoc 不再把家族一致性列为调用即校验项，改为注明 type 被容忍 | ✓ VERIFIED | `src/slide.ts:302-306`、`src/core-interfaces.ts:2001-2002`；两份文件里「家族一致」计数 0 |
| 03-T5 | `scripts/assert-animation-templates.cjs` 七码对照块仍含 101..107 各 1 处，AC-05/32/34/35 指向改到路线 A | ✓ VERIFIED | `scripts/assert-animation-templates.cjs:342,346`（103/107 标注「定义保留、已无 throw 点」并点明 AC 已翻面）；实跑 `OK: 103 template(s) passed` |
| 03-T6 | `.planning/PROJECT.md` 参数面一行不再声称家族一致性校验、不再声称 params 白名单 | ✓ VERIFIED | `.planning/PROJECT.md:164`（`type` 容忍但不生效 / `params` 面永久关闭、白名单为空）；`:173` 方向落地行为路线 A 事实（REVIEW WR-02 已修） |
| 04-T1 | 上游 `PPTAnimation` 六字段数组整段喂 `addAnimation`：不抛错、收集区条数=长度、各自 elId、写盘一棵 timing/效果数=条数/上游 `id` 不落 XML | ✓ VERIFIED | `tests/animation-api.test.cjs:386-430`（声明→收集区）+ `:822-855`（写盘：一棵 timing、效果数、族、id 不落盘）；套件 100 PASS |
| 04-T2 | 8 条 `entrance_spin_*` 在 `type:'in'` 下不抛错且族仍 attention | ✓ VERIFIED | 实跑探针 + `tests/animation-params.test.cjs:235,251-271`、`tests/animation-registry.test.cjs:90-145` |
| 04-T3 | PRM-02 全量面：`listEffects()` 103 键逐个喂跨家族 `type` 都不抛错且族不变 | ✓ VERIFIED | 实跑探针 `listEffects().length === 103`；`tests/animation-params.test.cjs` 第 5b 节全量清单断言（191 PASS，0 FAIL） |
| 04-T4 | PRM-03 经上游形状仍生效（四处属性） | ✓ VERIFIED | 同 SC3（`tests/animation-api.test.cjs:857-899`） |
| 04-T5 | PRM-04 经上游形状成立：带未知 extensions 不抛错、无降级 warning、字节与干净配置相同 | ✓ VERIFIED | `tests/animation-api.test.cjs:901-925`；实跑 PASS |
| 04-T6 | 阶段闸门全绿：17 plain-node 套件 0 failed、六道脚本闸门 OK、`tsc` 0、语料 pages=104 keys=103 byte-equal=96 | ✓ VERIFIED | 本次实跑（见下「阶段闸门实跑记录」），七行全部 exit 0 |

**Score:** 27/27 truths verified（0 gaps；8 条 prohibition 属 judgment-tier，需人工签核，不并入本分数）

### Required Artifacts

对 `gsd-tools query verify.artifacts` 的说明：该 verb 把 `must_haves.artifacts[].contains` **数组整体按逗号串成一个字面量**去匹配（见其输出 `Missing pattern: export function resolveEffect,TYPE_MISMATCH: …,INVALID_TYPE: …`），因此在 4 份计划上均报出假阴性。下表按**逐条 pattern 人工核验**给出结论。

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/animations/registry.ts` | 删 type 段与合法取值常量；错误码定义保留 | ✓ EXISTS + SUBSTANTIVE + WIRED | `export function resolveEffect` `:561`；`TYPE_MISMATCH: 'E-ANIM-103'` `:275`；`INVALID_TYPE: 'E-ANIM-107'` `:283`；`VALID_TYPES`=0 |
| `src/animations/engine.ts` | 去 type 透传与第二条家族断言；四项校验顺序 | ✓ EXISTS + SUBSTANTIVE + WIRED | `export function validateAnimationConfig` `:1168`；`PRESET_CLASS_TO_TYPE` `:172` 仍导出；**注意**：`must_haves.artifacts[].contains` 写的 `export function familyOfEffect` 与实际不符 —— `familyOfEffect` 在 `e8703b17` 与 HEAD 上都是**非导出**内部函数（`:669`；`git log -S'export function familyOfEffect'` 无提交）。属**计划记载偏差**，非实现缺口（对应 truth 只要求「回退表达式逐字未变」，已核） |
| `src/gen-xml.ts` | 写盘期不再透传 type；删方向读取函数与死码导入 | ✓ EXISTS + SUBSTANTIVE + WIRED | `export function buildAnimationValidationContext` `:2164`；`resolveEffect` 调用点只剩 `params`（`:2129-2131`）；`readAnimationDirection`/`config.type`/`AnimationDirection` 计数均 0；`AnimationEntry` 保留 |
| `scripts/assert-registry-contract.cjs` | 三处 type 断言翻面；期望表结构不变 | ✓ EXISTS + SUBSTANTIVE + WIRED | `EXPECTED_ERROR_CODES` `:71-79`（七行）；`checkErrorContract` `:372`；实跑 OK（exports=7） |
| `tests/animation-extended.test.cjs` | 写盘期 ctx 不降级的回归断言 | ✓ EXISTS + SUBSTANTIVE + WIRED | `:361-457`；84 PASS |
| `src/core-interfaces.ts` / `types/index.d.ts` | 两处 type 注释与 JSDoc 同步 | ✓ EXISTS + SUBSTANTIVE + WIRED | 见 03-T1…T4 行号；双写断言实跑通过 |
| `src/slide.ts` | `addAnimation` JSDoc 改口径，实现零改动 | ✓ EXISTS + SUBSTANTIVE + WIRED | `:302-306` 注释；`:319-325` 仍链式并走 `validateAnimationEntries` |
| `scripts/assert-animation-templates.cjs` | 七码对照注释与 AC 指向改到路线 A | ✓ EXISTS + SUBSTANTIVE | `:342,346`；实跑 OK |
| `.planning/PROJECT.md` | 参数面/方向落地行改口径 | ✓ EXISTS + SUBSTANTIVE | `:164`、`:173` |
| `tests/animation-api.test.cjs` | 上游六字段端到端 + 扩展参数用例 | ✓ EXISTS + SUBSTANTIVE + WIRED | `:386-430`、`:822-925`；100 PASS |
| `tests/animation-params.test.cjs` | 8 条 spin 逐键 + 103 键全量 | ✓ EXISTS + SUBSTANTIVE + WIRED | `:235-280`；191 PASS |
| `tests/animation-registry.test.cjs` | 族仍 attention（复用 `SPIN_CROSS_FAMILY`） | ✓ EXISTS + SUBSTANTIVE + WIRED | `:90-145`；2007 PASS |

**Artifacts:** 14/14 present & wired；1 处 `contains` 记载偏差（`export function familyOfEffect`）已记入上文，非缺口。

### Key Link Verification

四份 PLAN 的 `must_haves.key_links` 均为**散文式依赖说明**（不是 `{from,to,via}` 结构），`gsd-tools query verify.key-links` 因此解析出 0 条（`total: 0`）；按 prose 人工核对如下。

| From → To | Via | Status | Details |
|-----------|-----|--------|---------|
| `slide.addAnimation` → `src/gen-xml.ts` `makeXmlSlide` → `slideX.xml` | `slide._animationEntries` → `buildAnimationTimingXml` 注入 `</p:clrMapOvr>` 之后 | ✓ WIRED | 真实写盘用例 `tests/animation-api.test.cjs:749-791, 822-855` 通过（JSZip 读回 `ppt/slides/slide1.xml`） |
| 写盘期 ctx ← 注册表 `resolveEffect` | `src/gen-xml.ts:2129` 仅传 `params` | ✓ WIRED | 实跑探针 + 84 PASS 的 `effects.length===1` 断言 |
| `config.type` → 产物 | 无任何路径（不读/不验/不透传） | ✓ WIRED（按负向契约） | `opts.type` 全库计数 0；`<p:timing>` 内无独立 `type=` 属性（`tests/animation-api.test.cjs:815-819`） |
| `direction`/`params` → 渲染前拒绝 | `registry.resolveEffect` 与 `engine.validateAnimationConfig` 两段守卫 | ✓ WIRED | 实跑探针 `E-ANIM-104` 先于 `E-ANIM-105`；`addAnimation` 抛错文案已实测 |

**Wiring:** 4/4 prose 关系成立。

## Requirements Coverage

PLAN frontmatter 声明的需求 ID：04-01 `[GEN-03, PRM-02]`、04-02 `[PRM-04, PRM-02]`、04-03 `[PRM-02, PRM-04]`、04-04 `[GEN-03, PRM-02, PRM-03, PRM-04]`。并集 = `GEN-03, PRM-02, PRM-03, PRM-04`，与 `.planning/REQUIREMENTS.md` Traceability 表中「Phase 4」四条**完全一致，无孤儿、无遗漏**（该表这四项状态已为 Complete）。

| Requirement | REQUIREMENTS.md 口径 | Status | Blocking Issue / 证据 |
|-------------|----------------------|--------|----------------------|
| GEN-03 | `slide.addAnimation(elementId, config)`，写盘时 `<p:timing>` 被写入对应 `slideX.xml` | ✓ SATISFIED | 真实 `.pptx` 写盘 + zip 读回断言（`tests/animation-api.test.cjs:698-702,749-791`）；`ctnIdsOf`/`spTgtIdsOf` 唯一性断言 |
| PRM-02 | 方向折进效果名；无独立 direction 字段、无 params 方向面（传即抛错） | ✓ SATISFIED | 实跑探针 `E-ANIM-104`/`E-ANIM-105`；103 键逐个拒 direction（`tests/animation-direction.test.cjs` 44 PASS）；`type` 容忍（路线 A） |
| PRM-03 | `repeatCount`/`autoReverse`/`accelerate`/`decelerate` | ✓ SATISFIED | `repeatCount="3000"`/`autoRev="1"`/`accel="25000"`/`decel="50000"` 写盘断言 + 四条「不给就不落」 |
| PRM-04 | 未识别 `extensions` 被忽略、不报错；四个扩展参数读顶层、`extensions.*` 保留兼容读取 | ✓ SATISFIED | `tests/animation-api.test.cjs:901-925`（逐字节相同 + 无 warning）；写盘期 ctx 不降级（84 PASS）。注：`extensions.effectOptions.direction` 现按「未知扩展键静默忽略」处理（REVIEW WR-01 已把注释改成该事实），与 SC2 的「顶层 direction 一律抛错」不冲突（嵌套键从未有读取路径） |

**Coverage:** 4/4 requirements satisfied；ORPHANED = 0。

## Anti-Patterns Found

| File | Line | Pattern | Severity | Impact |
|------|------|---------|----------|--------|
| — | — | 本阶段 12 个评审文件内**零**新增 `TODO`/`FIXME`/`XXX`/`TBD` | — | `src/gen-xml.ts` 的 4 处债务标记（`226/425/663/1482`）在阶段起点 `e8703b17` 上同样存在（该提交 `228/427/665/1484`），属表格/文本布局的既存债务，与本阶段改动无关，不计入 |
| `src/bld/**`、`dist/**`、仓根 `pptxgen.*.js` | — | 编译产物仍含旧口径（`readAnimationDirection`、`VALID_TYPES`） | ⚠️ Warning（已登记交接项） | 均为 **未跟踪的构建产物**（`git ls-files pptxgen.cjs.js` 为空、`src/bld` 命中 `.gitignore:10`），发布面由 `assert-publish-surface.cjs` 守成 `[dist, types]`，发布时重建；`04-SECURITY.md:116` 已登记为观察项而非威胁 |

**Anti-patterns:** 0 blockers；1 条已登记的信息一致性残留（构建产物，不进仓库/发布面）。

## Human Verification Required

### A. Judgment-tier prohibitions（8 条，ADR-550 D4：必须人工签核，不得静默并入 passed）

下面每条都附**非权威 LLM-judge 结论 + 可复核证据**，供人工一次性签核。

1. **04-01/P1（transparency）** 不得在公开注释/文档继续声称「type 必须与家族一致，否则抛错」。
   *LLM verdict：成立。* 两份镜像与 `slide.ts` 的「家族一致/Expected effect family/必须与解析出的家族」命中数均为 0，注释改写为「容忍但不生效」；`tests/animation-templates.test.cjs` 双写断言绿。
2. **04-01/P2（safety）** 不得为让 type 无害而放宽/降级 direction、params 的拒绝。
   *LLM verdict：成立。* 两段拒绝代码逐字在位（`registry.ts:568-579`、`engine.ts:1177-1284`），错误码未降级为 warning；实跑探针 `E-ANIM-104`/`E-ANIM-105`；`animation-direction` 44 PASS。
3. **04-02/P1（transparency）** 不得让退役/不识别键触达解析器后被静默吞掉异常。
   *LLM verdict：成立（需人工确认口径）。* `readAnimationDirection` 已整段删除（计数 0），嵌套方向键**不再触达解析器**，因此不存在「被吞掉的拒绝」；它现按未知扩展键忽略（`tests/animation-extended.test.cjs:388-393` 显式钉为预期）。若要求 SC2 对嵌套写法也抛错，那是一条**新契约**，需人工裁定。
4. **04-03/P1（safety）** 不得以改注释为名窄化公开类型面（删 type 字段/索引签名/收窄 ResolveOptions）。
   *LLM verdict：成立。* `type?:` 在两份镜像各 2 处、`[key: string]: unknown;` 各 1 处（`core-interfaces.ts:2195,2244,2278`；`types/index.d.ts:3015,3064,3098`）；`tests/animation-templates.test.cjs:451-457` 绿。
5. **04-03/P2（transparency）** 不得只改一份镜像。
   *LLM verdict：成立。* 两份镜像同内容同缩进差异；双写断言四项全空。
6. **04-04/P1（transparency）** 不得在测试里剥掉 `type` 字段或改写 `effect`。
   *LLM verdict：成立。* `UPSTREAM_ANIMATIONS` 逐字带六字段，断言直接比对收集区 `config.effect`（`tests/animation-api.test.cjs:386-430`）。
7. **04-04/P2（safety）** 不得把回归写成空洞断言（只断言不抛错）。
   *LLM verdict：成立。* 每条透传断言同时覆盖收集区条数与写盘结构/属性/族/id（`:386-430` + `:822-925`），并带「对照灵敏度」断言（`:899`）。
8. **04-04/P3（safety）** 不得为让闸门变绿而放宽断言、跳套件或改 5 份黄金样本。
   *LLM verdict：成立。* 本次实跑 17 files/0 failed、`byte-equal=96`；`tests/animation-api.test.cjs:587-682` 黄金样本逐字节断言在场；`git status` 显示 `tests/`、`src/` 无未提交改动。

### B. COM 真机观感（3 项，`04-VALIDATION.md` 已定 Manual-Only，移交 Phase 5）

1. `repeatCount` 的 N×1000 在真实 PowerPoint 里的播放次数（`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs`）。
2. `autoReverse=1` 的正放/倒放、`accel`/`decel` 的加减速观感。
3. 方向变体（`entrance_fly_left` vs `entrance_fly_right`）的视觉一致性。
   **Why human:** 需本机 PowerPoint + COM 自动化；本机 `com-animation.test.cjs` 默认输出 `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1` 后 exit 0 —— 因此 `17 files / 0 failed` 里这一项是**主动跳过**，不是真机通过（`04-VALIDATION.md:43` 已披露）。

## Gaps Summary

**代码面 0 critical gaps。** 5 条路线图 SC 与 22 条计划 must-have truths 全部按 HEAD 源码 + 本次实跑证据确认；4 条需求全部 SATISFIED；无 MISSING/STUB/ORPHANED 构件，无 NOT_WIRED 链路。

需人工拍板的两处**非代码**事项：

1. **计划记载偏差（非阻断）**：`04-01-PLAN.md` 的 artifact `contains` 写 `export function familyOfEffect`，而该函数在基线 `e8703b17` 与 HEAD 上都是非导出内部函数。代码行为正确（回退表达式逐字未变），建议下次改计划时把该 pattern 改成 `function familyOfEffect`，或把该函数导出（会改动运行期导出面，需同步 `assert-registry-contract.cjs` 的 exports=7 断言，故**不**建议）。
2. **`IN-01` 仍为 skipped-wont-fix**：`E-ANIM-103/107` 已无 throw 点但定义与守卫镜像保留 —— 与 01-T4「定义保留」一致，属既定口径，不是缺口。

**Recommended disposition:** 人工签核上节 A 的 8 条 prohibition（全部附证据）后，本报告可无代码改动地翻为 `status: passed`；B 的 3 项仍由 Phase 5 的 COM 实测承接。

## Verification Metadata

**Verification approach:** Goal-backward（从 ROADMAP Phase 4 Goal 与四份 PLAN must_haves 反推，逐条落到文件:行号与实跑输出）
**Must-haves source:** `04-01..04-04-PLAN.md` frontmatter `must_haves` + `ROADMAP.md:118-137` 的 5 条 Success Criteria
**Automated checks:** 8 个动画套件（api 100 / params 191 / registry 2007 / extended 84 / direction 44 / engine 143 / templates 159 / validation 209）+ 7 条阶段闸门，全部 exit 0
**Human checks required:** 11（8 条 judgment-tier prohibition + 3 项 COM 观感）
**Baseline vs HEAD:** 阶段起点 `e8703b17`，计划末 `e5edf0e5`，验证时 HEAD `d39e4196`；`src/`、`tests/`、`scripts/` 自 phase-review 提交后无未提交改动

### 阶段闸门实跑记录（本次验证，2026-12-01）

```text
node tests/run-all.cjs                                  → 17 files / 0 failed（exit 0）
node scripts/gen-animation-templates.cjs --check         → OK: wrote nothing; exports=7; publish=[dist, types]
node scripts/compare-wps-corpus.cjs --check              → pages=104 keys=103 byte-equal=96 grpId-injection-only=8；OK
node scripts/assert-animation-templates.cjs --all        → OK: 103 template(s) passed (entr=56,emph=22,exit=24,path=1)
node scripts/assert-registry-contract.cjs                → OK: registry contract guard passed (exports=7, tracked key=exit_fade)
node scripts/assert-publish-surface.cjs                  → OK: publish surface is exactly [dist, types]
./node_modules/.bin/tsc --noEmit -p tsconfig.json        → exit 0，无 error TS
```

### 关键源码计数（实跑探针，非 SUMMARY 自述）

```text
registry.ts  VALID_TYPES=0  options.type=0  TYPE_MISMATCH=1  INVALID_TYPE=1  ERROR_CODES 引用（throw 点）=0
engine.ts    config.type=0  PRESET_CLASS_TO_TYPE 仍导出=true
gen-xml.ts   readAnimationDirection=0  config.type=0
resolveEffect('entrance_fade',{type:'out'})      → ok, presetKeys=[entrance_fade]
resolveEffect('exit_fade',{type:'bogus'})        → ok（不抛错）
resolveEffect('entrance_spin_full_cw',{type:'in'})→ ok；条目族='attention'
resolveEffect('exit_fade',{direction,params})    → E-ANIM-104（direction 先于 params）
resolveEffect('exit_fade',{params})              → E-ANIM-105
listEffects().length                             → 103
validateAnimationConfig({direction,params})      → addAnimation() error: 方向已折进动画键名…
validateAnimationConfig({params})                → addAnimation() error: 不接受参数 "dx"…
```

---
*Verified: 2026-12-01T23:45+08:00*
*Verifier: gsd-verifier（subagent `verifier-04`）*
