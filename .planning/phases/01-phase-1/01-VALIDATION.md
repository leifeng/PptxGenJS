---
phase: 01
slug: phase-1
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-11
---

# Phase 01 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Jest |
| **Config file** | `jest.config.js` |
| **Quick run command** | `npm test` |
| **Full suite command** | `npm test -- --coverage` |
| **Estimated runtime** | ~60 seconds |

---

## Sampling Rate

- **After every task commit:** Run `npm test -- --testPathPattern="<modified-file>"`
- **After every plan wave:** Run `npm test`
- **Before `/gsd-verify-work`:** Full suite must be green
- **Max feedback latency:** 60 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Threat Ref | Secure Behavior | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|------------|-----------------|-----------|-------------------|-------------|--------|
| 01-01 | 01 | 1 | REQ-01 | T-01-01 | encodeXmlEntities() on id input | unit | `npm test -- --testPathPattern="shape"` | ❌ W0 | ⬜ pending |
| 01-02 | 01 | 1 | REQ-02 | T-01-01 | encodeXmlEntities() on id input | unit | `npm test -- --testPathPattern="slide"` | ❌ W0 | ⬜ pending |
| 01-03 | 01 | 1 | REQ-03 | T-01-01 | encodeXmlEntities() on id output | unit | `npm test -- --testPathPattern="gen-xml"` | ❌ W0 | ⬜ pending |
| 01-04 | 01 | 1 | REQ-04 | T-01-01 | encodeXmlEntities() on id output | unit | `npm test -- --testPathPattern="gen-xml"` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] `tests/shape.test.ts` — stubs for REQ-01, REQ-03
- [ ] `tests/slide.test.ts` — stubs for REQ-02, REQ-04
- [ ] `tests/gen-xml.test.ts` — XML output validation for REQ-03, REQ-04
- [ ] `jest.config.js` — ensure test framework is configured (if not exists)

*If none: "Existing infrastructure covers all phase requirements."*

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| PPTX file opens in PowerPoint | REQ-03, REQ-04 | Requires PowerPoint installation | Open generated PPTX and verify id attributes in XML |
| XML 结构完整性 | REQ-03, REQ-04 | 需要验证生成的 XML 结构是否符合 OpenXML 规范 | 解压 PPTX，检查 slide XML 中的 id 属性 |

*If none: "All phase behaviors have automated verification."*

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 60s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** {pending / approved YYYY-MM-DD}