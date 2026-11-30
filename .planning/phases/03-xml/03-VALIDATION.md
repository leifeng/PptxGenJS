---
phase: "3"
slug: "xml"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: validated
nyquist_compliant: true
wave_0_complete: true
created: "2026-11-26"
---

# Phase 3 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.
>
> Source: `03-RESEARCH.md` → `## Validation Architecture` (regenerated 2026-11-26 against the
> current corpus-rebuilt library: 104 corpus pages / 103 templates / 103 instance keys / 9 placeholders).
> This file supersedes the 2026-11-17 version, which encoded the retired 168-template / 117-effect-name caliber.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | None — and none needed. The repo's tests are hand-rolled plain-Node scripts (`tests/*.test.cjs`: `node` + built-in `assert`, a `check(label, actual, expected)` helper, `process.exit(failures === 0 ? 0 : 1)`). Phase 3's suites follow the same idiom as the existing animation tests. |
| **Config file** | none — `tests/run-all.cjs` auto-discovers `tests/*.test.cjs`; new suites need no registration |
| **Quick run command** | `node tests/run-all.cjs` |
| **Full suite command** | `yarn test` (→ `node tests/run-all.cjs`) |
| **Script gates** | `yarn gen:animations:check` (=`node scripts/gen-animation-templates.cjs --check`), `yarn corpus:check` (=`node scripts/compare-wps-corpus.cjs --check`), `yarn corpus:map` (=`node scripts/compare-wps-corpus.cjs`), `yarn animations:assert` (=`node scripts/assert-animation-templates.cjs --all`), `yarn registry:check` (=`node scripts/assert-registry-contract.cjs`), `yarn publish:check` (=`node scripts/assert-publish-surface.cjs`), `npx tsc --noEmit -p tsconfig.json` |
| **Estimated runtime** | ~15 seconds (`tests/run-all.cjs`); each script gate < 5 s |

**No build step for the animation suites.** Phase 3's artefacts are pure `src/animations/*.ts` + `scripts/*.cjs` +
`tests/*.cjs`, loaded in-process through `tests/load-animation-module.cjs` (`typescript`'s
`ts.transpileModule` + `new Function('exports','require','module', js)`). No new dependency, no temp
files, no `dist/` requirement.

**Environment facts (measured 2026-11-26):** Node v24.x · npm 11.x · typescript ^5.9.3 ·
**no XML parser** (only `htmlparser2` transitively via gulp — HTML-oriented, unsafe for this job) ·
**no test framework** · no prettier binary and no `.prettierrc`.

**Consequence for assertions:** without an XML parser, structural claims (nesting depth, container
identity, attribute uniqueness) are asserted with string scans over the emitted XML —
`output.split('<p:cTn ').length - 1`, `/<p:cTn id="(\d+)"/g` collect-all-unique,
`output.indexOf(...)` ordering, and depth walks built on `<p:par>` / `<p:childTnLst>` markers.
This is the same technique the existing template artifact assertions already use.

**No watch-mode flags anywhere** — Nyquist feedback latency depends on one-shot commands.

---

## Sampling Rate

- **After every task commit:** Run `node tests/run-all.cjs`
- **After every plan wave:** Run `node tests/run-all.cjs && node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && npx tsc --noEmit -p tsconfig.json`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 15 seconds

---

## Validation Layers (from `03-RESEARCH.md` § 3 Validation Architecture)

> Each layer = check item → command → assertion caliber → **fails_when**. Plans reference these layer IDs
> (L-A … L-H) instead of re-deriving commands.

### L-A 生成器幂等门（Template Generation Gate）

- **命令**: `node scripts/gen-animation-templates.cjs --check`
- **断言**: 5 个生成产物（`src/animations/MANIFEST.json` + `entrance.ts` + `emphasis.ts` + `exit.ts` + `path.ts`）与语料重新生成的结果**逐字节一致**；`--check` **不写盘**。
- **期望输出**: `OK: 5 generated file(s) match the committed sources: src/animations/MANIFEST.json, emphasis.ts, entrance.ts, exit.ts, path.ts` + `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` + `OK: --check wrote nothing`
- **fails_when**: 非零退出，或输出中缺少 `103 template(s) passed assertions`，或 `--check wrote nothing` 未出现。
- **Phase 3 增量断言**: 生成产物里出现 `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__`；**不出现** `__ENDDELAY__`；每条模板记录带 `chainLength` 字段，且它按**跨度口径**取值（`chainLength == max(该段原始起始延时 + 该段原始 dur)`，参与缩放的段），实测 `entrance_bounce` = 2000、`emphasis_teeter` = 700、`entrance_appear` = 0。

### L-B 语料保真门（Corpus Fidelity Gate）

- **命令**: `node scripts/compare-wps-corpus.cjs`（或 `--check`）
- **断言**: `pages=104 keys=103 bodies=103`；`byte-equal=96` + `grpId-injection-only=8`；库级门 `bodies.size === manifest.total`；`OK: library gate self-check (4/4 rejected)`。
- **fails_when**: 非零退出，或 `pages=104` / `keys=103` / `bodies=103` 任一数字不符，或 `library gate self-check (4/4 rejected)` 未出现。
- **Phase 3 增量断言**: 占位符化后的正文仍与语料逐字节相等 ⇒ 生成器改占位符时，语料侧必须同步走同一个 `placeholderize()`（`scripts/compare-wps-corpus.cjs:251-261` 已是如此）。

### L-C 模板不变量门（Template Invariant Gate）

- **命令**: `node scripts/assert-animation-templates.cjs --all`
- **断言（今天）**: 三层 `<p:par>`；恰好 1 个 `delay="indefinite"`；≥1 个 `<p:cond delay="__DELAY__"/>`；`<p:cTn id>` 数 === `__ID__` 数；行为节点 `dur` 必须是 `__DUR__`、`<p:set>` 的 `dur` 保持字面量；`grpId` 规则；占位符集合精确等于 `['__ID__','__SPID__','__GRPID__','__NODETYPE__','__DUR__','__DELAY__']`（`assert-animation-templates.cjs:911-918`）；库级基线 `total=103 / exitTemplates=24 / transitionOut=10`（`:1534-1568`）；每条退场模板恰好一个隐藏 `<p:set>`、非退场模板不得隐藏 `style.visibility`（`:954-1006`）；MANIFEST 形状与顺序（`:1136-1200`）。
- **Phase 3 必须同步更新的断言**: 占位符集合 → 9 个（加 `__DELAY_n__`、`__DUR_n__`、`__HIDEDELAY__`）；`__DELAY__` 计数基线（今天「每模板恰好 2 个、库级 206 个」）→「每模板 2 个 `__DELAY__` + N 个 `__DELAY_n__`」；`__DUR__` 计数（今天「102 条模板带 `__DUR__`、1 条不带（`entrance_appear`）」）→「每条模板带 `__DUR_0__`…」；MANIFEST 键表（`:406-417`）扩为**十一字段**（新增 `chainLength`）。
- **Phase 3 新增的链长断言（跨度口径，必须可判别）**: 每条模板的 `chainLength` 等于「参与缩放的各段的 原始起始延时 + 原始 dur 的最大值」（求和口径的实现必须让这条断言变红）；「**不等于**各段 dur 之和」这条**对照**只落在**含并行兄弟段的模板**上（`entrance_bounce` 跨度 2000 vs 求和 4994、`emphasis_teeter` 跨度 700 vs 求和 630）—— **不得**写成对每条模板都成立的全称不变式：单段模板的跨度恰等于求和值，`entrance_appear` 的 0 与求和 0 也相等；D3-26 点名的三个模板的 `defaultDuration` 取锁定字面值（`entrance_bounce` = 1822、`emphasis_teeter` = 560、`entrance_appear` = 1），其余 100 条的 `defaultDuration` 等于各自的 `chainLength`（跨度口径下 100/100 成立），两个值互不覆盖。
- **fails_when**: 非零退出，或 `OK: 103 template(s) passed assertions` 未出现，或 `OK: grpId negatives (3/3 rejected)` 未出现。
- **注意**: `node scripts/assert-animation-templates.cjs`（**不带** `--all`）以 exit 2 退出并打印 usage —— 文档与计划里**必须**写带 `--all` 的写法。

### L-D 注册表契约门（Registry Contract Gate）

- **命令**: `node scripts/assert-registry-contract.cjs`
- **断言（今天）**: 6 个契约符号 + 5 个兼容符号 = `exports=11`（**本阶段降为 7** —— 见下一条）；`tracked key = exit_fade`；错误码集合 `E-ANIM-101..107`；可用名 103 个；错误文案头部精确匹配（`:94-101`）。
- **Phase 3 增量**: D3-38 删 compat 符号后 `EXPECTED_RUNTIME_EXPORT_COUNT` 必须下调（11 → 7，`escapeTemplateValue` 保留，见 OQ-06）；族分布期望值必须与新实例键名对账。
- **两套分族口径（必须写清，否则守卫与文档互相打架）**: `assert-registry-contract.cjs:86-92` 的 `EXPECTED_NAME_FAMILIES = { emphasis: 14, entrance: 64, exit: 24, path: 1 }` 按**键名前缀**分；`MANIFEST.json` 的 `counts.byPresetClass = { entr: 56, emph: 22, exit: 24, path: 1 }` 按**模板家族**分。两者总数同为 103，但 64≠56、14≠22 —— **实例键名与 presetClass 不是前缀关系**。
- **fails_when**: 非零退出，或 `OK: registry contract guard passed (exports=<N>, tracked key=exit_fade)` 中 `exports=<N>` 与计划声明的 N 不符。

### L-E 类型门（Type Gate）

- **命令**: `npx tsc --noEmit -p tsconfig.json`
- **断言**: 无输出（0 error）。
- **fails_when**: 非零退出，或输出含 `error TS`。

### L-F 发布面门（Publish Surface Gate）

- **命令**: `node scripts/assert-publish-surface.cjs`
- **断言**: `OK: publish surface is exactly [dist, types]`。
- **fails_when**: 非零退出，或输出中 `publish surface` 后的数组不是 `[dist, types]`。

### L-G 行为门（Behavioural Suite Gate）—— **Phase 3 的主验收门**

- **命令**: `node tests/run-all.cjs`
- **目标 / 实测**: `17 files / 0 failed`（2026-11-30 实测；其中 `com-animation` 与两个 Phase 5 套件按确定性 SKIP 计，不计为 Phase 3 的行为证据）。
- **fails_when**: 任一套件非零退出，或汇总行不是 `17 files / 0 failed`。
- **SC ↔ 套件映射（Phase 3 必须让下列断言转绿）**

| 成功标准 | 关键断言 | 落点套件 |
|---|---|---|
| SC1（`genXmlAnimation('card-a',{effect:'entrance_fade'})` → `<p:timing>`；数组按序拼接；效果名只用实例键，三元组入参被拒） | 返回串以 `<p:timing>` 开头、含 `nodeType="tmRoot"`/`"mainSeq"`；多效果顺序正确 | `tests/animation-engine.test.cjs`、`tests/animation-api.test.cjs` |
| SC2（自定义 ID → 数字 spid；解析不到抛错点名） | `<p:spTgt spid="N">` 的 N = 目标对象下标 + 2；未命中时错误含该 ID | `tests/custom-id.test.cjs`（今天已绿）、`tests/animation-engine.test.cjs` |
| SC3（`cTn@id` 页内唯一；`grpId` 页内唯一；**`<p:bldLst>` 默认不输出**） | 产出串中 `id=` 集合无重复；`grpId=` 集合无重复；**`<p:bldLst>` 不出现** | `tests/animation-engine.test.cjs`（D3-34 修订：旧的 bldP 断言要反过来） |
| SC4（meantime/auto 嵌进**中层** `childTnLst`；click 才是顶层 `par`；首个 afterEffect 抛错） | XML 结构断言 + 抛错文案含「缺少触发源」 | `tests/animation-engine.test.cjs`、`tests/animation-seq-conditions.test.cjs` |
| SC5（duration/delay/type 渲染进 XML；`type` 决定 `presetClass` 家族；未知效果名抛错并列全名） | `dur="500"` 出现、`presetClass="entr"` 正确、错误含全部 103 个可用名 | `tests/animation-registry.test.cjs`、`tests/animation-params.test.cjs` |
| D3-25/D3-28（链式缩放 + 取整） | 用户 `duration=1000` 时各段按语料比例缩放、**渲染后链跨度（最晚结束那一段的结束时刻）精确 = 1000**、无 0ms 段（最小 1ms）；断言落在链跨度上，**不落在各段时长之和上**（在**含并行兄弟段的模板**上各段之和大于链跨度；单段模板两者相等） | `tests/animation-engine.test.cjs`（新增断言） |
| D3-25/D3-28（链式缩放的下界：D_min） | 「渲染后链跨度 = 用户 duration」只在 `userDuration ≥ D_min(模板)` 时成立：链终点段的确定判据 = `newDelay + newDur` 最大者、并列取文档顺序靠后的一段；D_min = 使链终点段 newDur ≥ 1ms 的最小 userDuration（实测 emphasis_teeter = 3ms、entrance_bounce = 7ms、其余 101 条模板 = 1ms）。`duration` 恰等于 D_min 时链跨度精确 = 该 duration；低于 D_min 时抛 'ERROR: genXmlAnimation() error: ' 开头、点名该效果键并给出最小可满足时长的错，且**不返回任何 XML**；**缺省 duration（不传）在进入任何缩放或零链判定之前就被 D3-16 拒掉**（见下一行） | `tests/animation-engine.test.cjs`（新增断言，小时长用例集） |
| D3-16（duration 必填） | 缺 duration（不传）时抛 'ERROR: genXmlAnimation() error: duration 必填' 开头的错、错误文案含该效果的默认可用时长建议值（`duration 必填；<label> 默认可用 <defaultDuration>ms。`）、且**不返回任何 XML 字符串**；缺省 duration 一律不是合法输入 —— 零链模板 `entrance_appear` 也不例外（它只有**显式** duration = 1 才走原生 1ms 渲染，缺省即抛错） | `tests/animation-engine.test.cjs`、`tests/animation-api.test.cjs` |
| D3-30/D3-31（隐藏时刻重算） | 隐藏 `<p:set>` 位于带 `presetID` 的效果 cTn 的 `childTnLst` 内，其 `<p:cond delay>` 是**相对效果起点**的：delay=0/duration=500 ⇒ 相对属性值 = 499；delay=1000/duration=2000 ⇒ 相对属性值 = 1999。**绝对隐藏时刻** = 效果 cTn 自己的 delay + 该相对值 ⇒ 499 / 2999 | `tests/animation-engine.test.cjs`、`tests/animation-exit-visibility.test.cjs`、`tests/animation-exit.test.cjs` |
| D3-37（easing 只允许数值 accel/decel） | 传入 CSS 字符串 easing 时抛错；传 `{accel:50000}` 时落到行为节点 `<p:cTn>` | `tests/animation-params.test.cjs`、`tests/animation-extended.test.cjs` |

- **Phase 3 增量断言（OQ-05 取整优先级，必须可测）**：链缩放的取整与吸收顺序固定为 —— ①先按比例取整（每段新时长 = round(原始 dur × 比例)，比例 = 用户 duration ÷ `chainLength` 的**跨度口径**；每段新起始延时同样按比例取整）；②任何被取整成 0ms 的段抬到 1ms；③差额（正或负）由**决定链终点的那一段**吸收（正差额加进它的 newDur、负差额从它的 newDur 里扣，下限 1ms）；若该段抬到 1ms 后仍超总长，则**改为由超额最多的段依次承担**；④最终**渲染后链跨度精确等于用户 duration**。测试必须能把这四步分开验证（例如给 14 段的 `entrance_bounce` 一个**远小于段数但仍 ≥ D_min** 的 duration —— 10ms 会同时触发 0ms 抬升与差额吸收；低于 D_min 的 6ms 走的是下一条契约里的抛错分支，不属于本条）。
- **链终点段的确定判据与最小可满足时长 D_min（2026-11-27 补，BLOCKER）**：上面第 ③ 步里「决定链终点的那一段」必须写死为 —— 在 ①② 之后的逐段结果上取 `newDelay + newDur` 最大者，**并列时取文档顺序靠后的那一段**（后写覆盖先写）。否则同一份语料会出现两种都「看起来成立」的实现，断言判不红。更关键的是：④「链跨度精确等于用户 duration」**不是对任意 duration 都成立的一条不变式** —— 当 duration 小到链终点段被取整成 0ms 时它装不下 1ms，差额无处可放，契约在数学上无解。因此每条模板必须有 **D_min(模板) = 使链终点段 newDur ≥ 1ms 的最小 userDuration**；实测（2026-11-27 对 104 页语料逐页扫描）103 条模板里只有 2 条大于 1 —— `emphasis_teeter` 的 D_min = 3ms（chainLength 700）、`entrance_bounce` 的 D_min = 7ms（chainLength 2000），其余 101 条 = 1ms。契约分三段写死：**userDuration ≥ D_min** ⇒ 链跨度精确等于该 duration；**userDuration = D_min** ⇒ 仍精确等于该 duration 且链终点段 newDur ≥ 1ms；**userDuration < D_min** ⇒ 抛以 'ERROR: genXmlAnimation() error: ' 开头的错（文案点名该效果键并给出它的最小可满足 duration），**不产出任何 XML**。测试用例必须覆盖三段：`entrance_bounce` 以 duration = 7（= D_min）链跨度精确为 7、以 duration = 6 抛点名错且无 XML；`emphasis_teeter` 以 duration = 3 链跨度精确为 3、以 duration = 2 抛点名错；再取一条 D_min = 1 的普通模板（如 `entrance_fade`）以 duration = 1 渲染成功且链跨度精确为 1ms。
- **COM 夹具的缓动单位（2026-11-27 补）**：Phase 5 的 COM 夹具若需要曲线，用 config 的 `accelerate` / `decelerate` 扩展面（**0–1 分数**，true ⇒ 0.5；期望清单与 COM 读数都是 0–1 浮点，scripts/com-verify.ps1:135-136），**不是** 03-03 引入的 `easing: {accel, decel}` 千分比面 —— 后者是 config 顶层 easing，单位是 0–100000。两者不是同一个面，夹具写错单位会让期望清单与 COM 读数不同源。
- **SKIP 套件政策（OQ-09，必须写明）**：本阶段有两个 Phase 5 语料夹具套件 —— `tests/animation-phase05-audit.test.cjs` 与 `tests/animation-validation.test.cjs`（口径是 Phase 5 的两套夹具：demo 基线 122 页 / 134 效果配 7 条静态校验规则（`tests/animation-phase05-audit.test.cjs:343-345`），以及 42 页整页 XML + 42 份行为片段的真实样本（`tests/animation-validation.test.cjs:531-532`）；104 页是 Phase 3 自己的 WPS 语料，与本条无关），Phase 3 没有对应数据。它们在测试文件开头打印一行 `SKIP` 并 `exit 0`，**在本阶段不计入绿**：不作为 Phase 3 的行为证据，其断言体原样保留在文件里（不删、不改成恒真），Phase 5 重新校准后恢复断言。主验收门的 `17 files / 0 failed` 只表示**全部套件的退出码为 0**，其中这两项按 SKIP 计 —— 判绿时不得把它们当成通过的行为面。

### L-H 人工 / COM 门（**Phase 3 范围外**）

- `node tests/com-animation.test.cjs --full` 需要真实 PowerPoint（Windows + COM），Phase 3 **不作为验收门**。
- 但夹具（`tests/fixtures/com/generate-fixture.cjs` + `expected.json`）必须**提前改成新口径**（今天用 `fadeIn` + CSS easing + `direction:'right'`），否则 Phase 4/5 会踩坑。
- **Phase 3 的 COM 套件必须是确定性 SKIP（重要）**：本机实测装有 PowerPoint（`New-Object -ComObject PowerPoint.Application` 返回 COM_OK），所以「没有 Office ⇒ SKIPPED」这条既有分支在本机**不会触发** —— 若照旧跑，主验收门里会起真 PowerPoint 进程、读回 .pptx 并逐字节比对期望清单，结果依赖本机 Office 环境（慢、不确定、还可能改写被测文件）。因此 `tests/com-animation.test.cjs` 必须新增显式开关 `PPTX_TEST_COM_RUN`：**不设它就打印 `SKIPPED` 并退出 0，无论本机有没有 Office**（不起 PowerPoint 进程、不做 COM 实测、不比对期望清单）；只有显式设 `PPTX_TEST_COM_RUN=1` 才进入真实 COM 路径。
- 既有语义保留（只在 COM 路径内生效）：本机没有 Office 时打印 SKIPPED 并退出 0；设 `PPTX_TEST_COM_REQUIRED=1` 时改为失败。
- **Phase 3 的门里不跑真实 COM**：`node tests/run-all.cjs` 运行前后 PowerPoint 进程数必须不变（COM 那一项按 SKIP 计）。真实 COM 实测由 Phase 5 负责。

---

## Per-Task Verification Map

> Task IDs are assigned by the plan set; each plan's `<verify>` block must cite the layer ID it discharges.
> The requirement→layer map below is the fixed part of the contract.

| Requirement | Layer | Automated Command | fails_when | Status |
|-------------|-------|-------------------|-----------|--------|
| GEN-01 | L-G | `node tests/run-all.cjs` | 汇总行不是 `17 files / 0 failed` | ✅ green |
| GEN-02 | L-G | `node tests/animation-engine.test.cjs && node tests/animation-api.test.cjs && node tests/animation-exit.test.cjs && node tests/animation-regression.test.cjs` | 任一命令退出码非 0，或 stdout 出现 `FAIL ` 行（spTgt / spid 解析断言红；或退场 / 回归套件用真实幻灯片对象渲染时 spid 解析失败、`spTgt` 缺 `spid`、ID 找不到对象） | ✅ green |
| GEN-04 | L-G | `node tests/animation-engine.test.cjs` | 退出码非 0，或 stdout 出现 `FAIL ` 行（cTn id 唯一 / 连续断言红） | ✅ green |
| GEN-05 | L-G | `node tests/animation-engine.test.cjs` | 退出码非 0，或 stdout 出现 `FAIL ` 行（grpId 唯一性断言红，或默认不写 `<p:bldP>` 的断言红） | ✅ green |
| TRG-01 | L-G | `node tests/animation-seq-conditions.test.cjs && node tests/animation-engine.test.cjs` | 任一命令退出码非 0，或 stdout 出现 `FAIL ` 行（click / meantime / auto → clickEffect / withEffect / afterEffect 映射断言红） | ✅ green |
| TRG-02 | L-G | `node tests/animation-seq-conditions.test.cjs && node tests/animation-engine.test.cjs` | 任一命令退出码非 0，或 stdout 出现 `FAIL ` 行（行为 par 深度 = 3、挂在 mainSeq 中层 childTnLst 的断言红） | ✅ green |
| TRG-03 | L-G | `node tests/animation-seq-conditions.test.cjs && node tests/animation-engine.test.cjs` | 任一命令退出码非 0，或 stdout 出现 `FAIL ` 行（首个效果 trigger=auto 未抛「第一个效果不能是 afterEffect」） | ✅ green |
| TPL-06 | L-D, L-G | `node scripts/assert-registry-contract.cjs && node tests/animation-registry.test.cjs && node tests/animation-combo-group.test.cjs && node tests/animation-direction.test.cjs` | 契约守卫退出码非 0 或 stdout 缺 `OK: registry contract guard passed (exports=7, tracked key=exit_fade)`；或三元组（`entr:10:0`）作入参键未抛 `ERROR: resolveEffect() error: ` 开头、未点名该键并列出全部 103 个可用实例键；或实例键（`entrance_fade`）解析不到模板；或 `getTemplateByPresetKey` 对未知名未抛 E-ANIM-106；或 combo-group / direction 套件里退役名（`backIn*` / `tada` / `fadeIn` / `entr:10:0`）未报错并列出 `可用效果名（共 103 个）：` | ✅ green |
| PRM-01 | L-G, L-E | `node tests/run-all.cjs && npx tsc --noEmit -p tsconfig.json && node tests/animation-direction.test.cjs && node tests/animation-extended.test.cjs && node tests/animation-fill-polarity.test.cjs` | 参数渲染断言失败或 tsc 报错；或 direction / extended / fill-polarity 的 PRM 断言红：`direction` 被静默忽略而未抛「方向已折进动画键名」、方向 / params 键未在渲染前抛错、CSS 字符串 easing（linear / easeIn / easeOut / easeInOut / swing）未被拒、数值 accel / decel 未落到行为层 cTn 或取 0 未清掉模板自带值、hold 单极被破坏（默认出现 `fill="remove"`）、非法 fill 未抛「fill 只接受 hold、remove」 | ✅ green |
| D3-25 / D3-28（链式缩放） | L-A, L-C, L-G | `node scripts/gen-animation-templates.cjs --check && node scripts/assert-animation-templates.cjs --all && node tests/run-all.cjs` | L-A：退出码非 0，或 stdout 缺 'OK: 5 generated file(s) match the committed sources' / 'OK: 103 template(s) passed assertions' / 'OK: --check wrote nothing'。L-C：退出码非 0，或 stdout 缺 'OK: 103 template(s) passed assertions' / 'OK: grpId negatives (3/3 rejected)'，或链长探针红（chainLength ≠ max(该段 delay + 该段 dur)、D3-26 的 1822 / 560 / 1 被改、其余 100 条的 defaultDuration ≠ chainLength）。L-G：`node tests/run-all.cjs` 汇总行不是 `17 files / 0 failed`，或整链缩放断言红（渲染后链跨度 ≠ 用户给的 duration、出现 0ms 段、多段模板各段比例偏差 > 1ms） | ✅ green |
| D3-25 / D3-28（链式缩放下界 D_min） | L-G | `node tests/animation-engine.test.cjs` | `duration` 恰等于 D_min 时链跨度 ≠ 该 duration；或 `duration` 低于 D_min 时未抛 'ERROR: genXmlAnimation() error: ' 开头、点名该效果键并给出最小可满足时长的错；或抛错时仍返回了 XML 字符串；或零链模板 `entrance_appear` 以显式 `duration ≠ 1` 时未抛含「只接受原生 1ms」的错 | ✅ green |
| D3-16（duration 必填） | L-G | `node tests/animation-engine.test.cjs && node tests/animation-api.test.cjs` | 缺 `duration` 时未抛 'ERROR: genXmlAnimation() error: duration 必填' 开头的错；或错误文案未给出该效果的默认可用时长建议值；或抛错时仍返回了 XML 字符串 | ✅ green |
| D3-30 / D3-31（隐藏时刻） | L-A, L-C, L-G | `node scripts/gen-animation-templates.cjs --check && node scripts/assert-animation-templates.cjs --all && node tests/run-all.cjs` | L-A / L-C：退出码非 0，或 stdout 缺 'OK: 103 template(s) passed assertions' / 'OK: grpId negatives (3/3 rejected)'；或 hidden 语义探针红（退场模板的 `__HIDEDELAY__` 不是恰好一处、入场 / 强调 / 路径模板出现 `__HIDEDELAY__`、占位符没落在 `<p:cond delay="__HIDEDELAY__">` 上、被命中块除 delay 外的属性与语料原文不一致、记录里的 hiddenDelay 与语料字面延时不一致）。L-G：`node tests/run-all.cjs` 汇总行不是 `17 files / 0 failed`，或隐藏时刻断言红（隐藏 set 的相对延时 ≠ 「渲染后链长 − 1ms」、delay=0/duration=500 的相对值不等于 499、delay=1000/duration=2000 的相对值不等于 1999、绝对隐藏时刻（效果 cTn 的 delay + 相对值）不等于 2999、语料伪影 699 仍出现在产出串里） | ✅ green |
| D3-33 / D3-34（无 bldLst） | L-G | `node tests/animation-engine.test.cjs && node tests/animation-regression.test.cjs` | 默认参数下产出串里出现 `<p:bldLst>` 或 `<p:bldP`；或 `buildPageAnimationTiming(..., emitBuildList=true)` 的 bldP 与该页 grpId 集合不是双向覆盖（某个 grpId 没有对应的 bldP，或某条 bldP 的 grpId 不在该页 grpId 集合里，或 bldP 的 spid 与所属效果的 `<p:spTgt spid>` 不一致）；或 `validateAnimationTiming()` 的 R2 在缺省形态下判成违规（fail）而不是不适用（na），或开启 bldLst 后未判 pass，或删掉一条 bldP 后未判 fail | ✅ green |
| D3-37 / D3-38（参数面关闭） | L-D, L-G, L-E | `node scripts/assert-registry-contract.cjs && node tests/animation-params.test.cjs && npx tsc --noEmit -p tsconfig.json` | 契约守卫退出码非 0；或 `easing` 传字符串（如 `easeIn`）未抛含「easing 只接受数值型 accel / decel」的错；或 `easing` 的 accel / decel 非 0–100000 整数、或出现未知键时未抛错点名；或 `params` 任一键未在渲染前抛 E-ANIM-105 并点名该键、文案缺「库内 103 条模板无参数面」；或空 `params`（`{}`）改变了输出字节；或 tsc 退出码非 0 / stdout 出现 `error TS` | ✅ green |
| D3-39（单实例键入口） | L-D, L-G | `node scripts/assert-registry-contract.cjs && node tests/animation-registry.test.cjs` | 运行时导出面不是 7 个符号（stdout 缺 `OK: registry contract guard passed (exports=7`）；或存在按 presetKey 取模板的第二条入口；或三元组可作入参键；或 `getEffectByPreset().isCombo` 不是「命中实例键数 > 1」 | ✅ green |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

### Plan → layer citations (must stay in sync with each plan's `<layers>` block)

> 每个计划的每个任务都在自己的 `<verify>` 块里用 `<layers>` 标出它落在本文件的哪几层。改本文件的层定义或改计划的门，必须同时改这张表。

| Plan | Task | 层 |
|---|---|---|
| 03-01 | 任务 1（生成器 + 逐段占位符 + 隐藏时刻占位符 + 链长口径） | L-A（生成器幂等门） |
| 03-01 | 任务 2（两道生成层守卫脚本改到新口径） | L-C（模板不变量门）+ L-B（语料保真门）+ L-A（生成器幂等门） |
| 03-02 | 任务 1（engine.ts：链缩放 + 隐藏时刻 + bldLst 开关） | L-E（tsc 类型门）+ L-A（生成器幂等门）+ L-G（行为门：链跨度缩放与隐藏时刻的运行期断言由 03-04 的引擎套件在本层复核） |
| 03-02 | 任务 2（trigger.ts 注释清理） | L-E（tsc 类型门） |
| 03-02 | 任务 3（validate.ts 的 R2 条件式） | L-E（tsc 类型门） |
| 03-03 | 任务 1（registry.ts + index.ts + 契约守卫） | L-D（注册表契约门）+ L-E（tsc 类型门）+ L-G（主验收门） |
| 03-03 | 任务 2（engine.ts 的 easing / params / fill） | L-D（注册表契约门）+ L-E（tsc 类型门） |
| 03-03 | 任务 3（两份公开类型镜像） | L-E（tsc 类型门）+ L-F（公开类型发布面） |
| 03-04 | 任务 1（animation-engine + animation-api） | L-G |
| 03-04 | 任务 2（registry / params / seq-conditions / exit-visibility 四个套件） | L-G |
| 03-04 | 任务 3（animation-templates + scripts/paths.cjs） | L-G + L-A |
| 03-05 | 任务 1（combo-group + direction 两个退役面套件） | L-G（行为门：两个套件在主验收门 node tests/run-all.cjs 里必须退出 0 且计入 17 files / 0 failed） |
| 03-05 | 任务 2（fill-polarity / exit / extended / regression 四个套件） | L-G（行为门：四个套件在主验收门 node tests/run-all.cjs 里必须退出 0 且计入 17 files / 0 failed） |
| 03-06 | 任务 1（两个 Phase 5 套件显式 SKIP） | L-G（行为门：两个套件在主验收门 node tests/run-all.cjs 里必须退出 0 且计入 17 files / 0 failed） |
| 03-06 | 任务 2（COM 夹具对齐 + 主验收门 17 files / 0 failed） | L-G（主验收门）+ L-A（生成器幂等门）+ L-B（语料保真门）+ L-C（模板不变量门）+ L-D（注册表契约门）+ L-E（类型门）+ L-F（发布面门） |

---

## Wave 0 Requirements

- [x] `tests/animation-engine.test.cjs` — 主验收套件骨架（Wave 0 建立，Wave 1+ 逐层加厚）
- [x] `tests/animation-api.test.cjs` — 公开面（`genXmlAnimation` 单实例键入口）
- [x] `tests/animation-registry.test.cjs` — 实例键解析与未知名报错（TPL-06）
- [x] `tests/animation-params.test.cjs` — 参数面（D3-37/D3-38）
- [x] `tests/animation-seq-conditions.test.cjs` — 触发与时序（TRG-01..03）
- [x] `tests/animation-exit-visibility.test.cjs` — 退场隐藏时刻（D3-30/D3-31）
- [x] `tests/animation-templates.test.cjs` — 模板不变量 + 脱离 `动画示例.xml`（OQ-08）

*Existing infrastructure covers the rest; no framework install needed.*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| 真实 PowerPoint 打开产出的 `<p:timing>` 后动画时序正确 | TRG-01..03 | 需要 Windows COM 与真实 PowerPoint | Phase 5 的 `node tests/com-animation.test.cjs --full`；Phase 3 不作为验收门 |
| 缩放后动画观感自然 | D3-25 | 观感判断无法自动化 | Phase 5 实测修订 |

*All other phase behaviors have automated verification.*

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 15s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** approved 2026-11-30

## Validation Audit 2026-11-30

| Metric | Count |
|---|---|
| Gaps found | 2 |
| Resolved | 2 |
| Escalated | 0 |
