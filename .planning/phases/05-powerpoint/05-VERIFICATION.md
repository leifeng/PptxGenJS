---
phase: 05-powerpoint
plan: 06
subsystem: testing
tags: [animation, validation, com, powerpoint, vld-01, vld-02, vld-03]

requires:
  - phase: 05-powerpoint
    provides: 静态校验器 R1–R7（05-01）、写盘闸门（05-02）、42 页真实语料（05-03）、PowerShell COM harness（05-04）、退场族 fill 极性修正与回归套件（05-05）
provides:
  - 需求 → 规则 → 测试 的可追溯矩阵（VLD-01 / VLD-02 / VLD-03）
  - COM 侧属性口径的实测结论（repeatCount / accel / decel / TriggerDelayTime / AutoReverse）
  - 阶段收口基线：122 页 / 134 效果 / triggerType 1:123、2:11、3:0
  - 03 / 04 阶段文档的回写结论（各增「Phase 5 实测修订」小节）
affects: [03-xml, 04-api, 05-powerpoint, verify-work, ship]

tech-stack:
  added: []
  patterns:
    - "实测口径写回：被推翻的旧口径保留原文，另起「Phase 5 实测修订」小节记新口径"
    - "基线数字落在脚本里（demo 断言 122 / 134），不只写在文档里"

key-files:
  created:
    - ".planning/phases/05-powerpoint/05-VERIFICATION.md"
  modified:
    - "demos/node/demo_animation.js"
    - "tests/com-animation.test.cjs"
    - ".planning/phases/03-xml/03-CONTEXT.md"
    - ".planning/phases/03-xml/03-VERIFICATION.md"
    - ".planning/phases/04-api/04-CONTEXT.md"
    - ".planning/phases/04-api/04-VERIFICATION.md"
    - ".planning/ROADMAP.md"
    - ".planning/PROJECT.md"

key-decisions:
  - "旧口径保留不改写：被 COM 实测推翻的规则另起小节记新口径（T-5-12）"
  - "基线断言放进 demo 脚本：页数 === 122、效果总数 === 134，不合即非零退出（T-5-13）"

requirements-completed: [VLD-01, VLD-02, VLD-03]

# Metrics
duration: 31 min
completed: 2026-11-19
status: human_needed
---

# Phase 5: 静态校验、PowerPoint 实测与回归测试 — 收口验证

**VLD-01/02/03 的需求 → 规则 → 测试追溯矩阵、COM 侧属性实测口径，以及 122 页 / 134 效果的阶段基线**

## 1. 需求 → 规则 → 测试 映射

| 需求 | 规则 / 比对项 | 覆盖测试 | 判定 |
| --- | --- | --- | --- |
| VLD-01 | R1 `cTn-id-unique`（页内 `cTn@id` 唯一） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R2 `grpId<->bldLst`（双向覆盖；`<p:bldLst>` 可缺省时按 na 处理） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R3 `spid-exists`（`spid` 指向真实存在的元素） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R4 `nodeType-valid`（`nodeType` 取值合法） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R5 `first-effect-not-afterEffect`（首个效果非 `afterEffect`） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R6 `presetClass-aligned`（`presetClass` 与内部行为树匹配） | `tests/animation-validation.test.cjs` | ✓ 通过 |
| VLD-01 | R7 `effect-count-matches`（配置效果段数 == 渲染出的行为段数） | `tests/animation-validation.test.cjs` + `demos/node/demo_animation.js` 的基线断言 | ✓ 通过 |
| VLD-02 | COM 无窗口打开 + `Slide.TimeLine.MainSequence` 效果条数 == 行为节点数（122 页 / 134 效果） | `tests/com-animation.test.cjs`（`--full`） | ✓ 通过 |
| VLD-02 | 属性比对 1：`Duration` ±0.05 s（XML 毫秒 ⇒ COM 秒 ÷1000） | `tests/com-animation.test.cjs` | ✓ 通过 |
| VLD-02 | 属性比对 2：`TriggerDelayTime` ±0.05 s（实测读回恒为 0） | `tests/com-animation.test.cjs` | ✓ 通过 |
| VLD-02 | 属性比对 3：`RepeatCount` 精确（XML 写 `N*1000`，COM 读回 **N**） | `tests/com-animation.test.cjs` | ✓ 通过 |
| VLD-02 | 属性比对 4：`AutoReverse` 精确 —— COM **读不到**行为级 `autoRev` | `tests/com-animation.test.cjs` | ⚠ 转人工 UAT |
| VLD-02 | 属性比对 5：trigger 类别精确（1:click=123 / 2:with=11 / 3:after=0） | `tests/com-animation.test.cjs` | ✓ 通过 |
| VLD-02 | 属性比对 6：`Accelerate` / `Decelerate`（XML 千分比 ⇒ COM 0–1 浮点，÷100000） | `tests/com-animation.test.cjs` | ✓ 通过（原生曲线页跳过比对） |
| VLD-02 | 负向用例：坏 deck 被 PowerPoint 拒绝或修复（D-66） | `tests/com-animation.test.cjs` | ✓ 通过 |
| VLD-03 | 模板库完整性（168 条模板 = 入场 88 + 强调 37 + 退场 42 + 路径 1；117 个效果名全可查，分族计数 = 入场 58 / 退场 46 / 强调 12 / 路径 1） | `tests/animation-regression.test.cjs` | ✓ 通过 |
| VLD-03 | 三种触发方式的拼接结构（click / with / after） | `tests/animation-regression.test.cjs` | ✓ 通过 |
| VLD-03 | 编号唯一性（`cTn@id` / `grpId`） | `tests/animation-regression.test.cjs` | ✓ 通过 |
| VLD-03 | 非空洞：少一条模板 / 触发结构写错 / 编号出现重复 ⇒ `npm test` 必须失败 | `tests/animation-regression.test.cjs` 的注入式反例 | ✓ 通过 |

## 2. COM 实测口径（2026-11-19，PowerPoint 15.0 / Office15）

- **阶段基线**：完整 demo = **122 页 / 134 个行为节点**（= COM `Slide.TimeLine.MainSequence` 效果条数，D-26 同口径）、triggerType 分布 **1:click=123、2:with=11、3:after=0**。旧读数 **121 页 / 132 效果作废**（D-83）。
- **真实语料**（05-03 入库的 42 页）：**42 页 / 42 个行为节点 / 0 条 `<p:bldLst>` 条目**；旧「82 行为 / 80 条 bldP」作废 ⇒ `grpId` 与 `bldLst` 改为**双向覆盖**（`<p:bldLst>` 可缺省）。
- `repeatCount`：XML 写 `N*1000`（千分之一编码），**COM 读回的是 N**（配置 N=1 读回 1）。
- `Accelerate` / `Decelerate`：XML 为千分比，**COM 侧读回 0–1 浮点**（XML ÷ 100000）。`zoomIn` / `backInDown` / `backOutUp` 等模板带 PowerPoint 原生曲线（实测 accel = 1 / 0.5）⇒ 这类页 `accelerateMachineVerifiable=false`，跳过机器比对。
- `TriggerDelayTime`：**恒为 0**（COM 读回值），不参与差异判定。
- `AutoReverse`：COM **读不到**行为级 `autoRev`（属性写在 `<p:cBhvr>` 层 cTn）⇒ 该项转人工 UAT。
- 打开生成的 deck：harness `errors = []`，输出中**无 `file-rewritten`**（PowerPoint 未改写被测文件）；运行结束后**无残留 POWERPNT.EXE**，临时目录已删除。

## 3. 成功标准证据（SC1–SC4）

| SC | 内容 | 证据（测试文件） | 实跑退出码 |
| --- | --- | --- | --- |
| SC1 | 拼接结果可跑一次静态校验并返回清单（ROADMAP 的 6 条规则 + 第 7 条效果数一致） | `tests/animation-validation.test.cjs` | 0 |
| SC2 | 生成的 `.pptx` 能被真实 PowerPoint（COM 自动化）打开，`MainSequence` 效果数与配置效果数一致 | `tests/com-animation.test.cjs`（`npm run test:com`） | 0 |
| SC3 | `npm test` 跑通回归，覆盖模板库完整性、三种触发结构、编号唯一性 | `tests/animation-regression.test.cjs` | 0 |
| SC4 | 回归断言非空洞（注入式反例必须让 `npm test` 失败） | `tests/animation-regression.test.cjs` | 0 |

本轮实跑记录（2026-11-19）：

- `npm test` → **16 files / 0 failed**，exit 0。
- `npm run test:com`（`node tests/com-animation.test.cjs --full`）→ **206 条断言，0 条失败**，exit 0；其中 122 页 / 134 效果 / triggerType 1:123、2:11、3:0。
- `node demos/node/demo_animation.js` → exit 0，页数 122 / 效果总数 134；7 条静态规则逐页统计 pass=122 / fail=0 / na=0。

## 4. 留 UAT（机器判别不了的部分）

- 加减速节奏观感、方向变体视觉一致性、行为级 `autoRev` 倒放（COM 读不到）。
- 放映级观感：整体可播放、退场「动完才消失」、组合体两段同屏同时。
- WPS / Impress 兼容性（本机只有 PowerPoint 一个自动化接口）。
- 已知缺陷：「`duration` 不缩放整条链」（D-90）**未修复**，不得宣称已修。

## 5. 说明

运行时校验报告**不落盘**（D-38）：本文件是阶段收口文档，记录的是可追溯矩阵与实测口径，不是运行时产物；每次运行的实时报告由 `demos/node/demo_animation.js` 的 `validateAnimations()` 输出承载。

---
*Phase: 05-powerpoint*
*Completed: 2026-11-19*