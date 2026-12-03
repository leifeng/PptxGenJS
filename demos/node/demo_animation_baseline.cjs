/**
 * demos/node/demo_animation_baseline.cjs —— demo 基线常量的**单一真相源**
 * （D5-03 / D5-09）。
 *
 * 为什么单独一个 CJS 模块：
 *   - `demos/node/package.json` 是 `type: module`，demo（demo_animation.js）
 *     又有顶层 await ⇒ 它的模块图是 ESM；
 *   - `tests/animation-phase05-audit.test.cjs` 是 CJS（`require`），且测试文件
 *     跑在仓库根（不在 demos/node 下）；
 *   - 两边都要读同一组基线常量 ⇒ 常量必须落在一个**两边都能加载**的位置上，
 *     而 CJS 是唯一交集（ESM 可以默认导入 CJS；CJS 不能 require 一个带顶层
 *     await 的 ESM 脚本）。
 *
 * 纪律：
 *   - 本模块**自己算** EFFECT_COUNT（读注册表的 `listEffects()` 的长度），
 *     不抄任何字面量；模块内不出现注册表效果数 / 页数 / 效果总数任何一个字面量。
 *   - 本模块**没有** CLI 块、不调用 `process.exit`、不写盘 —— 被 `require` 时
 *     绝不退出宿主进程（与 scripts/gen-animation-templates.cjs 的导出面纪律一致）。
 *   - 导出面必须先于任何 CLI 块赋值；这里没有 CLI 块，赋值就是文件尾部。
 *
 * 导出面（恰五个符号，多一个都算破坏契约）：
 *   - EFFECT_COUNT          注册表里的效果数（自己算出）
 *   - SCENARIO_PAGE_COUNT   demo 里那 5 页定点检查场景页
 *   - SCENARIO_EFFECT_COUNT 场景页上挂的 8 个效果
 *   - EXPECTED_PAGE_COUNT   = SCENARIO_PAGE_COUNT + EFFECT_COUNT
 *   - EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + SCENARIO_EFFECT_COUNT
 */

'use strict';

const path = require('path');

// 从仓库源码直接加载注册表：不依赖 dist/，也不需要先 npm run build。
// loader 就是测试用的那一个 —— 进程内把 .ts 转成 JS 求值。
const { loadTsModule } = require(path.join(__dirname, '..', '..', 'tests', 'load-animation-module.cjs'));

const { listEffects } = loadTsModule('src/animations/registry.ts');

/** 注册表里的效果数（自己算，不抄字面量）。 */
const EFFECT_COUNT = listEffects().length;

/** demo 里那 5 页定点检查场景页（页 1..5）。 */
const SCENARIO_PAGE_COUNT = 5;

/** 场景页上挂的 8 个效果。 */
const SCENARIO_EFFECT_COUNT = 8;

/** 整篇应有的页数 = 场景页 + 每个注册表效果一页。 */
const EXPECTED_PAGE_COUNT = SCENARIO_PAGE_COUNT + EFFECT_COUNT;

/** 整篇应有的效果总数 = 注册表效果数 + 场景页那 8 个。 */
const EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + SCENARIO_EFFECT_COUNT;

module.exports = {
  EFFECT_COUNT,
  SCENARIO_PAGE_COUNT,
  SCENARIO_EFFECT_COUNT,
  EXPECTED_PAGE_COUNT,
  EXPECTED_EFFECT_TOTAL,
};
