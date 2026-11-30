---
phase: 03-xml
plan: "04"
subsystem: testing
tags: [pptxgenjs, ooxml, animation, corpus, node-test, registry, easing]

requires:
  - phase: 03-xml
    provides: 02/03 语料重建后的模板库与引擎（103 个实例键、整链跨度缩放、__HIDEDELAY__ 隐藏时刻、默认无 bldLst）
provides:
  - 七个 Phase 3 核心套件改写为语料重建后的口径并各自转绿
  - 与实现无关的定值门：103 个可用实例键、整链跨度 = 1000、隐藏时刻 499 / 2999、D_min 7 / 3、零链 1ms
  - scripts/paths.cjs 只保留语料入口（删除 SAMPLE_XML / assertSampleExists）
  - AnimationTemplate 双镜像字段级门（镜像彼此相同，且是 registry 接口字段集合的子集）
  - 03-VALIDATION.md 中 03-04 自己的 requirement 行换成可执行命令与判红条件
affects: [03-05, 03-06, 05-powerpoint]

actuals:
  tokens: 38387
  tasks: 3
  commits: 3
plan_head_before: e4853b336d42a2ff6506659d551bffc1763420a8
plan_head_after: a7b331a5fb6b7482439524623cb9e26d053a9c97

tech-stack:
  added: []
  patterns:
    - "套件只做字符串级 OOXML 断言：countMatches / attrsOf / ctnIds / parDepth / sliceBetween / chainParts，不引 XML 解析器"
    - "整链跨度断言：max(段 delay + 段 dur) - min(段 delay)，排除 visibility set；与「各段时长之和」对照"
    - "模板套件从 104 页语料重新切片与读头，不复用生成器的抽取实现自证"
    - "双写门先做声明名比对，再做 AnimationTemplate 字段名集合比对（镜像相同 + 镜像 ⊆ registry）"

key-files:
  created: []
  modified:
    - tests/animation-engine.test.cjs
    - tests/animation-api.test.cjs
    - tests/animation-registry.test.cjs
    - tests/animation-params.test.cjs
    - tests/animation-seq-conditions.test.cjs
    - tests/animation-exit-visibility.test.cjs
    - tests/animation-templates.test.cjs
    - scripts/paths.cjs
    - .planning/phases/03-xml/03-VALIDATION.md

key-decisions:
  - "隐藏时刻按 delay + 渲染后链长 - 1 断言（499 / 2999），不再断言旧 ENDDELAY 或「多段隐藏 > duration」"
  - "全链路缩放断言排除 visibility set：入场模板也有 visible set，它不是 duration 缩放的一部分"
  - "getEffectByPreset 按 presetClass + presetId 归组（presetSubtype 不参与），一次返回共享三元组的全部实例键"
  - "空 params={} 与不传 params 逐字节相等；任何非空 params 键都按 E-ANIM-105 拒绝"
  - "模板套件保留与实现无关联的定值：103 条 / entr 56 / emph 22 / exit 24 / path 1、104 页差额 1、9 种占位符"
  - "反向验证用临时改实现（不提交）证明断言会红：整链缩放、隐藏时刻、params 拒绝、CSS easing 拒绝"

patterns-established:
  - "反向验证记录：临时回退实现 → 对应断言组转红 → 还原后套件全绿"
  - "双族口径同时断言：type 56/24/22/1 与名字前缀 64/14/24/1，差值恰为 8 个 entrance_spin_*"

requirements-completed: [GEN-01, GEN-02, GEN-04, GEN-05, TRG-01, TRG-02, TRG-03, TPL-06, PRM-01]

coverage:
  - id: D1
    description: "动画引擎与公开 API 套件按语料口径转绿：整链缩放、隐藏时刻、D_min/零链、默认无 bldLst、spid/id/grpId 唯一"
    requirement: GEN-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs"
        status: pass
      - kind: unit
        ref: "node tests/animation-api.test.cjs"
        status: pass
    human_judgment: false
  - id: D2
    description: "注册表 / 参数 / 触发嵌套 / 退场可见性四套件按语料口径转绿（103 实例键、双族计数、params 关闭、easing 数值化、499/2999）"
    requirement: GEN-02
    verification:
      - kind: unit
        ref: "node tests/animation-registry.test.cjs"
        status: pass
      - kind: unit
        ref: "node tests/animation-params.test.cjs"
        status: pass
      - kind: unit
        ref: "node tests/animation-seq-conditions.test.cjs"
        status: pass
      - kind: unit
        ref: "node tests/animation-exit-visibility.test.cjs"
        status: pass
    human_judgment: false
  - id: D3
    description: "模板套件改读 104 页语料；paths.cjs 去掉未入库样本导出；生成器幂等与双写字段级门转绿"
    requirement: TPL-06
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs"
        status: pass
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check"
        status: pass
    human_judgment: false

duration: 38min
completed: 2026-11-30
status: complete
---

# Phase 3 Plan 04: 核心动画套件语料口径改写 Summary

**七个 Phase 3 核心套件从旧 117 效果名/168 模板口径整体改写到 103 实例键/104 页语料口径，并在整链跨度、隐藏时刻、D_min/零链、params 关闭、easing 数值化、双族计数与双写字段级门上全部转绿；run-all 失败文件数从 16 降到 9。**

## Performance

- **Duration:** 38 min
- **Started:** 2026-11-30T04:36:39Z
- **Completed:** 2026-11-30T05:14:42Z
- **Tasks:** 3 / 3
- **Files modified:** 9

## Accomplishments

- `tests/animation-engine.test.cjs` 与 `tests/animation-api.test.cjs` 改为实例键方言：整链跨度 `duration=1000 → span 1000`、`duration=7`（bounce D_min）与 `6 → 抛 7ms`、`teeter 3/2`、`entrance_appear` 缺 duration / 原生 1 / 500 三条零链路径、隐藏时刻 `0/500 → 499` 与 `1000/2000 → 2999`、默认不写 `<p:bldLst>`。
- 四个注册/触发/参数/隐藏套件重写：103 条实例键、type 口径 56/24/22/1 与名字前缀口径 64/14/24/1、8 个 `entrance_spin_*` 跨族、预设三元组查询按 `presetClass + presetId` 归组、任何 params 键 E-ANIM-105、CSS easing 拒绝、click/meantime/auto 嵌套在深度 3 的行为 par、首个 auto 报错。
- 模板套件不再读取未入库的 `动画示例.xml`，改从 104 页语料重新切片/读头；断言 103 条模板、四族计数、第 64/65 页共用一个键、9 种占位符、退场 24 条 `hiddenDelay = defaultDuration - 1`、生成器 `generateAll/checkAll` 幂等且不写盘。
- `scripts/paths.cjs` 删除 `SAMPLE_XML` / `assertSampleExists` 及导出；仓库内代码引用只剩已改写的模板套件（现已归零）。
- `dualWriteProblems()` 扩为字段级：`src/core-interfaces.ts` 与 `types/index.d.ts` 的 `AnimationTemplate` 字段集合彼此相同，且都是 `src/animations/registry.ts` 同名字段集合的子集，两侧都含 `chainLength / segments / hiddenDelay` 与 `'corpus'`。
- 主验收门 `node tests/run-all.cjs` 汇总为 **17 files / 9 failed**（基线 16 failed），本轮负责的七个套件全部退出 0。

## Task Commits

1. **Task 1（tracer）：engine + API 套件改写** — `f7438749` (test)
2. **Task 2：registry / params / seq-conditions / exit-visibility 改写** — `73a85e31` (test)
3. **Task 3：templates + paths.cjs + VALIDATION 行** — `a7b331a5` (test)

**Plan metadata:** 见最终 docs 提交（SUMMARY / STATE / ROADMAP）。

## Files Created/Modified

- `tests/animation-engine.test.cjs` — SC1–SC5、整链缩放、隐藏时刻、D_min/零链、默认无 bldLst、页面入口等价、公开类型镜像。
- `tests/animation-api.test.cjs` — addAnimation 形状/链式、调用即校验、延迟 spid、收集区、genXmlAnimation 覆盖语义、写盘一棵 timing、黄金样本。
- `tests/animation-registry.test.cjs` — 103 条、双族口径、8 个 spin 跨族、三条查询路径、E-ANIM-101/103/104/105/106、旧参数面导出不存在。
- `tests/animation-params.test.cjs` — 任意 params 键拒绝、空 `{}` 零影响、easing 数值化与 CSS 拒绝、type 家族、原型防御。
- `tests/animation-seq-conditions.test.cjs` — seq 头/尾逐字节、prev/next 条件、默认无 bldLst、触发 nodeType/深度/grpId、首个 auto 抛错。
- `tests/animation-exit-visibility.test.cjs` — 24 条退场模板、`__HIDEDELAY__`、每个退场效果隐藏时刻 = duration - 1、入场 visible@0、强调/路径无 hidden。
- `tests/animation-templates.test.cjs` — 104 页语料取数、103 模板四族、1:1 映射、占位符词汇、生成器幂等、无 fs/path、双写字段级。
- `scripts/paths.cjs` — 只保留语料入口与通用存在性断言；删除未入库样本导出。
- `.planning/phases/03-xml/03-VALIDATION.md` — 只改 03-04 自己的 6 个 requirement 行（命令 + fails_when），未动状态勾选/Approval/nyquist。

## Decisions Made

- 隐藏时刻用「起点 delay + 渲染后链长 − 1ms」口径；删除旧的 `__ENDDELAY__` 与「多段退场隐藏必须 > duration」断言（整链缩放后该关系不再成立）。
- 整链跨度计算排除 visibility `<p:set>`；入场模板同样带 visible set，但它不参与 duration 缩放。
- 注册表 `getEffectByPreset` 实际按 `presetClass + presetId` 归组（不看 `presetSubtype`），测试按「整个三元组组」断言，而不是要求单条。
- 模板套件不复用生成器抽取实现来自证；它独立从语料切片、读头后与生成器产物比对。
- `template.hasGrpId` 记录的是「语料原生是否带 grpId」；8 条注入模板该字段仍为 false，但正文有 `__GRPID__`。

## Deviations from Plan

None — plan executed exactly as written.

## Issues Encountered

- 首次重写的整链跨度断言把 visibility set 计入，导致 `exit_fade delay=1000` 的跨度算成 3000；改为排除 `<p:set>` 后得 2000，符合「duration 是行为链跨度」。
- 注册表 `getEffectByPreset` 的归组口径与最初假设（三元组全字段）不同：实现只按 `presetClass + presetId` 归组；已按实际契约调整断言，并补 `entr:2:4` 的 8 键 fly 组用例。
- 模板套件最初按 64 条 entrance 模板计数；实际 `entrance.ts` 是 56 条 entr 模板，另 8 个 `entrance_spin_*` 复用 emph 模板且没有 visibility set；已按双族口径修正。
- 写盘期 `getAnimationWarnings()` 不再有降级警告，但会回填「动画静态校验通过：第 1 页 7 条规则全绿」；断言改为「有该信息、无重复、重复写盘不翻倍」。

## User Setup Required

None — no external service configuration required.

## Next Phase Readiness

- 本轮七个套件已转绿，`node tests/run-all.cjs` 为 17 files / 9 failed；剩余 9 个失败文件（combo-group / direction / exit / extended / fill-polarity / regression / validation / phase05-audit / com-animation）由 03-05 与 03-06 收口。
- 反向验证已记录：整链缩放组（临时把 scaleChain 的 ratio 固定为 1 且取消差额修正 → 2 条断言转红）与隐藏时刻组（`-1` 改 `+1` → 499/2999 两条转红）；参数面与 easing 组（临时短路 `validateParams` 与 easing 校验 → 103 条 params 与 6 条 CSS easing 转红）。实现已还原，`git diff` 对 `src/` 为零。
- 语料已是唯一数据来源：模板套件不再读未入库样本，`paths.cjs` 只剩语料入口。

---
*Phase: 03-xml*
*Completed: 2026-11-30*

## Self-Check: PASSED

- 9 个 `key-files` 全部存在（7 个套件 + `scripts/paths.cjs` + `03-VALIDATION.md`），SUMMARY 自身存在。
- 3 个任务提交 `f7438749` / `73a85e31` / `a7b331a5` 均为 HEAD 的祖先。
- 实测提交数 = 3，与 `actuals.commits` 及 ledger（`plan_head_before = e4853b33…`）一致；`plan_head_after` 写入时为 `a7b331a5…`。
