---
phase: 03-xml
plan: 01
subsystem: animations
tags: [pptx, ooxml, timing, engine, placeholder, xml, typescript, slide, tracer]

requires:
  - phase: 02-animation-template-library
    provides: 168 条占位符化模板（__ID__ / __SPID__ / __GRPID__ / __NODETYPE__ / __DUR__ / __DELAY__ 六个占位符）+ 注册表查询面 resolveEffect / getTemplateByPresetKey / listEffects + escapeTemplateValue 转义函数
provides:
  - src/animations/engine.ts —— 拼装引擎 buildAnimationTiming(host, elId, config)：解析目标 → 解析效果 → 六 token 回填 → 拼出整段 <p:timing>
  - src/animations/trigger.ts —— AnimationTrigger 词表与 NODE_TYPE_BY_TRIGGER 映射（click → clickEffect / meantime → withEffect / auto → afterEffect）
  - src/slide.ts 新增 public genXmlAnimation(elId, config): string 与 public getAnimationWarnings(): string[]
  - src/core-interfaces.ts 与 types/index.d.ts 双写公开类型 AnimationConfig（effect / presetKey / duration / delay / trigger / type / easing / fill / params + 索引签名）
  - tests/animation-engine.test.cjs —— Phase-3 断言入口（brief / check / checkTrue + countMatches / attrsOf / ctnIds / parDepth / sliceBetween + makeSlide / makeObject / realSlide），63 条断言全绿
affects: [03-02-multi-effect, 03-03-trigger-nesting, 03-04-params-face, 04-public-animation-api, 05-com-verification]

actuals:
  tokens: 11462
  tasks: 3
  commits: 3

plan_head_before: c20c5c8ed325cdef0410af7f00a1be6c06e55e24
plan_head_after: 13d6081a5e81ac51153bdc8b8e3f62fa2f9bca0a

tech-stack:
  added: []
  patterns:
    - 引擎只做 token 级替换、不重建任何 <p:cTn>（模板自带的 accel / decel / nodePh 属性原样保留）
    - 目标解析只读 host._slideObjects[i].options.id，spid = 全局索引 + 2（与写盘同源），不建 id→spid 映射表
    - 引擎自产错误统一 ERROR: genXmlAnimation() error: ；注册表的错误原样上抛，不 catch 不改写
    - Slide 上第一个不返回 this 的方法：返回 XML 字符串，警告另走 getAnimationWarnings() 通道
    - 查表逻辑一律留在 registry.ts：引擎不另建查询入口、不加索引、不加缓存

key-files:
  created:
    - src/animations/engine.ts
    - src/animations/trigger.ts
    - tests/animation-engine.test.cjs
  modified:
    - src/animations/index.ts
    - src/slide.ts
    - src/core-interfaces.ts
    - types/index.d.ts
    - tests/animation-templates.test.cjs

key-decisions:
  - "D3-24 收窄：扫描侧只匹配非空字符串 options.id —— 图片路径恒定写入 id: opt.id || ''，把 '' 当有效 ID 会让任意一张没有自定义 ID 的图片命中；调用方把 '' 作为 elId 传入时仍按无效 ID 抛错"
  - "空配置 / effect 与 presetKey 双给 / 两者都不给，三种意图不明确的情况一律抛错，不返回空壳 <p:timing>（与 TPL-06「不静默」同精神）"
  - "节点定位规则：唯一带 presetID= 的那个最内层 <p:cTn>，定位方式是找 presetID= 所在的那一段，绝不用「第一个 cTn」（外层 cTn 在最前面）"
  - "token 级替换，不注入属性：没有 __GRPID__ 的模板不会被塞进 grpId、没有 __DUR__ 的模板不会被塞进 dur"
  - "__DELAY__ 按位置替换：以 presetID= 出现位置为界，之前的（中层 par）替换成 0，之后的（最内层行为 par）替换成配置的 delay（D3-14，总延迟 = 配置值，不做 2×）"
  - "注册表的错误不重写：未知效果名 / 未知 presetKey 由注册表自己抛，引擎不 catch、不改写前缀（调用方看到的是 ERROR: resolveEffect() error:）"
  - "fill 本计划不动：模板里 presetID= 那个 cTn 的 fill=\"hold\" 原样保留，D3-13 的推导与覆写放在 03-04"
  - "公开形态定为 slide.genXmlAnimation(elId, config)（D3-01），返回 XML 字符串；降级 / 警告落到 slide 实例，由 getAnimationWarnings() 取出（D3-22）"

patterns-established:
  - "假 slide 工厂 makeSlide(objects) + 真实 Slide 工厂 realSlide(objects)：引擎只靠 _slideObjects 读目标，测试因此可以在不写盘的前提下驱动它"
  - "XML 结构断言一律用字符串扫描（countMatches / attrsOf / ctnIds / parDepth / sliceBetween）—— 仓内没有 XML 解析器，不引第三方依赖"
  - "错误分支断言用「调用 → 收异常」的一对返回值（generate(slide, elId, config)），既断言了抛错也断言了消息前缀与点名内容"
  - "SC 编号桩在实现时升级为真断言，并在注释里写明剩余部分归属哪个计划，文件始终保持绿"

requirements-completed: [GEN-01, GEN-02, TPL-06, TRG-01, TRG-03]

coverage:
  - id: D1
    description: "Phase-3 断言入口就位：tests/animation-engine.test.cjs 带断言层（brief / check / checkTrue）、XML 字符串工具层（countMatches / attrsOf / ctnIds / parDepth / sliceBetween）与假 slide 工厂（makeSlide / makeObject / realSlide），进程内加载 src/animations/*.ts 与 src/slide.ts，不依赖构建产物与任何外部样本"
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（ALL PASS: 63/63 checks passed）"
        status: pass
    human_judgment: false
  - id: D2
    description: "公开类型 AnimationConfig 双写就位：src/core-interfaces.ts 与 types/index.d.ts 字段名 / 顺序 / 可选性 / 类型逐一对应（duration 必填、params 为 Record<string, string>、trigger 三值联合、type 四值联合、fill 两值联合、索引签名 [key: string]: unknown），双写守卫由六个名字覆盖"
    requirement: GEN-01
    verification:
      - kind: unit
        ref: "node tests/animation-templates.test.cjs（the dual-write assertion covers the six animation type names / 两侧都不含 addAnimation）"
        status: pass
      - kind: unit
        ref: "node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit（退出码 0）"
        status: pass
    human_judgment: false
  - id: D3
    description: "目标解析精确匹配非空 options.id，spid = 对象全局索引 + 2；0 命中 / 多命中 / 类型不支持（table / media / online / tablecell / notes）三类分别抛错并点名 ID 与命中个数"
    requirement: GEN-02
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC2 断言组 + D3-03 断言组：missing-id / 空 ID / 重复 ID / 五种不支持类型）"
        status: pass
    human_judgment: false
  - id: D4
    description: "效果解析只走注册表：未知效果名由 resolveEffect 自己抛错并列出全部 117 个可用名，前缀 ERROR: resolveEffect() error: 原样到达调用方；duration 缺失即报错并给出该模板的 defaultDuration（500ms）作建议"
    requirement: TPL-06
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（TPL-06 断言组 + D3-16 断言组）"
        status: pass
    human_judgment: false
  - id: D5
    description: "六 token 回填 + 整段 <p:timing> 外壳：tmRoot=1 / mainSeq=2 固定，模板 cTn@id 从 3 起顺序分配（entr:10:0 命中 3..7），grpId 从 0 起，每效果一条 <p:bldP spid grpId animBg=\"1\"/>，替换后无任何 __ 残留"
    requirement: GEN-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC1 / SC3 断言组：外壳、id=3..7、bldLst 一一对应、占位符零残留）"
        status: pass
    human_judgment: false
  - id: D6
    description: "触发词表与 nodeType 映射就位：click → clickEffect、meantime → withEffect、auto → afterEffect；nodeType 只落在带 presetID= 的那段 cTn 上，模板外层 / 中层 par 的 cTn（id=3 / id=4）不带 nodeType"
    requirement: TRG-03
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（SC4（click 行）断言组：带 nodeType 的 cTn 恰好是 id 1 / 2 / 5）"
        status: pass
    human_judgment: false
  - id: D7
    description: "警告通道就位：slide.genXmlAnimation() 把降级 / 警告写进本页实例，slide.getAnimationWarnings() 取回副本（降级效果 flipInX 的警告可取）"
    requirement: TRG-01
    verification:
      - kind: unit
        ref: "node tests/animation-engine.test.cjs（D3-22 断言组：默认空数组 + flipInX 降级警告落地）"
        status: pass
    human_judgment: false
  - id: D8
    description: "生成出来的 <p:timing> 能被真实 PowerPoint 接受，并按 clickEffect 的语义播放"
    verification: []
    human_judgment: true
    rationale: "仓内没有 COM 环境，样本 82/82 条效果都是 clickEffect、没有 with / after 先例；本计划只能断言 XML 形状，实际播放与文件可打开性属 Phase 5 的 COM 实测出口"

duration: 147min
completed: 2026-11-17
status: complete
---

# Phase 3 Plan 01: XML 拼接引擎与触发时序 — 接缝与最小纵切 Summary

**用最薄的一条纵切证明「自定义 ID → 数字 spid → 模板占位符回填 → 整段 `<p:timing>` 字符串」这条链路是通的：一条 click 效果真的能出 XML，测试断言它**

## Performance

- **Duration:** 147 min
- **Started:** 2026-11-17T12:34:47+08:00
- **Completed:** 2026-11-17T15:02:14+08:00
- **Tasks:** 3
- **Files modified:** 8

## Accomplishments

- **接缝打通（最薄纵切）**：`src/animations/engine.ts` 的 `buildAnimationTiming(host, elId, config)` 把「自定义 ID + 一条配置」拼成整段 `<p:timing>` —— 外壳是 `<p:timing><p:tnLst><p:par><p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">…<p:cTn id="2" dur="indefinite" nodeType="mainSeq">…`，内层是模板原封不动的三层 par 骨架（cTn@id 从 3 起顺序分配），收尾是 `</p:tnLst><p:bldLst><p:bldP spid="2" grpId="0" animBg="1"/></p:bldLst></p:timing>`。
- **目标解析与写盘同源**：精确匹配 `slide._slideObjects[i].options.id`（大小写敏感、只认非空串），`spid = 全局索引 + 2`；0 命中 / 同页多命中 / 类型不支持（`table` / `media` / `online` / `tablecell` / `notes`，它们的编号与 `idx + 2` 不同源）三类一律抛错并点名 ID 与命中个数。
- **六 token 回填，不重建节点**：`__ID__`（按出现顺序取同一个计数器的下一个值）、`__SPID__`、`__GRPID__`、`__NODETYPE__`、`__DUR__` 全部走 `escapeTemplateValue()`；`__DELAY__` 按位置替换 —— 以 `presetID=` 出现位置为界，之前的（中层 par）固定 `0`，之后的（最内层行为 par）才是配置值（D3-14）。
- **注册表是唯一权威**：未知效果名由 `resolveEffect` 自己抛错并列出全部 117 个可用名，前缀 `ERROR: resolveEffect() error:` 原样到达调用方 —— 引擎不 catch、不改写（TPL-06 / T-03-08）。
- **公开入口落地**：`slide.genXmlAnimation(elId, config)` 返回 XML 字符串（Slide 上第一个不返回 `this` 的方法），降级 / 警告落到本页实例，由 `slide.getAnimationWarnings()` 取回（D3-22 / T-03-11）。
- **公开类型双写**：`AnimationConfig` 在 `src/core-interfaces.ts` 与 `types/index.d.ts` 两侧逐字段镜像，`duration` 必填（D3-16），索引签名 `[key: string]: unknown` 容忍真实载荷里带的 `id` / `groupId` / `extensions`；双写守卫的名字从五个扩到六个，D-16 守卫（两侧都不含 `addAnimation`）仍然绿。
- **测试骨架先立**：Wave 0 的 `tests/animation-engine.test.cjs` 先以「红但可运行」落地（T1 结束时 run-all 报 1 个文件失败），T3 再把 SC1–SC5 的骨架桩换成 63 条真断言并转绿。

## Task Commits

Each task was committed atomically:

1. **Task 1: 建立 Phase-3 引擎测试文件与 XML 字符串工具（红但可运行）** - `ce728a48` (test)
2. **Task 2: 双写公开类型 AnimationConfig 并扩展 KNOWN_NAMES** - `25f70d19` (feat)
3. **Task 3: 打通最小纵切 —— 一条 click 效果 → 完整 `<p:timing>` 字符串** - `13d6081a` (feat)

**Plan metadata:** （本文件与 STATE / ROADMAP 的收尾提交）

## Files Created/Modified

- `src/animations/engine.ts` - 拼装引擎：`buildAnimationTiming(host, elId, config)`、`AnimationHost`、`AnimationBuildResult`；目标解析 / 效果解析 / 六 token 回填 / 外壳拼装 / 错误契约
- `src/animations/trigger.ts` - `AnimationTrigger` 词表与 `NODE_TYPE_BY_TRIGGER`（click → clickEffect / meantime → withEffect / auto → afterEffect）
- `src/animations/index.ts` - barrel 增导 `buildAnimationTiming` 与两个类型；头注释「不增删对外导出」那条改写成 Phase-3 口径
- `src/slide.ts` - 新增 `genXmlAnimation(elId, config): string`、`getAnimationWarnings(): string[]` 与私有字段 `_animationWarnings`
- `src/core-interfaces.ts` - Phase-2 动画类型块末尾新增 `export interface AnimationConfig`
- `types/index.d.ts` - 对外镜像块末尾镜像同一接口（缩进 2 空格、保留 `export`）
- `tests/animation-engine.test.cjs` - Phase-3 断言入口：断言层 + XML 字符串工具层 + 假 slide 工厂 + 63 条断言
- `tests/animation-templates.test.cjs` - `KNOWN_NAMES` 追加 `AnimationConfig`（五个 → 六个），双写断言同步

## Verification

| 命令 | 结果 |
|------|------|
| `node tests/animation-engine.test.cjs` | ALL PASS: **63/63** checks passed（退出码 0） |
| `node tests/run-all.cjs` | **7 files / 0 failed**（退出码 0） |
| `node node_modules/typescript/bin/tsc --noEmit`（`--max-old-space-size=8192`） | 退出码 0 |
| `node tests/animation-templates.test.cjs` | ALL ANIMATION TEMPLATE TESTS PASS（退出码 0） |
| `node tests/animation-registry.test.cjs` | ALL PASS: 1555/1555（退出码 0） |
| `node tests/animation-exit.test.cjs` | ALL ANIMATION EXIT TESTS PASS（退出码 0） |
| `node tests/animation-direction.test.cjs` | ALL PASS: 100/100（退出码 0） |
| `node tests/animation-params.test.cjs` | ALL PASS: 48/48（退出码 0） |
| `node scripts/gen-animation-templates.cjs --check` | 退出码 0（生成物与模板库一致） |

> 类型闸门的命令形态见「Issues Encountered」：`npx tsc --noEmit` 在本机会因 npx 拉起的多个 node 子进程各吃到受限默认堆而 OOM（exit 134），改用同一个编译器的直接调用形式后退出码 0 —— 改动前后行为一致，不是类型错误。

## Threats Implemented

本计划承接 03-VALIDATION.md 预登记的七条 STRIDE 威胁（编号与含义在 Phase 3 内固定，未改写）：

| Threat ID | 处置 | 本计划里的落点 |
|-----------|------|----------------|
| T-03-01 | Mitigate | effect / presetKey 二选一且非空，否则抛错；效果解析只走注册表，未知名字由注册表抛错并列出全部可用名，不静默降级 |
| T-03-02 | Mitigate | 精确匹配非空 `options.id`；0 命中 / 多命中 / 类型不支持三类分别抛错并点名 elId；spid = 全局 idx + 2，不接受调用方直接传 spid |
| T-03-08 | Mitigate | 引擎**不 catch** 注册表的错误，原始消息（含被拒名字与全部 117 个可用名）原样到达调用方 |
| T-03-11 | Mitigate | 引擎返回 warnings，`slide.genXmlAnimation()` 落到 `_animationWarnings`，`getAnimationWarnings()` 可取；不静默丢弃 |
| T-03-15 | Mitigate | 回显前转义（`escapeForMessage`）；错误消息只含本次调用的输入与命中个数，不带整页对象清单 |
| T-03-16 | Mitigate | `templateMetaFor` 用 `Object.prototype.hasOwnProperty.call(table, presetKey)` 判定命中；`__proto__` / `constructor` / `prototype` 命中不到任何模板；触发词表同样用 `hasOwnProperty` 守卫 |
| T-03-17 | Mitigate | 只做 token 级替换，不重建 `<p:cTn>`；替换后不得残留 `__`（断言「占位符一个都不残留」） |

## Decisions Made

- **D3-01**：公开调用形态定为 `slide.genXmlAnimation(elId, config)`（Slide 方法，返回 XML 字符串），不采用自由函数形态。
- **D3-02**：spid 取 `slide._slideObjects` 全局索引 + 2，与写盘同源，不另建 id→spid 映射表。
- **D3-03**：目标解析失败（找不到 / 同 ID 多个 / 类型不支持）一律抛错，不取第一个、不静默跳过。
- **D3-04**：引擎自产错误统一 `ERROR: genXmlAnimation() error: …`；注册表的错误原样上抛。
- **D3-05**：返回整段 `<p:timing>`（含 tmRoot / mainSeq 骨架、`<p:tnLst>`、`<p:bldLst>`），不是片段。
- **D3-06**：id 计数器在每次调用内部完成 —— tmRoot=1、mainSeq=2 固定，效果 cTn@id 从 3 起，grpId 从 0 起；不跨调用续接。
- **D3-07**：`<p:bldLst>` 每效果一条 `<p:bldP spid grpId animBg="1"/>`，接在 `</p:tnLst>` 之后。
- **D3-10 / TRG-01**：触发语义只靠 nodeType 区分（`clickEffect` / `withEffect` / `afterEffect`），条件沿用模板的 `<p:cond delay="…"/>`。
- **D3-14**：delay 只落最内层行为 par 的 `<p:cond delay="…">`，中层 par 的 cond 固定 0，总延迟 = 配置值。
- **D3-16**：duration 必填，缺失即报错并给出该模板的 defaultDuration（`fadeIn` → 500ms）作建议值。
- **D3-17**：click 效果沿用模板三层 par 骨架，引擎只替换六个占位符并改写 nodeType，不重造骨架。
- **D3-20**：效果名与 presetKey 双入口（`resolveEffect` / `getTemplateByPresetKey`）；presetKey 入口的端到端断言在 03-04 补齐。
- **D3-22**：`genXmlAnimation()` 仍返回 XML 字符串；warnings 落到 slide 实例，由 `getAnimationWarnings()` 取出。
- **D3-24**：解析直接读 `slide._slideObjects[i].options.id`，精确匹配、大小写敏感；扫描侧收窄为「只匹配非空 id」，调用方传入的 `''` 仍报错。

### 本计划做出的口径决定

1. **空配置 / 双入口冲突一律抛错**：空数组、既无 effect 又无 presetKey、同时给 effect 与 presetKey —— 三种都是「意图不明确」，抛错比猜一个更诚实。
2. **节点定位规则**：唯一带 `presetID=` / `presetClass` / `presetSubtype` / `grpId` / `nodeType` 的节点是模板里最内层那个 `<p:cTn>`；定位方式是找 `presetID=` 所在的那一段，**绝不**用「第一个 cTn」。
3. **token 级替换，不注入属性**：没有 `__GRPID__` 的模板（emph:1:2、emph:7:2）不会被塞进 grpId 属性；没有 `__DUR__` 的模板（entr:11:0）不会被塞进 dur 属性。
4. **注册表的错误不重写**：未知效果名 / 未知 presetKey 由注册表自己抛，引擎不 catch、不改写前缀。
5. **fill 本计划不动**：模板里 `presetID=` 那个 cTn 的 `fill="hold"` 原样保留；D3-13 的推导与覆写放在 03-04。

### 计划留下的两条 ASSUMPTION（未验证，随本计划带过）

- **SC1 的示例省略了 duration**：ROADMAP SC1 写作 `genXmlAnimation('card-a', {effect:'fadeIn'})`，而 D3-16 要求 duration 必填。本计划按 D3-16 实现（缺 duration 抛错并给 defaultDuration 作建议），SC1 的示例读作「省略了 duration 的简写」，实际调用必须带 duration。
- **GEN-05 的 bldP 唯一性口径**：同一元素被多个效果动画时，D3-07「每效果一条 `<p:bldP>`」会产出多条同 spid 不同 grpId 的 `<p:bldP>`；MS-OE376 的 bldP 唯一性按 (spid, build) 判定。本计划按 D3-07 实现，兼容性留到 Phase 5 的 COM 实测复核。

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 2 - Missing Critical] 给 `delay` 与 `trigger` 补上入口校验**
- **Found during:** Task 3（引擎实现）
- **Issue:** 计划 T3 的参数面只钉了 `duration` 必填（D3-16）。若 `delay` 传 NaN 或负数，会被原样写进 `<p:cond delay="…">`；若 `trigger` 传未知值，`NODE_TYPE_BY_TRIGGER[trigger]` 会是 `undefined`，最终渲染出 `nodeType="undefined"` —— 两者都是非法 OOXML，且属于「静默产出一份坏 XML」。
- **Fix:** 引擎补两处入口校验：`delay` 必须是 ≥ 0 的有限毫秒数、`trigger` 只能是 click / meantime / auto，都用引擎自己的 `ERROR: genXmlAnimation() error:` 契约抛错。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` 退出码 0；`tsc --noEmit` 退出码 0
- **Committed in:** `13d6081a` (part of task commit)

**2. [Rule 1 - Bug] `src/slide.ts` 的行尾被整文件改成 CRLF**
- **Found during:** Task 3（编辑 `src/slide.ts` 时）
- **Issue:** HEAD 里的 `src/slide.ts` 是纯 LF，编辑工具写回时把整文件转成 CRLF，`git diff --numstat` 变成 307 增 / 272 删 —— 一次功能改动会裹进整文件行尾变更，正是 Phase 2 记录的 WR-01（仓内 EOL 混用、无 `.gitattributes`）那笔技术债。
- **Fix:** 把工作区文件归一回 LF（与 index 一致），diff 收敛成 35 增 / 0 删。仓库级的 EOL 策略仍不在本计划范围内（见「Deferred」）。
- **Files modified:** `src/slide.ts`
- **Verification:** `git diff --numstat src/slide.ts` → `35  0`
- **Committed in:** `13d6081a` (part of task commit)

**3. [Rule 2 - Missing Critical] combo 效果按 D3-23 的循环已就位（03-02 的断言仍待补）**
- **Found during:** Task 3（引擎实现）
- **Issue:** 计划的 T3 描述是「一个效果 → 一段 par」，而 D3-19 / D3-23 把 combo 效果（`backIn*` / `backOut*`）的展开归给 03-02 Task 3。若引擎只取 `presetKeys[0]`，多 presetKey 的效果会被悄悄截断成第一段 —— 这正是本计划 `prohibitions` 里点名禁止的「悄悄截断」。
- **Fix:** 引擎按「一个效果 → 若干段 par（共用同一个 grpId）+ 一条 `<p:bldP>`」实现（D3-23 的口径），不截断；03-02 Task 3 仍需为这条路径补断言（见「Deferred」）。
- **Files modified:** `src/animations/engine.ts`
- **Verification:** `node tests/animation-engine.test.cjs` 退出码 0
- **Committed in:** `13d6081a` (part of task commit)

---

**Total deviations:** 3 auto-fixed (1 bug, 2 missing-critical)
**Impact on plan:** 三处都是「不让引擎悄悄产出坏结果」所必需的修正，没有扩大产品范围：`src/animations/engine.ts` 仍是单效果纵切，多效果不变量、嵌套与参数面留给 03-02 / 03-03 / 03-04。

## Deferred to later plans

**明确不在本计划范围内**（本计划只打通接缝，不提前实现）：

- **03-02（Wave 1）** —— 多效果数组口径的完整不变量：GEN-04（全部 `<p:cTn @id>` 由同一个计数器分配、页内不重复）与 GEN-05（每个 grpId 页内唯一、`<p:bldLst>` 与之一一对应，双向断言）。本计划的引擎已按数组顺序逐个拼（grpId 从 0 递增、每效果一条 `<p:bldP>`），但**断言**属 03-02 Task 2；D3-19 / D3-23 的 combo 断言属 03-02 Task 3。
- **03-03（Wave 2）** —— 触发嵌套：D3-09（with / after 只保留带 `presetID=` 的最内层行为 par）、D3-11（向上找到最近的 click 组拥有者）、D3-12（页内首个 `afterEffect` 抛错、首个 `meantime` 按 click 渲染）。本计划只实现 **click 行**：`NODE_TYPE_BY_TRIGGER` 的三个值已就位，`meantime` / `auto` 目前仍作为顶层 `<p:par>` 渲染，嵌套树未做。
- **03-04（Wave 3）** —— 参数面：`easing` / `fill` 的校验与渲染（fill 按 §2.6 推导并对 `presetID=` 那个 cTn 定点覆写，D3-13）、`params` 白名单、`type` 家族一致性（D3-18）、presetKey 入口与效果名入口的逐字节一致性断言（D3-20）。本计划只做了 `duration` 必填（D3-16）与 `delay` / `trigger` 的入口校验。
- **Phase 4** —— 写盘注入（把 `<p:timing>` 放进 `slideX.xml`）、公开的 `slide.addAnimation`（D-16）、`easing` / `params` 的 inline style 落地（D3-15）。
- **Phase 5** —— COM 实测：真实 PowerPoint 是否接受这份 XML、`clickEffect` 是否按预期播放、同一元素多效果时多条 `<p:bldP>` 的兼容性复核。
- **仓库级** —— `src/*.ts` 的行尾统一策略（无 `.gitattributes`，EOL 混用）仍属 WR-01 的仓库级决策，本计划只保证自己的改动不引入新的行尾噪声。

## Issues Encountered

- **`npx tsc --noEmit` 在本机 OOM（exit 134）**：`npx` 会拉起多个 node 子进程，每个都吃到受限的默认堆，几秒后 `JavaScript heap out of memory`。同一个编译器直接调用 `node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit` 退出码 0 —— 是执行环境的堆上限问题，不是类型错误（改动前后行为一致）。类型闸门因此改用直接调用形式；Phase 5 上 CI 需要复核一次 `npx tsc --noEmit` 的写法。
- **执行会话两次被中断**：T3 的实现完成后、执行会话被宿主中断并恢复，已核对工作区状态（`src/slide.ts` 仍是 35 增 / 0 删的干净 LF diff、四个新改文件内容完整、63/63 断言全绿），未重做已提交的工作。
- **`src/slide.ts` 的行尾**：见 Deviations 第 2 条。

## Known Stubs

无。计划里刻意留空的部分（多效果不变量、触发嵌套、参数面）已在「Deferred to later plans」逐条点名并归属到具体计划，不是静默留白。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- **03-02 可以直接开工**：引擎已经按「一个效果 → 若干段 par + 一条 `<p:bldP>`」的形态组织，配置数组入口（`config[]`）已存在且按顺序拼，grpId 从 0 递增；03-02 要补的是 GEN-04 / GEN-05 的不变量断言，以及 combo 展开的断言。
- **03-03 可以直接开工**：`NODE_TYPE_BY_TRIGGER` 三个值已就位，`src/animations/trigger.ts` 的文件头注释已经写明「嵌套树在 03-03 补」；嵌套需要的是「只保留带 `presetID=` 的最内层 par」这一层切分逻辑，模板原文与定位规则都已在本计划立好（`presetID=` 所在的那一段）。
- **03-04 可以直接开工**：模板元数据（`presetClass` / `defaultDuration`）已由 `templateMetaFor` 统一提供，presetKey 入口（`getTemplateByPresetKey`）已接通；03-04 要补的是 presetKey 入口与效果名入口的逐字节一致性断言、以及 `fill` 的定点覆写。
- **Phase 4 的接缝已通**：`slide.genXmlAnimation(elId, config)` 是公开的、可直接调用的拼装入口，Phase 4 只需在写盘层调用它一次并把结果注进 `slideX.xml`（D3-08）。

## Self-Check: PASSED

- 三个任务提交都是当前 HEAD 的祖先：`ce728a48`、`25f70d19`、`13d6081a`；`git rev-list --count c20c5c8e..HEAD` = 3，与 frontmatter 的 `actuals.commits` 一致。
- 计划头账本核对：`plan_head_before` = `c20c5c8ed325cdef0410af7f00a1be6c06e55e24`，`plan_head_after` = `13d6081a5e81ac51153bdc8b8e3f62fa2f9bca0a`（= 收尾时的 HEAD）。
- 验证命令在收尾时重跑，退出码均为 0：`node tests/animation-engine.test.cjs`（ALL PASS: 63/63 checks passed）、`node tests/run-all.cjs`（7 files / 0 failed）、`node --max-old-space-size=8192 node_modules/typescript/bin/tsc --noEmit`（无类型错误）。
- 产物齐备且已入提交：`src/animations/engine.ts`、`src/animations/trigger.ts`、`src/animations/index.ts`、`src/slide.ts`（T3 / `13d6081a`），`src/core-interfaces.ts`、`types/index.d.ts`、`tests/animation-templates.test.cjs`（T2 / `25f70d19`），`tests/animation-engine.test.cjs`（T1 / `ce728a48` 起，T3 追加断言）。
- ROADMAP：`03-01-PLAN.md` 在 Wave 0 下已勾选为 `[x]`；Phase 3 的 Progress 行由 `gsd_run query roadmap.update-plan-progress 03` 按磁盘事实写成 `1/4 | In Progress` —— 4 个计划里只有 1 个带 SUMMARY，阶段未完成，所以状态不是 Complete（计划级完成由那一行 `[x]` 表达）。
- REQUIREMENTS：本计划只把 **GEN-02** 与 **TPL-06** 标为 Complete（`requirements ready-ids` 判定为 ready）；**GEN-01 / TRG-01 / TRG-03** 仍被同阶段的 03-02 / 03-03 承接，按同一闸门保持 Pending。frontmatter 的 `requirements-completed` 记的是本计划覆盖到的需求面，与 REQUIREMENTS.md 的勾选口径两回事。

---
*Phase: 03-xml*
*Completed: 2026-11-17*
