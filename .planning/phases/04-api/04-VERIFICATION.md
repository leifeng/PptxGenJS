---
phase: 04-api
verified: 2026-11-18T20:15:00+08:00
status: passed
score: 32/32 must-haves verified
covered_files:
  - ".planning/REQUIREMENTS.md"
  - ".planning/ROADMAP.md"
  - ".planning/phases/04-api/04-01-PLAN.md"
  - ".planning/phases/04-api/04-01-SUMMARY.md"
  - ".planning/phases/04-api/04-02-PLAN.md"
  - ".planning/phases/04-api/04-02-SUMMARY.md"
  - ".planning/phases/04-api/04-03-PLAN.md"
  - ".planning/phases/04-api/04-03-SUMMARY.md"
  - ".planning/phases/04-api/04-04-PLAN.md"
  - ".planning/phases/04-api/04-04-SUMMARY.md"
  - ".planning/phases/04-api/04-CONTEXT.md"
  - ".planning/phases/04-api/04-REVIEW-DISPOSITION.md"
  - ".planning/phases/04-api/04-REVIEW.md"
  - ".planning/phases/04-api/04-VALIDATION.md"
  - "src/animations/engine.ts"
  - "src/animations/index.ts"
  - "src/animations/registry.ts"
  - "src/animations/trigger.ts"
  - "src/core-interfaces.ts"
  - "src/gen-xml.ts"
  - "src/pptxgen.ts"
  - "src/slide.ts"
  - "tests/animation-api.test.cjs"
  - "tests/animation-direction.test.cjs"
  - "tests/animation-engine.test.cjs"
  - "tests/animation-extended.test.cjs"
  - "tests/animation-templates.test.cjs"
  - "types/index.d.ts"
covered_digest: "v4:sha256:246f19097e93bb193617745fcc54e7c8185d7194dcf394fd5d7e4f5f0b0ecfe9"
behavior_unverified: 6
overrides_applied: 0
deferred:
  - truth: "IN-04：`BEHAVIOR_ATTR_TARGET === 'effect'` 分支不可达（落层常量固定为 'behavior'），该分支的真机表现无法在仓内判定。"
    addressed_in: Phase 5
    evidence: "04-REVIEW-DISPOSITION.md 已登记为 deferred；本次核对确认 src/animations/engine.ts:216 常量与 :559 `useBehaviorLayer` 的分支确实不可达（静态确认），行为层面留待 Phase 5 COM 实测。"
  - truth: "repeatCount 的 N*1000 编码、autoRev=1 的正放倒放、accel/decel 的加减速观感、方向变体的视觉一致性、旧 genXmlAnimation 演示仍能播放、WPS/Impress 兼容性。"
    addressed_in: Phase 5
    evidence: "04-VALIDATION.md 的 Manual-Only 清单；本阶段只能断言 XML 形状（属性名、属性值、落层），播放器观感必须真机判定。"
---

# Phase 04 验证报告（04-api）

> 验证者：verify-04 子代理 ｜ 验证时间：2026-11-18 ｜ 仓库：`E:\git\PptxGenJS`
> 判定口径：**只做验证，不改源码与测试**；所有结论都能追到 `file:line`、测试用例名或仓外探针的实测输出。

## 1. 目标达成（Goal Achievement）

**结论：达成。** 阶段目标（ROADMAP.md:97–107）——「开发者用 `slide.addAnimation(elementId, config)` 声明动画，库把配置里的每项细节渲染出来，并随幻灯片写进最终 `.pptx`」——已在真实代码与真实写盘产物上逐条证实：

- 公开入口 `slide.addAnimation(elId, config)` 存在、链式返回 `this`、**调用即校验**（`src/slide.ts:307`）；配置进收集区 `_animationEntries`（`src/slide.ts:60`/`:91`），同页多次调用按序累积（`src/slide.ts:312`–`:320`）。
- 写盘时由 `makeXmlSlide()` 把**一棵** `<p:timing>` 注入到 `</p:clrMapOvr>` 之后、`</p:sld>` 之前（`src/gen-xml.ts:1945`、`:1971`）；实测 `.pptx` 内 `ppt/slides/slide1.xml` 只有一棵 `<p:timing>`，2 条 `<p:bldP>`，`cTn@id` 14 个全不重复。
- 配置里的每项细节都落了地：方向（写法 A/写法 B）、`repeatCount`/`autoReverse`/`accelerate`/`decelerate`、扩展参数都渲染进行为树（`src/animations/engine.ts:525` `applyBehaviorAttributes`、`:1011` `applyDirectionPreset`、`:1142` `rewriteMotionPath`）。
- 四个需求 ID（GEN-03 / PRM-02 / PRM-03 / PRM-04）与 PLAN frontmatter **完全对齐，无遗漏、无多余**；32 条 must_haves **全部有证据**；复核发现的 7 条修复（WR-01..WR-04、IN-01..IN-03）**均已落地且各有 TDD 回归**。
- 5 条成功标准 SC1–SC5 **全部通过**（见 §2），其中 SC5 另用「Phase 4 起点前的 `src` 快照」独立复核，5 类页面**逐字节相同**。

无代码缺口。遗留的 6 项均为「只能靠真机 PowerPoint 判定的播放观感」，属 Phase 5（VLD-01..VLD-03）范围，已在 §7 列明。

## 2. Observable Truths — ROADMAP 成功标准（SC1–SC5）

| # | 成功标准（ROADMAP.md:99–107） | 判定 | 证据 |
|---|---|---|---|
| SC1 | 写盘后 `slideX.xml` 含完整 `<p:timing>`；同页多次 `addAnimation` 合并成**一棵** timing；`cTn@id` 与 `grpId` 页内唯一且与 `<p:bldLst>` 1:1 | ✅ 通过 | 真实写盘探针：`ppt/slides/slide1.xml` 内 `<p:timing>` 计数 = 1、`<p:bldP>` 计数 = 2、`<p:cTn id>` 14 个全不重复、`<p:bldP>` 的 `grpId` 集合 {0,1} = 效果级 `grpId` 集合 {0,1}；`</p:clrMapOvr>` < `<p:timing>` < `</p:sld>`。1/2/3/5 个效果下 32 条断言全绿（`src/gen-xml.ts:1945`/`:1971`；`src/animations/engine.ts:2076`/`:1718`/`:2050`（`renderBuildParagraph`，`renderTimingEnvelope` 在 `:2035`））。仓内回归：`tests/animation-api.test.cjs` 组 9/10（写盘 + JSZip 解包断言） |
| SC2 | 两种方向写法都生效：写法 A `config.direction` → 方向效果名；写法 B 由 fx\* params 方向变量决定（如 `--ppt-reveal-pos`、`--ppt-motion-x`） | ✅ 通过 | 写法 A：`config.direction='right'` ⇒ 落地效果 `fadeInLeft`（preset 40:entr:1），与直接写 `effect:'fadeInLeft'` **逐字节相等**（2186 vs 2186 字符）。写法 B：`fxWipeIn` + `--ppt-wipe-left:100%` ⇒ right ⇒ 换模板 `entr:29:0`；`--ppt-wipe-top` ⇒ down ⇒ `entr:22:4`；`--ppt-wipe-bottom` ⇒ up ⇒ `entr:12:4`；`fxWipeOut` left/top/right ⇒ `exit:29:1`/`exit:22:0`/`exit:29:0`。`fxMotionPathLine` 的 `--ppt-motion-x` 落到 `<p:animMotion path="M 0 0 L 0.25 0">`。`--ppt-reveal-pos:"0% 100%"` ⇒ 方向 up（与外部文档 §5.2 一致），但 OOXML 预设无该方向变体 ⇒ **warning 说明原因**而非静默降级（D-11 ③，`src/animations/registry.ts:1645`/`:1708`，`src/animations/engine.ts:1011`/`:1026`–`:1045`） |
| SC3 | `repeatCount`/`autoReverse`/`accelerate`/`decelerate` 渲染为 `repeatCount`/`autoRev`/`accel`/`decel` 行为树属性 | ✅ 通过 | `repeatCount:3` ⇒ 效果级 `<p:cTn … repeatCount="3000">`（p:ST_TLTime 千分之一，N 含首次）；`autoReverse:true` ⇒ `<p:cBhvr>` 层 cTn 的 `autoRev="1"`（**不在**效果级 cTn；`dur="1"` 的瞬时行为按设计跳过）；`accelerate:0.25` ⇒ `accel="25000"`；`decelerate:0.5` ⇒ `decel="50000"`；四者均在真实写盘的 `slide1.xml` 里实测命中（`src/animations/engine.ts:525` `applyBehaviorAttributes`、`:482` `behaviorCtnStarts`、`:946` `resolveExtendedBehavior`） |
| SC4 | 未知 `extensions` 键被忽略、不抛错 | ✅ 通过 | `extensions:{unknownKey:'x',anotherUnknown:{a:1}}` ⇒ 渲染 XML **逐字节不变**（1477 vs 1477）、**0 条 warning**；注册表 117 个效果名里 48 个自带 `accel`/`decel` 的模板逐字节不变。`pickExtension` 只读已知键 ⇒ 未知键天然不被读取（`src/animations/engine.ts:859`；仓内回归 `tests/animation-extended.test.cjs:237`–`:261`） |
| SC5 | 从未调用 `addAnimation` 的页与改动前**逐字节相同** | ✅ 通过 | ① 仓内黄金样本：`tests/animation-api.test.cjs` 组 8 的 `GOLDEN_SAMPLES` 是**改动 `src/gen-xml.ts` 之前**抓下的 `makeXmlSlide()` 字面量（empty/shapesText/image/chart/table 五页 + legacyAnimation 页），逐字节比对。② 独立复核：`git archive --format=tar 591a7f3a src`（591a7f3a = 「docs(04): add four execution plans for phase 4」，Phase 4 第一个源码提交之前）解出旧 `src`，与当前 `src` 各自渲染同 5 类页面 ⇒ empty 654 / shapesText 1614 / image 1093 / table 3984 / chart 1176 字符，**全部逐字节相同**，0 失败 |

## 3. Observable Truths — PLAN 04-01（引擎整页条目模型，6 条）

| # | truth（摘要） | 状态 | 证据 |
|---|---|---|---|
| 1 | `AnimationEntry { elId; config }` 在 `src/core-interfaces.ts` 与 `types/index.d.ts` 各写一份且逐字一致 | ✅ | `src/core-interfaces.ts:2232` 与 `types/index.d.ts:3044` 逐字一致 |
| 2 | 引擎新增整页入口 `buildPageAnimationTiming(host, entries)`，渲染成**一棵** timing（触发树跨条目、grpId/cTn@id 页内连续、每条目各自解析 spid） | ✅ | `src/animations/engine.ts:2076`（→ `preparePageEffects` :1718 → `renderEffectSegments` → `renderBuildParagraph` → `renderTimingEnvelope`）；实测 1/2/3/5 个效果下 cTn@id 连续 1..N 且不重复、效果级 grpId 0..N-1 |
| 3 | 旧 `buildAnimationTiming(host, elId, config)` 保留为薄包装，输出与改动前逐字节相同 | ✅ | `src/animations/engine.ts:2119`–`:2127` 即薄包装（显式传 `'genXmlAnimation'`）；`tests/animation-engine.test.cjs` 冻结断言 299/299 未改动即通过 |
| 4 | `prepareEffects` 保留签名与行为，新增 `preparePageEffects` 为真正实现 | ✅ | `src/animations/engine.ts:1847`（保留，转调 `preparePageEffects`）与 `:1718`（真实现） |
| 5 | 引擎内部错误前缀随调用方走（`addAnimation` / `genXmlAnimation`），原因文本逐字不变，api 名逐层显式下传 | ✅ | 实测：`duration` 缺失、`trigger` 非法、`effect` 与 `presetKey` 互斥、`accelerate` 越界、`repeatCount` 非整数 ⇒ 均为 `ERROR: addAnimation() error: …`；旧入口 ⇒ `ERROR: genXmlAnimation() error: …`。注册表自产的错（未知效果名、非法 params 键、fx 家族带 direction）保持 Phase-3 契约的 `ERROR: resolveEffect() error: …`（`tests/animation-engine.test.cjs:450` 的 TPL-06 逐字断言）——这正是 04-01-PLAN「口径决定 1」显式传参而非字符串替换的原因 |
| 6 | `AnimationConfig` 新增 5 个可选字段 + `extensions`，两处逐字一致；未识别 `extensions` 被忽略（不抛错、不 warning） | ✅ | `src/core-interfaces.ts:2188` 与 `types/index.d.ts:3000` 六字段 + 索引签名一致；SC4 实测 |

## 4. Observable Truths — PLAN 04-02（公开 API 与写盘，9 条）

| # | truth（摘要） | 状态 | 证据 |
|---|---|---|---|
| 1 | `addAnimation(elId, config): this` 存在且链式返回 `this`，参数形状符合 D-01/D-02 | ✅ | `src/slide.ts:307`（签名 `AnimationConfig \| AnimationConfig[]`），`src/slide.ts:317`–`:320`（拆分后 push 进 `_animationEntries` 并 `return this`） |
| 2 | 调用时**立即**校验（效果名/type/参数/duration/delay/trigger/easing/fill），前缀 `ERROR: addAnimation() error:`；**不**在调用时解析 elId→spid | ✅ | `src/slide.ts:312`–`:313` 用「占位宿主」`stubSlideObjects` 跑 `validateAnimationEntries(prospective,'addAnimation',true,…)`；写盘期才解析 spid（`src/animations/engine.ts:657`）——实测调用期对 `ghost-id` 不抛错，写盘期才抛 |
| 3 | 配置进 slide 实例收集区 `_animationEntries`，多次调用按序累积，写盘合并成**一棵** timing | ✅ | `src/slide.ts:60`/`:91`/`:312`–`:320`；写盘合并见 `src/gen-xml.ts:1945`；实测 2 条动画 ⇒ 1 棵 timing + 2 条 bldP |
| 4 | `makeXmlSlide()` 在 `</p:sld>` 前插 `<p:timing>`（cSld → clrMapOvr → timing）；无配置时一个字节都不拼 | ✅ | `src/gen-xml.ts:1971`；实测 `slide2.xml`（无动画）**不含** `<p:timing>` |
| 5 | `genXmlAnimation` 保留并标 `@deprecated`，加入同一收集区并返回**当前整页** timing（D-04） | ✅ | `src/slide.ts:333`（`@deprecated v4.0`）、`:338`；实测第 1 次返回 1 棵 timing + 1 条 bldP，第 2 次返回 1 棵 timing + 2 条 bldP |
| 6 | 写盘时 elId 找不到 / 命中多个 ⇒ `ERROR: addAnimation() error: <原因>`，原因文本与 Phase 3 一致（D-06） | ✅ | 实测：`ERROR: addAnimation() error: 页面上找不到自定义 ID "ghost-id" 对应的对象。` / `ERROR: addAnimation() error: 自定义 ID "dup" 在同一页上命中 2 个对象（同一页的自定义 ID 必须唯一）。`（`src/animations/engine.ts:657` 起的文案与 Phase 3 逐字相同） |
| 7 | 双写：`PresSlide` 与 `types/index.d.ts` 的 `Slide` 类都声明 `addAnimation` | ✅ | `src/core-interfaces.ts:2001`、`types/index.d.ts:2793`、`:2677`；两侧都存在 |
| 8 | Phase 2 的 D-16 `apiLeaks` 守卫被解冻并翻转为「两侧**都必须**声明」 | ✅ | `tests/animation-templates.test.cjs:1124`：`check('both type files declare the animation entry point (D-16 unfrozen in Phase 4)', dualWrite.apiLeaks.sort(), ['src/core-interfaces.ts','types/index.d.ts'])` |
| 9 | SC5 有回归测试兜底：未调用 `addAnimation` 的 slide 输出与改动前黄金样本逐字节相同 | ✅ | `tests/animation-api.test.cjs` 组 8 的 `GOLDEN_SAMPLES`（改动前抓取的 `makeXmlSlide()` 字面量，5 类页面 + legacyAnimation） |

## 5. Observable Truths — PLAN 04-03（方向，8 条）

| # | truth（摘要） | 状态 | 证据 |
|---|---|---|---|
| 1 | 写法 A：`config.direction` 生效 ⇒ 注册表 `DIRECTION_LANDINGS` 换成方向专属效果名 | ✅ | `src/animations/engine.ts:821` `resolveDirectionKey` → 注册表 `src/animations/registry.ts:1559` `DIRECTION_LANDINGS`（`fadeIn`：`right→fadeInLeft`、`left→fadeInRight`、`up→fadeInUp`、`down→fadeInDown`）；实测 right/left/up/down ⇒ preset 40:entr:1 / 40:entr:2 / 42:entr:1 / 42:entr:2，**无告警** |
| 2 | 优先级 `config.direction` > `config.extensions.effectOptions.direction` | ✅ | `src/animations/engine.ts:821`（顶层优先，其次 `extensions.effectOptions.direction`） |
| 3 | 写法 A 遇 fx\* 家族仍报错（方向只能写一种） | ✅ | `src/animations/registry.ts:1550` `DIRECTION_KEY_FORBIDDEN = ['fxWipeIn','fxWipeOut']`；实测抛 `ERROR: resolveEffect() error: …`（Phase-3 契约 T-03-08，注册表自产错不改前缀） |
| 4 | 写法 B 反推方向后换 presetKey（fxWipeIn down/up/right ⇒ entr:22:4 / entr:12:4 / entr:29:0；fxWipeOut up/left/right ⇒ exit:22:0 / exit:29:0 / exit:29:1），模板确实随方向变 | ✅ | `src/animations/registry.ts:1645` `DIRECTION_PRESET_MAP`；实测换模板后的 presetID/presetSubtype 随方向变化（如 `fxWipeIn` left ⇒ `entr:29:0`、top ⇒ `entr:22:4`、bottom ⇒ `entr:12:4`） |
| 5 | 写法 B 无对应模板时**必须 warning**，不静默降级 | ✅ | 实测告警文案：`方向 "left" 在 OOXML 预设里没有对应模板（fxWipeIn 可用方向：down、up、right），已按默认预设 entr:22:4 渲染。`（`src/animations/engine.ts:1026`–`:1045`） |
| 6 | `fxMotionPathLine` 的 `--ppt-motion-x`/`--ppt-motion-y` 落到 `<p:animMotion>` 的 `path`（直线 `M 0 0 L dx dy`） | ✅ | 实测 `<p:animMotion path="M 0 0 L 0.25 0">`（`src/animations/engine.ts:1142` `rewriteMotionPath`） |
| 7 | 其余 fx 家族方向变量（`--ppt-reveal-pos`/`--ppt-peek-*`/`--ppt-strip-angle`）在 OOXML 预设里不可表达 ⇒ warning 说明原因 | ✅ | 实测 `fxBlindsH` + `--ppt-reveal-pos:"0% 100%"` ⇒ 方向 up（与外部文档 §5.2 一致）但告警不可表达；`fxPeek` + `--ppt-peek-left:100%` ⇒ right（同样告警）；`fxStrips` 仅认 135deg/45deg/225deg/315deg（`src/animations/registry.ts:1665`），角度 180 不在表内 ⇒ 不反推方向 |
| 8 | 幅度类参数只校验不落地并 warning（D-12） | ✅ | `src/animations/engine.ts:1180`–`:1189`：`参数 "${key}" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。`；`--ppt-slat`/`--ppt-dissolve-levels` 等在 `src/animations/registry.ts:950`/`:1240`/`:1409` 有取值域定义 |

## 6. Observable Truths — PLAN 04-04（扩展参数，9 条）

| # | truth（摘要） | 状态 | 证据 |
|---|---|---|---|
| 1 | `repeatCount` ⇒ `<p:cTn repeatCount="N*1000">`（千分之一，N 含首次） | ✅ | 实测 `repeatCount:3` ⇒ 效果级 cTn `repeatCount="3000"`（`src/animations/engine.ts:525`） |
| 2 | `autoReverse:true` ⇒ `autoRev="1"`，落在**行为节点的 `<p:cBhvr>` 层 cTn** | ✅ | 实测 `autoRev="1"` 出现在 `<p:cBhvr>` 层 cTn、**不在**效果级 cTn；`dur="1"` 的瞬时行为按 `behaviorCtnStarts`（`:482`）跳过 |
| 3 | `accelerate`/`decelerate` ⇒ `accel`/`decel`（0–100000），落在有 `dur` 的 `<p:cBhvr>` 层 cTn | ✅ | 实测 `accelerate:0.25` ⇒ `accel="25000"`、`decelerate:0.5` ⇒ `decel="50000"`；落层常量 `BEHAVIOR_ATTR_TARGET='behavior'`（`:216`） |
| 4 | `easing` 映射：linear→不写、easeIn→accel=50000、easeOut→decel=50000、easeInOut→25000+25000、swing→50000+50000 | ✅ | `src/animations/engine.ts:197` `EASING_CURVES`；实测 5 条映射逐条命中，且未映射的一端确实不写 |
| 5 | 显式 `accelerate`/`decelerate` 优先于 `easing`；easing 只填未被显式指定的那一端 | ✅ | 实测 `easing:'easeInOut' + accelerate:0.1` ⇒ `accel="10000"` 且 `decel="25000"` 仍在；`easing:'easeIn' + decelerate:true` ⇒ `decel="50000"` 且 `accel="50000"` 仍在 |
| 6 | 未指定 easing/accelerate/decelerate 时**不动模板自带的 accel/decel** | ✅ | 实测注册表 117 个效果名中 48 个自带 `accel`/`decel` 的模板，加未知 `extensions` 键后逐字节不变；`resolveExtendedBehavior` 的 `hasCurve=false` 分支一个字节都不动 |
| 7 | 扩展参数可在 `config` 顶层（优先）或 `config.extensions.*`（其次），两处都读 | ✅ | `src/animations/engine.ts:859` `pickExtension`；实测顶层 `repeatCount:2` + `extensions.repeatCount:7` ⇒ `repeatCount="2000"`（顶层胜）；只给 `extensions.repeatCount:7` ⇒ `repeatCount="7000"` |
| 8 | `extensions` 里未识别字段被静默忽略（不抛错、不 warning、不影响渲染） | ✅ | SC4 实测（XML 逐字节不变、0 warning） |
| 9 | `accelerate`/`decelerate` 接受布尔（true→50000、false→0）与 0–1 数值（×100000）；越界/类型错抛错；`repeatCount` 须 ≥1 整数 | ✅ | 实测报错文案：`accelerate 必须在 0–1 之间，收到 2。` / `repeatCount 必须是大于等于 1 的整数，收到 1.5。` / `accelerate 只接受布尔或 0–1 之间的数值，收到 "abc"。`，前缀均为 `ERROR: addAnimation() error:`（`src/animations/engine.ts:946`/`:908`） |

## 7. 需求追溯（Requirements Coverage）

PLAN frontmatter 的 `requirements` 与 `.planning/REQUIREMENTS.md` **逐个对账**，四个 ID 全部被交代：

| Requirement | PLAN 来源（frontmatter `requirements`） | REQUIREMENTS.md 位置 | 阶段 | 判定 | 关键证据 |
|---|---|---|---|---|---|
| **GEN-03** | `04-01-PLAN.md` → `[GEN-03]`；`04-02-PLAN.md` → `[GEN-03]` | `:26`（复选框仍为 `[ ]`）、状态表 `:93` | Phase 4 / Pending | ✅ 达成 | 公开入口 `src/slide.ts:307`；整页引擎 `src/animations/engine.ts:2076`/`:1718`；写盘注入 `src/gen-xml.ts:1945`/`:1971`；类型双写 `src/core-interfaces.ts:2232` / `types/index.d.ts:3044` |
| **PRM-02** | `04-03-PLAN.md` → `[PRM-02]` | `:39`、状态表 `:94` | Phase 4 / Pending | ✅ 达成 | 写法 A `src/animations/engine.ts:821` + `src/animations/registry.ts:1559`；写法 B `src/animations/registry.ts:1645`/`:1708` + `src/animations/engine.ts:1011`/`:1142` |
| **PRM-03** | `04-04-PLAN.md` → `[PRM-03, PRM-04]` | `:40`、状态表 `:95` | Phase 4 / Pending | ✅ 达成 | `src/animations/engine.ts:525` `applyBehaviorAttributes`、`:482` `behaviorCtnStarts`、`:946` `resolveExtendedBehavior`、`:197` `EASING_CURVES` |
| **PRM-04** | `04-04-PLAN.md` → `[PRM-03, PRM-04]` | `:41`、状态表 `:96` | Phase 4 / Pending | ✅ 达成 | `src/animations/engine.ts:859` `pickExtension`（顶层优先 / `extensions.*` 次之 / 未知键不读） |

**对账结论**：PLAN 侧出现的 ID 集合 = `{GEN-03, PRM-02, PRM-03, PRM-04}`，与任务书给定的四个 ID **完全一致**；REQUIREMENTS.md 里这四条都存在、都归属 Phase 4，**无遗漏、无多余、无串期**。其余 17 条需求分别归属 Phase 2（TPL×6）、Phase 3（GEN-04/05、TRG×3）、Phase 5（PRM-01、VLD×3）与后续阶段，不在本阶段范围内。

## 8. 复核发现落地核对（04-REVIEW.md / 04-REVIEW-DISPOSITION.md）

按任务书要求：不再重新争论结论，只确认**修复在位**且**有 TDD 回归**。

| 编号 | 处置（04-REVIEW-DISPOSITION.md） | 修复 commit | 落地位置 | 回归测试 | 本次核对 |
|---|---|---|---|---|---|
| WR-01 旧入口每次调用都推整页警告、警告不翻倍 | fixed | `4bd40d8d` | `src/slide.ts:359`、`src/gen-xml.ts:1958`（同一条 `indexOf(...) === -1` 守卫） | `tests/animation-api.test.cjs:389`、`:394` | ✅ 在位；实测重复调用后警告数不平方增长 |
| WR-02 重复调用把自带 elId 的配置重复堆效果（违反 D-02） | fixed | `4bd40d8d` | `src/slide.ts:470` `replaceAnimationEntries`（按「外层 elId + 每条配置自带 elId」的 Set 匹配并保持原位置） | `tests/animation-api.test.cjs:411`、`:416`、`:422` | ✅ 在位；实测同 elId 重复调用输出逐字节不变、每目标只 1 条 bldP |
| WR-03 旧入口用真实页面校验整页，延迟解析牵连无关调用 | fixed | `66bd80b3` | `src/slide.ts:349`（只校验本次条目）+ `src/slide.ts:527` `animationRenderHost` | `tests/animation-api.test.cjs:444`、`:449`、`:459` | ✅ 在位；实测无关调用不抛错、本调用自己的目标仍即时报错 |
| WR-04 动作路径单轴无法换算时被静默归零 | fixed | `42da9973` | `src/animations/engine.ts:1142` `rewriteMotionPath`（新增可选 `warnings` 形参） | `tests/animation-direction.test.cjs:605`、`:610`、`:615` | ✅ 在位；实测告警文案含「该轴已按 0 处理」 |
| IN-01 两个公开入口的 fill 契约不一致 | fixed | `42da9973` + `42f3c0c7` | `src/slide.ts:426` `assertAnimationFill`（两入口都过） | `tests/animation-api.test.cjs:472`、`:480` | ✅ 在位；实测两个入口都拒绝非法 fill |
| IN-02 动作路径回退 warning 误诊 | fixed | `42da9973` | `src/animations/engine.ts:1097` `motionAxisValue` + `:1142` 告警分轴措辞 | 并入 WR-04 的三条断言 | ✅ 在位；单轴可解析时改写、不可解析时告警 |
| IN-03 三处注释仍是 Phase-3 占位口径 | fixed | `42da9973` | `src/animations/engine.ts:127`/`:778`（params 注释改为「只透传；方向与幅度按 D-11/D-12 落地或告警」）+ `:1368`–`:1370`（easing 注释改为「真正进 `<p:timing>` 是在渲染期按 EASING_CURVES 映射成 accel / decel」） | 无独立用例（注释口径） | ✅ 在位（`git show 42da9973` 逐处核对 diff，三处均已改口径）；另有两处同族旧注释残留见 §13 A-6（仅注释，不影响行为） |
| IN-04 `BEHAVIOR_ATTR_TARGET === 'effect'` 分支不可达 | **deferred → Phase 5** | — | `src/animations/engine.ts:216` 常量固定 `'behavior'`；`:559` `useBehaviorLayer` 的 `'effect'` 分支不可达 | 无（按处置延后） | ⏸ 按处置延后，静态确认不可达；行为层判定留待 Phase 5 COM 实测 |

## 9. 用户决策核对（04-CONTEXT.md D-01…D-17）

| 决策 | 落地位置 | 结论 |
|---|---|---|
| D-01 `addAnimation(elId, config: AnimationConfig \| AnimationConfig[]): this` | `src/slide.ts:307` | ✅ |
| D-02 数组每条可带自己的 elId（不带则整组共用第一个参数 elId） | `src/slide.ts:317` 调用 `splitAnimationEntries`（定义在 `src/slide.ts:444`）+ `:470` 替换集 | ✅ 实测数组里带自己 elId 的两条解析到 spid 2 / 3，合成一棵 timing |
| D-03 本页所有 addAnimation 按调用顺序汇成一条效果序列，跨调用 meantime/auto 挂到前一个效果 | `src/animations/engine.ts:1718` `preparePageEffects` → `planTriggerTree`（`src/animations/trigger.ts`） | ✅ |
| D-04 `genXmlAnimation` 保留但 @deprecated，写入同一收集区并返回当前整页 timing | `src/slide.ts:333`/`:338` | ✅ |
| D-05 调用即验 + elId→spid 推迟到写盘 | `src/slide.ts:313`（占位宿主校验）/ `src/animations/engine.ts:657`（写盘期解析） | ✅ |
| D-06 写盘找不到 ⇒ `ERROR: addAnimation() error: …` | `src/animations/engine.ts:657` + `src/slide.ts:386` 的 api 下传 | ✅ 实测两种失败文案均带正确前缀 |
| D-07 timing 插在 `</p:sld>` 之前，顺序 cSld → clrMapOvr → timing | `src/gen-xml.ts:1971` | ✅ 实测位置关系成立 |
| D-08 无配置一字节不拼（SC5 由改动前黄金样本保证） | `src/gen-xml.ts:1945`（entries 为空返回空串）+ 组 8 黄金样本 | ✅ |
| D-09 配置存 slide 实例私有字段 | `src/slide.ts:60`/`:91` `_animationEntries` | ✅ |
| D-10 写法 A 顶层 direction 优先、兼容 `extensions.effectOptions.direction`；fadeIn+right→fadeInLeft | `src/animations/engine.ts:821` + `src/animations/registry.ts:1559` | ✅ 与外部文档 §5.2 及 04-CONTEXT D-10 一致 |
| D-11 写法 B 三档（换模板 / 改几何仅 fxMotionPathLine / 不落地+warning） | `src/animations/engine.ts:1011`/`:1142` + `src/animations/registry.ts:1645` | ✅ 三档实测齐备 |
| D-12 幅度类只校验不落地记 warning | `src/animations/engine.ts:1180`–`:1189` | ✅ |
| D-13 扩展参数顶层优先其次 `extensions.*` | `src/animations/engine.ts:859` `pickExtension` | ✅ |
| D-14 OOXML 映射 repeatCount/autoRev/accel/decel（04-04 修正为 cBhvr 层/效果级） | `src/animations/engine.ts:525`/`:216` | ✅ 与修正后的口径一致 |
| D-15 accelerate/decelerate 接受布尔或 0–1，repeatCount ≥1 整数 | `src/animations/engine.ts:908`/`:946` | ✅ |
| D-16 easing→accel/decel（04-04 修正为 swing ⇒ 50000+50000） | `src/animations/engine.ts:197` | ✅ 实测 swing ⇒ accel=50000 + decel=50000 |
| D-17 未识别 extensions 静默忽略 | `src/animations/engine.ts:859`（只读已知键） | ✅ 实测 0 warning、字节不变 |

## 10. 与前置阶段的回归对照（02-VERIFICATION / 03-VERIFICATION）

| 前置项 | 03 阶段结论 | 本阶段实测 |
|---|---|---|
| `genXmlAnimation` 旧入口行为 | 03-VERIFICATION 判定通过（行为与文案冻结） | 仍可用、输出与改动前逐字节相同；新增的 `@deprecated` 只是注释标记，不改行为 |
| 模板与 fill 极性、退场可见性时序、组合体同组播放、`<p:seq>` 条件 | 03-VERIFICATION 列为「需真机 PowerPoint 复核」并 deferred 到 Phase 5 | Phase 4 未触碰这些渲染路径（模板源文件 `src/animations/{entrance,exit,emphasis,path}.ts` 未改动，`npm run gen:animations:check` 显示 4 个生成文件与提交源一致）；相关 deferred 项原样转交 Phase 5 |
| 冻结哈希（模板逐字节） | 03 阶段用 sha256 金样钉死 | `tests/animation-engine.test.cjs` 299/299 未改动即通过；`tests/animation-templates.test.cjs` 全绿（含 D-16 守卫翻转） |

## 11. 验证命令与探针

**仓内命令（全部通过）**

| 命令 | 结果 |
|---|---|
| `node tests/run-all.cjs` | 13 files / 0 failed（animation-api / animation-combo-group / animation-direction / animation-engine / animation-exit-visibility / animation-exit / animation-extended / animation-fill-polarity / animation-params / animation-registry / animation-seq-conditions / animation-templates / custom-id） |
| `node tests/animation-api.test.cjs` | PASS（SC1/SC5 写盘断言 + WR-01/02/03、IN-01 回归） |
| `node tests/animation-direction.test.cjs` | PASS 171/171（含 WR-04 三条断言） |
| `node tests/animation-extended.test.cjs` | PASS 76/76（含 SC4 断言） |
| `node tests/animation-engine.test.cjs` | PASS 299/299（冻结哈希） |
| `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | exit 0 |
| `npm run gen:animations:check` | OK: 4 generated file(s) match the committed sources（`src/animations/{emphasis,entrance,exit,path}.ts`） |
| `node demos/node/demo_animation.js` | 122 页 122 页带动画，自检通过（标签配平、前缀已声明、spid 命中真实形状、cTn id 无重复）；产物 `demos/node/PptxGenJS_Animation_Demo.pptx`（未跟踪） |

**仓外探针（`E:/tmp/gsd-verify-04/`，未入库，仓库内不留任何文件）**

| 探针 | 覆盖 | 结果 |
|---|---|---|
| `probe.cjs` | SC1–SC5 首轮 | 51 checks；5 项失败全部是探针自身口径错（grpId 在效果 cTn 与 bldP 各出现一次属正常、motion path 期望值是我猜的、fx 家族方向错误前缀按 Phase-3 契约本就是 `resolveEffect()`）——修正口径后 SC2-A/SC3/SC4 全 PASS |
| `probe2.cjs` | SC1 在 1/2/3/5 个效果下 | 32 checks 全 PASS |
| `probe3.cjs` | 扩展参数错误文案、写盘期目标解析、旧入口 WR-01/02/03、IN-01、D-02 | 27 checks / 0 failures |
| `probe4.cjs` | 写法 B 方向变量覆盖面 + 换模板 + 无变体告警 | 全 PASS |
| `probe5.cjs` | easing 映射、显式优先、模板原生曲线不动、repeatCount/autoRev 落点、顶层 vs extensions | PROBE5 ALL PASS |
| `probe6.cjs` | 写盘期错误前缀、`genXmlAnimation` 返回整页 timing、真实写盘 SC1 | PROBE6 ALL PASS |
| `probe7.cjs` | 04-VALIDATION.md 里「已实现但未被提交套件钉死」的 5 项行为 | PROBE7 ALL PASS |
| `sc5.cjs` | SC5 独立证据（`git archive` 旧 `src` 快照对比） | 5 类页面逐字节相同，0 失败 |

## 12. 人工验证项（Phase 5 COM —— 不影响本阶段判定）

以下 6 项**在本阶段无法自动判定**，已由 `04-VALIDATION.md` 的 Manual-Only 清单登记，按 `ROADMAP.md:115` 的 Phase 5 成功标准「被真实 PowerPoint（COM 自动化）打开并播放验证」收口：

1. `repeatCount="N*1000"` 在 PowerPoint 里是否真的播 N 次（千分之一编码的口径）。
2. `autoRev="1"` 是否真的正放后倒放（属性已写在 `<p:cBhvr>` 层 cTn，与真实样本 22/22 的落层一致）。
3. `accel`/`decel` 的加减速观感是否与 CSS ease-in/ease-out 一致（值域已按 ECMA-376 写死）。
4. 方向变体的视觉一致性（写法 A 的 `fadeInLeft` 与写法 B 换模板后的方向是否都符合预期方向）。
5. 旧 `genXmlAnimation` 演示（`demos/node/demo.js` 一族）在真机里仍能播放。
6. WPS / Impress 的兼容性。

此外，03-VERIFICATION 里 deferred 的 7 条真机项（`bldP` 唯一性、嵌套播放时序、`fill` 极性、可见性时序、组合体 build group 等）**原样转交 Phase 5**，Phase 4 未改动相关渲染路径。

## 13. 已知偏差与提示（Advisory，不计为缺口）

| # | 内容 | 处置建议 |
|---|---|---|
| A-1 | `src/core-interfaces.ts:2001` 的 `PresSlide.addAnimation?` 是**可选**声明，`types/index.d.ts:2793`/`:2677` 是**必填** —— 因为 `src/pptxgen.ts:359` 的 masterSlide 字面量没有 `addAnimation`，必填会让 `tsc` 报错 | 与 `04-VALIDATION.md` 判定一致（不算缺口）；建议 Phase 5 给 masterSlide 补上 `addAnimation` 后把两处拉齐 |
| A-2 | `.planning/REQUIREMENTS.md:26`/`:39`/`:40`/`:41` 四条需求的复选框仍是 `[ ]`、状态仍是 `Pending` | 本次验证不改该文件（提交范围限定为 `04-VERIFICATION.md`）；建议里程碑收口时统一勾选并改状态 |
| A-3 | ROADMAP.md:100 的 SC1 示例 `slide.addAnimation('card-a', {effect:'fadeIn', trigger:'click'})` **没写 `duration`**，而 `duration` 是必填（Phase-3 契约 D3-16，`types/index.d.ts:3006` 注释 "mandatory (D3-16)"），照抄会抛 `ERROR: addAnimation() error: duration 必填；fadeIn 默认可用 500ms。` | 属 Phase 3 既有契约，非 Phase 4 引入；建议改 ROADMAP 示例时补上 `duration` |
| A-4 | 04-VALIDATION.md 记录的「5 项行为已实现但未被提交套件钉死」（扩展参数走真实写盘路径、显式 0 清除模板原生曲线、写法 A ≡ B 逐字节相等、整页渲染幂等、延迟 elId 解析落正确 spid） | 本次已用仓外探针独立复核，5 项**全部成立**（probe7 全 PASS）；但它们仍**未进提交套件**，属于回归覆盖缺口，建议 Phase 5 补成常驻用例 |
| A-5 | `src/animations/engine.ts:216` 的 `BEHAVIOR_ATTR_TARGET` 只取 `'behavior'`，`'effect'` 分支不可达 | 即 IN-04，按 `04-REVIEW-DISPOSITION.md` 延至 Phase 5 |
| A-6 | `src/animations/engine.ts:129` 与 `:780` 两处 `easing` 字段的 JSDoc 仍写「缓动（Phase 3 只透传，不进 `<p:timing>`，D3-15）」，而 Phase 4 之后 easing 已通过 accel/decel 进了 `<p:timing>`（IN-03 修掉的是另外三处同族注释：`:127`/`:778`/`:1368`–`:1370`） | **仅注释口径陈旧，不影响任何行为**（easing 的落地路径见 §6 第 4/5 条实测）；建议 Phase 5 顺带把这两处注释改成与 `:1368`–`:1370` 一致的说法 |

## 14. Gaps Summary

- **must-haves**：32/32 全部有证据（04-01 6 条、04-02 9 条、04-03 8 条、04-04 9 条）。
- **成功标准**：SC1–SC5 全部通过，其中 SC1/SC3/SC4/SC5 用**真实写盘的 `.pptx`**（JSZip 解包 `ppt/slides/slideN.xml`）复核，SC5 另用 Phase 4 起点前的 `src` 快照做逐字节对照。
- **需求追溯**：GEN-03 / PRM-02 / PRM-03 / PRM-04 四个 ID 与 PLAN frontmatter 一一对应，全部达成，无遗漏无多余。
- **复核发现**：7 条 fixed 全部在位且有 TDD 回归；IN-04 按处置延至 Phase 5。
- **代码缺口**：无。
- **待人工验证**：6 项播放观感类（§12），属 Phase 5 范围。
- **最终判定**：`passed`。

## 15. Phase 5 实测修订（2026-11-19）

> Phase 5 用真实 PowerPoint（COM 自动化）复测后回写本节：§12 的 6 项人工验证项逐项给出处置（**机器化通过** / **留 UAT** + 原因）。

### 实测基线

- 完整 demo：**122 页 / 134 效果**（= 134 个行为节点 = COM `Slide.TimeLine.MainSequence` 效果条数）、triggerType **1:123、2:11、3:0**（1:click=123、2:with=11、3:after=0）。旧读数 **121 页 / 132 效果作废**（D-83）。
- 真实语料（05-03 入库的 42 页）：**42 页 / 42 行为节点 / 0 条 bldP**（没有 `<p:bldLst>`，即 0 条 bldLst 元素）；旧「82 行为 / 80 条 bldP」作废。
- **已由 Phase 5 COM 实测修订：新口径是** —— 阶段基线 **122 页 / 134 效果 / triggerType 1:123、2:11、3:0**，真实语料 **42 页 / 42 行为节点 / 0 条 bldP**；旧 121/132 与「82 行为 / 80 条 bldP」作废。

### §12 六项逐项处置

| # | 事项 | 处置 | 依据 / 留 UAT 的原因 |
| --- | --- | --- | --- |
| 1 | `repeatCount="N*1000"` 是否真的播 N 次 | 机器化通过 | XML 千分之一编码、COM 读回为 **N**（配置 N=1 读回 1）；`tests/com-animation.test.cjs` 的 `RepeatCount ∈ [1,1000]` 断言全量复测通过（exit 0） |
| 2 | `autoRev="1"` 是否真的正放后倒放 | 留 UAT | COM 的 `AutoReverse` **读不到行为级 `autoRev`**（属性落在 `<p:cBhvr>` 层 cTn）⇒ 机器不可验证，正放后倒放的观感须人工放映确认 |
| 3 | `accel` / `decel` 加减速观感 | 留 UAT | 数值口径已测清（XML 千分比 ⇒ COM 0–1 浮点，÷100000）；但 `zoomIn` / `backInDown` / `backOutUp` 等模板带 PowerPoint 原生曲线（实测 accel = 1 / 0.5）⇒ 这类页跳过机器比对，节奏是否等同 CSS ease-in/ease-out 只能目视 |
| 4 | 方向变体视觉一致性（写法 A vs 写法 B） | 留 UAT | 模板落点与换模板映射已由静态断言核对（写法 A = 换效果名、写法 B = 换 presetKey）；**画面方向**须人工放映确认 |
| 5 | 旧 `genXmlAnimation` 演示（`demos/node/demo.js` 一族）真机仍能播放 | 留 UAT | 该演示族当前不含动画配置（`demos/node/demo.js` 无 `addAnimation` 调用）⇒ 无可比对的效果条目；真机播放表现仍建议人工确认 |
| 6 | WPS / Impress 的兼容性 | 留 UAT | 本机只有 PowerPoint（COM）一个播放器，WPS / Impress 无自动化接口 ⇒ 机器不可验证 |

### 结论

- §12 的 6 项中，**1 项机器化通过**（`repeatCount` 的 N 口径）、**5 项留 UAT**（观感类与第三方播放器）。
- Phase 4 的能力判定（`status: passed`、32/32 must-haves）不受影响：这些项从一开始就不计为本阶段缺口。
