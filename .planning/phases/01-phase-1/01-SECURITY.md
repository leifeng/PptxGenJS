---
phase: "01"
slug: "phase-1"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-02"
---

# Phase 01 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| {user input} -> {XML output} | untrusted id string crosses here | user-supplied string id (shape / image / chart / slide) |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-01-01 | Tampering | id attribute in XML | high | mitigate | `encodeXmlEntities()` applied to every user-supplied id value | closed |
| T-01-02 | Information Disclosure | id exposed in PPTX | low | accept | id 供后端使用，用户主动设置，非敏感信息 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

---

## Mitigation Verification (T-01-01)

L1 grep-depth audit of every code path that emits a `p:cNvPr/@id` or `p:cSld/@id` value,
plus runtime verification via the phase UAT script.

| Path | File / Line | User-controlled? | Encoding |
|------|-------------|------------------|----------|
| Shape / textbox | `src/gen-xml.ts:473-476` | yes — `options.id` | `encodeXmlEntities()` |
| Image | `src/gen-xml.ts:657-660` | yes — `options.id` | `encodeXmlEntities()` |
| Chart | `src/gen-xml.ts:814-817` | yes — `options.id` | `encodeXmlEntities()` |
| Slide | `src/gen-xml.ts:98` | yes — `slide.id` | `encodeXmlEntities()` |
| Media | `src/gen-xml.ts:772`, `:789` | no — `mediaRid + 2` | numeric only (must match `rId` for PowerPoint compatibility) |
| Table | `src/gen-xml.ts:196` | no — `intTableNum * slide._slideNum + 1` | numeric only |
| Slide-number placeholder | `src/gen-xml.ts:846` | no — hardcoded `25` | n/a |
| spTree root | `src/gen-xml.ts:114` | no — hardcoded `1` | n/a |

Adjacent user-supplied field on the same element: `objectName` is encoded at write time
(`src/gen-objects.ts:227-228`, `:539-540`, `:708-709`, `:888-889`, `:931-932`, `:1262-1263`),
so no unencoded injection surface remains adjacent to the mitigated id attribute.

Runtime evidence (UAT test 5, `C:/Users/zcl/AppData/Local/Temp/pptx-uat-01/uat-check.cjs`):
raw id `evil<script>&"'` was emitted as `evil&lt;script&gt;&amp;&quot;&apos;`; the raw payload was
absent from the XML; all 20 XML parts of the generated package parsed without error.

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-01-01 | T-01-02 | Custom id is set by the author for backend element location (animation targeting); it is author-supplied and non-sensitive by design, and is emitted into the PPTX package intentionally. | Phase 01 planner, with user-confirmed scope in `01-CONTEXT.md` | 2026-06-11 |

*Accepted risks do not resurface in future audit runs.*

---

## Out-of-Register Observations

Not STRIDE threats from the phase threat register; recorded so they are not rediscovered later.

- **`p:cNvPr/@id` and `p:cSld/@id` are written as arbitrary user strings.** OOXML types both
  attributes as `xsd:unsignedInt`, so a non-numeric id is schema-nonconformant, and the
  repository already carries a maintainer note that non-numeric `cNvPr` ids trigger a
  "presentation needs repair" warning (`src/gen-xml.ts:195`). This was a known, explicitly
  accepted plan-time decision — `01-RESEARCH.md` Open Question 1 ("ID 格式校验") recommends
  deferring validation to PowerPoint while using `encodeXmlEntities()` to prevent injection.
  Carried forward as a design consideration for the animation phase, which is the consumer of
  these ids.

  > **2026-11-04 结局更新 —— 该"已接受的风险"实际发生了，且比预期严重。**
  >
  > 假设"把校验交给 PowerPoint"被证伪：PowerPoint 15.0 **不是给出"需要修复"警告，而是直接拒绝打开整个文件**（COM `Presentations.Open` → `E_FAIL`）。受影响的**不止本次新增的形状路径 —— phase-01 已发布的 `addShape({ id })` / `addImage({ id })` / `addChart({ id })` 自 2026-06-11 起就一直在生成打不开的 pptx**。
  >
  > 修复（提交 `b1417da5`）：自定义 ID 改由同一 `<p:cNvPr>` 元素的 **`@title`** 承载（`xsd:string`，安全），`<p:cNvPr @id>` 恒为数字自增值 —— 这同时消除了"用户 ID 占用自增槽位、导致 XML `@id` 与 PowerPoint 实际分配的 shape id 不一致"的次生问题。
  >
  > `p:cSld/@id` 未受影响：PowerPoint 容忍该属性（实测可正常打开），保持现状。
  >
  > **教训**：把合规性校验外包给消费方（"PowerPoint 会告诉我们"）在没有闭环验证的情况下是危险的 —— 必须真的去打开一次文件。`01-VALIDATION.md` 早已列出 "PPTX file opens in PowerPoint" 这项手工验证，却从未执行（该文档始终是 `status: draft`）。

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-02 | 2 | 2 | 0 | gsd-secure-phase (dispatched by /gsd-verify-work 01, verify:post) |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-02
