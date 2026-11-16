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
