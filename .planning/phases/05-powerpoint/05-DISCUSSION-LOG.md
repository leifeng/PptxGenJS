# Phase 5: 静态校验、PowerPoint 实测与回归测试 - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-12-02
**Phase:** 05-静态校验、PowerPoint 实测与回归测试
**Areas discussed:** 基线归一（168/117/122/134 → 现值）、审计测试组 4 与 demo 回归、entrance_appear 零链口径、环境门控与 UAT 收口

**Context:** 本轮为 Phase 5 的**修订轮**。Phase 5 已于 2026-11-20 收口（8/8 计划、验证 passed），但 Phase 04 于 2026-12-01/02 重新讨论并重新执行，模板库从 168 条重建为 103 条、方向面与 `type` 透传退役。Phase 5 的 CONTEXT、审计测试与 COM 期望清单未同步，实测复现多处红。用户在「更新已有 context」与「四个领域全谈」两个选择上都选了推荐项。

---

## 基线归一（168/117/122/134 → 现值）

| Option | Description | Selected |
|--------|-------------|----------|
| 全刷成 103，并标注 168 已作废（推荐） | PROJECT.md / ROADMAP.md / REQUIREMENTS.md / 05-CONTEXT.md 里的 168 全部改成 103（entr 56 / emph 22 / exit 24 / path 1），并写明「168 是 Phase 2 重建前的旧口径，已作废」 | ✓ |
| 只改 05-CONTEXT.md，其余不动 | Phase 5 只管自己那份上下文，项目级文档留给后续里程碑收口 | |
| 168 和 103 并存，加口径对照表 | 两套数都留着，另加一张「口径变更史」表 | |

**User's choice:** 全刷成 103，并标注 168 已作废
**Notes:** 作废原因是 Phase 2 的语料重建（104 页切片 ⇒ 103 条实例键），不是需求缩减。

| Option | Description | Selected |
|--------|-------------|----------|
| 作废，改写成「103 个实例键全部可查」（推荐） | 117 是「传入参数说明文档」那份外部文档的效果名数，与库内实例键不是一套口径（Phase 04 D-18 已确认上游 103 条与库内 103 条一一对应） | ✓ |
| 保留 117，另建外部文档映射表 | 承认库内只覆盖 103，另做一份对照表并把「对照表全覆盖」写进回归 | |
| 保留 117 作为 deferred | 登记为后续里程碑的独立项，本轮不动需求表述 | |

**User's choice:** 作废，改写成「103 个实例键全部可查」
**Notes:** 117 不作废其外部文档出处，只是不作回归基准。

| Option | Description | Selected |
|--------|-------------|----------|
| 从 demo 脚本导出常量，测试只读不改（推荐） | demo 脚本导出 EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL，审计测试读它、不再硬编码 | ✓ |
| 测试里硬编码新数 108/111 | 最直接，和现在结构一致 | |
| 不算基线，改为「结构不变量」断言 | 不断言具体页数/效果数，改断言结构关系 | |

**User's choice:** 从 demo 脚本导出常量，测试只读不改
**Notes:** 治本 —— 122/134 的漂移正是因为 demo 与测试各写了一份数。

| Option | Description | Selected |
|--------|-------------|----------|
| 42 页是 PowerPoint 提取物、104 页是 WPS 语料，两份都留、分别标注（推荐） | 42 页验证「真实产物全绿」，104 页是库模板唯一来源 | ✓ |
| 统一到 104 页，弃用 42 页 | 只留库内语料口径 | |
| 42 页不动，只改标注 | 改动最小 | |

**User's choice:** 两份都留、分别标注
**Notes:** 上下文里把两份语料的角色写清楚，不再混用「42 页」「104 页」。

---

## 审计测试组 4 与 demo 回归

| Option | Description | Selected |
|--------|-------------|----------|
| 从 demo 脚本导出常量（推荐） | demo 脚本导出常量，审计测试读它、不再硬编码 | ✓ |
| 审计测试硬编码 108/111 | 把测试里的 122/134 直接换成 108/111 | |
| 组 4 改为只断言「结构不变量」 | 不断言具体页数/效果数 | |

**User's choice:** 从 demo 脚本导出常量
**Notes:** 与「基线归一」里选定的方向一致。

| Option | Description | Selected |
|--------|-------------|----------|
| 组 4 进 npm test 常态（推荐） | 组 4 只 spawn demo 脚本、不依赖 PowerPoint、不依赖外部语料 | ✓ |
| 留在环境变量里，只修数字 | 保持现状的「默认跳过」形态 | |
| 组 4 进常态，但允许无 demo 环境下跳过 | 进常态；环境问题时打印 SKIPPED + exit 0 | |

**User's choice:** 组 4 进 npm test 常态
**Notes:** 今天已经证明：门控内的段能红 5 项，而 npm test 一声不响。

| Option | Description | Selected |
|--------|-------------|----------|
| 任何效果生成失败 ⇒ demo 立即失败、不写产物（推荐） | fail fast：某个效果挂不上就不产出 pptx、退出码非零 | ✓ |
| 保留容错，但把失败显式计入基线 | demo 继续跑完并写出 pptx，但基线断言要断言「生成失败条目数 == 0」 | |
| demo 不再要求每个效果都能上页 | 承认「每效果一页」不是硬要求 | |

**User's choice:** 任何效果生成失败 ⇒ demo 立即失败、不写产物
**Notes:** 现状是失败仍写出了 pptx（1028675 字节、108 页 107 页带动画）—— 残缺 deck 存在比不存在更糟。

| Option | Description | Selected |
|--------|-------------|----------|
| demo 按模板能力给 duration（推荐） | demo 读模板的 defaultDuration / chainLength：零链模板给 1（原生）、其余给 500 | ✓ |
| demo 跳过零链模板 | entrance_appear 不进「每效果一页」结构，基线变 102 | |
| 引擎放宽零链模板的 duration | 让 entrance_appear 接受任意 duration | |

**User's choice:** demo 按模板能力给 duration
**Notes:** 103 个效果一个不落。

---

## entrance_appear 零链口径

| Option | Description | Selected |
|--------|-------------|----------|
| 口径不动，零链就是零链（推荐） | 引擎拒绝是正确行为（防除零），demo 单方适配即可 | ✓ |
| 引擎放宽：任意 duration 都按 1ms 渲染 | 对调用方更宽容，但引入「用户给的值被静默忽略」 | |
| 零链模板单独降级并出声 | 不再抛错，降级成「按 1ms 渲染」+ warning 通道 | |

**User's choice:** 口径不动，零链就是零链
**Notes:** 与 PROJECT.md「降级必须出声」「退役面必须主动拒绝」的硬规则一致。

| Option | Description | Selected |
|--------|-------------|----------|
| 从 MANIFEST / 注册表读（推荐） | 注册表导出模板元信息（defaultDuration / chainLength），demo 与测试都从那里读 | ✓ |
| demo 里写一张例外表 | demo 内部维护一张「哪些效果只吃 1ms」的名单 | |
| 引擎导出「本模板的建议时长」 | 新增公开查询接口 | |

**User's choice:** 从 MANIFEST / 注册表读
**Notes:** MANIFEST.json 已是库容唯一真相源，不新增第二份数据。

| Option | Description | Selected |
|--------|-------------|----------|
| 值得：单独一条零链回归断言（推荐） | 加一条断言：「零链模板用非 1ms duration ⇒ 报错点名」，以及「用 1ms ⇒ 通过」 | ✓ |
| 不值得：靠 demo 全量覆盖就行 | 不单独加断言 | |
| 值得：但归到库完整性断言里 | 不新增测试文件 | |

**User's choice:** 值得，单独一条零链回归断言
**Notes:** 这类口径最容易在后续重构中被无声改掉（首轮 05-05 就改过退场族的 fill 极性）。

| Option | Description | Selected |
|--------|-------------|----------|
| 效果名 → 注册表元信息 → 默认时长（推荐） | demo 遍历注册表时同时拿到 defaultDuration | ✓ |
| demo 统一用 500，零链的单独 if 一次 | 实际与上一项同一口径，区别在代码形态 | |

**User's choice:** 效果名 → 注册表元信息 → 默认时长

---

## 环境门控与 UAT 收口

| Option | Description | Selected |
|--------|-------------|----------|
| 全部修：期望值重生 + 族判定改用库内 presetClass + full 基线改读导出常量（推荐） | 三处根因一起修 | ✓ |
| 只修期望值与 full 基线，族判定维持数值区间 | 族错判会让 1 条断言长期红着 | |
| 把这 10 条标为 known-issue，不修 | 登记进 deferred-items | |

**User's choice:** 全部修
**Notes:** VLD-02 的核心合同（效果数一致）今天是对的，失败都在辅助断言上。

| Option | Description | Selected |
|--------|-------------|----------|
| 先取证再决定：查 XML 实际写了什么（推荐） | 先跑取证探针确认 accel/decel 到底落没落到 XML | ✓ |
| 直接按「COM 读不到」处理 | 沿用 STATE.md 里那条已记录的结论 | |
| 先修引擎再说 | 假设是引擎没落地 | |

**User's choice:** 先取证再决定
**Notes:** 取证结论见下方「accel/decel 定案」。

| Option | Description | Selected |
|--------|-------------|----------|
| 仓内可跑的段全部进 npm test 常态，COM 留环境变量（推荐） | 42 页语料段 + 审计组 1/2/4 进常态；COM 套件必须留门控 | ✓ |
| 全部进常态，COM 检不到 Office 就 SKIP | COM 段也进 npm test | |
| 维持全部门控，只把数字修对 | 不动门控形态 | |

**User's choice:** 仓内可跑的段全部进 npm test 常态，COM 留环境变量
**Notes:** 原则：凡是只依赖仓内夹具的断言，一律常跑；只依赖外部环境的才门控。

| Option | Description | Selected |
|--------|-------------|----------|
| 本轮把能机器化的都机器化，人工项明确登记为人工 UAT（推荐） | COM 段能机器化的接上；真需人眼的写成「人工 UAT 项」并给验收步骤 | ✓ |
| 只修代码缺陷，UAT 留给 /gsd-verify-work 5 | 本轮只修可机器验证的 | |
| 三条 WR 单独排一轮 | WR-01/02/03 走 /gsd-code-review 05 --fix | |

**User's choice:** 本轮把能机器化的都机器化，人工项明确登记为人工 UAT
**Notes:** Phase 3 的 9 项逐条重新判定：已 machine-verified 的标已验证，待人眼的给步骤。

### accel/decel 定案（取证后追问）

| Option | Description | Selected |
|--------|-------------|----------|
| 定案为 COM 读回限制：期望值按实际重生（推荐） | 引擎不动，期望值按实测重生，caliberNotes 写明 cBhvr 层机器不可验证 | ✓ |
| 反过来：把曲线改写到效果级，让 COM 读得出 | 改引擎让 accel/decel 落到带 presetID 的效果级 cTn | |
| 两条都要：改引擎 + 重生期望值 | 既让 COM 读得出，又重生期望值 | |

**User's choice:** 定案为 COM 读回限制：期望值按实际重生
**Notes:** 取证链：配置确实落进 XML（`accel="50000"`），落层与真实 PowerPoint 语料逐条一致（真实导出 slide30 的 path_right 曲线在效果级 ⇒ COM 读得 0.5 ✔；slide34 的 entrance_bounce 曲线在 cBhvr 层 ⇒ COM 读得 0 ✘）。`path_right` 是 103 条模板里唯一的例外，它恰好是 COM 唯一能读对的那个 —— 差别在**层**，不在引擎。

### 族判定的 presetClass 来源（追问）

| Option | Description | Selected |
|--------|-------------|----------|
| harness 直接解 pptx 读 slideN.xml 的 presetClass（推荐） | 族直接来自产物 XML，与静态校验清单同源同口径；EffectType 数值区间启发式整条退役 | ✓ |
| 改用 COM 的 Effect.EffectInformation | 用 COM 按 UI 分类判族，不动文件读取 | |
| 在 expected.json 里带上每条效果的 presetClass | 由生成器写入期望清单，harness 查表 | |

**User's choice:** harness 直接解 pptx 读 slideN.xml 的 presetClass
**Notes:** 不采用 EffectInformation（UI 分类 vs OOXML 家族，两套口径不一定对齐）；不采用写进 expected.json（族判定依赖期望清单而非产物，产物族错了就查不出来）。

---

## Claude's Discretion

- 函数与文件的具体命名、JSON 字段命名、PowerShell 脚本内部结构、测试用例的组织方式与断言写法、fixHint 文案措辞、规则常量表的内部排布、校验清单在文档中的呈现细节。
- `03-UAT.md` 9 项逐条重判定的**措辞**（判定的**归属**已锁定：能机器化的机器化，需人眼的转人工 UAT 并给步骤）。
- 零链回归断言落在 `tests/animation-regression.test.cjs` 还是 `tests/animation-validation.test.cjs`。

## Deferred Ideas

- eslint 存量债（registry.ts 22 处、gen-xml.ts + slide.ts 7 处）—— 属另一个计划的范围；`Object.hasOwn` 一族与仓库 tsconfig 的 `lib` 冲突，要动属架构级决定。
- 人工 UAT 项（放映观感 / WPS-Impress 兼容 / `autoRev` 真实倒放 / 退场终态可见性 / 强调族段落构建观感）—— 本阶段只登记 + 给验收步骤。
- `duration` 不缩放整条链 —— 只登记为已知缺陷。
- 库覆盖缺口 (path,63) / (emph,35) / (exit,23) —— 记为已知缺口。
