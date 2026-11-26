---
phase: "02"
slug: "animation-template-library"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
# re-verified 2026-11-26: 8 new plan-time threats (T-02-44..T-02-51) registered and closed
threats_open: 0
asvs_level: 1
created: "2026-11-25"
---

# Phase 02 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.
>
> **登记来源（register_authored_at_plan_time: true）。** 本阶段现有 6 个计划（02-01 / 02-02 / 02-03 / 02-04 / 02-05 / 02-06）全部带可解析的 `<threat_model>` 块（02-01:188-217、02-02:205-232、02-03:171-196、02-04:190-215、02-05:161-184、02-06:162-186），威胁登记直接取自计划期登记，未走 retroactive-STRIDE。6 份 SUMMARY 均无 `## Threat Flags` 段（已逐份检索），无额外 threat flags 并入；因此**不存在「计划内 `<threat_model>` 缺失，由本次复核登记」**的情形。2026-11-26 轮新增登记的 8 条（T-02-44..T-02-51）同样来自 02-05 / 02-06 两份计划的计划期登记，不是本次复核新扫出来的。
>
> **本文件是对旧轮同名文件的覆盖重写（2026-11-25 轮）。** 旧文件由 2026-11-16 的作废轮次（六计划 / 117 效果名 / 168 模板 / 82 容器基线）生成，其 28 条登记引用的是已作废口径与当时尚不存在的 02-05 / 02-06 计划；按该轮 **4 计划 + 103 基线**整体重写，旧登记不承接。2026-11-26 轮（缺口闭合后重验）在该基线上**追加** 02-05 / 02-06 两份计划登记的 8 条威胁（T-02-44..T-02-51）并逐条重验，其余 13 条编号、处置与状态一字未动。
>
> **本阶段安全面。** 本阶段交付的是**数据**而不是运行时 API：没有 `addAnimation`，没有任何 XML 落盘，模板正文以占位符形式原样存放。唯一的未受信入口是**效果名 / 方向 / 参数的解析**（`resolveEffect` / `getRegistryEntry` / `getEffectByPreset` 三个抛错面与三个只读面）；**XML 插值属于 Phase 03**，本阶段只保证参数在跨过边界前已被校验与转义。

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| **语料 → 生成器** | `specs/wps-office-animation/动画XML配置/` 的 104 个 `slideNNN.xml`（仓库内只读输入，非用户输入） | `scripts/gen-animation-templates.cjs` 抽取并占位符化 | 模板 XML 片段、三元组 `entr:10:0` |
| **生成物 → 运行时** | `src/animations/{entrance,emphasis,exit,path}.ts` + `src/animations/MANIFEST.json`（5 个生成文件） | `src/animations/registry.ts` 组装查询面 | 103 个模板体、键名、占位符 |
| **调用方 → 公共查询面** | 传入的 effect 名、presetKey、type、direction、params（含保留名与非字符串）——**本阶段唯一的未受信入口** | `registry.ts` 的三抛错面与三只读面 | 效果名、方向、参数键值 |
| **注册表 → 原型链** | `Object.prototype` 上的 `__proto__` / `constructor` / `prototype` | `getRegistryEntry` / `resolveEffect` 的保留名分支 | 保留名（须独立拒绝） |
| **公共查询面 → 引擎** | 5 个非契约兼容符号（D-13 / D-16 / X-02） | `src/animations/engine.ts:97,98,99,103` | 兼容符号名 |
| **公共查询面 → 生成物** | 四个模板模块与 MANIFEST | 103 个键的基准集合 | 键集合、模板体 |
| **生成物 → 语料（反向）** | 规格文档第 5 节与 `KEY-MAPPING.md` 的写出 | `scripts/compare-wps-corpus.cjs` | 键、页码、三元组、文件计数 |
| **闸门命令 → 运行时模块 / 发布面 / 生成物** | registry 导出面（恰 11）、package.json 的 files/main/module/types/exports、5 个生成文件 | `--check` 四步编排内嵌两个守卫 | 导出符号集合、发布字段、生成物字节 |
| **闸门脚本 → 终端** | 错误文案与统计输出 | 执行者 / CI 可见的 stdout / stderr | 键名、页码、退出码（**不含模板正文**） |
| **仓库 → npm 发布面** | `package.json` 的 files/main/module/types/exports 与 scripts 段 | `npm publish` | 发布范围、命令串 |
| **语料 → 生成器（grpId 事实面）** | 104 页语料内层 `<p:cTn>` 是否自带 grpId（语料事实，非注入器自述） | `scripts/gen-animation-templates.cjs` 的 `readMeta` → `record.hasGrpId` | hasGrpId 布尔事实（95 true / 8 false） |
| **已入库模板模块 → 逐键闸门** | 四个 `.ts` 的单行 XML 字面量（受 git 跟踪） | `scripts/compare-wps-corpus.cjs` 的 `readLibraryBodies()` → `compareTemplateBody()` | 103 条模板正文（逐字节比较） |
| **8 键注入清单 → 断言 / 比较器** | `generator.GRP_ID_INJECTION_KEYS`（唯一真相源） | 断言侧 `loadInjectionKeys()`、比较器侧 `INJECTION_KEYS` | 8 个注入键名 |

---

## Threat Register

Status legend: `closed` = 控制既存在于交付代码，**又**在本次复核中以实测证据验证过。

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|-------------|--------|
| T-02-30 | Tampering | `scripts/assert-animation-templates.cjs` 的 `--all` CLI 与四组探针 | medium | mitigate | CLI 只读语料与 103 条生成物、绝不写盘；首个违反即以 `ERROR: assert-animation-templates.cjs() error: Template <key>: <原因>` 加退出码 1 报出，并保留 `error.code`；探针期望值写死为实测基线，篡改基线会立刻让闸门变红。<br>**Verified:** `:359` 唯一前缀常量、`:554-556` failWithPrefix 构造 Error 并挂 `error.code`、`:571` 统一 `Template <key>: <原因>` 文案；CLI `main()` 缺 `--all` 返回 2，断言抛出走 stderr 且退出码 1；探针 baseline 写死 total=103 / entr 56 / emph 22 / exit 24 / path 1 / delayTotal 206 / durTemplates 102 / grpIdTemplates 95 / 24 条退场 / 7 项属性白名单。本次复核实跑 `node scripts/assert-animation-templates.cjs --all` → `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`，退出码 0。 | closed |
| T-02-31 | Information Disclosure | `scripts/assert-registry-contract.cjs` 加载 `src/animations/registry.ts` | medium | mitigate | 只加载仓库内模块，不读取语料目录与用户路径；失败文案只回显模板键与注册表键名，不回显文件正文；加载失败 fail-closed，不静默跳过。<br>**Verified:** `:31` 只 require `../tests/load-animation-module.cjs` 的 `loadTsModule`（仓库内模块）；`:136` 失败只抛 `ERROR: assert-registry-contract.cjs() error: <原因>`，文案中只出现模板键 / 注册表键名（如 `exit template record <key> exists`、`getRegistryEntry(<key>) returns the registry entry`），不出现模板正文；守卫不吞异常，加载失败即非零退出。本次复核实跑 → `OK: registry contract guard passed (exports=11, tracked key=exit_fade)`，退出码 0。 | closed |
| T-02-32 | Denial of Service | `scripts/assert-publish-surface.cjs` 的发布字段扫描 | low | mitigate | 扫描字段固定为 files/main/module/types/exports 与三个固定关键字，不遍历任意目录树，单次运行开销恒定。<br>**Verified:** `:204` `const fields = ['files','main','module','types','exports']`（固定五项）、`:40` `CORPUS_MARKERS` 三个固定串、`:50` `NETWORK_COMMANDS` 固定关键字；只读 `package.json`（`:149`）与其 scripts 段（`:225-243`），不递归目录、不打开语料目录；实测退出码 0，单次运行即完成。 | closed |
| T-02-33 | Spoofing | `package.json` 的三条 scripts 别名（`animations:assert` / `registry:check` / `publish:check`） | low | mitigate | 三条别名只复用既有 node 脚本、命令串与 02-VALIDATION.md 记录一致；不引入新依赖、不改 files 白名单；别名由 assert-publish-surface.cjs 兜底。<br>**Verified:** package.json 实测含该三条别名，命令串只指向既有 `scripts/*.cjs`；`files` 仍恰为 `["dist","types"]`；dependencies 仍 4 项、devDependencies 仍 24 项，本阶段未新增依赖；守卫 `:248-250` 把 `REQUIRED_ALIASES` 与 files 白名单一并断言；实测退出码 0。 | closed |
| T-02-34 | Tampering | 七个错误码固化 + 保留名原型防御（`src/animations/registry.ts`） | medium | mitigate | 七个错误码固化为 `ERROR_CODES` 常量表（E-ANIM-101..107），guard 逐站点断言 `error.code` 与 message 前缀；保留名 `__proto__` / `constructor` / `prototype` 走独立错误码 E-ANIM-102 与独立文案，查找一律用 `Object.prototype.hasOwnProperty.call`，禁止 `'key' in obj`；守卫不在 skip 路径上，加载失败即 fail-closed。<br>**Verified:** `registry.ts:269-283` `ERROR_CODES = Object.freeze({...})` 恰七码；`:176` `ANIMATION_REGISTRY = Object.create(null)`；`:202` `FORBIDDEN_EFFECT_NAMES = ['__proto__','constructor','prototype']`；`:317` 保留名单独判定 → `:322` RESERVED_NAME；`:367 / :463 / :537` 三处查表全部走 `Object.prototype.hasOwnProperty.call`，无 `'in'` 查表；`:294` `resolverError(api, reason, code?)` 为唯一抛错出口且挂 `error.code`；守卫 `:343` checkErrorShape 断言 error.code 与文案前缀、`:358` checkErrorContract 逐站点断言七码、`:486` checkD12Boundaries 断言边界次序；实测退出码 0。 | closed |
| T-02-35 | Information Disclosure | 可用名清单（`formatAvailableNames` → 错误文案） | low | mitigate | 可用名清单只回显注册表键名与族计数，不回显模板正文、不含用户数据或路径；清单不截断（AC-28），体积被 103 个固定键名约束在约 2.4 KB 量级，攻击面是键名本身而非内容。<br>**Verified:** `registry.ts:498` `formatAvailableNames(label)` 分族渲染，首行逐字「可用效果名（共 103 个）：」/「可用 presetKey（共 103 个）：」，族序 emphasis→entrance→exit→path、族计数 14/64/24/1（合计 103），内容只有键名；`:310-311` 被拒值经 `escapeForMessage` → `escapeTemplateValue` 转义后再入文案；守卫 `:559` checkAvailableNameLists 断言清单完整不截断，`:621-626` 断言被拒值出现 `&amp;` `&lt;` `&gt;` 且不出现未转义的 `a&b` / `b<c` / `c>`；清单体积按 AR-02-04 接受。 | closed |
| T-02-37 | Tampering | 非契约兼容层重排（`registry.ts` 末尾兼容区块） | medium | mitigate | 兼容层重排前后运行时导出集必须仍恰为 11 且名字集合不变，guard 在同一次运行里断言导出集、@deprecated 计数与 engine 侧导入可解析；`npx tsc --noEmit -p tsconfig.json` 作为编译期兜底；D-16 要求本阶段不物理删除，重排不得改变导出行为。<br>**Verified:** `registry.ts` 末尾「非契约兼容层（D-13 / D-16 / X-02）」区块内 5 个 `@deprecated` 符号（D-13 的兼容符号集由 4 修正为 5，补 `escapeTemplateValue`，`engine.ts:99` 实际导入它）；守卫 `:188` checkRuntimeExportSurface / `:212` checkRegistryExportSurface 断言导出恰 11 且名字集合不变、`:637` checkCompatLayer 断言 5 个符号仍在导出面且位于兼容层区块内；`npx tsc --noEmit -p tsconfig.json` 本次复核实跑退出码 0、无 stdout。 | closed |
| T-02-38 | Tampering | `scripts/gen-animation-templates.cjs --check` 的只读自证 | medium | mitigate | `--check` 在编排前后对 5 个生成物与 104 个语料文件做 mtime 与 size 快照，任何写盘都会让 `--check` 以退出码 1 报出；`--check` 路径本身不调用任何 writeFileSync；断言与比对串行执行，避免与生成过程交错。<br>**Verified:** `:758` snapshotFiles 返回 `Map<path,{mtimeMs,size}>`，`:857` 编排前取快照、`:790` 编排后逐项比对 mtime/size，`:798` 批次一致性、`:811` 生成物相对语料新鲜度（阈值 `GENERATED_BATCH_WINDOW_MS` = 2000 ms），失败统一文案 `ERROR: gen-animation-templates.cjs() error: --check modified <相对路径>（--check 必须只读）` 且不打印成功行；全脚本唯一的 `fs.writeFileSync` 出现在 `:932-933` 的 `main()` 生成分支（`checkOnly === false`），`runCheck()` 路径无任何写盘调用。本次实测 `--check` 第三行输出 `OK: --check wrote nothing (mtime/size unchanged)`，退出码 0。 | closed |
| T-02-39 | Tampering | 键冲突与语料漂移的收集式报错 | medium | mitigate | 键冲突改为一次报出全部冲突，冲突文案只回显键名、页码与首个差异行号，不回显模板正文，防止语料内容经由错误日志外泄；收集式报出保证一个冲突不会掩盖后续冲突。<br>**Verified:** 生成器键冲突记录为 `{键名, 两个页码, 首个差异行号}`，差异行号复用既有 `firstDifferingLine()`，正文不进入文案；比较器 `:146-231` 收集式 `problems[]`，`:281-282` 一次性 stderr 报出全部并退出码 1，消息只含键名 / 页码 / 三元组 / 文件计数（如 `corpus holds N unique keys (expected 103)`、`class distribution drifted: ...`、`corpus key sharing drifted: ...`）；实测 `compare-wps-corpus.cjs --check` 输出 `pages=104 keys=103 bodies=103 triplets=85 classes={...} templates={...} manifest=103` + `OK (check only, nothing written)`，退出码 0。 | closed |
| T-02-40 | Repudiation | 统一错误文法与统计行 | low | mitigate | 两个脚本的每条错误都带来源函数名与统一前缀，退出码区分成功与失败，统计行固定输出 pages/keys/bodies/triplets/classes/templates/manifest 七项，作为语料未漂移的可复核证据。<br>**Verified:** 五个脚本各有唯一前缀常量（`gen-animation-templates.cjs` 的 `ERROR: gen-animation-templates.cjs() error:`、`compare-wps-corpus.cjs:28`、`assert-animation-templates.cjs:359`、`assert-registry-contract.cjs:115`、`assert-publish-surface.cjs:31`），失败一律退出码 1、成功一律退出码 0；比较器统计行七项顺序固定，页级 `emph=23` 与模板级 `emph=22` 两个基准并存且未被混淆；本次六条命令的 stdout 已逐字记入本文「本次复核实测」。 | closed |
| T-02-41 | Tampering | 守卫内嵌进唯一闸门命令 | medium | mitigate | 把 11 导出守卫与发布面守卫内嵌进唯一闸门命令，使绕过独立脚本就无法绕过门禁；窄接口只做集合断言、不打印，避免内嵌路径产生第二套输出契约。<br>**Verified:** `gen-animation-templates.cjs:893` `require('./assert-registry-contract.cjs').checkRegistryExportSurface()`、`:902` `require('./assert-publish-surface.cjs').checkPublishSurface()`，两者只返回计数 / 数组、不打印，OK 行仍由 `--check` 按固定顺序一次性打印；实测五行 OK 中第四行 `OK: registry export surface = 11 runtime symbols`、第五行 `OK: publish surface is exactly [dist, types]`，退出码 0。 | closed |
| T-02-42 | Tampering | MANIFEST 形状与库容边界探针 | medium | mitigate | MANIFEST 形状与库容边界断言直接读 `src/animations/MANIFEST.json` 的实际字节，任何手工改数（counts、顺序、easing、slides）都会让探针变红；分表顺序按 presetClass 序列断言而非按字典序假设。<br>**Verified:** `assert-animation-templates.cjs:1079` probeManifestShapeAndOrder 与 `:1221` probeLibraryCapacityBoundaries 直接读 MANIFEST.json 实际字节；02-04-SUMMARY 记录的反向验证 RV3（`counts.byPresetClass.emph` 22→23）与 RV4（templates 改字典序）均实测变红并按字节还原；本次实测 `assert-animation-templates.cjs --all` 与 `gen-animation-templates.cjs --check` 双绿。 | closed |
| T-02-43 | Repudiation | 71 条 AC 的守卫落点对照与终检两轮实测 | low | mitigate | 71 条 AC 与守卫、命令的对照表写在被版本控制的脚本注释里并逐条核对文件存在性与 git 跟踪状态；全套命令的两轮实测输出记录进 SUMMARY 作为可复核证据。<br>**Verified:** 本次复核在 `scripts/assert-animation-templates.cjs` 头部纯注释块内检索 `AC-xx`，distinct = **71**（AC-01..AC-71 全覆盖、无缺号）；对照引用的 18 条路径经 `git ls-files --error-unmatch` 逐条证明 TRACKED（02-04-SUMMARY 记录），语料 XML 经 `git ls-files` 计数 = 104；本次复核实跑六条闸门命令全部退出码 0，02-04-SUMMARY 另有两轮 12/12 的实测记录。对照表靠人工核对，按 AR-02-06 接受。 | closed |

| T-02-44 | Tampering | `scripts/gen-animation-templates.cjs` 的 `record.hasGrpId` 事实化 | high | mitigate | hasGrpId 曾由注入器自证（`meta.hasGrpId OR needsGrpIdInjection`），注入判断一错真相就被掩盖；改为 `record.hasGrpId = meta.hasGrpId`，并用两条互斥 throw 锁死 95 + 8 = 103 的划分。<br>**Verified:** `scripts/gen-animation-templates.cjs:508` `needsGrpIdInjection` 只决定是否补占位符、不决定 hasGrpId；`:514-519` throw `'<key> is declared in GRP_ID_INJECTION_KEYS but its corpus slice already carries grpId'`；`:520-524` throw `'<key> carries no grpId and is not declared for injection'`；`:525` `const hasGrpId = meta.hasGrpId;`（只取语料事实）；`:624-630` 自检断言 native=95 / injected=8（常量 `:131-132`，导出 `:1077-1080`）；实测 `node scripts/gen-animation-templates.cjs --check` → `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`，退出码 0。 | closed |
| T-02-45 | Repudiation | MANIFEST 的 hasGrpId 语义可推导（守 D-08 十字段，不新增字段） | medium | mitigate | 语义翻转后字段不自解释，读者会把 false 读成「模板不带 grpId」；改用一条 notes 说明 + `probeManifestShapeAndOrder` 的推导断言（key 在 8 键清单内 ⟺ hasGrpId=false）。<br>**Verified:** `scripts/gen-animation-templates.cjs:745` notes 一行写明「hasGrpId 记的是语料内层 p:cTn 的事实（不是注入器自证）：95 条 corpus-native 为 true，8 条注入键（entrance_bounce / entrance_fadedswivel / entrance_descend / exit_fade / exit_wipe_top / exit_wipe_right / exit_wipe_bottom / exit_wipe_left）为 false」，`src/animations/MANIFEST.json:12` 同一段文本；`scripts/assert-animation-templates.cjs:1251-1278` 断言 key 与 hasGrpId 严格互补，不符即 fail closed `Manifest: template <key> has hasGrpId=<v> but its key is in/not in GRP_ID_INJECTION_KEYS (the two must be strictly complementary)`；`:1255-1262` 期望常量缺失即 fail closed；实测 MANIFEST 内 `"hasGrpId": false` 8 处、`"hasGrpId": true` 95 处、`"grpId…":` 0 处（十字段未变）。 | closed |
| T-02-46 | Tampering | 断言只读内层 `<p:cTn>` 的 grpId（GAP-2 / T22） | high | mitigate | 只看整段文本会让「其它层带 grpId」冒充「内层带 grpId」；改为只读 innerCTn 的第 3 个 `<p:cTn>`，并用 3 个构造负例证明整段不再能自证。<br>**Verified:** `scripts/assert-animation-templates.cjs:663-664` 注释写明判定只读内层；`:665` `const hasGrpId = !!(meta && meta.hasGrpId);`；`:671-672` fail `grpId="__GRPID__" is missing from the inner p:cTn although the source slice carries a grpId`；`:674-678` / `:690-694` fail `the template carries N grpId attributes (expected exactly 1 on the inner p:cTn)`；`:684-688` fail `the declared injection key <key> has no grpId="__GRPID__" on the inner p:cTn`；`:696-698` fail `the template carries a grpId attribute although the source slice has none`；三个构造负例在 `:1459` `probeGrpIdNegatives()`（A/B/C，夹具取自库内真实模板，模板缺失即 fail closed），由 `:1569` 调用；实测 `node scripts/assert-animation-templates.cjs --all` → `OK: grpId negatives (3/3 rejected)`，退出码 0。 | closed |
| T-02-47 | Elevation of Privilege | 注入名单缺失时 fail closed | low | mitigate | 断言依赖生成器导出缺失时会静默跳过清单判断；清单非 8 键数组即 fail closed，不因为某一条模板走哪个分支而放宽。<br>**Verified:** `scripts/assert-animation-templates.cjs:804-815` `loadInjectionKeys()`：`:807` 从生成器导出面读 `GRP_ID_INJECTION_KEYS`；`:811-813` 名单不是 8 键数组即 `failWithPrefix('GRP_ID_INJECTION_KEYS is not exported by the generator')`（非零退出，不静默跳过）；`:668` 在判定模板前先取名单，名单不可用时整条判定停摆。 | closed |
| T-02-48 | Tampering | 逐键闸门不做对称归一化（T21 / GAP-1） | high | mitigate | 若把 library body 先做一套与语料侧对称的归一化，真实差异会被抹平而恒绿；只允许剥离注入的那一个 grpId 占位符，其余逐字节比较，并用单字节改写夹具证明非恒真。<br>**Verified:** `scripts/compare-wps-corpus.cjs:294-314` 注入键分支：语料切片不得自带 grpId（`:295-297`）、库内正文 grpId 恰好 1 处（`:298-304`）、占位符必须落在内层开标签（`:305-308`，正则 `/<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/`）、剥离**仅**这一个占位符后必须与切片逐字节相等（`:309-314`）；`:315-317` 非注入键分支要求正文与切片完全相等（无任何归一化）；自检 `probeLibraryGateNegatives()`（`:340`）夹具 A 是单字节改写（`'__ID__'`→`'__ID_MUT__'`），由 `:782` 调用；实测 stdout `OK: library gate self-check (4/4 rejected)`，退出码 0。 | closed |
| T-02-49 | Spoofing | `readLibraryBodies()` 严格解析库内模板正文 | medium | mitigate | 若按错误行或错误转义解析，可能把别的字符串当成模板体；只接受 `xml:` 的紧邻单引号行，正文含反斜杠即抛错，body 数与 MANIFEST 总数不等即记问题。<br>**Verified:** `scripts/compare-wps-corpus.cjs:208-240`：`:215` 只认 `/^  '([^']+)': \{`/ 开头的键行；`:220` 只认紧邻的 `    xml:` 行；`:222` 正文必须是 `/^      '([^']*)',\s*$` 的单引号字面量；`:223-228` 正文含反斜杠即 throw `escaped XML literal is not supported in <file> (template <key>)`；`:229-231` 有正文无键即 throw `template body without a key in <file>`；`:232-234` 重复键即 throw `duplicate template key <key> in <file>`；实测统计行 `library-bodies=103`，与 MANIFEST 总数一致。 | closed |
| T-02-50 | Repudiation | 96 / 8 计数由闸门自身断言 | high | mitigate | 统计行只打印不断言，96/8 可能随漂移静默改变；byte-equal 期望由切片总数减清单长度推出、injection-only 期望等于清单长度，不等即写入 libraryProblems 并 exit 1。<br>**Verified:** `scripts/compare-wps-corpus.cjs:601-621` 逐键逐页比较并分类（`:618` byte-equal、`:619` grpId-injection-only）；`:622-624` 比较次数必须等于 MANIFEST slides 之和；`:625-630` `byte-equal + grpId-injection-only` 必须覆盖每一个切片，否则 `compared X slices but classified Y (byte-equal + grpId-injection-only must cover every slice)`；`:631-635` 注入类计数必须等于清单长度，否则 `grpId-injection-only count is N (expected the injection list length)`；期望值由切片总数减清单长度推出，不写死 96/95/104（D-07）；不满足即写入 `libraryProblems`，`:768-774` 以退出码 1 结束；实测 stdout `library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8`，退出码 0。 | closed |
| T-02-51 | Elevation of Privilege | 8 键清单单一真相源 + 形状 fail closed | low | mitigate | 断言与 compare 对 8 键清单的读取可能在后续阶段分叉；D-01 把 tests 对齐交给 Phase 03/04/05，本阶段只保证 src/scripts 单一来源，比较器侧清单长度与形状断言 fail closed。<br>**Verified:** 唯一拼写点是 `scripts/gen-animation-templates.cjs:112` `const GRP_ID_INJECTION_KEYS = [...]`（导出 `:1077`）；断言侧从导出面读（`scripts/assert-animation-templates.cjs:804-815`），比较器侧 `scripts/compare-wps-corpus.cjs:43-48` `const INJECTION_KEYS = generator.GRP_ID_INJECTION_KEYS;`，非 8 键数组即 throw `GRP_ID_INJECTION_KEYS is not an 8-key array exported by gen-animation-templates.cjs`；全仓检索 `src/` 下无第二份清单拼写；`tests/` 侧旧拼写按 D-01 留给 Phase 03/04/05，本阶段不改（见 2026-11-26 观察项 O-02-03）。 | closed |

*Status: open · closed · open — below {block_on} threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

**编号沿革。** 旧轮（2026-11-16）的 T-02-01..T-02-29 随作废基线整体作废、不承接；本阶段编号自 **T-02-30** 起，共 21 条（T-02-30..35、T-02-37..51），**T-02-36** 按 02-02 计划并入 T-02-34 后停用、不重排其余编号；**T-02-24 / T-02-25** 保持未占用；**T-02-SC** 是依赖供应链保留行，按 6 份计划的约定不在本登记表中列举，留给后续阶段。其中 **T-02-44..T-02-47** 来自 02-05 计划的 `<threat_model>`（缺口 GAP-2 / 真相表 T22），**T-02-48..T-02-51** 来自 02-06 计划的 `<threat_model>`（缺口 GAP-1 / 真相表 T21），均为计划期登记。

**Result:** 21 条威胁（来自 6 份计划的计划期登记），**21 条闭合、0 条 open**。本登记的最高严重度是 `high`（T-02-44 / T-02-46 / T-02-48 / T-02-50，均已闭合），与 `workflow.security_block_on` = `high` 同级；`threats_open` 只计 open 威胁，因此无任何达到阻断阈值的 open 威胁 → 阻断闸门放行：`threats_open: 0`。

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-02-02 | T-02-30 | 模板在 PowerPoint 里的渲染保真度与退场动画的语义正确性无法用结构断言覆盖，需要 COM 自动化；按 02-VALIDATION.md 的 Manual-Only Verifications 交由 Phase 05 的 COM 验证清单承担，不在本阶段设闸门 | phase planner | 2026-11-24 |
| AR-02-03 | T-02-31 | 守卫脚本只读加载 TS 模块，依赖 `tests/load-animation-module.cjs` 的加载语义；本阶段只读复用不改它，若 Phase 03/04/05 改动该加载器，需同步复核 `assert-registry-contract.cjs` 的加载路径 | phase planner | 2026-11-24 |
| AR-02-04 | T-02-35 | 错误文案必须不截断地列出 103 个可用名（AC-28），单条错误文本长度约 2.4 KB；在错误路径上接受该体积，换取用户能自助定位正确键名；不接受把清单截断成前 N 个 | 阶段负责人 | 2026-11-24 |
| AR-02-05 | T-02-38 | `--check` 在 Wave 4 内嵌 11 导出守卫（依赖 `tests/load-animation-module.cjs` 加载 registry.ts），把闸门与 `tests/` 的 loader 轻度耦合；`tests/` 属 Phase 03/04/05 的旧口径债区，若将来 loader 被重写需同步更新 `--check` 编排。接受该耦合，因为它换来 D-14 的恰 11 导出门禁落在唯一闸门命令上 | 阶段负责人 | 2026-11-24 |
| AR-02-06 | T-02-43 | AC 对照以脚本注释形式维护，靠人工核对而非机器校验覆盖面；接受这一点，因为对照表是阶段收口的审计证据而非运行时依赖，真正的机器断言已由四组守卫承担 | 阶段负责人 | 2026-11-24 |
| AR-02-07 | T-02-46 | 负例使用库内真实模板的构造变体；若未来模板骨架变化导致夹具无法构造，probeGrpIdNegatives 会 fail closed 并报错，而不是跳过 | orchestrator | 2026-11-26 |
| AR-02-08 | T-02-48 | 自检夹具复用库内真实模板的构造变体；若未来模板骨架变化导致夹具无法构造，probeLibraryGateNegatives 会 fail closed 报错，而不是跳过 | orchestrator | 2026-11-26 |

*Accepted risks do not resurface in future audit runs.*

**编号沿革。** AR-02-01 属作废轮次（2026-11-16）的登记（对应旧轮的 T-02-16），本阶段不承接；AR-02-02..AR-02-06 由 02-01..02-04 四份计划的 `<threat_model>` 登记；AR-02-07（ref T-02-46）与 AR-02-08（ref T-02-48）由 02-05 / 02-06 两份缺口闭合计划的 `<threat_model>` 登记。

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-25 | 13 | 13 | 0 | `gsd-secure-phase`（inline 复核，ASVS L1） |
| 2026-11-26 | 21 | 21 | 0 | `gsd-secure-phase`（State A 复核：8 条新增计划期威胁逐条核验，ASVS L1） |

**本次复核是怎么跑的。**

1. **状态判定与覆盖重写。** 阶段目录内存在 `02-SECURITY.md`（旧轮遗留），按规范本属 State A；但旧登记引用已作废口径与本轮不存在的计划，故按本轮 4 计划 + 103 基线整体重写本文件（frontmatter、信任边界、威胁登记、可接受风险、审计轨迹、签署全部重建）。
2. **§0 门禁。** `init.phase-op 02` → `phase_found=true`、`plan_count=4`、`phase_name=动画模板库与效果命名映射`；`loop render-hooks verify:post` 的 activeHooks 中存在 `kind=step` 且 `ref.skill=secure-phase` 的 security 钩子（`onError=halt`）→ 安全强制开启；`workflow.security_asvs_level` = 1、`workflow.security_block_on` = high。
3. **§3 短规则命中，跳过 §4 / §5。** 判定结果为 `threats_open=0` 且 `register_authored_at_plan_time=true` 且 `asvs_level=1`，按规范 `secure-phase.md` §3 的短规则直接进入 §6（L1 grep 深度足够，无需更深验证），因此未触发 `4 用户门，也未派发 `gsd-security-auditor`。作为补偿，本轮对 13 条缓解**逐条对照交付代码核验到文件:行号**，并实跑六条闸门命令取实测输出作为证据；这属于规范允许的深度，不是跳过。
4. **委派深度。** 本次执行处于委派深度上限（depth 1 = max 1），即便 §5 被触发也无法再派生子代理；此处走的是规范的短规则分支，而非静默替换。
5. **§7 提交被本次任务约束禁止。** 本次任务明确禁止任何 git 操作（`git add` / `commit` / `checkout` / `stash`），故未提交；尤其 `git checkout` 会刷新 `src/animations/` 生成物的 mtime，破坏「5 个生成文件同一次生成运行」的批次不变量，02-04-SUMMARY 偏差3 已记录过这一事故。
6. **§2b 补充说明。** 4 份 SUMMARY 均无 `## Threat Flags` 段，威胁信息只存在于 4 份 PLAN 的 `<threat_model>` 中；因此没有额外 threat flags 需要并入，也没有出现「计划内 `<threat_model>` 缺失，由本次复核登记」的情形。

**本次复核实测（六条命令串行执行，全部退出码 0）：**

```text
$ node scripts/gen-animation-templates.cjs --check
OK: 5 generated file(s) match the committed sources:
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/path.ts
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: --check wrote nothing (mtime/size unchanged)
OK: registry export surface = 11 runtime symbols
OK: publish surface is exactly [dist, types]
→ exit 0

$ node scripts/compare-wps-corpus.cjs --check
pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103
OK (check only, nothing written)
→ exit 0

$ node scripts/assert-animation-templates.cjs --all
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
→ exit 0

$ node scripts/assert-registry-contract.cjs
OK: registry contract guard passed (exports=11, tracked key=exit_fade)
→ exit 0

$ node scripts/assert-publish-surface.cjs
OK: publish surface is exactly [dist, types]
→ exit 0

$ npx tsc --noEmit -p tsconfig.json
（无 stdout）
→ exit 0
```

**非闸门观察项（只记录、不在本阶段修）：** `node tests/run-all.cjs` 现状 17 files / 16 failed —— 旧口径债，按 02-04-PLAN.md 的 D-04 归 Phase 03 / 04 / 05。

---

## Sign-Off

- [x] All threats have a disposition — 21 条全部 `mitigate`（0 accept / 0 transfer）；文档化的可接受风险另见 Accepted Risks Log
- [x] Accepted risks documented in Accepted Risks Log — AR-02-02 / AR-02-03 / AR-02-04 / AR-02-05 / AR-02-06 / AR-02-07 / AR-02-08
- [x] `threats_open: 0` confirmed — 21/21 闭合；登记最高严重度 `high`（T-02-44 / T-02-46 / T-02-48 / T-02-50，均为 closed），`threats_open` 只计 open 威胁，无任何达到阻断阈值的 open 威胁
- [x] `status: verified` set in frontmatter

**Approval:** verified 2026-11-25 · re-verified 2026-11-26（21 条全闭合，threats_open 0）

## Security Audit 2026-11-25

| Metric | Count |
|---|---|
| Threats found | 13 |
| Closed | 13 |
| Open | 0 |
---

## 2026-11-25 复核（State A · 缓解重验，未新增威胁）

> 触发：`gsd-secure-phase` 工作流 Step 0–Step 8，目标 phase "02"。Step 3 短规则命中（`threats_open: 0` + `register_authored_at_plan_time: true` + `asvs_level == 1`）⇒ **跳过 §4 新威胁扫描与 §5 审计员派发**，直接进入 §6：只重验已登记的缓解是否仍与当前源码一致，并把结果追加到审计轨迹。
> **威胁登记表未被改写**：13 条（T-02-30..T-02-43）的编号、处置、状态一字未动；本节只追加复核记录。
> 计数块：`verification.append-audit --heading "Security Audit" --rows '{"Threats found": 13, "Closed": 13, "Open": 0}'` 返回 `{"appended": false}` —— 计数与文末既有块完全一致，按归属动词的设计**不重复写入**。

### 复核结论

| 项 | 值 | 依据 |
|---|---|---|
| `threats_open` | 0（不变） | frontmatter `threats_open: 0`；§Threat Register 13 条全 `closed`；最高严重度 `medium` < `workflow.security_block_on` = `high`（config-get 实测） |
| `register_authored_at_plan_time` | true（不变） | 登记表由 4 份 PLAN 的 `<threat_model>` 在计划期登记（§编号沿革） |
| `asvs_level` | 1（不变） | `config-get workflow.security_asvs_level` = 1（实测） |
| `status` | `verified`（不变） | frontmatter |
| 短规则 | 命中 ⇒ 不做新威胁扫描 | `threats_open == 0` ∧ `register_authored_at_plan_time == true` ∧ `asvs_level == 1` |

### 已登记缓解的逐条重验（对照当前源码）

| 威胁 | 缓解在当前源码中的落点（当前行号） | 结论 |
|---|---|---|
| T-02-34（七错误码 + 原型防御） | `src/animations/registry.ts:269-284` `ERROR_CODES = Object.freeze({...})` 恰七码 `E-ANIM-101..107`；`:297` `resolverError` 是唯一抛错出口并挂 `error.code`；`:310` `escapeForMessage` 先转义再回显；`:317`/`:322` 保留名单独分支 → `ERROR_CODES.RESERVED_NAME` | 在位（登记里写的 `:294` 已漂移到 `:297`，语义不变） |
| T-02-30（断言闸门只读 + 基线写死） | `scripts/assert-animation-templates.cjs:818` 取基线、`:825`/`:850` 计数、`:883-887` 断言；基线 `:1289` `grpIdTemplates: 103` | 在位；**登记里写的基线值 `grpIdTemplates 95` 已过时**（D-35 之后应为 103，见 `02-VALIDATION.md` §11.3）。机制不变，按指令不改写登记表 |
| T-02-38（`--check` 只读自证） | `scripts/gen-animation-templates.cjs:831` `snapshotFiles`、`:857` 编排后快照、`:863` 比 mtime/size、`:871`/`:882` 生成物新鲜度、`:924` `runCheck`、`:930` 编排前快照；全脚本唯一的 `fs.writeFileSync` 在 `:1017` 的 `main()` 生成分支 | 在位（登记里的 `:758`/`:790`/`:798`/`:811`/`:932-933` 已整体漂移到当前行号） |
| T-02-39 / T-02-40（收集式报错 + 统一错误文法） | `scripts/compare-wps-corpus.cjs:29` `ERROR_PREFIX`、`:290-308` KEY-MAPPING.md 逐字节比对（缺失 `:295`、不一致 `:300` 报首个差异行）、`:320`/`:324` 收集式 stderr 报出并以退出码 1 结束；统计行七项（pages/keys/bodies/triplets/classes/templates/manifest）实测齐全 | 在位；`--check` 实测 `pages=104 keys=103 bodies=103 triplets=85 classes={...} templates={...} manifest=103` + `OK (check only, nothing written)` |
| T-02-31 / T-02-32 / T-02-33（守卫只读、发布面、脚本别名） | `scripts/assert-registry-contract.cjs` 实测 `OK: registry contract guard passed (exports=11, tracked key=exit_fade)`；`scripts/assert-publish-surface.cjs` 实测 `OK: publish surface is exactly [dist, types]` | 在位 |
| T-02-37（运行时导出恰 11） | `scripts/gen-animation-templates.cjs --check` 实测 `OK: registry export surface = 11 runtime symbols`；`npx tsc --noEmit -p tsconfig.json` 退出码 0 | 在位 |

### 未受信入口的重验（效果名 / 方向 / 参数解析）

唯一未受信入口仍是「调用方 → 公共查询面」（§Trust Boundaries 第 3 行）。当前 `src/animations/registry.ts:689-747` 的 `resolveEffect(effect, opts?: ResolveOptions | null)` 执行顺序为：

1. `:690` `const options: ResolveOptions = opts || {}` —— `null` 归一为缺省（`9dbe4ef0` 引入）；
2. `:691-694` `getRegistryEntry(effect)` 未命中 → `unknownEffectError`；保留名走 `:317`/`:322` 的原型防御分支，**先于**任何选项处理；
3. `:696-713` `type` 校验（`INVALID_TYPE` / `TYPE_MISMATCH`）；
4. `:715-723` `direction` 一律拒绝（`DIRECTION_REJECTED`）；
5. `:725-735` 参数里的方向键拒绝（`PARAMS_REJECTED`），`:737` `validateParams`。

结论：`opts = null` 只是把选项面清空，**不扩大**效果名可接受集合、不绕过保留名 / 原型防御、不放宽 type / direction / params 的拒绝逻辑 —— 放宽的是**调用容错**而不是**攻击面**。负向边界仍由 `scripts/assert-registry-contract.cjs` 的既有用例守住（`{type:'bogus'}` `:398`、`{type:'in'}` `:413`、`{direction:'left'}` `:423`、`{params:{foo:'1'}}` `:438`、组合形态 `:463-472`、`{direction:null}` `:488-489`、`{direction:''}` `:499`、`{params:{}}` `:510`、省略第二参 `:521-529`、`getRegistryEntry('')`/`(123)` `:550-551`）。

### 观察项（不计入 threats_open）

| # | 观察 | 依据 | 判定 |
|---|---|---|---|
| O-02-01 | `resolveEffect('exit_fade', null)` 这条新放宽的输入**没有机器断言**（全仓检索 `resolveEffect\([^)]*null` 仅命中 `src/animations/registry.ts:689` 与 `scripts/assert-registry-contract.cjs:488-489` 的 `{ direction: null }`） | `src/animations/registry.ts:689-690` | **覆盖缺口，不是安全缺口**：行为已有人工反向验证（`02-REVIEW-FIX.md:55`），且如上所证不扩大攻击面。已登记进 `02-VALIDATION.md` §11.4 的 F-02-01（Manual-Only），Phase 03/04/05 补断言 |
| O-02-02 | D-35 给 8 条语料缺 grpId 的模板注入了 `grpId="__GRPID__"` 占位符 | `scripts/gen-animation-templates.cjs:112`/`:381-398`/`:491-496`；`src/animations/engine.ts:1565`/`:1620` `xml.replace(/__GRPID__/g, () => escapeTemplateValue(String(values.grpId)))`；计数器见 `src/animations/engine.ts:1767-1768`/`:1813` | **不构成新威胁**：占位符是固定字面量，运行时取值是引擎自增整数并经 `escapeTemplateValue` 转义，无用户可控数据流入该属性；仅属「语料→库保真断言缺失」，已登记为 `02-VALIDATION.md` §11.4 的 F-02-02 |

### 本轮实测（六条闸门命令串行，全部退出码 0）

```text
$ node scripts/gen-animation-templates.cjs --check
OK: 5 generated file(s) match the committed sources:
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/path.ts
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: --check wrote nothing (mtime/size unchanged)
OK: registry export surface = 11 runtime symbols
OK: publish surface is exactly [dist, types]
→ exit 0

$ node scripts/compare-wps-corpus.cjs --check
pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103
OK (check only, nothing written)
→ exit 0

$ node scripts/assert-animation-templates.cjs --all
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
→ exit 0

$ node scripts/assert-registry-contract.cjs
OK: registry contract guard passed (exports=11, tracked key=exit_fade)
→ exit 0

$ node scripts/assert-publish-surface.cjs
OK: publish surface is exactly [dist, types]
→ exit 0

$ npx tsc --noEmit -p tsconfig.json
(无 stdout / 无诊断输出，仅 npm warn)
→ exit 0
```

**闸门结论**：`threats_open` 仍为 0、`asvs_level` 仍为 1、`status` 仍为 `verified` → **PHASE 02 THREAT-SECURE**。Step 7（git add / commit）按本轮硬约束跳过；本文件以未提交的工作区改动交付。

---

## 2026-11-26 复核（State A · 缺口闭合后重验：新增 8 条威胁全部闭合）

> 触发：`gsd-secure-phase` 工作流 Step 0–Step 8，目标 phase "02"。本轮发生在 plan 02-05 / 02-06 落地之后，**威胁登记表新增 8 条计划期登记的威胁（T-02-44..T-02-51）**，逐条核验到当前源码后全部判定为 closed。
> **Step 3 短规则命中**：核验后 `threats_open = 0` ∧ `register_authored_at_plan_time = true` ∧ `asvs_level == 1` ⇒ 跳过 §4 威胁计划用户门与 §5 审计员派发，直接进入 §6（更新登记表状态 + 通过归属动词 `verification.append-audit` 追加审计轨迹）。补偿做法与 2026-11-25 轮一致：对 8 条新威胁**逐条对照交付代码核验到文件:行号**，并实跑六条闸门命令取实测输出作为证据；这属于规范允许的 L1 深度，不是静默跳过。

### 本轮新增登记的来源

| 来源计划 | `<threat_model>` 位置 | 新增威胁 | 严重度 | 处置 | 关联缺口 |
|---|---|---|---|---|---|
| 02-05-PLAN.md | :161-184 | T-02-44 / T-02-45 / T-02-46 / T-02-47 | high / medium / high / low | mitigate | GAP-2 / 真相表 T22（grpId 判定必须落在语料内层 cTn） |
| 02-06-PLAN.md | :162-186 | T-02-48 / T-02-49 / T-02-50 / T-02-51 | high / medium / high / low | mitigate | GAP-1 / 真相表 T21（库内正文与语料切片不得有差异） |

### 复核结论

| 项 | 值 | 依据 |
|---|---|---|
| `threats_open` | 0（不变） | frontmatter `threats_open: 0`；§Threat Register 21 条全 `closed`；新增 4 条 high 级威胁均已闭合，open 计数仍为 0 |
| `register_authored_at_plan_time` | true（不变） | 登记表由 6 份 PLAN 的 `<threat_model>` 在计划期登记（§编号沿革） |
| `asvs_level` | 1（不变） | `config-get workflow.security_asvs_level` = 1（实测） |
| `status` | `verified`（不变） | frontmatter |
| 短规则 | 命中 ⇒ 不做新威胁扫描 | `threats_open == 0` ∧ `register_authored_at_plan_time == true` ∧ `asvs_level == 1` |

### 新增 8 条威胁的逐条核验（对照当前源码）

| 威胁 | 缓解在当前源码中的落点（当前行号） | 结论 |
|---|---|---|
| T-02-44（hasGrpId 必须是语料事实） | `scripts/gen-animation-templates.cjs:525` `const hasGrpId = meta.hasGrpId;`；`:514-524` 两条互斥 throw；`:624-630` 自检 95 / 8 | 在位（与登记表所写一致） |
| T-02-45（字段可推导、守 D-08 十字段） | `scripts/gen-animation-templates.cjs:745` notes 一行 + `src/animations/MANIFEST.json:12`；`scripts/assert-animation-templates.cjs:1251-1278` 互补性断言、`:1255-1262` 常量缺失 fail closed | 在位；实测 MANIFEST `"hasGrpId": false` 8 / `"hasGrpId": true` 95、无新增字段 |
| T-02-46（只读内层 cTn） | `scripts/assert-animation-templates.cjs:663-700` 三分支判定；`:1459` `probeGrpIdNegatives()`（3 夹具）、`:1569` 调用 | 在位；实测 `OK: grpId negatives (3/3 rejected)` |
| T-02-47（名单缺失 fail closed） | `scripts/assert-animation-templates.cjs:804-815` `loadInjectionKeys()`、`:812` failWithPrefix | 在位 |
| T-02-48（不做对称归一化） | `scripts/compare-wps-corpus.cjs:294-317` 注入 / 非注入两分支；`:340` `probeLibraryGateNegatives()`、`:782` 调用 | 在位；实测 `OK: library gate self-check (4/4 rejected)` |
| T-02-49（严格解析库内正文） | `scripts/compare-wps-corpus.cjs:208-240` `readLibraryBodies()` | 在位；实测 `library-bodies=103` |
| T-02-50（计数由闸门断言） | `scripts/compare-wps-corpus.cjs:601-635` 分类与三条和式 / 计数断言、`:768-774` 非零退出 | 在位；实测 `slices=104 byte-equal=96 grpId-injection-only=8` |
| T-02-51（清单单一真相源） | 唯一拼写 `scripts/gen-animation-templates.cjs:112`；比较器 `scripts/compare-wps-corpus.cjs:43-48` 形状断言 | 在位；`src/` 下无第二份清单拼写 |

### 观察项（不计入 threats_open）

| # | 观察 | 依据 | 判定 |
|---|---|---|---|
| O-02-03 | `tests/` 侧仍沿用旧的 8 键清单拼写，本阶段未对齐 | 02-06-PLAN.md `<verification>` 记录「tests/animation-templates.test.cjs 的旧拼写按 D-01 留给 Phase 03/04/05，本阶段不改」 | **不是安全缺口**：本阶段承诺的单一真相源（src/scripts）已由 T-02-51 守住并实测；tests 侧对齐属 Phase 03/04/05 的既有债务口径（D-01 / D-04） |

### 本轮实测（六条闸门命令串行，全部退出码 0）

```text
$ node scripts/gen-animation-templates.cjs --check
OK: 5 generated file(s) match the committed sources:
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/path.ts
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
OK: --check wrote nothing (mtime/size unchanged)
OK: registry export surface = 11 runtime symbols
OK: publish surface is exactly [dist, types]
→ exit 0

$ node scripts/compare-wps-corpus.cjs --check
pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103 library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8
OK: library gate self-check (4/4 rejected)
OK (check only, nothing written)
→ exit 0

$ node scripts/assert-animation-templates.cjs --all
OK: grpId negatives (3/3 rejected)
OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
→ exit 0

$ node scripts/assert-registry-contract.cjs
OK: registry contract guard passed (exports=11, tracked key=exit_fade)
→ exit 0

$ node scripts/assert-publish-surface.cjs
OK: publish surface is exactly [dist, types]
→ exit 0

$ npx tsc --noEmit -p tsconfig.json
（无 stdout / 无诊断输出，仅 npm warn）
→ exit 0
```

**闸门结论**：`threats_open` = 0（21/21 闭合，最高严重度 `high` 但无 open）、`asvs_level` = 1、`status` = `verified` → **PHASE 02 THREAT-SECURE**。Step 6 的审计轨迹通过归属动词 `verification.append-audit --heading "Security Audit"` 追加；Step 7 已按规范提交（仅 `02-SECURITY.md` 一个文件）。

## Security Audit 2026-11-26

| Metric | Count |
|---|---|
| Threats found | 21 |
| Closed | 21 |
| Open | 0 |
