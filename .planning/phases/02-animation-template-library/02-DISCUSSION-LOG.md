# Phase 2: 动画模板库与效果命名映射 - Discussion Log

**Audit trail only.** This file records the alternatives considered during phase discussion. The authoritative decisions live in `02-CONTEXT.md`; the locked requirements live in `02-SPEC.md`.

**Date:** 2026-11-24
**Phase:** 02 — 动画模板库与效果命名映射
**Areas discussed:** 闸门与测试落点 · 生成器归并规则 · 6 个查询面的错误契约 · 契约边界与发布守护

## 闸门与测试落点

**Phase 02 本阶段是否新增或改写 tests/ 下的测试文件？**

| Option | Description | Selected |
|---|---|---|
| 不碰 tests/，只交付 --check 闸门（推荐） | 本阶段零测试资产，只靠生成器闸门守一致性；旧口径测试留给 Phase 03/04/05 改写 | ✅ |
| 新增独立的 103 口径测试文件 | 在 tests/ 下新建一个只覆盖 103 模板计数的文件，与旧文件并存 | |
| 就地改写 6 个旧口径测试文件 | 本阶段直接改写 tests/ 里持 117|168 的 6 个文件 | |

**User's choice:** 不碰 tests/，只交付 --check 闸门
**Notes:** 与 SPEC R7 裁定一致；现状 `node tests/run-all.cjs` = 17 files / 16 failed 在报告里如实记录并注明成因。

**共享断言 ①–⑤+⑤-b（assertTemplate）如何接入强制闸门？**

| Option | Description | Selected |
|---|---|---|
| --check 一条命令干两件事（推荐） | 逐字节比对 + 逐条跑 assertTemplate，单一闸门单点失败 | ✅ |
| --check 只做逐字节比对，断言留给 CI | 生成器只管字节一致，断言另找地方跑 | |
| 另立独立命令 gen:animations:assert | 再加一条 npm script 专门跑断言 | |

**User's choice:** --check 一条命令干两件事
**Notes:** 断言逻辑不复制，唯一实现仍在 `scripts/assert-animation-templates.cjs`；`--check` 已挂断言（`gen-animation-templates.cjs:407`）。

**gen:animations:check 与 corpus:check 的关系怎么定？**

| Option | Description | Selected |
|---|---|---|
| 两条并列、互不依赖，都要跑（推荐） | 生成物字节一致 + 语料↔文档表↔MANIFEST 三方一致，覆盖面不同 | ✅ |
| 串行：先 gen 再 corpus | 定义固定先后顺序 | |
| 新增单一入口 check:animations | 再包一层总入口 | |

**User's choice:** 两条并列、互不依赖，都要跑
**Notes:** 验证清单里两条都要出现。

**Phase 02 的验证报告以什么作为「通过」依据？**

| Option | Description | Selected |
|---|---|---|
| 双闸门全绿即通过 + 如实记录 16 failed（推荐） | 通过依据明确，同时诚实暴露 tests/ 现状 | ✅ |
| 双闸门 + 「失败数不增加」双基线 | 以现状 16 failed 为基线，要求不增 | |
| 只跑双闸门，不在报告里提 tests | 报告完全不提 tests/ 现状 | |

**User's choice:** 双闸门全绿即通过 + 如实记录 16 failed
**Notes:** 失败归因写明是旧口径（117|168、旧效果名），归属 Phase 03/04/05。

## 生成器归并规则

**两页共用一个实例键但模板体不同时（现状 scripts/gen-animation-templates.cjs:412 遇首个即抛错），闸门怎么报？**

| Option | Description | Selected |
|---|---|---|
| 收集全部冲突后一次报出（推荐） | 键名 + 页码对 + 差异行号全部列出，一次看清所有冲突 | ✅ |
| 保持 fail-fast 遇到第一个即中断 | 维持现状 | |
| 冲突降级为 warning 不失败 | 只提示不失败 | |

**User's choice:** 收集全部冲突后一次报出
**Notes:** 现状 fail-fast 只在 `scripts/gen-animation-templates.cjs:412` 一处，改回是局部改动。

**三处错误风格并存（registry.ts / 生成器与对比脚本 / 断言 harness 三套前缀），要不要统一？**

| Option | Description | Selected |
|---|---|---|
| 全仓统一成 registry 那一套（推荐） | 统一为 `ERROR: <来源>() error: <原因>` | ✅ |
| 只统一前缀词、结构分层 | 前缀统一、结构各留各的 | |
| 三种风格全留，只写文档说明 | 靠文档解释三套前缀 | |

**User's choice:** 全仓统一成 registry 那一套
**Notes:** 模板取 `registry.ts:264-267` 的 `resolverError`；断言 harness 额外挂载的 `error.code` 保留。

**计数真相源（LIBRARY_COUNTS 56-22-24-1 与 EXPECTED_* 103/104）现在住在 scripts/gen-animation-templates.cjs 并已 module.exports，下游 03/04/05 怎么拿这些数字？**

| Option | Description | Selected |
|---|---|---|
| 保持脚本内单一真相源 + 已导出（推荐） | 下游直接 require，不复制数字 | ✅ |
| 搬进 registry.ts 公开 | 数字进注册表 | |
| 抽成独立 JSON 真相源文件 | 单独一个 JSON | |

**User's choice:** 保持脚本内单一真相源 + 已导出
**Notes:** 搬进 `registry.ts` 会破坏「恰 11 个导出」约束，故不做。

**第 64/65 页共用 emphasis_grow_shrink_grow_vertical，下游怎么知道正文取自哪一页？**

| Option | Description | Selected |
|---|---|---|
| 不改形状，靠 slides + notes（推荐） | MANIFEST 已有 slides 数组，notes 写明正文取第 64 页 | ✅ |
| MANIFEST 每条加 sourceSlide 字段 | 形状变更，需回 SPEC | |
| KEY-MAPPING.md 表里加「正文来源页」列 | 改生成物 | |

**User's choice:** 不改形状，靠 slides + notes
**Notes:** MANIFEST 形状被 R9 锁定且被 Phase 03/04/05 读取，改形状需回 SPEC 追认。

## 6 个查询面的错误契约

**未知效果名的错误要列出全部 103 个可用名（R4 不可截断），现在是一行 join('、') 塞 103 个名字，怎么排版？**

| Option | Description | Selected |
|---|---|---|
| 按族分组并分行（推荐） | in / attention / out / path 四组，每组标条数 | ✅ |
| 保持现状一行全量 | 一行 103 个名字 | |
| 全量 + 追加指引 | 全量后面再加一句指引文案 | |

**User's choice:** 按族分组并分行
**Notes:** R4 的「不截断」不变；分组复用 `listPresetKeys()` 的清单。

**registry.ts 的错误现在是纯文案、没有机器可读 code；断言 harness 的 Error 已带 error.code。要不要给 registry 的错误也加 code？**

| Option | Description | Selected |
|---|---|---|
| 加 error.code 并在文案里带上标记（推荐） | 属性 + 文案标记双给，下游既能机器判定也能人读 | ✅ |
| 只加 error.code 属性、文案一字不改 | 只给机器可读 | |
| 保持纯文案 | 不动 | |

**User's choice:** 加 error.code 并在文案里带上标记
**Notes:** `E-ANIM-*` 命名空间，具体码值在实现时定（Claude's Discretion）。

**6 个查询面的抛错粒度：只读面（getRegistryEntry/getEffectByPreset/listEffects）查不到时怎么办？**

| Option | Description | Selected |
|---|---|---|
| 分层：只读面不抛、解析面抛（推荐） | 只读面返回 undefined / {found:false} / 数组；解析面 resolveEffect、getTemplateByPresetKey 才抛 | ✅ |
| 6 个面一律抛错 | 查询即抛 | |
| 6 个面一律抛错并回写 SPEC | 统一抛错并改 SPEC | |

**User's choice:** 分层：只读面不抛、解析面抛
**Notes:** 现状 `getEffectByPreset`（:582）已经是不抛的，`getRegistryEntry`（:450）返回 undefined；本决定把这条语义写死成契约。

**resolveEffect 保留 direction 与 params 两个形参（值只用于报错文案），边界怎么定死？**

| Option | Description | Selected |
|---|---|---|
| 三条边界写死并落成检查（推荐） | ① direction 键出现且值非 undefined 即报错（含 null/空串）② params 空对象或缺省不报错 ③ params 任意键报错（白名单为空） | ✅ |
| 放宽 direction：只有非空字符串才报错 | null / 空串放行 | |
| 收紧：opts 里出现任何键都报错 | 连无关键也报错 | |

**User's choice:** 三条边界写死并落成检查
**Notes:** 三条都要有可执行检查 + 错误文案，不能只写在文档里。

## 契约边界与发布守护

**4 个非契约符号（DIRECTION_PRESET_MAP / deriveDirectionFromParams / listParamsKeysForPresetKey / validateParamsForPresetKey）被 engine.ts / index.ts 真实 import，标注方式怎么定？**

| Option | Description | Selected |
|---|---|---|
| 集中「非契约兼容层」区块 + @deprecated（推荐） | 一处区块 + 每个符号 @deprecated 说明（保留仅为匹配签名、不在契约面、不得新增调用） | ✅ |
| 只加 @deprecated JSDoc，不集中区块 | 分散注释 | |
| 挪到 src/animations/compat.ts 再 re-export | 物理拆分文件 | |

**User's choice:** 集中「非契约兼容层」区块 + @deprecated
**Notes:** 这 4 个符号被真实 import，挪文件会扩大改动面；区块 + 注释是零行为变更的做法。

**「registry.ts 恰 11 个导出」这条 SPEC 约束怎么防止被后人破坏？（本阶段不碰 tests/）**

| Option | Description | Selected |
|---|---|---|
| 放进 --check 闸门做机器守卫（推荐） | 闸门运行时读导出名集合，多一个少一个都失败 | ✅ |
| 只写进 CONTEXT 与 PLAN 的 must_haves | 靠文档与计划约束 | |
| 新建 tests/ 契约测试文件锁 11 个导出 | 与 D-01 冲突（本阶段不碰 tests/） | |

**User's choice:** 放进 --check 闸门做机器守卫
**Notes:** runtime 导出恰 11 个 = `ANIMATION_REGISTRY` + 6 个契约查询面 + 4 个非契约符号；6 个 type/interface 导出编译后擦除、不计入。

**M1 的 package.json files 白名单断言（files 恰为 ["dist", "types"]、语料不进发布产物）放哪？**

| Option | Description | Selected |
|---|---|---|
| 放进 gen:animations:check 闸门（推荐） | 与生成物同闸门一起跑 | ✅ |
| 放进 corpus:check 闸门 | 归语料闸门 | |
| 新建独立脚本 assert-publish-surface.cjs | 另起脚本 | |

**User's choice:** 放进 gen:animations:check 闸门
**Notes:** 断言 `files` 恰为 `["dist", "types"]` 且 `specs/wps-office-animation/` 不出现在任何发布字段。

**4 个非契约符号（标为非契约后）什么时候可以删？**

| Option | Description | Selected |
|---|---|---|
| 由下游 Phase 03/04/05 清理（推荐） | 删除条件：engine.ts/trigger.ts/validate.ts 不再 import 且下游有覆盖新路径的测试 | ✅ |
| 承诺为冻结的兼容 API，永不删除 | 永久保留 | |
| 本阶段只标注，删除条件暂不定 | 条件留白 | |

**User's choice:** 由下游 Phase 03/04/05 清理
**Notes:** 删除条件写进 `02-CONTEXT.md` D-16。

## Claude's Discretion

- `E-ANIM-*` 错误码的具体命名与粒度
- `--check` 内部执行顺序（逐字节比对 → 103 条 `assertTemplate` → registry 11 导出集合断言 → `package.json` files 断言）
- 冲突收集的数据结构与错误文案排版
- 可用名分组的行首标签写法
- 断言 harness `fail()` 在统一前缀的同时是否保留 `error.code`

## Deferred Ideas

- `tests/` 下 6 个旧口径测试文件的改写 → Phase 03/04/05
- `registry.ts` 新增错误码的分支测试 → Phase 03/04/05
- 4 个非契约符号的物理删除 → Phase 03/04/05
- `scripts/paths.cjs` 的 `SAMPLE_XML` / `assertSampleExists` 残留 → 不属本阶段
- `src/animations/engine.ts` 三处「117 条效果 / 168 张模板」注释 → 不属本阶段
- `engine.ts` 的第 7 个占位符 `__ENDDELAY__` vs R10 的 6 个 → Phase 03
- 旧样本 `动画示例.xml` 与 `scripts/copy-real-samples.cjs` 的后续清理 → 另立任务
- `.planning/REQUIREMENTS.md` / `.planning/ROADMAP.md` 的 117/168 旧口径同步 → 本阶段不改文件
- `node tests/run-all.cjs` 现状 17 files / 16 failed 的记录 → Phase 03/04/05

## 历史轮次（2026-11-16，已作废）

2026-11-16 的讨论轮次基于**外部权威源** `E:\test\ppt\analysis\传入参数说明文档\animation-format.md`（117 个效果名）与旧样本 `动画示例.xml`（82 个容器），得出计数口径 v2：映射表 117 / 容器 82 / 入库 81 / 新写 87 / 总 168（入场 88 / 强调 37 / 退场 42 / 路径 1），以及方向两法（D-10/D-11）、params 变量清单（D-20）、校验 9 条（D-21）、默认时长（D-23）、三函数查询接口（D-15）、对外 API 落 Phase 4（D-16）、存储形态 TS 模块（D-14）、combo 建模（D-13）等决策。

**该轮次全部作废**：2026-11-24 的 `02-SPEC.md` 把唯一权威源换成 `specs/wps-office-animation/` 下的 104 页真实语料，计数口径改为 103 模板 / 104 语料页 / 56-22-24-1（24 退场模板中 10 条带 `transition="out"`），并新增 71 条验收与 3 条禁止项。旧轮次的完整 Option 表与决策全文保留在 git 历史中（本次提交前的 `02-DISCUSSION-LOG.md` 版本），决策编号 D-01…D-23 不再有效，新轮次从 D-01 重新起算。
