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

- 第二轮代码评审的 WR-01：05-08 新增的写盘 catch 把**整页渲染**的异常都改写成「动画时序渲染失败」
  status: open
  **What:** `src/gen-xml.ts:2291-2301` 的 catch 覆盖整页渲染，与动画无关的失败也会被写成
  「ERROR: write() error: 第 1 页动画时序渲染失败：…」，并配一条只谈 `addAnimation()` 的 fixHint。
  实测：非法超链接 ⇒ 「第 1 页动画时序渲染失败：ERROR: 'hyperlink requires either ...'」。
  **为什么没修：** 这是 05-08 闭合上一轮 WR-02（写盘前缀统一为 `ERROR: write() error:`）时引入的
  副作用；本阶段的目标要求已达成、验证已 passed，改它属于新一轮修复工作（建议 `/gsd-code-review 05 --fix`）。
  **注意：** 原始原因仍完整出现在错误消息里，不会丢失；默认闸门开启时该路径仍然照常抛错。

- 第二轮代码评审的 WR-02：闸门关闭时渲染失败被折算成 `ok=true`，与公开类型契约相反
  status: open
  **What:** `src/gen-xml.ts:2222-2239`；公开契约要求「渲染失败时 `ok` 恒为 false」
  （`src/animations/validate.ts:129-134`、`src/core-interfaces.ts:2313-2316`、`types/index.d.ts:3131-3134`），
  但 `pptx.options.validateAnimations === false` 时渲染失败会落成 `ok=true`，summary 也不报错误计数，
  而 `write()` 依然抛错 ⇒ 预检结论与写盘结论相反。
  **为什么没修：** 同上，属 05-08 引入的边界问题；闸门默认开启时 `ok=false` 行为正确。
  **注意：** 只影响「显式关闭校验 + 渲染失败」这一条组合路径。

- 第二轮代码评审的 WR-03：校验上下文不做引擎的方向落地，R6/R7 对照的不是实际渲染的那张模板
  status: open
  **What:** `src/gen-xml.ts:2145-2163` 未调用引擎的方向落地（如 `applyDirectionPreset`），
  因此 `src/gen-xml.ts:2119-2121` 的「与引擎一致」注释不成立：实测 `fxWipeIn` + `--ppt-wipe-left`
  渲染出 `entr:29:0`，而校验上下文里仍是 `entr:22:4`。
  **为什么没修：** 两个 presetKey 都在注册表内，R6 判定仍然正确，不会误杀；属于口径与注释层面的偏差。
  **注意：** 若将来让 R6 比较「实际渲染的模板」，必须先补方向落地，否则会误判。
