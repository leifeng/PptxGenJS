---
phase: 05-powerpoint
plan: 01
subsystem: animation
tags: [animation, validation, pptx, oxml, timing, static-analysis, pure-function]

requires:
  - phase: 02-animation-template-library
    provides: 动画模板库与效果命名映射（ANIMATION_REGISTRY / TEMPLATE_TABLES，168 张模板 / 117 个效果名）
  - phase: 03-xml
    provides: 页面 <p:timing> 的拼接形态（cTn 编号、grpId、p:bldP、p:spTgt）
  - phase: 04-api
    provides: 整页动画入口与写盘注入（makeXmlSlide 产出的页面 XML 形态）
provides:
  - validateAnimationTiming(slideXml, ctx) —— 纯函数校验面：返回七条规则的清单，从不抛错（D-01 / D-04）
  - getEffectByPreset(presetClass, presetID) —— 模板库的只读查询快照（R6 的依赖）
  - tests/animation-validation.test.cjs —— 七条规则逐条可变红的回归（90 项检查）
  - 05-02 的闸门可以直接复用这份清单（D-10 / D-11）
affects: [05-02 闸门, 05-04 COM 实测, 05-06 回归套件, phase-06]

actuals:
  tokens: 12599   # chars/4 over the realized diff of the 4 task commits
  tasks: 3
  commits: 4       # 任务提交数（写本 SUMMARY 时的测量值：git rev-list --count plan_head_before..HEAD = 4）；此后另有 2 个 docs 提交（本 SUMMARY 提交 + 元数据提交），范围总计数为 6

tech-stack:
  added: []
  patterns:
    - 纯函数校验层：只读入参、只返回值，检查结果用清单表达而不是异常（D-01 / D-04）
    - 自带轻量 XML 扫描器：只抽标签名与属性，不认 DTD / 外部实体，零第三方依赖（D-03）
    - 规则表是文件内的常量，顺序固定且不导出（D-05 / D-06）

key-files:
  created:
    - src/animations/validate.ts
    - tests/animation-validation.test.cjs
  modified:
    - src/animations/registry.ts
    - src/animations/index.ts

key-decisions:
  - 查模板库的只读查询放 registry.ts，校验器只依赖 registry 加自己的扫描器 —— 依赖面收窄到 D-03 允许的范围
  - 查表用 Set 快照而不是 Object.hasOwn —— 本仓库 tsconfig 的 lib 只到 es2015 / es2017.object，Object.hasOwn 编译不过
  - 组合体判定取「模板正文里带 presetID 的行为节点 >= 2」或「命中组合体效果名的成员模板」两条线索的或 —— 库里每张模板只有一个行为节点，组合体的两段来自两张模板（D-13）
  - expectedDuration 取最深层全部 cTn 的 delay+dur 最大值，而不是第一个 —— p:set 的辅助 cTn(dur=1) 与 p:animEffect 的 cTn(dur=500) 同深度
  - 解析失败落成 R1 的 fail（fail-closed），其余规则 na —— 绝不把「解析不了」报成 pass 或静默跳过
  - 上下文里的单条效果配置单独起 AnimationValidationContextEffect（结构与计划里的内联对象一致），公开类型更好引用

patterns-established:
  - 规则清单：每条规则一个 pass / fail / na，外加违规项（message + fixHint + 定位）
  - na 表示「没有适用数据」，与 fail（数据自相矛盾）严格区分（D-27）
  - 违规项必须带定位（节点序号 + 属性值）与修复提示（D-08 / D-09）

requirements-completed: []

coverage:
  - id: D1
    description: "模板库的只读查询 getEffectByPreset(presetClass, presetID)：命中与否、presetKey 清单、是否组合体、是否路径类、模板张数；查不到就是查不到，从不抛错"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景六：注册表查询 getEffectByPreset"
        status: pass
    human_judgment: false
  - id: D2
    description: "纯函数校验面 validateAnimationTiming(slideXml, ctx?)：只读页面 XML 与模板注册表，产出一份七条规则的清单，从不抛错"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景一：正常页面（七条规则全 pass）"
        status: pass
    human_judgment: false
  - id: D3
    description: "七条规则各自可单独变红：每条注入一个违规项后，目标规则 fail、其余六条仍 pass"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景二：逐条注入一个违规项"
        status: pass
    human_judgment: false
  - id: D4
    description: "na 与 pass 的区分：没有适用数据一律 na；R2 成对断言（整个 p:bldLst 缺失是 na，p:bldLst 在但没有 p:bldP 是 fail）"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景三：没有适用数据 + 场景四：R2 的 na 与 fail"
        status: pass
    human_judgment: false
  - id: D5
    description: "解析失败 fail-closed：截断的 XML 不抛错，ok=false，R1 报出「XML 无法解析」，其余规则 na"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景五：截断的 XML 不抛错"
        status: pass
    human_judgment: false
  - id: D6
    description: "报告字段契约固定：ok / pageNumber / skipped / skipReason / rules[] / effects[]；规则项 rule / title / status / violations；违规项 message / fixHint；效果项 index / presetID / presetClass / trigger / expectedDuration / targetSpid"
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-validation.test.cjs#场景一：报告字段契约逐键核对"
        status: pass
    human_judgment: false
  - id: D7
    description: "既有动画能力零破坏：全量 14 个测试文件 / 0 失败，注册表 1564/1564，tsc --noEmit 干净"
    verification:
      - kind: integration
        ref: "node tests/run-all.cjs（14 files / 0 failed） + node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json"
        status: pass
    human_judgment: false

duration: 20 min
completed: 2026-11-19
status: complete
---

# Phase 05 Plan 01: 动画时序静态校验面 Summary

**把一页幻灯片的 `<p:timing>` 变成一份七条规则的清单（pass / fail / na），纯函数、零第三方依赖、从不抛错**

## Performance

- **Duration:** 20 min
- **Started:** 2026-11-19T08:40:56Z
- **Completed:** 2026-11-19T09:01:40.187Z
- **Tasks:** 3
- **Files modified:** 4（另加本 SUMMARY）

## Accomplishments

- `src/animations/registry.ts` 新增 `getEffectByPreset(presetClass, presetID)`：按 (presetClass, presetID) 这一对查模板库的只读快照，粒度不掺 `presetSubtype`；查不到就是查不到，返回 `found=false` / `templateCount=0`，**从不抛错**。
- `src/animations/validate.ts`（1097 行）新增 `validateAnimationTiming(slideXml, ctx?)`：自带轻量 XML 扫描器（只抽标签名与属性，不认 DTD / 外部实体，不读文件、不发网络），七条规则按固定顺序给出 `pass` / `fail` / `na` 与逐条违规项。
- 报告字段固定为 `ok` / `pageNumber` / `skipped` / `skipReason` / `rules[]` / `effects[]`；`rules[]` 项是 `rule` / `title` / `status` / `violations[]`，违规项是 `message` + `fixHint`，`effects[]` 项是 `index` / `presetID` / `presetClass` / `trigger` / `expectedDuration` / `targetSpid`。
- 规则顺序固定：`cTn-id-unique` → `grpId<->bldLst` → `spid-exists` → `nodeType-valid` → `first-effect-not-afterEffect` → `presetClass-aligned` → `effect-count-matches`。
- **没有适用数据一律 na，绝不报成 pass**；解析不了就落成 R1 的 fail（fail-closed），其余规则 na —— 截断的 XML 不抛错、`ok=false`、R1 报出「XML 无法解析」。
- `expectedDuration` 是毫秒（最深层 cTn 的 delay + dur），读不出来就是 `null`，不编造；`trigger` 用库内口径 `click` / `meantime` / `auto`（COM 侧的 click/with/after 口径留给 05-04）。
- 新增 `tests/animation-validation.test.cjs`（90 项检查）：七条规则各自注入一个违规项后单独变红、其余仍 pass；`p:bldLst` 缺失是 na 与 `p:bldLst` 在但没有 `p:bldP` 是 fail 成对断言；无数据时七条规则全是 na。
- 回归零破坏：`node tests/run-all.cjs` → **14 文件 / 0 失败**；`tests/animation-registry.test.cjs` → 1564/1564；`tsc --noEmit` 干净；新增/改动文件 eslint 无告警。

## Task Commits

每个任务一次提交：

1. **Task 1: 注册表只读查询 getEffectByPreset** - `e9c5495e` (feat)
2. **Task 2: 纯函数校验面 validate.ts（七条规则 + 自带扫描器）** - `4d4c4f0b` (feat)
3. **Task 3: 逐条违规项的回归测试** - `4523239f` (test)
4. **Task 3 补充: R6 依赖的注册表查询契约** - `ebb16446` (test)

**Plan metadata:** 随本 SUMMARY 一并提交的 `docs(05-01)` 提交（含 STATE.md / ROADMAP.md）。

_Note: 任务 3 拆成两次提交 —— 前三次提交之后补了 4 条直接针对 `getEffectByPreset` 的断言（Task 1 的验收点本来没有直接断言位）。_

## Files Created/Modified

- `src/animations/validate.ts`（新建，1097 行）—— 纯函数校验面：XML 扫描器 + 七条规则 + 报告结构；只依赖 `./registry`。
- `src/animations/registry.ts`（+137 行）—— 新增 `getEffectByPreset` 与它的两个只读辅助函数；既有四个导出逐字节不变。
- `src/animations/index.ts`（+15 行）—— 桶文件转发 `getEffectByPreset` 与 `validateAnimationTiming` 加八个公开类型，无任何逻辑。
- `tests/animation-validation.test.cjs`（新建，380 行）—— 90 项检查：正常页、逐条违规项、无适用数据、na 与 fail 的成对断言、截断 XML 不抛错、注册表查询契约。

## Decisions Made

- **只读查询放 registry.ts**：查模板库是注册表的职责，校验器只依赖 registry 加自带扫描器 —— 这样 D-03 的依赖面最窄，也避免校验器反过来依赖引擎（D-01 纯函数 + 不形成循环依赖）。
- **查表用 Set 快照而不是 `Object.hasOwn`**：本仓库 tsconfig 的 `lib` 是 `dom` / `es2015` / `es2017.object`，没有 es2022.object，`Object.hasOwn` 编译不过（TS2550）；`new Set(Object.keys(...))` 同时过 tsc 与 eslint。
- **组合体判定取两条线索的或**：模板正文里带 `presetID` 的行为节点 >= 2，或该 presetKey 是某个组合体效果名（backIn* / backOut* / tada）的成员模板 —— 库里每张模板只有一个行为节点，组合体的两段来自两张模板，只看其中一条会漏判。
- **`expectedDuration` 取最深层全部 cTn 的最大值**：`<p:set>` 的辅助 cTn（dur=1）与 `<p:animEffect>` 的 cTn（dur=500）同深度，只取第一个会把 500 读成 1。
- **解析失败落成 R1 的 fail**：这是 fail-closed，也是计划的硬约束（不得把「无适用数据」报成 pass、不得静默跳过不可解析的页）。
- **公开类型拆出 AnimationValidationContextEffect**：结构与计划里的内联对象一致，但调用方可以单独引用这一条效果的配置类型。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] `Object.hasOwn` 在本仓库编译不过，改用 Set 快照**
- **Found during:** Task 2（写 validate.ts）
- **Issue:** `tsconfig.json` 的 `lib` 只到 `dom` / `es2015` / `es2017.object`，`Object.hasOwn` 是 es2022 的 API —— `tsc --noEmit` 报 `TS2550: Property 'hasOwn' does not exist on type 'ObjectConstructor'`（registry.ts 与 validate.ts 各一处）。
- **Fix:** 改成 `const TEMPLATE_CLASS_NAMES: Set<string> = new Set<string>(Object.keys(TEMPLATE_TABLES))` 与 `const TRIGGER_NODE_TYPES: Set<string> = new Set(Object.keys(TRIGGER_BY_NODE_TYPE))`，查表一律走 `.has(...)`。
- **Files modified:** `src/animations/registry.ts`, `src/animations/validate.ts`
- **Verification:** `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` → exit 0
- **Committed in:** `e9c5495e` / `4d4c4f0b`

**2. [Rule 1 - Bug] `expectedDuration` 读成 1 而不是 500**
- **Found during:** Task 3（写回归测试）
- **Issue:** 取「最深的那个 cTn」时只保留了第一个同深度节点，而 `<p:set>` 的辅助 cTn（dur=1）与 `<p:animEffect>` 的 cTn（dur=500）同深度 —— 500 ms 的效果被读成 1 ms。
- **Fix:** 改成收集最深层的**全部** cTn，`expectedDuration` 取其中 `delay + dur` 的最大值；读不出来仍然是 `null`。
- **Files modified:** `src/animations/validate.ts`
- **Verification:** 正常页断言 `expectedDuration` 等于配置里的 500
- **Committed in:** `4d4c4f0b`

**3. [Rule 3 - Blocking] 回退 eslint --fix 顺手改掉的存量代码**
- **Found during:** Task 1（提交前的 lint 环节）
- **Issue:** 对 `src/animations/registry.ts` 跑 `eslint --fix` 时，工具顺手把文件里 19 处与本计划无关的存量写法改了（`indexOf` → `includes`、`Object.assign` → 对象展开、`type` → `interface`、`Object.prototype.hasOwnProperty.call` → `Object.hasOwn`），既越界也会破坏计划要求的「既有导出逐字节不变」。
- **Fix:** 把文件重建为「HEAD 版本 + 本计划新增块」，现在的 `git diff` 是 137 行纯新增、0 删除，`getRegistryEntry` / `listEffects` / `resolveEffect` / `getTemplateByPresetKey` 四行与 HEAD 逐字节一致。
- **Files modified:** `src/animations/registry.ts`
- **Verification:** `git diff --stat src/animations/registry.ts` → 137 insertions / 0 deletions；注册表测试 1564/1564 全过
- **Committed in:** `e9c5495e`

---

**Total deviations:** 3 auto-fixed（1 blocking、1 bug、1 blocking）
**Impact on plan:** 三处都是「不改就过不了编译 / 跑不对 / 越界」的问题，修复范围都压在本计划新增或直接触碰的代码上，没有夹带任何无关改动。

## Issues Encountered

- 本机没有 bash 与 jq：`gsd_run` 是 POSIX sh 脚本，改成直接 `node C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs`（同一入口），JSON 手工解析；**没有**因此跳过任何一步（路线图更新仍按 `reason != missing_phase_details` 判失败关闭）。
- git 没有配置 `user.name` / `user.email`：提交时用 `-c user.name=zcl -c user.email=289528400@qq.com`（与仓库既有作者一致），不动全局也不动仓库配置。
- `src/animations/registry.ts` 在 HEAD 上就有 22 处 eslint 报错（存量债，见下一节）。按范围边界没有修，也没有借机改那四个受保护的导出。

## Known Stubs

None —— `src/animations/validate.ts` 里没有占位实现：七条规则全部有实现，并且各自有一个「注入违规项 → 该规则 fail、其余 pass」的测试。

（计划范围外、已登记但**未修**的存量问题：`.planning/phases/05-powerpoint/deferred-items.md` 记录了 `src/animations/registry.ts` 在 HEAD 上就存在的 22 处 eslint 报错。它们不来自本计划，也不影响本计划目标；批量修它们要顺带动 tsconfig 的 `lib`，属于架构级决定。）

## Requirements

- **VLD-01**（本计划声明）：**未标记完成**。VLD-01 同时被 05-02 / 05-03 / 05-06 声明，按共享需求闸门要等这些计划都产出 SUMMARY 才勾选，`REQUIREMENTS.md` 里保持 Pending。

## Security Notes

- **T-5-01（外部页面 XML 进校验器）**：扫描器只做「标签名 + 属性」的抽取 —— 不解析外部实体、不认 DTD、不读文件、不发网络；遇到 `<!DOCTYPE` / `<!ENTITY` 一律按解析失败处理（fail-closed），绝不静默通过。
- **T-5-02（错误信息回显）**：任何写进 `message` 的属性值先转义 `&` `<` `>`；校验器只读不改，**从不回写 XML**（D-38：报告只活在内存里，不落盘）。
- **T-5-SC（依赖面）**：零新增运行时依赖 —— 没有引入任何第三方 XML 库。

## Next Phase Readiness

- 05-02 可以直接复用 `validateAnimationTiming` 的清单做闸门（D-10 在 `makeXmlSlide()` 拦，D-11 用 `pptx.options.validateAnimations = false` 关闭）。
- 05-04 的 COM 实测可以直接拿报告里的 `effects[]` 对齐 `MainSequence` 的效果数（D-26 口径：带 presetID 的行为节点个数）。
- 05-06 的回归套件可以复用 `tests/animation-validation.test.cjs` 的「注入一个违规项」手法。
- 阻塞：无。

## Self-Check: PASSED

- **产出文件全部存在**（等价的 `[ -f ]` 检查）：`src/animations/registry.ts` / `src/animations/validate.ts` / `src/animations/index.ts` / `tests/animation-validation.test.cjs` / `.planning/phases/05-powerpoint/05-01-SUMMARY.md` —— 全部 YES。
- **提交都在 HEAD 的祖先链上**（`git merge-base --is-ancestor`）：`e9c5495e` / `4d4c4f0b` / `4523239f` / `ebb16446` / `7bd5851c` —— 全部 YES。
- **提交范围可解析**：`gsd-tools check evaluation-scope --plan "05-01" --commits-only --raw` → `status: resolved`，列出本计划的 4 个任务提交 + 本 SUMMARY 的 docs 提交。
- **计划级验证命令重跑全绿**：
  - `node node_modules/typescript/bin/tsc --noEmit -p tsconfig.json` → 退出码 0
  - `node tests/animation-validation.test.cjs` → 退出码 0（合计 90 项检查，失败 0 项）
  - `node tests/animation-registry.test.cjs` → 退出码 0（ALL PASS: 1564/1564 checks passed）
  - `node tests/run-all.cjs` → 退出码 0（14 files / 0 failed）
- **需求闸门**：`requirements.ready-ids` → `ready: []` / `blocked: ["VLD-01"]` —— VLD-01 被 05-02 / 05-03 / 05-06 共用，按共享需求闸门不在本计划勾选；frontmatter 的 `requirements-completed: []` 与磁盘上的 `REQUIREMENTS.md` 状态一致。
- **无缺项**：计划里的三个任务、七条规则、报告字段契约、`tsc` 与三个测试入口全部通过。

---
*Phase: 05-powerpoint*
*Completed: 2026-11-19*