---
phase: 02-animation-template-library
plan: 03
subsystem: animations
tags: [pptx, ooxml, timing, template, direction, fx, emphasis, path, derived, handwritten, preset, xml, typescript, generator, registry]

requires:
  - phase: 02-animation-template-library
    plan: 02
    provides: 123 条模板（入场 51 + 强调 30 + 退场 42）、派生器 `scripts/derive-templates.cjs`、生成器 `scripts/gen-animation-templates.cjs` 与 `--check` 幂等闸门、共享断言 harness `scripts/assert-animation-templates.cjs`、注册表 `src/animations/registry.ts`（47 个效果名）
provides:
  - src/animations/entrance.ts：88 条入场模板（51 样本 + 28 方向变体派生 + 9 手写：flip×2 + fx×7）
  - src/animations/emphasis.ts：37 条强调模板（30 样本 + 7 手写：shakeX/shakeY/jello/rubberBand/bounce/flash/heartBeat）
  - src/animations/path.ts：（生成）1 条路径模板 `path:52:0`，presetClass='path'，承载 `p:animMotion`
  - scripts/handwritten-templates.cjs：手写模板池 `HANDWRITTEN_TEMPLATES`（16 条原始形态）+ `HANDWRITTEN_META`
  - scripts/derive-templates.cjs：新增 `deriveDirectionVariants`（28 条）+ `derivePathTemplates`（1 条）
  - src/animations/registry.ts：45 条新效果名映射（30 方向变体 + 7 fx + 7 强调 + 1 路径），注册表累计 92 个效果名
  - tests/animation-templates.test.cjs：新增方向绑定 / provenance / 168 条库容三组断言
affects: [02-04-mapping-table, 02-05-public-surface, phase-5-com-verification, phase-3-concatenation-engine]

actuals:
  tokens: 53858
  tasks: 3
  commits: 3

plan_head_before: 5f981202ab7997e136281067ad7ba5df451ccc6e
plan_head_after: ee3a546129e1cca7850f00bd675c37ea78319955

tech-stack:
  added: []
  patterns:
    - 三类模板同一条流水线：样本抽取件 / 机械派生件 / 手写件都先落到「原始 XML」形态，再由生成器统一 placeholderize → assertTemplate → 发射，手写件里不写任何占位符
    - 方向变体 = 数据表驱动：DIRECTION_VARIANTS 表把「来源模板 + 变换名 + 目标几何」写死，变换只改取值层（tav 取值 / from↔to），元素顺序与属性顺序一律不动
    - 方向判定只认模板正文的 #ppt_x / #ppt_y from→to 相对偏移：测试从模板反算实际移动向量，与效果名后缀、条目 direction 三方比对，杜绝「字符串拼接猜来源侧」
    - fx 家族的角度与方向一律走参数变量（directionEncoding='params' + paramsRules），不因方向再派生新模板

key-files:
  created:
    - scripts/handwritten-templates.cjs
    - src/animations/path.ts
  modified:
    - scripts/gen-animation-templates.cjs
    - scripts/derive-templates.cjs
    - src/animations/entrance.ts
    - src/animations/emphasis.ts
    - src/animations/registry.ts
    - tests/animation-templates.test.cjs
    - tests/animation-exit.test.cjs

key-decisions:
  - "方向语义统一为两套约定并存：效果名后缀按文档 §9.2 读（水平 = 来源侧，纵向 = 移动方向，角落 = 起点角/支点角），注册表 direction 字段按 §5.1 记「元素移动方向」；两者在测试里三方互校"
  - "fade 家族纵向绑定按计划 OQ-12 定为 entr:42:1 = fadeInUp（#ppt_y+.1 → #ppt_y，起点在下、元素上移）、entr:42:2 = fadeInDown（#ppt_y-.1 → #ppt_y 纵向镜像）；水平同理 entr:40:1 = fadeInLeft、entr:40:2 = fadeInRight"
  - "8 个 …Big 长距变体用样本自身的相对因子写法（#ppt_x-2 / #ppt_x+2 / #ppt_y+2 / #ppt_y-2），不写固定像素；条目 note 明说这是对文档固定 2000px 的相对化近似，match 记 approx"
  - "新 presetKey 走工程命名 class:<同族基础模板 presetID>:<该 base 既有最大 subtype+1 起递增>（例 entr:40:1）；这些不是官方 PowerPoint presetKey，待 Phase 5 COM 实测"
  - "flipInX / flipInY 用「旋转 ±90° + 单轴压扁到 2%」近似 3D 翻转（库内不生成 p:scene3d / p:sp3d），条目 match='approx' + degraded=true + degrade 文案，resolveEffect 在运行期推成 warning，绝不静默（D-11）"
  - "fxPeek 写成独立模板（平移 + 打开裁剪窗口的近似），不降级复用 fxWipeIn；因样本无同族件，取新工程 presetID 60"
  - "45 条新条目全部带 provenance：match + note + source 至少齐备，派生件另带非空 sourcePresetKey 指向真实存在的来源模板（T-02-20）"

patterns-established:
  - "派生件与手写件走同一套占位符化与断言：不因「是新写的」放宽任何一条 D-03 不变量（①–⑤ + ⑤-b + fmla '#' 前缀 + 三层骨架 + __DUR__/__DELAY__）"
  - "计数自检双保险：派生器断言方向变体恰 28 条、路径恰 1 条；生成器在发射后统计四模块键数之和，不等 168 即抛错退出（T-02-21）"
  - "效果名与模板的绑定要能回溯：注册表每条 note 写「来源 presetKey + 变换名 + from→to 偏移 + 移动向量结论」，测试从模板正文反算向量再与 note 对照"

requirements-completed: []

coverage:
  - id: D1
    description: "30 条入场方向变体入库（entr:88 = 51 样本 + 28 派生 + 9 手写），每条过共享 harness，派生件带非空 sourcePresetKey"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（30 direction variants pass the shared harness / derived provenance）"
        status: pass
    human_judgment: false
  - id: D2
    description: "方向绑定成立：模板正文的 #ppt_x/#ppt_y from→to 偏移反算出的实际移动向量，与效果名后缀、条目 direction 三方一致（含 fade 家族四条逐条核对与镜像关系）"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（direction binding: template geometry ↔ effect suffix ↔ entry direction）"
        status: pass
    human_judgment: false
  - id: D3
    description: "7 条 fx 模板 + 7 条强调模板 + 1 条路径模板入库，全库恰 168（入场 88 + 强调 37 + 退场 42 + 路径 1），fx 模板恒为 7 条"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（the library stores 88 + 37 + 42 + 1 = 168 templates / the library holds 7 fx entrance templates）"
        status: pass
    human_judgment: false
  - id: D4
    description: "45 条新效果名进入注册表（30 方向变体 + 7 fx + 7 强调 + 1 路径），每条带 match / note / source，presetKey 全部命中真实模板；resolveEffect('fadeInUp'|'fadeInDown'|'fxMotionPathLine') 命中预期模板"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（45 new effects resolve / resolveEffect fadeInUp fadeInDown fxMotionPathLine）"
        status: pass
    human_judgment: false
  - id: D5
    description: "flipInX / flipInY 降级但显式标注：match='approx' + degraded=true + degrade 文案（库内不生成 p:scene3d / p:sp3d），resolveEffect 运行期给出 warning，不静默"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（flip entries are degraded and resolveEffect warns）"
        status: pass
    human_judgment: false
  - id: D6
    description: "fx 家族的角度与方向不新增模板：一律走 D-20 参数变量（directionEncoding='params' + paramsRules），fxWheelIn2/4/8 明确不带方向参数"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（no fx entry carries a direction key / wheel family carries no direction parameters）"
        status: pass
    human_judgment: false
  - id: D7
    description: "生成器仍是唯一真相源：src/animations/*.ts 全部由生成器写盘，--check 逐字节比对四个生成文件并写 nothing；生成器内置全库条数自检（不等 168 即报错退出）"
    requirement: TPL-02
    verification:
      - kind: unit
        ref: "node scripts/gen-animation-templates.cjs --check（OK: 4 generated file(s) match the committed sources）"
        status: pass
    human_judgment: false
  - id: D8
    description: "视觉保真度：方向变体 / fx / 强调 / 路径模板的实际观感是否与文档 §4 描述一致（3D 翻转、支点轴心、长距幅度、路径曲线 vs 直线等）"
    verification:
      - kind: manual_procedural
        ref: "Phase 5 的 PowerPoint COM 实测（45 条新模板逐条播放比对）"
        status: unknown
    human_judgment: true
    rationale: "命令行断言只能证明结构、几何、映射与不变量齐全；『看起来对不对』必须由 PowerPoint 实测确认，本计划把无法忠实表达的条目全部标 approx/degraded 并写明差距"

duration: 80min
completed: 2026-11-16
status: complete
---

# Phase 2 Plan 03: 动画模板库与效果命名映射 — 新增 45 条模板与方向绑定 Summary

**从同族样本机械派生 30 条入场方向变体、新写 7 条 fx + 7 条强调 + 1 条路径模板（库容 123 → 168），并把 45 个效果名接进注册表，用「模板正文反算移动向量」的方式把效果名后缀、条目 direction 与模板几何三方钉死**

## Performance

- **Duration:** 80 min
- **Started:** 2026-11-16T08:57:20Z
- **Completed:** 2026-11-16T10:18:00Z
- **Tasks:** 3
- **Files modified:** 9（+ 本 SUMMARY 与 .planning/ 元数据）

## Accomplishments

- **30 条入场方向变体入库**（`src/animations/entrance.ts` 51 → 88）：28 条由 `scripts/derive-templates.cjs` 的 `deriveDirectionVariants` 从同族样本机械派生（bounce 4 + fade 线性 4 + fade 角落 4 + fade 长距 4 + rotate 角落 4 + zoom 4 + slide 3 + lightSpeed 镜像 1），另 2 条（flipInX / flipInY）以手写件提供。派生件每条带 `source: 'derived'` + 非空 `sourcePresetKey` 指向来源模板。
- **7 条 fx + 7 条强调 + 1 条路径入库**：`fxBlindsV` / `fxRandomBarsV` / `fxCheckerboardDown` / `fxWheelIn2/4/8` 复用同族样本形态（只换 filter 串），`fxPeek` 为独立新形态；强调 7 条按文档 §4.3 的视觉描述新写（shakeX / shakeY / jello / rubberBand / bounce / flash / heartBeat）；`path:52:0` 取样本 `entr:52:0` 的 `p:animMotion` 骨架（path 载荷逐字节保留），内层 `presetClass` 改为 `path`。
- **库容口径收口到 168**：入场 88 + 强调 37 + 退场 42 + 路径 1；生成器内置全库计数自检（`LIBRARY_COUNTS` + `EXPECTED_LIBRARY_TOTAL`），发射后统计四模块键数之和，不等 168 即抛错退出（T-02-21）。
- **45 条新效果名进注册表**（累计 92 个）：每条带 `match` / `note` / `source`（fx 条目另带 D-20 的 `paramsRules` 与 `directionEncoding: 'params'`），方向按文档 §5.1 记「元素移动方向」。flipInX / flipInY 标 `match='approx'` + `degraded: true` + `degrade` 文案，由 `resolveEffect` 在运行期推成 warning。
- **方向绑定成为可执行断言**：测试新增 `offsetSign` / `travelOf` / `directionOf` / `effectSuffix` / `suffixMatches`，从模板正文的 `#ppt_x` / `#ppt_y` from→to 相对偏移反算实际移动向量，与效果名后缀、条目 `direction` 三方比对；fade 家族四条逐条核对（`entr:40:1` = fadeInLeft、`entr:40:2` = fadeInRight、`entr:42:1` = fadeInUp、`entr:42:2` = fadeInDown 镜像）。
- **闸门与回归全绿**：`node scripts/gen-animation-templates.cjs --check` 四个生成文件逐字节一致、`node tests/animation-templates.test.cjs`、`node tests/animation-exit.test.cjs`、`node tests/custom-id.test.cjs`、`npx tsc --noEmit` 退出码均为 0。

## Task Commits

Each task was committed atomically:

1. **Task 1: 派生 30 条入场方向变体 + 手写翻转降级体** - `e7e95338` (feat)
2. **Task 2: 7 条 fx + 7 条强调 + 路径模板，全库达 168** - `7bd7632c` (feat)
3. **Task 3: 登记 45 条新效果名映射并补齐方向绑定断言** - `ee3a5461` (feat)

**Plan metadata:** 本 SUMMARY 与 `.planning/` 元数据（STATE / ROADMAP）同批提交（docs(02-03): complete 02-03 plan）

## Files Created/Modified

- `scripts/handwritten-templates.cjs` - （新建）手写模板池：16 条原始 `<p:par>` 形态（flip 2 / fx 7 / 强调 7）+ `HANDWRITTEN_META` 时长表；文件头注明「原始形态、不写占位符、与样本同一条占位符化 + 断言路径」
- `scripts/derive-templates.cjs` - 新增 `deriveDirectionVariants`（28 条）+ `derivePathTemplates`（1 条）、`DIRECTION_VARIANTS` 变体表与 `transformTravel` / `transformBounceVertical` / `transformRotateCorner` / `transformZoom` / `transformLightSpeedMirror` 等取值层变换
- `scripts/gen-animation-templates.cjs` - 新增 `path` 类别、`LIBRARY_COUNTS` 全库计数自检、样本 / 派生 / 手写三类模板的合并发射路径
- `src/animations/entrance.ts` - （生成）51 → 88 条入场模板
- `src/animations/emphasis.ts` - （生成）30 → 37 条强调模板
- `src/animations/path.ts` - （生成）1 条路径模板 `path:52:0`
- `src/animations/registry.ts` - 新增 45 条效果名映射；`TEMPLATE_TABLES` 加入 `path`
- `tests/animation-templates.test.cjs` - 新增 provenance / 方向绑定 / 168 库容三组断言；样本专属断言按来源重划范围
- `tests/animation-exit.test.cjs` - 全库库容断言由 153 改为 168，并加载 `src/animations/path.ts`

## Decisions Made

- **方向语义两套并存且互相印证**：效果名后缀按文档 §9.2 读（水平后缀 = 来源侧、纵向后缀 = 移动方向、角落后缀 = 起点角 / 支点角），注册表 `direction` 字段按 §5.1 记「元素移动方向」。因此 `fadeInLeft` 的 `direction` 是 `'right'`（元素从左侧进入并右移），`fadeInTopLeft` 的 `direction` 是 `'bottomRight'`（起点在左上 ⇒ 元素向右下移动）。两者在测试里三方互校，任何一条写反都会红。
- **只认模板正文的位移偏移**：方向变体的落位证据一律是 `#ppt_x` / `#ppt_y` 的 from→to 相对偏移，不做字符串拼接、不凭效果名反推（计划 OQ-12 的硬约束）。
- **…Big 长距用相对因子而非固定像素**：文档写死 2000px，但库内是相对表达式体系，故取样本自身的相对写法（`#ppt_x-2` / `#ppt_y+2` 一类），并在条目 note 写明「对文档固定 2000px 的相对化近似」，`match` 记 `approx`。
- **flip 降级但显式出声**：库内不生成 `p:scene3d` / `p:sp3d`，3D 翻转用「旋转 ±90° + 单轴压扁到 2%」近似；`match='approx'` + `degraded: true` + `degrade` 文案 + 运行期 warning，三件套齐备，绝不静默（D-11）。
- **fx 家族不因方向长模板**：角度与方向全部表达为参数变量（`--ppt-slat` / `--ppt-bar-1..3` / `--ppt-peek` / `--ppt-reveal-pos` / `--ppt-motion-distance(-y)` / `--ppt-motion-x/y` 等），`directionEncoding: 'params'` 显式标注「方向走参数」，避免与 presetKey 变体两条路同时生效（D-10）。
- **手写件不写占位符**：手写模板一律以「样本原始形态」交付，由生成器统一占位符化后过共享断言，保证手写件与抽取件在断言面上完全同权（D-03）。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 方向绑定断言把 `rotateInDownLeft` 当成普通 `Left` 后缀**
- **Found during:** Task 3（测试首跑）
- **Issue:** `effectSuffix()` 的角落表只列了 `TopLeft/TopRight/BottomLeft/BottomRight`，`rotateInDownLeft` 落到普通 `Left` 分支，于是拿「起点在负 ppt_x 侧」去判一条实际位移指向左下的模板，误报「名字后缀与模板几何不一致」。
- **Fix:** 角落表补齐 rotate 家族的 `UpLeft/UpRight/DownLeft/DownRight`，并给支点角分支单独判定（rotateIn* 用位移方向判支点角，fadeIn* 用起点符号判来源角）。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` 退出码 0（全部断言 PASS）
- **Committed in:** `ee3a5461` (part of task commit)

**2. [Rule 1 - Bug] fx 断言要求每个 fx 条目都带 `directionEncoding` 与 `paramsRules`**
- **Found during:** Task 3（测试首跑）
- **Issue:** 首版断言把「方向走参数」一刀切地要求到每个 fx 条目，但 `fxWheelIn2/4/8` 的扇区数写在 filter 串里、文档 §5.3 也没给 wheel 家族方向变量，于是 3 条 wheel 条目被误判缺参。
- **Fix:** 拆成三条断言 —— 「没有任何 fx 条目带 `direction` 键」「带方向的 fx 条目一律 `directionEncoding='params'` 且有 `paramsRules`」「wheel 家族既不带方向参数也不带 `directionEncoding`」。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` 退出码 0
- **Committed in:** `ee3a5461` (part of task commit)

**3. [Rule 3 - Blocker] 样本专属断言无法覆盖派生件与手写件**
- **Found during:** Task 1（测试重划范围）
- **Issue:** `tests/animation-templates.test.cjs` 原有三条断言是按「每条模板都能逐字节还原回样本切片」写的（`'every stored template is an admissible one'` / `'every template is byte-restorable to its sample slice'` / iterate 存在性比对）。新写入库的派生件与手写件没有对应的样本切片，这些断言一旦套到它们身上必然失败。
- **Fix:** 把这三条断言按来源重划范围（只作用于 `source === 'sample'` 的模板），同时新增「每条模板都带来源标注」「派生件必须带非空且真实存在的 `sourcePresetKey`」「派生/手写件必须保留 `<p:iterate type="lt">`」三条互补断言；**共享 harness（`assertTemplate`）改为对全部模板复跑** —— 没有放宽任何一条不变量，只是把「与样本逐字节可还原」限定回它本来就成立的样本件上。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` 退出码 0
- **Committed in:** `e7e95338` (part of task commit)

**4. [Rule 3 - Blocker] `tests/animation-exit.test.cjs` 的全库库容字面量失效**
- **Found during:** Task 2（回归）
- **Issue:** 该文件断言全库条数为「81 + 30 + 42 = 153」，库容随本计划推进到 168 后字面量失效，退场测试退出码非 0。
- **Fix:** 改为「88 + 37 + 42 + 1 = 168」，并让该测试同时加载 `src/animations/path.ts` 以校验四类模板都在库里。
- **Files modified:** `tests/animation-exit.test.cjs`
- **Verification:** `node tests/animation-exit.test.cjs` 退出码 0
- **Committed in:** `7bd7632c` (part of task commit)

---

**Total deviations:** 4 auto-fixed (2 bug, 2 blocker)
**Impact on plan:** 全部是让新增模板与既有断言「说得清」所必需的修正，没有扩大范围；`package.json`、`tests/run-all.cjs`、`src/core-enums.ts`、`src/core-interfaces.ts`、`types/index.d.ts`、`src/animations/MANIFEST.json`、`src/animations/index.ts`、`tests/animation-registry.test.cjs`、`tests/animation-params.test.cjs`、`tests/animation-direction.test.cjs` 均未改动。

### 与计划文字不完全一致的地方（按计划验收口径处理，并留待 Phase 5 复核）

- **lightSpeed 镜像变体的命名**：计划第 247 行写「lightSpeed 镜像变体：lightSpeedInLeft 取 `entr:34:0`（唯一的斜切体）的 X 镜像」。但文档 §4.1 写明 `lightSpeedInLeft` = 从左侧高速飞入（元素向右移动）、`lightSpeedInRight` = 从右侧飞入（元素向左移动），而样本 `entr:34:0` 的位移是 `from="(-#ppt_w/2)" to="(#ppt_x)"` —— 起点在负 ppt_x 侧 ⇒ 元素右移 ⇒ **`entr:34:0` 本身就是 `lightSpeedInLeft`**（02-02 的 `EXIT_VARIANTS` 也印证同一结论：`lightSpeedOutLeft = entr:34:0` 不翻转）。按计划自己的验收口径（效果名后缀必须与模板实际移动向量一致），新派生出来的镜像件只能是 `lightSpeedInRight`（`from="(#ppt_w/2)"` ⇒ 元素左移，`direction: 'left'`）。**验收口径优先**，本计划登记 `lightSpeedInRight`；`entr:34:0` 对应的 `lightSpeedInLeft` 条目留给 02-04（收口全部 117 个效果名时）。
- **30 条方向变体的来源结构**：计划把「flip 降级体」明确要求放在 `scripts/handwritten-templates.cjs`，其余 28 条走派生器；实现按此拆分，但 `deriveDirectionVariants` 的计数自检因此是 28（不是 30），`EXPECTED_DIRECTION_COUNT = 30` 记的是「28 派生 + 2 手写 = 30」这一计划口径，两个常量并列写在 `scripts/derive-templates.cjs` 里以便对账。
- **角落效果的方向字段**：文档 §5.1 的 `direction` 是元素移动方向，§9.2 的后缀是来源侧/支点角。角落效果两者天然不同源（如 `fadeInTopLeft` 的 `direction` 是 `'bottomRight'`）。本计划按 §5.1 写 `direction`、按 §9.2 判读后缀，并在测试里分别用「起点符号」与「位移方向」两条规则校验 —— 属设计取舍而非冲突，记录在案。
- **zoom / rotate 角落 / lightSpeed / fxPeek 的 `match`**：2D 行为树表达不了文档里的 10% 缩放 + 1000px 位移、3D 支点轴心、反向斜切与裁剪窗口，因此这些条目一律 `match: 'approx'` 并在 `note` 里写明差距（计划禁止「把效果名指向与文档描述明显矛盾的模板」，`approx` + 说明是这一禁令下的合规表达）。
- **bounce 的 Up/Down 变体**：样本 `entr:26:0` 的 4 条 `fmla` 弹跳弧线固定作用于 `ppt_y`（值逐字节未改），方向变体只能在其外叠加一条平移 —— 于是 Up/Down 的运动是「平移 + 竖直弧线」的叠加，与文档「边弹边移动」的观感接近但不完全等同，`match: 'approx'` + note 说明。
- **`TPL-02` 未标记完成**：该需求由 02-03 / 02-04 / 02-05 三个计划共同声明（共享 ID 闸门），本计划结束时另外两个计划尚无 SUMMARY，故按 `requirements.ready-ids` 口径不翻成 Complete，留待最后一个声明方完成时统一收口。

## Issues Encountered

- 样本库里没有方向变体入场模板，30 条方向变体只能从同族样本机械变换而来；二维行为树能表达平移与旋转，但表达不了「绕某个角为轴心」的 3D 支点（文档 §9.4 明确「上角支点由本项目接管」）。rotate 角落 4 条因此是「旋转 + 指向该角的位移」的近似实现，`match='approx'` + note 说明，真实观感留给 Phase 5 的 COM 实测。
- bounce 的样本弧线（4 条 `fmla`）写死在 `ppt_y` 上，计划要求这 4 条 fmla 的取值逐字节不变，于是 Up/Down 变体只能靠额外叠加的平移动画表达「移动方向」，运动是叠加而非纯粹的定向弹跳 —— 已在条目的 `note` 中写明。
- 路径模板取自样本 `entr:52:0` 的 `p:animMotion`，其 path 载荷是一条贝塞尔曲线，而文档 §4.4 描述的是「沿直线轨迹平移」。path 载荷按计划要求逐字节保留（不做几何改写），差异以 `match='approx'` + note 记录。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-04 可以直接把剩余 25 个效果名挂进现有 `ANIMATION_REGISTRY`：当前注册表累计 92 个效果名（47 + 45），117 个里还差 25 个（含 `lightSpeedInLeft`、`backIn*` 组合体、其余强调与 fx 家族名）。
- 02-05 的公开面（`MANIFEST.json` / `src/animations/index.ts` / `types/index.d.ts` / `tests/run-all.cjs`）现在有稳定的四类模板表与 168 条库容口径可登记；`getTemplateByPresetKey` 已能合并四类。
- 03 的拼接引擎可以直接消费 `path:52:0` 与新 fx / 强调模板；`defaultDuration` 已按 D-23 落好（animate.css 家族 1000ms、`fx*` 家族 700ms、路径 700ms）。
- 待 Phase 5 COM 实测的开放项：① 30 条方向变体的实际位移与观感（含 bounce 叠加、rotate 支点近似）；② fxPeek 的裁剪窗口近似是否可用；③ 路径曲线与文档「直线」的差异；④ 工程 presetKey（`entr:40:1` 一类）在 PowerPoint 里的实际解释；⑤ 3D 翻转降级件的表现。

---

*Phase: 02-animation-template-library*
*Completed: 2026-11-16*

## Self-Check: PASSED

- 9 个产物文件全部存在（`scripts/handwritten-templates.cjs`、`scripts/gen-animation-templates.cjs`、`scripts/derive-templates.cjs`、`src/animations/entrance.ts`、`src/animations/emphasis.ts`、`src/animations/path.ts`、`src/animations/registry.ts`、`tests/animation-templates.test.cjs`、`tests/animation-exit.test.cjs`）。
- 三个任务提交都是当前 HEAD 的祖先：`e7e95338`、`7bd7632c`、`ee3a5461`。
- 计划头账本核对：`plan_head_before` = `5f981202…`，`plan_head_after` = `ee3a5461…`，`git rev-list --count 5f981202..ee3a5461` = 3（三个任务提交），与 `actuals.commits` 一致；元数据提交（本文档所在提交）另计。
- 验证命令复核：`node scripts/gen-animation-templates.cjs --check`（4 个生成文件逐字节一致，退出码 0）、`node tests/animation-templates.test.cjs`（全部断言 PASS，退出码 0）、`node tests/animation-exit.test.cjs`（退出码 0）、`node tests/custom-id.test.cjs`（退出码 0）、`npx tsc --noEmit`（退出码 0）。
- 库容核对：入场 88（样本 51 + 派生 28 + 手写 9）+ 强调 37（样本 30 + 手写 7）+ 退场 42（派生）+ 路径 1（派生）= 168；本计划新增恰为 30 条入场方向变体 + 7 条 fx + 7 条强调 + 1 条路径 = 45 条，注册表新增 45 个效果名（累计 92），45 个名字全部可解析命中。
