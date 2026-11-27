# 03-PATTERNS.md — Phase 03「XML 拼接引擎与触发时序」模式映射

> **REGENERATION NOTICE（本文件为重建版，2026-11-26 实测）**
>
> 旧版 03-PATTERNS.md（2026-11-17）已删除，因为它**事实过期**：它声称 117 个效果名 / 168 条模板，并引用了并不存在的 registry.ts 行号（真实 registry.ts 共 **852 行**，engine.ts 共 **2129 行**）。
> 动画库已按 WPS 语料重建（2026-11-26），当前真值：
>
> | 事实 | 值 | 证据位置 |
> |---|---|---|
> | 模板条数 | **103** | src/animations/MANIFEST.json:14-24（counts.total: 103，byPresetClass: {entr:56, emph:22, exit:24, path:1}） |
> | 实例键（效果名） | **103**（与模板 1:1） | src/animations/registry.ts:176-199（ANIMATION_REGISTRY，Object.create(null) 建表，每条目 1 个 presetKeys） |
> | 占位符 | **9** | __ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DELAY__ / __DELAY_n__ / __DUR__ / __DUR_n__ / __HIDEDELAY__（D3-17 / D3-27 / D3-31） |
> | 语料页数 | **104** | specs/wps-office-animation/动画XML配置/（README.md + 104 个 slideNNN_*.xml）；scripts/paths.cjs:34 EXPECTED_CORPUS_SLIDES=104 |
> | 语料退场模板 | **24**（每条恰好 1 个隐藏 <p:set>） | src/animations/MANIFEST.json:14-24（byPresetClass.exit: 24）；scripts/assert-animation-templates.cjs:1534-1568（exitTemplates: 24） |
>
> **本文件里的每一个行号都是 2026-11-26 从磁盘现读的**。禁止复用旧 03-PATTERNS.md 或凭记忆写下的任何行号。

## 0. 阅读须知（口径与黑名单）

- **权威顺序**（03-RESEARCH.md:5）：① 03-CONTEXT.md 的锁定决策 D3-01..D3-39 → ② specs/wps-office-animation/动画XML配置/ 的 104 份语料 → ③ scripts/*.cjs → ④ src/animations/* 现状 → ⑤ 仓外文档 animation-format.md（**本机不存在**，不可引用）。
- **src/bld/** 是构建产物（.gitignore 忽略），src/bld/animations/index.d.ts **不是任何证据**。
- **过期数字黑名单**（本阶段任何新增代码 / 注释 / 断言都不得出现）：
  117 效果名、168 模板、42 退场模板、46 退场效果名、9 组合体、58/46/12/1 四族分布、fadeIn、entr:42:1、entr:10:0（三元组键）、__ENDDELAY__（语料 0 命中）、动画示例.xml（未跟踪文件）。
  正确口径：**103 模板 / 103 实例键 / 9 占位符 / 4 族 = entr 56 + emph 22 + exit 24 + path 1 / 退场 24**。
- **名称前缀族 ≠ presetClass 族**（两套口径都要写清，别混）：
  - 按**键名前缀**（registry.ts:498-520 formatAvailableNames 的分组口径）：emphasis 14 / entrance 64 / exit 24 / path 1 = 103（scripts/assert-registry-contract.cjs:86-91 EXPECTED_NAME_FAMILIES）。
  - 按**模板 presetClass**（MANIFEST.json:14-24）：entr 56 / emph 22 / exit 24 / path 1 = 103。

---

## File Classification

角色取值：**controller / component / service / model / utility / config / test / generated**。
「数据流」列写出**真实的数据来源 → 消费方**。

| # | 路径 | 角色 | 数据流 | 状态 |
|---|---|---|---|---|
| P-01 | scripts/gen-animation-templates.cjs | utility（生成器） | specs/wps-office-animation/动画XML配置/*.xml → extractRawContainers() → placeholderize() → 4 个 src/animations/*.ts + MANIFEST.json | **MODIFIED** |
| P-02 | src/animations/entrance.ts | generated | 生成器产物（56 条 entr 模板）→ engine.ts:92-95 import | **MODIFIED（重新生成，不得手改）** |
| P-03 | src/animations/emphasis.ts | generated | 生成器产物（22 条 emph 模板）→ engine.ts:92-95 import | **MODIFIED（重新生成）** |
| P-04 | src/animations/exit.ts | generated | 生成器产物（24 条 exit 模板，含隐藏 <p:set>）→ engine.ts:92-95 import | **MODIFIED（重新生成）** |
| P-05 | src/animations/path.ts | generated | 生成器产物（1 条 path 模板）→ engine.ts:92-95 import | **MODIFIED（重新生成）** |
| P-06 | src/animations/MANIFEST.json | generated（审计快照） | 生成器产物 → **运行期从不读取**（src/animations/index.ts:23 D-14） | **MODIFIED（重新生成）** |
| P-07 | scripts/assert-animation-templates.cjs | test（生成门） | 读 4 个 .ts + MANIFEST.json + 语料 → 占位符集合 / 计数 / 不变量断言 | **MODIFIED** |
| P-08 | scripts/compare-wps-corpus.cjs | utility（语料门） | 语料切片 ← 复用 generator.placeholderize() → 与生成产物**逐字节**比对 | **MODIFIED** |
| P-09 | scripts/paths.cjs | utility（路径） | REPO_ROOT / WPS_CORPUS_DIR / listCorpusFiles() → 生成器与门脚本 | **MODIFIED**（摘掉 SAMPLE_XML 悬空指针） |
| P-10 | scripts/assert-registry-contract.cjs | test（契约门） | src/animations/registry.ts 运行期导出面 + 错误码 + 可用名清单 | **MODIFIED** |
| P-11 | src/animations/registry.ts | service（注册层） | 4 个生成模板模块 → ANIMATION_REGISTRY → engine.ts resolveEffectConfig() | **MODIFIED** |
| P-12 | src/animations/engine.ts | service（拼装层，主战场） | AnimationConfig + AnimationHost → preparePageEffects → renderEffectSegments → renderTimingEnvelope → <p:timing> XML 字符串 | **MODIFIED** |
| P-13 | src/animations/trigger.ts | utility（触发层） | trigger 序列 → planTriggerTree() → 触发树 → engine.ts | **MODIFIED（仅解耦 combo）** |
| P-14 | src/animations/validate.ts | service（校验层） | <p:timing> 字符串 → R1..R7 报告（纯函数、绝不抛错） | **MODIFIED（微调 / 可零改动）** |
| P-15 | src/animations/index.ts | controller（公共面） | 对外导出表（唯一入口） | **MODIFIED** |
| P-16 | src/core-interfaces.ts | model（公开类型镜像 1/3） | AnimationConfig / AnimationTemplate / EffectMapping 公开副本 | **MODIFIED** |
| P-17 | types/index.d.ts | model（公开类型镜像 2/3） | 同 P-16，必须**逐字一致** | **MODIFIED** |
| P-18 | src/slide.ts | controller（幻灯片面） | genXmlAnimation(elId, config) → buildPageAnimationTiming() → _animationEntries → 写盘 | **MODIFIED（仅在 escapeTemplateValue 引用需要变化时）** |
| P-19 | tests/animation-engine.test.cjs | test | engine.ts / slide.ts → <p:timing> 字符串断言 | **MODIFIED** |
| P-20 | tests/animation-templates.test.cjs | test | 生成模板库不变量 + 占位符 + MANIFEST 形状 | **MODIFIED**（含 SAMPLE_XML 悬空读取） |
| P-21 | tests/animation-registry.test.cjs | test | 注册表 103 条 + 家族分布 + 可用名清单 | **MODIFIED** |
| P-22 | tests/animation-exit.test.cjs | test | 退场族 24 条 + 隐藏 <p:set> | **MODIFIED** |
| P-23 | tests/animation-exit-visibility.test.cjs | test | 退场可见性时序（隐藏时刻） | **MODIFIED**（__ENDDELAY__ 断言必须重写） |
| P-24 | tests/animation-params.test.cjs | test | params 面（D3-38 永久关闭 ⇒ 改为「一律抛错」） | **MODIFIED** |
| P-25 | tests/animation-direction.test.cjs | test | 方向编码（方向已折进键名 ⇒ 改为「拒绝 direction」） | **MODIFIED** |
| P-26 | tests/animation-fill-polarity.test.cjs | test | fill 极性（默认 hold） | **MODIFIED** |
| P-27 | tests/animation-combo-group.test.cjs | test | 组合体（语料 0 组合体 ⇒ 断言恒空 / SKIP） | **MODIFIED** |
| P-28 | tests/animation-extended.test.cjs | test | repeatCount / autoRev / accel / decel | **MODIFIED**（fadeIn 等过期键） |
| P-29 | tests/animation-seq-conditions.test.cjs | test | mainSeq 的 <p:seq> 条件表 | **MODIFIED** |
| P-30 | tests/animation-validation.test.cjs | test | 校验器 7 条规则 | **MODIFIED**（EXPECTED_SAMPLE_COUNT=42 属 Phase 5） |
| P-31 | tests/animation-phase05-audit.test.cjs | test | Phase 5 审计补测 | **MODIFIED（SKIP 化，退出码 0）** |
| P-32 | tests/animation-regression.test.cjs | test | 回归闸门（库容 / 编号 / 三层骨架） | **MODIFIED** |
| P-33 | tests/animation-api.test.cjs | test | Phase 4 公开 API（写盘注入） | **MODIFIED**（规模数字） |
| P-34 | tests/com-animation.test.cjs | test | 真 PowerPoint 回读（Phase 5） | **MODIFIED** |
| P-35 | tests/fixtures/com/generate-fixture.cjs + tests/fixtures/com/expected.json | test（夹具） | 离线生成 COM 期望值 | **MODIFIED**（fadeIn → 语料键） |

**本阶段不新建任何文件。** 03-RESEARCH.md:27 给出的净改动面是「7 个源文件 + 4 个脚本 + 16 个测试套件」，没有 NEW 项；分段数据（chainLength / segments[] / hiddenDelay）按 D-14 必须落在**生成出来的 .ts** 里而不是新数据文件（03-RESEARCH.md:50）。

### 明确**不改**的文件（只读复用）

| 路径 | 为什么不能动 |
|---|---|
| specs/wps-office-animation/动画XML配置/** | L0 语料层，唯一模板真源（03-RESEARCH.md:37） |
| src/gen-xml.ts | L6 写盘层「❌ **禁止改**」（03-RESEARCH.md:45）；Phase 3 只**复用**它的编号契约 String(idx + 2)（src/gen-xml.ts:500 / :689） |
| src/core-enums.ts | PRESET_CLASS 枚举（src/core-enums.ts:826）不需要动 |
| src/gen-utils.ts | encodeXmlEntities()（src/gen-utils.ts:79）是被调用的现成实现，不重写 |
| tests/load-animation-module.cjs | 内存内 TS 加载器（:63-86），本阶段**照抄这个模式**即可，不改 |
| tests/run-all.cjs | 发现 / 执行 / 汇总逻辑（:35-41 / :49-60 / :62-85）不变 |
| src/bld/** | 构建产物，.gitignore 已忽略，**不是证据** |

---

## Pattern Assignments

每个待建 / 待改文件给出：**最接近的现有类比 → 直接抄这段代码（真实行号）→ 本阶段改什么**。

### P-01 scripts/gen-animation-templates.cjs（生成器 · 主战场）

**类比**：本文件内部的 placeholderize()（:338-374）与 computeDefaultDuration()（:423-434）；语料读取沿用 readCorpus()（:147-159）。

要抄的片段 1 —— **语料读入 + 数量守卫**（:147-159）：

~~~js
const names = listCorpusFiles();
if (names.length !== EXPECTED_CORPUS_PAGES) {
  throw new Error(
    `ERROR_PREFIX + 'the corpus holds `' + names.length +
    ' slide files (expected ' + EXPECTED_CORPUS_PAGES + ') in ' + WPS_CORPUS_DIR`
  );
}
~~~

要抄的片段 2 —— **行为节点正则（__DUR_n__ / __DELAY_n__ 编号的唯一口径）**（:312-330）：

~~~js
const behaviourRe = new RegExp(
  `<p:(`{BEHAVIOUR_TAGS.join('|')})\\b[^>]*>([\\s\\S]*?)</p:\\1>`, 'g'
);
const durRe = /<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"/;
~~~

要抄的片段 3 —— **grpId 注入（8 条语料原生缺失，生成器补齐）**（:392-412）：

~~~js
const innerRe = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/;
// 有 nodeType 就插在 nodeType 之前，否则插在 '>' 之前
const injected =
  tag.indexOf('nodeType="') !== -1
    ? tag.replace(/(\snodeType=")/, ' grpId="' + PLACEHOLDER.grpId + '"$1')
    : tag.slice(0, -1) + ' grpId="' + PLACEHOLDER.grpId + '">';
~~~

要抄的片段 4 —— **生成器自己的错误前缀**（:36-39）：

~~~js
const ERROR_PREFIX = 'ERROR: gen-animation-templates.cjs() error: ';
~~~

**本阶段改什么**（03-RESEARCH.md:621-624 落地清单 ①~④）：

1. placeholderize()（:338-374）从「按前两处字面量 delay="0"」改成**按语义位置**：
   - 每个**行为节点**（<p:anim> / <p:animEffect> / <p:animScale> / <p:animRot> / <p:animClr> / <p:animMotion>）按 n = 0,1,2… 产出 __DUR_n__ / __DELAY_n__；
   - <p:set dur="1"> **不计入段编号**（但仍占一个 __ID__）；
   - **隐藏型** <p:set>（<p:attrName>style.visibility ＋ <p:strVal val="hidden"/>，判定谓词见 scripts/assert-animation-templates.cjs:848-860 hasVisibilityHide()）的 <p:cond delay="699"/> → __HIDEDELAY__，**且不得动** dur="1"、additive="base"。
2. computeDefaultDuration()（:423-434）从「第一个非 <p:set> 节点 dur」改为**链长** = max(delay + dur)（D3-26）。
3. buildModuleText()（:670-717）与 buildManifestText()（:725-768）各多写三个字段：chainLength / segments[] / hiddenDelay（03-RESEARCH.md:262-281 给了 AnimationSegment 的完整定义）。
4. PLACEHOLDER 常量表（:51-58）从 6 项扩到 9 项（加 __DELAY_n__ / __DUR_n__ / __HIDEDELAY__）。

> ⚠️ D3-26 的字面数字（entrance_bounce=1822 / emphasis_teeter=560 / entrance_appear=1）与语料实测链长（2000 / 700 / 0）冲突 —— 权威顺序是 CONTEXT 优先，但**实现必须同时把实测链长写进 chainLength**（OQ-01，03-RESEARCH.md:284）。

### P-02 ~ P-06 四个模板模块 + MANIFEST.json（生成产物）

**类比**：现有 src/animations/exit.ts:1-36 的成文形态 —— 这是「一条模板在生成产物里长什么样」的**唯一范本**：

~~~ts
/**
 * 退场类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 * ...
 *   __ID__       每个 <p:cTn> 的 id
 *   __SPID__     每个 <p:spTgt> 的 spid
 *   __GRPID__    内层 <p:cTn> 的 grpId
 *   __NODETYPE__ 内层 <p:cTn> 的 nodeType
 *   __DUR__      行为节点（p:anim / p:animEffect / ...）的时长
 *   __DELAY__    中层与内层的 <p:cond delay="0"/>
 */
import type { AnimationTemplate } from './registry';

export const exitTemplates: Record<string, AnimationTemplate> = {
  'exit_fly_top': {
    presetKey: 'exit_fly_top',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold">...</p:par>',
    source: 'corpus',
    defaultDuration: 700,
    hasFormula: false,
  },
  ...
};
~~~

**本阶段改什么**：
- 文件头注释里的占位符清单从 6 项改成 9 项（加 __DELAY_n__ / __DUR_n__ / __HIDEDELAY__）；
- defaultDuration 的注释从「第一个非 <p:set> 行为节点的有限 dur」改成「**语料链长**」；
- 每条模板新增 chainLength / segments / hiddenDelay 三个字段；
- exit.ts 里退场模板的隐藏 <p:set> 的 <p:cond delay="699"/> 变成 <p:cond delay="__HIDEDELAY__"/>（24/24 命中）。

### P-07 scripts/assert-animation-templates.cjs（生成门）

**类比**：本文件自身的 probeLibrary()（:1534-1577）与 failWithPrefix()（:555-557）。

要抄的片段 1 —— **失败出口**（:555-557）：

~~~js
function failWithPrefix(reason, code) {
  const error = new Error(ERROR_PREFIX + reason);
  ...
}
~~~

要抄的片段 2 —— **p: 前缀 / 禁 xmlns: 的硬断言**（:364 / :606-619）：

~~~js
const ALLOWED_PREFIXES = ['p:', 'a:'];
...
// ③ 不许带 xmlns，不许出现 p: / a: 之外的元素名，不许有 AlternateContent。
if (/xmlns[:=]/.test(frag)) {
  fail('the template declares an xmlns: attribute');
}
...
const allowed = ALLOWED_PREFIXES.some((prefix) => tag.name.indexOf(prefix) === 0);
if (!allowed) {
  fail('element <' + tag.name + '> uses a prefix other than p: / a:');
}
~~~

要抄的片段 3 —— **占位符集合精确比对（改 6 → 9）**（:911-918）：

~~~js
failWithPrefix(
  'Library: the placeholder set is [' + actualPlaceholders.join(', ') +
  '] (expected [' + sortedExpected.join(', ') + '])'
);
~~~

要抄的片段 4 —— **库级基线（probeLibrary()）**（:1534-1568）：

~~~js
const baseline = {
  total: 103,
  delayPerTemplate: 2,
  delayTotal: 206,
  durTemplates: 102,
  durAbsent: ['entrance_appear'],
  grpIdTemplates: 103,
  placeholders: ['__ID__', '__SPID__', '__GRPID__', '__NODETYPE__', '__DUR__', '__DELAY__'],
  exitTemplates: 24,
  transitionOut: 10,
  ...
};
~~~

**本阶段改什么**：placeholders 基线换成 9 项；delayTotal / delayPerTemplate 基线随 __DELAY_n__ 重算；MANIFEST_TOP_LEVEL_KEYS（:392-399）与 MANIFEST_TEMPLATE_KEYS（:406-417）两张硬编码键表加上 chainLength / segments / hiddenDelay；:922-931 的 __DELAY__ / __DUR__ 计数断言改为按新占位符族统计。

### P-08 scripts/compare-wps-corpus.cjs（语料门）

**类比**：compareTemplateBody()（:276-319）+ normaliseCorpusSlice()（:251-261）。

要抄的片段 1 —— **语料侧复用同一个 placeholderize()**（:251-261）：

~~~js
function normaliseCorpusSlice(file) {
  const raw = generator.extractRawContainers(fs.readFileSync(file, 'utf8'));
  return generator.placeholderize(raw);
}
~~~

要抄的片段 2 —— **逐字节比对 + grpId 注入豁免**（:309-317）：

~~~js
// 注入过 grpId 的键：把占位符摘掉后必须与语料切片逐字节相等
if (body.replace(' grpId="__GRPID__"', '') !== slice) {
  fail('body differs from the corpus slice outside the injected grpId');
}
// 未注入的键：必须逐字节相等
if (body !== slice) {
  fail('template body differs from the corpus slice');
}
~~~

要抄的片段 3 —— **闸门自检（4 个反例必须全被拒）**（:340-379 / :788）：

~~~js
process.stdout.write(
  'OK: library gate self-check (' + selfCheck.rejected + '/' + selfCheck.total + ' rejected)\n'
);
~~~

**本阶段改什么**：本文件**不需要**为 9 占位符改逻辑（它复用 generator.placeholderize()），但必须能证明新占位符没有破坏「模板正文 == 语料切片」。当前期望输出（03-RESEARCH.md:478）：

~~~text
pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8
OK: library gate self-check (4/4 rejected)
~~~

### P-09 scripts/paths.cjs（路径）

**类比**：listCorpusFiles()（:63-78），它已经能做「数语料文件」。

要抄的片段（:63-78）：

~~~js
function listCorpusFiles() {
  const files = fs.readdirSync(WPS_CORPUS_DIR).filter((f) => f.endsWith('.xml'));
  if (files.length !== EXPECTED_CORPUS_SLIDES) {
    throw new Error(
      'ERROR: the corpus holds ' + files.length + ' slide files (expected ' + EXPECTED_CORPUS_SLIDES + ')'
    );
  }
  return files.map((f) => path.join(WPS_CORPUS_DIR, f)).sort();
}
~~~

**本阶段改什么**：删掉指向**未跟踪**文件 动画示例.xml 的 SAMPLE_XML（:19）、assertSampleExists()（:54-56）与 exports（:82 / :89）；测试改读 WPS_CORPUS_DIR（OQ-08，03-RESEARCH.md:567）。

### P-10 scripts/assert-registry-contract.cjs（注册表契约门）

**类比**：本文件自身的 fail() / check() / checkTrue()（:135-163）。

要抄的片段（:135-163）：

~~~js
function fail(reason) {
  throw new Error(ERROR_PREFIX + reason);
}

function check(label, actual, expected) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    fail(label + ': got ' + brief(actual) + ' expected ' + brief(expected));
  }
}

function checkTrue(label, condition, detail) {
  if (!condition) {
    fail(detail ? label + ': ' + detail : label);
  }
}
~~~

**本阶段改什么**：
- EXPECTED_RUNTIME_EXPORT_COUNT（:53）由 **11 → 7**（D3-39 单实例键入口 + OQ-06 删 4 个 compat 符号）；保留的 7 个 = 6 个契约符号（:34-41 CONTRACT_SYMBOLS）+ escapeTemplateValue（:44-50 COMPAT_SYMBOLS 里唯一保留项）；
- EXPECTED_AVAILABLE_NAME_COUNT（:79）保持 **103**；
- EXPECTED_NAME_FAMILIES（:86-91）保持 emphasis 14 / entrance 64 / exit 24 / path 1；
- COMPAT_LAYER_BLOCK_HEADER（:76）对应的 compat 段（registry.ts:749-762）从 5 符号缩到 1 符号；**区块标题行本身一字不改**（它是守卫七 checkCompatLayer 的定位锚点，:651-652 / :667 / :682 都靠它算 `blockAt`），只改区块内的说明文字；`escapeTemplateValue` 留在区块内、其 JSDoc 的 `@deprecated` 保留（守卫 :643-648 按字面计数，缩为一项后 registry.ts 里 `@deprecated` 恰剩 1 处）。

### P-11 src/animations/registry.ts（注册层）

**类比**：本文件内的 resolveEffect()（:689-747）就是「未映射 → 抛错并列出全部可用名」的范本。

要抄的片段 1 —— **错误工厂（:297-307）**：

~~~ts
function resolverError(api: string, reason: string, code?: string): Error {
  const message =
    code === undefined
      ? 'ERROR: ' + api + '() error: ' + reason
      : 'ERROR: ' + api + '() error: [' + code + '] ' + reason;
  const error = new Error(message);
  if (code !== undefined) {
    (error as Error & { code?: string }).code = code;
  }
  return error;
}
~~~

要抄的片段 2 —— **未映射 → 列出全部可用名（:315-331）**：

~~~ts
function unknownEffectError(effect: unknown): Error {
  const shown = escapeForMessage(effect);
  if (typeof effect === 'string' && FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return resolverError(
      'resolveEffect',
      '拒绝保留属性名 "' + shown + '"：它会顺着原型链伪装成注册表条目（原型防御）。\n' +
        formatAvailableNames('可用效果名'),
      ERROR_CODES.RESERVED_NAME
    );
  }
  return resolverError(
    'resolveEffect',
    '未知效果名 "' + shown + '"（效果名大小写敏感；键名形如 entrance_fade、exit_zoom_out_bottom）。\n' +
      formatAvailableNames('可用效果名'),
    ERROR_CODES.UNKNOWN_EFFECT
  );
}
~~~

要抄的片段 3 —— **可用名清单（不截断、按前缀分族）（:498-520）**：

~~~ts
function formatAvailableNames(label: string): string {
  const names = Object.keys(ANIMATION_REGISTRY).sort();
  const families = new Map<string, string[]>();
  for (const name of names) {
    const cut = name.indexOf('_');
    const prefix = cut === -1 ? name : name.slice(0, cut);
    ...
  }
  const lines: string[] = [];
  lines.push(label + '（共 ' + names.length + ' 个）：');
  lines.push('按名字前缀分族（' + prefixes.join(' / ') + '），每族一行并标注条数。');
  for (const prefix of prefixes) {
    const bucket = families.get(prefix) as string[];
    lines.push('  ' + prefix + '（' + bucket.length + ' 个）：' + bucket.join('、'));
  }
  return lines.join('\n');
}
~~~

要抄的片段 4 —— **presetKey 未知的错误（同样列全量名单）（:533-548）**：

~~~ts
throw resolverError(
  'getTemplateByPresetKey',
  '未知 presetKey "' + escapeForMessage(presetKey) +
    '"（键是实例键，如 entrance_fade；三元组 entr:10:0 已不再作为键）。\n' +
    formatAvailableNames('可用 presetKey'),
  ERROR_CODES.UNKNOWN_PRESET_KEY
);
~~~

要抄的片段 5 —— **AnimationTemplate 定义（本文件内的权威版）（:60-79）**：

~~~ts
export interface AnimationTemplate {
  presetKey: string;
  presetClass: 'entr' | 'emph' | 'exit' | 'path';
  presetId: number;
  presetSubtype: number;
  xml: string;
  source: 'sample' | 'derived' | 'handwritten' | 'corpus';
  sourcePresetKey?: string;
  defaultDuration: number;
  hasFormula: boolean;
  // ← 本阶段新增：chainLength / segments[] / hiddenDelay
}
~~~

**本阶段改什么**：
1. validateParams()（:339-353）的报错文案按 D3-38 改成「库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）」；
2. 删 compat 段（:749-762）中的 4 个符号：DIRECTION_PRESET_MAP（:775-778）、listParamsKeysForPresetKey（:789-791）、validateParamsForPresetKey（:803-816）、deriveDirectionFromParams（:831-838）；**保留** escapeTemplateValue（:850-852，src/slide.ts:37 / :452 仍在用，OQ-06）；
3. getEffectByPreset()（:627-671）里 isCombo 的判定（:647-649 countBehaviorNodes(xml) >= 2）改为恒 false（语料 0 组合体）；
4. comboPresetKeys()（:600-611）恒空，保留但标注；
5. resolveEffect() 保持「单实例键」语义：resolveEffect('entr:10:0') 必须抛错并列出 103 个可用名（D3-39）；
6. AnimationTemplate 加 chainLength / segments / hiddenDelay，并新增 AnimationSegment 接口（定义抄 03-RESEARCH.md:263-270）。

### P-12 src/animations/engine.ts（拼装层 · 主战场）

**类比**：本文件内部的 renderTemplate()（:1523-1570）、preparePageEffects()（:1720-1833）、renderEffectSegments()（:1886-2025）、buildPageAnimationTiming()（:2078-2108）。

要抄的片段 1 —— **<p:timing> 外壳（:261-273，<p:bldLst> 必须改成可选）**：

~~~ts
const TIMING_HEAD =
  '<p:timing><p:tnLst><p:par>' +
  '<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">' +
  '<p:childTnLst><p:seq concurrent="1" nextAc="seek">' +
  '<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>';

const TIMING_BODY_CLOSE =
  '</p:childTnLst></p:cTn>' +
  '<p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>' +
  '<p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>' +
  '</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>';

const TIMING_TAIL = '</p:bldLst></p:timing>';
~~~

要抄的片段 2 —— **错误前缀工厂（:287-294）**：

~~~ts
function engineError(reason: string, api: string = 'genXmlAnimation'): Error {
  return new Error('ERROR: ' + api + '() error: ' + reason);
}

/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage(value: unknown): string {
  return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}
~~~

要抄的片段 3 —— **占位符回填（:1523-1570，本阶段要扩到 9 占位符）**：

~~~ts
function renderTemplate(
  template: string,
  values: TemplateValues,
  counter: IdCounter
): string {
  let xml = template;
  ...
  // __ID__ 按出现先后顺序取同一个计数器的下一个值（D3-06）。
  xml = xml.replace(/__ID__/g, () => {
    const id = counter.next;
    counter.next += 1;
    return escapeTemplateValue(String(id));
  });

  xml = xml.replace(/__SPID__/g, () => escapeTemplateValue(String(values.spid)));
  xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
  xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));
  xml = xml.replace(/__DUR__/g, () => escapeTemplateValue(String(values.duration)));

  return xml;
}
~~~

要抄的片段 4 —— **属性改写器（写 accel / decel 的唯一手段）（:413-452）**：

~~~ts
function rewriteCtnAttributes(xmlSegment: string, tagStart: number, edits: CtnAttrEdit[]): string {
  if (tagStart < 0) {
    return xmlSegment;
  }
  const attrStart = tagStart + '<p:cTn'.length;
  let segment = xmlSegment;

  for (const edit of edits) {
    const tagEnd = segment.indexOf('>', tagStart);
    if (tagEnd === -1) break;
    const selfClosing = segment.charAt(tagEnd - 1) === '/';
    const attrEnd = selfClosing ? tagEnd - 1 : tagEnd;
    const attrText = segment.slice(attrStart, attrEnd);
    const found = new RegExp('\\s+' + edit.name + '="[^"]*"').exec(attrText);

    if (edit.value === null) {
      // 删掉已有属性（模板自带的 accel/decel 就是这样被 linear 清掉的）。
      if (found) {
        const at = attrStart + found.index;
        segment = segment.slice(0, at) + segment.slice(at + found[0].length);
      }
      continue;
    }

    const attribute = edit.name + '="' + edit.value + '"';
    if (found) {
      const at = attrStart + found.index;
      segment = segment.slice(0, at) + ' ' + attribute + segment.slice(at + found[0].length);
      continue;
    }
    const fillAt = attrText.indexOf(' fill=');
    const insertAt = fillAt === -1 ? attrEnd : attrStart + fillAt;
    segment = segment.slice(0, insertAt) + ' ' + attribute + segment.slice(insertAt);
  }

  return segment;
}
~~~

要抄的片段 5 —— **行为层 accel / decel 落地 + 回退告警（:525-592）**：

~~~ts
const edits: CtnAttrEdit[] = [];
if (wantsCurve) {
  // 0 表示「这一端不要曲线」：不写属性，模板自带的值也清掉。
  edits.push({ name: 'accel', value: !spec.accelerate ? null : String(spec.accelerate) });
  edits.push({ name: 'decel', value: !spec.decelerate ? null : String(spec.decelerate) });
}
if (wantsAutoRev) {
  edits.push({ name: 'autoRev', value: '1' });
}

// 从后往前改：插入只会让后面的标签位移，倒序遍历保证前面的下标仍然有效。
for (let i = targetStarts.length - 1; i >= 0; i--) {
  segment = rewriteCtnAttributes(segment, targetStarts[i], edits);
}
~~~

要抄的片段 6 —— **三步拼装骨架 + 计数器（:2078-2108）**：

~~~ts
export function buildPageAnimationTiming(
  host: AnimationHost,
  entries: AnimationEntry[],
  api: string = 'addAnimation'
): AnimationBuildResult {
  // 第一步：解析 + 校验（失败即抛错，不产出任何 XML）。
  const prepared = preparePageEffects(host, entries, api);

  // 第二步：回填 token（计数器活在这一次调用内部，跨条目连续，不跨调用续接）。
  const segments = renderEffectSegments(prepared, { next: 3 }, api);

  // 第三步：拼外壳（每效果一条 <p:bldP>）。
  const bldPs = prepared.map(renderBuildParagraph);
  const xml = renderTimingEnvelope(segments, bldPs);
  ...
  return { xml, warnings, params, easing };
}
~~~

要抄的片段 7 —— **<p:bldP> 的属性顺序固定（:2052-2062）**：

~~~ts
function renderBuildParagraph(effect: PreparedEffect): string {
  return effect.segmentGrpIds
    .map((grpId) =>
      '<p:bldP spid="' + escapeTemplateValue(String(effect.spid)) +
      '" grpId="' + escapeTemplateValue(String(grpId)) + '" animBg="1"/>'
    )
    .join('');
}
~~~

要抄的片段 8 —— **spid 解析（解析层已就绪，只需复用）（:657-697）**：

~~~ts
function resolveTargetSpid(host: AnimationHost, elId: string, api: string = 'genXmlAnimation'): number {
  ...
  // 命中 0 个 → 抛错点名；命中多个 → 抛错说明同页 ID 必须唯一
  // 返回：hit.index + 2（与 src/gen-xml.ts:500 的 String(idx + 2) 同源）
}
~~~

**本阶段改什么**（03-RESEARCH.md:626 落地清单 ⑥ + :628 清单 ⑧）：

| 动作 | 位置 | 依据 |
|---|---|---|
| 删 __ENDDELAY__ 通道与 maxLiteralDelay() | :1500-1510 / :1537-1543 / :1600-1606 | D3-29：语料 0 命中，DEAD PATH |
| 删 endDelay 字段 | :1446-1468 TemplateValues | D3-29 |
| 删 combo 分支 | :1919-1964（comboChainEnd / renderInnerLayer 作为 combo 段的调用） | 语料 0 组合体 |
| <p:bldLst> 默认关闭 | :261-273 + :2037-2039 + :2052-2062 | D3-33：104/104 真实页都没有 <p:bldLst> |
| 实现分段缩放 | :1523-1570 / :1588-1625 | D3-25 / D3-27 / D3-28：factor = userDuration / chainLength，逐段四舍五入，末段吸收误差，每段 ≥ 1ms |
| 实现 __HIDEDELAY__ | :1523-1570 | D3-30 / D3-31：隐藏时刻 = 起始 delay + 渲染后链长 − 1ms |
| 删方向面死代码 | :821 resolveDirectionKey / :988 DIRECTION_IN_BODY_EFFECTS / :1011 applyDirectionPreset / :1115 hasMotionParams / :1142 rewriteMotionPath / :1230-1262 fxMotionPathLine 分支 | D3-38 |
| easing 改数值 | :179-180 EASING_VALUES / :197-203 EASING_CURVES | D3-37：只接受数值 accel / decel（千分比 50000），不接受 CSS 字符串 |
| fill 默认 hold | :302-307 FILL_BY_FAMILY / :334-345 deriveFillForEffect | D3-36：四族全是 hold，显式值可覆盖 |
| 清理过期注释 | :32-35 / :36-41 / :42-49 / :76-87 / :472 / :476 / :1563 | 「168 条模板」等已过期 |

> renderInnerLayer()（:1588-1625）**不是死代码**：D3-09 之后它的唯一合法调用者是**嵌套效果**（:1995 附近），必须保留。

### P-13 src/animations/trigger.ts（触发层）

**类比**：本文件内的 planTriggerTree()（:80-113）与 splitParLayers()（:215-249）。

要抄的片段 1 —— **触发 → nodeType 映射（:27-31）**：

~~~ts
export const NODE_TYPE_BY_TRIGGER: Record<AnimationTrigger, string> = {
  click: 'clickEffect',
  meantime: 'withEffect',
  auto: 'afterEffect',
};
~~~

要抄的片段 2 —— **触发树规划 + 错误文案（:80-113）**：

~~~ts
export function planTriggerTree(kinds: AnimationTrigger[], api: string = 'genXmlAnimation'): TriggerNode[] {
  ...
  // 第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。
  // 其余：click 或 index===0 → 新建 click 组拥有者；否则挂到最近拥有者身上
  // 没有拥有者 → 抛错：第 N 个效果没有可依附的 click 组拥有者。
}
~~~

要抄的片段 3 —— **三层 par 骨架切片（D3-09 / D3-17 的结构基础）（:215-249）**：

~~~ts
export function splitParLayers(parXml: string, presetKey?: string, api: string = 'genXmlAnimation'): ParLayers {
  ...
  // 找不到带 presetID 的最内层 par → triggerError('模板 X 的 par 骨架异常：找不到带 presetID 的最内层 par。')
}
~~~

**本阶段改什么**：只做**解耦**（TRG-01..03 逻辑已对）：清掉与 combo 的耦合描述、修正注释里的过期数字；**不新增触发语义**。

### P-14 src/animations/validate.ts（校验层）

**类比**：本文件内的 evaluateR2()（:643-664）—— 它已经天然兼容 D3-33。

要抄的片段（:643-664）：

~~~ts
function evaluateR2(root, effectNodes) {
  const bldLists = ...;
  if (bldLists.length === 0) {
    // 没有 <p:bldLst> ⇒ 无适用数据，判 'na'（不是 fail）
    return { status: 'na', ... };
  }
  if (bldList 没有 <p:bldP> 子元素) {
    // '这一页有 <p:bldLst> 元素，但里面一个 <p:bldP> 子元素都没有（段落构建表是空的）。'
    return { status: 'fail', ... };
  }
  ...
}
~~~

**本阶段改什么**：**最小改动**。D3-33 去掉 <p:bldLst> 之后，R2 走 'na' 分支，天然兼容。:666-721 的 grpId 双向覆盖检查在有 <p:bldLst> 时仍然生效。禁止把 validate.ts 改成会抛错的模块（src/animations/validate.ts:1-49 明确「纯函数层、从不抛错」）。

### P-15 src/animations/index.ts（公共面）

**类比**：本文件 :29-51 的导出表。

要抄的片段（:29-51）：

~~~ts
export {
  ANIMATION_REGISTRY, getEffectByPreset, getRegistryEntry, resolveEffect,
  getTemplateByPresetKey, listEffects, listParamsKeysForPresetKey, validateParamsForPresetKey
} from './registry';

export {
  buildAnimationTiming, buildPageAnimationTiming, prepareEffects, preparePageEffects,
  validateAnimationConfig, TYPE_TO_PRESET_CLASS, PRESET_CLASS_TO_TYPE, EASING_VALUES
} from './engine';
export type { AnimationBuildResult, AnimationHost, AnimationFamily } from './engine';
export type { AnimationTrigger } from './trigger';
~~~

**本阶段改什么**：删 listParamsKeysForPresetKey / validateParamsForPresetKey 的 re-export（D3-38 / D3-39 单入口）；escapeTemplateValue 的导出面策略见 P-10；:23 的 D-14 注释（MANIFEST.json 运行期从不读取）**必须保留**。

### P-16 / P-17 src/core-interfaces.ts + types/index.d.ts（类型镜像）

**类比**：src/core-interfaces.ts:2103-2123 的 AnimationTemplate 镜像（当前**比** registry.ts:60-79 **落后**：缺 'corpus'、缺三段字段、presetKey 文档还写着三元组）。

要抄的片段 —— src/core-interfaces.ts:2202-2220 的 AnimationConfig（镜像 1/2）：

~~~ts
export interface AnimationConfig {
  effect?: string;
  presetKey?: string;
  duration: number;          // D3-16 必填
  delay?: number;
  trigger?: 'click' | 'meantime' | 'auto';
  type?: 'in' | 'out' | 'attention' | 'path';
  easing?: string;           // ← D3-37 改为数值 accel/decel
  fill?: 'hold' | 'remove';
  params?: Record<string, string>;  // ← D3-38 永久关闭
  direction?: AnimationDirection;   // ← D3-39 已折进键名，传入即报错
  repeatCount?: number;
  autoReverse?: boolean;
  accelerate?: boolean | number;
  decelerate?: boolean | number;
  extensions?: Record<string, unknown>;
  [key: string]: unknown;
}
~~~

**本阶段改什么**：三处（registry.ts / core-interfaces.ts / types/index.d.ts）**同步**改：
1. AnimationTemplate 加 chainLength / segments / hiddenDelay，source 联合类型补 'corpus'；
2. presetKey 的文档从「三元组」改成「实例键」；
3. AnimationConfig.easing 改数值形态、params 标注为「永久关闭」、direction 标注为「拒绝传入」；
4. types/index.d.ts:3064-3069 的 AnimationEntry 必须与 core-interfaces.ts **逐字一致**。

### P-18 src/slide.ts（幻灯片面）

**类比**：本文件内的 genXmlAnimation()（:347-373）。

要抄的片段 1 —— **公开入口（:347-373）**：

~~~ts
public genXmlAnimation(elId: string, config: AnimationConfig | AnimationConfig[]): string {
  const entries = splitAnimationEntries(elId, config);
  const prospective = replaceAnimationEntries(this._animationEntries, elId, entries);
  const pending: AnimationEntry = { elId, config: config as AnimationConfig };
  this.validateAnimationEntries([pending], 'genXmlAnimation', true, this);
  const result = buildPageAnimationTiming(animationRenderHost(this, prospective), prospective, 'genXmlAnimation');
  this._animationEntries = prospective;
  for (const warning of result.warnings) {
    if (this._animationWarnings.indexOf(warning) === -1) {
      this._animationWarnings.push(warning);
    }
  }
  return result.xml;
}
~~~

要抄的片段 2 —— **警告读取口（:380-382，D3-21 / D3-22）**：

~~~ts
public getAnimationWarnings(): string[] {
  return this._animationWarnings.slice();
}
~~~

要抄的片段 3 —— **escapeTemplateValue 的唯一使用点（:452）**：

~~~ts
throw new Error('ERROR: ' + api + '() error: fill 只接受 hold、remove，收到 ' +
  escapeTemplateValue(String(fill)) + '。');
~~~

**本阶段改什么**：**尽量不动**。只有当 registry.ts 删 compat 符号影响到 src/slide.ts:37 的 import 时才改这一行 —— 而 OQ-06 已决定**保留** escapeTemplateValue，所以本文件通常零改动。若 <p:bldLst> 默认关闭，则 gen-xml.ts 的写盘路径不受影响（src/gen-xml.ts:1956-1975 只取 result.xml）。

### P-19 ~ P-35 测试层

**统一的类比**：tests/animation-engine.test.cjs:1-112 的「五个字符串扫描工具 + check/checkTrue」写法。

要抄的片段 1 —— **套件头（说明「没有 XML 解析器」）（tests/animation-engine.test.cjs:1-16）**：

~~~js
/**
 * tests/animation-engine.test.cjs —— Phase 3「XML 拼接引擎与触发时序」的断言入口。
 *
 * 用 tests/load-animation-module.cjs 的 loadTsModule 在进程内加载
 * src/animations/*.ts 与 src/slide.ts：不依赖构建产物、不依赖打包产物、
 * 不依赖任何外部样本文件。
 *
 * 仓内没有 XML 解析器（唯一可用的 htmlparser2 是 HTML 语义，不适合 OOXML），
 * 因此本文件对 XML 的结构断言一律走字符串扫描：countMatches / attrsOf /
 * ctnIds / parDepth / sliceBetween 五个工具就是本阶段的全部手段。
 *
 * 写法沿用 Phase 2 的五个动画测试：let failures = 0 + check() /
 * checkTrue() + 末尾 process.exit(failures === 0 ? 0 : 1)。
 */
~~~

要抄的片段 2 —— **check / checkTrue（tests/animation-engine.test.cjs:42-70）**：

~~~js
let failures = 0;
let checks = 0;

function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log((ok ? 'PASS' : 'FAIL') + '  ' + label + ': got ' + brief(actual) + ' expected ' + brief(expected));
}

function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) failures++;
  console.log((condition ? 'PASS' : 'FAIL') + '  ' + label + (detail ? ': ' + detail : ''));
}
~~~

要抄的片段 3 —— **countMatches / attrsOf（tests/animation-engine.test.cjs:81-112）**：

~~~js
function countMatches(xml, re) {
  const flags = re.flags.indexOf('g') === -1 ? re.flags + 'g' : re.flags;
  const found = String(xml).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

function attrsOf(xml, tagPattern) {
  // attrRe = /([A-Za-z_:][-A-Za-z0-9_:.]*)="([^"]*)"/g
}
~~~

要抄的片段 4 —— **模块加载（tests/load-animation-module.cjs:63-86，所有动画套件共用）**：

~~~js
function loadTsModule(relPath, fromDir) {
  const baseDir = fromDir || REPO_ROOT;
  const file = path.resolve(baseDir, relPath);
  const js = transpile(file);
  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const resolved = resolveTypeScript(path.dirname(file), specifier);
      return loadTsModule(resolved, path.dirname(resolved));
    }
    return require(specifier);
  };
  const moduleObject = { exports: {} };
  const factory = new Function('exports', 'require', 'module', '__filename', '__dirname', js);
  factory(moduleObject.exports, localRequire, moduleObject, file, path.dirname(file));
  return moduleObject.exports;
}
~~~

**每个套件本阶段改什么（必须逐个改，不能只改一个）**：

| 套件 | 现在的过期断言（真实行号） | 改成 |
|---|---|---|
| animation-engine.test.cjs | fadeIn 出现 33 处（:363 … :2059）；「117/117 = hold」（:1491） | 换成语料真实键；库容 103 |
| animation-registry.test.cjs | EXPECTED_TOTAL=117（:7 :92 :114）；四族 58/46/12/1（:58 :62-65 :97）；**presetKey 入口的参数面整段**（:199-271，调用 listParamsKeysForPresetKey / validateParamsForPresetKey） | 103；前缀族 14/64/24/1；**删除 :199-271 整段**（03-03 删掉那两个导出后本文件顶部会抛 TypeError；params 面永久关闭，D3-38） |
| animation-params.test.cjs | 「可用效果名共 117 个」（:153-155） | 103；且 params 一律抛错（D3-38） |
| animation-exit.test.cjs | 42 条退场模板（:4 :8 :166）；「88 + 37 + 42 + 1 = 168 templates」（:302-307） | 24 条退场模板 |
| animation-exit-visibility.test.cjs | __ENDDELAY__ 断言（:312 :317 :324-325 :379-383 :425-426）；42（:25-29 :304） | 改用 __HIDEDELAY__ + 隐藏时刻公式（delay + 链长 − 1ms） |
| animation-direction.test.cjs | fadeIn / fadeInLeft / deriveDirectionFromParams（:60-85 :377 :388-399 :402-413 :423） | 方向已折进键名 ⇒ 传 direction 报错 |
| animation-fill-polarity.test.cjs | :167 :228-241 | 默认 hold（engine.ts:302-307） |
| animation-extended.test.cjs | :246 :280 :286-288；**EASING_VALUES / EASING_CURVES 两张表的映射断言**（:79-85，含小节标题与逐条曲线断言） | 数值 accel / decel；**删除 :79-85 整段**（03-03 删掉那两张表后本文件顶部会抛 TypeError；easing 只认数值 accel / decel，D3-37） |
| animation-combo-group.test.cjs | :319 :344 | 语料 0 组合体 ⇒ 断言恒空 / SKIP |
| animation-validation.test.cjs | EXPECTED_SAMPLE_COUNT=42（:532） | Phase 5 范围 ⇒ SKIP 化 |
| animation-phase05-audit.test.cjs | EXPECTED_SAMPLE_COUNT=42（:170 :195-205） | Phase 5 范围 ⇒ SKIP 化（退出码 0） |
| animation-templates.test.cjs | 读 SAMPLE_XML（:39 :538）；fadeIn / entr:10:0（:547-568）；42（:629）；168（:866）；entr:42:1（:1038-1070） | 改读 104 页语料目录；占位符 9 项 |
| animation-regression.test.cjs | 117/168/42（:6 :19 :21 :182 :257 :274 :351 :356 :381 :458 :460 :490 :565 :576 :694） | 103/103/24 |
| animation-api.test.cjs | fadeIn 遍布 :174 … :719 | 语料真实键 |
| animation-seq-conditions.test.cjs | 结构不变 | 只更新库容 |
| com-animation.test.cjs + tests/fixtures/com/* | fadeIn（:399；夹具 :83-137；expected.json:19 :47 :265 :337） | 换成 exit_fade / entrance_fade 等真实键 |

**判定「过期规模」的标准动作**：先跑 node tests/run-all.cjs，逐个文件看首个失败断言；**每个失败都必须归类**为「过时刻度」或「Phase 5 范围」，二者不得混着改（03-RESEARCH.md:25）。

---

## Shared Patterns

跨切面约定，本阶段所有新代码必须遵守。

### SP-1 错误前缀：ERROR: &lt;api&gt;() error: &lt;原因&gt;

- 引擎侧工厂（src/animations/engine.ts:287-289）：

  ~~~ts
  function engineError(reason: string, api: string = 'genXmlAnimation'): Error {
    return new Error('ERROR: ' + api + '() error: ' + reason);
  }
  ~~~

- 注册表侧工厂（src/animations/registry.ts:297-307），带机器可读错误码：

  ~~~ts
  code === undefined
    ? 'ERROR: ' + api + '() error: ' + reason
    : 'ERROR: ' + api + '() error: [' + code + '] ' + reason;
  ~~~

- 触发层工厂（src/animations/trigger.ts:62-64）同款：

  ~~~ts
  function triggerError(reason: string, api: string = 'genXmlAnimation'): Error {
    return new Error('ERROR: ' + api + '() error: ' + reason);
  }
  ~~~

- 幻灯片面直接手写（src/slide.ts:452）也必须同款：

  ~~~ts
  throw new Error('ERROR: ' + api + '() error: fill 只接受 hold、remove，收到 …');
  ~~~

**约定**：
1. 前缀靠**参数下传**（api 形参），**不是**事后字符串替换 —— 注册表抛的 'ERROR: resolveEffect() error: …' 原样上抛（src/animations/engine.ts:278-281 明确写了这一点）；
2. 不新建错误码体系、不抛裸 Error 子类（D3-04）；
3. 回显用户输入前一律过 escapeForMessage()（src/animations/engine.ts:292-294 / src/animations/registry.ts:310-312），底层是 escapeTemplateValue()（src/animations/registry.ts:850-852 → src/gen-utils.ts:79 encodeXmlEntities）；
4. 脚本侧同理：'ERROR: gen-animation-templates.cjs() error: …'（scripts/gen-animation-templates.cjs:36-39）、'ERROR: assert-animation-templates.cjs() error: …'（scripts/assert-animation-templates.cjs:361）、'ERROR: assert-registry-contract.cjs() error: …'（scripts/assert-registry-contract.cjs:115）。

### SP-2 XML 前缀：只用 p: / a:，**正文里不写 xmlns:**

- 守卫代码：scripts/assert-animation-templates.cjs:364 'const ALLOWED_PREFIXES = ['p:', 'a:'];'，:606-619 断言「无 xmlns:」且「无其它前缀」。
- 语料文件**顶层** &lt;p:timing&gt; 是带 xmlns:p / xmlns:a / xmlns:r 的（例：specs/wps-office-animation/动画XML配置/slide079_entrance_bounce.xml 的 '<p:timing xmlns:p="…" xmlns:a="…" xmlns:r="…">'），但**模板切片从 &lt;p:par&gt; 开始**，所以生成产物里**一个 xmlns: 都没有** —— 这正是 scripts/assert-animation-templates.cjs:607 要守的。
- 引擎产出的外壳（src/animations/engine.ts:261-273）同样不带 xmlns:。

### SP-3 与语料**逐字节一致**：属性顺序 / 自闭合 / 实体写法

- 生成的模板正文 = 语料切片的**逐字节**副本（只把取值换成占位符），由 scripts/compare-wps-corpus.cjs:309-317 强制：

  ~~~js
  if (body.replace(' grpId="__GRPID__"', '') !== slice) {
    fail('body differs from the corpus slice outside the injected grpId');
  }
  if (body !== slice) {
    fail('template body differs from the corpus slice');
  }
  ~~~

- 具体要求：
  1. **属性顺序与语料一致**（例：'<p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__">' —— src/animations/exit.ts:32）；引擎自己新写的属性只能**追加**到既有属性区，且插在 ' fill=' 之前（src/animations/engine.ts:446-448）；
  2. **自闭合写法**照抄语料（&lt;p:cond delay="0"/&gt;、&lt;p:cTn id="__ID__" dur="__DUR__"/&gt;）；
  3. **实体写法**照抄语料（本次 104 页语料里**没有** &…; 实体；引擎侧写入的取值一律走 escapeTemplateValue()）；
  4. &lt;p:bldP&gt; 的属性顺序固定 spid → grpId → animBg（src/animations/engine.ts:2052-2062 + :58-71 的三条不变量）；
  5. 语料里**没有**的写法不要新增（禁止在模板正文里加 &lt;p:bldLst&gt;、&lt;p:bldP&gt;）。

### SP-4 生成器 + --check 幂等门（改生成物必须走这条链）

- 生成产物（4 个 .ts + MANIFEST.json）**只能**由生成器写出；手改会被幂等门当场顶出来。
- 幂等门实现（scripts/gen-animation-templates.cjs:956-1032 runCheck()）共 5 步 + 5 行 OK：
  1. checkAll() → 'OK: N generated file(s) match the committed sources:' + 每个路径（:978-981）；
  2. assertAllTemplates() **跑两遍**，两遍结论不一致就抛 'the two assertAllTemplates() runs disagree'（:983-988）；随后按族计数（:990-1003）与 'OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)'（:1004-1006）；
  3. 注册表面（:1008-1015）→ 'OK: registry contract guard passed (exports=11, tracked key=exit_fade)'（本阶段后 exports 变 **7**）；
  4. 发布面（:1017-1024）→ 'OK: publish surface is exactly [dist, types]'；
  5. assertNothingWritten()（:1027）→ 'OK: --check wrote nothing (mtime/size unchanged)'（:1028）。
- 不带 --all 的模板断言脚本会**退出码 2** 并打印用法（scripts/assert-animation-templates.cjs 的 usage 分支）—— 文档里必须写带 --all 的写法。
- scripts/compare-wps-corpus.cjs 同款：--check 模式打印 'OK (check only, nothing written)'（:790）。
- **纪律**：任何一次改动生成产物的提交，都必须附上这条命令的输出。

### SP-5 测试写法：手搓 node + assert，不引 XML 解析器

- 仓内**没有** OOXML 解析器（唯一可用的 htmlparser2 是 HTML 语义）⇒ 结构断言一律**字符串扫描**（tests/animation-engine.test.cjs:8-10）。
- 固定骨架：

  ~~~js
  'use strict';
  const { loadTsModule } = require('./load-animation-module.cjs');
  let failures = 0;
  let checks = 0;
  function check(label, actual, expected) { ... }
  function checkTrue(label, condition, detail) { ... }
  // …断言…
  process.exit(failures === 0 ? 0 : 1);
  ~~~

  （最简形态见 tests/custom-id.test.cjs:24-29：'let failures = 0;' + check() + 末尾 process.exit。）
- 加载 TS 模块**不依赖** dist/：用 tests/load-animation-module.cjs 的 loadTsModule（:63-86，ts.transpileModule + new Function('exports','require','module','__filename','__dirname', js)）。
- 汇总门是 node tests/run-all.cjs（tests/run-all.cjs:35-41 发现 /\.test\.cjs$/、:49-60 逐个 spawn、:62-85 打印 PASS/FAIL + 'N files / M failed'，任一失败 exit 1）。**目标输出：17 files / 0 failed。**
- 失败信息要短：brief() 截断到 160 字符（tests/animation-engine.test.cjs:28 :36-40）。

### SP-6 未映射 → 抛错，并列出**全部**可用名

- 规则：任何「查不到」的分支（效果名 / presetKey / type / 方向 / params）**必须抛错**，且错误文本里带上**完整的可用名清单**（**不截断**）。
- 清单生成器唯一入口：src/animations/registry.ts:498-520 formatAvailableNames()；调用点：:315-331（unknownEffectError）、:533-548（getTemplateByPresetKey）。
- 三元组键不是键：D3-39 要求 resolveEffect('entr:10:0') **抛错**并列出可用名（:533-548 的文案已写明「三元组 entr:10:0 已不再作为键」）。
- **任何「共 N 个」的数字必须来自** MANIFEST.json:14-24（103 / entr 56 / emph 22 / exit 24 / path 1）、scripts/assert-registry-contract.cjs:79（103）或 scripts/assert-animation-templates.cjs:1534-1568（库级基线），**不得手写记忆**。

### SP-7 编号与计数

| 量 | 口径 | 证据 |
|---|---|---|
| tmRoot id | **1** | src/animations/engine.ts:263 |
| mainSeq id | **2** | src/animations/engine.ts:265 |
| 效果 cTn id | 从 **3** 起，逐个行为节点递增 | src/animations/engine.ts:1553-1558 + :2087 '{ next: 3 }' |
| 计数器生命周期 | **只在这一次调用内**，跨条目连续、**不跨调用续接** | src/animations/engine.ts:2086-2087 + D3-06 |
| grpId | 从 **0** 起，每个效果段一个、逐段递增 | src/animations/engine.ts:1770 :1807（D3-35） |
| spid | slide._slideObjects 下标 **+ 2** | src/animations/engine.ts:657-697 ↔ src/gen-xml.ts:500 String(idx + 2) |
| 隐藏时刻 | 起始 delay + 渲染后链长 **− 1ms** | D3-30（03-RESEARCH.md:150-167 / :355-362） |

### SP-8 警告不得被静默丢弃

- 引擎产出 warnings（src/animations/engine.ts:2093-2105），slide.ts 收进 _animationWarnings（:367-371，indexOf 去重），由 slide.getAnimationWarnings()（:380-382）读出。
- 「fallback 告警」范式：src/animations/engine.ts:569-574（indexOf 去重后再 push）。
- D3-21 / D3-22：即使有告警，genXmlAnimation() **仍返回 XML 字符串**。

### SP-9 类型三处镜像

src/animations/registry.ts:60-79（权威） ⇄ src/core-interfaces.ts:2103-2123 ⇄ types/index.d.ts —— 三处**必须同步**，字段与文档都要改。scripts/assert-registry-contract.cjs 的类型门负责发现漂移（03-RESEARCH.md:527）。

---

## Generated vs Hand-Written

### 生成产物（**禁止手改**）

| 文件 | 生成者 | 重新生成命令 |
|---|---|---|
| src/animations/entrance.ts | scripts/gen-animation-templates.cjs | node scripts/gen-animation-templates.cjs（等价 npm run gen:animations） |
| src/animations/emphasis.ts | 同上 | 同上 |
| src/animations/exit.ts | 同上 | 同上 |
| src/animations/path.ts | 同上 | 同上 |
| src/animations/MANIFEST.json | 同上（buildManifestText() :725-768） | 同上 |

**自检命令（提交前必跑）**：

~~~bash
node scripts/gen-animation-templates.cjs --check     # 幂等门（:956-1032；npm run gen:animations:check）
node scripts/assert-animation-templates.cjs --all    # 模板断言（npm run animations:assert）
node scripts/compare-wps-corpus.cjs --check          # 语料逐字节门（npm run corpus:check）
node scripts/assert-registry-contract.cjs            # 注册表契约门（npm run registry:check）
node scripts/assert-publish-surface.cjs              # 发布面门（npm run publish:check）
node tests/run-all.cjs                               # 主验收门（npm test）⇒ 目标 17 files / 0 failed
~~~

**手改生成物的后果**：--check 会报「OK: N generated file(s) match the committed sources:」不成立并退出非 0；语料门会报 'body differs from the corpus slice'。**唯一例外**：src/animations/MANIFEST.json :3 自己写着 'never hand-edit'，且 src/animations/index.ts:23 记录 **D-14：MANIFEST.json 运行期从不读取** —— 它只是审计快照。

### 手写产物（**必须手写**）

| 文件 | 说明 |
|---|---|
| scripts/gen-animation-templates.cjs | 生成器本体 |
| scripts/assert-animation-templates.cjs / scripts/compare-wps-corpus.cjs / scripts/paths.cjs / scripts/assert-registry-contract.cjs | 门脚本 |
| src/animations/registry.ts / engine.ts / trigger.ts / validate.ts / index.ts | 库代码 |
| src/core-interfaces.ts / types/index.d.ts | 类型镜像 |
| src/slide.ts / src/gen-xml.ts | 幻灯片面 / 写盘层（写盘层**只读复用**） |
| tests/*.test.cjs / tests/fixtures/com/* | 测试与夹具 |
| specs/wps-office-animation/动画XML配置/** | L0 语料（只读真源） |

### 生成器对外接口（唯一 import 面）

改动 scripts/gen-animation-templates.cjs 时，导出面保持这组（:1073-1096）：

~~~js
module.exports = {
  LIBRARY_COUNTS, GRP_ID_INJECTION_KEYS,
  EXPECTED_GRP_ID_CORPUS_NATIVE, EXPECTED_GRP_ID_INJECTED, EXPECTED_LIBRARY_TOTAL,
  EXPECTED_CORPUS_PAGES, EXPECTED_CORPUS_KEYS, EXPECTED_CORPUS_BODIES,
  generateAll, checkAll, extractTemplates, extractRawContainers, placeholderize,
  readMeta, readCorpus, parseHeader, computeDefaultDuration, collectEasing,
};
~~~

scripts/compare-wps-corpus.cjs:251-261 与 scripts/assert-animation-templates.cjs:812 都通过这组符号取数据 —— **新增采集函数必须挂到这里**，否则门脚本拿不到。

---

## 附：实施前最后一次核对清单

1. 数字口径：103 模板 / 103 实例键 / 9 占位符 / entr 56 · emph 22 · exit 24 · path 1 / 退场 24 / 语料 104 页。
2. 行号口径：本文件所有行号来自 2026-11-26 当日现读；改动后行号会漂移，**实施时以符号名定位**（renderTemplate / placeholderize / formatAvailableNames …），不要硬编码行号进代码。
3. 禁止出现：117 / 168 / 42 / 46 / 9 组合体 / fadeIn / entr:42:1 / entr:10:0 作为键 / __ENDDELAY__ / 动画示例.xml。
4. 禁止改：src/gen-xml.ts、specs/**、src/bld/**。
5. 产出物必须经过：生成 → --check → 语料门 → 模板断言 --all → 注册表门 → 发布面门 → node tests/run-all.cjs（17 files / 0 failed）。
