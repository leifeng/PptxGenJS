---
phase: 02-animation-template-library
plan: 02
subsystem: animations
tags: [pptx, ooxml, timing, template, exit, derived, preset, xml, typescript, generator, registry]

requires:
  - phase: 02-animation-template-library
    plan: 01
    provides: 81 条占位符化样本模板（入场 51 + 强调 30）、生成器 `scripts/gen-animation-templates.cjs` 与 `--check` 幂等闸门、共享断言 harness `scripts/assert-animation-templates.cjs`、查询面 `src/animations/registry.ts`
provides:
  - src/animations/exit.ts：42 条派生退场模板（source='derived' + 非空 sourcePresetKey），由生成器产出
  - scripts/derive-templates.cjs：确定性派生规则（行为树反转 + 终态隐藏 + presetKey 命名表 + 42 条自检）
  - src/animations/registry.ts：46 条 type='out' 映射（42 条单模板 + 4 条 backOut* combo），带 match / direction / note / degrade
  - tests/animation-exit.test.cjs：18 条断言的退场族回归测试
affects: [02-03-new-templates, 02-04-mapping-table, 02-05-public-surface, phase-5-com-verification, phase-3-concatenation-engine]

actuals:
  tokens: 44638
  tasks: 2
  commits: 2

plan_head_before: a452f32cd272734edbdf9381a419718850544e6e
plan_head_after: a715b1882526218ba7af137ab4f349bdd5a6e550

tech-stack:
  added: []
  patterns:
    - 派生模板走同一条闸门：派生器内部逐条调用共享 assertTemplate，测试侧再复跑一遍，不因「是派生的」放宽任何一条不变量
    - 变体表（EXIT_VARIANTS）把「方向 / 幅度」写进数据而不是代码分支：派生规则有限、可枚举、可逐条回溯
    - 组合体（D-13）不新增模板体：backOut* 的 presetKeys 指向既有的位移模板与弹跳模板

key-files:
  created:
    - scripts/derive-templates.cjs
    - src/animations/exit.ts
    - tests/animation-exit.test.cjs
  modified:
    - scripts/gen-animation-templates.cjs
    - src/animations/registry.ts

key-decisions:
  - "退场模板一律由 scripts/derive-templates.cjs 派生并经 scripts/gen-animation-templates.cjs 发射：生成器仍是唯一真相源，--check 逐字节比对三个生成文件且不写盘"
  - "派生规则 = 内层 cTn 的 presetClass 改 exit、fill hold→remove、transition in→out、行为树反向（位移 / 缩放 / 旋转取反）、末尾追加 style.visibility→hidden 的终态 <p:set>（dur 字面 1，OQ-08）"
  - "presetKey 命名：exit:<同族基础模板的 presetID>:<递增 subtype>，同一 base 的多个变体按 EXIT_VARIANTS 表的顺序从 0 起编号（entr:10:0 → exit:10:0 与计划示例一致）"
  - "样本库没有方向变体入场模板（那属于 02-03 的 30 条新写件），于是派生器引入 flip / swap / scale 三个旋钮来生成方向与幅度变体；旋钮只改取值、不改属性顺序与写法"
  - "每条派生件带 source='derived' + sourcePresetKey，登记来源入场模板，Phase 5 的 COM 校验按它回溯（T-02-07）"
  - "46 个退场效果名逐字取自 animation-format.md §4.2（D-18），并逐条登记 note（与目录描述的差异）+ source（出处章节）；方向按 §5.3 / §9.1 映射"
  - "确实做不到的映射（斜向支点、wheel 扇区数、lightSpeed 出射方向、bounceOut 的原地收缩等）标 degraded:true 并写 degrade 文案，由 resolveEffect 在运行期推成 warning，绝不静默（D-11 / T-02-08）"
  - "4 个 backOut* 记为 D-13 组合体：presetKeys = [位移模板, 弹跳模板]，不新增第三条模板体（42 条模板体 ↔ 46 个名字）"

patterns-established:
  - "派生即反转 + 追加：反向只作用在取值层（tav 取值顺序 / from↔to / by 取反），元素顺序、属性顺序、实体写法一律不动"
  - "终态隐藏片段由生成器统一占位符化（片段自带字面 id/spid，落地时换成 __ID__ / __SPID__），片段自身不携带任何占位符（T-02-06）"
  - "计数自检：派生器在发射前断言退场条数恰为 42，不符即抛错退出（T-02-09）"
  - "退场测试用 motionSignature 比对「派生件的运动签名 ≠ 来源件的签名」，把「反向运动」这一条 TPL-04 特征变成可执行的断言"

requirements-completed: [TPL-04]

coverage:
  - id: D1
    description: "42 条退场模板入库 src/animations/exit.ts，每条 presetClass='exit'、source='derived'、sourcePresetKey 非空并指向真实存在的入场模板"
    requirement: TPL-04
    verification:
      - kind: unit
        ref: "node tests/animation-exit.test.cjs（42 templates / presetClass exit / derived + sourcePresetKey / sources exist）"
        status: pass
    human_judgment: false
  - id: D2
    description: "派生规则脚本化：行为树反转 + 终态隐藏 + presetKey 命名表 + 42 条计数自检，产物仍由生成器写盘"
    requirement: TPL-04
    verification:
      - kind: unit
        ref: "node scripts/gen-animation-templates.cjs --check（3 个生成文件逐字节一致，退出码 0）"
        status: pass
    human_judgment: false
  - id: D3
    description: "46 个退场效果名进入 registry：42 条单模板映射 + 4 条 backOut* 双模板 combo，每条带 presetKeys / match / direction / note，presetKey 全部可命中"
    requirement: TPL-04
    verification:
      - kind: unit
        ref: "node tests/animation-exit.test.cjs（46 names resolve / every preset key hits / four backOut* combos）"
        status: pass
    human_judgment: false
  - id: D4
    description: "每条派生件都过共享 harness（D-03 ①–⑤、⑤-b、fmla '#' 前缀、行为节点 __DUR__ 与 <p:set> 字面时长），没有任何一条断言被放宽"
    requirement: TPL-04
    verification:
      - kind: unit
        ref: "node tests/animation-exit.test.cjs（every derived template passes the shared harness）"
        status: pass
    human_judgment: false
  - id: D5
    description: "库容口径收口：81（样本）+ 42（派生退场）= 123 条，42 条退场模板全部可从注册表到达"
    requirement: TPL-04
    verification:
      - kind: unit
        ref: "node tests/animation-exit.test.cjs（51 + 30 + 42 = 123 templates / every exit template is reachable）"
        status: pass
    human_judgment: false
  - id: D6
    description: "退场动效与效果目录 §4.2 的视觉描述对齐：方向、幅度尽量忠实；确实做不到的条目以 degraded + degrade 运行时警告显式标注"
    verification:
      - kind: manual_procedural
        ref: "Phase 5 的 PowerPoint COM 实测（退场与入场是否同构、终态隐藏的实际生效时机）"
        status: unknown
    human_judgment: true
    rationale: "「退场 = 入场反向 + 末尾隐藏」是待验证假设（D-08 把 COM 实测推迟到 Phase 5）；命令行断言只能证明结构、映射与不变量齐全，动效的实际观感必须由 COM 逐条实测"

duration: 70min
completed: 2026-11-16
status: complete
---

# Phase 2 Plan 02: 动画模板库与效果命名映射 — 退场派生与效果名映射 Summary

**从同族入场模板反向派生 42 条退场模板（source='derived' + 可回溯的 sourcePresetKey），并把效果目录 §4.2 的 46 个退场效果名逐条映射到注册表（42 单模板 + 4 个 backOut* 组合体）**

## Performance

- **Duration:** 70 min
- **Started:** 2026-11-16T07:45:00Z
- **Completed:** 2026-11-16T08:56:00Z
- **Tasks:** 2
- **Files modified:** 5（+ 本 SUMMARY 与 .planning/ 元数据）

## Accomplishments

- **退场模板族入库**：`src/animations/exit.ts` 42 条，全部由 `scripts/gen-animation-templates.cjs` 从 `scripts/derive-templates.cjs` 的派生结果发射（每条 `source: 'derived'` + 非空 `sourcePresetKey`），内层 `<p:cTn>` 的 `presetClass` 改为 `exit`、`fill` 由 `hold` 改为 `remove`，`<p:animEffect transition="in">` 改为 `transition="out"`，行为树末尾追加 `style.visibility → hidden` 的终态 `<p:set>`（`dur` 字面 `1`）。
- **派生规则脚本化且可逐条回溯**：`scripts/derive-templates.cjs` 用一张 `EXIT_VARIANTS` 表（42 行）把「来源模板 + 旋钮」写死，派生前先按「同族基础模板的 presetID + 递增 subtype」分配 `exit:*` 命名（`entr:10:0 → exit:10:0`，与计划示例一致），发射前断言条数恰为 42，不符即抛错退出。
- **反向运动落到取值层**：位移用 `<p:tavLst>` 的取值序列倒序（各 `<p:tav>` 的 `tm` 保持原位）、`<p:anim>` 的 `from`/`to` 属性互换、`<p:animScale>` / `<p:animRot>` 的 `from`↔`to` 与 `by` 取反；元素顺序、属性顺序、实体写法与自闭合形式一律不动。
- **46 个退场名进注册表**：`src/animations/registry.ts` 新增 `type: 'out'` 46 条（42 条单模板 + `backOutDown/Left/Right/Up` 四条双模板 combo），每条带 `presetKeys`、`match`、`direction`（仅在名字确有方向时写）、`note`（与目录描述的差异）、`source`（出处章节）；确实做不到的映射标 `degraded: true` 并写 `degrade` 文案，由 `resolveEffect` 在运行期推成 warning，绝不静默。
- **闸门与回归**：派生器内部逐条调用共享 `assertTemplate`，`tests/animation-exit.test.cjs` 再复跑一遍 —— 18 条断言全绿（42 条 / `presetClass` / `source`+`sourcePresetKey` / TPL-04 特征 / harness 复跑 / 运动签名已改写 / 46 名可查 / 4 个 combo / 123 条库容），02-01 的回归与 `npx tsc --noEmit` 保持绿。

## Task Commits

Each task was committed atomically:

1. **Task 1: 派生退场模板族 + 注册表 46 个退场名** - `e0f56401` (feat)
2. **Task 2: 退场族与 46 个退场名的回归测试** - `a715b188` (test)

**Plan metadata:** 本 SUMMARY 与 `.planning/` 元数据（STATE / ROADMAP / REQUIREMENTS）同批提交（docs(02-02): complete 02-02 plan）

## Files Created/Modified

- `scripts/derive-templates.cjs` - 派生规则：变体表、presetKey 命名、反向运动、终态隐藏片段、42 条计数自检；导出 `deriveExitTemplates` / `deriveExitXml` / `assignPresetKeys`
- `scripts/gen-animation-templates.cjs` - 增加 `exit` 类别（`exitTemplates` → `src/animations/exit.ts`），派生模板与样本模板走同一条占位符化 + 断言 + 发射路径
- `src/animations/exit.ts` - （生成）42 条派生退场模板
- `src/animations/registry.ts` - 注册表新增 46 条 `type: 'out'` 映射；`EffectMapping` 增加可选 `note` / `source`；模板表加入 `exit`
- `tests/animation-exit.test.cjs` - 18 条断言的退场族回归测试

## Decisions Made

- **派生即反转 + 追加**：只反转「取值」，不动结构 —— 这样派生件与样本件在属性层仍可逐字节对照，Phase 5 的 COM 回溯有据可依。
- **旋钮写在数据里**（flip / swap / scale）：样本库没有方向变体入场模板（那 30 条属于 02-03），若只做「原样反转」，42 条退场里会大量出现方向与效果目录描述相反的模板 —— 计划明令禁止「把退场名指向与目录描述明显矛盾的模板」。用旋钮把方向与幅度写进变体表，是在本计划内满足该禁令的最小手段。
- **`defaultDuration` 取效果目录（D-23）**：animate.css 家族 1000ms、fx* 家族 700ms；派生件是新的预设，时长按目录而非按来源模板（来源模板的时长是入场件的）。
- **退化项显式标注**：斜向支点（`rotateOutDownLeft` 等）、`fxWheelOut2/4/8` 的扇区数、`lightSpeedOutRight` 的出射方向、`bounceOut` 的原地收缩等无法忠实表达，一律 `degraded: true` + `degrade` 文案 + `note`，由 `resolveEffect` 变成运行期 warning（D-11 / T-02-08）。
- **组合体不新增模板体**：`backOut*` 的位移模板取自滑动族（`exit:2:0` / `exit:38:0` / `exit:29:0` / `exit:29:1`），弹跳伙伴统一复用 `entr:26:0` 派生的 `exit:26:0`。
- **本计划不动公开面**：`package.json`、`tests/run-all.cjs`、`src/core-enums.ts`、`src/core-interfaces.ts`、`types/index.d.ts`、`src/animations/MANIFEST.json` 全部留给 02-05。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] 反转 `animScale` 序列时把换行写进了 TS 字符串**
- **Found during:** Task 1（派生器实现）
- **Issue:** 反转连续的 `<p:animScale>` 片段时用 `'\n'` 连接，生成的 `xml:` 字符串变成多行字面量，TS 产物转译时抛 `SyntaxError`。
- **Fix:** 用带捕获组的切分保留原分隔符，反转时原样拼回，不引入新换行。
- **Files modified:** `scripts/derive-templates.cjs`
- **Verification:** `node scripts/gen-animation-templates.cjs --check` 退出码 0；`node tests/animation-exit.test.cjs` 退出码 0
- **Committed in:** `e0f56401` (part of task commit)

**2. [Rule 1 - Bug] flip 旋钮没作用在 `from`/`to` 属性写法上**
- **Found during:** Task 1（方向校验）
- **Issue:** 样本里的位移有 `<p:tavLst>` 与 `from`/`to` 属性两种写法，flip 只改了前者，于是 `exit:34:0`（lightSpeedOutRight）与 `exit:34:1`（lightSpeedOutLeft）两条派生件完全相同，方向断言靠肉眼才看得出来。
- **Fix:** 增加对 `from` / `to` / `by` 属性值的取反处理；修正后 `exit:34:0` 为 `from="(#ppt_x)" to="(#ppt_w/2)"`（向右）、`exit:34:1` 为 `from="(#ppt_x)" to="(-#ppt_w/2)"`（向左）。
- **Files modified:** `scripts/derive-templates.cjs`
- **Verification:** `node tests/animation-exit.test.cjs` 的运动签名断言（派生件签名 ≠ 来源件签名）退出码 0
- **Committed in:** `e0f56401` (part of task commit)

**3. [Rule 1 - Bug] 测试的 `check` 用 `===` 比较数组**
- **Found during:** Task 2（测试首跑）
- **Issue:** 首版 `check` 照抄 `tests/custom-id.test.cjs` 的 `===` 比较，空数组 `[]` 与 `[]` 永不相等，13 条断言误报 FAIL。
- **Fix:** 改用 `JSON.stringify` 比对（与 02-01 的 `tests/animation-templates.test.cjs` 一致）。
- **Files modified:** `tests/animation-exit.test.cjs`
- **Verification:** `node tests/animation-exit.test.cjs` 18 条断言全 PASS，退出码 0
- **Committed in:** `a715b188` (part of task commit)

**4. [Rule 2 - Missing Critical] 复跑 harness 时的 `meta.hasGrpId` 取不到**
- **Found during:** Task 2（测试首跑）
- **Issue:** 生成的模板模块不含 `hasGrpId` 字段（它只活在生成器的中间产物里），测试用 `entranceTemplates[...].hasGrpId` 传参恒为 `undefined`，harness 于是按「源切片没有 grpId」判定，报 42 条「携带了 grpId 属性」。
- **Fix:** 改为从来源模板的 XML 里判定（`grpId=` 是否出现），与 harness 的条件语义一致。
- **Files modified:** `tests/animation-exit.test.cjs`
- **Verification:** `node tests/animation-exit.test.cjs` 的 harness 复跑断言退出码 0
- **Committed in:** `a715b188` (part of task commit)

---

**Total deviations:** 4 auto-fixed (3 bug, 1 missing-critical)
**Impact on plan:** 全部是让派生器与断言「说得清」所必需的修正，没有扩大范围；`package.json`、`tests/run-all.cjs`、`src/core-enums.ts`、`src/core-interfaces.ts`、`types/index.d.ts` 均未改动。

### 设计取舍（与计划文字不完全一致，需要 Phase 5 复核）

- **presetKey 的 subtype 起点**：计划写「从该 base 既有最大 subtype +1 起递增」，退场类是首次入库（既有 subtype 为空），故同一 base 的变体从 `0` 起编号 —— 计划的示例 `entr:10:0 → exit:10:0` 正是这一读法。
- **终态隐藏节点的时机**：按计划字面实现（`<p:set>` 的 `dur` 字面 `1`、`<p:cond delay="0"/>`），与入场件的 `visible` 节点同形 ⇒ 隐藏在行为树起点即生效（而非动画结束时）。样本 动画示例.xml 里没有任何 `hidden` 写法（52 个可见性节点全是 `visible`），无先例可循；该时机的正确性留给 Phase 5 的 COM 实测（见「Issues Encountered」）。

## Issues Encountered

- 样本库里没有方向变体的入场模板，42 条退场若只做「原样反转」会大面积与效果目录的方向描述矛盾 —— 用 flip / swap / scale 三个旋钮在变体表里显式指定方向与幅度解决，代价是派生件的形态与来源件不再完全同构（这是 D-08 待验证假设的必然张力，记录在案）。
- 派生件继承了来源入场模板的 `style.visibility → visible` 节点，末尾又追加了 `→ hidden` 节点，两个 `<p:set>` 的 `<p:cond delay="0"/>` 相同 ⇒ 隐藏可能与「显形」在同一时刻竞争。计划未规定如何处理继承的 `visible` 节点，本计划按计划字面「只追加、不删除」实现；Phase 5 的 COM 实测需确认这一组合在 PowerPoint 里的实际表现，必要时再调整（例如把隐藏节点延迟到行为树末尾或改用 `p:animEffect` 的出射语义）。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-03 可以直接往 `TEMPLATE_CLASSES` 里补新的 presetClass（`path` 类与 30 条方向变体入场件）：派生器与发射路径已经是通用的，新增类别只要加一行表项。
- 02-04 的 117 条映射表可直接挂在现有 `ANIMATION_REGISTRY` 上：当前已有 `fadeIn` + 46 条退场名共 47 条，剩余 70 条（其余入场 / 强调 / 路径）按同一 `EffectMapping` 形状补齐即可。
- 02-05 落清单与公开面时，退场族的登记口径已定：42 条模板体 + 46 个效果名，`sourcePresetKey` 逐条可回溯（清单要覆盖全库 168 条，本阶段入库 123 条）。
- 待 Phase 5 COM 实测的开放项：① 退场与入场是否同构（D-08）；② 终态隐藏节点的实际生效时机（见「Issues Encountered」）；③ `exit:*` 这套工程 presetKey 在 PowerPoint 里的实际解释（TPL-05 边界行）。

---
*Phase: 02-animation-template-library*
*Completed: 2026-11-16*

## Self-Check: PASSED

- 5 个产物文件全部存在（`scripts/derive-templates.cjs`、`scripts/gen-animation-templates.cjs`、`src/animations/exit.ts`、`src/animations/registry.ts`、`tests/animation-exit.test.cjs`）。
- 两个任务提交都是当前 HEAD 的祖先：`e0f56401`、`a715b188`。
- 计划头账本核对：`plan_head_before` = `a452f32c…`，`plan_head_after` = `a715b188…`，`git rev-list --count a452f32c..a715b188` = 2（两个任务提交），与 `actuals.commits` 一致；元数据提交（本文档所在提交）另计。
- 验证命令复核：`node tests/animation-exit.test.cjs`（18 条断言全 PASS，退出码 0）、`node scripts/gen-animation-templates.cjs --check`（3 个生成文件逐字节一致，退出码 0）、`npx tsc --noEmit`（退出码 0）、`node tests/animation-templates.test.cjs`（退出码 0）、`node tests/custom-id.test.cjs`（退出码 0）。
