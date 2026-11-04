# Project Retrospective

*A living document updated after each milestone. Lessons feed forward into future planning.*

## Milestone: v1.0 — 自定义 ID 支持

**Shipped:** 2026-11-04
**Phases:** 1 | **Plans:** 1 | **Sessions:** 2（实施 2026-06-11 · 修复与复验 2026-11-04）

### What Was Built

- 形状 / 文本 / 图片 / 图表 / 幻灯片五类对象的自定义字符串 ID，输出为 `<p:cNvPr title="...">`（`<p:cNvPr @id>` 恒为数字）
- 修正了一处自 2026-06-11 起就在产出**打不开的文件**的缺陷（自定义 ID 原写入 `<p:cNvPr @id>`，PowerPoint 拒绝打开整个文件）
- 仓库首个回归测试套件 `tests/custom-id.test.cjs`（`npm test`，20 项断言，经非空洞验证）
- 用真实 PowerPoint 15.0 COM 自动化建立的产物可打开性验证手段与对照实验方法

### What Worked

- **对照实验方法**：同目录、同构建产物、只改一个变量（ID 取值），三份 deck 分别 OK / OK / E_FAIL —— 一次就把"是不是 COM 环境坏了"和"是不是文件坏了"彻底分开
- **差分回归**：未使用自定义 ID 时，修复前后 XML 逐字节相同 —— 比"测试全绿"强得多，能直接排除回归
- **非空洞测试**：让回归测试对修复前的构建跑一遍，确认它确实会失败（9 项）—— 否则无法区分"锁住了"和"什么都没测"
- **范围缩减**：把 5 个阶段砍到 1 个，让"库只提供锚点、动画交给后端"这个边界从一开始就清晰

### What Was Inefficient

- **产物有效性从未被验证过**：`01-VERIFICATION.md` 只断言 XML 属性"在场"，`01-UAT.md` 5 项全绿，`01-VALIDATION.md` 甚至白纸黑字列出了 "PPTX file opens in PowerPoint" 这项手工验证 —— 但那份文档始终是 `status: draft`、4 项任务全 ⬜ pending、签字栏从未填写，**从未执行**
- **已知风险被"接受"而非"闭环"**：`01-SECURITY.md` 明确识别出 `<p:cNvPr @id>` 按 OOXML 必须是 `xsd:unsignedInt`，并建议"把校验交给 PowerPoint" —— 但 PowerPoint 的实际行为不是警告而是硬失败，没人去打开过一次文件
- **规划文档与实现脱节**：范围缩减只同步了 ROADMAP.md，REQUIREMENTS.md / PROJECT.md / STATE.md / HANDOFF.json 全部停留在缩减前的状态，里程碑差点把一份描述已取消 API 的需求文档归档
- **类型契约与运行时脱节**：`TextProps` / `TextPropsOptions` / `ImageProps` 都没声明 `id`，而 `addImageDefinition` 又逐字段重建 options —— 两处叠加导致"传了 id 却不报错、也不生效"

### Patterns Established

- **`<p:cNvPr @id>` 恒为数字，用户自定义字符串走 `@title`** —— 三处 emitter（文本 / 图片 / 图表）统一模式，每个 emitter 旁注明该规则
- **产物有效性是独立于类型检查与测试的一维验收条件** —— "编译通过"与"文件能被打开"是两件事
- **对比/差分优先于通过率** —— 与修复前构建逐字节比对，比"测试全绿"更能证明没有回归
- **回归测试必须对旧构建失败过** —— 否则无法证明它有约束力
- **文档在归档前必须与实现对齐** —— 里程碑存档是长期记录，错误结论留在里面会持续误导

### Key Lessons

1. **不要把合规性校验外包给消费方。** "PowerPoint 会告诉我们"在没有人真的去打开一次文件时，等于没有校验。
2. **验收标准要写"能做什么"，不是"有什么属性"。** "XML 里有这个属性"和"生成的文件能用"是两个层级，后者才是用户拿到的东西。
3. **已知风险只有两种归宿：闭环，或不要写下来。** 写了"已知并接受"却不安排验证动作，等于给缺陷发了通行证。
4. **执行状态要和文档一起维护。** 一份 `status: draft`、全 pending 的验证计划，比没有计划更危险 —— 它让人以为已经覆盖过了。
5. **范围缩减必须同步所有规划文档。** ROADMAP 更新了而 REQUIREMENTS 没更新，会在归档时把一份废弃的需求永久封存。
6. **一个字段是否被"支持"取决于全链路**：类型声明 → 运行时透传 → XML 落点 → 目标应用能接受。任一环断了就是"传了但不生效"。

### Cost Observations

- Model mix: 以 sonnet 为主（`executor_model: sonnet`），规划/验证阶段用 opus
- Sessions: 2 段（2026-06-11 实施约 10 分钟；2026-11-04 调试 + 修复 + 复验 + 归档）
- Notable: **实施只花约 10 分钟，缺陷存活了 146 天** —— 成本几乎全在"验证维度缺失"上，而不是编码本身
- Notable: 修复阶段的成本大头是**用真实 PowerPoint 做对照实验**，而不是写代码

---

## Cross-Milestone Trends

### Process Evolution

| Milestone | Sessions | Phases | Key Change |
|-----------|----------|--------|------------|
| v1.0 | 2 | 1 | 引入"产物可打开性"验证维度与首个回归测试套件；归档前强制对齐规划文档与实现 |

### Cumulative Quality

| Milestone | Tests | Coverage | Zero-Dep Additions |
|-----------|-------|----------|-------------------|
| v1.0 | 20 断言（1 个文件） | 未知（无覆盖率工具） | 1（`tests/custom-id.test.cjs`，plain node，零新依赖） |

### Top Lessons (Verified Across Milestones)

1. 产物可用性必须被实际验证，不能从类型检查或编译通过推导
2. 已记录的风险若不安排闭环动作，就等于缺陷的许可证
3. 规划文档必须与实现同步 —— 归档会把它们变成长期记录
