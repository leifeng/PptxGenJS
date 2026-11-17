/**
 * 触发表 —— 只放「触发方式」与它的 nodeType 映射，不放别的。
 *
 * 边界（锁定决策）：
 *
 *   - D3-10：触发语义只靠内层行为节点上的 `<p:cTn nodeType>` 区分 ——
 *     `clickEffect` / `withEffect` / `afterEffect`；`stCondLst` 沿用模板的
 *     `<p:cond delay="…"/>`，库不自己发明 `evt` 引用条件。
 *   - D3-11 / D3-12：嵌套树（哪个效果挂到哪个 click 组、页内首个效果是不是
 *     `afterEffect`）由 Phase 3 的 03-03 计划实现；本文件此刻只提供词表与映射。
 *
 * 查表逻辑一律留在 `registry.ts`；这里只有常量，不建索引、不加缓存。
 */

/** 触发方式。 */
export type AnimationTrigger = 'click' | 'meantime' | 'auto';

/** 触发方式 ⇒ 内层行为节点上的 `nodeType`（D3-10）。 */
export const NODE_TYPE_BY_TRIGGER: Record<AnimationTrigger, string> = {
  click: 'clickEffect',
  meantime: 'withEffect',
  auto: 'afterEffect',
};
