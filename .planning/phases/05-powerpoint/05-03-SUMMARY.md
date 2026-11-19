---
phase: 05-powerpoint
plan: 03
subsystem: animation
tags: [animation, validation, pptx, oxml, fixtures, real-corpus, regression, non-vacuity]

requires:
  - phase: 05-powerpoint/05-01
    provides: validateAnimationTiming(slideXml, ctx) 的七条规则校验面（三态 pass/fail/na、无数据判 na、解析失败 fail-closed、永不抛错）
  - phase: 05-powerpoint/05-02
    provides: 写盘闸门与 slide/pptx 两个校验入口，以及 tests/animation-validation.test.cjs 既有 530 行用例（场景一～七）
provides:
  - 84 份逐字节保真真实语料夹具：tests/fixtures/real-samples/slide1..42.xml 与 fragment1..42.xml，合计 468475 字节（D-30 不裁剪、不重排、不美化）
  - scripts/copy-real-samples.cjs：源目录可用 REAL_SAMPLES_SLIDES / REAL_SAMPLES_FRAGS / REAL_SAMPLES_DEST 覆盖，逐份 copyFileSync 后自校验份数与字节，源缺失或份数非 42 一律非零退出
  - 42 页真实语料逐页自检：R1/R3/R4/R5 pass、R2/R6/R7 na、ok=true、无 fail、每页恰好 1 个效果；42 份行为片段不被误判（R3 自动 na）
  - R1–R7 逐规则非空洞注入用例：每条规则各一个必然违规的最小场景，断言目标规则 fail 且其余六条仍 pass（含两条显式「不串味」断言）
  - tests/animation-validation.test.cjs 从 114 项检查扩到 745 项，全绿
affects: [05-04 COM 实测交叉核对, 05-06 回归套件收口, VLD-01 证据链, phase-06]

actuals:
  tokens: 120115   # chars/4 over the realized diff：480458 字节 = 夹具 468475（原样入库）+ 手写 11983（脚本 3305 + 测试新增 8678）
  tasks: 3
  commits: 3       # 实测：git rev-list --count 0a36c737..HEAD = 3（本 SUMMARY 与元数据另计）

tech-stack:
  added: []
  patterns:
    - 真实语料夹具：整页 XML 与行为片段两批各 42 份逐字节入库，仓内夹具成为唯一真相源，测试只读不写（注入一律在内存字符串副本上做）
    - 静默断言：42 份 × 十余条的逐份断言用 checkQuiet 只在失败时打印，既保留「逐份逐条」的强度，又不把输出淹掉
    - 负向控制：故意改坏一份夹具必须让断言变红，用来证明这些用例不是看着绿灯跑过场

key-files:
  created:
    - scripts/copy-real-samples.cjs
    - tests/fixtures/real-samples/slide1.xml … slide42.xml（42 份）
    - tests/fixtures/real-samples/fragment1.xml … fragment42.xml（42 份）
  modified:
    - tests/animation-validation.test.cjs

key-decisions:
  - 拷贝落成脚本而不是一次性 node -e —— 计划要求「份数不是 42 时非零退出」可复跑验证，脚本化之后失败路径可被真正执行到（REAL_SAMPLES_SLIDES 指向 1 份目录 ⇒ exit 1；指向不存在目录 ⇒ exit 1）
  - 夹具编号只依赖「文件名里第一段数字升序」这一条规则，拷贝脚本与测试共用同一规则 —— 两处若各写一套排序，第 43 次重跑就可能悄悄错位而不报错
  - 真实语料自检封装成 runRealCorpusChecks() 并在收尾打印之前调用 —— 既有文件末尾是异步收尾块，直接追加在 process.exit() 之前会让「合计 N 项检查」漏算新增的 592 项
  - 逐规则注入用 GOOD_CTX（七条规则全部适用）而不是无上下文 —— 只有 R6/R7 都真正参与比较，「其余六条仍然 pass」才是有意义的断言；无上下文时它们本来就该是 na
  - R5 与 R6 各加一条显式「不串味」断言（R5 注入后 R4 仍 pass、R6 注入后 R7 仍 pass）—— 目标规则 fail 可能只是被相邻规则的同一个根因带红，这条断言把这种假通过挡掉

patterns-established:
  - 夹具入库 + 自校验：拷贝即校验（份数、逐份字节、合计字节），源缺失或份数不符一律非零退出，绝不静默跳过
  - 三态断言口径：真实语料里「本规则没有适用数据」必须断言为 na，不许断言 pass，也不许断言 fail
  - 非空洞注入矩阵：R1–R7 × 一个必然违规场景，每条都断言目标 fail + 其余 pass + 违反项带 message/fixHint + 报告 ok 为 false

requirements-completed: [VLD-01]

coverage:
  - id: D1
    description: 42 页真实整页 XML 与 42 份真实行为片段逐字节入库（468475 字节，零差异），拷贝脚本可复跑且失败路径真实生效
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node -e 逐份 Buffer.equals 比对 tests/fixtures/real-samples 与两个源目录 → VERIFY_EXIT=0，byte mismatches: 0"
        status: pass
      - kind: integration
        ref: "node scripts/copy-real-samples.cjs → 42+42 份、source bytes 468475 = dest bytes 468475、OK: 84 fixtures byte-identical to source"
        status: pass
      - kind: other
        ref: "REAL_SAMPLES_SLIDES=/tmp/fewslides（1 份）→ exit 1；REAL_SAMPLES_SLIDES=/tmp/does-not-exist → exit 1（stderr: ERROR: source directory is missing）"
        status: pass
    human_judgment: false
  - id: D2
    description: 42 页真实语料逐页自检全绿（R1/R3/R4/R5 pass、R2/R6/R7 na、ok=true、无 fail、每页 1 效果），42 份行为片段不被误判（R3 自动 na）
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景八 · 每份 slide 10 条断言（解析不抛错 / ok / 无 fail / R1 R3 R4 R5 pass / R2 R6 R7 na / 效果数 1），每份 fragment 3 条断言（解析不抛错 / R3 na / ok）"
        status: pass
      - kind: integration
        ref: "node tests/animation-validation.test.cjs → 合计 745 项检查，失败 0 项；页面分布 R1=pass:42 R2=na:42 R3=pass:42 R4=pass:42 R5=pass:42 R6=na:42 R7=na:42"
        status: pass
      - kind: other
        ref: "负向控制：把 slide1.xml 的 spTgt spid 改成 9999 → 4 条 FAIL、退出码 1；git checkout 恢复后重新全绿、84 份仍与源逐字节一致"
        status: pass
    human_judgment: false
  - id: D3
    description: R1–R7 逐规则非空洞注入：每条规则各一个必然违规的最小场景，目标规则 fail、其余六条仍 pass，违反项带 message 与 fixHint
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景九 · 七条规则各 5 条断言（目标 fail / 其余仍 pass / 有违反项 / message+fixHint 非空 / ok 为 false）+ 基线全 pass + 两条不串味（R5→R4 pass、R6→R7 pass）+ 夹具仍 84 份"
        status: pass
      - kind: integration
        ref: "node tests/animation-validation.test.cjs → 场景九全部 PASS，合计 745 项检查、失败 0 项、退出码 0"
        status: pass
      - kind: integration
        ref: "node tests/run-all.cjs → 14 files / 0 failed（animation-validation.test.cjs exit 0）"
        status: pass
    human_judgment: false

duration: 6m
completed: 2026-11-19
status: complete
---

# Phase 05 Plan 03: 真实语料入库与逐规则非空洞注入 Summary

**把 42 页真实 PowerPoint 页面与 42 份真实行为片段逐字节入库（468475 字节、84 份零差异），再用它们把校验器钉成两条硬约束：真实语料 42 页逐页全绿（R1/R3/R4/R5 pass、R2/R6/R7 na、每页 1 效果），且 R1–R7 每条都有一个必然违规的注入场景（目标规则 fail、其余六条仍 pass）。**

## Performance

- **Duration:** 6m（5m 42s）
- **Started:** 2026-11-19T10:43:12Z
- **Completed:** 2026-11-19T10:48:54Z
- **Tasks:** 3
- **Files modified:** 86（84 份新夹具 + 1 个拷贝脚本 + 1 个测试文件）
- **估算对照:** 计划估计 42000 tokens（chars/4 口径），实测 120115 —— 差距全在夹具体量：468475 字节真实 XML 原样入库（D-30 明确不裁剪）折 117000 tokens，真正手写的增量只有 11983 字节（≈3000 tokens）。计划给出的 42000 没有把「原样拷入的语料字节」计入 diff 口径。

## Accomplishments

- 84 份逐字节保真夹具入库：`tests/fixtures/real-samples/` 下 `slide1..42.xml` 与 `fragment1..42.xml`，合计 468475 字节，逐份 `Buffer.equals` 与源目录零差异；`scripts/copy-real-samples.cjs` 可重复执行，份数不符或源缺失一律非零退出
- 42 页真实语料逐页自检：每份 10 条断言（解析不抛错 / ok=true / 无 fail / R1 R3 R4 R5 pass / R2 R6 R7 na / 效果数恰为 1），42 份全绿；真实导出里一条 `<p:bldLst>` 都没有，规则 2 因此判 na 而不是 pass 也不是 fail（D-20 / D-27）
- 42 份行为片段不再被误判：片段没有 `<p:cNvPr>`，规则 3 自动 na，`ok` 仍为 true（D-32）
- 逐规则非空洞注入：R1–R7 各一个必然违规的最小场景（重复 cTn id / 有 bldLst 无 bldP / 悬空 spTgt spid / 非法 nodeType 字面量 / 首效果 afterEffect / 库里查不到的 presetClass+presetID / 效果数不符），每条都断言目标规则 fail、其余六条仍 pass、违反项带 message 与 fixHint、报告 ok 为 false
- 两条显式「不串味」断言：R5 注入用的是合法字面量 afterEffect，断言 R4 仍 pass；R6 注入保持效果条数不变，断言 R7 仍 pass —— 排除「目标规则被相邻规则的同一根因带红」这种假通过
- 负向控制：故意把一份真实页的 spTgt spid 改成 9999，断言立刻变红（4 条 FAIL、退出码 1）；恢复后重新全绿且夹具仍与源逐字节一致 —— 证明这些用例不是看着绿灯跑过场
- 回归扩大：`tests/animation-validation.test.cjs` 从 114 项检查扩到 745 项，`node tests/run-all.cjs` 14 files / 0 failed

## Task Commits

Each task was committed atomically:

1. **Task 1: 真实语料入库（42 页 + 42 片段逐字节拷贝）** - `56858a02` (feat) — `scripts/copy-real-samples.cjs`、`tests/fixtures/real-samples/` 84 份
2. **Task 2: 42 页 + 42 片段的自检用例** - `921f263e` (test) — `tests/animation-validation.test.cjs`（场景八）
3. **Task 3: 逐规则非空洞注入（R1–R7）** - `2df9daa2` (test) — `tests/animation-validation.test.cjs`（场景九）

## Files Created/Modified

- `scripts/copy-real-samples.cjs` — 逐字节拷贝 84 份语料并自校验（份数 / 逐份字节 / 合计字节），源目录可用环境变量覆盖以便验证失败路径
- `tests/fixtures/real-samples/slide1.xml … slide42.xml` — 42 份真实整页 XML（源 `E:/test/ppt/analysis/extracted/ppt/slides/`，按文件名第一段数字升序编号）
- `tests/fixtures/real-samples/fragment1.xml … fragment42.xml` — 42 份真实行为片段（源 `E:/test/ppt/analysis/animations/`，同一排序规则）
- `tests/animation-validation.test.cjs` — 530 → 759 行：追加场景八（真实语料自检）与场景九（逐规则非空洞注入），并把两组用例接进收尾统计

## Decisions Made

- 拷贝落成脚本而不是一次性 `node -e` —— 计划的验收项要求「份数不为 42 时非零退出」可复跑验证；脚本化之后这条失败路径被真正执行到（1 份目录 ⇒ exit 1，不存在目录 ⇒ exit 1）
- 编号只依赖「文件名里第一段数字升序」一条规则，拷贝脚本与测试共用 —— 两处各写一套排序，重跑时可能悄悄错位却不报错
- 真实语料自检封装成 `runRealCorpusChecks()` 并在收尾打印之前调用 —— 既有文件末尾是异步收尾块（先打印「合计 N 项检查」再 `process.exit()`），直接追加会让合计漏算新增的 592 项检查
- 逐规则注入统一带 `GOOD_CTX` —— 只有 R6/R7 真正参与比较，「其余六条仍然 pass」才是有意义的断言；无上下文时它们本来就该是 na
- 静默断言（`checkQuiet`）—— 42 份 × 十余条若逐条打印会把输出淹掉；强度不变（仍是逐份逐条），只是通过时不吭声

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 追加位置从「文件末尾」改为「收尾打印之前」**
- **Found during:** Task 2（自检用例接入）
- **Issue:** 计划口径是「只在文件末尾追加」。但既有文件最后一段是 `runGateSection().catch(...).then(...)` 的异步收尾：先打印「合计 N 项检查」，再 `process.exit()`。把新用例直接追加在文件末尾，它们会跑在 `process.exit()` 之后（根本来不及执行），或者跑在合计打印之后（合计漏算）。
- **Fix:** 新增的两组用例各自封装成 `runRealCorpusChecks()` / `runRuleInjectionChecks()`，插在 `runGateSection()` 调用之前，并在 `.then()` 里于合计打印之前调用。既有用例一行未改，只在该 `.then()` 里加了两次调用。
- **Files modified:** `tests/animation-validation.test.cjs`
- **Verification:** 输出顺序变为 场景七 → 场景八 → 场景九 → 合计 745 项；退出码 0
- **Committed in:** `921f263e`（场景八）、`2df9daa2`（场景九）

**2. [Rule 2 - Missing Critical] 拷贝动作落成可复跑脚本**
- **Found during:** Task 1（真实语料入库）
- **Issue:** 计划的 `files_modified` 没有列脚本文件，但 `<action>` 要求用 Node 内置 fs 一次性拷贝、`<acceptance_criteria>` 要求「份数不为 42 时非零退出（可用 node -e 单独复跑验证）」。一次性的临时命令无法复跑，也无法被后续会话复核。
- **Fix:** 落成 `scripts/copy-real-samples.cjs`：默认指向两个源目录，支持 `REAL_SAMPLES_SLIDES` / `REAL_SAMPLES_FRAGS` / `REAL_SAMPLES_DEST` 覆盖，拷贝后自校验份数与逐份字节，异常一律非零退出。
- **Files modified:** `scripts/copy-real-samples.cjs`（新增）
- **Verification:** 正常路径 84 份零差异；`REAL_SAMPLES_SLIDES=/tmp/fewslides` ⇒ exit 1；`/tmp/does-not-exist` ⇒ exit 1
- **Committed in:** `56858a02`

---

**Total deviations:** 2 auto-fixed（1 blocking, 1 missing critical）
**Impact on plan:** 两处都不改计划要的结果：夹具照样逐字节入库、用例照样逐规则注入；改动只落在「追加在哪一行」与「拷贝是否可复跑」这两个实现细节上。无范围蔓延。

## Issues Encountered

- 首次追加时锚点取的是 `runGateSection()` 的**定义**（`async function runGateSection() {`）而不是**调用**，切片把该函数体整段截掉，测试文件当场语法错误。用 `git checkout -- tests/animation-validation.test.cjs` 恢复单文件后，改用 `\nrunGateSection()\n  .catch(` 作为锚点重做；提交流程里每步都重跑了用例，没有把坏文件带进任何一次提交。
- `gsd_run` 不在本机 PATH（`command -v gsd_run` 无输出），因此 STATE.md / ROADMAP.md 的推进用手工编辑完成，未走 `state.advance-plan` / `roadmap.update-plan-progress`。

## Known Stubs

None —— 84 份夹具全部被用例实际读取并断言，没有占位数据或未接线字段。

## Threat Flags

None —— 本次只新增只读夹具与断言，没有新增网络端点、鉴权路径或写盘面；注入用例全部在内存字符串副本上做，跑完复查夹具仍是 84 份。

## User Setup Required

None —— 无外部服务配置。夹具源目录 `E:/test/ppt/analysis/` 只用于一次性拷贝，入库后仓内夹具即唯一真相源。

## Next Phase Readiness

- VLD-01 的证据链补齐：静态校验的「清单」不再只由自造样本证明，而是由 42 页真实 PowerPoint 产物 + 42 份真实行为片段背书
- 05-04（PowerShell COM harness）可以直接拿这 84 份夹具当对照物：真实语料里每页恰好 1 个效果，是 COM 回读 `MainSequence` 效果数的最小基线
- 05-05 / 05-06 只需在既有回归套件上继续叠加，`node tests/run-all.cjs` 目前 14 files / 0 failed
- 遗留：真实语料里一条 `<p:bldLst>` 都没有，规则 2 的「双向覆盖」至今只有自造样本覆盖 —— 这属于 05-05 模板库回归可以顺带补的缺口，不在本计划范围内

---
*Phase: 05-powerpoint*
*Completed: 2026-11-19*

## Self-Check: PASSED

- `tests/fixtures/real-samples/*.xml` 实测 84 份（`glob` 计数）
- `scripts/copy-real-samples.cjs` 存在，重跑输出 `OK: 84 fixtures byte-identical to source (468475 bytes)`
- 三个任务提交均在 HEAD 祖先链上：`56858a02` / `921f263e` / `2df9daa2`（`git log --oneline -4` 实测）
- `node tests/animation-validation.test.cjs` 退出码 0、745 项检查 0 失败；`node tests/run-all.cjs` 14 文件 / 0 失败
- 本 SUMMARY 与 STATE.md / ROADMAP.md / REQUIREMENTS.md 由随后的 docs 提交纳入版本库
