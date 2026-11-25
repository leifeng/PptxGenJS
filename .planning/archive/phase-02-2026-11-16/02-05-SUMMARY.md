---
phase: 02-animation-template-library
plan: 05
subsystem: animations
tags: [pptx, ooxml, template, manifest, barrel, dual-write, types, d-16, d-15, d-23, d-03, tpl-02, testing, npm-scripts]

requires:
  - phase: 02-animation-template-library
    plan: 01
    provides: 查找面三函数 `resolveEffect` / `getTemplateByPresetKey` / `listEffects`、`tests/load-animation-module.cjs` 的 `loadTsModule`（进程内转译 `.ts`，不依赖构建）
  - phase: 02-animation-template-library
    plan: 02
    provides: 123 条模板表、`scripts/gen-animation-templates.cjs` 生成器与 `--check` 幂等闸门、`scripts/assert-animation-templates.cjs` 的 D-03 不变量（①–⑤、⑤-b、附加一/二）
  - phase: 02-animation-template-library
    plan: 03
    provides: 全库 168 条模板（entr 88 / emph 37 / exit 42 / path 1）与 sample / derived / handwritten 三态 provenance
  - phase: 02-animation-template-library
    plan: 04
    provides: 注册表 117 条效果名映射（含 `alternates`、`defaultDuration`、`defaultFill`）、四道输入闸门、`PRESET_CLASS` 枚举
provides:
  - src/animations/MANIFEST.json：全库 168 条模板的来源清单（4943 行 / 130931 字节），按 presetKey 排序，每行含 presetKey / presetClass / presetId / presetSubtype / effectNames / alternateFor / source / sourcePresetKey / defaultDuration / easing / hasFormula + D-03 各条不变量的 12 个布尔标志；顶层带 counts（168、88/37/42/1、sample 81 / derived 71 / handwritten 16）与 4 条 notes
  - src/animations/index.ts：对外 barrel，再导出 `resolveEffect` / `getTemplateByPresetKey` / `listEffects` / `ANIMATION_REGISTRY` / `getRegistryEntry`，零查找逻辑
  - src/core-interfaces.ts 与 types/index.d.ts：五个动画类型名（`AnimationTemplate` / `AnimationDirection` / `EffectMapping` / `ResolveOptions` / `ResolveResult`）的公开镜像，字段逐项对齐 `src/animations/registry.ts` 的内部类型
  - tests/animation-templates.test.cjs：组 9「公开类型双写」断言（`dualWriteProblems()`），双向比名字集合、缺名打 `MISSING-IN-DTS:` / `MISSING-IN-SRC:` 并以非零码退出，同时把 D-16（两侧都不许有 `addAnimation`）也纳入断言
  - tests/run-all.cjs：测试运行器，逐个 spawn `tests/*.test.cjs`（含既有的 `tests/custom-id.test.cjs`）并汇总退出码，头注释写明 `npm test` 依赖 `npm run build`
  - package.json：`test` 改指 `node tests/run-all.cjs`，新增 `gen:animations` 与 `gen:animations:check`
affects: [02-06-requirements-notes, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification]

actuals:
  tokens: 37583
  tasks: 3
  commits: 3

plan_head_before: 1a260676d9cacfc662590dc3e5eab07642c1dd94
plan_head_after: ae5194610dcf7caef20b86bc47a0a54a34cb69dd

tech-stack:
  added: []
  patterns:
    - 清单从代码推导：一次性 node 脚本用 `loadTsModule` 在进程内装载 `registry.ts` + 四个模板模块，直接读内存中的注册表与 `xml` 生成 MANIFEST.json；脚本留在仓库外（`E:/tmp/gsd-02-05/gen-manifest.cjs`），仓库里只入库产物，`--check` 模式可随时复算
    - 生成物自证：脚本内置 `verify()`（168 行、排序、唯一、presetClass 与模板表一致、每个 effectNames 都能反查、无 `hasAnimBg`），不通过则不写盘
    - 双写断言比名字集合而不是整文件 diff：两个类型文件本就有各自的历史差异，逐行 diff 只会变成噪音；断言只抽「动画类型名」这一组并双向比对
    - 运行器把子进程的 `stdio` 交还给终端：失败细节原样留在屏幕上，汇总层只做「退出码聚合 + 一行 N files / M failed」，`status === null`（被信号杀掉）计为 1，绝不当作 0

key-files:
  created:
    - src/animations/MANIFEST.json
    - src/animations/index.ts
    - tests/run-all.cjs
  modified:
    - src/core-interfaces.ts
    - types/index.d.ts
    - tests/animation-templates.test.cjs
    - package.json

key-decisions:
  - "清单是产物、不是手写数据：MANIFEST.json 由注册表与模板表推导，脚本不入库（计划的 files_modified 不含 scripts/*），仓库侧用 `node E:/tmp/gsd-02-05/gen-manifest.cjs --check` 复算；这样清单与 `registry.ts` 永远同源"
  - "`easing` 从模板 XML 的 `accel` / `decel` 推导：OOXML 是十万分比，清单里除以 100000 落到 0–1（如 `accel=\"50000\"` → 0.5）；115 条模板既无 accel 也无 decel，记为 `null` 而不是编造 0 —— 本阶段不开放缓动覆盖（D-23），清单只如实记录样本里已有的值"
  - "用 `hasGrpId` 而不是 `hasAnimBg`：`<p:bldP>` 住在 slide 级 `<p:bldLst>` 里、在 82 个 `<p:par>` 区间之外，且模板的 grpId 已占位符化成 `__GRPID__`，库内数据还原不出「这条模板有没有 animBg」；能如实回答的是 grpId 占位符是否存在，`<p:bldLst>` 的再生留给 Phase 3"
  - "`effectNames` 与 `alternateFor` 分开记：effectNames 是「哪些效果名解析到这条模板」（109 个被引用的 presetKey，11 个被多条效果共用，59 条暂无效果名），alternateFor 记 `alternates` 里的备用指向（headShake / swing / wobble 各 1 条）"
  - "`src/animations/index.ts` 只做再导出：barrel 里没有任何查找、缓存或派生逻辑，`registry.ts` 仍是唯一权威（D-15），库内部继续直接 `import … from './registry'`"
  - "公开类型是镜像不是来源：五个类型名在两处逐字段抄 `registry.ts` 的内部类型，`registry.ts` 保持单一真相；双写断言只守「名字两处都在」+ D-16，不做字段级 diff"
  - "`tests/run-all.cjs` 用 `spawnSync(process.execPath, [file], {stdio:'inherit'})` 逐文件跑，聚合退出码；被信号杀掉（`status === null`）记为失败，绝不吞掉子进程的失败码"
  - "`package.json` 只改 scripts 三行（test 换指向 + 两个 gen 脚本），不增不删依赖；写回统一 LF —— 该文件的 blob 是 LF，工作区检出是 CRLF，按 CRLF 写回会让任何内容改动都变成整文件改写"

patterns-established:
  - "先写「校验与生成同源」的脚本，再让产物入库：`--check` 模式字节比对，产物漂移立刻可见"
  - "断言里先打印再比对：`MISSING-IN-DTS:` / `MISSING-IN-SRC:` 先落到 stderr，再交给 `check()` 记失败 —— 失败时人不用翻测试源码也知道缺哪个名字"
  - "测试运行器头注释即运行前置说明：`npm test` 依赖 `npm run build`（`tests/custom-id.test.cjs` 装载 `dist/pptxgen.cjs.js`，而 `dist/` 被 gitignore）"

requirements-completed: [TPL-02]

coverage:
  - id: D1
    description: "src/animations/MANIFEST.json 覆盖全库 168 条模板，分布 88/37/42/1，按 presetKey 排序且唯一，每行的 presetKey / presetClass 都能经 `getTemplateByPresetKey` 查到、每个 effectNames 都能经 `resolveEffect` 反查回该行；无 hasAnimBg 字段"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node E:/tmp/gsd-02-05/gen-manifest.cjs --check（OK manifest up to date (168 rows)）+ node E:/tmp/gsd-02-05/check-counts.cjs（OK counts）"
        status: pass
    human_judgment: false
  - id: D2
    description: "src/animations/index.ts 是纯 barrel：`export { … } from './registry'` 五个符号齐全，无 `function resolveEffect` / `const REGISTRY_INDEX` 之类查找逻辑（24 行）"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node E:/tmp/gsd-02-05/check-counts.cjs（barrel re-exports from ./registry / barrel has no lookup logic）"
        status: pass
    human_judgment: false
  - id: D3
    description: "五个动画类型名在 src/core-interfaces.ts（2154 行）与 types/index.d.ts（2942 行）双写齐全，且两侧都不出现 `addAnimation`（D-16）；由 tests/animation-templates.test.cjs 的组 9 双写断言在每次回归时守住"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（the dual-write assertion covers the five animation type names / every animation type ... mirrored / neither type file declares a user-facing animation call (D-16)）"
        status: pass
    human_judgment: false
  - id: D4
    description: "tests/run-all.cjs 逐个 spawn tests/*.test.cjs（6 个文件，含既有的 custom-id 回归）并汇总退出码；npm test 指向它，新增 gen:animations / gen:animations:check；依赖数保持 4 / 24"
    requirement: TPL-02
    verification:
      - kind: integration
        ref: "yarn test（6 files / 0 failed，exit 0）+ node E:/tmp/gsd-02-05/check-task3.cjs（OK task3）"
        status: pass
    human_judgment: false
  - id: D5
    description: "清单字段的语义正确性：easing 由 accel/decel 推导的口径、provenance 三态（sample 81 / derived 71 / handwritten 16）与计划 ASSUMPTION「42 条退场推导 + 45 条手写」的对应关系、以及 D-03 12 个布尔标志是否真的等价于 `assert-animation-templates.cjs` 的不变量"
    requirement: TPL-02
    verification: []
    human_judgment: true
    rationale: "本计划只能证明结构性事实（行数、排序、可解析、名字双写、退出码聚合）。清单字段的语义正确性（尤其 easing 与 provenance 标注）依赖 Phase 5 的 COM 实测与人工核对；计划本身已把「42 条退场是推导」标成未验证的 ASSUMPTION。"

# Metrics
duration: 14min
completed: 2026-11-16
status: complete
---

# Phase 02: 动画模板库与效果命名映射 — 计划 05 总结

**把 168 条模板收成可审计的 `MANIFEST.json`（4943 行、按 presetKey 排序、可直接喂给 Phase 5 的 COM 验证），把 D-15 三函数收成一个零逻辑 barrel，把五个动画类型名双写进两份公开类型文件并用一条新的双写断言守住，最后把测试接上 `tests/run-all.cjs` + `npm test` —— 从此 `npm test` 一次跑完六个回归文件。**

## Performance

- **Duration:** 14 min
- **Started:** 2026-11-16T18:47:00+08:00
- **Completed:** 2026-11-16T18:59:00+08:00
- **Tasks:** 3
- **Files modified:** 7（3 新建 + 4 修改），5348 insertions / 3 deletions

## Accomplishments

- `src/animations/MANIFEST.json`：168 行 × 28 字段，`{manifestVersion, generator, sourceOfTruth, notes, counts, templates}` 结构；分布 **entr 88 / emph 37 / exit 42 / path 1**，按 presetKey 字典序排序、键唯一。71 条 `source: 'derived'` 全部带非空 `sourcePresetKey`；42 条退场全部是 derived。清单里**没有** `hasAnimBg`（改记 `hasGrpId`，理由见决策）。
- 清单的两个「可反查」硬约束跑在生成脚本的 `verify()` 里：每行 `presetKey` / `presetClass` 必须能经 `getTemplateByPresetKey` 与模板表对上，每个 `effectNames[]` 必须能经 `resolveEffect(effect).presetKeys` 反查回该行 —— 不是抽样，是全量 168 行。
- `src/animations/index.ts`（24 行）只做再导出：D-15 三函数 + `ANIMATION_REGISTRY` + `getRegistryEntry`；无查找逻辑，`registry.ts` 仍是唯一权威（D-16：本阶段不新增用户可见入口）。
- 五个动画类型名双写进 `src/core-interfaces.ts`（2044 → 2154 行）与 `types/index.d.ts`（2832 → 2942 行），字段逐项抄 `registry.ts` 的内部类型；两侧都不出现 `addAnimation`。
- `tests/animation-templates.test.cjs` 从八组扩到九组：新增组 9「公开类型双写」—— 从 src 侧抽 `export interface Animation*` / `EffectMapping` / `Resolve*` 与 `export type AnimationDirection`，逐个要求 d.ts 有同名声明，再用固定的五个名字反向比对；缺名时先打 `MISSING-IN-DTS:` / `MISSING-IN-SRC:` 再记失败。断言总数 1110 行文件、退出 0（0 FAIL）。
- `tests/run-all.cjs`（87 行）逐个 spawn `tests/*.test.cjs`（6 个文件、含既有的 `tests/custom-id.test.cjs`），汇总为 `6 files / 0 failed`；头注释写明 `npm test` 依赖 `npm run build`（`dist/` 被 gitignore，干净检出没有构建产物）。
- `package.json` 只动 scripts：`test: node tests/run-all.cjs`、新增 `gen:animations` / `gen:animations:check`；`dependencies` 仍 4 项、`devDependencies` 仍 24 项。

## Task Commits

Each task was committed atomically:

1. **Task 1: 产出全库 168 条模板清单与对外 barrel** - `9646e257` (feat)
2. **Task 2: 公开动画类型双写并加双写断言** - `9584bfd0` (feat)
3. **Task 3: 接线测试运行器与 npm 脚本** - `ae519461` (chore)

**Plan metadata:** 随后由 `docs(02-05): complete [name] plan` 提交本 SUMMARY 与 STATE/ROADMAP 进度。

_Note: 非 TDD 计划（`workflow.tdd_mode` 关闭），三个任务各自一次提交，无 test→feat 拆分。_

## Files Created/Modified

- `src/animations/MANIFEST.json` — 新建，168 条清单 + counts/notes，4943 行 / 130931 字节，2 空格缩进、LF
- `src/animations/index.ts` — 新建，barrel（D-15 五符号），24 行
- `tests/run-all.cjs` — 新建，测试运行器（spawn + 退出码聚合 + N files / M failed），87 行
- `src/core-interfaces.ts` — 追加公开类型镜像（+110 行，2044 → 2154）
- `types/index.d.ts` — 追加同一组类型的命名空间内镜像（+110 行，2832 → 2942）
- `tests/animation-templates.test.cjs` — 追加 `dualWriteProblems()` 与组 9（+69 行，1041 → 1110），头注释「八组」改「九组」并补第 9 条
- `package.json` — scripts 三行改动（`test` 改指向 + 两条 gen 脚本），净 +3/-1

## Decisions Made

- **清单从代码推导、脚本不入库**：用 `loadTsModule` 在进程内装载 `registry.ts` + 四个模板模块生成清单，脚本留在 `E:/tmp/gsd-02-05/gen-manifest.cjs`（计划的 files_modified 不含 `scripts/*`），仓库里只入库产物；`--check` 可字节复算，产物与注册表永远同源。
- **`easing` 从 accel/decel 推导**：OOXML 十万分比 ÷100000 落到 0–1；115 条模板没有 accel/decel，记 `null` 而不是编 0。本阶段不开放缓动覆盖（D-23），清单只如实记录样本里已有的值。
- **用 `hasGrpId` 替代 `hasAnimBg`**：`<p:bldP>` 在 slide 级 `<p:bldLst>`、82 个 `<p:par>` 之外，且 grpId 已占位符化，库内还原不出「有没有 animBg」；能如实回答的是 grpId 占位符是否存在，`<p:bldLst>` 的再生属 Phase 3。
- **`effectNames` 与 `alternateFor` 分开记**：前者是「哪些效果名解析到这条模板」（109 个被引用 key、11 个被多条共用、59 条暂无），后者记 `alternates` 的备用指向（headShake / swing / wobble）。
- **barrel 零逻辑**：`index.ts` 只再导出，不缓存、不派生，库内部继续直接 `import … from './registry'`。
- **双写断言只比名字集合**：两文件本就有各自历史差异，整文件 diff 只会变噪音；断言守「五个名字两处都在」+ D-16，不做字段级 diff。
- **运行器不吞退出码**：`spawnSync(..., {stdio:'inherit'})`，`status === null` 计 1，汇总行 `N files / M failed`，任一非 0 则整脚本退出 1。
- **package.json 写回统一 LF**：该文件 blob 是 LF、工作区检出是 CRLF；按 CRLF 写回会让三行改动变成整文件改写。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - 计划 ASSUMPTION 与数据不符] 87 条新写模板的 `source` 标注**
- **Found during:** Task 1（生成清单）
- **Issue:** 计划的 ASSUMPTION 写「42 条退场是推导 + 45 条手写/机械变换」。实测（模板表现成数据）：42 条退场确实全部 `derived`（含 `sourcePresetKey`）✓，但剩下 45 条非退场新模板的标签是 entr 37（28 derived + 9 handwritten）+ emph 7 handwritten + path 1 derived —— 全库标签合计 **sample 81 / derived 71 / handwritten 16**，不是 42 / 45。
- **Fix:** 不改数据标签（标签由 02-03 的 provenance 决定，是事实），改措辞：清单 `notes` 写明「退场 42 条全部为推导（derived）」「非退场新模板中 28 条推导 + 16 条手写」「『推导』不是实测」，保留「推导」二字，未出现「实测得到」。
- **Files modified:** `src/animations/MANIFEST.json`（notes / counts）
- **Verification:** `check-counts.cjs` 断言 `all 42 exit rows are derived`、`every derived row has sourcePresetKey`（71 条）、清单文本含 `推导` 且不含 `hasanimabg`。
- **Committed in:** `9646e257`

**2. [Rule 3 - 计划未指定字段形态] `easing` 的形态与来源**
- **Found during:** Task 1
- **Issue:** 计划要求每行登记 `easing`，但 `src/animations/` 与 `scripts/*.cjs` 里都没有任何 easing 数据结构（只有 registry 注释提到 D-23 不开放覆盖），字段形态未定义。
- **Fix:** 从模板 XML 的 `accel` / `decel` 属性推导，存 `{accel: number[], decel: number[]}`（0–1，值 ÷100000），无则 `null`；口径写进清单 `notes`。
- **Files modified:** `src/animations/MANIFEST.json`
- **Verification:** `gen-manifest.cjs --check` 复算字节一致；`check-counts.cjs` 全绿。
- **Committed in:** `9646e257`

**3. [Rule 2 - 机械调整] `package.json` 写回统一 LF**
- **Found during:** Task 3
- **Issue:** 该文件工作区检出为 CRLF 而 blob 为 LF；直接按 CRLF 写回会让「改 3 行」变成整文件改写（此前两个类型文件已踩过同款坑）。
- **Fix:** 用一次性脚本改 scripts 后统一 LF 写回，净 diff +3/-1，键顺序不变。
- **Files modified:** `package.json`
- **Verification:** `git diff --numstat package.json` = `3 1`；`check-task3.cjs` 全绿；`node -e` 断言 JSON 可解析、依赖 4 / 24。
- **Committed in:** `ae519461`

---

**Total deviations:** 3 auto-fixed（Rule 1 ×1、Rule 2 ×1、Rule 3 ×1）
**Impact on plan:** 无功能范围变化。第 1 条只改措辞、不动数据；第 2 条是计划留白处的实现选择（形态与口径写进清单 notes，可复算）；第 3 条是行尾卫生。

## Issues Encountered

- **首轮类型补丁把两个类型文件写成纯 CRLF。** 脚本按「检测行尾后整文件重写」处理，`git diff` 一度显示 `src/core-interfaces.ts` 4198 行、`types/index.d.ts` 5774 行的整文件改写；`git diff --ignore-cr-at-eol --numstat` 证明实际只是 110/0 两处插入。用 `git checkout -- src/core-interfaces.ts types/index.d.ts` 还原后，把补丁脚本改成字节透明（原样读、原样写、插入块本身是 LF），最终 diff 只有 +110/+110 两处插入。教训：这两个文件在 blob 里是 LF，任何脚本都必须原样写回、不得重新归一化行尾。
- 一次 `node -e` 校验里因为 bash 引号把正则的 `\b` 吃掉，误报五个类型名「缺失」；改成写成独立脚本（`check-dualwrite.cjs`）后全绿 —— 终态校验一律走脚本文件，不再用 `node -e` 内联正则。
- 无阻塞问题；全部门禁一次通过。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **02-06（REQUIREMENTS 备注）** 可以直接引用：清单 168 行、`derived` 71 / `handwritten` 16 / `sample` 81；「42 条退场是推导」是**未验证的 ASSUMPTION**，不要写成实测；`easing` 是从 accel/decel 推导的 0–1 值，不是 PowerPoint 实测缓动曲线。
- **Phase 3** 拿 `<p:bldLst>` 的再生：清单里只有 `hasGrpId`，`hasAnimBg` 无法从库内数据还原，别把它当成遗漏字段。
- **Phase 4** 才能新增 `slide.addAnimation`：本计划刻意让两份类型文件都不出现该名字，双写断言里的 D-16 检查会在 Phase 4 前一直挡着 —— Phase 4 要落地时必须同时改断言（放宽 D-16）否则回归会红，这是设计意图，不是意外。
- **Phase 5** 直接用 `MANIFEST.json` 做 COM 实测清单：168 行按 presetKey 排序，`defaultDuration` / `easing` / `effectNames` 都在行内。
- **`npm test` 的前置条件**：必须先 `npm run build`（`tests/custom-id.test.cjs` 装载 `dist/pptxgen.cjs.js`，而 `dist/` 被 gitignore）。

## Self-Check: PASSED

- 清单：`node E:/tmp/gsd-02-05/check-counts.cjs` → `manifest has 168 rows: 168`、`distribution ... = 88/37/42/1`、`rows sorted by presetKey`、`presetKeys unique: 168`、`manifest has no hasAnimBg`、`manifest lines >= 1680: 4944`；`gen-manifest.cjs --check` → `OK manifest up to date (168 rows)`（exit 0）。
- provenance：`source label counts: {"sample":81,"handwritten":16,"derived":71}`、`every derived row has sourcePresetKey: 71`、`all 42 exit rows are derived: 42`。
- 双写：两个文件各 `declares all five animation type names: []`、各 `does not declare addAnimation`；`node tests/animation-templates.test.cjs` → `ALL ANIMATION TEMPLATE TESTS PASS`（含四条组 9 断言，0 FAIL，exit 0）。
- barrel：`barrel re-exports from ./registry`、`barrel has no lookup logic`、`barrel lines >= 20: 25`（`wc -l` 24 行正文）。
- 运行器：`node tests/run-all.cjs` → `6 files / 0 failed`（exit 0）；`node E:/tmp/gsd-02-05/check-task3.cjs` → `OK task3`（run-all 87 行、含 `tests/custom-id.test.cjs` / `npm run build` / `dist/pptxgen.cjs.js` 字面量、只用 fs/path/child_process）。
- npm 脚本：`scripts.test === node tests/run-all.cjs`、`gen:animations` / `gen:animations:check` 两条齐；`dependencies 4` / `devDependencies 24` 未变。
- 门禁退出码：`node tests/run-all.cjs` 0、`node tests/animation-templates.test.cjs` 0、`node scripts/gen-animation-templates.cjs --check` 0、`npx tsc --noEmit` 0（`grep -c "error TS"` = 0，既有 `types/index.d.ts(2665,20)` TS2320 债务保持原样）、`yarn run build` 0、`yarn test` 0。
- 未触碰：`src/animations/registry.ts`、四个模板表模块、`scripts/*`、`tests/animation-{registry,params,direction,exit}.test.cjs`、`tests/load-animation-module.cjs`、`.planning/**` 之外无改动；`demos/node/demo.js` 与既有未跟踪文件原样保留。

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-16*
