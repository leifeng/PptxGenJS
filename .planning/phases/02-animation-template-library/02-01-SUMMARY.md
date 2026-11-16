---
phase: 02-animation-template-library
plan: 01
subsystem: animations
tags: [pptx, ooxml, timing, template, preset, xml, typescript, generator]

requires:
  - phase: 01-custom-id-support
    provides: v1.0 交付的字符串自定义 ID（动画目标定位的前提，本计划只做模板资产，不碰写盘）
provides:
  - src/animations/ 下按 presetClass 分文件的占位符化模板库（入场 51 条 + 强调 30 条 = 81 条）
  - scripts/gen-animation-templates.cjs 生成器（写盘 / --check 逐字节幂等闸门）
  - scripts/assert-animation-templates.cjs 共享断言 harness（D-03 ①–⑤ + ⑤-b + 两条附加断言）
  - src/animations/registry.ts 查询面：resolveEffect / getTemplateByPresetKey / getRegistryEntry / listEffects
  - tests/animation-templates.test.cjs 回归测试（50 条断言）+ tests/load-animation-module.cjs TS 加载器
affects: [02-02-exit-templates, 02-03-new-templates, 02-04-mapping-table, 02-05-public-surface, phase-3-concatenation-engine]

actuals:
  tokens: 55084
  tasks: 3
  commits: 3

plan_head_before: 7e6d5e228d5d148ab2ce5da7172407da967e9710
plan_head_after: 30194d810f4f515c1a23ded7c25e93d41fcbf85c

tech-stack:
  added: []
  patterns:
    - 生成脚本产出产物 + `--check` 逐字节幂等闸门（源文件由脚本说了算，人不手改）
    - 生成器与测试共享同一套产物断言 harness（同一份不变量，两个调用方）
    - 排除规则由断言给出结论，而不是抽取器里的跳过名单（82 ⇒ 81 是算出来的）
    - TS 模块承载字符串常量，运行期不读文件（浏览器安全，D-14）

key-files:
  created:
    - scripts/paths.cjs
    - scripts/gen-animation-templates.cjs
    - scripts/assert-animation-templates.cjs
    - src/animations/entrance.ts
    - src/animations/emphasis.ts
    - src/animations/registry.ts
    - tests/load-animation-module.cjs
    - tests/animation-templates.test.cjs
  modified: []

key-decisions:
  - "生成器用手写偏移扫描器（无 XML 解析器）：样本是单行 XML、无 CDATA / 注释 / mc:AlternateContent / p14:，标签扫描足够精确，且避免引入 htmlparser2 这类 HTML 语义的依赖"
  - "占位符化只改属性值、不动属性顺序与写法：模板与样本片段属性序列一一对应，于是测试可以用通用的属性级还原把占位符换回原值"
  - "`__DUR__` 只落在行为节点（p:anim / p:animEffect / p:animScale / p:animRot / p:animClr / p:animMotion）的 `<p:cBhvr><p:cTn>` 上；`<p:set>` 的时长保持字面值（OQ-08 两半都守住）"
  - "`__DELAY__` 只替换中层与内层各一处 `<p:cond delay=\"0\"/>`；行为树里的 delay 是预设本身的时序数学，保持原样"
  - "排除 entr:24:0 的理由写成断言 ⑤-b 并施加于每一条模板；抽取器与测试里都没有针对某个 presetKey 的跳过名单"
  - "注册表用 `Object.create(null)` 构造，查找前显式拒绝 `__proto__` / `constructor` / `prototype`（T-02-01）"
  - "未知效果名的错误信息只回显被拒的名字与全部可用名，不回显调用方参数值（T-02-04）"
  - "registry.ts 通过 `escapeTemplateValue()` 复用 `src/gen-utils.ts` 的 `encodeXmlEntities`，占位符回填时调用方数据不会被 PowerPoint 当成结构解析"

patterns-established:
  - "产物断言 harness：一个 `assertTemplate(frag, meta)` 同时服务生成器（发射前）与测试（回归时），违反即抛异常，调用方自己决定退出码"
  - "条件断言：需要按源切片属性才能判定的检查（如 `grpId=\"__GRPID__\"`）由 `meta.hasGrpId` 驱动，false 时断言「不许出现 grpId」，绝不凭空补一个"
  - "生成器 CLI 契约：`node scripts/gen-animation-templates.cjs` 写盘，`--check` 只在内存里重算并逐字节比对、报出首个差异行、不写任何文件"
  - "测试自建切容器实现（不复用生成器的扫描器），避免生成器与断言一起错"

requirements-completed: [TPL-01, TPL-03]

coverage:
  - id: D1
    description: "从 动画示例.xml 切出 82 个顶层 <p:par> 容器，按 presetClass 分文件落地为 81 条占位符化模板（src/animations/entrance.ts 51 条 + src/animations/emphasis.ts 30 条）"
    requirement: TPL-01
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（82 containers / 51 + 30 = 81 templates）"
        status: pass
    human_judgment: false
  - id: D2
    description: "入库模板由生成脚本产出，并通过共享 harness 的 D-03 ①–⑤、⑤-b、fmla `#` 前缀、三层 par 骨架与 `<p:set>` 字面时长断言"
    requirement: TPL-03
    verification:
      - kind: unit
        ref: "node scripts/gen-animation-templates.cjs --check（2 generated file(s) match the committed sources）"
        status: pass
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（every stored template passes the shared harness）"
        status: pass
    human_judgment: false
  - id: D3
    description: "查询面 resolveEffect('fadeIn') 与 getTemplateByPresetKey('entr:10:0') 指向同一条模板，未知效果名抛错并列出全部可用名"
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（resolveEffect / getTemplateByPresetKey / unknown-name throw）"
        status: pass
    human_judgment: false
  - id: D4
    description: "「82 ⇒ 81」由断言算出：唯一被排除的是 动画示例.xml 里那条 `<p:anim>` 不指名任何可动画属性（空 `<p:attrName/>`）的容器，抽取器与测试都没有硬编码跳过名单"
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（the exclusion rule excludes exactly one container / the difference between the containers and the library）"
        status: pass
    human_judgment: false
  - id: D5
    description: "每条模板逐字节可还原回 动画示例.xml 的原始片段（占位符换回原值后与样本切片完全相同）"
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（every template is byte-restorable to its sample slice）"
        status: pass
    human_judgment: false

duration: 32min
completed: 2026-11-16
status: complete
---

# Phase 2 Plan 01: 动画模板库与效果命名映射 — 抽取与占位符化 Summary

**从真实 PowerPoint 产物 动画示例.xml 拆出 82 个效果容器、按 presetClass 分文件落地成 81 条占位符化模板，并用共享断言 harness + `--check` 幂等闸门守住产物**

## Performance

- **Duration:** 32 min
- **Started:** 2026-11-16T07:08:00Z
- **Completed:** 2026-11-16T07:40:00Z
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- 模板库落地：`src/animations/entrance.ts` 51 条 + `src/animations/emphasis.ts` 30 条 = 81 条，全部由 `scripts/gen-animation-templates.cjs` 从 动画示例.xml 逐字节切出并占位符化（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`），属性顺序、实体写法、自闭合形式与样本一致。
- 排除规则由断言给出结论：`scripts/assert-animation-templates.cjs` 的 ⑤-b（「每条 `<p:anim>` 都必须指名至少一个可动画属性」）把 82 个容器收敛到 81 条入库模板，被排除的正是 动画示例.xml 里 `entr:24:0` 那条 `<p:attrName/>` 为空的 `<p:anim>`；抽取器与测试里都没有跳过名单。
- 查询面打通：`src/animations/registry.ts` 的 `resolveEffect('fadeIn')` 与 `getTemplateByPresetKey('entr:10:0')` 返回同一段 XML，未知名抛错并列出全部可用名；注册表用 `Object.create(null)` + `hasOwnProperty` 守卫挡住原型链伪装。
- 幂等闸门就位：`node scripts/gen-animation-templates.cjs --check` 只在内存里重算并逐字节比对已入库源文件，报出首个差异行，退出码非零时什么也不写；`src/animations/` 下没有 fs / path 依赖。
- 回归测试成体：`tests/animation-templates.test.cjs` 50 条断言全绿（自建切容器实现 + 属性级还原 + harness 复跑 + 幂等 + 两条无 grpId 的模板分支）。

## Task Commits

Each task was committed atomically:

1. **Task 1: 端到端纵切 —— 从 动画示例.xml 抽出一条占位符化模板，并让 resolveEffect('fadeIn') 查到它** - `d63b437f` (feat)
2. **Task 2: 把产物不变量抽成共享断言 harness，并让 --check 成为可复跑的幂等闸门** - `719df86f` (feat)
3. **Task 3: 把「按 presetClass 分文件」跑通第二遍 —— 生成器补齐强调类 30 条，并把两组断言合进一个测试文件** - `30194d81` (feat)

**Plan metadata:** `30194d81` (docs: complete plan)

## Files Created/Modified

- `scripts/paths.cjs` - 仓库根与 动画示例.xml 的唯一路径来源（`__dirname` 推导），样本缺失时报错并以非零码退出
- `scripts/gen-animation-templates.cjs` - 偏移扫描器 + 占位符化 + 按 presetClass 发射 TS 模块 + `--check` 幂等闸门；导出 `generateAll` / `checkAll`
- `scripts/assert-animation-templates.cjs` - 共享产物断言 harness；导出 `assertTemplate(frag, meta)` / `countOf(s, re)`，违反即抛异常
- `src/animations/entrance.ts` - （生成）51 条入场类模板
- `src/animations/emphasis.ts` - （生成）30 条强调类模板
- `src/animations/registry.ts` - 注册表与 D-15 查询面（`resolveEffect` / `getTemplateByPresetKey` / `getRegistryEntry` / `listEffects`）+ `escapeTemplateValue`
- `tests/load-animation-module.cjs` - 用 `ts.transpileModule` 在进程内加载 TS 模块（无临时文件、不依赖 dist/）
- `tests/animation-templates.test.cjs` - 50 条断言的回归测试

## Decisions Made

- **手写偏移扫描器而不是 XML 解析器**：样本是单行 XML、无 CDATA / 注释 / `mc:AlternateContent` / `p14:`，标签扫描足够精确；引入 htmlparser2 这类 HTML 语义的依赖会破坏 `presetID` / `presetClass` 的大小写与自闭合形式，且违反「不新增依赖」。
- **只改属性值、不动属性写法**：模板与样本片段的属性序列一一对应，于是「逐字节可还原」可以用通用的属性级还原实现，测试不必复述抽取器的规则。
- **`__DUR__` 只落在行为节点上**：`<p:set>` 的时长保持字面值（OQ-08 的两半都写进断言）。
- **`__DELAY__` 只替换中层与内层各一处 `delay="0"`**：行为树里的 delay 是预设自身的时序数学，保持原样。
- **注册表防护**：`Object.create(null)` + `Object.prototype.hasOwnProperty.call` + 显式拒绝 `__proto__` / `constructor` / `prototype`（T-02-01）；未知名的错误只回显被拒名字与全部可用名（T-02-04）。
- **本计划不动公开面**：`src/core-enums.ts` / `src/core-interfaces.ts` / `types/index.d.ts` / barrel / `MANIFEST.json` / `package.json` / `tests/run-all.cjs` 全部留给 02-05，本计划只落库内资产。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 标签配平断言把自闭合标签算进了闭标签一侧**
- **Found during:** Task 2（共享断言 harness）
- **Issue:** 初版 ⑤ 的配平检查按「开标签数 == 闭标签数 + 自闭合数」比对，`entr:2:4` 这类模板里 `<p:cTn id="11" dur="500" fill="hold"/>` 这类自闭合 `<p:cTn>` 被算到了闭标签一侧，harness 报 `<p:cTn> opens 4 times but closes 6 times`，把合法模板判成非法。
- **Fix:** 配平只比较「成对开标签」与「闭标签」两类，自闭合标签自成一体（既不需要闭标签，也不该有闭标签）。
- **Files modified:** `scripts/assert-animation-templates.cjs`
- **Verification:** `node scripts/gen-animation-templates.cjs --check` 退出码 0；`node tests/animation-templates.test.cjs` 退出码 0
- **Committed in:** `719df86f` (part of task commit)

**2. [Rule 2 - Missing Critical] 测试的路径改为统一从 scripts/paths.cjs 取**
- **Found during:** Task 2（测试接入 harness）
- **Issue:** Task 1 里测试自己算了一份 `REPO_ROOT` / `SAMPLE_XML`，与计划「生成器与测试都只从这里取路径」的口径不符，路径会漂移。
- **Fix:** 测试改为 `require('../scripts/paths.cjs')` 取 `REPO_ROOT` / `SAMPLE_XML` / `ANIMATIONS_DIR`。
- **Files modified:** `tests/animation-templates.test.cjs`
- **Verification:** `node tests/animation-templates.test.cjs` 退出码 0
- **Committed in:** `719df86f` (part of task commit)

**3. [Rule 2 - Missing Critical] 两个 presetClass 分两拍发射（Task 1 入场 / Task 3 强调）**
- **Found during:** Task 1 与 Task 3 之间
- **Issue:** 计划内部有矛盾：Task 1 的 `files_modified` 不含 `src/animations/emphasis.ts`，Task 1 的 `<done>` 写明「强调类 30 条由 Task 3 产出」，Task 2 的验收也写「Task 1 结束时 51 条入场 … Task 3 结束时 51 + 30 = 81 条」；但 Task 1 的 `<interfaces>` 又把 `generateAll()` 的返回映射写成含 `emphasis.ts`（计划第 327 行「其余 81 条全部入库」）。
- **Fix:** 以任务级指令为准 —— Task 1 只发射入场类（`generateAll()` 返回单文件），Task 3 在既有分流逻辑上补上强调类发射（`generateAll()` 自此返回两个文件）。计划第 327 行读作「该规则能容纳 81 条」，而不是「Task 1 一次入库 81 条」。
- **Files modified:** `scripts/gen-animation-templates.cjs`
- **Verification:** `node scripts/gen-animation-templates.cjs --check` 报告 2 个文件一致；测试断言「the library stores 51 + 30 = 81 templates」
- **Committed in:** `d63b437f` / `30194d81` (part of task commits)

**4. [Rule 2 - Missing Critical] registry.ts 在 Task 3 一并引入强调类模板表**
- **Found during:** Task 3
- **Issue:** 计划的 `<key_links>` 要求 `getTemplateByPresetKey()` 合并各类模板表，但 Task 3 的 `files_modified` 没列 `src/animations/registry.ts`；Task 1 时 `emphasis.ts` 尚不存在，此时 import 会直接让 `tsc` 变红。
- **Fix:** Task 3 在 registry.ts 补上 `import { emphasisTemplates } from './emphasis';` 与 `TEMPLATE_TABLES.emph`，让查询面覆盖全库 81 条。
- **Files modified:** `src/animations/registry.ts`
- **Verification:** `npx tsc --noEmit` 退出码 0；测试断言 `emph:1:2` / `emph:7:2` / `emph:26:0` 均可通过 presetKey 命中
- **Committed in:** `30194d81` (part of task commit)

---

**Total deviations:** 4 auto-fixed (1 bug, 3 missing-critical)
**Impact on plan:** 全部是让「断言说得清、查询面说得全」所必需的修正，没有扩大范围；`package.json`、`tests/run-all.cjs`、`src/core-enums.ts`、`src/core-interfaces.ts`、`types/index.d.ts`、`gulpfile.js` 均未改动。

## Issues Encountered

- 样本里的序列节点是 `<p:seq concurrent="1" nextAc="seek">`，`indexOf('<p:seq>')` 返回 -1 —— 扫描器改用 `nodeType="mainSeq"` 定位，再取其后的 `<p:childTnLst>` 作为深度计数起点（否则会把 tmRoot 那个 `<p:par>` 一起吞进第一个容器）。
- 断言 ⑤-b 的语义需要先讲清楚：`entr:24:0` 的行为树并不空（有 `<p:iterate type="lt">`、一条完整的 `<p:set>`、一条 `<p:anim>`），被排除的理由是那条 `<p:anim>` 的 `<p:attrNameLst><p:attrName/></p:attrNameLst>` 不指名任何可动画属性 —— 不产生任何效果。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-02 可以直接从入场类模板派生退场类：`src/animations/registry.ts` 的查询面、`src/animations/emphasis.ts` 的第二个 presetClass 文件、以及 harness 的条件断言（`meta.hasGrpId`）都已就位，派生模板同样要过同一套断言。
- 02-03 新写模板时可复用 `TEMPLATE_CLASSES` 这张类别表 —— 加一个类别就多一个文件，发射 / 校验 / 还原三条路都是通的。
- 02-04 的 117 条映射表可直接挂在现有 `ANIMATION_REGISTRY` 上（当前只有 `fadeIn` 一条种子），未知名的抛错 + 列名行为已实现。
- 计数口径：82 个容器 → 81 条入库（断言排除 1 条），87 条待新写，合计 168 条；其中 42 条退场在 02-02、45 条新写在 02-03。口径回写留给 02-06。

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-16*

## Self-Check: PASSED

- 8 个产物文件 + 本 SUMMARY 全部存在（`scripts/paths.cjs`、`scripts/gen-animation-templates.cjs`、`scripts/assert-animation-templates.cjs`、`src/animations/entrance.ts`、`src/animations/emphasis.ts`、`src/animations/registry.ts`、`tests/load-animation-module.cjs`、`tests/animation-templates.test.cjs`）。
- 三个任务提交都是当前 HEAD 的祖先：`d63b437f`、`719df86f`、`30194d81`。
- 计划头账本核对：`plan_head_before` = `7e6d5e22…`，`plan_head_after` = `30194d81…`，`git rev-list --count` = 3，与 `actuals.commits` 一致。
- 验证命令复核：`node tests/animation-templates.test.cjs`（50 条断言全 PASS，退出码 0）、`node scripts/gen-animation-templates.cjs --check`（2 个文件逐字节一致，退出码 0）、`npx tsc --noEmit`（退出码 0）、`node tests/custom-id.test.cjs`（退出码 0）。
