# Requirements: PptxGenJS 动画支持

**Defined:** 2026-11-04
**Milestone:** v1.1 库内动画支持
**Core Value:** 让用户用配置描述动画，库直接产出能放映的 `<p:timing>`。

## v1 Requirements

需求面向本库使用者（在前端 / Node 端调用 PptxGenJS 生成带动画的演示文稿的开发者）与上游 JSON 驱动链路。

### TPL 模板库

- [ ] **TPL-01**: 开发者能从 `动画示例.xml` 拆解出 82 条占位符化效果模板，按 presetClass 分文件落地到 `src/animations/`
- [ ] **TPL-02**: 模板库覆盖样本缺失的 29 个 presetKey（10 个入场 + 19 个退场；实测口径见 `02-CONTEXT.md` D-06），补齐来源为 `ppt-master` 注册表
- [ ] **TPL-03**: 注册表来源的模板经修复后才可使用 —— 公式引用补 `#` 前缀、`ns0:` 归一化为 `p:`、`nodeType` 与 `spid` 参数化
- [ ] **TPL-04**: 退场模板通过特征校验（`presetClass="exit"` 且满足 *visibility→hidden* ∣ *transition="out"* ∣ *反向运动* 之一），校验不通过则从同族入场模板派生
- [ ] **TPL-05**: 库提供 PPTist 92 个效果名 → presetKey 的映射表，同时接受 PowerPoint presetKey 直通（`entr:10:0`）
- [ ] **TPL-06**: 映射表覆盖不到的效果名，生成时抛出明确错误并列出可用名（不降级、不静默跳过）

### GEN 生成与注入

- [ ] **GEN-01**: 开发者可调用 `genXmlAnimation(elementId, config)`，`config` 支持单个对象或数组，返回拼接后的 XML 字符串
- [ ] **GEN-02**: `elementId` 为 v1.0 的字符串自定义 ID，库内按幻灯片对象列表解析为数字 `spid`；解析不到时报错
- [ ] **GEN-03**: 开发者可调用 `slide.addAnimation(elementId, config)`，写盘时 `<p:timing>` 被写入对应 `slideX.xml`
- [ ] **GEN-04**: `<p:timing>` 内所有 `cTn@id` 由统一计数器分配，全局唯一
- [ ] **GEN-05**: `grpId` 在同一幻灯片内唯一，并与 `<p:bldLst>` 的 `<p:bldP>` 一一对应

### TRG 触发与时序

- [ ] **TRG-01**: 支持 `click` / `meantime` / `auto` 三种触发，分别映射 `clickEffect` / `withEffect` / `afterEffect`
- [ ] **TRG-02**: with/after 效果按 OOXML 规范嵌入上一个效果的中层 `childTnLst`，不作为顶层 `p:par`
- [ ] **TRG-03**: 每页第一个效果不得为 `afterEffect`（必须有触发源），违反时报错

### PRM 参数与扩展

- [ ] **PRM-01**: 支持 `duration`（毫秒）/ `delay` / `trigger` / `type`
- [ ] **PRM-02**: 支持 `effectOptions.direction` 覆盖效果名内置方向
- [ ] **PRM-03**: 支持 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`
- [ ] **PRM-04**: 未识别的 `extensions` 字段被忽略，不报错

### VLD 校验与验证

- [ ] **VLD-01**: 拼接结果经静态校验（cTn id 唯一、grpId↔bldLst 对应、spid 存在、nodeType 合法、首个效果非 afterEffect、presetClass 与内部行为树匹配）
- [ ] **VLD-02**: 生成的 `.pptx` 经 PowerPoint COM 实测可打开，且 `Slide.TimeLine.MainSequence` 效果数量与配置一致
- [ ] **VLD-03**: 回归测试纳入 `npm test`，覆盖模板库完整性、三种触发方式的拼接结构、编号唯一性

## v2 Requirements

延后到后续版本，本次路线图不含。

### 音效与切换

- **AUDI-01**: 支持动画音效（`extensions.sound`）—— 需 `<p:audio>` 与 `ppt/media` 资源及关系
- **TRAN-01**: 支持页面切换（`turningMode` 12 种）—— 属 `<p:transition>` 链路

### 扩展效果族

- **PATH-01**: 支持运动路径效果（`path_*`，64 条）
- **PARA-01**: 支持文本段落级动画
- **TBLM-01**: 支持表格与媒体元素动画（前提：二者具备可定位的自定义 ID）
- **CUST-01**: 支持颜色 / 字体类强调效果（24 条）

## Out of Scope

| Feature | Reason |
|---------|--------|
| 颜色 / 字体类强调 | PPTist 侧 92 个效果无一映射到此类，PPTist 动画模型不含改色改字体 |
| 运行时可交互触发（`trigger_shape`） | 属 ppt-master 独有能力，需形状间引用关系，超出"生成侧"范围 |
| 动画反向导出（从 pptx 读回动画配置） | 本里程碑只做配置 → XML 的正向链路 |
| 表格 / 媒体 `@id` 方案重构 | 既有问题，与动画实现无关 |
| 声音 / 视频同步动画 | 需媒体时间轴对齐，随媒体元素动画一起延后 |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| TPL-01 | Phase 2 | Pending |
| TPL-02 | Phase 2 | Pending |
| TPL-03 | Phase 2 | Pending |
| TPL-04 | Phase 2 | Pending |
| TPL-05 | Phase 2 | Pending |
| TPL-06 | Phase 3 | Pending |
| GEN-01 | Phase 3 | Pending |
| GEN-02 | Phase 3 | Pending |
| GEN-04 | Phase 3 | Pending |
| GEN-05 | Phase 3 | Pending |
| TRG-01 | Phase 3 | Pending |
| TRG-02 | Phase 3 | Pending |
| TRG-03 | Phase 3 | Pending |
| PRM-01 | Phase 3 | Pending |
| GEN-03 | Phase 4 | Pending |
| PRM-02 | Phase 4 | Pending |
| PRM-03 | Phase 4 | Pending |
| PRM-04 | Phase 4 | Pending |
| VLD-01 | Phase 5 | Pending |
| VLD-02 | Phase 5 | Pending |
| VLD-03 | Phase 5 | Pending |

**Coverage:**
- v1 requirements: 21 total（TPL×6 + GEN×5 + TRG×3 + PRM×4 + VLD×3）
- Mapped to phases: 21
- Unmapped: 0 ✓
- 每条需求只归属一个阶段；TRG-03 的报错落在 Phase 3（拼接时即刻拒绝），VLD-01 的静态清单再次核对同一条规则，属纵深防御，不重复计需求

**Phase 结构：** Phase 2 模板与命名 → Phase 3 拼接引擎与触发 → Phase 4 幻灯片 API 与写盘注入 → Phase 5 校验与实测

---
*Requirements defined: 2026-11-04*
*Last updated: 2026-11-04 after v1.1 roadmap created（Phase 2-5 映射，21/21 覆盖）*
