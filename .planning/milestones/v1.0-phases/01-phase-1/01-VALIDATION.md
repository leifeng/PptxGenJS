---
phase: 01
slug: phase-1
status: superseded
nyquist_compliant: false
wave_0_complete: false
created: 2026-06-11
superseded: 2026-11-04
superseded_by: "实际验证见 01-VERIFICATION.md 与 tests/custom-id.test.cjs"
---

# Phase 01 — Validation Strategy

> ⚠️ **2026-11-04 批注 —— 本文档是草稿，从未执行，且正是缺陷得以通过验收的原因。**
>
> - frontmatter 一直是 `status: draft`、`nyquist_compliant: false`；下表 4 项任务的 Status 全是 ⬜ pending；Wave 0 Requirements 全未勾选；签字栏 `**Approval:** {pending / approved YYYY-MM-DD}` 从未被替换。
> - 文档假设仓库有 Jest（`jest.config.js`、`npm test -- --testPathPattern=...`）—— **本仓库从来没有任何测试框架**，这些命令从未成立。
> - 最关键的一点：**「Manual-Only Verifications」表里第一行就是 "PPTX file opens in PowerPoint"** —— 这正是能抓住该缺陷的那项检查（自定义 ID 被写进 `<p:cNvPr @id>` 会让 PowerPoint 拒绝打开文件）。它被列出来了，却从未被执行。
> - 配套的 `01-SECURITY.md` 其实**已经识别出**该属性在 OOXML 中是 `xsd:unsignedInt`、非数字值不合规，并把它记为"已知并显式接受的风险"，理由是"把校验交给 PowerPoint" —— 但 PowerPoint 的实际行为不是警告，而是**整体拒绝打开文件**。
>
> **本里程碑实际采用的验证方式**（替代本文档）：
> - `tests/custom-id.test.cjs` + `npm test` —— 20 项契约级断言（plain node，无框架依赖）
> - **真实 PowerPoint 15.0 COM 自动化**打开生成的文件并读回形状 —— 见 `01-VERIFICATION.md` truth #7
> - 与修复前构建的**差分回归**（未使用自定义 ID 时 XML 逐字节相同）
> - `tsc --noEmit`（src 与 `types/index.d.ts` 各一次）、`eslint` 0 error
>
> 下方内容保留为历史记录，不再作为执行计划。

---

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