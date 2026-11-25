# Phase 2: 动画模板库与效果命名映射 - Context

**Gathered:** 2026-11-24
**Status:** Ready for planning
**Revised:** 2026-11-24 整体重写 —— 口径从「外部文档 117 效果名 / 168 条模板」切换为「WPS/Office 语料 104 页 → 103 条实例键模板」；2026-11-16 版的 D-01…D-23 全部作废，决策编号从 D-01 重新起算。

## Phase Boundary

Phase 2 交付「库内动画资产层」：把 `specs/wps-office-animation/动画XML配置/` 下的 104 页真实 WPS/Office 语料固化为 **103 条占位符化动画模板**（4 个生成物模块 + 1 份 MANIFEST），并提供一个**以实例键为主键**的注册表，对外只暴露 **6 个契约查询面**。一致性由 `node scripts/gen-animation-templates.cjs --check` 的逐字节闸门锁死。

本阶段为 Phase 3（XML 拼接引擎与触发时序）、Phase 4（`slide.addAnimation` 公开 API）、Phase 5（PowerPoint/COM 实测）提供数据层。

不做：拼接引擎（`engine.ts`）、触发时序（`trigger.ts`）、运行时参数校验（`validate.ts`）、公开 API、写盘注入；也不改写 `tests/` 下仍持旧口径的测试文件。

## Requirements (locked via SPEC.md)

**11 requirements are locked.** See `02-SPEC.md` for full requirements, boundaries, and acceptance criteria.

Downstream agents MUST read `02-SPEC.md` before planning or implementing. Requirements are not duplicated here.

**In scope (from SPEC.md):**

- 四个模板模块 `src/animations/entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts`（生成物）
- `src/animations/MANIFEST.json`（生成物）
- `src/animations/registry.ts` 的 6 个契约查询面 + 4 个兼容符号的非契约标注
- 生成与校验脚本：`scripts/gen-animation-templates.cjs`（含 `--check`）、`scripts/assert-animation-templates.cjs`（共享断言 harness）、`scripts/compare-wps-corpus.cjs`（`KEY-MAPPING.md` 生成与 `--check`）
- 语料目录 `specs/wps-office-animation/`（只读权威源，104 页 XML + 映射说明 + 参数总表）
- 效果命名映射：效果名 → 实例键 → 模板正文 的对应关系（`KEY-MAPPING.md`）
- 包发布面守护（`package.json` 的 `files` 白名单）——仅作为禁止项 M1 的守护点

**Out of scope (from SPEC.md):**

- `src/animations/engine.ts` / `trigger.ts` / `validate.ts` 的运行时语义 —— 归 Phase 03/04/05
- `tests/` 下仍持旧口径（117|168、旧效果名如 `fadeIn`）的测试文件改写 —— 归 Phase 03/04/05（R7 裁定；本阶段只提供 `--check` 闸门）
- 语料本体的扩充、清洗或再采集 —— 语料只读；增删必须重新生成并提交（R11）
- 运行时 `direction` / `params` 能力 —— 方向已折进动画键名，参数白名单为空（R5）
- 动画视觉保真度调优或模板改写 —— 模板正文原样来自语料，Phase 02 不改写语料语义
- 旧样本 `动画示例.xml` 与 `scripts/copy-real-samples.cjs` —— 不在契约内（前者未被 git 跟踪，后者已下线）
- npm 发布流程 / 打包脚本改造 —— 发布面只需保持 `files` 白名单不被语料污染（M1），不改造发布流水线

## Implementation Decisions

### 闸门与测试落点

- **D-01:** 本阶段不改写也不新增 `tests/` 下的测试文件，只交付 `--check` 闸门 — **Reversibility:** reversible — 旧口径测试由 Phase 03/04/05 改写，届时本阶段不产生任何需要回滚的测试资产
- **D-02:** `gen:animations:check` 一条命令干两件事：先逐字节比对 5 个生成物与磁盘，再对 103 条模板逐条跑共享断言 `assertTemplate` — **Reversibility:** reversible — 拆成两条 npm script 只是映射层改动，断言逻辑不复制（唯一实现仍在 `scripts/assert-animation-templates.cjs`）
- **D-03:** `gen:animations:check` 与 `corpus:check` 两条并列、互不依赖、都要跑 — **Reversibility:** reversible — 覆盖面不同（生成物 vs 语料 ↔ 文档表 ↔ MANIFEST），串行或合并只改 npm scripts 与验证清单
- **D-04:** 验证报告的通过依据 = 双闸门全绿；`node tests/run-all.cjs` 现状 17 files / 16 failed 原样记录并注明成因是旧口径、归属 Phase 03/04/05 — **Reversibility:** reversible — 下游先改测试后基线随之更新

### 生成器归并规则

- **D-05:** 同键不同模板体时**收集全部冲突后一次报出**（键名 + 页码对 + 差异行号），不再遇首个即中断 — **Reversibility:** reversible — 现状 fail-fast 只在 `scripts/gen-animation-templates.cjs:412` 一处，改回是局部改动；复杂度只在「冲突收集的数据结构」
- **D-06:** 错误前缀**全仓统一**为 `ERROR: <来源>() error: <原因>`（以 `registry.ts` 的 `resolverError` 为模板），生成器、对比脚本、断言 harness 一并改造；断言 harness 额外挂载的 `error.code` 保留 — **Reversibility:** costly — 触及 `scripts/gen-animation-templates.cjs`、`scripts/compare-wps-corpus.cjs`、`scripts/assert-animation-templates.cjs` 三处错误文案与既有日志解析约定，下游若已按旧文案匹配需同步
- **D-07:** 计数真相源留在 `scripts/gen-animation-templates.cjs`（已 `module.exports` 出 `LIBRARY_COUNTS` / `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` / `EXPECTED_CORPUS_KEYS` / `EXPECTED_CORPUS_BODIES`），下游 03/04/05 直接 require 取值，不复制数字 — **Reversibility:** reversible — 迁到独立 JSON 只影响引用点；搬进 `registry.ts` 会破坏「恰 11 个导出」约束，故不做
- **D-08:** 第 64/65 页共用 `emphasis_grow_shrink_grow_vertical` 用 MANIFEST 的 `slides: [64, 65]` + `notes` 表达，不改 MANIFEST 形状、不加 `sourceSlide` 字段 — **Reversibility:** costly — MANIFEST 形状已被 R9 锁定且被 Phase 03/04/05 读取，改形状需回 SPEC 追认

### 6 个查询面的错误契约

- **D-09:** 未知效果名的错误里全部 103 个可用名**按族分组并分行**（emphasis / entrance / exit / path，每组标条数），仍不截断 — **Reversibility:** reversible — 只改文案排版，R4 的「不截断」不变 — **2026-11-24 编排器修订（分族轴校正）**：原轴写作 type 轴（in / attention / out / path），但 02-SPEC.md AC-04 / AC-30 要求可用名清单按全局字典序排列，且实测恰 8 个 entrance_spin_* 为 presetClass=emph / type=attention，type 轴展平后与全局字典序冲突，仅模板族轴（emphasis / entrance / exit / path）可满足 AC-30；D-09 的实质要求（列全 103 名 / 按族分组分行 / 每族标条数 / 不截断）不变
- **D-10:** `registry.ts` 的错误加机器可读 `error.code`，并在文案首部带 `[E-ANIM-…]` 标记 — **Reversibility:** costly — 对外契约面新增 code，下游若按文案匹配需同步，故 code 与文案同时给
- **D-11:** **分层抛错**：只读查询面（`getRegistryEntry` / `getEffectByPreset` / `listEffects`）查不到时返回 `undefined` / `{found:false}` / 数组，**不抛错**；只有解析面（`resolveEffect` / `getTemplateByPresetKey`）抛错 — **Reversibility:** one-way — 这是对外契约语义，Phase 04 的 `slide.addAnimation` 与下游调用方的 try/catch 预期都按它设计，中途改语义要连带改调用方
- **D-12:** `resolveEffect` 的 `direction` / `params` 三条边界**写死并落成可执行检查**：① `opts` 出现 `direction` 键且值不是 `undefined`（含 `null` / 空串）一律报错；② `params` 传 `{}` 或不传都不报错；③ `params` 传任意键一律报错（白名单为空） — **Reversibility:** costly — 严格度直接决定调用方写法，放宽/收紧都要改检查与文案

### 契约边界与发布守护

- **D-13:** 4 个非契约符号（`DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `listParamsKeysForPresetKey` / `validateParamsForPresetKey`）在 `registry.ts` 集中到「非契约兼容层」区块并各加 `@deprecated` 说明（仅保留以匹配 engine/trigger/validate 的签名、不在 6 个契约面内、不得新增调用） — **Reversibility:** reversible — 注释与区块整理，不改行为；这 4 个符号都被 `engine.ts` / `index.ts` 真实 import，删除会破坏编译
- **D-14:** 「registry.ts 恰 11 个导出」放进 `--check` 闸门做**机器守卫**（运行时导出名集合多一个少一个都失败） — **Reversibility:** costly — 闸门变严后下游任何新增导出都会红，这是刻意的 fail-closed，需要下游知情
- **D-15:** M1 的发布面守护放进 `gen:animations:check`：断言 `package.json` 的 `files` 恰为 `["dist", "types"]` 且语料目录 `specs/wps-office-animation/` 未出现在任何发布字段里 — **Reversibility:** reversible — 检查项独立，迁移到别的脚本不牵动生成逻辑
- **D-16:** 4 个非契约符号的**物理删除**归下游 Phase 03/04/05，删除条件 = `engine.ts` / `trigger.ts` / `validate.ts` 不再 import 且下游有覆盖新路径的测试 — **Reversibility:** reversible — 条件写在本文件，删除时机由下游决定

## Claude's Discretion

- `E-ANIM-*` 错误码的具体命名与粒度（未知效果名 / 保留名 / type 不匹配 / direction 不接受 / params 不接受 / 未知 presetKey 各一枚）
- `--check` 内部的执行顺序（逐字节比对 → 103 条 `assertTemplate` → registry 11 导出集合断言 → `package.json` files 断言）
- 冲突收集的数据结构与错误文案排版（键名 + 页码对 + 差异行号）
- 可用名分组的行首标签写法（族名 + 条数）
- 断言 harness 的 `fail()` 是否在统一前缀的同时保留 `error.code`

## Canonical References

**Downstream agents MUST read these before planning or implementing.**

### 需求与规划基线

- `.planning/phases/02-animation-template-library/02-SPEC.md` — 11 条锁定需求（R1–R11）、In/Out of scope、71 条验收（AC-01 – AC-71）、禁止项 M1–M3
- `.planning/PROJECT.md` — 项目定位与 v1.1 里程碑
- `.planning/REQUIREMENTS.md` — v1 的 21 条需求（TPL-01 / TPL-02 / TPL-05 等，仍持 117/168 旧口径）
- `.planning/ROADMAP.md` — Phase 2 段（仍持旧口径；本 SPEC 取代其数字，但本阶段不改该文件）
- `.planning/STATE.md` — 当前状态

### 语料（唯一权威源，只读）

- `specs/wps-office-animation/动画XML配置/` — 104 页 `slideNNN_<动画键>_<方向>.xml`，真实 `p:timing` 片段 + 注释头；生成器唯一输入
- `specs/wps-office-animation/动画XML配置/README.md` — 语料说明
- `specs/wps-office-animation/WPS与Office动画映射说明.md` `5` — 104 行人工维护的「效果名 → 实例键三元组」表，`corpus:check` 的比对对象
- `specs/wps-office-animation/WPS与Office动画参数总表.xlsx` — 参数总表
- `specs/wps-office-animation/KEY-MAPPING.md` — 生成物（效果名 → 实例键 → 模板正文），由 `scripts/compare-wps-corpus.cjs` 产出

### 源码

- `src/animations/registry.ts` — 6 个契约查询面 + `ANIMATION_REGISTRY` + 4 个非契约兼容符号 + `escapeTemplateValue`
- `src/animations/entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts` — 4 个生成物模板模块
- `src/animations/MANIFEST.json` — 生成物清单（`manifestVersion` 2，counts 103 / 104 / 56-22-24-1）
- `src/animations/index.ts` — 对内再导出（`listParamsKeysForPresetKey` / `validateParamsForPresetKey`）
- `src/animations/engine.ts` — Phase 03 的运行时引擎（占位符回填、方向参数引用面）
- `src/animations/validate.ts` / `src/animations/trigger.ts` — Phase 04/05 的运行时语义

### 脚本与仓库配置

- `scripts/gen-animation-templates.cjs` — 唯一生成器（`--check` 闸门；计数真相源）
- `scripts/assert-animation-templates.cjs` — 共享断言 harness（`assertTemplate`，①–⑤ + ⑤-b）
- `scripts/compare-wps-corpus.cjs` — 语料 ↔ `5` 文档表 ↔ MANIFEST 三方比对（`--check` 闸门）
- `scripts/paths.cjs` — 路径常量（仍导出已下线的 `SAMPLE_XML` / `assertSampleExists`）
- `package.json` — npm scripts（`gen:animations` / `gen:animations:check` / `corpus:map` / `corpus:check`）与 `files` 白名单 `["dist", "types"]`（M1 守护点）

### 前序阶段上下文

- `.planning/phases/03-xml/03-CONTEXT.md` — Phase 03 决策（方向写法 A/B、幅度参数只校验、repeatCount 等落最内层 `cTn`）
- `.planning/phases/04-api/04-CONTEXT.md` — Phase 04 决策（`validate.ts` 纯函数、零第三方依赖）
- `.planning/phases/05-powerpoint/05-CONTEXT.md` — Phase 05 决策（规则 6 的 registry 对齐校验、模板修复走生成脚本）

### 代码库地图

- `.planning/codebase/CONVENTIONS.md` — 代码风格（Prettier printWidth 100 / single quotes / semicolons / trailing commas all / arrowParens always）
- `.planning/codebase/ARCHITECTURE.md` — builder 模式、两阶段序列化、`encodeXmlEntities()`、错误策略、单位 EMU
- `.planning/codebase/TESTING.md` — 测试约定（`tests/run-all.cjs` 与 `loadTsModule` 加载机制）

## Existing Code Insights

### Reusable Assets

- `escapeTemplateValue()`（`src/animations/registry.ts:712`）— 占位符回填的唯一转义路径（SPEC R10），底层是 `encodeXmlEntities()`
- `assertTemplate()`（`scripts/assert-animation-templates.cjs:169`）— 共享断言 harness，①–⑤ + ⑤-b 全部实现，且已挂在生成路径上（`scripts/gen-animation-templates.cjs:407`）
- `ANIMATION_REGISTRY` / `TEMPLATE_TABLES`（`src/animations/registry.ts:171` / `:155`）— `Object.create(null)` 建表，原型安全
- `FORBIDDEN_EFFECT_NAMES`（`registry.ts:197`）+ `hasOwnProperty` 判定（`registry.ts:457`）— 保留名原型防御分支
- `PLACEHOLDER` 常量与 `placeholderize()`（`scripts/gen-animation-templates.cjs`）— 6 个占位符的唯一来源
- `listPresetKeys()`（`registry.ts:275`）— 全部实例键排序清单，错误文案与分组共用

### Established Patterns

- 错误工厂 `resolverError(api, reason)` → `ERROR: <api>() error: <原因>`（`registry.ts:264-267`）—— 本次定为全仓统一模板（D-06）
- 生成器只读语料、逐字节幂等（`--check` 才能当闸门）、只改属性「值」不改属性「顺序」、不引入 XML 解析器
- 断言以抛异常表达，调用方自决退出码（`scripts/assert-animation-templates.cjs`）
- 只读查询面返回快照对象，不改注册表、不改模板表
- Prettier：printWidth 100、single quotes、semicolons、trailing commas all、arrowParens always

### code_context

| 集成点 | 位置 | 关系 |
|---|---|---|
| registry → engine | `src/animations/engine.ts:97,98,103` | import `DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` / `validateParamsForPresetKey`（非契约符号的真实消费点） |
| registry → index | `src/animations/index.ts:13,14` | 再导出 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` |
| engine 渲染期回填 | `src/animations/engine.ts` | `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`，另有 `__ENDDELAY__`（SPEC R10 未列，归 Phase 03） |
| 生成路径 | `scripts/gen-animation-templates.cjs` → `src/animations/{entrance,emphasis,exit,path}.ts` + `src/animations/MANIFEST.json` | 唯一生成路径，never hand-edit |
| 映射表生成 | `scripts/compare-wps-corpus.cjs` → `specs/wps-office-animation/KEY-MAPPING.md` | 生成 + `--check` 比对 |
| npm 闸门 | `package.json` scripts | `gen:animations:check` / `corpus:check` |
| 发布面 | `package.json` `files` ↔ `specs/wps-office-animation/` | M1 守护点（本阶段加断言） |

### Integration Points

- `src/animations/registry.ts` ↔ `src/animations/engine.ts` / `src/animations/index.ts` — 4 个非契约符号的 import 面（D-13 的兼容层边界来源）
- `scripts/gen-animation-templates.cjs` → `src/animations/*.ts` + `MANIFEST.json` — 唯一生成路径
- `scripts/compare-wps-corpus.cjs` → `specs/wps-office-animation/KEY-MAPPING.md` — 唯一映射表来源
- `package.json` → npm scripts → 双闸门；`package.json` `files` → M1 守护点

## Specific Ideas

- 错误码命名空间 `E-ANIM-*`：未知效果名 / 保留名 / type 不匹配 / direction 不接受 / params 不接受 / 未知 presetKey 各一枚（最终命名实现时定）
- 可用名分组的行首标签形态：「入场 in（56 个）：…」
- 冲突错误文案形态：「键 X：第 64 页与第 65 页正文不同，首个差异在第 N 行」
- `--check` 内部顺序：逐字节比对 → 103 条 `assertTemplate` → registry 11 导出集合断言 → `package.json` files 断言
- MANIFEST `notes` 措辞：显式写「第 64/65 页共用 `emphasis_grow_shrink_grow_vertical`，正文取第 64 页」

## Deferred Ideas

- `tests/` 下 6 个仍持旧口径（117|168、旧效果名如 `fadeIn`）的测试文件改写 → Phase 03/04/05（SPEC R7 裁定）
- `registry.ts` 新增 `E-ANIM-*` 错误码的分支行为测试 → Phase 03/04/05（本阶段不碰 `tests/`，只在闸门与本文件落检查）
- 4 个非契约符号的物理删除 → Phase 03/04/05（删除条件见 D-16）
- `scripts/paths.cjs` 的 `SAMPLE_XML` / `assertSampleExists` 残留 → 不属本阶段
- `src/animations/engine.ts:320` / `:472` / `:1563` 三处「117 条效果 / 168 张模板」注释 → 不属本阶段
- `engine.ts` 渲染期的第 7 个占位符 `__ENDDELAY__`（SPEC R10 只列 6 个）→ 属 engine 侧语义，归 Phase 03
- 旧样本 `动画示例.xml` 与 `scripts/copy-real-samples.cjs` 已下线（SPEC Out of scope），后续清理另立任务
- `.planning/REQUIREMENTS.md`（TPL-01 / TPL-02 / TPL-05）与 `.planning/ROADMAP.md` Phase 2 段的 117/168 旧口径同步 → 本 SPEC 已取代其数字，但本阶段不改这两个文件
- 本次 `node tests/run-all.cjs` 的 17 files / 16 failed 现状记录 → 归 Phase 03/04/05

---

*Phase: 2-动画模板库与效果命名映射*
*Context gathered: 2026-11-24*
