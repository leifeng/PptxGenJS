# Roadmap: PptxGenJS 动画支持

## Milestones

- ✅ **v1.0 自定义 ID 支持** — Phase 1（shipped 2026-11-04）
- 🚧 **v1.1 库内动画支持** — Phase 2-5（in progress）

## Phases

<details>
<summary>✅ v1.0 自定义 ID 支持 (Phase 1) — SHIPPED 2026-11-04</summary>

- [x] Phase 1: 用户自定义 ID 支持（1/1 plans）— completed 2026-11-04
      交付：形状 / 文本 / 图片 / 图表 / 幻灯片均可设置自定义 ID，输出为 `<p:cNvPr title="...">`（`<p:cNvPr id>` 恒为数字）
      完整阶段详情、需求与设计决策见 `milestones/v1.0-ROADMAP.md` 与 `milestones/v1.0-REQUIREMENTS.md`

</details>

### 🚧 v1.1 库内动画支持 (Phase 2-5)

**Milestone Goal:** 让 PptxGenJS 能把元素动画配置渲染成合法的 `<p:timing>`，直接产出带动画的 `.pptx`。
配置进、XML 出 —— 中间没有需要调用方自己拼 OOXML 的环节。

- [x] **Phase 2: 动画模板库与效果命名映射** - 从真实 PowerPoint 产物拆出 81 条占位符化模板（样本共 82 个容器，其中 `entr:24:0` 因那条 `<p:anim>` 的 `<p:attrName/>` 为空、不指名任何可动画属性，按产物断言 ⑤-b 排除），并为传入参数说明文档的 117 个效果名各建一条映射（效果名 ↔ presetKey ↔ 模板） (completed 2026-11-16；**口径作废注** —— 该条是首轮历史表述：现行库容为 **103 条实例键 / 104 页语料**，117 是外部文档的效果名数、不作回归基准，见 `02-CONTEXT.md`)
- [x] **Phase 3: XML 拼接引擎与触发时序** - 把动画配置拼成结构合法的 `<p:timing>`：元素 ID 解析、三种触发嵌套、全局编号与 `grpId` 页内唯一（`<p:bldLst>` 默认不输出，见 D3-33 / D3-34）（2026-11-17 的 4 计划轮已作废归档；2026-11-27 按 104 页 WPS 语料重建口径重规划为 6 个计划，待执行 / 待阶段验证） (completed 2026-11-30)
- [x] **Phase 4: 幻灯片动画 API、写盘注入与扩展参数** - `slide.addAnimation` 把 `<p:timing>` 写进 `slideX.xml`，方向（折进效果名）/ 重复 / 倒放 / 加减速等扩展参数一并渲染；上游 `pptist-react` 的 103 个规范键与库内实例键一一对应，上游动画契约可原样传入 (completed 2026-11-18；2026-12-01 按上游契约简化重讨论；**2026-12-02 复验完成** —— 4/4 计划、UAT 28/28 通过、阶段验证翻为 passed)
- [x] **Phase 5: 静态校验、PowerPoint 实测与回归测试** - 静态校验清单、真实 PowerPoint 打开并回读 `MainSequence` 计数、`npm test` 回归 (completed 2026-11-20)

## v1.1 阶段切分依据

需求按**交付边界**而非技术分层切分，依赖链为：**模板资产 → 拼接引擎 → 幻灯片接入 → 校验验证**。

| 切分 | 依据 |
|------|------|
| TPL-01..05 单独成 Phase 2 | 模板库是**纯数据资产**，不产出任何 XML，可在没有拼接器的情况下独立验收（查得到、查得准）。它必须先于任何渲染动作存在 —— 拼接器没有模板可用就拼不出东西 |
| GEN / TRG / TPL-06 归入 Phase 3 | 这组需求是**同一个可调用单元**：输入「元素 + 配置数组」，输出「一段 `<p:timing>` XML」。编号分配（GEN-04/05）、触发嵌套（TRG-01/02）、首效果约束（TRG-03）、未知效果名报错（TPL-06）都发生在同一次拼接里，拆开会出现「拼得出但编号会撞」的中间态 |
| PRM-01 留在 Phase 3 | 时长 / 延迟是模板占位符 `__DUR__` / `__DELAY__` 的回填，与拼接同一次完成；没有时长的 `<p:timing>` 不构成可用的交付物 |
| GEN-03 + PRM-02..04 归入 Phase 4 | 这一组是**配置面到文件的最后一公里**：效果最终要随幻灯片写进 deck，方向覆盖 / 重复 / 倒放 / 加减速 / 忽略未知 `extensions` 也只有在完整配置入口上才可观测 |
| VLD-01..03 独立成 Phase 5（末位） | PowerPoint COM 实测是**环境依赖、代价高**的验证闸门（需真实 PowerPoint 15.0），与实现工作解耦；静态校验与回归测试需要覆盖前四个阶段的全部产出，必须最后收口 |

**边界说明：** TRG-03（首个效果不得为 `afterEffect`）的**报错**落在 Phase 3 —— 拼接时即刻拒绝；VLD-01 的静态清单会**再次**核对同一条规则，属纵深防御，两者不重复计为两条需求。

## Phase Details

### Phase 2: 动画模板库与效果命名映射
**Goal**: 开发者能查到「任意传入效果名（`E:\test\ppt\analysis\传入参数说明文档` 的 117 个）或 PowerPoint presetKey 对应哪段占位符化的 `<p:par>` 模板」，库内备齐可直接用于拼接的模板资产。（117 是**外部文档口径**、不作回归基准；库内容量以现行 103 条实例键为准。）
**Depends on**: Phase 1（v1.0 交付的字符串自定义 ID 是动画目标的定位前提）
**Requirements**: TPL-01, TPL-02, TPL-03, TPL-04, TPL-05
**Success Criteria** (what must be TRUE):
  1. 开发者从 `动画示例.xml`（**82 个顶层 `<p:par>` 容器**）拆出 **81 条**占位符化效果模板 —— 82 是容器数、81 是入库条数：`entr:24:0` 那条 `<p:anim>` 的 `<p:attrName/>` 为空、不指名任何可动画属性，按产物断言 ⑤-b 不入库；81 条按 presetClass 分文件落在 `src/animations/`，再加 87 条新写模板后入库总数 **168 条**（**历史口径，已作废**；现行口径见 `02-CONTEXT.md`：103 条 / 104 页）；每条模板内的 `cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay` 均已占位符化，行为树本体原样保留（含 `<p:iterate type="lt">`）
  2. 传入参数说明文档里的 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1）全部可查：命中样本模板的直接指向，缺样本的（退场 46、路径 1 及未命中形态）由同族入场模板派生或新写后入库 —— 新写共 **87 条**，其中 46 个退场效果名由 **42 条**派生退场模板覆盖（4 个 `backOut*` 是 combo，共享伙伴模板）；口径见 `02-CONTEXT.md` D-19 —— **该口径已作废**（首轮决策记录，原样保留）；现行口径见 `02-CONTEXT.md`（2026-11-24 整体重写）：**103 条**实例键 / 104 页语料
  3. 入库模板由生成脚本产出并通过产物断言 —— 公式引用带 `#` 前缀、命名空间前缀统一为 `p:`（无内联 `xmlns:p`）、`nodeType` 与 `spid` 已参数化、三层 par 骨架完整、标签闭合；库中不残留硬编码的 `spid` 或非 `p:` 前缀；入库产物与生成器输出逐字节一致，由 `node scripts/gen-animation-templates.cjs --check` 证明
  4. 每条退场模板都通过特征校验（`presetClass="exit"` 且满足 *visibility→hidden* ∣ *transition="out"* ∣ *反向运动* 之一）；未通过的已从同族入场模板派生，派生结果同样通过该校验 —— 42 条退场模板全部由同族入场模板派生，并登记在 `src/animations/MANIFEST.json`
  5. 开发者用传入效果名（如 `fadeIn`、`zoomIn`、`fxWipeIn`）能查到对应 presetKey 与模板；用 PowerPoint presetKey（如 `entr:10:0`）命中同一条模板，两条路径指向一致；映射不到时抛错并列出可用名
**Plans**:
- [x] 02-05-PLAN.md
- [x] 02-06-PLAN.md

**Wave 1**
- [x] 02-01-PLAN.md — 抽取与占位符化 + 三道断言闸门（模板产物断言、registry 契约面、对外发布面）；落点主责 TPL-01 / TPL-02 / TPL-03 / TPL-04

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 02-03-PLAN.md — 生成器与语料比较器的守卫：生成物逐字节幂等比对 + WPS 语料映射表比对；落点主责 TPL-01 / TPL-02 / TPL-03

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 02-02-PLAN.md — 效果命名映射面与错误契约（映射表、错误码文案、可用名清单计数文案）；落点主责 TPL-05

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 02-04-PLAN.md — 阶段级终检收口：四道 --check 闸门编排复检 + 需求与决策覆盖复核；阶段级守门主责 TPL-03 / TPL-04 / TPL-05

**Cross-cutting constraints:** <!-- gsd:generated -->
- R3:encoding 已驳回（⛔ dismissed，理由见 02-SPEC.md）：契约面是导出符号集合，不涉及其字符长度或字节度量；名称字符集与大小写规则已由 R2 统一定义，本阶段不重复规定。
- R6:concurrency 已消解（backstop → AC-39）：--check 只读不写盘，且不得与生成过程并发。
- R7:concurrency 已消解（backstop → AC-47）：同一进程内重复调用断言结论一致，--check 与生成过程不得并发。
- R3 边覆盖已消解：boundary→AC-21、adjacency→AC-22、empty→AC-23、ordering→AC-24、precision→AC-25；encoding 已驳回（见下）。
- R6 边覆盖已消解：boundary→AC-36、precision→AC-37、idempotency→AC-38；concurrency→AC-39 为 backstop（见对象项）。
- R7 边覆盖已消解：boundary→AC-40、adjacency→AC-41、empty→AC-42、encoding→AC-43、ordering→AC-44、precision→AC-45、idempotency→AC-46；concurrency→AC-47 为 backstop（见对象项）。
- R3:encoding 已驳回（⛔ dismissed，理由见 02-SPEC.md:236）：契约面是导出符号集合，不涉及其字符长度或字节度量；名称字符集与大小写规则已由 R2 统一定义。

### Phase 3: XML 拼接引擎与触发时序
**Goal**: 开发者给出元素的自定义 ID 与一条（或一组）动画配置，库能返回一段结构合法、可直接写入 `<p:timing>` 的 XML 字符串。
**Depends on**: Phase 2
**Requirements**: GEN-01, GEN-02, GEN-04, GEN-05, TRG-01, TRG-02, TRG-03, TPL-06, PRM-01
**Success Criteria** (what must be TRUE):
  1. 开发者对目标幻灯片调用 `genXmlAnimation('card-a', {effect:'entrance_fade', duration: 500})` 得到一段 `<p:timing>` XML；传数组时按配置顺序拼接出多个效果，效果名只接受**实例键**（库内 103 个，如 `entrance_fade` / `exit_fade`），presetKey 三元组（`entr:10:0`）降级为只读属性、不再是可传入的入口（D3-39）；（**口径说明**：`duration` 按 D3-16 / PRM-01 必填，本条示例已带上它；缺失时抛错并在消息里给出该模板的 `defaultDuration` 作建议值 —— 建议值口径按 D3-26 取整条链的总长）
  2. 字符串自定义 ID 被解析为该元素真实的数字 `spid`；解析不到时调用直接抛错并指出是哪个 ID 没解析到
  3. 同一页上多个效果拼接后，所有 `<p:cTn>` 的 `@id` 由同一个计数器分配、页内不重复；每个效果的 `grpId` 页内唯一（`grpId` 仍分配并写入内层 `<p:cTn>`），且 `<p:bldLst>` **默认不输出**（真实语料 104/104 页无 `bldLst`）—— 需要时由 config 显式开启，输出时 `<p:bldP>` 与该页 `grpId` 集合双向覆盖（每个 `grpId` 恰一条 `<p:bldP>`，每条 `<p:bldP>` 的 `grpId` 都在该页 `grpId` 集合内）（D3-33 / D3-34）
  4. `trigger:'meantime'` / `trigger:'auto'` 的效果分别嵌进前一个效果的中层 `childTnLst`（不是顶层 `<p:par>`），`trigger:'click'` 才是顶层 `<p:par>`；该页第一个效果若为 `afterEffect`，调用抛错说明缺少触发源
  5. 配置里的 `duration` / `delay` / `type` 被渲染进 XML（`type` 决定 `presetClass` 家族）；效果名不在映射表内时抛错并在错误信息里列出全部可用效果名 —— 不静默降级、不静默跳过
**Plans**:
**Wave 1**
- [x] 03-01-PLAN.md - 生成层改到新口径：三条新占位符（分段时长 / 分段延迟 / 隐藏时刻）落地，模板与 MANIFEST 逐段携带链长，默认时长按整条链计算

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 03-02-PLAN.md - 拼装层改到新口径：`duration` 缩放整条效果链、末段吸收舍入余量，隐藏时刻由链尾重算，`<p:bldLst>` 默认不产出，组合展开面与方向面死代码清除

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 03-03-PLAN.md - 公开面收口：实例键单入口（三元组降级为注册表属性），`params` 面永久关闭并按 D3-38 报错，`easing` 只收数值 accel / decel，两份公开类型镜像逐字同步

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 03-04-PLAN.md - 核心行为套件重写：SC1–SC5 的引擎、API、注册表、参数、时序嵌套、退场可见性、模板集七套断言全部改到实例键 / 103 条模板 / 无 bldLst 口径

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 03-05-PLAN.md - 退役面套件翻面：组合分组、方向、填充极性、退场、扩展与回归六个套件全部改到实例键 / 103 条模板 / 无 bldLst 口径

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 03-06-PLAN.md - Phase 5 套件显式 SKIP 且断言体保留，COM 夹具与期望清单按实例键 + 数值缓动重生，收口主验收门 run-all（17 files / 0 failed）与六道脚本闸门 + tsc

**Cross-cutting constraints:** <!-- gsd:generated -->
- An omitted trigger defaults to clickEffect.
- duration below 1 millisecond throws an error naming the invalid duration; delay below 0 throws likewise.
- An empty or blank effect name throws the same listing error as an unknown name, including the full list of available names.
- A non-ASCII or whitespace-padded effect name still fails lookup with the full available-name list.
- The available-name list in the error message is emitted in a deterministic order across repeated calls.
- An unrecognised params key alongside recognised keys throws an error naming the offending key instead of being ignored.
- An empty params object is accepted and changes nothing in the emitted XML.

### Phase 4: 幻灯片动画 API、写盘注入与扩展参数
**Goal**: 开发者用 `slide.addAnimation(elementId, config)` 声明动画，库把配置里的每项细节渲染出来，并随幻灯片写进最终 `.pptx`。
**Depends on**: Phase 3
**Requirements**: GEN-03, PRM-02, PRM-03, PRM-04
**Success Criteria** (what must be TRUE):
  1. 开发者调用 `slide.addAnimation('card-a', {effect:'entrance_fade', trigger:'click'})` 后写盘，生成的 `slideX.xml` 里含完整 `<p:timing>`；同一页多次 `addAnimation` 的效果合并进同一棵 `<p:timing>`，页内 `cTn@id` 与 `grpId` 仍唯一；`<p:bldLst>` 缺省不输出，输出时与 `<p:bldP>` 双向覆盖（D3-33 / D3-34 口径）
  2. 方向由**效果名本身**表达 —— 方向折进实例键名（如 `entrance_fly_left` / `entrance_wipe_bottom` / `exit_zoom_out_bottom`），不再有独立的 `direction` 字段，也不再有 `params` 方向变量面（D3-38 / D3-39 口径；传 `direction` 或任何 `params` 键一律抛错）
  3. `repeatCount` / `autoReverse` / `accelerate` / `decelerate` 被渲染进行为树对应属性（如 `repeatCount`、`autoRev`、`accel`、`decel`）
  4. 配置里出现未识别的 `extensions` 字段（如上游 JSON 的 `originalEffect` / `sound`）时被忽略，生成过程不抛错、且不影响动画本身（上游 `pptist-react` 已删除 `extensions` 字段，库内扩展参数退化为顶层 `repeatCount` / `autoReverse` / `accelerate` / `decelerate`）
  5. 未调用 `addAnimation` 的幻灯片，生成的 XML 与改动前逐字节一致 —— 不引入空 `<p:timing>`、不引入多余空白
**Plans**: 4/4 plans executed
**Wave 1**
- [x] 04-01-PLAN.md

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 04-02-PLAN.md
- [x] 04-03-PLAN.md

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 04-04-PLAN.md

### Phase 5: 静态校验、PowerPoint 实测与回归测试
**Goal**: 每一条动画产物在交付前都被自动检查过，并且被真实 PowerPoint 打开验证过。
**Depends on**: Phase 4
**Requirements**: VLD-01, VLD-02, VLD-03
**Success Criteria** (what must be TRUE):
  1. 开发者可以对拼接结果跑一次静态校验，返回清单覆盖：`cTn@id` 唯一、`grpId` ↔ `bldLst` 双向覆盖（`<p:bldLst>` 可缺省；形状级动画无 bldLst 时不校验一一对应）、`spid` 指向真实存在的元素、`nodeType` 合法、首个效果非 `afterEffect`、`presetClass` 与内部行为树匹配；任一项不满足时校验不通过并指出具体项
  2. 生成的 `.pptx` 能被真实 PowerPoint（COM 自动化）打开，且 `Slide.TimeLine.MainSequence` 的效果数量与配置的效果数量一致
  3. `npm test` 跑通回归测试，覆盖模板库完整性（**103 条模板 + 103 个实例键全部可查**）、三种触发方式的拼接结构、编号唯一性 —— 外部文档的 117 个效果名是**另一套口径**（`animation-format.md` 的效果名数），不作回归基准（D5-02）；首轮的「168 条模板 + 117 条效果映射」表述**已作废**
  4. 回归断言是非空洞的 —— 模板库缺一条、触发结构写错、编号出现重复，`npm test` 都会失败（沿用 v1.0 「非空洞验证」的做法）
**Plans**: 13/13 executed（第一轮 8 + 第二轮 5 · 2026-12-02 重规划）· **阶段 UAT 69/69 通过，验证报告 `passed`（2026-12-03）**

> 第二轮缘起：Phase 04 于 2026-12-01/02 重做后模板库从 168 条重建为 103 条、方向面与 `type` 透传退役，Phase 5 的 CONTEXT / 研究 / 审计测试 / COM 期望清单未同步，实测复现多处红（审计 5/50 失败、COM 10/175 失败、demo exit 1）。第一轮 05-01…05-08 已交付，其 168 / 117 / 122 / 134 基线**已作废**；第二轮新计划把三道已交付的闸门修回真的能挡住问题。
>
> **2026-12-03 现行口径（05-13 刷定）：** 库容 **103 条模板 / 103 个实例键**（entr 56 / emph 22 / exit 24 / path 1）、语料 **104 页**；demo 基线 **108 页 / 111 效果**（读共享基线模块 `demos/node/demo_animation_baseline.cjs`）。117 保留为外部文档 `animation-format.md` 的效果名数，**不作回归基准**。

**Wave 1**
- [x] 05-01-PLAN.md — 静态校验器 validateAnimationTiming（R1–R7 规则表 + 自写 XML 扫描器，永不抛错）

**Wave 2** *(blocked on Wave 1 completion)*
- [x] 05-02-PLAN.md — 写盘闸门（makeXmlSlide 内）+ 公开类型双写 + slide/pptx 两个校验入口

**Wave 3** *(blocked on Wave 2 completion)*
- [x] 05-03-PLAN.md — 42 页真实语料逐字节入库 + 逐页自检 + 逐规则非空洞注入用例
- [x] 05-04-PLAN.md — PowerShell COM harness：无窗口打开真实 PowerPoint 并逐效果比对

**Wave 4** *(blocked on Wave 3 completion)*
- [x] 05-05-PLAN.md — 退场族模板 fill 极性修正（D-89）+ 模板库完整性/触发结构/编号唯一性回归

**Wave 5** *(blocked on Wave 4 completion)*
- [x] 05-06-PLAN.md — 收口回写：demo 复测、03/04 VERIFICATION 刷新、PROJECT 硬规则修订

**Wave 6** *(blocked on Wave 5 completion)*
- [x] 05-07-PLAN.md — G-1 闭合：模板侧补 grpId 占位符

**Wave 7** *(blocked on Wave 6 completion)*
- [x] 05-08-PLAN.md — 错误契约收口（写盘前缀 / 公开校验入口 / 关闸门汇总标注）

**Wave 8** *(第二轮 · blocked on Wave 7 completion)*
- [x] 05-09-PLAN.md — demo 基线单一真相源（新建共享 CJS 模块）+ 按模板能力取时长 + fail fast 不写产物

**Wave 9** *(blocked on Wave 8 completion)*
- [x] 05-10-PLAN.md — 摘除 `ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` 门控 + 零链回归断言

**Wave 10** *(blocked on Wave 9 completion)*
- [x] 05-11-PLAN.md — WR-01 / WR-02 / WR-03 三条 code review warning 闭合 + deferred-items 收口

**Wave 11** *(blocked on Wave 10 completion)*
- [x] 05-12-PLAN.md — COM 族判定改读产物 XML `presetClass` + accel/decel 期望值按实测重生 + `--full` 基线

**Wave 12** *(blocked on Wave 11 completion)*
- [x] 05-13-PLAN.md — 四份活规划文档基线刷新 + Phase 3 九项 UAT 逐条重判定 + 人工 UAT 登记

**Cross-cutting constraints:** <!-- gsd:generated -->
- VLD-01：拼接结果可跑一次静态校验并返回清单 —— 清单恒含 ROADMAP SC1 的 6 条规则（cTn@id 唯一 / grpId↔bldLst 双向覆盖 / spid 指向真实存在的元素 / nodeType 合法 / 首个效果非 afterEffect / presetClass 与内部行为树匹配）+ 第 7 条（配置效果数 == 渲染行为段数），每条一行 status（pass|fail|na）与具体违规项；任一项不满足即判不通过并指出具体项。证据：tests/animation-validation.test.cjs 全绿 + 42 页真实语料自检全绿（语料在 05-03 落地）。
- VLD-02：生成的 .pptx 能被本机真实 PowerPoint（COM，Office 15，POWERPNT.EXE 位于 C:/Program Files/Microsoft Office/Office15/）无窗口打开，且 Slide.TimeLine.MainSequence 的效果条数与配置的效果条数一致（逐条属性按 D-69..D-74 比对：Duration ±0.05 s、TriggerDelayTime ±0.05 s、RepeatCount / AutoReverse / trigger 类别精确相等）。证据：tests/com-animation.test.cjs 绿 + npm run test:com 全量复测基线 **108 页 / 111 效果**（页数与效果总数读共享基线模块；triggerType 分布由产物 XML 与 COM 两侧统计比对，不写死数）。
- VLD-03：模板库完整性（**103 条模板 = 入场 56 + 强调 22 + 退场 24 + 路径 1；103 个实例键全部可查**）、三种触发方式的拼接结构、编号唯一性进入 npm test 回归套件，且断言非空洞（少一条模板 / 触发结构写错 / 编号出现重复 ⇒ npm test 必须失败）。外部文档的 117 个效果名是**另一套口径**、不作回归基准（D5-02）；首轮的「168 条模板 = 入场 88 + 强调 37 + 退场 42 + 路径 1；117 个效果名全部可查」**已作废**。证据：npm test 全绿 + tests/animation-regression.test.cjs 的注入式反例全绿。

## Progress

**执行顺序：** Phase 2 → 3 → 4 → 5（线性依赖，前一阶段完成方可开始下一阶段）

| Phase | Milestone | Plans Complete | Status | Completed |
|-------|-----------|----------------|--------|-----------|
| 1. 用户自定义 ID 支持 | v1.0 | 1/1 | Complete | 2026-11-04 |
| 2. 动画模板库与效果命名映射 | v1.1 | 6/6 | Complete | 2026-11-26 |
| 3. XML 拼接引擎与触发时序 | v1.1 | 6/6 | In Progress | - |
| 4. 幻灯片动画 API、写盘注入与扩展参数 | v1.1 | 4/4 | In Progress |  |
| 5. 静态校验、PowerPoint 实测与回归测试 | v1.1 | 13/13 | Complete（第二轮 2026-12-02 重规划；05-13 已执行，阶段 UAT 69/69 通过、验证报告 `passed`，2026-12-03） | 2026-12-03 |

---

## 设计决策（里程碑级，保留备查）

> 以下三小节记录的是 **v1.0 里程碑**的设计决策与边界，原样保留备查。其中「动画由后端实现」这一条已在 **v1.1 被范围反转** —— v1.1 把动画实现收回库内（见下方「v1.1 补充决策」）。

### 为什么只实现 ID 支持？（v1.0 决策，v1.1 已反转）

- ~~用户明确不需要在本库实现动画效果 —— 动画由后端实现，库只负责提供可被程序定位的锚点~~ **v1.1 已反转：动画实现回到库内**
- 自定义 ID 让后端能灵活实现动画
- 保持最小化实现，降低复杂度

### XML id 属性位置

- 形状 / 文本 / 图片 / 图表：`<p:cNvPr>` 元素的 **`title`** 属性
- 幻灯片：`<p:cSld>` 元素的 `id` 属性
- 符合 OpenXML 规范：`<p:cNvPr id>` 按 `ST_DrawingElementId` 必须为数字，非数字值会让 PowerPoint **拒绝打开整个文件**（2026-11-04 用真实 PowerPoint 15.0 实测确认）；自定义字符串改由同为 `xsd:string` 的 `title` 承载
- 后端契约：按 `title` 定位元素，再用该元素的数字 `id` 作为 `<p:spTgt spid="N">` 的动画目标

### 未纳入 v1.0 里程碑（v1.1 仍不纳入）

- 表格单元格级定位（表格整体只有一个 `<p:cNvPr>`，无单元格级锚点）
- 媒体（音 / 视频）自定义 ID（其 `@id` 锁定在预览图 `rId` 上）

### v1.1 补充决策

- **模板库以样本 82 个容器为基线（81 条入库），其余按需派生 / 新写** —— 样本是真实 PowerPoint 产物（入场 52 + 强调 30）；退场 46、路径 1 与未命中形态由同族入场模板派生或新写，**新增条数已在计划阶段固化为 87 条，库内模板总数 168 条**（历史基线，已作废；现行口径见 02-CONTEXT.md：103 条 / 104 页）
- **退场模板 = 同族入场模板派生 + 特征校验** —— 退场模板由同族入场模板派生（行为体反转 + 终态隐藏 `style.visibility`）；派生结果同样须通过特征校验（presetClass=exit 且满足 visibility→hidden ∣ transition=out ∣ 反向运动 之一）
- **效果命名以传入参数说明文档的 117 个效果名 + presetKey 直通** —— 传入 JSON 直接给效果名（`E:\test\ppt\analysis\传入参数说明文档`）；presetKey 直通覆盖 PowerPoint 侧预设（117 是**外部文档口径**、不作回归基准；这一条**仍属现行口径**）
- **元素 id 用字符串自定义 ID，库内查表解析为数字 `spid`** —— 与上游 JSON 的 `elId` 直接对齐；v1.0 交付的锚点成为库自身的查表键
- **映射不到的效果名 → 报错并列出可用名** —— 不静默降级、不跳过；上游 JSON 出现未覆盖名时立刻暴露
- **三种触发方式全支持** —— with/after 不是顶层 `p:par` 而是嵌进上一个效果的中层 `childTnLst`，结构与 click 不同，必须一并实现
- **模板按 presetClass 分文件（`src/animations/`）** —— 加新类型不污染已有文件；单文件需承载 130KB+ 模板常量

---

*Last updated: 2026-11-04 via new-milestone roadmap（v1.1 库内动画支持，Phase 2-5）；v1.0 归档记录原样保留；2026-11-16 动画来源口径修订（117 个效果名 / 82 条模板基线，见 `phases/02-animation-template-library/02-CONTEXT.md` D-18 / D-19）；2026-12-03 Phase 5 第二轮基线刷新（103 条模板 / 103 个实例键 / 104 页语料、demo 108 页 / 111 效果、117 保留为外部口径不作回归基准；首轮 168 / 122 / 134 标注已作废）*
