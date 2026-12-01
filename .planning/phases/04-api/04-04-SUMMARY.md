---
phase: 04-api
plan: "04"
subsystem: tests
tags: [pptx, animation, regression, upstream-contract, spin-family, extension-params, phase-gate]

# Dependency graph
requires:
  - phase: 04-api (04-01)
    provides: "type 不读不验不透传（E-ANIM-103 / E-ANIM-107 的 throw 点退役）；族恒由 presetClass 决定"
  - phase: 04-api (04-02)
    provides: "写盘期 readAnimationDirection 活路径拆除；未知 extensions 不再让 ctx 静默降级"
  - phase: 04-api (04-03)
    provides: "公开类型与文档面全量对齐路线 A（两份类型镜像 + JSDoc + 守卫注释 + PROJECT 参数面）"
provides:
  - "上游 animations[] 六字段整段透传的端到端回归（声明 → 收集区 → 写盘结构/属性/族/id 不落盘）"
  - "8 条 entrance_spin_* 与全库 103 键在跨家族 type 下不抛错、族不变的逐键断言（params + registry 两侧）"
  - "上游形状 + 四个扩展属性 + 未知 extensions 的三条对照（落地 / 不给则不落 / 逐字节相同且无降级 warning）"
  - "一次跑齐的七条阶段闸门记录（17 files / 0 failed、pages=104 keys=103 byte-equal=96、103 模板断言、守卫 OK、tsc 0）"
affects: [phase-4-verify, phase-5-regression, upstream-pptist-react]

# Actuals (#2632)
actuals:
  tokens: 2977
  tasks: 4
  commits: 3

# Commits (#3968)
commits: 3
plan_head_before: 971eb30d
plan_head_after: e5edf0e5

# Tech tracking
tech-stack:
  added: []
  patterns:
    - "回归层钉口径，不钉实现：断言面覆盖收集区条数 + 写盘结构 + 属性 + 族 + id 不落盘，避免「只断言不抛错」的空洞断言"
    - "反证用两种手段：源码临时回滚（git checkout <plan_head_before> -- <src>）与定向 mutation；两者都要求出现具名 FAIL 行而不是整文件崩栈"
    - "取值式断言（try/catch 收成 { value, error }）让负向回滚产生可读的具名 FAIL，而不是 Node 栈回溯"

key-files:
  created:
    - .planning/phases/04-api/04-04-SUMMARY.md
  modified:
    - tests/animation-api.test.cjs
    - tests/animation-params.test.cjs
    - tests/animation-registry.test.cjs

key-decisions:
  - "上游六字段对象内联在用例里、不建夹具文件：上游契约在仓外，内联对象与既有 extensions 大对象写法一致"
  - "跨家族 type 选真实分歧点 'in'（上游把陀螺旋放进「入场」面板），而不是随手写的非法字面量以外的虚构值"
  - "写盘期断言复用既有 realSlide / makeObject / writeSlideXml 与字符串扫描，不引入 OOXML 解析库、不新建 helper"
  - "为「逐字节相同」补一条对照灵敏度断言（带扩展那次与干净那次确实不同字节），避免两串天生相同的文本自证"
  - "台账核对：04-VALIDATION.md 只做映射、不修改（它是 verify 阶段产物）"
  - "闸门命令逐字沿用 04-VALIDATION.md / 04-PATTERNS.md 已验证的复合命令；eslint 不进闸门（HEAD 上已有 62 条既有错误）"

patterns-established:
  - "上游契约类回归的三段式：① 不抛错 ② 收集区形状 ③ 写盘产物（结构 / 属性 / 族 / id）—— 缺任一段即为空洞断言"
  - "非空洞实证记录格式：回滚/变异点 + 实际 FAIL 行文本 + 恢复命令"

requirements-completed: [GEN-03, PRM-02, PRM-03, PRM-04]

coverage:
  - id: D1
    description: "上游六字段 animations[] 整段喂进 addAnimation：不抛错、收集区 2 条、各自 elId、写盘一棵 timing / 2 个效果 / presetClass 分别 entr 与 emph / 上游 id 不落 XML / timing 里无独立 type= 属性"
    requirement: GEN-03
    verification:
      - kind: integration
        ref: "node tests/animation-api.test.cjs（组 5b + 写盘期「上游 animations[]」块，10 项断言，exit 0）"
        status: pass
    human_judgment: false
  - id: D2
    description: "8 条 entrance_spin_* 与全库 103 键在跨家族 type 下不抛错、族不变（params 逐键 + 全量，registry 复用 SPIN_CROSS_FAMILY）"
    requirement: PRM-02
    verification:
      - kind: unit
        ref: "node tests/animation-params.test.cjs（第 5b 节 25 项）/ node tests/animation-registry.test.cjs（SPIN_CROSS_FAMILY 循环 +8）"
        status: pass
    human_judgment: false
  - id: D3
    description: "上游形状 + repeatCount / autoReverse / accelerate / decelerate 四处属性照旧落地；不给则不落；未知 extensions 不报错、不改一个字节、不产生降级 warning"
    requirement: PRM-03
    verification:
      - kind: integration
        ref: "node tests/animation-api.test.cjs（写盘期「上游形状 + 扩展参数」块，10 项断言，exit 0）"
        status: pass
    human_judgment: false
  - id: D4
    description: "七条阶段闸门一次全绿：17 files / 0 failed、生成物 wrote nothing、pages=104 keys=103 byte-equal=96、103 模板断言、registry 守卫、发布面、tsc 退出码 0"
    verification:
      - kind: other
        ref: "node tests/run-all.cjs && node scripts/*.cjs --check && ./node_modules/.bin/tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: false

# Metrics
duration: 12min
completed: 2026-12-01
status: complete
---

# Phase 4 Plan 04-04: 三处口径差的回归层与阶段闸门 Summary

**把「上游数组可用 / type 被容忍 / 扩展参数不被挤掉」三句话变成会翻红的断言，并用七条闸门证明产物逐字节未变。**

## Performance

- **Duration:** 约 12 min
- **Started:** 2026-12-01T22:41:52+08:00
- **Completed:** 2026-12-01T22:52:24+08:00
- **Tasks:** 4（3 个测试任务各自原子提交 + 1 个闸门任务）
- **Files modified:** 3（全部在 files_modified 范围内；src 零改动、脚本闸门零改动）

## Accomplishments

- 上游 `animations[]` 六字段（id / elId / effect / type / duration / trigger）整段原样透传的路径被端到端钉死：不抛错、收集区 2 条、各自 elId、写盘一棵 `<p:timing>`、2 个效果、族按 `presetClass`（entr / emph）、上游 id 不落 XML、`<p:timing>` 里没有独立的 `type=` 属性。
- 8 条 `entrance_spin_*`（上游归入场面板、库内族 attention）与 `listEffects()` 全库 103 键在跨家族 `type` 下不抛错、族不变的逐键断言落地；registry 侧在同一循环里复用既有 `SPIN_CROSS_FAMILY`，不新增重复名单。
- 上游形状 + 四个扩展属性的三条对照落地：四处属性照旧（`repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"`）、不给则不落、未知 `extensions` 不报错且与干净配置逐字节相同、无「条动画配置无法解析」降级 warning。
- 阶段闸门一次全绿（见下「阶段闸门实跑记录」），SC5 五份黄金样本一个字节未变（`byte-equal=96` 与 17 files / 0 failed 同时在场）。

## Task Commits

Each task was committed atomically:

1. **Task 1: 上游六字段数组的端到端回归** - `06e569ec` (test)
2. **Task 2: 8 条陀螺旋与全库 103 键跨家族 type** - `c4348101` (test)
3. **Task 3: 扩展参数与未知 extensions 经上游形状后仍生效** - `e5edf0e5` (test)
4. **Task 4: 阶段闸门** - 无源码改动（只跑命令并记录），故无独立提交；证据见下

**Plan metadata:** 本 SUMMARY 的提交（docs）

## Files Created/Modified

- `tests/animation-api.test.cjs` (+151) —— 组 5b（上游 animations[] 声明 → 收集区，4 项）+ 写盘期「上游 animations[]」块（6 项）+ 写盘期「上游形状 + 扩展参数」块（11 项）
- `tests/animation-params.test.cjs` (+55) —— 第 5b 节：8 键逐键「不抛错 / 命中一条 / 族不变」（24 项）+ 全库 103 键跨家族 type 全量清单为空（1 项）
- `tests/animation-registry.test.cjs` (+10) —— 既有 `SPIN_CROSS_FAMILY` 循环内相邻补「喂 `in` 不抛错」（8 项）
- `.planning/phases/04-api/04-04-SUMMARY.md` —— 本文件

## PASS 行数变化（实测）

| 套件 | HEAD（971eb30d） | 本计划后 | 差值 | 计划要求 |
|---|---|---|---|---|
| tests/animation-api.test.cjs | 79 | 100 | +21 | ≥75 且 +7 |
| tests/animation-params.test.cjs | 166 | 191 | +25 | ≥158 且 +9 |
| tests/animation-registry.test.cjs | 1999 | 2007 | +8 | ≥1998 且 +8 |

（api 的 +21 = Task 1 的 10 项 + Task 3 的 11 项；中间态「只含 Task 1」实测 89 行，即 +10。）

## 反证实证（源码临时回滚 / 定向变异 → 断言必须失败）

每条新断言都做过负向实证；下列 FAIL 行均为实际输出（不是推演）。恢复一律用 `git checkout HEAD -- <file>`，工作树最终干净。

| # | 目标断言 | 源码动作 | 实测结果 |
|---|---|---|---|
| 1 | 上游 animations[] 不抛错 / 收集区 2 条 / 各自 elId / effect 原样 | `git checkout e8703b17 -- src/animations/registry.ts src/animations/engine.ts`（回到 04-01 之前） | api 套件 exit 1、7 条 FAIL，其中 `FAIL 上游 animations[] 六字段整段喂进 addAnimation 不抛错（含 type: 'in' 的陀螺旋）: ERROR: resolveEffect() error: [E-ANIM-103] 效果 "entrance_spin_full_cw" 属于 "attention"，却被请求为 "in"` + 收集区三连红 |
| 2 | 8 条陀螺旋「喂 in 不抛错」（registry 侧） | 同上回滚 | registry 套件 exit 1、10 条 FAIL，逐条 `FAIL [entrance_spin_*] 喂 type='in' 不抛错（上游面板分类）: ... [E-ANIM-103] ...` |
| 3 | 8 条「喂 in 后族仍是 attention」 | 定向变异 `src/animations/registry.ts` 的 `FAMILY_BY_CLASS.emph: 'attention' → 'in'` | params 套件 exit 1、10 条 FAIL，含 `FAIL [entrance_spin_full_ccw] 喂 type='in' 后族仍是 attention: got "in" expected "attention"` |
| 4 | 四处扩展属性落地 | 定向变异 `engine.ts`：`repeatCount*1000 → *1`、accel/decel/autoRev 一律不写 | api 套件 exit 1、恰好 4 条 FAIL：`repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"` |
| 5 | 未知 extensions 不产生降级 warning | `git checkout a9c7f5cf -- src/gen-xml.ts`（回到 04-02 之前，复活 readAnimationDirection） | api 套件 exit 1、1 条 FAIL：`FAIL 未知 extensions 不产生「条动画配置无法解析」降级 warning: ["动画静态校验：第 1 页有 1 条动画配置无法解析，已跳过 R6/R7 …"]` |
| 6 | 「逐字节相同」不是自证 | 对照灵敏度断言：同一页带四个扩展字段那次 vs 干净那次必须不同字节 | 该断言存在且通过（`对照灵敏度：带扩展字段那次与干净那次确实不同字节`）；变异 4 证明扩展缺失时字节会变 |

注：第 3、4 条用**定向变异**而非整段回滚 —— 整段回滚会在更早的既有翻面断言处先抛错（`params` 第 5 节、`api` 组 2），无法隔离到新增断言；变异把失败精确落在新增断言上，证据更可读。变异点均已在同一命令内恢复并核对 `git status` 为空。

## 阶段闸门实跑记录（Task 4）

| # | 命令 | 实测输出 |
|---|---|---|
| 1 | `node tests/run-all.cjs` | exit 0，结尾 `17 files / 0 failed` |
| 2 | `node scripts/gen-animation-templates.cjs --check` | `OK: --check wrote nothing (SHA-256 content hashes unchanged)` + `OK: registry export surface = 7 runtime symbols` + `OK: publish surface is exactly [dist, types]` |
| 3 | `node scripts/compare-wps-corpus.cjs --check` | `pages=104 keys=103 bodies=103 triplets=85 … templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)` + `OK (check only, nothing written)` |
| 4 | `node scripts/assert-animation-templates.cjs --all` | `OK: grpId negatives (3/3 rejected)` + `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` |
| 5 | `node scripts/assert-registry-contract.cjs` | `OK: registry contract guard passed (exports=7, tracked key=exit_fade)` |
| 6 | `node scripts/assert-publish-surface.cjs` | `OK: publish surface is exactly [dist, types]` |
| 7 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | `tsc_exit=0`，无 `error TS` 行 |

补充：`package.json` 的 `gen:animations:check` 即命令 2 的脚本本体（`node scripts/gen-animation-templates.cjs --check`），已随命令 2 实跑通过。闸门过程中未修改任何源码、未放宽任何断言、未跳过任何套件。

## 04-VALIDATION.md Wave 0 六项落点映射（只映射，不修改该文件）

| Wave 0 项 | 落点 | 本计划实测 |
|---|---|---|
| 上游数组用例 | 本计划 Task 1 | `tests/animation-api.test.cjs` 组 5b + 写盘期块，10 项断言 |
| params 4 处翻面 | 04-01 Task 1 | params 第 5 节，回滚实证 #1 里一并翻红 |
| registry 1 处翻面 | 04-01 Task 1 | registry「type 与效果家族不符时不再抛错」块 |
| api 1 处翻面 | 04-01 Task 1 | api 组 2「type 与效果家族不符时不再抛错（D-19 路线 A）」 |
| extended 写盘期 ctx | 04-02 Task 2 | `tests/animation-extended.test.cjs` 第 7 节；本计划经 run-all 复核仍绿 |
| 守卫同步 | 04-01 Task 4 | `scripts/assert-registry-contract.cjs` 期望表零 churn（闸门 5 实跑 OK） |

## must_haves 自检

- ✅ truths 1（GEN-03 / D-02 / D-22 上游整段透传）：`tests/animation-api.test.cjs` 组 5b + 写盘期块，六断言逐条落地（不抛错 / 条数 / 各自 elId / 一棵 timing / 2 效果 / 两族 / id 不落 XML），并有反证 #1。
- ✅ truths 2（PRM-02 / D-20 8 条陀螺旋）：params 24 项 + registry 8 项，族恒 attention；反证 #2 / #3。
- ✅ truths 3（PRM-02 全量面 103 键）：`crossFamilyProblems` 清单断言，覆盖 `listEffects()` 全部 103 条。
- ✅ truths 4（PRM-03 经上游形状仍生效）：四处属性断言 + 三条对照；反证 #4。
- ✅ truths 5（PRM-04 未知 extensions）：逐字节相同 + 无降级 warning；反证 #5 + 灵敏度断言。
- ✅ truths 6（阶段闸门全绿）：七条命令实跑记录在案，`byte-equal=96` 与 17 files / 0 failed 同时成立。

## prohibitions 自检

- ✅ 未剥字段、未改写 effect：`UPSTREAM_ANIMATIONS` 逐字带六个字段，断言直接比对收集区里的 `config.effect`（`entrance_fade` / `entrance_spin_full_cw` 原样）。
- ✅ 无空洞断言：每条透传断言都同时覆盖收集区条数与写盘后的结构与属性（反证 #1 显示这两类断言会各自翻红）。
- ✅ 未放宽既有断言、未跳过套件、未改 5 份 SC5 黄金样本：三个文件都是纯新增（`git diff --numstat` 为 151/55/10 行插入、0 行删除），SC5 段零改动，`byte-equal=96` 由外部闸门复核。

## Decisions Made

- 上游对象内联在用例中而非新建夹具文件（上游契约在仓外，与既有 `extensions` 大对象写法一致）。
- 跨家族 `type` 取真实分歧点 `'in'`（上游把 8 条陀螺旋放进「入场」面板），不虚构取值。
- 恢复用 `git checkout HEAD -- <file>`，变异用 `ops_edit_file` + 恢复，全程 `git status` 核对；不新增依赖、不引 OOXML 解析库。

## Deviations from Plan

None - plan executed exactly as written.

（唯一的口径细化：计划要求「把源码临时回滚 → 断言必须失败」。第 3、4 条断言若整段回滚会先被更早的既有翻面断言截断，故改用定向变异作为隔离手段，并如实记录在反证表里。）

## Issues Encountered

- `params` 套件在整段回滚下会先在既有第 5 节的直接调用处抛栈（未捕获），FAIL 行为 0 —— 因此新增的 8 键循环改写成取值式（`tryResolve`）以便负向时产生具名 FAIL。这是对**新增**断言的可读性改进，未改既有断言。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- Phase 4 的四个计划全部完成（04-01 / 04-02 / 04-03 / 04-04），计划面收口；下一步是阶段级 verify（`/gsd-verify-work 4`）与里程碑归档。
- 本计划零新增依赖、零 src 改动，回归层可在下一轮任何「凭直觉把 type 断言加回去」的改动里立刻翻红。

---

## Self-Check: PASSED

- 三个测试文件均存在且套件 exit 0（api 100 / params 191 / registry 2007 条 PASS 行）。
- 三条 task 提交在本分支上：`06e569ec` / `c4348101` / `e5edf0e5`。
- 七条闸门命令全部满足期望输出（见上表）。
- 反证表 6 条均有实际 FAIL 行或灵敏度断言，源码已恢复、`git status` 在 `src/` 下为空。

---
*Phase: 04-api*
*Completed: 2026-12-01*
