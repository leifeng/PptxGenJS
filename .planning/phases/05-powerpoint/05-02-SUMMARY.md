---
phase: 05-powerpoint
plan: 02
subsystem: animation
tags: [animation, validation, pptx, oxml, write-gate, static-analysis, public-api, dual-write]

requires:
  - phase: 05-powerpoint/05-01
    provides: validateAnimationTiming(slideXml, ctx) 纯函数校验面（七条规则清单，从不抛错）与 getEffectByPreset 模板库查询
  - phase: 04-api
    provides: makeXmlSlide() 产出的页面 XML 形态，以及 write / writeFile / stream 三条写盘路径的唯一汇合点
provides:
  - 写盘前的动画静态校验闸门：makeXmlSlide() 在该页 <p:timing> 拼好之后跑七条规则，违规按 "ERROR: write() error: " 抛错并列出全部违规项（D-10 / D-11 / D-12）
  - 公开入口 slide.validateAnimations()（页级报告）与 pptx.validateAnimations()（整篇汇总报告）（D-14 / D-15）
  - 公开开关 pptx.options.validateAnimations（默认 true；关闭时报告与警告都写明「已跳过」）（D-11 / D-13）
  - 六个双写公开类型：AnimationValidationViolation / AnimationValidationRuleResult / AnimationValidationEffect / AnimationValidationReport / PresentationOptions / PresentationAnimationValidationReport（D-17）
  - 24 项新增回归检查（tests/animation-validation.test.cjs 累计 114 项全绿）
affects: [05-03 42 页真实语料自检, 05-04 COM 实测交叉核对, 05-06 回归套件收口, phase-06]

actuals:
  tokens: 9096      # chars/4 over the realized diff of the 3 task commits（diff 36384 字节 / 722 行新增）
  tasks: 3
  commits: 3        # 写本 SUMMARY 时的测量值：git rev-list --count a4150b02..HEAD = 3；此后另有 2 个 docs 提交（本 SUMMARY 提交 + 元数据提交），范围总计数为 5

tech-stack:
  added: []
  patterns:
    - 写盘闸门：校验落在 makeXmlSlide()（write / writeFile / stream 的唯一汇合点），渲染与校验拆成 renderSlideXml()（纯渲染）+ 闸门（校验）
    - 渲染与校验同源：页级入口与写盘入口共用同一份渲染结果，两处结论必然一致（D-15）
    - 跳过 ≠ 通过：skipped=true + skipReason 写明「已跳过」，对应规则状态是 na 而不是 pass（D-13）

key-files:
  created: []
  modified:
    - src/core-interfaces.ts
    - types/index.d.ts
    - src/gen-xml.ts
    - src/pptxgen.ts
    - src/slide.ts
    - tests/animation-validation.test.cjs
    - tests/animation-templates.test.cjs

key-decisions:
  - 公开类型与运行时产物对齐，而不是照抄计划文本 —— 内核产出的 trigger 可能是 null、targetSpid 是字符串 spid；照抄计划字面量会让 slide.validateAnimations() 需要一次不安全断言
  - 渲染与校验拆成两个函数（renderSlideXml / 闸门） —— 页面 XML 只由一处拼装，页级入口与写盘入口不会各自拼一份而给出不同结论
  - 闸门错误前缀固定为 "ERROR: write() error: " —— 写盘接口就叫 write()，用户按前缀就能分清「写盘阶段的静态校验」与引擎里的 "ERROR: addAnimation() error: "
  - 校验上下文按每条动画配置经注册表解析（presetKey 与效果名两个入口），解析不了的条目只告警不抛错，R6/R7 退化为 na —— 校验器永不抛错，缺失数据不得被报成 pass
  - 组合体按 2 段计入 R7 —— 与内核的组合展开口径一致，否则正常 combo 会被误判成段数不符
  - 关闭开关时把规则状态一律写成 na —— 「没查」与「查过且通过」必须可区分（计划禁止把 na 报成 pass）

patterns-established:
  - 写盘闸门模式：渲染纯函数 + 闸门函数组合在唯一汇合点上，错误契约与既有 "ERROR: write() error: " 对齐
  - 校验结论双写：既进返回报告，也进 slide.getAnimationWarnings()（去重后追加），写盘两次不会翻倍
  - 只报告不抛错的页级入口：slide.validateAnimations() 永远返回报告，抛错只发生在写盘路径

requirements-completed: [VLD-01]

coverage:
  - id: D1
    description: 写盘前的动画静态校验闸门 —— makeXmlSlide() 在 <p:timing> 拼好之后跑七条规则，违规按 "ERROR: write() error: " 抛错并列出全部违规项
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景七 · 默认开启时违规页在写盘阶段抛错，消息带页码与多项违规行"
        status: pass
      - kind: integration
        ref: "node tests/animation-validation.test.cjs → 合计 114 项检查，失败 0 项"
        status: pass
    human_judgment: false
  - id: D2
    description: 闸门默认开启，唯一开关是 pptx.options.validateAnimations = false；关闭时报告与 slide.getAnimationWarnings() 都写明「已跳过」
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景七 · 关闭开关后同一页不再抛错，页级报告 skipped=true，警告含「已跳过」"
        status: pass
      - kind: integration
        ref: "node tests/animation-api.test.cjs → ALL ANIMATION API TESTS PASS（重复写盘不会让警告翻倍）"
        status: pass
    human_judgment: false
  - id: D3
    description: 只有含 <p:timing> 的页参与校验；无 timing 的页输出逐字节不变
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景七 · 无 timing 页 makeXmlSlide() === renderSlideXml()，写盘产物与渲染结果逐字节一致"
        status: pass
      - kind: integration
        ref: "node tests/custom-id.test.cjs → ALL CUSTOM-ID TESTS PASS（既有 custom-id 断言未被闸门改动）"
        status: pass
    human_judgment: false
  - id: D4
    description: 公开入口 slide.validateAnimations()（页级报告）与 pptx.validateAnimations()（整篇 ok / pages[] / failedRules[] / summary）
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "tests/animation-validation.test.cjs#场景七 · 页级报告 ok=false、pageNumber=1、失败规则恰为 R3；整篇报告 failedRules=['R3']、summary 含「条规则未通过」"
        status: pass
    human_judgment: false
  - id: D5
    description: 六个公开类型在 src/core-interfaces.ts 与 types/index.d.ts 两侧逐字一致（双写），两个入口方法两侧都有声明
    requirement: VLD-01
    verification:
      - kind: integration
        ref: "node tests/animation-templates.test.cjs → ALL ANIMATION TEMPLATE TESTS PASS（双写镜像 + 两侧都声明 addAnimation）"
        status: pass
      - kind: other
        ref: "./node_modules/.bin/tsc --noEmit -p tsconfig.json → exit 0"
        status: pass
    human_judgment: false

duration: 1h 17m
completed: 2026-11-19
status: complete
---

# Phase 05 Plan 02: 写盘前的动画静态校验闸门与公开校验入口 Summary

**把 05-01 的七条静态校验规则接成写盘闸门：makeXmlSlide() 在该页 `<p:timing>` 拼好之后判不通过就以 "ERROR: write() error: " 抛错并列出全部违规项，同时新增 slide.validateAnimations() / pptx.validateAnimations() 两个只报告不抛错的公开入口与 pptx.options.validateAnimations 开关。**

## Performance

- **Duration:** 1h 17m
- **Started:** 2026-11-19T17:13+08:00（05-01 收尾提交 a4150b02 之后）
- **Completed:** 2026-11-19T18:30+08:00
- **Tasks:** 3
- **Files modified:** 7
- **估算对照:** 计划估计 86000 tokens（chars/4 口径），实测 9096（diff 36384 字节 / 722 行新增）—— 估计把 05-01 内核的体量算进了本计划，本计划实际只做接线与公开面

## Accomplishments

- 写盘闸门就位：`makeXmlSlide()` 在 `<p:timing>` 拼好之后跑七条规则，违规时抛 `ERROR: write() error: 第 N 页动画静态校验失败（K 项）：` 并逐条列出 rule id、message 与 fixHint（不截断、不只报第一条）
- 闸门默认开启，唯一开关 `pptx.options.validateAnimations = false`；关闭时页级报告 `skipped=true`、`skipReason` 写明「已跳过」、`getAnimationWarnings()` 里同样写明「已跳过」，规则状态一律是 `na` 而不是 `pass`
- 公开入口两个：`slide.validateAnimations()` 走与写盘同一份渲染结果给出页级报告（不抛错），`pptx.validateAnimations()` 汇总整篇的 ok / pages[] / failedRules[] / summary
- 六个公开类型双写（src 侧 + types/index.d.ts 侧逐字一致），`IPresentationProps.options` 与 `PresSlide.validateAnimations()` 补齐，`tests/animation-templates.test.cjs` 的双写镜像断言保持全绿
- 回归补强 24 项：违规页写盘抛错、关开关后不再抛错且警告含「已跳过」、无 `<p:timing>` 的页逐字节不变

## Task Commits

Each task was committed atomically:

1. **Task 1: 六个公开类型双写 + IPresentationProps.options** - `0a50a75d` (feat) — src/core-interfaces.ts、types/index.d.ts、src/pptxgen.ts、tests/animation-templates.test.cjs
2. **Task 2: 写盘前的动画静态校验闸门** - `f1ac7e98` (feat) — src/gen-xml.ts
3. **Task 3: slide/pptx 公开入口 + 回归测试** - `309f23b3` (feat) — src/slide.ts、src/pptxgen.ts、src/core-interfaces.ts、tests/animation-validation.test.cjs

**Plan metadata:** 本 SUMMARY 提交 + 元数据提交（STATE.md / ROADMAP.md）

_Note: Task 2 的提交里一并导出了 `validateSlideAnimations()`（Task 3 的页级入口直接复用它）—— 按文件切分提交时它提前一个提交落地，行为上无影响。_

## Files Created/Modified

- `src/gen-xml.ts` — 拆出 `renderSlideXml()`（纯渲染，字节不变）与写盘闸门；新增 `buildAnimationValidationContext()` / `applyAnimationValidation()` / `buildAnimationValidationError()` / `validateSlideAnimations()`
- `src/core-interfaces.ts` — 六个公开类型；`IPresentationProps.options`；`PresSlide.validateAnimations()`（由可选改为必选）
- `types/index.d.ts` — 同名六个类型与两个入口方法的 d.ts 声明（双写镜像）
- `src/slide.ts` — `slide.validateAnimations()`；`_animationValidationEnabled` 开关读取口
- `src/pptxgen.ts` — `options: PresentationOptions = { validateAnimations: true }`；`pptx.validateAnimations()`；addSlide 时把开关接到页上
- `tests/animation-validation.test.cjs` — 新增「场景七：05-02 写盘闸门与公开入口」24 项检查（累计 114 项）
- `tests/animation-templates.test.cjs` — KNOWN_NAMES 扩到 13（双写计数断言跟随该清单）

## Decisions Made

- **公开类型照运行时，不照计划文本**：内核 `buildEffects()` 产出的 `trigger` 可能是 null、`targetSpid` 是字符串 spid；计划文本里的 `trigger: 'click'|'meantime'|'auto'` / `targetSpid: number|null` 会让 `slide.validateAnimations()` 需要一次不安全断言，故两侧都按运行时收紧为 `trigger: 'click'|'meantime'|'auto'|null` 与 `targetSpid: string|null`。
- **渲染与校验分离**：页面 XML 只由 `renderSlideXml()` 拼一次，页级入口与写盘入口共用它，两处结论不可能不一致（D-15）。
- **闸门放在 makeXmlSlide()、错误前缀写死 write()**：makeXmlSlide 是 write / writeFile / stream 的唯一汇合点；写盘接口就叫 write()，前缀沿用既有契约以便与引擎的 `ERROR: addAnimation() error: ` 区分。
- **校验上下文按配置逐条经注册表解析**：presetKey 与效果名两个入口都查同一套表；解析不了的条目只告警不抛错，R6/R7 退化为 na；组合体按 2 段计，与内核口径一致。
- **关闭开关时规则状态写 na**：计划禁止把「没有适用数据」报成 pass，跳过必须可区分。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 3 - Blocking] 公开类型与运行时产物对齐（计划文本的字面量不可实现）**
- **Found during:** Task 1
- **Issue:** 计划要求 `AnimationValidationEffect.trigger` 为 `'click'|'meantime'|'auto'`、`targetSpid` 为 `number|null`；但 05-01 的内核实际产出 `trigger: … | null` 与字符串 spid，照抄会导致类型撒谎并在 slide.ts 里逼出一次强转。
- **Fix:** 两个公开类型按运行时收紧（trigger 可空、targetSpid 为 `string|null`），两侧一致。
- **Files modified:** src/core-interfaces.ts, types/index.d.ts
- **Verification:** `tsc --noEmit` exit 0；`node tests/animation-templates.test.cjs` exit 0
- **Committed in:** 0a50a75d

**2. [Rule 3 - Blocking] IPresentationProps 新增必选成员后，实现类必须同提交补齐**
- **Found during:** Task 1
- **Issue:** `IPresentationProps.options` 是必选成员，而 `PptxGenJS` 实现该接口；不同提交会让中间态编译不过。
- **Fix:** Task 1 内给 `PptxGenJS` 加上 `public options: PresentationOptions = { validateAnimations: true }`（计划把它放在 Task 2，这里提前到 Task 1 是为了让每个提交都能编译）。
- **Files modified:** src/pptxgen.ts
- **Verification:** `tsc --noEmit` exit 0（每个提交后都跑过）
- **Committed in:** 0a50a75d

**3. [Rule 3 - Blocking] 双写镜像测试的 KNOWN_NAMES 必须跟着扩**
- **Found during:** Task 1
- **Issue:** `tests/animation-templates.test.cjs` 有一条「双写清单长度 === KNOWN_NAMES.length」的计数断言；新增 4 个 `export interface Animation*` 会让 declaredInSrc 变多、计数断言变红。该文件不在计划的 files_modified 里。
- **Fix:** 按该文件自己的注释口径（计数跟随 KNOWN_NAMES）把 6 个新类型名补进 KNOWN_NAMES（7 → 13）。
- **Files modified:** tests/animation-templates.test.cjs
- **Verification:** `node tests/animation-templates.test.cjs` exit 0（dual-write 计数断言 13 expected 13）
- **Committed in:** 0a50a75d

**4. [Rule 3 - Blocking] PresSlide.validateAnimations 由可选改为必选，masterSlide 字面量用 null 占位**
- **Found during:** Task 3
- **Issue:** Task 1 里它是可选成员（`PresSlide` 也被 `this._masterSlide` 这类字面量当结构用）；Task 3 里 Slide 真的实现了这个方法，可选就名不副实。
- **Fix:** 改成必选 `validateAnimations: () => AnimationValidationReport`，并把 `this._masterSlide` 字面量里的对应字段写成 `null`（master slide 不是用户可见页，永远不会被校验）。
- **Files modified:** src/core-interfaces.ts, src/pptxgen.ts
- **Verification:** `tsc --noEmit` exit 0
- **Committed in:** 309f23b3

---

**Total deviations:** 4 auto-fixed（1 处计划文本校正 + 3 处阻塞性一致性修正）
**Impact on plan:** 全部是「不修就编译不过 / 测试变红 / 类型撒谎」的阻塞项，未扩大功能范围；计划的公开面与验收口径一条未减。

## Issues Encountered

- **project_root_pin 守卫在提示词里自相矛盾**：提示词给出的守卫脚本把路径替换进了它自己的 `pin-unbound` 分支（`''|'E:/git/PptxGenJS'`），照抄执行必然 FATAL。已按 `gsd-core/references/worktree-path-safety.md` 的模板形态把该分支恢复成未展开的 `'{PINNED_ROOT}'` 占位符后执行，根比较语义未变（actual == pinned == E:/git/PptxGenJS），每个提交前都跑了。
- **仓库 lint 闸门在 05-02 之前就是红的**：05-01 已登记 `src/animations/registry.ts` 的 22 处存量报错；本次又发现 `src/gen-xml.ts` 与 `src/slide.ts` 上共 7 处 HEAD 就有的报错（prefer-includes / class-methods-use-this / no-unnecessary-type-assertion），均不在本次改动的行上，按范围边界只登记不修（已写入 `.planning/phases/05-powerpoint/deferred-items.md` 与 `.planning/WINDOWS.md`）。本次新增代码自身 eslint 零 error。

## Known Stubs

- `src/pptxgen.ts` 里 `this._masterSlide` 字面量的 `validateAnimations: null` —— master slide 不是用户可见页，不参与校验；这个 null 只是为了满足 `PresSlide` 的必选成员，不是待补的实现。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 05-03 可以直接用 `pptx.validateAnimations()` / `slide.validateAnimations()` 对 42 页真实语料自检：闸门默认开启，语料里若有违规会直接在写盘阶段抛 `ERROR: write() error: `，逐条列出 rule id 与修复建议。
- 05-04 的 COM 实测需要一个「违规 deck 能被写到磁盘」的场景：把 `pptx.options.validateAnimations = false` 关掉即可拿到未拦截的产物（本计划已提供并测过这一路径）。
- VLD-01 的路线图证据还差「42 页真实语料自检全绿」（05-03 落地）与 PowerPoint COM 交叉核对（05-04 落地），因此该需求在 REQUIREMENTS.md 里仍未勾完 —— `requirements.ready-ids` 判定 VLD-01 被 05-03 / 05-06 共用，本计划不代为勾选。
- 遗留的 lint 存量债（registry.ts 22 处 + gen-xml.ts / slide.ts 7 处）登记在阶段 deferred-items.md，可在收口阶段（05-06）统一清理。

## Self-Check: PASSED

- 关键文件均在磁盘上：src/gen-xml.ts、src/core-interfaces.ts、types/index.d.ts、src/slide.ts、src/pptxgen.ts、tests/animation-validation.test.cjs、tests/animation-templates.test.cjs ✓
- 三个任务提交都在 HEAD 历史上：`git rev-list --count a4150b02..HEAD` = 3（0a50a75d / f1ac7e98 / 309f23b3）✓
- 提交无意外删除（`git show --diff-filter=D` 三次均为空）✓
- 计划级验证全部重跑为绿：`tsc --noEmit` exit 0 · `node tests/animation-validation.test.cjs` 114 项 0 失败 · `node tests/animation-api.test.cjs` 全过 · `node tests/animation-templates.test.cjs` 全过 · `node tests/custom-id.test.cjs` 全过 · `npm test` 14 文件 / 0 失败 ✓

---
*Phase: 05-powerpoint*
*Completed: 2026-11-19*
