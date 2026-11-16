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
 */
const REGISTRY_SEED: EffectMapping[] = [
  {
    effect: 'fadeIn',
    type: 'in',
    presetKeys: ['entr:10:0'],
    match: 'exact',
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
