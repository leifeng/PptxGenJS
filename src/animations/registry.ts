/**
 * 动画效果注册表 —— 语料重建后（阶段 02 规划重跑）的**唯一**查询入口。
 *
 * 口径（2026-11 语料重建，见 `specs/wps-office-animation/WPS与Office动画映射说明.md`）：
 *
 *   - **唯一的键是实例键**：`entrance_fade` / `exit_zoom_out_bottom` /
 *     `emphasis_grow_shrink_grow_vertical` / `path_right` …… 共 103 条，
 *     与 104 页语料 1:1（第 64/65 页共用 `emphasis_grow_shrink_grow_vertical`）。
 *     `entrance_fly_bottom` 这种「效果 + 方向」的写法就是文档 §5 的
 *     「方向折进键名」——**方向不再单独传**，见下。
 *   - 注册表**不再手写**：条目在模块初始化时从四张模板表派生（键、家族、时长都
 *     以模板自身为准），避免第二份真相。家族取模板的 `presetClass`：
 *     `entr` ⇒ `in`、`emph` ⇒ `attention`、`exit` ⇒ `out`、`path` ⇒ `path`。
 *     因此 8 条 `entrance_spin_*`（语料里 presetClass 是 emph，文档 §7.2）
 *     家族是 `attention` —— 键名带 `entrance_` 是语料的写法，家族仍按模板。
 *   - **参数面收窄**：语料模板把方向、幅度、时长、加减速都固化在正文里，
 *     所以本层不接受 `direction`，也**没有任何** `paramsRules`；
 *     给参数就是错误（错误信息里点名键），不再有 D-20 的 fx 参数表。
 *   - **组合体（D-13）随旧词表退场**：一条实例键恒定命中一张模板。
 *     旧的三元组键（`entr:10:0`）不再是键 —— 三元组放在条目的
 *     `presetClass` / `presetId` / `presetSubtype` 字段上，供对照与校验使用。
 *
 * 三道输入守卫继续保留：
 *
 *   1. 原型防御 —— 注册表用 `Object.create(null)` 建，查表走
 *      `Object.prototype.hasOwnProperty.call()`，并在查表之前先拒绝
 *      `__proto__` / `constructor` / `prototype`；
 *   2. 家族一致 —— `opts.type` 必须与条目家族一致（文档 §8 第②项）；
 *   3. 参数白名单 —— 本轮白名单为空：任何参数键都报错，值不校验（先过不了键）。
 *
 * 未知名字一律抛错并列出全部可用取值，绝不静默降级到「最接近的」模板（D-15）。
 *
 * 模板正文里带占位符（`__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` /
 * `__DUR__` / `__DELAY__`），引擎回填时必须走 `escapeTemplateValue()`。
 *
 * 五个非契约兼容符号（DIRECTION_PRESET_MAP / listParamsKeysForPresetKey /
 * validateParamsForPresetKey / deriveDirectionFromParams / escapeTemplateValue）
 * **不属于** 6 个契约面，只为兼容既有调用方而保留：它们集中在**文件末尾**的
 * 「非契约兼容层」区块里，各带一条弃用标注，物理删除推迟到 Phase 03/04/05（D-16）。
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import { encodeXmlEntities } from '../gen-utils';

/** 动画方向（文档 §5 的 11 类真方向里的 8 个正交/对角方向）。 */
export type AnimationDirection =
  | 'up'
  | 'down'
  | 'left'
  | 'right'
  | 'topLeft'
  | 'topRight'
  | 'bottomLeft'
  | 'bottomRight';

/**
 * 一条模板里的一个「链段」（由生成器固化，运行期只读）。
 *
 * 语料里每一个带有限 `dur` 的行为节点算一段：`<p:set dur="1">` 的显隐节点恒为
 * 1ms、不参与缩放（`scales: false`），其余段（含 dur=700 的可见 set）参与缩放。
 */
export interface AnimationSegment {
  /** 该段的原始时长（毫秒）。 */
  dur: number;
  /** 该段的原始起始延时（毫秒）；语料没写 `<p:cond delay>` 时就是 0。 */
  delay: number;
  /** 该段是否参与按 `duration` 缩放整条链。 */
  scales: boolean;
}

/** 一条占位符化模板的元数据（由生成器写进四个分类模块）。 */
export interface AnimationTemplate {
  /** 实例键（`entrance_fade` / `exit_zoom_out_bottom` …），也是注册表的查表键。 */
  presetKey: string;
  /** 模板类别（语料里的 presetClass）。 */
  presetClass: 'entr' | 'emph' | 'exit' | 'path';
  /** PowerPoint presetID。 */
  presetId: number;
  /** PowerPoint presetSubtype（字面值，不做方向编码）。 */
  presetSubtype: number;
  /** 模板正文（带占位符）。 */
  xml: string;
  /** 模板来源：语料重建之后只有 corpus 一种。 */
  source: 'sample' | 'derived' | 'handwritten' | 'corpus';
  /** 同键多页时指向第一页的键（语料重建后不再出现）。 */
  sourcePresetKey?: string;
  /** 语料给出的默认时长（毫秒）—— D3-26：整条链的总长。 */
  defaultDuration: number;
  /**
   * 链的时间跨度（毫秒）：参与缩放的各段里 `max(该段 delay + 该段 dur)`。
   *
   * 跨度 ≠ 各段时长之和（`entrance_bounce` 跨度 2000 / 求和 4994）；它是引擎按
   * `duration` 缩放整条链时的除数。与 `defaultDuration` 并存、互不覆盖。
   */
  chainLength: number;
  /**
   * 参与缩放的各段（按文档顺序，含不参与缩放的显隐段）。
   *
   * 这份数据由生成器固化；引擎按它换算每一段的新时长与新起始延时，
   * **不在运行期解析模板 XML**（D3-27）。
   */
  segments: AnimationSegment[];
  /**
   * 命中 hidden 语义那一处（把形状置为 hidden 的 `<p:set>`）的字面延时（毫秒）。
   *
   * 没命中 hidden 语义时缺省 —— 退场模板恒有值，其余模板恒缺省。
   */
  hiddenDelay?: number;
  /** 正文里是否带公式（`<p:anim>` 的 `ppt_x` / `ppt_y` …）。 */
  hasFormula: boolean;
}

/** 一个效果名（= 实例键）到模板的映射条目。 */
export interface EffectMapping {
  /** 效果名 = 实例键（唯一）。 */
  effect: string;
  /** 效果家族。 */
  type: 'in' | 'out' | 'attention' | 'path';
  /** 命中的模板键列表（语料重建后恒定一条）。 */
  presetKeys: string[];
  /** 模板三元组里的类别（对照文档 §5 用）。 */
  presetClass?: 'entr' | 'emph' | 'exit' | 'path';
  /** 模板三元组里的 presetID。 */
  presetId?: number;
  /** 模板三元组里的 presetSubtype。 */
  presetSubtype?: number;
  /**
   * 方向的编码方式。
   *
   * 语料重建后方向**折进键名**（`entrance_fly_bottom`），所以条目一律是
   * `none`：再传 `direction` 会被拒绝，指针名。字段保留是为了不改变
   * `core-interfaces.ts` 里的镜像类型。
   */
  directionEncoding?: 'key' | 'params' | 'none';
  /** 匹配质量；语料 1:1 映射，一律 `exact`。 */
  match: 'exact' | 'approx' | 'none';
  /** 是否降级（语料重建后不再出现）。 */
  degraded?: boolean;
  /** 降级说明。 */
  degrade?: string;
  /** 备注。 */
  note?: string;
  /** 出处（文档章节）。 */
  source?: string;
  /** 参数取值规则 —— 本轮为空表：任何参数都不接受。 */
  paramsRules?: Record<string, { min?: number; max?: number; step?: number; unit?: string; default: string }>;
  /** 备选模板（语料重建后不再出现）。 */
  alternates?: { presetKey: string; degrade: boolean; note: string }[];
  /** 结束填充策略：语料模板自带 `hold`，这里登记同一个取值。 */
  defaultFill?: 'hold' | 'remove';
  /** 语料给出的默认时长（毫秒）。 */
  defaultDuration?: number;
}

/** `resolveEffect()` 的选项。 */
export interface ResolveOptions {
  /** 期望的效果家族（必须与条目一致）。 */
  type?: 'in' | 'out' | 'attention' | 'path';
  /** 方向 —— 语料重建后已折进键名，传了会被拒绝。 */
  direction?: AnimationDirection;
  /** 调用方给的参数 —— 语料重建后一律拒绝。 */
  params?: Record<string, string>;
}

/** `resolveEffect()` 的返回值。 */
export interface ResolveResult {
  /** 命中的模板键（= 实例键）。 */
  presetKeys: string[];
  /** 与 `presetKeys` 一一对应的模板正文。 */
  templates: string[];
  /** 解析出的方向（语料重建后不再出现）。 */
  direction?: AnimationDirection;
  /** 是否降级（语料重建后不再出现）。 */
  degraded?: boolean;
  /** 降级说明。 */
  degrade?: string;
  /** 通过校验并已转义的参数（语料重建后恒为空）。 */
  params?: Record<string, string>;
  /** 提示信息。 */
  warnings: string[];
}

/** 家族 ↔ presetClass 的换算（全仓唯一一份；引擎的 `TYPE_TO_PRESET_CLASS` 与之一致）。 */
const FAMILY_BY_CLASS: Record<string, EffectMapping['type']> = {
  entr: 'in',
  emph: 'attention',
  exit: 'out',
  path: 'path',
};

/** 分类模板表 —— `getTemplateByPresetKey()` 在这里合并查表。 */
const TEMPLATE_TABLES: Record<string, Record<string, AnimationTemplate>> = {
  entr: entranceTemplates,
  emph: emphasisTemplates,
  exit: exitTemplates,
  path: pathTemplates,
};

/** 模板库的四个 presetClass 名字（查表用，避免直接碰原型链）。 */
const TEMPLATE_CLASS_NAMES: Set<string> = new Set<string>(Object.keys(TEMPLATE_TABLES));

/**
 * 效果名（= 实例键）⇒ 映射条目的注册表。
 *
 * 用 `Object.create(null)` 建：普通对象字面量的原型链上挂着
 * `constructor` / `toString` 等继承属性，它们不该被当成合法效果名命中。
 */
export const ANIMATION_REGISTRY: Record<string, EffectMapping> = Object.create(
  null
) as Record<string, EffectMapping>;

for (const className of Object.keys(TEMPLATE_TABLES)) {
  const table = TEMPLATE_TABLES[className];
  const type = FAMILY_BY_CLASS[className];
  for (const key of Object.keys(table)) {
    const template = table[key];
    ANIMATION_REGISTRY[key] = {
      effect: key,
      type,
      presetKeys: [key],
      presetClass: template.presetClass,
      presetId: template.presetId,
      presetSubtype: template.presetSubtype,
      directionEncoding: 'none',
      match: 'exact',
      defaultFill: 'hold',
      defaultDuration: template.defaultDuration,
      source: 'corpus',
    };
  }
}

/** 会被显式拒绝的效果名：它们能顺着原型链伪装成注册表里的条目。 */
const FORBIDDEN_EFFECT_NAMES = ['__proto__', 'constructor', 'prototype'];

/** 合法的方向取值（只用于报错信息里列出可用方向）。 */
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
 * 方向参数的键（旧的写法 B）。
 *
 * 语料重建后方向不再走参数，这张表只剩报错用途：调用方给的参数里出现这些
 * 键时，错误信息要能指出「方向已折进键名」而不是笼统的「不接受参数」。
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

/** 参数取值的形状白名单（语料重建后仍保留：presetKey 入口先过键，再过形状）。 */
const PARAM_VALUE_PATTERNS: RegExp[] = [
  /^-?\d+(\.\d+)?(px|%|deg)?$/,
  /^var\(--ppt-[a-z0-9-]+\)$/,
  /^calc\(var\(--ppt-[a-z0-9-]+\) \* -1\)$/,
  /^-?\d+(\.\d+)?(px|%|deg) -?\d+(\.\d+)?(px|%|deg)$/,
];

/** 参数取值规则（白名单里的一项）。 */
type ParamRule = { min?: number; max?: number; step?: number; unit?: string; default: string };

/** 查看某个参数键是不是方向参数（现在只用于报错措辞）。 */
function isDirectionParamKey(key: string): boolean {
  return DIRECTION_PARAM_KEYS.indexOf(key) !== -1;
}

/**
 * 合法的 `type` 取值（四个家族名，ASCII、大小写敏感）。
 */
const VALID_TYPES: ReadonlyArray<EffectMapping['type']> = ['in', 'out', 'attention', 'path'];

/**
 * 机器可读的错误码（D-10）。
 *
 * 一个码对应一个错误站点：码挂在 `error.code` 上，文案首部带 `[<code>]` 标记，
 * 两处同时给 —— 下游既能按码分支，也能按文案匹配。
 *
 * 本表**不导出**：它是 `registry.ts` 的内部细节；对外契约面仍是 6 个契约符号 +
 * 5 个非契约兼容符号 = 11 个运行时导出（D-14）。
 */
const ERROR_CODES = Object.freeze({
  /** 未知名：效果名不在注册表里。 */
  UNKNOWN_EFFECT: 'E-ANIM-101',
  /** 保留名：`__proto__` / `constructor` / `prototype`（原型链防御）。 */
  RESERVED_NAME: 'E-ANIM-102',
  /** 家族不符：`opts.type` 与条目家族不一致。 */
  TYPE_MISMATCH: 'E-ANIM-103',
  /** 方向被拒：方向已折进键名，不再单独传。 */
  DIRECTION_REJECTED: 'E-ANIM-104',
  /** 参数被拒：白名单为空，任何参数键都不接受。 */
  PARAMS_REJECTED: 'E-ANIM-105',
  /** 未知 presetKey：模板键不在四张模板表里。 */
  UNKNOWN_PRESET_KEY: 'E-ANIM-106',
  /** 非法 type：不是 in / out / attention / path 四个家族名之一。 */
  INVALID_TYPE: 'E-ANIM-107',
});

/**
 * 统一错误出口：`ERROR: <api>() error: [<code>] <原因>`（D-15 + D-10）。
 *
 * 给了 `code` 时：文案首部插入 `[<code>]` 标记，并在错误对象上挂 `error.code`；
 * 没给 `code` 时退回纯文案形态（`ERROR: <api>() error: <原因>`）。
 *
 * @param {string} api 出错的 API 名
 * @param {string} reason 失败原因
 * @param {string} [code] 机器可读错误码（见 `ERROR_CODES`）
 * @returns {Error} 构造好的错误对象
 */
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

/** 把调用方给的取值转义后再放进错误信息，避免回显被当成结构化内容。 */
function escapeForMessage(value: unknown): string {
  return escapeTemplateValue(typeof value === 'string' ? value : String(value));
}

/** 未知效果名的错误：必须点名被拒的名字，并列出全部可用效果名（不截断）。 */
function unknownEffectError(effect: unknown): Error {
  const shown = escapeForMessage(effect);
  if (typeof effect === 'string' && FORBIDDEN_EFFECT_NAMES.indexOf(effect) !== -1) {
    return resolverError(
      'resolveEffect',
      `拒绝保留属性名 "${shown}"：它会顺着原型链伪装成注册表条目（原型防御）。\n` +
        formatAvailableNames('可用效果名'),
      ERROR_CODES.RESERVED_NAME
    );
  }
  return resolverError(
    'resolveEffect',
    `未知效果名 "${shown}"（效果名大小写敏感；键名形如 entrance_fade、exit_zoom_out_bottom）。\n` +
      formatAvailableNames('可用效果名'),
    ERROR_CODES.UNKNOWN_EFFECT
  );
}

/**
 * 校验并转义参数。
 *
 * 语料重建后每条效果都没有 `paramsRules`（白名单为空），所以这张表只做一件事：
 * 把「该效果不接受参数」说清楚，并区分「方向参数」与普通参数。
 */
function validateParams(
  effect: string,
  entry: EffectMapping,
  params: Record<string, string>
): Record<string, string> {
  const rules = entry.paramsRules || {};
  const known = Object.keys(rules).sort();
  return validateParamsCore(rules, params, 'resolveEffect', (key) =>
    isDirectionParamKey(key)
      ? `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受方向参数 ` +
        `"${escapeForMessage(key)}"。要换方向请直接换带方向的键名（例：entrance_fly_bottom / exit_zoom_out_right）。`
      : `效果 "${escapeForMessage(effect)}" 不接受参数 "${escapeForMessage(key)}"：` +
        `语料模板把方向、幅度、时长都固化在正文里。该效果支持的参数：${known.length ? known.join('、') : '（无）'}。`
  );
}

/**
 * 参数校验的核心 —— 效果名入口与 presetKey 入口共用同一套取值规则。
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
      throw resolverError(api, rejectText(key), ERROR_CODES.PARAMS_REJECTED);
    }

    const raw = params[key];
    if (typeof raw !== 'string') {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值必须是字符串，收到 ${typeof raw}（文档 §8：params 的值一律用字符串）。`,
        ERROR_CODES.PARAMS_REJECTED
      );
    }
    if (/[<>"'\r\n]/.test(raw)) {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 含非法字符（< > " ' 或换行）。`,
        ERROR_CODES.PARAMS_REJECTED
      );
    }
    if (!PARAM_VALUE_PATTERNS.some((pattern) => pattern.test(raw))) {
      throw resolverError(
        api,
        `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 形状不合法：` +
          `只接受裸数字、px、%、deg、var(--ppt-*)、calc(var(--ppt-*) * -1) 或两段坐标（如 "0% 0%"）。`,
        ERROR_CODES.PARAMS_REJECTED
      );
    }

    const rule = rules[key];
    if (typeof rule.min === 'number' || typeof rule.max === 'number') {
      const numeric = /^(-?\d+(?:\.\d+)?)(px|%|deg)?$/.exec(raw);
      if (!numeric) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 需要数值，收到 "${escapeForMessage(raw)}"。`,
          ERROR_CODES.PARAMS_REJECTED
        );
      }
      const value = Number(numeric[1]);
      if (!Number.isFinite(value)) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 "${escapeForMessage(raw)}" 不是有限数值。`,
          ERROR_CODES.PARAMS_REJECTED
        );
      }
      if (typeof rule.min === 'number' && value < rule.min) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 ${value} 小于下限 ${rule.min}（文档 §6）。`,
          ERROR_CODES.PARAMS_REJECTED
        );
      }
      if (typeof rule.max === 'number' && value > rule.max) {
        throw resolverError(
          api,
          `参数 "${escapeForMessage(key)}" 的值 ${value} 大于上限 ${rule.max}（文档 §6）。`,
          ERROR_CODES.PARAMS_REJECTED
        );
      }
    }

    escaped[key] = escapeTemplateValue(raw);
  }

  return escaped;
}

/**
 * 取某个 presetKey 上的参数规则。
 *
 * 语料重建后没有参数面：任何 presetKey 都返回空表（错误信息里的「可用参数：无」）。
 */
function paramsRulesForPresetKey(presetKey: string): Record<string, ParamRule> {
  const rules: Record<string, ParamRule> = {};
  const entry = getRegistryEntry(presetKey);
  const entryRules = (entry && entry.paramsRules) || {};
  for (const key of Object.keys(entryRules)) {
    rules[key] = entryRules[key];
  }
  return rules;
}

/**
 * 查一个效果名的映射条目。
 *
 * @param {string} effect 效果名（实例键）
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
 * @param {string} [type] 只列某一家族的效果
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
 * 渲染「可用名清单」：按名字前缀分族、每族带计数、不截断（D-09 / X-03）。
 *
 * 分族轴是**名字前缀**（键名第一个下划线之前的片段），不是 presetClass、也不是
 * type：8 个 `entrance_spin_*` 键的 presetClass 是 emph、type 是 attention，但名字
 * 前缀是 entrance —— 只有按名字前缀分族，展平后的序列才与 `listEffects()` 的全局
 * 字典序逐项相同（AC-30）。
 *
 * 族序按前缀字典序（emphasis < entrance < exit < path），族内用默认
 * `Array.prototype.sort()`（禁止 localeCompare，AC-20）。名字集合取自
 * `ANIMATION_REGISTRY` —— 不另建第二份真相源（D-07）。
 *
 * @param {string} label 清单标题（「可用效果名」或「可用 presetKey」）
 * @returns {string} 多行清单文本
 */
function formatAvailableNames(label: string): string {
  const names = Object.keys(ANIMATION_REGISTRY).sort();
  const families = new Map<string, string[]>();
  for (const name of names) {
    const cut = name.indexOf('_');
    const prefix = cut === -1 ? name : name.slice(0, cut);
    const bucket = families.get(prefix);
    if (bucket) {
      bucket.push(name);
    } else {
      families.set(prefix, [name]);
    }
  }
  const prefixes = Array.from(families.keys()).sort();
  const lines: string[] = [];
  lines.push(`${label}（共 ${names.length} 个）：`);
  lines.push(`按名字前缀分族（${prefixes.join(' / ')}），每族一行并标注条数。`);
  for (const prefix of prefixes) {
    const bucket = families.get(prefix) as string[];
    lines.push(`  ${prefix}（${bucket.length} 个）：${bucket.join('、')}`);
  }
  return lines.join('\n');
}

/**
 * 按模板键取模板正文。
 *
 * 函数名保留（引擎与 `gen-xml` 都按这个名字调用），但键的含义已经换成实例键：
 * `entrance_fade` / `exit_zoom_out_bottom` / …，不再是三元组
 * （三元组在一张模板里不再唯一：13 个 emphasis_grow_shrink_* 共用 `emph:6:0`）。
 *
 * @param {string} presetKey 模板键（实例键）
 * @returns {string} 模板正文
 * @throws {Error} 找不到时抛错，错误信息里列出全部可用键（不截断）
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
  throw resolverError(
    'getTemplateByPresetKey',
    `未知 presetKey "${escapeForMessage(presetKey)}"（键是实例键，如 entrance_fade；三元组 ` +
      `entr:10:0 已不再作为键）。\n` + formatAvailableNames('可用 presetKey'),
    ERROR_CODES.UNKNOWN_PRESET_KEY
  );
}

/**
 * `getEffectByPreset()` 的返回值。
 *
 * 只读查询的快照 —— **不带模板正文**：要正文自己走 `getTemplateByPresetKey()`。
 */
export interface EffectByPresetResult {
  /** 是否命中：库里存在该 presetClass + presetID 的模板。 */
  found: boolean;
  /** 命中的模板键清单（同一 presetID 的不同 subtype 各占一条）。 */
  presetKeys: string[];
  /** 是否是组合体（语料重建后恒为 false：一条键一张模板）。 */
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
 * 语料里一页一个 clickEffect 节点，因此恒为 1。
 */
function countBehaviorNodes(xml: string): number {
  const matches = xml.match(/<p:cTn\b[^>]*\bpresetID=/g);
  return matches ? matches.length : 0;
}

/**
 * 组合体成员模板的键集合。
 *
 * D-13 的旧组合体（backIn* / backOut* / tada）随旧词表退场：注册表里每条都只有
 * 一张模板，所以这张集合恒为空。
 */
function comboPresetKeys(): Set<string> {
  const keys = new Set<string>();
  for (const name of Object.keys(ANIMATION_REGISTRY)) {
    const entry = ANIMATION_REGISTRY[name];
    if (entry.presetKeys.length > 1) {
      for (const presetKey of entry.presetKeys) {
        keys.add(presetKey);
      }
    }
  }
  return keys;
}

/**
 * 按 (presetClass, presetID) 这一对查模板库。
 *
 * 粒度就是这一对 —— `presetSubtype` **不参与**匹配：同一个 presetID 下的
 * 多个 subtype 全部命中，列在 `presetKeys` 里。
 *
 * `isCombo` 只在模板正文里带 ≥2 个 presetID 节点时为 true（语料是单效果页）。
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
  if (typeof presetClass !== 'string' || !TEMPLATE_CLASS_NAMES.has(presetClass)) {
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
  // X-01：返回的键清单一律升序（默认 sort()，禁止 localeCompare —— AC-20）。
  // 只改这里的返回序：生成器的分表顺序一字不动（AC-57）。
  presetKeys.sort();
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
 * 本层只接触 `effect` / `type` / `direction` / `params` 四个输入：
 *
 *   - ① 效果名在注册表里且大小写敏感；
 *   - ② `type` 必须与效果家族一致（文档 §8 第②项）；
 *   - ⑧ 方向不再单独写 —— 键名自带方向（文档 §5），传 `direction` 直接报错。
 *
 * 语料重建后没有降级映射、没有组合体、没有参数面：命中就是 1:1。
 *
 * @param {string} effect 效果名（实例键）
 * @param {ResolveOptions} [opts] 选项；传 `null` 等同于不传（缺省归一，不新增错误码）
 * @returns {ResolveResult} 解析结果
 * @throws {Error} 效果名不存在、type 不匹配、方向或参数不合法时抛错
 */
export function resolveEffect(effect: string, opts?: ResolveOptions | null): ResolveResult {
  const options: ResolveOptions = opts || {};
  const entry = getRegistryEntry(effect);
  if (!entry) {
    throw unknownEffectError(effect);
  }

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

  if (options.direction !== undefined) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受 ` +
        `direction="${escapeForMessage(options.direction)}"。要换方向请直接换带方向的键名` +
        `（例：entrance_fly_bottom / exit_zoom_out_right）；可用方向取值：${VALID_DIRECTIONS.join('、')}。`,
      ERROR_CODES.DIRECTION_REJECTED
    );
  }

  const requested = options.params || {};
  const requestedKeys = Object.keys(requested);
  const requestedDirectionKeys = requestedKeys.filter(isDirectionParamKey);
  if (requestedDirectionKeys.length > 0) {
    throw resolverError(
      'resolveEffect',
      `效果 "${escapeForMessage(effect)}" 的方向已折进动画键名（文档 §5），不再接受方向参数 ` +
        `${requestedDirectionKeys.map((key) => `"${escapeForMessage(key)}"`).join('、')}。`,
      ERROR_CODES.PARAMS_REJECTED
    );
  }

  const validated = validateParams(effect, entry, requested);
  const result: ResolveResult = {
    presetKeys: entry.presetKeys.slice(),
    templates: entry.presetKeys.map((presetKey) => getTemplateByPresetKey(presetKey)),
    warnings: [],
  };
  if (Object.keys(validated).length > 0) {
    result.params = validated;
  }
  return result;
}

/* ==========================================================================
 * 非契约兼容层（D-13 / D-16 / X-02）
 *
 * 下面五个符号**不属于** 6 个契约面（ANIMATION_REGISTRY / getRegistryEntry /
 * listEffects / getTemplateByPresetKey / resolveEffect / getEffectByPreset），
 * 只为兼容既有调用方而保留：
 *
 *   - src/animations/engine.ts 仍 import DIRECTION_PRESET_MAP /
 *     deriveDirectionFromParams / escapeTemplateValue / validateParamsForPresetKey；
 *   - src/animations/index.ts 仍 re-export listParamsKeysForPresetKey /
 *     validateParamsForPresetKey；src/slide.ts 仍 import escapeTemplateValue。
 *
 * 物理删除推迟到 Phase 03/04/05（D-16）：届时调用方全部迁完，才允许删。
 * ========================================================================== */

/**
 * 方向参数 ⇒ 模板键的落地表。
 *
 * 语料重建后**空表**：每个键名自带方向（`exit_zoom_out_bottom` 就是向下退出），
 * 不存在「同一效果换方向模板」这回事；查不到时就按默认模板渲染（那条路径本轮
 * 不可达：参数在 `resolveEffect()` 就已被拒）。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/engine.ts 的 `applyDirectionPreset()` 签名而保留；物理删除推迟到
 * Phase 03/04/05（D-16）。
 */
export const DIRECTION_PRESET_MAP: Record<
  string,
  Partial<Record<AnimationDirection, string>>
> = Object.create(null) as Record<string, Partial<Record<AnimationDirection, string>>>;

/**
 * 列出某个 presetKey 可用的参数键（字母序）。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/index.ts 的 re-export 而保留；物理删除推迟到 Phase 03/04/05（D-16）。
 *
 * @param {string} presetKey 模板键（实例键，如 entrance_fade）
 * @returns {string[]} 可用参数键；语料重建后恒为空数组
 */
export function listParamsKeysForPresetKey(presetKey: string): string[] {
  return Object.keys(paramsRulesForPresetKey(presetKey)).sort();
}

/**
 * 按 presetKey 校验并转义参数（presetKey 入口的参数面）。
 *
 * 取值规则与效果名入口共用 `validateParamsCore`；键的白名单是该 presetKey 命中的
 * 效果条目的 `paramsRules`（语料重建后为空，因此给任何参数都会报错）。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/engine.ts 与 src/animations/index.ts 的既有导入而保留；物理删除
 * 推迟到 Phase 03/04/05（D-16）。
 */
export function validateParamsForPresetKey(
  presetKey: string,
  params: Record<string, string>
): Record<string, string> {
  const rules = paramsRulesForPresetKey(presetKey);
  const known = Object.keys(rules).sort();
  return validateParamsCore(rules, params, 'validateParamsForPresetKey', (key) =>
    isDirectionParamKey(key)
      ? `presetKey "${escapeForMessage(presetKey)}" 的方向已折进键名（文档 §5），不再接受方向参数 ` +
        `"${escapeForMessage(key)}"。`
      : `presetKey "${escapeForMessage(presetKey)}" 不接受参数 "${escapeForMessage(key)}"。` +
        `该 presetKey 可用的参数：${known.length ? known.join('、') : '（无）'}。`
  );
}

/**
 * 从写法 B 的方向参数反推方向。
 *
 * 语料重建后方向折进键名，不存在参数编码方向的效果，因此恒返回 undefined
 * （引擎据此不换模板、也不告警）。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/engine.ts 的既有导入而保留；物理删除推迟到 Phase 03/04/05（D-16）。
 *
 * @param {string} effect 效果名
 * @param {Record<string,string>} params 方向参数（可为空）
 * @returns {AnimationDirection|undefined} 恒为 undefined
 */
export function deriveDirectionFromParams(
  effect: string,
  params: Record<string, string>
): AnimationDirection | undefined {
  void effect;
  void params;
  return undefined;
}

/**
 * 把调用方给的取值转义成可以安全写进占位符的文本。
 *
 * 回填 `__ID__` / `__SPID__` 等占位符时必须走这里，否则用户数据会被
 * PowerPoint 当成结构解析。
 *
 * @deprecated 非契约兼容符号（D-13）：不属于 6 个契约面，只为兼容
 * src/animations/engine.ts 与 src/slide.ts 的既有导入而保留；物理删除推迟到
 * Phase 03/04/05（D-16）。
 */
export function escapeTemplateValue(value: string): string {
  return encodeXmlEntities(value === undefined || value === null ? '' : String(value));
}
