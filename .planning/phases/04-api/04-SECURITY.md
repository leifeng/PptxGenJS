---
phase: "04"
slug: "api"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-12-01"
---

# Phase 04 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

> **登记来源（register_authored_at_plan_time: true）。** 本阶段四份计划（04-01 / 04-02 / 04-03 / 04-04）全部带可解析的 `<threat_model>` 块（04-01:298、04-02:201、04-03:251、04-04:275），登记直接取自计划期登记，未走 retroactive-STRIDE。四份 SUMMARY 均无 `## Threat Flags` 段（已逐份检索），无额外 threat flags 并入。
>
> **本文件是该阶段的第一份 SECURITY.md**（此前从未生成），不承接任何旧轮登记。
>
> **本阶段安全面。** Phase 2 交付动画库（数据）、Phase 3 交付 XML 组装引擎，本阶段交付的是**调用方 API 面的收窄与写盘注入路径的拆除**：`config.type` 从「校验输入」降级为「不读、不验、不透传」的标签（路线 A / D-19 / D-21），写盘期唯一的 `extensions.effectOptions.direction` 读取路径被整条删除（D-11 / D-17），公开类型注释与项目文档同步到现行口径。**本阶段没有新增任何接受调用方 XML 片段的入口**：`<p:timing>` 里的模板正文一律来自仓内生成物（`src/animations/{entrance,emphasis,exit,path}.ts` + `MANIFEST.json`，由 `scripts/gen-animation-templates.cjs` 从 104 页语料生成并以 SHA-256 闸门锁定），调用方只能提供**效果名（注册表键）**、**数值**（duration / delay / 扩展参数）与**对象 id**。因此「调用方 XML 片段拼进 timing」这一攻击面在本阶段是**入口不存在**，而不是「有入口但转义不足」——逐条依据见文末「观察项」。

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| 调用方 config → `slide.addAnimation` | 上游 `animations[]` 与手写配置携带的每个键都是不可信输入；`type` 是上游按 UI 面板分组的值，与 OOXML 家族语义不对齐（04-01） | 效果名 / presetKey、type、duration、delay、trigger、easing、fill、params、extensions |
| 注册表 → 引擎 → 写盘层 | 三处 `resolveEffect` 调用点各自独立决定要不要把 `type` 透传下去；任一处理错误都会让族或错误契约分叉（04-01） | resolveEffect 选项对象（direction / params） |
| 守卫脚本 ↔ `registry.ts` | 守卫是外部契约的独立副本；registry.ts 改语义时守卫必须同步翻面（04-01） | 导出面、错误码表、拒绝顺序 |
| 配置里的 `extensions` → 写盘期 ctx | `extensions` 是自由形状的不可信对象（历史字段、自定义键、非纯对象）；任何一次「顺手读一个键」都会把未知键变成语义输入（04-02） | extensions.* 的任意键与值 |
| 逐条解析失败 → 整页 ctx | 单条解析失败会让**整页**校验上下文退化，影响面从一条配置放大到一页（04-02） | `AnimationValidationContext`（R6 / R7 的输入） |
| 写盘期 warning → 用户可见诊断 | 降级 warning 是唯一告知渠道；伪降级产生的是噪音而非信号（04-02） | 降级 warning 文案 |
| 公开类型注释 → 调用方心智模型 | 注释是调用方唯一的契约说明；注释说「不一致会抛错」而代码不抛，会让调用方写死防御性代码或剥掉上游字段（04-03） | JSDoc / 类型注释 |
| 两份镜像 → 双写断言 | 只改一侧意味着另一侧继续骗人，而读者多半只看 `types/index.d.ts`（04-03） | `src/core-interfaces.ts` ↔ `types/index.d.ts` |
| PROJECT.md → 后续阶段的规划者 | 项目文档的旧口径会被下一轮规划当成权威引用，形成口径漂移（04-03） | 参数面那一行 |
| 上游 `animations[]` → addAnimation | 上游载荷是仓外不可信输入：六字段全带、可能带旧面板分类的 type、可能带历史 extras 键（04-04） | id / elId / effect / type / duration / trigger |
| 回归断言 → 后续改动者 | 回归是唯一能阻止「下一轮把 type 断言加回去」的机制；空洞断言比没有断言更危险（04-04） | 断言覆盖面 |
| 阶段闸门 → 交付判定 | 闸门输出是「产物逐字节不变」的唯一证据；绕过闸门的绿灯等于没有绿灯（04-04） | 七条闸门命令的退出码与统计行 |
| 模板占位符 → `<p:timing>` 正文 | 9 个占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`）是调用方意图落进 XML 的唯一插值点（Phase 3 交付，本阶段收窄为「只剩数值与模板派生值」） | 数值词法串、nodeType（模板派生） |

---

## Threat Register

Status legend: `closed` = 控制既存在于交付代码，**又**在本次复核中以实测证据验证过。

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-04-01 | Tampering | `src/animations/registry.ts`（`resolveEffect` 删段） | high | mitigate | 删除断言时只删 type 段与只服务它的常量，direction / params 两段逐字保留；守卫继续逐个断言这两段的错误码与文案要点（删多了立刻红）。<br>**Verified:** `registry.ts:561-589` 的 `resolveEffect` 只剩三段——`:564-566` 未知效果名 → E-ANIM-101/102、`:568-576` direction → `ERROR_CODES.DIRECTION_REJECTED`（E-ANIM-104）、`:578-579` → `validateParams`（`:340-355`，E-ANIM-105）；`options.type` 与 `VALID_TYPES` 全文 grep 为 0（HEAD 基线 5 / 4）；`listEffects(type?)` 的只读过滤面保留，族真相源 `FAMILY_BY_CLASS` 未动。守卫 `:501-520` 断言「type+direction+params」与「direction+params」两种组合的首个错误码都是 `codes.DIRECTION_REJECTED`（direction 先于 params），本次实跑 `node scripts/assert-registry-contract.cjs` → `OK: registry contract guard passed (exports=7, tracked key=exit_fade)`，退出码 0。 | closed |
| T-04-02 | Repudiation | 错误码表（`ERROR_CODES` 与 `EXPECTED_ERROR_CODES`） | high | mitigate | 两个 E-ANIM 定义行在 `registry.ts` 与守卫里都必须各恰好 1 处，防止「删断言时顺手删码」导致契约面在无记录的情况下缩窄。<br>**Verified:** `grep -c 'E-ANIM-10[0-9]'` 在 `src/animations/registry.ts` = **7**、在 `scripts/assert-registry-contract.cjs` = **7**（即 101..107 各恰好 1 处）；两表内容逐字对照：registry `:269-283` 的 `ERROR_CODES` 与守卫 `:71-78` 的 `EXPECTED_ERROR_CODES` 都是同七个码，其中 `TYPE_MISMATCH: 'E-ANIM-103'`（registry:275 / 守卫:74）与 `INVALID_TYPE: 'E-ANIM-107'`（registry:283 / 守卫:78）**只保留定义、已无 throw 点**（`codes.TYPE_MISMATCH` / `codes.INVALID_TYPE` 在守卫里的引用计数为 0）。守卫期望表本次零 churn 并实跑 OK。 | closed |
| T-04-03 | Information disclosure | 公开类型注释与库文档口径 | medium | mitigate | 同步订正 registry 与 engine 的 JSDoc，并收口 core-interfaces / types/index.d.ts / slide.ts 的注释，确保文档不再声称已废止的校验。<br>**Verified:** registry `:546-559` 明确写「② `type` 被**忽略**（D-19 路线 A）：容忍但不生效」；engine `:34 / :423 / :557` 等注释改到路线 A；core-interfaces `:2195 / :2244` 与 types `index.d.ts` 对应两处注释逐字同步为「容忍但不生效」；`grep 'type 与家族'` @ `src/slide.ts` = 0。旧措辞（`Expected effect family` / `has to match the resolved family` / `type 与家族` / `与家族一致`）在 `src/*.ts` 与 `types/` 下命中 **0** 处；唯一残留是 `src/bld/**` 编译产物（见「观察项」，属发布时重建的生成物，不在本阶段 files_modified 内）。 | closed |
| T-04-04 | Tampering | `src/gen-xml.ts` 的 `resolveAnimationContextEffect`（extensions 读取面） | high | mitigate | 删除唯一读取 `extensions.effectOptions.direction` 的函数，写盘期 `resolveEffect` 选项只剩 `params`；回归断言把「effects.length 必须为 1」变成可执行闸门。<br>**Verified:** `gen-xml.ts:2104-2143` 全文只剩一处 `resolveEffect` 调用，选项对象**只有一个键** `params: config.params`（`:2127-2129`），`:2124-2126` 的注释写明 type / 未知 extensions / direction 三条退役口径；`grep 'extensions.effectOptions|readAnimationDirection|AnimationDirection'` @ `src/gen-xml.ts` = **0**（HEAD 2 / 2 / 4）；`AnimationEntry` 保留 2 处（导入 + 形参）；`tsc --noEmit` 退出码 0。 | closed |
| T-04-05 | Repudiation | 静默降级（catch 吞错 → ctx 退化） | high | mitigate | 保留整页退化兜底（对真解析失败仍正确），但用回归断言区分「真失败」与「伪失败」：带未知 extensions 键的页面必须保持 `effects.length = 1` 且不写降级 warning。<br>**Verified:** `tests/animation-extended.test.cjs` 第 7 节（`:361` 起，16 项）逐条钉死：`:415` 干净页面 `effects.length === 1`、`:422` 带未知 extensions 页面 `effects.length` 仍为 1（改前实测 0）、`:430-431` 断言 warnings 里不含「条动画配置无法解析」、`:455 / :457` 断言写盘期 R6 / R7 显式 `!== 'na'`。本次实跑 `node tests/animation-extended.test.cjs` 退出码 0（84/84），`node tests/run-all.cjs` → `17 files / 0 failed`。 | closed |
| T-04-06 | Information disclosure（口径误导） | `src/core-interfaces.ts` / `types/index.d.ts` 的 type 注释 | high | mitigate | 两份镜像同一次提交改完，双写断言 + 两条 grep 闸门（`Expected effect family` 与 `has to match the resolved family` 计数归零）共同保证两侧一致且旧措辞消失。<br>**Verified:** 旧措辞在两份镜像各 **0** 处（`grep` 实测）；两份镜像的 `ResolveOptions.type` / `AnimationConfig.type` 注释正文逐字相同（types 侧仅多 2 格缩进），双写断言在 `tests/animation-templates.test.cjs` 内实跑退出码 0（声明 / 字段 / apiLeaks 三组问题列表全空）；`tsc --noEmit` 退出码 0。 | closed |
| T-04-07 | Tampering | 公开类型面（字段与索引签名） | high | mitigate | 各带一条「字段必须仍在」的正向计数闸门，防止以改注释为名窄化已发布类型。<br>**Verified:** `src/core-interfaces.ts` 的 `type?: 'in' | 'out' | 'attention' | 'path'` 声明各 2 处（`:2195`、`:2244`），`types/index.d.ts` 各 2 处；`[key: string]: unknown;` 两份各 1 处；与 HEAD 基线一致，零删除。`tests/animation-templates.test.cjs`（含字段/索引签名闸门）实跑退出码 0。 | closed |
| T-04-08 | Repudiation | 回归断言（空洞断言风险） | high | mitigate | 每条透传断言必须同时覆盖收集区条数与写盘结构、属性（收集区 2 条、一棵 timing、2 个效果、两个族、四处扩展属性）；只断言「不抛错」的用例一律视为未完成。<br>**Verified:** `tests/animation-api.test.cjs:391` 的 `UPSTREAM_ANIMATIONS` 是六字段（id / elId / effect / type / duration / trigger）完整对象，`:413` 收集区断言 + `:828` 写盘断言同时在场；写盘侧断言一棵 `<p:timing>`、`presetClass="entr"`、两族（entr / emph）、上游 id 不落 XML、子树内 `/\stype="/` 的独立 type 属性为 0；扩展参数侧断言 `repeatCount="3000"` / `autoRev="1"` / `accel="25000"` / `decel="50000"` 且「不给则不落」+ 与干净配置逐字节相同 + 一条对照灵敏度断言。本次实跑 api 套件退出码 0（100 项 PASS）、params 191、registry 2007、extended 84、direction / templates 亦全绿。 | closed |
| T-04-09 | Tampering | 阶段闸门与 SC5 黄金样本 | high | mitigate | 闸门命令逐字沿用已验证的复合命令（不改路径、不改顺序）；SC5 五份黄金样本「不许动」，`compare-wps-corpus.cjs` 的 `byte-equal` 是外部证据。<br>**Verified:** 本次逐条实跑——`node tests/run-all.cjs` → `17 files / 0 failed`；`gen-animation-templates.cjs --check` → `OK: 103 template(s) passed assertions` + `OK: --check wrote nothing (SHA-256 content hashes unchanged)` + `OK: registry export surface = 7 runtime symbols` + `OK: publish surface is exactly [dist, types]`；`compare-wps-corpus.cjs --check` → `pages=104 keys=103 bodies=103 triplets=85 … byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)` + `OK (check only, nothing written)`；`assert-registry-contract.cjs` OK；`assert-publish-surface.cjs` OK；`tsc --noEmit` 退出码 0。全部命令退出码 0。 | closed |
| T-04-SC | Tampering | npm/pip/cargo 安装（四份计划共用的 shared 行） | low | accept | 四个计划各带该 shared 行，本表按阶段级登记**合并为一行**（与非数字后缀 ID 的 GSD 去重口径一致）；四份计划均声明零新增依赖，风险面为零，接受（见 Accepted Risks Log）。<br>**Verified:** `git log --oneline e8703b17..HEAD -- package.json` 输出为空 —— 本阶段全部提交（04-01…04-04 + SUMMARY/roadmap）**一次都没有改过 package.json**，dependencies / devDependencies 两段与 HEAD 基线逐字相同，故「零新增依赖」成立。 | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-04-01 | T-04-SC | 本阶段零新增运行时依赖、零新增 devDependency（`git log e8703b17..HEAD -- package.json` 为空），因此不存在「安装链被投毒」的增量风险面。供应链风险对既有 4 项 dependencies / 24 项 devDependencies 恒在，属项目级常态风险，不随本阶段变化。 | phase-04 security gate（gsd-secure-phase） | 2026-12-01 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-12-01 | 10 | 10 | 0 | gsd-secure-phase（verify:post / capId=security，L1 深度） |

---

## 核验方法与实跑记录

**深度。** `workflow.security_asvs_level = 1`、`workflow.security_block_on = high`，且 `register_authored_at_plan_time: true`、`threats_open: 0` —— 按 secure-phase 的短路规则走 L1（grep + 单测/闸门）深度，未额外起 L2/L3 审计。每一行的 `**Verified:**` 都写的是**本次实跑**的输出，不是转述 SUMMARY 的自述。

**闸门实跑（2026-12-01，工作树 `feat/wps-corpus-animation-library`）**

| # | 命令 | 实测输出 | 退出码 |
|---|---|---|---|
| 1 | `node tests/run-all.cjs` | `17 files / 0 failed` | 0 |
| 2 | `node scripts/gen-animation-templates.cjs --check` | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` / `OK: --check wrote nothing (SHA-256 content hashes unchanged)` / `OK: registry export surface = 7 runtime symbols` / `OK: publish surface is exactly [dist, types]` | 0 |
| 3 | `node scripts/compare-wps-corpus.cjs --check` | `pages=104 keys=103 bodies=103 triplets=85 … byte-equal=96 grpId-injection-only=8` / `OK: library gate self-check (4/4 rejected)` / `OK (check only, nothing written)` | 0 |
| 4 | `node scripts/assert-animation-templates.cjs --all` | `OK: 103 template(s) passed assertions` | 0 |
| 5 | `node scripts/assert-registry-contract.cjs` | `OK: registry contract guard passed (exports=7, tracked key=exit_fade)` | 0 |
| 6 | `node scripts/assert-publish-surface.cjs` | `OK: publish surface is exactly [dist, types]` | 0 |
| 7 | `./node_modules/.bin/tsc --noEmit -p tsconfig.json` | 无 `error TS` 行 | 0 |
| 8 | 六个动画套件（api / params / registry / extended / direction / templates） | 逐个 `ok`（100 / 191 / 2007 / 84 / 44 / — 项 PASS） | 0 |

**计数证据**

| 事实 | 命令 | 实测 |
|---|---|---|
| type 校验段与只服务它的常量已消失 | `grep 'options.type\|VALID_TYPES'` @ `src/animations/registry.ts` | 0（HEAD 5 / 4） |
| 写盘期方向读取路径已消失 | `grep 'extensions.effectOptions\|readAnimationDirection\|AnimationDirection'` @ `src/gen-xml.ts` | 0（HEAD 2 / 2 / 4） |
| 七个错误码各 1 处（两表互为独立副本） | `grep -c 'E-ANIM-10[0-9]'` @ registry.ts / 守卫 | 7 / 7 |
| 旧「家族一致」措辞清零 | `grep 'Expected effect family\|has to match the resolved family\|type 与家族\|与家族一致'` @ `src/*.ts`、`types/` | 0（仅 `src/bld/**` 构建产物残留，见观察项） |
| 公开类型面未窄化 | `type?: 'in' \| 'out' \| 'attention' \| 'path'` 与 `[key: string]: unknown;` 计数 | 两份镜像各 2 / 各 1 |
| 零新增依赖 | `git log --oneline e8703b17..HEAD -- package.json` | 空 |

---

## 观察项（不计入 threats_open）

1. **`src/bld/**` 编译产物仍残留旧口径**（`bld/core-interfaces.d.ts:1826 / :2009 / :2057`、`bld/pptxgen.*.js` 的「type 与家族」字样）。这是`npm publish` 时重建的生成物，不在本阶段任何计划的 `files_modified` 内，也不进入发布面（`files` 恰为 `["dist", "types"]`，由 `assert-publish-surface.cjs` 守住）。属**信息一致性**残留、无安全后果，登记为交接项而非威胁。
2. **`encodeXmlEntities` 的 `<m:oMath>` 直通分支**（`src/gen-utils.ts:79-100`）：为保留公式内容，落在 `<m:oMath …>…</m:oMath>` 之间的片段**不做实体编码**。这是库级的既存设计，本阶段未改动。对**本阶段的可达面**不构成注入：进入 9 个模板占位符的调用方取值只有两类——`tlTimeLiteral()` 归一过的整数（`engine.ts:218-227`，`Number.isFinite` / `Math.trunc` / `BigInt` 兜底）与数值型 id / spid / grpId，以及 `nodeType`（取自仓内模板、非调用方输入）；字符串型调用方字段（`effect`、`presetKey`、`trigger`、`extensions` 任意键）**没有任何一条路径**被插进 XML 文本，未知 extensions 键在 `pickExtension()`（`engine.ts:890-898`）里只按四个具名键取数、其余一律不读。因此该分支在本阶段不可达；若后续阶段引入调用方字符串入 XML，需要重新评估（届时建议把 `<m:oMath>` 直通限制到受控的内部调用点）。
3. **数值上界已闭合**：`duration` / `delay` 归一到 `[0, MAX_TL_TIME]`（`engine.ts:202`、`:218-227` 的最后一道网），`repeatCount` 要求 `Number.isSafeInteger` 且 `×1000 ≤ MAX_TL_TIME`（`engine.ts:981-997`），`accelerate` / `decelerate` 收 0–100000 千分比（`engine.ts:939-1004`）。不存在「超大 duration / 负 delay / 浮点 repeatCount」导致的畸形 XML 或写盘放大。

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-12-01

---

## Security Audit 2026-12-01

| 项 | 值 |
|---|---|
| Threats found | 10 |
| Closed | 10 |
| Open | 0 |
| 深度 | L1（asvs_level=1、block_on=high、register_authored_at_plan_time=true、threats_open=0 → secure-phase 短路到写盘） |
| 新增登记 | 0（全部来自四份计划的计划期 `<threat_model>`） |
| 关闭 | 10（T-04-01 … T-04-09 + T-04-SC，逐条 `**Verified:**` 有本次实跑证据） |
| 未修复项 | 0 个 open threat；3 条观察项见上（构建产物口径残留 ×1、`<m:oMath>` 直通不可达 ×1、数值上界已闭合 ×1） |
