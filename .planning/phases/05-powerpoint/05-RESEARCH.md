# Phase 5 Research — 静态校验、PowerPoint 实测与回归测试

> 面向**规划者**的研究报告。研究日期 2026-11-19。仓库 `E:\git\PptxGenJS`（HEAD `a37bb24a`，分支 `chore/ts59-eslint9-toolchain-and-format`）[VERIFIED: git rev-parse 输出]。
> 全部 91 条锁定决策来自 `.planning/phases/05-powerpoint/05-CONTEXT.md`（本会话全文读取）[VERIFIED: .planning/phases/05-powerpoint/05-CONTEXT.md:1-296]。**本报告不推翻任何一条 D-NN**；遇到 D-NN 内部的空档，一律记入 §Open Questions 并给出默认建议。

---

## User Constraints

以下 91 条是**用户已锁定的决策**，本阶段实现必须与之相符（分组仅为便于规划阅读，编号与原文一一对应）。

### 1. 静态校验器的形态与落点（VLD-01）

- **形态与入口**：D-01 纯函数 `validateAnimationTiming(slideXml, ctx)` 放在新文件 `src/animations/validate.ts`，薄包装 `slide.validateAnimations()`；D-02 输入是**整页 slide XML**（取 `<p:timing>` + 全部 `<p:cNvPr id>`）；D-03 纯函数只依赖 registry + 自写轻量 XML 扫描器（只抽标签与属性），**无第三方依赖、不反向依赖引擎**（避免循环依赖）；D-04 返回结构化清单、**不抛异常**，写盘闸门才抛错，错误契约为 `ERROR: <api>() error: …`（D3-04）并列出全部违规；D-05 清单**恒含 ROADMAP SC1 的 6 条规则**，按 SC1 顺序，每条一行状态 + 违规明细；D-06 规则可扩展，规则表是**代码常量**，**不对外暴露 `getValidationRules()`**；D-07 清单形状 = `{ rule, title, status: 'pass'|'fail'|'na', violations: [{ message, fixHint }] }` + `effects[]`（`index, presetID, presetClass, trigger, expectedDuration, targetSpid`）；D-08 违规**全量列出不截断**，粒度 = 节点下标 + 属性值，每条带 `fixHint`（文案与规则表同处）；D-09 粒度示例：「cTn id 重复: id=42 出现在行为节点 #3 与 #7」「spid=99 无对应 `<p:cNvPr>`（本页存在 id: 2,3,5）」。
- **闸门落点与开关**：D-10 闸门在 `src/gen-xml.ts` 的 `makeXmlSlide()` 内、该页 timing 拼好之后；D-11 闸门**默认开**，关闭开关是 pptx 选项 `pptx.options.validateAnimations = false`（**不是环境变量**）；D-12 只校验**含 `<p:timing>` 的页**（无配置页跳过 ⇒ 不改变「无配置一个字节都不多」的既有行为）；D-13 闸门关闭时报告写「已跳过」并进动画告警通道，**不静默降级**；D-14 双层入口：`slide.validateAnimations()`（单页）+ `pptx.validateAnimations()`（整册，聚合 `{ ok, pages: [{ pageNumber, report }], failedRules, summary }`）；D-15 单页入口**当场生成该页完整 XML**（复用 `makeXmlSlide` 或等价 helper）以保证页级与写盘期结论一致；D-16 清单同时进告警通道（既有 `slide.getAnimationWarnings()`，D3-22），遵循「先告警、不阻断」；D-17 公开类型**双写** `src/core-interfaces.ts` + `types/index.d.ts`（PROJECT.md 硬规则），含 `AnimationValidationReport` 之类的报告类型；D-18 两层互补：配置面 `validateAnimationConfig()`（`src/animations/engine.ts:1318`）保持不变，新校验器只管 XML 结构面，**两层都必须过**。
- **六条基线规则口径**：D-19 规则 1 = 一个 `<p:timing>` 内 `<p:cTn>` 的 id 唯一（只查重复，不查连续性、不查正整数）；D-20 规则 2 = `grpId` ↔ `<p:bldLst>` **双向覆盖**（行为 par 的 grpId 能找到 `<p:bldP>`；每个 `<p:bldP>` 的 grpId 能匹配 ≥1 个行为 par；**两边计数不必相等**；**页内无 `<p:bldLst>` 判 N/A**）；D-21 规则 3 = `spid` 必须在页内**全部数字型 `<p:cNvPr id>`** 之中（覆盖 `<p:bldP spid>` 与 `<p:spTgt spid>`）；D-22 规则 4 = `nodeType` 合法（ECMA-376 `ST_TLTimeNodeType` 全集：clickEffect/withEffect/afterEffect/mainSeq/interactiveSeq/clickPar/withGroup/afterGroup/tmRoot），且带 `presetID` 的行为节点只能是 clickEffect/withEffect/afterEffect；D-23 规则 5 = **首个效果不能是 afterEffect**（withEffect 开头**不拦**；「首个效果」= 文档序里**所有带 presetID 的行为节点**（顶层 + 嵌套）中的第一个）；D-24 规则 6 = `presetClass`/`presetID` 与注册表对齐，**只对本页声明的效果**（有配置上下文时）；**无配置上下文（外来 deck）判 N/A**（真实语料 41 个 (presetClass,presetID,presetSubtype) 三元组里有 19 个不在 168 条模板库里，三元组粒度硬校验会误报）；D-25 追加规则 = 配置效果数 == 渲染出的行为段数（combo = 2 段，其余 = 1 段，`fxMotionPathLine` = 1 段 + 路径几何）；D-26 「效果」计数 = 所有带 presetID 的行为节点（顶层 + 嵌套），与 COM MainSequence 同口径（实测 134 = 134）；D-27 规则只有 pass/fail 两档（无 warn 档），第三态 `na` = 不适用/无数据；D-28 范围 = **仅 mainSeq**；D-29 **不允许只跑部分规则**，永远全量跑。
- **语料、测试与模板修复**：D-30 把 42 个真实整页 XML（`E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml`，约 0.37 MB）**原样**复制进 `tests/fixtures/real-samples/`（不裁剪）；D-31 42 页自检**必须全绿**：5 条必过规则（cTn id 唯一 / spid 存在 / nodeType 合法 / 首个效果非 afterEffect / grpId↔bldLst 因无 bldLst 判 N/A）+ 规则 6 记 N/A；D-32 校验器也要吃**行为片段**（`E:/test/ppt/analysis/animations/*.xml`，42 个）——无 cNvPr ⇒ spid 规则自动 N/A；D-33 校验器测试文件 = 新建 `tests/animation-validation.test.cjs`（与既有 `*.test.cjs` 同风格，`tests/run-all.cjs` 自动拾取）；D-34 **非空洞验证**：每条规则都要造一个**保证违规**的最小场景（破坏本仓产出的某个字段或手写 XML），断言该规则 fail 且**其余规则仍 pass**（这正是 ROADMAP SC4）；D-35 若违规来自 168 条库内模板，**Phase 5 内一并修模板**，改动**必须**走 `scripts/gen-animation-templates.cjs` / `scripts/derive-templates.cjs` 并通过 `npm run gen:animations:check`；**绝不手改生成的 `src/animations/*.ts`**；D-36 重生成 `demos/node/PptxGenJS_Animation_Demo.pptx` 并断言页数/效果数不变（基准 122 页 / 134 效果）；D-37 `demos/node/demo_animation.js` 生成后**自动跑一次 `pptx.validateAnimations()` 并打印**；D-38 **报告不落文件**（清单就是 API 返回值；证据写在 `05-VERIFICATION.md` 与测试断言里）；D-39 下游计划/验证文档要写「**需求 → 规则 → 测试**」映射表；D-40 已知缺口**本阶段不补**：库覆盖缺口 (path,63)、(emph,35)、(exit,23)（真实语料分别出现在 slide30 / slide33 / slide6），记为已知缺口 + 待办。

### 2. COM 实测的入口与门禁位置（VLD-02）

- D-41 形态 = PowerShell 脚本 `scripts/com-verify.ps1` + npm 脚本（仓内**首次引入 .ps1**，COM 只能在 Windows PowerShell 侧做）；D-42 shell = `powershell.exe`（Windows 内置 5.1），**不是 pwsh**，npm 脚本形如 `powershell -ExecutionPolicy Bypass -File scripts/com-verify.ps1`；D-43 **两者都要**：`npm test` 跑 COM 子集（环境有 PowerPoint 时），独立 `npm run test:com` 跑全量；环境缺失**自动跳过**，既不被环境卡死也不被绕过；D-44 自动探测能否创建 `PowerPoint.Application` ⇒ 跳过 + 打印安装指引，并留环境变量可强制必须跑；D-45 **两套语料**：小 deck fixture（~14 页）进 `npm test`，全量 demo（122 页 / 134 效果）进 `npm run test:com`；D-46 被测 pptx **现场生成**（Node 用当前代码生成到临时目录，PowerShell 再打开）；D-47 编排 = 新增 `tests/com-animation.test.cjs` 一个文件，`tests/run-all.cjs` 机制不动（spawnSync 逐个跑），环境缺失时打印 SKIPPED 并 exit 0；D-48 输出 = **结构化 JSON 到 stdout（单一数据源）**，诊断走 stderr，`--report` 落盘，JSON 形状 `{ available, slides: [{ index, effects: [{ effectType, trigger, timing, targetShape }] }], errors: [] }`；D-49 期望值来自 **fixture 生成脚本同时产出 expected manifest**（每页期望效果数 + 触发类型），与 deck 同源；demo 脚本同样顺手产出；**不存基线快照**；D-50 fixture 覆盖 = 全覆盖：入场/退场/强调/路径四族 + combo 两段（withEffect + afterEffect）+ 方向变体 + repeatCount + autoRev + easing，**~14 页**；D-51 fixture 存放 = 生成脚本 + `expected.json` 入库 `tests/fixtures/com/`，生成的 .pptx 写系统临时目录、跑完即删（**仓库不存二进制**）；D-52 fixture 生成脚本**进程内转译加载 src**（同 `tests/load-animation-module.cjs` 做法），**不依赖 `npm run build`**；D-53 前置 = 静态校验（VLD-01）全绿才开 PowerPoint（fail fast）；D-54 附加断言 = 页数（`Slides.Count`）+ 每页效果数 + **每条效果的目标形状可解析**；D-55 设 `Application.DisplayAlerts = ppAlertsNone`(1) 且 `WithWindow:=msoFalse` 无窗口打开，并**记录文件是否被 PowerPoint 改写**（被改写 ⇒ 产物有伤）；D-56 严格清理 = try/finally 里 `Presentation.Close()` + `Application.Quit()` + `ReleaseComObject` + 删临时 pptx/JSON；D-57 防挂死 = Node 侧 `spawnSync` 带 timeout，超时结束并**杀残留 POWERPNT.EXE**，**分档超时**：fixture 120s、全量 122 页 demo 600s；D-58 失败报错 = 逐页逐条列期望 vs 实测差异，退出码非零；D-59 失败取证 = 把出问题那页 slide XML dump 到临时目录、stderr 打印路径；D-60 支持**可选 pptx 路径参数**（不传跑 fixture，传入直接验该文件）；D-61 期望值**两头都比**：与 fixture expected manifest 比 + 与 VLD-01 静态清单的效果数比；D-62 目标形状判定 = 断言 `Effect.Shape` **非空即可**，**不比对名字/身份**；D-63 不重复断言「未用自定义 ID 的 deck 逐字节一致」（`tests/custom-id.test.cjs` 已覆盖）；D-64 **不做 CI**（标准 runner 无 Office），只在本机跑；D-65 版本兼容 = 只保证本机 Office 15（2013），**不做 try/catch 兼容层**；D-66 **负向用例是必需的**（每轮都跑，放 `npm test` 的 COM 子集）：故意造**坏 deck**（**spid 指向不存在的形状**），生成时用 `pptx.options.validateAnimations = false` 绕过闸门，断言 PowerPoint 打不开或触发修复；D-67 与遗留人工项衔接 = 能机器化的交给 COM（combo 两段独立成组、click/with/after 触发时序、退场 fill 极性/可见性、repeatCount 播放次数、autoRev 倒放、方向变体），**观感类（accel/decel 节奏、WPS/Impress 兼容）仍留人工 UAT**；D-68 退场终态隐藏（fill 极性）= COM 解析读不到 ⇒ **结构断言 + 人工 UAT**，不做放映级用例。

### 3. COM 验收的断言深度（VLD-02）

- D-69 通过判定 = **数量相等 + 逐条属性全等**（任一不符即失败）；D-70 配对方式 = **按顺序一一对应**（`MainSequence[i]` ↔ 本仓第 i 条效果），顺序错乱也抓得到；D-71 效果口径一致（COM `Effect` ↔ 本仓「带 presetID 的行为节点」，实测 134 = 134）；D-72 覆盖 6 项断言：**Duration / TriggerDelayTime / RepeatCount / AutoReverse / Accelerate / Decelerate**；D-73 容差：时长类 ±0.05s，RepeatCount / AutoReverse / trigger 类别**精确相等**；D-74 trigger 期望用名字 click/with/after，harness 内做 1/2/3 ↔ 名字翻译；D-75 `EffectType` **只做四族粗分类 + 记录原始枚举值**，**不维护 presetID→msoAnimEffect 映射表**；D-76 msoAnimEffect → 四族的**区间表放 COM harness 侧**（不进库代码、不进 expected.json），人工建 + fixture 实测校准；D-77 Duration 期望值 = **「链总时长」口径** = 最内层 cTn 的 delay（段起点）+ 该段 duration，**不修模板时间模型**；D-78 `expectedDuration` **放静态校验清单里**（单一数据源），算不出 ⇒ `expectedDuration = null`，COM 侧跳过该项；D-79 **autoRev 不做 COM 断言**（实测 COM 读不到行为级 cTn 上的 autoRev）⇒ 改 **XML 静态断言 + 人工 UAT**，「autoRev 是否写到效果级 cTn」记为待办；D-80 **RepeatCount 口径先实测再定**（XML 写 `N*1000`，COM 读成 N 还是 N*1000 待验）；D-81 **不放映**（不做 `SlideShowSettings.Run()` + `View.Next()` + 截图），放映级验收留人工 UAT；D-82 产出物默认**只输出差异 + 非零退出码**，需留证据用 `--report` 落盘；D-83 基准数字以本次实测为准（**122 页 / 134 效果 / triggerType 1:123、2:11、3:0**），旧记录「121 页 / 132 效果」**作废并写明**；D-84 `Timing.Accelerate/Decelerate` 是 **0–1 浮点**，COM 值 = XML 千分比 ÷ 100000（`accel="100000"` → 1；`"50000"` → 0.5）。

### 4. Phase 3/4 遗留口径回写与收口

- D-85 在 03/04 的 CONTEXT/VERIFICATION 加一行「已由 Phase 5 COM 实测修订：新口径是…」，**保留历史脉络**；D-86 03-VERIFICATION：机器化项跑过即刷成 passed/verified，剩余人工项标注「留 UAT」并注明原因，并**给 ROADMAP 的 Phase 3 打勾**；D-87 04-VERIFICATION 同样处理；D-88 Phase 4 六项归属：机器化项（repeatCount 播放次数、autoRev、accel/decel 数值、方向变体触发与参数）交给 COM，观感与 WPS/Impress 兼容留人工 UAT；D-89 **退场模板本体 `fill="remove"` → Phase 5 内改成 `fill="hold"`**（走 `scripts/derive-templates.cjs`），**保留渲染期覆写兜底**；D-90 「duration 不缩放整条链」只登记为**已知缺陷 + 待办**，本阶段不修（COM 侧用「链总时长」口径容忍）；D-91 PROJECT.md **只改被实测推翻的那条硬规则**：「grpId 页内唯一且与 `<p:bldP>` 一一对应」⇒「**grpId 页内唯一；`<p:bldLst>` 可缺省**（形状级动画无 bldLst 时不校验一一对应），有 bldLst 时双向覆盖」，**其余硬规则不动、不加新小节**（one-way）。

### 5. 本阶段**不做**（Phase Boundary）

不新增动画效果类型、不新增对外 API 能力、不做放映级（人工观感）验收、不做 WPS/Impress 等第三方播放器兼容改造、不做 `duration` 模板时间模型重构 [VERIFIED: .planning/phases/05-powerpoint/05-CONTEXT.md:7-24]。

### 6. Claude's Discretion（用户已授权「按推荐」，不必回问）

「以下细节由规划/执行阶段自行决定，不需回问用户：函数与文件的具体命名、JSON 字段命名、PowerShell 脚本内部结构、测试用例的组织方式与断言写法、fixHint 文案措辞、规则常量表的内部排布、校验清单在文档中的呈现细节。」 [VERIFIED: .planning/phases/05-powerpoint/05-CONTEXT.md:144-148]

---

## Phase Requirements

| ID | 要求原文（REQUIREMENTS.md 逐字） | 本阶段交付 | 归属 |
|---|---|---|---|
| **VLD-01** | 「拼接结果经静态校验（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配）」 [VERIFIED: .planning/REQUIREMENTS.md] | `src/animations/validate.ts` 纯函数 + 6 条规则 + 1 条追加规则 + 写盘闸门 + 双层 API | Phase 5（SC1） |
| **VLD-02** | 「生成的 `.pptx` 经 PowerPoint COM 实测可打开，且 `Slide.TimeLine.MainSequence` 效果数量与配置一致」 [VERIFIED: .planning/REQUIREMENTS.md] | `scripts/com-verify.ps1` + `tests/com-animation.test.cjs` + fixture 生成器 + 负向用例 | Phase 5（SC2） |
| **VLD-03** | 「回归测试纳入 `npm test`，覆盖模板库完整性、三种触发方式的拼接结构、编号唯一性」 [VERIFIED: .planning/REQUIREMENTS.md] | `tests/animation-validation.test.cjs` + `tests/com-animation.test.cjs` + 既有 14 个测试文件继续绿 | Phase 5（SC3） |

**追踪说明**：VLD-01/02/03 → Phase 5，状态 Pending [VERIFIED: .planning/REQUIREMENTS.md 追踪表]。REQUIREMENTS.md 已注明「TRG-03 的报错落在 Phase 3（拼接时即刻拒绝），VLD-01 的静态清单再次核对同一条规则，属纵深防御，不重复计需求」——因此 Phase 5 的规则 4/5 失败**不得**改写 Phase 3 的错误契约。

**SC 原文**（ROADMAP.md 逐字）[VERIFIED: .planning/ROADMAP.md:113-122]：

- SC1「开发者可以对拼接结果跑一次静态校验，返回清单覆盖：`cTn@id` 唯一、`grpId` ↔ `bldLst` 一一对应、`spid` 指向真实存在的元素、`nodeType` 合法、首个效果非 `afterEffect`、`presetClass` 与内部行为树匹配；任一项不满足时校验不通过并指出具体项」
- SC2「生成的 `.pptx` 能被真实 PowerPoint（COM 自动化）打开，且 `Slide.TimeLine.MainSequence` 的效果数量与配置的效果数量一致」
- SC3「`npm test` 跑通回归测试，覆盖模板库完整性（82 条基线 + 新增模板逐条齐备、117 条效果映射全部可查）、三种触发方式的拼接结构、编号唯一性」
- SC4「回归断言是非空洞的 —— 模板库缺一条、触发结构写错、编号出现重复，`npm test` 都会失败（沿用 v1.0 「非空洞验证」的做法）」

---

## Summary

Phase 5 是 v1.1 动画里程碑的**收口闸门**，三条需求落在三层验证上（详见 §Validation Architecture）：

1. **静态结构层（VLD-01）**：新增零依赖纯函数 `src/animations/validate.ts`，对**整页 slide XML** 跑 6 条结构规则（+1 条效果计数追加规则），返回结构化清单（pass/fail/na），并在 `src/gen-xml.ts` 的 `makeXmlSlide()` 内设写盘闸门（默认开、可用 `pptx.options.validateAnimations = false` 关闭）。**闸门落点已被 PROJECT.md 认定为 write/writeFile/stream 三条写盘路径的唯一汇合点** [VERIFIED: .planning/PROJECT.md:104]。

2. **真实 PowerPoint 层（VLD-02）**：新增仓内第一支 `.ps1`——`scripts/com-verify.ps1`（Windows PowerShell 5.1 + PowerPoint COM 15.0，本机实测可用），由 `tests/com-animation.test.cjs` 编排，跑两个语料（~14 页 fixture 进 `npm test`；122 页 / 134 效果 demo 进 `npm run test:com`），并**每轮跑一个负向用例**（坏 deck 必须被 PowerPoint 拒绝/修复）。

3. **回归层（VLD-03）**：把模板库完整性（**168 条**，可精确到 `entr:88 / emph:37 / exit:42 / path:1`）、117 条效果映射可查性、三种触发拼接结构、编号唯一性全部纳入 `npm test`；**断言必须非空洞**（逐条注入违规 → 必须失败）。

**本阶段真正的技术难点只有三个**（其余都已被 D-NN 钉死）：

- **(a) 规则口径要在「库的真实产物」上全绿**。真实语料 42 页**没有任何 `<p:bldLst>` 元素** ⇒ 规则 2 判 N/A；而本仓产物**永远带 `<p:bldLst>`**（哪怕是空的）⇒ 规则 2 在自产产物上是真跑。两边必须分别设计好。
- **(b) 时长口径要能算出来**。XML 的时长锚点是 `<p:cBhvr>` 层的 `dur="__DUR__"`，**不是**可见性 `<p:set>` 里硬编码的 `dur="1"`；纯可见性模板（如 `entr:1:0`）**没有时长锚点** ⇒ `expectedDuration = null`（D-78）。COM 读的是**秒**，XML 是**毫秒**。
- **(c) 闸门开关是新公开面**。`pptx.options` 这个袋子**今天不存在**（`IPresentationProps` 只有 `sections / slideLayouts / slides`）[VERIFIED: src/core-interfaces.ts:2240]，必须新增并在 `src/core-interfaces.ts` + `types/index.d.ts` 双写。

**不做**：新效果类型、新对外 API 能力、放映级验收、第三方播放器兼容、duration 模板重构（05-CONTEXT.md 阶段边界）[VERIFIED: .planning/phases/05-powerpoint/05-CONTEXT.md:7-24]。

---

## Architectural Responsibility Map

| # | 关注点 | 归属模块 | 锚点（文件:行，已本会话打开） | 锁定决策 | 本阶段动作 |
|---|---|---|---|---|---|
| 1 | XML 结构校验（纯函数） | **新建** `src/animations/validate.ts` | 不存在 | D-01..D-09, D-19..D-29 | 新建 |
| 2 | 规则表常量 + 轻量 XML 扫描器 | 同上文件内（不外露） | — | D-03, D-06 | 新建 |
| 3 | 注册表只读查询（按 presetClass/presetID 查模板） | `src/animations/registry.ts` | 现有 `getRegistryEntry`（registry.ts:2090）、`listEffects`（2109）、`getTemplateByPresetKey`（2124）[VERIFIED: src/animations/registry.ts:2085-2134] | 05-CONTEXT.md:198「只加查询不动生成逻辑」 | **加只读查询**（规则 6 需要） |
| 4 | 写盘闸门 | `src/gen-xml.ts` | `buildSlideTimingXml()`（gen-xml.ts:1945-1964）、`makeXmlSlide()`（1971-1983）[VERIFIED: src/gen-xml.ts:1945-1983] | D-10, D-12, D-13 | 插入闸门 |
| 5 | 页号来源（错误消息要带页号） | `src/core-interfaces.ts` | `_slideNum: number;`（core-interfaces.ts:1948）[VERIFIED: src/core-interfaces.ts:1944-1955] | D-10 | 直接用，**不改 makeXmlSlide 签名** |
| 6 | 单页 / 整册校验入口 | `src/slide.ts` + `src/pptxgen.ts` | `slide.getAnimationWarnings()`（slide.ts:371）、写盘循环 `this.slides.forEach((slide, idx) => { zip.file(... genXml.makeXmlSlide(slide)); }`（pptxgen.ts:553-554）[VERIFIED: src/pptxgen.ts:486-545] | D-14, D-15 | 新增两个方法 |
| 7 | 闸门开关（`pptx.options`） | `src/pptxgen.ts` + `src/core-interfaces.ts` + `types/index.d.ts` | `IPresentationProps extends PresentationProps { sections; slideLayouts; slides; }`（core-interfaces.ts:2240）[VERIFIED: src/core-interfaces.ts:2240] —— **今天没有 options 袋** | D-11, D-66 | 新增（三处双写） |
| 8 | 公开类型双写 | `src/core-interfaces.ts` + `types/index.d.ts` | `getAnimationWarnings(): string[];`（types/index.d.ts:2874）、`declare class PptxGenJS {`（types/index.d.ts:14）[VERIFIED: types/index.d.ts:10-35, 2860-2885] | D-17 | 新增报告类型 |
| 9 | 配置面校验（**不动**） | `src/animations/engine.ts` | `validateAnimationConfig`（engine.ts:1318）[VERIFIED: src/animations/engine.ts] | D-18 | 不动 |
| 10 | 行为树 / nodeType 语义来源 | `src/animations/trigger.ts` | `NODE_TYPE_BY_TRIGGER = { click: 'clickEffect', meantime: 'withEffect', auto: 'afterEffect' }`（trigger.ts:27-31）[VERIFIED: src/animations/trigger.ts:24-31] | D-22, D-23 | 只读引用 |
| 11 | 模板唯一真相源 | `scripts/gen-animation-templates.cjs` / `scripts/derive-templates.cjs` | `const LIBRARY_COUNTS = { entr: 88, emph: 37, exit: 42, path: 1 };` + `const EXPECTED_LIBRARY_TOTAL = 168;`（gen-animation-templates.cjs:118-119）；`const EXPECTED_EXIT_COUNT = 42;`（derive-templates.cjs:52）[VERIFIED] | D-35, D-89 | 退场模板 fill 改 hold（走 derive） |
| 12 | COM harness | **新建** `scripts/com-verify.ps1` | 仓内首个 .ps1 | D-41, D-42, D-48 | 新建 |
| 13 | COM 编排 | **新建** `tests/com-animation.test.cjs` | `tests/run-all.cjs` 的 `spawnSync(process.execPath, [file], {stdio:'inherit'})`（run-all.cjs 全 87 行）[VERIFIED] | D-43, D-47, D-57 | 新建 |
| 14 | 静态校验测试 | **新建** `tests/animation-validation.test.cjs` | 同上自动拾取机制 | D-30..D-34 | 新建 |
| 15 | 真实语料 fixture | **新建** `tests/fixtures/real-samples/`（42 个整页 XML） | `E:/test/ppt/analysis/extracted/ppt/slides/`（42 个 slideN.xml，目录 398263 B）[VERIFIED: 目录列举] | D-30, D-31 | 复制 |
| 16 | COM fixture + 期望清单 | **新建** `tests/fixtures/com/`（生成脚本 + `expected.json`） | 仓库当前**无** `tests/fixtures` 目录 [VERIFIED: ls] | D-49..D-52 | 新建 |
| 17 | 进程内加载 .ts | `tests/load-animation-module.cjs` | `loadTsModule`（全 88 行，typescript `ts.transpileModule` + `new Function(...)`）[VERIFIED] | D-52 | 复用 |
| 18 | demo 演示与自检 | `demos/node/demo_animation.js` | `attachAnimation(slide, slideNo, elId, config)` → `slide.addAnimation` + `buildPageAnimationTiming`（demo_animation.js:92-102）[VERIFIED: demos/node/demo_animation.js:60-209] | D-36, D-37 | 加一次 validate + 打印 |
| 19 | 口径回写 | `.planning/phases/03-xml/03-VERIFICATION.md` / 04-* / `PROJECT.md` / `ROADMAP.md` | PROJECT.md:104/107 硬规则表 [VERIFIED: .planning/PROJECT.md:86-130] | D-85..D-91 | 文档改动 |

---

## Standard Stack

| 层 | 选型 | 证据 / 约束 |
|---|---|---|
| 语言 / 运行时 | TypeScript 源码 + Node 内建模块（无测试框架） | 仓库 devDeps 只有 `rollup ^2.57.0` / `typescript ^5.9.3` / `gulp 5.0.0`；运行时 deps 只有 `@types/node` / `https` / `image-size` / `jszip ^3.10.1` [VERIFIED: package.json] |
| 加载 .ts | **进程内转译**：`ts.transpileModule`（CommonJS/ES2020）+ `new Function('exports','require','module','__filename','__dirname', js)` + 相对导入递归解析 | [VERIFIED: tests/load-animation-module.cjs 全 88 行] ⇒ fixture 生成器与 demo **都不需要 `npm run build`**（D-52） |
| 测试 | 纯 Node `assert` + `node tests/run-all.cjs`（`readdirSync(tests).filter(/\.test\.cjs$/).filter(filters).sort()`，逐个 `spawnSync`） | [VERIFIED: tests/run-all.cjs 全 87 行]；本机基线 **exitCode 0**，14 个测试文件全绿 [VERIFIED: `node tests/run-all.cjs` 输出] |
| XML 处理 | **自写轻量扫描器**（只抽标签 + 属性），零第三方依赖 | D-03「无第三方依赖」+ 05-CONTEXT.md:209-216「零运行时依赖：不引 XML 解析库，自写轻量扫描器」 |
| COM | `powershell.exe`（Windows 内置 **5.1.18362.1171**）+ `New-Object -ComObject PowerPoint.Application` → `.Version` = **15.0** | [VERIFIED: 本会话 powershell 探针输出 `5.1.18362.1171` / `15.0`] |
| Office 可执行文件 | `C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE` | [VERIFIED: 05-CONTEXT.md:229-236 的本会话 COM 实测块] |
| 语料 | `E:/test/ppt/analysis/extracted/ppt/slides/slide1..slide42.xml` + `E:/test/ppt/analysis/animations/*.xml`（42 个） | [VERIFIED: 目录列举] |

### Package Legitimacy Audit

**本阶段不引入任何新的外部包** —— 新增代码只用 Node 内建（`assert` / `fs` / `path` / `child_process.spawnSync`）、仓内已有的 `typescript`（仅用于进程内转译，复用既有 loader）与 `jszip`（仅当 fixture 生成器需要读回 pptx 时；优先避免）。因此**无需外部包合法性审计**（无新增 npm 依赖 ⇒ 无许可证 / 供应链面）。

若规划者临时想引入 XML 解析器（如 `fast-xml-parser`），**必须先回问用户**：它违反 D-03 与 05-CONTEXT.md 的「零运行时依赖」硬规则 [VERIFIED: .planning/phases/05-powerpoint/05-CONTEXT.md:209-216]。

---

## Architecture Patterns

1. **纯函数 + 结构化清单（warn-first, don't block）**
   校验器只读输入、只返回数据；抛错只发生在写盘闸门。清单形状固定（D-07），违规**全量列出**（D-08），每条带 `fixHint` 且文案与规则表同处（便于一处维护）。
   落点：`validateAnimationTiming(slideXml, ctx)` → `{ rules: [...], effects: [...] }`；`slide.validateAnimations()` 是薄包装；`pptx.validateAnimations()` 是聚合层（D-14）。

2. **两层闸门互补（配置面 vs 结构面）**
   配置面 `validateAnimationConfig()`（engine.ts:1318）已经覆盖「效果名 / type / 参数键 / duration / delay / trigger / easing / fill」；新校验器只管 XML 结构面。**两层都要过**（D-18），任何一层失败都阻止交付，但**失败文案分工明确**（配置面报「你写错了」，结构面报「产物坏了」）。

3. **零依赖轻量 XML 扫描器**
   只需三类信息：`<p:cTn>` 的属性（id / presetID / presetClass / presetSubtype / grpId / nodeType / dur）、`<p:cBhvr>` 内 `<p:cTn dur>`、`<p:spTgt spid>` / `<p:bldP spid grpId>`、以及页内 `<p:cNvPr id>`。扫描器**不建 DOM**，只做「标签 + 属性」抽取 + 配对栈；不解析命名空间之外的任何东西。

4. **单一数据源（Single source of truth）**
   `expectedDuration` 只在**静态校验清单**里算一次（D-78），COM 侧从清单读，不自己重算；fixture 的期望效果数/触发类型由 **fixture 生成脚本与 deck 同源产出**（D-49），**不存基线快照**。

5. **COM harness 的 stdout 是唯一数据源**
   PowerShell 把结构化 JSON 打到 stdout，诊断走 stderr；Node 侧只解析 stdout（D-48）。这样 harness 可以被人工直接运行看 JSON，也可以被测试消费。

6. **注入式非空洞断言（SC4 的实现形态）**
   每条规则配一个「保证违规」的最小样本：要么手写一段坏 XML，要么**对本仓产出的 XML 做一处定点破坏**（改一个 id / 删一个 cNvPr / 把 grpId 改掉 / 把 nodeType 改成非法值 / 把首个效果改成 afterEffect）。断言：该规则 `fail`、**其余规则仍 pass**（D-34）。
   ⚠️ 「其余规则仍 pass」是这条做法的**关键**：它保证注入的样本是**单点**违规，不会因一处破坏连带多条规则一起红（否则「规则 X 失败」就证明不了「规则 X 真的在查 X」）。

7. **模板唯一真相源**
   任何模板改动只走 `scripts/`（D-35），改完跑 `npm run gen:animations:check`；`src/animations/*.ts` 是生成物，人不手改。

8. **闸门开关而非环境变量**
   `pptx.options.validateAnimations = false` 是**公开 API 形态**的开关（D-11），既服务「负向用例造坏 deck」（D-66），也让使用者能逐页豁免；不引入环境变量（D-11 明令），避免「CI 环境变量悄悄关掉校验」这类静默降级。

---

## Don't Hand-Roll

| 别做 | 理由（证据） |
|---|---|
| 引入 XML 解析库（`fast-xml-parser` / `xmldom` 等） | D-03 + 「零运行时依赖：不引 XML 解析库，自写轻量扫描器」[VERIFIED: 05-CONTEXT.md:209-216]；而且需要查的只有标签 + 属性 |
| 用 Open XML SDK / python-pptx 做结构校验 | 跨语言 + 跨进程 + 引入第二套真相源；本仓已有自己的 XML 生成链，校验应贴着生成链 |
| 用 COM 做**结构**校验 | COM 读不到行为级 cTn 的 autoRev（D-79）、读不到退场终态隐藏（D-68）、读不到 `Timing.Delay`；结构必须走 XML 静态断言 |
| 维护 `presetID → msoAnimEffect` 映射表 | D-75 明令不做；区间表只放 harness 侧（D-76） |
| 存「基线快照」式的期望 JSON | D-49 明令不存基线快照；期望值必须与 deck 同源产出 |
| 把 COM 测试放进 CI | D-64 明令不做 CI（标准 runner 没有 Office） |
| 用 `pwsh`（PowerShell 7） | D-42 明令用 `powershell.exe`（5.1）；本机实测 5.1.18362.1171 [VERIFIED] |
| 让库代码（`src/**`）去调 PowerPoint | COM 只活在本机 harness 侧；库必须保持纯 JS 可在浏览器/Node 跑 |
| 手改 `src/animations/*.ts` 修模板 | D-35 明令走 `scripts/` + `gen:animations:check` |
| 自造「生成器/引擎校验」与「清单校验」两套口径 | D-18：配置面归 `validateAnimationConfig()`，结构面归新校验器，各管一段 |
| 额外暴露 `getValidationRules()` | D-06 + Deferred Ideas：规则表是内部常量，不对外 |
| 放映级自动验收（`SlideShowSettings.Run()`） | D-81 + 阶段边界 |

---

## Runtime State Inventory

**N/A** —— 本阶段不涉及重命名 / 迁移 / 状态搬移。唯一的新增运行时状态是**闸门开关** `pptx.options.validateAnimations`（D-11），它是**只读布尔开关**（默认 `true`），不参与任何序列化、不写入 pptx。

---

## Common Pitfalls

1. **`pptx.options` 今天不存在** —— `IPresentationProps extends PresentationProps { sections; slideLayouts; slides; }` [VERIFIED: src/core-interfaces.ts:2240]。按 D-11 直接写 `pptx.options.validateAnimations = false` 会 `TypeError`。必须**新增公开 `options` 属性**并三处双写（类 + `IPresentationProps` + `types/index.d.ts`）。

2. **`makeXmlSlide(slide)` 没有页号参数** —— 签名是 `export function makeXmlSlide(slide: PresSlide): string {` [VERIFIED: src/gen-xml.ts:1971-1983]。错误消息要带页号时，**用 `slide._slideNum`**（`_slideNum: number;`，core-interfaces.ts:1948）[VERIFIED]，不要改签名（改了会波及 write/writeFile/stream 三条路径）。

3. **「无 bldLst」有两种形态，必须区分** ——
   本仓产物**永远带 `<p:bldLst>`**（外壳常量 `const TIMING_HEAD = … '<p:bldLst>'` / `const TIMING_TAIL = '</p:bldLst></p:timing>';`）[VERIFIED: src/animations/engine.ts:261-273]（可能是**空的**）；
   真实语料 42 页**一个 `<p:bldLst>` 元素都没有** [VERIFIED: 05-CONTEXT.md:238-245]。
   ⇒ 规则 2 的判据必须是「**页内不存在 `<p:bldLst>` 元素 ⇒ N/A**」，而「存在但为空」不是 N/A，是「有 bldLst 却没有 bldP ⇒ 失败」。若实现写成「bldP 数为 0 就 N/A」，自产页面的空 bldLst 会被掩盖。

4. **规则 2 与「无 grpId 的行为 par」有空档** ——
   引擎只在模板**写了占位符**时才注入 `grpId`：注释「`__GRPID__` 只在模板自己写了占位符时才替换：模板没有这个占位符（如 emph:1:2 / emph:7:2）就**不注入** grpId 属性」[VERIFIED: src/animations/engine.ts:1561-1563]。
   实测：库内 168 条模板中 **166 条带 `grpId="__GRPID__"`，2 条没有**（`emph:1:2`、`emph:7:2`）[VERIFIED: 本会话对 src/animations/*.ts 的计数与逐条定位]。
   而 `renderBuildParagraph` 仍会为每个效果段输出 `<p:bldP spid="…" grpId="…" animBg="1"/>` [VERIFIED: src/animations/engine.ts:2050-2060]。
   ⇒ 若规则 2 机械执行「每个 bldP 的 grpId 必须匹配 ≥1 个**带 grpId 的**行为 par」，这两条强调模板一旦被用到就会**误报**。**缓解事实**：`registry.ts` 全文检索不到 `'emph:1:2'` / `'emph:7:2'` 字面量 ⇒ 这两条模板目前**不经效果名解析暴露**（本会话 grep 观察）⇒ demo 与 fixture 正常不会命中。**处理建议见 §Open Questions Q1。**

5. **时长锚点不是 `dur="1"`** —— 可见性 `<p:set>` 的 `<p:cBhvr><p:cTn … dur="1" …>` 是**硬编码 1**（entrance.ts:31 的 `entr:1:0` 模板里**通篇没有 `dur="__DUR__"`**）[VERIFIED: src/animations/entrance.ts:26-39]；真正的时长在动画行为的 `<p:cBhvr>` 层：`<p:cTn id="__ID__" dur="__DUR__" fill="hold"/>`（exit.ts:28 的 `ppt_x` / `ppt_y` 两个 `<p:anim>`）[VERIFIED: src/animations/exit.ts:26-39]。
   ⇒ 「链总时长」（D-77）= **行为 par 的 `<p:cond delay="…">`（段起点）+ 该行为 par 内 `<p:cBhvr>` 层的 `dur`**；找不到 `dur="__DUR__"` 的效果 ⇒ `expectedDuration = null`（D-78），COM 侧跳过该项。
   ⚠️ `entr:1:0` 这类**纯可见性**模板就没有时长锚点。

6. **毫秒 vs 秒** —— XML 的 `dur`/delay 是**毫秒**（`__DUR__` ← `values.duration`，engine.ts:1565），COM 的 `Timing.Duration` 是**秒**（实测 0.5 / 2.334 / 1）[VERIFIED: 本会话 COM 探针]。比对前先 ÷1000，且用 D-73 的 ±0.05s 容差。

7. **RepeatCount 的 COM 读口径未定** —— XML 写 `String(spec.repeatCount! * 1000)`（engine.ts:549，注释「p:ST_TLTimeNode 以千分之一计（1000 = 播 1 次），API 语义是「含首次的总次数」」）[VERIFIED: src/animations/engine.ts:505-592]；COM 侧读到什么还没定（D-80）。本机 demo 全是 `RepeatCount = 1`（实测 134 条全为 1）⇒ **必须靠 fixture 造 `repeatCount > 1` 才能定口径**，否则这条断言是空的。

8. **autoRev 落在 `<p:cBhvr>` 层，COM 读不到** —— 引擎把 `accel`/`decel`/`autoRev` 写到「每个计时行为的 `<p:cBhvr>` 层 cTn（那层才有 `dur`）」[VERIFIED: src/animations/engine.ts:505-592]；本机实测 `Timing.AutoReverse` 全 0（134/134）[VERIFIED: COM 探针] ⇒ 按 D-79 走 **XML 静态断言 + 人工 UAT**，COM 侧对该项**不出断言**（不是「断言 0」）。

9. **accel/decel 是千分比** —— `EASING_CURVES` 里 `easeIn: {accel:50000, decel:0}`、`easeInOut: {accel:25000, decel:25000}`、`swing: {accel:50000, decel:50000}` [VERIFIED: src/animations/engine.ts:197-203]；COM 值 = 千分比 ÷ 100000（D-84）；本机实测读到 `Accelerate = 1`（对应 `accel="100000"`）[VERIFIED: COM 探针]。

10. **`TriggerDelayTime` 恒 0、`Timing.Delay` 读出为空** —— 实测 134 条全 0 [VERIFIED: COM 探针] ⇒ D-72 的「TriggerDelayTime 断言」在**期望值非 0** 时才有意义；若配置里 delay 都写 0，该项断言是空的（**非空洞性**风险）。

11. **COM 不读结构** —— `Effect.Shape` 只判非空（D-62）、退场终态隐藏读不到（D-68）、行为级 autoRev 读不到（D-79）⇒ 这些点必须落成 **XML 结构断言**（静态清单里的规则 + 测试断言）。

12. **PowerPoint 修复弹窗会挂死 harness** —— 必须 `DisplayAlerts = ppAlertsNone`(1) + `WithWindow:=msoFalse`（D-55）；并且**记录文件是否被改写**（改写 ⇒ 产物有伤）。

13. **残留 POWERPNT.EXE** —— 超时后要杀（D-57）；fixture 120s / demo 600s 分档（D-57）；子进程用 `spawnSync` 带 timeout。

14. **构建陷阱** —— `gulp build min cjs es bundle` 作为独立 CLI 参数会并发执行产出陈旧产物 ⇒ 用 `gulp --series ...` 或 `yarn ship` [VERIFIED: 05-CONTEXT.md:209-216]。

15. **DSH bash token 写不了 `.git`** —— `fatal: Unable to create '.git/index.lock': Permission denied` ⇒ `git add`/`git commit` 需在拥有仓 .git ACL 的进程里跑 [VERIFIED: 05-CONTEXT.md:209-216]。**本阶段不要自己提交**。

16. **仓库当前是脏的** —— 提交前有未提交改动：` M .planning/phases/03-xml/03-CONTEXT.md`、` M demos/node/README.md`、` M demos/node/demo.js`、`?? .planning.7z`、`?? .planning/phases/03-xml/03-PATTERNS.md` [VERIFIED: `git status --porcelain`]。Phase 5 提交时不要把无关文件带进去。

17. **「首效果」判定要按文档序扫全部行为节点** —— 顶层 + 嵌套都要扫（D-23、D-26），否则 combo 的第二段 `afterEffect` 会被漏判/误判。

18. **无 grpId 的两条模板**（同 Pitfall 4）—— 若 fixture 的强调族恰好命中 `emph:1:2`/`emph:7:2`，规则 2 会红；选效果名时避开或先修引擎。

19. **`npm test` 里 COM 子集必须「缺环境就跳过」** —— 探测 `New-Object -ComObject PowerPoint.Application` 失败 ⇒ 打印 SKIPPED + 安装指引 + **exit 0**（D-44、D-47）；别让没装 Office 的机器把 CI/本地跑挂。

20. **规则 6 必须区分「有配置上下文」与「外来 deck」** —— 真实语料 41 个三元组里 **19 个不在库内**，硬校验会误报（D-24）⇒ 无配置上下文时规则 6 判 **N/A**。

---

## Code Examples

> 下面是**形状示意**（命名可自定，D-NN 授权），其中出现的所有字面量都来自本会话打开过的源文件或实测输出；标注「示意」的行不是逐字复制。**规划者可直接落成正式实现。**

### (1) 校验器骨架（`src/animations/validate.ts`，示意）

`@ts
// 示意 —— 形态遵循 D-01 / D-03 / D-05 / D-07：纯函数、零依赖、恒含 6 条规则
export interface AnimationValidationViolation {
  message: string;      // D-09：带节点下标与属性值
  fixHint: string;      // D-08：fixHint 与规则表同处维护
}
export interface AnimationValidationRule {
  rule: string;                       // 'R1'..'R6' + 'R7'(追加规则)
  title: string;
  status: 'pass' | 'fail' | 'na';     // D-27：没有 warn 档
  violations: AnimationValidationViolation[];
}
export interface AnimationValidationEffect {   // D-07
  index: number;
  presetID: number;
  presetClass: string;   // 'entr' | 'exit' | 'emph' | 'path'
  trigger: string;        // 'click' | 'with' | 'after'（D-74 的名字口径）
  expectedDuration: number | null;   // D-78：算不出就是 null
  targetSpid: number;
}
export interface AnimationValidationReport {
  rules: AnimationValidationRule[];
  effects: AnimationValidationEffect[];
}

// 规则表是**代码常量**，不对外暴露（D-06）
const RULES = [
  { rule: 'R1', title: 'cTn id 页内唯一' },
  { rule: 'R2', title: 'grpId ↔ bldLst 双向覆盖' },
  { rule: 'R3', title: 'spid 指向真实存在的元素' },
  { rule: 'R4', title: 'nodeType 合法' },
  { rule: 'R5', title: '首个效果非 afterEffect' },
  { rule: 'R6', title: 'presetClass 与行为树匹配' },
  { rule: 'R7', title: '效果数 == 行为段数' },   // D-25 追加规则
];

export function validateAnimationTiming(slideXml: string, ctx: ValidationContext): AnimationValidationReport {
  const scanned = scanTiming(slideXml);           // 示意 —— 自写扫描器：标签+属性，不建 DOM
  // ... 逐条规则判定 ...
  return { rules, effects };
}
`@

**规则实现要点（逐条对应 D-19..D-25）**：

| 规则 | 判定 | 依据 |
|---|---|---|
| R1 | 扫描 `<p:cTn>` 的 `id`，同一 `<p:timing>` 内重复即 fail | D-19 |
| R2 | **页内没有 `<p:bldLst>` 元素 ⇒ na**；否则双向：行为 par 的 grpId 必须找到 bldP，且每个 bldP 的 grpId 必须匹配 ≥1 行为 par；**两边计数不必相等** | D-20 |
| R3 | `<p:bldP spid>` 与 `<p:spTgt spid>` 的 spid 必须在**页内全部数字型 `<p:cNvPr id>`** 内；无 cNvPr（如行为片段）⇒ na | D-21 / D-32 |
| R4 | `nodeType` ∈ {clickEffect, withEffect, afterEffect, mainSeq, interactiveSeq, clickPar, withGroup, afterGroup, tmRoot}；带 presetID 的节点只能是前三者 | D-22 |
| R5 | 文档序第一个带 presetID 的行为节点，其 nodeType ≠ afterEffect（withEffect 开头不拦） | D-23 |
| R6 | 有配置上下文时才查：`(presetClass,presetID)` 必须在注册表命中；**无上下文 ⇒ na** | D-24 |
| R7 | 配置效果数 == 行为段数（combo = 2 段） | D-25 |

### (2) 写盘闸门（`src/gen-xml.ts`，示意）

`@ts
// 示意 —— 落点遵循 D-10：makeXmlSlide() 内、timing 拼好之后
export function makeXmlSlide(slide: PresSlide): string {
  const timingXml = buildSlideTimingXml(slide);      // 既有：gen-xml.ts:1945-1964
  if (timingXml) {                                   // D-12：只校验含 <p:timing> 的页
    const report = validateAnimationTiming(fullPageXml, ctx);
    if (!report.ok ${ opts.validateAnimations !== false) {
      throw new Error('ERROR: writeFile() error: 动画静态校验未通过（第 ' + slide._slideNum + ' 页）\n' + 列出全部违规);
    }
  }
  // ... 既有拼装 ...
}
`@

⚠️ 实现注意：闸门需要**整页 XML**（D-02 要求含 `<p:cNvPr id>`），而 `makeXmlSlide()` 是「先拼 XML 再校验」——**推荐做法**：先把整页 XML 拼出来再校验（return 前做），或按 D-15 的思路抽一个 helper，避免二次拼页。D-13：闸门关闭时报告写「已跳过」并进 `slide.getAnimationWarnings()`。

### (3) 双层入口与开关（三处双写，示意）

`@ts
// src/pptxgen.ts
export default class PptxGenJS implements IPresentationProps {
  public options: PptxGenJSOptions = { validateAnimations: true };  // 示意 —— D-11 默认开
  public validateAnimations(): PptxValidationSummary {              // D-14
    const pages = this.slides.map((slide, i) => ({ pageNumber: i + 1, report: slide.validateAnimations() }));
    return { ok: pages.every(p => p.report.ok), pages, failedRules: [], summary: '...' };
  }
}
// src/slide.ts
public validateAnimations(): AnimationValidationReport { /* D-15：当场生成该页 XML */ }
`@

类型双写位置：`src/core-interfaces.ts`（`IPresentationProps` 附近，core-interfaces.ts:2240）与 `types/index.d.ts`（`declare class PptxGenJS {` 在 types/index.d.ts:14；`getAnimationWarnings(): string[];` 在 types/index.d.ts:2874）[VERIFIED]。

### (4) COM harness 关键片段（`scripts/com-verify.ps1`，示意）

`@powershell
# 示意 —— D-42 用 powershell.exe；D-55 无窗口 + 不弹窗；D-48 stdout 出 JSON
$ErrorActionPreference = 'Stop'
$app = $null
try {
    $app = New-Object -ComObject PowerPoint.Application   # D-44：失败 ⇒ Node 侧跳过
    $app.DisplayAlerts = 1                                 # ppAlertsNone（D-55）
    $pres = $app.Presentations.Open($path, $false, $false, $false)  # WithWindow:=msoFalse
    $slides = @()
    for ($i = 1; $i -le $pres.Slides.Count; $i++) {
        $seq = $pres.Slides.Item($i).TimeLine.MainSequence
        $effects = @()
        for ($j = 1; $j -le $seq.Count; $j++) {
            $e = $seq.Item($j)
            $effects += @{
                effectType  = [int]$e.EffectType        # D-75：只记原始枚举值 + 四族粗分类
                trigger     = [int]$e.Timing.TriggerType # D-74：1/2/3 → click/with/after
                timing      = @{
                    duration      = [double]$e.Timing.Duration
                    triggerDelay  = [double]$e.Timing.TriggerDelayTime
                    repeatCount   = [int]$e.Timing.RepeatCount
                    autoReverse   = [int]$e.Timing.AutoReverse
                    accelerate    = [double]$e.Timing.Accelerate   # D-84：0–1 浮点
                    decelerate    = [double]$e.Timing.Decelerate
                }
                targetShape = ($null -ne $e.Shape)       # D-62：只判非空
            }
        }
        $slides += @{ index = $i; effects = $effects }
    }
    @{ available = $true; slides = $slides; errors = @() } | ConvertTo-Json -Depth 8   # D-48 stdout
}
finally {
    if ($pres) { $pres.Close() }          # D-56
    if ($app)  { $app.Quit() }
    # ... ReleaseComObject + 删临时文件
}
`@

### (5) COM 编排（`tests/com-animation.test.cjs`，示意）

`@js
// 示意 —— D-47 / D-43 / D-44 / D-57 / D-58
const { spawnSync } = require('child_process');
const r = spawnSync('powershell.exe',
    ['-ExecutionPolicy', 'Bypass', '-File', PS, '--pptx', pptxPath],
    { encoding: 'utf8', timeout: 120000 });            // D-57：fixture 120s / demo 600s
if (r.error ${ r.error.code === 'ENOENT') { console.log('SKIPPED: PowerPoint COM 不可用'); process.exit(0); }
const report = JSON.parse(r.stdout);                   // D-48：stdout 是唯一数据源
if (!report.available) { console.log('SKIPPED: ' + r.stderr); process.exit(0); }
// 与 expected.json 比（效果数 / trigger）+ 与静态清单的效果数比（D-61），差异全列后 exit 1（D-58）
`@

### (6) 非空洞断言样例（D-34 / SC4，示意）

`@js
// 示意 —— 每条规则一个「单点违规」样本：断言该规则 fail，且**其余规则仍 pass**
const broken = xml.replace('nodeType="clickEffect"', 'nodeType="afterEffect"');  // R5 单点破坏
const rep = validateAnimationTiming(broken, ctx);
assert.strictEqual(rep.rules.find(r => r.rule === 'R5').status, 'fail');
assert.ok(rep.rules.filter(r => r.rule !== 'R5' ${ r.status === 'fail').length === 0);  // 其余仍 pass
`@

### (7) 模板完整性回归（非空洞，示意）

`@js
// 示意 —— 库内条数是精确值：entr 88 / emph 37 / exit 42 / path 1 = 168
//   （scripts/gen-animation-templates.cjs:118-119 已把这组数字写成生成器自校验）
// 回归测试用**同样这组数字**做断言；少一条 ⇒ 失败（SC4）
assert.strictEqual(countByClass(), { entr: 88, emph: 37, exit: 42, path: 1 });
`@

---

## State of the Art

- **PowerPoint COM 动画对象模型（本机可用的那一层）**：`Presentation.Slides(i).TimeLine.MainSequence(j)` 给出 `Effect`；`Effect.EffectType`（msoAnimEffect 枚举）、`Effect.Shape`、`Effect.Timing`（`Duration` / `TriggerDelayTime` / `TriggerType` / `RepeatCount` / `AutoReverse` / `Accelerate` / `Decelerate` / `Delay`）可读。**它读的是「播放器视图」而不是「XML 结构视图」**——结构细节（行为级 autoRev、终态隐藏、grpId、cTn id）COM 一律读不到，这正是 D-68/D-79 要把机器化点分流到「COM + 静态断言」的原因。
- **本机实测上限（本会话探针）**：122 页 / 134 效果 / triggerType 1:123、2:11、3:0 / 每条效果 `Effect.Shape` 非空 / `Accelerate` 读到 1 / `RepeatCount` 读到 1 / `AutoReverse` 全 0 / `TriggerDelayTime` 全 0 / Duration 分布 0.5×93、2.334×14、1.3×11、1×7、1.6×4 等 [VERIFIED: 本会话 COM 探针原始 JSON]。这组数字就是 D-83 的新基准（旧记录 121 页 / 132 效果作废）。
- **OOXML 校验的通用做法**是 Open XML SDK 的 `OpenXmlValidator`（官方 schema 级校验），但它**不覆盖 OOXML 之外的语义**（presetClass 是否与库一致、效果数是否与配置一致、spid 是否指向真实形状），而且引入 .NET 依赖。本仓选择「零依赖自写扫描器 + 自己的规则表」，与仓库的「零运行时依赖」硬规则一致 [VERIFIED: 05-CONTEXT.md:209-216]。
- **业界经验教训（KB）**：「diff 干净 ≠ 能播」—— 生成的 XML 与样本逐字节接近，不等于 PowerPoint 接受、能播、语义一致。这正是 Phase 5 存在的理由 [VERIFIED: .planning/debug/knowledge-base.md「7 轮根因与「diff 干净 ≠ 能播」的教训」被 05-CONTEXT.md:151-190 列为必读]。
- **PowerPoint 自己写出来的样子（历史实证）**：真实 PowerPoint 参照 deck 的 combo 页会写 **clickEffect(grpId 0) / withEffect(grpId 1) / afterEffect(grpId 2) 三条 `<p:bldP>`** —— 说明 `<p:bldLst>` 是真实产物常态，规则 2 的「双向覆盖」口径与真实产品一致；而本机这套真实语料（42 页）恰好没有 bldLst，两者都要支持（D-20 的 N/A 分支是必需的，不是可选项）。

---

## Assumptions Log

- [ASSUMED] `emph:1:2` / `emph:7:2` 目前**不经效果名解析暴露**（依据：本次对 `src/animations/registry.ts` 的全文 grep 无命中）⇒ demo / fixture 正常不会命中「无 grpId 的行为 par」。**实施时需复核**（例如跑 `listEffects('attention')` 看 presetKey 列表）。
- [ASSUMED] 「链总时长」的**段起点 delay** 取行为 par 上的 `<p:cond delay="…">`（模板内 `__DELAY__` 在 presetID 之后的位置替换为配置值，engine.ts:1545-1551）[VERIFIED 的替换规则 + ASSUMED 的取值口径]；嵌套效果取 `renderInnerLayer` 的 `values.delay`（engine.ts:1606-1607）[VERIFIED]。
- [ASSUMED] PowerPoint 15.0 COM 在本机后续会话仍稳定可用（本会话探针成功，但 05-CONTEXT.md 记录过历史 `80080005 CO_E_SERVER_EXEC_FAILURE`）⇒ harness 必须做「不可用即跳过」（D-44）。
- [ASSUMED] `npm test` 的子集过滤机制允许单独跑 COM 文件（run-all.cjs 按 `argv` 过滤文件名）[VERIFIED 机制存在，具体过滤串形态未逐行确认]。
- [ASSUMED] 复制 42 个真实整页 XML 进仓库（约 0.37 MB）在体积与许可上可接受（D-30 已由用户锁定该做法）。
- [ASSUMED] `expected.json` 里的期望值只与**效果数 + 触发类别**强相关，模板层细节变更（如退场 fill 翻转）不改变这些期望值 ⇒ 模板修复（D-89）不会让 fixture 期望值失效。**需在改模板后实测确认**。

---

## Open Questions

> 以下均**不推翻** D-NN；每条都给了「按推荐默认」，规划者若不反对即可直接采用（D-NN 已授权「按推荐」）。

**Q1（最重要）· 规则 2 如何处理「行为 par 没有 grpId」？**
现状：168 条模板里 `emph:1:2`、`emph:7:2` 两条**不带 `grpId="__GRPID__"`** [VERIFIED]，而引擎仍会为它们输出带 grpId 的 `<p:bldP>` [VERIFIED]。
**推荐默认**：规则 2 的**两个方向**分别判定 —— ①行为 par **带 grpId** 时必须找到 bldP；②bldP 的 grpId 必须匹配 ≥1 个**带 grpId 的**行为 par；**行为 par 无 grpId ⇒ 该 par 不参与判定**，并在清单里以「提示」形式记录条数（不进 violations，因为 D-27 没有 warn 档）。这样既守住 D-20 的双向语义，又不会对库内既有模板误报。若规划者认为更稳妥，可改为「给这两条模板补 `__GRPID__` 占位符」—— 但那是**模板改动**，必须走 `scripts/` 且过 `gen:animations:check`（D-35）。

**Q2 · `pptx.options` 的公开面是否只放 `validateAnimations`？**
**推荐默认**：**只放这一个布尔**（`public options: { validateAnimations: boolean }`），不顺手加别的开关，避免提前扩张 API 面（阶段边界：不新增对外 API 能力）。

**Q3 · RepeatCount 的 COM 读口径（D-80）什么时候定？**
**推荐默认**：**Phase 5 内**由 fixture 造 `repeatCount: 2` / `repeatCount: 3` 实测确定，并把结论写进 `05-VERIFICATION.md` + 回写 03/04（与 D-85 一致）。在实测前，测试里该项断言先按「XML 侧 N*1000 vs COM 侧 N」双口径记录，**实测后收敛为一个**。

**Q4 · `npm test` 里的 COM 子集超时上限**
**推荐默认**：沿用 D-57 的分档 —— fixture 120s、demo 600s；`npm test` 只跑 fixture（≤120s），`npm run test:com` 跑 demo（≤600s）。

**Q5 · `expected.json` 的维护方式**
**推荐默认**：入库 `tests/fixtures/com/expected.json`（D-51），**同时**提供生成脚本的一键重算入口（`node tests/fixtures/com/gen-fixture.cjs --update`），并在回归里断言「expected.json 与当场生成的 deck 的期望值一致」⇒ 既满足 D-49「不存基线快照」的意图（同源产出），又满足 D-51「expected.json 入库」。

**Q6 · 退场模板 `fill="remove"` → `fill="hold"`（D-89）改完后，COM 是否需要重新测一遍 demo？**
**推荐默认**：**要**。D-89 改的是产物本体，虽然渲染期仍有覆写兜底，但兜底路径与本体路径的输出可能不同 ⇒ `npm run test:com` 的 122 页 / 134 效果基线（D-83）必须复测，并断言页数/效果数不变（D-36）。

---

## Environment Availability

| 环境项 | 状态 | 证据 |
|---|---|---|
| Windows PowerShell | ✅ **5.1.18362.1171** | [VERIFIED: 本会话 `powershell.exe -NoProfile -Command '$PSVersionTable.PSVersion.ToString()'` 输出 `5.1.18362.1171`] |
| PowerPoint COM | ✅ `New-Object -ComObject PowerPoint.Application` 成功，`.Version` = **15.0** | [VERIFIED: 本会话探针输出 `15.0`] |
| PowerPoint 可执行文件 | ✅ `C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE` | [VERIFIED: 05-CONTEXT.md:229-236] |
| COM 打开本仓 demo | ✅ 122 页 / 134 效果 / 无修复弹窗 | [VERIFIED: 本会话 COM 探针原始 JSON，`errors: []`] |
| Node + npm | ✅ | [VERIFIED: `node tests/run-all.cjs` exitCode 0] |
| 现有测试基线 | ✅ **exitCode 0**，14 个 `*.test.cjs` 全绿 | [VERIFIED: 本会话运行输出] |
| 测试框架 | ❌ 无（纯 Node `assert` + `spawnSync`） | [VERIFIED: package.json + tests/run-all.cjs] |
| CI | ❌ 无（且 D-64 明令不做） | [VERIFIED: 05-CONTEXT.md:151-190 引用 + 仓库无 CI 配置] |
| 真实语料 | ✅ 42 整页 XML（`slides/`，398263 B）+ 42 行为片段（`animations/`） | [VERIFIED: 目录列举] |
| `tests/fixtures/` 目录 | ❌ **尚不存在**（需新建） | [VERIFIED: `ls tests/fixtures` → 不存在] |
| 代码图谱索引 | ✅ `.codegraph/` 存在（本研究以直接读源文件为主，未依赖图谱） | [VERIFIED: `ls -d .codegraph`] |
| 仓库工作区状态 | ⚠️ 脏（见 Common Pitfalls 16） | [VERIFIED: `git status --porcelain`] |
| `.git` 写权限 | ⚠️ DSH bash token 不可写 | [VERIFIED: 05-CONTEXT.md:209-216] |

---

## Validation Architecture

> 本节是 Phase 5 的验证骨架，编排器据此决定是否生成 `05-VALIDATION.md`。**配置侧未关闭 Nyquist 校验**（`.planning/config.json` 无 `workflow.nyquist_validation` 键 ⇒ 视为启用）[VERIFIED: .planning/config.json]。

### L0 · 配置面（既有，不动）

`validateAnimationConfig()`（`src/animations/engine.ts:1318`）在 `slide.addAnimation()` 调用时跑，错误前缀 `ERROR: addAnimation() error: …`。**Phase 5 不动它**（D-18）。

### L1 · 静态结构面（新建，VLD-01）

- **输入**：整页 slide XML（D-02）→ 抽出 `<p:timing>` 子树 + 页内全部 `<p:cNvPr id>`。
- **输出**：`{ rules[6+1], effects[] }`（D-05/D-07）。
- **规则表**（顺序 = ROADMAP SC1 顺序，D-05）：

| # | rule | 判定 | 状态来源 | 失败粒度（D-09） | fixHint 要点 |
|---|---|---|---|---|---|
| 1 | R1 | cTn id 页内唯一 | XML | 节点下标 + id 值 + 重复位置 | 「同一 `<p:timing>` 内 `<p:cTn>` 的 id 必须唯一」 |
| 2 | R2 | grpId ↔ bldLst 双向覆盖 | XML + 配置 | 行为 par 下标 / bldP 的 grpId | 「无 `<p:bldLst>` 的页判 N/A；缺 `<p:bldP>` 需补」 |
| 3 | R3 | spid 存在 | XML | spid 值 + 页内现存 id 列表 | 「spid 必须指向本页真实元素的 `<p:cNvPr id>`」 |
| 4 | R4 | nodeType 合法 | XML | 节点下标 + 非法值 + 合法值域 | 「合法值：clickEffect/withEffect/afterEffect/mainSeq/interactiveSeq/clickPar/withGroup/afterGroup/tmRoot」 |
| 5 | R5 | 首个效果非 afterEffect | XML | 首个行为节点下标 + nodeType | 「首个效果不能是 afterEffect（没有可依附的前一个触发源）」 |
| 6 | R6 | presetClass/presetID 与注册表匹配 | XML + 配置 | 三元组 + 库内命中情况 | 「无配置上下文判 N/A；库内查不到 ⇒ 模板缺口」 |
| 7 | R7 | 效果数 == 行为段数 | XML + 配置 | 配置条数 vs 段数 | 「combo 展开为 2 段，其余 1 段」 |

- **状态语义**：只有 `pass` / `fail` / `na`（D-27），无 warn 档；`na` = 不适用或无数据（如无 bldLst 的页、无 cNvPr 的片段、无配置上下文）。
- **范围**：仅 mainSeq（D-28）；永远全量跑（D-29）。

### L2 · 写盘闸门（VLD-01 落地）

- 位置 `src/gen-xml.ts` 的 `makeXmlSlide()` 内、timing 拼好之后（D-10）；**这是 write/writeFile/stream 三条写盘路径的唯一汇合点** [VERIFIED: .planning/PROJECT.md:104]。
- 默认开（D-11）；关闭 = `pptx.options.validateAnimations = false`（新公开面，见 Common Pitfalls 1）。
- 只校验含 `<p:timing>` 的页（D-12）；关闭时报告写「已跳过」并进告警通道（D-13）。
- 失败抛错，前缀 `ERROR: <api>() error: …`，**列出全部违规**（D-04/D-08），错误消息带页号（用 `slide._slideNum`）。

### L3 · API 面（VLD-01 可观测）

- `slide.validateAnimations()` → 单页清单（D-15：当场生成该页完整 XML）。
- `pptx.validateAnimations()` → `{ ok, pages: [{ pageNumber, report }], failedRules, summary }`（D-14）。
- 清单同时进 `slide.getAnimationWarnings()`（既有通道，D-16）。
- 类型双写 `src/core-interfaces.ts` + `types/index.d.ts`（D-17）。

### L4 · 真实 PowerPoint 实测（VLD-02）

- 形态：`scripts/com-verify.ps1`（stdout 出 JSON）+ `tests/com-animation.test.cjs`（编排）+ npm 脚本 `test:com`（D-41/D-42/D-43）。
- 语料：fixture ~14 页（进 `npm test`）+ demo 122 页 / 134 效果（进 `npm run test:com`）（D-45）；pptx 现场生成到临时目录（D-46），跑完即删（D-51/D-56）。
- 前置：静态校验全绿才开 PowerPoint（D-53）。
- 断言：页数 + 每页效果数 + 每条效果目标形状非空（D-54）；逐条属性全等（D-69），顺序一一对应（D-70）；6 项属性 Duration/TriggerDelayTime/RepeatCount/AutoReverse/Accelerate/Decelerate（D-72），容差 ±0.05s 与精确项（D-73）。
- 期望值来源：fixture 生成器同源产出（D-49）+ 静态清单效果数（D-61），**不存基线快照**。
- 负向用例：坏 deck（spid 指向不存在的形状、绕过闸门）必须打不开或触发修复（D-66）。
- 环境不可用 ⇒ 跳过 + 安装指引 + exit 0（D-44/D-47）；分档超时 + 杀残留进程（D-57）；失败取证 dump 该页 XML（D-59）。

### L5 · 回归测试（VLD-03）

`npm test`（`node tests/run-all.cjs`）自动拾取全部 `tests/*.test.cjs`（已验证机制）[VERIFIED: tests/run-all.cjs]。Phase 5 新增 2 个文件：

| 文件 | 覆盖 | 关键断言 |
|---|---|---|
| `tests/animation-validation.test.cjs`（D-33） | 6+1 条规则、42 整页语料（D-30/D-31）、42 行为片段（D-32）、**逐条注入违规**（D-34） | 42 页全绿；每个注入样本只让**对应规则** fail |
| `tests/com-animation.test.cjs`（D-47） | COM 子集：fixture + 负向用例 | 效果数相等 + 逐条属性；坏 deck 被拒 |

既有 14 个测试文件**必须继续全绿**（本次基线 exitCode 0 [VERIFIED]）。

### L6 · 模板完整性（非空洞的核心）

- **精确计数**：`entr: 88 / emph: 37 / exit: 42 / path: 1`，合计 **168**（与生成器自校验同源）[VERIFIED: scripts/gen-animation-templates.cjs:118-119]。
- **117 条效果映射全部可查**：以 `animation-format.md` §4 的 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1）[VERIFIED: .planning/PROJECT.md:124] 为清单，逐条断言 `resolveEffect(name)` 命中且带 source/note。
- **「82 条基线」怎么落**：82 是**样本容器数**（入场 52 + 强调 30）[VERIFIED: .planning/PROJECT.md:121, .planning/ROADMAP.md:24]，不是库内条数。回归里应当**同时**断言两件事：①库内 168 条逐条齐备（按类 88/37/42/1）；②**样本派生的那 81 条**（`source: 'sample'`）仍然逐字节等于 `动画示例.xml` 的切片。⚠️ 样本文件 `动画示例.xml` 是仓内只读样本，路径由 `scripts/paths.cjs` 的 `SAMPLE_XML` 提供 [VERIFIED: scripts/paths.cjs 全 50 行] —— 回归测试若依赖它，必须先确认该文件在本机存在，否则这条断言会变成「假绿」。
- **非空洞**：少一条 / 触发结构写错 / 编号重复 ⇒ `npm test` 必须失败（SC4）。

### 需求 → 规则 → 测试 映射表（D-39，规划时补全为正式表格）

| 需求 | SC | 规则 / 机制 | 测试用例所在文件 |
|---|---|---|---|
| VLD-01 | SC1① | R1（cTn id 唯一） | `tests/animation-validation.test.cjs` |
| VLD-01 | SC1② | R2（grpId↔bldLst，无 bldLst ⇒ N/A） | 同上 + `tests/fixtures/real-samples/`（42 页） |
| VLD-01 | SC1③ | R3（spid 存在） | 同上（+ 行为片段 ⇒ N/A 分支） |
| VLD-01 | SC1④ | R4（nodeType 合法） | 同上 |
| VLD-01 | SC1⑤ | R5（首个效果非 afterEffect） | 同上 |
| VLD-01 | SC1⑥ | R6 + R7（presetClass 匹配 / 效果数 == 段数） | 同上（外来 deck ⇒ N/A 分支） |
| VLD-01 | — | 写盘闸门（默认开 / 可关 / 关时告警） | 同上 + 负向用例（生成坏 deck 被闸门拦下） |
| VLD-02 | SC2 | COM harness（数量相等 + 逐条属性 + 顺序配对） | `tests/com-animation.test.cjs` + `scripts/com-verify.ps1` |
| VLD-02 | — | 负向用例（spid 指向不存在形状 ⇒ PowerPoint 拒绝/修复） | `tests/com-animation.test.cjs` |
| VLD-03 | SC3 | 模板库完整性（168 条逐条齐备 + 117 条效果映射可查） | 既有 `tests/animation-templates.test.cjs` + 新增校验测试 |
| VLD-03 | SC3 | 三种触发方式的拼接结构 | 既有 `tests/animation-engine.test.cjs` / `animation-combo-group.test.cjs` + 新增 |
| VLD-03 | SC3 | 编号唯一性（cTn id / grpId 页内唯一） | 新增 `tests/animation-validation.test.cjs` |
| VLD-01/02/03 | SC4 | 非空洞（逐条注入违规必须失败） | 新增 `tests/animation-validation.test.cjs` + 模板计数断言 |

### 人工 UAT 保留项（不自动化）

accel/decel 节奏观感、WPS/Impress 兼容、放映级观感、退场终态隐藏的**观感**部分（结构已自动化，隐藏时刻的观感仍留 UAT）、Phase 3 剩余人工项（由 D-86 逐条标注「留 UAT」）。

---

## Security Domain

- **无网络**：本阶段所有代码（校验器、测试、harness）离线运行；不下载任何东西、不访问外部 URL。
- **无凭据**：不引入密钥 / token / 证书；PowerPoint COM 用**当前登录用户的 Office 会话**，不涉及服务账号。
- **COM 权限最小化**：`DisplayAlerts = ppAlertsNone`(1) + `WithWindow:=msoFalse`（D-55）⇒ 不弹窗、不抢焦点、不改用户可见状态；用完 `Presentation.Close()` + `Application.Quit()` + `ReleaseComObject`（D-56）。
- **临时文件**：fixture pptx / JSON 写系统临时目录并**跑完即删**（D-51/D-56）；`--report` 落盘路径由调用方显式指定。
- **仓库卫生**：**仓库不存二进制**（D-51）；真实语料是静态 XML（D-30）；本阶段不得提交 `.planning.7z` 等无关产物（当前工作区脏，见 Pitfalls 16）。
- **脚本安全**：PowerShell 脚本**不使用 `Invoke-Expression`**，路径一律按参数传入并加引号；Node 侧用 `spawnSync` 的**参数数组**形式（不经 shell），避免路径中的空格 / 特殊字符被解释。
- **供应链**：不新增 npm 依赖（见 §Package Legitimacy Audit）⇒ 无新增许可证 / 漏洞面。
- **数据外泄面**：报告内容只含 XML 结构摘要（id / spid / nodeType / presetClass 等），不含用户文档正文；不进日志服务、不写共享目录。
- **危险操作**：Phase 5 会**写盘生成 pptx**（临时目录）与**启动 Office 进程**（用户可见进程，但无窗口）；负向用例会故意生成一个**结构损坏**的 deck —— 它只存在于临时目录且必被删除（D-56），不得让任何真实文档走这条路径。

---

## Sources

**本会话实际打开/执行过的来源**（用于 provenance 判定）：

- 规划文档：`.planning/phases/05-powerpoint/05-CONTEXT.md`（全 296 行）、`.planning/REQUIREMENTS.md`、`.planning/STATE.md`、`.planning/ROADMAP.md`（Phase 5 块）、`.planning/PROJECT.md`（20-41 / 86-130）、`.planning/config.json`、`package.json`。
- 源码：`src/gen-xml.ts`（1945-1983）、`src/animations/engine.ts`（117-231 / 261-273 / 505-592 / 1318 / 1520-1609 / 2035-2127）、`src/animations/trigger.ts`（24-31 / 62-64 / 80 / 215 / 263）、`src/animations/index.ts`（29-50）、`src/animations/registry.ts`（1470-1479 / 2085-2134）、`src/animations/entrance.ts`（26-39）、`src/animations/exit.ts`（26-39）、`src/core-interfaces.ts`（1944-1955 / 1976-2001 / 2188-2237 / 2240）、`types/index.d.ts`（10-35 / 2860-2885）、`src/slide.ts`（290-373）、`src/pptxgen.ts`（96-175 / 486-545）。
- 测试与脚本：`tests/run-all.cjs`（全 87 行）、`tests/load-animation-module.cjs`（全 88 行）、`scripts/paths.cjs`（全 50 行）、`scripts/gen-animation-templates.cjs`（100-159）、`scripts/derive-templates.cjs`（45-62）。
- 语料与文档：`E:/test/ppt/analysis/extracted/ppt/slides/slide1.xml`（逐字）、`slides/` 目录（42 个）、`animations/`（42 个）、`传入参数说明文档/animation-format.md`（头部 + §8 九条）。
- 演示：`demos/node/demo_animation.js`（60-209）。
- 实测命令：`node tests/run-all.cjs`（exitCode 0）；`powershell.exe -NoProfile -Command '$PSVersionTable.PSVersion.ToString()'` ⇒ 5.1.18362.1171；`New-Object -ComObject PowerPoint.Application` ⇒ `.Version` = 15.0；自写 COM 探针（复制 demo 到 %TEMP%、`Presentations.Open($tmp,$false,$false,$false)`、逐页读 MainSequence）⇒ 122 页 / 134 效果 JSON；模板计数与 `grpId` 占位符计数（shell）；`git rev-parse` / `git status --porcelain`。

**未取信为事实的来源**：KB 里「真实 PowerPoint 导出 = 82 行为 / 80 条 bldP」的说法**已作废**（真实语料 = 42 行为 / 0 条 bldP），Phase 5 需按 D-85/D-91 回写。

---

## Metadata

| 项 | 值 |
|---|---|
| 研究日期 | 2026-11-19（Asia/Shanghai） |
| 阶段 | Phase 5 — 静态校验、PowerPoint 实测与回归测试（v1.1） |
| 需求 | VLD-01, VLD-02, VLD-03 |
| 仓库 / HEAD | `E:\\git\\PptxGenJS` @ `a37bb24a`（分支 `chore/ts59-eslint9-toolchain-and-format`，工作区脏） |
| 锁定决策来源 | `.planning/phases/05-powerpoint/05-CONTEXT.md`（D-01..D-91，全部读取） |
| 工具 | 直接读源文件（`read`/`ops_read_files`/`ops_grep`）+ 只读 shell（计数、目录列举、git 只读查询）+ PowerShell COM 探针 |
| 新增依赖 | **0** |
| 产出文件 | `.planning/phases/05-powerpoint/05-RESEARCH.md` |
| 置信度 | **高**（源文件全部本会话打开并逐字引用；COM 与 PowerShell 均本机实测；未使用推测性事实） |
| 遗留风险 | ①规则 2 对「无 grpId 行为 par」的口径需按 Open Questions Q1 定；②RepeatCount 的 COM 读口径待 fixture 实测（D-80）；③`动画示例.xml` 是否在本机存在需在写「82 基线」断言前确认 |
