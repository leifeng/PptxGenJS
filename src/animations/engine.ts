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
 *     效果相关的 `cTn@id` 从 3 起顺序分配；grpId 从 0 起按效果顺序递增；
 *     计数器不跨调用续接。
 *   - D3-07：`<p:bldLst>` 每效果一条 `<p:bldP spid grpId animBg="1"/>`。
 *   - D3-14：`delay` 只落最内层行为 par 的 `<p:cond delay="…">`，中层 par 的 cond 固定 0。
 *   - D3-16：`duration` 必填，缺失即报错并给出该模板的 `defaultDuration` 作建议值。
 *   - D3-17：模板的三层 par 骨架原样保留，引擎只做 **token 级**替换 ——
 *     `__ID__` / `__SPID__` / `__GRPID__` / `__NODETYPE__` / `__DUR__` /
 *     `__DELAY__`；**不重建任何 `<p:cTn>`**，否则会丢掉模板自带的
 *     accel / decel / nodePh 等属性。
 *
 * 查找逻辑一律留在 `registry.ts`：效果名走 `resolveEffect`、presetKey 走
 * `getTemplateByPresetKey`；本文件不另建查询入口，也不加索引或缓存 ——
 * 那会让「谁说了算」变成两处。
 */

import { entranceTemplates } from './entrance';
import { emphasisTemplates } from './emphasis';
import { exitTemplates } from './exit';
import { pathTemplates } from './path';
import { escapeTemplateValue, getTemplateByPresetKey, resolveEffect } from './registry';
import type { AnimationTemplate } from './registry';
import { NODE_TYPE_BY_TRIGGER } from './trigger';
import type { AnimationTrigger } from './trigger';
import { SLIDE_OBJECT_TYPES } from '../core-enums';
import type { AnimationConfig, ISlideObject } from '../core-interfaces';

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
  /** 校验并转义后的模板参数（Phase 3 只透传，Phase 4 写 inline style，D3-15）。 */
  params: Record<string, string>;
  /** 缓动（Phase 3 只透传，不进 `<p:timing>`，D3-15）。 */
  easing?: string;
}

/** 模板分类表（按 presetClass 分文件，与 `registry.ts` 同源）。 */
const TEMPLATE_TABLES: Record<string, Record<string, AnimationTemplate>> = {
  entr: entranceTemplates,
  emph: emphasisTemplates,
  exit: exitTemplates,
  path: pathTemplates,
};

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

/** `<p:timing>` 外壳的固定部分（tmRoot=1、mainSeq=2，D3-05 / D3-06）。 */
const TIMING_HEAD =
  '<p:timing><p:tnLst><p:par>' +
  '<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">' +
  '<p:childTnLst><p:seq concurrent="1" nextAc="seek">' +
  '<p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst>';

const TIMING_BODY_CLOSE =
  '</p:childTnLst></p:cTn></p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>';

const TIMING_TAIL = '</p:bldLst></p:timing>';

/** 引擎自产的错误（契约 `ERROR: <api>() error: <原因>`，D3-04）。 */
function engineError(reason: string): Error {
  return new Error(`ERROR: genXmlAnimation() error: ${reason}`);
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
 * 把配置归一成数组。
 *
 * 单对象 → 单元素数组；空数组 → 抛错（意图不明确，抛错比猜一个更诚实）。
 *
 * @param {AnimationConfig|AnimationConfig[]} config 调用方给的配置
 * @returns {AnimationConfig[]} 配置数组
 */
function normalizeConfig(config: AnimationConfig | AnimationConfig[]): AnimationConfig[] {
  if (Array.isArray(config)) {
    if (config.length === 0) {
      throw engineError('动画配置为空（至少要给一个效果）。');
    }
    for (let index = 0; index < config.length; index++) {
      const item = config[index];
      if (!item || typeof item !== 'object') {
        throw engineError(`动画配置数组第 ${index + 1} 项不是对象。`);
      }
    }
    return config.slice();
  }
  if (!config || typeof config !== 'object') {
    throw engineError('动画配置必须是对象或对象数组。');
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
 * @returns {number} 目标 spid
 */
function resolveTargetSpid(host: AnimationHost, elId: string): number {
  if (typeof elId !== 'string') {
    throw engineError(`目标 ID 必须是字符串，收到 ${typeof elId}。`);
  }
  if (elId.length === 0) {
    throw engineError('目标 ID 不能为空字符串。');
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
    throw engineError(`页面上找不到自定义 ID "${escapeForMessage(elId)}" 对应的对象。`);
  }
  if (hits.length > 1) {
    throw engineError(
      `自定义 ID "${escapeForMessage(elId)}" 在同一页上命中 ${hits.length} 个对象（同一页的自定义 ID 必须唯一）。`
    );
  }

  const hit = hits[0];
  const type = hit.object ? hit.object._type : undefined;
  if (type && UNSUPPORTED_TARGET_TYPES.indexOf(type) !== -1) {
    throw engineError(
      `目标 ID "${escapeForMessage(elId)}" 命中的是 ${type} 类型对象，这类对象的编号与「对象索引 + 2」不同源，` +
        `暂不支持作为动画目标。`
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
 * @returns {AnimationTemplate} 模板元数据
 */
function templateMetaFor(presetKey: string): AnimationTemplate {
  for (const className of Object.keys(TEMPLATE_TABLES)) {
    const table = TEMPLATE_TABLES[className];
    if (Object.prototype.hasOwnProperty.call(table, presetKey)) {
      return table[presetKey];
    }
  }
  throw engineError(`模板键 "${escapeForMessage(presetKey)}" 不在模板库里。`);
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
 * 解析一条配置的效果。
 *
 * D3-20：效果名与 presetKey 是同一个行为的两条入口，二选一。
 * **注册表抛出的错误原样上抛**，引擎不 catch、不改写前缀（T-03-08）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {ResolvedEffect} 解析结果
 */
function resolveEffectConfig(config: AnimationConfig): ResolvedEffect {
  const effect = config.effect;
  const presetKey = config.presetKey;
  const hasEffect = typeof effect === 'string' && effect.length > 0;
  const hasPresetKey = typeof presetKey === 'string' && presetKey.length > 0;

  if (hasEffect && hasPresetKey) {
    throw engineError('effect 与 presetKey 只能给一个（两个入口指向同一个效果，D3-20）。');
  }
  if (!hasEffect && !hasPresetKey) {
    throw engineError('配置里既没有 effect 也没有 presetKey，无法解析效果。');
  }

  if (hasPresetKey) {
    const key = presetKey as string;
    const template = getTemplateByPresetKey(key);
    templateMetaFor(key);
    return { templates: [template], presetKeys: [key], warnings: [], params: {} };
  }

  const resolved = resolveEffect(effect as string, {
    type: config.type,
    params: config.params,
  });
  return {
    templates: resolved.templates,
    presetKeys: resolved.presetKeys,
    warnings: resolved.warnings || [],
    params: resolved.params || {},
  };
}

/**
 * 取 `duration`（毫秒）。
 *
 * D3-16：必填，缺失即报错并带上该模板的 `defaultDuration` 作建议值；
 * 非法值（NaN / Infinity / < 1 / 非整数）同样报错。
 *
 * @param {AnimationConfig} config 一条配置
 * @param {number} defaultDuration 该模板的默认时长
 * @returns {number} 时长（毫秒）
 */
function resolveDuration(config: AnimationConfig, defaultDuration: number): number {
  const duration = config.duration;
  if (isMissing(duration)) {
    throw engineError(
      `duration 必填（文档 §2.1）：该模板的默认时长是 ${defaultDuration}ms，请显式给出 duration。`
    );
  }
  if (
    typeof duration !== 'number' ||
    !Number.isFinite(duration) ||
    duration < 1 ||
    !Number.isInteger(duration)
  ) {
    throw engineError(
      `duration 必须是 ≥ 1 的整数毫秒值，收到 ${String(duration)}；` +
        `该模板的默认时长是 ${defaultDuration}ms。`
    );
  }
  return duration;
}

/**
 * 取 `delay`（毫秒，缺省 0）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {number} 延迟（毫秒）
 */
function resolveDelay(config: AnimationConfig): number {
  const delay = config.delay;
  if (isMissing(delay)) {
    return 0;
  }
  if (typeof delay !== 'number' || !Number.isFinite(delay) || delay < 0) {
    throw engineError(`delay 必须是 ≥ 0 的毫秒值，收到 ${String(delay)}。`);
  }
  return delay;
}

/**
 * 取 `trigger`（缺省 `click`）。
 *
 * @param {AnimationConfig} config 一条配置
 * @returns {AnimationTrigger} 触发方式
 */
function resolveTrigger(config: AnimationConfig): AnimationTrigger {
  const trigger = config.trigger;
  if (isMissing(trigger)) {
    return 'click';
  }
  if (
    typeof trigger !== 'string' ||
    !Object.prototype.hasOwnProperty.call(NODE_TYPE_BY_TRIGGER, trigger)
  ) {
    throw engineError(
      `trigger 只能是 click / meantime / auto，收到 "${escapeForMessage(String(trigger))}"。`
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
}

/**
 * 把一个模板回填成可用的 XML 片段。
 *
 * 只做 **token 级**替换，不重建任何 `<p:cTn>`（D3-17 / T-03-17）：
 * 模板自带的 accel / decel / nodePh 等属性必须原样保留。
 *
 * @param {string} template 模板正文
 * @param {TemplateValues} values 回填取值
 * @param {{current: number}} counter `cTn@id` 计数器（D3-06）
 * @returns {string} 回填后的片段
 */
function renderTemplate(
  template: string,
  values: TemplateValues,
  counter: { current: number }
): string {
  let xml = template;

  // `__DELAY__` 按位置替换：以 `presetID=` 出现位置为界，
  // 之前的（中层 par）固定 0，之后的（最内层行为 par）才是配置值（D3-14）。
  const presetPos = xml.indexOf('presetID=');
  xml = xml.replace(/__DELAY__/g, (match: string, offset: number) => {
    const value = presetPos === -1 || offset < presetPos ? '0' : String(values.delay);
    return escapeTemplateValue(value);
  });

  // `__ID__` 按出现先后顺序取同一个计数器的下一个值（D3-06）。
  xml = xml.replace(/__ID__/g, () => {
    const id = counter.current;
    counter.current += 1;
    return escapeTemplateValue(String(id));
  });

  xml = xml.replace(/__SPID__/g, () => escapeTemplateValue(String(values.spid)));
  xml = xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)));
  xml = xml.replace(/__NODETYPE__/g, () => escapeTemplateValue(values.nodeType));
  xml = xml.replace(/__DUR__/g, () => escapeTemplateValue(String(values.duration)));

  return xml;
}

/**
 * 拼装引擎入口。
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
  const configs = normalizeConfig(config);
  const spid = resolveTargetSpid(host, elId);

  const warnings: string[] = [];
  const params: Record<string, string> = {};
  const segments: string[] = [];
  const builds: string[] = [];
  const counter = { current: 3 };
  let grpId = 0;
  let easing: string | undefined;

  for (const item of configs) {
    const resolved = resolveEffectConfig(item);
    const meta = templateMetaFor(resolved.presetKeys[0]);
    const duration = resolveDuration(item, meta.defaultDuration);
    const delay = resolveDelay(item);
    const trigger = resolveTrigger(item);
    const nodeType = NODE_TYPE_BY_TRIGGER[trigger];

    for (const template of resolved.templates) {
      segments.push(renderTemplate(template, { spid, grpId, nodeType, duration, delay }, counter));
    }

    // D3-07 / D3-23：每效果一条 `<p:bldP>`；combo 展开成多段 par 时共用同一个 grpId。
    builds.push(
      `<p:bldP spid="${escapeTemplateValue(String(spid))}" grpId="${escapeTemplateValue(
        String(grpId)
      )}" animBg="1"/>`
    );

    for (const warning of resolved.warnings) {
      warnings.push(warning);
    }
    Object.assign(params, resolved.params);
    grpId += 1;

    if (!easing && typeof item.easing === 'string') {
      easing = item.easing;
    }
  }

  const xml = TIMING_HEAD + segments.join('') + TIMING_BODY_CLOSE + builds.join('') + TIMING_TAIL;

  return { xml, warnings, params, easing };
}
