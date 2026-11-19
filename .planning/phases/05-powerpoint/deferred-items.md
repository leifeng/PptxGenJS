# Deferred Items

本阶段执行中发现的**超出本计划范围**的问题：只登记，不修。

- src/animations/registry.ts 存在 22 处 eslint 报错（HEAD 上就有的存量债，不是 05-01 引入的）
  status: open
  **What:** `node node_modules/eslint/bin/eslint.js src/animations/registry.ts` 报 22 个 error：
  35 行 `PRESET_CLASS` 导入未使用、102 行 `T[]` 复杂类型写法、1487/1685/1686 行
  `indexOf(...)=0` 应改 `startsWith`、1493/2356/2371 行 `Object.assign` 应改对象展开、
  1816 行 `keys.sort()` 缺 compare 参数、1826 行 `String(value)` 的 `[object Object]` 风险、
  1833/1849/1889/2025/2094/2328 行 `indexOf()!==-1` 应改 `includes()`、
  1945/2031/2041/2097/2128 行 `Object.prototype.hasOwnProperty.call` 应改 `Object.hasOwn`、
  2007 行 `type` 应改 `interface`。
  **为什么没修：** 计划要求 `getRegistryEntry` / `listEffects` / `resolveEffect` /
  `getTemplateByPresetKey` 四行**逐字节不变**，顺手 `--fix` 会把整份文件改掉；
  修这些存量错误属于另一个计划的范围。
  **注意：** 其中 `Object.hasOwn` 一族与本仓库 tsconfig 的 `lib`（es2015/es2017.object，
  没有 es2022.object）冲突 —— 想批量改这一族，得先动 tsconfig 的 lib，属于架构级决定。

- src/gen-xml.ts 与 src/slide.ts 存在 7 处 eslint 报错（HEAD 上就有的存量债，不是 05-02 引入的）
  status: open
  **What:** `node node_modules/eslint/bin/eslint.js src/gen-xml.ts src/slide.ts` 报 7 个 error：
  gen-xml.ts 1969 行 `indexOf(...) !== -1` 应改 `includes()`（在 `buildSlideTimingXml()` 里，与 05-02 新增的闸门代码无关）；
  slide.ts 368 行 `getAnimationWarnings()` 里的 `indexOf`、408 行 `validateAnimationEntries` 未使用 `this`、
  472 行多余的类型断言、528 / 563 / 564 行模块级 `indexOf` 应改 `includes()`。
  **为什么没修：** 这些行都不是 05-02 改的；顺手 `--fix` 会把整份文件重排，
  与 05-01 在 `src/animations/registry.ts` 上遇到的情况一样（当时已回退并登记）。
  **注意：** 05-02 新增的代码本身 eslint 零 error（仓库 lint 闸门在 05-02 之前就是红的）。

