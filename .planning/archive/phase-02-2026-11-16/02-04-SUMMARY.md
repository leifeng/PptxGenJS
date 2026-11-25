---
phase: 02-animation-template-library
plan: 04
subsystem: animations
tags: [pptx, ooxml, timing, template, mapping, registry, resolver, direction, params, d20, d11, d12, d13, d15, d18, d21, d23, validation, prototype, typescript]

requires:
  - phase: 02-animation-template-library
    plan: 01
    provides: 查找面三函数雏形 `resolveEffect` / `getTemplateByPresetKey` / `listEffects`、presetKey 直通（entr:10:0 ⇔ fadeIn 一对等价性证明）、`tests/load-animation-module.cjs` 的 `loadTsModule`
  - phase: 02-animation-template-library
    plan: 02
    provides: 123 条模板表（entrance 51 / emphasis 30 / exit 42）、`PRESET_CLASS` 四个家族常量的语义来源、生成器与 `--check` 幂等闸门
  - phase: 02-animation-template-library
    plan: 03
    provides: 全库 168 条模板（entr 88 / emph 37 / exit 42 / path 1）、注册表 92 条效果名映射、方向绑定断言与 provenance 约定
provides:
  - src/animations/registry.ts：117 条效果名映射（入场 58 / 退场 46 / 强调 12 / 路径 1），D-12 全字段形态（effect / type / presetKeys / direction / directionEncoding / match / degraded / degrade / note / source / paramsRules / alternates / defaultFill / defaultDuration）
  - src/animations/registry.ts：`DIRECTION_LANDINGS` 方向落表，逐条转写文档 §5.3 —— 方向 key 落到具体效果名（fadeIn+right→fadeInLeft 等 8 个家族），fx 家族方向落到 `--ppt-reveal-pos` / `--ppt-strip-angle` / `--ppt-motion-*` / `--ppt-peek-*` / `--ppt-wipe-*` 参数组合
  - src/animations/registry.ts：四道输入闸门（未知效果名抛错并列出全部 117 个名字 / 方向两种写法互斥 / params 键值白名单与 D-20 区间 / 原型属性名防御），错误文案统一 `ERROR: <api>() error: …`
  - src/core-enums.ts：`PRESET_CLASS` 枚举（ENTR / EXIT / EMPH / PATH），注册表与测试两侧都经它判定家族，不再靠字符串比对
  - tests/animation-registry.test.cjs（207 行 / 1555 条断言）：117 条全量、家族计数、presetKeys 全命中、presetClass ↔ type 一致、组合体长度、两条查询路径逐字节一致
  - tests/animation-direction.test.cjs（277 行 / 100 条断言）：§5.2 互斥、§5.3 方向落地、§4.3 注意力无方向、§6.2 参数键集
  - tests/animation-params.test.cjs（196 行 / 48 条断言）：§6/D-20 键值区间、§8 第①⑦⑧项、D-23 默认时长、§8 第⑨项 defaultFill
affects: [02-05-public-surface, 02-06-requirements-notes, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification]

actuals:
  tokens: 70602
  tasks: 3
  commits: 3

plan_head_before: 0536862ee14ae03445844cf96b6c803470340d13
plan_head_after: 4a51c7ccb8c4ada8c3da4bf18db29cbafadb46bd

tech-stack:
  added: []
  patterns:
    - 映射表「一条一行、字段可审计」：每行自带 match / note / source（或 degraded + degrade），近似与降级都在数据层留痕，运行期再由解析器转成 warning（D-11）
    - 方向落地查表：方向不改模板体、不引第七个占位符（D-09），而是在 `DIRECTION_LANDINGS` 里查「方向值 → 目标效果名 / 参数组合」，解析器只做转发
    - 输入闸门前置：所有校验在解析器入口完成，校验失败即抛错并附「可用取值清单」，绝不静默降级到最近似项
    - 默认值归一在注册循环里做（directionEncoding='none'、defaultFill='hold'、defaultDuration 按 D-23 三档），行数据只写「非默认」的部分
    - 原型防御：registry 用 `Object.create(null)` 建表，危险名在查表前拒绝，查表一律 `Object.prototype.hasOwnProperty.call`

key-files:
  created:
    - tests/animation-registry.test.cjs
    - tests/animation-params.test.cjs
    - tests/animation-direction.test.cjs
  modified:
    - src/animations/registry.ts
    - src/core-enums.ts
    - tests/animation-templates.test.cjs

key-decisions:
  - "117 条映射全部带 source: 'animation-format.md §4.x（D-18）'，并在 note 写明「117↔模板」是推导结论（文档中 preset / presetKey / entr: 出现 0 次），留待 Phase 5 COM 实测 —— 对应四条 ASSUMPTION 的第一条"
  - "backIn*（放大滑入）组合体定为「滑入模板 + entr:54:0 缩放基座」而不是复用弹跳基座：backIn 的视觉主轴是缩放（scale），弹跳基座会引入文档未描述的弹跳弧线，故 presetKeys 取 [entr:2:5/2:6/2:4/2:7, entr:54:0] 并标 match='approx' + degraded"
  - "tada 组合体 [emph:6:0, emph:32:0]＝放大 150% 基座 + 旋转振荡；swing ⇒ emph:32:0（10 次旋转振荡）、headShake ⇒ emph:34:0（绕 Y 轴转头）、wobble ⇒ emph:36:0（摆动 + 轻微旋转）、pulse ⇒ emph:26:0（105% 一次脉动）；五条全部 match='approx' + degraded + degrade 文案（§7.2 只给近似建议）"
  - "fxWipeIn / fxWipeOut 的方向只允许写法 B（参数）：`resolveEffect('fxWipeIn', { direction })` 直接抛错，因为文档 §5.3 给擦除家族的方向定义就是四个 `--ppt-wipe-*` 变量的组合，给方向 key 会让两种写法并存（§5.2、§8 第⑧项）"
  - "`directionEncoding` 收成三值 'key' | 'params' | 'none'：'none' 让「该效果不声明方向」成为显式事实，注意力 12 条据此显式拒绝方向（§4.3），而不是靠 undefined 隐式判断"
  - "参数值白名单走形状正则（裸数字 / px / % / deg / `var(--ppt-*)` / `calc(var(--ppt-*) * -1)` / 两段坐标），先形状后区间：形状不过关不进入 min/max 比较，错误信息能直接指出该写哪种形状"
  - "默认时长按 D-23 三档由注册循环填：fxAppear 100 ms、其余 fx* 700 ms、animate.css 家族 1000 ms；fxDissolve 的缓动在条目 note 里声明锁定，不开放覆盖参数"
  - "D-21 阶段边界写进 `resolveEffect` 的文档注释：Phase 2 仅承担 §8 的 ①（目录内且大小写敏感）②（type 与家族一致）⑦（参数键与字符串值）⑧（方向只写一种）；③ elId ④ id 唯一 ⑤ 时长 ≥1 ⑥ delay ≥0 ⑦ 触发/缓动/填充值合法性属于 Phase 3/4，本阶段不假装覆盖"

patterns-established:
  - "错误文案三段式：`ERROR: <api>() error: <被拒的输入（经 encodeXmlEntities 转义）> … 可用取值（共 N 个）：<全量不截断>`；N 由 `listEffects()` / `listPresetKeys()` 实时算，加条目时无需改文案"
  - "测试即规格：三个断言文件各自把文档章节号写进检查标签（§5.2 / §5.3 / §4.3 / §6.2 / §8 第①项），失败信息自带「去看哪一节」"
  - "计数断言双端固定：测试内嵌 117 个名字的完整清单并按家族分组，注册表少一条或多一条都会在名字清单比对处报到具体名字，而不是只报总数不符"

requirements-completed: [TPL-02, TPL-05]

coverage:
  - id: D1
    description: "注册表收齐 117 条效果名映射，家族分布 入场 58 / 退场 46 / 强调 12 / 路径 1，126 个 presetKey 引用全部可解析"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-registry.test.cjs（the registry maps 117 effect names / in 58 / out 46 / attention 12 / path 1 / every presetKey resolves）"
        status: pass
    human_judgment: false
  - id: D2
    description: "两条查询路径一致：resolveEffect(name).templates[0] 与 getTemplateByPresetKey(presetKeys[0]) 逐字节相同，且模板 presetClass 与条目 type 经 PRESET_CLASS 判定一致"
    requirement: TPL-05
    verification:
      - kind: unit
        ref: "node tests/animation-registry.test.cjs（effect name path and presetKey path agree byte for byte / presetClass agrees with type via PRESET_CLASS）"
        status: pass
    human_judgment: false
  - id: D3
    description: "方向只写一种：方向 key 与方向参数混用被拒，fxWipeIn/fxWipeOut 只收参数写法；§5.3 的方向落地逐条可查（含四角落与六变量 peek 组合）"
    requirement: TPL-05
    verification:
      - kind: unit
        ref: "node tests/animation-direction.test.cjs（direction written only one way / §5.3 landings / attention has no direction / §6.2 param keys）"
        status: pass
    human_judgment: false
  - id: D4
    description: "参数闸门：D-20 之外的键被拒、值必须是字符串、形状白名单、数值有限且落在 §6 区间；未知效果名抛错并列出全部 117 个名字；原型属性名一律拒绝"
    requirement: TPL-05
    verification:
      - kind: unit
        ref: "node tests/animation-params.test.cjs（params key/value gate / all 117 names in the unknown-name message / __proto__ constructor prototype rejected）"
        status: pass
    human_judgment: false
  - id: D5
    description: "退场模板的语义正确性（终态真的隐藏、动作真的反向）与「117↔模板」映射的语义正确性"
    requirement: TPL-02
    verification: []
    human_judgment: true
    rationale: "本计划只能证明结构性特征（presetClass、presetKeys、方向落地、默认填充）。语义正确性依赖 PowerPoint 打开后的实际表现，D-08 已把该项交给 Phase 5 的 COM 实测；四条 ASSUMPTION 均在此列。"

# Metrics
duration: 22min
completed: 2026-11-16
status: complete
---

# Phase 02: 动画模板库与效果命名映射 — 计划 04 总结

**注册表补齐到文档 §4 的全部 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1），并把解析面加固成四道会抛错的闸门：未知名、方向两种写法混用、参数越界或越清单、原型属性名——每条错误都回列全部可用取值，绝不静默降级。**

## Performance

- **Duration:** 22 min
- **Started:** 2026-11-16T18:18:00+08:00
- **Completed:** 2026-11-16T18:40:00+08:00
- **Tasks:** 3
- **Files modified:** 6（3 新建 + 3 修改）

## Accomplishments

- `src/animations/registry.ts` 从 92 条扩到 **117 条**，家族分布与文档 §4 完全对齐（58 / 46 / 1 入场退场路径，强调从 7 补到 12）；126 个 presetKey 引用全部经 `getTemplateByPresetKey` 命中，0 条悬空。
- 新增 `DIRECTION_LANDINGS`：把文档 §5.3 的「方向值 → 具体 key / 具体参数组合」整表转写进代码。方向 key 家族（fade / zoom / bounce / rotate / slide / back / lightSpeed）落到具体效果名；fx 家族落到 `--ppt-reveal-pos` / `--ppt-strip-angle` / `--ppt-motion-*` / `--ppt-peek-*` / `--ppt-wipe-*`。方向不改模板体，也不引第七个占位符（D-09）。
- 解析器加四道闸门：未知效果名（`ERROR: resolveEffect() error: 未知效果名 "…"…可用效果名（共 117 个）：…`，全量不截断）、方向两写法互斥（§5.2 / §8 第⑧项）、params 键值白名单 + D-20 区间（§6 / §8 第⑦项）、`__proto__` / `constructor` / `prototype` 前置拒绝（查表一律 `hasOwnProperty`，注册表 `Object.create(null)`）。
- 降级一律带话（D-11）：`match !== 'exact'` 或条目 `degraded` 为真时返回 `degraded: true` + 非空 `warnings` + 条目 `degrade` 文案，永不抛错、永不静默。
- `src/core-enums.ts` 增 `PRESET_CLASS`；注册表侧与测试侧都经它判定家族（entr / exit / emph / path），不再有裸字符串比 family 的写法。
- 三个新断言文件共 **1703 条断言**：`animation-registry`（1555）、`animation-direction`（100）、`animation-params`（48），全部把文档章节号写进检查标签，失败信息自带「去看哪一节」。

## Task Commits

Each task was committed atomically:

1. **Task 1: 补齐 117 条映射 + `PRESET_CLASS` 枚举** - `461dee91` (feat)
2. **Task 2: 解析器四道校验闸门** - `75a7c47c` (feat)
3. **Task 3: 方向与参数两个专用断言文件** - `4a51c7cc` (test)

**Plan metadata:** `fbb6bc8c` 本 SUMMARY（docs: complete 02-04）＋ `53379082` STATE/ROADMAP 进度更新（docs: update STATE and ROADMAP progress after 02-04）

## Files Created/Modified

- `src/animations/registry.ts` — 117 条映射、`D20_PARAMS_RULES`、`DIRECTION_LANDINGS`、四道闸门、D-21 边界注释（1199 → 2055 行）
- `src/core-enums.ts` — 追加 `PRESET_CLASS` 枚举（816 → 831 行）
- `tests/animation-registry.test.cjs` — 新建，117 条全量 / 家族计数 / 两条查询路径一致
- `tests/animation-direction.test.cjs` — 新建，§5.2 互斥 + §5.3 落地 + §4.3 注意力无方向
- `tests/animation-params.test.cjs` — 新建，§6/D-20 键值区间 + §8 第①⑦⑧项 + D-23 时长
- `tests/animation-templates.test.cjs` — 4 行调整（见「偏差」第 1 条）

## Decisions Made

- **117↔模板是推导结论**：权威文档里 `preset` / `presetKey` / `entr:` 出现 0 次，每条映射都标 `source: 'animation-format.md §4.x（D-18）'` 并在 note 写明「派生结论，待 Phase 5 COM 实测」。
- **backIn\* 组合体取「滑入 + 缩放基座」**（`entr:2:5/2:6/2:4/2:7` + `entr:54:0`）：backIn 的视觉主轴是缩放，弹跳基座会引入文档未描述的弹跳弧线，与 §9.1 的命名约定冲突。
- **fxWipeIn / fxWipeOut 强制写法 B**：方向只收 `--ppt-wipe-*` 参数；给方向 key 直接抛错（§5.2「两种写法只能选一种」，§8 第⑧项）。
- **`directionEncoding` 三值化**（`key` / `params` / `none`）：`none` 让「不声明方向」变成显式事实，注意力 12 条据此显式拒绝方向，而不是靠 `undefined` 隐式判断。
- **参数先形状后区间**：形状正则不过关不进入 min/max 比较，错误信息能直接指出该写哪种形状（裸数字 / px / % / deg / `var(--ppt-*)` / `calc(var(--ppt-*) * -1)` / 两段坐标）。
- **默认时长三档由注册循环填**（D-23）：`fxAppear` 100 ms、其余 `fx*` 700 ms、animate.css 家族 1000 ms；`fxDissolve` 缓动在 note 里声明锁定，不开放覆盖。
- **D-21 阶段边界写进代码注释**：Phase 2 只承担 §8 的 ① ② ⑦ ⑧；③ elId ④ id 唯一 ⑤ 时长 ≥1 ⑥ delay ≥0 ⑦ 触发/缓动/填充值合法性属 Phase 3/4，本阶段不假装覆盖（由 02-06 写进 REQUIREMENTS 备注）。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - 既有测试断言与新数据字段冲突] `tests/animation-templates.test.cjs` 的轮子家族断言**
- **Found during:** Task 1（补齐 117 条映射）
- **Issue:** 02-01 写下的 `if (entry.directionEncoding) fxWheelProblems.push(...)` 断言「只要条目带 directionEncoding 就报错」，其本意只是反对给轮子家族编方向；与 D-12 的「每条都显式声明 directionEncoding」直接冲突，`directionEncoding: 'none'` 也会被误判成问题。
- **Fix:** 改成 `if (entry.directionEncoding && entry.directionEncoding !== 'none')`，保留原意（轮子家族没有方向），4 行改动。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` 退出 0（0 FAIL）。
- **Committed in:** `461dee91`

**2. [Rule 2 - 补齐字段、避免 117 行重复样板] 默认值由注册循环统一填**
- **Found during:** Task 1
- **Issue:** D-12 要求每行都带 `directionEncoding` / `defaultFill` / `defaultDuration`。若逐行手写，117 行里约 90% 会重复同样的三个默认值（`'none'` / `'hold'` / `1000`），既噪音又容易漏。
- **Fix:** 保留逐行显式声明「非默认」的能力，默认值在 `for (const entry of REGISTRY_SEED)` 循环里归一（`directionEncoding ??= 'none'`、`defaultFill ??= 'hold'`、`defaultDuration ??= D-23 三档），并在循环上方写明理由；运行期注册表里 117 条确实都带齐三个字段。
- **Files modified:** `src/animations/registry.ts`
- **Verification:** `animation-registry.test.cjs` 断言「0 条缺 directionEncoding / 0 条缺 defaultFill」；`animation-params.test.cjs` 断言 117 条时长符合 D-23。
- **Committed in:** `461dee91`

**3. [Rule 1 - 计划内的断言写法与数据形态不符] 方向测试的「必须支持 ≥2 个方向」**
- **Found during:** Task 3（方向断言文件首跑）
- **Issue:** 初版对每个 `directionEncoding === 'params'` 的效果断言 `entry.direction` 是字符串；但 fx 家族条目刻意不写单一 `direction`（它们支持多个方向，方向是运行时入参），10 条断言失败。
- **Fix:** 改为行为断言——对每个参数编码效果枚举 8 个方向逐个调用 `resolveEffect`，要求至少 2 个方向可用；`fxWipeIn` / `fxWipeOut` 反向要求 0 个方向 key 可用（写法 B 强制）。
- **Files modified:** `tests/animation-direction.test.cjs`
- **Verification:** `node tests/animation-direction.test.cjs` 退出 0（100/100）。
- **Committed in:** `4a51c7cc`

---

**Total deviations:** 3 auto-fixed（Rule 1 ×2、Rule 2 ×1）
**Impact on plan:** 无功能范围变化。第 1、3 条是既有断言/计划内断言与新契约的冲突修正，第 2 条是等价实现（运行期数据形态与 D-12 完全一致，只是默认值不逐行手写）。

## Issues Encountered

- 无阻塞问题。Task 3 首跑暴露的是断言写法问题（见偏差第 3 条），修正后一次通过。
- 验证过程全部退出 0，没有出现需要放宽的失败。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **02-05（对外查询面）可直接开工**：三个查询函数已在 `src/animations/registry.ts` 内收敛为唯一权威，`src/animations/index.ts` 只需再导出；本计划未改 `MANIFEST.json`、`index.ts`、`core-interfaces.ts`、`types/index.d.ts`、`run-all.cjs`、`package.json`，也未碰四个模板表模块。
- **02-06（REQUIREMENTS 备注）拿这条**：Phase 2 只覆盖 §8 的 ① ② ⑦ ⑧；③④⑤⑥ 与触发/缓动/填充值合法性属 Phase 3/4，不要写成「Phase 2 验证了九项」。
- **Phase 5 待测清单**：117 条映射的语义正确性、退场终态与反向动作、四条 `…Big` 的相对因子近似、`backIn*` / `tada` 组合体的真实观感——都沿用 D-08 / D-18 的口径。
- **新测试尚未接线**：三个测试文件目前只能手动 `node tests/<file>.test.cjs`，接入 `package.json` / `tests/run-all.cjs` 由 02-05 负责。

## Self-Check: PASSED

- 117 条映射且家族分布 58 / 46 / 12 / 1：`node -e` 计数 → `total 117 {"in":58,"out":46,"attention":12,"path":1}`，126 个 presetKey 引用、0 条不可解析。
- 每个任务的提交都在：`461dee91` / `75a7c47c` / `4a51c7cc`（外加本 docs 提交）。
- 计划列出的验证命令全部退出 0：`animation-registry`、`animation-params`、`animation-direction`、`animation-templates`、`animation-exit`、`custom-id`、`scripts/gen-animation-templates.cjs --check`、`npx tsc --noEmit`；日志里 0 条断言否定行。
- `src/animations/registry.ts` ≥700 行（2055）且含 `encodeXmlEntities`；`src/core-enums.ts` 含 `PRESET_CLASS`；三个新测试分别含字面量 `117`、`--ppt-scale`、`--ppt-strip-angle`。
- 未触碰禁止清单：`MANIFEST.json`、`index.ts`、`core-interfaces.ts`、`types/index.d.ts`、`run-all.cjs`、`package.json`、`scripts/*`、四个模板表模块、`demos/node/**` 等既有脏文件。

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-16*
