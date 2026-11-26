---
phase: "3"
slug: "xml"
# status lifecycle: draft (seeded by plan-phase) → validated (set by validate-phase §6)
status: draft
nyquist_compliant: false
wave_0_complete: false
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
- **Phase 3 增量断言**: 生成产物里出现 `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__`；**不出现** `__ENDDELAY__`。

### L-B 语料保真门（Corpus Fidelity Gate）

- **命令**: `node scripts/compare-wps-corpus.cjs`（或 `--check`）
- **断言**: `pages=104 keys=103 bodies=103`；`byte-equal=96` + `grpId-injection-only=8`；库级门 `bodies.size === manifest.total`；`OK: library gate self-check (4/4 rejected)`。
- **fails_when**: 非零退出，或 `pages=104` / `keys=103` / `bodies=103` 任一数字不符，或 `library gate self-check (4/4 rejected)` 未出现。
- **Phase 3 增量断言**: 占位符化后的正文仍与语料逐字节相等 ⇒ 生成器改占位符时，语料侧必须同步走同一个 `placeholderize()`（`scripts/compare-wps-corpus.cjs:251-261` 已是如此）。

### L-C 模板不变量门（Template Invariant Gate）

- **命令**: `node scripts/assert-animation-templates.cjs --all`
- **断言（今天）**: 三层 `<p:par>`；恰好 1 个 `delay="indefinite"`；≥1 个 `<p:cond delay="__DELAY__"/>`；`<p:cTn id>` 数 === `__ID__` 数；行为节点 `dur` 必须是 `__DUR__`、`<p:set>` 的 `dur` 保持字面量；`grpId` 规则；占位符集合精确等于 `['__ID__','__SPID__','__GRPID__','__NODETYPE__','__DUR__','__DELAY__']`（`assert-animation-templates.cjs:911-918`）；库级基线 `total=103 / exitTemplates=24 / transitionOut=10`（`:1534-1568`）；每条退场模板恰好一个隐藏 `<p:set>`、非退场模板不得隐藏 `style.visibility`（`:954-1006`）；MANIFEST 形状与顺序（`:1136-1200`）。
- **Phase 3 必须同步更新的断言**: 占位符集合 → 9 个（加 `__DELAY_n__`、`__DUR_n__`、`__HIDEDELAY__`）；`__DELAY__` 计数基线（今天「每模板恰好 2 个、库级 206 个」）→「每模板 2 个 `__DELAY__` + N 个 `__DELAY_n__`」；`__DUR__` 计数（今天「102 条模板带 `__DUR__`、1 条不带（`entrance_appear`）」）→「每条模板带 `__DUR_0__`…」；MANIFEST 键表（`:406-417`）。
- **fails_when**: 非零退出，或 `OK: 103 template(s) passed assertions` 未出现，或 `OK: grpId negatives (3/3 rejected)` 未出现。
- **注意**: `node scripts/assert-animation-templates.cjs`（**不带** `--all`）以 exit 2 退出并打印 usage —— 文档与计划里**必须**写带 `--all` 的写法。

### L-D 注册表契约门（Registry Contract Gate）

- **命令**: `node scripts/assert-registry-contract.cjs`
- **断言（今天）**: 6 个契约符号 + 5 个兼容符号 = `exports=11`；`tracked key = exit_fade`；错误码集合 `E-ANIM-101..107`；可用名 103 个；错误文案头部精确匹配（`:94-101`）。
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
- **目标**: `17 files / 0 failed`（今天 **16 failed**，仅 `tests/custom-id.test.cjs` 的 19 条断言通过）。
- **fails_when**: 任一套件非零退出，或汇总行不是 `17 files / 0 failed`。
- **SC ↔ 套件映射（Phase 3 必须让下列断言转绿）**

| 成功标准 | 关键断言 | 落点套件 |
|---|---|---|
| SC1（`genXmlAnimation('card-a',{effect:'fadeIn'})` → `<p:timing>`；数组按序拼接；效果名可用实例键） | 返回串以 `<p:timing>` 开头、含 `nodeType="tmRoot"`/`"mainSeq"`；多效果顺序正确 | `tests/animation-engine.test.cjs`、`tests/animation-api.test.cjs` |
| SC2（自定义 ID → 数字 spid；解析不到抛错点名） | `<p:spTgt spid="N">` 的 N = 目标对象下标 + 2；未命中时错误含该 ID | `tests/custom-id.test.cjs`（今天已绿）、`tests/animation-engine.test.cjs` |
| SC3（`cTn@id` 页内唯一；`grpId` 页内唯一；**`<p:bldLst>` 默认不输出**） | 产出串中 `id=` 集合无重复；`grpId=` 集合无重复；**`<p:bldLst>` 不出现** | `tests/animation-engine.test.cjs`（D3-34 修订：旧的 bldP 断言要反过来） |
| SC4（meantime/auto 嵌进**中层** `childTnLst`；click 才是顶层 `par`；首个 afterEffect 抛错） | XML 结构断言 + 抛错文案含「缺少触发源」 | `tests/animation-engine.test.cjs`、`tests/animation-seq-conditions.test.cjs` |
| SC5（duration/delay/type 渲染进 XML；`type` 决定 `presetClass` 家族；未知效果名抛错并列全名） | `dur="500"` 出现、`presetClass="entr"` 正确、错误含全部 103 个可用名 | `tests/animation-registry.test.cjs`、`tests/animation-params.test.cjs` |
| D3-25/D3-28（链式缩放 + 取整） | 用户 `duration=1000` 时各段按语料比例缩放、总和精确 = 1000、无 0ms 段（最小 1ms） | `tests/animation-engine.test.cjs`（新增断言） |
| D3-30/D3-31（隐藏时刻重算） | delay=0/duration=500 ⇒ 隐藏 `<p:set>` 的 delay = 499；delay=1000/duration=2000 ⇒ 2999 | `tests/animation-engine.test.cjs`、`tests/animation-exit-visibility.test.cjs` |
| D3-37（easing 只允许数值 accel/decel） | 传入 CSS 字符串 easing 时抛错；传 `{accel:50000}` 时落到行为节点 `<p:cTn>` | `tests/animation-params.test.cjs`、`tests/animation-extended.test.cjs` |

### L-H 人工 / COM 门（**Phase 3 范围外**）

- `node tests/com-animation.test.cjs --full` 需要真实 PowerPoint（Windows + COM），Phase 3 **不作为验收门**。
- 但夹具（`tests/fixtures/com/generate-fixture.cjs` + `expected.json`）必须**提前改成新口径**（今天用 `fadeIn` + CSS easing + `direction:'right'`），否则 Phase 4/5 会踩坑。

---

## Per-Task Verification Map

> Task IDs are assigned by the plan set; each plan's `<verify>` block must cite the layer ID it discharges.
> The requirement→layer map below is the fixed part of the contract.

| Requirement | Layer | Automated Command | fails_when | Status |
|-------------|-------|-------------------|-----------|--------|
| GEN-01 | L-G | `node tests/run-all.cjs` | 汇总行不是 `17 files / 0 failed` | ⬜ pending |
| GEN-02 | L-G | `node tests/run-all.cjs` | `tests/custom-id.test.cjs` 或 `tests/animation-engine.test.cjs` 非零退出 | ⬜ pending |
| GEN-04 | L-G | `node tests/run-all.cjs` | cTn id 唯一性断言失败 | ⬜ pending |
| GEN-05 | L-G | `node tests/run-all.cjs` | grpId 唯一性断言失败，或（开启 bldLst 时）bldP 双向对应断言失败 | ⬜ pending |
| TRG-01 | L-G | `node tests/run-all.cjs` | 触发类型映射断言失败 | ⬜ pending |
| TRG-02 | L-G | `node tests/run-all.cjs` | 嵌套层级断言失败 | ⬜ pending |
| TRG-03 | L-G | `node tests/run-all.cjs` | 「缺少触发源」抛错断言失败 | ⬜ pending |
| TPL-06 | L-D, L-G | `node scripts/assert-registry-contract.cjs && node tests/run-all.cjs` | 未知名错误信息未列全部 103 个可用名 | ⬜ pending |
| PRM-01 | L-G, L-E | `node tests/run-all.cjs && npx tsc --noEmit -p tsconfig.json` | 参数渲染断言失败或 tsc 报错 | ⬜ pending |
| D3-25 / D3-28（链式缩放） | L-A, L-C, L-G | `node scripts/gen-animation-templates.cjs --check && node scripts/assert-animation-templates.cjs --all && node tests/run-all.cjs` | 任一非零退出 | ⬜ pending |
| D3-30 / D3-31（隐藏时刻） | L-A, L-C, L-G | 同上 | 同上 | ⬜ pending |
| D3-33 / D3-34（无 bldLst） | L-G | `node tests/run-all.cjs` | 产出串中出现 `<p:bldLst>` | ⬜ pending |
| D3-37 / D3-38（参数面关闭） | L-D, L-G, L-E | `node scripts/assert-registry-contract.cjs && node tests/run-all.cjs && npx tsc --noEmit -p tsconfig.json` | compat 符号仍在 exports、或 easing 字符串未抛错 | ⬜ pending |
| D3-39（单实例键入口） | L-D, L-G | `node scripts/assert-registry-contract.cjs && node tests/run-all.cjs` | 双入口残留或 exports 数不符 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/animation-engine.test.cjs` — 主验收套件骨架（Wave 0 建立，Wave 1+ 逐层加厚）
- [ ] `tests/animation-api.test.cjs` — 公开面（`genXmlAnimation` 单实例键入口）
- [ ] `tests/animation-registry.test.cjs` — 实例键解析与未知名报错（TPL-06）
- [ ] `tests/animation-params.test.cjs` — 参数面（D3-37/D3-38）
- [ ] `tests/animation-seq-conditions.test.cjs` — 触发与时序（TRG-01..03）
- [ ] `tests/animation-exit-visibility.test.cjs` — 退场隐藏时刻（D3-30/D3-31）
- [ ] `tests/animation-templates.test.cjs` — 模板不变量 + 脱离 `动画示例.xml`（OQ-08）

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

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 15s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
