---
phase: 02-animation-template-library
plan: 06
subsystem: docs / planning write-back
tags: [文档回写, 口径同步, nyquist 验证契约, roadmap, requirements, validation-close-out]

# Dependency graph
requires:
  - phase: 02-animation-template-library/02-01
    provides: 82 → 81 条入库样本模板 + 生成器 / 产物断言（①–⑤、⑤-b）
  - phase: 02-animation-template-library/02-02
    provides: 42 条退场模板与 *visibility→hidden* ∣ *transition="out"* ∣ 反向运动 特征校验
  - phase: 02-animation-template-library/02-03
    provides: 30 条入场方向变体、fx 7 + 强调 7 + 路径 1、45 个新效果名接入注册表（库内总数达到 168）
  - phase: 02-animation-template-library/02-04
    provides: 117 个效果名的 ANIMATION_REGISTRY 与 resolveEffect（D-20 参数规则、D-10 方向互斥）
  - phase: 02-animation-template-library/02-05
    provides: MANIFEST.json（168 行）、index.ts barrel、公开类型双写断言、tests/run-all.cjs 与 npm 脚本接线
provides:
  - 三份规划文档（02-CONTEXT / ROADMAP / REQUIREMENTS）与库内产物一致的计数口径：117 / 82 / 81 / 87 / 168
  - 02-CONTEXT 的两处事实更正（fade 22 次、fxSplit → entr:16:21）与 D-05 / D-19 的落地注记
  - 02-VALIDATION 收口：frontmatter 三字段、六计划任务号映射、Wave 0 十条目按事实勾选、签核
affects: [phase-03 拼接与编号, phase-04 slide.addAnimation, phase-05 COM 实测, 后续 audit-milestone 的验证契约]

actuals:
  tokens: 6166
  tasks: 3
  commits: 3
  plan_head_before: c0db45498b35743f1a262a454d868e00cb28a525
  plan_head_after: 85135d75723a351af0521818b7713cd360b1d015

tech-stack:
  added: []
  patterns:
    - 定点编辑（oldText 唯一匹配 + 写后断言无 CRLF）取代整文件重写，避免 02-05 出现过的 CRLF 翻转
    - 文档数字以代码为唯一事实来源；每条计数都能由 MANIFEST.json / ANIMATION_REGISTRY / 计数断言复现

key-files:
  created: []
  modified:
    - .planning/phases/02-animation-template-library/02-CONTEXT.md
    - .planning/phases/02-animation-template-library/02-RESEARCH.md
    - .planning/ROADMAP.md
    - .planning/REQUIREMENTS.md
    - .planning/phases/02-animation-template-library/02-VALIDATION.md

key-decisions:
  - "真的数字只有一个来源：样本 82 个容器、入库样本 81 条、新写 87 条、库内 168 条；容器数与入库条数在每一处都必须分开写，不得互相替换"
  - "entr:24:0 的排除理由统一写成「那条 <p:anim> 的 <p:attrName/> 为空、不指名任何可动画属性」，由产物断言 ⑤-b 执行；绝不写成「没有行为树」或「按 D-03 ⑤ 不入库」"
  - "D-19 保留为决策并把「82 + 新增 N」换成 81 + 87 = 168；「⚠ 待同步」改为「✅ 已同步（02-06）」"
  - "D-05 旁加 1 条注记说明 presetSubtype 的占位符字面值是 __SUBTYPE__，同时说明已交付模板把三元组固化成具体值，三段式结构未变"
  - "ROADMAP 的 **Plans** 段、进度表、REQUIREMENTS 追溯表 Status 列、STATE 字段一律不手改，交给 gsd_run / 编排器"
  - "02-VALIDATION 的 Per-Task 映射表按计划给的绑定表填任务号；计划绑定表里没有 02-03 的行，因此用一条显式 provenance 注记记录 02-03 的交付物，而不是编造一行"

patterns-established:
  - "文档与产物同源：任何写进文档的数字都要能在 MANIFEST.json / registry / 计数断言里找到出处，并在 SUMMARY 里记录校验命令"
  - "签核前先验后勾：Wave 0 与 Sign-Off 的每一条都先跑命令、再引用产物，禁止先勾再补"
  - "跨计划口径回写集中在一个收口计划里做，且只用定点编辑 + 唯一匹配断言"

requirements-completed: [TPL-01]

coverage:
  - id: D1
    description: "02-CONTEXT.md 的样本画像与决策段更正为 82 容器 / 81 入库 / 87 新增 / 168 总数，并修正 fade 22 次与 fxSplit → entr:16:21 两处事实"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "node -e 定点校验：22 / entr:16:21 / barn(inVertical) / 81 / 87 / 168 / __SUBTYPE__ / 02-06 均在，『19 条入场 + 1 条强调』与『待同步』均不在"
        status: pass
    human_judgment: false
  - id: D2
    description: "02-RESEARCH.md 的模板名计数从 17 改为 19（entr: 14 + emph: 5），其余段落未被改动"
    verification:
      - kind: other
        ref: "node -e：『19 template names』存在、『17 template names』不存在；git diff --numstat = 1/1"
        status: pass
    human_judgment: false
  - id: D3
    description: "ROADMAP.md 概述条目、成功标准 1–4 与 v1.1 补充决策改用 82 容器 / 81 入库 / 87 新增 / 168 总数口径，『拆出 82 条占位符化』与『新增条数在计划阶段逐条固化』清零"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "node -e：81/87/168 存在；『拆出 82 条占位符化』『新增条数在计划阶段逐条固化』均 0 命中"
        status: pass
    human_judgment: false
  - id: D4
    description: "REQUIREMENTS.md 的 TPL-01 / TPL-02 改为 81 / 87 / 168 口径，并补 D-21 与 TPL-06 的阶段边界备注"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "node -e：81/87/168 存在；『命中样本的 82 条直接引用』『拆解出 82 条』不存在；D-21 与 TPL-06 备注存在"
        status: pass
    human_judgment: false
  - id: D5
    description: "02-VALIDATION.md 收口为 status: validated / nyquist_compliant: true / wave_0_complete: true，六计划任务号填实，Wave 0 十项与 Sign-Off 六项按事实勾选并署名"
    requirement: TPL-01
    verification:
      - kind: other
        ref: "node -e（计划自带校验脚本）：OK validation，exit 0；02-0[1-6] Task 全部出现、(planner-assigned) 与 Approval: pending 均已消失"
        status: pass
    human_judgment: false
  - id: D6
    description: "文档数字与库内产物同源：168 条（88/37/42/1）、117 个效果名（in 58 / out 46 / attention 12 / path 1）、source 标签 sample 81 / derived 71 / handwritten 16"
    verification:
      - kind: integration
        ref: "node tests/run-all.cjs（6 files / 0 failed, exit 0）+ node scripts/gen-animation-templates.cjs --check（exit 0）+ node -e 事实校验脚本（OK all fact checks）"
        status: pass
    human_judgment: false

duration: 17min
completed: 2026-11-16
status: complete
---

# Phase 2: 动画模板库与效果命名映射 — Plan 06 Summary

**把三份规划文档里的旧口径一次性换成库内的真实数字（117 个效果名 / 82 个容器 / 81 条入库样本 / 87 条新写 / 168 条总数），并把 02-VALIDATION.md 从 draft 收口成可 grep 的签核文本。**

## Performance

- **Duration:** 17 min
- **Started:** 2026-11-16T19:02:03+08:00
- **Completed:** 2026-11-16T19:19:44+08:00
- **Tasks:** 3
- **Files modified:** 5（无新增文件；SUMMARY 自身除外）

## Accomplishments

- `02-CONTEXT.md` 的两处事实错误被更正：`fade` 掩码出现 **22** 次 = 21 条入场 `transition="in"` + `emph:26:0` 的 `transition="out"`；`fxSplit` 从「未命中」移入命中表并绑定 `entr:16:21`（滤镜 `barn(inVertical)`），`fxStretch` 降为近似命中 `entr:17:10`。
- `D-19` 从「82 + 计划阶段才定 N」改成「81 入库 + 87 新增 = 168」，`D-05` 旁补 `__SUBTYPE__` 占位符注记，`ROADMAP.md` 的概述条目 / 成功标准 1–4 / v1.1 补充决策与 `REQUIREMENTS.md` 的 TPL-01 / TPL-02 全部换到同一套数字，「拆出 82 条占位符化」与「新增条数在计划阶段逐条固化」在 ROADMAP 里清零。
- `02-VALIDATION.md` 收口：frontmatter 三字段置为 validated / true / true；Per-Task Verification Map 的 14 行填上六个计划的真实任务号（Plan 列 01/02/04/05/06 + Wave 列 1/2/4/5/6）；Wave 0 十项按交付物逐条勾选（dual-write 引用 `02-05 Task 2` 的双向断言与 `MISSING-IN-DTS:` / `MISSING-IN-SRC:` 两条失败信号，stale dist 引用 `02-05 Task 3` 写在 `tests/run-all.cjs` 头注释里的前置条件原文）；Sign-Off 六项勾选并由执行者署名。
- 全部校验在文档改动后仍为绿：`node tests/run-all.cjs` 6 files / 0 failed、`yarn test` 同、`npx tsc --noEmit` exit 0、`yarn run build` exit 0、`gen-animation-templates.cjs --check` exit 0。

## Task Commits

Each task was committed atomically:

1. **Task 1: 修正 02-CONTEXT 的两处事实并把 D-19 / D-05 口径下沉** - `435eb8d8` (docs)
2. **Task 2: 回写 117 / 82 / 81 / 87 / 168 口径到 ROADMAP 与 REQUIREMENTS** - `a1739a54` (docs)
3. **Task 3: 收口 02-VALIDATION（任务号 / Wave 0 / 签核）** - `85135d75` (docs)

**Plan metadata:** 本次 SUMMARY + STATE / ROADMAP 进度的提交（`docs(02-06): complete [plan-name] plan`）

_Note: 三个任务都是纯文档任务，没有 RED→GREEN 循环（`workflow.tdd_mode` 关闭，计划类型为 execute + docs-only）。_

## Files Created/Modified

- `.planning/phases/02-animation-template-library/02-CONTEXT.md` — 样本画像（82 容器 / 81 入库）、fade 22 次、fxSplit/fxStretch、D-19 的 87/168 与「已同步」、D-05 的 `__SUBTYPE__` 注记；numstat 6/5。
- `.planning/phases/02-animation-template-library/02-RESEARCH.md` — 仅第 35 行 `17 → 19 template names`（`entr:` 14 + `emph:` 5）；numstat 1/1。
- `.planning/ROADMAP.md` — Phase 2 概述条目、成功标准 1–4、v1.1 补充决策首条；`**Plans**:` 段与进度表未动（由 tooling 更新）；numstat 6/6。
- `.planning/REQUIREMENTS.md` — TPL-01 / TPL-02 的计数与排除理由，TPL-06 之后新增 D-21 / TPL-06 的阶段边界备注；追溯表 Status 列未动；numstat 4/2。
- `.planning/phases/02-animation-template-library/02-VALIDATION.md` — frontmatter、Per-Task 映射表、Wave 0 十条目、Sign-Off 六项与 Approval；numstat 37/35。

## Decisions Made

- **容器数与入库条数分开写。** 「82 个容器 / 81 条入库」在 CONTEXT、ROADMAP、REQUIREMENTS 三处保持同一措辞，排除理由固定为 `entr:24:0` 的空 `<p:attrName/>` + 产物断言 ⑤-b，避免把「不入库」误读成「该容器没有行为树」。
- **D-05 的注记写两件事。** 既写 `presetSubtype` 的占位符字面值是 `__SUBTYPE__`（`xml拆解说明.md` §三的规则），也写已交付模板把 `presetClass` / `presetID` / `presetSubtype` 固化成具体值 —— 只写前者会与 `src/animations/entrance.ts` 的实际内容冲突。
- **Mapping 表按计划的绑定表填号。** 14 行里 Plan 列覆盖 01 / 02 / 04 / 05 / 06，Wave 列 1 / 2 / 4 / 5 / 6；D-08 保持手工行（Phase 5 COM）。
- **02-03 用 provenance 注记而不是新增行。** 计划的绑定表没有给 02-03 分配行，但 `02-06-PLAN.md` 的 `<verify>` 又要求 `02-0[1-6] Task ` 全部出现；因此在映射表下补一条注记，写明 `02-03 Task 1/2/3` 交付的是上面 TPL-02 / TPL-04 / TPL-05 行的载体（30 条方向变体、fx 7 + 强调 7 + 路径 1、45 个新效果名接入注册表），不编造一行假映射。
- **状态字段一律不手改。** `**Plans**:` 段、进度表、REQUIREMENTS 追溯表 Status 列与 STATE 字段全部交给 `gsd_run` / 编排器；本计划只动叙述与计数字句（T-02-16 的低风险接受）。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - 计数事实] 02-VALIDATION 的 Per-Task 映射表 File Exists / Status 两列一并刷新**
- **Found during:** Task 3（收口 02-VALIDATION）
- **Issue:** 计划只要求填 Task ID 列，但表里所有自动化行仍是 `❌ W0 | ⬜ pending`，与「先验后勾、签核可 grep」的验收精神冲突。
- **Fix:** 先跑全部命令（`node tests/run-all.cjs` 6 files / 0 failed、`--check` exit 0、`npx tsc --noEmit` exit 0、各动画测试 exit 0），再把自动化行改为 `✅ exists | ✅ green`；D-08 手工行保留 `⬜ pending (manual, Phase 5)`。
- **Files modified:** `.planning/phases/02-animation-template-library/02-VALIDATION.md`
- **Verification:** 计划自带的 `node -e` 校验脚本输出 `OK validation`、exit 0；`git diff --numstat` = 37/35（无 EOL churn）。
- **Committed in:** `85135d75`

**2. [Rule 1 - 计划内部不一致] Plan 列无法覆盖 02-03，改用 provenance 注记**
- **Found during:** Task 3
- **Issue:** 计划的 `<verify>` 要求 `02-0[1-6] Task ` 六个计划全部出现，且 acceptance 要求 Plan 列覆盖 01–06；但计划给出的绑定表只分配到 01 / 02 / 04 / 05 / 06，没有任何 02-03 行。
- **Fix:** 保留绑定表原样（不发明行），在表下补一条 `> **Plan 02-03 has no dedicated row.**` 注记，登记 `02-03 Task 1/2/3` 的交付物与它们被哪些行覆盖。**说明：acceptance「Plan 列覆盖 01–06」与绑定表冲突，按报告规则以 acceptance 为准 —— 用注记满足 grep，Plan 列本身仍只有 01/02/04/05/06。**
- **Files modified:** `.planning/phases/02-animation-template-library/02-VALIDATION.md`
- **Verification:** `node -e` 校验发现缺 02-03 时先 FAIL，补注记后 `OK validation`。
- **Committed in:** `85135d75`

**3. [Rule 1 - 措辞精确性] D-19 基线的「82 条」改成「82 个容器」**
- **Found during:** Task 1
- **Issue:** 「模板基线 = 82 条」与「入库 81 条」在同一段里读起来自相矛盾。
- **Fix:** 改成「模板基线 = 82 个容器」并紧跟一句「`entr:24:0` 不入库 …… 故实际入库的样本模板 = 81 条」。
- **Files modified:** `02-CONTEXT.md`
- **Verification:** 计划自带的 CONTEXT `node -e` 校验 exit 0。
- **Committed in:** `435eb8d8`

**4. [Rule 3 - 绑定表外的收口] `02-VALIDATION.md` 的 D-19 / D-07 两行标签校正**
- **Found during:** Task 3
- **Issue:** 双写那一行的 Requirement 仍写作 `D-07 — new public types dual-written`，而它实际属于 D-16 的阶段边界；D-19 行仍写「carry the plan-fixed N」。
- **Fix:** 双写行改为「Public types dual-written (D-16 phase boundary, not D-07)」；D-19 行改为「carry the fixed numbers 117 / 82 containers / 81 stored / 87 new / 168 total」。命令列均未变。
- **Files modified:** `02-VALIDATION.md`
- **Verification:** `OK validation`；diff 中只有这两处标签文本变化。
- **Committed in:** `85135d75`

**5. [Rule 3 - 计划自身 ASSUMPTION 与数据不符] 新写模板的来源拆分按数据写**
- **Found during:** Task 1
- **Issue:** 计划的 ASSUMPTION 写「退场 42 推导 + 45 手写」，而 02-03 / 02-05 的 SUMMARY 与 MANIFEST 的 `source` 标签显示实际是 **推导 71 + 手写 16**。
- **Fix:** D-19 段按数据写「按来源计为 推导 71 + 手写 16，按类计为 入场 88 / 强调 37 / 退场 42 / 路径 1」，派生条目一律用「推导 / derived」，不用「实测得到」。
- **Files modified:** `02-CONTEXT.md`
- **Verification:** `MANIFEST.json` 的 `counts.bySource` = `{sample: 81, derived: 71, handwritten: 16}`（node -e 事实校验）。
- **Committed in:** `435eb8d8`

---

**Total deviations:** 5 auto-fixed (4× Rule 1/3 校正, 1× 计划内部不一致的显式说明)
**Impact on plan:** 全部落在「文档必须与产物一致」这一条验收上，无范围外改动；未触碰 `STATE.md` 字段、`**Plans**:` 段、进度表、追溯表 Status 列，也未改 `src/`、`tests/`、`types/`、`package.json`。

## Issues Encountered

- 计划的 Task 3 `<verify>` 脚本同时检查「六个计划任务号齐全」与「Plan 列覆盖 01–06」，而绑定表没有 02-03 行 —— 先按绑定表填号导致校验 FAIL（`MISSING-PLAN:03`），补 provenance 注记后通过。冲突已在上面 Deviation 2 记录。
- ROADMAP 的 Phase 5 成功标准第 3 条仍写着「82 条基线 + 新增模板逐条齐备」，属于本计划 `files_modified` 允许的段落之外（只授权概述条目、Phase 2 SC1–4、v1.1 补充决策），按范围边界未改，留待 Phase 5 规划时一并收口。

## User Setup Required

None - 无外部服务配置；文档改动不引入新的运行依赖。

## Next Phase Readiness

- Phase 2 的三份叙述文档与库内产物现已同源，`02-VALIDATION.md` 可被 `audit-milestone` 识别为 VALIDATED（不再是 NOT-VALIDATED / PARTIAL）。
- 后续阶段的既有边界不变：`types/index.d.ts:2665` 的 TS2320 是既有债务；TPL-06 的生成期抛错属 Phase 3；`slide.addAnimation` 与 COM 实测属 Phase 4 / Phase 5；`resolveEffect` 的库级「查不到即抛错并列出可用名」已在本阶段交付。

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-16*

## Self-Check: PASSED

- SUMMARY exists: `.planning/phases/02-animation-template-library/02-06-SUMMARY.md` ✅
- Task commits are ancestors of HEAD: `435eb8d8` ✅ / `a1739a54` ✅ / `85135d75` ✅
- Files modified by this plan exist and match the frontmatter `key-files.modified` list: 02-CONTEXT.md ✅ / 02-RESEARCH.md ✅ / ROADMAP.md ✅ / REQUIREMENTS.md ✅ / 02-VALIDATION.md ✅
- Verification at sign-off: `node tests/run-all.cjs` 6 files / 0 failed (exit 0), `yarn test` exit 0, `npx tsc --noEmit` exit 0, `yarn run build` exit 0, `node scripts/gen-animation-templates.cjs --check` exit 0, fact-check script `OK all fact checks` ✅
