# Phase 5: 静态校验、PowerPoint 实测与回归测试 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-19
**Phase:** 5-静态校验、PowerPoint 实测与回归测试
**Areas discussed:** 静态校验的形态与落点, COM 实测的入口与门禁位置, COM 验收的断言深度, Phase 3/4 遗留口径回写与收口

---

## 领域选择（present_gray_areas）

四个候选灰区**全部被选中**（multiSelect 全选），因此四个领域都逐一讨论：

| 候选灰区 | 是否讨论 |
|---|---|
| 静态校验的形态与落点 | ✓ |
| COM 实测的入口与门禁位置 | ✓ |
| COM 验收的断言深度 | ✓ |
| Phase 3/4 遗留口径回写与收口 | ✓ |

讨论期间用户在每个领域都连续选择「More questions」深挖（领域 1 共 5 轮、领域 2 共 11 轮），并在领域 1 的收尾润色项上统一回答「**按推荐**」——剩余润色问题一律取推荐项，不再逐个追问。领域 2 与领域 3/4 的 completion check 选择「**Next area**」。

---

## 静态校验的形态与落点

| 选项 | 说明 | 选定 |
|---|---|---|
| 校验器对外形态 | 纯函数 `src/animations/validate.ts` 导出 `validateAnimationTiming()`，`slide.validateAnimations()` 薄封装 | ✓ |
| 校验器对外形态（备选） | 仅 `slide.validateAnimations()` 方法；或独立脚本 | |
| 失败语义 | 返回结构化清单 + 写盘闸门处按 `ERROR: <api>() error: …` 抛错 | ✓ |
| 失败语义（备选） | 校验器直接抛错；或只警告不阻断 | |
| 闸门落点 | `makeXmlSlide()` 拼完该页之后立即校验 | ✓ |
| 闸门落点（备选） | 生成整册后统一校验；或在 `addAnimation()` 调用时校验 | |
| 清单形状 | 6 条基线规则平铺 + 逐条违规项 + `na` 三态 | ✓ |
| 清单形状（备选） | 规则可自定义筛选；strict / 宽松双档 | |
| grpId↔bldLst 口径 | 双向覆盖、数量不强制相等、无 bldLst 判 N/A | ✓ |
| grpId↔bldLst 口径（备选） | 严格 1:1（会把真实导出误判为违规） | |
| 规则 6 对齐口径 | 只校验本页声明的效果；无配置上下文判 N/A | ✓ |
| 规则 6 对齐口径（备选） | 校验全部外来效果（真实样本 19/41 三元组查不到 → 误伤） | |
| 真实样本自检 | 42 页整页 XML 原样拷入 `tests/fixtures/real-samples/` 并要求全绿 | ✓ |
| 真实样本自检（备选） | 不引语料，只测本仓生成物 | |
| XML 解析手段 | 自写轻量扫描器，零运行时依赖 | ✓ |
| XML 解析手段（备选） | 引入 XML 解析库 | |
| 模板本体违规处置 | Phase 5 内走 scripts/ 唯一真相源修模板 + `gen:animations:check` | ✓ |
| 模板本体违规处置（备选） | 只报告不改模板（闸门无法真正全绿） | |
| 闸门开关 | pptx 选项 `pptx.options.validateAnimations = false` | ✓ |
| 闸门开关（备选） | 环境变量；或不做开关 | |

**User's choice:** 纯函数 + 薄封装；返回清单 + 闸门抛错；闸门落 `makeXmlSlide()`；固定 6 条基线规则；真实样本 42 页必须全绿。
**Notes:** 讨论中实测发现**真实导出语料是 42 行为 / 0 条 `<p:bldP>`**（并非早前承袭的「82 行为 / 80 条 bldP」），用户据此确认「双向覆盖 + 无 bldLst 判 N/A」口径，并同意回写 `PROJECT.md` 那条硬规则。

---

## COM 实测的入口与门禁位置

| 选项 | 说明 | 选定 |
|---|---|---|
| 入口与门禁位置 | 两者都要：`npm test` 跑 COM 子集 + 独立 `npm run test:com` 跑全量 | ✓ |
| 入口与门禁位置（备选） | 只并入 `npm test`；或只做独立命令 | |
| harness 形态 | PowerShell `scripts/com-verify.ps1` + npm script（`powershell.exe` 5.1） | ✓ |
| 环境不可用 | 自动探测 → 跳过 + 打印安装指引；可用环境变量强制必须跑 | ✓ |
| 语料 | 小 deck fixture（~14 页）+ 122 页全量 demo，两套都要 | ✓ |
| 断言深度 | 数量一致 + 逐条采集 trigger/EffectType/Timing | ✓ |
| 放映 | 不放映，只解析 `Slide.TimeLine.MainSequence` | ✓ |
| 放映（备选） | `SlideShowSettings.Run()` + `View.Next()` + 截图（需交互桌面、易挂起） | |
| 编排 | 新增 `tests/com-animation.test.cjs`，`tests/run-all.cjs` 机制不动 | ✓ |
| 输出形态 | stdout 纯 JSON，诊断走 stderr，需要时 `--report` 落盘 | ✓ |
| 期望值来源 | 生成脚本同源产出 expected manifest，不存基线快照 | ✓ |
| fixture 存放 | 脚本 + `expected.json` 入库 `tests/fixtures/com/`，.pptx 落临时目录即删 | ✓ |
| 前置条件 | 静态校验全绿才开 PowerPoint（fail fast） | ✓ |
| 负向用例 | 造 spid 指向不存在形状的坏 deck，放 `npm test` COM 子集每轮跑 | ✓ |
| CI | 不做（标准 runner 无 Office） | ✓ |
| 防挂死 | spawnSync 超时（fixture 120s / 全量 600s）+ 杀残留 POWERPNT.EXE | ✓ |

**User's choice:** 两者都要的入口；不放映；结构化 JSON 输出；期望值来自同源 manifest；负向用例每轮跑。
**Notes:** 本会话实测确认本机 COM **可用**（PowerPoint 15.0，`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`），Phase 3 期间 KB 记录的「本机 COM 不可用」已过期。

---

## COM 验收的断言深度

| 选项 | 说明 | 选定 |
|---|---|---|
| 通过判定 | 数量相等 + 逐条属性全等 | ✓ |
| 通过判定（备选） | 只比数量（条数对但触发类型错就抓不到） | |
| 配对方式 | 按顺序一一对应（`MainSequence[i]` ↔ 第 i 条效果） | ✓ |
| EffectType 粒度 | 只做四族粗分类 + 记录原始枚举值 | ✓ |
| EffectType 粒度（备选） | 维护完整 presetID→msoAnimEffect 映射表 | |
| 比对字段 | Duration / delay / repeat / autoRev / accel / decel 共 6 项 | ✓ |
| 容差 | 时长类 ±0.05s；计数与标志精确相等 | ✓ |
| Duration 期望值 | 「链总时长」口径 = 最内层 cTn delay + 该段 duration | ✓ |
| Duration 期望值（备选） | 修模板时间模型让 duration 缩放整条链（本阶段不修） | |
| autoRev | 不做 COM 断言（COM 读不到）→ XML 静态断言 + 人工 UAT | ✓ |
| autoRev（备选） | 强行用 COM 断言（实测恒为 0，必然误报） | |
| 区间表位置 | 放 COM harness 侧，不进库代码、不进 expected.json | ✓ |
| 产出物 | 默认只输出差异 + 非零退出码 | ✓ |

**User's choice:** 数量 + 逐条属性全等；四族粗分类；链总时长口径；autoRev 转静态断言。
**Notes:** 实测得到关键事实：COM `Timing.Accelerate/Decelerate` 为 0–1 浮点（XML 千分比 ÷ 100000）、`Timing.AutoReverse` 读不到行为级 cTn 的 autoRev、`Timing.Delay` 读不出、`TriggerDelayTime` 恒 0；demo 实测 **122 页 / 134 效果 / triggerType 1:123、2:11、3:0** —— 旧的「121 页 / 132 效果」作废。

---

## Phase 3/4 遗留口径回写与收口

| 选项 | 说明 | 选定 |
|---|---|---|
| 旧口径处理 | 03/04 的 CONTEXT/VERIFICATION 加「已由 Phase 5 COM 实测修订」标注 | ✓ |
| 旧口径处理（备选） | 直接改写旧决策；或完全不改历史文件 | |
| PROJECT.md | 只改被推翻的那条（grpId/bldLst），其余硬规则不动 | ✓ |
| PROJECT.md（备选） | 全部重写或新增小节 | |
| 退场模板 `fill` 本体 | Phase 5 内改为 `hold`（走 `scripts/derive-templates.cjs`），保留渲染期兜底 | ✓ |
| 退场模板 `fill` 本体（备选） | 保留 `remove`，只靠渲染期覆写 | |
| `duration` 不缩放整链 | 只登记为已知缺陷 + 待办，本阶段不修 | ✓ |
| `duration` 不缩放整链（备选） | 本阶段重构模板时间模型 | |
| Phase 3 验证状态 | 机器化项刷新为 passed/verified，剩余标注留 UAT，并给 Phase 3 打勾 | ✓ |
| Phase 4 验证状态 | 同样处理（机器化项刷新、观感与兼容性留 UAT） | ✓ |

**User's choice:** 回写并标注（保留历史脉络）；只改被推翻的那条硬规则；模板本体改 hold；duration 缺陷登记不修。
**Notes:** 关键被推翻的口径 = combo 的 grpId 粒度（真实 PowerPoint 是**每个 combo 段一个 grpId + 每段一条 `<p:bldP>`**，而非「两段共用一个 grpId + 一条 bldP」）。

---

## Claude's Discretion

用户对以下内容明确交由 Claude 决定：函数与文件的具体命名、JSON 字段命名、PowerShell 脚本内部结构、测试用例的组织方式与断言写法、fixHint 文案措辞、规则常量表的内部排布、校验清单在验证文档中的呈现细节。领域 1 收尾时的 4 个润色问题用户统一回答「按推荐」。

## Deferred Ideas

- 模板时间模型缺陷：`duration` 不缩放整条链 —— 登记为已知缺陷，后续重构。
- autoRev 写到效果级 cTn（以便 COM 读得到）。
- RepeatCount 的 COM 读值口径（N vs N*1000）—— 先实测再定。
- 库覆盖缺口 (path,63) / (emph,35) / (exit,23) 三组补齐。
- WPS / Impress 第三方播放器兼容性 —— 留人工 UAT。
- 放映级（人工观感）自动验收 —— 只留人工。
- `strict` 档校验、规则集对外暴露、`interactiveSeq` 校验、校验报告落盘 —— 均不做。
