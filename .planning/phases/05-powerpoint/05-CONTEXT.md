# Phase 5: 静态校验、PowerPoint 实测与回归测试 - Context

**Gathered:** 2026-11-19
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 5 是整个动画里程碑（Phase 1–4）的**收口闸门**：把前四阶段产出的动画 XML 变成「每条产物交付前必过」的强制关卡，并首次用**真实 PowerPoint（COM 自动化）**验证产物确实能被播放器接受、且触发与时长等语义与配置一致。

三条需求：

- **VLD-01 静态校验** —— 拼接结果可跑一次静态校验，返回清单覆盖 6 条结构规则；任一项不满足即不通过并指出具体项。
- **VLD-02 PowerPoint COM 实测** —— 生成的 `.pptx` 能被真实 PowerPoint 打开，且 `Slide.TimeLine.MainSequence` 的效果条数与配置的效果数量一致（逐条属性也要一致）。
- **VLD-03 回归测试纳入 `npm test`** —— 模板库完整性（82 条基线 + 新增模板逐条齐备、117 条效果映射全部可查）、三种触发方式的拼接结构、编号唯一性进回归套件，且断言非空洞。

本阶段**不做**：新增动画效果类型、新增对外 API 能力、放映级（人工观感）验收、WPS/Impress 等第三方播放器兼容改造、`duration` 模板时间模型重构。

## 承袭的前序结论

- Phase 3（03-xml）实现引擎与 `<p:timing>` 结构，但 9 项人工验证未结（`03-UAT.md` 全部 `result: [pending]`）。
- Phase 4（04-api）已 ✅ passed（32/32 must-haves，SC1–SC5 全绿），但 6 项真机/观感项未机器化。
- Phase 2（D-18/D-19）确立模板库唯一真相源与计数口径：库内模板 **168** 条；权威文档 `animation-format.md` 覆盖 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1）。
- 本会话 COM 实测**推翻了若干旧口径**（见 `Specific Ideas`），Phase 5 负责把新口径回写进 03/04 的 CONTEXT/VERIFICATION 与 `PROJECT.md`。
</domain>

<decisions>
## Implementation Decisions

### 静态校验器的形态与落点（VLD-01）

#### 形态与入口

- **D-01:** 校验器实现为**纯函数**：新增 `src/animations/validate.ts`，导出 `validateAnimationTiming(slideXml, ctx)`；由 `slide.validateAnimations()` 薄封装暴露。纯函数便于测试直接喂 XML，无需构造 slide 实例。— **Reversibility:** costly — 一旦发布就是对外 API（`src/core-interfaces.ts` + `types/index.d.ts` + 全部调用点），改名或改签名要同步动类型声明与文档。
- **D-02:** 校验输入是**整页 slide XML**：同时取 `<p:timing>` 与全部 `<p:cNvPr id>`。spid 存在性开箱即查，比读 `slide._slideObjects` 更贴近最终产物。
- **D-03:** 纯函数**只依赖 registry + 自写轻量 XML 扫描器**（标签 + 属性抽取），**不引入任何第三方依赖、不反向依赖 engine**，避免循环依赖，保持本仓零运行时依赖风格。
- **D-04:** 失败语义：**校验器返回结构化清单、不抛错**；写盘闸门在清单有 fail 时按既有错误契约 `ERROR: <api>() error: …`（D3-04）抛出，消息带全部违规项。ROADMAP SC1「返回清单」与 PROJECT.md Active「交付前必过」两条同时成立。
- **D-05:** 清单**恒含 ROADMAP SC1 的 6 条规则**，顺序与 SC1 一致，每条一行状态 + 具体违规项；全过时每条仍显示状态，便于逐条对照与写「非空洞」断言。
- **D-06:** 规则**可扩展**：Phase 5 追加「配置效果数 == 渲染行为段数」这类规则（与 COM 的 MainSequence 计数口径对齐）；规则表以代码内常量维护，**不对外暴露** `getValidationRules()`。
- **D-07:** 清单字段契约：`{ rule, title, status: 'pass'|'fail'|'na', violations: [{ message, fixHint }] }`，status 为**三态**（`na` = 无适用数据）。另含 `effects[]` 数组：`index, presetID, presetClass, trigger, expectedDuration, targetSpid`。
- **D-08:** 违规项**全量列出**（带节点索引与属性值），不截断；每条附一句「怎么修」的 fixHint，修复提示文案与规则同处维护在代码内规则表常量中。
- **D-09:** 违规定位粒度 = **节点索引 + 属性值**。例：「cTn id 重复: id=42 出现在行为节点 #3 与 #7」「spid=99 无对应 `<p:cNvPr>`（本页存在 id: 2,3,5）」。

#### 闸门落点与开关

- **D-10:** 闸门落点 = `src/gen-xml.ts` 的 `makeXmlSlide()` 拼完该页之后（`<p:timing>` 由 `buildSlideTimingXml(slide)` 产出并拼在 `</p:clrMapOvr>` 之后）。每页独立、错误信息能带页码。
- **D-11:** 闸门**默认开启**，可显式关掉：开关形态为 pptx 选项 `pptx.options.validateAnimations = false`（不进环境变量）。
- **D-12:** 闸门**只对含 `<p:timing>` 的页校验**；空 timing 的页直接跳过。D-08「没配置就一个字节都不拼」与「未用自定义 ID 的 deck 必须逐字节一致」完全不受影响。
- **D-13:** 闸门关闭时，报告里**标明「已跳过」**并写进动画警告通道，**不静默降级**。
- **D-14:** 整册入口：**slide 级 + pptx 级汇总**。`slide.validateAnimations()` 给单页清单；`pptx.validateAnimations()` 逐页跑一遍并汇总成 `{ ok, pages: [{ pageNumber, report }], failedRules, summary }`，对上 SC1「对拼接结果跑一次静态校验」的「跑一次」语义。
- **D-15:** slide 级入口**现场生成一次该页完整 XML 再校验**（复用 `makeXmlSlide` 或其 helper），保证页级与写盘级结论一致。
- **D-16:** 清单**也进警告通道**：写入 slide 实例的动画警告通道（既有 `slide.getAnimationWarnings()`，D3-22），与既有「先警告、不阻断」语义一致。
- **D-17:** 公开类型**双写**：`slide.validateAnimations()` 与 `pptx.validateAnimations()`，连同清单类型（如 `AnimationValidationReport`）在 `src/core-interfaces.ts` + `types/index.d.ts` 同步声明。PROJECT.md 硬规则「公开类型双写」。
- **D-18:** 与配置面校验**两层互补、配置面不动**：`validateAnimationConfig()`（`src/animations/engine.ts:1318`）继续管配置面（duration/delay/type/easing/params/fill/trigger），新校验器管 XML 结构面；两层都过才算过，既有配置面口径（如 D3-16 报错带模板默认时长）一条不动。

#### 六条基线规则的判定口径

- **D-19:** **规则 1 —— `<p:cTn>` id 唯一**：同一 `<p:timing>` 内不得重复；**只查重复**，不查连续性、不查正整数。
- **D-20:** **规则 2 —— grpId ↔ `<p:bldLst>` 双向覆盖**：每个行为 par 的 grpId 必须能在 bldLst 找到对应 `<p:bldP>`；每条 `<p:bldP>` 的 grpId 也必须对应至少一个行为 par；**两边数量不要求相等**（真实导出样本里行为数与 bldP 数天然不等）；**无 `<p:bldLst>` 时判 N/A**（记 pass + 注明「无 bldLst」）。真实导出 42 页 0 条 bldLst，强制 fail 会与「真实样本全绿」自相矛盾。
- **D-21:** **规则 3 —— spid 存在**：spid 必须在整页 XML 的所有数字 `<p:cNvPr id>` 之中（形状/占位符/图片/图表/表格）；覆盖 `<p:bldP spid>` 与 `<p:spTgt spid>` 两处。
- **D-22:** **规则 4 —— nodeType 合法**：先按 ECMA-376 `ST_TLTimeNodeType` 全集（clickEffect / withEffect / afterEffect / mainSeq / interactiveSeq / clickPar / withGroup / afterGroup / tmRoot）校验字面合法；再额外要求「带 presetID 的行为节点」只能是 clickEffect / withEffect / afterEffect。容器节点不会误报。
- **D-23:** **规则 5 —— 首个效果非 afterEffect**：只禁 afterEffect 打头，**withEffect 打头不拦**。「首个效果」= 所有带 presetID 的行为节点（顶层与嵌套都算）中**文档序第一个**。
- **D-24:** **规则 6 —— presetClass/presetID 与 registry 对齐**：只校验**本页声明的效果**（有配置上下文时）；无配置上下文（外来 deck）⇒ 判 **N/A**。真实样本 41 个 (presetClass, presetID, presetSubtype) 三元组有 19 个在库 168 条模板里查不到，按三元组粒度硬校验会误伤。
- **D-25:** **追加规则 —— 配置效果数 == 渲染行为段数**：按效果的段数映射求和（combo = 2 段、其它 = 1 段、fxMotionPathLine = 1 段 + 路径几何），再与实际渲染出的行为节点数比对。
- **D-26:** 「效果」计数口径 = **所有带 presetID 的行为节点**（顶层 + 嵌套），与 COM 的 MainSequence 口径一致（实测 134 = 134）。
- **D-27:** 规则**只分 pass/fail 两级**，不设 warn 级；status 第三态 `na` 仅表示「不适用/无数据」。
- **D-28:** 校验范围**只管 mainSeq**（引擎只产 mainSeq；interactiveSeq 不管）。
- **D-29:** **不提供只跑某几条规则**的开关，全量跑。

#### 语料、测试与模板修复

- **D-30:** **真实样本自检**必须进回归：把 42 个真实整页 XML（`E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml`，合计约 0.37MB）**原样拷进** `tests/fixtures/real-samples/`（不裁剪）。换机器/CI 也能跑这道自检，0.37MB 体积无压力。
- **D-31:** 42 页自检**合格线 = 一条不漏全绿**：5 条必过（cTn id 唯一 / spid 存在 / nodeType 合法 / 首效果非 afterEffect / grpId↔bldLst 无 bldLst 即 N/A）+ 规则 6 记 N/A。
- **D-32:** 校验器**也吃行为片段**（`E:/test/ppt/analysis/animations/*.xml` 42 个片段）：片段无 cNvPr ⇒ spid 规则自动 N/A；可作第二批语料。
- **D-33:** 校验器测试落点 = 新建 `tests/animation-validation.test.cjs`（与既有 12 个 `*.test.cjs` 同风格，`tests/run-all.cjs` 自动跑到）。
- **D-34:** **非空洞验证**：对每条规则各造一个必然违规的最小场景（改坏本仓产物某字段或喂手写 XML），断言清单里**该规则 fail、其余仍 pass**。直接对应 ROADMAP SC4。
- **D-35:** 若违规来自**库内 168 条模板本体**，Phase 5 内**一并修模板**：改动必须走 `scripts/gen-animation-templates.cjs` / `scripts/derive-templates.cjs` 唯一真相源，并跑 `npm run gen:animations:check` 幂等校验；**不手改 `src/animations/*.ts` 生成物**。闸门要真能全绿就得把模板修好。— **Reversibility:** costly — 改动会重排生成物（`src/animations/*.ts`），回退需重跑生成脚本并重跑全部动画回归。
- **D-36:** 模板修复后**重生成** `demos/node/PptxGenJS_Animation_Demo.pptx`，并断言**页数/效果数不变**（基准：122 页 / 134 效果，见 `Specific Ideas`）。
- **D-37:** `demos/node/demo_animation.js` 生成后**自动跑一次 `pptx.validateAnimations()` 并打印结果**。
- **D-38:** **报告不落文件**：清单就是 API 返回值；证据靠 `05-VERIFICATION.md` 与测试断言。
- **D-39:** 下游计划/验证文档要写「**需求 → 规则 → 测试**」映射表（VLD-01 的 6 项 SC → 规则 → 测试用例）。
- **D-40:** **已知缺口（本阶段不补）**：库覆盖缺口 **(path,63)、(emph,35)、(exit,23)** 三组 (presetClass, presetID) 在 168 条模板里查不到（真实语料中分别出现在 slide30 / slide33 / slide6）。记为已知缺口 + 后续待办。

### COM 实测的入口与门禁位置（VLD-02）

- **D-41:** **harness 形态** = PowerShell 脚本 `scripts/com-verify.ps1` + npm script。仓内首次引入 `.ps1`；COM 只能在 Windows PowerShell 侧做。
- **D-42:** **Shell** = `powershell.exe`（Windows 内置 5.1），非 pwsh；npm script 形如 `powershell -ExecutionPolicy Bypass -File scripts/com-verify.ps1`。
- **D-43:** **入口与门禁位置 = 两者都要**：`npm test` 跑 COM 子集（本机有 PowerPoint 时），独立 `npm run test:com` 跑全量。环境缺失自动跳过，不被环境卡死也不被绕过。
- **D-44:** **环境不可用自动探测**（能否创建 `PowerPoint.Application`）⇒ 跳过 + 打印安装指引；另留环境变量可强制必须跑。
- **D-45:** **语料两者都要**：小 deck fixture（~14 页）跑 `npm test`；全量 demo（`demos/node/PptxGenJS_Animation_Demo.pptx`，122 页 / 134 效果）跑 `npm run test:com`。
- **D-46:** **被测 pptx 现场生成**：Node 用当前代码生成到临时目录，PowerShell 再打开，保证测的是最新产物。
- **D-47:** **编排** = 新增 `tests/com-animation.test.cjs` 一个测试文件，`tests/run-all.cjs` 机制不动（spawnSync 逐个跑）；环境缺失时打印 SKIPPED 并 exit 0。
- **D-48:** **输出形态** = 结构化 JSON 到 **stdout**（单一数据源），Node 侧解析；诊断信息（打开耗时、页数等）走 **stderr**；需要留证据时用 `--report` 落盘。JSON 形状：`{ available, slides: [{ index, effects: [{ effectType, trigger, timing, targetShape }] }], errors: [] }`。
- **D-49:** **期望值来源** = fixture 生成脚本**同时产出 expected manifest**（每页期望效果数与触发类型），与 deck 同源；demo 脚本同样顺手产出 expected manifest。**不存基线快照**，只与 manifest 比对。
- **D-50:** **fixture 覆盖面** = 全覆盖：入场/退场/强调/路径四族 + combo 两段（withEffect + afterEffect）+ 方向变体 + repeatCount + autoRev + easing，fixture 页数 ~14。
- **D-51:** **fixture 存放** = 生成脚本 + `expected.json` 入库 `tests/fixtures/com/`；生成的 .pptx 写系统临时目录、跑完即删（**仓库不存二进制**）。
- **D-52:** fixture 生成脚本**进程内转译加载 src**（同 `tests/load-animation-module.cjs` 做法），**不依赖 `npm run build`**。
- **D-53:** **前置** = 以静态校验（VLD-01）全绿为前置再开 PowerPoint。fail fast，且能区分「结构错」与「播放不对」两类失败。
- **D-54:** **附加断言** = 页数（`Slides.Count`）+ 每页效果数 + 每条效果的目标形状可解析。
- **D-55:** **弹窗/修复** = 设 `Application.DisplayAlerts = ppAlertsNone`(1) 且 `WithWindow:=msoFalse` 无窗口打开（避免修复弹窗挂死 harness），并记录文件是否被 PowerPoint 改写（被改写 ⇒ 产物有伤）。
- **D-56:** **严格清理** = try/finally 里 `Presentation.Close()` + `Application.Quit()` + `ReleaseComObject` + 删临时 pptx/JSON，避免残留 POWERPNT.EXE 与临时文件。
- **D-57:** **防挂死** = Node 侧 `spawnSync` 带 timeout，超时后结束并杀残留 POWERPNT.EXE；**分档超时**：fixture 120s，全量 122 页 demo 600s。
- **D-58:** **失败报错** = 逐页逐条列出期望 vs 实测差异，退出码非零（不只报第一处）。
- **D-59:** **失败取证** = 把出问题那页 slide XML dump 到临时目录、stderr 打印路径。
- **D-60:** **可选 pptx 路径参数** = 支持（不传跑 fixture，传入直接验该文件）。
- **D-61:** **期望值两头都比** = 与 fixture expected manifest 比（绝对期望）+ 与 VLD-01 静态校验清单的效果数比（两层交叉）。
- **D-62:** **目标形状判定** = 断言 `Effect.Shape` 非空即可，**不比对名字/身份**。
- **D-63:** **不重复断言**「未用自定义 ID 的 deck 逐字节一致」（`tests/custom-id.test.cjs` 已覆盖）；COM 段只管「能不能打开 + 效果对不对」。
- **D-64:** **不做 CI**（标准 runner 无 Office），只在本机跑。
- **D-65:** **版本兼容** = 只保证本机 Office 15（2013）；其它版本未验证，不做 try/catch 兼容层。
- **D-66:** **负向用例** = 要（每轮都跑，放 `npm test` 的 COM 子集）：故意造**坏 deck**（**spid 指向不存在的形状**，最接近真实播放事故），生成时用 `pptx.options.validateAnimations = false` 绕过闸门，断言 PowerPoint 打不开或触发修复。证明静态校验规则对应播放器真实约束。
- **D-67:** **与遗留人工项衔接** = 能机器化的交给 COM（combo 两段独立成组、click/with/after 触发时序、退场 fill 极性/可见性、repeatCount 播放次数、autoRev 倒放、方向变体）；观感类（accel/decel 节奏、WPS/Impress 兼容）**仍留人工 UAT**。
- **D-68:** **退场终态隐藏（fill 极性）** = COM 解析读不到 ⇒ 结构断言 + 人工 UAT；不做放映级用例。

### COM 验收的断言深度（VLD-02）

- **D-69:** **通过判定 = 数量相等 + 逐条属性全等**（任一不符即失败）。
- **D-70:** **配对方式 = 按顺序一一对应**（`MainSequence[i]` ↔ 本仓第 i 条效果），顺序错乱也抓得到。
- **D-71:** **效果口径一致**：COM `Effect` ↔ 本仓「带 presetID 的行为节点（顶层 + 嵌套）」同一口径（实测 134 = 134）。
- **D-72:** **覆盖 6 项断言**：Duration / TriggerDelayTime / RepeatCount / AutoReverse / Accelerate / Decelerate。Phase 4 的 accel/decel/autoRev 因此可机器化。
- **D-73:** **比对字段与容差**：时长类（Duration、TriggerDelayTime）**±0.05s**；RepeatCount / AutoReverse / trigger 类别**精确相等**。
- **D-74:** **trigger 期望用名字** click/with/after，harness 内做 1/2/3 ↔ 名字翻译。
- **D-75:** **EffectType 只做四族粗分类**（入场/退场/强调/路径）+ 记录原始枚举值；**不维护 presetID→msoAnimEffect 映射表**。
- **D-76:** msoAnimEffect → 四族的**区间表**放 **COM harness 侧**（不进库代码、不进 expected.json），**人工建 + fixture 实测校准**。
- **D-77:** **Duration 期望值 = 「链总时长」口径** = 最内层 cTn 的 delay（段起点）+ 该段 duration。不修模板时间模型（见 D-90）。
- **D-78:** expectedDuration **放静态校验清单里**（单一数据源，见 D-07 的 `effects[]` 数组）；算不出 ⇒ `expectedDuration = null`，COM 侧跳过该项。
- **D-79:** **autoRev 不做 COM 断言**（实测 COM 读不到行为级 cTn 上的 autoRev）⇒ 改 **XML 静态断言 + 人工 UAT**；「autoRev 是否写到效果级 cTn」记为待办。
- **D-80:** **RepeatCount 口径先实测再定**（XML 写 `N*1000`，COM 读成 N 还是 N*1000 待验）。
- **D-81:** **不放映**：不做 `SlideShowSettings.Run()` + `View.Next()` + 截图。放映需交互桌面、易挂起、失败难归因；放映级验收留人工 UAT。
- **D-82:** **产出物默认只输出差异**（页号、期望 vs 实测、每条属性差值）+ 非零退出码；需留证据用 `--report` 落盘。
- **D-83:** **基准数字以本次实测为准**（122 页 / 134 效果 / triggerType 1:123、2:11、3:0）；旧记录「121 页 / 132 效果」作废并写明。
- **D-84:** **COM 实测已把 Phase 4 的 accel/decel 机器化**：`Timing.Accelerate/Decelerate` 是 0–1 浮点，COM 值 = XML 千分比 ÷ 100000（`accel="100000"` → 1；`"50000"` → 0.5）。

### Phase 3/4 遗留口径回写与收口

- **D-85:** **回写** 03/04 的 CONTEXT/VERIFICATION：加一行「已由 Phase 5 COM 实测修订：新口径是…」。保留历史脉络，不抹掉旧决策。— **Reversibility:** costly — 回写后的 03/04 文档成为下游引用的权威口径，撤改会让新旧口径再次冲突。
- **D-86:** **03-VERIFICATION**：机器化项跑过即刷新为 passed/verified，剩余人工项标注「留 UAT」并注明原因；并**给 ROADMAP 的 Phase 3 打勾**。
- **D-87:** **04-VERIFICATION 同样处理**（机器化项刷新、其余标注留人工 UAT）。
- **D-88:** **Phase 4 六项**的归属：机器化（repeatCount 播放次数、autoRev、accel/decel 数值、方向变体触发与参数）交给 COM；观感与 WPS/Impress 兼容留人工 UAT。
- **D-89:** **退场模板本体 `fill="remove"` → Phase 5 内改模板本体为 `fill="hold"`**（走 `scripts/derive-templates.cjs`），**保留渲染期覆写兜底**。让模板本体与已勘误的实现口径（D3-13）一致。
- **D-90:** **「duration 不缩放整条链」只登记为已知缺陷 + 后续待办**，本阶段**不修**（COM 侧用「链总时长」口径容忍）。
- **D-91:** **PROJECT.md 只改被实测推翻的那条硬规则**：「grpId 页内唯一且与 `<p:bldP>` 一一对应」⇒ 改为「**grpId 页内唯一；`<p:bldLst>` 可缺省**（形状级动画无 bldLst 时不校验一一对应），有 bldLst 时双向覆盖」。其余硬规则不动、不加新小节。— **Reversibility:** one-way — 这是项目级硬约束文档，后续阶段与新文档都以它为准，改回会让 03/04 的历史口径与硬规则再次互相矛盾。

### Claude's Discretion

以下细节由规划/执行阶段自行决定，不需回问用户：函数与文件的具体命名、JSON 字段命名、PowerShell 脚本内部结构、测试用例的组织方式与断言写法、fixHint 文案措辞、规则常量表的内部排布、校验清单在文档中的呈现细节。

（讨论中用户明确表示「按推荐」，因此剩余润色项一律取推荐项；未再逐个追问。）
</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目规划与需求
- .planning/ROADMAP.md — `Phase 5` 目标、SC1–SC4 成功标准、阶段切分依据
- .planning/REQUIREMENTS.md — VLD-01 / VLD-02 / VLD-03 三条需求的原始定义
- .planning/PROJECT.md — Active 目标、硬约束（含本次要修订的 grpId/bldLst 条款）、Key Decisions
- .planning/STATE.md — 各阶段当前状态与下一步行动

### 前序阶段上下文与验证
- .planning/phases/02-animation-template-library/02-CONTEXT.md — D-18 唯一权威源、D-19 计数口径（168 条模板）、D-21 校验口径、D-23 默认时长
- .planning/phases/03-xml/03-CONTEXT.md — D3-02..D3-24 引擎行为树、grpId/bldP、fill 极性勘误、错误契约
- .planning/phases/03-xml/03-UAT.md — 9 项 pending 人工验证清单（本阶段要机器化或标注留 UAT）
- .planning/phases/03-xml/03-VERIFICATION.md — 刷新机器化项状态
- .planning/phases/04-api/04-CONTEXT.md — D-01..D-17 对外 API 形态、参数落地口径、类型双写
- .planning/phases/04-api/04-VERIFICATION.md — 刷新机器化项状态
- .planning/debug/knowledge-base.md — 7 轮根因与「diff 干净 ≠ 能播」的教训

### 权威资料与真实语料
- E:/test/ppt/analysis/传入参数说明文档/animation-format.md — 唯一权威格式文档，117 个效果名与 ``8` 的 9 条校验清单
- E:/test/ppt/analysis/extracted/ppt/slides/slide*.xml — 42 个真实整页 XML（静态校验自检语料）
- E:/test/ppt/analysis/animations/*.xml — 42 个真实行为片段（第二批自检语料）
- E:/test/ppt/analysis/extracted/ppt/ — 解包后的真实 ppt 目录（docProps/、ppt/slides 等，无 .pptx 原包）

### 源码与测试
- src/animations/engine.ts — 渲染引擎与 `validateAnimationConfig()`（配置面，本次不动）
- src/animations/trigger.ts — 行为树与 nodeType 语义来源
- src/animations/registry.ts — 168 条模板登记处（需加只读查询）
- src/animations/index.ts — barrel 导出位置
- src/gen-xml.ts — `makeXmlSlide()` / `buildSlideTimingXml()`，写盘闸门落点
- src/core-interfaces.ts + types/index.d.ts — 公开类型双写位置
- tests/run-all.cjs — `npm test` 入口（spawnSync 逐个跑 `*.test.cjs`）
- tests/load-animation-module.cjs — 进程内转译 .ts 加载器（fixture 生成脚本复用）
- tests/custom-id.test.cjs — 已覆盖「未用自定义 ID 的 deck 逐字节一致」
- scripts/gen-animation-templates.cjs — 模板唯一真相源 + `--check` 幂等闸门
- scripts/derive-templates.cjs — 退场派生与 `stripEntranceVisibilitySet` / `appendTerminalHide`
- demos/node/demo_animation.js — 122 页 / 134 效果 demo 生成脚本
</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- **`src/animations/engine.ts`** — 动画渲染引擎。关键导出：`deriveFillForEffect` (334)、`rewriteInnerFill` (362)、`applyBehaviorAttributes` (525)、`pickExtension` (859)、`resolveExtendedBehavior` (946)、`rewriteMotionPath` (1142)、`validateAnimationConfig` (1318，**配置面**，本阶段不动)、`preparePageEffects` (1718)、`prepareEffects` (1847)、`renderEffectSegments` (1884)、`renderTimingEnvelope` (2035)、`buildPageAnimationTiming` (2076)、`buildAnimationTiming` (2119)。
- **`src/animations/trigger.ts`** — 行为树生成：`NODE_TYPE_BY_TRIGGER` (27)、`planTriggerTree` (80)、`splitParLayers` (215)、`replaceChildTnLstContent` (263)。**静态校验的「行为节点」结构与 nodeType 语义以这里为准**。
- **`src/animations/registry.ts`** — 168 条模板的登记处。本阶段需新增**只读查询**（如 `getEffectByPreset(presetID, presetClass)` → 效果元信息：模板数/类别/是否 combo/是否 path），**只加查询不动生成逻辑**（与既有「三个查询函数」风格一致）。
- **`src/animations/index.ts`** — 纯 barrel（零逻辑）。Phase 3/4 已往里加过导出（`buildAnimationTiming`、`AnimationTrigger`、`validateAnimationConfig`、`TYPE_TO_PRESET_CLASS` 等）；本阶段追加导出 `validateAnimationTiming` 等。
- **`src/gen-xml.ts`** — `makeXmlSlide()` (1971) 是**写盘闸门的落点**；`buildSlideTimingXml()` (1974) 产出该页 `<p:timing>`，拼在 `</p:clrMapOvr>${timingXml}</p:sld>` (1981)。
- **`src/core-interfaces.ts` + `types/index.d.ts`** — 公开类型双写位置（PROJECT.md 硬规则）。
- **`src/bld/pptxgen.cjs.js`** — `slide.getAnimationWarnings()` 动画警告通道（既有）。
- **`tests/load-animation-module.cjs`** — 进程内转译 .ts 的加载器；fixture 生成脚本复用它，不依赖 `npm run build`。
- **`tests/run-all.cjs`** — `npm test` 入口，spawnSync 逐个跑 `*.test.cjs`，失败非零退出 1。机制不动，新测试文件自动纳入。
- **`scripts/gen-animation-templates.cjs`** — 模板**唯一真相源** + `--check` 幂等闸门（`npm run gen:animations:check`）。
- **`scripts/derive-templates.cjs`** — 退场派生、`stripEntranceVisibilitySet`、`appendTerminalHide`。
- **`scripts/assert-animation-templates.cjs`** — 模板断言脚本。

### Established Patterns
- **模板改动只走 scripts/ 唯一真相源** + 跑 `gen:animations:check`，**不手改 `src/animations/*.ts` 生成物**。
- **公开类型双写** `src/core-interfaces.ts` + `types/index.d.ts`。
- **错误契约** `ERROR: <api>() error: …`（D3-04）。
- **零运行时依赖**：不引 XML 解析库，自写轻量扫描器。
- **测试风格**：纯 Node `.cjs` + assert，无测试框架。
- **构建陷阱**：`gulp build min cjs es bundle` 作为独立 CLI 参数会并发执行导致陈旧产物 ⇒ 必须 `gulp --series ...` 或 `yarn ship`；`rollup-plugin-typescript2` 已用 `clean: true`。
- **构建/权限陷阱**：DSH bash token 无法写 `.git`（`fatal: Unable to create '.git/index.lock': Permission denied`）⇒ `git add` / `git commit` 需在拥有仓 .git ACL 的进程里跑。

### Integration Points
- `slide.addAnimation(elId, config)` → 收集到 `_animationEntries` → `buildPageAnimationTiming()` → `<p:timing>` → **`makeXmlSlide()` 内触发静态校验闸门** → 写盘。
- `slide.getAnimationWarnings()` — 校验清单的旁路出口（不阻断时也可见）。
- `pptx.options.validateAnimations = false` — 闸门开关（负向用例生成坏 deck 时使用）。
- `pptx.validateAnimations()` — 整册汇总入口。
- npm scripts — 新增 `test:com`；`test` 保持入口不变（内部多跑一个 COM 子集）。
</code_context>

<specifics>
## Specific Ideas

### 本会话 COM 实测事实（本机 Office 15，`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`，COM version=15.0）

- `New-Object -ComObject PowerPoint.Application` ⇒ **COM_OK**。Phase 3 期间曾报 `80080005 CO_E_SERVER_EXEC_FAILURE`，KB 里「本机 COM 不可用」的说法**已过期**。
- `Effect` 属性：Application, Behaviors, DisplayName, EffectInformation, EffectParameters, EffectType, Exit, Index, Paragraph, Parent, Shape, TextRangeLength, TextRangeStart, Timing。
- `Timing` 属性：Accelerate, Application, AutoReverse, BounceEnd, BounceEndIntensity, Decelerate, Duration, Parent, RepeatCount, RepeatDuration, Restart, RewindAtEnd, SmoothEnd, SmoothStart, Speed, TriggerBookmark, TriggerDelayTime, TriggerShape, TriggerType。
- `Timing.Accelerate/Decelerate` 是 **0–1 浮点**（XML 千分比 ÷ 100000）；`Timing.AutoReverse` **读不到行为级 cTn 的 autoRev**（XML 有 `autoRev="1"` 时 COM 仍为 0）；`Timing.Delay` 读出为空、`TriggerDelayTime` 恒 0。
- demo deck 实测：**122 页**，122 页全有 `<p:timing>`，presetID 出现 **134** 次，COM MainSequence totalEffects = **134**；triggerType 1 = 123 条、2 = 11 条、3 = 0 条；Duration 实测 0.5 / 2.334 / 1（2.334 = 2000ms 段起点 + 334ms 段长，即「duration 不缩放整条链」现象）。
- demo slide1 的 `<p:cNvPr>`：id=1 name=""、id=2 "Text 0"、id=3 "Text 1"、id=4 title="card-a" name="Shape 2"。

### 真实语料事实（42 页，`E:/test/ppt/analysis/extracted/ppt/slides/`，共 385201 字节 ≈ 0.37MB）

- 42 页**全有** `<p:timing>`；共 **42 个行为节点**（每页 1 个，presetID/presetClass/presetSubtype/grpId/nodeType="clickEffect"）。
- `grep` 结果：**0 个 `<p:bldLst>`、0 个 `<p:bldP>`**；39 页行为节点带 grpId="0"（3 页无 grpId）。
- 真实样本 preset：41 个 (presetClass, presetID, presetSubtype) 三元组，其中 19 个在库 168 条模板里查不到（**三元组粒度**）；按 (class, presetID) 粒度只有 3 个缺口：**path|63（slide30）、emph|35（slide33）、exit|23|subtype20（slide6）**。
- 库侧：168 个三元组 / 102 个 (class, presetID) 对，class 仅 entr/exit/emph/path。
- ⚠️ 早前承袭的说法「真实 PowerPoint 导出就是 82 行为 / 80 条 bldP」**与该语料不符，已作废**；真实语料是 42 行为 / 0 条 bldP。D-20 的「双向覆盖、数量不等、无 bldLst 即 N/A」口径正是被它逼出来的。
- `E:/test/ppt/analysis/` 目录结构：animation-data.json、animations/（42 个行为片段 .xml）、css-effects.css、extracted/（解包后的 ppt：docProps/、ppt/slides 等，**无 .pptx 原包**）、scripts/（split_animations.py 等）、传入参数说明文档/（animation-format.md 等）。

### 需求 → 规则 → 测试 映射（规划时补全为正式表格）

| 需求 | ROADMAP 成功标准 | 校验/断言规则 | 落点 |
|---|---|---|---|
| VLD-01 | SC1① cTn id 唯一 | 规则 1 | `tests/animation-validation.test.cjs` |
| VLD-01 | SC1② grpId ↔ bldLst 对应 | 规则 2（无 bldLst 即 N/A） | 同上 + 真实样本 fixtures |
| VLD-01 | SC1③ spid 指向真实元素 | 规则 3 | 同上 |
| VLD-01 | SC1④ nodeType 合法 | 规则 4 | 同上 |
| VLD-01 | SC1⑤ 首个效果非 afterEffect | 规则 5 | 同上 |
| VLD-01 | SC1⑥ presetClass 与行为树匹配 | 规则 6 + 追加规则（效果数 == 行为段数） | 同上 |
| VLD-01 | SC4 断言非空洞 | 逐条注入违规（D-34） | 同上 |
| VLD-02 | SC2 能被真实 PowerPoint 打开、MainSequence 条数一致 | COM harness（D-41..D-68、D-69..D-84） | `scripts/com-verify.ps1` + `tests/com-animation.test.cjs` |
| VLD-03 | SC3 `npm test` 跑通回归 | 既有 12 个测试文件 + 新增 2 个 | `tests/run-all.cjs` |

### 已知非阻塞差异（KB 记录，Phase 5 不修）

`additive="base"`、`presetSubtype` 多样性、`nodePh="1"`、`<p:endCondLst>`、`accel`/`decel`、`tmAbs`、path 模板仍写 leading `visible@0`、`duration` 不缩放整条链。

### 阻塞反模式提示

仓根 `.continue-here.md`（2026-06-10，brainstorming 阶段遗留）的 blocking anti-pattern 是 premature-implementation「OpenXML animation structure unverified → 必须对真实 PPTX 验证」。该阻塞项实质就是 Phase 5 的目标（真实样本自检 + COM 实测），本阶段完成后即可视为消解；Phase 5 目录内无 `.continue-here.md`，故 `check_blocking_antipatterns` 未触发。
</specifics>

<deferred>
## Deferred Ideas

以下内容讨论中出现过，但不属于本阶段范围：

- **模板时间模型缺陷**：`duration` 不缩放整条链（段起点是样本的绝对毫秒，500ms 入场实际可跑 2334ms）—— 已登记，Phase 5 不修，COM 用「链总时长」口径容忍（D-77、D-90）。
- **autoRev 写到效果级 cTn** —— 以便 COM 的 `Timing.AutoReverse` 读得到（D-79）。
- **RepeatCount 的 COM 读值口径**（N vs N*1000）—— 先实测再定（D-80）。
- **库覆盖缺口** (path,63) / (emph,35) / (exit,23) 三组 —— 补齐到 168 条模板库（D-40）。
- **WPS / Impress 等第三方播放器兼容性** —— 留人工 UAT（D-67、D-88）。
- **放映级（人工观感）验收** —— accel/decel 节奏、退场可见性时序、组合体同组同时播放 —— 留人工 UAT（D-81）。
- **Phase 3 剩余人工项** —— 同 spid 多条 `<p:bldP>` 的播放器接受性、退场可见性时序、多段递进退场隐藏时刻 —— 留 UAT（D-86）。
- **放映级自动验收**（`SlideShowSettings.Run()` + `View.Next()` + 截图比对）—— 需交互桌面、失败难归因，本阶段只留人工。
- **`strict` 档校验**（宽松/严格两套规则）—— 一套规则定死，不做。
- **校验规则集对外暴露**（`getValidationRules()`）—— 不暴露。
- **`interactiveSeq` 校验** —— 引擎不产出该序列，不做。
- **把校验报告落成独立文件**（JSON/HTML）—— 清单即返回值，不落文件。

### Reviewed Todos (not folded)

None — discussion stayed within phase scope.
</deferred>

---

*Phase: 5-静态校验、PowerPoint 实测与回归测试*
*Context gathered: 2026-11-19*
