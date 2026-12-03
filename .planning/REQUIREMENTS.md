# Requirements: PptxGenJS 动画支持

**Defined:** 2026-11-04
**Milestone:** v1.1 库内动画支持
**Core Value:** 让用户用配置描述动画，库直接产出能放映的 `<p:timing>`。

## v1 Requirements

需求面向本库使用者（在前端 / Node 端调用 PptxGenJS 生成带动画的演示文稿的开发者）与上游 JSON 驱动链路（效果名以 `E:\test\ppt\analysis\传入参数说明文档` 的 117 个为准）。

> **口径说明（2026-12-03，Phase 5 第二轮刷新）——** **117** 是外部权威文档 `animation-format.md` 的**效果名数**，**不作回归基准**（D5-02）；回归基准是库内的 **103 个实例键 / 103 条模板**（entr 56 / emph 22 / exit 24 / path 1，来自 104 页真实 WPS/Office 语料）。旧口径「库内模板总数 168 条」**已作废**（2026-11 语料重建，见 `phases/02-animation-template-library/02-CONTEXT.md`）。

### TPL 模板库

- [x] **TPL-01**: 开发者能从 `动画示例.xml` 拆解出 81 条占位符化效果模板（样本共 82 个容器，其中 `entr:24:0` 的那条 `<p:anim>` 的 `<p:attrName/>` 为空、不指名任何可动画属性，按产物断言 ⑤-b 不入库），按 presetClass 分文件落地到 `src/animations/`
- [x] **TPL-02**: 模板库覆盖传入参数说明文档的全部 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1；**117 是外部文档口径、不作回归基准**）所需的模板：命中样本的 81 条直接引用，缺样本的由同族入场模板派生或新写 —— 另需 87 条新写模板（退场 42 / 入场方向变体 30 / fx 7 / 强调 7 / 路径 1）；**现行库内模板总数 103 条**（entr 56 / emph 22 / exit 24 / path 1，来自 104 页真实 WPS/Office 语料，口径见 `phases/02-animation-template-library/02-CONTEXT.md`；首轮的「168 条」与「87 条新写」是**历史口径，已作废**）
- [x] **TPL-03**: 入库模板由生成脚本产出并通过产物断言 —— 公式引用带 `#` 前缀、命名空间前缀统一 `p:`（无内联 `xmlns:p`）、`nodeType` 与 `spid` 参数化、三层 par 骨架完整、标签闭合
- [x] **TPL-04**: 退场模板（对应传入目录的 46 个退场效果）通过特征校验（`presetClass="exit"` 且满足 *visibility→hidden* ∣ *transition="out"* ∣ *反向运动* 之一），校验不通过则从同族入场模板派生，派生结果同样受该校验约束
- [x] **TPL-05**: 库提供传入参数说明文档的 117 个效果名 → presetKey 的映射表，同时接受 PowerPoint presetKey 直通（`entr:10:0`）—— **117 是外部文档口径、不作回归基准**；现行回归基准是库内 **103 个实例键**全部可查（口径见 `phases/02-animation-template-library/02-CONTEXT.md`）
- [x] **TPL-06**: 映射表覆盖不到的效果名，生成时抛出明确错误并列出可用名（不降级、不静默跳过）

> **阶段边界（02-06 备注）：** D-21 的九条校验清单里，由本阶段 `resolveEffect` 承担的是五项 —— effect 存在性与大小写、type 与家族一致、`params` 键来自传入文档 §6 且值为字符串、方向只写一种、退场与路径默认 hold。`elId` 真实存在、`id` 页内唯一、`duration ≥ 1`、`delay ≥ 0`、`trigger` / `easing` / `fill` 取值合法这五项不出现在 Phase 2 的接口面上，属 Phase 3（拼接与编号）与 Phase 4（`slide.addAnimation`）的校验责任。TPL-06（生成期对未覆盖效果名报错）也归 Phase 3；本阶段负责的是库级 `resolveEffect` 的「查不到即抛错并列出可用名」。

### GEN 生成与注入

- [x] **GEN-01**: 开发者可调用 `genXmlAnimation(elementId, config)`，`config` 支持单个对象或数组，返回拼接后的 XML 字符串
- [x] **GEN-02**: `elementId` 为 v1.0 的字符串自定义 ID，库内按幻灯片对象列表解析为数字 `spid`；解析不到时报错
- [x] **GEN-03**: 开发者可调用 `slide.addAnimation(elementId, config)`，写盘时 `<p:timing>` 被写入对应 `slideX.xml`
- [x] **GEN-04**: `<p:timing>` 内所有 `cTn@id` 由统一计数器分配，全局唯一
- [x] **GEN-05**: `grpId` 在同一幻灯片内唯一，并与 `<p:bldLst>` 的 `<p:bldP>` 一一对应

### TRG 触发与时序

- [x] **TRG-01**: 支持 `click` / `meantime` / `auto` 三种触发，分别映射 `clickEffect` / `withEffect` / `afterEffect`
- [x] **TRG-02**: with/after 效果按 OOXML 规范嵌入上一个效果的中层 `childTnLst`，不作为顶层 `p:par`
- [x] **TRG-03**: 每页第一个效果不得为 `afterEffect`（必须有触发源），违反时报错

### PRM 参数与扩展

- [x] **PRM-01**: 支持 `duration`（毫秒）/ `delay` / `trigger` / `type` / `easing`（数值型 `accel` / `decel`）/ `fill`
- [x] **PRM-02**: 支持方向 —— 方向折进**效果名本身**（实例键，如 `entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`）；不再有独立的 `direction` 字段，也不再有 `params` 方向变量面（传 `direction` 或任何 `params` 键一律抛错，见 D3-38 / D3-39）
- [x] **PRM-03**: 支持 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`
- [x] **PRM-04**: 未识别的 `extensions` 字段被忽略，不报错（上游 `pptist-react` 已删除该字段；扩展参数读顶层 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`，`extensions.*` 保留兼容读取）

### VLD 校验与验证

- [x] **VLD-01**: 拼接结果经静态校验（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配）
- [x] **VLD-02**: 生成的 `.pptx` 经 PowerPoint COM 实测可打开，且 `Slide.TimeLine.MainSequence` 效果数量与配置一致
- [x] **VLD-03**: 回归测试纳入 `npm test`，覆盖**模板库完整性（103 条模板 / 103 个实例键全部可查）**、三种触发方式的拼接结构、编号唯一性 —— 判定标准**不放宽**：少一条模板 / 触发结构写错 / 编号出现重复，`npm test` 必须失败

## v2 Requirements

延后到后续版本，本次路线图不含。

### 音效与切换

- **AUDI-01**: 支持动画音效（`extensions.sound`）—— 需 `<p:audio>` 与 `ppt/media` 资源及关系
- **TRAN-01**: 支持页面切换（`turningMode` 12 种）—— 属 `<p:transition>` 链路

### 扩展效果族

- **PATH-01**: 支持完整的运动路径效果族（v1.1 只实现传入目录要求的 `fxMotionPathLine`）
- **PARA-01**: 支持文本段落级动画
- **TBLM-01**: 支持表格与媒体元素动画（前提：二者具备可定位的自定义 ID）
- **CUST-01**: 支持颜色 / 字体类强调效果

## Out of Scope

| Feature | Reason |
|---------|--------|
| 颜色 / 字体类强调 | 传入参数说明文档的 117 个效果无一映射到此类，该动画模型不含改色改字体（外部文档口径） |
| 运行时可交互触发（`trigger_shape`） | 需形状间引用关系，超出"生成侧"范围 |
| 动画反向导出（从 pptx 读回动画配置） | 本里程碑只做配置 → XML 的正向链路 |
| 表格 / 媒体 `@id` 方案重构 | 既有问题，与动画实现无关 |
| 声音 / 视频同步动画 | 需媒体时间轴对齐，随媒体元素动画一起延后 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 2 | Complete |
| TPL-02 | Phase 2 | Complete |
| TPL-03 | Phase 2 | Complete |
| TPL-04 | Phase 2 | Complete |
| TPL-05 | Phase 2 | Complete |
| TPL-06 | Phase 3 | Complete |
| GEN-01 | Phase 3 | Complete |
| GEN-02 | Phase 3 | Complete |
| GEN-04 | Phase 3 | Complete |
| GEN-05 | Phase 3 | Complete |
| TRG-01 | Phase 3 | Complete |
| TRG-02 | Phase 3 | Complete |
| TRG-03 | Phase 3 | Complete |
| PRM-01 | Phase 3 | Complete |
| GEN-03 | Phase 4 | Complete |
| PRM-02 | Phase 4 | Complete |
| PRM-03 | Phase 4 | Complete |
| PRM-04 | Phase 4 | Complete |
| VLD-01 | Phase 5 | Complete |
| VLD-02 | Phase 5 | Complete |
| VLD-03 | Phase 5 | Complete |

**Coverage:**
- v1 requirements: 21 total（TPL×6 + GEN×5 + TRG×3 + PRM×4 + VLD×3）
- Mapped to phases: 21
- Unmapped: 0 ✓
- 每条需求只归属一个阶段；TRG-03 的报错落在 Phase 3（拼接时即刻拒绝），VLD-01 的静态清单再次核对同一条规则，属纵深防御，不重复计需求

**Phase 结构：** Phase 2 模板与命名 → Phase 3 拼接引擎与触发 → Phase 4 幻灯片 API 与写盘注入 → Phase 5 校验与实测

---
*Requirements defined: 2026-11-04*
*Last updated: 2026-11-04 after v1.1 roadmap created（Phase 2-5 映射，21/21 覆盖）；2026-11-16 动画来源口径修订（117 个效果名 / 82 条模板基线）；2026-12-03 Phase 5 第二轮口径修订（库容刷成 **103 条模板 / 103 个实例键**、117 保留为外部文档口径并标注不作回归基准、首轮「168 条」标注已作废；依据 `phases/05-powerpoint/05-13-PLAN.md` 与 `05-VALIDATION.md`）*
