# Phase 3: XML 拼接引擎与触发时序 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-11-17
**Phase:** 3-XML 拼接引擎与触发时序
**Areas discussed:** API 形态与 spid 解析, XML 形态与页面级合并, 触发时序结构, 参数与填充渲染

---

## API 形态与 spid 解析

### Q1 · 调用形态

| Option | Description | Selected |
|--------|-------------|----------|
| Slide 方法 `slide.genXmlAnimation(elId, config)` | 与既有 slide.addText/addShape 风格一致，能直接读本页对象列表 | ✓ |
| 自由函数 `genXmlAnimation(slide, elId, config)` | 纯函数形态，调用方自己传 slide | |
| 自由函数 + ctx | 自由函数外加一个上下文对象 | |

**User's choice:** Slide 方法 `slide.genXmlAnimation(elId, config)`
**Notes:** 公开 API 的最终形态仍归 Phase 4（D-16）；本阶段只定引擎的调用形态。

### Q2 · spid 编号来源

| Option | Description | Selected |
|--------|-------------|----------|
| 复用写盘同源编号：`_slideObjects` 索引 + 2 | 与 `src/gen-xml.ts` 的 `String(idx + 2)` 完全一致 | ✓ |
| 引擎自建 id→spid 映射表 | 引擎自己维护一套编号 | |
| 写盘层回调注入编号 | 由写盘时把编号传给引擎 | |

**User's choice:** 复用写盘同源编号
**Notes:** 两处编号必须恒等，否则 `<p:spTgt spid>` 指错对象；已记为 one-way 决策。

### Q3 · 目标解析失败

| Option | Description | Selected |
|--------|-------------|----------|
| 全部报错（找不到 / 歧义 / 类型不支持） | 表格、媒体、歧义 ID 一律抛错 | ✓ |
| 歧义取第一个 | 同页多个同 ID 时取第一个 | |
| 宽松静默跳过 | 解析不到就跳过该效果 | |

**User's choice:** 全部报错
**Notes:** 与 Phase 2「映射不到 → 报错并列出全部可用名」的取向一致。

### Q4 · 错误契约

| Option | Description | Selected |
|--------|-------------|----------|
| 沿用 Phase 2 契约 `ERROR: <api>() error: …` | 与既有错误前缀统一 | ✓ |
| 结构化错误码 + Error 子类 | 自建错误类型体系 | |
| 抛原生 Error | 直接 `throw new Error(...)` | |

**User's choice:** 沿用 Phase 2 契约
**Notes:** 不新建错误码体系，避免与 Phase 2 风格分裂。

---

## XML 形态与页面级合并

### Q1 · 返回的 XML 形状

| Option | Description | Selected |
|--------|-------------|----------|
| 整段完整 `<p:timing>`（含骨架 + bldLst） | tmRoot/mainSeq 骨架 + tnLst + bldLst 一次成型 | ✓ |
| 只返回效果 par 片段 | 调用方自己拼骨架 | |
| 整段 timing 但 bldLst 单独出 | bldLst 走另一条返回通道 | |

**User's choice:** 整段完整 `<p:timing>`
**Notes:** Phase 4 写盘时一次注入，不需要二次拼装。

### Q2 · cTn@id 与 grpId 分配

| Option | Description | Selected |
|--------|-------------|----------|
| 每次调用内部计数：tmRoot=1、mainSeq=2 固定，效果 cTn 从 3 起；grpId 从 0 起 | 一棵自洽的树 | ✓ |
| 计数器可跨调用续接 | 支持多次调用后拼成一页 | |
| 从 1 起连续编号，骨架不占号 | 骨架节点不参与编号 | |

**User's choice:** 每次调用内部计数（tmRoot=1、mainSeq=2 固定）
**Notes:** 满足 GEN-04「所有 cTn@id 由统一计数器分配、页内不重复」。

### Q3 · `<p:bldLst>` 条目

| Option | Description | Selected |
|--------|-------------|----------|
| 每效果一条 `bldP`，带 `animBg="1"` | `<p:bldP spid="…" grpId="…" animBg="1"/>` | ✓ |
| 每效果一条 `bldP`，不写 animBg | 不带 animBg 属性 | |
| 按目标类型分情况写 animBg | 依目标类型决定 | |

**User's choice:** 每效果一条 `bldP`，带 `animBg="1"`
**Notes:** 满足 GEN-05 的 grpId ↔ `bldP` 一一对应。

### Q4 · 多效果分工

| Option | Description | Selected |
|--------|-------------|----------|
| 引擎一次收全部效果，Phase 4 只收集配置 | 引擎负责全部 id / grpId 唯一性 | ✓ |
| 引擎提供构建器，Phase 4 逐个 append | 有状态构建器 | |
| 两者都提供 | 两套入口 | |

**User's choice:** 引擎一次收全部效果，Phase 4 只收集配置
**Notes:** 写盘时一次调用即可；页内唯一性由引擎内部保证。

---

## 触发时序结构

> 取证补充：样本 82 个效果**全是** `clickEffect`、82 个 click 组；`<p:cond evt="begin">` 只出现在强调效果的 `<p:endCondLst>` 里，**没有** withEffect / afterEffect 先例。以下结构按 ROADMAP SC4 定。

### Q1 · with/after 嵌入时保留模板几层 par

| Option | Description | Selected |
|--------|-------------|----------|
| 只保留内层行为 par | 丢掉外层 indefinite 与中层 cond delay=0 | ✓ |
| 保留完整三层，原样嵌进去 | 模板形态最完整，但外层会另起点击组 | |
| 保留中层 + 内层两层 | 多一层无用嵌套 | |

**User's choice:** 只保留内层行为 par
**Notes:** 外层 `delay="indefinite"` 在嵌套语义下不成立（会像另一次点击一样等待触发）。

### Q2 · meantime 与 auto 的区分

| Option | Description | Selected |
|--------|-------------|----------|
| 只靠 nodeType 区分（withEffect / afterEffect） | 时序语义交给 PowerPoint 按 OOXML 惯例解释 | ✓ |
| nodeType + auto 写父效果结束条件 | 额外写 `<p:cond evt="end">` + `tn val` | |
| nodeType + auto 用 delay 算先后 | 把父效果 duration 累加进 delay | |

**User's choice:** 只靠 nodeType 区分
**Notes:** 样本无先例，不自己发明 `evt` 引用条件；Phase 5 COM 实测再校。

### Q3 · 「前一个效果」怎么定

| Option | Description | Selected |
|--------|-------------|----------|
| 向上找到最近的 click 组拥有者 | 链式情形归到同一个 click 组 | ✓ |
| 只允许挂在 click 效果后面，否则报错 | 语义最窄 | |
| 嵌套在前一个效果内部 | 可能形成 with 套 with | |

**User's choice:** 向上找到最近的 click 组拥有者
**Notes:** 链式配置时所有效果平级放进该 click 组中层 `childTnLst`，各自 grpId 递增。

### Q4 · 首个效果是 meantime 时

| Option | Description | Selected |
|--------|-------------|----------|
| 当作 click 渲染 | 依据 §2.3「同一页的第一条动画一定按主动触发处理」 | ✓ |
| 报错，要求显式写 click | 强制显式 | |
| 报错，但提示改成 click | 报错 + 建议 | |

**User's choice:** 当作 click 渲染
**Notes:** TRG-03 只禁止首个效果是 `afterEffect`，那种情况仍报错说明缺少触发源。

---

## 参数与填充渲染

> 取证补充：文档 §2.5 的 easing 是 CSS 取值（`linear` / `cubic-bezier(...)`），§2.6 规定 fill 按 type 推导（out、path ⇒ hold；in、attention ⇒ remove）；样本 82 个内层行为节点中 `fill="hold"` 66 个、`fill="remove"` 2 个（均在 emph 家族），而 Phase 2 的 42 条 exit 模板全是 `fill="remove"` —— 三方口径不一致，故本次显式定夺。

### Q1 · 内层 `fill` 的口径

| Option | Description | Selected |
|--------|-------------|----------|
| 按 §2.6 推导（out/path ⇒ hold，in/attention ⇒ remove），config 显式优先 | 与 D-21 §8-⑨、D-23 一致；退场保持隐藏的语义也对 | ✓ |
| 沿用模板里的 fill（entr/emph=hold、exit=remove） | 与样本逐字一致，但与 §2.6 相反 | |
| 冲突时直接报错，要求显式指定 fill | 把矛盾扔给使用者 | |

**User's choice:** 按 §2.6 推导
**Notes:** 渲染时覆写模板里的 fill；Phase 2 exit 模板的 `fill="remove"` 记为待跟进偏差（模板本体不改，留 Phase 5 COM 校验定夺）。

### Q2 · `delay` 落在哪一层

| Option | Description | Selected |
|--------|-------------|----------|
| 只落内层行为 par 的 `p:cond`，中层固定 0 | 与 with/after 只保留内层的规则一致，总延迟 = 配置值 | ✓ |
| 只落中层 par | with/after 没有中层可用 | |
| 两层都落 | 总延迟 = 2× 配置值 | |

**User's choice:** 只落内层行为 par
**Notes:** 模板的 `__DELAY__` 同时出现在中层与内层，渲染时必须按层区分，不能全局替换。

### Q3 · `easing` 与 `params` 的去向

| Option | Description | Selected |
|--------|-------------|----------|
| 只校验 + 透传，不进 timing XML | Phase 4 写 inline style | ✓ |
| 也渲染进 XML | 自造 OOXML 结构 | |
| 完全不管，全推 Phase 4 | Phase 3 连校验也不做 | |

**User's choice:** 只校验 + 透传
**Notes:** `<p:timing>` 没有 easing / params 的对应结构（样本 0 处 easing）；错误早点暴露比晚到写盘阶段好。

### Q4 · `duration` 缺省时

| Option | Description | Selected |
|--------|-------------|----------|
| 必填，缺失报错并给建议值 | 错误文案带上模板 defaultDuration | ✓ |
| 缺省用模板 defaultDuration | 不报错，但与 §2.1 必填口径不一致 | |
| 缺省用默认值 + 警告 | 用默认值并在结果里带 warning | |

**User's choice:** 必填，缺失报错并给建议值
**Notes:** 样本件的 defaultDuration 有长尾（1ms / 80ms / 455ms / 15000ms 等），不适合当隐式默认。

---

## Claude's Discretion

本次讨论没有让 Claude 代决的项。D3-17 ~ D3-21（承袭决策）由 Phase 2 已锁决策与权威文档推导得出，规划阶段可复核。

## Deferred Ideas

- 公开 `slide.addAnimation(elId, opts)` 与写盘注入 → **Phase 4**（D-16）
- easing / params 的 inline style 落地 → **Phase 4**（D3-15）
- 87 条推导模板、with/after 语义、fill 覆写后的实际表现 → **Phase 5** COM 实测
- `src/core-enums.ts` 行尾被整文件改写（WR-01，仓内 EOL 混用且无 `.gitattributes`）→ 里程碑级 EOL 决策，不在本阶段
- Phase 2 的 42 条 exit 模板 `fill="remove"` 与 §2.6 推导相反 → 本阶段渲染时覆写，模板本体统一留 Phase 5 定夺
- 方向语义两套并存（D-10）→ 不在本阶段
