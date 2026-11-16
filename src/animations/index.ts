/**
 * 动画模板库的对外出口 —— 只是一层 barrel（再导出），不是第二个查询权威。
 *
 * 边界（锁定决策）：
 *
 *   - D-15：库侧的查询面就是 `resolveEffect` / `getTemplateByPresetKey` / `listEffects`
 *     三个函数，加上注册表本体 `ANIMATION_REGISTRY` 与单条查表 `getRegistryEntry`；
 *     这个文件不增删任何一个对外导出。
 *   - D-16：本阶段只交付内部资产层，对外的 `slide.addAnimation` 属 Phase 4；
 *     这里不出现任何用户可见的调用入口。
 *   - D-14：存储形态是 TS 模块 + 字符串常量，运行时不得读文件；因此
 *     `MANIFEST.json` 不会被库代码在运行时读取（它是给 Phase 5 与工具链看的产物）。
 *
 * 查找逻辑一律留在 `registry.ts`：库内部模块请直接 `import … from './registry'`，
 * 不要绕经这里，也不要在这里补一层索引或缓存 —— 那会让「谁说了算」变成两处。
 */

export {
  ANIMATION_REGISTRY,
  getRegistryEntry,
  resolveEffect,
  getTemplateByPresetKey,
  listEffects,
} from './registry';
