/**
 * 动画库的对外出口 —— 只是一层 barrel（再导出），不是第二个查询权威。
 *
 * 边界（锁定决策）：
 *
 *   - D-15：库侧的查询面就是 `resolveEffect` / `getTemplateByPresetKey` / `listEffects`
 *     三个函数，加上注册表本体 `ANIMATION_REGISTRY` 与单条查表 `getRegistryEntry`；
 *     Phase 2 期间这个文件不增删任何一个对外导出。
 *   - Phase 3（口径改写）：本阶段起本文件**开始**增加对外导出 ——
 *     `buildAnimationTiming`（拼装引擎的唯一入口）与触发表类型
 *     `AnimationTrigger`；03-04 再加参数校验面（`validateAnimationConfig`）与
 *     家族映射表（`TYPE_TO_PRESET_CLASS` / `PRESET_CLASS_TO_TYPE`）。
 *     查找逻辑仍然全部留在 `registry.ts`；这里不加索引、不加缓存 ——
 *     那会让「谁说了算」变成两处。
 *   - D3-39（单实例键入口）：查询面只接受实例键（`entrance_fade`），
 *     三元组（`entr:10:0`）只是注册表属性、不可作为入参键；效果名与 presetKey
 *     塌缩成同一入口，不再有第二条按 presetKey 取模板的路径。
 *   - D3-38（params 面永久关闭）：本文件不再导出任何按 presetKey 列参数键 /
 *     校验参数的函数 —— 参数面在注册表与引擎里都被拒，没有透传出口。
 *   - Phase 4（04-01）：再加整页拼装面（`buildPageAnimationTiming` /
 *     `preparePageEffects`）—— 写盘时把本页收集到的动画条目汇成**一棵**
 *     `<p:timing>`。它跟 `buildAnimationTiming`（单目标旧入口）并列，
 *     两者都只是引擎入口，不解析目标、不读页面状态。
 *   - D-16：对外的用户可见动画 API（`slide.addAnimation`）属 Phase 4；
 *     这里不出现任何用户可见的调用入口。
 *   - D-14：存储形态是 TS 模块 + 字符串常量，运行时不得读文件；因此
 *     `MANIFEST.json` 不会被库代码在运行时读取（它是给 Phase 5 与工具链看的产物）。
 *
 * 查找逻辑一律留在 `registry.ts`：库内部模块请直接 `import … from './registry'`，
 * 不要绕经这里，也不要在这里补一层索引或缓存 —— 那会让「谁说了算」变成两处。
 */

export {
  ANIMATION_REGISTRY,
  getEffectByPreset,
  getRegistryEntry,
  resolveEffect,
  getTemplateByPresetKey,
  listEffects,
} from './registry';

export {
  buildAnimationTiming,
  buildPageAnimationTiming,
  prepareEffects,
  preparePageEffects,
  validateAnimationConfig,
  TYPE_TO_PRESET_CLASS,
  PRESET_CLASS_TO_TYPE,
  EASING_VALUES,
} from './engine';
export type { AnimationBuildResult, AnimationHost, AnimationFamily } from './engine';
export type { AnimationTrigger } from './trigger';

// Phase 5（05-01）：校验面 —— 纯函数，只读页面 XML 与模板注册表，
// 返回一份七条规则的清单，从不抛错（抛错的门禁是 05-02 的事）。
export { validateAnimationTiming } from './validate';
export type {
  AnimationValidationContext,
  AnimationValidationContextEffect,
  AnimationValidationEffect,
  AnimationValidationReport,
  AnimationValidationRuleResult,
  AnimationValidationStatus,
  AnimationValidationTrigger,
  AnimationValidationViolation,
} from './validate';
