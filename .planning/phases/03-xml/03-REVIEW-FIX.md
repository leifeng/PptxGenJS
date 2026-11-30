---
phase: 03-xml
fixed_at: 2026-11-30T17:01:18+08:00
review_path: .planning/phases/03-xml/03-REVIEW.md
iteration: 1
findings_in_scope: 13
fixed: 12
skipped: 1
status: partial
---

# Phase 03: Code Review Fix Report

**Fixed at:** 2026-11-30T17:01:18+08:00
**Source review:** `.planning/phases/03-xml/03-REVIEW.md`
**Iteration:** 1

**Summary:**
- Findings in scope: 13（CR-01 + WR-01..WR-13；IN-01..IN-04 属 Info，`fix_scope: critical_warning` 之外，未改动）
- Fixed: 12
- Skipped: 1（WR-13 —— `**Category:** necessity`，按 `critical_warning` 口径排除在「可自动修」之外，只记录、不动代码）

**提交清单（每个发现一次原子提交）：**

| 提交 | 发现 |
| --- | --- |
| `c667d18a` | CR-01 + WR-09（同一次提交：改代码必须同时改测试，否则套件变红） |
| `3f6a8b4a` | WR-08 |
| `3d689c41` | WR-01 |
| `97a72443` | WR-02 |
| `9145acf3` | WR-03 |
| `445709bd` | WR-04 |
| `d4ad87b4` | WR-05 |
| `49566f53` | WR-06 |
| `fb666964` | WR-07 |
| `2a0ced85` | WR-10 |
| `f49c5bcd` | WR-11 |
| `7f8b3e09` | WR-12 |

**验证口径：** 所有门都在**主检出目录**（`workflow.use_worktrees=false`，未建 worktree、未建临时分支）里跑：每次改动后跑对应测试文件（退出码 0）+ `npx tsc --noEmit -p tsconfig.json`（退出码 0），最后跑 `node tests/run-all.cjs` → `17 files / 0 failed`。数字可从当前检出目录复现。

## Fixed Issues

### CR-01: 退场隐藏时刻把 `config.delay` 加了两次——相对延时被当成绝对时刻写进 `<p:cond>`

**Status:** fixed: requires human verification
**Files modified:** `src/animations/engine.ts`, `tests/animation-engine.test.cjs`, `tests/animation-exit-visibility.test.cjs`, `tests/animation-exit.test.cjs`, `.planning/phases/03-xml/03-VALIDATION.md`
**Commit:** `c667d18a`
**Applied fix:** 退场模板那条把形状置 `hidden` 的 `<p:set>` 位于**带 `presetID` 的效果 cTn 的 `childTnLst`** 内，它的 `<p:cond delay>` 是**相对该效果 cTn 起点**的；而效果 cTn 自己已经承担了 `config.delay`。原实现在两处回填（`renderTemplate` 与 `renderInnerLayer`）把 `config.delay` 又加了一遍，绝对隐藏时刻晚了整整一个 `delay`。改为只写相对量 `Math.max(0, values.scale.chainLength - 1)`，并同步改掉两处注释（文件头的 D3-29/D3-30/D3-31 说明与回填点注释）。绝对隐藏时刻仍是「效果 cTn 的 delay + 链长 − 1ms」，`delay=1000 / duration=2000 ⇒ 2999` 作为**绝对**数字依旧成立。
**语料佐证:** `specs/wps-office-animation/动画XML配置/slide062_exit_fade.xml` 里效果 cTn 是 `cond delay="0"`、隐藏 set 是 `cond delay="499"`（500ms 模板）—— 隐藏 set 的延时本来就是相对量。
**需要人工确认的点:** 这是逻辑口径修正（属性值语义），自动测试只能证明「属性写成了 1999、绝对和是 2999」，无法替代人工核对 PowerPoint 里的实际隐藏时刻，故状态记为 `fixed: requires human verification`。

### WR-01: R2 名为“grpId 页内唯一”，实现却从不检查重复

**Files modified:** `src/animations/validate.ts`, `tests/animation-validation.test.cjs`
**Commit:** `3d689c41`
**Applied fix:** `evaluateR2` 重写为真正做唯一性检查：效果节点之间、`<p:bldP>` 之间各自用 `Map` 计数，第 2 次出现即记违规（并给出「复用」字样的 message）；同一页出现多个 `<p:bldLst>` 也算结构违规；覆盖度检查改用页级 `collectByName(root,'p:bldP')`。只有「页内既没有 `bldLst`、又没有违规」时才判 `na`。配套断言：两个效果共用一个 grpId ⇒ R2 判 fail、违反项点名「复用」、报告 `ok === false`。

### WR-02: R4 在整页没有任何 `nodeType` 时直接判 `na`，恰好放过了“效果节点缺 nodeType”

**Files modified:** `src/animations/validate.ts`, `tests/animation-validation.test.cjs`
**Commit:** `97a72443`
**Applied fix:** `evaluateR4` 改成**先**检查效果节点是否缺 `nodeType`（缺即违规、判 fail），再算 `hasNodeType`；只有「整页没有任何效果节点、也没有其它违规」时才判 `na`。配套断言：效果节点漏写 `nodeType` ⇒ R4 判 fail；整页既无 `nodeType` 又无效果节点 ⇒ R4 判 `na`；有 `spTgt` 但没有 `cNvPr` ⇒ R3 判 fail。

### WR-03: 无 `<p:timing>` 但 `ctx.effects` 非空时同时返回 `skipped=true` 与 `ok=false`，写盘路径会把失败吞掉

**Files modified:** `src/animations/validate.ts`, `src/gen-xml.ts`, `src/core-interfaces.ts`, `types/index.d.ts`, `tests/animation-validation.test.cjs`
**Commit:** `9145acf3`
**Applied fix:** `validateAnimationTiming` 末尾改成 `skipped = !hasTiming && !hasEffects` —— 配置了效果却没有 `<p:timing>` 不再算「跳过」，而是 R7 判 fail、`ok=false`、`skipped=false`；写盘路径 `applyAnimationValidation` 改成**先**判 `!report.ok`（推失败告警并返回），再判 `report.skipped`（静默返回），失败不再被「跳过」分支吞掉。公开镜像里 `ok` 与 `skipped` 的注释改成「两者相互独立」。

### WR-04: 公共类型 `AnimationValidationRuleResult` 缺少运行时会返回的 `note` 字段

**Files modified:** `src/core-interfaces.ts`, `types/index.d.ts`, `tests/animation-validation.test.cjs`
**Commit:** `445709bd`
**Applied fix:** 两份公开镜像（`src/core-interfaces.ts` 与 `types/index.d.ts`）的 `AnimationValidationRuleResult` 补上 `note?: string;`（只在 `status === 'na'` 时给出「不适用」的理由文本），并加断言：公开字段集合恰为 `rule/title/status/violations/note`，且与运行时内部声明逐字段一致。

### WR-05: 公共 `AnimationConfig.direction` 仍被声明为可用，但运行时对任何 direction 都抛错；文档还引用了不存在的 `assertDirection`

**Files modified:** `src/core-interfaces.ts`, `types/index.d.ts`, `src/animations/registry.ts`, `tests/animation-direction.test.cjs`
**Commit:** `d4ad87b4`
**Applied fix:** 两份公开镜像里 `AnimationConfig.direction` 标注 `@deprecated`，注释写明「方向面已退役（D3-38）」「运行时恒抛错（`E-ANIM-104` / `DIRECTION_REJECTED`）」；删掉对仓库里根本不存在的 `assertDirection` 的引用；`ResolveResult` / `EffectMapping` 里运行时永远不填的 `direction?` / `degraded?` / `degrade?` 三个字段一并从两份镜像与 `src/animations/registry.ts` 删除。配套断言：两份镜像逐项检查 `@deprecated`、`恒抛错`、`E-ANIM-104` 存在，`assertDirection` 不存在，三个字段不再声明。

### WR-06: `path_right` 效果级 cTn 自带的 `accel`/`decel` 永远不会被显式 `easing: {accel:0, decel:0}` 清掉；`behaviorCtnStarts` 的注释前提与模板事实不符

**Files modified:** `src/animations/engine.ts`, `tests/animation-extended.test.cjs`
**Commit:** `49566f53`
**Applied fix:** `applyBehaviorAttributes` 增加第 ③ 步：显式给了曲线、且曲线落在行为层时，把**效果级 cTn** 自带的 `accel` / `decel` 一并清掉（`path_right` 是库里唯一一条效果级自带曲线的模板）；同时修正 `behaviorCtnStarts` 的注释前提 —— 103 条模板里 102 条的可见性 `<p:set>` 都是 `dur="1"`，唯一的例外是 `path_right`。配套断言：`path_right` 渲染后不含 `accel="` / `decel="`；给非零曲线时只留 1 处 `accel`（模板自带的 `decel` 已被清掉）。

### WR-07: `easing` 被写到 `<p:set>` 的可见性切换上（4 条 stretch 模板的 set 不是 `dur="1"`）

**Files modified:** `src/animations/engine.ts`, `tests/animation-extended.test.cjs`
**Commit:** `fb666964`
**Applied fix:** 新增 `insideVisibilitySet(xmlSegment, cBhvrAt)`，用「`<p:set>` 开标签在 `<p:cBhvr>` 之前且之后没有配对的 `</p:set>`」判定某个行为节点是否落在可见性写入块里；`behaviorCtnStarts` 跳过这类节点 —— 缓动只落在真正的计时行为上，不再写到可见性切换。配套断言：`entrance_stretch_top` 的可见性 `<p:set>` 不带 `accel` / `decel` / `autoRev`，而它 4 段运动行为各自带 `accel="25000"`。

### WR-08: 校验器与 Phase 5 审计测试在断言前 `process.exit(0)`，`npm test` 的绿灯不覆盖本阶段新增的 `validate.ts`

**Files modified:** `tests/animation-validation.test.cjs`, `tests/animation-phase05-audit.test.cjs`
**Commit:** `3f6a8b4a`
**Applied fix:** 两个套件的无条件早退都换成了**可执行自检**（不依赖 Phase 5 的 COM 语料）：
- `tests/animation-validation.test.cjs`：新增「Phase 3 自检」段 —— 用内存字符串拼一页好 XML 与几页坏 XML，断言规则状态与 `ok` / `skipped` 的组合；语料相关的断言整体挪到 `ANIMATION_VALIDATION_CORPUS=1` 门后（门控方式与 COM 套件的 `PPTX_TEST_COM_RUN=1` 一致）。
- `tests/animation-phase05-audit.test.cjs`：结构组（生成器 5 份产物、`compare-wps-corpus.cjs` 的 require 守卫）常驻执行，Phase 5 专属的组 1 / 组 2 同源交叉核对 / 组 4 demo 基线挪到 `ANIMATION_VALIDATION_PHASE05=1` 门后。
**关于「重复 grpId / 缺 nodeType 必须 fail / 公开镜像字段集一致」这三条断言：** 它们分别由 **WR-01（`3d689c41`）、WR-02（`97a72443`）、WR-04（`445709bd`）** 三次提交带上 —— 每条断言守的是对应那次修复的语义，放在同一次提交里才能「改了实现就带着它的断言」，拆到 WR-08 这一提交会让其中两次提交出现「实现已改、断言未到」的窗口。

### WR-09: 退场隐藏时刻的测试把错误公式固化成期望（2999）

**Files modified:** `tests/animation-engine.test.cjs`, `tests/animation-exit-visibility.test.cjs`, `tests/animation-exit.test.cjs`
**Commit:** `c667d18a`（与 CR-01 同一次提交）
**Applied fix:** 三份套件的期望改成**相对口径**：500 链 ⇒ 499、2000 链 ⇒ 1999（与 `config.delay` 无关），套件说明与注释都改成「相对效果起点的延时」；同时**新增绝对时刻断言** —— 解析效果 cTn 自己的 `cond delay`，加上隐藏 set 的相对延时，断言 `delay=1000 / duration=2000 ⇒ 1000 + 1999 = 2999`、`delay=0 / duration=500 ⇒ 499`。

### WR-10: `compare-wps-corpus.cjs` 在模块加载时无条件执行 `main()`，被 require 时会写文件并可能 `process.exit(1)`

**Files modified:** `scripts/compare-wps-corpus.cjs`, `tests/animation-phase05-audit.test.cjs`
**Commit:** `2a0ced85`
**Applied fix:** 脚本尾部改成 `if (require.main === module) { main(); }` + `module.exports = { main };`，被 require 时不再有任何顶层 I/O；配套断言：`require('scripts/compare-wps-corpus.cjs')` 的导出面恰好是 `main`，且 `main` 是函数。

### WR-11: `gen-animation-templates.cjs --check` 的“未写盘”判断依赖 2 秒 mtime 批次窗口，可能误报正确的工作区

**Files modified:** `scripts/gen-animation-templates.cjs`
**Commit:** `f49c5bcd`
**Applied fix:** 「未写盘」的**硬证据换成内容哈希** —— 运行前后对 5 个生成文件与 104 个语料文件做 SHA-256 快照，按字节判断是否变化（mtime + size 同尺寸写入会漏掉，内容哈希不会）；第 2/3 道（生成物批次一致性、生成物新鲜度）**降级为警告**：文案改成各自的 `WARN:` 措辞并明说「**不是** --check 写盘」，走 stderr 输出，不再阻止 `--check` 通过；`OK:` 行改为 `OK: --check wrote nothing (SHA-256 content hashes unchanged)`。
**实测两条路径：** ① 把某个生成文件的 mtime 改旧 1 小时 ⇒ `--check` 退出码 0、五行 OK 照常打印、stderr 给一条 `WARN:`（旧实现会直接失败并误报「--check modified …」）；② 在运行中篡改语料文件内容 ⇒ 退出码 1，报 `--check modified …（--check 必须只读）`。

### WR-12: `duration` / `delay` / `repeatCount` 没有 32 位上界，能产出非法 `p:ST_TLTime` 字面量

**Files modified:** `src/animations/engine.ts`, `src/core-interfaces.ts`, `types/index.d.ts`, `tests/animation-api.test.cjs`, `tests/animation-extended.test.cjs`
**Commit:** `7f8b3e09`
**Applied fix:** 新增 `MAX_TL_TIME = 4294967295`（`xsd:unsignedInt`）并在校验层统一加界：`duration` 必须是 `1 ~ MAX_TL_TIME` 的安全整数毫秒、`delay` 必须是 `0 ~ MAX_TL_TIME`、`repeatCount` 必须 `≥ 1` 且 `× 1000 ≤ MAX_TL_TIME`（超界即抛错并点名上界）。回填层新增 `tlTimeLiteral()` 兜底：截断小数、**保证指数形式绝不进属性值**（`String(1e21)` 是 `"1e+21"`，那不是合法 `unsignedInt` 词法；超安全整数时改用 `BigInt` 落十进制串），并用在 `repeatCount × 1000`、`__DELAY__` / `__DUR__` / `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__` 全部回填点。两份公开镜像的 `AnimationConfig.duration` / `.delay` 注释补上界。配套断言：`duration=4294967296`、`duration=1e21`、`delay=4294967296`、`repeatCount=1e9`、`repeatCount=1e21` 全部抛错且文案含「p:ST_TLTime 上界」。

## Skipped Issues

### WR-13: 幽灵需求——为已关闭的参数面维护的幅度告警与 `params` 透传管线永远不会生效

**File:** `src/animations/engine.ts:938-965`（`AMPLITUDE_PARAM_KEYS` / `appendAmplitudeWarnings`）、`:998-1016`（调用与透传）、`:123`、`:711`、`:760`、`:1907`、`:2141`（`params` 结果字段）；`src/animations/registry.ts:345-360`、`:606-609`
**Reason:** out of scope —— 该发现带 `**Category:** necessity`，按 `fix_scope: critical_warning` 的口径，`necessity` 类发现不自动修（删代码是范围决策，须人工确认）。**未做任何改动。**
**Original issue:** D-12 要求「幅度参数不得静默丢弃，必须逐条告警」，但 D3-38 已把 `params` 面永久关闭：`registry.validateParams` 对任何非空键直接抛 `E-ANIM-105`，`validateAnimationConfig` 对任何非空 `config.params` 直接抛错，于是 `resolveEffectConfig` 的 `params` 恒为 `{}`，`appendAmplitudeWarnings` 的循环永远不执行，`PreparedEffect.params` / `AnimationBuildResult.params` 恒为空对象；这些结果字段也没有任何消费者。
**留给人工的动作:** 若确认删除，范围是 `AMPLITUDE_PARAM_KEYS`、`appendAmplitudeWarnings`、`ResolvedEffect.params`、`PreparedEffect.params`、`AnimationBuildResult.params` 以及 `Object.assign(params, effect.params)` 的聚合；`src/core-interfaces.ts` 与 `types/index.d.ts` 两份公开镜像要同步删（否则 Phase 5 的双写审计会红）。

## 附：CR-01 之后历史记录里「会读歪」但按口径未改的行

按本次修订口径（属性写相对量 1999 / 绝对时刻 2999），下列历史记录里的句子若按字面读会以为「隐藏点的 `delay` 属性 = 起点 delay + 链长 − 1ms」。它们的 must_haves 在**绝对**口径上依然成立，故按要求**只记录、不改写**：

- `03-CONTEXT.md:82`（D3-30）、`03-DISCUSSION-LOG.md:289`、`03-RESEARCH.md:362`；
- `03-02-PLAN.md:112-113,157,249,258,265`、`03-02-SUMMARY.md:76,132,146,217,218`；
- `03-04-PLAN.md:46,51,122,131,165,175,183,237,246,252,262`、`03-04-SUMMARY.md:12,47,73,120,173`；
- `03-05-PLAN.md:31,136,170,175,190`、`03-05-SUMMARY.md:14,78,126,146,212`；
- `03-SECURITY.md:79,85,88`、`03-REVIEW-DISPOSITION.md:45`。

（`03-VALIDATION.md:126,163` 已随 CR-01 同一次提交改成「相对属性值 499 / 1999 + 绝对时刻 499 / 2999」双口径，是本次唯一改写的规划文档。）

---

_Fixed: 2026-11-30T17:01:18+08:00_
_Fixer: Claude (gsd-code-fixer)_
_Iteration: 1_
