# Phase 03 Research — XML 拼接引擎与触发时序

> **REGENERATION NOTICE**：本文件于 2026-11-26 重写（覆盖 2026-11-17 的旧版）。旧版基于 168 条模板 / 117 个效果名 / 6 个占位符的**作废口径**，且完全没有 D3-25..D3-39。本版以 **103 条语料模板（entr 56 / emph 22 / exit 24 / path 1）/ 103 个实例键 / 9 个占位符**为准绳。
>
> **权威顺序**：① `.planning/phases/03-xml/03-CONTEXT.md` 的锁定决策 D3-01..D3-39 → ② `specs/wps-office-animation/动画XML配置/` 下的 104 份语料 `<p:timing>` → ③ `scripts/gen-animation-templates.cjs` 等脚本 → ④ `src/animations/*` 现状代码 → ⑤ 外部文档 `animation-format.md`（本机**不存在**，见「已知冲突」）。
> 与锁定决策冲突之处，一律以 CONTEXT.md 为准，并在文末「已知冲突」章节显式记录。

---

## Summary

Phase 3 要交付的是**一个把「配置」变成「可写入 `<p:timing>` 的 XML 字符串」的拼装引擎**，以及它所依赖的**模板生成层的一次口径升级**。研究结论可以压成六句话：

1. **解析层（解析 → 模板）今天基本就绪**。`src/animations/engine.ts:657-697` 的 `resolveTargetSpid()` 已经完整实现了 GEN-02（自定义 ID → 数字 spid = `slide._slideObjects` 下标 + 2，精确匹配、大小写敏感、找不到/命中多个一律抛错并点名）。`src/animations/registry.ts:689-747` 的 `resolveEffect()` 已经按**实例键**（`entrance_fade` / `exit_zoom_out_bottom`）工作，未知名会抛出**列出全部 103 个可用名**的错误（TPL-06 已满足）。**Phase 3 不需要重写解析层**，只需要把 D3-38 / D3-39 要求的死代码删干净。

2. **拼装层的骨架今天也基本成型，但有三处硬伤**：
   - `<p:bldLst>` **永远被输出**（`engine.ts:267-273` 的 `TIMING_BODY_CLOSE` / `TIMING_TAIL` 硬编码了 `<p:bldLst>`），直接违反 D3-33（默认不输出）；`engine.ts:2052-2062` 的 `renderBuildParagraph()` 同理要退居可选开关后。
   - 组合体（combo）路径**是死代码但仍占着代码路径**：`registry.ts:600-611` 的 `comboPresetKeys()` 恒返回空数组（语料 0 个组合体），但 `engine.ts:1919-1964` 仍在跑 combo 分支，并用 `maxLiteralDelay()` + `endDelay` 通道（`engine.ts:1447-1468`、`:1930-1931`）算「链终点」。这整条链就是 D3-29 判定为 **DEAD PATH** 的 `__ENDDELAY__`。
   - 模板**没有分段信息**，因此无法按语料比例缩放（D3-25 / D3-27）。今天 103 条模板在语料里被压成**一个 `__DUR__` + 一个 `__DELAY__`**，多段模板（`entrance_bounce` 14 段、`emphasis_teeter` 5 段）被降级成「第一段的 dur」——`scripts/gen-animation-templates.cjs:423-434` 的 `computeDefaultDuration()` 取的是**第一个非 `<p:set>` 行为节点的 dur**，`entrance_bounce` 因此被记成 580 而不是链长 2000。

3. **真正的阻塞项在生成层**。D3-27 要求「每段一个占位符」（`__DUR_n__` / `__DELAY_n__`），D3-31 要求「隐藏时刻一个占位符」（`__HIDEDELAY__`），D3-26 要求 `defaultDuration` 改成链长。这三件事**只能在 `scripts/gen-animation-templates.cjs` 的 `placeholderize()`（:338-374）里做**——那是全库唯一的模板生成入口，`scripts/compare-wps-corpus.cjs:251-261` 语料侧也复用同一个 `placeholderize()`，所以占位符一改，语料对比门（byte-equal）会立刻把不一致顶出来。生成层改完，`src/animations/{entrance,emphasis,exit,path}.ts` 四个模块 + `MANIFEST.json` 必须**重新生成**（`--check` 幂等门会卡住手改）。

4. **占位符清单从 6 个变 9 个**：`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` / `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`。这会**直接打破三处现存的硬编码断言**：`scripts/assert-animation-templates.cjs:911-918`（占位符集合精确比对）、`:1534-1568`（库级基线）、`scripts/compare-wps-corpus.cjs:276-319`（模板正文与语料切片必须逐字节相等）。三处必须与生成器同批次改。

5. **验证现状：脚本全绿、测试全红**。7 条命令今天是绿的（生成器 `--check`、语料对比、模板断言 `--all`、注册表契约、发布面、tsc），只有 `node tests/run-all.cjs` 是红的（17 个文件 / 16 个失败，仅 `tests/custom-id.test.cjs` 通过 19 条断言）。**16 个失败套件里有 13 个的失败原因是过时刻度**（117 效果名 / 168 模板 / 42 退场模板 / `fadeIn` / `entr:42:1` / `__ENDDELAY__`），2 个是 Phase 5 的语料夹具（`EXPECTED_SAMPLE_COUNT = 42`）。Phase 3 的验收必须先把「过时刻度」和「Phase 5 范围」这两类分开处理，否则 `run-all` 永远红。

6. **Phase 3 的净改动面**（预估 7 个源文件 + 4 个脚本 + 16 个测试套件）：生成器 + 4 个生成产物 + `MANIFEST.json`；`engine.ts`（删 combo / 删 `__ENDDELAY__` / 改 `<p:bldLst>` / 加分段缩放 / 加 `__HIDEDELAY__`）；`registry.ts`（删 5 个 compat 符号中的 4 个 + 改 params 报错文案）；`index.ts`（单入口）；`core-interfaces.ts` + `types/index.d.ts`（双写类型镜像）；`trigger.ts`（基本不动，只需清理与 combo 的耦合）；`slide.ts`（`escapeTemplateValue` 的引用要么保留该符号、要么改 `slide.ts:452`）。

---

## Architectural Responsibility Map

> Phase 3 的改动落点。**层内是「谁拥有这段职责」，不是「文件清单」**；任何一层越界都属于越权改动。

| 层 | 职责 | 拥有文件 / 符号 | Phase 3 是否动 | 备注 |
|---|---|---|---|---|
| **L0 语料层** | 104 份真实 WPS `<p:timing>` XML，**唯一模板真源** | `specs/wps-office-animation/动画XML配置/slideNNN_*.xml` | ❌ 只读 | 任何「补模板」的想法都要在这里被否掉 |
| **L1 生成层** | 把语料切片占位符化 → 生成 4 个 `.ts` 模板模块 + `MANIFEST.json` | `scripts/gen-animation-templates.cjs`（`placeholderize()` :338-374、`computeDefaultDuration()` :423-434、`buildModuleText()` :670-717、`buildManifestText()` :725-768） | ✅ **主战场** | D3-26 / D3-27 / D3-31 / D3-32 全部落在这里 |
| **L1' 生成门** | 生成产物与语料一致、模板不变量成立 | `scripts/assert-animation-templates.cjs`、`scripts/compare-wps-corpus.cjs`、`scripts/paths.cjs` | ✅ 必须同步改 | 占位符集合 / 计数 / 库级基线是硬编码断言 |
| **L2 注册层** | 实例键 ⇄ 模板 ⇄ 家族 ⇄ 错误码 | `src/animations/registry.ts`（`resolveEffect()` :689-747、`getTemplateByPresetKey()` :533-548、`getRegistryEntry()` :456-467、`listEffects()` :475-481、`getEffectByPreset()` :627-671、`comboPresetKeys()` :600-611、`validateParams()` :339-353、compat 5 符号 :749-831） | ✅ 清理 + 改文案 | D3-38 删 params 面；D3-39 单实例键入口；combo 恒空 |
| **L3 拼装层** | 计数器 / 分段缩放 / 触发嵌套 / 外壳 | `src/animations/engine.ts`（`preparePageEffects()` :1720-1833、`renderEffectSegments()` :1886-2025、`renderTemplate()` :1523-1570、`renderInnerLayer()` :1588-1625、`renderTimingEnvelope()` :2037-2039、`renderBuildParagraph()` :2052-2062、`TIMING_HEAD/BODY_CLOSE/TAIL` :261-273） | ✅ **主战场** | D3-33 无 bldLst；D3-25/28 分段缩放；D3-31 隐藏时刻 |
| **L3' 触发层** | 触发树规划（click / meantime / auto 的归属） | `src/animations/trigger.ts`（`NODE_TYPE_BY_TRIGGER` :27-30、`planTriggerTree()` :80-113、`splitParLayers()` :215-249、`replaceChildTnLstContent()` :263-291） | ⚠️ 小改 | TRG-01..03 逻辑已对；只需确认与 D3-34 / 退役 combo 解耦 |
| **L4 公共面** | 对外导出 + 公开类型 | `src/animations/index.ts`（:29-49 导出表）、`src/core-interfaces.ts`（`AnimationConfig` :2202-2220、`AnimationTemplate` :2104-2123、`EffectMapping` :2126-2159）、`types/index.d.ts`（:3020-3038） | ✅ | D3-39 单入口；D3-37/38 改公开类型；**双写**必须同步 |
| **L5 校验层** | 对产出 XML 做结构校验（R1..R2） | `src/animations/validate.ts`（`evaluateR2()` :643-690，:51 引 `getEffectByPreset`） | ⚠️ 只读 / 微调 | 无 `<p:bldLst>` ⇒ R2 判 `'na'`，与 D3-33 天然兼容 |
| **L6 写盘层** | 把 spid 写进 `<p:cNvPr @id>`、自定义 ID 写进 `@title` | `src/gen-xml.ts`（:498-504 / :689 / :847） | ❌ **禁止改** | Phase 3 只**复用**它的编号契约 |
| **L7 幻灯片面** | 公开 API `addAnimation` / `genXmlAnimation` / `getAnimationWarnings` | `src/slide.ts`（:316-330 / :347-373 / :380-382 / :549-572） | ⚠️ 仅必要时 | `slide.ts:37` 引用 `escapeTemplateValue`（用于 :452 的 fill 报错文案） |
| **L8 测试层** | 17 个 `tests/*.test.cjs` 套件 | `tests/run-all.cjs`（:35-41 发现 / :49-59 执行 / :62-85 汇总）、`tests/load-animation-module.cjs`（内存内 TS 加载器） | ✅ 大改 | 无 XML 解析器 ⇒ 一律字符串扫描断言 |

**依赖方向**（不可逆）：`L0 →(生成器)→ L1 →(import)→ L2 →(import)→ L3 →(L4 导出)→ L7`。
`L1` 的产物是**代码**（不是数据文件）——`src/animations/index.ts:23` 明确记录 **D-14：MANIFEST.json 运行期从不读取**，所以分段缩放数据**必须落进生成的 `.ts` 模块**，MANIFEST.json 只是审计快照。

---

## 1. Phase 3 边界（照抄 CONTEXT.md，不做扩张）

**三层职责**

1. **解析层**：自定义 ID → 数字 spid；效果名 → 模板。
2. **拼装层**：一个或多个效果 → 完整 `<p:timing>` 树（`tmRoot` / `mainSeq` 骨架 + 三层 `par`；**默认不输出 `<p:bldLst>`**（D3-33）；`cTn@id` 分配、`grpId` 分配、触发嵌套、多段链按 duration 缩放（D3-25 / D3-28））。
3. **校验层**：所有失败都抛错，并给出**可用的名字 / 建议值**。

**明确不做**：不写文件、不提供 `slide.addAnimation` 的完整写入链路（Phase 4）、不写 inline style（easing 只允许 `<p:cTn>` 上的数值 accel/decel）、不做 COM 实测。

**需求映射（本阶段必须回答）**

| 需求 | 落点 | 今天状态 |
|---|---|---|
| GEN-01 `genXmlAnimation(elementId, config)` 单 / 数组 → XML 字符串 | `engine.ts:2078-2108` `buildPageAnimationTiming()` + `slide.ts:347-373` | 骨架有，`<p:bldLst>` 口径要改（D3-33） |
| GEN-02 字符串自定义 ID → 数字 spid，解析不到抛错 | `engine.ts:657-697` `resolveTargetSpid()` | ✅ 已实现 |
| GEN-04 所有 `cTn@id` 来自同一计数器、页内唯一 | `engine.ts:2087` `renderEffectSegments(prepared, { next: 3 })` + `:1553-1558` | ✅ 已实现（tmRoot=1 / mainSeq=2 / 效果自 3 起） |
| GEN-05 `grpId` 页内唯一 + 与 `<p:bldP>` 一一对应 | `engine.ts:1770` + `:1807`（每段一个 grpId）；D3-34 修订 | ⚠️ grpId 已唯一；bldLst 要默认关闭 |
| TRG-01 click/meantime/auto → clickEffect/withEffect/afterEffect | `trigger.ts:27-30` + `:80-113` | ✅ 已实现 |
| TRG-02 with/after 嵌进**中层** `childTnLst` | `engine.ts:1640-1656` `insertNestedSegments()` | ✅ 已实现 |
| TRG-03 每页第一个效果不能是 afterEffect | `trigger.ts:80-113`（index 0 + auto → 抛错） | ✅ 已实现 |
| TPL-06 未映射效果名抛错并列出全部可用名 | `registry.ts:315-331` `unknownEffectError()` | ✅ 已实现（列 103 个名） |
| PRM-01 duration/delay/trigger/type/easing/fill/params | `engine.ts:1318-1402` `validateAnimationConfig()` + `core-interfaces.ts:2202-2220` | ⚠️ easing/params 口径待按 D3-37/D3-38 收紧 |

---

## 2. 代码库勘察（逐题作答，含 file:line 证据）

### Q1 — 生成器现在怎么吐模板？`__DELAY__` / `__DUR__` 在哪？要加 `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__` 需要动什么？24 条退场模板的隐藏 `<p:set>` 什么样？

**生成管线**（`scripts/gen-animation-templates.cjs`，1109 行，全库唯一模板生成入口）：

```text
readCorpus() :147  →  parseHeader() :168  →  findMainSequenceStart() :202
   →  extractRawContainers() :224（每页恰好 1 个顶层 <p:par>，否则 :478-483 抛错）
   →  readMeta() :280（presetId / presetClass / presetSubtype / hasGrpId / nodeType）
   →  [needsGrpIdInjection ? injectGrpIdPlaceholder() :392-412 : placeholderize() :338-374]
   →  assertTemplate() :527  →  byKey 行 :544-557
   →  buildModuleText() :670-717（4 个 .ts 模块）
   →  buildManifestText() :725-768（MANIFEST.json）
```

**占位符现状（6 个）** —— `scripts/gen-animation-templates.cjs:51-58`：

```js
const PLACEHOLDER = {
  id: '__ID__', spid: '__SPID__', grpId: '__GRPID__',
  nodeType: '__NODETYPE__', dur: '__DUR__', delay: '__DELAY__',
};
```

**`placeholderize()` 的六个动作**（`scripts/gen-animation-templates.cjs:338-374`）——**这就是 D3-27 / D3-31 的唯一改动点**：

| 行 | 动作 | 现状 | D3-27/31 需要 |
|---|---|---|---|
| :342 | `<p:cTn ... id="N">` → `id="__ID__"` | ✅ | 不变 |
| :345 | `spid="N"` → `spid="__SPID__"` | ✅ | 不变 |
| :349 | `grpId="N"` → `grpId="__GRPID__"` | ✅ | 不变（D3-33：grpId 仍要写进内层 `<p:cTn>`） |
| :352 | `nodeType="X"` → `nodeType="__NODETYPE__"` | ✅ | 不变 |
| :354-359 | 行为节点 `<p:cTn dur="N">` → `dur="__DUR__"`，**但 `<p:set>` 被排除**（`DURATION_PLACEHOLDER_TAGS` = 行为标签去掉 `set`） | 单个 `__DUR__` 复用 | → **按段编号** `__DUR_0__`…`__DUR_n__` |
| :361-371 | **前两处**字面量 `<p:cond delay="0"/>`（中层 par + 内层行为 par）→ `<p:cond delay="__DELAY__"/>`；其余字面量 delay（664 / 1324 / …）**原样保留** | 只有 2 个 `__DELAY__` | → 段内字面 delay 也要变成 `__DELAY_n__`（段起始偏移） |

**`__DELAY__` 到底在哪两个位置**：语料 `slide002_entrance_fade.xml` 的结构是
`外层 par(cTn id=3, cond delay="indefinite") > 中层 par(cTn id=4, cond delay="0") > 内层 par(cTn id=5, presetID="10" presetClass="entr" nodeType="clickEffect", cond delay="0") > childTnLst`。
所以「前两处 `delay="0"`」= **中层 par** 与 **内层行为 par**。引擎按位置区分二者（D3-14：`delay` 只落在**最内层行为 par** 的 `<p:cond>`，中层固定 0）—— `engine.ts:1545-1551` 用 `presetID=` 出现位置当分界。

**`<p:cond delay>` 的三个层级（必须分清，否则 `__DELAY_n__` 会放错位置）**

| 层级 | 语料示例 | 归属 | Phase 3 处置 |
|---|---|---|---|
| 外层 par | `delay="indefinite"` | 点击组 | 保留字面量（`assert-animation-templates.cjs:1043-1072` 断言全库恰好 1 个） |
| 中层 par | `delay="0"` | 组骨架 | → `__DELAY__`（引擎渲染成 0） |
| 内层行为 par | `delay="0"` | 效果自身延迟 | → `__DELAY__`（引擎渲染成配置 delay） |
| **行为节点内 `<p:cTn><p:stCondLst><p:cond delay="N">`** | `664` / `1324` / `699` | **段起始偏移** | → `__DELAY_n__`（D3-27） |

**24 条退场模板的隐藏 `<p:set>`（实测全表）**

判定谓词已经存在：`scripts/assert-animation-templates.cjs:848-860` 的 `hasVisibilityHide(xml)` —— `<p:set>` 块内同时含 `<p:attrName>style.visibility</p:attrName>` 与 `<p:strVal val="hidden"/>`。

| 模板键 | 语料页 | `<p:set>` dur | `<p:set>` delay | `additive` |
|---|---|---|---|---|
| exit_zoom_out_bottom | 021 | 1 | 699 | – |
| exit_zoom_in | 022 | 1 | 699 | **base** |
| exit_zoom_in_slightly | 023 | 1 | 699 | **base** |
| exit_zoom_out | 024 | 1 | 699 | **base** |
| exit_zoom_out_slightly | 026 | 1 | 699 | **base** |
| exit_zoom_out_center | 025 | 1 | 699 | **base** |
| exit_wheel_1 / 2 / 3 / 4 / 8 | 045–049 | 1 | 699 | – |
| exit_fly_bottom / left / right / top / down_left / down_right / up_left / up_right | 050–057 | 1 | 699 | – |
| exit_wipe_bottom / left / right / top | 058–061 | 1 | **499** | – |
| exit_fade | 062 | 1 | **499** | – |

- **24 / 24 命中**，每条退场模板**恰好一个**隐藏 `<p:set>`，且它是内层 `<p:childTnLst>` 的**最后一个子节点**。
- `additive="base"` 变体共 **5** 条（`exit_zoom_in` / `exit_zoom_in_slightly` / `exit_zoom_out` / `exit_zoom_out_slightly` / `exit_zoom_out_center`）；其余 19 条**无 `additive`**。D3-32 明确「属性原样保留」，所以占位符化**只改 `delay` 的值**，不得动 `additive`。
- 语料字面量 `499 / 699` 是 **500 / 700ms 链的残留物**（D3-29）——它们不是「时长」，是「隐藏时刻」。今天它们在生成产物里仍是**字面数字**（`src/animations/exit.ts` 里 `delay="699"` 出现 19 次）。

**加 `__HIDEDELAY__` 需要什么（D3-31 / D3-32）**

在 `placeholderize()` 内、对每个 `<p:set>` 块：
1. 用既有谓词（`hasVisibilityHide` 的同款判定）识别「隐藏型 `<p:set>`」；
2. 把它的 `<p:cond delay="699"/>` 换成 `<p:cond delay="__HIDEDELAY__"/>`；
3. **不碰** `dur="1"`、**不碰** `additive`、**不碰** 可见型 `<p:set>`。

实测：可见型 `<p:set>` 共 56 个（46 个 `dur=1` + 10 个 `dur=700`，见 OQ-03），**全部 delay=0**；D3-32 要求「可见集合不动」。
⚠️ 但当前生成器只替换**前两处**字面量 `delay="0"`（中层 par + 内层行为 par，都在内层 par 的 `stCondLst` 里），可见型 `<p:set>` 的 `delay="0"` 出现在 `childTnLst` **内部**，因此**今天不会被误替换**。**但这个"前 N 处"式的顺序依赖极脆弱**——`__HIDEDELAY__` 化之后，替换逻辑必须改成"按语义位置"而不是"按前 N 处出现顺序"。

**`__DUR_n__` / `__DELAY_n__` 的编号口径（D3-27：「n 从 0」）**

D3-27 原文：「第 n 段的 dur → `__DUR_n__`，第 n 段的字面 delay → `__DELAY_n__`（n 从 0）」。研究结论：
- **n 的计数单元 = 一个行为节点**（`<p:anim>` / `<p:animEffect>` / `<p:animScale>` / `<p:animRot>` / `<p:animClr>` / `<p:animMotion>` / `<p:set>`），与 `collectBehaviourDurations()`（`:312-330`）已有的正则同源，最容易复用：
  `<p:(anim|animEffect|animScale|animRot|animClr|animMotion|set)\b[^>]*>([\s\S]*?)</p:\1>`
  dur 取自：`<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"`
- **`<p:set dur="1">` 不计入段编号**（D3-27 明文「`<p:set dur="1">` 可见性节点不参与缩放」）——但它仍**占用一个 `__ID__`**（`:342` 对所有 `<p:cTn>` 生效）。这个「有 id 无段号」的区分必须在数据模型里显式表达。
- `<p:set dur="700">`（10 条入场模板的可见型 set）**待定**：D3-27 只排除了 `dur="1"`，没说排除 `dur="700"`。见 OQ-03。

---

### Q2 — 为了按语料比例缩放整条链，每条模板需要什么分段结构？段边界落在 XML 的哪里？

**实测全语料分段普查（104 页）**

- 行为节点数直方图（去掉 `<p:set>` 后的计时节点）：`{0:1, 1:60, 2:29, 3:4, 4:8, 5:1, 14:1}`。
- 每模板链长直方图（103 键）：`{0:1, 500:7, 700:82, 1000:3, 2000:10}`。
- **只有 2 条模板是真正的「多阶段链」（段起点互不相同）**：
  - `emphasis_teeter`（slide077）：5 × `animRot` = `70@0 / 140@140 / 140@280 / 140@420 / 140@560` ⇒ 链长 **700**。
  - `entrance_bounce`（slide079）：14 个计时段 ⇒ 链长 **2000**。
- **其余 41 条「多节点」模板是并行兄弟段**（全部 delay=0、dur 相同）：`entrance_fly_*` 2×anim700；`entrance_zoom_in_center` 4×anim700；`entrance_stretch_*` 4×anim700；`entrance_ascend/descend` 3×anim1000；`entrance_fadedswivel` 3×anim2000；`entrance_spinner` 3×anim500 + animEffect500。
  ⇒ **并行段必须共享同一个缩放值**（它们是同一逻辑阶段的不同轨道），而 `__DUR_n__` 逐段编号会把它们拆成不同 token —— 引擎必须保证同阶段的比例因子一致（比例因子由「链长」决定，不是逐段独立算）。
- 26 页带非零段延迟：24 条退场（隐藏 set 的 699 / 499）+ `emphasis_teeter`(140/280/420/560) + `entrance_bounce`(664,1324,1656,650,676,1312,1338,1642,1668,1808,1834)。

**`entrance_bounce`（slide079）逐段时间轴（实测）**

```text
set      dur=1    delay=0      ← 可见性节点，不参与缩放
animEffect dur=580 delay=0
anim     dur=1822 delay=0
anim     dur=664  delay=0
anim     dur=664  delay=664
anim     dur=332  delay=1324
anim     dur=164  delay=1656
animScale dur=26  delay=650
animScale dur=166 delay=676
animScale dur=26  delay=1312
animScale dur=166 delay=1338
animScale dur=26  delay=1642
animScale dur=166 delay=1668
animScale dur=26  delay=1808
animScale dur=166 delay=1834
max(delay+dur) = 2000
```

**段边界在 XML 里的落点**：每个行为节点 = 一个 `<p:animX>` / `<p:set>` 元素，其自身 `<p:cTn>` 上带 `dur` 与（可选）`<p:stCondLst><p:cond delay="N"/>`。因此：
- **段的 dur 边界** = 行为节点 `<p:cTn dur>`；
- **段的起始偏移边界** = 行为节点 `<p:cTn>` 内 `<p:cond delay>`；
- **段的 id 边界** = 行为节点 `<p:cTn id>`（`__ID__` 已经在做这件事）。

**结论：不需要运行时解析 XML（D3-27 明文「引擎不解析 XML」）**。缩放所需的全部信息 —— 每段的 `(dur, delay)` 与整链链长 —— **必须在生成期算好并写进生成的 `.ts` 模块**。引擎运行时只做「查表 → 比例因子 → 逐段四舍五入 → 替换 token」。

**比例与取整（D3-25 / D3-28）**

```text
factor       = userDuration / chainLength          （chainLength = 语料链长）
scaled_dur   = round(corpus_dur    * factor)
scaled_delay = round(corpus_delay * factor)
最后一段吸收误差 ⇒ Σ scaled_dur == userDuration（精确相等）
任何一段不得为 0ms ⇒ 最小 1ms
```

D3-28 要求「逐段四舍五入 + **最后一段吸收误差** + 总和精确等于用户 duration + 无 0ms（最小 1ms）」。这意味着：
- 引擎需要知道「哪一段是最后一段」；
- 当 `factor` < 1 且段数多时（如 `entrance_bounce` 14 段、用户给 100ms），每段取整后可能为 0 ⇒ 必须抬到 1ms，而抬升又会破坏「总和 = userDuration」⇒ **需要明确冲突时的取舍顺序**（见 OQ-05）。

---

### Q3 — `MANIFEST.json` 今天的数据形状？要加哪些字段？

**今天的形状**（`src/animations/MANIFEST.json`，由 `buildManifestText()` `scripts/gen-animation-templates.cjs:725-768` 生成）：

```jsonc
{
  "manifestVersion": 2,
  "generator": "…",
  "sourceOfTruth": "…",
  "notes": [ … 7 条 … ],
  "counts": { "total": 103, "byPresetClass": {"entr":56,"emph":22,"exit":24,"path":1},
              "slides": 104, "source": "corpus" },
  "templates": [
    { "key": "entrance_fade", "presetClass": "entr", "presetId": 10, "presetSubtype": 0,
      "slides": [2], "defaultDuration": 500, "easing": null,
      "hasFormula": false, "hasGrpId": true, "behaviour": "animEffect + set" }
  ]
}
```

**没有**任何 per-segment / chain-length / hidden-delay 字段。

**硬编码断言会挡住新增字段**
- `scripts/assert-animation-templates.cjs:392-399` `MANIFEST_TOP_LEVEL_KEYS = ['manifestVersion','generator','sourceOfTruth','notes','counts','templates']`
- `scripts/assert-animation-templates.cjs:406-417` `MANIFEST_TEMPLATE_KEYS = ['key','presetClass','presetId','presetSubtype','slides','defaultDuration','easing','hasFormula','hasGrpId','behaviour']`
- `scripts/assert-animation-templates.cjs:1136-1200` `probeManifestShapeAndOrder()` 按上面两张表**精确比对**（键集合 + 顺序）。
⇒ **加字段必须同批次改这两张表**（否则 `assert-animation-templates.cjs --all` 直接红）。

**运行期不读 MANIFEST.json**：`src/animations/index.ts:23` 记录 **D-14**（MANIFEST 只是审计快照）。`grep` 证实 `MANIFEST.json` 在 `src/` 里只出现在注释（`src/animations/index.ts:23`，以及被 gitignore 的 `src/bld/animations/index.d.ts:23` 构建产物里）。
⇒ **分段缩放数据必须落进生成的 `.ts` 模块**（`src/animations/{entrance,emphasis,exit,path}.ts` 的行对象），MANIFEST.json 可以镜像一份供人看。

**建议的新增字段（运行期载体 = 生成的 `.ts` 行）**

```ts
// src/animations/registry.ts:60-79 的 AnimationTemplate 需扩字段
export interface AnimationSegment {
  /** 语料原始时长（ms）。 */
  dur: number;
  /** 语料原始起始偏移（ms）。 */
  delay: number;
  /** 行为节点种类：anim / animEffect / animScale / animRot / animClr / animMotion / set。 */
  kind: 'anim' | 'animEffect' | 'animScale' | 'animRot' | 'animClr' | 'animMotion' | 'set';
}

export interface AnimationTemplate {
  // …现有字段不动…
  /** 语料链长（ms）：所有段 max(delay+dur) 的最大值。D3-26 的 defaultDuration 语义。 */
  chainLength: number;
  /** 参与缩放的段（按语料顺序）。可见性 set（dur=1）不在此列。 */
  segments: AnimationSegment[];
  /** 隐藏时刻的语料字面量（ms）；无隐藏语义时为 null。D3-30 的基准来源。 */
  hiddenDelay: number | null;
}
```

**`defaultDuration` 的新语义（D3-26）**：现在是「链长」（不再是「第一段 dur」）。生成器改法：`computeDefaultDuration()`（`:423-434`）从「第一个非 `<p:set>` 节点的 dur」改为「链长 = max over 段 (delay+dur)」。
⚠️ **与 D3-26 字面数字冲突**：D3-26 写「entrance_bounce=1822, emphasis_teeter=560, entrance_appear=1」，而语料实测链长是 **2000 / 700 / 0**。D3-26 给的两个数恰好等于 `entrance_bounce` 的**最大单段 dur（1822）** 与 `emphasis_teeter` 的**最后一段起点（560）**，不是链长。详见「已知冲突」章节（OQ-01）。

**双写义务**：`src/core-interfaces.ts:2104-2123`（`AnimationTemplate` 镜像）与 `types/index.d.ts` 同样是公开副本（`core-interfaces.ts:2104-2123` 的 `presetKey` 文档还写着「三元组 `entr:presetID:presetSubtype`」、`source` 联合类型缺 `'corpus'`）⇒ **三处镜像要同时更新**（`registry.ts` / `core-interfaces.ts` / `types/index.d.ts`）。

---

### Q4 — `registry.ts` 的函数面，以及 D3-39「单实例键入口」对 `index.ts` 的要求

**运行期导出（11 个，`scripts/assert-registry-contract.cjs:53` `EXPECTED_RUNTIME_EXPORT_COUNT = 11`）**

| 类别 | 符号 | 位置 | 现状 |
|---|---|---|---|
| 契约（6） | `ANIMATION_REGISTRY` | `registry.ts:176-199` | `Object.create(null)` 建表，**每条目 1 个 presetKey**（1:1，无组合体） |
| | `getRegistryEntry(effect)` | `:456-467` | 非字符串 / 危险名 / 未命中 → `undefined` |
| | `listEffects(type?)` | `:475-481` | 按类型过滤 + 排序 |
| | `getTemplateByPresetKey(presetKey)` | `:533-548` | **只认实例键**；未知 → `E-ANIM-106`「未知 presetKey "…"（键是实例键，如 entrance_fade；三元组 entr:10:0 已不再作为键）。」+ 全量名单 |
| | `resolveEffect(effect, opts)` | `:689-747` | 未知 → `E-ANIM-101` + **全 103 个名**（`unknownEffectError()` `:315-331`）；类型不匹配 → `E-ANIM-103`；带 direction → `E-ANIM-104`；方向参数键 → `E-ANIM-105`；随后 `validateParams()` |
| | `getEffectByPreset(class, id)` | `:627-671` | 返回 `{found, presetKeys, isCombo, isPath, templateCount}`；⚠️ `isCombo` 判据是 `countBehaviorNodes(xml) >= 2`，在语料下**对很多模板为 true**（并行兄弟段也算）——**语义陷阱**，D3-39 后 `isCombo` 应恒 false 或删除 |
| 兼容（5） | `DIRECTION_PRESET_MAP` | `:775-778` | **已是空表** |
| | `deriveDirectionFromParams` | — | 无调用者 |
| | `escapeTemplateValue` | — | **`src/slide.ts:37` 仍在用**（`:452` 的 fill 报错文案） |
| | `listParamsKeysForPresetKey` | — | `src/animations/index.ts:36` 仍导出 |
| | `validateParamsForPresetKey` | — | `engine.ts:97-104` 引入，`:1387` 调用；`src/animations/index.ts:37` 仍导出 |

**D3-39（单实例键入口）要求**

1. `resolveEffect('entr:10:0')` **必须抛错并列出可用名** —— 今天**已经成立**（`'entr:10:0'` 不在注册表里 → `unknownEffectError()` → `E-ANIM-101` + 全 103 名）。`getTemplateByPresetKey('entr:10:0')` 同理抛 `E-ANIM-106`。
   ⇒ **D3-39 的行为层已经满足**；需要做的是**文档与类型层**：
   - `src/core-interfaces.ts:2104-2123` 的 `AnimationTemplate.presetKey` 文档（还写着三元组）要改成实例键；
   - `src/core-interfaces.ts:2126-2159` 的 `EffectMapping.presetKeys` 语义要标注「实例键，1:1」；
   - `types/index.d.ts` 同步。
2. 三元组要**降级为注册表属性**（可查询、可在错误里展示），而不是键。注册表条目里已经保留 `presetClass` / `presetId` / `presetSubtype`（`registry.ts:176-199`）⇒ 三元组作为属性已天然可查。
3. `src/animations/index.ts` 必须是**单一入口**：只导出 `resolveEffect` / `getTemplateByPresetKey`（+ `listEffects` / `getRegistryEntry` / `getEffectByPreset`），**不再暴露任何「按三元组取模板」的口子**。当前 `index.ts:29-38` 仍导出 `listParamsKeysForPresetKey` + `validateParamsForPresetKey`（D3-38 要删）。
4. **副作用警告**：删 compat 符号会改 `assert-registry-contract.cjs:53` 的 `EXPECTED_RUNTIME_EXPORT_COUNT`（11 → 7 或 6），**守卫脚本必须同批次改**。

**D3-38（params 面永久关闭）要求**

- 任何 `params` 键抛错，**文案必须是**：「库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）」。
  今天 `registry.ts:339-353` `validateParams()` 的文案是：「效果 "…" 不接受参数 "…"：语料模板把方向、幅度、时长都固化在正文里。该效果支持的参数：（无）。」⇒ **必须改写**。
- 引擎侧删除不可达分支：`resolveDirectionKey()`（`engine.ts:821`）、`DIRECTION_IN_BODY_EFFECTS = ['fxMotionPathLine']`（`:988`）、`applyDirectionPreset()`（`:1011`）、`hasMotionParams()`（`:1115`）、`rewriteMotionPath()`（`:1142`）、`resolveEffectConfig()` 里的 `fxMotionPathLine` 改写分支（`:1239-1262`）、`resolveEffectConfig()` 里的 `resolveDirectionKey()` 调用（`:1230`）与 `applyDirectionPreset()` 调用（`:1237`）。
- ⚠️ `engine.ts` 顶部注释（`:32-35` 的占位符表、`:36-41` 的 `__ENDDELAY__` 语义、`:42-49` 与 `:76-87` 的 combo 说明、`:472` 「168 张模板同结论」、`:476` 「`entr:1:0` 只有 `<p:set>`」、`:1563` 「库内 168 条模板…」）**全部是过时刻度**，必须重写。

---

### Q5 — `engine.ts` 今天对 `grpId` / `<p:bldLst>` / `<p:bldP>` 做了什么？`cTn@id` 计数器怎么分配？

**`cTn@id`（GEN-04）—— 已满足**

- 外壳常量：`engine.ts:261-265` `TIMING_HEAD` 硬编码 `cTn id="1"`（`nodeType="tmRoot"`）+ `cTn id="2"`（`nodeType="mainSeq"`）。
- 效果 id：`engine.ts:2087` `renderEffectSegments(prepared, { next: 3 }, api)` —— **计数器从 3 起**，在**这一次调用内**跨条目连续，**不跨调用续接**（D3-06）。
- 分配点：`engine.ts:1553-1558`（`renderTemplate`）与 `:1613-1617`（`renderInnerLayer`）的 `__ID__` 替换，`counter.next++`。
  ⚠️ 注意：`renderInnerLayer` 与 `renderTemplate` **共享同一个 counter**，所以嵌套效果的 id 排在拥有者之后 —— 与 XML 里嵌套 par 出现在拥有者内层之后一致。

**`grpId`（GEN-05 / D3-35）—— 页内唯一已满足**

- `engine.ts:1770` `let grpCounter = 0;` → `engine.ts:1807` `const segmentGrpIds = resolved.templates.map(() => grpCounter++);`
  ⇒ **每个效果段一个 grpId，从 0 开始，页内连续且唯一**（D3-35：不是按点击组、不是按形状）。
- `PreparedEffect.grpId = segmentGrpIds[0]`，`PreparedEffect.segmentGrpIds[]` 保留全段（`engine.ts:745-755`）。
- 模板侧：`__GRPID__` 写在**内层行为 par 的 `<p:cTn>`** 上；语料原生有 `grpId` 的 95 条由 `placeholderize()` `:349` 替换，另 8 条由 `injectGrpIdPlaceholder()`（`:392-412`）补齐 ⇒ **103 条模板全部带 `__GRPID__`**。
  ⇒ D3-33「grpId 仍要分配并写进内层 `<p:cTn>`（覆盖模板自带的 `grpId="0"`）」**今天已经成立**，无需改动。

**`<p:bldLst>` / `<p:bldP>`（D3-33 / D3-34）—— 必须改**

- `engine.ts:267-271` `TIMING_BODY_CLOSE` 结尾是 `…</p:tnLst><p:bldLst>`；`engine.ts:273` `TIMING_TAIL` 是 `</p:bldLst></p:timing>`。
  ⇒ **`<p:bldLst>` 永远被输出**（哪怕一个 `<p:bldP>` 都没有）。
- `engine.ts:2052-2062` `renderBuildParagraph(effect)`：每个 `segmentGrpIds` 一条 `<p:bldP spid="…" grpId="…" animBg="1"/>`。
- `engine.ts:2078-2108` `buildPageAnimationTiming()`：`bldPs = prepared.map(renderBuildParagraph)` → `renderTimingEnvelope(segments, bldPs)`。
- **D3-33 要求**：默认**不输出** `<p:bldLst>`（真实 PowerPoint 104/104 页都没有 bldLst；Phase 5 的 42 页语料也是 0）。
  ⇒ 改法：把 `TIMING_BODY_CLOSE` / `TIMING_TAIL` 拆成「带 bldLst」与「不带 bldLst」两套外壳，`buildPageAnimationTiming()` 按开关选择；`renderBuildParagraph()` 退居开关之后（D3-33 明确「bldLst 开关由 Phase 4 暴露」）。
- **兼容性**：`src/animations/validate.ts:643-690` `evaluateR2()` 在**没有 `<p:bldLst>` 元素时判 `'na'`**（无适用数据），有 bldLst 但零 bldP 判 `'fail'`，否则做 grpId 双向覆盖检查 ⇒ **D3-33 与 R2 天然兼容**，不需要改校验层。

**`__ENDDELAY__` / `maxLiteralDelay()` —— D3-29 判定为 DEAD PATH**

- 语料里 `__ENDDELAY__` 命中 **0 次**（占位符表里根本没有这个符号）。
- 但引擎仍在跑：`engine.ts:1500-1510` `maxLiteralDelay()`（正则 `<p:cond\s+delay="(\d+)"`）、`:1537-1543` `chainEnd = values.endDelay ?? maxLiteralDelay(template) + values.duration`、`:1541-1543` `__ENDDELAY__` 替换、`:1600-1606` 内层同款。
- 唯一的 `endDelay` 供给者是 combo 路径 `engine.ts:1926-1931`，而 combo 已退役 ⇒ **整条链必须删**。
- **替代品是 `__HIDEDELAY__`（D3-31）+ 隐藏基准公式（D3-30）**：
  `隐藏时刻 = 效果起始(delay) + 渲染后链长 − 1ms`
  （例：delay=0 / duration=500 ⇒ 499；delay=1000 / duration=2000 ⇒ 2999）。

---

### Q6 — `trigger.ts` 今天怎么实现 click / meantime / auto 的嵌套？D3-34（无 bldLst）与退役 combo 要改什么？

**`trigger.ts` 的职责边界：只做「结构分层」，不做 token 替换**（`splitParLayers()` :215-249、`replaceChildTnLstContent()` :263-291 都在 `engine.ts` 里被调用）。

**`planTriggerTree()`（`src/animations/trigger.ts:80-113`）现状**

| 情形 | 行为 | 对应决策 |
|---|---|---|
| 空配置 | 抛「动画配置为空（至少要给一个效果）。」 | D3-08 |
| 非法 `trigger` | 抛「trigger 只能是 click / meantime / auto，收到 "…"。」（注：实际文案含收引号） | TRG-01 |
| index 0 + `'auto'` | 抛「第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。」 | **TRG-03 / D3-12** |
| index 0 + `'meantime'` | **归一为 `'click'`**（当作点击组拥有者） | **D3-12**（引 animation-format.md §2.3） |
| `'click'` | 新建点击组拥有者 | D3-11 |
| 其余 `'meantime'` / `'auto'` | 挂到**最近的 click 组拥有者**下 | D3-11 |

**nodeType 映射（D3-10）**：`trigger.ts:27-30` `NODE_TYPE_BY_TRIGGER = { click:'clickEffect', meantime:'withEffect', auto:'afterEffect' }` —— 语料 82/104 页都是 `clickEffect`，**没有 with/after 先例**，所以这条映射是纯决策产物。

**嵌套落地（TRG-02）—— 已满足**
`engine.ts:1640-1656` `insertNestedSegments()`：
```text
outerOwn + replaceChildTnLstContent(layers.middle, [layers.inner].concat(children)) + outerTail
```
⇒ 嵌套效果的**最内层行为 par** 被插进**组拥有者的中层 `<p:childTnLst>`**，与拥有者的内层行为 par 平级。**不是顶层 `<p:par>`** ⇒ TRG-02 成立。

**D3-34 / 退役 combo 带来的改动**

1. **`<p:bldLst>` 默认关闭** ⇒ `engine.ts:2052-2062` `renderBuildParagraph()` 退居可选；`buildPageAnimationTiming()` 里的 `bldPs` 计算要跟着开关走。`trigger.ts` **不需要改**（它不碰 bldLst）。
2. **combo 退役** ⇒ `engine.ts:1919-1964` 的 combo 分支（`comboSegments`、`renderInnerLayer` 作为「组合体后续段」的用法、`:1930-1931` 的 `endDelay` 供给）**整体删除**。删完后 `renderInnerLayer()` 的**唯一**合法调用者是**嵌套效果**（`:1995`），语义反而更干净。
   ⚠️ 但 `renderInnerLayer()` 同时承担「只保留内层行为 par」的裁剪职责（D3-09），**这个职责要保留**。
3. **`__ENDDELAY__` / `maxLiteralDelay()` 删除** ⇒ `TemplateValues.endDelay`（`:1447-1468`）也要删（唯一消费者是 combo）。
4. **隐藏时刻通道** ⇒ 改为 `__HIDEDELAY__`（D3-31），引擎用 D3-30 公式算值。

---

### Q7 — 16 个失败套件的确切状态？哪些断言编码了过时刻度？

**现状**：`node tests/run-all.cjs` → 17 个文件 / **16 个失败**；唯一通过的是 `tests/custom-id.test.cjs`（19 条断言）。
`tests/run-all.cjs` 的机制：`:35-41` 发现 `tests/*.test.cjs` → `:49-59` 逐个 spawn（stdio inherit）→ `:62-85` 打印 `PASS/FAIL <file> (exit N)` + `N files / M failed`，任一失败即 `exit 1`。
⇒ **想让 `run-all` 变绿，16 个套件必须全部 exit 0**；若某个套件属于 Phase 5 范围，只能靠「该套件自己 exit 0 并打印 SKIP」来跳过（当前 harness **没有** skip 机制，需要在套件内部实现）。

**逐套件第一失败点（实测）**

| 套件 | 第一失败断言 | 编码的过时刻度 | 归属 |
|---|---|---|---|
| `animation-api.test.cjs` | `resolveEffect() error: 未知效果名 "fadeIn"` | 旧效果名（`:174-278` 多处 `effect:'fadeIn'`） | **Phase 3** |
| `animation-combo-group.test.cjs` | 组合体恰好是 backIn*/backOut*/tada | 组合体白名单（`:2-22`）+ grpId/bldP 期望 | **Phase 3（退役）** |
| `animation-direction.test.cjs` | fadeInLeft 是方向 key 效果，给方向参数必须抛错 | 方向参数面（`:60-85`） | **Phase 3（D3-38）** |
| `animation-engine.test.cjs` | SC1：genXmlAnimation 不抛错 (unknown effect "fadeIn") | `fadeIn`（`:363`）+ `:418-424` D3-07 bldP 断言 + `:1491` '117/117 = hold' | **Phase 3** |
| `animation-exit-visibility.test.cjs` | EXIT-01：退场模板条数 got 24 expected 42 | `:25` 42 条；`:304` 42；`:312/:317/:324/:325/:382/:383` 断言 `__ENDDELAY__` | **Phase 3** |
| `animation-exit.test.cjs` | exitTemplates exports 42 templates: got 24 | `:4`/`:8`/`:166` 42 条；`:302`/`:307` 168 | **Phase 3** |
| `animation-extended.test.cjs` | accelerate/decelerate 类型与范围检查（后续才失败） | `fadeIn` + CSS easing 字符串 | **Phase 3** |
| `animation-fill-polarity.test.cjs` | FILL-04：in/fadeIn 渲染不抛错 | `fadeIn` | **Phase 3** |
| `animation-params.test.cjs` | 完全不认识的参数键必须抛错 | `:153-163`「117 个名字」、`:191` `forbidden` 含 `'117'` | **Phase 3** |
| `animation-phase05-audit.test.cjs` | resolveEffect() error (unknown "fadeIn") | `EXPECTED_SAMPLE_COUNT = 42`（`:170`） | **Phase 5 语料夹具**（但 `fadeIn` 也要改） |
| `animation-registry.test.cjs` | 注册表条目总数 got 103 expected 117 | `:7`/`:92`/`:97` `EXPECTED_TOTAL = 117`；`listEffects` 期望 58/46/12/1 | **Phase 3** |
| `animation-regression.test.cjs` | 库容检测器：E-LIB-FAMILY「模板 entrance_appear 的键前缀与家族 "entr" 不一致」 | `:6`/`:19-21`/`:182` 168 = 88/37/42/1；`:257`/`:351`/`:356` 117 个效果名；检测器还按旧「前缀 ↔ 家族」命名约定 | **Phase 3** |
| `animation-seq-conditions.test.cjs` | 生成失败 (unknown "fadeIn") | `fadeIn` | **Phase 3** |
| `animation-templates.test.cjs` | Error: (unknown "fadeIn") | `:39`/`:538` 读 `SAMPLE_XML`（未跟踪的 `动画示例.xml`）；`:627-629` 88/37/42；`:866` 168；`:996-998` derived:42；`:1040` `['fadeInUp','entr:42:1','#ppt_y+.1']` | **Phase 3** |
| `animation-validation.test.cjs` | Error: (unknown "fadeIn") | `EXPECTED_SAMPLE_COUNT = 42`（`:523-611`） | **Phase 5 语料夹具**（`fadeIn` 也要改） |
| `com-animation.test.cjs` | com-animation 抛出异常 (unknown "fadeIn") | `fadeIn` | **Phase 3** |

**另需同步的夹具**：`tests/fixtures/com/generate-fixture.cjs:83-137` 与 `tests/fixtures/com/expected.json:19/47/265/337` 仍写 `effect:'fadeIn'` + `easing:'linear'/'easeIn'/'easeOut'` + `direction:'right'` ⇒ D3-37 / D3-38 / D3-39 之后全部非法。

**`scripts/paths.cjs` 的悬空指针**：`SAMPLE_XML`（`:19`）、`assertSampleExists()`（`:54`）、exports（`:82/:89`）指向**未跟踪**的 `动画示例.xml`（磁盘上存在，135927 字节，但没进 git）。`tests/animation-templates.test.cjs:39` 与 `:538` 读它。
⇒ **必须决策**：Phase 3 把这个套件改成读 104 页语料目录（推荐，`scripts/paths.cjs` 已有 `WPS_CORPUS_DIR` / `listCorpusFiles()`），还是保留 `动画示例.xml` 并把它纳入版本控制。**否则 CI 上必红。**

**测试基础设施现状**
- `tests/load-animation-module.cjs`：内存内 TS 加载器（`ts.transpileModule` + `new Function('exports','require','module',…)`），**不需要 `dist/`**。
  ⚠️ `tests/run-all.cjs:27` 的 `BUILD_FILE = dist/pptxgen.cjs.js` 只对 `custom-id.test.cjs` 有意义。
- `tests/animation-engine.test.cjs`：`:36-40` `brief()` 截断 160 字符；`:52-70` `check()/checkTrue()`；`:81-112` `countMatches()/attrsOf()`；`:114+` **只从 `<p:stCondLst>` 收集 `<p:cond>` 延迟**（seq 层的 `prevCondLst/nextCondLst` 被排除）⇒ D3-14 的断言工具已经「分隔符感知」，可直接复用。
- **无 XML 解析器** ⇒ 所有断言都是字符串扫描。

---

### Q8 — `src/gen-xml.ts` 的 spid 契约（GEN-02 必须复用，且**不改** `gen-xml.ts`）

**写盘侧（不动）** —— `src/gen-xml.ts:498-504`：

```ts
// NOTE: <p:cNvPr id> must be numeric (ECMA-376 ST_DrawingElementId) -
// a non-numeric value makes PowerPoint refuse to open the file.
// A custom id is therefore carried in the "title" attribute.
const shapeId = String(idx + 2);
const shapeTitle = slideItemObj.options.id ? ' title="' + encodeXmlEntities(slideItemObj.options.id) + '"' : '';
// → <p:cNvPr id="${shapeId}"${shapeTitle} name="…">
```

同款编号：图片 `src/gen-xml.ts:689`、图表 `src/gen-xml.ts:847`（同为 `String(idx + 2)`）。

**读盘侧（Phase 3 复用，不改）** —— `src/animations/engine.ts:657-697` `resolveTargetSpid(host, elId, api)`：

| 情形 | 行为 | 文案 |
|---|---|---|
| `elId` 非字符串 | 抛错 | 「目标 ID 必须是字符串，收到 …」 |
| `elId === ''` | 抛错 | 「目标 ID 不能为空字符串。」（区分「无自定义 ID」= `undefined` 与「空串 ID」） |
| 0 命中 | 抛错 | 「页面上找不到自定义 ID "…" 对应的对象。」 |
| >1 命中 | 抛错 | 「…在同一页上命中 N 个对象（同一页的自定义 ID 必须唯一）。」 |
| 命中但类型不受支持 | 抛错 | `UNSUPPORTED_TARGET_TYPES`（`engine.ts:224`） |
| 命中 | **返回 `hit.index + 2`** | 与 `gen-xml.ts` 的 `idx + 2` **同一编号空间** |

⇒ **GEN-02 已实现（D3-24）**：精确匹配、大小写敏感、不解析幻灯片 XML、不回落到 `objectName`。
⇒ **Phase 3 只需**：在 Phase 3 自己的入口复用这个函数（今天 `slide.ts:347-373` 的 `genXmlAnimation` 已经走 `buildPageAnimationTiming` → `preparePageEffects` → `resolveTargetSpid`），并保证**错误文案点名「哪个 ID 没解析到」**（当前文案已带 ID ✅）。

⚠️ **一个编号一致性的暗坑**：`src/slide.ts:549-572` `animationRenderHost(host, entries)` 会为**尚未加入页面**的 ID 追加 stub 对象（让占位 spid 排在真实对象之后）。因此「写盘时的 spid」和「Phase 3 渲染时的 spid」只有**在页面对象列表相同**时才一致。`gen-xml.ts` 写的是 `slide._slideObjects` 的真实下标 ⇒ Phase 3 **必须用真实对象下标**。`resolveTargetSpid` 返回 `hit.index + 2`，`hit.index` 是 `_slideObjects` 里的真实下标 ⇒ **已经是对的**；stub 追加只改变数组长度、不影响已有下标 ⇒ 安全。

---

### Q9 — 今天有哪些具体验证命令是绿的、哪些是红的？

| 命令 | 今天 | 期望输出（可作为 `<automated>` 断言） |
|---|---|---|
| `node scripts/gen-animation-templates.cjs --check` | ✅ exit 0 | `OK: 5 generated file(s) match the committed sources: src/animations/MANIFEST.json, emphasis.ts, entrance.ts, exit.ts, path.ts` + `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` + `OK: --check wrote nothing` |
| `node scripts/compare-wps-corpus.cjs` | ✅ exit 0 | `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)` |
| `node scripts/compare-wps-corpus.cjs --check` | ✅ exit 0 | `OK (check only, nothing written)` |
| `node scripts/assert-animation-templates.cjs --all` | ✅ exit 0 | `OK: grpId negatives (3/3 rejected)` + `OK: 103 template(s) passed assertions` |
| `node scripts/assert-registry-contract.cjs` | ✅ exit 0 | `OK: registry contract guard passed (exports=11, tracked key=exit_fade)` |
| `node scripts/assert-publish-surface.cjs` | ✅ exit 0 | `OK: publish surface is exactly [dist, types]` |
| `npx tsc --noEmit -p tsconfig.json` | ✅ exit 0 | 无输出（0 error） |
| `node tests/run-all.cjs` | ❌ exit 1 | `17 files / 0 failed` ← **Phase 3 的主验收门** |
| `node scripts/assert-animation-templates.cjs`（**不带** `--all`） | ❌ exit 2 | `usage: node scripts/assert-animation-templates.cjs --all` ⇒ **文档里必须写带 `--all` 的写法** |

**`package.json` 已有脚本**：`test` / `gen:animations` / `gen:animations:check` / `animations:assert`（= `--all`）/ `registry:check` / `publish:check` / `corpus:map` / `corpus:check`（= `--check`）/ `build` / `test:com`。
⇒ Phase 3 的验证可以直接复用这些 script 名。

---

## 3. Validation Architecture

> 本节是 `03-VALIDATION.md` 的**唯一真源**。每一层给出：**层名 → 检查项 → 命令 → 断言口径 → 失败条件（fails_when）**。计划里直接引用这里的编号。

### L-A 生成器幂等门（Template Generation Gate）

- **命令**：`node scripts/gen-animation-templates.cjs --check`
- **断言**：5 个生成产物（`src/animations/MANIFEST.json` + `entrance.ts` + `emphasis.ts` + `exit.ts` + `path.ts`）与语料重新生成的结果**逐字节一致**；`--check` **不写盘**（mtime/size 不变）。
- **fails_when**：任何人在生成产物上手改；或生成器输出与语料漂移。
- **Phase 3 增量断言**：生成产物里出现 `__DUR_n__` / `__DELAY_n__` / `__HIDEDELAY__`；**不出现** `__ENDDELAY__`。

### L-B 语料保真门（Corpus Fidelity Gate）

- **命令**：`node scripts/compare-wps-corpus.cjs`（或 `--check`）
- **断言**：`pages=104 keys=103 bodies=103`；`byte-equal=96` + `grpId-injection-only=8`；库级门「`bodies.size === manifest.total`，每个 manifest 键都有正文、反之亦然」；`library gate self-check (4/4 rejected)`。
- **fails_when**：模板正文与语料切片不逐字节相等（除那 8 条注入的 ` grpId="__GRPID__"`）。
- **Phase 3 增量断言**：占位符化后的正文仍与语料逐字节相等 ⇒ **生成器改占位符时，语料侧必须同步走同一个 `placeholderize()`**（`compare-wps-corpus.cjs:251-261` 已经是这样）。

### L-C 模板不变量门（Template Invariant Gate）

- **命令**：`node scripts/assert-animation-templates.cjs --all`
- **断言（今天）**：三层 `<p:par>`；恰好 1 个 `delay="indefinite"`；≥1 个 `<p:cond delay="__DELAY__"/>`；`<p:cTn id>` 数 === `__ID__` 数；行为节点 `dur` 必须是 `__DUR__`、`<p:set>` 的 `dur` 保持字面量（`:755-770`）；`grpId` 规则（`:663-689`）；占位符集合精确等于 `['__ID__','__SPID__','__GRPID__','__NODETYPE__','__DUR__','__DELAY__']`（`:911-918`）；库级基线 `total=103 / exitTemplates=24 / transitionOut=10 / attrNames=['ppt_x','ppt_y','ppt_w','ppt_h','r','style.rotation','style.visibility']`（`:1534-1568`）；每条退场模板恰好一个隐藏 `<p:set>`、非退场模板不得隐藏 `style.visibility`（`:954-1006`）；MANIFEST 形状与顺序（`:1136-1200`）。
- **Phase 3 必须同步更新的断言**：占位符集合 → 9 个（加 `__DELAY_n__`、`__DUR_n__`、`__HIDEDELAY__`）；`__DELAY__` 计数（今天「每模板恰好 2 个、库级 206 个」）→ 变成「每模板 2 个 `__DELAY__` + N 个 `__DELAY_n__`」；`__DUR__` 计数（今天「102 条模板带 `__DUR__`、1 条不带（`entrance_appear`）」）→ 变成「每条模板带 `__DUR_0__`…」；MANIFEST 键表（`:406-417`）。
- **fails_when**：占位符集合与断言表不一致；任何模板缺 `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__`；退场模板的隐藏 set 丢失。

### L-D 注册表契约门（Registry Contract Gate）

- **命令**：`node scripts/assert-registry-contract.cjs`
- **断言（今天）**：6 个契约符号 + 5 个兼容符号 = `exports=11`；`tracked key = exit_fade`；错误码集合 `E-ANIM-101..107`；可用名 103 个；族分布 `emphasis 14 / entrance 64 / exit 24 / path 1`；错误文案头部精确匹配（`:94-101`）。
- **Phase 3 增量**：D3-38 删 compat 符号后 `EXPECTED_RUNTIME_EXPORT_COUNT` 必须下调（11 → 7/6）；族分布期望值必须与新实例键名对账（⚠️ 今天的 `EXPECTED_NAME_FAMILIES` 是 **entrance 64 / emphasis 14 / exit 24 / path 1 = 103**，而 `counts.byPresetClass` 是 **entr 56 / emph 22 / exit 24 / path 1** —— **两套分族口径不同**：前者按**名字前缀**分（`entrance_*` 64 个），后者按**模板家族**分（56 个入场模板里有些模板的键名不是 `entrance_` 前缀）。Phase 3 必须写清这两个口径的对应关系，否则守卫脚本和文档会互相打架。
- **fails_when**：导出数 / 错误码 / 名字清单与期望不符。

### L-E 类型门（Type Gate）

- **命令**：`npx tsc --noEmit -p tsconfig.json`
- **fails_when**：任一类型错误；特别是 `src/core-interfaces.ts` 与 `types/index.d.ts` 两份镜像与 `src/animations/registry.ts` 的真实结构漂移。

### L-F 发布面门（Publish Surface Gate）

- **命令**：`node scripts/assert-publish-surface.cjs`
- **断言**：`publish surface is exactly [dist, types]`。
- **fails_when**：Phase 3 意外新增 / 删除发布产物。

### L-G 行为门（Behavioural Suite Gate）—— **Phase 3 的主验收门**

- **命令**：`node tests/run-all.cjs`
- **目标**：`17 files / 0 failed`（今天 `16 failed`）。
- **fails_when**：任一套件非零退出。
- **SC ↔ 套件映射（Phase 3 必须让下列断言转绿）**

| 成功标准 | 关键断言 | 落点套件 |
|---|---|---|
| SC1（`genXmlAnimation('card-a',{effect:'fadeIn'})` → `<p:timing>`；数组按序拼接；效果名可用实例键） | 返回串以 `<p:timing>` 开头、含 `nodeType="tmRoot"`/`"mainSeq"`；多效果顺序正确 | `animation-engine.test.cjs`、`animation-api.test.cjs` |
| SC2（自定义 ID → 数字 spid；解析不到抛错点名） | `<p:spTgt spid="N">` 的 N = 目标对象下标 + 2；未命中时错误含该 ID | `custom-id.test.cjs`（今天已绿）、`animation-engine.test.cjs` |
| SC3（`cTn@id` 页内唯一；`grpId` 页内唯一；**`<p:bldLst>` 默认不输出**） | 产出串中 `id=` 集合无重复；`grpId=` 集合无重复；**`<p:bldLst>` 不出现** | `animation-engine.test.cjs`（D3-34 修订：旧 `:418-424` 的 bldP 断言要反过来） |
| SC4（meantime/auto 嵌进**中层** `childTnLst`；click 才是顶层 `par`；首个 afterEffect 抛错） | XML 结构断言 + 抛错文案含「缺少触发源」 | `animation-engine.test.cjs`、`animation-seq-conditions.test.cjs` |
| SC5（duration/delay/type 渲染进 XML；`type` 决定 `presetClass` 家族；未知效果名抛错并列全名） | `dur="500"` 出现、`presetClass="entr"` 正确、错误含全部 103 个可用名 | `animation-registry.test.cjs`、`animation-params.test.cjs` |

### L-H 人工 / COM 门（**Phase 3 范围外**）

- `node tests/com-animation.test.cjs --full` 需要真实 PowerPoint（Windows + COM），Phase 3 **不作为验收门**，但夹具（`tests/fixtures/com/generate-fixture.cjs` + `expected.json`）必须**提前改成新口径**，否则 Phase 4/5 会踩坑。

---

## 4. 风险与开放问题

| 编号 | 问题 | 影响 | 建议默认 |
|---|---|---|---|
| **OQ-01** | **D3-26 的 `defaultDuration` 字面数字与语料实测链长冲突**（D3-26: bounce=1822 / teeter=560 / appear=1；实测链长: 2000 / 700 / 0）。D3-26 的两个数恰好是「最大单段 dur」与「最后一段起点」 | 决定 `defaultDuration` 到底是「链长」还是别的口径；影响错误提示里的建议时长、影响缩放分母 | **按 CONTEXT.md 锁定的字面数字实现**（权威顺序第 1 条），同时在 `MANIFEST.json` 里**另存** `chainLength`（实测）供审计；错误提示用 D3-26 的数字。若计划者认为实测才是本意，应回写 CONTEXT.md 而不是默默改代码 |
| **OQ-02** | `__DUR_n__` / `__DELAY_n__` 的 **n 计数单元**：行为节点？还是「逻辑阶段」？ | 并行兄弟段（41 条模板）若按行为节点编号，同一阶段的并行段会拿到不同 token | **按行为节点编号**（与 `collectBehaviourDurations()` 同源，生成期最自然），**缩放时同阶段并行段共享同一比例因子**（比例因子由链长决定） |
| **OQ-03** | 10 条入场模板带 **`<p:set dur="700">`**（可见型 set，delay=0）：`entrance_zoom_in` / `_center` / `_slightly` / `entrance_zoom_out` / `_bottom` / `_slightly` / `entrance_stretch_{bottom,left,right,top}`。D3-27 只说 `<p:set dur="1">` 不参与缩放，**没说 `dur="700"` 的可见 set** | 若参与缩放 ⇒ 它是一个真实计时段；若不参与 ⇒ 这 10 条模板的链长要重算（否则缩放后总长对不上） | **参与缩放**（它有 `dur` 就有时长），但**排除 `<p:set dur="1">`**（D3-27 明文）。生成器需要把「DURATION_PLACEHOLDER_TAGS 排除 `set`」这条规则**改为「排除 `dur=1` 的 set」** |
| **OQ-04** | `emphasis_blink`（slide078）是**唯一**带隐藏语义的非退场模板，但它**不是 `<p:set>`** —— 是 `<p:anim calcmode="discrete" valueType="str"> dur=1000` + `<p:tavLst>`（tm=0 hidden / tm=50000 visible） | D3-31 的规则（`<p:set>` + `style.visibility` + `<p:to>hidden</p:to>`）**覆盖不到它**；它也没有「延迟」可重算（是 tavLst 的时刻） | **不扩展 D3-31**（严格按锁定决策的 `<p:set>` 语义），在 `03-RESEARCH` / 计划里显式记录这条已知例外；`assert-animation-templates.cjs:954-1006` 的「非退场模板不得隐藏 style.visibility」今天就通过（因为它检查的是 `<p:set>`） |
| **OQ-05** | **取整与最小 1ms 的冲突**：D3-28 要求「无 0ms（最小 1ms）」**且**「总和精确 = 用户 duration」。当用户 duration < 段数（如 `entrance_bounce` 14 段、给 10ms）时，两条要求**互斥** | 引擎缩放算法 | **优先级**：① 先按比例取整；② 任何 0ms 抬到 1ms；③ 差额（正或负）由**最后一段**吸收；若最后一段被抬到 1ms 后仍超总长，则**改为由超额最多的段吸收**。建议把这条写进 `03-VALIDATION.md` 作为可测断言 |
| **OQ-06** | **`escapeTemplateValue` 的去留**：D3-38 要删兼容符号，但它被 `src/slide.ts:37`（用于 `:452` 的 fill 报错文案）引用 | 删符号 ⇒ 要改 `slide.ts`（Phase 3 是否允许动 `slide.ts`？CONTEXT.md 说 Phase 3 不提供 `addAnimation` 完整写入链路，但没说不能改文件） | **保留 `escapeTemplateValue`**（它不是「参数面」，只是转义函数），只删 `listParamsKeysForPresetKey` / `validateParamsForPresetKey` / `DIRECTION_PRESET_MAP` / `deriveDirectionFromParams` 四个；`assert-registry-contract.cjs:53` 的 11 → 7 |
| **OQ-07** | **`animation-regression.test.cjs` 的库容检测器**仍按旧「键前缀 ↔ 家族」约定（报 `E-LIB-FAMILY`：模板 `entrance_appear` 的键前缀与家族 "entr" 不一致） | 说明**实例键命名与家族不是简单前缀关系**（`entrance_appear` 的键前缀是 `entrance`，家族是 `entr` ⇒ 前缀 ≠ 家族缩写） | **重写检测器**：以注册表条目的 `presetClass` 字段为权威，键名与家族**不做前缀绑定**；检测器改为核对「注册表条目 ↔ 模板行」的 `presetClass/presetId/presetSubtype` 一致性 |
| **OQ-08** | **`scripts/paths.cjs` 的 `SAMPLE_XML` 指向**未跟踪**的 `动画示例.xml` | `tests/animation-templates.test.cjs:39/:538` 在干净检出上必红 | **改读 104 页语料目录**（`WPS_CORPUS_DIR` / `listCorpusFiles()` 已在 `scripts/paths.cjs` 里），把 `SAMPLE_XML` 依赖摘掉；`assertSampleExists()`（`:54`）一并处理 |
| **OQ-09** | **两个 Phase 5 语料夹具套件**（`animation-phase05-audit.test.cjs`、`animation-validation.test.cjs`，都是 `EXPECTED_SAMPLE_COUNT = 42`）阻塞 `run-all` 变绿 | Phase 3 的验收门 | 二选一：① 本期把它们改成 104 页语料口径（工作量外溢）；② 让这两个套件**打印 SKIP 并 exit 0**（Phase 5 再恢复）。**建议 ②**，但必须在 `03-VALIDATION.md` 里写明「这两个套件在本阶段是 SKIP，不计入绿」 |
| **OQ-10** | **D3-37（easing 只允许数值 accel/decel）** 会推翻 `engine.ts:179-202` 的 `EASING_VALUES`（CSS 字符串）与 `:908-946` 的曲线映射、`applyBehaviorAttributes` 的 accel/decel 落点 | 公开类型 `AnimationConfig.easing?: string`（`core-interfaces.ts:2202-2220` + `types/index.d.ts:3020-3038`）要改 | 改为 `easing?: { accel?: number; decel?: number }`（per-mille，语料值 `50000`）→ **落到行为节点 `<p:cTn>` 的同名数值属性**（`applyBehaviorAttributes` 已有落点能力，`engine.ts:525-592`）；模板自带的 accel/decel（语料 7 处）在配置缺省时保留 |
| **OQ-11** | **D3-36（fill 默认 hold，不做 §2.6 推导）** | `engine.ts:301-345` `FILL_BY_FAMILY` 今天四族全 `hold`，`deriveFillForEffect` 已是「显式优先，否则按族」 | 实际上**已经等价**；只需删掉注释里的 §2.6 推导表述，确认 `fill` 显式值仍可覆盖（D3-36 保留覆盖能力） |
| **OQ-12** | **`<p:bldLst>` 开关放哪**：D3-33 说「由 Phase 4 暴露」 | Phase 3 要不要先留一个内部参数？ | **Phase 3 内部保留一个布尔参数但默认 `false`**（`buildPageAnimationTiming(host, entries, api)` 加可选参数），Phase 4 再暴露成公开开关；`renderBuildParagraph()` 保留在代码里（不删） |
| **OQ-13** | **COM 夹具提前改**：`tests/fixtures/com/*` 用 `fadeIn` + CSS easing + `direction:'right'` | Phase 4/5 会被卡 | Phase 3 内改完（改动量小），但不把 COM 列为 Phase 3 验收门 |

---

## 5. 已知冲突（与锁定决策 / 现有文档不一致之处）

> 规则：**CONTEXT.md 决策优先**。以下冲突**不静默处理**，逐条记录。

1. **D3-26 的 `defaultDuration` 数字 vs 语料实测链长**
   D3-26 写「entrance_bounce=1822 / emphasis_teeter=560 / entrance_appear=1」；语料实测链长为 **2000 / 700 / 0**。D3-26 的数字分别等于 `entrance_bounce` 的**最大单段 dur** 与 `emphasis_teeter` 的**最后一段起点**，不等于链长。
   **处置**：按 D3-26 字面实现（权威），另在 `MANIFEST.json` 增 `chainLength` 存实测值供审计；冲突点已登记为 OQ-01。

2. **ROADMAP.md 的 Phase 3 成功标准仍是旧口径**
   `.planning/ROADMAP.md` 里 Phase 3（标 `[x]` 完成于 2026-11-17）的 SC3 仍写「`<p:bldLst>` 中有且仅有一个 `<p:bldP>` 与之对应」，SC1 仍写 `effect:'fadeIn'` 与「既可用传入效果名也可用 presetKey」。**D3-34 已把 SC3 修订为「`grpId` 页内唯一；`<p:bldLst>` 默认不输出；输出时与 `bldP` 双向对应」**，但 ROADMAP 未同步。
   **处置**：以 CONTEXT.md 的 D3-34 为准；ROADMAP 的修订建议随本阶段一并提出（不在本阶段代码改动范围内）。

3. **`.planning/phases/03-xml/03-PATTERNS.md` 的旧数字已过期，但文件本身可引用（2026-11-27 修订）**
   它早前引用 **117 个效果名 / 168 条模板**，且引用的 `registry.ts` 行号（`resolveEffect` 在 `:1951-1963`、`resolverError` 在 `:1711-1714`、`unknownEffectError` 在 `:1721-1737`）来自**语料重建前**的文件 —— 真实 `registry.ts` 只有 **852 行**，这些行号全部错位。
   **处置（2026-11-27 修订）**：03-PATTERNS.md 已于 **2026-11-26 重建**，文件里的每一个行号都是当天从磁盘现读的，**可以引用类比**；但**行号与数字必须现读核对**，不得凭本文件的旧转述复用 —— 本文件提供的行号才是当前真值。六个计划现在都引用 03-PATTERNS.md 的 P-xx / SP-xx 段落号（段落号是稳定的，行号不是）。

4. **外部权威文档在本机不存在**
   `E:\test\ppt\analysis\传入参数说明文档\animation-format.md` —— `ls` 与 `wc` 均为空 ⇒ **§2.1 / §2.3 / §5.2 / §8 无法回读**。
   **处置**：相关口径一律以 CONTEXT.md 转述为准（D3-12 的「首个 meantime 按 click 渲染」即来自 §2.3）；§2.5 easing / §2.6 fill / §2.7 params 已被 D3-36/37/38 作废，不再依赖。

5. **`scripts/paths.cjs` 指向未跟踪文件**
   `SAMPLE_XML`（`:19`）/ `assertSampleExists`（`:54`）/ exports（`:82/:89`）指向 `动画示例.xml`（磁盘存在、135927 字节、**未进 git**）⇒ 干净检出上 `tests/animation-templates.test.cjs` 必红。
   **处置**：登记为 OQ-08，建议改读 104 页语料目录。

6. **`src/bld/animations/index.d.ts` 是构建产物不是源码**
   `.gitignore:10` 忽略 `src/bld` ⇒ 该文件不得作为证据引用。

7. **注册表「分族」两套口径不一致**
   `assert-registry-contract.cjs:86-92` 的 `EXPECTED_NAME_FAMILIES = { emphasis: 14, entrance: 64, exit: 24, path: 1 }`（**按名字前缀**）与 `MANIFEST.json` 的 `counts.byPresetClass = { entr: 56, emph: 22, exit: 24, path: 1 }`（**按模板家族**）不等价（103 = 103，但 64 ≠ 56、14 ≠ 22）。
   **处置**：Phase 3 必须把两套口径的定义写进 `03-VALIDATION.md`，否则守卫脚本与文档互相矛盾。

8. **`getEffectByPreset()` 的 `isCombo` 判据失真**
   `registry.ts:627-671` 用 `countBehaviorNodes(xml) >= 2` 判组合体，在语料下对**大量并行兄弟段模板**都为 `true`。
   **处置**：D3-39 收口后 `isCombo` 应恒 `false`（语料 0 个组合体），需要改判据或删字段。

9. **16 个红套件里有 2 个属于 Phase 5 范围**
   `animation-phase05-audit.test.cjs`（`EXPECTED_SAMPLE_COUNT = 42`，`:170`）与 `animation-validation.test.cjs`（`:523-611`）依赖 **Phase 5 的 42 页语料**。
   **处置**：登记为 OQ-09，建议本阶段 SKIP 化；不得把它们当成「Phase 3 没做好」。

---

## 6. 给规划者的落地清单（按依赖顺序）

| # | 事项 | 落点文件 | 依赖 |
|---|---|---|---|
| 1 | 扩展 `placeholderize()`：按行为节点编号产出 `__DUR_n__` / `__DELAY_n__`；隐藏型 `<p:set>` 的 delay → `__HIDEDELAY__`；`<p:set dur="1">` 排除在段编号外 | `scripts/gen-animation-templates.cjs:338-374` | — |
| 2 | `computeDefaultDuration()` 改为链长；新增 `chainLength` / `segments[]` / `hiddenDelay` 采集 | 同上 `:423-434` + 新函数 | ① |
| 3 | 生成产物扩字段：`AnimationTemplate` 加 `chainLength` / `segments` / `hiddenDelay`；MANIFEST 行加同名字段 | `scripts/gen-animation-templates.cjs:670-723`、`:725-768` | ② |
| 4 | 同步守卫脚本的硬编码断言（占位符集合、计数基线、MANIFEST 键表） | `scripts/assert-animation-templates.cjs:392-417`、`:869-945`、`:911-918`、`:1534-1568` | ③ |
| 5 | 重新生成 4 个模块 + MANIFEST，跑 `--check` / 语料对比 / `--all` | `src/animations/{entrance,emphasis,exit,path}.ts`、`src/animations/MANIFEST.json` | ④ |
| 6 | 引擎：删 combo 分支 / `__ENDDELAY__` / `maxLiteralDelay` / `endDelay`；`<p:bldLst>` 默认关闭；实现分段缩放（D3-25/28）与 `__HIDEDELAY__`（D3-30/31） | `src/animations/engine.ts`（`:1447-1468`、`:1500-1510`、`:1523-1570`、`:1588-1625`、`:1919-1964`、`:2052-2062`、`:261-273`、`:2078-2108`） | ⑤ |
| 7 | 注册表：删 4 个 compat 符号、改 params 报错文案、修正 `isCombo` | `src/animations/registry.ts:339-353`、`:600-611`、`:627-671`、`:749-831` | ⑥ |
| 8 | 引擎：删方向面死代码（`resolveDirectionKey` / `applyDirectionPreset` / `hasMotionParams` / `rewriteMotionPath` / `DIRECTION_IN_BODY_EFFECTS` / fxMotionPathLine 改写分支） | `src/animations/engine.ts:821`、`:988`、`:1011`、`:1115`、`:1142`、`:1230-1262` | ⑦ |
| 9 | 公开面：单实例键入口 + 类型镜像三处同步（`easing` 改数值 accel/decel、`params` 关闭） | `src/animations/index.ts:29-49`、`src/core-interfaces.ts:2104-2159`、`:2202-2220`、`types/index.d.ts:3020-3038` | ⑧ |
| 10 | 改写 13 个 Phase 3 套件 + 2 个 Phase 5 套件 SKIP 化 + COM 夹具 | `tests/*.test.cjs`、`tests/fixtures/com/*` | ⑨ |
| 11 | 跑 `node tests/run-all.cjs` → `17 files / 0 failed`；再跑全部脚本门 + `tsc` | — | ⑩ |

---

## RESEARCH COMPLETE

**研究完成**。本文件基于 **当前仓库实测**（语料 104 页 / 模板 103 条 / 实例键 103 个 / 占位符 9 个）撰写，取代 2026-11-17 的过期版本（168 模板 / 117 效果名 / 6 占位符）。

**已回答规划者提的 9 个问题**：Q1 生成器发射与占位符扩展点 ✅；Q2 分段结构与链长口径 ✅；Q3 MANIFEST 现状与新增字段 ✅；Q4 注册表面与 D3-39 单入口 ✅；Q5 `grpId`/`bldLst`/`cTn` 计数器 ✅；Q6 `trigger.ts` 现状与 D3-34 / 退役 combo 的影响 ✅；Q7 16 个失败套件的逐条过时刻度 ✅；Q8 `gen-xml.ts` spid 契约与复用边界 ✅；Q9 绿 / 红命令清单 ✅。

**关键结论**：(a) 解析层与触发层今天基本就绪，重点是**生成层**（`placeholderize()`）与**引擎**（分段缩放 + 去 combo + 无 bldLst）；(b) 占位符集合从 6 变 9 会打破 3 处硬编码断言，必须与生成器同批次改；(c) `node tests/run-all.cjs` 是唯一的主验收门，今天 16/17 红，其中 2 个属 Phase 5 范围；(d) D3-26 的数字与语料实测链长存在冲突，已按「CONTEXT.md 优先」登记为 OQ-01。
