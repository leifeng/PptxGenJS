# 04-PATTERNS.md — Phase 04「幻灯片动画 API、写盘注入与扩展参数」模式映射

**Mapped:** 2026-12-01
**Files analyzed:** 13 个待改文件 + 14 个必须保留的既有面
**Analogs found:** 13 / 13（本阶段**无 NEW 文件**；全部改动落在既有文件的既有函数上）

> **本文件是「重规划轮」的模式映射，不是绿地建模。**
>
> Phase 4 的主体交付（D-01…D-16、D-23、SC5）已于 2026-11-18 实现完毕，4 个 PLAN 归档在
> `.planning/archive/phase-04-2026-11-18/`。本轮（2026-12-01）**只补三处校准差距**：
>
> | # | 差距 | 落点 |
> |---|------|------|
> | 1 | `type` 语义 → **路线 A**：库内**不读、不验、不透传** `config.type`；族恒等于注册表的 `presetClass` | `src/animations/registry.ts` + `src/animations/engine.ts` + `src/gen-xml.ts` + 两份公开类型镜像 + 契约守卫 + 6 处测试断言 |
> | 2 | 拆掉写盘期 `extensions.effectOptions.direction` 读取路径（活路径，会让整页 ctx 退化为 `{pageNumber}`） | `src/gen-xml.ts` `readAnimationDirection` |
> | 3 | 补回归用例：上游 `animations[]` 整段原样传入；上游 `type:'in'` 落在 8 条 `entrance_spin_*` 上不抛错、族仍 `attention` | `tests/animation-api.test.cjs` / `tests/animation-params.test.cjs` / `tests/animation-registry.test.cjs` / `tests/animation-extended.test.cjs` |
>
> **路线 A 的三条锁定边界（orchestrator 已拍板，规划者不得改写）**：
> 1. `AnimationConfig.type` **保留在公开类型里**（被容忍、不影响族）；
> 2. `E-ANIM-103`（TYPE_MISMATCH）/ `E-ANIM-107`（INVALID_TYPE）**错误码定义保留** ——
>    这样契约守卫的 `EXPECTED_ERROR_CODES` 结构不 churn；**但**「`type` 与族不符 ⇒ 抛错」这条**断言**必须消失；
> 3. **不引入 warning**（D-21：上游分类对渲染没有影响，报警只是噪音）。
>
> **已实现且必须保留的面**（不要重做、不要顺手重构）：D-01 `addAnimation(elId, config): this`、D-02 每条配置可带自己的
> `elId`、D-03 同页多次调用汇成一棵 `<p:timing>`、D-04 `genXmlAnimation` 降级、D-05 调用即验、D-06 写盘期解析失败抛错、
> D-07 `</p:clrMapOvr>` 之后注入、D-08/SC5 逐字节不变、D-09 `_animationEntries` 收集区、D-10/D-11/D-12 方向面物理退役、
> D-13/D-14/D-15 扩展参数四属性落层、D-16 数值型 easing、D-17 `extensions` 兼容读取、D-23 `emitBuildList` 保持内部、
> SC1–SC4。见 §「Existing Patterns — MUST PRESERVE」。

---

## 0. 阅读须知（口径与黑名单）

- **权威顺序**：① `.planning/phases/04-api/04-CONTEXT.md` 的锁定决策 D-01…D-25 → ② `.planning/phases/04-api/04-RESEARCH.md`
  的差距清单 → ③ `src/*.ts` 与 `tests/*.cjs` 现状 → ④ 仓外 `E:\git\pptist-react` 的上游契约。
- **本文件里每一个行号都是 2026-12-01 从磁盘现读的**（磁盘上 `registry.ts` 624 行、`engine.ts` 2287 行、
  `gen-xml.ts` 2701 行、`slide.ts` 572 行、`core-interferences.ts` 2401 行、`types/index.d.ts` 3212 行、
  `scripts/assert-registry-contract.cjs` 790 行）。**禁止凭记忆写行号。**
- **`src/bld/**` 是构建产物**（`.gitignore:10` 含 `src/bld`，`git ls-files -- src/bld` = 0 条）——
  **不是任何证据**。本文件不引用它。
- **`dist/**` 同样是产物**（`.gitignore:22` 含 `dist`；`git ls-files -- dist` 有 6 条历史遗留条目，
  最后一次改动是 `9359badf` 语料重建）。**本阶段不动 `dist/`**（见 §「不动的文件」）。
- **过期数字黑名单**：117 效果名、168 模板、42 退场模板、`entr:10:0` 三元组键、`fadeIn` 等旧 PPTist 名。
  正确口径：**103 模板 / 103 实例键 / 4 族 = entr 56 + emph 22 + exit 24 + path 1**。
- **两套族口径不要混**：
  - 按**模板 presetClass**（= OOXML 家族，**本阶段是唯一权威**）：entr 56 / emph 22 / exit 24 / path 1；
  - 按**实例键名字前缀**（= 错误信息里的清单分组）：emphasis 14 / entrance 64 / exit 24 / path 1。
  - 差出来的 8 条就是 `entrance_spin_*`（名字在 entrance 族、`presetClass` 却是 emph ⇒ 族 `attention`）。

---

## File Classification

角色取值：**controller / service / model / utility / config / test**。
「数据流」列写出**真实的数据来源 → 消费方**。

| # | 路径 | 角色 | 数据流 | 本轮状态 |
|---|---|---|---|---|
| M-01 | `src/animations/registry.ts` | service（注册层） | 效果名 → `ANIMATION_REGISTRY` → `ResolveResult`（模板正文 + 族） | **MODIFIED**（差距 1：拆 `type` 断言 + `VALID_TYPES` 死码 + 4 处注释） |
| M-02 | `src/animations/engine.ts` | service（拼装层） | `AnimationConfig` + `AnimationHost` → `<p:timing>` XML | **MODIFIED**（差距 1：去 `type` 透传 + 去 presetKey 入口的 type 断言 + 注释） |
| M-03 | `src/gen-xml.ts` | service（写盘层） | slide → `<p:sld>` XML + 静态校验 ctx | **MODIFIED**（差距 1 去 `type` 透传；差距 2 删 `readAnimationDirection` + 2 个 import 变死码） |
| M-04 | `src/core-interfaces.ts` | model（公开类型镜像 1/2） | `AnimationConfig` / `ResolveOptions` 的公开契约 | **MODIFIED**（差距 1：`type` 字段语义注释 + `ResolveOptions` 注释 + `addAnimation` 注释） |
| M-05 | `types/index.d.ts` | model（公开类型镜像 2/2） | 同 M-04，**必须逐字一致** | **MODIFIED**（同 M-04） |
| M-06 | `scripts/assert-registry-contract.cjs` | test（契约门） | registry.ts 运行期导出面 + 错误码 + 7 个错误站点 | **MODIFIED**（差距 1：`EXPECTED_ERROR_CODES` 结构不变，3 段断言翻面） |
| M-07 | `tests/animation-api.test.cjs` | test | slide 实例 → 收集区 / 写盘 XML | **MODIFIED**（差距 1 翻 1 处 + 差距 3 加 1 组） |
| M-08 | `tests/animation-params.test.cjs` | test | registry `resolveEffect` → 抛错形态 | **MODIFIED**（差距 1 翻 4 处） |
| M-09 | `tests/animation-registry.test.cjs` | test | registry 表本身 + 3 条查询路径 | **MODIFIED**（差距 1 翻 1 处 + 差距 3 加 1 组） |
| M-10 | `tests/animation-extended.test.cjs` | test | 扩展参数 → 行为树属性 | **MODIFIED**（差距 3 加 1 组「写盘期 ctx 不降级」） |
| M-11 | `tests/animation-validation.test.cjs` | test | 校验器 7 条规则 + 写盘闸门 | **MODIFIED（可选）**（差距 3 的 ctx 断言也可放这里；与 M-10 二选一或都放） |
| M-12 | `src/slide.ts` | controller（幻灯片面） | `addAnimation` → `_animationEntries` | **MODIFIED（仅注释）**：`:302` 提到「type 与家族是否一致」需订正 |
| M-13 | `.planning/PROJECT.md` | config（项目事实表） | 文档 | **MODIFIED（可选，doc-only）**：`:164` 的「参数面」行与 D-19/D-21 冲突（RESEARCH Q3） |

### 明确**不改**的文件（只读复用 / 必须保留）

| 路径 | 为什么不能动 |
|---|---|
| `src/animations/MANIFEST.json` + `entrance.ts` / `emphasis.ts` / `exit.ts` / `path.ts` | 生成物；本阶段模板层零改动 ⇒ `gen:animations:check` 必然逐字节不变 |
| `src/animations/trigger.ts` | 触发树（D3-11 / D3-12）与 `type` 无关 |
| `src/animations/validate.ts` | R6/R7 只吃 ctx 的 `(presetClass, presetID)`；ctx 由 `getRegistryEntry` 派生，**不经过 `config.type`** |
| `src/animations/index.ts` | barrel；导出面无变化（`resolveEffect` 签名不变、`validateAnimationConfig` 仍导出） |
| `scripts/gen-animation-templates.cjs` / `assert-animation-templates.cjs` / `compare-wps-corpus.cjs` / `assert-publish-surface.cjs` | 与三处差距无关（`.cjs` 注释块除外，见 M-06 改点 5） |
| `tests/run-all.cjs` / `tests/load-animation-module.cjs` | 发现逻辑 / 内存内 TS 加载器，本阶段照抄不改 |
| `src/bld/**`、`dist/**`、`out/**` | 构建产物（见 §0 黑名单） |
| `specs/wps-office-animation/**` | L0 语料层，唯一模板真源 |

---

## Pattern Assignments

每个待改文件给出：**最接近的现有类比 → 直接抄这段代码（真实行号）→ 本轮改什么**。

---

### M-01 `src/animations/registry.ts`（service · transform）

**类比（本文件内部）**：`resolveEffect()` 里紧挨着的 **direction 恒抛段**（`:580-588`）—— 它就是「退役面必须主动拒绝」
的既有形态；而**本轮要删掉的那段**（`:561-578`）正是它的邻居。

**改点 1 —— 删掉 `type` 断言段**（`registry.ts:561-578` 现状逐字）：

~~~ts
  if (options.type !== undefined) {
    if (VALID_TYPES.indexOf(options.type) === -1) {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 的 type "${escapeForMessage(options.type)}" 不是合法的家族名。` +
          `可用 type：${VALID_TYPES.join('、')}。`,
        ERROR_CODES.INVALID_TYPE
      );
    }
    if (options.type !== entry.type) {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 属于 "${entry.type}"，却被请求为 "${options.type}"。` +
          `type 必须与效果家族一致（文档 §8 第②项；可用 type：${VALID_TYPES.join('、')}）。`,
        ERROR_CODES.TYPE_MISMATCH
      );
    }
  }
~~~

**改后**：整段删除（`:561-578`），**包括 `INVALID_TYPE` 与 `TYPE_MISMATCH` 两个 throw**。

**改点 2 —— `VALID_TYPES` 变成死码，必须一起删**：

~~~ts
// registry.ts:250-253
/**
 * 合法的 `type` 取值（四个家族名，ASCII、大小写敏感）。
 */
const VALID_TYPES: ReadonlyArray<EffectMapping['type']> = ['in', 'out', 'attention', 'path'];
~~~

现读 `VALID_TYPES` 的**全部**命中都在待删段内（`:562` / `:566` / `:574`），没有第二处引用。
`eslint.config.mjs:89-96` 把 `@typescript-eslint/no-unused-vars` 设为 **error** ⇒ 删段后必须同时删 `VALID_TYPES`，
否则 lint 立刻红。它**不导出**，删掉不触及任何契约面。

**改点 3 —— `ERROR_CODES` 定义**保持不变（`registry.ts:264-279`）：

~~~ts
const ERROR_CODES = Object.freeze({
  UNKNOWN_EFFECT: 'E-ANIM-101',
  RESERVED_NAME: 'E-ANIM-102',
  /** 家族不符：`opts.type` 与条目家族不一致。 */
  TYPE_MISMATCH: 'E-ANIM-103',      // ← 定义保留，但不再有 throw 点
  DIRECTION_REJECTED: 'E-ANIM-104',
  PARAMS_REJECTED: 'E-ANIM-105',
  UNKNOWN_PRESET_KEY: 'E-ANIM-106',
  /** 非法 type：不是 in / out / attention / path 四个家族名之一。 */
  INVALID_TYPE: 'E-ANIM-107',        // ← 定义保留，但不再有 throw 点
});
~~~

⇒ **`ERROR_CODES` 是内部表、不导出**（`registry.ts:261-262`：「本表**不导出**」），删 throw 不改变运行期导出面
（仍恰 7 个，见 M-06）。

**改点 4 —— 注释订正（4 处）**：

| 位置 | 现状 | 目标口径 |
|---|---|---|
| `registry.ts:23-31` | 「三道输入守卫继续保留：… 2. 家族一致 —— `opts.type` 必须与条目家族一致（文档 §8 第②项）；」 | 改成**两道**守卫（原型防御 + 参数白名单），并写明「`type` 不读不验不采信，族恒由 `presetClass` 决定」 |
| `registry.ts:541-546` | `resolveEffect` 的 JSDoc：「本层只接触 `effect` / `type` / `direction` / `params` 四个输入 … ② `type` 必须与效果家族一致（文档 §8 第②项）；」 | 改成只接触 `effect` / `direction` / `params`；并注明 `type` 被**忽略**（容忍但不生效） |
| `registry.ts:552` | `@throws {Error} 效果名不存在、type 不匹配、方向或参数不合法时抛错` | 去掉「type 不匹配」 |
| `registry.ts:269` / `:277` | `ERROR_CODES` 两条注释 | 加一句「（D-19 路线 A：定义保留，但 `type` 不再被校验 —— 族恒由 `presetClass` 决定）」 |

**必须保留（PRESERVE）—— 族的唯一真相源**（`registry.ts:186-191` + `:214-233`）：

~~~ts
/** 家族 ↔ presetClass 的换算（全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致）。 */
const FAMILY_BY_CLASS: Record<string, EffectMapping['type']> = {
  entr: 'in',
  emph: 'attention',
  exit: 'out',
  path: 'path',
};
…
for (const className of Object.keys(TEMPLATE_TABLES)) {
  const table = TEMPLATE_TABLES[className];
  const type = FAMILY_BY_CLASS[className];
  for (const key of Object.keys(table)) {
    const template = table[key];
    ANIMATION_REGISTRY[key] = {
      effect: key,
      type,                      // ← 族在这里唯一一次赋值，来自 presetClass
      presetKeys: [key],
      presetClass: template.presetClass,
      …
~~~

**类比：Phase 3 的「物理退役」先例**（`registry.ts:603-610`，这是本仓「删掉一个活面」的既有写法，规划者照抄）：

~~~ts
/* ==========================================================================
 * 非契约兼容层（D-13 / D-16 / X-02）
 *
 * 本阶段过后，非契约兼容层只剩转义工具 `escapeTemplateValue` 一项（它不属于
 * 6 个契约面，但被 src/slide.ts 与 engine.ts 使用）。其余四个符号（方向预设表 /
 * 方向参数派生 / 按 presetKey 列参数键 / 按 presetKey 校验参数）已在本阶段物理
 * 删除，调用方已全部迁完（D3-38 / D3-39）。
 * ========================================================================== */
~~~

⇒ 差距 2 删 `readAnimationDirection` 属于**同一类动作**：删一个读点 + 迁掉唯一调用方 + 注释留痕。

---

### M-02 `src/animations/engine.ts`（service · transform）

**类比（本文件内部）**：`resolveEffectConfig()` 里 **direction/params 的注释块**（`:1098-1099`）就是「退役面不读不验」
的既有写法；`validateAnimationConfig()` 的 **第 0 步 direction 恒抛**（`:1171-1180`）是「退役面主动拒绝」的写法。

**改点 1 —— 去掉 `type` 透传**（`engine.ts:1098-1103` 现状逐字）：

~~~ts
  // 方向面已退役（D3-38）：方向折进实例键名，注册表自己拒绝 `direction` 与
  // 方向参数，错误原样上抛（D3-04 / T-03-08）。
  const resolved = resolveEffect(effect as string, {
    type: config.type,
    params: config.params,
  });
~~~

**改后**：

~~~ts
  // 方向面已退役（D3-38）：方向折进实例键名，注册表自己拒绝 `direction` 与
  // 方向参数，错误原样上抛（D3-04 / T-03-08）。
  // D-19 路线 A：`type` 不读、不验、不透传 —— 族恒由注册表的 `presetClass` 决定。
  const resolved = resolveEffect(effect as string, {
    params: config.params,
  });
~~~

**改点 2 —— 去掉 presetKey 入口的 type-vs-family 断言**（`engine.ts:1230-1240` 现状逐字）：

~~~ts
  // 3. type：效果名入口由注册表校验；presetKey 入口用模板的 presetClass 反推家族（D3-18）。
  if (resolved.source === 'presetKey' && !isMissing(config.type)) {
    const family = PRESET_CLASS_TO_TYPE[resolved.presetClass];
    if (family && family !== config.type) {
      throw engineError(
        `type 与 presetKey 的家族不符：presetKey "${escapeForMessage(config.presetKey)}" 属于 "${family}"，` +
          `却写成了 "${escapeForMessage(config.type)}"（文档 §8 第②项；可用 type：in、out、attention、path）。`,
        api
      );
    }
  }
~~~

**改后**：**整段删除**。路线 A 的口径是「库内**不读、不验、不透传** `config.type`」—— 这条断言读的正是
`config.type`，与口径直接冲突（RESEARCH「Pitfall 3」点名的第二条独立路径）。删掉后 `resolved.source`
在 `validateAnimationConfig()` 内**不再被使用** ⇒ 签名里的 `resolved` 参数会变成「只用了 `presetClass` /
`defaultDuration`」，**`source` 字段变成死数据**（不报错，但字段失去用途）。规划者需二选一并写进 PLAN：
- **(a) 保留 `source` 字段但不再用于 type 校验**（最小改动；`configSource()` 仍在 `:1140-1143` 被调用）；
- **(b) 一并移除 `source` 字段与 `configSource()`**（更干净，但要改 `engine.ts:1985-1993` 的调用点）。
**推荐 (a)**：`source` 是 `EffectMapping` 公开镜像字段口径的一部分，且 `configSource()` 是独立小函数，
删它会扩大本轮 diff。

**改点 3 —— 校验顺序注释**（`engine.ts:1145-1158`，现状逐字）：

~~~ts
/**
 * 校验一条效果的配置（D3-16 / D3-18 / D3-15）。
 *
 * 先拒绝已退役的 `direction`（D3-38：方向折进实例键名），再按固定顺序校验五项：
 * **duration → delay → type → easing → params**。
 * 任何一项不合法都抛 `ERROR: genXmlAnimation() error: <原因>`（D3-04 的错误契约）。
 *
 * 两条入口的分工：
 *   - **效果名入口**：`type` 与 `params` 由注册表在 `resolveEffect` 里校验过；
 *   - **presetKey 入口**：注册表没有这条路径 —— 家族由模板的 `presetClass` 反推；
 *     `params` 没有白名单（D3-38：任何键都被拒，不存在透传路径）。
 …
~~~

**改后**：五项 → **四项**（`duration → delay → easing → params`）；删掉「`type` 与 `params` 由注册表校验过」，
改成「`params` 由注册表校验过；`type` **不被读也不被校验**（D-19 路线 A：族恒由 `presetClass` 决定）」。

**改点 4 —— `resolveEffectConfig()` 的 JSDoc**（`:1070-1077`）：那句
「**未识别的扩展字段一律忽略**：不抛错、不记 warning、不影响输出（SC4）」是**路线 A 的措辞模板** ——
本轮 `type` 的处置应当逐字复用这个句式（不读 / 不抛 / 不记 warning / 不影响输出）。

**必须保留（PRESERVE）—— 族推导仍然活着**（`engine.ts:657-677`）：

~~~ts
/**
 * 取效果的家族（效果名入口看注册表，presetKey 入口看模板的 presetClass）。
 *
 * D3-18：家族决定 `fill` 的推导，也决定 `type` 校验时该跟谁比。
 */
function familyOfEffect(config: AnimationConfig, presetKey: string, api: string = 'genXmlAnimation'): AnimationFamily {
  const effect = config.effect;
  if (typeof effect === 'string' && effect.length > 0) {
    const entry = getRegistryEntry(effect);
    if (entry && entry.type) {
      return entry.type;                       // ← 族来自注册表条目，不是来自 config.type
    }
  }
  const meta = templateMetaFor(presetKey, api);
  return PRESET_CLASS_TO_TYPE[meta.presetClass] || 'in';
}
~~~

⚠️ **同时订正它的 JSDoc 第二行**：「也决定 `type` 校验时该跟谁比」已失效（没有 type 校验了），
改成「家族只用于 `fill` 推导（D3-36：`deriveFillForEffect`（`engine.ts:342-350`）实际只读 `explicit`，不按族推导）」——
**这句话必须写准**，否则下一轮会误以为族还在参与校验。

**必须保留（PRESERVE）—— `pickExtension` 的「只点名 4 个键」模式**（`engine.ts:876-901`）：
这是差距 3「未知 `extensions` 键静默忽略」的引擎侧实现，**不得**因为删 `readAnimationDirection` 而顺手改动它：

~~~ts
/**
 * 取一个扩展参数（D-13 / 04-04「口径决定 5」）：**顶层字段优先**，其次 `config.extensions[key]`。
 *
 * `extensions` 不是普通对象（`null` / 数组 / 字符串）时当作没给。除了本函数被点名
 * 读取的键（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`），
 * `extensions` 里的其它键**一律不读** —— D-17 的
 * 「未识别字段静默忽略」就是这样实现的：不抛错、不告警、也不影响渲染结果。
 */
export function pickExtension(config: AnimationConfig, key: string): unknown {
  const top = config[key];
  if (top !== undefined && top !== null) {
    return top;
  }
  const extensions = config.extensions;
  if (extensions && typeof extensions === 'object' && !Array.isArray(extensions)) {
    const nested = (extensions as Record<string, unknown>)[key];
    if (nested !== undefined && nested !== null) {
      return nested;
    }
  }
  return undefined;
}
~~~

---
### M-03 `src/gen-xml.ts`（service · transform + file-I/O）

#### 改点 A（差距 1）—— 写盘期 ctx 的 `type` 透传

**现状逐字**（`gen-xml.ts:2144-2149`）：

~~~ts
    if (typeof config.effect === 'string' && config.effect.length > 0) {
      const resolved = resolveEffect(config.effect, {
        type: config.type,
        params: config.params,
        direction: readAnimationDirection(config),
      });
~~~

**改后**（**两处差距在这一行交汇**）：

~~~ts
    if (typeof config.effect === 'string' && config.effect.length > 0) {
      // D-19 路线 A：`type` 不读不验不透传；D-11：方向面已退役，不从 `extensions` 里捞。
      const resolved = resolveEffect(config.effect, {
        params: config.params,
      });
~~~

#### 改点 B（差距 2）—— 删掉 `readAnimationDirection` 整函数

**现状逐字**（`gen-xml.ts:2097-2114`）：

~~~ts
/** 读一条配置里的方向键（顶层优先，其次 `extensions.effectOptions.direction`）。 */
function readAnimationDirection(config: AnimationConfig): AnimationDirection | undefined {
  const top = config.direction;
  if (typeof top === 'string') {
    return top.length > 0 ? top : undefined;
  }
  const extensions = config.extensions;
  if (extensions && typeof extensions === 'object') {
    const effectOptions = extensions.effectOptions as { direction?: AnimationDirection } | undefined;
    if (effectOptions && typeof effectOptions === 'object') {
      const nested = effectOptions.direction;
      if (typeof nested === 'string' && nested.length > 0) {
        return nested;
      }
    }
  }
  return undefined;
}
~~~

**改后**：**整函数删除**（含 JSDoc）。它是本仓里**唯一**读 `extensions.effectOptions.direction` 的地方
（全仓 grep 命中只有 `gen-xml.ts:2098` 定义 + `gen-xml.ts:2148` 调用 + `src/bld/**` 的旧构建产物）。

⚠️ **连带死码（极易漏）**：`src/gen-xml.ts:19-36` 的 `import type { … } from './core-interfaces';` 块里
**两个** import 会变成未使用：

~~~ts
import type {
  AnimationConfig,      // ← 只有 readAnimationDirection 用它（:2098）
  AnimationDirection,   // ← 只有 readAnimationDirection 用它（:2098 / :2105）
  AnimationEntry,       // ← 保留：:2125 resolveAnimationContextEffect(entry: AnimationEntry)
  …
} from './core-interfaces';
~~~

`eslint.config.mjs:89-96`（`@typescript-eslint/no-unused-vars: 'error'`，`varsIgnorePattern: '^_'`）
⇒ **必须把 `AnimationConfig` 与 `AnimationDirection` 两行从 import 块里删掉**，否则 lint 红。
（`AnimationEntry` 必须保留。）

#### 为什么这条路径是「活的」（差距 2 的证据，务必写进 PLAN 的 rationale）

`readAnimationDirection` 把方向键喂进 `resolveEffect` ⇒ 注册表 `registry.ts:580-588` **恒抛** `E-ANIM-104`：

~~~ts
  if (options.direction !== undefined) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受 ` +
        `direction="${escapeForMessage(options.direction)}"。要换方向请直接换带方向的键名` +
        `（例：entrance_fly_bottom / exit_zoom_out_right）；可用方向取值：${VALID_DIRECTIONS.join('、')}。`,
      ERROR_CODES.DIRECTION_REJECTED
    );
  }
~~~

抛错被 `resolveAnimationContextEffect` 的 `catch` 吞掉（`gen-xml.ts:2165-2167`）⇒ 该条目变 `null` ⇒
整页 ctx 退化为 `{ pageNumber }`（`gen-xml.ts:2198-2204`）⇒ **R6 / R7 静默降级为 `na`**：

~~~ts
// gen-xml.ts:2182-2206（现状逐字，节选）
export function buildAnimationValidationContext(slide: PresSlide): AnimationValidationContext {
  const pageNumber = animationValidationPageNumber(slide);
  const entries = slide._animationEntries;
  if (!entries || entries.length === 0) {
    return { pageNumber };
  }
  const effects: AnimationValidationContextEffect[] = [];
  let unresolved = 0;
  for (const entry of entries) {
    const effect = resolveAnimationContextEffect(entry);
    if (effect) {
      effects.push(effect);
    } else {
      unresolved += 1;
    }
  }
  if (unresolved > 0) {
    pushAnimationValidationWarning(
      slide,
      `动画静态校验：第 ${pageNumber} 页有 ${unresolved} 条动画配置无法解析，已跳过 R6/R7 的模板库与段数对照（其它规则照常校验）。`
    );
    return { pageNumber };            // ← 整页 ctx 退化：effects 全部丢失
  }
  return { effects, pageNumber };
}
~~~

⇒ **这正是 PRM-04 / SC4「未识别的 `extensions` 字段被忽略、不报错」在写盘期被破坏的唯一路径。**
删掉 `readAnimationDirection` 后，`extensions.effectOptions.direction` 变成**引擎层那种「不读」**的键
（与 `pickExtension` 的四个点名键同级）⇒ 写盘期 ctx 恢复完整 ⇒ R6/R7 恢复 `pass`。

**必须保留（PRESERVE）—— ctx 必须独立于渲染结果**（`gen-xml.ts:2171-2181` 的 JSDoc）：
「ctx 是**配置侧**的口径 … 它必须独立于渲染结果地从配置算出来（否则这两条规则会变成恒真）」——
这条不因本轮改动而变；改动后 ctx **更**独立（不再被一个已退役的键污染）。

**必须保留（PRESERVE）—— 写盘期短路**（`gen-xml.ts:1956-1958`）：
「本页**没有任何动画配置时返回空串** —— 一个字节都不拼（SC5 / D-08）」与 SC5 黄金样本
（`tests/animation-api.test.cjs:539-547` 的 5 份逐字节样本）**不允许任何字节变化**。

---

### M-04 / M-05 `src/core-interfaces.ts` + `types/index.d.ts`（model · transform）

**双写规则（D-16）**：两个文件各有一份 `AnimationConfig` / `ResolveOptions` 定义，**内容必须逐字一致**；
双写断言在 `tests/animation-templates.test.cjs:451-457`（`dualWriteProblems()`，其 `known` 名单里含
`'ResolveOptions'` / `'AnimationConfig'` / `'AnimationEntry'`）。**只改一侧 ⇒ 回归立刻红。**

**类比（本次要抄的正是「两份同形注释」的写法）**：`src/core-interfaces.ts:2239-2252`：

~~~ts
  /**
   * 模板参数（D3-38）：面已永久关闭 —— 任何键都会在渲染前抛错并点名，
   * 参数已折进实例键名（如 `entrance_fade_from_bottom`）。空对象视同未给。
   */
  params?: Record<string, string>;
  /**
   * @deprecated 方向面已退役（D3-38）：方向折进了实例键名
   * （`entrance_fade_from_bottom` / `exit_zoom_out_right`）。
   * 运行时**恒抛错**（`E-ANIM-104` / `DIRECTION_REJECTED`）——
   * `validateAnimationConfig()` 与注册表的 `resolveEffect()` 都会在任何
   * 渲染之前拒绝它，绝不静默忽略、绝不让它落到 XML 上。
   * 要换方向请直接换带方向的键名。
   */
  direction?: AnimationDirection;
~~~

`types/index.d.ts:3058-3071` 是**同一段注释的逐字副本**（只缩进 2 格）。

**改点 1 —— `type` 字段语义注释**（`core-interfaces.ts:2230-2231` / `types/index.d.ts:3049-3050`，现状逐字）：

~~~ts
  /** Expected effect family — has to match the resolved family (D3-18). */
  type?: 'in' | 'out' | 'attention' | 'path';
~~~

**改后（两侧逐字一致）**：

~~~ts
  /**
   * Tolerated but inert (D-19 route A): the effect family is **always** derived from
   * the registry entry's `presetClass`. This field is never read, never validated and
   * never forwarded — passing a mismatching `type` does not throw and does not warn.
   * 族恒等于 `presetClass`（`entr→in` / `emph→attention` / `exit→out` / `path→path`）。
   */
  type?: 'in' | 'out' | 'attention' | 'path';
~~~

**字段本身保留**（orchestrator 锁定）—— 这样上游 `PPTAnimation.type` 的 TS 用户直接赋值不报编译错
（且 `AnimationConfig` 的索引签名 `[key: string]: unknown` 本来就容忍 `id` / `groupId` 之类）。

**改点 2 —— `ResolveOptions.type` 注释**（`core-interfaces.ts:2185-2192` / `types/index.d.ts:3004-3011`，现状逐字）：

~~~ts
/** Options of `resolveEffect()`. */
export interface ResolveOptions {
  /** Expected effect family. */
  type?: 'in' | 'out' | 'attention' | 'path';
  /** Expected direction. */
  direction?: AnimationDirection;
  /** Caller-supplied parameters. */
  params?: Record<string, string>;
}
~~~

**改后**：`type` 的注释改成「Tolerated but inert — 不读不验；族由条目自身决定」。
**字段保留**（删掉会让已发布的 `ResolveOptions` 类型面变窄，且 `resolveEffect` 仍是契约符号）。

**改点 3 —— `addAnimation` 的 JSDoc**（`core-interfaces.ts:1995-2008`）：现状写
「调用即校验（效果名 / **type 与家族** / 参数键与取值 / duration / delay / trigger / easing / fill）」——
删掉「type 与家族」这一项。

**改点 4 —— `src/slide.ts:302`**（同类注释）：现状
「**调用即校验**（D-05）：效果名、**type 与家族是否一致**、参数键与取值、duration、delay、trigger、easing、fill」
⇒ 删掉「type 与家族是否一致」。

**必须保留（PRESERVE）—— 索引签名**（`core-interfaces.ts:2263-2264` / `types/index.d.ts:3082-3083`，逐字）：

~~~ts
  /** Tolerates the unknown keys a real payload carries (`id` / `groupId`, ...). */
  [key: string]: unknown;
~~~

⇒ 这是「上游 `id` 被忽略」与「上游 `type` 被容忍」的**共同机制**（D-22 / D-19）。**不得删。**

---

### M-06 `scripts/assert-registry-contract.cjs`（test · file-I/O）

**类比（本文件内部）**：`checkD12Boundaries()` 里**「不抛错」的断言模板**（`:525-536`）——
这正是「type 不再抛错」的新断言该抄的形状：

~~~js
  // ③ params 为 {} 不抛。
  let emptyParamsError = null;
  try {
    registryModule.resolveEffect('exit_fade', { params: {} });
  } catch (error) {
    emptyParamsError = error;
  }
  checkTrue(
    'resolveEffect(params={}) 不抛错',
    emptyParamsError === null,
    emptyParamsError ? emptyParamsError.message : ''
  );
~~~

**改点 1 —— `EXPECTED_ERROR_CODES` 结构保持不变**（`:71-79`）：**`TYPE_MISMATCH` 与 `INVALID_TYPE` 两行保留**
（orchestrator 锁定：定义保留，守卫结构不 churn）。**但**该表在本文件里是「**独立副本**」（`:64-70` 的 JSDoc：
「这里刻意**不**从 registry.ts 读期望值」）—— 所以「registry.ts 不再抛这两个码」时，守卫必须**改断言**而不是改期望值。

**改点 2 —— `checkErrorContract()` 的 (3)(4) 两段翻面**：

- **(3) 非法 type**（现状 `:410-423`）：

  ~~~js
    // (3) 非法 type。
    const invalidType = captureError('resolveEffect(exit_fade, type="bogus")', () =>
      registryModule.resolveEffect('exit_fade', { type: 'bogus' })
    );
    checkErrorShape('resolveEffect(invalid type)', invalidType, 'resolveEffect', codes.INVALID_TYPE);
    checkTrue(
      'resolveEffect(invalid type): 文案列出可用 type',
      invalidType.message.indexOf('可用 type') !== -1
    );
  ~~~

  **改后**（套用 `:525-536` 的「不抛错」模板）：断言 `resolveEffect('exit_fade', { type: 'bogus' })` **不抛错**，
  且**解析结果仍可用**（`presetKeys` 仍为 `['exit_fade']`、`templates` 长度 1）——
  这是「`type` 被忽略、不影响族」的正向证明。

- **(4) 家族不符**（现状 `:425-433`）：

  ~~~js
    // (4) 家族不符。
    const mismatch = captureError('resolveEffect(exit_fade, type="in")', () =>
      registryModule.resolveEffect('exit_fade', { type: 'in' })
    );
    checkErrorShape('resolveEffect(type mismatch)', mismatch, 'resolveEffect', codes.TYPE_MISMATCH);
    checkTrue(
      'resolveEffect(type mismatch): 文案点名两个家族',
      mismatch.message.indexOf('"out"') !== -1 && mismatch.message.indexOf('"in"') !== -1
    );
  ~~~

  **改后**：改为「不抛错 + 条目的族仍是 `out`」。**族断言抄本文件既有的镜像**（`:115`）：

  ~~~js
  const FAMILY_BY_CLASS = { entr: 'in', emph: 'attention', exit: 'out', path: 'path' };
  ~~~

  （该镜像在 `:108-114` 的 JSDoc 里自述「只用来把 `entry.presetClass` 翻成 `entry.type` 做对照，
  不参与任何查询，也不构成第二份权威（真相仍在 registry.ts）」—— 新断言直接用它。）

**改点 3 —— 守卫顺序断言**（`:479-487`，现状逐字）：

~~~js
  // 守卫顺序：type → direction → params（AC-35），先触发的独占报错。
  const orderAll = captureError('resolveEffect(type+direction+params)', () =>
    registryModule.resolveEffect('exit_fade', {
      type: 'bogus',
      direction: 'left',
      params: { foo: '1' },
    })
  );
  check('resolveEffect(type 压过 direction/params): error.code', orderAll.code, codes.INVALID_TYPE);
~~~

**改后**（`type` 不再参与校验 ⇒ 第一个抛的是 `direction`）：期望码从 `codes.INVALID_TYPE` 改成
`codes.DIRECTION_REJECTED`，并把注释改成「守卫顺序：**direction → params**（AC-35），先触发的独占报错；
`type` 已不参与校验（D-19 路线 A）」。**`:489-496` 的 `orderTwo`（direction 压过 params）保持不变。**

**改点 4 —— 导出面与计数断言**（`:58-59` `EXPECTED_RUNTIME_EXPORT_COUNT = 7`、`:195-214` `checkRuntimeExportSurface`、
`:51-56` `REMOVED_SYMBOLS`）：**全部不变**。理由：本轮不新增/删除任何**运行时导出**符号
（`ERROR_CODES` 与 `VALID_TYPES` 都不导出；删 `VALID_TYPES` 只减内部常量）。

**改点 5（可选，doc-only）—— `scripts/assert-animation-templates.cjs:342` / `:346` 的错误码对照注释**：

~~~js
 *  E-ANIM-103 族不符    → AC-05、AC-32、AC-35
 …
 *  E-ANIM-107 非法 type       → AC-05、AC-34、AC-35
~~~

这两个码的**定义仍在**（`registry.ts:270` / `:278`），但已无 throw 点 ⇒ 注释里的「→ AC-xx」指向需要重述。
**纯注释，不影响闸门**（该文件不读 registry 的错误码表，只做模板断言）。规划者可选做，但**不得删错误码定义**。

**必须保留（PRESERVE）—— 守卫的整体形状**：fail-closed（`:16-18`：加载失败即报错退出）、
`brief` 截断（`:118` `MAX_LOGGED = 140`）、`ERROR_PREFIX`（`:121`）、
`captureError` / `checkErrorShape`（`:337-365`）、`checkD12Boundaries` 的 5 条边界（`:504-568`）、
`checkEffectByPresetOrdering`（`:717-747`）、`module.exports` 面（`:768-775`）。

---
### M-07 `tests/animation-api.test.cjs`（test · batch）

**要翻的 1 处（差距 1）—— 现状逐字**（`:314-317`）：

~~~js
  const badType = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, type: 'out' })
  );
  checkTrue('type 与效果家族不符时抛错', badType.error !== null, messageOf(badType.error));
~~~

**改后**（套用**本文件既有**的「不抛错」断言形状 —— `:340-346` 组 3 就是这个形状）：

~~~js
  const badType = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, type: 'out' })
  );
  checkTrue(
    'type 与效果家族不符时不抛错（族恒由 presetClass 决定，D-19 路线 A）',
    badType.error === null,
    messageOf(badType.error)
  );
~~~

**要加的 1 组（差距 3a）—— 「上游 `animations[]` 整段原样传入」**

**类比：本文件组 5（D-02）**（`:363-376`，现状逐字）—— 这是「配置数组 → 收集区条目」的现成写法：

~~~js
if (SlideClass) {
  const d2Slide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  d2Slide.addAnimation('card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'exit_wipe_left', duration: 600, elId: 'card-b' },
  ]);
  check('数组配置拆成两条收集区条目', d2Slide._animationEntries.length, 2);
  check('没写 elId 的配置跟组里的 elId', d2Slide._animationEntries[0].elId, 'card-a');
  check('写了自己 elId 的配置用自己的 elId', d2Slide._animationEntries[1].elId, 'card-b');
}
~~~

**新用例应照抄这段形状**，把上游 `PPTAnimation` 的**全部 6 个字段**整段喂进去
（上游接口逐字见 `E:\git\pptist-react\src\types\slides.ts:713-720`：

~~~ts
export interface PPTAnimation {
  id: string
  elId: string
  effect: string
  type: AnimationType
  duration: number
  trigger: AnimationTrigger
}
~~~
）：

- `id`：被索引签名容忍后忽略（D-22）⇒ **不抛错、不落 XML**；
- `elId`：**生效** ⇒ 收集区条目的 `elId` 就是它（D-02）；
- `effect`：就是库内实例键（D-18，103 键集合相等）；
- `type`：**不采信**（D-19/D-21）⇒ 不抛错、不改族；
- `duration`：原样；
- `trigger`：`click` / `meantime` / `auto`（与库内词表完全一致）。

**写盘期断言照抄本文件组 9/10 的形状**（`:689-737`，`writeTimeChecks()` 内）——
既有写法是：`pptx.addSlide()` → `slide.addShape('rect', { id: 'card-a', … })` → `slide.addAnimation(…)` →
`await writeSlideXml(pptx, 1)` → 断言 `<p:timing>` 只有一个、`effectCount(xml) === N`。
**新用例的落点**：紧跟组 5（D-02）之后新增「组 5b：上游 `animations[]` 整段原样传入」，
并在写盘期段补一条「整段喂进去后写出的一棵 `<p:timing>` 里有 2 个效果、且 XML 里不含 `type=`」。

**必须保留（PRESERVE）—— SC5 黄金样本**（`:533-633`）：5 份逐字节样本（`empty` / `shapesText` / `image` /
`chart` / `table`）+ `legacyAnimation` 的「只多出 `<p:timing>`」断言。**本轮任何改动都不得让这 5 份样本变一个字节。**

---

### M-08 `tests/animation-params.test.cjs`（test · batch）

**要翻的 4 处（差距 1）—— 现状逐字**（`:227-248`）：

~~~js
// ── 5. type 必须与效果家族一致（§8 第②项）─────────────────────────────

expectThrow(
  'entrance_fade 请求成 out 抛 E-ANIM-103',
  () => registry.resolveEffect('entrance_fade', { type: 'out' }),
  ['E-ANIM-103', '属于 "in"', '请求为 "out"']
);
expectThrow(
  'exit_fade 请求成 in 抛 E-ANIM-103',
  () => registry.resolveEffect('exit_fade', { type: 'in' }),
  ['E-ANIM-103', '属于 "out"', '请求为 "in"']
);
expectThrow(
  'path_right 请求成 attention 抛 E-ANIM-103',
  () => registry.resolveEffect('path_right', { type: 'attention' }),
  ['E-ANIM-103', '属于 "path"', '请求为 "attention"']
);
expectThrow(
  'entrance_spin_full_cw 的 type 是 attention（presetClass=emph）',
  () => registry.resolveEffect('entrance_spin_full_cw', { type: 'in' }),
  ['E-ANIM-103', '属于 "attention"', '请求为 "in"']
);
~~~

**改后**：4 处全部从「抛错」翻成「不抛错 + 族不变」。
**类比：本文件既有的「解析成功」断言形状**（`:180-189`，`animation-registry.test.cjs` 同款）：

~~~js
  const resolved = registry.resolveEffect(name);
  checkTrue(
    `[${name}] resolveEffect().templates 与 presetKeys 等长`,
    resolved.templates.length === entry.presetKeys.length && resolved.templates.length === 1
  );
~~~

⇒ 新断言应形如「`resolveEffect('entrance_fade', { type: 'out' })` 不抛错，且
`registry.getRegistryEntry('entrance_fade').type === 'in'`」。

**要加的 1 组（差距 3b）—— 8 条 `entrance_spin_*` 的族仍是 `attention`**

**类比（本文件 `:109-118` 的「全量循环」形状）**：

~~~js
const ALL = registry.listEffects();
check('注册表共 103 条实例键', ALL.length, 103);

for (const effect of ALL) {
  expectThrow(
    `[${effect}] params 任意键都抛 E-ANIM-105`,
    () => registry.resolveEffect(effect, { params: { '--ppt-anything': '1' } }),
    ['E-ANIM-105', '不接受参数', '--ppt-anything', '103', '实例键名']
  );
}
~~~

**新用例照抄这个「对 103 条全量循环」的形状**：对 `SPIN_KEYS`（8 条 `entrance_spin_*`）逐条断言
「`resolveEffect(key, { type: 'in' })` 不抛错」且「`getRegistryEntry(key).type === 'attention'`」。

**8 条键名清单已经存在**（在 `tests/animation-registry.test.cjs:90-99` 的 `SPIN_CROSS_FAMILY` 常量里）：

~~~js
const SPIN_CROSS_FAMILY = [
  'entrance_spin_full_ccw',
  'entrance_spin_full_cw',
  'entrance_spin_half_ccw',
  'entrance_spin_half_cw',
  'entrance_spin_quarter_ccw',
  'entrance_spin_quarter_cw',
  'entrance_spin_two_turns_ccw',
  'entrance_spin_two_turns_cw',
];
~~~

⇒ **M-08 与 M-09 用同一份 8 键清单**；两个文件各自定义一份本地常量（仓内测试**不共享模块**，
每个 `*.test.cjs` 都是自足的 plain 脚本），照抄这两行即可。

**必须保留（PRESERVE）**：`params` 面全量拒绝（`:112-118`）、未知效果名列全 103 键（`:204-217`）、
大小写变体按未知处理（`:219-225`）、原型名 / 保留属性名（`:252-265`）。

---

### M-09 `tests/animation-registry.test.cjs`（test · batch）

**要翻的 1 处（差距 1）—— 现状逐字**（`:276-284`）：

~~~js
const typeMismatch = capture(() => registry.resolveEffect('entrance_fade', { type: 'out' }));
checkTrue(
  'type 与效果家族不符时报 E-ANIM-103',
  typeMismatch.error !== null &&
    typeMismatch.error.message.indexOf('E-ANIM-103') !== -1 &&
    typeMismatch.error.message.indexOf('属于 "in"') !== -1 &&
    typeMismatch.error.message.indexOf('请求为 "out"') !== -1,
  typeMismatch.error ? typeMismatch.error.message : ''
);
~~~

**改后**：套用**本文件既有的 `capture()` 形状**（`:77-83`）：

~~~js
function capture(fn) {
  try {
    return { value: fn(), error: null };
  } catch (error) {
    return { value: undefined, error };
  }
}
~~~

⇒ 新断言：「不抛错」用 `typeMismatch.error === null`，「族不变」用
`registry.getRegistryEntry('entrance_fade').type === 'in'`。

**必须保留（PRESERVE）—— 双族口径的 4 条断言**（`:101-139`，这是 D-20 的实证，**不得动**）：

~~~js
const EXPECTED_TOTAL = 103;
const TYPE_COUNTS = { in: 56, out: 24, attention: 22, path: 1 };
const PREFIX_COUNTS = { emphasis: 14, entrance: 64, exit: 24, path: 1 };
…
check('名字前缀与 presetClass 不一致的条目恰好是 8 个 entrance_spin_*', nameClassMismatches.slice().sort(), SPIN_CROSS_FAMILY);

for (const name of SPIN_CROSS_FAMILY) {
  check(`[${name}] 的 type 是 attention（presetClass=emph）`, registry.ANIMATION_REGISTRY[name].type, 'attention');
}
~~~

⇒ **差距 3b 的「族仍 = attention」断言可以直接挂在这条既有循环上**（同一份常量、同一份语义）。

**必须保留（PRESERVE）**：本文件没有 `expectThrow`（只有 `capture`）—— 新断言不要引入新工具。

---

### M-10 `tests/animation-extended.test.cjs`（test · batch）

**要加的 1 组（差距 3c）—— 「写盘期 ctx 不降级」**

**现状（本文件已有引擎层断言，`:297-325`，逐字）**：

~~~js
// ── 6. PRM-04：未识别的 extensions 键静默忽略（SC4 / D-17）────────────────
const plainWipe = build(base({ effect: 'entrance_wipe_bottom' }));
const unknownExt = build(
  base({
    effect: 'entrance_wipe_bottom',
    extensions: {
      originalEffect: 'fadeIn',
      …
      effectOptions: { direction: 'right' },
      …
    },
  })
);
check('SC4：未识别 extensions 不改变一个字节的渲染结果', unknownExt.xml === plainWipe.xml, true);
…
checkTrue(
  'extensions.effectOptions.direction 已退役：被静默忽略，不改变输出',
  unknownExt.xml.indexOf('direction=') === -1 && unknownExt.xml === plainWipe.xml
);
~~~

⚠️ **这条既有断言只覆盖引擎层输出**，**没覆盖写盘期 ctx** —— 这正是差距 2 的覆盖缺口。

**新断言要抄的形状**：写盘期 ctx 的**构造入口**是 `gen-xml.ts:2182` 的
`buildAnimationValidationContext(slide)`（**已 export**，可直接调用）。
**类比：`tests/animation-validation.test.cjs:631` 的装载写法**：

~~~js
const genXmlModule = loadTsModule('src/gen-xml.ts');
~~~

**新用例要点**：
1. 造一页：`slide.addShape('rect', { id: 'card-a', … })` + `slide.addAnimation('card-a', { effect: 'entrance_wipe_bottom', duration: 500, extensions: { effectOptions: { direction: 'right' } } })`；
2. 调 `genXmlModule.buildAnimationValidationContext(slide)`；
3. 断言 `ctx.effects.length === 1`（**不退化**）、`ctx.effects[0].presetClass === 'entr'`、
   `ctx.effects[0].trigger === 'click'`；
4. 断言 `slide.getAnimationWarnings()` **不含**「有 N 条动画配置无法解析」那条
   （`gen-xml.ts:2201` 的 warning 文案）。

**ctx 的字段形状抄 `tests/animation-validation.test.cjs:167-171`**：

~~~js
/** 配置上下文：一条效果，模板库里查得到，段数也跟页面上对得上。 */
const GOOD_CTX = {
  pageNumber: 1,
  effects: [{ presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 }]
};
~~~

**必须保留（PRESERVE）**：本文件的 68/68 既有断言（扩展参数落层、四属性换算、顶层优先、`extensions` 非对象视同未给）。

---

### M-11 `tests/animation-validation.test.cjs`（test · batch）—— 可选落点

若规划者把差距 3c 的 ctx 断言放在本文件而不是 M-10，则照抄：
- 模块装载：`:631` `const genXmlModule = loadTsModule('src/gen-xml.ts');`
- ctx 形状常量：`:167-171` `GOOD_CTX`
- 断言写法：`:336` `check('效果清单有一条', good.effects.length, 1);`
- 写盘闸门对照：`:731-739`「没有 `p:timing` 的页，闸门前后的字节完全一致」—— **写盘期 ctx 的新断言必须与这条对照**
  （闸门开着 ⇒ R6/R7 应当是 `pass` 而不是 `na`）。

**必须保留（PRESERVE）**：本文件的 209 项检查（7 条规则的注入式自检、`na` 语义、坏 XML fail-closed）。

---

### M-12 `src/slide.ts`（controller · comment-only）

**唯一改动点**（`:299-315` 的 JSDoc，现状逐字节选）：

~~~ts
  /**
   * 给目标对象添加动画效果（Phase 4 / GEN-03，D-01 / D-02）。
   *
   * **调用即校验**（D-05）：效果名、type 与家族是否一致、参数键与取值、
   * duration、delay、trigger、easing、fill —— 任何一条不合法当场抛错，
   * 错误前缀是 `ERROR: addAnimation() error: <原因>`。
   …
~~~

**改后**：删掉「type 与家族是否一致」，并补一句「`type` 被容忍但不生效（族恒由注册表的 `presetClass` 决定）」。

**必须保留（PRESERVE）—— 全部实现（一个字都不许动）**：
- `addAnimation()` 本体（`:316-330`）：链式返回 `this`、**调用即验**（占位宿主 `stubSlideObjects`）、
  `splitAnimationEntries` 拆条后进 `_animationEntries`；
- `genXmlAnimation()`（`:347-373`，`@deprecated v4.0`）：「加入收集区 + 返回当前整页 timing」；
- `getAnimationWarnings()`（`:380-382`）、`validateAnimations()`（`:393-395`）；
- `splitAnimationEntries()`（`:466-475`）—— **D-02 的实现**，差距 3a 依赖它；
- `replaceAnimationEntries()`（`:492-515`）、`stubSlideObjects()`（`:525-533`）；
- 三个收集区字段（`:62` `_animationEntries`、`:67` `_animationWarnings`、`:72` `_animationValidationEnabled`）。

---

### M-13 `.planning/PROJECT.md`（config · doc-only，可选）

**现状逐字**（`:164`）：

~~~
| 参数面 | `duration` 必填（报错带该模板默认时长）/ `delay` / `type` 与家族一致 / `easing` 校验 / `params` 白名单 / `fill` 定点覆写 |
~~~

⇒ 两处已过时：**「`type` 与家族一致」**与 D-19/D-21 冲突（改为「`type` 容忍但不生效，族恒由 `presetClass` 决定」）；
**「`params` 白名单」**与 D3-38 冲突（`params` 面**永久关闭**、白名单为空 ⇒ 改为「`params` 一律拒绝」）。

**成本极低、无代码风险**，但**不在三处差距的核心范围内** ⇒ 标为**可选**（RESEARCH Q3 的推荐）。

---
## Existing Patterns — MUST PRESERVE（执行者不得重做）

以下 14 条是 Phase 4 的**已实现且绿**的交付面（2026-11-18 实现，4 个 PLAN 归档在
`.planning/archive/phase-04-2026-11-18/`）。**本轮只允许「在差距 1 的三条路径上移除 `type`」，
其余一律保持逐字节不变。** 每条都给出**钉死它的既有测试**，执行者必须让这些测试保持绿。

| # | 既有交付 | 实现位置 | 钉死它的测试（**必须仍绿**） |
|---|---|---|---|
| E-01 | D-01 `addAnimation(elId, config): this` 链式 + 调用即验 | `src/slide.ts:316-330` | `tests/animation-api.test.cjs:174-192`（组 1）、`:194-334`（组 2） |
| E-02 | D-02 每条配置可带自己的 `elId` | `src/slide.ts:466-475` | `tests/animation-api.test.cjs:361-376`（组 5） |
| E-03 | D-03 同页多次调用汇成**一棵** `<p:timing>` | `src/gen-xml.ts:1956-1975` → `engine.ts:1921` | `tests/animation-api.test.cjs:695-737` |
| E-04 | D-04 `genXmlAnimation` 保留 + `@deprecated` + 返回整页 timing | `src/slide.ts:342-373` | `tests/animation-api.test.cjs:378-410`（组 6）、`:520-531`（组 7） |
| E-05 | D-05 调用即验；D-06 `elId→spid` 推迟到写盘、解析失败抛错 | `src/slide.ts:408-422` / `engine.ts:1954-1965` | `tests/animation-api.test.cjs:336-347`（组 3）、`:748-774`（D-06） |
| E-06 | D-07 `<p:timing>` 插在 `</p:clrMapOvr>` 之后 | `src/gen-xml.ts:1987-1999` | `tests/animation-api.test.cjs:711-715` |
| E-07 | D-08 / SC5 未调 `addAnimation` 的页**逐字节不变** | `src/gen-xml.ts:1956-1958` | `tests/animation-api.test.cjs:533-633`（5 份黄金样本 + legacyAnimation） |
| E-08 | D-09 收集区 `_animationEntries` 按调用顺序累积 | `src/slide.ts:62`、`:326-328` | `tests/animation-api.test.cjs:349-359`（组 4） |
| E-09 | D-10/D-11/D-12 方向面**物理退役**（恒抛 `E-ANIM-104`） | `registry.ts:580-588`、`engine.ts:1171-1180` | `tests/animation-direction.test.cjs`（44/44）、`tests/animation-params.test.cjs:227-265` |
| E-10 | D-13/D-14/D-15 扩展参数两处读取 + 四属性落层 | `engine.ts:888-901`、`:976-1027`、`:573+` | `tests/animation-extended.test.cjs`（68/68） |
| E-11 | D-16 数值型 `easing`；CSS 字符串一律抛错 | `engine.ts:1242-1249` | `tests/animation-params.test.cjs`（easing 段）、`tests/animation-extended.test.cjs` |
| E-12 | D-17 未知 `extensions` 键静默忽略（引擎层） | `engine.ts:876-901` | `tests/animation-extended.test.cjs:316-325` |
| E-13 | D-23 `emitBuildList` **不对外暴露** | `engine.ts:2234`（第 4 参内部布尔） | `tests/animation-engine.test.cjs:1017-1049`（唯一活调用方是测试） |
| E-14 | SC1 页内 `cTn@id` / `grpId` 唯一 | `engine.ts:1968-2008` | `tests/animation-engine.test.cjs:1014-1015`、`tests/animation-api.test.cjs:731-732` |

---

## Shared Patterns（跨文件通用口径）

### S-1 错误契约（`ERROR: <api>() error: <原因>`）

**来源**：`registry.ts:281-302` 的 `resolverError()`（机器可读错误码挂在 `error.code` 上，
文案首部插 `[<code>]`）：

~~~ts
function resolverError(api: string, reason: string, code?: string): Error {
  const message =
    code === undefined
      ? `ERROR: ${api}() error: ${reason}`
      : `ERROR: ${api}() error: [${code}] ${reason}`;
  const error = new Error(message);
  if (code !== undefined) {
    (error as Error & { code?: string }).code = code;
  }
  return error;
}
~~~

**写盘期换前缀**（`gen-xml.ts:2296-2302`）：引擎内部的 `ERROR: addAnimation() error: ` 在写盘期被改写成
`ERROR: write() error: 第 N 页 …`，**原始原因原样保留**（`animationRenderCause()` 只剥前缀，`:2031-2040`）。

⇒ **本轮不新增任何错误码、不新增任何错误文案**（路线 A 只**移除** throw）。

### S-2 公开类型双写（D-16）

两份镜像 + 一道双写断言：
`tests/animation-templates.test.cjs:451-457`（`dualWriteProblems()` → `missingInSrc` / `missingInDts` /
`apiLeaks` / `fieldsDiffer`）。**M-04 与 M-05 必须同一次提交改完。**

### S-3 生成脚本是唯一真相源

模板体由 `scripts/gen-animation-templates.cjs` 发射，`npm run gen:animations:check` 做逐字节幂等闸门。
⇒ **本阶段模板层零改动 ⇒ 这道闸门必然仍绿**（不要手改 `src/animations/*.ts` 里的模板正文）。

### S-4 测试风格（无框架 · plain Node）

- 断言三段式：`check(label, actual, expected)` / `checkTrue(label, condition, detail)` / `expectThrow(label, run, needles)`；
- 异常收口：`capture(fn)`（`animation-api.test.cjs:143-150`）/ `capture(fn)`（`animation-registry.test.cjs:77-83`）；
- 模块装载：`const { loadTsModule } = require('./load-animation-module.cjs')` → `loadTsModule('src/animations/registry.ts')`；
- **不引 XML 解析器**（仓内没有 OOXML 解析器；既有做法是手搓正则 + 字符串扫描）；
- 失败信息要短：`brief()` 截断（`MAX_LOGGED` 140–200）。

### S-5 门禁命令（沿用 Phase 3 已验证的复合命令，路径不需重新推导）

~~~
# 每个 task 提交后（快速反馈，< 60s）
node tests/animation-api.test.cjs && node tests/animation-params.test.cjs && \
node tests/animation-extended.test.cjs && node tests/animation-direction.test.cjs

# 每 wave 合并后
node tests/run-all.cjs && node scripts/assert-registry-contract.cjs && npx tsc --noEmit -p tsconfig.json

# 阶段闸门（/gsd-verify-work 前必须全绿）
node tests/run-all.cjs && node scripts/gen-animation-templates.cjs --check && \
node scripts/compare-wps-corpus.cjs --check && node scripts/assert-animation-templates.cjs --all && \
node scripts/assert-registry-contract.cjs && node scripts/assert-publish-surface.cjs && \
npx tsc --noEmit -p tsconfig.json
~~~

**基线（2026-12-01 实跑，17 files / 0 failed）**：

~~~
node tests/run-all.cjs → 17 files / 0 failed
node scripts/assert-registry-contract.cjs → OK: registry contract guard passed (exports=7, tracked key=exit_fade)
npx tsc --noEmit -p tsconfig.json → exit 0
~~~

### S-6 类型检查与 lint

- `tsconfig.json`：`strictNullChecks: false`、`noImplicitAny: false`、`target: ES2020`、`include: ["src/**/*"]`
  ⇒ **`types/index.d.ts` 不在 `tsc --noEmit` 的检查范围内**（它在 `include` 之外）⇒ 双写只靠
  `tests/animation-templates.test.cjs` 断言守。
- `eslint.config.mjs`：`@typescript-eslint/no-unused-vars: 'error'`（`:89-96`，`varsIgnorePattern: '^_'`）
  ⇒ **删段后产生的死码必须同步删干净**（M-01 的 `VALID_TYPES`、M-03 的两个 type import）。

---

## No Analog Found

| 需求 | 原因 | 替代方案 |
|---|---|---|
| 「`type` 被容忍但不生效」的**公开类型注释**措辞 | 仓内没有第二处「字段保留但运行时忽略」的先例（`direction` 是「保留但恒抛错」，语义相反） | 用 S-2 的双写注释句式（中文 JSDoc + 英文类型注释）自拟；两份镜像逐字一致即可 |
| 「写盘期 ctx 不降级」的**断言** | 现有 `animation-validation.test.cjs` 只断言**手写的** `GOOD_CTX`（`validation.ts` 的纯函数面），从没有断言过**由 `buildAnimationValidationContext` 造出来的** ctx | 抄 `:336` `check('效果清单有一条', good.effects.length, 1)` 的形状 + `:631` 的 `loadTsModule('src/gen-xml.ts')` 装载写法 |
| 上游 `animations[]` 的**夹具** | 仓内没有上游 JSON 的夹具文件（上游契约在仓外 `E:\git\pptist-react`） | 在测试里**内联**一条 6 字段完整的配置对象（不新建夹具文件）——既有测试也这么做（如 `animation-extended.test.cjs:299-315` 的 `extensions` 大对象） |

---

## Metadata

**Analog search scope**：`src/`（`src/animations/*`、`src/*.ts`）、`tests/`（17 个 `*.test.cjs`）、
`scripts/`（`assert-registry-contract.cjs` / `assert-animation-templates.cjs`）、
`.planning/phases/03-xml/03-PATTERNS.md`（Phase 3 已固化的模式，直接引用其结论）、仓外 `E:\git\pptist-react`（上游契约）。

**Files scanned**：`src/animations/registry.ts`(624) · `src/animations/engine.ts`(2287) · `src/gen-xml.ts`(2701) ·
`src/slide.ts`(572) · `src/core-interfaces.ts`(2401) · `types/index.d.ts`(3212) · `src/animations/validate.ts` ·
`src/animations/trigger.ts` · `src/animations/index.ts` · `scripts/assert-registry-contract.cjs`(790) ·
`scripts/assert-animation-templates.cjs` · 7 个目标测试套件（815 / 287 / 324 / 356 / 1203 / 1118 / 87 行）
+ 辅助套件（`animation-direction` / `animation-templates` / `load-animation-module`）。

**Tracked-source check**：本文件引用的每一个类比路径都用 `git ls-files --` 验证为 **git 跟踪**源文件
（`scripts/assert-registry-contract.cjs`、`src/animations/{registry,engine,trigger}.ts`、`src/core-interfaces.ts`、
`src/gen-xml.ts`、`src/slide.ts`、`tests/*.test.cjs`（7 个）、`tests/run-all.cjs`、`types/index.d.ts`）。
**未引用** `src/bld/**`（0 条跟踪）、`dist/**`（产物目录）。

**Baseline verified**：`node tests/run-all.cjs` → **17 files / 0 failed**（2026-12-01 实跑）。

**Pattern extraction date**：2026-12-01
**Valid until**：2026-12-08（本仓代码变动频繁；执行前建议重跑 §S-5 的基线命令确认未漂移）

---

## PLANNER HANDOFF（本文件给 `gsd-planner` 的三条硬约束）

1. **只改 §File Classification 里 M-01…M-13 的文件**，且**每个改动点都已给出逐字现状 + 逐字目标**；
   §「Existing Patterns — MUST PRESERVE」§ 的 14 条**不得重做**。
2. **三处差距必须同 wave 落地**：只删 `registry.ts` 的断言而不改 `scripts/assert-registry-contract.cjs`
   ⇒ 守卫立刻红；只删 `registry.ts` 的断言而不改 6 处测试断言 ⇒ `npm test` 立刻红（RESEARCH「Pitfall 1」）。
3. **本轮产物字节不变**：`type` 不落到 XML、`extensions` 未知键不落到 XML ⇒
   `tests/animation-api.test.cjs` 的 5 份 SC5 黄金样本**必须逐字节相同**；
   `gen:animations:check` / `compare-wps-corpus --check` 必然仍绿。