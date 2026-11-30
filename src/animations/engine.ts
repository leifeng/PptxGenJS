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
 *   - D3-05：返回整段完整 `<p:timing>`（tmRoot / mainSeq 骨架 + `<p:tnLst>`），
 *     不是片段。
 *   - D3-06：id 计数器在每次调用内部完成 —— tmRoot=1、mainSeq=2 固定，
 *     效果相关的 `cTn@id` 从 3 起顺序分配；grpId 从 0 起按**效果段**顺序递增；
 *     计数器不跨调用续接。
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
 *     `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DELAY__` /
 *     `__DELAY_n__` / `__DUR__` / `__DUR_n__` / `__HIDEDELAY__`（共 **9** 个）；
 *     **不重建任何 `<p:cTn>`**，否则会丢掉模板自带的 accel / decel / nodePh 等属性。
 *   - D3-25 / D3-28：`duration` 是**整条链的总跨度**（SPAN 口径：等于
 *     `max(该段 delay + 该段 dur)`；在含并行兄弟段的模板上 ≠ 各段时长之和，
 *     单段模板则相等）。引擎按模板记录里的 `segments` 比例缩放**每一段**
 *     （连同它的原始起始延时）：逐段四舍五入 → 0ms 抬到 1ms → 差额由决定链
 *     终点的那一段吸收 ⇒ 渲染后整条链的跨度精确等于用户给的 `duration`。
 *   - D3-27：缩放用的逐段数据来自**模板记录**（`segments` / `chainLength`），
 *     引擎**不在运行期解析模板 XML**。
 *   - D3-29 / D3-30 / D3-31：退场模板把形状置 `hidden` 的那一条 `<p:set>`，
 *     其延时由引擎按「渲染后链长 - 1ms」**重算**，不再沿用
 *     语料字面值（499 / 699）；隐藏点靠模板里的 `__HIDEDELAY__` 占位符认出，
 *     不靠 XML 结构猜测。
 *     该 `<p:set>` 位于带 `presetID` 的效果 `<p:cTn>` 的 `childTnLst` 内，
 *     它的 `<p:cond delay>` 是**相对效果起点**的；效果 cTn 自己的 `cond delay`
 *     已经承担了 `config.delay`，所以这里写的只是相对量。绝对隐藏时刻 =
 *     效果 cTn 的 delay + 渲染后链长 - 1ms。
 *   - D3-33 / D3-34：**默认不输出 `<p:bldLst>` / `<p:bldP>`**（真实 PowerPoint
 *     形状级动画 104/104 页没有 `bldLst`）。`grpId` 仍按效果段分配并写入内层
 *     `<p:cTn>`，页内唯一；需要 `bldLst` 时由**内部**布尔开关开启（Phase 4
 *     才对外暴露），开启后与该页 `grpId` 集合双向覆盖。
 *   - D3-35：`grpId` 按**效果段**递增（从 0 起，页内唯一），不按点击组、
 *     不按目标形状归并。
 *   - D3-36：`fill` 保留覆写能力（config 显式给 fill 时按 config 定点覆写），
 *     **未给时保留模板自带的 `hold`**，不再按家族推导。
 *
 * 库的口径（104 页 WPS 语料重建后的实测值）：
 *
 *   - **103** 条模板 / **103** 个实例键；语料里**没有**「一个效果名对应多张模板」
 *     的效果（一条实例键恒定命中一张模板）⇒ 渲染层不再有多段兄弟分支，
 *     与它独占的整链结束标记通道全部删除。
 *   - 链长实测：entrance_bounce = 2000 / emphasis_teeter = 700 /
 *     entrance_appear = 0（零链模板，只有一段 1ms 的显隐 set）。
 *   - 隐藏时刻由生成器占位符化（`__HIDEDELAY__`）给出，引擎只负责重算。
 *
 * 三步分工：
 *
 *   1. `prepareEffects` —— 只解析、只校验，**不产出任何 XML**；
 *   2. `renderEffectSegments` —— 只回填 token，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」出片段；
 *   3. `renderTimingEnvelope` —— 只拼外壳（tmRoot / mainSeq / 可选的 `<p:bldLst>`）。
 *
 * 三条不变式（GEN-04 / GEN-05）：
 *
 *   1. **id 唯一** —— 同一次调用内所有 `<p:cTn>@id` 两两不同。tmRoot=1、
 *      mainSeq=2 固定占掉，效果相关的 id 从 3 起，按「效果顺序 → 段顺序 →
 *      模板内 `__ID__` 出现顺序」连续分配；一个模板消耗几个号，就看它身上
 *      有几个 `__ID__`。计数器活在调用内部，**不跨调用续接**。
 *   2. **grpId 唯一且递增** —— grpId 从 0 起按**效果段**顺序分配（不是按效果
 *      分配），页内唯一（D3-35）。
 *   3. **bldLst 默认不输出** —— 默认形态的输出里没有 `<p:bldLst>` 与 `<p:bldP>`；
 *      内部开关打开时每个**效果段**在 `<p:bldLst>` 里**恰好**一条
 *      `<p:bldP spid grpId animBg="1"/>`，与该页 `grpId` 集合双向覆盖（D3-34）。
 *
 * 「先校验、后产出」：任何一个配置解析不过，整次调用抛错，
 * 绝不返回半棵 `<p:timing>`（GEN-01）。
 *
 * 查找逻辑一律留在 `registry.ts`：效果名走 `resolveEffect`、实例键走
 * `getTemplateByPresetKey`；本文件不另建查询入口，也不加索引或缓存 ——
 * 那会让「谁说了算」变成两处。
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import {
  escapeTemplateValue,
  getRegistryEntry,
  resolveEffect,
} from './registry';
import type { AnimationSegment, AnimationTemplate } from './registry';
import {
  NODE_TYPE_BY_TRIGGER,
  planTriggerTree,
  replaceChildTnLstContent,
  splitParLayers,
} from './trigger';
import type { AnimationTrigger, TriggerNode } from './trigger';
import { PRESET_CLASS, SLIDE_OBJECT_TYPES } from '../core-enums';
import type { AnimationConfig, AnimationEntry, ISlideObject } from '../core-interfaces';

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
  /** 缓动的数值 accel / decel（千分比 0–100000；D3-37 起不再接受 CSS 字符串）。 */
  easing?: { accel?: number; decel?: number };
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
 * `p:ST_TLTime` 的上界 —— `xsd:unsignedInt`（无符号 32 位，4294967295）。
 *
 * `dur` / `delay` / `repeatCount` 三类属性都是这个类型：
 *   - `dur` / `delay` 单位是毫秒；
 *   - `repeatCount` 单位是千分之一（1000 = 播 1 次）。
 *
 * 超界的值写进 `slideN.xml` 会产出 schema 非法的文件，PowerPoint 打开时可能
 * 进入「修复」流程。校验层必须在上界处拦下（REVIEW WR-12）。
 */
const MAX_TL_TIME = 4294967295;

/**
 * 把一个时间值写成属性字面量（`p:ST_TLTime`：十进制、无符号 32 位整数）。
 *
 * 兜底两件事：
 *   1. 小数截断（`Math.trunc`）—— 属性值必须是整数；
 *   2. **指数形式绝不出现在属性值里** —— `String(1e21)` 是 `"1e+21"`，
 *      那不是合法的 `unsignedInt` 词法；超出安全整数的值改用 `BigInt` 落成
 *      十进制串（`"1000000000000000000000"`）。
 *
 * 正常路径上校验层已经把取值限死在 `[0, MAX_TL_TIME]`，这里是最后一道网。
 *
 * @param value 时间值（毫秒 / 千分之一）
 * @returns {string} 十进制整数串
 */
function tlTimeLiteral(value: number): string {
  if (!Number.isFinite(value)) {
    return '0';
  }
  const truncated = Math.trunc(value);
  if (Number.isSafeInteger(truncated)) {
    return String(truncated);
  }
  return BigInt(truncated).toString();
}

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
  '</p:seq></p:childTnLst></p:cTn></p:par></p:tnLst>';

const TIMING_TAIL = '</p:timing>';

/**
 * `<p:bldLst>` 的开闭标签（D3-33 / D3-34）。
 *
 * **默认不输出** —— 真实 PowerPoint 的形状级动画 104/104 页没有 `bldLst`，
 * Phase 5 实测的 42 页语料同样 0 条。段落构建表由**内部**布尔开关控制
 * （`buildPageAnimationTiming` 的最后一个参数，默认 `false`），Phase 4
 * 才对外暴露。
 */
const BLD_LST_OPEN = '<p:bldLst>';

const BLD_LST_CLOSE = '</p:bldLst>';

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

/**
 * 推导效果的 `fill`（D3-36）。
 *
 * `fill` 决定行为节点结束后画面留不留：`hold` = 保留行为终态（入场停在显形后、
 * 退场停在隐藏、强调停在强调结束后的状态），`remove` = 行为结束即丢弃终态
 * （形状回到动画前状态）。OOXML `ST_TLTimeFillState` 的默认值就是 `hold`。
 *
 * **D3-36 的口径**：**不再按家族推导** —— 调用方显式给了 `config.fill` 就用它
 * （定点覆写，见 `rewriteInnerFill`）；没给就**原样保留模板自带的 `fill`**，
 * 引擎一个字都不改。语料 479 处 `fill` 全是 `hold`，模板本体自带的就是对的。
 *
 * 旧的「按家族推导」分支（`FILL_BY_FAMILY`）已删除：四个家族一律推 `hold`
 * 与「保留模板自带的 hold」在库内等价，但后者才是「模板是唯一真相源」的形态。
 *
 * @param {AnimationFamily} family 效果家族（in / out / attention / path）
 * @param {'hold'|'remove'} [explicit] 调用方显式指定的 fill
 * @returns {'hold'|'remove'|undefined} 最终采用的 fill；没显式给时是 undefined
 *   （= 保留模板自带的）
 */
export function deriveFillForEffect(
  family: AnimationFamily,
  explicit?: 'hold' | 'remove'
): 'hold' | 'remove' | undefined {
  // 显式值优先（D3-36：保留覆写能力）；没给就保留模板自带的 fill。
  if (explicit === 'hold' || explicit === 'remove') {
    return explicit;
  }
  return undefined;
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
 * `fill` 传 `undefined` 时**整个函数原样返回**（D3-36：调用方没显式给 fill
 * 就保留模板自带的值，引擎一个字都不改）。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {'hold'|'remove'|undefined} fill 目标 fill；undefined = 不改
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 覆写后的片段
 */
export function rewriteInnerFill(
  xmlSegment: string,
  fill: 'hold' | 'remove' | undefined,
  api: string = 'genXmlAnimation'
): string {
  if (fill === undefined) {
    // D3-36：没显式给 fill ⇒ 保留模板自带的，一个字符都不动。
    return xmlSegment;
  }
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
 * 判断某个 `<p:cBhvr>` 是不是落在 `<p:set>`（可见性布尔写入）里。
 *
 * 曲线（`accel` / `decel` / `autoRev`）只对**计时行为**有意义；`<p:set>` 是把
 * 形状置成 `visible` / `hidden` 的布尔写入，不该带曲线。
 *
 * 判据：往前找最近的一个 `<p:set>` 与最近的一个 `</p:set>` —— 最近的是开标签
 * 就说明还在 set 里（`<p:set>` 不嵌套）。
 *
 * @param {string} xmlSegment 一段效果片段
 * @param {number} cBhvrAt `<p:cBhvr` 的起始下标
 * @returns {boolean} true = 这个 cBhvr 属于某个 `<p:set>`
 */
function insideVisibilitySet(xmlSegment: string, cBhvrAt: number): boolean {
  const before = xmlSegment.slice(0, cBhvrAt);
  const openAt = before.lastIndexOf('<p:set');
  const closeAt = before.lastIndexOf('</p:set>');
  return openAt > closeAt;
}

/**
 * 找所有「计时行为」的 cTn 下标 —— `<p:cBhvr>` 之后紧跟的那个 `<p:cTn …>`（落层 D-14 修正）。
 *
 * 为什么必须落 `<p:cBhvr>` 层：`accel` / `decel` 是**时长百分比**，而带 `presetID`
 * 的行为 par 层 cTn 没有 `dur`；`<p:cBhvr>` 层才有 `dur="__DUR__"`。真实样本里
 * `accel` / `decel` / `autoRev` 出现在这一层（103 条模板里 102 条如此）；**唯一
 * 的例外是 `path_right`** —— 它把 `accel="50000" decel="50000"` 直接写在带
 * `presetID` 的效果级 cTn 上（语料事实），所以效果级那一层也要参与清写
 * （见 `applyBehaviorAttributes` 的第③步）。
 *
 * **跳过 `<p:set>`（可见性写入）与 `dur="1"` 的瞬时行为**：前者是切可见性的
 * 布尔写入，没有曲线可言；后者是 1ms 的瞬时动作。一张模板里往往既有 `<p:set>`
 * 又有真正的 `animEffect`，不跳过就会把 accel 撒到可见性写入上。这也正好让
 * 「整段没有计时行为」（如 `entrance_appear` 只有 `<p:set>`）走到回退分支。
 *
 * 注意：**不能只靠 `dur="1"` 识别 set** —— 四条 `entrance_stretch_*` 模板的
 * 可见性 `<p:set>` 写的是 `dur="__DUR_0__"`（语料里是 700，缩放后如 500），
 * 只看 dur 会把它当成计时行为，把用户只为运动段请求的缓动撒到显隐写入上。
 *
 * @param {string} xmlSegment 一段效果片段
 * @returns {number[]} 起始下标数组（升序）
 */
function behaviorCtnStarts(xmlSegment: string): number[] {
  const starts: number[] = [];
  const pattern = /<p:cBhvr\b/g;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(xmlSegment)) !== null) {
    if (insideVisibilitySet(xmlSegment, match.index)) {
      continue;
    }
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
        { name: 'repeatCount', value: tlTimeLiteral(spec.repeatCount! * 1000) },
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

  // ③ 效果级 cTn 上模板自带的 accel / decel 也要清掉。
  //    `path_right` 是 103 条模板里唯一一条把 `accel="50000" decel="50000"`
  //    直接写在带 presetID 的效果级 cTn 上的：行为层的清零够不着它 ⇒ 显式
  //    清零后模板值原样留下（曲线被叠加，用户的「不要曲线」没兑现）。
  //    这里只**清**（不写用户的值）：用户的曲线值落在行为层，效果级只需要
  //    「模板自带的那条曲线不再生效」。没有这两个属性的模板逐字节不变。
  if (wantsCurve && useBehaviorLayer && !fellBack) {
    const effectStart = effectCtnStart(segment);
    if (effectStart !== -1) {
      segment = rewriteCtnAttributes(segment, effectStart, [
        { name: 'accel', value: null },
        { name: 'decel', value: null },
      ]);
    }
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
  /** 模板正文（与 `presetKeys` 一一对应）。 */
  templates: string[];
  /** 模板键（与 `templates` 一一对应）。 */
  presetKeys: string[];
  /**
   * 模板**记录**（与 `presetKeys` 一一对应）。
   *
   * 缩放要用的 `segments` / `chainLength` / `hiddenDelay` 都在这里 ——
   * 引擎**不在运行期解析模板 XML**（D3-27）。正文与记录必须来自同一个键。
   */
  templateRecords: AnimationTemplate[];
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
  /** 模板键（与 `templates` 一一对应；一个实例键恒定命中一条模板）。 */
  presetKeys: string[];
  /** 模板正文（与 `presetKeys` 一一对应；一个实例键恒定命中一条模板）。 */
  templates: string[];
  /** 该效果第一段的 grpId（= `segmentGrpIds[0]`）。 */
  grpId: number;
  /**
   * 每个效果段各自的 grpId（与 `templates` 一一对应）。
   *
   * D3-35：`grpId` 按**效果段**递增（从 0 起），页内唯一 —— 不按点击组归并、
   * 不按目标形状归并。同一段里的内层 `<p:cTn>` 拿到的就是这个值。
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
  /** 缓动的数值 accel / decel（千分比 0–100000；D3-37 起不再接受 CSS 字符串）。 */
  easing?: { accel?: number; decel?: number };
  /** 最终采用的 fill（D3-36：只有显式指定时才有值，否则保留模板自带的）。 */
  fill?: 'hold' | 'remove';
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
 * 取一个扩展参数（D-13 / 04-04「口径决定 5」）：**顶层字段优先**，其次 `config.extensions[key]`。
 *
 * `extensions` 不是普通对象（`null` / 数组 / 字符串）时当作没给。除了本函数被点名
 * 读取的键（`repeatCount` / `autoReverse` / `accelerate` / `decelerate`），
 * `extensions` 里的其它键**一律不读** —— D-17 的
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
 * 校验并换算之后的扩展参数（`accel` / `decel` 已是 OOXML 千分比（0–100000））。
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
 * @returns {number|undefined} 千分比取值（0–100000）；没给返回 undefined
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
 *   - `accelerate` / `decelerate`：布尔或 0–1 数值 ⇒ 千分比（0–100000）；
 *   - `easing`：数值型 `{ accel?: number; decel?: number }`（千分比 0–100000，D3-37），
 *     **只填没被显式指定的那一端**；显式的 `accelerate` / `decelerate` 优先
 *     （04-04「口径决定 3」）；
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
    // 上界（REVIEW WR-12）：写入层是 `repeatCount × 1000`（千分之一），
    // 那是 `p:ST_TLTime`（xsd:unsignedInt，4294967295）。API 语义 4294968 次
    // 就会写出 4294968000 —— 超界，且 PowerPoint 可能进「修复」流程。
    if (!Number.isSafeInteger(repeatCount) || repeatCount * 1000 > MAX_TL_TIME) {
      throw engineError(
        `repeatCount 必须是大于等于 1 的整数，且乘以 1000 后不超过 ${MAX_TL_TIME}` +
          `（p:ST_TLTime 上界），收到 ${describeValue(repeatCount)}。`,
        api
      );
    }
    spec.repeatCount = repeatCount;
  }

  if (pickExtension(config, 'autoReverse') === true) {
    spec.autoReverse = true;
  }

  const accelerate = resolveCurveValue(config, 'accelerate', api);
  const decelerate = resolveCurveValue(config, 'decelerate', api);
  // D3-37：easing 是数值型 { accel?, decel? }（千分比 0–100000），不再有 CSS 字符串面。
  const easing = (config as { easing?: { accel?: number; decel?: number } }).easing;
  const easingAccel = easing && typeof easing === 'object' ? easing.accel : undefined;
  const easingDecel = easing && typeof easing === 'object' ? easing.decel : undefined;

  if (
    easingAccel !== undefined ||
    easingDecel !== undefined ||
    accelerate !== undefined ||
    decelerate !== undefined
  ) {
    spec.hasCurve = true;
    // 显式值赢；easing 只填没被显式指定的那一端；只有一端显式时另一端写 0
    // （0 在写入层等于「不写该属性」⇒ 顺手把模板自带的那一端清掉）。
    spec.accelerate = accelerate !== undefined ? accelerate : easingAccel !== undefined ? easingAccel : 0;
    spec.decelerate = decelerate !== undefined ? decelerate : easingDecel !== undefined ? easingDecel : 0;
  }

  return spec;
}

/**
 * 幅度参数（D-12）：只做取值校验，尚未落到 OOXML。
 *
 * 这些参数表达「幅度 / 尺寸」，OOXML 的预设模板里没有对应的属性可写，
 * 因此只能校验取值并告警，**不得静默丢弃**（D-12）。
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
    // 模板正文与模板**记录**必须来自同一个键：记录查不到就报错并点名该键。
    const record = templateMetaFor(key, api);
    return { templates: [record.xml], presetKeys: [key], templateRecords: [record], warnings: [], params: {} };
  }

  // 方向面已退役（D3-38）：方向折进实例键名，注册表自己拒绝 `direction` 与
  // 方向参数，错误原样上抛（D3-04 / T-03-08）。
  const resolved = resolveEffect(effect as string, {
    type: config.type,
    params: config.params,
  });
  // 幅度参数：只做取值校验（D-12）⇒ 告警。
  appendAmplitudeWarnings(resolved.params || {}, resolved.warnings);
  // 模板记录：逐条按实例键查出来（正文与记录同源，D3-27）。
  const records = resolved.presetKeys.map((key) => templateMetaFor(key, api));
  return {
    templates: records.map((record) => record.xml),
    presetKeys: resolved.presetKeys.slice(),
    templateRecords: records,
    warnings: resolved.warnings || [],
    params: resolved.params || {},
  };
}

/**
 * 拼出 D3-38 的参数拒绝原因（引擎与注册表共用同一句定稿口径）。
 *
 * `params` 面永久关闭：库内 103 条模板没有参数面，效果参数已折进实例键名。
 *
 * @param {string} label 效果名 / presetKey（错误信息里的主语）
 * @param {string[]} keys 调用方传的参数键
 * @returns {string} 原因文本
 */
function paramsRejectionReason(label: string, keys: string[]): string {
  return (
    `效果 "${escapeForMessage(label)}" 不接受参数 ` +
    `${keys.map((key) => `"${escapeForMessage(key)}"`).join('、')}：` +
    `库内 103 条模板无参数面；效果参数已折进实例键名（如 entrance_fade_from_bottom）。`
  );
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
 * 先拒绝已退役的 `direction`（D3-38：方向折进实例键名），再按固定顺序校验五项：
 * **duration → delay → type → easing → params**。
 * 任何一项不合法都抛 `ERROR: genXmlAnimation() error: <原因>`（D3-04 的错误契约）。
 *
 * 两条入口的分工：
 *   - **效果名入口**：`type` 与 `params` 由注册表在 `resolveEffect` 里校验过；
 *   - **presetKey 入口**：注册表没有这条路径 —— 家族由模板的 `presetClass` 反推；
 *     `params` 没有白名单（D3-38：任何键都被拒，不存在透传路径）。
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

  // 0. direction：面已退役（D3-38）—— 方向折进实例键名，任何一条入口都在
  //    渲染前拒绝，绝不静默忽略、绝不让它落到 XML 上。
  if (!isMissing(config.direction)) {
    throw engineError(
      `方向已折进动画键名（D3-38）：效果 "${escapeForMessage(label)}" 不再接受 ` +
        `direction="${escapeForMessage(config.direction)}"。要换方向请直接换带方向的键名` +
        `（例：entrance_fly_bottom / exit_zoom_out_right）。`,
      api
    );
  }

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
  // 上界（REVIEW WR-12）：`dur` / `delay` 是 `p:ST_TLTime`（xsd:unsignedInt）。
  // `Number.isInteger(1e21)` 为真、`String(1e21)` 是 `"1e+21"` —— 不在这里拦下，
  // 就会产出 schema 非法、PowerPoint 可能进「修复」流程的 slideN.xml。
  if (!Number.isSafeInteger(duration) || duration > MAX_TL_TIME) {
    throw engineError(
      `duration 必须是 ≥ 1 的整数毫秒值且 ≤ ${MAX_TL_TIME}（p:ST_TLTime 上界），` +
        `收到 ${describeValue(duration)}；${label} 默认可用 ${resolved.defaultDuration}ms。`,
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
    if (!Number.isSafeInteger(delay) || delay > MAX_TL_TIME) {
      throw engineError(
        `delay 必须是 ≥ 0 的整数毫秒值且 ≤ ${MAX_TL_TIME}（p:ST_TLTime 上界），` +
          `收到 ${describeValue(delay)}。`,
        api
      );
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

  // 4. easing：只接受数值型 { accel?, decel? }（千分比 0–100000，D3-37）。
  //    不再有 CSS 字符串面；缺省或空对象视同「不给」，不动模板自带的 accel / decel。
  if (!isMissing(config.easing)) {
    const easing = config.easing as unknown;
    const easingError = (detail: string): Error =>
      engineError(`easing 只接受数值型 accel / decel（千分比，0–100000），${detail}`, api);
    if (typeof easing !== 'object' || easing === null || Array.isArray(easing)) {
      throw easingError(`收到 ${describeValue(easing)}。`);
    }
    const curve = easing as Record<string, unknown>;
    const badKeys = Object.keys(curve)
      .filter((key) => key !== 'accel' && key !== 'decel')
      .sort();
    if (badKeys.length > 0) {
      throw easingError(
        `收到未知键 ${badKeys.map((key) => `"${escapeForMessage(key)}"`).join('、')}。`
      );
    }
    for (const key of ['accel', 'decel'] as const) {
      const value = curve[key];
      if (value === undefined) {
        continue;
      }
      if (
        typeof value !== 'number' ||
        !Number.isFinite(value) ||
        !Number.isInteger(value) ||
        value < 0 ||
        value > 100000
      ) {
        throw easingError(`收到 easing.${key}=${describeValue(value)}（须为 0–100000 的整数）。`);
      }
    }
  }

  // 5. params：D3-38 —— 面永久关闭。效果名入口已由注册表在解析阶段拒绝；
  //    presetKey 入口在这里拒绝。空对象视同「未给」，零字节影响（PRM-01）。
  if (!isMissing(config.params)) {
    const params = config.params as unknown;
    if (typeof params !== 'object' || params === null || Array.isArray(params)) {
      throw engineError(
        `params 只接受空对象（键 → 字符串值）：库内 103 条模板无参数面；` +
          `效果参数已折进实例键名（如 entrance_fade_from_bottom）。收到 ${escapeForMessage(params)}。`,
        api
      );
    }
    const keys = Object.keys(params as Record<string, unknown>).sort();
    if (keys.length > 0) {
      throw engineError(paramsRejectionReason(String(label), keys), api);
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

/**
 * 一段缩放后的时长与起始延时（毫秒）。
 *
 * 只描述**参与缩放**的段（`segments` 里 `scales === true` 的那些），
 * 顺序与模板记录里的顺序一致 —— 占位符 `__DUR_n__` / `__DELAY_n__` 的 n 就是
 * 这个下标。
 */
interface ScaledSegment {
  /** 缩放后的段时长（毫秒，≥ 1）。 */
  dur: number;
  /** 缩放后的段起始延时（毫秒，≥ 0）。 */
  delay: number;
}

/**
 * 一条模板按用户给的 `duration` 缩放之后的整条链（D3-25 / D3-28）。
 *
 * 这是**纯计算**的产物：输入只有模板记录里的 `segments` / `chainLength` 与
 * 用户给的时长，输出只有逐段的新时长 / 新起始延时与渲染后的链跨度 ——
 * **不读模板 XML**（D3-27）。
 */
interface ChainScale {
  /** 参与缩放的各段（顺序 = 模板记录里的顺序）。 */
  segments: ScaledSegment[];
  /** 渲染后的链跨度（毫秒）：`max(各段 delay + dur)`。 */
  chainLength: number;
  /** 决定链终点的那一段在 `segments` 里的下标（并列取文档顺序靠后的一段）。 */
  chainEndIndex: number;
  /** 该模板的最小可满足时长 D_min（毫秒）。 */
  minDuration: number;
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
  /** 该模板按 `duration` 缩放后的整条链（D3-25 / D3-28）。 */
  scale: ChainScale;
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
    scale: scaleOfEffect(effect),
  };
}

/**
 * 取一条效果参与缩放的各段（`scales === true`）。
 *
 * `<p:set dur="1">` 的显隐节点恒为 1ms、**不参与缩放**（D3-27）；它也正是
 * 退场模板里那条「把形状置 hidden」的 `<p:set>`。
 *
 * @param {AnimationTemplate} template 模板记录
 * @returns {AnimationSegment[]} 参与缩放的各段（顺序 = 记录里的顺序）
 */
function scalingSegmentsOf(template: AnimationTemplate): AnimationSegment[] {
  const segments = template && template.segments ? template.segments : [];
  return segments.filter((segment) => segment && segment.scales);
}

/**
 * 逐段取「结束时刻」= 该段的起始延时 + 该段的时长。
 *
 * @param {ScaledSegment[]} segments 逐段结果
 * @param {number} index 段下标
 * @returns {number} 结束时刻（毫秒）
 */
function segmentEnd(segments: ScaledSegment[], index: number): number {
  return segments[index].delay + segments[index].dur;
}

/**
 * 找出**决定链终点的那一段**：`newDelay + newDur` 最大者，并列时取文档顺序
 * **靠后**的那一段（后写覆盖先写）。
 *
 * 语料里存在多段同刻收束的情形（`entrance_bounce` 的尾部若干段落在同一个
 * 刻度上），判据不写死就会出现两种都「看起来成立」的实现。
 *
 * @param {ScaledSegment[]} segments 逐段结果
 * @returns {number} 段下标；segments 为空时返回 -1
 */
function chainEndIndexOf(segments: ScaledSegment[]): number {
  let best = -1;
  for (let index = 0; index < segments.length; index++) {
    if (best === -1 || segmentEnd(segments, index) >= segmentEnd(segments, best)) {
      best = index;
    }
  }
  return best;
}

/**
 * 一个时长是否**可满足**：按比例取整后，决定链终点的那一段的时长 ≥ 1ms。
 *
 * 这是 D_min 的判定口径 —— 链终点段装不下 1ms 时，差额既无处可加也无从可扣，
 * 「渲染后链跨度精确等于用户 duration」在数学上无解。
 *
 * @param {AnimationSegment[]} scaling 参与缩放的各段
 * @param {number} chainLength 链长（跨度口径，毫秒）
 * @param {number} userDuration 用户给的时长（毫秒）
 * @returns {boolean} 是否可满足
 */
function isSatisfiableDuration(
  scaling: AnimationSegment[],
  chainLength: number,
  userDuration: number
): boolean {
  const ratio = userDuration / chainLength;
  const raw: ScaledSegment[] = scaling.map((segment) => ({
    dur: Math.round((segment.dur || 0) * ratio),
    delay: Math.round((segment.delay || 0) * ratio),
  }));
  const end = chainEndIndexOf(raw);
  return end === -1 ? false : raw[end].dur >= 1;
}

/**
 * 该模板的**最小可满足时长** D_min（毫秒）。
 *
 * 定义：使「决定链终点的那一段」按比例取整后的时长 ≥ 1ms 的最小用户时长。
 *
 * 解析估计：`rawDur ≥ 1 ⟺ dur × u ÷ chainLength ≥ 0.5 ⟺ u ≥ 0.5 × chainLength ÷ dur`，
 * 于是 `u₀ = ceil(0.5 × chainLength ÷ dur_chainEnd)`。估计值再按真实的判定
 * 收敛（先往下试、再往上试），保证 D_min 就是**实测**的下界。
 *
 * 实测（104 页语料逐条扫描）：103 条模板里只有 2 条的 D_min 大于 1 ——
 * `emphasis_teeter` = 3（链长 700）、`entrance_bounce` = 7（链长 2000）；
 * 其余 101 条 = 1。
 *
 * @param {AnimationSegment[]} scaling 参与缩放的各段
 * @param {number} chainLength 链长（跨度口径，毫秒）
 * @returns {number} 最小可满足时长（毫秒）
 */
function computeMinDuration(scaling: AnimationSegment[], chainLength: number): number {
  let chainEndDur = 0;
  let bestEnd = -1;
  for (const segment of scaling) {
    const end = (segment.delay || 0) + (segment.dur || 0);
    if (end >= bestEnd) {
      bestEnd = end;
      chainEndDur = segment.dur || 0;
    }
  }
  let guess = chainEndDur > 0 ? Math.ceil((0.5 * chainLength) / chainEndDur) : 1;
  if (!(guess >= 1)) {
    guess = 1;
  }
  // 往下试：估计值可能偏大（取整边界）。
  while (guess > 1 && isSatisfiableDuration(scaling, chainLength, guess - 1)) {
    guess -= 1;
  }
  // 往上试：估计值可能偏小（链终点段换了人）。
  let guard = chainLength + 1;
  while (!isSatisfiableDuration(scaling, chainLength, guess) && guard > 0) {
    guess += 1;
    guard -= 1;
  }
  return guess;
}

/**
 * 按用户给的 `duration` 缩放整条链（D3-25 / D3-28）。
 *
 * 四步优先级（写死，不许换顺序）：
 *
 *   ① **按比例取整** —— 每段 `newDur = round(原始 dur × 比例)`、
 *      `newDelay = round(原始起始延时 × 比例)`，比例 = 用户 duration ÷ chainLength；
 *      chainLength 是**跨度口径**（= `max(该段 delay + 该段 dur)`）——
 *      在含并行兄弟段的模板上它小于各段时长之和，单段模板则相等；
 *   ② **0ms 抬到 1ms** —— 任何一段都不因取整变成 0ms（`newDelay` 可以是 0）；
 *   ③ **差额吸收** —— 渲染后链跨度 = `max(各段 newDelay + newDur)`，它与用户
 *      duration 的差额（正或负）由**决定链终点的那一段**承担：正差额加到它的
 *      newDur 上，负差额从它的 newDur 里扣（下限 1ms），扣到 1ms 仍不够时，
 *      再由**结束时刻最大**的段依次承担；
 *   ④ **精确等于** —— 最终渲染后链跨度精确等于用户给的 duration。
 *
 * **断言落在链跨度上，不落在各段时长之和上**：含并行兄弟段的模板上两者不等
 * （`entrance_bounce` 跨度 2000 / 时长之和 4994），单段模板才相等。
 *
 * 零链分支（`chainLength === 0`，当前只有 `entrance_appear`）：没有可缩放的
 * 段落，只接受**原生 1ms**；缺省 duration 由校验层先拒掉（`duration 必填`）。
 *
 * @param {AnimationTemplate} template 模板记录（含 segments / chainLength）
 * @param {number} userDuration 用户给的 duration（毫秒）
 * @param {string} label 效果键（错误文案点名用）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ChainScale} 缩放结果
 */
function scaleChain(
  template: AnimationTemplate,
  userDuration: number,
  label: string,
  api: string = 'genXmlAnimation'
): ChainScale {
  const scaling = scalingSegmentsOf(template);
  const chainLength = template && typeof template.chainLength === 'number' ? template.chainLength : 0;

  // 零链分支（D3-25 / PRM-01）：没有可缩放的段落。
  if (!scaling.length || chainLength <= 0) {
    if (userDuration !== 1) {
      throw engineError(
        `${label} 没有可缩放的段落（只有一段 1ms 的显隐 set），只接受原生 1ms 时长。`,
        api
      );
    }
    // 原生 1ms：整条链的跨度就是那一段 1ms 的显隐节点。
    let nativeSpan = 0;
    const allSegments = template && template.segments ? template.segments : [];
    for (const segment of allSegments) {
      const end = (segment.delay || 0) + (segment.dur || 0);
      if (end > nativeSpan) {
        nativeSpan = end;
      }
    }
    return { segments: [], chainLength: nativeSpan, chainEndIndex: -1, minDuration: 1 };
  }

  const minDuration = computeMinDuration(scaling, chainLength);

  // D_min 判定在任何除法结果落到输出之前（链终点段装不下 1ms ⇒ 无解）。
  if (!isSatisfiableDuration(scaling, chainLength, userDuration)) {
    throw engineError(
      `${label} 的 duration 小于最小可满足时长 ${minDuration}ms（链长 ${chainLength}ms），` +
        `请给出 ≥ ${minDuration}ms 的 duration。`,
      api
    );
  }

  // ① 按比例取整
  const ratio = userDuration / chainLength;
  const raw: ScaledSegment[] = scaling.map((segment) => ({
    dur: Math.round((segment.dur || 0) * ratio),
    delay: Math.round((segment.delay || 0) * ratio),
  }));

  // ② 结果为 0 的 dur 抬到 1ms
  const scaled: ScaledSegment[] = raw.map((segment) => ({
    dur: segment.dur === 0 ? 1 : segment.dur,
    delay: segment.delay < 0 ? 0 : segment.delay,
  }));

  // ③ 差额吸收
  let chainEndIndex = chainEndIndexOf(scaled);
  let span = chainEndIndex === -1 ? 0 : segmentEnd(scaled, chainEndIndex);
  const diff = userDuration - span;
  if (diff > 0) {
    // 正差额：加到决定链终点的那一段上。
    scaled[chainEndIndex].dur += diff;
    chainEndIndex = chainEndIndexOf(scaled);
    span = segmentEnd(scaled, chainEndIndex);
  } else if (diff < 0) {
    // 负差额：从结束时刻最大、且还能缩短（dur > 1ms）的段依次扣 1ms。
    // 先扣的必然是决定链终点的那一段（它的结束时刻最大）。
    while (span > userDuration) {
      let target = -1;
      for (let index = 0; index < scaled.length; index++) {
        if (scaled[index].dur <= 1) {
          continue;
        }
        if (target === -1 || segmentEnd(scaled, index) >= segmentEnd(scaled, target)) {
          target = index;
        }
      }
      if (target === -1) {
        // 所有段都到 1ms 下限：链跨度已经压不下去了。
        break;
      }
      scaled[target].dur -= 1;
      chainEndIndex = chainEndIndexOf(scaled);
      span = segmentEnd(scaled, chainEndIndex);
    }
  }

  // ④ 渲染后链跨度精确等于用户给的 duration。
  if (span !== userDuration) {
    throw engineError(
      `${label} 的 duration ${userDuration}ms 无法整除成精确的链跨度（实得 ${span}ms）。`,
      api
    );
  }

  return { segments: scaled, chainLength: span, chainEndIndex, minDuration };
}

/**
 * 一条效果的缩放结果（**不进 `PreparedEffect`**）。
 *
 * `PreparedEffect` 的序列化形态被 04-01 的黄金指纹钉死（多一个字段就破约），
 * 所以缩放结果挂在 WeakMap 上：效果对象被回收时条目自动消失。
 */
const scaleByEffect = new WeakMap<PreparedEffect, ChainScale>();

/**
 * 取一条效果的缩放结果。没登记过 ⇒ 抛错（内部状态坏了，绝不静默编一个）。
 *
 * @param {PreparedEffect} effect 准备好的效果
 * @returns {ChainScale} 缩放结果
 */
function scaleOfEffect(effect: PreparedEffect): ChainScale {
  const scale = scaleByEffect.get(effect);
  if (!scale) {
    throw engineError('内部错误：这条效果没有登记缩放结果。');
  }
  return scale;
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

  // `__DELAY__` 按位置替换：以 `presetID=` 出现位置为界，
  // 之前的（中层 par）固定 0，之后的（最内层行为 par）才是配置值（D3-14）。
  const presetPos = xml.indexOf('presetID=');
  xml = xml.replace(/__DELAY__/g, (match: string, offset: number) => {
    const value = presetPos === -1 || offset < presetPos ? '0' : tlTimeLiteral(values.delay);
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
  // 库内 103 条模板都带这个占位符（其中 8 条由生成器按 D-35 补齐），
  // 所以每个行为节点都有 grpId，页内唯一（D3-35）。
  xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
  xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));

  // 逐段占位符（D3-25 / D3-27 / D3-28）：`__DUR_n__` / `__DELAY_n__` 的 n 是
  // **参与缩放的段**的下标，值取自缩放结果 —— 引擎不解析模板 XML。
  xml = replaceSegmentPlaceholders(xml, values.scale);

  // 标量 `__DUR__`：只有一段参与缩放时用它，值 = 那一段缩放后的时长。
  xml = xml.replace(/__DUR__/g, () =>
    escapeTemplateValue(tlTimeLiteral(singleScaledDuration(values.scale)))
  );

  // `__HIDEDELAY__`（D3-29 / D3-30 / D3-31）：隐藏 `<p:set>` 位于带 presetID 的
  // 效果 cTn 的 `childTnLst` 内，它的 `<p:cond delay>` 是**相对效果起点**的；
  // 效果 cTn 自己的 `cond delay` 已经承担了 `values.delay`，所以这里只写相对量
  // —— 渲染后链长 - 1ms（语料里的 499 / 699 就是这种相对值）。
  // 绝对隐藏时刻 = 效果 cTn 的 delay + 渲染后链长 - 1ms。
  xml = xml.replace(/__HIDEDELAY__/g, () =>
    escapeTemplateValue(tlTimeLiteral(Math.max(0, values.scale.chainLength - 1)))
  );

  return xml;
}

/**
 * 把逐段占位符换成缩放后的值（`__DUR_n__` / `__DELAY_n__`）。
 *
 * @param {string} xml 模板正文（token 已回填其它占位符）
 * @param {ChainScale} scale 缩放结果
 * @returns {string} 换过逐段占位符的正文
 */
function replaceSegmentPlaceholders(xml: string, scale: ChainScale): string {
  let out = xml.replace(/__DUR_(\d+)__/g, (match: string, indexText: string) => {
    const segment = scale.segments[Number(indexText)];
    if (!segment) {
      return match;
    }
    return escapeTemplateValue(tlTimeLiteral(segment.dur));
  });
  out = out.replace(/__DELAY_(\d+)__/g, (match: string, indexText: string) => {
    const segment = scale.segments[Number(indexText)];
    if (!segment) {
      return match;
    }
    return escapeTemplateValue(tlTimeLiteral(segment.delay));
  });
  return out;
}

/**
 * 标量 `__DUR__` 的取值：唯一那一段参与缩放的段的时长。
 *
 * 零链模板（`entrance_appear`）没有参与缩放的段，模板正文里也没有 `__DUR__` ——
 * 这时返回 0（占位符不会出现，值不会被用到）。
 *
 * @param {ChainScale} scale 缩放结果
 * @returns {number} 毫秒
 */
function singleScaledDuration(scale: ChainScale): number {
  if (scale.segments.length === 1) {
    return scale.segments[0].dur;
  }
  return 0;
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

  // 最内层行为 par 自己的 cond delay 就是配置值（D3-14）。
  let xml = layers.inner.replace(/__DELAY__/g, () => escapeTemplateValue(tlTimeLiteral(values.delay)));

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

  // 逐段占位符 + 标量 `__DUR__` + 隐藏时刻占位符（与 `renderTemplate` 同口径：
  // 隐藏延时是**相对效果起点**的相对量，不含 `values.delay` —— 内层行为 par 的
  // `__DELAY__` 已经承担了 `values.delay`）。
  xml = replaceSegmentPlaceholders(xml, values.scale);
  xml = xml.replace(/__DUR__/g, () =>
    escapeTemplateValue(tlTimeLiteral(singleScaledDuration(values.scale)))
  );
  xml = xml.replace(/__HIDEDELAY__/g, () =>
    escapeTemplateValue(tlTimeLiteral(Math.max(0, values.scale.chainLength - 1)))
  );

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
  // grpId 从 0 起按**效果段**顺序递增（D3-35），页内唯一。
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
    const meta = resolved.templateRecords[0];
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
    // fill（D3-36）：显式 config.fill 优先；没给就保留模板自带的 hold。
    const family = familyOfEffect(config, resolved.presetKeys[0], api);
    const fill = deriveFillForEffect(family, config.fill);
    // 扩展参数（04-04 PRM-03 / PRM-04）：顶层优先，其次 extensions.*（D-13），
    // 并与 duration / easing 同序 —— 非法的值在这里抛错，一个片段都还没产出。
    const behavior = resolveExtendedBehavior(config, api);
    // 整链缩放（D3-25 / D3-28）：在**解析阶段**就算好 —— 不可满足的时长
    // （低于 D_min）与零链模板的非原生时长都在这里抛错，一个片段都还没产出。
    const label = (config.effect || config.presetKey || '（未命名效果）') as string;
    const scale = scaleChain(meta, duration, label, api);

    // 每个效果段一个 grpId（D3-35）：从 0 起按段递增，页内唯一。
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
      easing: (config as { easing?: { accel?: number; decel?: number } }).easing,
      fill,
    });
    // 扩展参数不进对象（见 `behaviorByEffect` 的注释）：登记在旁边，渲染时再取。
    behaviorByEffect.set(prepared[prepared.length - 1], behavior);
    // 缩放结果同理不进对象（04-01 的黄金指纹钉死了序列化形态）。
    scaleByEffect.set(prepared[prepared.length - 1], scale);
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
 * D3-19 / D3-23 **已退役**：语料里没有「一个效果名对应多张模板」的效果 ——
 * 一个实例键恒定命中一条模板，所以这里既没有兄弟段分支，也没有它独占的
 * 整链结束标记通道。
 *
 * 取号顺序也跟着文档顺序走：组拥有者先取号，嵌套片段再取号，下一个组最后取号
 * —— 因此 `cTn@id` 在文档顺序上单调递增。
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

    // 组拥有者自己的模板：一个实例键恒定命中一条模板（D3-19 / D3-23 已退役）。
    // 这一张模板撑起整个三层骨架（外层 `cond delay="indefinite"`
    // = 这一组等一次点击）。
    const ownerSegment = rewriteInnerFill(
      renderTemplate(owner.templates[0], valuesFor(owner), counter),
      owner.fill,
      api
    );

    // 扩展参数（04-04 PRM-03）：必须在 token 回填**之后**落属性 —— `__DUR__`
    // 得先变成真数字，「这一段有没有带 dur 的行为节点」这个判断才成立。
    // 落层与取值见 `applyBehaviorAttributes`。
    let ownerRendered = applyBehaviorAttributes(
      ownerSegment,
      behaviorOfEffect(owner),
      api,
      owner.warnings
    );

    // 组拥有者这一个点击组里要插入的「同层兄弟行为 par」：
    // 嵌套效果的最内层行为 par（D3-09 / D3-11）—— 它们与组拥有者自己的
    // 内层行为 par 平级、同属一个点击组，排在它后面。
    const innerSiblings: string[] = [];

    for (const child of children) {
      // 嵌套效果各自覆写自己那一段的 fill（D3-13），并各用各段的 grpId
      // （D3-35：页内唯一，按效果段递增）。
      innerSiblings.push(
        applyBehaviorAttributes(
          rewriteInnerFill(
            renderInnerLayer(
              child.templates[0],
              child.presetKeys[0],
              valuesFor(child),
              counter,
              api
            ),
            child.fill,
            api
          ),
          behaviorOfEffect(child),
          api,
          child.warnings
        )
      );
    }

    if (innerSiblings.length > 0) {
      // 插进组拥有者那一段的**中层** `<p:childTnLst>`（D3-11）：与内层行为 par 平级。
      ownerRendered = insertNestedSegments(
        ownerRendered,
        owner.presetKeys[0],
        innerSiblings,
        api
      );
    }

    segments.push(ownerRendered);
  }

  return segments;
}

/**
 * 第三步：把片段拼进 `<p:timing>` 外壳。
 *
 * D3-05：返回**整段** timing（tmRoot / mainSeq / `<p:tnLst>`），不是片段。
 *
 * D3-33 / D3-34：**默认不输出** `<p:bldLst>` / `<p:bldP>` —— 段落构建表由
 * 内部布尔开关控制（`buildPageAnimationTiming` 的最后一个参数，默认 `false`），
 * Phase 4 才对外暴露。开关为真时，`<p:bldLst>` 里每个**效果段**恰好一条
 * `<p:bldP spid grpId animBg="1"/>`，与该页 `grpId` 集合双向覆盖。
 *
 * @param {string[]} segments 效果片段（第二步的产物）
 * @param {string[]} bldPs `<p:bldP>` 条目（每效果段一条；开关关着时不用）
 * @param {boolean} [emitBuildList] 是否输出 `<p:bldLst>`（默认 `false`）
 * @returns {string} 整段 `<p:timing>` XML
 */
export function renderTimingEnvelope(
  segments: string[],
  bldPs: string[],
  emitBuildList: boolean = false
): string {
  const body = TIMING_HEAD + segments.join('') + TIMING_BODY_CLOSE;
  if (!emitBuildList) {
    return body + TIMING_TAIL;
  }
  return body + BLD_LST_OPEN + bldPs.join('') + BLD_LST_CLOSE + TIMING_TAIL;
}

/**
 * 拼一条或多条 `<p:bldP>`（D3-34）。
 *
 * **按效果段计数**：每个效果段一条 `<p:bldP spid grpId animBg="1"/>` ——
 * 该段自己的 `grpId` 写进 `grpId` 属性，于是 `<p:bldLst>` 里的条目与页内
 * `grpId` 集合**双向覆盖**（每个 `grpId` 恰一条、每条的 `grpId` 都在集合内）。
 *
 * 默认形态下这些条目**不会**出现在输出里（D3-33：`<p:bldLst>` 缺省）——
 * 本函数只在内部开关打开时被调用。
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
 * @param {boolean} [emitBuildList] 是否输出 `<p:bldLst>` / `<p:bldP>`
 *   （D3-33 / D3-34：**内部**开关，默认 `false`；Phase 4 才对外暴露）
 * @returns {AnimationBuildResult} 整段 `<p:timing>` XML + 警告 + 透传参数
 */
export function buildPageAnimationTiming(
  host: AnimationHost,
  entries: AnimationEntry[],
  api: string = 'addAnimation',
  emitBuildList: boolean = false
): AnimationBuildResult {
  // 第一步：解析 + 校验（失败即抛错，不产出任何 XML）。
  const prepared = preparePageEffects(host, entries, api);

  // 第二步：回填 token（计数器活在这一次调用内部，跨条目连续，不跨调用续接）。
  const segments = renderEffectSegments(prepared, { next: 3 }, api);

  // 第三步：拼外壳。`<p:bldLst>` 默认**不输出**（D3-33）：开关打开时每个效果段
  // 恰好一条 `<p:bldP>`，与该页 grpId 集合双向覆盖（D3-34）。
  const bldPs = emitBuildList ? prepared.map(renderBuildParagraph) : [];
  const xml = renderTimingEnvelope(segments, bldPs, emitBuildList);

  const warnings: string[] = [];
  const params: Record<string, string> = {};
  let easing: { accel?: number; decel?: number } | undefined;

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
