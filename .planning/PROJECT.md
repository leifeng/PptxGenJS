# PptxGenJS 动画支持

**创建日期:** 2026-06-10
**项目状态:** v1.1 计划面已收口（Phase 2-5 全部计划完成并通过阶段验证；阶段 UAT 与里程碑归档待办）
**团队:** 个人开发

---

## What This Is

PptxGenJS 的**动画支持**能力：用户为幻灯片上的对象（形状 / 文本 / 图片 / 图表）设置一个字符串自定义 ID，再用动画配置描述该对象要播放的效果（传入参数说明文档里的 `fadeIn` / `zoomOut` 等 117 个命名 —— **外部文档口径，不作回归基准**，见下方口径说明；或 PowerPoint 的 `presetKey`），库负责把它渲染成合法的 OOXML `<p:timing>` 行为树，直接产出**能被 PowerPoint 正常放映**的 `.pptx`。

v1.0 只交付了"可编程定位的稳定锚点"（自定义 ID），动画本身交给后端实现；**v1.1 把动画实现收回库内** —— 自定义 ID 从"后端的定位手段"变成"库自身的查表键"。

Phase 5 把这条链路收成可交付的成品：写盘前有**静态校验闸门**（七条规则，不合规直接拒写并给出定位与修复提示），每条产物都被**真实 PowerPoint 打开并回读 `MainSequence`** 验证过，回归套件已纳入 `npm test`。

> **口径说明（2026-12-03，Phase 5 第二轮刷新）—— 本文件里出现两套「效果数」，不是一套口径：**
> - **103** = 库内注册表的**实例键**数（entr 56 / emph 22 / exit 24 / path 1）；模板库 **103 条**，语料 **104 页**（`specs/wps-office-animation/动画XML配置/`）。回归基准一律取这一套（口径见 `phases/02-animation-template-library/02-CONTEXT.md`）。
> - **117** = 外部权威文档 `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` 的**效果名数** —— 外部出处的口径，**不作回归基准**（D5-02）。
> - 旧口径「库内 168 条模板」「demo 122 页 / 134 效果」**已作废**（2026-11 语料重建 + Phase 5 第二轮实测）；下文保留的历史条目保留原文并逐条标注作废，不改写历史。

---

## Core Value

**让用户用配置描述动画，库直接产出能放映的 `<p:timing>`。**

配置进、XML 出，中间没有需要调用方自己拼 OOXML 的环节 —— 这是 v1.1 与 v1.0 的分水岭：v1.0 交付的是**锚点**，v1.1 交付的是**成品**。

---

## Current Milestone: v1.1 库内动画支持

**Goal:** 让 PptxGenJS 能把元素动画配置渲染成合法的 `<p:timing>`，直接产出带动画的 `.pptx`。

**Target features:**
- 动画模板库：**103 条实例键模板**（entr 56 / emph 22 / exit 24 / path 1），全部来自 **104 页**真实 WPS/Office 语料（`specs/wps-office-animation/动画XML配置/`；`src/animations/` 按 presetClass 分文件，注册表 103 个实例键）—— 现行口径见 `phases/02-animation-template-library/02-CONTEXT.md`；Phase 2 首轮的「81 条样本入库 + 87 条派生 / 新写 = 168 条」为**历史口径，已作废**（2026-11 语料重建）
- 效果命名：以 `E:\test\ppt\analysis\传入参数说明文档` 的 117 个效果名为主（**外部文档口径**，与库内 103 个实例键不是一套口径，不作回归基准 —— 见「What This Is」下的口径说明），同时支持 PowerPoint `presetKey`（`entr:10:0`）直通
- 拼接方法：`genXmlAnimation(elementId, config｜config[])` —— 传入 v1.0 的字符串自定义 ID 与动画配置（单个或数组），返回拼接后的 XML
- 自动注入：`slide.addAnimation(elementId, config)`，写盘时把 `<p:timing>` 写进 `slideX.xml`
- 三种触发方式：`clickEffect` / `withEffect` / `afterEffect`（含 with/after 的嵌套拼接结构）
- 扩展参数：duration / delay / trigger / type / easing / fill + `params`（方向与幅度变量，按 §5.2 两种写法）+ repeatCount / autoReverse / accelerate / decelerate
- 静态校验 + PowerPoint COM 实测验证（可打开 + `MainSequence` 效果计数回读）

---

## Requirements

### Validated

- ✓ 形状自定义 ID（`ShapeProps.id`）—— v1.0
- ✓ 幻灯片自定义 ID（`PresSlide.id`）—— v1.0
- ✓ 文本项自定义 ID（`TextProps.id` / `TextPropsOptions.id`）—— v1.0
- ✓ 图片自定义 ID（`ImageProps.id`）—— v1.0
- ✓ 图表自定义 ID（`IChartPropsBase.id`）—— v1.0
- ✓ 自定义 ID 输出到 XML（`<p:cNvPr title>`）—— v1.0
- ✓ 生成的 `.pptx` 可被 PowerPoint 正常打开 —— v1.0
- ✓ XML 转义防注入 —— v1.0
- ✓ 回归测试锁定契约（`npm test`）—— v1.0
- ✓ 动画模板库（**103 条**实例键 = entr 56 / emph 22 / exit 24 / path 1，来自 104 页真实 WPS/Office 语料，按 presetClass 分文件）—— Phase 2（2026-11 语料重建；首轮的「168 条 = 81 条样本入库 + 87 条派生 / 新写」为**历史口径，已作废**）
- ✓ 效果名 → presetKey 映射表，同时支持 presetKey 直通（**现行：库内 103 个实例键逐条可查**；首轮的「117/117 逐字节等价」为历史口径，外部文档的 117 个效果名不作回归基准）—— Phase 2
- ✓ 退场动画模板（同族入场模板派生 42 条 + 特征校验，46 个退场效果名可查）—— Phase 2
- ✓ `genXmlAnimation(elementId, config｜config[])` 拼接方法（返回整棵 `<p:timing>`）—— Phase 3
- ✓ 三种触发方式的结构拼接（clickEffect / withEffect / afterEffect）—— Phase 3
- ✓ 扩展参数渲染：duration / delay / type / fill —— Phase 3
- ✓ `slide.addAnimation(elementId, config)` 与写盘自动注入（`<p:timing>` 写进 `slideX.xml`，同页多次调用合并成一棵）—— Phase 4
- ✓ 扩展参数渲染：easing（→ `accel` / `decel`）/ direction（§5.2 两种写法）/ repeatCount / autoReverse / accelerate / decelerate —— Phase 4
- ✓ 上游 `PPTAnimation` 六字段数组（`id` / `elId` / `effect` / `type` / `duration` / `trigger`）可原样喂进 `addAnimation`，字段一个不剥、`effect` 一个不改写 —— Phase 4（2026-12-02 UAT 实测逐字相等）
- ✓ `config.type` 退化为「容忍但不生效」的标签（族恒由模板 `presetClass` 决定，不读 / 不验 / 不透传、传错不抛错不告警），公开类型面（`type?` 四值联合 + 索引签名）一个字段未收窄 —— Phase 4（2026-12-02 UAT 签核）
- ✓ 静态校验清单成为「每条产物交付前必过」的写盘闸门（cTn id 唯一 / grpId↔bldLst 双向覆盖 / spid 存在 / nodeType 合法 / 首个效果非 afterEffect / 效果数==行为段数 / 模板可查）—— Phase 5（VLD-01）
- ✓ 真实 PowerPoint COM 实测：可打开 + `MainSequence` 效果计数回读（现行基线 **108 页 / 111 效果**，页数与效果总数读共享基线模块 `demos/node/demo_animation_baseline.cjs`；triggerType 分布由产物 XML 与 COM 两侧统计比对，不写死数）—— Phase 5（VLD-02；首轮的「122 页 / 134 效果 / triggerType 1:123、2:11、3:0」**已作废**）
- ✓ 模板库完整性回归套件纳入 `npm test`（**103 条模板 / 103 个实例键**分族计数：entr 56 / emph 22 / exit 24 / path 1 / 三种触发结构 / 页内编号唯一性 + 非空洞反例）—— Phase 5（VLD-03；外部文档的 117 个效果名不是库内容量、不作回归基准）
- ✓ 模板正文与 WPS/Office 语料逐键同源（103 条模板 / 104 页切片：96 条逐字节相等、8 条只差注入的 `grpId` 占位符；`hasGrpId` 只认内层 `<p:cTn>` 的语料事实，MANIFEST 的 `manifestVersion` 与十字段记录不变）—— Phase 2（2026-11-26 缺口闭合后复验 passed 22/22 must-haves）

### Active

- [ ] 表格单元格级定位方案 —— 表格整体只有一个 `<p:cNvPr>`，单元格级锚点需另设机制（如 `descr` 或行列索引）
- [ ] 媒体（音/视频）自定义 ID —— 其 `@id` 锁定在预览图 `rId` 上，需在不破坏该绑定的前提下另寻落点

### Out of Scope

- 音效 `sound` —— 需 `<p:audio>` + 媒体关系与 `ppt/media` 资源，v1.1 不做
- 页面切换 `turningMode`（12 种翻页方式）—— 属于 `<p:transition>`，与元素动画是两条独立链路
- 运动路径的完整家族 —— v1.1 只实现传入目录要求的 `fxMotionPathLine`，其余路径效果后续再议
- 颜色 / 字体类强调 —— 传入目录的 117 个效果无一映射到此类（外部文档口径）
- 文本段落级动画 —— 上游 JSON 的动画只挂在元素级，无段落索引
- 表格 / 媒体元素动画 —— 二者尚无自定义 ID，无 `spid` 定位依据
- 表格 / 媒体的 `@id` 方案重构 —— 既有问题，与本里程碑无关
- 动画的运行时可交互控制（如点击某形状触发）—— 属 `trigger_shape` 能力，本里程碑只做三种基础触发

---

## Key Decisions

| 决策 | 结果 | 状态 |
|------|------|------|
| 动画效果回到库内实现 | v1.0 的"只做 ID、动画交给后端"被**范围反转** —— v1.1 交付完整动画链路 | ✓ Good（v1.1 已反转） |
| 自定义 ID 落在 `<p:cNvPr title>`，`@id` 恒为数字 | 2026-11-04 修订 —— 原设计落在 `@id`，实测会让 PowerPoint 拒绝打开文件 | ✓ Good（已修正） |
| 文本项级 ID 携带进形状 options，且**复制** options 对象 | 调用方对象不被改动，跨页复用不会串 ID | ✓ Good |
| 图片 options 逐字段重建 → 必须显式透传 `id` | 否则 ID 在到达 XML 前被静默丢弃 | ✓ Good |
| `<p:cSld id>` 保持现状 | 该属性 `cNvSl` 并无正式定义，但 PowerPoint 容忍（实测可打开） | ⚠️ Revisit —— 若将来 PowerPoint 收紧，需改为 `<p:sld>` 根元素上的数字 id |
| 表格 `<p:cNvPr @id>` 的冲突自增方案 | 既有问题，本次未改动 | — Pending |
| 模板库以**样本 82 条**为基线，其余按需派生 / 新写 | 样本是真实 PowerPoint 产物（入场 52 + 强调 30）；退场 46、路径 1 与未命中形态由同族入场模板派生或新写 | ✓ Good |
| 退场模板：同族入场模板派生 + 特征校验 | 退场模板由同族入场模板派生（行为体反转 + 终态隐藏 `style.visibility`），派生结果同样须通过特征校验 | ✓ Good |
| 效果命名以传入参数说明文档的 117 个效果名 + presetKey 直通 | 传入 JSON 直接给效果名；presetKey 直通覆盖 PowerPoint 侧预设（117 是**外部文档口径**、不作回归基准） | ✓ Good |
| 元素 id 用字符串自定义 ID，库内查表解析为数字 `spid` | 与上游 JSON 的 `elId` 字段直接对齐；v1.0 交付的锚点成为库自身的查表键 | ✓ Good |
| 映射不到的效果名 → 报错并列出可用名 | 不静默降级、不跳过 —— 上游 JSON 里出现未覆盖名时应立刻暴露 | ✓ Good |
| 三种触发方式全支持 | with/after 不是顶层 `p:par` 而是嵌进上一个效果的中层 `childTnLst`，结构与 click 不同，必须一并实现 | ✓ Good |
| 模板按 presetClass 分文件（`src/animations/`） | 加新类型不污染已有文件；单文件需承载 130KB+ 模板常量 | ✓ Good |
| 模板库由生成脚本产出，`--check` 逐字节幂等闸门 | `src/animations/*.ts` 由 `scripts/gen-animation-templates.cjs` 说了算，人不手改生成件；后续 42 条退场 / 45 条新写全部走同一条链路 | ✓ Good（Phase 2） |
| 排除 `entr:24:0` 写成通用产物断言而非跳过名单 | 它的 `<p:anim>` 的 `<p:attrName/>` 为空 ⇒ 行为树不完整；断言 ⑤-b 施加于每一条模板，抽取器与测试里都没有针对具体 presetKey 的例外 | ✓ Good（Phase 2） |
| 方向语义两套并存，以模板几何为准 | 效果名后缀读文档 §9.2（水平 = 来源侧 / 纵向 = 移动方向 / 角落 = 起点角与支点角），注册表 `direction` 记 §5.1（元素移动方向），测试从模板 `#ppt_x` / `#ppt_y` 反算向量三方互校，不做字符串拼接猜来源侧 | ✓ Good（Phase 2） |
| 推导件必须显式出声：`degraded` + degrade 文案 + 运行期 warning | 做不到的映射（flipInX/Y 近似、lightSpeed 出射方向、bounceOut 原地收缩等）不静默降级；映射不到直接报错并列出全部可用名（**现行 103 个**，按族分组分行） | ✓ Good（Phase 2；首轮的「117 个可用名」为历史口径） |
| 对外只交付内部资产层（D-16），公开类型双写只守五个动画名 | **Phase 4 已反转** —— `addAnimation` 成为公开入口，双写守六个类型名 + `AnimationEntry`；`registry.ts` 仍是唯一权威，`src/animations/index.ts` 仍是零逻辑 barrel | ⚠️ 已反转（Phase 2 → Phase 4） |
| 公开入口定为 `slide.addAnimation(elId, config): this`，旧 `genXmlAnimation` 保留并标 `@deprecated` | 链式调用贴合 `addText` / `addShape` 的既有风格；旧入口不删（Phase 3 已有 5 份测试逐字节锁它的输出），只降级为「加入收集区 + 返回整页 timing」 | ✓ Good（Phase 4） |
| `<p:timing>` 在 `makeXmlSlide()` 里、`</p:clrMapOvr>` 之后拼 | ECMA-376 `CT_Slide` 子元素顺序硬约束 `cSld → clrMapOvr → transition → timing → extLst`；`makeXmlSlide()` 是 `write()` / `writeFile()` / `stream()` 三条写盘路径的唯一汇合点，改一处覆盖三条 | ✓ Good（Phase 4） |
| elId → spid 的解析推迟到写盘，调用期只校验配置本身 | 调用期拿不到最终页面对象（元素可能后续才加入）；把「配置非法」与「元素不存在」两类错误分开在各自时机抛出 | ✓ Good（Phase 4） |
| 本页所有 `addAnimation` 汇成一条效果序列，写盘时一次交给引擎 | 同页多次调用必须合并成同一棵 timing（cTn@id / grpId 页内唯一）；引擎只保留「一次收全部」一个入口，不提供 append 构建器 | ✓ Good（Phase 4） |
| 扩展参数落层：`repeatCount` 落效果级 cTn（写 `N*1000`），`accel` / `decel` / `autoRev` 落行为节点的 `<p:cBhvr>` 层 cTn | 行为级 cTn 没有 `dur`，百分比无从取基准；样本里 `autoRev="1"` 22/22 都在 cBhvr 层、效果级 0 次；`repeatCount` 的语义是「子树重复 N 次」，须落效果级 | ✓ Good（Phase 4） |
| `easing` 映射成 `accel` / `decel`（linear 不写 / easeIn 50000 / easeOut 50000 / easeInOut 25000+25000 / swing 50000+50000） | OOXML 没有 CSS inline style，缓动只能用时间节点的加速减速属性表达；`accel` ≡ CSS ease-in、`decel` ≡ CSS ease-out（ECMA-376 语义 + VBA `Timing.Accelerate` / `Decelerate` 佐证） | ✓ Good（Phase 4） |
| 方向两法分别落到「换效果名」与「换 presetKey」 | 写法 A（`config.direction`）换方向专属效果名；写法 B（`params` 方向变量）换模板 presetKey（`DIRECTION_PRESET_MAP`）；幅度类变量只校验不落地并逐条 warning，绝不静默丢弃 | ✓ Good（Phase 4） |
| 校验内核做成纯函数，依赖面只留 `registry.ts` + 自带 XML 扫描器 | `validateAnimationTiming(slideXml, ctx)` 不 import 引擎（避免循环依赖）、不引第三方依赖、永不抛错（解析失败落 R1 fail + 其余 na）⇒ 同一份页面 XML 在写盘前与对外 API 上得到同一结论 | ✓ Good（Phase 5） |
| 写盘闸门落在 `makeXmlSlide()`，渲染与校验共用一次渲染结果 | `makeXmlSlide` 是 write / writeFile / stream 三条写盘路径的唯一汇合点；`renderSlideXml()` 渲染一次、页级入口与写盘入口共用，杜绝两处结论不一致（D-15） | ✓ Good（Phase 5） |
| 「没查」与「查过且通过」必须可区分 | 关闭闸门时七条规则一律记 `na` 并写明「已跳过」，绝不把「无适用数据」报成 pass；册级报告补 `skipped` / `skipReason` | ✓ Good（Phase 5） |
| 库内容错从模板本体修，不改引擎产出逻辑 | 违例来自库内 **103 条**模板本体时，按 D-35 走唯一真相源修模板本体（生成器注入 `grpId="__GRPID__"`），而不是让引擎少发 `<p:bldP>` —— 空表本身就是 R2 的 fail | ✓ Good（Phase 5，05-07） |
| 写盘错误契约统一为 `ERROR: write() error: ` + 页码 + 原因 | 引擎内部前缀在写盘出口剥掉；渲染 / 配置失败进报告 `errors` 字段，只在写盘出口抛；公开校验入口永不冒泡引擎异常 | ✓ Good（Phase 5，05-08） |
| 模板的 `grpId` 事实只能来自语料（内层 `<p:cTn>`），`hasGrpId` 是派生结论而非注入器自证 | 上一版让注入器自报 `hasGrpId`、库闸门又退回「整段文本里有没有 `grpId`」，两处都能把错误模板判绿；02-05 把真值源钉在内层 `<p:cTn>`（3 条负例全拒），02-06 加「模板正文 ↔ 语料切片」逐键闸门（96 逐字节 + 8 注入 + 4 条反例全拒），计数仍从真相源推导（D-07） | ✓ Good（Phase 2 缺口闭合，2026-11-26） |
| `config.type` 降级为「不读 / 不验 / 不透传」的标签（路线 A，D-19 / D-21） | type 是上游 UI 面板的分组标签，不是 OOXML 家族语义；族恒由命中条目的 `presetClass` 经 `FAMILY_BY_CLASS` 换算。退役 `E-ANIM-103` / `E-ANIM-107` 的**抛错点**但保留错误码定义与守卫期望表（只退役 throw 点、不 churn 契约表，避免 E-ANIM-10x 出现第二份真相） | ✓ Good（Phase 4，2026-12-02 UAT 签核：拒绝行为逐字保留、公开类型面未收窄） |
| 退役键与未知键分两条路：顶层 `direction` / 任何 `params` 键**硬抛错**，`extensions.effectOptions.direction` 按未知扩展键**静默忽略** | 方向与参数面已折进实例键名，传了就是调用方契约错误，必须立刻暴露；`extensions` 是自由形状的不可信容器，未识别键一律忽略且不记 warning（SC4） | ✓ Good（Phase 4，2026-12-02 UAT 实测：嵌套键写盘字节与干净页逐字节相同、ctx 不降级） |
| 公开类型注释可以改口径，字段不许在文档轮里消失 | `type?` 四值联合与 `[key: string]: unknown;` 保留，删除会让上游 TS 用户从「能赋值」变成「编译错」；两份镜像（`src/core-interfaces.ts` / `types/index.d.ts`）必须**同一次提交**改完，靠双写断言兜底「只改一侧」 | ✓ Good（Phase 4，2026-12-02 UAT 实测：去缩进后逐字 identical） |

---

## Context

**已交付 v1.0**（1 个阶段 / 1 个计划）：`src/core-interfaces.ts`、`types/index.d.ts`、`src/gen-objects.ts`、`src/gen-xml.ts` 改动，src/types/tests 共 12 文件 +975 / −715。

**v1.1 前置调研（2026-11-04，已实测）：**

| 事实 | 数值 |
|------|------|
| `动画示例.xml` 效果数 | 82（52 入场 + 30 强调，**0 退场**），全部 `nodeType="clickEffect"`，全部指向同一形状 `spid="4"` |
| `bldLst` 条目 | 80 条 `bldP`（`grpId` 0–79，多数带 `animBg="1"`） |
| 模板 XML 总量 | 131 KB（单条最大 5.2 KB） |
| 需实现的效果名（传入参数说明文档） | 入场 58 + 退场 46 + 强调 12 + 路径 1 = **117 个**（外部文档口径，不作回归基准） |
| 样本覆盖 | 样本 82 个 `<p:par>` 容器（入场 52 + 强调 30）→ 入库 81 条（`entr:24:0` 的 `<p:anim>` 缺 `<p:attrName/>` 被拒）；派生 / 新写 87 条（退场 42 / 变体入场 30 / fx 7 / 强调 7 / 路径 1）；库内模板总数 **168**（**历史基线，已作废**；现行口径 103 条 / 104 页，见 `02-CONTEXT.md`） |
| presetKey 直通 | 样本中的 PowerPoint 专属效果也能用 presetKey 命中 |
| 模板形态基准 | 82 条样本均为三层 par 骨架（外层 delay=indefinite / 中层 delay=0 / 内层行为树） |

**模板产物不变量（生成脚本断言）：**

1. 公式引用必须带 `#` 前缀（`val="#ppt_x"` 才是合法 OOXML 公式引用）
2. 命名空间前缀统一为 `p:`，无内联 `xmlns:p`
3. `nodeType` 与 `spid` 一律占位符化，不留硬编码
4. 三层 par 骨架完整、标签闭合

**Phase 2 交付（2026-11-16，6 个计划 / 6 个 wave，验证 passed）：**

| 事实 | 数值 |
|------|------|
| 库内模板总数 | **168** = 入场 88 + 强调 37 + 退场 42 + 路径 1（81 条样本入库 + 87 条派生 / 新写）—— **历史基线，已作废**；现行口径为 **103 条**（entr 56 / emph 22 / exit 24 / path 1，来自 104 页语料，见 `02-CONTEXT.md`） |
| 效果名映射 | **117** 条全可查（入场 58 / 退场 46 / 强调 12 / 路径 1）—— 外部文档口径、**不作回归基准**；现行库内 **103** 个实例键全可查，未知名报错并列出全部可用名 |
| presetKey 直通 | 首轮 117/117 与效果名查询逐字节等价、126 条 presetKey 引用 0 悬空（**历史基线，已作废**）；现行以 103 个实例键为准，presetKey 直通逐条等价（由 `gen:animations:check` 与 `tests/animation-regression.test.cjs` 兜住） |
| 对外资产面 | `src/animations/MANIFEST.json`（**103 行**清单）+ `src/animations/index.ts`（零逻辑 barrel）+ 公开类型双写（D-16：不含 `addAnimation`） |
| 尚未实测 | 87 条推导 / 新写件的视觉保真、退场终态隐藏时机、flipInX / flipInY 近似 —— 留待 Phase 5 的 PowerPoint COM 实测（D-08） |

**Phase 3 交付（2026-11-17，4 个计划 / 4 个 wave）：**

| 事实 | 数值 |
|------|------|
| 拼接入口 | `slide.genXmlAnimation(elId, config｜config[])` → 整棵 `<p:timing>` 字符串；引擎只有「一次收全部」一个入口，不导出 append 构建器 |
| 触发树 | `planTriggerTree` 把 `click` / `meantime` / `auto` 规划成「组拥有者 + 嵌套子效果」；`meantime` / `auto` 只保留含 `presetID=` 的最内层行为 par，嵌进触发源中层 par 的 `<p:childTnLst>` |
| 编号 | `<p:cTn @id>` 由单个计数器分配（页内唯一）；`<p:grpId>` 页内唯一，`<p:bldLst>` 可缺省（形状级动画无 `<p:bldLst>` 时不校验一一对应），有 `<p:bldLst>` 时与 `<p:bldP>` 双向覆盖；`<p:spid>` = 对象下标 + 2 |
| 参数面 | `duration` 必填（报错带该模板默认时长）/ `delay` / `type` 容忍但不生效（族恒由 `presetClass` 决定）/ `easing` 只收数值型 `accel` 与 `decel` / `params` 面永久关闭（任何键都被拒，白名单为空）/ `fill` 定点覆写 |
| 阶段验证 | 53/57 must-haves verified；9 项须由真实 PowerPoint 确认（本机 COM 自动化不可用）⇒ 状态 `human_needed`，defer 到 Phase 5 |

**Phase 4 交付（2026-11-18，4 个计划 / 4 个 wave，验证 passed 32/32 must-haves）：**

| 事实 | 数值 |
|------|------|
| 公开入口 | `slide.addAnimation(elId, config): this`（链式、调用即验）；`genXmlAnimation` 保留并标 `@deprecated` |
| 写盘注入 | `<p:timing>` 由 `makeXmlSlide()` 写进 `slideX.xml`，位置在 `</p:clrMapOvr>` 之后；同页多次调用合并成同一棵 timing（SC1） |
| 方向落地 | 路线 A：方向已退役、折进实例键名（`entrance_fade_from_bottom` / `exit_zoom_out_right`）；两条旧写法 `config.direction` 与 `params` 都在渲染前被拒，绝不落到 XML 上 |
| 扩展参数 | `repeatCount` → `repeatCount="N*1000"`（效果级 cTn）；`autoReverse` → `autoRev="1"`；`accelerate` / `decelerate` → `accel` / `decel`（行为级 cBhvr 层）；`easing` 映射见 Key Decisions |
| 未知 `extensions` 字段 | 静默忽略、不抛错、不影响动画（PRM-04） |
| 代码量 | 13 文件 +3244 / −136（引擎 +1018、`slide.ts` +210、测试 +1840） |
| 未验证 | `repeatCount` 实际播放次数、`autoRev` 真实倒放、accel/decel 观感、方向变体视觉一致性、旧 `genXmlAnimation` 演示真机可播、WPS / Impress 兼容性 ⇒ 全部交 Phase 5 的 COM 实测 |

**Phase 5 交付（2026-11-20，8 个计划 / 8 个 wave，验证 passed 32/33 must-haves）：**

| 事实 | 数值 |
|------|------|
| 静态校验内核 | `src/animations/validate.ts`：七条规则（R1 cTn id 唯一 / R2 grpId↔bldLst 双向覆盖 / R3 spid 存在 / R4 nodeType 合法 / R5 首个效果非 afterEffect / R6 模板可查 / R7 效果数==行为段数），纯函数、零第三方依赖、永不抛错 |
| 写盘闸门 | `makeXmlSlide()` 内默认开启，唯一开关 `pptx.options.validateAnimations === false`；不通过即抛 `ERROR: write() error: 第 N 页动画静态校验失败（K 项）`；无 `<p:timing>` 的页输出逐字节不变 |
| 真实语料 | 42 页整页 XML + 42 份行为片段逐字节入库（84 份 / 468475 字节，`scripts/copy-real-samples.cjs` 可复跑）；42 页逐页 R1/R3/R4/R5 pass、R2/R6/R7 na，每页恰好 1 个效果 |
| COM 实测 | `scripts/com-verify.ps1` + `tests/com-animation.test.cjs`：真实 PowerPoint 15.0 打开并回读 `MainSequence`；页数 / 效果总数读共享基线模块（**108 页 / 111 效果**），triggerType 分布由产物 XML 与 COM 两侧统计比对（不写死数）；本轮断言总数见 `.planning/phases/05-powerpoint/05-VALIDATION.md`（首轮的「206 断言 / 122 页 / 134 效果」**已作废**） |
| 回归套件 | `tests/animation-regression.test.cjs`（库完整性 **103 条** / 三种触发结构 / 页内编号唯一性 + 非空洞反例）；`npm test` 17 个测试文件 / 0 失败 |
| 库内容错修正 | `emph:1:2` / `emph:7:2` 补 `grpId="__GRPID__"`（方向 A，模板侧）⇒ **103/103** 模板过默认闸门，整库 write 不抛错 |
| 机器不可验证 | 放映观感 / 行为级 autoRev 反向 / accel-decel 观感 / WPS-Impress 兼容性 4 项留人工 UAT；COM 的 demo deck 覆盖库内全部 **103** 个实例键（方向变体已折进实例键名，不再有「未覆盖」子集） |

**上游 JSON 契约**（**现行唯一权威：仓外 `E:\git\pptist-react`** —— `src/types/slides.ts` 的 `PPTAnimation` 接口、`doc/animation-names.json` 的 103 个规范键、`doc/ANIMATION_CATALOG.md` 的目录与命名规则）：`slides[].animations[]`，每项含 `id`（动画自身 id，库内忽略）/ `elId`（元素 id，直接赋给库内 `options.id`）/ `effect`（**规范动画键**，与库内 103 条实例键一一对应）/ `type`（`in`｜`out`｜`attention`｜`path`，库内不采信，族由 `presetClass` 决定）/ `duration`（毫秒，按库内口径 = 整条链的总长）/ `trigger`（`click`｜`meantime`｜`auto`）。**上游已删除 `extensions` / `direction` / `params` / `easing` / `delay`**；旧版契约副本 `animation-in-generated-json.md` 与面向使用者的 `在其他项目中使用本库（含动画）.md` 已于 2026-12-01 删除（内容已过期）。

**技术栈：** TypeScript 5.9 / Rollup 2 / Gulp 5 / ESLint 9（flat config），纯前端库，产物为 IIFE / CJS / ES / min / browser bundle 五种。

**代码库规模：** `src/` 约 20 个模块，XML 生成集中在 `src/gen-xml.ts`，对象定义在 `src/gen-objects.ts`。

**已知技术债：**
- 仓库此前**没有任何测试套件**，v1.0 补入首个回归测试（`tests/custom-id.test.cjs`）与 `npm test` 脚本
- `gulp build min cjs es bundle` 作为独立 CLI 参数会**并发执行**，导致 `cjs`/`es`/`bundle` 拷到上一版 `src/bld`（"构建成功"却发陈旧产物）—— 必须用 `gulp --series` 或 `yarn ship`
- `rollup-plugin-typescript2` 的诊断缓存按**文件自身内容**哈希，依赖变更不会让依赖方失效 → 已用 `clean: true` 关闭缓存

**用户反馈主题：** 后端需要用语义化 ID 定位元素做动画；发现自定义 ID 未生效后追查出的更深问题是"生成的文件根本打不开"。

---

## Constraints

- `<p:cNvPr id>` 受 ECMA-376 `ST_DrawingElementId` 约束必须为数字 —— 非数字值会让 PowerPoint 拒绝打开文件（实测，PowerPoint 15.0）
- `<p:cNvPr @title>` 是 `xsd:string`，可安全承载任意用户字符串（需 `encodeXmlEntities()` 转义）
- 媒体对象的 `<p:cNvPr id>` 必须等于预览图的 `rId`，不可改动
- 保持向后兼容：未使用自定义 ID 的 deck 生成的 XML 必须与改动前逐字节一致
- **`<p:cTn @id>` 在同一 `<p:timing>` 内全局唯一** —— 必须由统一计数器分配，不能各效果独立从 1 开始
- **`<p:grpId>` 在同一幻灯片内唯一；`<p:bldLst>` 可缺省（形状级动画无 `<p:bldLst>` 时不校验一一对应），有 `<p:bldLst>` 时与 `<p:bldP>` 双向覆盖**
- **`<p:spTgt @spid>` 必须匹配真实存在的 `<p:cNvPr id>`**
- **`withEffect` / `afterEffect` 不是顶层 `<p:par>`**，而是嵌进上一个效果的中层 `childTnLst` —— 结构与 `clickEffect` 不同
- 公式引用必须带 `#` 前缀（`#ppt_x`），否则不是合法 OOXML
- 内层 `<p:cTn>` 的 `<p:iterate type="lt">` 是文本逐字动画设置，必须保留

---

## 相关资源

- [ECMA-376 Part 1 Section 19.7.2](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) — Animation Timing
- 动画拆解说明：`xml拆解说明.md`（占位符化规则、约束检查清单）
- 动画样本：`动画示例.xml`（82 条真实 PowerPoint 产物）
- 上游 JSON 契约（现行）：`E:\git\pptist-react` —— `src/types/slides.ts` / `doc/animation-names.json` / `doc/ANIMATION_CATALOG.md`
- 动画参数与效果目录（权威来源）：`E:\test\ppt\analysis\传入参数说明文档\animation-format.md`（**117 个效果** —— 外部文档口径、不作回归基准；方向与参数规则、校验清单）
- v1.0 需求与交付范围：`.planning/REQUIREMENTS.md`（归档后为 `milestones/v1.0-REQUIREMENTS.md`）
- 调试知识库：`.planning/debug/knowledge-base.md`

---

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---

*Last updated: 2026-12-03 after Phase 5 阶段 UAT 通过（`/gsd-verify-work 05` 69/69 —— 6 条人工项全部由人签核 + 62 条 coverage 行自动覆盖 + 1 条冷启动冒烟；验证报告由 `human_needed` 规范化为 `passed`，机器面全部实跑复核：17 文件 / 0 失败、COM 186 与 `--full` 192 条断言 / 0 失败、`gen:animations:check` 与 `tsc --noEmit` 退出码 0）—— 上一版：2026-12-03 after Phase 5 第二轮「四份活规划文档基线刷新」（库容刷成 103 条模板 / 103 个实例键 / 104 页语料，demo 基线刷成 108 页 / 111 效果，117 保留为外部文档口径并标注不作回归基准，首轮 168 / 122 / 134 逐条标注已作废）—— 上一版：2026-12-02 after Phase 4「幻灯片动画 API、写盘注入与扩展参数」（UAT 28/28 通过、阶段验证翻为 passed）—— `config.type` 退役为容忍标签、上游六字段数组原样可用、写盘期 `extensions.effectOptions.direction` 读取路径整条拆除；上一版：2026-11-26 after Phase 2 缺口闭合（`--gaps-only`）—— 语料同源闸门（02-06）与 hasGrpId 真值源（02-05）落地、复验 passed 22/22 must-haves；再上一版：2026-11-20 after Phase 5「静态校验、PowerPoint 实测与回归测试」（写盘前静态校验闸门 + 真实 PowerPoint COM 实测 + 回归套件，验证 passed 32/33 must-haves）*
