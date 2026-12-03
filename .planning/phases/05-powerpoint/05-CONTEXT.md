# Phase 5: 静态校验、PowerPoint 实测与回归测试 - Context

**Gathered:** 2026-11-19（首轮）
**Revised:** 2026-12-02（Phase 04 重做后基线漂移，本轮重新讨论）
**Status:** Ready for planning

<domain>
## Phase Boundary

Phase 5 是整个动画里程碑（Phase 1–4）的**收口闸门**：把前四阶段产出的动画 XML 变成「每条产物交付前必过」的强制关卡，并首次用**真实 PowerPoint（COM 自动化）**验证产物确实能被播放器接受、且触发与时长等语义与配置一致。

三条需求：

- **VLD-01 静态校验** —— 拼接结果可跑一次静态校验，返回清单覆盖 6 条结构规则；任一项不满足即不通过并指出具体项。
- **VLD-02 PowerPoint COM 实测** —— 生成的 `.pptx` 能被真实 PowerPoint 打开，且 `Slide.TimeLine.MainSequence` 的效果条数与配置的效果数量一致（逐条属性也要一致）。
- **VLD-03 回归测试纳入 `npm test`** —— 模板库完整性、新增模板逐条齐备、三种触发方式的拼接结构、编号唯一性进回归套件，且断言非空洞。

本阶段**不做**：新增动画效果类型、新增对外 API 能力、放映级（人工观感）验收、WPS/Impress 等第三方播放器兼容改造、`duration` 模板时间模型重构。

### 本轮（2026-12-02）修订的缘起

Phase 5 于 2026-11-20 收口（8/8 计划、阶段验证 passed）。但 **Phase 04 在 2026-12-01/02 被重新讨论并重新执行**（上游 `pptist-react` 契约简化 + Phase 3 语料重建口径落地），连带把模板库从 **168 条重建为 103 条**、方向面与 `type` 透传退役。Phase 5 的 CONTEXT、审计测试与 COM 期望清单**没有同步**，实测已复现多处红：

- `tests/animation-phase05-audit.test.cjs` 组 4 仍硬编码 demo 基线 **122 页 / 134 效果** ⇒ 开 `ANIMATION_VALIDATION_PHASE05=1` 实跑 **50 项检查失败 5 项**。
- `demos/node/demo_animation.js` 实跑 **exit 1**：`entrance_appear` 挂不上 ⇒ 少 1 页动画 / 少 1 个效果（110 ≠ 111），但**仍写出了 pptx**。
- `tests/com-animation.test.cjs` 实跑（PowerPoint 15.0 在位）**175 条断言失败 10 条**：accel/decel 期望值 9 条、族判定 1 条。
- `npm test` 仍报「17 文件 / 0 失败」—— 因为上述证据全在**环境变量门控**之后，默认跳过。

**本轮定位**：不是新增能力，而是把 Phase 5 已交付的三道闸门**修回真的能挡住问题**，并把「已锁基线」刷新到当前事实。

## 承袭的前序结论

- Phase 3（03-xml）实现引擎与 `<p:timing>` 结构；其 9 项人工验证项**至今 pending**（`03-UAT.md`），本轮要逐条重新判定归属。
- Phase 4（04-api）已于 2026-12-02 复验 passed（28/28 UAT 通过），但其决策在 2026-12-01 已被修订 —— 方向面**退役**、`type` **不采信**、`extensions` 字段**整体退役**（见 `04-CONTEXT.md` D-10 / D-17 / D-18~D-22）。
- Phase 2（D-18/D-19）确立模板库唯一真相源与计数口径：**库内模板 103 条**（entr 56 / emph 22 / exit 24 / path 1），注册表 **103 个实例键**，语料 **104 页**。旧的 168 条口径**已作废**。
- 本会话 COM 实测**推翻了若干旧口径**（见 `Specific Ideas`），Phase 5 负责把新口径回写进 03/04 的 CONTEXT/VERIFICATION 与 `PROJECT.md`。
</domain>

<decisions>
## Implementation Decisions

> 本轮（D5-01 ~ D5-30）是 2026-12-02 讨论的新决定，**取代** 05-CONTEXT.md 首轮（D-01 ~ D-91）中与基线、门控、demo、COM 口径相关的部分。首轮未被本轮触及的决策（静态校验器形态、7 条规则判定口径、写盘闸门落点、COM harness 骨架、错误契约等）**继续有效**，见 `05-CONTEXT.md` 首轮正文与 `05-PATTERNS.md`。

### 基线归一（口径刷新）

- **D5-01:** **库容口径全刷成 103**（entr 56 / emph 22 / exit 24 / path 1），并明确标注「**168 条已作废**」。落地范围：`PROJECT.md`（现 8 处提及 168）、`ROADMAP.md`、`REQUIREMENTS.md`、`05-CONTEXT.md`。作废原因是 Phase 2 的语料重建（104 页切片 ⇒ 103 条实例键），不是需求缩减。— **Reversibility:** costly — 改回要同时推翻 Phase 2 的 `02-CONTEXT.md` D-19、`02-VALIDATION.md` 与库内生成物。
- **D5-02:** **「117 条效果映射全部可查」这条 VLD-03 表述作废，改写成「103 个实例键全部可查」**。117 是**外部文档**（`E:/test/ppt/analysis/传入参数说明文档/animation-format.md`）的效果名数，与库内实例键**不是一套口径** —— Phase 04 D-18 已确认上游 `pptist-react` 的 103 条与库内 103 条一一对应。117 **不作废其外部文档出处**，只是**不作回归基准**。
- **D5-03:** **回归期望值的唯一真相源 = 生成器 / demo 脚本导出的常量**，测试**只读不改**。具体：`scripts/gen-animation-templates.cjs` 导出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES`（已存在）；`demos/node/demo_animation.js` **新导出** `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`；审计测试与 COM 测试都从这两处读，**不再各自硬编码一份数字**。这条直接治本 —— 122/134 的漂移正是因为 demo 与测试各写了一份数。— **Reversibility:** reversible
- **D5-04:** **两份语料并存、分别标注，不再混用**：
  - **42 页** = `tests/fixtures/real-samples/`（42 整页 XML + 42 行为片段，逐字节入库）= **真实 PowerPoint 导出提取物**，用于「真实产物全绿」自检；其来源 `E:/test/ppt/analysis/extracted/` 在仓外。
  - **104 页** = `specs/wps-office-animation/动画XML配置/` = **WPS/Office 语料**，库内 103 条模板的**唯一来源**。
  - 05-CONTEXT.md 首轮把「42 页」当成了库语料页数的地方一律改正。

### 审计测试组 4 与 demo 回归

- **D5-05:** **审计测试组 4 从 demo 脚本读基线常量**，不再硬编码 122/134。组 4 的逐规则断言（`R1..R7` 全覆盖、`fail` 全 0、`pass + na` == 页数）保持不变，只把页数/效果数两个常量换成从 demo 脚本读。
- **D5-06:** **组 4 进 `npm test` 常态**。组 4 只 spawn demo 脚本，**不依赖 PowerPoint、不依赖仓外语料** ⇒ 符合 D5-12 的「仓内可跑的段一律常跑」原则。落地方式：把组 4 从 `ANIMATION_VALIDATION_PHASE05` 门控里挪出来，组 1 / 组 2 之二另议（见 D5-13）。
- **D5-07:** **demo 改为 fail fast**：任何效果生成失败 ⇒ **立即失败、不写产物、退出码非零**。现状是「失败只记进 `failures` 数组、继续跑完、仍写出 pptx」，最后才由基线断言体现 ⇒ 产物残缺却存在。demo 是「每效果一页」的展示物，缺一页就是错的。— **Reversibility:** reversible
- **D5-08:** **demo 按模板能力给 duration**：从**注册表 / MANIFEST 元信息**读每个效果的 `defaultDuration` / `chainLength` —— **零链模板（`chainLength === 0`）给 1（原生）**，其余给 500。**不新增第二份例外名单**（名单与库脱钩正是 122/134 的成因模式）。103 个效果**一个不落**。
- **D5-09:** **demo 脚本导出基线常量**（D5-03 的落点）：`EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL` 必须与它内部的计算式同源导出（页数 = 场景页数 + 注册表效果数；效果总数 = 场景效果数 + 注册表效果数），避免「导出的常量」与「脚本内部用的常量」再次分叉。

### entrance_appear 零链口径

- **D5-10:** **零链口径不动**：`entrance_appear` 的 `chainLength === 0`（语料里就是一段 1ms 显隐 set，没有任何可缩放段），引擎「只接受原生 1ms duration，否则报错点名」是**正确行为**（防除零 + 防静默忽略用户值）。**引擎一个字都不改**。这与 PROJECT.md「降级必须出声」「退役面必须主动拒绝」的硬规则一致 —— 放宽会让用户给的 500 被静默忽略。
- **D5-11:** **「原生时长」这个知识只从 MANIFEST / 注册表读**（`defaultDuration` / `chainLength`），不新建第二份数据源。MANIFEST.json 已是库容唯一真相源。
- **D5-12:** **零链模板值得单独一条回归断言**：① 零链模板用非 1ms duration ⇒ 报错且点名该效果；② 用 1ms ⇒ 通过。理由：这类口径最容易在后续重构中被无声改掉（首轮 05-05 就改过退场族的 `fill` 极性）。落点：新增断言进 `tests/animation-regression.test.cjs` 或 `tests/animation-validation.test.cjs`（由规划阶段选，不新开测试文件）。

### 环境门控与 UAT 收口

- **D5-13:** **门控原则：凡是只依赖仓内夹具的断言，一律进 `npm test` 常态；只依赖外部环境的才门控。** 据此：
  - **42 页真实语料段**（`ANIMATION_VALIDATION_CORPUS=1`）⇒ **进常态**。夹具（42 整页 + 42 片段 = 84 份）**已在仓内**，门控已无正当理由。
  - **审计组 1 / 组 2 之二 / 组 4**（`ANIMATION_VALIDATION_PHASE05=1`）⇒ **进常态**（组 4 明确见 D5-06）。
  - **COM 套件**（`PPTX_TEST_COM_RUN=1`）⇒ **留门控**。无 Office 的机器会挂；保留「本机没 Office ⇒ 打印 SKIPPED + exit 0；设 `PPTX_TEST_COM_REQUIRED=1` 则改为失败」的既有机制。
- **D5-14:** **COM 套件的 10 条失败全部修**（实测：175 条断言失败 10 条）：
  - **accel/decel 9 条** ⇒ 见 D5-15（期望值重生）。
  - **族判定 1 条**（`emphasis_blink` 被判 `in`，实为 `emph`）⇒ 见 D5-16。
  - **`--full` 模式硬编码 122/134** ⇒ 按 D5-03 改读 demo 脚本导出常量。
- **D5-15:** **accel/decel 定案为「COM 读回限制」，不是引擎 bug。引擎一个字不改，期望值按实测重生。** 取证链：
  - 配置确实落进了 XML（`accel="50000"` / `decel="50000"`），落层与**真实 PowerPoint 语料逐条一致**（真实导出 slide30 的 `path_right` 曲线在**效果级 cTn** ⇒ COM 读得 0.5 ✔；真实导出 slide34 的 `entrance_bounce` 曲线在 **`<p:cBhvr>` 层** ⇒ COM 读得 0 ✘）。
  - `path_right` 是 103 条模板里**唯一**把曲线写在效果级的例外，它恰好就是 COM 唯一能读对的那个 —— 说明差别在**层**，不在引擎。
  - 结论：**COM 只读得出效果级 cTn 上的曲线**；cBhvr 层的曲线读出来恒为 0。
  - 落地：`tests/fixtures/com/expected.json` 的 `accelerate` / `decelerate` 按**实测值**重生（cBhvr 层的效果读 0、效果级的 `path_right` 读 0.5），并在 `caliberNotes` 写明「**cBhvr 层曲线 COM 读不回 ⇒ 机器不可验证，转人工 UAT**」。
  - **不采用**「把曲线改写到效果级让 COM 读得出」—— 那会偏离已验证过的真实语料落层，且可能影响实际播放节奏。
- **D5-16:** **族判定改用库内 `presetClass`，由 harness 直接解 pptx 读 `ppt/slides/slideN.xml`**：按 `MainSequence` 顺序取每个行为的 `presetClass` ⇒ 族直接来自**产物 XML**，与静态校验清单同源同口径。**`EffectType` 数值区间启发式（0..51→in / 52..99→attention / 100..199→path）整条退役。**
  - **不采用** COM 的 `Effect.EffectInformation`（那是按 UI 分类，与库内 OOXML 家族口径不一定对齐）。
  - **不采用**「把 `presetClass` 写进 expected.json」（那样族判定依赖期望清单而非产物，产物族错了就查不出来）。
- **D5-17:** **阶段级收口本轮做**：把**能机器化的都机器化**；**真需要人眼的**明确写成「人工 UAT 项」并**给验收步骤**，不再混在 `pending` 里。具体：
  - COM 段能机器化的接上（accel/decel 可验证性判定、族判定、full 基线）。
  - **人工 UAT 项**（本阶段只登记，不做）：放映观感（accel/decel 节奏）、WPS-Impress 兼容性、`autoRev` 真实倒放、退场终态可见性、强调族段落构建观感。
  - **Phase 3 的 9 项 `03-UAT.md` pending 逐条重新判定**：已 `machine-verified` 的标已验证，待人眼的给步骤。
- **D5-18:** **三条 code review warning（WR-01 / WR-02 / WR-03）本轮修**（不另排一轮），修完更新 `deferred-items.md`：
  - **WR-01**（`src/gen-xml.ts:2291` 附近）：写盘 catch 把**整页渲染**异常都改写成「动画时序渲染失败」，与动画无关的失败（如非法超链接）也被套上这条文案。
  - **WR-02**（`src/gen-xml.ts:2222` 附近）：`validateAnimations === false` 时渲染失败落成 `ok=true`，与公开类型契约「渲染失败时 `ok` 恒为 false」相反，且与写盘时抛错矛盾。
  - **WR-03**（`src/gen-xml.ts:2145` 附近）：校验上下文未套用引擎的方向落地（`DIRECTION_LANDINGS`），导致 R6/R7 对照的不是实际渲染的那张模板（实测 `fxWipeIn` + `--ppt-wipe-left` 渲染出 `entr:29:0`，校验上下文仍是 `entr:22:4`）。
  - 注：`deferred-items.md` 里另两条 **eslint 存量债**（registry.ts 22 处、gen-xml.ts + slide.ts 7 处）**本轮仍不修** —— 属另一个计划的范围，且 `Object.hasOwn` 一族与仓库 tsconfig 的 `lib` 冲突，动它属架构级决定。

### Claude's Discretion

以下细节由规划/执行阶段自行决定，不需回问用户：函数与文件的具体命名、JSON 字段命名、PowerShell 脚本内部结构、测试用例的组织方式与断言写法、fixHint 文案措辞、规则常量表的内部排布、校验清单在文档中的呈现细节、`03-UAT.md` 9 项逐条重判定的**措辞**（判定的**归属**已由 D5-17 锁定）。

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 项目规划与需求
- `.planning/ROADMAP.md` — `Phase 5` 目标、SC1–SC4 成功标准；**含待刷新的 168 条模板基线**（见 D5-01）
- `.planning/REQUIREMENTS.md` — VLD-01 / VLD-02 / VLD-03 三条需求的原始定义；**含待作废的「117 条效果映射」表述**（见 D5-02）
- `.planning/PROJECT.md` — Active 目标、硬约束、Key Decisions；**8 处 168 条模板基线**（见 D5-01）
- `.planning/STATE.md` — 各阶段当前状态、已知缺陷清单（含 accel/decel 与 harness 族判定两条历史记录，见 D5-15 / D5-16）
- `.planning/phases/05-powerpoint/05-VERIFICATION.md` — 阶段验证报告（status: passed，32/33 must-haves），**其基线已过时**
- `.planning/phases/05-powerpoint/05-PATTERNS.md` — 已固化的实现模式（首轮）
- `.planning/phases/05-powerpoint/05-REVIEW.md` + `05-REVIEW-DISPOSITION.md` — 两轮代码评审与处置记录
- `.planning/phases/05-powerpoint/deferred-items.md` — 待修项登记（WR-01/02/03 + 两条 eslint 存量债），**本轮按 D5-18 逐条处置**
- `.planning/phases/05-powerpoint/05-RESEARCH.md` / `05-PATTERNS.md` — Phase 5 研究底稿

### 前序阶段上下文与验证
- `.planning/phases/02-animation-template-library/02-CONTEXT.md` — D-18 唯一权威源、**D-19 计数口径（103 条模板 / 104 页语料）**
- `.planning/phases/02-animation-template-library/02-VALIDATION.md` — 103 条口径的验证证据
- `.planning/phases/02-animation-template-library/02-SPEC.md` — 占位符六种契约、`entrance_appear` 无 `__DUR__` 的由来
- `.planning/phases/03-xml/03-CONTEXT.md` — D3-02..D3-39 引擎行为树、grpId/bldP、fill 极性勘误、错误契约、**D3-25 零链分支**
- `.planning/phases/03-xml/03-UAT.md` — **9 项 pending 人工验证清单**（本轮按 D5-17 逐条重判定）
- `.planning/phases/03-xml/03-VERIFICATION.md` — 刷新机器化项状态
- `.planning/phases/04-api/04-CONTEXT.md` — D-01..D-17 对外 API 形态；**D-10 方向面退役 / D-17 extensions 退役 / D-18~D-22 上游契约**（2026-12-01 修订）
- `.planning/phases/04-api/04-UAT.md` — 28/28 passed（本轮不改）
- `.planning/phases/04-api/04-VERIFICATION.md` — 刷新机器化项状态
- `.planning/debug/knowledge-base.md` — 7 轮根因与「diff 干净 ≠ 能播」的教训

### 库与语料（代码侧真相源）
- `src/animations/MANIFEST.json` — **库容唯一真相源**（103 条：entr 56 / emph 22 / exit 24 / path 1；每条带 `defaultDuration` / `chainLength` / `hasGrpId`）
- `scripts/gen-animation-templates.cjs` — 模板**唯一真相源** + 导出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` + `--check` 幂等闸门
- `scripts/derive-templates.cjs` — 退场派生、`stripEntranceVisibilitySet`、`appendTerminalHide`
- `scripts/paths.cjs` — 104 页语料目录的唯一出口
- `specs/wps-office-animation/动画XML配置/` — **104 个逐页 `<p:timing>` XML**，库内 103 条模板的唯一来源
- `specs/wps-office-animation/动画XML配置/README.md` — 逐页对照表（动画键 / WPS 名称 / Office 名称 / 方向 / preset 三元组 / 时长 / 延时）
- `specs/wps-office-animation/KEY-MAPPING.md` — 103 键 ↔ 104 实例对照表（生成物，勿手改）
- `tests/fixtures/real-samples/` — **42 份真实 PowerPoint 整页 XML + 42 份行为片段**（逐字节入库，本轮按 D5-13 进 `npm test` 常态）
- `E:/test/ppt/analysis/传入参数说明文档/animation-format.md` — 外部权威格式文档，**117 个效果名**（外部口径，非回归基准，见 D5-02）

### 代码入口
- `src/animations/validate.ts` — 静态校验器（`validateAnimationTiming`）、7 条规则表、`triggerOf()`
- `src/animations/engine.ts:1536` — **零链分支**（`chainLength === 0` ⇒ 只接受 1ms）
- `src/animations/engine.ts:606-660` — `accel` / `decel` / `autoRev` 的落层（`repeatCount → accel → decel → autoRev`）
- `src/animations/registry.ts` — `ANIMATION_REGISTRY` / `listEffects()` / `resolveEffect()` / 方向与参数拒绝面
- `src/gen-xml.ts:2119-2301` — 写盘闸门、校验上下文、错误契约（**WR-01/02/03 的落点**）
- `src/slide.ts` — `addAnimation()` / `getAnimationWarnings()` / `validateAnimations()`
- `src/core-interfaces.ts` + `types/index.d.ts` — 公开类型双写位置

### 测试与 harness
- `tests/run-all.cjs` — `npm test` 入口，spawnSync 逐个跑 `*.test.cjs`
- `tests/animation-phase05-audit.test.cjs` — **组 4（demo 基线闸门）待修**：硬编码 122/134（D5-05/D5-06）
- `tests/animation-validation.test.cjs` — **42 页语料段待转常态**（D5-13）
- `tests/animation-regression.test.cjs` — 库完整性 / 三种触发结构 / 编号唯一性 + 三条非空洞反例（零链断言落点之一，D5-12）
- `tests/com-animation.test.cjs` — COM 套件：**10 条失败待修**、**--full 硬编码 122/134 待修**（D5-14）
- `tests/fixtures/com/generate-fixture.cjs` — fixture 生成器 + expected manifest 同源产出
- `tests/fixtures/com/expected.json` — COM 期望清单（**accel/decelerate 待按实测重生**，D5-15）
- `scripts/com-verify.ps1` — COM harness（**族判定待改读 XML presetClass**，D5-16）
- `demos/node/demo_animation.js` — demo 生成脚本（**待导出基线常量 / 待按模板能力给 duration / 待 fail fast**，D5-07~D5-09）

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- `validateAnimationTiming(slideXml, ctx)` — 纯函数静态校验器，永不抛错；`effects[]` 数组已带 `expectedDuration`（COM 侧期望值的单一数据源）。
- `pptx.validateAnimations()` / `slide.validateAnimations()` — 整册/单页入口；报告形状固定（`{ ok, pages, failedRules, summary }`）。
- `ANIMATION_REGISTRY` / `listEffects()` — 注册表，**每条带 `defaultDuration` / `chainLength` / `hasGrpId`**（D5-08 的时长来源）。
- `scripts/gen-animation-templates.cjs` 导出的 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` — **现成的真相源导出模式**（D5-03 的范式）。
- `renderSlideAnimationTiming()` / `buildPageAnimationTiming()` — 写盘注入点与引擎整页入口。
- `resolveTargetSpid(host, elId)` — 自定义 ID → 数字 `spid`。
- `tests/load-animation-module.cjs` — 进程内转译 `.ts` 的加载器（fixture 生成脚本复用，不依赖 `npm run build`）。

### Established Patterns
- **模板改动只走 scripts/ 唯一真相源** + 跑 `gen:animations:check`，**不手改 `src/animations/*.ts` 生成物**。
- **公开类型双写** `src/core-interfaces.ts` + `types/index.d.ts`。
- **错误契约** `ERROR: <api>() error: …`；引擎只换前缀不改原因文本。
- **零运行时依赖**：不引 XML 解析库，自写轻量扫描器。
- **退役面必须主动拒绝**：`direction` / `params` / CSS 字符串 `easing` 一律抛错并点名。
- **降级必须出声**：`degraded` 推成 warning，经 `getAnimationWarnings()` 取回。
- **测试风格**：纯 Node `.cjs` + `check(label, actual, expected)`，失败 `process.exit(1)`。
- **回归期望值只取「被测系统之外」的常量** —— D5-03 把这条原则扩展到 demo 基线。

### Integration Points
- `slide.addAnimation(elId, config)` → `_animationEntries` → `buildPageAnimationTiming()` → `<p:timing>` → **`makeXmlSlide()` 内静态校验闸门** → 写盘。
- `slide.getAnimationWarnings()` — 校验清单的旁路出口。
- `pptx.options.validateAnimations = false` — 闸门开关（负向用例生成坏 deck 时使用）。
- `npm test` → `tests/run-all.cjs`（spawnSync 逐文件）→ 新增/调整的测试文件自动纳入。
- `npm run test:com` → `tests/com-animation.test.cjs --full` → `scripts/com-verify.ps1` → PowerPoint COM。

</code_context>

<specifics>
## Specific Ideas

### 本轮取证事实（2026-12-02，全部可复现）

- **`npm test`**：17 文件 / 0 失败。但这是**门控后的假象** —— 开 `ANIMATION_VALIDATION_PHASE05=1` ⇒ 审计测试 **50 项检查失败 5 项**（demo 退出码 / 页数基线 / 效果总数基线 / 全部效果都拼出了 timing / 逐规则 pass+na == 页数基线）；开 `ANIMATION_VALIDATION_CORPUS=1` ⇒ 验证套件 **801 项 / 0 失败**（语料段本身是绿的，只是默认不跑）。
- **COM 环境**：本机 `New-Object -ComObject PowerPoint.Application` ⇒ **COM_OK version=15.0**（`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`）。`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` ⇒ **175 条断言、10 条失败**：
  - accel/decel 9 条：`entrance_fade`(p2) Accelerate、`entrance_wipe_top`(p3) Decelerate、`entrance_bounce`(p8) Decelerate、`entrance_fade`(p10) Decelerate、`exit_fly_top`(p12) Decelerate、`exit_fly_left`(p13) Decelerate、`exit_fade`(p14) Accelerate —— 期望 0.5 / 0.25 实测 0；`path_right`(p7) Accelerate + Decelerate —— 期望 0 实测 0.5（**方向相反**，因为它是效果级）。
  - 族判定 1 条：`emphasis_blink`(p6) family 实测 `in` 期望 `attention`（harness 数值区间把 presetID=35 猜成 in）。
- **demo 实跑**：`node demos/node/demo_animation.js` ⇒ **exit 1**，输出 `生成失败 1 条: entrance_appear: ERROR: addAnimation() error: entrance_appear 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。`；页数 108（基线 108 ✔）、效果总数 **110 ≠ 基线 111**；**仍写出了 pptx**（1028675 字节，108 页 107 页带动画）。
- **demo 基线的来历**：`1d6cd3ab fix(02): demo 换用新效果名并校准基线（108 页 / 111 效果）`（2026-11-25）已经校准过，但 **`tests/animation-phase05-audit.test.cjs` 的组 4 与 `tests/com-animation.test.cjs` 的 `--full` 没跟上** ⇒ 同一份 demo、三个地方各写一份数。
- **accel/decel 取证（决定 D5-15）**：
  - 配置**确实落进 XML**：`entrance_fade`+accelerate 0.5 ⇒ `accel="50000"`；`entrance_wipe_top`+decelerate 0.5 ⇒ `decel="50000"`；`exit_fade`+accelerate 0.5 ⇒ `accel="50000"`；`entrance_bounce`+0.25/0.25 ⇒ 14 处 `accel="25000"` + 14 处 `decel="25000"`（多段）；`path_right` ⇒ `accel="50000" decel="50000"`。
  - **真实 PowerPoint 语料的落层**（42 页真实导出）：`slide30.xml`（path_right）曲线在**效果级** cTn ⇒ COM 读得 0.5 ✔；`slide34.xml`（entrance_bounce）曲线在 **`<p:cBhvr>` 层** ⇒ COM 读得 0 ✘；`slide38.xml`（entrance_spinner）在效果级。
  - **104 页 WPS 语料同构**：`slide063_path_right.xml` 效果级 `accel="50000" decel="50000"`；`slide079_entrance_bounce.xml` 的 `decel="50000"` 在 cBhvr 层（4 处）；`slide093_entrance_spinner.xml` 效果级 `decel="100000"`。
  - ⇒ 引擎落层与真实语料**逐条一致**，差别在 COM 读回能力，不在引擎。
- **零链模板取证**：`entrance_appear` 在 MANIFEST 里 `defaultDuration: 1` / `chainLength: 0` / `behaviour: "set"`；它是 103 条里**唯一** `chainLength === 0` 的记录；`__DUR__` 占位符 102/103（唯一缺者就是它）。
- **COM 退出码陷阱**：`npm run test:com` 在**不设** `PPTX_TEST_COM_RUN=1` 时打印 SKIPPED 并 exit 0 —— 也就是说 `npm run test:com` **默认什么都不会验**。要真跑必须 `PPTX_TEST_COM_RUN=1 npm run test:com`。
- **`--full` 模式**：`tests/com-animation.test.cjs --full` 硬编码 122 页 / 134 效果 / triggerType 1:123、2:11、3:0 —— 同样过时。

## 2026-12-02 第二轮落地结果（2026-12-03 由 05-13 补入）

> **本节只记录本轮的落点索引与实测结果，不改上面的 Implementation Decisions（D5-01…D5-18）与首轮正文。** 上面的决策内容一字未改。

### D5-01 … D5-18 逐条落点

| 决策 | 落点（计划 / 任务 / 文件） | 落地结果（2026-12-03 实测） |
|---|---|---|
| **D5-01** 库容口径全刷成 103 | 05-13 Task 1 —— `.planning/PROJECT.md`、`.planning/ROADMAP.md`、`.planning/REQUIREMENTS.md`、`.planning/STATE.md` | 103 条模板 / 103 个实例键（entr 56 / emph 22 / exit 24 / path 1）、语料 104 页；首轮的 168 逐条标注「已作废」 |
| **D5-02** 117 作废为回归基准（外部出处保留） | 05-13 Task 1 —— 同上四份文档 + `.planning/REQUIREMENTS.md` 的 VLD-03 | VLD-03 表述改成「103 个实例键全部可查」；117 保留为外部文档 `animation-format.md` 的效果名数并逐处标注「不作回归基准」 |
| **D5-03** 单一真相源 | 05-09 Task 1 —— `demos/node/demo_animation_baseline.cjs`（新建共享 CJS 模块）；05-13 Task 1 —— 四份文档的 demo 基线 | demo 基线 **108 页 / 111 效果**；文档里的 demo 基线均注明「读自共享基线模块」 |
| **D5-04** 两份语料分别标注 | 05-03 / 05-04 已落地；05-13 Task 3 —— `05-VALIDATION.md` | 42 页（`tests/fixtures/real-samples/`）与 104 页（`specs/wps-office-animation/动画XML配置/`）在验证策略里分别标注 |
| **D5-05** 审计组 4 从 demo 读基线常量 | 05-09 —— `tests/animation-phase05-audit.test.cjs` 组 4 | 组 4 不再硬编码页数 / 效果数 |
| **D5-06** 组 4 进 `npm test` 常态 | 05-10 Task 1 | 审计文件常态 **53 项 / 0 失败**，组 1 / 组 2 之二 / 组 4 全部计入 |
| **D5-07** demo fail fast | 05-09 —— `demos/node/demo_animation.js` | 失败时打印 `DEMO-GENERATE-FAIL` 且**不写产物**、非零退出 |
| **D5-08** demo 按模板能力给 duration | 05-09 —— 同上 | 零链模板给 1ms、其余 500ms；无例外名单 |
| **D5-09** demo 导出基线常量 | 05-09 —— `demos/node/demo_animation_baseline.cjs` | `EXPECTED_PAGE_COUNT = 108` / `EXPECTED_EFFECT_TOTAL = 111`（与脚本内部算式同源导出） |
| **D5-10 / D5-11** 零链口径不动、只从 MANIFEST / 注册表读 | 05-09 —— demo 侧 | 引擎零改动；`entrance_appear` 仍只接受 1ms |
| **D5-12** 零链回归断言 | 05-10 Task 3 —— `tests/animation-validation.test.cjs` | 零链「非 1ms 报错点名」/「1ms 通过」两侧断言都在 |
| **D5-13** 门控原则（仓内可跑的进常态） | 05-10 Task 1 / Task 2 | `ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS` **从代码里彻底删除**；COM 套件的 `PPTX_TEST_COM_RUN` 门控语义一字未动 |
| **D5-14** COM 的 10 条失败全修 | 05-12 Task 3 —— `tests/com-animation.test.cjs` 的 `--full` | `--full` ⇒ **192 条断言 / 0 失败**；页数 108 / 效果数 111 / triggerType `{click:109, with:2, after:0}`（XML 与 COM 两侧统计一致） |
| **D5-15** accel/decel = COM 读回限制 | 05-12 Task 2 —— `tests/fixtures/com/expected.json` + `generate-fixture.cjs` | 期望值按实测重生；行为级 cBhvr 层读回 0 且标**机器不可验证**、效果级 `path_right` 读回 0.5；引擎零改动 |
| **D5-16** 族判定改读产物 XML 的 `presetClass` | 05-12 Task 1 —— `scripts/com-verify.ps1` + `tests/com-animation.test.cjs` | `EffectType` 数值区间启发式**整条退役**；COM 套件 ⇒ **186 条断言 / 0 失败** |
| **D5-17** 阶段收口 + 9 项 UAT 逐条重判 | 05-13 Task 2 —— `.planning/phases/03-xml/03-UAT.md` + `.planning/phases/05-powerpoint/05-VALIDATION.md` | 9 项全部有归属（3 machine-verified / 4 machine-verifiable / 2 retired），`result: [pending]` 字面 **0 次**、Summary `pending: 0`、`[retired]` 恰好 2 次；6 条人工 UAT 项各带 `1)` / `2)` / `3)` 三个编号验收步骤，**保持未完成状态** |
| **D5-18** 三条 code review warning 本轮修 | 05-11 —— `src/gen-xml.ts` / `src/pptxgen.ts` / `tests/animation-validation.test.cjs` / `.planning/phases/05-powerpoint/deferred-items.md` | WR-01 / WR-02 / WR-03 三条**已闭合**；两条 eslint 存量债保持 open（实测计数 58 problems / 17 errors / 41 warnings） |

### 两条被本轮实测改写的口径（旧表述 → 现表述）

| 项 | 旧表述（首轮遗留） | 现表述（本轮实测改写） |
|---|---|---|
| **accel/decel 的读回** | 「PowerPoint COM 回读 `$timing.Accelerate` / `$timing.Decelerate` 得 0，而产物 XML 里确有 `accel="50000"`」—— 读起来像引擎缺陷 | 「**COM 只读得出效果级 cTn 上的曲线；cBhvr 层的曲线读回恒为 0** —— 是 COM 的**读回限制**，不是引擎缺陷（引擎落层与真实 PowerPoint 语料逐条一致）；期望值已按实测重生，机器不可验证的项转人工 UAT」（D5-15） |
| **harness 的族判定来源** | 「`com-verify.ps1` 的族判定按 `EffectType` 数值区间启发式（0..51 → in / 52..99 → attention）」 | 「**已退役数值区间启发式，改为按产物 XML 的 `presetClass` 读族**（D5-16）」（harness 自己解被测 pptx 读 `ppt/slides/slideN.xml`，4 项 class→族名换算与 `registry.ts` 的 `FAMILY_BY_CLASS` 逐项一致） |

> 这两条旧表述原先写在 `.planning/STATE.md` 的「已知限制」段 —— **已按本表更正**（05-13 Task 1 第五步）。本文件首轮的 `Specific Ideas` 段记的是**规划轮当时的观测事实**（审计 50 项失败 5 项、COM 175 条失败 10 条、demo exit 1），**那些问题本轮全部修掉了**；保留原文是为了留下「为什么有这一轮」的脉络。

### 首轮 05-01…05-08 的基线一律作废

首轮计划 05-01…05-08 的 SUMMARY / VERIFICATION 里写的 **122 页 / 134 效果 / 168 条模板 / 117 个效果名 / 31 项审计 / 209 项验证 / 50 项 / 801 项 / 175 条断言 / 206 条断言** —— 全部属**历史基线，已作废**，**不得被当作当前事实引用**。现行口径见本文件上面的「2026-12-02 第二轮落地结果」表与 `05-VALIDATION.md` 的「本轮可直接复用的验证命令」表（2026-12-03 实跑值）。### 首轮 Phase 5 留下、**仍然有效**的口径（不在本轮修订范围）

- 静态校验器：纯函数 `validateAnimationTiming(slideXml, ctx)`、永不抛错、零第三方依赖、不反向依赖引擎。
- 7 条规则：cTn@id 唯一 / grpId↔bldLst 双向覆盖（无 bldLst 判 N/A）/ spid 存在 / nodeType 合法 / 首个效果非 afterEffect / presetClass 与 registry 对齐（无配置上下文判 N/A）/ 配置效果数 == 渲染行为段数。
- 写盘闸门落点：`src/gen-xml.ts` 的 `makeXmlSlide()`，默认开启，`pptx.options.validateAnimations = false` 可关；只对含 `<p:timing>` 的页校验；关闭时报告标注「已跳过」并写进动画警告通道，不静默降级。
- 公开类型双写；错误契约 `ERROR: write() error: <页码> <原因>`。
- COM harness 骨架：`scripts/com-verify.ps1` + JSON 到 stdout / 诊断到 stderr / try-finally 严格清理 / 分档超时 / 负向用例（坏 deck 被 PowerPoint 拒绝）/ 不放映。
- COM 断言口径：数量相等 + 逐条属性全等；时长类 ±0.05s；RepeatCount / AutoReverse / trigger 类别精确相等；Duration 期望走「链总时长」口径；`autoRev` 机器不可验证 ⇒ XML 静态断言 + 人工 UAT。
- D-89 退场模板 `fill` 极性回正（`fill="hold"`），走 `scripts/derive-templates.cjs`。

</specifics>

<deferred>
## Deferred Ideas

### 本轮明确留到后续的项（**不在 Phase 5 范围内做**）

- **eslint 存量债**（`src/animations/registry.ts` 22 处、`src/gen-xml.ts` + `src/slide.ts` 7 处）—— 属另一个计划的范围；且 `Object.hasOwn` 一族与仓库 tsconfig 的 `lib`（es2015/es2017.object）冲突，要批量改须先动 tsconfig，属架构级决定。
- **人工 UAT 项**（本阶段只登记 + 给验收步骤，不做）：放映观感（accel/decel 节奏）、WPS-Impress 兼容性、`autoRev` 真实倒放、退场终态可见性、强调族段落构建观感。
- **`duration` 不缩放整条链**（首轮 D-90）—— 只登记为已知缺陷，本阶段不修。
- **库覆盖缺口 (path,63) / (emph,35) / (exit,23)**（首轮 D-40）—— 三组 (presetClass, presetID) 在库内查不到，记为已知缺口。
- **Phase 3 的 9 项 UAT 中需人眼的部分** —— 按 D5-17 重判定后，需人眼的项转人工 UAT，不在本阶段闭环。

</deferred>

---

*Phase: 5-静态校验、PowerPoint 实测与回归测试*
*Context gathered: 2026-11-19*
*Context revised: 2026-12-02*
