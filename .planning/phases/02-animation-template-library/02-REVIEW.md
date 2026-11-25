---
phase: 02-animation-template-library
reviewed: 2026-11-25T06:02:00Z
depth: standard
files_reviewed: 7
files_reviewed_list:
  - package.json
  - scripts/assert-animation-templates.cjs
  - scripts/assert-publish-surface.cjs
  - scripts/assert-registry-contract.cjs
  - scripts/compare-wps-corpus.cjs
  - scripts/gen-animation-templates.cjs
  - src/animations/registry.ts
findings:
  critical: 0
  warning: 7
  info: 14
  total: 21
  necessity: 1
status: issues_found
---

## Summary

- **审查对象**：Phase 02「动画模板库与效果命名映射」执行期改动，提交区间 `7e2b18b7..56d540ea`（`git diff --stat` 实证改动 17 个文件，与 lead 给定清单一致）。
- **基线口径（本轮唯一有效事实）**：103 个模板键 / 104 个语料页 / entr 56 · emph 22 · exit 24 · path 1；导出面 11 个运行时符号；五个生成文件 = `src/animations/{entrance,emphasis,exit,path}.ts` + `src/animations/MANIFEST.json`。旧的「117 效果名 / 168 模板 / 82 容器」口径已作废(VOID)，本报告不引用。
- **源文件审查范围（7 个）**：`package.json`、`scripts/assert-animation-templates.cjs`、`scripts/assert-publish-surface.cjs`、`scripts/assert-registry-contract.cjs`、`scripts/compare-wps-corpus.cjs`、`scripts/gen-animation-templates.cjs`、`src/animations/registry.ts`。按 D-03 剔除 `.planning/**`、`ROADMAP.md`、`STATE.md`、`*-SUMMARY.md`；这 8 个规划件已作为**事实核对依据**读取，IN-13 / IN-14 两条指向它们（属计划文档层，非源码缺陷）。
- **校验证据（只读命令，退出码全为 0）**：`node scripts/gen-animation-templates.cjs --check`、`node scripts/compare-wps-corpus.cjs --check`、`node scripts/assert-animation-templates.cjs --all`、`node scripts/assert-registry-contract.cjs`、`node scripts/assert-publish-surface.cjs`、`npx tsc --noEmit -p tsconfig.json`。
- **结论**：Critical 0 / Warning 7 / Info 14（total 21），其中 necessity 1（WR-06，计入 Warning 子集，不计入 total）。
- **安全性**：本阶段无外部输入面、无鉴权、无反序列化路径；唯一接触外部取值的通道（错误文案回显）已做 XML 实体转义（`src/animations/registry.ts:310-312`、`849-851`），无注入面。未运行 fallow 结构化分析（工具不可用），故本报告只有 Narrative Findings。
- **处置建议（供本阶段裁决）**：建议**本阶段 open**：WR-01、WR-02、WR-04、WR-05（均在本阶段已改动的 4 个文件内，改动面小、直接影响阶段门禁可信度）；建议 **deferred 到 Phase 03/04/05**：WR-03、WR-06、WR-07（属框架形态与 API 演化议题，改动会牵动 11 符号导出面与既有契约）；Info 全部 deferred（仅记录，不在本阶段修）。

## Warnings

### WR-01: 未知或拼错的旗标会静默走写盘分支，覆盖 5 个受跟踪生成物

**File:** scripts/gen-animation-templates.cjs:921-938
**Issue:** `main(argv)` 只用 `const checkOnly = argv.indexOf('--check') !== -1;`（921-922）判断是否只读，任何其它旗标（`--chek`、`--check=all` 的拼写错误，或将来新增的未被识别的旗标）都会落进 else 分支 → `generateAll()`（929）+ `fs.writeFileSync(absolute, files[relativePath], 'utf8')`（933）覆盖 `src/animations/{entrance,emphasis,exit,path}.ts` 与 `MANIFEST.json` 五个**受 git 跟踪**的文件，且不打印任何提示。本阶段的核心不变量恰恰是「五个生成物来自同一次生成批次（mtime 窗口 GENERATED_BATCH_WINDOW_MS，见 797-806）」与「生成物零手改」；一次误敲旗标就会静默破坏这两个不变量（生成物内容可由 `npm run gen:animations` 重生成，但手改过的差异会被无声覆盖）。
**Fix:** 把旗标解析改成白名单：`main(argv)` 先扫描 argv，除 `--check`（及将来显式支持的项）外出现任何其它参数就打印 usage 并以退出码 2 退出，**绝不**进入写盘分支。

### WR-02: 恒真断言 —— 「distinct bodies」分支从不统计去重后的正文

**File:** scripts/gen-animation-templates.cjs:506-516
**Issue:** 第 506 行已用 `if (total !== EXPECTED_LIBRARY_TOTAL)` 校验过 total（`EXPECTED_LIBRARY_TOTAL = 103`，第 93 行），第 511 行又用 `if (total !== EXPECTED_CORPUS_BODIES)` 比较**同一个变量、同一数值**（`EXPECTED_CORPUS_BODIES = 103`，第 98 行），因此该分支恒不成立；而 513-514 行的文案宣称 `the library stores N distinct bodies`。真实 distinct-body 属性只由 `scripts/compare-wps-corpus.cjs` 在**语料侧**统计（输出 `bodies=103`），生成器自身对「103 条模板正文两两不同」没有任何断言 —— 文案与实际覆盖的属性错位。
**Fix:** 要么真去重后断言（如对新生成的 `xml` 取 `Set` 后比较 size），要么删除 511-516 并在注释里明确「正文去重属性由 `compare-wps-corpus.cjs --check` 把关」。

### WR-03: `assertNothingWritten` 第 2/3 道检查复用错误文案，把「过期/不同批」误报为「--check 改了文件」

**File:** scripts/gen-animation-templates.cjs:797-816
**Issue:** 第 2 道检查（五个生成物 mtime 不在同一批次窗口，797-806）与第 3 道检查（生成物比来源语料旧，808-816）的失败文案，与第 1 道（真的被本进程改动，790-794）**逐字相同**：`--check modified <file>（--check 必须只读）`。但第 2/3 道的真实触发条件是「生成物不是同一次生成的产物」与「生成物比语料旧」，与 --check 是否写盘无关；排查者会被文案直接引向错误的根因（明明 --check 什么都没写）。
**Fix:** 三道检查各给专属文案；只有第 1 道保留「--check modified」措辞，第 2/3 道分别写「生成物不来自同一批次」与「生成物早于来源语料」。

### WR-04: 受跟踪的生成物 KEY-MAPPING.md 在 --check 模式下从不被比对，可静默漂移

**File:** scripts/compare-wps-corpus.cjs:235-270
**Issue:** 脚本在内存里重建整份对照报告（235-268），只在**非** --check 时才写盘（`if (!checkOnly) fs.writeFileSync(OUTPUT, report, 'utf8');`，270），从不把重建结果与已入库的 `specs/wps-office-animation/KEY-MAPPING.md` 比对（该文件已被 git 跟踪）。而本阶段的 AC 对照表 `scripts/assert-animation-templates.cjs:314` 明写「KEY-MAPPING.md 同理由语料闸门把关」—— 承诺与实现不符：语料闸门只比 corpus / spec / MANIFEST，不比这个生成物。结果是：任何手改或过期都能静默通过 --check。
**Fix:** 在 --check 分支里把内存重建的 report 与已入库文件做逐字节比对，不一致时报出首个差异行，使「生成物 + 闸门」闭环。

### WR-05: resolveEffect 的第二参传 null 会抛裸 TypeError，绕过文档化的错误契约

**File:** src/animations/registry.ts:689-695
**Issue:** `export function resolveEffect(effect: string, opts: ResolveOptions = {})` 的默认值只对 undefined 生效；传 null 时会在第 695 行 `if (opts.type !== undefined)` 上抛 `TypeError: Cannot read properties of null (reading 'type')` —— 不是文档化的 `ERROR: resolveEffect() error: [E-ANIM-1xx] ...` 形态，也没有 `error.code`，下游按错误码分支拿不到任何信息。该路径真实可达：仓库 `tsconfig.json:3` 是 `strictNullChecks: false`，`resolveEffect('exit_fade', null)` 在 TypeScript 侧同样类型合法。
**Fix:** 把第二参改成 `opts?: ResolveOptions | null` 并在函数体开头归一（`const options = opts || {};`，后续全部改用 options）；或在 689 行显式判空并走 `resolverError('resolveEffect', ...)`。

### WR-06: necessity / Generality without instantiation —— paramsRules 参数机制零实例化，形状与数值校验分支永不执行

**File:** src/animations/registry.ts:114, src/animations/registry.ts:176-199, src/animations/registry.ts:336-355, src/animations/registry.ts:440-448
**Category:** necessity
**Issue:** 103 条注册表条目的构造循环（180-199）只写 effect / type / presetKeys / presetClass / presetId / presetSubtype / directionEncoding / match / defaultFill / defaultDuration / source，**从不写 paramsRules**；因此 `paramsRulesForPresetKey()`（440-448）恒返回空表，`validateParamsCore`（358-433）的 `hasOwnProperty` 分支总是先抛 PARAMS_REJECTED，其后的 `PARAM_VALUE_PATTERNS` 形状校验与数值 min/max 校验**永不执行**。即 `EffectMapping.paramsRules`、`ParamRule` 类型、`PARAM_VALUE_PATTERNS` 表这三样「参数白名单机制」在本栈零实例化 —— 属「泛化未被实例化」。当前这些分支不产生错误行为（永远提前抛错），但它们让读者以为「参数已按白名单校验过」，且会让 Phase 03 误以为可直接复用一条已在跑的机制。
**Fix:** 保留接口但显式标注未启用（例：在 `EffectMapping.paramsRules` 上注明「Phase 02 未启用：103 条条目均无 paramsRules」），或在 `validateParams` 的错误文案里不宣称已做形状/数值校验；真正落地面留给 Phase 03。移除与否属人的范围决策，不是缺陷修复。

### WR-07: 错误码挂在 Error 实例上但返回类型不可见，类型面上无法按码分支

**File:** src/animations/registry.ts:297-307
**Issue:** `function resolverError(api: string, reason: string, code?: string): Error` 通过类型断言 `(error as Error & { code?: string }).code = code;`（304）把错误码挂到 Error 实例上，但签名仍返回 Error，TypeScript 侧 `err.code` 不可见。下游要按 `E-ANIM-101`..`E-ANIM-107` 分支只能再写一次断言或退化为 any，削弱了 D-10 错误契约的类型保证（守卫脚本 `scripts/assert-registry-contract.cjs:350` 也只能靠 JS 运行时读 `.code` 才能验到）。
**Fix:** 定义 `export interface ResolverError extends Error { code?: string }`（或 `AnimationError`），让 `resolverError` 的返回类型带上 `code`；对外仍可只导出 11 个运行时符号，类型声明走 `types` 通道不新增运行时导出。

## Info

### IN-01: 死代码 —— comboPresetKeys 恒为空集，其组合体分支不可达

**File:** src/animations/registry.ts:600-611, src/animations/registry.ts:654-660
**Issue:** 每条条目的 `presetKeys` 恒为单元素数组（`presetKeys: [key]`，第 188 行），所以 `comboPresetKeys()`（600-611）永远返回空 Set，`getEffectByPreset` 里的 comboKeys 循环（654-660）永不命中。函数未导出（不在 11 个运行时导出面内），其上方注释（597-599）也自认「这张集合恒为空」—— 属本阶段新增的不可达分支。
**Fix:** 删除 `comboPresetKeys` 与 654-660 的循环，或把它改写成一条显式断言（「注册表内不存在多模板条目」），把死代码转成守卫。

### IN-02: 注册表以可变活对象导出，103 条不变量可被调用方改写

**File:** src/animations/registry.ts:176-178, src/animations/registry.ts:456-467
**Issue:** `ANIMATION_REGISTRY` 用 `Object.create(null)` 构造但未冻结；`getRegistryEntry` 返回注册表里的**活对象**（守卫 `scripts/assert-registry-contract.cjs:281-284` 还断言 `entry === registry[key]`，等于依赖调用方不改写）。任何调用方拿到 entry 后改写 presetKeys / presetId，解析面即被污染，库容 103 与族计数 56/22/24/1 不再成立。
**Fix:** 对 `ANIMATION_REGISTRY` 做 `Object.freeze`（浅冻结 + 冻结每个 entry 与其 presetKeys 数组），或让 `getRegistryEntry` 返回只读副本。

### IN-03: CLI 把全库逐条断言跑了两遍，且 usage 出口码与其它脚本不一致

**File:** scripts/assert-animation-templates.cjs:1330-1344
**Issue:** `main()` 先调 `assertAllTemplates()`（1336），随后 `probeLibrary()` 内部又调一次（1281）—— 同一进程内 103 条模板的逐条断言跑两遍（结论一致，模板记录有缓存，属纯重复开销）。另外缺 `--all` 时把 usage 写到 stdout 并返回退出码 2，与其它三个脚本「统一前缀 + exit 1」的错误契约不同。
**Fix:** `main()` 直接调 `probeLibrary()`（它已含 `assertAllTemplates`），或让 `probeLibrary` 接受已算好的结果；usage 改走 stderr 并统一退出码。

### IN-04: 四个新探针函数超 50 行，probeManifestShapeAndOrder 达 134 行

**File:** scripts/assert-animation-templates.cjs:1079-1212, scripts/assert-animation-templates.cjs:812-888, scripts/assert-animation-templates.cjs:897-949, scripts/assert-animation-templates.cjs:1221-1272
**Issue:** standard 深度必查项「函数 > 50 行」在这四个本阶段新增探针上全部命中；`probeManifestShapeAndOrder` 一个函数里混了 manifestVersion / 顶层键 / counts / 逐模板十字段 / easing 序 / 分表顺序 / 多页模板七类断言，改任一断言都要在 134 行里定位。
**Fix:** 按断言域拆成 3-4 个小函数（shape / perTemplate / ordering），由 `probeManifestShapeAndOrder` 编排调用。

### IN-05: 103 / 104 以字面量在四处重复

**File:** scripts/assert-animation-templates.cjs:1100, scripts/assert-animation-templates.cjs:1108, scripts/assert-animation-templates.cjs:1268, scripts/assert-animation-templates.cjs:1284
**Issue:** 库容量 103（1100、1268、1284）与语料页数 104（1108）以字面量散落在探针里（族计数另有 `EXPECTED_CLASS_COUNTS` 集中在 429 行），基线一改要动四处，漏改任一处就会产生自相矛盾的断言（且不会报错）。
**Fix:** 集中为 `EXPECTED_LIBRARY_TOTAL` / `EXPECTED_CORPUS_PAGES` 两个常量（生成器侧已有同义常量，见 `scripts/gen-animation-templates.cjs:93-98`）。

### IN-06: 文件头约 330 行纯注释 AC 对照表，注释体量超过代码且无脚本校验其真伪

**File:** scripts/assert-animation-templates.cjs:30-348
**Issue:** 本阶段在 harness 顶部新增 AC-01..AC-71 的守卫落点对照表与七错误码对照表，注释约 330 行、超过文件可执行代码行数的一半；表中「落点文件逐条用 `git ls-files --error-unmatch` 校验过」是一次性人工核对，**没有脚本回读校验**，代码漂移后注释不会跟着变红。
**Fix:** 把对照表移到 `.planning` 侧文档（阶段产物），或写一个从 AC 清单生成该表的脚本（生成即真）。

### IN-07: 注释与代码矛盾 —— BEHAVIOUR_TAGS 里确实含 'set'

**File:** scripts/gen-animation-templates.cjs:58-72
**Issue:** 第 61-62 行注释写「`p:set` 不在其中：只有行为节点的时长才占位符化」，但紧随其后的 `BEHAVIOUR_TAGS` 数组第 71 行确实含 `'set'`；真正的排除发生在第 75 行 `DURATION_PLACEHOLDER_TAGS = BEHAVIOUR_TAGS.filter((tag) => tag !== 'set')`。注释会误导读者以为行为元素集合里没有 `p:set`。
**Fix:** 修正注释措辞（说明 `set` 在集合里、只是被 DURATION_PLACEHOLDER_TAGS 过滤），或把过滤规则直接写成显式数组。

### IN-08: wrapGuardFailure 靠字符串切片剥内嵌守卫前缀

**File:** scripts/gen-animation-templates.cjs:829-835
**Issue:** `const marker = raw.indexOf('() error: ')` 用固定字符串切片剥掉守卫自身的错误前缀，属脆弱字符串约定：守卫改名、换文案或错误串里出现 `() error: ` 都会剥错位置，进而拼出语义错乱的复合报错。
**Fix:** 让守卫导出结构化错误（`error.code` + 不含前缀的 `error.message`），生成器直接取 message 拼接。

### IN-09: compare-wps-corpus.cjs 的 main() 没有 try/catch

**File:** scripts/compare-wps-corpus.cjs:288
**Issue:** 末尾是裸 `main();` 调用，没有其余三个脚本统一的 `try/catch` + ERROR_PREFIX + `exit 1`。`readSpecRows`（44）/ `readCorpusFile`（76）抛错时会变成未捕获异常堆栈（退出码仍是 1，但输出格式与其它守卫不一致，也不带机器可读前缀）。
**Fix:** 包一层 `try/catch`，stderr 写 `ERROR: compare-wps-corpus.cjs() error: ...` 并 `process.exit(1)`。

### IN-10: 断言标签宣称 "exactly one entry"，实际只查存在性

**File:** scripts/assert-registry-contract.cjs:269-272
**Issue:** 标签写 `ANIMATION_REGISTRY has exactly one entry for exit_fade`，断言体只有 `Object.prototype.hasOwnProperty.call(registry, key)`；「恰好一条」（以及全库键唯一、键集合等于 `listEffects()`）在这里并未被验证。
**Fix:** 标签改为「contains」，或补一条全库键唯一性断言（`Object.keys(registry).length === 103` 且键集合与 `listEffects()` 相同）。

### IN-11: 守卫脚本运行时依赖 tests/ 内部加载器；兼容层区块靠源码文本匹配定位

**File:** scripts/assert-registry-contract.cjs:31, scripts/assert-registry-contract.cjs:651-683
**Issue:** ① `scripts/` 下的守卫 `require('../tests/load-animation-module.cjs')`，形成 scripts → tests 的运行期依赖（D-01 只承诺「不改 tests/」，未承诺「不依赖 tests/」），tests/ 重构会连带打断阶段门禁；② `checkCompatLayer` 用 `source.indexOf('import { entranceTemplates }')`、`source.lastIndexOf('/**', at)` 等源码文本匹配来定位兼容层区块与 JSDoc 起点，对源码格式变动（import 顺序、注释风格）敏感。
**Fix:** 把加载器提到 `scripts/` 下的共享模块（或让守卫自己读文件并自行解析）；兼容层检查改用导出的运行时标记而非文本匹配。

### IN-12: --check 内嵌的发布面检查窄于 publish:check

**File:** scripts/assert-publish-surface.cjs:302-316
**Issue:** 内嵌进 `gen-animation-templates --check` 门禁的窄接口 `checkPublishSurface()` 只跑断言一（files 白名单）与断言二（发布字段），**不含断言三**（scripts 段别名逐字对照 + NETWORK_COMMANDS 网络命令扫描）；CLI 的 `collectPublishSurfaceProblems()` 三条全跑。于是 `package.json` 的 npm script 别名被破坏时 `gen:animations:check` 仍绿，只有 `publish:check` 才红 —— 同一份发布面存在两条强度不同的闸门。
**Fix:** 让 `checkPublishSurface()` 也跑断言三（或把断言三拆成独立函数，由 CLI 与 --check 共同调用）。

### IN-13: 阶段追踪行与本阶段完成度不同步，且 STATE.md 内部自相矛盾（本阶段引入）

**File:** .planning/ROADMAP.md:66, .planning/ROADMAP.md:152, .planning/STATE.md:11, .planning/STATE.md:171, .planning/STATE.md:173
**Issue:** 本阶段四个计划中 `02-01`（ROADMAP.md:57）、`02-03`（:60）、`02-02`（:63）已勾选，但 Wave 4 的 `02-04-PLAN.md` 仍是 `- [ ]`（:66），Phase 2 行仍是 `3/4 | In Progress`（:152），而 02-04 已完成（提交 56d540ea「docs(02-04): 记录 02-04 的执行摘要」）。`STATE.md` 内部也自相矛盾：frontmatter 写 `Phase 02 wave 3 complete (02-02) — 3 of 4 plans done`（:11），Current Position 写 `Phase 02 wave 2 complete (02-03) — 2 of 4 plans done`（:171），Progress 条又写 `22/22 plans ([██████████] 100%)`（:173）—— 与「3 of 4」不符。属本阶段引入的追踪类偏差（不是代码缺陷），但会让阶段收口判定失真。
**Fix:** 阶段收口时统一回写：ROADMAP Wave 4 勾选 + Phase 2 行改 4/4 + Completed 日期；`STATE.md` 的 `last_activity_desc` / Current Position / Progress 条按同一口径重写。

### IN-14: 计划文档层仍以已作废口径描述 Phase 2 的交付（既存，非本阶段引入）

**File:** .planning/ROADMAP.md:24, .planning/ROADMAP.md:50-51, .planning/ROADMAP.md:143, .planning/ROADMAP.md:183, .planning/STATE.md:70, .planning/STATE.md:123-125, .planning/STATE.md:151
**Issue:** 这些行仍写「117 个效果名 / 168 条模板 / 82 个容器」，而本轮基线是 103 个模板键 / 104 个语料页（entr 56 · emph 22 · exit 24 · path 1）。同类表述另见 `.planning/PROJECT.md:32,55-56` 与 `.planning/REQUIREMENTS.md:13-14`。这些行本阶段未改写（属既存文本，按 D-85..D-87「只增不改」惯例不应在本阶段顺带修改），但阶段收口若直接采信会得到错误结论。
**Fix:** Phase 02 收口时把 Phase 2 的交付口径统一回写为 103/104/56·22·24·1，并在 PROJECT.md / REQUIREMENTS.md 的旧口径处加作废标注。

---

_Reviewed: 2026-11-25T06:02:00Z_
_Reviewer: Claude (gsd-code-reviewer)_
_Depth: standard_
