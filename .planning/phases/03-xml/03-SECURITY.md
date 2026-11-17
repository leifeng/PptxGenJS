---
phase: "03"
slug: "xml"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-17"
---

# Phase 3 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
>
> **Register authored at plan time** (`register_authored_at_plan_time: true`): all four `03-0N-PLAN.md` files carry a parseable `<threat_model>` block, so this register was built from the plans' own threats rather than re-derived by retroactive STRIDE. The four plans enumerate **21 unique threat IDs** (`T-03-01` … `T-03-21`), and each ID is owned by exactly **one** plan: 03-01 → T-03-01/02/08/11/15/16/17 (7), 03-02 → T-03-03/04/10/14 (4), 03-03 → T-03-05/06/07/13/18 (5), 03-04 → T-03-09/12/19/20/21 (5). During execution the GSD threat-ID gate (`#4683`) reported 13 duplicated IDs because every plan reproduced the whole phase-wide register; the register was de-duplicated **by ownership** (each plan keeps only the rows it owns and cross-references the rest), so no ID and no meaning was renumbered and `03-VALIDATION.md`'s Threat Ref column stays valid.
>
> **Phase-3 surface note.** Phase 2 delivered the animation **library as data** (templates, registry, validation) but emitted no XML. Phase 3 delivers the **XML assembly engine and trigger timing** — the first phase in which a template body is actually specialised into markup. The caller-supplied intent (effect name or presetKey, target custom ID, duration / delay / type / easing / params) now crosses into the writer, and the six template placeholders (`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` / `__DELAY__`) are the interpolation points where it lands. Lookup authority deliberately stayed in `registry.ts` (`engine.ts:68-69`: 「查找逻辑一律留在 registry.ts」), so the Phase-2 validation surface is the only door into a template.
>
> **One known non-security deviation is carried forward.** The fill derivation (`deriveFillForEffect`, `engine.ts:214-223`) implements D3-13 exactly as locked in the plans — in ⇒ `remove`, out ⇒ `hold` — while the Phase-2 COM sample shows the opposite polarity (52/52 entrances use `fill="hold"`, 42 exits use `fill="remove"`). It is registered as a Phase-5 measurement item in `03-VALIDATION.md`; only the two branches of that one function would change, the wiring and the assertions stay.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| **Caller → `slide.genXmlAnimation()`** | The only untrusted entry point Phase 3 exposes. Everything the library trusts arrives through this one call. | Effect name **or** presetKey (string), target custom ID (string), duration / delay (number), type / easing (string), params (key→value strings) |
| **Registry → engine (Phase 2 → Phase 3)** | Templates and validated params leave the library; Phase 3 is the first phase that substitutes them into markup. | Placeholderised template body + validated param map |
| **Template placeholder → emitted `<p:timing>`** | The six placeholder tokens are the only places where caller intent is spliced into the template body. | Caller-controlled token values |
| **Engine → caller's slide XML** | `genXmlAnimation()` returns a `<p:timing>` string that the caller concatenates into the slide part. | Generated OOXML fragment |
| **`src/core-interfaces.ts` ↔ `types/index.d.ts`** | The public `AnimationConfig` type is dual-written; drift would desynchronise the shipped `.d.ts` from the engine it describes. | Type declarations (public API contract) |
| **`.planning/` docs ↔ delivered engine** | VALIDATION / REQUIREMENTS / ROADMAP state the same counts and invariants the engine ships. | Documentation claims |

---

## Threat Register

Status legend: `closed` = control present **and** verified in the delivered code this run.

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-03-01 | Tampering | `buildAnimationTiming` 配置入口（effect / presetKey） | high | mitigate | The two entrances are mutually exclusive and exactly one is required: `engine.ts:457` throws 「effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）」; `engine.ts:460` throws 「配置里既没有 effect 也没有 presetKey，无法解析效果。」; the config must be an object or an array of objects (`engine.ts:307`) and the target ID must be a string (`engine.ts:326`). Resolution itself never happens in the engine — `resolveEffect` (`engine.ts:470`) and `getTemplateByPresetKey` (`engine.ts:465`) are the only lookups (`engine.ts:68-69`). **Verified:** probe `[T-03-01]` 4/4 checks (二选一冲突 → 抛错且不产出 XML；两个入口都没给 → 抛错；空串 effect → 等同于没给). | closed |
| T-03-02 | Tampering | 自定义 ID → spid 解析 | high | mitigate | The spid is derived by the engine, never accepted from the caller: `engine.ts:315-316` 「D3-24：直接读 `slide._slideObjects[i].options.id`，精确匹配、大小写敏感；spid = 该对象的全局索引 + 2」. A miss throws 「页面上找不到自定义 ID "…" 对应的对象。」 (`engine.ts:344`), an ambiguous page throws 「…在同一页上命中 N 个对象（同一页的自定义 ID 必须唯一）。」 (`engine.ts:348`), and a type whose spid is not drawn from the same source (tables / media) throws instead of pointing at the wrong object (`engine.ts:356`, `engine.ts:162-165`). **Verified:** probe `[T-03-02]` 5/5 checks (找不到 → 抛错点名；命中多个 → 抛错并给出个数；spid = 索引 + 2；调用方直接传 spid 不被采信；表格类型 → 抛错). | closed |
| T-03-08 | Spoofing | 未知效果名的错误消息 | high | mitigate | Registry errors are re-thrown verbatim — never caught, never re-prefixed: `engine.ts:13` and `engine.ts:844` 「注册表抛出的错误**原样上抛**，不 catch、不改写前缀。」 The engine's only `catch` lives in `validateAnimationConfig` (`engine.ts:588-593`) and swaps *only* the error-contract prefix, keeping the registry's reason text intact (`registryReason`, `engine.ts:491-495`, strips exactly `'ERROR: validateParamsForPresetKey() error: '`). The message still carries the rejected name and the complete 117-name list, so a near-miss cannot be smuggled past. **Verified:** probe `[T-03-08]` 4/4 checks (未知效果名 → 保留注册表前缀；消息含全部 117 个名字；被拒名字原样出现；未知 presetKey → 同样原样上抛). | closed |
| T-03-11 | Repudiation | 警告通道 | high | mitigate | Degradations are not swallowed: the effect resolution carries `warnings: string[]` (`engine.ts:105`, `:390`, `:432`), the engine copies them (`engine.ts:875`, `warnings: resolved.warnings.slice()`), collects them into the result (`engine.ts:1019-1033`) and the slide stores them in `private _animationWarnings` (`src/slide.ts:53`, init `:79`, push `:294`) and hands them back through `getAnimationWarnings(): string[] { return this._animationWarnings.slice(); }` (`src/slide.ts:304-305`) — a copy, so a caller cannot rewrite the record. **Verified:** probe `[T-03-11]` 5/5 checks (降级提示落盘并可取回；点名被降级的效果名；返回副本；改动副本不污染内部数组；新 slide 为空数组). | closed |
| T-03-15 | Information Disclosure | 错误消息回显 | low | mitigate | Every caller-supplied value that reaches an error message goes through `escapeForMessage` (`engine.ts:193`), used at `engine.ts:344`, `:348`, `:356`, `:380`. The messages carry the rejected input and the hit count only — never the page's object list, never another object's data. **Verified:** probe `[T-03-15]` 2/2 checks (注入的 elId 被转义后回显，无裸 `<script>`；错误消息不带整页对象清单). | closed |
| T-03-16 | Tampering | 查表原型链 | high | mitigate | Every table hit is an own-property check, never a prototype lookup: `engine.ts:376` `if (Object.prototype.hasOwnProperty.call(table, presetKey))`; `engine.ts:637` and `src/animations/trigger.ts:85` use the same guard for `NODE_TYPE_BY_TRIGGER`; `src/animations/registry.ts:1837` / `:1923` guard the registry lookups (`registry.ts:20` documents the rule). A key such as `__proto__` / `constructor` / `prototype` therefore cannot shorten a lookup or reach an inherited method. **Verified:** probe `[T-03-16]` 6/6 checks (`presetKey`/`effect` × `__proto__`/`constructor`/`prototype` → 抛错，不命中原型链). | closed |
| T-03-17 | Tampering | 模板骨架重造 | medium | mitigate | The engine substitutes tokens in place and never rebuilds a node: `engine.ts:33-34` 「六个占位符 … **不重建任何 `<p:cTn>`**，否则会丢掉模板自带的…」. The six replacements happen at `engine.ts:697`, `:703`, `:709`, `:710`, `:712`, `:713`, `:714` and the template's own attributes and child nodes survive byte-for-byte. **Verified:** probe `[T-03-17]` 3/3 checks (输出里无占位符残留；模板自带的子节点属性原样保留；模板自带的 animEffect 节点保留). | closed |
| T-03-03 | Tampering | `<p:cTn @id>` 计数器 | high | mitigate | `id` allocation is centralised and deterministic: `export interface IdCounter` (`engine.ts:119`), threaded through the renderers as a parameter (`engine.ts:907` `counter: IdCounter = { next: 3 }`), with `tmRoot` = 1 and `mainSeq` = 2 fixed (`engine.ts:16`, `:48-49`, `:175-185`) so the behaviour nodes start at 3. Ids inside one call are unique and contiguous. **Verified:** probe `[T-03-03]` 3/3 checks (同一次调用内两两不同；1..N 连续；效果 id 从 3 起). | closed |
| T-03-04 | Tampering | grpId ↔ `<p:bldP>` | high | mitigate | The invariant is written down and enforced in one place: `engine.ts:52-57` 「grpId 从 0 起按**效果**顺序分配」「每个效果在 `<p:bldLst>` 里**恰好**一条 `<p:bldP spid grpId animBg="1"/>`，属性顺序固定 spid → grpId → animBg」. A template without `__GRPID__` still gets its single `<p:bldP>` (`engine.ts:57`). **Verified:** probe `[T-03-04]` 4/4 checks (每个效果恰好一条 bldP；grpId 从 0 递增；属性顺序固定；bldP 的 spid 与目标对象一致). | closed |
| T-03-10 | Tampering | combo 展开 | high | mitigate | Combo effects are expanded by the engine in the registry's own key order, never by the caller: `engine.ts:62-65` 「combo 效果按 `presetKeys` 顺序展开成多段平级的 par…几段共用同一个 grpId…`<p:bldLst>` 里只对应**一条** `<p:bldP>`」; the key list and the template list come from the registry (`ResolvedEffect.templates` / `.presetKeys`, `engine.ts:386-388`, `:405-408`). **Verified:** probe `[T-03-10]` 3/3 checks (展开成多段平级行为节点；几段共用同一 grpId；只对应一条 bldP). | closed |
| T-03-14 | Tampering | 计数器跨调用复用 | medium | mitigate | The counter is a call-local object passed as an argument (`engine.ts:690`, `:738`, `:907`) — there is no module-level cache, so a second `genXmlAnimation()` call restarts at 3 and cannot collide with the first call's ids. **Verified:** probe `[T-03-14]` 1/1 check (第二次调用不续接计数器). | closed |
| T-03-05 | Tampering | 触发嵌套 | high | mitigate | Nested templates are cut into three layers and only the innermost behaviour par survives: `trigger.ts:15` 「嵌套效果只保留**含 `presetID=` 的最内层行为 par**」; `splitParLayers` (`trigger.ts:208`) locates inner / middle / outer (`trigger.ts:216`, `:220`, `:225`) and `replaceChildTnLstContent` rewrites the child list; the template's own outer (`cond delay="indefinite"`) and middle (`cond delay="0"`) layers are discarded (`trigger.ts:16`). **Verified:** probe `[T-03-05]` 2/2 checks (嵌套结构里 `delay="indefinite"` 只出现 1 次；两个效果各留一个带 presetID 的行为节点). | closed |
| T-03-06 | Tampering | 首效果触发源缺失 | high | mitigate | An `auto` trigger as the page's first effect has no source to attach to, and the engine refuses before writing anything: `trigger.ts:13` 「页内第一个效果是 `auto` 时直接抛错」; `trigger.ts:89-90` `throw triggerError("第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。")`. The throw happens during trigger planning, i.e. **before** any XML is produced. **Verified:** probe `[T-03-06]` 2/2 checks (抛错点名 afterEffect 与触发源；不产出任何 XML). | closed |
| T-03-07 | Tampering | `nodeType` 写入位置 | high | mitigate | Trigger semantics live only on the behaviour node: `trigger.ts:6` 「触发语义只靠内层行为节点上的 `<p:cTn nodeType>` 区分」; the values come from a fixed table (`NODE_TYPE_BY_TRIGGER`, `trigger.ts:26-27`) and the engine writes them onto the behaviour node only (`engine.ts:653` `nodeType: string`). **Verified:** probe `[T-03-07]` 1/1 check (nodeType 只写在带 presetID 的行为节点上). | closed |
| T-03-13 | Tampering | 嵌套归属误判 | high | mitigate | The ownership rule is decided once, in the trigger layer, and the engine does not re-decide it: `trigger.ts:65` 「规则（口径固定在这里，引擎不再自己判断归属，T-03-13）」; `planTriggerTree` (`trigger.ts:75`) resolves the owner, and the engine merely follows it (`engine.ts:817` 「归属口径完全由 `planTriggerTree` 决定（T-03-13）」). **Verified:** probe `[T-03-13]` 1/1 check (after 效果挂在 click 组的同层，而不是嵌进 click 行为节点内部). | closed |
| T-03-18 | Tampering | 自造时序条件 | high | mitigate | The library never invents a timing condition: `trigger.ts:8` 「`<p:cond delay="…"/>`，库不自己发明 `evt` 引用条件」; the outer / middle condition layers are discarded (`trigger.ts:16`) and `nodeType` is the only semantic the engine writes. **Verified:** probe `[T-03-18]` 2/2 checks (不自造时序条件：XML 里没有 `evt=` 引用；nodeType 取值只来自查表). | closed |
| T-03-09 | Tampering | duration / delay 回填 | high | mitigate | Both values are validated before they can reach a template: `validateAnimationConfig` (`engine.ts:526`) requires `duration` and reports the registry default (`engine.ts:534` 「duration 必填；{label} 默认可用 {defaultDuration}ms。」), rejects non-finite and non-integer values (`engine.ts:539`, `:545`), and bounds `delay` to finite integers ≥ 0 (`engine.ts:554`, `:557`). **Verified:** probe `[T-03-09]` 3/3 checks (缺 duration → 抛错并给出默认可用值；duration < 1 → 抛错；delay < 0 → 抛错). | closed |
| T-03-19 | Tampering | fill 覆写落点 | high | mitigate | `deriveFillForEffect(family, explicit)` (`engine.ts:214-223`) decides the value — explicit wins, otherwise out/path ⇒ `hold`, in/attention ⇒ `remove` — and `rewriteInnerFill(xmlSegment, fill)` (`engine.ts:238-260`) rewrites **only** the `fill` value inside the start tag of the `presetID=`-carrying `<p:cTn>`. A template without `fill=` is returned character-identical (no attribute injected), and a fragment without a `presetID` node throws 「ERROR: genXmlAnimation() error: 模板片段里找不到带 presetID 的行为节点，无法定位 fill。」 instead of guessing a location. **Verified:** probe `[T-03-19]` 6/6 checks (只有带 presetID 的行为节点被改写；子 `<p:set>` 自己的 `fill="hold"` 原样保留；外层包装 cTn id=3/id=4 的 fill 不被改写；模板没有 fill= 时逐字符相同；没有 presetID 行为节点 → 抛错；家族推导表正确). | closed |
| T-03-20 | Tampering | presetKey 入口绕过注册表校验 | high | mitigate | The presetKey entrance is not a back door around the registry: the engine derives the family from the template's own `presetClass` (`PRESET_CLASS_TO_TYPE`, `engine.ts:151`; `engine.ts:282`) and rejects a mismatched `type` (`engine.ts:561-570` 「type 与 presetKey 的家族不符：presetKey "…" 属于 "…"，却写成了 "…"」), and the param keys are still checked by the registry's own whitelist through `validateParamsForPresetKey` (`engine.ts:583-593`; `registry.ts:1964`, core `validateParamsCore` at `registry.ts:1828`; the key list is exposed by `listParamsKeysForPresetKey`, `registry.ts:1949`). An unknown key throws and is named. **Verified:** probe `[T-03-20]` 3/3 checks (家族不符 → 抛错；未知参数键 → 抛错并点名；非法参数只回显键名). | closed |
| T-03-21 | Information Disclosure | easing / params 回显 | low | mitigate | Neither value ever reaches the XML: `EASING_VALUES` (`engine.ts:158-159`) is a closed list and easing is validated but never written (`engine.ts:572-578` 「easing：只校验，不进 `<p:timing>`」), and `valuesFor` (`engine.ts:666-676`) carries only `spid` / `grpId` / `nodeType` / `duration` / `delay` into the template, so params and easing stay out of the markup (`engine.ts:1033` returns them as data, `return { xml, warnings, params, easing }`). **Deviation (documented, still closed):** the plan's wording says the values must not appear in the error body, yet the implementation echoes the caller's *own* value, escaped, in the rejection message (`engine.ts:577`, `registry.ts:1852`, `:1859`, `:1866`, `:1871`, `:1878`, `:1886`). That is the caller's own input — already in its possession — passed through `escapeForMessage` / `escapeTemplateValue`, and it is exactly the pattern already accepted for T-03-15; no third-party or other-slide data can reach the message. **Verified:** probe `[T-03-21]` 4/4 checks (easing 不进 XML；easing 取值不回显进 XML；非法 easing → 抛错并列出合法取值；params 取值不进 XML). | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**Result:** 21 threats registered (one row per plan-authored threat, IDs de-duplicated by ownership — 17 `high`, 2 `medium`, 2 `low`), **21 closed, 0 open**. `workflow.security_block_on` is `high`; the highest severity in the register is `high` and every such row is closed, so the blocking gate is clear: `threats_open: 0`.

---

## Accepted Risks Log

No accepted risks.

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-17 | 21 | 21 | 0 | `gsd-verify-post-03` (inline audit; see deviation note) |

**How this audit was run.** `secure-phase` state **B** (no `*-SECURITY.md` existed; all four plans carried a threat model, so `register_authored_at_plan_time: true`). The §3 short-circuit condition was *met* (`threats_open` = 0 with `asvs_level: 1` and a plan-time register), but every mitigation was nevertheless verified against the delivered code at `HEAD` at ASVS **L1** depth (grep-level "control is present at the cited location"), with the untrusted-input boundary additionally traced end to end for T-03-01 / T-03-02 / T-03-08 / T-03-15 / T-03-16 / T-03-20 / T-03-21 (L2 placement checks: reject *before* lookup; escape *after* validation). Evidence is the read-only probe `E:/tmp/gsd-verify-post-03/probe.cjs` — **66 checks, 66 PASS / 0 FAIL** — plus the gates measured green at `HEAD` (`11d51d98`): `node tests/run-all.cjs` (7 files / 0 failed), `node tests/animation-engine.test.cjs` (247/247 checks passed), `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` (exit 0).

**Deviations recorded (documented defaults taken because approval prompts are disabled in this session):**

1. **§4 user gate** — not reached: the §3 short-circuit applies, so the plan-time register was classified without the 「verify all / accept all / cancel」 prompt. The equivalent of 「verify all」 was applied unconditionally — every one of the 21 mitigations was checked against the delivered code, and none was accepted on trust.
2. **§5 auditor subagent** — not spawned, and correctly so: with `threats_open: 0`, `register_authored_at_plan_time: true` and `asvs_level: 1`, the 「do NOT skip」 branch of `secure-phase.md:90` (`… AND asvs_level >= 2`) does not apply, so §6 is reached directly. Every mitigation was nevertheless verified against the delivered code at L1, with the untrusted-input path traced at L2 placement depth. *(This session also sits at the delegation-depth ceiling — depth 1 = max 1, 0 levels remaining: had the L2/L3 auditor been required, it could not have been spawned and the inline path above is the fallback that would have been recorded, not a silent substitution.)*
3. **§8 routing** — the phase is secured (`threats_open: 0`), so the routing banner is `GSD > PHASE 3 THREAT-SECURE` with ▶ `/gsd-validate-phase` (already run for this phase by the preceding hook) and ▶ `/gsd-verify-work`.
4. **T-03-21 wording vs implementation** — the plan's wording 「不进错误消息正文」 is stricter than what the code does: the caller's own (escaped) `easing` / param value is echoed in the rejection message. The control (escape, own-input-only, no other object's data) is present, so the threat stays `closed`; the wording gap is recorded here and in `03-VALIDATION.md` rather than silently ignored.

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer) — 21 `mitigate`, 0 `accept`, 0 `transfer`
- [x] Accepted risks documented in Accepted Risks Log — none to document
- [x] `threats_open: 0` confirmed — 21/21 closed, no open threat at or above the `high` blocking threshold
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-17

## Security Audit 2026-11-17

| Metric | Count |
|---|---|
| Threats found | 21 |
| Closed | 21 |
| Open | 0 |
