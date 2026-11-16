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
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import { encodeXmlEntities } from '../gen-utils';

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
  /** 方向的编码方式。 */
  directionEncoding?: 'key' | 'params';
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
  paramsRules?: Record<string, { min?: number; max?: number; default: string }>;
  /** 备选模板。 */
  alternates?: { presetKey: string; degrade: boolean; note: string }[];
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
    match: 'exact',
  },
  // ── 弹跳（bounceOut*）─────────────────────────────────────────────
  {
    effect: 'bounceOut',
    type: 'out',
    presetKeys: ['exit:26:0'],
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
    match: 'exact',
    note: '擦除退场；方向按 §5.3 进 --ppt-wipe-* 参数（派生自 entr:22:4）。',
    source: 'animation-format.md §4.2',
  },
  {
    effect: 'fxBoxOut',
    type: 'out',
    presetKeys: ['exit:4:0'],
    match: 'exact',
    note: '向内收缩进盒子（派生自 entr:4:16）。',
    source: 'animation-format.md §4.2',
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
];

/**
 * 效果名 ⇒ 映射条目的注册表。
 *
 * 用 `Object.create(null)` 建：普通对象字面量的原型链上挂着
 * `constructor` / `toString` 等继承属性，它们不该被当成合法效果名命中。
 */
export const ANIMATION_REGISTRY: Record<string, EffectMapping> = Object.create(null);

for (const entry of REGISTRY_SEED) {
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
  for (const className of Object.keys(TEMPLATE_TABLES)) {
    const table = TEMPLATE_TABLES[className];
    if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
      return table[presetKey].xml;
    }
  }
  throw new Error(
    `Unknown presetKey "${presetKey}". Available preset keys: ${listPresetKeys().join(', ')}`
  );
}

/**
 * 把效果名解析成模板。
 *
 * @param {string} effect 效果名
 * @param {ResolveOptions} [opts] 选项
 * @returns {ResolveResult} 解析结果
 * @throws {Error} 效果名不存在时抛错，错误信息里给出全部可用效果名
 */
export function resolveEffect(effect: string, opts: ResolveOptions = {}): ResolveResult {
  const entry = getRegistryEntry(effect);
  if (!entry) {
    throw new Error(
      `Unknown animation effect "${effect}". Available effects: ${listEffects().join(', ')}`
    );
  }

  const warnings: string[] = [];

  if (opts.type && opts.type !== entry.type) {
    warnings.push(
      `Effect "${effect}" is registered as "${entry.type}" but "${opts.type}" was requested.`
    );
  }
  if (entry.degrade) {
    warnings.push(entry.degrade);
  }

  const params = opts.params || {};
  if (entry.paramsRules) {
    for (const name of Object.keys(params)) {
      if (!Object.prototype.hasOwnProperty.call(entry.paramsRules, name)) {
        warnings.push(`Unknown parameter "${name}" for effect "${effect}".`);
      }
    }
  }

  const result: ResolveResult = {
    presetKeys: entry.presetKeys.slice(),
    templates: entry.presetKeys.map((presetKey) => getTemplateByPresetKey(presetKey)),
    warnings,
  };

  const direction = entry.direction || opts.direction;
  if (direction) {
    result.direction = direction;
  }
  if (entry.degraded) {
    result.degraded = true;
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
