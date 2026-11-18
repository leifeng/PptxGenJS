# Phase 4: 幻灯片动画 API、写盘注入与扩展参数 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-18
**Phase:** 4-幻灯片动画 API、写盘注入与扩展参数
**Areas discussed:** A API 形态与合并语义, B 写盘注入与旧 API 去留, C 方向落地（PRM-02）, D 扩展参数与 easing/params 渲染

---

## A API 形态与合并语义

| Option | Description | Selected |
|--------|-------------|----------|
| addAnimation(elId, config): this | 与 addShape/addText 一致；config 接受单条或数组 | ✓ |
| addAnimation(elId, config): void | 不返回 this；与本库其它 slide 方法风格不一致 | |
| addAnimation({elId, ...config}): this | elId 塞进配置对象 | |
| 整页汇成一条序列，跨调用可依附 | 写盘时汇总本页全部配置；meantime/auto 可挂到前一个效果 | ✓ |
| 只同一次调用内可依附 | 触发树严格限定在单次调用的数组内（D3-11 现行口径） | |
| 整页汇总但跨调用只允许 click | 跨调用时 trigger 非 click 就报错 | |
| 保留并标 @deprecated | genXmlAnimation 继续能用，内部改成收集配置 → 统一渲染 | ✓ |
| 两者都是公开 API | genXmlAnimation 立即出 XML，addAnimation 收集后写盘注入 | |
| 移除 genXmlAnimation | 只留一个入口，demos/tests 全改写 | |
| 调用即验（除 elId），写盘时解析元素 | 效果名/参数/时长当场验；elId → spid 推迟到写盘 | ✓ |
| 全部推到写盘时校验 | addAnimation 只存配置 | |
| 调用时全验（含 elId） | elId 必须已存在 | |

**User's choice:** `addAnimation(elId, config): this`；整页汇成一条序列、跨调用可依附；`genXmlAnimation` 保留并标 `@deprecated`；调用即验、elId 解析推迟到写盘。

**Notes:** 允许 `addAnimation` 的 `config` 数组里每条自带 `elId`（按条取 elId，缺省用参数 elId），以便上游 JSON 整段传入；写盘时 elId 找不到元素 → 抛错，不静默丢弃。

---

## B 写盘注入与旧 API 去留

| Option | Description | Selected |
|--------|-------------|----------|
| makeXmlSlide() 里拼 | 在 `src/gen-xml.ts:1937` 的 `</p:sld>` 前拼 `<p:timing>` | ✓ |
| 写盘后用 jszip 二次注入 | 沿用 demos/node/demo_animation.js 的做法 | |
| gen-xml 出片段，pptxgen.ts 拼 | 改 makeXmlSlide 的返回契约 | |
| 复用同一份收集配置 | genXmlAnimation 把 config 加入收集区并返回当前整页 timing XML | ✓ |
| 独立渲染，不进收集区 | 保持现在行为，两套并存 | |
| 只渲染已收集的配置 | 不再接受 config 参数，纯预览 | |
| 写盘时抛错 | elId 找不到 → `ERROR: addAnimation() error: …` | ✓ |
| 跳过该动画 + 警告 | 文件照常产出，坏动画丢弃 | |
| 回到调用时全验 | 推翻 A 区 D-05 | |
| 按条取 elId，缺省用参数 elId | 数组里每条可带自己的 elId | ✓ |
| 整组共用参数 elId，带了就报错 | 语义最窄 | |
| 不接受数组，只接单条 | 多个效果靠多次调用 | |

**User's choice:** 在 `makeXmlSlide()` 里拼；`genXmlAnimation` 复用同一份收集配置；写盘时找不到元素直接抛错；数组按条取 elId。

**Notes:** 成功标准 5（未调用 `addAnimation` 的页逐字节不变）由「没配置就一个字节都不拼」保证，需回归测试逐字节比对。

---

## C 方向落地（PRM-02）

| Option | Description | Selected |
|--------|-------------|----------|
| `config.direction` 顶层 + 兼容 `extensions.effectOptions.direction` | 顶层优先；引擎当前完全没读 `direction`，需接线到 `resolveEffect` | ✓（Claude 代定） |
| 写法 B 三档落地 | ①换 presetKey（wipe up→`entr:12:4`、right→`entr:29:0`）②`fxMotionPathLine` 改 motion 目标偏移 ③无对应模板则 warning | ✓（Claude 代定） |
| 幅度类参数只校验不落地 | `--ppt-slat` / `--ppt-inset` / `--ppt-scale` / `--ppt-peek` / `--ppt-strip` / `--ppt-dissolve-levels` 等不改模板体 | ✓（Claude 代定） |

**User's choice:** 交互界面在提出本区问题时卡住，改由 Claude 按推荐项定稿（C 区 4 个问题未逐题确认）。

**Notes:** 依据：样本 `动画示例.xml` 里方向变体的真实落位（wipe down=22/entr/4、wipe up=12/entr/4、wipe right=29/entr/0）；`entr:12:4` 与 `entr:29:0` 模板已存在但未挂效果名。幅度类参数落地要动模板体，会威胁「逐字节可还原」不变量。

---

## D 扩展参数与 easing/params 渲染

| Option | Description | Selected |
|--------|-------------|----------|
| 顶层优先 + `extensions.*` 兜底 | 两个位置都收 | ✓（Claude 代定） |
| OOXML 映射 | `repeatCount`→`<p:cTn repeatCount>`、`autoReverse`→`autoRev="1"`、`accelerate`→`accel`、`decelerate`→`decel`，落在最内层行为 par 的 cTn | ✓（Claude 代定） |
| easing → accel/decel | linear 不写；easeIn→accel=50000；easeOut→decel=50000；easeInOut→accel+decel=25000；swing→decel=30000 | ✓（Claude 代定） |
| 未知 extensions 字段静默忽略 | 不抛错、不记 warning | ✓（Claude 代定） |

**User's choice:** 交互界面卡住，改由 Claude 按推荐项定稿（D 区 4 个问题未逐题确认）。

**Notes:** D3-15 写的「easing/params 写 inline style」在本阶段改写为「写 accel/decel」——OOXML 没有 CSS inline style 概念，这一改写需在计划阶段写进决策记录。

---

## Claude's Discretion

- 动画 `id` 不做页内唯一性校验，只容忍并忽略（记入 Deferred Ideas）。
- D-11 的「方向 → presetKey」具体映射表在计划阶段按模板库实际形态核对后定稿。
- 错误文案沿用 `ERROR: <api>() error: <原因>` 契约，`addAnimation` 用 `ERROR: addAnimation() error: …`。

## Deferred Ideas

- 动画 `id` 页内唯一性校验（文档 §8 第④项）。
- 幅度类参数落到行为树数值（需给模板加数值占位符）。
- fx 家族缺失方向变体的模板补充。
- 音效 `sound`、页面切换 `turningMode`、文本段落级动画、表格/媒体元素动画、`trigger_shape`（PROJECT.md Out of Scope）。
