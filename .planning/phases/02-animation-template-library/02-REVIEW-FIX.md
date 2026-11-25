---
phase: 02-animation-template-library
fixed_at: 2026-11-25T06:22:14Z
review_path: .planning/phases/02-animation-template-library/02-REVIEW.md
iteration: 1
findings_in_scope: 21
fixed: 4
skipped: 17
status: partial
---

# Phase 02: Code Review Fix Report

**Fixed at:** 2026-11-25T06:22:14Z
**Source review:** .planning/phases/02-animation-template-library/02-REVIEW.md
**Iteration:** 1

**Summary:**
- Findings in scope: 21（本轮审查报告的全部 21 条：Warning 7 + Info 14）
- Fixed: 4（WR-01 / WR-02 / WR-04 / WR-05 —— 审查建议中标注为本阶段 open 的四条必修）
- Deferred: 17（WR-03 / WR-06 / WR-07 与 14 条 Info —— 审查建议中标注为 deferred 到 Phase 03/04/05）

**执行者与验证位置**：本次修复由阶段编排器在阶段执行窗口内**直接落地并提交**（未派发独立 `gsd-code-fixer` 子代理），提交 `9dbe4ef0`；全部验证在主检出 `E:/git/PptxGenJS`（`workflow.use_worktrees = false`，未创建 worktree）中执行，命令与退出码见各条 **Verification**。

**为何把 17 条写进 `## Deferred Issues` 而不是 `## Skipped Issues`**：处置台账（`02-REVIEW-DISPOSITION.md`）的生成器把 `## Skipped Issues` 里的条目判为 `skipped` 并以「fix 报告文件名」覆盖 Source 单元，那样会丢掉逐条理由、且台账 Source 单元被覆盖后不可稳定复现；`deferred` 按台账图例是**手工标注 + 理由写在 Source 单元**的处置，会被后续重跑原样保留。故此处按审查建议逐条写明推迟目标与理由，台账据此登记 `deferred`。

## Fixed Issues

### WR-01: 未知或拼错的旗标会静默走写盘分支，覆盖 5 个受跟踪生成物

**Files modified:** `scripts/gen-animation-templates.cjs`
**Commit:** 9dbe4ef0
**Applied fix:** `main(argv)` 改为旗标白名单 —— 只认 `--check`；出现任何其它参数时把 `ERROR: gen-animation-templates.cjs() error: unknown argument(s): ...` 写 stderr、把 `usage: node scripts/gen-animation-templates.cjs [--check]` 写 stdout，并以退出码 2 返回，**绝不进入写盘分支**；CLI 块改为传播退出码（2 = 用法错，1 = 运行时错）。
**Verification:** 反向验证 RV-A —— `node scripts/gen-animation-templates.cjs --chek` ⇒ stderr 报 unknown argument、stdout 打印 usage、退出码 2，且 `git status` 无变化（未写盘）。

### WR-02: 恒真断言 —— 「distinct bodies」分支从不统计去重后的正文

**Files modified:** `scripts/gen-animation-templates.cjs`
**Commit:** 9dbe4ef0
**Applied fix:** 原断言用同一个 `total` 变量同时比 `EXPECTED_LIBRARY_TOTAL` 与 `EXPECTED_CORPUS_BODIES`，恒不成立。现改为 `const distinctBodies = new Set([...byKey.values()].map((one) => one.xml)).size;`（103 条占位化正文两两不同），再与 `EXPECTED_CORPUS_BODIES` 比较，恒真分支消失。
**Verification:** 反向验证 RV-D —— 把 `EXPECTED_CORPUS_BODIES` 改成 104 后 `node scripts/gen-animation-templates.cjs --check` 退出码 1，报 `the library stores 103 distinct bodies (expected 104)`；还原后文件 sha256 与翻转前逐字节一致（cdb5b1b269b1bdceb708fbb202ac79cc566c201e589114d49a7ef95ca1deea86），闸门退出码 0。

### WR-04: 受跟踪的生成物 KEY-MAPPING.md 在 --check 模式下从不被比对，可静默漂移

**Files modified:** `scripts/compare-wps-corpus.cjs`
**Commit:** 9dbe4ef0
**Applied fix:** `--check` 分支改为在内存里重建 report，并与已入库的 `specs/wps-office-animation/KEY-MAPPING.md` 逐字节比对；缺文件或不一致时报首个差异行、输出 `ERROR: compare-wps-corpus.cjs() error: N generated-file disagreement(s): ...` 并以退出码 1 结束（不写盘）。非 `--check` 模式保持原写盘行为。
**Verification:** 反向验证 RV-B —— 给 KEY-MAPPING.md 追加一个换行后 `--check` 退出码 1，报 `KEY-MAPPING.md differs from the rebuilt report at line 126`；`git checkout` 还原后再跑退出码 0 且 `git diff` 为空。

### WR-05: resolveEffect 的第二参传 null 会抛裸 TypeError，绕过文档化的错误契约

**Files modified:** `src/animations/registry.ts`
**Commit:** 9dbe4ef0
**Applied fix:** 签名改为 `export function resolveEffect(effect: string, opts?: ResolveOptions | null): ResolveResult`，函数体开头 `const options: ResolveOptions = opts || {};` 归一（`null` 视为缺省，不新增错误码，`E-ANIM-101..107` 七个码与 02-04 登记的落点对照不变），JSDoc 注明该语义。
**Verification:** 反向验证 RV-C —— `resolveEffect('exit_fade', null)` 正常返回（presetKeys=1）；`resolveEffect('nope_effect_xyz', null)` 仍抛 `[E-ANIM-101]`；`{type:'bogus'}` → E-ANIM-107、`{direction:null}` → E-ANIM-104 等既有边界未变。

## Deferred Issues

以下 17 条按 `02-REVIEW.md` 的处置建议推迟到 Phase 03/04/05，不在本阶段修改代码。

### WR-03: `assertNothingWritten` 第 2/3 道检查复用错误文案，把「过期/不同批」误报为「--check 改了文件」

**File:** `scripts/gen-animation-templates.cjs`
**Reason:** deferred — 改文案要同时厘清批次窗口与「过期/不同批」的判定语义，属框架形态议题，归 Phase 03。

### WR-06: necessity / Generality without instantiation —— paramsRules 参数机制零实例化，形状与数值校验分支永不执行

**File:** `src/animations/registry.ts`
**Reason:** deferred — 要么补实例化、要么裁掉机制，改动牵动 11 符号导出面与既有契约，归 Phase 03/04/05。

### WR-07: 错误码挂在 Error 实例上但返回类型不可见，类型面上无法按码分支

**File:** `src/animations/registry.ts`
**Reason:** deferred — 属 API 演化（错误类型面），归 Phase 04/05。

### IN-01: 死代码 —— comboPresetKeys 恒为空集，其组合体分支不可达

**Reason:** deferred — Info 级，仅记录；组合体族属 Phase 03 的命名分族工作。

### IN-02: 注册表以可变活对象导出，103 条不变量可被调用方改写

**Reason:** deferred — Info 级，仅记录；导出面收敛属 Phase 04/05 的 API 议题。

### IN-03: CLI 把全库逐条断言跑了两遍，且 usage 出口码与其它脚本不一致

**Reason:** deferred — Info 级，仅记录；WR-01 已在生成器侧统一 usage 退出码为 2，断言 harness 的双跑与退出码统一留待后续重构。

### IN-04: 四个新探针函数超 50 行，probeManifestShapeAndOrder 达 134 行

**Reason:** deferred — Info 级，仅记录；函数拆分属重构，归 Phase 03/04/05。

### IN-05: 103 / 104 以字面量在四处重复

**Reason:** deferred — Info 级，仅记录；常量收敛与旧口径清账一并归 Phase 03/04/05。

### IN-06: 文件头约 330 行纯注释 AC 对照表，注释体量超过代码且无脚本校验其真伪

**Reason:** deferred — Info 级，仅记录；注释表自校验属 Phase 05 的文档工具化工作。

### IN-07: 注释与代码矛盾 —— BEHAVIOUR_TAGS 里确实含 'set'

**Reason:** deferred — Info 级，仅记录；随行为标记表统一校正归 Phase 03/04/05。

### IN-08: wrapGuardFailure 靠字符串切片剥内嵌守卫前缀

**Reason:** deferred — Info 级，仅记录；守卫错误包装形态归 Phase 03/04/05。

### IN-09: compare-wps-corpus.cjs 的 main() 没有 try/catch

**Reason:** deferred — Info 级，仅记录；WR-04 已补 --check 的失败出口，整体 try/catch 包装归 Phase 03/04/05。

### IN-10: 断言标签宣称 "exactly one entry"，实际只查存在性

**Reason:** deferred — Info 级，仅记录；断言强度补强归 Phase 03/04/05。

### IN-11: 守卫脚本运行时依赖 tests/ 内部加载器；兼容层区块靠源码文本匹配定位

**Reason:** deferred — Info 级，仅记录；本阶段决策 D-01 禁止改动 tests/，加载器归 Phase 04/05。

### IN-12: --check 内嵌的发布面检查窄于 publish:check

**Reason:** deferred — Info 级，仅记录；发布面检查合流归 Phase 05。

### IN-13: 阶段追踪行与本阶段完成度不同步，且 STATE.md 内部自相矛盾（本阶段引入）

**Reason:** deferred — 阶段收口（phase close-out）时随 4 计划 / 4 波次 / 103 基线口径一并同步 `.planning/STATE.md` 与 `.planning/ROADMAP.md`。

### IN-14: 计划文档层仍以已作废口径描述 Phase 2 的交付（既存，非本阶段引入）

**Reason:** deferred — 阶段收口时随旧口径（117 效果名 / 168 模板 / 82 容器）作废一并同步 `.planning/PROJECT.md`、`.planning/ROADMAP.md`、`.planning/REQUIREMENTS.md`。

---

_Fixed: 2026-11-25T06:22:14Z_
_Fixer: 阶段编排器（直接落地，未派发独立 fixer 子代理）_
_Iteration: 1_
