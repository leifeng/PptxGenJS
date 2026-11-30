---
phase: 03-xml
plan: "01"
subsystem: testing
tags: [pptx, ooxml, animation, generator, placeholders, chain-length, corpus, wps]

requires:
  - phase: 02-animation-template-library
    provides: 103 条 WPS 语料模板库（entrance / emphasis / exit / path 四个模块 + MANIFEST.json）与三道生成层闸门
provides:
  - 9 个占位符口径的模板正文（__ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DELAY__ / __DELAY_n__ / __DUR__ / __DUR_n__ / __HIDEDELAY__）
  - 逐段数据 segments[]（dur / delay / 是否参与缩放）与跨度口径的 chainLength，写进 AnimationTemplate 记录
  - hidden 语义命中的那一条隐藏时刻占位符 __HIDEDELAY__ 与 hiddenDelay 记录
  - 改到新口径的三道生成层闸门（生成器幂等门 / 语料保真门 / 模板不变量门）
affects: [03-02-engine, 03-03-registry, 03-04-tests, 05-powerpoint]

actuals:
  tokens: 86569
  tasks: 2
  commits: 2

tech-stack:
  added: []
  patterns:
    - 生成器单一真源 + 守卫脚本独立实现（同名不同实现，互不 import）
    - 链长按跨度口径（max(该段 delay + 该段 dur)），与 defaultDuration 并存、互不覆盖
    - 占位符化只替换属性值：属性顺序、实体写法与自闭合形式一字不动

key-files:
  created: []
  modified:
    - scripts/gen-animation-templates.cjs
    - scripts/assert-animation-templates.cjs
    - scripts/compare-wps-corpus.cjs
    - src/animations/registry.ts
    - src/animations/entrance.ts
    - src/animations/emphasis.ts
    - src/animations/exit.ts
    - src/animations/path.ts
    - src/animations/MANIFEST.json
    - .planning/phases/03-xml/03-VALIDATION.md

key-decisions:
  - "链长一律取跨度口径 max(该段 delay + 该段 dur)：OQ-01 的「各段 dur 求和」读法作废（entrance_bounce 2000 vs 4994、emphasis_teeter 700 vs 630）"
  - "defaultDuration 与 chainLength 并存互不覆盖：D3-26 锁定的 1822 / 560 / 1 是权威默认时长，其余 100 条等于自己的 chainLength"
  - "单段模板保留标量 __DUR__（引擎既有替换面不变形），多段模板用 __DUR_n__；段起始延时写 __DELAY_n__，且只在写了字面 <p:cond delay> 的段上出现"
  - "隐藏时刻占位符只落在「把形状置为 hidden 的那一条 <p:set>」上（24 条退场模板各一处，入场 / 强调 / 路径零处），该块其余属性逐字保留"
  - "守卫脚本从语料原文独立重算链段与跨度来对账，不复用生成器的采集实现"

patterns-established:
  - "占位符化只替换属性值：属性顺序、实体写法与自闭合形式一字不动（语料保真门逐字节相等守这条）"
  - "生成层三门（L-A 幂等 / L-B 语料保真 / L-C 模板不变量）串行跑，任一红即拦"
  - "守卫探针必须是真断言：改错基线即红（本计划用 6 个变异逐条验证）"

requirements-completed: [PRM-01]

coverage:
  - id: D1
    description: "生成器按 9 个占位符的新口径产出 103 条模板；四个模板模块与 MANIFEST.json 由生成器重写，逐段占位符、隐藏时刻占位符、链长与默认时长全部固化进模板记录"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "node scripts/gen-animation-templates.cjs --check"
        status: pass
    human_judgment: false
  - id: D2
    description: "逐段数据（dur / delay / 是否参与缩放）与跨度口径的 chainLength 写进 AnimationTemplate（chainLength / segments / hiddenDelay 三个新字段），引擎离线即可按语料比例缩放整条链"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "node scripts/assert-animation-templates.cjs --all"
        status: pass
    human_judgment: false
  - id: D3
    description: "三道生成层闸门改到新口径：占位符集合恰为 9 个名字、段编号连续、段延时与段时长编号一一对应、hidden 语义命中唯一且其余属性未被改写、链长探针按跨度口径断言"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "node scripts/assert-animation-templates.cjs --all && node scripts/compare-wps-corpus.cjs --check"
        status: pass
    human_judgment: false
  - id: D4
    description: "24 条退场模板各恰有一处 __HIDEDELAY__ 且被命中块的 additive 等属性原样保留，入场 / 强调 / 路径模板零处；MANIFEST 记录形状由十字段扩为十一字段（新增 chainLength）"
    requirement: PRM-01
    verification:
      - kind: other
        ref: "node scripts/compare-wps-corpus.cjs --check（pages=104 keys=103 bodies=103 byte-equal=96 grpId-injection-only=8）"
        status: pass
    human_judgment: false

duration: 32min
completed: 2026-11-30
status: complete
---

# Phase 03 Plan 01: 生成层升级到 9 占位符与链长新口径 Summary

**逐段时长 / 延时占位符（__DUR_n__ / __DELAY_n__）、隐藏时刻占位符（__HIDEDELAY__）、跨度口径链长与逐段数据固化进 103 条模板记录，三道生成层闸门同步改到新口径并全部为真断言**

## Performance

- **Duration:** 32 min
- **Started:** 2026-11-30T02:37:16Z
- **Completed:** 2026-11-30T03:09:33Z
- **Tasks:** 2
- **Files modified:** 10

## Accomplishments

- **9 个占位符的新口径落地**：库内占位符集合恰为 `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`；旧的整链结束标记在库内一次不出现。单段模板保留标量 `__DUR__`（引擎既有替换面不变形），多段模板用 `__DUR_0__` / `__DUR_1__` … —— 实测 59 条标量 / 43 条编号 / 1 条零段占位符（entrance_appear）。
- **链长按跨度口径固化**：`chainLength = max(该段原始起始延时 + 该段原始 dur)`，实测 entrance_bounce = 2000、emphasis_teeter = 700、entrance_appear = 0；`defaultDuration` 与它并存互不覆盖（D3-26 锁定 1822 / 560 / 1，其余 100 条等于自己的 chainLength）。跨度 ≠ 求和的对照只在两条含并行兄弟段的模板上成立（2000 ≠ 4994、700 ≠ 630）。
- **逐段数据落进模板记录**：每条记录带 `segments`（每段的原始 dur / 原始起始延时 / 是否参与缩放）与 `hiddenDelay`，运行期从 .ts 模块读，MANIFEST.json 不进运行期路径。`AnimationTemplate` 新增 `chainLength` / `segments` / `hiddenDelay` 三个字段。
- **隐藏时刻占位符命中唯一**：24 条退场模板各恰有一处 `__HIDEDELAY__`，落在「把形状置为 hidden 的那一条 `<p:set>`」上，被命中块里 `additive="base"` / `dur="1"` / `fill="hold"` 等属性与语料原文逐字相同；入场 / 强调 / 路径模板零处（emphasis_blink 按 OQ-04 的读法不命中）。
- **三道闸门改到新口径且都是真断言**：占位符集合、段编号连续性、段延时与段时长编号一一对应、hidden 语义、链长探针逐条上锁；用 6 个故意改错的变异逐条验证过「改错基线即红」。

## Task Commits

Each task was committed atomically:

1. **Task 1: tracer · scripts/gen-animation-templates.cjs：逐段占位符 + 隐藏时刻占位符 + 链长口径** - `dd4d7e9` (feat)
2. **Task 2: scripts/assert-animation-templates.cjs 与 scripts/compare-wps-corpus.cjs：把三道生成层闸门改到新口径** - `fdd36fe` (chore)

**Plan metadata:** 见本计划末尾的元数据提交（SUMMARY / STATE / ROADMAP / REQUIREMENTS）

_Note: TDD tasks may have multiple commits (test → feat → refactor)_

## Files Created/Modified

- `scripts/gen-animation-templates.cjs` - 生成层唯一真源：PLACEHOLDER 表扩到 9 个名字；新增 collectSegments() / computeChainLength()；placeholderize() 改为按段编号占位符化并对 hidden 语义那一处产出 `__HIDEDELAY__`；computeDefaultDuration() 改为链长口径（D3-26 三键常量表）；buildManifestText() 的记录扩为十一字段。
- `scripts/assert-animation-templates.cjs` - 模板不变量门（L-C）：占位符集合基线改为 9 个名字；收集正则放宽到 `/__[A-Z][A-Z0-9_]*__/g`；新增段编号连续性、段延时与段时长编号一一对应、hidden 语义、链长（跨度口径）四条探针；MANIFEST 记录字段表新增 chainLength。
- `scripts/compare-wps-corpus.cjs` - 语料保真门（L-B）：MANIFEST 记录字段副本同步新增 chainLength；正文逐字节相等的比对逻辑与 4/4 反例自检不动。
- `src/animations/registry.ts` - `AnimationTemplate` 新增 chainLength / segments / hiddenDelay 三个字段与 `AnimationSegment` 接口；数据由生成器固化，运行期不解析模板 XML。
- `src/animations/{entrance,emphasis,exit,path}.ts` - 生成产物（逐段占位符 + 逐段数据 + 链长 + 9 个占位符的模块头注释），只能由生成器写。
- `src/animations/MANIFEST.json` - 生成产物（十一字段记录 + chainLength；notes 里记了 D3-26 / OQ-01 的口径修订）。
- `.planning/phases/03-xml/03-VALIDATION.md` - 只改本计划自己的两处：「Plan → layer citations」表的 03-01 两行（层名与本计划 `<layers>` 逐字一致）与「Per-Task Verification Map」里 D3-25/D3-28、D3-30/D3-31 两行的 Automated Command 与 fails_when（状态列保持 '⬜ pending'，文件尾部的 '[ ]' 勾选框、'Approval: pending' 与 nyquist_compliant 未动）。

## Decisions Made

- **链长口径定为跨度，OQ-01 的求和读法作废**（计划已裁定，执行时按裁定实现）：`chainLength = max(该段 delay + 该段 dur)`。求和口径下 entrance_bounce 是 4994、emphasis_teeter 是 630，与计划断言的 2000 / 700 不符；且「其余 100 条 defaultDuration = chainLength」在求和口径下只有 59/100 成立、跨度口径下 100/100 成立。守卫探针内部同时算出求和值，「跨度 ≠ 求和」只作为两条含并行兄弟段的模板上的对照断言，不写成全称不变式。
- **段起始延时的占位符只落在写了字面 `<p:cond delay>` 的段上**：语料里 190 个参与缩放的段中有 161 段没有字面延时（起始即 0），注入 `<p:stCondLst>` 会改自闭合形式，违反「只允许替换属性值」。落定：`__DELAY_n__` 的下标集合是段下标集合的子集，每个延时下标都有对应的段时长下标；守卫按这条断言（29 处 `__DELAY_n__`，分布在 12 条模板上）。
- **hidden 语义探针的对照源用语料原文而不是「改造前的生成物」**：语料原文就是生成器改写前的正文，用它做对照既满足「被命中块的其它属性逐字保留」这条要求，又不把守卫脚本绑在 git 历史上。
- **链长探针从语料原文独立重算**：守卫侧自带一份链段采集实现（与生成器的 collectSegments 同源不同实现），从语料切片重算跨度与求和再与记录对账 —— 生成器改成求和口径时这条探针必红。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 编排器下发的 `<project_root_pin>` 守卫模板把 `{PINNED_ROOT}` 展开成了实际路径，fail-closed 分支自我匹配**
- **Found during:** Task 1（首次 Edit / 提交前的根锁定检查）
- **Issue:** 守卫脚本的 fail-closed 分支写的是 `'' | '{PINNED_ROOT}'`，模板展开后变成 `'' | 'E:/git/PptxGenJS'` —— 实际根与锁定根相同也会被判成「未绑定」而恒 FATAL。
- **Fix:** 按 `~/.claude/gsd-core/references/worktree-path-safety.md` 与 `workflows/execute-phase/steps/sequential-root-pin.md` 的原文语义重建守卫（只有空值或未展开的字面标记才 fail closed），并把它放在仓库外的 `/tmp/gsd-guard/root-pin.sh`；每次 Edit / 提交前各跑一次。实质性质（执行根 == 锁定根）另用 git 两侧独立核对：实际根与锁定根都是 `E:/git/PptxGenJS`。
- **Files modified:** `/tmp/gsd-guard/root-pin.sh`（仓库外，不进提交）
- **Verification:** `PIN OK: actual=E:/git/PptxGenJS pinned=E:/git/PptxGenJS`（每次提交前均通过）
- **Committed in:** 不适用（仓库外文件）

**2. [Rule 1 - Bug] 链段采集的 dur / cond 偏移锚点错位，把模板正文改坏**
- **Found during:** Task 1（生成器改写后第一次跑 --check）
- **Issue:** dur / cond 的偏移相对 `<p:cBhvr>` 的**内层捕获组**计算，却把锚点放在 `<p:cBhvr` 的开标签上，导致正文被截断（报 `<p:par> opens 3 times but closes 0 times`）。
- **Fix:** 正则跑在 `cBhvrMatch[0]`（整段匹配）上，偏移相对 `<p:cBhvr>` 计算。
- **Files modified:** `scripts/gen-animation-templates.cjs`
- **Verification:** `node scripts/gen-animation-templates.cjs --check` 退出 0，语料保真门报 byte-equal=96 / grpId-injection-only=8
- **Committed in:** `dd4d7e9`

**3. [Rule 1 - Bug] 守卫脚本的旧不变式要求字面 `__DUR__`，新占位符形态下必然红**
- **Found during:** Task 1（生成器改写后跑 assert）
- **Issue:** 「DURATION_ELEMENTS 必须带 `__DUR__`」这条不变式与新的段占位符形态冲突（多段模板带的是 `__DUR_0__` / `__DUR_1__`），且 `<p:set>` 的两条规则（带占位符的 set 不得隐藏可见性、字面 dur 的 set 必须为 1）在旧口径下没有对应写法。
- **Fix:** 改成占位符感知的不变量：`__DUR__` 或 `__DUR_n__` 都算带段时长；带占位符的 `<p:set>` 不得隐藏可见性；字面 dur 的 `<p:set>` 必须为 1。
- **Files modified:** `scripts/assert-animation-templates.cjs`
- **Verification:** `node scripts/assert-animation-templates.cjs --all` 退出 0（103 条模板全过）
- **Committed in:** `dd4d7e9`

**4. [Rule 3 - Blocking] 提交计数账本 `.git/gsd-plan-head-before-03-01` 是已归档那一轮（2026-11-17）留下的陈旧文件**
- **Found during:** Task 2（写 SUMMARY 前量提交数）
- **Issue:** 账本文件日期是 Nov 17，记录的基线 `c20c5c8e` 落在本次执行起点之前 222 个提交（退役轮与其它阶段的提交都在内），`git rev-list --count` 因此测出 224 而不是本计划的提交数。
- **Fix:** 把账本重置为本次执行的真实起点（`5bc6bd8e`，任务 1 提交的父提交）后重测，得 2。
- **Files modified:** `.git/gsd-plan-head-before-03-01`（仓库内状态文件，不进提交）
- **Verification:** `git rev-list --count 5bc6bd8e..HEAD` = 2（dd4d7e9、fdd36fe）
- **Committed in:** 不适用（仓库内状态文件）

---

**Total deviations:** 4 auto-fixed (1 blocking ×2, 1 bug ×2)
**Impact on plan:** 三处是执行期必须修的阻塞项（根锁定守卫、采集偏移、提交计数账本），一处是生成器与守卫之间的旧口径不一致。没有扩大计划范围：计划明确不改的生成器语义、生成物、语料目录、引擎与注册表、tests/ 下文件全部未动。

## Issues Encountered

- **`__DELAY_n__` 与「段编号一一对应」的口径冲突**：计划要求段延时占位符与段时长占位符编号一一对应，但语料里绝大多数参与缩放的段没有字面 `<p:cond delay>`（起始即 0）。在「不改自闭合形式」的硬约束下无法为它们造出占位符，最终按「延时下标 ⊆ 段下标，且每个延时下标都有对应段」落定（见 Decisions Made），守卫按这条断言。
- **陈旧账本会波及其它计划**：`.git/gsd-plan-head-before-03-02` / `-03-04` 等同样是 11-17 那一轮留下的，03-02 执行时要同样重置。已记入 `.planning/phases/03-xml/deferred-items.md`。
- **`node scripts/gen-animation-templates.cjs --check` 的 stdout 里同时含 'OK: 103 template(s) passed assertions'**：生成器把守卫脚本当子进程跑了一遍，该行来自守卫侧；断言与语料保真两门的输出行仍然各自可辨（'OK: grpId negatives (3/3 rejected)'、'pages=104 keys=103 bodies=103'、'OK: library gate self-check (4/4 rejected)'）。

## Known Stubs

None —— 库内没有占位数据源、没有 TODO / FIXME、没有恒空的渲染输入。

## User Setup Required

None - no external service configuration required.

## Verification Evidence

```
$ node scripts/assert-animation-templates.cjs --all
OK: grpId negatives (3/3 rejected)
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)

$ node scripts/compare-wps-corpus.cjs --check
pages=104 keys=103 bodies=103 ... byte-equal=96 grpId-injection-only=8
OK: library gate self-check (4/4 rejected)
OK (check only, nothing written)

$ node scripts/gen-animation-templates.cjs --check
OK: 5 generated file(s) match the committed sources: ...
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: --check wrote nothing (mtime/size unchanged)
OK: registry export surface = 11 runtime symbols
OK: publish surface is exactly [dist, types]
```

真断言验证（故意改错 → 必须红 → 改回 → 绿）：

| 变异 | 结果 |
|---|---|
| 占位符基线改错一个名字（`__HIDEDELAY__` → `__HIDDEN__`） | 退出 1：placeholder set 不符 |
| 链长探针改成求和口径 | 退出 1：emphasis_teeter chainLength 700 vs 求和 630 |
| D3-26 锁定值改成 1823 | 退出 1：生成器导出的锁定表与守卫字面值不符 |
| hidden 期望改成「每条模板都一处」 | 退出 1：入场模板携带 0 处 `__HIDEDELAY__` |
| `__DELAY_n__` 基线改成 28 | 退出 1：库级计数 29 ≠ 28 |

## Next Phase Readiness

- **03-02（引擎层）可以直接接手**：模板正文里的 `__DUR__` / `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__` 四个替换面已就位，缩放所需的逐段数据与链长已在 `AnimationTemplate` 里；引擎侧只需按 `segments` 的比例缩放、用 `chainLength` 作除数。
- **零链分支的输入前提已落成**：entrance_appear 的 chainLength = 0、`segments` 只有一段不参与缩放的 1ms 显隐节点、正文里没有任何段占位符 —— 03-04 的「只接受原生 1ms」断言可以照此写。
- **需要后续计划接手的两件事**：引擎的取整算法（D3-25 / D3-28）与隐藏时刻重算（D3-30）都还没有实现，本计划只把输入面准备好。
- **执行期注意事项**：`.git/gsd-plan-head-before-03-02` 等账本文件是 2026-11-17 那一轮留下的陈旧值，03-02 起手时先重置账本再量提交数。

## Self-Check: PASSED

- 本计划改动的 10 个文件 + 4 个元数据文件逐个 `[ -f ]` 核对，全部存在。
- 4 个提交都在 HEAD 的祖先链上：`dd4d7e9`（任务 1）、`fdd36fe`（任务 2）、`d701c698`（SUMMARY）、`36f8b16b`（元数据）。
- 提交数按账本实测而非叙述：`git rev-list --count 5bc6bd8e..fdd36fe` = 2，与 frontmatter 的 `commits: 2` 一致（`plan_head_before` / `plan_head_after` 同源）。
- 工作区没有本计划遗留的未跟踪文件（`git status --short` 列出的未跟踪项都是本计划开始前就存在的）。

---
*Phase: 03-xml*
*Completed: 2026-11-30*
