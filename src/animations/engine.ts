/**
 * Phase 3 动画拼装引擎 —— 把「自定义 ID + 一条（或一组）配置」拼成整段 `<p:timing>`。
 *
 * 边界（锁定决策）：
 *
 *   - D3-01：公开调用形态是 Slide 方法 `slide.genXmlAnimation(elId, config)`；
 *     本文件是它背后的唯一拼装入口 `buildAnimationTiming(host, elId, config)`。
 *   - D3-02：`spid` = 对象在 `host._slideObjects` 里的全局索引 + 2，与写盘同源
 *     （`src/gen-xml.ts` 的 `String(idx + 2)`）；不另建 id→spid 映射表。
 *   - D3-03：目标解析失败（找不到 / 同 ID 多个 / 类型不支持）一律抛错，
 *     不取第一个、不静默跳过。
 *   - D3-04：引擎自产的错误统一 `ERROR: genXmlAnimation() error: …`；
 *     注册表抛出的错误**原样上抛**，不 catch、不改写前缀。
 *   - D3-05：返回整段完整 `<p:timing>`（tmRoot / mainSeq 骨架 + `<p:tnLst>` +
 *     `<p:bldLst>`），不是片段。
 *   - D3-06：id 计数器在每次调用内部完成 —— tmRoot=1、mainSeq=2 固定，
 *     效果相关的 `cTn@id` 从 3 起顺序分配；grpId 从 0 起按**效果段**顺序递增；
 *     计数器不跨调用续接。
 *   - D3-07：`<p:bldLst>` 每**效果段**一条 `<p:bldP spid grpId animBg="1"/>`。
 *   - D3-08：一次调用把整组配置收全 —— 数组按配置顺序拼一棵 `<p:timing>`，
 *     不提供 append 式的增量构建器（拼两棵 `<p:timing>` 是非法的）。
 *   - D3-09：嵌套效果（`meantime` / `auto`）**只保留含 `presetID=` 的最内层
 *     行为 par** —— 它自己的外层（`cond delay="indefinite"`）与中层
 *     （`cond delay="0"`）一并丢弃，id 也不给它们留（D3-06）。
 *   - D3-11：「前一个效果」= 配置数组里的前一个。`meantime` / `auto` 挂在
 *     **最近的 click 组拥有者**下（链式向上找）；嵌套片段与组拥有者的内层
 *     行为 par **平级**（同一个中层 par 的 `<p:childTnLst>`），排在其后。
 *   - D3-12：页内第一个效果是 `meantime` 时按 `click` 渲染；页内第一个效果是
 *     `auto` 时直接抛错 —— 这一页还没有可依附的前一个触发源。
 *   - D3-14：`delay` 只落最内层行为 par 的 `<p:cond delay="…">`，中层 par 的 cond 固定 0。
 *   - D3-16：`duration` 必填，缺失即报错并给出该模板的 `defaultDuration` 作建议值。
 *   - D3-17：模板的三层 par 骨架原样保留，引擎只做 **token 级**替换 ——
 *     `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` /
 *     `__DELAY__` / `__ENDDELAY__`；**不重建任何 `<p:cTn>`**，否则会丢掉模板自带的
 *     accel / decel / nodePh 等属性。
 *   - `__ENDDELAY__` = 动画链**真正结束**前一毫秒 =
 *     `模板内最晚一段的起点 + duration - 1`。真实 PowerPoint 的退场模板把
 *     终态隐藏 `<p:set>` 放在这一刻（9/9 退场样本都是「隐藏时刻 == 链终点 - 1」，
 *     单段样本 dur=500 → delay 499），而不是开头 —— 放在开头会让形状在动画
 *     开始前就消失，肉眼看就是「没效果」；放得太早（多段递进效果只按单段
 *     duration 算）会让形状在动画播到一半时就没了，后半段播在不可见的形状上。
 *   - D3-19 / D3-23：combo 效果（一个效果名对应多张模板，如 `backInDown`
 *     → `entr:2:7` + `entr:54:0`）的各段是**同一个点击组**里的兄弟行为 par
 *     —— 第一段 `nodeType="clickEffect"`，其余段 `nodeType="withEffect"`
 *     （= 同时播放）。每段**各自一个 grpId、各自一条 `<p:bldP>`**：真实
 *     PowerPoint 写出的 clickEffect=grpId 0 / withEffect=grpId 1、
 *     `<p:bldLst>` 里是两条 `<p:bldP spid="2" grpId="0|1"/>`；几段共用一个
 *     grpId 会被 PowerPoint 折叠成**一个**效果（动画窗格只出现一条），
 *     组合体的第二段就永远不播。
 *
 * 三步分工（03-02）：
 *
 *   1. `prepareEffects` —— 只解析、只校验，**不产出任何 XML**；
 *   2. `renderEffectSegments` —— 只回填 token，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」出片段；
 *   3. `renderTimingEnvelope` —— 只拼外壳（tmRoot / mainSeq / `<p:bldLst>`）。
 *
 * 三条不变式（GEN-04 / GEN-05，03-02 T2）：
 *
 *   1. **id 唯一** —— 同一次调用内所有 `<p:cTn>@id` 两两不同。tmRoot=1、
 *      mainSeq=2 固定占掉，效果相关的 id 从 3 起，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」连续分配；一个模板消耗几个号，就看它身上
 *      有几个 `__ID__`。计数器活在调用内部，**不跨调用续接**。
 *   2. **grpId 唯一且递增** —— grpId 从 0 起按**效果段**顺序分配（不是按效果
 *      分配）：一个效果对应多张模板时，每段各拿一个（真实 PowerPoint 的
 *      clickEffect=0 / withEffect=1 就是这么写的）。几段共用一个 grpId 会被
 *      PowerPoint 折叠成一个效果（COM 实测：组合体页只解析出 1 条效果）。
 *   3. **bldP 一一对应** —— 每个**效果段**在 `<p:bldLst>` 里**恰好**一条
 *      `<p:bldP spid grpId animBg="1"/>`，属性顺序固定 spid → grpId → animBg。
 *      模板自己没写 `__GRPID__` 占位符（如 emph:1:2）时，引擎**不注入**
 *      grpId 属性，但 `<p:bldLst>` 里仍有它那一条。
 *
 * 「先校验、后产出」：任何一个配置解析不过，整次调用抛错，
 * 绝不返回半棵 `<p:timing>`（GEN-01）。
 *
 * combo 展开（D3-19 / D3-23）：一个效果名可能对应多个 `presetKey`
 * （如 `backInDown` → `entr:2:7` + `entr:54:0`）。它们是**同一个点击组**
 * 里的兄弟行为 par（顺序与 `presetKeys` 一致），第一段是触发源
 * （`nodeType="clickEffect"`），其余段 `nodeType="withEffect"` = 与前一段
 * 同时播放；几段共用同一个 grpId、id 各自连续取，但 `<p:bldLst>` 里只对应
 * **一条** `<p:bldP>` —— bldP 按效果计数，不按 par 段计数。
 *
 * ⚠️ 不要把 combo 的各段拆成多个顶层 `<p:par>`：那样每段都会变成一个
 * 各自 `cond delay="indefinite"` 的点击组（第二段要再点一次才播；退场
 * combo 还会因为第一段结束时已把形状隐藏而彻底看不见）。
 *
 * 查找逻辑一律留在 `registry.ts`：效果名走 `resolveEffect`、presetKey 走
 * `getTemplateByPresetKey`；本文件不另建查询入口，也不加索引或缓存 ——
 * 那会让「谁说了算」变成两处。
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import {
  DIRECTION_PRESET_MAP,
  deriveDirectionFromParams,
  escapeTemplateValue,
  getRegistryEntry,
  getTemplateByPresetKey,
  resolveEffect,
  validateParamsForPresetKey,
} from './registry';
import type { AnimationTemplate } from './registry';
import {
  NODE_TYPE_BY_TRIGGER,
  planTriggerTree,
  replaceChildTnLstContent,
  splitParLayers,
} from './trigger';
import type { AnimationTrigger, TriggerNode } from './trigger';
import { PRESET_CLASS, SLIDE_OBJECT_TYPES } from '../core-enums';
import type { AnimationConfig, AnimationDirection, AnimationEntry, ISlideObject } from '../core-interfaces';

/** 引擎读目标所需的最小宿主形状（不依赖 Slide 类，避免循环引用）。 */
export interface AnimationHost {
  _slideObjects: ISlideObject[];
}

/** 引擎的返回值。 */
export interface AnimationBuildResult {
  /** 整段 `<p:timing>` XML。 */
  xml: string;
  /** 降级 / 警告信息（不得静默丢弃，D3-21 / D3-22）。 */
  warnings: string[];
  /** 校验并转义后的模板参数（只透传；方向与幅度按 D-11/D-12 落地或告警）。 */
  params: Record<string, string>;
  /** 缓动（Phase 3 只透传，不进 `<p:timing>`，D3-15）。 */
  easing?: string;
}

/**
 * `cTn@id` 计数器（D3-06）。
 *
 * 计数器活在**一次调用内部**：tmRoot=1、mainSeq=2 固定占掉，
 * 效果相关的 id 从 3 起顺序分配；计数器不跨调用续接，
 * 也不做模块级缓存（模块级缓存会让第二次调用接着第一次的号走）。
 */
export interface IdCounter {
  /** 下一个可用的 `cTn@id`。 */
  next: number;
}

/** 模板分类表（按 presetClass 分文件，与 `registry.ts` 同源）。 */
const TEMPLATE_TABLES: Record<string, Record<string, AnimationTemplate>> = {
  entr: entranceTemplates,
  emph: emphasisTemplates,
  exit: exitTemplates,
  path: pathTemplates,
};

/** 家族名（调用方在 `type` 里写的值）。 */
export type AnimationFamily = 'in' | 'out' | 'attention' | 'path';

/**
 * 家族映射（type → presetClass）—— 全仓唯一一份。
 *
 * `type` 是调用方写的家族名（in / out / attention / path），`presetClass` 是模板库
 * 里的分类名（entr / exit / emph / path）；两边不同名，必须显式换算。
 * 效果名入口的家族由注册表给出，presetKey 入口的家族由模板的 `presetClass` 反推
 * （D3-18 的家族一致性校验就靠这两张表）。
 */
export const TYPE_TO_PRESET_CLASS: Record<AnimationFamily, string> = {
  in: PRESET_CLASS.ENTR,
  out: PRESET_CLASS.EXIT,
  attention: PRESET_CLASS.EMPH,
  path: PRESET_CLASS.PATH,
};

/** `TYPE_TO_PRESET_CLASS` 的逆映射（presetClass → type）。 */
export const PRESET_CLASS_TO_TYPE: Record<string, AnimationFamily | undefined> = {
  entr: 'in',
  exit: 'out',
  emph: 'attention',
  path: 'path',
};

/** 合法的 easing 取值（D3-15；Phase 4 起真正进 `<p:timing>`，见 `EASING_CURVES`）。 */
export const EASING_VALUES: string[] = ['linear', 'easeIn', 'easeOut', 'easeInOut', 'swing'];

/**
 * `easing` → `accel` / `decel` 的映射表（D-16，按 04-04「修正 2」定稿）。
 *
 * 值是 OOXML 的万分比（`a:ST_PositiveFixedPercentage`，0–100000；100000 = 100%）：
 *
 *   - `linear`    ⇒ 两端都是 0 = **两端都不写**（并清掉模板自带的那两端 ⇒ 直线）；
 *   - `easeIn`    ⇒ `accel="50000"`（ECMA：accel = 「从 0 加速到常速」占时长的比例 ⇒ CSS ease-in）；
 *   - `easeOut`   ⇒ `decel="50000"`（decel = 「从常速减速到 0」⇒ CSS ease-out）；
 *   - `easeInOut` ⇒ 两端各 25000（推断：真实样本里没有 25000 的先例，但 ECMA 的定义
 *     就是「各占时长百分比」，两端各半是唯一自洽值）；
 *   - `swing`     ⇒ 两端各 50000 —— 唯一实证是真实样本 headShake 的
 *     `<p:cTn id="543" dur="250" accel="50000" decel="50000" autoRev="1" fill="hold">`。
 *     旧 D-16 记的 `decel=30000` 在 547 个真实 cTn 里**一次都没出现**，且与 easeOut 同形，
 *     04-04 已按实证修正。
 */
export const EASING_CURVES: Record<string, { accel: number; decel: number }> = {
  linear: { accel: 0, decel: 0 },
  easeIn: { accel: 50000, decel: 0 },
  easeOut: { accel: 0, decel: 50000 },
  easeInOut: { accel: 25000, decel: 25000 },
  swing: { accel: 50000, decel: 50000 },
};

/**
 * 扩展属性（`accel` / `decel` / `autoRev`）的落层开关（04-04「修正 1」，对 D-14 的落点细化）。
 *
 * - `'behavior'`（默认，也是真实样本的落点：`autoRev="1"` 22/22 都在这一层）⇒
 *   写到每个行为节点 `<p:cBhvr>` 层的 cTn —— 那一层带 `dur`，而 accel / decel
 *   是「占时长的百分比」，没有 dur 就没有基准；
 * - `'effect'` ⇒ 四个属性全部写到效果级 cTn（带 `presetID` 的那个）。
 *
 * **一次只写一层**：两层都写会让同一段曲线被复合两次（PowerPoint 只认一个节点的属性），
 * 所以这里没有一个「都写」的取值。
 */
export const BEHAVIOR_ATTR_TARGET: 'behavior' | 'effect' = 'behavior';

/**
 * spid 与「对象索引 + 2」不同源的目标类型：表格 / 媒体 / 在线 / 表格单元格 / 备注。
 *
 * 表格走 `intTableNum * slide._slideNum + 1`、媒体走 `mediaRid + 2`
 * （`src/gen-xml.ts` 的表格分支与媒体分支），拿 `idx + 2` 去指会指错对象。
 */
const UNSUPPORTED_TARGET_TYPES: SLIDE_OBJECT_TYPES[] = [
  SLIDE_OBJECT_TYPES.table,
  SLIDE_OBJECT_TYPES.media,
  SLIDE_OBJECT_TYPES.online,
  SLIDE_OBJECT_TYPES.tablecell,
  SLIDE_OBJECT_TYPES.notes,
];

/**
 * `<p:timing>` 外壳的固定部分（tmRoot=1、mainSeq=2，D3-05 / D3-06）。
 *
 * **`<p:seq>` 必须带 `prevCondLst` / `nextCondLst`**（debug 会话
 * node-demo-animation-noop 的第 2 个根因）。
 *
 * `mainSeq` 的 `<p:seq>` 除了 `<p:cTn>` 之外还要写这两个条件表：
 *
 * ```xml
 * <p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>
 * <p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>
 * ```
 *
 * `nextCondLst` 的 `evt="onNext"` + `p:sldTgt` 就是「用户按下鼠标/空格 → 把这一次
 * 推进动作交给 mainSeq」的挂载点。mainSeq 下挂的点击组 `<p:cTn>` 用的都是
 * `<p:cond delay="indefinite"/>`，意思就是「等一次点击」；**没有 nextCondLst，序列
 * 就没有接收点击推进的条件源**，这些点击组永远等不到触发。
 *
 * 症状正是「动画窗格里有条目（时间线树被解析出来了），但放映时点击不播放」——
 * 与 fill 极性反了时的表现一模一样，所以只看动画窗格是分辨不出来的。
 *
 * 证据：真实 PowerPoint 导出样本 `demos/node/PptxGenJS_Demo_Node/ppt/slides/slide1.xml`
 * （= `动画示例.xml`，PowerPoint 15.0 导出，82 个效果可正常播放）里，
 * `<p:prevCondLst>` / `<p:nextCondLst>` **各恰好出现 1 次**，位置就是 `mainSeq` 的
 * `<p:seq>` 上，字节与上面两行完全一致。
 *
 * OOXML schema（ECMA-376 `CT_TLTimeNodeSequence`）把这两个元素定义成 `minOccurs="0"`，
 * 所以少写不会让文件「非法」，但 PowerPoint 自己的产物从不省 —— 少写就等于没有点击推进源。
 */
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

/**
 * 引擎自产的错误（契约 `ERROR: <api>() error: <原因>`，D3-04）。
 *
 * `api` 是**调用方的 API 名**：原因文本逐字不变，只换前缀 —— 旧入口
 * `genXmlAnimation` 保持原样，整页入口 `addAnimation` 用自己的名字。
 * 前缀靠**参数下传**而不是事后替换字符串：注册表自己抛的错误
 * （`ERROR: resolveEffect() error: …`）原样上抛，不会被改写。
 *
 * @param {string} reason 原因
 * @param {string} [api] 调用方的 API 名（默认 `genXmlAnimation`）
 * @returns {Error} 带统一前缀的错误
 */
function engineError(reason: string, api: string = 'genXmlAnimation'): Error {
  return new Error(`ERROR: ${api}() error: ${reason}`);
}

/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage(value: unknown): string {
  return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}

/** 取值缺失（undefined / null）。 */
function isMissing(value: unknown): boolean {
  return typeof value === 'undefined' || value === null;
}

/** 家族 → 默认 fill 的映射（见 deriveFillForEffect 的证据说明）。 */
const FILL_BY_FAMILY: Record<AnimationFamily, 'hold' | 'remove'> = {
  in: 'hold',
  out: 'hold',
  attention: 'hold',
  path: 'hold',
};

/**
 * 推导效果的 `fill`（D3-13）。
 *
 * `fill` 决定行为节点结束后画面留不留：`hold` = 保留行为终态（入场停在显形后、
 * 退场停在隐藏、强调停在强调结束后的状态），`remove` = 行为结束即丢弃终态
 * （形状回到动画前状态）。OOXML `ST_TLTimeFillState` 的默认值就是 `hold`。
 *
 * **四个家族一律推导为 `hold`**，与三处独立证据一致：
 *   - 真实 PowerPoint 样本（`动画示例.xml`）：入场 52/52 = `hold`，强调 23 = `hold`
 *     （另有 2 条 `remove`、5 条无 `fill` 属性，均为样本级特例，不在注册表可达集内）；
 *   - 模板库 × 真实样本逐条交叉制表：119 条可对照的模板 100% 一致，0 条冲突；
 *   - 注册表 `EffectMapping.defaultFill`：117 条效果全部是 `hold`。
 *
 * **极性来源（D3-13 曾判反）**：仓外规范 `animation-format.md` §2.6 的
 * `in/attention ⇒ remove` 是 CSS animation-fill-mode 的语义（结束后清掉动画类与内联
 * 样式），曾被 D3-13 原样搬到 OOXML 的 `<p:cTn fill>` 上；两者在入场/强调上恰好相反 ——
 * 按 CSS 规则写出来的 OOXML 会让 PowerPoint 在行为结束丢弃终态，入场形状不留下终态，
 * 表现为动画窗格有条目但点击不播放（debug 会话 node-demo-animation-noop）。
 *
 * 调用方显式写了 `config.fill` 就用它（D3-13：显式优先），没写才按家族推导。
 *
 * @param {AnimationFamily} family 效果家族（in / out / attention / path）
 * @param {'hold'|'remove'} [explicit] 调用方显式指定的 fill
 * @returns {'hold'|'remove'} 最终采用的 fill
 */
export function deriveFillForEffect(
  family: AnimationFamily,
  explicit?: 'hold' | 'remove'
): 'hold' | 'remove' {
  if (explicit === 'hold' || explicit === 'remove') {
    return explicit;
  }
  // 家族 → fill 映射：四个家族都取 hold（证据见上方注释）。
  // 写成一张表而不是三元表达式，是为了让「哪个家族该用什么极性」一眼可见；
  // 将来若某个家族实测出别的极性，只改这张表即可。
  return FILL_BY_FAMILY[family];
}

/**
 * 把片段里「带 presetID= 的那个 `<p:cTn>`」的 `fill` 改成指定值（D3-13）。
 *
 * **定点覆写，不重建节点**：只改那个开始标签里 `fill="…"` 的取值，标签之后的内容
 * 一个字符都不动 —— 子 `<p:set>` 上的 `fill="hold"`、`nodePh="1"`、`accel`、
 * `decel` 全部原样保留（accel/decel 留到 Phase 4 改）。
 *
 * 模板没写 `fill=` 时**不注入**一个：返回与输入逐字符相同的字符串。
 * 找不到带 `presetID=` 的 `<p:cTn>` 时抛错 —— 宁可炸，也不要静默改错地方。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {'hold'|'remove'} fill 目标 fill
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 覆写后的片段
 */
export function rewriteInnerFill(xmlSegment: string, fill: 'hold' | 'remove', api: string = 'genXmlAnimation'): string {
  const presetAt = xmlSegment.indexOf('presetID=');
  const tagStart = presetAt === -1 ? -1 : xmlSegment.lastIndexOf('<p:cTn', presetAt);
  const tagEnd = tagStart === -1 ? -1 : xmlSegment.indexOf('>', tagStart);
  const startTag = tagEnd === -1 ? '' : xmlSegment.slice(tagStart, tagEnd);
  if (presetAt === -1 || startTag.indexOf('presetID=') === -1) {
    throw engineError('模板片段里找不到带 presetID 的行为节点，无法定位 fill。', api);
  }
  // 属性的分隔符是空格：这样 'fill=' 不会误配到别的属性名上。
  const fillAt = startTag.indexOf(' fill=');
  if (fillAt === -1) {
    // 模板没写 fill 属性：不注入，输出与输入逐字符相同。
    return xmlSegment;
  }
  const valueStart = tagStart + fillAt + ' fill='.length;
  const quote = xmlSegment.charAt(valueStart);
  if (quote !== '"' && quote !== "'") {
    return xmlSegment;
  }
  const valueEnd = xmlSegment.indexOf(quote, valueStart + 1);
  if (valueEnd === -1) {
    return xmlSegment;
  }
  return xmlSegment.slice(0, valueStart + 1) + fill + xmlSegment.slice(valueEnd);
}

/** 一条属性改动：`value === null` 表示**删掉**这个属性（= 交还给模板/不写）。 */
interface CtnAttrEdit {
  name: string;
  value: string | null;
}

/**
 * 覆写一个 `<p:cTn …>` 开始标签里的若干属性（04-04 PRM-03）。
 *
 * 三条纪律：
 *
 * 1. **只动开始标签** —— 标签之前、标签之后的内容一个字符都不碰；
 * 2. **不重复、幂等** —— 同名属性已存在就换取值，没有才插；同一段连跑两次结果相同；
 * 3. **自闭合陷阱** —— 开始标签以 `/>` 收尾时属性要插在 `/` **之前**，
 *    否则会拼出 `… accel="50000"/ >` 这种畸形标签（PowerPoint 直接报文件损坏）。
 *
 * 新属性优先插在 ` fill="` 之前：`fill` 在 XSD 里排在 `accel` / `decel` / `autoRev`
 * 之后，于是按 `repeatCount → accel → decel → autoRev` 的顺序依次调用，
 * 落下来的就是 XSD 顺序。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {number} tagStart `<p:cTn` 的起始下标
 * @param {CtnAttrEdit[]} edits 要落地的改动（按调用顺序插入）
 * @returns {string} 覆写后的片段
 */
function rewriteCtnAttributes(xmlSegment: string, tagStart: number, edits: CtnAttrEdit[]): string {
  if (tagStart < 0) {
    return xmlSegment;
  }
  // 属性区从 `<p:cTn` 之后开始；每改一次都重算一次结束位置（插入/删除会改长度）。
  const attrStart = tagStart + '<p:cTn'.length;
  let segment = xmlSegment;

  for (const edit of edits) {
    const tagEnd = segment.indexOf('>', tagStart);
    if (tagEnd === -1) {
      break;
    }
    const selfClosing = segment.charAt(tagEnd - 1) === '/';
    const attrEnd = selfClosing ? tagEnd - 1 : tagEnd;
    const attrText = segment.slice(attrStart, attrEnd);
    const found = new RegExp(`\\s+${edit.name}="[^"]*"`).exec(attrText);

    if (edit.value === null) {
      // 删掉已有属性（模板自带的 accel/decel 就是这样被 `linear` 清掉的）。
      if (found) {
        const at = attrStart + found.index;
        segment = segment.slice(0, at) + segment.slice(at + found[0].length);
      }
      continue;
    }

    const attribute = `${edit.name}="${edit.value}"`;
    if (found) {
      const at = attrStart + found.index;
      segment = segment.slice(0, at) + ` ${attribute}` + segment.slice(at + found[0].length);
      continue;
    }
    const fillAt = attrText.indexOf(' fill=');
    const insertAt = fillAt === -1 ? attrEnd : attrStart + fillAt;
    segment = segment.slice(0, insertAt) + ` ${attribute}` + segment.slice(insertAt);
  }

  return segment;
}

/**
 * 找效果级 cTn 的下标 —— 带 `presetID=` 的那个行为 par 层 `<p:cTn>`。
 *
 * 定位法与 `rewriteInnerFill` 完全一致：先找 `presetID=`，再往回找最近的开标签。
 *
 * @param {string} xmlSegment 一段效果片段
 * @returns {number} 起始下标；找不到返回 -1
 */
function effectCtnStart(xmlSegment: string): number {
  const presetAt = xmlSegment.indexOf('presetID=');
  return presetAt === -1 ? -1 : xmlSegment.lastIndexOf('<p:cTn', presetAt);
}

/**
 * 找所有「计时行为」的 cTn 下标 —— `<p:cBhvr>` 之后紧跟的那个 `<p:cTn …>`（落层 D-14 修正）。
 *
 * 为什么必须落 `<p:cBhvr>` 层：`accel` / `decel` 是**时长百分比**，而带 `presetID`
 * 的行为 par 层 cTn 没有 `dur`；`<p:cBhvr>` 层才有 `dur="__DUR__"`。真实样本里
 * `accel` / `decel` / `autoRev` 100% 出现在这一层，行为 par 层 0 次（168 张模板同结论）。
 *
 * **跳过 `dur="1"` 的瞬时行为**：那是 `<p:set>`（切可见性）的写入，没有曲线可言；
 * 一张模板里往往既有 `<p:set>` 又有真正的 `animEffect`，不跳过就会把 accel
 * 撒到可见性写入上。这也正好让「整段没有计时行为」（如 `entr:1:0` 只有 `<p:set>`）
 * 走到回退分支。
 *
 * @param {string} xmlSegment 一段效果片段
 * @returns {number[]} 起始下标数组（升序）
 */
function behaviorCtnStarts(xmlSegment: string): number[] {
  const starts: number[] = [];
  const pattern = /<p:cBhvr\b/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(xmlSegment)) !== null) {
    const tagStart = xmlSegment.indexOf('<p:cTn', match.index);
    if (tagStart === -1) {
      continue;
    }
    const tagEnd = xmlSegment.indexOf('>', tagStart);
    if (tagEnd === -1) {
      continue;
    }
    const durMatch = /\sdur="([^"]*)"/.exec(xmlSegment.slice(tagStart, tagEnd));
    if (!durMatch || durMatch[1] === '1') {
      continue;
    }
    starts.push(tagStart);
  }
  return starts;
}

/**
 * 把扩展参数写进一段已经回填好 token 的效果片段（04-04 PRM-03）。
 *
 * 落层（**修正 D-14**，只写一层，写两层会双重复合 / 互相抵消）：
 *
 * - `repeatCount` → 效果级 cTn（带 `presetID` 的行为 par 层）：它管「这一段播几遍」；
 * - `accel` / `decel` / `autoRev` → 每个计时行为的 `<p:cBhvr>` 层 cTn（那层才有 `dur`）；
 * - `BEHAVIOR_ATTR_TARGET === 'effect'` 时三个属性全部退回效果级（留给调试/对照组），
 *   正常不会走到；`'behavior'` 下若整段找不到计时行为，则回退效果级并报警告。
 *
 * 取值语义（`resolveExtendedBehavior` 已经算好，这里只负责写）：
 * `accel`/`decel` 为 0 ⇒ **不写**该属性并清掉模板自带的值；`autoRev` 只写 `"1"`。
 * `hasCurve === false` 且没有 `repeatCount` / `autoReverse` 时**原样返回**，
 * 保证「不给扩展参数 = 输出逐字节不变」（04-01 的冻结哈希靠这条）。
 *
 * @param {string} xmlSegment 一段效果片段（token 已回填）
 * @param {ExtendedBehaviorSpec} spec 扩展参数
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @param {string[]} [warnings] 收集警告的数组（回退时追加一条，去重）
 * @returns {string} 覆写后的片段
 */
export function applyBehaviorAttributes(
  xmlSegment: string,
  spec: ExtendedBehaviorSpec,
  api: string = 'addAnimation',
  warnings?: string[]
): string {
  const wantsCurve = spec.hasCurve;
  const wantsRepeat = typeof spec.repeatCount === 'number';
  const wantsAutoRev = spec.autoReverse === true;
  if (!wantsCurve && !wantsRepeat && !wantsAutoRev) {
    return xmlSegment;
  }
  if (typeof xmlSegment !== 'string' || xmlSegment.length === 0) {
    return xmlSegment;
  }

  let segment = xmlSegment;

  // ① repeatCount：管「播几遍」，永远落在带 presetID 的效果级 cTn 上。
  //    p:ST_TLTime 以千分之一计（1000 = 播 1 次），API 语义是「含首次的总次数」。
  if (wantsRepeat) {
    const repeatStart = effectCtnStart(segment);
    if (repeatStart !== -1) {
      segment = rewriteCtnAttributes(segment, repeatStart, [
        { name: 'repeatCount', value: String(spec.repeatCount! * 1000) },
      ]);
    }
  }

  if (!wantsCurve && !wantsAutoRev) {
    return segment;
  }

  // ② accel / decel / autoRev：落在每个计时行为的 <p:cBhvr> 层。
  const useBehaviorLayer = BEHAVIOR_ATTR_TARGET === 'behavior';
  const behaviorStarts = useBehaviorLayer ? behaviorCtnStarts(segment) : [];
  const fellBack = useBehaviorLayer && behaviorStarts.length === 0;
  const fallbackStart = fellBack || !useBehaviorLayer ? effectCtnStart(segment) : -1;
  const targetStarts = fellBack || !useBehaviorLayer
    ? fallbackStart === -1
      ? []
      : [fallbackStart]
    : behaviorStarts;

  if (fellBack && targetStarts.length > 0 && warnings) {
    const note = '模板片段里没有带 dur 的计时行为，accel/decel/autoRev 已回退写到效果级 cTn。';
    if (warnings.indexOf(note) === -1) {
      warnings.push(note);
    }
  }

  const edits: CtnAttrEdit[] = [];
  if (wantsCurve) {
    // 0 表示「这一端不要曲线」：不写属性，模板自带的值也清掉。
    edits.push({ name: 'accel', value: !spec.accelerate ? null : String(spec.accelerate) });
    edits.push({ name: 'decel', value: !spec.decelerate ? null : String(spec.decelerate) });
  }
  if (wantsAutoRev) {
    edits.push({ name: 'autoRev', value: '1' });
  }

  // 从后往前改：插入只会让**后面**的标签位移，倒序遍历保证前面的下标仍然有效。
  for (let i = targetStarts.length - 1; i >= 0; i--) {
    segment = rewriteCtnAttributes(segment, targetStarts[i], edits);
  }

  return segment;
}

/**
 * 取效果的家族（效果名入口看注册表，presetKey 入口看模板的 presetClass）。
 *
 * D3-18：家族决定 `fill` 的推导，也决定 `type` 校验时该跟谁比。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} presetKey 该效果解析出来的模板键
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationFamily} 效果家族
 */
function familyOfEffect(config: AnimationConfig, presetKey: string, api: string = 'genXmlAnimation'): AnimationFamily {
  const effect = config.effect;
  if (typeof effect === 'string' && effect.length > 0) {
    const entry = getRegistryEntry(effect);
    if (entry && entry.type) {
      return entry.type;
    }
  }
  const meta = templateMetaFor(presetKey, api);
  return PRESET_CLASS_TO_TYPE[meta.presetClass] || 'in';
}

/**
 * 把配置归一成数组。
 *
 * 单对象 → 单元素数组；空数组 → 抛错（意图不明确，抛错比猜一个更诚实）。
 *
 * @param {AnimationConfig|AnimationConfig[]} config 调用方给的配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationConfig[]} 配置数组
 */
function normalizeConfig(config: AnimationConfig | AnimationConfig[], api: string = 'genXmlAnimation'): AnimationConfig[] {
  if (Array.isArray(config)) {
    if (config.length === 0) {
      throw engineError('动画配置为空（至少要给一个效果）。', api);
    }
    for (let index = 0; index < config.length; index++) {
      const item = config[index];
      if (!item || typeof item !== 'object') {
        throw engineError(`动画配置数组第 ${index + 1} 项不是对象。`, api);
      }
    }
    return config.slice();
  }
  if (!config || typeof config !== 'object') {
    throw engineError('动画配置必须是对象或对象数组。', api);
  }
  return [config];
}

/**
 * 把自定义 ID 解析成数字 spid。
 *
 * D3-24：直接读 `slide._slideObjects[i].options.id`，精确匹配、大小写敏感；
 * spid = 该对象的全局索引 + 2。本计划对扫描侧收窄为「只匹配非空 id」——
 * 图片路径恒定写入 `id: opt.id || ''`，把 '' 当有效 ID 会让任意一张没有
 * 自定义 ID 的图片命中；而调用方把 '' 作为目标 ID 传入时仍按无效 ID 抛错。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {string} elId 目标对象的自定义 ID
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {number} 目标 spid
 */
function resolveTargetSpid(host: AnimationHost, elId: string, api: string = 'genXmlAnimation'): number {
  if (typeof elId !== 'string') {
    throw engineError(`目标 ID 必须是字符串，收到 ${typeof elId}。`, api);
  }
  if (elId.length === 0) {
    throw engineError('目标 ID 不能为空字符串。', api);
  }

  const objects = (host && host._slideObjects) || [];
  const hits: Array<{ index: number; object: ISlideObject }> = [];
  for (let index = 0; index < objects.length; index++) {
    const object = objects[index];
    const options = object ? object.options : undefined;
    const id = options ? options.id : undefined;
    if (typeof id === 'string' && id.length > 0 && id === elId) {
      hits.push({ index, object });
    }
  }

  if (hits.length === 0) {
    throw engineError(`页面上找不到自定义 ID "${escapeForMessage(elId)}" 对应的对象。`, api);
  }
  if (hits.length > 1) {
    throw engineError(
      `自定义 ID "${escapeForMessage(elId)}" 在同一页上命中 ${hits.length} 个对象（同一页的自定义 ID 必须唯一）。`,
      api
    );
  }

  const hit = hits[0];
  const type = hit.object ? hit.object._type : undefined;
  if (type && UNSUPPORTED_TARGET_TYPES.indexOf(type) !== -1) {
    throw engineError(
      `目标 ID "${escapeForMessage(elId)}" 命中的是 ${type} 类型对象，这类对象的编号与「对象索引 + 2」不同源，` +
        `暂不支持作为动画目标。`,
      api
    );
  }

  return hit.index + 2;
}

/**
 * 按 presetKey 查模板元数据（`presetClass` / `defaultDuration`）。
 *
 * 判定命中一律用 `Object.prototype.hasOwnProperty.call`，`__proto__` /
 * `constructor` / `prototype` 不得命中任何模板（T-03-16）。
 *
 * @param {string} presetKey 模板键
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationTemplate} 模板元数据
 */
function templateMetaFor(presetKey: string, api: string = 'genXmlAnimation'): AnimationTemplate {
  for (const className of Object.keys(TEMPLATE_TABLES)) {
    const table = TEMPLATE_TABLES[className];
    if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
      return table[presetKey];
    }
  }
  throw engineError(`模板键 "${escapeForMessage(presetKey)}" 不在模板库里。`, api);
}

/** 一个效果解析后的中间形态。 */
interface ResolvedEffect {
  /** 模板正文（一个效果可能对应多张模板 —— combo 效果）。 */
  templates: string[];
  /** 模板键（与 `templates` 一一对应）。 */
  presetKeys: string[];
  /** 注册表给出的降级 / 警告信息。 */
  warnings: string[];
  /** 校验并转义后的参数。 */
  params: Record<string, string>;
}

/**
 * 一个效果「解析完毕、尚未渲染」的中间形态（03-02）。
 *
 * 这是 `prepareEffects` 的产物、`renderEffectSegments` 的输入：
 * 解析阶段把「这个效果是什么、要多少号、归哪一组」全部定下来，
 * 渲染阶段只负责把 token 填进去 —— 两段职责不混在一起。
 */
export interface PreparedEffect {
  /** 该效果在配置数组里的序号（0 起）。 */
  index: number;
  /** 模板键（与 `templates` 一一对应；combo 效果有多个）。 */
  presetKeys: string[];
  /** 模板正文（与 `presetKeys` 一一对应；combo 效果有多个）。 */
  templates: string[];
  /** 该效果第一段的 grpId（= `segmentGrpIds[0]`）。 */
  grpId: number;
  /**
   * 每个效果段各自的 grpId（与 `templates` 一一对应）。
   *
   * 真实 PowerPoint 写出的 combo 是 clickEffect=grpId 0 / withEffect=grpId 1 ——
   * **每段一个 grpId**，`<p:bldLst>` 里也一条 `<p:bldP>` 对一段。几段共用一个
   * grpId 会被 PowerPoint 折叠成**一个**效果（动画窗格只出现一条），组合体的
   * 第二段就永远不播。
   */
  segmentGrpIds: number[];
  /**
   * 触发方式（`nodeType` 由它查 `NODE_TYPE_BY_TRIGGER` 得到）。
   *
   * 这里存的是**归一后**的触发方式：页内第一个效果若写的是 `meantime`，
   * 按 D3-12 归一成 `click`（这一页还没有可依附的前一个触发源），
   * 因此它的 `nodeType` 是 `clickEffect`。
   */
  trigger: AnimationTrigger;
  /** 配置里写的原始触发方式（归一前的值，排查问题时看它）。 */
  rawTrigger: AnimationTrigger;
  /** 该效果在触发树里的节点（归属口径见 `planTriggerTree`）。 */
  node: TriggerNode;
  /** 是否是挂在组拥有者下面的嵌套效果（D3-09 / D3-11）。 */
  nested: boolean;
  /** 目标 spid。 */
  spid: number;
  /** 延迟（毫秒）。 */
  delay: number;
  /** 时长（毫秒）。 */
  duration: number;
  /** 降级 / 警告信息（不得静默丢弃，D3-21 / D3-22）。 */
  warnings: string[];
  /** 校验并转义后的模板参数（只透传；方向与幅度按 D-11/D-12 落地或告警）。 */
  params: Record<string, string>;
  /** 缓动（Phase 3 只透传，不进 `<p:timing>`，D3-15）。 */
  easing?: string;
  /** 最终采用的 fill（D3-13：显式优先，否则按家族推导）。 */
  fill: 'hold' | 'remove';
}

/**
 * 效果 → 扩展参数（04-04 PRM-03 / PRM-04）。
 *
 * **不放进 `PreparedEffect`**：04-01 的冻结契约要求 `prepareEffects(...)` 的输出
 * **逐字节不变**（`tests/animation-engine.test.cjs` 用 sha256 钉死了序列化结果），
 * 多一个字段就会破约。WeakMap 不参与 `JSON.stringify`，效果对象被回收时条目自动消失。
 */
const behaviorByEffect = new WeakMap<PreparedEffect, ExtendedBehaviorSpec>();

/** 空 spec：不写 `repeatCount`、不动 accel/decel、不动 `autoRev`（模板原生曲线原样保留）。 */
const EMPTY_BEHAVIOR: ExtendedBehaviorSpec = { hasCurve: false };

/**
 * 取一条效果的扩展参数。没登记过 ⇒ 空 spec（渲染层据此完全不动模板）。
 *
 * @param {PreparedEffect} effect 准备好的效果
 * @returns {ExtendedBehaviorSpec} 扩展参数
 */
function behaviorOfEffect(effect: PreparedEffect): ExtendedBehaviorSpec {
  return behaviorByEffect.get(effect) || EMPTY_BEHAVIOR;
}

/**
 * 取配置里的方向（D-10，04-03 PRM-02 写法 A）。
 *
 * **顶层 `config.direction` 优先**，其次 `config.extensions.effectOptions.direction`
 * （上游 JSON 契约把方向放在 effectOptions 里）；两者都没有 ⇒ `undefined`。
 *
 * 引擎**不做取值合法性判断**：取值合法性、`directionEncoding === 'none'` 的拒绝、
 * `DIRECTION_KEY_FORBIDDEN`（`fxWipeIn` / `fxWipeOut` 不接受方向 key，文档 §5.2 / §8 第⑧项）
 * 全部由注册表的 `assertDirection` / `resolveEffect` 负责，错误原样上抛（D3-04 / D3-08）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {string|undefined} 方向取值；没给方向返回 undefined
 */
function resolveDirectionKey(config: AnimationConfig): string | undefined {
  const top = config.direction;
  if (typeof top === 'string') {
    return top.length > 0 ? top : undefined;
  }
  if (top !== undefined && top !== null) {
    // 非字符串的方向值也照样交给注册表报错（不静默忽略）。
    return top as unknown as string;
  }

  const extensions = config.extensions;
  if (extensions && typeof extensions === 'object') {
    const effectOptions = (extensions as Record<string, unknown>).effectOptions;
    if (effectOptions && typeof effectOptions === 'object') {
      const nested = (effectOptions as Record<string, unknown>).direction;
      if (typeof nested === 'string') {
        return nested.length > 0 ? nested : undefined;
      }
      if (nested !== undefined && nested !== null) {
        return nested as unknown as string;
      }
    }
  }
  return undefined;
}

/**
 * 取一个扩展参数（D-13 / 04-04「口径决定 5」）：**顶层字段优先**，其次 `config.extensions[key]`。
 *
 * `extensions` 不是普通对象（`null` / 数组 / 字符串）时当作没给。除了本函数被点名
 * 读取的键（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`，以及方向用的
 * `effectOptions.direction`），`extensions` 里的其它键**一律不读** —— D-17 的
 * 「未识别字段静默忽略」就是这样实现的：不抛错、不告警、也不影响渲染结果。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} key 扩展参数名（顶层字段名与 `extensions` 里的键名一致）
 * @returns {unknown} 取到的原值；两处都没有返回 undefined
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

/**
 * 校验并换算之后的扩展参数（`accel` / `decel` 已是 OOXML 万分比 0–100000）。
 *
 * 字段是否出现就是「要不要写」的开关：`undefined` = 不写该属性（也不动模板自带值）。
 */
export interface ExtendedBehaviorSpec {
  /** 播放总次数（含首次；**API 语义**，写入层再乘 1000）。 */
  repeatCount?: number;
  /** 是否自动反向播放（只有 true 才写 `autoRev="1"`）。 */
  autoReverse?: boolean;
  /** 加速占比（0–100000；0 = 显式清零，即删掉该端属性而不写 `="0"`）。 */
  accelerate?: number;
  /** 减速占比（0–100000；0 = 显式清零）。 */
  decelerate?: number;
  /** 是否给出了任何曲线（`easing` / `accelerate` / `decelerate`）—— 为假时一个字都不动模板。 */
  hasCurve: boolean;
}

/** 把报错里的取值转成可读文本：字符串带引号（`收到 "50%"`），其余原样（`收到 1.5`）。 */
function describeValue(value: unknown): string {
  return typeof value === 'string' ? `"${escapeForMessage(value)}"` : escapeForMessage(value);
}

/**
 * 换算 `accelerate` / `decelerate` 的一侧（D-15 / 04-04「口径决定 7」）。
 *
 * 接受布尔（`true` ⇒ 50000 = 50%、`false` ⇒ 0）与 0–1 的有限数值（×100000）；
 * 其余一律抛错 —— 静默忽略会让调用方以为曲线生效了（D3-21 的同一原则）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {'accelerate'|'decelerate'} key 属性名（同时决定错误文案里的词）
 * @param {string} api 调用方名字（错误前缀用）
 * @returns {number|undefined} 万分比取值；没给返回 undefined
 */
function resolveCurveValue(config: AnimationConfig, key: 'accelerate' | 'decelerate', api: string): number | undefined {
  const value = pickExtension(config, key);
  if (value === undefined) {
    return undefined;
  }
  if (typeof value === 'boolean') {
    return value ? 50000 : 0;
  }
  if (typeof value === 'number') {
    if (!isFinite(value) || value < 0 || value > 1) {
      throw engineError(`${key} 必须在 0–1 之间，收到 ${describeValue(value)}。`, api);
    }
    return Math.round(value * 100000);
  }
  throw engineError(`${key} 只接受布尔或 0–1 之间的数值，收到 ${describeValue(value)}。`, api);
}

/**
 * 读出并校验一条配置里的扩展参数（04-04 PRM-03 / PRM-04）。
 *
 * 口径（依次）：
 *
 *   - 取值位置：顶层字段优先，其次 `config.extensions[key]`（D-13）；
 *   - `repeatCount`：≥1 的整数，语义是「**含首次**的总播放次数」（单位换算在写入层：
 *     `p:cTn/@repeatCount` 是 `p:ST_TLTime` 千分之一，1000 = 播 1 次）；
 *   - `accelerate` / `decelerate`：布尔或 0–1 数值 ⇒ 万分比；
 *   - `easing`：按 `EASING_CURVES` 映射，**只填没被显式指定的那一端**；
 *     显式的 `accelerate` / `decelerate` 优先（04-04「口径决定 3」）；
 *   - 给了任何曲线（easing / accelerate / decelerate）就 `hasCurve = true`：
 *     API 值接管该节点的 accel/decel，没给的那一端写 0（= 删掉模板自带的属性）；
 *     一个都没给 ⇒ `hasCurve = false`，模板自带的原生曲线原样保留；
 *   - `autoReverse`：只有 `=== true` 才算数（`autoRev` 只写 `"1"` —— xsd:boolean 的
 *     默认值是 false，写 `autoRev="0"` 与不写等价，所以不写）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} api 调用方名字（错误前缀用）
 * @returns {ExtendedBehaviorSpec} 已校验、已换算的扩展参数
 */
export function resolveExtendedBehavior(config: AnimationConfig, api: string = 'addAnimation'): ExtendedBehaviorSpec {
  const spec: ExtendedBehaviorSpec = { hasCurve: false };

  const repeatCount = pickExtension(config, 'repeatCount');
  if (repeatCount !== undefined) {
    if (
      typeof repeatCount !== 'number' ||
      !isFinite(repeatCount) ||
      Math.floor(repeatCount) !== repeatCount ||
      repeatCount < 1
    ) {
      throw engineError(`repeatCount 必须是大于等于 1 的整数，收到 ${describeValue(repeatCount)}。`, api);
    }
    spec.repeatCount = repeatCount;
  }

  if (pickExtension(config, 'autoReverse') === true) {
    spec.autoReverse = true;
  }

  const accelerate = resolveCurveValue(config, 'accelerate', api);
  const decelerate = resolveCurveValue(config, 'decelerate', api);
  const easing = typeof config.easing === 'string' ? config.easing : undefined;
  const curve = easing === undefined ? undefined : EASING_CURVES[easing];

  if (curve !== undefined || accelerate !== undefined || decelerate !== undefined) {
    spec.hasCurve = true;
    // 显式值赢；easing 只填没被显式指定的那一端；只有一端显式时另一端写 0
    // （0 在写入层等于「不写该属性」⇒ 顺手把模板自带的那一端清掉）。
    spec.accelerate = accelerate !== undefined ? accelerate : curve === undefined ? 0 : curve.accel;
    spec.decelerate = decelerate !== undefined ? decelerate : curve === undefined ? 0 : curve.decel;
  }

  return spec;
}

/**
 * 方向落在**模板正文**里的效果（唯一例外：动作路径，D-11 ②）。
 *
 * 这些效果没有「方向变体模板」：方向直接写进模板正文的 `path` 属性，
 * 因此这里既不换模板、也不报「没有方向变体」的 warning。
 */
const DIRECTION_IN_BODY_EFFECTS = ['fxMotionPathLine'];

/** 写法 B 需要改写的解析结果（注册表的 `ResolveResult` 与引擎的 `ResolvedEffect` 的公共部分）。 */
interface DirectionPresetTarget {
  presetKeys: string[];
  templates: string[];
  warnings: string[];
  params?: Record<string, string>;
}

/**
 * 写法 B（04-03 PRM-02）：fx 家族的方向参数 ⇒ 换 presetKey。
 *
 * 注册表只负责「方向参数 ⇒ 方向」，落地到 OOXML 是引擎的事：
 * 方向能从参数里反推出来时，按 `DIRECTION_PRESET_MAP` 换成对应的预设模板；
 * 换不到模板时**按默认预设渲染并给出 warning**（不抛错、不静默丢弃）。
 *
 * 反推不出方向（参数缺失 / 取值不在已知形状里）⇒ 什么都不做：
 * 既不换模板，也不告警（04-03 PLAN「方向反推规则」）。
 *
 * @param {string} effect 效果名
 * @param {DirectionPresetTarget} resolved 解析结果（就地改写 presetKeys / templates / warnings）
 */
function applyDirectionPreset(effect: string, resolved: DirectionPresetTarget): void {
  const params = resolved.params || {};
  const direction = deriveDirectionFromParams(effect, params);
  if (!direction) {
    return;
  }

  const defaultKey = resolved.presetKeys[0];
  const map = DIRECTION_PRESET_MAP[effect];
  if (!map) {
    // 这个 fx 家族在 OOXML 预设里没有方向变体。
    if (DIRECTION_IN_BODY_EFFECTS.indexOf(effect) !== -1) {
      // 方向落在模板正文里（动作路径），由模板正文改写处理，不告警。
      return;
    }
    const revealPos = (params['--ppt-reveal-pos'] || '').trim();
    if (revealPos) {
      resolved.warnings.push(
        `参数 "--ppt-reveal-pos" 表达的揭示位置在 OOXML 预设里不可表达（该预设只区分轴向），已按 ${defaultKey} 渲染。`
      );
    } else {
      resolved.warnings.push(
        `方向 "${direction}" 在 OOXML 预设里没有方向变体（${effect}），已按默认预设 ${defaultKey} 渲染。`
      );
    }
    return;
  }

  const target = map[direction];
  if (!target) {
    const available = Object.keys(map).join('、');
    resolved.warnings.push(
      `方向 "${direction}" 在 OOXML 预设里没有对应模板（${effect} 可用方向：${available}），已按默认预设 ${defaultKey} 渲染。`
    );
    return;
  }
  if (target === defaultKey) {
    return;
  }

  let template: string;
  try {
    template = getTemplateByPresetKey(target);
  } catch (error) {
    // 模板库里没有这个预设：按默认预设渲染并告警，不抛错。
    resolved.warnings.push(
      `方向 "${direction}" 对应的预设 "${target}" 不在模板库里（${effect}），已按默认预设 ${defaultKey} 渲染。`
    );
    return;
  }
  resolved.presetKeys[0] = target;
  resolved.templates[0] = template;
}

/**
 * 幅度参数（D-12）：只做取值校验，尚未落到 OOXML。
 *
 * 这些参数表达「幅度 / 尺寸」，OOXML 的预设模板里没有对应的属性可写，
 * 因此只能校验取值并告警，**不得静默丢弃**（D-12）。
 *
 * 注意：`--ppt-motion-x` / `--ppt-motion-y` 不在此列 —— 它们是**方向载体**，
 * 方向真的落到了 `<p:animMotion>` 的 `path` 属性里（见 `rewriteMotionPath`）。
 */
const AMPLITUDE_PARAM_KEYS = [
  '--ppt-slat',
  '--ppt-bar-1',
  '--ppt-bar-2',
  '--ppt-bar-3',
  '--ppt-dissolve-levels',
  '--ppt-inset',
  '--ppt-scale',
  '--ppt-peek',
  '--ppt-strip',
  '--ppt-motion-distance',
  '--ppt-motion-distance-y',
];

/**
 * 把运动轴的取值换算成路径里的位移量。
 *
 * `var(--ppt-motion-distance*)` 是正号、`calc(var(--ppt-motion-distance*) * -1)` 是负号，
 * `0` / `0px` 表示该轴不动；取值形状不认识时返回 undefined（该轴按 0 处理）。
 *
 * @param {string} [raw] 轴参数的取值
 * @returns {number|undefined} 位移量
 */
function motionAxisValue(raw: string | undefined): number | undefined {
  const value = (raw || '').trim();
  if (!value) {
    return undefined;
  }
  if (value === '0' || value === '0px') {
    return 0;
  }
  if (value.indexOf('calc(var(--ppt-') === 0) {
    return -0.25;
  }
  if (value.indexOf('var(--ppt-') === 0) {
    return 0.25;
  }
  return undefined;
}

/** 配置里有没有运动方向参数。 */
function hasMotionParams(params: Record<string, string> | undefined): boolean {
  if (!params) {
    return false;
  }
  return (
    Object.prototype.hasOwnProperty.call(params, '--ppt-motion-x') ||
    Object.prototype.hasOwnProperty.call(params, '--ppt-motion-y')
  );
}

/**
 * 改写 `<p:animMotion>` 的 `path` 属性（D-11 ②：唯一允许的模板正文改写）。
 *
 * 动作路径模板自带一条曲线；方向参数（`--ppt-motion-x` / `--ppt-motion-y`）
 * 表达的是「往哪个方向走多远」，因此把曲线换成一条直线 `M 0 0 L dx dy`：
 * 正方向 0.25、负方向 -0.25（模板默认幅度的 25%），没给的轴按 0 处理。
 *
 * 除了 `path` 属性，模板正文里的 `origin` / `pathEditMode` / `ptsTypes` 一律原样保留。
 *
 * REVIEW WR-04：一条轴的取值形状解析不出来时，**不能**把这条轴静默归零 ——
 * D-11/D-12 要求「不得静默丢弃」。此时该轴按 0 处理，但必须留下 warning。
 *
 * @param {string} xmlSegment 模板正文
 * @param {Record<string,string>} [params] 已通过校验的参数
 * @param {string[]} [warnings] 告警数组（就地追加，REVIEW WR-04）
 * @returns {{xml: string, changed: boolean}} 改写结果（没改时 xml 原样返回）
 */
export function rewriteMotionPath(
  xmlSegment: string,
  params: Record<string, string> | undefined,
  warnings?: string[]
): { xml: string; changed: boolean } {
  if (!xmlSegment || typeof xmlSegment !== 'string' || !hasMotionParams(params)) {
    return { xml: xmlSegment, changed: false };
  }
  const source = params as Record<string, string>;
  const dxRaw = source['--ppt-motion-x'];
  const dyRaw = source['--ppt-motion-y'];
  const dx = motionAxisValue(dxRaw);
  const dy = motionAxisValue(dyRaw);
  if (dx === undefined && dy === undefined) {
    return { xml: xmlSegment, changed: false };
  }
  // 一条轴可解析、另一条不可解析 ⇒ 可解析的照常生效，不可解析的按 0 处理并告警。
  const lost: string[] = [];
  if (dxRaw !== undefined && dx === undefined) lost.push('"--ppt-motion-x"');
  if (dyRaw !== undefined && dy === undefined) lost.push('"--ppt-motion-y"');
  if (lost.length > 0 && warnings) {
    const note =
      `参数 ${lost.join(' / ')} 的取值形状无法换算成方向` +
      '（只认 0、0px、var(--ppt-*)、calc(var(--ppt-*) * -1)），该轴已按 0 处理。';
    if (warnings.indexOf(note) === -1) warnings.push(note);
  }
  const path = `M 0 0 L ${dx === undefined ? 0 : dx} ${dy === undefined ? 0 : dy}`;
  const rewritten = xmlSegment.replace(
    /(<p:animMotion\b[^>]*?\bpath=")[^"]*(")/,
    `$1${path}$2`
  );
  if (rewritten === xmlSegment) {
    return { xml: xmlSegment, changed: false };
  }
  return { xml: rewritten, changed: true };
}

/**
 * 幅度参数只做取值校验 ⇒ 逐条告警（D-12，不得静默丢弃）。
 *
 * @param {Record<string,string>} params 已通过校验的参数
 * @param {string[]} warnings 告警数组（就地追加）
 */
function appendAmplitudeWarnings(params: Record<string, string>, warnings: string[]): void {
  for (const key of AMPLITUDE_PARAM_KEYS) {
    if (Object.prototype.hasOwnProperty.call(params, key)) {
      warnings.push(
        `参数 "${key}" 只做了取值校验，尚未落到 OOXML（当前预设不支持该幅度）。`
      );
    }
  }
}

/**
 * 解析一条配置的效果。
 *
 * D3-20：效果名与 presetKey 是同一个行为的两条入口，二选一。
 * **注册表抛出的错误原样上抛**，引擎不 catch、不改写前缀（T-03-08）。
 *
 * 扩展参数口径（D-13 / D-17）：已知键（方向、重复次数、加减速…）由
 * `pickExtension()` 读取 —— `config` 顶层优先，其次 `config.extensions.*`；
 * **未识别的扩展字段一律忽略**：不抛错、不记 warning、不影响输出（SC4）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ResolvedEffect} 解析结果
 */
function resolveEffectConfig(config: AnimationConfig, api: string = 'genXmlAnimation'): ResolvedEffect {
  const effect = config.effect;
  const presetKey = config.presetKey;
  const hasEffect = typeof effect === 'string' && effect.length > 0;
  const hasPresetKey = typeof presetKey === 'string' && presetKey.length > 0;

  if (hasEffect && hasPresetKey) {
    throw engineError('effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）。', api);
  }
  if (!hasEffect && !hasPresetKey) {
    throw engineError('配置里既没有 effect 也没有 presetKey，无法解析效果。', api);
  }

  if (hasPresetKey) {
    const key = presetKey as string;
    const template = getTemplateByPresetKey(key);
    templateMetaFor(key, api);
    // presetKey 入口没有效果名可查方向落地表 ⇒ 方向静默忽略（D-17）。
    return { templates: [template], presetKeys: [key], warnings: [], params: {} };
  }

  const direction = resolveDirectionKey(config);
  const resolved = resolveEffect(effect as string, {
    type: config.type,
    params: config.params,
    direction: direction as AnimationDirection | undefined,
  });
  // 写法 B：方向参数 ⇒ 换 presetKey（换不到就按默认预设渲染 + warning）。
  applyDirectionPreset(effect as string, resolved);
  // 动作路径：方向落在模板正文的 path 属性里（D-11 ②）。
  if (effect === 'fxMotionPathLine') {
    const rewritten = rewriteMotionPath(resolved.templates[0], resolved.params, resolved.warnings);
    if (rewritten.changed) {
      resolved.templates[0] = rewritten.xml;
    } else if (hasMotionParams(resolved.params)) {
      // 没改写有两种成因，文案不能混（REVIEW IN-02）：
      //   ① 取值形状全都换算不出来 —— 参数本身的问题；
      //   ② 模板里压根没有 <p:animMotion path> —— 模板的问题。
      const hasNode = /<p:animMotion\b[^>]*\bpath="/.test(resolved.templates[0]);
      if (hasNode) {
        const lost = ['--ppt-motion-x', '--ppt-motion-y'].filter(
          (key) => Object.prototype.hasOwnProperty.call(resolved.params || {}, key)
        );
        const note =
          `参数 ${lost.map((key) => `"${key}"`).join(' / ')} 的取值形状无法换算成方向` +
          '（只认 0、0px、var(--ppt-*)、calc(var(--ppt-*) * -1)），已按模板原样渲染。';
        if (resolved.warnings.indexOf(note) === -1) resolved.warnings.push(note);
      } else {
        resolved.warnings.push(
          '参数 "--ppt-motion-x" / "--ppt-motion-y" 无法落到 <p:animMotion> 的 path 属性（模板里找不到该节点），已按模板原样渲染。'
        );
      }
    }
  }
  // 幅度参数：只做取值校验（D-12）⇒ 告警。
  appendAmplitudeWarnings(resolved.params || {}, resolved.warnings);
  return {
    templates: resolved.templates,
    presetKeys: resolved.presetKeys,
    warnings: resolved.warnings || [],
    params: resolved.params || {},
  };
}

/**
 * 把注册表错误里的**原因**取出来（去掉注册表自己的 api 前缀）。
 *
 * 只换契约前缀、不改原因文本：对外的错误是 `ERROR: genXmlAnimation() error: …`，
 * 原因（哪把键不合法、可用的键有哪些）一个字都不动。
 *
 * @param {unknown} error 注册表抛出的错误
 * @returns {string} 原因文本
 */
function registryReason(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error);
  const marker = 'ERROR: validateParamsForPresetKey() error: ';
  return message.indexOf(marker) === 0 ? message.slice(marker.length) : message;
}

/**
 * 这个配置走的是哪条入口（效果名 / presetKey）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {'effect'|'presetKey'} 入口
 */
function configSource(config: AnimationConfig): 'effect' | 'presetKey' {
  const hasPresetKey = typeof config.presetKey === 'string' && config.presetKey.length > 0;
  return hasPresetKey ? 'presetKey' : 'effect';
}

/**
 * 校验一条效果的配置（D3-16 / D3-18 / D3-15）。
 *
 * 五项一次校验完，顺序固定：**duration → delay → type → easing → params**。
 * 任何一项不合法都抛 `ERROR: genXmlAnimation() error: <原因>`（D3-04 的错误契约）。
 *
 * 两条入口的分工：
 *   - **效果名入口**：`type` 与 `params` 由注册表在 `resolveEffect` 里校验过
 *     （家族不符、键不在 D-20 清单里），这里不重复校验；
 *   - **presetKey 入口**：注册表没有这条路径 —— 家族由模板的 `presetClass` 反推，
 *     参数白名单由注册表的 `validateParamsForPresetKey` 给出（D3-18 / D3-15）。
 *
 * 未知的顶层键一律放过（D3-11：容忍 `id` / `groupId` / `extensions` 之类），
 * 而且它们不会被透传进 `<p:timing>`。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {{presetClass: string; defaultDuration: number; source: 'effect'|'presetKey'}} resolved 入口与模板信息
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 */
export function validateAnimationConfig(
  config: AnimationConfig,
  resolved: { presetClass: string; defaultDuration: number; source: 'effect' | 'presetKey' },
  api: string = 'genXmlAnimation'
): void {
  const label = config.effect || config.presetKey || '（未命名效果）';

  // 1. duration：必填，且是 ≥ 1 的整数毫秒（D3-16）。
  if (isMissing(config.duration)) {
    throw engineError(`duration 必填；${label} 默认可用 ${resolved.defaultDuration}ms。`, api);
  }
  const duration = config.duration as number;
  if (typeof duration !== 'number' || !Number.isFinite(duration)) {
    throw engineError(
      `duration 必须是有限数值（毫秒），收到 ${escapeForMessage(duration)}；` +
        `${label} 默认可用 ${resolved.defaultDuration}ms。`,
      api
    );
  }
  if (!Number.isInteger(duration) || duration < 1) {
    throw engineError(
      `duration 必须是 ≥ 1 的整数毫秒值，收到 ${escapeForMessage(duration)}；` +
        `${label} 默认可用 ${resolved.defaultDuration}ms。`,
      api
    );
  }

  // 2. delay：缺省 0；给了就必须是 ≥ 0 的整数毫秒（D3-14）。
  if (!isMissing(config.delay)) {
    const delay = config.delay as number;
    if (typeof delay !== 'number' || !Number.isFinite(delay)) {
      throw engineError(`delay 必须是有限数值（毫秒），收到 ${escapeForMessage(delay)}。`, api);
    }
    if (!Number.isInteger(delay) || delay < 0) {
      throw engineError(`delay 必须是 ≥ 0 的整数毫秒值，收到 ${escapeForMessage(delay)}。`, api);
    }
  }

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

  // 4. easing：取值域校验；真正进 `<p:timing>` 是在渲染期按 EASING_CURVES
  //    映射成 accel / decel（D3-15 → 04-04「修正 2」）。
  if (!isMissing(config.easing)) {
    const easing = config.easing as string;
    if (typeof easing !== 'string' || EASING_VALUES.indexOf(easing) === -1) {
      throw engineError(
        `easing 只接受 ${EASING_VALUES.join('、')}，收到 ${escapeForMessage(easing)}。`,
        api
      );
    }
  }

  // 5. params：效果名入口由注册表校验；presetKey 入口走注册表的 presetKey 参数面（D3-15）。
  if (resolved.source === 'presetKey' && !isMissing(config.params)) {
    const params = config.params as Record<string, string>;
    if (typeof params !== 'object' || params === null || Array.isArray(params)) {
      throw engineError(`params 必须是一个对象（键 → 字符串值），收到 ${escapeForMessage(params)}。`, api);
    }
    try {
      validateParamsForPresetKey(String(config.presetKey), params);
    } catch (error) {
      // 注册表的原因文本原样保留，只把错误契约的前缀换成引擎的（D3-04）。
      throw engineError(registryReason(error), api);
    }
  }
}

/**
 * 取 `duration`（毫秒）。
 *
 * 合法性由 `validateAnimationConfig` 统一校验（D3-16），这里只负责取数。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {number} 时长（毫秒）
 */
function resolveDuration(config: AnimationConfig): number {
  return Number(config.duration);
}

/**
 * 取 `delay`（毫秒，缺省 0）。
 *
 * 合法性由 `validateAnimationConfig` 统一校验（D3-14），这里只负责取数。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {number} 延迟（毫秒）
 */
function resolveDelay(config: AnimationConfig): number {
  if (isMissing(config.delay)) {
    return 0;
  }
  return Number(config.delay);
}

/**
 * 取 `trigger`（缺省 `click`）。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {AnimationTrigger} 触发方式
 */
function resolveTrigger(config: AnimationConfig, api: string = 'genXmlAnimation'): AnimationTrigger {
  const trigger = config.trigger;
  if (isMissing(trigger)) {
    return 'click';
  }
  if (
    typeof trigger !== 'string' ||
    !Object.prototype.hasOwnProperty.call(NODE_TYPE_BY_TRIGGER, trigger)
  ) {
    throw engineError(
      `trigger 只能是 click / meantime / auto，收到 "${escapeForMessage(String(trigger))}"。`,
      api
    );
  }
  return trigger as AnimationTrigger;
}

/** 回填一个模板时用到的取值。 */
interface TemplateValues {
  /** 目标 spid。 */
  spid: number;
  /** 该效果的 grpId。 */
  grpId: number;
  /** 触发方式对应的 nodeType。 */
  nodeType: string;
  /** 时长（毫秒）。 */
  duration: number;
  /** 延迟（毫秒）。 */
  delay: number;
  /**
   * 终态隐藏的**绝对**延时（毫秒）。缺省时由 `renderTemplate` /
   * `renderInnerLayer` 按「本段模板最晚起点 + duration」算。
   *
   * 组合体必须传**整组**的链终点：退场组合体的两段同时播放，若各按自己的
   * 链终点算，第一段会在它自己的链终点（如 499ms）就把形状隐藏，
   * 第二段（如弹跳到 2334ms）之后全播在看不见的形状上 —— 症状是
   * 「backOut 只剩飞出、没有弹跳」。
   */
  endDelay?: number;
}

/**
 * 把一个准备好的效果摊成回填取值。
 *
 * @param {PreparedEffect} effect 一个准备好的效果
 * @returns {TemplateValues} 回填取值
 */
function valuesFor(effect: PreparedEffect): TemplateValues {
  return {
    spid: effect.spid,
    grpId: effect.grpId,
    nodeType: NODE_TYPE_BY_TRIGGER[effect.trigger],
    duration: effect.duration,
    delay: effect.delay,
  };
}

/**
 * 模板里**最晚一段**动画的起点（毫秒）。
 *
 * 模板的各段动画把「这一段从第几毫秒开始」写成**字面数字**（例如
 * bounce 模板的 664 / 1324 / 1656 / 1834），而每一段的**时长**都被
 * 占位符化成 `__DUR__`（= 配置的 `duration`）。所以渲染之后整条动画链
 * 的结束时刻 = 最大字面延时 + duration。
 *
 * 只认**数字**：占位符（`__DELAY__` / `__ENDDELAY__`）与 `indefinite`
 * 都不是数字，直接被忽略 —— 外层 / 中层的延时对链终点没有影响。
 *
 * @param {string} xml 模板正文
 * @returns {number} 最晚一段的起点（毫秒）；没有字面延时就是 0
 */
function maxLiteralDelay(xml: string): number {
  const re = /<p:cond\s+delay="(\d+)"/g;
  let max = 0;
  let match = re.exec(xml);
  while (match !== null) {
    const value = Number(match[1]);
    if (Number.isFinite(value) && value > max) max = value;
    match = re.exec(xml);
  }
  return max;
}

/**
 * 把一个模板回填成可用的 XML 片段。
 *
 * 只做 **token 级**替换，不重建任何 `<p:cTn>`（D3-17 / T-03-17）：
 * 模板自带的 accel / decel / nodePh 等属性必须原样保留。
 *
 * @param {string} template 模板正文
 * @param {TemplateValues} values 回填取值
 * @param {IdCounter} counter `cTn@id` 计数器（D3-06）
 * @returns {string} 回填后的片段
 */
function renderTemplate(
  template: string,
  values: TemplateValues,
  counter: IdCounter
): string {
  let xml = template;

  // `__ENDDELAY__` = 整条动画链**真正结束**前一毫秒 = 最晚一段的起点
  // + 每段的时长。真实 PowerPoint 的退场模板把终态隐藏 `<p:set>` 放在
  // 这一刻（9/9 退场样本都是「隐藏时刻 == 链终点 - 1」，单段样本
  // dur=500 → delay 499），而不是开头 —— 放在开头会让形状在动画开始前
  // 就消失，肉眼看就是「没效果」；只按单段 duration 算则会让形状在
  // 动画播到一半时就没了，后半段播在不可见的形状上。先于 `__DELAY__`
  // 替换更稳。
  const chainEnd =
    values.endDelay !== undefined
      ? values.endDelay
      : maxLiteralDelay(template) + values.duration;
  xml = xml.replace(/__ENDDELAY__/g, () =>
    escapeTemplateValue(String(Math.max(0, chainEnd - 1)))
  );

  // `__DELAY__` 按位置替换：以 `presetID=` 出现位置为界，
  // 之前的（中层 par）固定 0，之后的（最内层行为 par）才是配置值（D3-14）。
  const presetPos = xml.indexOf('presetID=');
  xml = xml.replace(/__DELAY__/g, (match: string, offset: number) => {
    const value = presetPos === -1 || offset < presetPos ? '0' : String(values.delay);
    return escapeTemplateValue(value);
  });

  // `__ID__` 按出现先后顺序取同一个计数器的下一个值（D3-06）。
  xml = xml.replace(/__ID__/g, () => {
    const id = counter.next;
    counter.next += 1;
    return escapeTemplateValue(String(id));
  });

  xml = xml.replace(/__SPID__/g, () => escapeTemplateValue(String(values.spid)));
  // `__GRPID__` 只在模板自己写了占位符时才替换：模板没有这个占位符
  // 就**不注入** grpId 属性 —— 引擎不改写模板结构。
  // 库内 168 条模板现在都带这个占位符（emph:1:2 / emph:7:2 由生成器按
  // D-35 补齐），所以每个行为节点都有 grpId，与 <p:bldP> 双向对应（R2）。
  xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
  xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));
  xml = xml.replace(/__DUR__/g, () => escapeTemplateValue(String(values.duration)));

  return xml;
}

/**
 * 只渲染模板的**最内层行为 par**（嵌套效果用，D3-09）。
 *
 * 嵌套效果（`meantime` / `auto`）不保留自己的外层与中层 par ——
 * 那两层会跟组拥有者的外层 / 中层重复（`delay="indefinite"` 与
 * `delay="0"` 各多出一份）。所以这里只切出含 `presetID=` 的那一段，
 * 再按 token 回填。切分用 `splitParLayers`（深度感知的配对扫描，
 * 不假设「第一个闭合标签就是本层的」）。
 *
 * @param {string} template 模板正文
 * @param {string} presetKey 模板键（异常信息用）
 * @param {TemplateValues} values 回填取值
 * @param {IdCounter} counter `cTn@id` 计数器（D3-06）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 最内层行为 par 的片段
 */
function renderInnerLayer(
  template: string,
  presetKey: string,
  values: TemplateValues,
  counter: IdCounter,
  api: string = 'genXmlAnimation'
): string {
  const layers = splitParLayers(template, presetKey, api);

  // `__ENDDELAY__` = 整条动画链**真正结束**前一毫秒（与 `renderTemplate`
  // 同义）。链终点要按**渲染后**的口径算：模板里最晚一段的起点
  // （字面延时）+ 每段的时长（= duration）。
  const chainEnd =
    values.endDelay !== undefined
      ? values.endDelay
      : maxLiteralDelay(layers.inner) + values.duration;
  let xml = layers.inner.replace(/__ENDDELAY__/g, () =>
    escapeTemplateValue(String(Math.max(0, chainEnd - 1)))
  );

  // 最内层行为 par 自己的 cond delay 就是配置值（D3-14）。
  xml = xml.replace(/__DELAY__/g, () => escapeTemplateValue(String(values.delay)));

  // `__ID__` 按出现先后顺序取号（D3-06）：嵌套效果只消耗**内层**那几个 id，
  // 它被丢掉的外层 / 中层不留号。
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

/**
 * 把嵌套片段插进组拥有者那一段的**中层** `<p:childTnLst>`。
 *
 * 插进去的位置是「组拥有者的内层行为 par 之后」—— 两者平级、同一层
 * （D3-11）。切分用的是**渲染后**的文本（token 已回填），但 par 骨架
 * 没变，`splitParLayers` 照样能切。
 *
 * @param {string} renderedSegment 组拥有者渲染好的一段（三层骨架）
 * @param {string} presetKey 模板键（异常信息用）
 * @param {string[]} children 嵌套片段（已渲染）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 插好嵌套片段的那一段
 */
function insertNestedSegments(
  renderedSegment: string,
  presetKey: string,
  children: string[],
  api: string = 'genXmlAnimation'
): string {
  const layers = splitParLayers(renderedSegment, presetKey, api);
  const ranges = layers.ranges;
  const outerOwn = renderedSegment.slice(ranges.outer.start, ranges.middle.start);
  const outerTail = renderedSegment.slice(ranges.middle.end, ranges.outer.end);
  const middle = replaceChildTnLstContent(
    layers.middle,
    [layers.inner].concat(children),
    api
  );
  return outerOwn + middle + outerTail;
}

/** 整页条目归一后的「一条配置一格」。 */
interface PageEffectItem {
  /** 目标对象的自定义 ID（这一格的配置挂在它上面）。 */
  elId: string;
  /** 这一格对应的动画配置。 */
  config: AnimationConfig;
}

/**
 * 把整页条目归一成「一条配置一格」的扁平列表。
 *
 * 一个条目 = 一个目标 ID + 一组配置：配置给的是数组时按顺序摊开，
 * 目标 ID 沿用该条目自己的（D-02：每条配置可以带自己的 elId）。
 *
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} api 调用方的 API 名（错误前缀）
 * @returns {PageEffectItem[]} 摊平后的条目列表
 */
function normalizeEntries(entries: AnimationEntry[], api: string): PageEffectItem[] {
  if (!Array.isArray(entries)) {
    throw engineError('动画条目必须是数组。', api);
  }

  const items: PageEffectItem[] = [];
  for (let index = 0; index < entries.length; index++) {
    const entry = entries[index];
    if (!entry || typeof entry !== 'object') {
      throw engineError(`动画条目第 ${index + 1} 项不是对象。`, api);
    }
    if (!Object.prototype.hasOwnProperty.call(entry, 'config')) {
      throw engineError(`动画条目第 ${index + 1} 项缺少 config。`, api);
    }
    const configs = normalizeConfig(
      entry.config as AnimationConfig | AnimationConfig[],
      api
    );
    for (const config of configs) {
      items.push({ elId: entry.elId, config });
    }
  }
  return items;
}

/**
 * 第一步：把**整页**条目解析成「准备好的效果」（**不产出任何 XML**）。
 *
 * 与 `prepareEffects`（单目标旧入口）的区别只有三处：
 *
 *   - 每个条目带自己的目标 ID，**各自**解析 `spid`；
 *   - 触发树**跨条目**规划（整页一条效果序列，D-03）：`meantime` / `auto`
 *     挂到**前一个**组拥有者下，哪怕那一条在别的条目里；
 *   - `grpId` **跨条目**连续编号（页内唯一）。
 *
 * GEN-01（先校验、后产出）：任何一个配置解析不过（未知效果名、缺 duration、
 * trigger 非法……），异常在这里就上抛 —— 此时一个片段都还没渲染，
 * 绝不会返回半棵 `<p:timing>`。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @returns {PreparedEffect[]} 整页效果数组（顺序 = 条目顺序）
 */
export function preparePageEffects(
  host: AnimationHost,
  entries: AnimationEntry[],
  api: string = 'addAnimation'
): PreparedEffect[] {
  const items = normalizeEntries(entries, api);

  // 先把触发方式解析出来、排成一棵触发树（D3-11 / D3-12）。
  // 「第一个效果不能是 afterEffect」这条错必须**早于**目标解析 ——
  // 页内第一个效果就没有可依附的前一个触发源，这跟目标存不存在无关。
  const rawTriggers: AnimationTrigger[] = [];
  for (const item of items) {
    rawTriggers.push(resolveTrigger(item.config, api));
  }
  const tree = planTriggerTree(rawTriggers, api);

  // 归属口径完全由 `planTriggerTree` 决定（T-03-13）：顶层节点是组拥有者，
  // 其余节点都是挂在某个组拥有者下面的嵌套效果。
  const ownerIndexes = new Set<number>();
  const nodeByIndex = new Map<number, TriggerNode>();
  const collect = (nodes: TriggerNode[]): void => {
    for (const node of nodes) {
      nodeByIndex.set(node.index, node);
      if (node.children.length > 0) {
        collect(node.children);
      }
    }
  };
  for (const owner of tree) {
    ownerIndexes.add(owner.index);
    collect([owner]);
  }

  // 每个条目各自解析自己的 spid（全部条目先解析，再进效果循环 ——
  // 「目标不存在」这条错要早于「效果名不认识」那条）。
  const spidByElId = new Map<string, number>();
  const spids: number[] = [];
  for (const item of items) {
    let spid = spidByElId.get(item.elId);
    if (spid === undefined) {
      spid = resolveTargetSpid(host, item.elId, api);
      spidByElId.set(item.elId, spid);
    }
    spids.push(spid);
  }

  const prepared: PreparedEffect[] = [];
  // grpId 从 0 起按**效果段**顺序递增：一个效果对应多张模板时，每段各拿一个
  // （真实 PowerPoint：clickEffect=0 / withEffect=1）。共用一个 grpId 会被
  // PowerPoint 折叠成一个效果（COM 实测：组合体页只解析出 1 条效果）。
  let grpCounter = 0;

  for (let index = 0; index < items.length; index++) {
    const item = items[index];
    const config = item.config;
    const node = nodeByIndex.get(index);
    if (!node) {
      throw engineError(`内部错误：第 ${index + 1} 个效果没有触发树节点。`, api);
    }

    // 注册表抛出的错误原样上抛，引擎不 catch、不改写前缀（D3-04 / T-03-08）。
    const resolved = resolveEffectConfig(config, api);
    const meta = templateMetaFor(resolved.presetKeys[0], api);
    // 效果解析成功之后、token 替换之前，先把这条配置校验一遍
    // （duration / delay / type / easing / params）。配置是数组时，
    // 任何一条不合法都让整次调用抛错。
    validateAnimationConfig(
      config,
      {
        presetClass: meta.presetClass,
        defaultDuration: meta.defaultDuration,
        source: configSource(config),
      },
      api
    );
    const duration = resolveDuration(config);
    const delay = resolveDelay(config);
    // fill 按 D3-13 推导：显式 config.fill 优先，否则按家族推导 —— 四个家族都推
    // `hold`（真实样本 / 模板库 / 注册表三处证据一致，见 deriveFillForEffect 注释）。
    const family = familyOfEffect(config, resolved.presetKeys[0], api);
    const fill = deriveFillForEffect(family, config.fill);
    // 扩展参数（04-04 PRM-03 / PRM-04）：顶层优先，其次 extensions.*（D-13），
    // 并与 duration / easing 同序 —— 非法的值在这里抛错，一个片段都还没产出。
    const behavior = resolveExtendedBehavior(config, api);

    // 每个效果段一个 grpId（D3-06 / D3-23；真实 PowerPoint 的 clickEffect 与
    // withEffect 各拿一个，`<p:bldLst>` 里也各有一条 `<p:bldP>`）。
    const segmentGrpIds = resolved.templates.map(() => grpCounter++);

    prepared.push({
      index,
      presetKeys: resolved.presetKeys.slice(),
      templates: resolved.templates.slice(),
      grpId: segmentGrpIds[0],
      segmentGrpIds,
      // 归一后的触发方式：页内第一个 `meantime` 按 `click` 渲染（D3-12）。
      trigger: node.kind,
      rawTrigger: rawTriggers[index],
      node,
      nested: !ownerIndexes.has(index),
      spid: spids[index],
      delay,
      duration,
      warnings: resolved.warnings.slice(),
      params: Object.assign({}, resolved.params),
      easing: typeof config.easing === 'string' ? config.easing : undefined,
      fill,
    });
    // 扩展参数不进对象（见 `behaviorByEffect` 的注释）：登记在旁边，渲染时再取。
    behaviorByEffect.set(prepared[prepared.length - 1], behavior);
  }

  return prepared;
}

/**
 * 第一步（**单目标**旧入口）：把一组配置解析成「准备好的效果」。
 *
 * D3-08：一次调用收全 —— 数组里的每个效果都在这里解析完，
 * 顺序按配置原样保留，不重排、不合并。
 *
 * 等价于「所有配置挂同一个目标 ID」的整页条目 —— 真正的整页实现是
 * `preparePageEffects`。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {string} elId 目标对象的自定义 ID
 * @param {AnimationConfig|AnimationConfig[]} configs 一条或一组动画配置
 * @returns {PreparedEffect[]} 准备好的效果数组（顺序 = 配置顺序）
 */
export function prepareEffects(
  host: AnimationHost,
  elId: string,
  configs: AnimationConfig | AnimationConfig[]
): PreparedEffect[] {
  const list = normalizeConfig(configs);
  const entries: AnimationEntry[] = list.map((config) => ({ elId, config }));
  return preparePageEffects(host, entries, 'genXmlAnimation');
}

/**
 * 第二步：把准备好的效果渲染成片段（**一个效果一段**）。
 *
 * D3-06：所有效果共用**同一个**计数器，取号顺序是
 * 「效果顺序 → 段顺序 → 模板内 `__ID__` 出现顺序」。
 *
 * D3-11：片段按**触发树**装配 ——
 *  - 顶层节点（组拥有者）整段三层骨架都保留；
 *  - 挂在它下面的嵌套效果（`meantime` / `auto`）只保留**最内层行为 par**
 *    （D3-09），插进组拥有者那一段的中层 `<p:childTnLst>`，
 *    与组拥有者的内层行为 par 平级、排在其后。
 *
 * D3-19 / D3-23（组合体）：一个效果名对应多张模板时（例如 backInDown =
 * 飞入 + 放大），**两段必须同时播放** —— 它们是**同一个点击组**里的
 * 兄弟行为 par（第二段 `nodeType="withEffect"`），不是两个各自
 * `delay="indefinite"` 的顶层点击组。后者会让第二段要再点一次才播，
 * 退场组合体还会因为第一段结束时已把形状隐藏而彻底看不见。
 * 组合体的各段与嵌套效果一样，共用组拥有者的 grpId 与那一条 `<p:bldP>`。
 *
 * 取号顺序也跟着文档顺序走：组拥有者先取号（组合体段紧随其后），
 * 嵌套片段再取号，下一个组最后取号 —— 因此 `cTn@id` 在文档顺序上单调递增。
 *
 * @param {PreparedEffect[]} prepared 第一步的产物
 * @param {IdCounter} [counter] id 计数器（缺省新建一个，调用内有效）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string[]} 按顺序排好的片段数组
 */
export function renderEffectSegments(
  prepared: PreparedEffect[],
  counter: IdCounter = { next: 3 },
  api: string = 'genXmlAnimation'
): string[] {
  const segments: string[] = [];

  for (const owner of prepared) {
    // 嵌套效果不单独成段 —— 它由组拥有者带着渲染（D3-11）。
    if (owner.nested) {
      continue;
    }

    const children = owner.node.children
      .map((child) => prepared[child.index])
      .filter((child): child is PreparedEffect => child !== undefined);

    // 组拥有者自己的模板：
    //
    // - 单模板效果：第一张模板撑起整个三层骨架（外层 `cond delay="indefinite"`
    //   = 这一组等一次点击）。
    // - 组合体（D3-19 / D3-23 / 03-03-PLAN 口径 5）：第一张模板撑起骨架，
    //   第二张起的模板作为**同一个点击组里**的 `withEffect` 兄弟行为 par
    //   （只留最内层行为 par，插进中层 `<p:childTnLst>`，与内层行为 par 平级）。
    //
    //   组合体的两段必须**同时**播放 —— 注册表自己的注记就是这么写的
    //   （「两张模板同时播放是 Phase 3 组装的职责」/「放大模板与钟摆模板
    //   同时播放」）。若把每张模板都当成独立的顶层段，它们会变成两个各自
    //   `delay="indefinite"` 的点击组：第二段要再点一次才播；退场组合体
    //   还会因为第一段结束时已经把形状隐藏而彻底看不见（症状：动画窗格
    //   有条目、点了没反应或只动一半）。
    const ownerValues = valuesFor(owner);
    const ownerSegments: string[] = [];
    const comboSegments: string[] = [];

    // 组合体各段**同时**播放 ⇒ 终态隐藏必须落在**整组**的链终点，不能各按
    // 自己那段算：退场组合体（backOut* = 位移 + 弹跳）的第一段链终点只有
    // 500ms、第二段到 2334ms —— 各算各的会让第一段在 499ms 就把形状隐藏，
    // 第二段之后全播在看不见的形状上（症状：「backOut 只剩飞出、没有弹跳」）。
    // 整组链终点 = 各段（最晚起点 + duration）的最大值。
    const comboChainEnd = owner.templates.reduce((maxEnd, template, i) => {
      const segmentEnd = maxLiteralDelay(template) + owner.duration;
      return segmentEnd > maxEnd ? segmentEnd : maxEnd;
    }, 0);
    const ownerValuesWithEnd: TemplateValues =
      owner.templates.length > 1 ? { ...ownerValues, endDelay: comboChainEnd } : ownerValues;

    for (let i = 0; i < owner.templates.length; i++) {
      const template = owner.templates[i];
      if (i === 0) {
        // token 替换之后立刻定点覆写 fill（D3-13）：只动带 presetID= 的那个 cTn。
        ownerSegments.push(
          rewriteInnerFill(renderTemplate(template, ownerValuesWithEnd, counter), owner.fill, api)
        );
      } else {
        // 组合体的后续段与嵌套效果同口径：只保留最内层行为 par（D3-09），
        // nodeType 固定 `withEffect`（= 与前一段同时播放）。
        // grpId **每段一个**（D3-23）：真实 PowerPoint 的 withEffect 是
        // grpId 1（clickEffect 是 0），`<p:bldLst>` 里也各有一条 `<p:bldP>`。
        // 共用一个 grpId 会被 PowerPoint 折叠成一个效果（COM 实测：只解析出 1 条）。
        comboSegments.push(
          rewriteInnerFill(
            renderInnerLayer(
              template,
              owner.presetKeys[i],
              {
                ...ownerValuesWithEnd,
                nodeType: 'withEffect',
                grpId: owner.segmentGrpIds[i],
              },
              counter,
              api
            ),
            owner.fill,
            api
          )
        );
      }
    }

    // 扩展参数（04-04 PRM-03）：必须在 token 回填**之后**落属性 —— `__DUR__`
    // 得先变成真数字，「这一段有没有带 dur 的行为节点」这个判断才成立。
    // 落层与取值见 `applyBehaviorAttributes`。
    const behavior = behaviorOfEffect(owner);
    for (let i = 0; i < ownerSegments.length; i++) {
      ownerSegments[i] = applyBehaviorAttributes(ownerSegments[i], behavior, api, owner.warnings);
    }
    for (let i = 0; i < comboSegments.length; i++) {
      comboSegments[i] = applyBehaviorAttributes(comboSegments[i], behavior, api, owner.warnings);
    }

    // 组拥有者这一个点击组里要插入的「同层兄弟行为 par」：
    //   ① 组合体的后续段（withEffect，与第一段同时播放）；
    //   ② 嵌套效果的最内层行为 par（D3-09 / D3-11）。
    // 两者都是**同一个点击组**里的兄弟 —— 顺序：组合体段在前（它是组拥有者
    // 自身的一部分），嵌套段在后（它们依附于组拥有者）。
    const innerSiblings: string[] = comboSegments.slice();

    if (children.length > 0 && ownerSegments.length > 0) {
      // 嵌套效果只渲染最内层行为 par（D3-09）：它自己的外层
      // （`cond delay="indefinite"`）与中层（`cond delay="0"`）都丢弃，
      // id 也不给它们留（D3-06）—— 只有内层那几个 id 被消耗掉。
      for (const child of children) {
        for (let i = 0; i < child.templates.length; i++) {
          // 嵌套效果各自覆写自己那一段的 fill（D3-13），并各用各段的 grpId
          // （D3-23：每段一个 grpId + 一条 bldP）。
          innerSiblings.push(
            applyBehaviorAttributes(
              rewriteInnerFill(
                renderInnerLayer(child.templates[i], child.presetKeys[i], {
                  ...valuesFor(child),
                  grpId: child.segmentGrpIds[i],
                }, counter, api),
                child.fill,
                api
              ),
              behaviorOfEffect(child),
              api,
              child.warnings
            )
          );
        }
      }
    }

    if (innerSiblings.length > 0 && ownerSegments.length > 0) {
      // 插进组拥有者那一段的**中层** `<p:childTnLst>`（D3-11）：与内层行为 par 平级。
      ownerSegments[0] = insertNestedSegments(
        ownerSegments[0],
        owner.presetKeys[0],
        innerSiblings,
        api
      );
    }

    segments.push(...ownerSegments);
  }

  return segments;
}

/**
 * 第三步：把片段拼进 `<p:timing>` 外壳。
 *
 * D3-05：返回**整段** timing（tmRoot / mainSeq / `<p:tnLst>` / `<p:bldLst>`），
 * 不是片段。
 *
 * @param {string[]} segments 效果片段（第二步的产物）
 * @param {string[]} bldPs `<p:bldP>` 条目（每效果一条）
 * @returns {string} 整段 `<p:timing>` XML
 */
export function renderTimingEnvelope(segments: string[], bldPs: string[]): string {
  return TIMING_HEAD + segments.join('') + TIMING_BODY_CLOSE + bldPs.join('') + TIMING_TAIL;
}

/**
 * 拼一条或多条 `<p:bldP>`（D3-07）。
 *
 * **按效果段计数**：一个效果对应多张模板（combo）时，每段各一条
 * `<p:bldP spid grpId animBg="1"/>` —— 真实 PowerPoint 的 clickEffect 与
 * withEffect 各有一个 grpId、各有一条 `<p:bldP>`（D3-23）。
 * 共用一条 `<p:bldP>` 会让 PowerPoint 把组合体折叠成一个效果（COM 实测）。
 *
 * @param {PreparedEffect} effect 一个准备好的效果
 * @returns {string} 该效果的 `<p:bldP …/>` 片段（每段一条，顺序 = 段顺序）
 */
function renderBuildParagraph(effect: PreparedEffect): string {
  return effect.segmentGrpIds
    .map((grpId) => {
      return (
        `<p:bldP spid="${escapeTemplateValue(String(effect.spid))}" grpId="${escapeTemplateValue(
          String(grpId)
        )}" animBg="1"/>`
      );
    })
    .join('');
}

/**
 * 拼装引擎入口（**整页**）。
 *
 * 整页的所有动画条目按顺序渲染成**一棵** `<p:timing>`：
 * 触发树跨条目规划（D-03），`grpId` 与 `cTn@id` 计数器跨条目连续（页内唯一）。
 *
 * 三步串联：`preparePageEffects` → `renderEffectSegments` → `renderTimingEnvelope`。
 * 解析全部在前、渲染全部在后（GEN-01）。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {AnimationEntry[]} entries 整页条目（按调用顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `addAnimation`）
 * @returns {AnimationBuildResult} 整段 `<p:timing>` XML + 警告 + 透传参数
 */
export function buildPageAnimationTiming(
  host: AnimationHost,
  entries: AnimationEntry[],
  api: string = 'addAnimation'
): AnimationBuildResult {
  // 第一步：解析 + 校验（失败即抛错，不产出任何 XML）。
  const prepared = preparePageEffects(host, entries, api);

  // 第二步：回填 token（计数器活在这一次调用内部，跨条目连续，不跨调用续接）。
  const segments = renderEffectSegments(prepared, { next: 3 }, api);

  // 第三步：拼外壳（每效果一条 `<p:bldP>`）。
  const bldPs = prepared.map(renderBuildParagraph);
  const xml = renderTimingEnvelope(segments, bldPs);

  const warnings: string[] = [];
  const params: Record<string, string> = {};
  let easing: string | undefined;

  for (const effect of prepared) {
    for (const warning of effect.warnings) {
      warnings.push(warning);
    }
    Object.assign(params, effect.params);
    if (!easing && effect.easing) {
      easing = effect.easing;
    }
  }

  return { xml, warnings, params, easing };
}

/**
 * 拼装引擎入口（**单目标**旧入口）。
 *
 * 等价于「所有配置挂在同一个目标 ID 上」的整页调用 —— 真正的整页实现是
 * `buildPageAnimationTiming`。旧入口的错误前缀固定是 `genXmlAnimation()`。
 *
 * @param {AnimationHost} host 宿主（只读 `_slideObjects`）
 * @param {string} elId 目标对象的自定义 ID
 * @param {AnimationConfig|AnimationConfig[]} config 一条或一组动画配置
 * @returns {AnimationBuildResult} 整段 `<p:timing>` XML + 警告 + 透传参数
 */
export function buildAnimationTiming(
  host: AnimationHost,
  elId: string,
  config: AnimationConfig | AnimationConfig[]
): AnimationBuildResult {
  const list = normalizeConfig(config);
  const entries: AnimationEntry[] = list.map((item) => ({ elId, config: item }));
  return buildPageAnimationTiming(host, entries, 'genXmlAnimation');
}
