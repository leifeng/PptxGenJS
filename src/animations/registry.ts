/**
 * 动画效果注册表 —— 阶段 02 的唯一查询入口（D-15 / OQ-11）。
 *
 * 这一层只做「效果名 ⇒ 模板」的查表与拼装：
 *
 *   - `resolveEffect(effect, opts?)`  —— 效果名 ⇒ `{ presetKeys, templates, ... }`；
 *   - `getTemplateByPresetKey(key)`  —— presetKey ⇒ 模板 XML；
 *   - `listEffects(type?)`            —— 效果名清单。
 *
 * 分类模块（`./entrance`、`./emphasis`）里的模板表可以被直接 import（Phase 3 拼装时用），
 * 但**不是**查询入口：任何「按 presetClass 自己去模板表里翻」的旁路都不提供。
 *
 * 模板正文里带的是占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` /
 * `__DUR__` / `__DELAY__`），Phase 3 才把真实值回填进去。回填必须走
 * `escapeTemplateValue()`，否则调用方给的数据会被 PowerPoint 当成结构解析。
 *
 * 三道输入守卫（02-04 Task 2）：
 *
 *   1. 原型防御 —— 注册表用 `Object.create(null)` 建，查表走
 *      `Object.prototype.hasOwnProperty.call()`，并在查表之前先拒绝
 *      `__proto__` / `constructor` / `prototype`，避免继承属性伪装成效果名；
 *   2. 方向只写一种 —— `direction` key（写法 A）与方向参数（写法 B）互斥，
 *      两种都给会抛错（文档 §5.2、§8 第⑧项）；
 *   3. 参数白名单 —— 键必须落在 D-20 的清单里，值必须是字符串、形状合法、
 *      数值型取值必须有限且落在文档 §6 的 min/max 区间内。
 *
 * 未知名字一律抛错并列出全部可用取值，绝不静默降级到「最接近的」模板（D-15）。
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import { encodeXmlEntities } from '../gen-utils';
import { PRESET_CLASS } from '../core-enums';

/** 动画方向。 */
export type AnimationDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'topLeft'
  | 'topRight'
  | 'bottomLeft'
  | 'bottomRight';

/** 一条占位符化模板的元数据。 */
export interface AnimationTemplate {
  /** presetKey 三元组：`presetClass:presetID:presetSubtype`。 */
  presetKey: string;
  /** 模板类别。 */
  presetClass: 'entr' | 'emph' | 'exit' | 'path';
  /** PowerPoint presetID。 */
  presetId: number;
  /** PowerPoint presetSubtype（字面值，不做方向编码）。 */
  presetSubtype: number;
  /** 模板正文（带占位符）。 */
  xml: string;
  /** 模板来源。 */
  source: 'sample' | 'derived' | 'handwritten';
  /** 派生模板的来源 presetKey。 */
  sourcePresetKey?: string;
  /** 样本/文档给出的默认时长（毫秒）。 */
  defaultDuration: number;
  /** 正文里是否带公式。 */
  hasFormula: boolean;
}

/** 一个效果名到模板的映射条目。 */
export interface EffectMapping {
  /** 效果名（唯一）。 */
  effect: string;
  /** 效果类别。 */
  type: 'in' | 'out' | 'attention' | 'path';
  /** 命中的 presetKey 列表。 */
  presetKeys: string[];
  /** 方向。 */
  direction?: AnimationDirection;
  /**
   * 方向的编码方式（D-10）。
   *
   *   - `key`    —— 方向折进效果名（`fadeIn` + `right` ⇒ `fadeInLeft`）；
   *   - `params` —— 方向写进 `params` 变量（`fxBlindsH` + `down` ⇒
   *                 `{'--ppt-reveal-pos': '0% 0%'}`）；
   *   - `none`   —— 这个效果没有方向（§4.3 强调类、§9.4）。
   */
  directionEncoding?: 'key' | 'params' | 'none';
  /** 匹配质量。 */
  match: 'exact' | 'approx' | 'none';
  /** 是否降级。 */
  degraded?: boolean;
  /** 降级说明。 */
  degrade?: string;
  /** 映射备注：说明这条映射与效果目录描述之间的差异。 */
  note?: string;
  /** 效果名的出处（文档章节）。 */
  source?: string;
  /** 参数取值规则。 */
  paramsRules?: Record<string, { min?: number; max?: number; step?: number; unit?: string; default: string }>;
  /** 备选模板。 */
  alternates?: { presetKey: string; degrade: boolean; note: string }[];
  /**
   * 动画结束后的填充策略（§8 ⑨）。
   *
   * 退场与路径效果默认 `hold`（终态保持，D-23）；本计划只登记这个取值，
   * 真正写进 `p:cBhvr/cTn` 的 `<p:cond>` 由 Phase 3 组件负责。
   */
  defaultFill?: 'hold' | 'remove';
  /** D-23 的默认时长（毫秒）：animate.css 家族 1000，fx* 700，fxAppear 100。 */
  defaultDuration?: number;
}

/** `resolveEffect()` 的选项。 */
export interface ResolveOptions {
  /** 期望的效果类别。 */
  type?: 'in' | 'out' | 'attention' | 'path';
  /** 期望的方向。 */
  direction?: AnimationDirection;
  /** 调用方给的参数。 */
  params?: Record<string, string>;
}

/** `resolveEffect()` 的返回值。 */
export interface ResolveResult {
  /** 命中的 presetKey 列表。 */
  presetKeys: string[];
  /** 与 `presetKeys` 一一对应的模板正文。 */
  templates: string[];
  /** 解析出的方向（没有方向时不出现这个字段）。 */
  direction?: AnimationDirection;
  /** 是否降级（没有降级时不出现这个字段）。 */
  degraded?: boolean;
  /** 降级说明（`degraded` 为 true 时一定非空，D-11）。 */
  degrade?: string;
  /** 通过校验并已转义的参数（方向变量 + 调用方参数）。 */
  params?: Record<string, string>;
  /** 提示信息。 */
  warnings: string[];
}

/**
 * 注册表种子。
 *
 * 阶段 02 的映射表在 02-04 才铺满 117 条；这里先落一条端到端可查的样板
 * （`fadeIn` ⇒ `entr:10:0`），把「查表 ⇒ 拿模板 ⇒ 拼装」这条链路先跑通。
 *
 * 退场（`type: 'out'`）的 46 条来自效果目录 `animation-format.md` §4.2
 * （D-18：效果名以该文档为唯一出处）。其中 42 条各对应一张派生出来的退场
 * 模板（`exit:*`），4 条 `backOut*` 是 D-13 的组合体，命中「位移模板 +
 * 弹跳模板」两张。
 */
const REGISTRY_SEED: EffectMapping[] = [
  {
    effect: 'fadeIn',
    type: 'in',
    presetKeys: ['entr:10:0'],
    directionEncoding: 'key',
    match: 'exact',
    note: '基础浮现：只改透明度。文件里同族还有 12 条方向变体（fadeInLeft/Right/Up/Down、四个角落、四个 Big），方向按 §5.3 走独立 key。',
    source: 'animation-format.md §4.1（D-18）',
  },
  // ── 弹跳（bounceOut*）─────────────────────────────────────────────
  {
    effect: 'bounceOut',
    type: 'out',
    presetKeys: ['exit:26:0'],
    directionEncoding: 'key',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「bounceOut」是派生近似：退场伴随 0.25 宽的左向漂移，目录描述为原地收缩消失。',
    note: '挤压-拉伸后退场；退场伴随 0.25 宽左向漂移，目录描述为原地收缩（派生自 entr:26:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'bounceOutLeft',
    type: 'out',
    presetKeys: ['exit:54:4'],
    direction: 'left',
    match: 'approx',
    note: '缩小并向左冲出一屏（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'bounceOutRight',
    type: 'out',
    presetKeys: ['exit:54:5'],
    direction: 'right',
    match: 'approx',
    note: '缩小并向右冲出一屏（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'bounceOutUp',
    type: 'out',
    presetKeys: ['exit:54:6'],
    direction: 'up',
    match: 'approx',
    note: '缩小并向上冲出一屏（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'bounceOutDown',
    type: 'out',
    presetKeys: ['exit:54:7'],
    direction: 'down',
    match: 'approx',
    note: '缩小并向下冲出一屏（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 浮现（fadeOut*）──────────────────────────────────────────────
  {
    effect: 'fadeOut',
    type: 'out',
    presetKeys: ['exit:10:0'],
    directionEncoding: 'key',
    match: 'exact',
    note: '纯透明度变化 + 终态隐藏（派生自 entr:10:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutDown',
    type: 'out',
    presetKeys: ['exit:42:0'],
    direction: 'down',
    match: 'approx',
    note: '淡出并向下移动一屏（派生自 entr:42:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutDownBig',
    type: 'out',
    presetKeys: ['exit:42:1'],
    direction: 'down',
    match: 'approx',
    note: '淡出并向下移动两屏（2000px 量级，派生自 entr:42:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutLeft',
    type: 'out',
    presetKeys: ['exit:40:0'],
    direction: 'left',
    match: 'approx',
    note: '淡出并向左移动一屏（派生自 entr:40:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutLeftBig',
    type: 'out',
    presetKeys: ['exit:40:1'],
    direction: 'left',
    match: 'approx',
    note: '淡出并向左移动两屏（2000px 量级，派生自 entr:40:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutRight',
    type: 'out',
    presetKeys: ['exit:40:2'],
    direction: 'right',
    match: 'approx',
    note: '淡出并向右移动一屏（派生自 entr:40:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutRightBig',
    type: 'out',
    presetKeys: ['exit:40:3'],
    direction: 'right',
    match: 'approx',
    note: '淡出并向右移动两屏（2000px 量级，派生自 entr:40:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutUp',
    type: 'out',
    presetKeys: ['exit:47:0'],
    direction: 'up',
    match: 'approx',
    note: '淡出并向上移动一屏（派生自 entr:47:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutUpBig',
    type: 'out',
    presetKeys: ['exit:47:1'],
    direction: 'up',
    match: 'approx',
    note: '淡出并向上移动两屏（2000px 量级，派生自 entr:47:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutTopLeft',
    type: 'out',
    presetKeys: ['exit:25:0'],
    direction: 'topLeft',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fadeOutTopLeft」是派生近似：样本同族模板附带 5% 缩放与 90° 旋转，目录描述为纯斜向淡出。',
    note: '斜向左上淡出；附带 5% 缩放与 90° 旋转（派生自 entr:25:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutTopRight',
    type: 'out',
    presetKeys: ['exit:25:1'],
    direction: 'topRight',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fadeOutTopRight」是派生近似：样本同族模板附带 5% 缩放与 90° 旋转，目录描述为纯斜向淡出。',
    note: '斜向右上淡出；附带 5% 缩放与 90° 旋转（派生自 entr:25:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutBottomLeft',
    type: 'out',
    presetKeys: ['exit:25:2'],
    direction: 'bottomLeft',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fadeOutBottomLeft」是派生近似：样本同族模板附带 5% 缩放与 90° 旋转，目录描述为纯斜向淡出。',
    note: '斜向左下淡出；附带 5% 缩放与 90° 旋转（派生自 entr:25:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fadeOutBottomRight',
    type: 'out',
    presetKeys: ['exit:25:3'],
    direction: 'bottomRight',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fadeOutBottomRight」是派生近似：样本同族模板附带 5% 缩放与 90° 旋转，目录描述为纯斜向淡出。',
    note: '斜向右下淡出；附带 5% 缩放与 90° 旋转（派生自 entr:25:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 旋转（rotateOut*）────────────────────────────────────────────
  {
    effect: 'rotateOut',
    type: 'out',
    presetKeys: ['exit:48:0'],
    directionEncoding: 'key',
    match: 'approx',
    note: '原地旋转并淡出；样本模板转 90°，目录描述为 200°（派生自 entr:48:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'rotateOutDownLeft',
    type: 'out',
    presetKeys: ['exit:30:3'],
    direction: 'bottomLeft',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「rotateOutDownLeft」是派生近似：旋转以元素中心为轴，无法按目录描述绕左下角旋转。',
    note: '向左下旋转淡出；旋转以中心为轴，无法绕角点旋转（派生自 entr:30:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'rotateOutDownRight',
    type: 'out',
    presetKeys: ['exit:30:2'],
    direction: 'bottomRight',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「rotateOutDownRight」是派生近似：旋转以元素中心为轴，无法按目录描述绕右下角旋转。',
    note: '向右下旋转淡出；旋转以中心为轴，无法绕角点旋转（派生自 entr:30:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'rotateOutUpLeft',
    type: 'out',
    presetKeys: ['exit:30:1'],
    direction: 'topLeft',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「rotateOutUpLeft」是派生近似：旋转以元素中心为轴，无法按目录描述绕左上角旋转。',
    note: '向左上旋转淡出；旋转以中心为轴，无法绕角点旋转（派生自 entr:30:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'rotateOutUpRight',
    type: 'out',
    presetKeys: ['exit:30:0'],
    direction: 'topRight',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「rotateOutUpRight」是派生近似：旋转以元素中心为轴，无法按目录描述绕右上角旋转。',
    note: '向右上旋转淡出；旋转以中心为轴，无法绕角点旋转（派生自 entr:30:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 缩放（zoomOut*）──────────────────────────────────────────────
  {
    effect: 'zoomOut',
    type: 'out',
    presetKeys: ['exit:41:0'],
    directionEncoding: 'key',
    match: 'approx',
    note: '缩小到 10% 并淡出；目录描述为 30%（派生自 entr:41:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'zoomOutDown',
    type: 'out',
    presetKeys: ['exit:54:3'],
    direction: 'down',
    match: 'approx',
    note: '缩小到 5% 并向下移出（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'zoomOutLeft',
    type: 'out',
    presetKeys: ['exit:54:0'],
    direction: 'left',
    match: 'approx',
    note: '缩小到 5% 并向左移出（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'zoomOutRight',
    type: 'out',
    presetKeys: ['exit:54:1'],
    direction: 'right',
    match: 'approx',
    note: '缩小到 5% 并向右移出（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'zoomOutUp',
    type: 'out',
    presetKeys: ['exit:54:2'],
    direction: 'up',
    match: 'approx',
    note: '缩小到 5% 并向上移出（派生自 entr:54:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 滑出（slideOut*）─────────────────────────────────────────────
  {
    effect: 'slideOutDown',
    type: 'out',
    presetKeys: ['exit:2:0'],
    direction: 'down',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「slideOutDown」是派生近似：位移只有半屏，尚未完全滑出画面；且模板没有淡出节点。',
    note: '下滑退场；位移半屏且无淡出节点（派生自 entr:2:4）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'slideOutLeft',
    type: 'out',
    presetKeys: ['exit:29:0'],
    direction: 'left',
    match: 'approx',
    note: '左滑出画面（带擦除边缘，派生自 entr:29:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'slideOutRight',
    type: 'out',
    presetKeys: ['exit:29:1'],
    direction: 'right',
    match: 'approx',
    note: '右滑出画面（带擦除边缘，派生自 entr:29:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'slideOutUp',
    type: 'out',
    presetKeys: ['exit:38:0'],
    direction: 'up',
    match: 'approx',
    note: '上滑退场；样本同族模板附带 45° 旋转且无淡出节点（派生自 entr:38:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 翻转（flipOut*）──────────────────────────────────────────────
  {
    effect: 'flipOutX',
    type: 'out',
    presetKeys: ['exit:35:0'],
    match: 'approx',
    degraded: true,
    degrade: '退场效果「flipOutX」是派生近似：样本模板是绕中心旋转 720°，无法绕 X 轴翻转 90°。',
    note: '原地旋转 720° 并淡出（派生自 entr:35:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'flipOutY',
    type: 'out',
    presetKeys: ['exit:15:0'],
    match: 'approx',
    degraded: true,
    degrade: '退场效果「flipOutY」是派生近似：样本模板是三维翻滚近似，且没有淡出节点。',
    note: '三维翻滚近似翻转；无淡出节点（派生自 entr:15:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 缩小滑出（backOut*，D-13 组合体）─────────────────────────────
  {
    effect: 'backOutDown',
    type: 'out',
    presetKeys: ['exit:2:0', 'exit:26:0'],
    direction: 'down',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「backOutDown」是派生近似：位移模板只走半屏，弹跳模板退场时另有 0.25 宽漂移。',
    note: '组合体：下滑位移（exit:2:0）+ 弹跳收缩（exit:26:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'backOutLeft',
    type: 'out',
    presetKeys: ['exit:29:0', 'exit:26:0'],
    direction: 'left',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「backOutLeft」是派生近似：位移模板带擦除边缘，弹跳模板退场时另有 0.25 宽漂移。',
    note: '组合体：左滑位移（exit:29:0）+ 弹跳收缩（exit:26:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'backOutRight',
    type: 'out',
    presetKeys: ['exit:29:1', 'exit:26:0'],
    direction: 'right',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「backOutRight」是派生近似：位移模板带擦除边缘，弹跳模板退场时另有 0.25 宽漂移。',
    note: '组合体：右滑位移（exit:29:1）+ 弹跳收缩（exit:26:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'backOutUp',
    type: 'out',
    presetKeys: ['exit:38:0', 'exit:26:0'],
    direction: 'up',
    match: 'approx',
    degraded: true,
    degrade: '退场效果「backOutUp」是派生近似：位移模板附带 45° 旋转，弹跳模板退场时另有 0.25 宽漂移。',
    note: '组合体：上滑位移（exit:38:0）+ 弹跳收缩（exit:26:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 飞出（lightSpeedOut*）────────────────────────────────────────
  {
    effect: 'lightSpeedOutRight',
    type: 'out',
    presetKeys: ['exit:34:0'],
    direction: 'right',
    match: 'approx',
    note: '向右高速飞出（30° 斜切拉伸）；样本同族模板没有淡出节点（派生自 entr:34:0）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'lightSpeedOutLeft',
    type: 'out',
    presetKeys: ['exit:34:1'],
    direction: 'left',
    match: 'approx',
    note: '向左高速飞出（30° 斜切拉伸）；样本同族模板没有淡出节点（派生自 entr:34:0）。',
    source: 'animation-format.md §4.2',
  },
  // ── 擦除 / 盒状 / 轮子（fx*）─────────────────────────────────────
  {
    effect: 'fxWipeOut',
    type: 'out',
    presetKeys: ['exit:22:0'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-wipe-top': { default: '0%' },
      '--ppt-wipe-right': { default: '0%' },
      '--ppt-wipe-bottom': { default: '0%' },
      '--ppt-wipe-left': { default: '0%' },
    },
    defaultFill: 'hold',
    note: '擦除退场；方向按 §5.3 / §6.2 写进 --ppt-wipe-* 参数——和 fxWipeIn 一样，方向只能写在 params 里，不接受 direction shorthand（派生自 entr:22:4）。',
    source: 'animation-format.md §4.2（D-18）',
  },
  {
    effect: 'fxBoxOut',
    type: 'out',
    presetKeys: ['exit:4:0'],
    match: 'exact',
    paramsRules: {
      '--ppt-inset': { min: 0, max: 50, default: '50%' },
    },
    defaultFill: 'hold',
    note: '向内收缩进盒子（派生自 entr:4:16）；起始内缩按 --ppt-inset 调（§6.1），盒状没有方向（§4.2）。',
    source: 'animation-format.md §4.2（D-18）',
  },
  {
    effect: 'fxWheelOut1',
    type: 'out',
    presetKeys: ['exit:21:0'],
    match: 'exact',
    note: '单扇区轮形旋闭（派生自 entr:21:1）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fxWheelOut2',
    type: 'out',
    presetKeys: ['exit:21:1'],
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fxWheelOut2」是派生近似：扇区数 2 由 filter 覆盖，样本只提供 wheel(1)，未经 PowerPoint 校验。',
    note: '双扇区轮形旋闭（filter 覆盖为 wheel(2)，派生自 entr:21:1）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fxWheelOut4',
    type: 'out',
    presetKeys: ['exit:21:2'],
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fxWheelOut4」是派生近似：扇区数 4 由 filter 覆盖，样本只提供 wheel(1)，未经 PowerPoint 校验。',
    note: '四扇区轮形旋闭（filter 覆盖为 wheel(4)，派生自 entr:21:1）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fxWheelOut8',
    type: 'out',
    presetKeys: ['exit:21:3'],
    match: 'approx',
    degraded: true,
    degrade: '退场效果「fxWheelOut8」是派生近似：扇区数 8 由 filter 覆盖，样本只提供 wheel(1)，未经 PowerPoint 校验。',
    note: '八扇区轮形旋闭（filter 覆盖为 wheel(8)，派生自 entr:21:1）。',
    source: 'animation-format.md §4.2',
  },
  // ── 方向变体（计划 02-03 / D-09）──────────────────────────────────
  // 效果名以 animation-format.md 为唯一出处（D-18）。每条 note 都记着
  // 「来源 presetKey + 变换名 + from→to 相对偏移 + 移动向量结论」——
  // 判定依据只能是模板正文里的 #ppt_x / #ppt_y 偏移，不是名字的拼接。
  //
  // 后缀与方向的读法（§9.2 + §5.1）：
  //   水平后缀 Left/Right 记**来源侧**（起点在哪一侧），元素朝相反方向移动；
  //   纵向后缀 Up/Down 记**移动方向**；
  //   角落后缀记来源角（浮现类）或支点角（旋转类）。
  //   条目上的 `direction` 一律是「元素的移动方向」（§5.1）。
  {
    effect: 'bounceInLeft',
    type: 'in',
    presetKeys: ['entr:26:1'],
    direction: 'right',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:26:0（弹跳），x 位移镜像成 #ppt_x-0.25 → #ppt_x：起点在左 0.25，元素整体向右移动 0.25。样本的四条 fmla 弹跳弧线逐字节保留（仍作用于 ppt_y），位移与弧线的叠加是近似，待 Phase 5 的 COM 校验。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'bounceInRight',
    type: 'in',
    presetKeys: ['entr:26:2'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:26:0（弹跳），x 位移镜像成 #ppt_x+0.25 → #ppt_x：起点在右 0.25，元素整体向左移动 0.25；四条 fmla 弧线原样保留。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'bounceInUp',
    type: 'in',
    presetKeys: ['entr:26:3'],
    direction: 'up',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:26:0（弹跳），把纯位移节点改成 y 轴：#ppt_y+0.25 → #ppt_y，起点在下 0.25，元素整体向上移动 0.25；四条 fmla 弧线原样保留（仍作用于 ppt_y），位移与弧线叠加是近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'bounceInDown',
    type: 'in',
    presetKeys: ['entr:26:4'],
    direction: 'down',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:26:0（弹跳），把纯位移节点改成 y 轴：#ppt_y-0.25 → #ppt_y，起点在上 0.25，元素整体向下移动 0.25；四条 fmla 弧线原样保留。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInLeft',
    type: 'in',
    presetKeys: ['entr:40:1'],
    direction: 'right',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0（淡入 + x 位移），几何与样本一致：#ppt_x-.1 → #ppt_x，起点在左，元素整体向右移动 0.1（§9.2 水平后缀记来源侧）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInRight',
    type: 'in',
    presetKeys: ['entr:40:2'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0 的 x 向镜像：#ppt_x+.1 → #ppt_x，起点在右，元素整体向左移动 0.1。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInUp',
    type: 'in',
    presetKeys: ['entr:42:1'],
    direction: 'up',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:42:0（淡入 + y 位移），几何与样本一致：#ppt_y+.1 → #ppt_y，起点在下，元素整体向上移动 0.1（§9.2 纵向后缀记移动方向）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInDown',
    type: 'in',
    presetKeys: ['entr:42:2'],
    direction: 'down',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:42:0 的 y 向镜像：#ppt_y-.1 → #ppt_y，起点在上，元素整体向下移动 0.1。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInTopLeft',
    type: 'in',
    presetKeys: ['entr:40:3'],
    direction: 'bottomRight',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0 + 斜向位移：#ppt_x-.1 → #ppt_x 且 #ppt_y-.1 → #ppt_y，起点在左上角，元素向右下移动（0.1 / 0.1）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInTopRight',
    type: 'in',
    presetKeys: ['entr:40:4'],
    direction: 'bottomLeft',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0 + 斜向位移：#ppt_x+.1 → #ppt_x 且 #ppt_y-.1 → #ppt_y，起点在右上角，元素向左下移动（0.1 / 0.1）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInBottomLeft',
    type: 'in',
    presetKeys: ['entr:40:5'],
    direction: 'topRight',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0 + 斜向位移：#ppt_x-.1 → #ppt_x 且 #ppt_y+.1 → #ppt_y，起点在左下角，元素向右上移动（0.1 / 0.1）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInBottomRight',
    type: 'in',
    presetKeys: ['entr:40:6'],
    direction: 'topLeft',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:40:0 + 斜向位移：#ppt_x+.1 → #ppt_x 且 #ppt_y+.1 → #ppt_y，起点在右下角，元素向左上移动（0.1 / 0.1）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInLeftBig',
    type: 'in',
    presetKeys: ['entr:40:7'],
    direction: 'right',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:40:0 的长距版：#ppt_x-2 → #ppt_x，起点在左两倍版心宽，元素整体向右移动。文档 §4.1 写的是固定 2000px，库里改用样本自己的相对写法（#ppt_x-2），是对它的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInRightBig',
    type: 'in',
    presetKeys: ['entr:40:8'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:40:0 的长距镜像：#ppt_x+2 → #ppt_x，起点在右两倍版心宽，元素整体向左移动；对文档固定 2000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInUpBig',
    type: 'in',
    presetKeys: ['entr:42:3'],
    direction: 'up',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:42:0 的长距版：#ppt_y+2 → #ppt_y，起点在下两倍版心高，元素整体向上移动；对文档固定 2000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fadeInDownBig',
    type: 'in',
    presetKeys: ['entr:42:4'],
    direction: 'down',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:42:0 的长距镜像：#ppt_y-2 → #ppt_y，起点在上两倍版心高，元素整体向下移动；对文档固定 2000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'rotateInDownLeft',
    type: 'in',
    presetKeys: ['entr:30:1'],
    direction: 'bottomLeft',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:30:0（旋转 + 淡入），旋转改成 -45°；位移段 #ppt_x+0.4 → #ppt_x-0.05、#ppt_y-0.4 → #ppt_y+0.1，回正段接回 #ppt_x / #ppt_y，净位移向左下 0.4。二维旋转表达不了「支点在左下角」，用指向该角的位移近似（§9.4 上角另有项目自有约定）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'rotateInDownRight',
    type: 'in',
    presetKeys: ['entr:30:2'],
    direction: 'bottomRight',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:30:0，旋转 45°；位移段 #ppt_x-0.4 → #ppt_x+0.05、#ppt_y-0.4 → #ppt_y+0.1，净位移向右下 0.4；支点角用位移近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'rotateInUpLeft',
    type: 'in',
    presetKeys: ['entr:30:3'],
    direction: 'topLeft',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:30:0，旋转 45°；位移段 #ppt_x+0.4 → #ppt_x-0.05、#ppt_y+0.4 → #ppt_y-0.1，净位移向左上 0.4；支点角用位移近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'rotateInUpRight',
    type: 'in',
    presetKeys: ['entr:30:4'],
    direction: 'topRight',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:30:0，旋转 -45°；位移段 #ppt_x-0.4 → #ppt_x+0.05、#ppt_y+0.4 → #ppt_y-0.1，净位移向右上 0.4；支点角用位移近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'zoomInLeft',
    type: 'in',
    presetKeys: ['entr:54:1'],
    direction: 'right',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:54:0（缩放 + 淡入）：ppt_w 关键帧改成 #ppt_w → #ppt_w*0.1 → #ppt_w（先缩到 10%、再放大回原位），x 位移 #ppt_x-.2 → #ppt_x，元素整体向右移动 0.2。文档 §4.1 写的是 1000px，库里用相对写法近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'zoomInRight',
    type: 'in',
    presetKeys: ['entr:54:2'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:54:0：ppt_w 关键帧 #ppt_w → #ppt_w*0.1 → #ppt_w，x 位移 #ppt_x+.2 → #ppt_x，元素整体向左移动 0.2；对文档 1000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'zoomInUp',
    type: 'in',
    presetKeys: ['entr:54:3'],
    direction: 'up',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:54:0：ppt_w 关键帧 #ppt_w → #ppt_w*0.1 → #ppt_w，y 位移 #ppt_y+.2 → #ppt_y，元素整体向上移动 0.2；对文档 1000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'zoomInDown',
    type: 'in',
    presetKeys: ['entr:54:4'],
    direction: 'down',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:54:0：ppt_w 关键帧 #ppt_w → #ppt_w*0.1 → #ppt_w，y 位移 #ppt_y-.2 → #ppt_y，元素整体向下移动 0.2；对文档 1000px 的相对化近似。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'slideInLeft',
    type: 'in',
    presetKeys: ['entr:2:5'],
    direction: 'right',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:2:4（纯位移、不改透明度）：x 位移 -1-#ppt_w/2 → #ppt_x，起点在左一屏宽，元素整体向右移动；y 分量置为不动。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'slideInRight',
    type: 'in',
    presetKeys: ['entr:2:6'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:2:4：x 位移 1+#ppt_w/2 → #ppt_x，起点在右一屏宽，元素整体向左移动；y 分量置为不动。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'slideInDown',
    type: 'in',
    presetKeys: ['entr:2:7'],
    direction: 'down',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:2:4 的 y 向镜像：y 位移 -1-#ppt_h/2 → #ppt_y，起点在上方一屏高，元素整体向下移动；x 分量置为不动。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'flipInX',
    type: 'in',
    presetKeys: ['entr:30:5'],
    match: 'approx',
    degraded: true,
    degrade:
      '入场效果「flipInX」是降级近似：库内不生成 p:scene3d / p:sp3d，无法表达绕 X 轴的真实 3D 翻转，用「旋转 -90° + 纵向压扁到 2%」近似。',
    note: '手写件 entr:30:5 —— 旋转 -90° 回正 + ppt_h 压到 2% 再复原（§4.1「翻转」：绕 X 轴翻转 90°、400px 透视）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'flipInY',
    type: 'in',
    presetKeys: ['entr:30:6'],
    match: 'approx',
    degraded: true,
    degrade:
      '入场效果「flipInY」是降级近似：库内不生成 p:scene3d / p:sp3d，无法表达绕 Y 轴的真实 3D 翻转，用「旋转 90° + 横向压扁到 2%」近似。',
    note: '手写件 entr:30:6 —— 旋转 90° 回正 + ppt_w 压到 2% 再复原（§4.1「翻转」：绕 Y 轴翻转 90°、400px 透视）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'lightSpeedInRight',
    type: 'in',
    presetKeys: ['entr:34:1'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'exact',
    note: '来源 entr:34:0（斜切飞入）的 x 向镜像：位移 from="(#ppt_w/2)" to="(#ppt_x)"，起点在右半版心，元素整体向左移动；斜切方向随之取反（xshear to="1.0"）。',
    source: 'animation-format.md §4.1',
  },
  // ── fx 家族（计划 02-03 / D-20）────────────────────────────────────
  // fx 家族没有方向 key：方向只能进 params（§9.4），所以这些条目一律
  // directionEncoding: 'params'，角度与方向都不另开模板。
  {
    effect: 'fxBlindsV',
    type: 'in',
    presetKeys: ['entr:3:11'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-slat': { min: 4, max: 64, default: '16px' },
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:3:10：滤镜串 blinds(horizontal) → blinds(vertical)；百叶宽度按 --ppt-slat 调（§6.1），揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxRandomBarsV',
    type: 'in',
    presetKeys: ['entr:14:11'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-bar-1': { min: 4, max: 48, default: '13px' },
      '--ppt-bar-2': { default: '17px' },
      '--ppt-bar-3': { default: '19px' },
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:14:10：滤镜串 randombar(horizontal) → randombar(vertical)；条宽按 --ppt-bar-1..3 调（§6.1），揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxCheckerboardDown',
    type: 'in',
    presetKeys: ['entr:5:11'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:5:10：滤镜串 checkerboard(across) → checkerboard(down)；揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxWheelIn2',
    type: 'in',
    presetKeys: ['entr:21:2'],
    match: 'exact',
    note: '来源 entr:21:1：滤镜串 wheel(1) → wheel(2)；扇区数写在滤镜里，不另开模板。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxWheelIn4',
    type: 'in',
    presetKeys: ['entr:21:3'],
    match: 'exact',
    note: '来源 entr:21:1：滤镜串 wheel(1) → wheel(4)；扇区数写在滤镜里，不另开模板。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxWheelIn8',
    type: 'in',
    presetKeys: ['entr:21:4'],
    match: 'exact',
    note: '来源 entr:21:1：滤镜串 wheel(1) → wheel(8)；扇区数写在滤镜里，不另开模板。',
    source: 'animation-format.md §4.1',
  },
  {
    effect: 'fxPeek',
    type: 'in',
    presetKeys: ['entr:60:0'],
    directionEncoding: 'params',
    match: 'approx',
    paramsRules: {
      '--ppt-peek': { min: 50, max: 200, default: '112.5%' },
      '--ppt-peek-x': { default: '0%' },
      '--ppt-peek-y': { default: '0%' },
      // 方向变量（§6.2）：裁剪窗口的四个边，单独用方向 shorthand 时由
      // DIRECTION_LANDINGS 一起写进来。
      '--ppt-peek-top': { default: '0%' },
      '--ppt-peek-right': { default: '0%' },
      '--ppt-peek-bottom': { default: '0%' },
      '--ppt-peek-left': { default: '0%' },
    },
    note: '手写件 entr:60:0 —— §4.1「窥视」：从一侧平移切入的同时裁剪窗口逐步打开。库内没有裁剪原语，用「ppt_x 位移 #ppt_x-0.4 → #ppt_x + 横向缩放 50% → 100%」近似；方向与窗口比例按 --ppt-peek / --ppt-peek-* 调（§5.3、§6.1）。',
    source: 'animation-format.md §4.1',
  },
  // ── 强调（计划 02-03 / §4.3）──────────────────────────────────────
  // 强调不改位置：这些条目不带 direction（§9.4）。
  {
    effect: 'shakeX',
    type: 'attention',
    presetKeys: ['emph:32:1'],
    match: 'approx',
    note: '手写件 emph:32:1 —— §4.3「晃动」：元素沿水平方向左右快速抖动 5 次（±10px）。模板用 ppt_x 的 11 点关键帧表（±1% 版心宽）实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'shakeY',
    type: 'attention',
    presetKeys: ['emph:32:2'],
    match: 'approx',
    note: '手写件 emph:32:2 —— §4.3「晃动」：元素沿垂直方向上下快速抖动 5 次（±10px）。模板用 ppt_y 的 11 点关键帧表（±1% 版心宽）实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'jello',
    type: 'attention',
    presetKeys: ['emph:36:1'],
    match: 'approx',
    note: '手写件 emph:36:1 —— §4.3「晃动」：左右与上下的斜切形变、幅度逐渐衰减。模板用 ppt_w 85% / ppt_h 115% 的非对称缩放 + 轻微旋转实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'rubberBand',
    type: 'attention',
    presetKeys: ['emph:14:1'],
    match: 'approx',
    note: '手写件 emph:14:1 —— §4.3「其他」：横向拉伸 125%、纵向压扁 75%，再交替回弹。模板用四段 animScale（125%/75% ↔ 75%/125%）实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'bounce',
    type: 'attention',
    presetKeys: ['emph:6:1'],
    match: 'approx',
    note: '手写件 emph:6:1 —— §4.3「其他」：原地上下弹跳两次（腾空纵向拉长、落地纵向压扁）。模板用 animScale + ppt_y 位移实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'flash',
    type: 'attention',
    presetKeys: ['emph:10:1'],
    match: 'approx',
    note: '手写件 emph:10:1 —— §4.3「其他」：透明度在 0 与 1 之间快速切换两次，位置与大小不变。模板照 emph:10:0 的离散写法（calcmode="discrete" 的 style.opacity 关键帧表）。',
    source: 'animation-format.md §4.3',
  },
  {
    effect: 'heartBeat',
    type: 'attention',
    presetKeys: ['emph:6:2'],
    match: 'approx',
    note: '手写件 emph:6:2 —— §4.3「其他」：快速放大到 130% 两次再恢复。模板用两条 ppt_w 关键帧表（#ppt_w → #ppt_w*1.3 → #ppt_w）实现，不改位置。',
    source: 'animation-format.md §4.3',
  },
  // ── 路径（计划 02-03 / D-04）──────────────────────────────────────
  {
    effect: 'fxMotionPathLine',
    type: 'path',
    presetKeys: ['path:52:0'],
    directionEncoding: 'params',
    match: 'approx',
    paramsRules: {
      '--ppt-motion-distance': { min: 5, max: 90, default: '25%' },
      '--ppt-motion-distance-y': { min: 5, max: 90, default: '25%' },
      '--ppt-motion-x': { default: '0' },
      '--ppt-motion-y': { default: '0' },
    },
    note: '来源 entr:52:0 的 p:animMotion 骨架（origin="layout" pathEditMode="relative"），路径载荷逐字节保留；样本里的路径是曲线，文档 §4.4 描述的是直线轨迹，距离与方向按 --ppt-motion-distance / --ppt-motion-distance-y / --ppt-motion-x / --ppt-motion-y 调（§4.4、§6.1）。',
    source: 'animation-format.md §4.4',
  },
  // ── 02-04 补齐：in 基础件 / fx 家族 / 组合体（D-18）──────────────────
  // 这 25 条的目标是把 §4 的 117 个效果名全部落进映射表。每条的 note 都写着
  // 「来源 presetKey + 依据章节 + 近似点」，`source` 一律指向 animation-format.md
  // （D-18：效果名与视觉描述以该文档为唯一出处）。
  {
    effect: 'bounceIn',
    type: 'in',
    presetKeys: ['entr:26:0'],
    directionEncoding: 'key',
    match: 'exact',
    note: '§4.1「弹跳」基础件：原地弹跳浮现，样本自带四条 fmla 弹跳弧线。四个方向按 §5.3 走独立 key（bounceInLeft/Right/Up/Down）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'rotateIn',
    type: 'in',
    presetKeys: ['entr:30:0'],
    directionEncoding: 'key',
    match: 'exact',
    note: '§4.1「旋转」基础件：绕元素中心旋转浮现。四个角落方向按 §5.3 走独立 key（rotateInDownLeft / DownRight / UpLeft / UpRight），后缀记支点角（§9.2）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'zoomIn',
    type: 'in',
    presetKeys: ['entr:54:0'],
    directionEncoding: 'key',
    match: 'exact',
    note: '§4.1「缩放」基础件：从 0 放大浮现。四个方向按 §5.3 走独立 key（zoomInLeft/Right/Up/Down）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'slideInUp',
    type: 'in',
    presetKeys: ['entr:2:4'],
    direction: 'up',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:2:7（滑入，y 位移 #ppt_y+1 → #ppt_y 的镜像版）：起点在下，元素整体向上滑入（§9.2 纵向后缀记移动方向）。与目录 §4.1「滑入」的位移量一致，几何近似待 Phase 5 校验。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'lightSpeedInLeft',
    type: 'in',
    presetKeys: ['entr:34:0'],
    direction: 'left',
    directionEncoding: 'key',
    match: 'approx',
    note: '来源 entr:34:0（飞入，30° 斜切拉伸 + 高速位移）：这是 entr:34:1 的 x 向镜像版，起点在右，元素整体向左飞入；同族样本没有淡入节点，与 map 描述的「加速飞入」是近似。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxAppear',
    type: 'in',
    presetKeys: ['entr:1:0'],
    match: 'exact',
    note: '§4.1「出现」：样本 entr:1:0 只切 visibility，没有位移/缩放/透明度关键帧。D-23 把它的默认时长锁在 100 ms（其余 fx* 是 700 ms，animate.css 风格是 1000 ms）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxWipeIn',
    type: 'in',
    presetKeys: ['entr:22:4'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-wipe-top': { default: '0%' },
      '--ppt-wipe-right': { default: '0%' },
      '--ppt-wipe-bottom': { default: '0%' },
      '--ppt-wipe-left': { default: '0%' },
    },
    note: '§4.1「擦除」：样本 entr:22:4 的 clipPath 边缘按 --ppt-wipe-* 调。方向只能写进 params（§5.2 写法 B），不接受 direction shorthand —— 这条效果没有独立的方向 key。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxBlindsH',
    type: 'in',
    presetKeys: ['entr:3:10'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-slat': { min: 4, max: 64, default: '16px' },
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:3:11（百叶窗）的 horizontal 版：滤镜串 blinds(vertical) → blinds(horizontal)。叶片宽度按 --ppt-slat 调（§6.1），揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxRandomBarsH',
    type: 'in',
    presetKeys: ['entr:14:10'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-bar-1': { min: 4, max: 48, default: '13px' },
      '--ppt-bar-2': { min: 4, max: 48, default: '17px' },
      '--ppt-bar-3': { min: 4, max: 48, default: '19px' },
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:14:11（随机线条）的 horizontal 版：滤镜串 randombar(vertical) → randombar(horizontal)。条带粗细按 --ppt-bar-1..3 调（§6.1），揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxSplit',
    type: 'in',
    presetKeys: ['entr:16:21'],
    match: 'exact',
    note: '§4.1「劈裂」：样本 entr:16:21 的劈裂滤镜串，中心向两侧揭开。没有方向（§4.1 方向列为「—」）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxBoxIn',
    type: 'in',
    presetKeys: ['entr:4:16'],
    match: 'exact',
    paramsRules: {
      '--ppt-inset': { min: 0, max: 50, default: '50%' },
    },
    note: '§4.1「盒状」：样本 entr:4:16 用 inset 裁剪由外向内展开。起始内缩按 --ppt-inset 调（§6.1），盒状没有方向（§4.1 方向列为「—」）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxCheckerboardAcross',
    type: 'in',
    presetKeys: ['entr:5:10'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-reveal-pos': { default: '0% 0%' },
    },
    note: '来源 entr:5:11（棋盘）的 across 版：滤镜串 checkerboard(down) → checkerboard(across)；揭开位置按 --ppt-reveal-pos 调（§5.3）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxDissolve',
    type: 'in',
    presetKeys: ['entr:9:0'],
    match: 'exact',
    paramsRules: {
      '--ppt-dissolve-levels': { min: 2, max: 40, default: '20' },
    },
    note: '§4.1「溶解」：样本 entr:9:0 的离散档位溶解。档数按 --ppt-dissolve-levels 调（§6.1）；D-23 把它的缓动锁死，不开放 easing 覆盖。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxWheelIn1',
    type: 'in',
    presetKeys: ['entr:21:1'],
    match: 'exact',
    note: '§4.1「轮子」：样本 entr:21:1 单扇区旋入；扇区数写在滤镜里，不另开模板（同族 2/4/8 已各占一条）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxStretch',
    type: 'in',
    presetKeys: ['entr:17:10'],
    match: 'approx',
    paramsRules: {
      '--ppt-scale': { min: 0.1, max: 3, default: '1' },
    },
    note: '来源 entr:17:10（伸展）：模板用 ppt_w 的宽度关键帧展开，目录 §4.1 描述的是 scaleX 从 0 拉伸，两者是同轴近似。拉伸倍数按 --ppt-scale 调（§6.1）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'fxStrips',
    type: 'in',
    presetKeys: ['entr:18:12'],
    directionEncoding: 'params',
    match: 'exact',
    paramsRules: {
      '--ppt-strip': { min: 4, max: 64, default: '24px' },
      '--ppt-strip-angle': { default: '135deg' },
    },
    note: '§4.1「阶梯」：样本 entr:18:12 的斜向条带。条带宽度按 --ppt-strip 调（§6.1），四个角落方向按 --ppt-strip-angle 调（§5.3：左下 135°、右下 45°、左上 225°、右上 315°）。',
    source: 'animation-format.md §4.1（D-18）',
  },
  // ── 02-04 补齐：放大滑入组合体（backIn*，D-13）─────────────────────
  {
    effect: 'backInDown',
    type: 'in',
    presetKeys: ['entr:2:7', 'entr:54:0'],
    direction: 'down',
    match: 'approx',
    degraded: true,
    degrade: '入场效果「backInDown」是组合近似：位移模板只走一屏，缩放模板是纯中心放大，同时播放才是「放大滑入」。',
    note: '组合体：下滑进入（entr:2:7）+ 放大（entr:54:0），对应 §4.1「放大滑入」；两张模板同时播放是 Phase 3 组装的职责。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'backInLeft',
    type: 'in',
    presetKeys: ['entr:2:5', 'entr:54:0'],
    direction: 'right',
    match: 'approx',
    degraded: true,
    degrade: '入场效果「backInLeft」是组合近似：位移模板只走一屏，缩放模板是纯中心放大，同时播放才是「放大滑入」。',
    note: '组合体：左滑进入（entr:2:5，起点在左、整体向右）+ 放大（entr:54:0），对应 §4.1「放大滑入」。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'backInRight',
    type: 'in',
    presetKeys: ['entr:2:6', 'entr:54:0'],
    direction: 'left',
    match: 'approx',
    degraded: true,
    degrade: '入场效果「backInRight」是组合近似：位移模板只走一屏，缩放模板是纯中心放大，同时播放才是「放大滑入」。',
    note: '组合体：右滑进入（entr:2:6，起点在右、整体向左）+ 放大（entr:54:0），对应 §4.1「放大滑入」。',
    source: 'animation-format.md §4.1（D-18）',
  },
  {
    effect: 'backInUp',
    type: 'in',
    presetKeys: ['entr:2:4', 'entr:54:0'],
    direction: 'up',
    match: 'approx',
    degraded: true,
    degrade: '入场效果「backInUp」是组合近似：位移模板只走一屏，缩放模板是纯中心放大，同时播放才是「放大滑入」。',
    note: '组合体：上滑进入（entr:2:4，起点在下、整体向上）+ 放大（entr:54:0），对应 §4.1「放大滑入」。',
    source: 'animation-format.md §4.1（D-18）',
  },
  // ── 02-04 补齐：强调补 5 条（§4.3 / §7.2）────────────────────────
  // 强调类不改位置（§9.4），所以都不带 direction。
  {
    effect: 'headShake',
    type: 'attention',
    presetKeys: ['emph:34:0'],
    match: 'approx',
    degraded: true,
    degrade: '强调效果「headShake」是派生近似：模板是「上抛 + 小幅旋转」的复合抖动，目录 §4.3 描述的是「左右小幅平移 + 绕 Y 轴转头」，转头的三维成分无法用 animRot 表达。',
    note: '来源 emph:34:0（派生自 entr:34:0 的旋转骨架）：8 段 animRot + 一段向上 animMotion，幅度按 ±15°。§7.2 建议的「抖动」三选一之一。',
    alternates: [
      {
        presetKey: 'emph:32:1',
        degrade: false,
        note: 'shakeX：纯水平抖动。',
      },
    ],
    source: 'animation-format.md §4.3（D-18）',
  },
  {
    effect: 'swing',
    type: 'attention',
    presetKeys: ['emph:32:0'],
    match: 'approx',
    degraded: true,
    degrade: '强调效果「swing」是派生近似：模板是 10 段绕中心的 animRot（±10°）钟摆，目录 §4.3 的「钟摆绕中心」还带支点位移，支点固定在元素中心时幅度略小。',
    note: '来源 emph:32:0：10 段 animRot 钟摆。§7.2 建议的「摆动」二选一之一。',
    alternates: [
      {
        presetKey: 'emph:36:0',
        degrade: true,
        note: 'wobble：摆动 + 轻微旋转。',
      },
    ],
    source: 'animation-format.md §4.3（D-18）',
  },
  {
    effect: 'wobble',
    type: 'attention',
    presetKeys: ['emph:36:0'],
    match: 'approx',
    degraded: true,
    degrade: '强调效果「wobble」是派生近似：模板用 animRot + animScale 的复合摆动近似「左右摆动 + 轻微旋转」，位移轴与目录描述不完全一致。',
    note: '来源 emph:36:0：animRot + animScale 复合摆动（派生自 entr:36:0 的旋转骨架）。§7.2 建议的「摆动 / 橡皮筋」候选。',
    alternates: [
      {
        presetKey: 'emph:14:1',
        degrade: true,
        note: 'rubberBand：四段缩放回弹，更接近弹性形变。',
      },
    ],
    source: 'animation-format.md §4.3（D-18）',
  },
  {
    effect: 'tada',
    type: 'attention',
    presetKeys: ['emph:6:0', 'emph:32:0'],
    match: 'approx',
    degraded: true,
    degrade: '强调效果「tada」是组合近似：放大模板（emph:6:0）与钟摆模板（emph:32:0）同时播放，才凑出目录 §4.3 的「90%→110% + 轻微旋转」。',
    note: '组合体：放大到 150% 再回弹（emph:6:0）+ 10 段钟摆（emph:32:0）。§7.2 建议的「惊讶」候选。',
    source: 'animation-format.md §4.3（D-18）',
  },
  {
    effect: 'pulse',
    type: 'attention',
    presetKeys: ['emph:26:0'],
    match: 'approx',
    degraded: true,
    degrade: '强调效果「pulse」是派生近似：模板是「淡出 + 放大到 105% 再自动回退」，目录 §4.3 描述的是一次 105% 脉动、不改透明度，透明度变化是模板自带的。',
    note: '来源 emph:26:0：fade + scale 105% autoRev。§7.2 建议的「脉冲」候选。',
    source: 'animation-format.md §4.3（D-18）',
  },
];

/**
 * D-20 的参数清单（文档 §6 的逐条转录）。
 *
 * 这张表是全局唯一来源：`REGISTRY_SEED` 里的条目只需要写它特有的键，登记时
 * 由 `Object.assign` 把默认值、范围、步长补齐。方向和参数两条编码共用同一份键集，
 * 因此「键必须在清单里」这一条可以只在这里维护。
 */
const D20_PARAMS_RULES: Record<
  string,
  Record<string, { min?: number; max?: number; step?: number; unit?: string; default: string }>
> = {
  fxBlindsH: {
    '--ppt-slat': { min: 4, max: 64, step: 1, unit: 'px', default: '16px' },
    '--ppt-reveal-pos': { default: '0% 0%' },
  },
  fxBlindsV: {
    '--ppt-slat': { min: 4, max: 64, step: 1, unit: 'px', default: '16px' },
    '--ppt-reveal-pos': { default: '0% 0%' },
  },
  fxRandomBarsH: {
    '--ppt-bar-1': { min: 4, max: 48, step: 1, unit: 'px', default: '13px' },
    '--ppt-bar-2': { min: 4, max: 48, step: 1, unit: 'px', default: '17px' },
    '--ppt-bar-3': { min: 4, max: 48, step: 1, unit: 'px', default: '19px' },
    '--ppt-reveal-pos': { default: '0% 0%' },
  },
  fxRandomBarsV: {
    '--ppt-bar-1': { min: 4, max: 48, step: 1, unit: 'px', default: '13px' },
    '--ppt-bar-2': { min: 4, max: 48, step: 1, unit: 'px', default: '17px' },
    '--ppt-bar-3': { min: 4, max: 48, step: 1, unit: 'px', default: '19px' },
    '--ppt-reveal-pos': { default: '0% 0%' },
  },
  fxBoxIn: { '--ppt-inset': { min: 0, max: 50, step: 1, unit: '%', default: '50%' } },
  fxBoxOut: { '--ppt-inset': { min: 0, max: 50, step: 1, unit: '%', default: '50%' } },
  fxStretch: { '--ppt-scale': { min: 0.1, max: 3, step: 0.1, unit: 'x', default: '1' } },
  fxPeek: {
    '--ppt-peek': { min: 50, max: 200, step: 1, unit: '%', default: '112.5%' },
    '--ppt-peek-x': { default: '0%' },
    '--ppt-peek-y': { default: '0%' },
    '--ppt-peek-top': { default: '0%' },
    '--ppt-peek-right': { default: '0%' },
    '--ppt-peek-bottom': { default: '0%' },
    '--ppt-peek-left': { default: '0%' },
  },
  fxStrips: {
    '--ppt-strip': { min: 4, max: 64, step: 1, unit: 'px', default: '24px' },
    '--ppt-strip-angle': { default: '0deg' },
  },
  fxDissolve: { '--ppt-dissolve-levels': { min: 2, max: 40, step: 1, default: '20' } },
  fxWipeIn: {
    '--ppt-wipe-top': { default: '0%' },
    '--ppt-wipe-right': { default: '0%' },
    '--ppt-wipe-bottom': { default: '0%' },
    '--ppt-wipe-left': { default: '0%' },
  },
  fxWipeOut: {
    '--ppt-wipe-top': { default: '0%' },
    '--ppt-wipe-right': { default: '0%' },
    '--ppt-wipe-bottom': { default: '0%' },
    '--ppt-wipe-left': { default: '0%' },
  },
  fxMotionPathLine: {
    '--ppt-motion-distance': { min: 5, max: 90, step: 1, unit: '%', default: '25%' },
    '--ppt-motion-distance-y': { min: 5, max: 90, step: 1, unit: '%', default: '25%' },
    '--ppt-motion-x': { default: '0px' },
    '--ppt-motion-y': { default: '0px' },
  },
};

/**
 * 效果名 ⇒ 映射条目的注册表。
 *
 * 用 `Object.create(null)` 建：普通对象字面量的原型链上挂着
 * `constructor` / `toString` 等继承属性，它们不该被当成合法效果名命中。
 * 查表统一走 `Object.prototype.hasOwnProperty.call()`（见 `getRegistryEntry()`），
 * 并在查表之前先把 `__proto__` / `constructor` / `prototype` 直接拒绝。
 */
export const ANIMATION_REGISTRY: Record<string, EffectMapping> = Object.create(null);

for (const entry of REGISTRY_SEED) {
  // D-12 的完整形态要求每条都显式带 `directionEncoding` 与 `defaultFill`。
  // 绝大多数行手工写全；没有方向的条目统一落到 `none`，结束填充统一 `hold`
  // （D-23：退场/路径终态保持；入场与强调同样保持终态，不写 remove）。
  if (!entry.directionEncoding) {
    entry.directionEncoding = 'none';
  }
  if (!entry.defaultFill) {
    entry.defaultFill = 'hold';
  }
  // D-23 的默认时长：animate.css 家族 1000 ms，fx* 700 ms，fxAppear 单独 100 ms。
  if (!entry.defaultDuration) {
    entry.defaultDuration = entry.effect === 'fxAppear' ? 100 : entry.effect.indexOf('fx') === 0 ? 700 : 1000;
  }
  // D-20 的参数表是全局唯一来源：条目里按需补写最少数量的键，其余（含方向参数）
  // 一律从这张表补齐，避免每行手抄一遍范围与默认值。
  const d20Rules = D20_PARAMS_RULES[entry.effect];
  if (d20Rules) {
    entry.paramsRules = Object.assign({}, d20Rules, entry.paramsRules);
  }
  ANIMATION_REGISTRY[entry.effect] = entry;
}

/** 分类模板表 —— `getTemplateByPresetKey()` 在这里合并查表。 */
const TEMPLATE_TABLES: Record<string, Record<string, AnimationTemplate>> = {
  entr: entranceTemplates,
  emph: emphasisTemplates,
  exit: exitTemplates,
  path: pathTemplates,
};

/** 会被显式拒绝的效果名：它们能顺着原型链伪装成注册表里的条目。 */
const FORBIDDEN_EFFECT_NAMES = ['__proto__', 'constructor', 'prototype'];

/** 合法的方向取值。 */
const VALID_DIRECTIONS: AnimationDirection[] = [
  'up',
  'down',
  'left',
  'right',
  'topLeft',
  'topRight',
  'bottomLeft',
  'bottomRight',
];

/**
 * 方向参数的键（写法 B）。
 *
 * 这些键只承载方向，不承载幅度；出现它们就说明调用方在走「参数表达方向」的
 * 编码，不能再同时给 `direction` key（文档 §5.2：两种写法只能选一种）。
 */
const DIRECTION_PARAM_KEYS = [
  '--ppt-wipe-top',
  '--ppt-wipe-right',
  '--ppt-wipe-bottom',
  '--ppt-wipe-left',
  '--ppt-peek-x',
  '--ppt-peek-y',
  '--ppt-peek-top',
  '--ppt-peek-right',
  '--ppt-peek-bottom',
  '--ppt-peek-left',
  '--ppt-reveal-pos',
  '--ppt-strip-angle',
  '--ppt-motion-x',
  '--ppt-motion-y',
];

/**
 * 只接受参数编码、不接受方向 key 的效果（文档 §5.2 写法 B 的强制项）。
 *
 * `fxWipeIn` / `fxWipeOut` 的方向只能靠四个 `--ppt-wipe-*` 变量表达；
 * 传 `direction` key 会被拒绝并提示改用参数。
 */
const DIRECTION_KEY_FORBIDDEN = ['fxWipeIn', 'fxWipeOut'];

/** 一条方向落地：要么落到另一个效果名（写法 A），要么落到一组参数（写法 B）。 */
interface DirectionLanding {
  effect?: string;
  params?: Record<string, string>;
}

/** 文档 §5.3 的方向落地表（逐条转录，D-10 / D-18）。 */
const DIRECTION_LANDINGS: Record<string, Partial<Record<AnimationDirection, DirectionLanding>>> = {
  // 写法 A：方向 key ⇒ 另一个效果名。方向取值是「元素移动方向」，
  // 入场名带的是「来源侧」，所以向右入场对应 fadeInLeft（文档 §9.2/§9.3）。
  fadeIn: keyLandings({ right: 'fadeInLeft', left: 'fadeInRight', up: 'fadeInUp', down: 'fadeInDown' }),
  fadeOut: keyLandings({ right: 'fadeOutRight', left: 'fadeOutLeft', up: 'fadeOutUp', down: 'fadeOutDown' }),
  zoomIn: keyLandings({ right: 'zoomInLeft', left: 'zoomInRight', up: 'zoomInUp', down: 'zoomInDown' }),
  zoomOut: keyLandings({ right: 'zoomOutRight', left: 'zoomOutLeft', up: 'zoomOutUp', down: 'zoomOutDown' }),
  bounceIn: keyLandings({ right: 'bounceInLeft', left: 'bounceInRight', up: 'bounceInUp', down: 'bounceInDown' }),
  bounceOut: keyLandings({ right: 'bounceOutRight', left: 'bounceOutLeft', up: 'bounceOutUp', down: 'bounceOutDown' }),
  rotateIn: keyLandings({
    bottomLeft: 'rotateInDownLeft',
    bottomRight: 'rotateInDownRight',
    topLeft: 'rotateInUpLeft',
    topRight: 'rotateInUpRight',
  }),
  rotateOut: keyLandings({
    bottomLeft: 'rotateOutDownLeft',
    bottomRight: 'rotateOutDownRight',
    topLeft: 'rotateOutUpLeft',
    topRight: 'rotateOutUpRight',
  }),

  // 写法 B：方向 ⇒ 一组参数。参数键必须落在 D-20 的清单里。
  fxWipeIn: {
    right: { params: wipeParams('right') },
    left: { params: wipeParams('left') },
    up: { params: wipeParams('up') },
    down: { params: wipeParams('down') },
  },
  fxWipeOut: {
    right: { params: wipeParams('right') },
    left: { params: wipeParams('left') },
    up: { params: wipeParams('up') },
    down: { params: wipeParams('down') },
  },
  fxPeek: {
    right: { params: peekParams('right') },
    left: { params: peekParams('left') },
    up: { params: peekParams('up') },
    down: { params: peekParams('down') },
  },
  fxBlindsH: {
    down: { params: { '--ppt-reveal-pos': '0% 0%' } },
    up: { params: { '--ppt-reveal-pos': '0% 100%' } },
  },
  fxBlindsV: {
    right: { params: { '--ppt-reveal-pos': '0% 0%' } },
    left: { params: { '--ppt-reveal-pos': '100% 0%' } },
  },
  fxRandomBarsH: {
    down: { params: { '--ppt-reveal-pos': '0% 0%' } },
    up: { params: { '--ppt-reveal-pos': '0% 100%' } },
  },
  fxRandomBarsV: {
    right: { params: { '--ppt-reveal-pos': '0% 0%' } },
    left: { params: { '--ppt-reveal-pos': '100% 0%' } },
  },
  fxCheckerboardAcross: {
    right: { params: { '--ppt-reveal-pos': '0% 0%' } },
    left: { params: { '--ppt-reveal-pos': '100% 0%' } },
  },
  fxCheckerboardDown: {
    down: { params: { '--ppt-reveal-pos': '0% 0%' } },
    up: { params: { '--ppt-reveal-pos': '0% 100%' } },
  },
  fxStrips: {
    bottomLeft: { params: { '--ppt-strip-angle': '135deg' } },
    bottomRight: { params: { '--ppt-strip-angle': '45deg' } },
    topLeft: { params: { '--ppt-strip-angle': '225deg' } },
    topRight: { params: { '--ppt-strip-angle': '315deg' } },
  },
  fxMotionPathLine: {
    right: { params: { '--ppt-motion-x': 'var(--ppt-motion-distance)', '--ppt-motion-y': '0px' } },
    left: { params: { '--ppt-motion-x': 'calc(var(--ppt-motion-distance) * -1)', '--ppt-motion-y': '0px' } },
    down: { params: { '--ppt-motion-x': '0px', '--ppt-motion-y': 'var(--ppt-motion-distance-y)' } },
    up: { params: { '--ppt-motion-x': '0px', '--ppt-motion-y': 'calc(var(--ppt-motion-distance-y) * -1)' } },
  },
};

/**
 * 写法 B（04-03 PRM-02）：fx 家族「方向 ⇒ presetKey」的落地表。
 *
 * 登记前逐条用 `getTemplateByPresetKey()` 核对过模板库（信任边界：只写真实存在的组合）。
 * 其余 fx 家族（peek / blinds / randomBars / checkerboard / strips）在 OOXML 预设里
 * **没有**方向变体，因此不在表里 —— 引擎查不到时按默认预设渲染并给出 warning，绝不在这里抛错。
 */
export const DIRECTION_PRESET_MAP: Record<string, Partial<Record<AnimationDirection, string>>> = {
  // 入场擦除：模板库只有 wipe(down) / wipe(up) / wipe(right)；wipe(left) 没有入场模板。
  fxWipeIn: { down: 'entr:22:4', up: 'entr:12:4', right: 'entr:29:0' },
  // 退场擦除：只有 wipe(up) / wipe(left)；wipe(down) 没有退场模板。
  fxWipeOut: { up: 'exit:22:0', left: 'exit:29:0', right: 'exit:29:1' },
};

/** wipe / peek 的「边变量 ⇒ 方向」：与 `wipeParams()` / `peekParams()` 的编码互为反函数。 */
const EDGE_DIRS: Record<string, AnimationDirection> = {
  '--ppt-wipe-left': 'right',
  '--ppt-wipe-right': 'left',
  '--ppt-wipe-bottom': 'up',
  '--ppt-wipe-top': 'down',
  '--ppt-peek-left': 'right',
  '--ppt-peek-right': 'left',
  '--ppt-peek-bottom': 'up',
  '--ppt-peek-top': 'down',
};

/** 阶梯角度 ⇒ 四个角（文档 §5.3）。 */
const STRIP_ANGLE_DIRS: Record<string, AnimationDirection> = {
  '135deg': 'bottomLeft',
  '45deg': 'bottomRight',
  '225deg': 'topLeft',
  '315deg': 'topRight',
};

/**
 * 从 `--ppt-motion-x` / `--ppt-motion-y` 的**符号**反推方向。
 *
 * `var(...)` 是正号、`calc(var(...) * -1)` 是负号、`0`/`0px` 表示该轴不动。
 * 两个轴都推不出（都是 0 或取值不认识）⇒ 返回 undefined（不换模板、也不告警）。
 *
 * @param {Record<string,string>} params 方向参数（已通过校验）
 * @returns {AnimationDirection|undefined} 方向
 */
function deriveMotionDirection(params: Record<string, string>): AnimationDirection | undefined {
  const signOf = (key: string): number | undefined => {
    const value = (params[key] || '').trim();
    if (value === '0' || value === '0px') return 0;
    if (value.indexOf('var(--ppt-') === 0) return 1;
    if (value.indexOf('calc(var(--ppt-') === 0) return -1;
    return undefined;
  };
  const x = signOf('--ppt-motion-x');
  const y = signOf('--ppt-motion-y');
  if (x === 1) return 'right';
  if (x === -1) return 'left';
  if (y === 1) return 'down';
  if (y === -1) return 'up';
  return undefined;
}

/**
 * 从写法 B 的方向参数反推方向（引擎据此换 presetKey）。
 *
 * 反推不出来（参数缺失 / 取值不在已知形状里 / 该效果不是「参数编码方向」）时返回 undefined：
 * 引擎据此**不换模板、也不告警**（04-03 PLAN「方向反推规则」）。
 *
 * @param {string} effect 效果名
 * @param {Record<string,string>} params 方向参数（写法 B 语义，可为空）
 * @returns {AnimationDirection|undefined} 方向；推不出返回 undefined
 */
export function deriveDirectionFromParams(
  effect: string,
  params: Record<string, string>
): AnimationDirection | undefined {
  const entry = getRegistryEntry(effect);
  if (!entry || entry.directionEncoding !== 'params') {
    return undefined;
  }

  // 擦除 / 切入：值为 100% 的那条边就是方向（与 wipeParams / peekParams 互为反函数）。
  for (const key of Object.keys(EDGE_DIRS)) {
    if ((params[key] || '').trim() === '100%') {
      return EDGE_DIRS[key];
    }
  }

  // 随机条 / 百叶窗 / 棋盘：`X% Y%` 反查落地表里哪个方向写了这组值。
  const revealPos = (params['--ppt-reveal-pos'] || '').trim();
  if (revealPos) {
    const landings = DIRECTION_LANDINGS[effect] || {};
    for (const direction of Object.keys(landings) as AnimationDirection[]) {
      const landingParams = landings[direction].params;
      if (landingParams && landingParams['--ppt-reveal-pos'] === revealPos) {
        return direction;
      }
    }
  }

  // 阶梯：四个角度值直接映射四个角。
  const stripAngle = (params['--ppt-strip-angle'] || '').trim();
  if (stripAngle && STRIP_ANGLE_DIRS[stripAngle]) {
    return STRIP_ANGLE_DIRS[stripAngle];
  }

  // 动作路径：位移轴的符号。
  return deriveMotionDirection(params);
}

/** 把「方向 ⇒ 效果名」的简写展开成落地表条目。 */
function keyLandings(
  mapping: Partial<Record<AnimationDirection, string>>
): Partial<Record<AnimationDirection, DirectionLanding>> {
  const landings: Partial<Record<AnimationDirection, DirectionLanding>> = {};
  for (const direction of Object.keys(mapping) as AnimationDirection[]) {
    const target = mapping[direction];
    if (target) {
      landings[direction] = { effect: target };
    }
  }
  return landings;
}

/** 擦除方向 ⇒ 四条 `--ppt-wipe-*` 参数（文档 §5.3）。 */
function wipeParams(direction: AnimationDirection): Record<string, string> {
  const params: Record<string, string> = {
    '--ppt-wipe-top': '0%',
    '--ppt-wipe-right': '0%',
    '--ppt-wipe-bottom': '0%',
    '--ppt-wipe-left': '0%',
  };
  if (direction === 'right') params['--ppt-wipe-left'] = '100%';
  if (direction === 'left') params['--ppt-wipe-right'] = '100%';
  if (direction === 'up') params['--ppt-wipe-bottom'] = '100%';
  if (direction === 'down') params['--ppt-wipe-top'] = '100%';
  return params;
}

/** 切入方向 ⇒ 六个 `--ppt-peek-*` 参数（文档 §5.3）。 */
function peekParams(direction: AnimationDirection): Record<string, string> {
  const params: Record<string, string> = {
    '--ppt-peek-x': '0%',
    '--ppt-peek-y': '0%',
    '--ppt-peek-top': '0%',
    '--ppt-peek-right': '0%',
    '--ppt-peek-bottom': '0%',
    '--ppt-peek-left': '0%',
  };
  if (direction === 'right') {
    params['--ppt-peek-x'] = 'var(--ppt-peek)';
    params['--ppt-peek-left'] = '100%';
  }
  if (direction === 'left') {
    params['--ppt-peek-x'] = 'calc(var(--ppt-peek) * -1)';
    params['--ppt-peek-right'] = '100%';
  }
  if (direction === 'up') {
    params['--ppt-peek-y'] = 'calc(var(--ppt-peek) * -1)';
    params['--ppt-peek-top'] = '100%';
  }
  if (direction === 'down') {
    params['--ppt-peek-y'] = 'var(--ppt-peek)';
    params['--ppt-peek-bottom'] = '100%';
  }
  return params;
}

/**
 * 列出全部模板的 presetKey。
 *
 * @returns {string[]} 排序后的 presetKey 清单
 */
function listPresetKeys(): string[] {
  const keys = [];
  for (const className of Object.keys(TEMPLATE_TABLES)) {
    for (const key of Object.keys(TEMPLATE_TABLES[className])) {
      keys.push(key);
    }
  }
  return keys.sort();
}

/** 统一错误前缀：`ERROR: <api>() error: <原因>`（D-15）。 */
function resolverError(api: string, reason: string): Error {
  return new Error(`ERROR: ${api}() error: ${reason}`);
}

/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage(value: unknown): string {
  return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}

/** 未知效果名的错误：必须点名被拒的名字，并列出全部可用效果名（不截断）。 */
function unknownEffectError(effect: unknown): Error {
  const shown = escapeForMessage(effect);
  const available = listEffects();
  if (typeof effect === 'string' && FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return resolverError(
      'resolveEffect',
      `拒绝保留属性名 "${shown}"：它会顺着原型链伪装成注册表条目（原型防御）。` +
        `可用效果名（共 ${available.length} 个）：${available.join('、')}`
    );
  }
  return resolverError(
    'resolveEffect',
    `未知效果名 "${shown}"（效果名大小写敏感，见文档 §8 第①项）。` +
      `可用效果名（共 ${available.length} 个）：${available.join('、')}`
  );
}

/** 方向取值合法性。 */
function assertDirection(effect: string, direction: string): AnimationDirection {
  if (VALID_DIRECTIONS.indexOf(direction as AnimationDirection) === -1) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 的 direction="${escapeForMessage(direction)}" 不合法。` +
        `可用方向：${VALID_DIRECTIONS.join('、')}`
    );
  }
  return direction as AnimationDirection;
}

/** 两种方向编码同时出现时的错误（文档 §5.2 / §8 第⑧项）。 */
function directionConflictError(effect: string, direction: string, keys: string[]): Error {
  return resolverError(
    'resolveEffect',
    `效果 "${escapeForMessage(effect)}" 的方向被写了两种：direction="${escapeForMessage(direction)}" ` +
      `与参数 ${keys.map((key) => `"${escapeForMessage(key)}"`).join('、')}。` +
      `方向只写一种：要么写方向 key（写法 A），要么写方向参数（写法 B），不要两种都写（文档 §5.2，§8 第⑧项）。`
  );
}

/** 只收参数编码的效果被传了方向 key 时的错误。 */
function directionKeyForbiddenError(effect: string, direction: string): Error {
  return resolverError(
    'resolveEffect',
    `效果 "${escapeForMessage(effect)}" 的方向只能用参数表达（文档 §5.2 写法 B 的 ` +
      `--ppt-wipe-* 变量），不能传 direction="${escapeForMessage(direction)}"。` +
      `方向只写一种（文档 §8 第⑧项）。`
  );
}

/** 参数取值的形状白名单（数据源 D：裸数字 / px / % / deg / var() / calc() / 两段坐标）。 */
const PARAM_VALUE_PATTERNS: RegExp[] = [
  /^-?\d+(\.\d+)?(px|%|deg)?$/,
  /^var\(--ppt-[a-z0-9-]+\)$/,
  /^calc\(var\(--ppt-[a-z0-9-]+\) \* -1\)$/,
  /^-?\d+(\.\d+)?(px|%|deg) -?\d+(\.\d+)?(px|%|deg)$/,
];

/** 查看某个参数键是不是方向参数（写法 B）。 */
function isDirectionParamKey(key: string): boolean {
  return DIRECTION_PARAM_KEYS.indexOf(key) !== -1;
}

/**
 * 校验并转义参数。
 *
 * 规矩来自文档 §6 与 §8 第⑧项：
 *   - 键必须在该效果的 `paramsRules` 里（D-20 的清单），未知名直接报错，不忽略；
 *   - 值必须是字符串；
 *   - 值要落在形状白名单里，且不能带 `<` `>` `"` `'` 等会破坏 XML 的字符；
 *   - 声明了 min/max 的参数必须是有限数值并落在区间内。
 *
 * @param {string} effect 效果名（仅用于报错）
 * @param {EffectMapping} entry 映射条目
 * @param {Record<string, string>} params 调用方给的参数
 * @returns {Record<string, string>} 转义后的参数
 * @throws {Error} 键、值或范围不合法
 */
function validateParams(
  effect: string,
  entry: EffectMapping,
  params: Record<string, string>
): Record<string, string> {
  const rules = entry.paramsRules || {};
  const known = Object.keys(rules).sort();
  return validateParamsCore(rules, params, 'resolveEffect', (key) =>
    `效果 "${escapeForMessage(effect)}" 不接受参数 "${escapeForMessage(key)}"。` +
      `该效果支持的参数（文档 §6 / D-20）：${known.length ? known.join('、') : '（无）'}。` +
      `方向只写一种：方向要么写 key，要么写参数，不要两种都写（文档 §5.2，§8 第⑧项）。`
  );
}

/**
 * 参数校验的核心 —— 效果名入口与 presetKey 入口共用同一套取值规则。
 *
 * 键的白名单由调用方给（效果名入口给 `entry.paramsRules`，presetKey 入口给该
 * presetKey 上的键集合）；取值形状（必须是字符串 / 不能含破坏 XML 的字符 /
 * `PARAM_VALUE_PATTERNS` 形状白名单 / 键自身的 min-max 区间）在这里统一实现，
 * 两条入口不会分叉。
 *
 * @param {Record<string, ParamRule>} rules 键 → 规则（白名单）
 * @param {Record<string, string>} params 调用方给的参数
 * @param {string} api 错误前缀里的 api 名
 * @param {(key: string) => string} rejectText 键不在白名单时的那句提示
 * @returns {Record<string, string>} 转义后的参数
 * @throws {Error} 键、值或范围不合法
 */
function validateParamsCore(
  rules: Record<string, ParamRule>,
  params: Record<string, string>,
  api: string,
  rejectText: (key: string) => string
): Record<string, string> {
  const escaped: Record<string, string> = {};

  for (const key of Object.keys(params)) {
    if (!Object.prototype.hasOwnProperty.call(rules, key)) {
      throw resolverError(api, rejectText(key));
    }

    const raw = params[key];
    if (typeof raw !== 'string') {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值必须是字符串，收到 ${typeof raw}（文档 §8：params 的值一律用字符串）。`
      );
    }
    if (/[<>"'\r\n]/.test(raw)) {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 含非法字符（< > " ' 或换行）。`
      );
    }
    if (!PARAM_VALUE_PATTERNS.some((pattern) => pattern.test(raw))) {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 形状不合法：` +
          `只接受裸数字、px、%、deg、var(--ppt-*)、calc(var(--ppt-*) * -1) 或两段坐标（如 "0% 0%"）。`
      );
    }

    const rule = rules[key];
    if (typeof rule.min === 'number' || typeof rule.max === 'number') {
      const numeric = /^(-?\d+(?:\.\d+)?)(px|%|deg)?$/.exec(raw);
      if (!numeric) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 需要数值，收到 "${escapeForMessage(raw)}"。`
        );
      }
      const value = Number(numeric[1]);
      if (!Number.isFinite(value)) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 不是有限数值。`
        );
      }
      if (typeof rule.min === 'number' && value < rule.min) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 ${value} 小于下限 ${rule.min}（文档 §6）。`
        );
      }
      if (typeof rule.max === 'number' && value > rule.max) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 ${value} 大于上限 ${rule.max}（文档 §6）。`
        );
      }
    }

    escaped[key] = escapeTemplateValue(raw);
  }

  return escaped;
}

/** 参数取值规则（D-20 表里的一项）。 */
type ParamRule = { min?: number; max?: number; step?: number; unit?: string; default: string };

/**
 * 取某个 presetKey 上的参数规则（键 → 规则）。
 *
 * 规则来自注册表里命中该 presetKey 的效果条目的 `paramsRules`；若没有任何效果
 * 命中该 presetKey，则退回 D-20 全库规则的键之并集 —— 这样即使 presetKey 拼错，
 * 也能给出可用的键清单，而不是一句“不可用”的空列表。
 *
 * @param {string} presetKey 模板键（如 `entr:3:10`）
 * @returns {Record<string, ParamRule>} 键 → 规则
 */
function paramsRulesForPresetKey(presetKey: string): Record<string, ParamRule> {
  const rules: Record<string, ParamRule> = {};
  let matched = false;

  for (const effect of Object.keys(ANIMATION_REGISTRY)) {
    const entry = ANIMATION_REGISTRY[effect];
    if (!entry || !Array.isArray(entry.presetKeys) || entry.presetKeys.indexOf(presetKey) === -1) {
      continue;
    }
    matched = true;
    const entryRules = entry.paramsRules || {};
    for (const key of Object.keys(entryRules)) {
      if (!Object.prototype.hasOwnProperty.call(rules, key)) {
        rules[key] = entryRules[key];
      }
    }
  }

  if (!matched) {
    for (const effect of Object.keys(D20_PARAMS_RULES)) {
      const effectRules = D20_PARAMS_RULES[effect] || {};
      for (const key of Object.keys(effectRules)) {
        if (!Object.prototype.hasOwnProperty.call(rules, key)) {
          rules[key] = effectRules[key];
        }
      }
    }
  }

  return rules;
}

/**
 * 列出某个 presetKey 可用的参数键（字母序）。
 *
 * @param {string} presetKey 模板键（如 `entr:3:10`）
 * @returns {string[]} 可用参数键；该 presetKey 没有任何可调参数时返回空数组
 */
export function listParamsKeysForPresetKey(presetKey: string): string[] {
  return Object.keys(paramsRulesForPresetKey(presetKey)).sort();
}

/**
 * 按 presetKey 校验并转义参数（presetKey 入口的参数面）。
 *
 * 取值规则与效果名入口共用 `validateParamsCore`（字符串 / 非法字符 / 形状白名单 /
 * 键自身的 min-max 区间）；键的白名单是该 presetKey 命中的效果条目的 `paramsRules`。
 *
 * @param {string} presetKey 模板键（如 `entr:3:10`）
 * @param {Record<string, string>} params 调用方给的参数
 * @returns {Record<string, string>} 转义后的参数
 * @throws {Error} 键不在白名单、值形状不合法或越界
 */
export function validateParamsForPresetKey(
  presetKey: string,
  params: Record<string, string>
): Record<string, string> {
  const rules = paramsRulesForPresetKey(presetKey);
  const known = Object.keys(rules).sort();
  return validateParamsCore(rules, params, 'validateParamsForPresetKey', (key) =>
    `presetKey "${escapeForMessage(presetKey)}" 不接受参数 "${escapeForMessage(key)}"。` +
      `该 presetKey 可用的参数（文档 §6 / D-20）：${known.length ? known.join('、') : '（无）'}。`
  );
}

/**
 * 查一个效果名的映射条目。
 *
 * @param {string} effect 效果名
 * @returns {EffectMapping|undefined} 命中返回条目，未命中返回 undefined
 */
export function getRegistryEntry(effect: string): EffectMapping | undefined {
  if (typeof effect !== 'string') {
    return undefined;
  }
  if (FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return undefined;
  }
  if (!Object.prototype.hasOwnProperty.call(ANIMATION_REGISTRY, effect)) {
    return undefined;
  }
  return ANIMATION_REGISTRY[effect];
}

/**
 * 列出效果名。
 *
 * @param {string} [type] 只列某一类别的效果
 * @returns {string[]} 排序后的效果名清单
 */
export function listEffects(type?: 'in' | 'out' | 'attention' | 'path'): string[] {
  const names = Object.keys(ANIMATION_REGISTRY).sort();
  if (!type) {
    return names;
  }
  return names.filter((name) => ANIMATION_REGISTRY[name].type === type);
}

/**
 * 按 presetKey 取模板正文。
 *
 * @param {string} presetKey `presetClass:presetID:presetSubtype`
 * @returns {string} 模板正文
 * @throws {Error} 找不到时抛错，错误信息里列出全部可用 presetKey
 */
export function getTemplateByPresetKey(presetKey: string): string {
  if (typeof presetKey === 'string') {
    for (const className of Object.keys(TEMPLATE_TABLES)) {
      const table = TEMPLATE_TABLES[className];
      if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
        return table[presetKey].xml;
      }
    }
  }
  const available = listPresetKeys();
  throw resolverError(
    'getTemplateByPresetKey',
    `未知 presetKey "${escapeForMessage(presetKey)}"。可用 presetKey（共 ${available.length} 个）：${available.join('、')}`
  );
}

/** 模板库的四个 presetClass 名字（查表用，避免直接碰原型链）。 */
const TEMPLATE_CLASS_NAMES: Set<string> = new Set<string>(Object.keys(TEMPLATE_TABLES));

/**
 * `getEffectByPreset()` 的返回值。
 *
 * 只读查询的快照 —— **不带模板正文**：要正文自己走
 * `getTemplateByPresetKey()`。
 */
export interface EffectByPresetResult {
  /** 是否命中：库里存在该 presetClass + presetID 的模板。 */
  found: boolean;
  /** 命中的 presetKey 清单（同一 presetID 的不同 subtype 各占一条）。 */
  presetKeys: string[];
  /** 是否是组合体（一个效果名对应多张模板，渲染成两个行为节点）。 */
  isCombo: boolean;
  /** 是否是路径类。 */
  isPath: boolean;
  /** 命中的模板张数。 */
  templateCount: number;
}

/** 把 presetID 归一成一个整数；写法不合法时返回 null（不是 0）。 */
function normalizePresetID(presetID: number | string): number | null {
  if (typeof presetID === 'number') {
    return Number.isFinite(presetID) ? presetID : null;
  }
  if (typeof presetID === 'string') {
    const trimmed = presetID.trim();
    if (!/^[0-9]+$/.test(trimmed)) {
      return null;
    }
    return Number(trimmed);
  }
  return null;
}

/**
 * 数模板正文里的行为节点个数。
 *
 * 「行为节点」= 带 `presetID` 的 `<p:cTn>` —— 渲染出来就是一个行为段。
 * 库里的模板一张只带一个行为节点；组合体的两段来自**两张**模板
 * （D-13：backIn* / backOut* / tada 各命中两张 presetKey）。
 */
function countBehaviorNodes(xml: string): number {
  const matches = xml.match(/<p:cTn\b[^>]*\bpresetID=/g);
  return matches ? matches.length : 0;
}

/** 组合体成员模板的 presetKey 集合（懒算：注册表在模块初始化时就填好了）。 */
let COMBO_PRESET_KEYS: Set<string> | null = null;

/**
 * 算出「哪些 presetKey 是组合体的成员模板」。
 *
 * D-13：一个效果名命中两张 presetKey 就是组合体（backIn* / backOut* /
 * tada），它渲染出来是两个行为节点。
 */
function comboPresetKeys(): Set<string> {
  if (COMBO_PRESET_KEYS === null) {
    const keys = new Set<string>();
    for (const name of Object.keys(ANIMATION_REGISTRY)) {
      const entry = ANIMATION_REGISTRY[name];
      if (entry.presetKeys.length > 1) {
        for (const presetKey of entry.presetKeys) {
          keys.add(presetKey);
        }
      }
    }
    COMBO_PRESET_KEYS = keys;
  }
  return COMBO_PRESET_KEYS;
}

/**
 * 按 (presetClass, presetID) 这一对查模板库。
 *
 * 粒度就是这一对 —— `presetSubtype` **不参与**匹配：同一个 presetID 下的
 * 多个 subtype 全部命中，列在 `presetKeys` 里。
 *
 * 组合体的判定取两条线索的「或」：
 *
 *   ① 模板正文里带 `presetID` 的行为节点 ≥ 2（模板自身就是两段）；
 *   ② 该 presetKey 是某个组合体效果名的一张成员模板（D-13）。
 *
 * 只读查询：不改注册表、不改模板表，也**从不抛错** —— 查不到就是查不到。
 *
 * @param {string} presetClass `entr` | `emph` | `exit` | `path`
 * @param {number|string} presetID PowerPoint presetID
 * @returns {EffectByPresetResult} 命中情况
 */
export function getEffectByPreset(
  presetClass: string,
  presetID: number | string
): EffectByPresetResult {
  if (
    typeof presetClass !== 'string' ||
    !TEMPLATE_CLASS_NAMES.has(presetClass)
  ) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const wanted = normalizePresetID(presetID);
  if (wanted === null) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const table = TEMPLATE_TABLES[presetClass];
  const presetKeys: string[] = [];
  let isCombo = false;
  for (const key of Object.keys(table)) {
    const template = table[key];
    if (!template || template.presetClass !== presetClass || template.presetId !== wanted) {
      continue;
    }
    presetKeys.push(template.presetKey);
    if (countBehaviorNodes(template.xml) >= 2) {
      isCombo = true;
    }
  }
  if (presetKeys.length === 0) {
    return { found: false, presetKeys: [], isCombo: false, isPath: false, templateCount: 0 };
  }
  const comboKeys = comboPresetKeys();
  for (const presetKey of presetKeys) {
    if (comboKeys.has(presetKey)) {
      isCombo = true;
      break;
    }
  }
  return {
    found: true,
    presetKeys,
    isCombo,
    isPath: presetClass === 'path',
    templateCount: presetKeys.length,
  };
}

/**
 * 把效果名解析成模板。
 *
 * D-21 的阶段边界：这一层只接触 `effect` / `type` / `direction` / `params` 四个输入，
 * 因此只承担文档 §8 中与这四个输入相关的条目 ——
 *
 *   - ① 效果名在目录里且大小写敏感；
 *   - ② `type` 必须与效果族一致；
 *   - ⑦ 参数键来自 §6、值一律字符串（本实现把它并入 ⑧ 一起校验）；
 *   - ⑧ 方向只写一种（key 或参数，不能两种都写）。
 *
 * ③ elId 存在 / ④ id 在页内唯一 / ⑤ duration ≥ 1 / ⑥ delay ≥ 0 /
 * ⑦ 的 trigger、easing、fill 合法 —— 这些字段在 Phase 2 的 API 面上根本不存在，
 * 由 Phase 3（拼装与编号）和 Phase 4（`slide.addAnimation`）负责，本层不假装覆盖。
 *
 * @param {string} effect 效果名
 * @param {ResolveOptions} [opts] 选项
 * @returns {ResolveResult} 解析结果
 * @throws {Error} 效果名不存在、type 不匹配、方向写错或参数不合法时抛错
 */
export function resolveEffect(effect: string, opts: ResolveOptions = {}): ResolveResult {
  const entry = getRegistryEntry(effect);
  if (!entry) {
    throw unknownEffectError(effect);
  }

  if (opts.type && opts.type !== entry.type) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 属于 "${entry.type}"，却被请求为 "${opts.type}"。` +
        `type 必须与效果族一致（文档 §8 第②项；可用 type：in、out、attention、path）。`
    );
  }

  const requested: Record<string, string> = opts.params || {};
  const requestedKeys = Object.keys(requested);
  const requestedDirectionKeys = requestedKeys.filter(isDirectionParamKey);
  const directionKey = opts.direction;

  let activeEntry = entry;
  let directionParams: Record<string, string> = {};

  if (directionKey !== undefined) {
    const direction = assertDirection(effect, directionKey);
    if (entry.directionEncoding === 'none') {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 没有方向参数（文档 §4.3：该效果的「方向」一栏为 —），` +
          `不接受 direction="${escapeForMessage(directionKey)}"。`
      );
    }
    if (DIRECTION_KEY_FORBIDDEN.indexOf(effect) !== -1) {
      throw directionKeyForbiddenError(effect, directionKey);
    }
    if (requestedDirectionKeys.length > 0) {
      throw directionConflictError(effect, directionKey, requestedDirectionKeys);
    }
    const landing = DIRECTION_LANDINGS[effect] && DIRECTION_LANDINGS[effect][direction];
    if (!landing) {
      const supported = DIRECTION_LANDINGS[effect]
        ? Object.keys(DIRECTION_LANDINGS[effect]).join('、')
        : '（无）';
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 未声明方向 "${escapeForMessage(directionKey)}" 的落地（文档 §5.3）。` +
          `支持的方向：${supported}`
      );
    }
    if (landing.effect) {
      const target = getRegistryEntry(landing.effect);
      if (!target) {
        throw resolverError(
          'resolveEffect',
          `方向落地目标 "${escapeForMessage(landing.effect)}" 不在注册表里（文档 §5.3 的表格与目录不一致）。`
        );
      }
      activeEntry = target;
    }
    if (landing.params) {
      directionParams = Object.assign({}, landing.params);
    }
  } else if (requestedDirectionKeys.length > 0) {
    // 写法 B：方向交给参数。只有参数编码的效果能这么写；方向 key 效果上来就是冲突。
    if (entry.directionEncoding === 'key') {
      throw resolverError(
        'resolveEffect',
        `效果 "${escapeForMessage(effect)}" 的方向用 key 表达（写法 A），不能再给方向参数 ` +
          `${requestedDirectionKeys.map((key) => `"${escapeForMessage(key)}"`).join('、')}。` +
          `方向只写一种：要么写方向 key，要么写方向参数，不要两种都写（文档 §5.2，§8 第⑧项）。`
      );
    }
  }

  const warnings: string[] = [];
  const mergedParams: Record<string, string> = Object.assign({}, directionParams);
  const validated = validateParams(effect, entry, requested);
  Object.assign(mergedParams, validated);

  if (activeEntry.match !== 'exact' || activeEntry.degraded) {
    const reason =
      activeEntry.degrade ||
      `效果 "${activeEntry.effect}" 是近似映射（match=${activeEntry.match}）：` +
        `${activeEntry.note || '没有更贴近的模板'}。降级必须提示，不能静默（D-11）。`;
    warnings.push(reason);
  }

  const result: ResolveResult = {
    presetKeys: activeEntry.presetKeys.slice(),
    templates: activeEntry.presetKeys.map((presetKey) => getTemplateByPresetKey(presetKey)),
    warnings,
  };

  if (directionKey !== undefined) {
    result.direction = directionKey;
  }
  if (Object.keys(mergedParams).length > 0) {
    result.params = mergedParams;
  }
  if (activeEntry.match !== 'exact' || activeEntry.degraded) {
    result.degraded = true;
    result.degrade = activeEntry.degrade || warnings[warnings.length - 1];
  }
  if (entry.effect !== activeEntry.effect) {
    // 方向落地到另一个效果名：把来源记下来，Phase 3 排查时能对上文档 §5.3。
    result.direction = directionKey;
  }

  return result;
}

/**
 * 把调用方给的取值转义成可以安全写进占位符的文本。
 *
 * Phase 3 回填 `__ID__` / `__SPID__` 等占位符时必须走这里，
 * 否则用户数据会被 PowerPoint 当成结构解析。
 *
 * @param {string} value 原始取值
 * @returns {string} 转义后的取值
 */
export function escapeTemplateValue(value: string): string {
  return encodeXmlEntities(value === undefined || value === null ? '' : String(value));
}
