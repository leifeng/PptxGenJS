---
phase: 02-animation-template-library
reviewed: 2026-11-26T10:15:00Z
depth: standard
files_reviewed: 4
files_reviewed_list:
  - scripts/gen-animation-templates.cjs
  - scripts/assert-animation-templates.cjs
  - src/animations/MANIFEST.json
  - scripts/compare-wps-corpus.cjs
findings:
  critical: 0
  warning: 4
  info: 6
  total: 10
  necessity: 1
status: issues_found
---

## Summary

- **审查对象**：Phase 02 的增量切片（提交区间 `4349e206..HEAD`），由 gap-closure 计划 02-05（`ac8870c0` / `4164d38c`）与 02-06（`d400ae68` / `5a6a3bab`）落地。四个在审文件全部按 standard 深度通读：`scripts/gen-animation-templates.cjs`（1109 行）、`scripts/assert-animation-templates.cjs`（1614 行）、`scripts/compare-wps-corpus.cjs`（793 行）、`src/animations/MANIFEST.json`（1476 行，**按数据审**：103 条记录的 `hasGrpId` 取值用脚本逐条与生成器输出、注入清单、语料切片三方交叉核对，不做散文式通读）。
- **本切片做了什么**：① `hasGrpId` 语义从「注入器自证」翻成「语料内层 `<p:cTn>` 的事实」（95 true / 8 false），并用两条互斥 throw 把划分锁死；② 注入守卫的判定粒度从「整段文本有没有 grpId」收到「匹配到的内层开标签」；③ 新增一道逐键闸门 `compare-wps-corpus.cjs`：库内模板正文 ↔ 语料切片逐字节比对 + 4 个构造反例自检。
- **与上一轮评审的关系**：上一轮（2026-11-25）的 WR-02（没有「库内正文 ↔ 语料切片」的闸门）与 WR-03（注入守卫粒度错）**已被本切片实质关闭**，且关闭方式带反例自检，方向正确；上一轮 WR-01（回归套件一直红）与 WR-04（不可达抛错）**未关闭**，本轮重新登记为 WR-03 / WR-04。
- **闸门证据（只读，全部实跑）**：`node scripts/gen-animation-templates.cjs --check` → exit 0（"OK: 5 generated file(s) match the committed sources" / "OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)" / "OK: --check wrote nothing (mtime/size unchanged)" / "OK: registry export surface = 11 runtime symbols" / "OK: publish surface is exactly [dist, types]"）；`node scripts/assert-animation-templates.cjs --all` → exit 0（"OK: grpId negatives (3/3 rejected)"）；`node scripts/compare-wps-corpus.cjs --check` → exit 0（"pages=104 keys=103 bodies=103 triplets=85 … byte-equal=96 grpId-injection-only=8" / "OK: library gate self-check (4/4 rejected)" / "OK (check only, nothing written)"）。
- **失败的命令（本切片之外的既有红灯，但与本切片契约直接相关）**：`node tests/animation-templates.test.cjs` → `Error: ERROR: resolveEffect() error: [E-ANIM-101] 未知效果名 "fadeIn"`（`tests/animation-templates.test.cjs:547`）；`node tests/animation-exit.test.cjs` → `FAIL  exitTemplates exports 42 templates: got 24 expected 42` 与 `TypeError: Cannot read properties of undefined (reading 'xml')`（`tests/animation-exit.test.cjs:196`）。二者最后一次改动提交 `0fca4622` 是 diff_base `4349e206` 的祖先 ⇒ **红灯先于本切片存在**，但本切片改的正是这套 grpId 契约，测试侧却完全没跟上（见 WR-03）。
- **结论**：Critical 0 / Warning 4 / Info 6（total 10），另有 **necessity 1**（WR-04，按角色文件规则单独计入 `necessity`、不计入 `total`）。三条既有闸门全绿，但**闸门之间的口径不一致**：生成器与 harness 以「内层 `<p:cTn>`」为准，新加的比较器却退回「整段文本里有没有 grpId」，两套判定在语料 grpId 错层时给出相反结论（已用脚本复现）；同时 `assertTemplate` 的 grpId 结论被绑到调用方传入的 `meta.key` 字符串上，harness 已不再守「`hasGrpId` = 语料事实」这条本切片的核心契约。
- **必要性复核**：`C:/Users/zcl/.claude/gsd-core/references/necessity-review.md` **已成功读取**，本轮据此登记 1 条 necessity（WR-04，不可达状态守卫，可从仓内证证 ⇒ 按 Warning 记）。
- **安全性**：本阶段无外部输入面、无鉴权、无反序列化路径；比较器与生成器只回显键名 / 页码 / 首个差异行，不回显语料正文，无注入面。`readLibraryBodies()` 遇到读不出的库形状时 fail closed（抛错退出），不猜、不放行。
- **处置建议**：WR-01 / WR-02 在本阶段收口（口径统一到「内层 `<p:cTn>`」），WR-03 / WR-04 最迟 Phase 03 开工前闭环；IN-01 / IN-05 交给 Phase 03（`<p:bldLst>` 再生）承接，IN-02 ~ IN-04 / IN-06 可并入下一次脚本改动。

## Narrative Findings (AI reviewer)

> 本轮无 Critical。条目按严重度前缀排列：`CR-` = 阻断性缺陷，`WR-` = 逻辑错误 / 闸门缺口 / 静默失效路径，`IN-` = 元数据自解释性、契约重复与执行顺序。`WR-04` 另带 `**Category:** necessity`。

### WR-01: 比较器把 grpId 事实重新降级成「整段文本有没有 grpId」，与生成器/harness 的内层判定直接冲突

**File:** scripts/compare-wps-corpus.cjs:280（`const derivedHasGrpId = slice.indexOf('grpId="__GRPID__"') !== -1;`）、:288、:295（配合 scripts/gen-animation-templates.cjs:290-300 的 `readMeta` 与 scripts/assert-animation-templates.cjs:665-668）
**Issue:** 本切片的核心动作是「把 grpId 的判定收敛到内层 `<p:cTn>`」：`gen` 的 `readMeta()` 只看第三个 `<p:cTn>` 的属性（`scripts/gen-animation-templates.cjs:290-300`），`assertTemplate` 也改成 `innerAttrs.grpId` + 整段计数（`scripts/assert-animation-templates.cjs:665-668`）。但新加的比较器重新引入了**整段文本**判定：`derivedHasGrpId` 用 `slice.indexOf('grpId="__GRPID__"') !== -1` 判断整条切片，于是同一份语料切片在两套闸门下会得出相反结论。复现（临时脚本，跑在仓外）：把 `slide006_entrance_fly_top.xml` 内层 `<p:cTn>` 上的 `grpId="0"` 挪到中层 `<p:cTn>` 上，再过 `generator.placeholderize()`：

    gen/readMeta(inner cTn).hasGrpId      = false
    compare-wps-corpus derivedHasGrpId    = true
    => the two gates disagree: true

这正是 02-05 计划要消灭的 GAP-2 / T22 场景（「grpId 搬到中层冒充内层带 grpId」），只是从 harness 挪到了比较器：比较器声称「语料是唯一权威，MANIFEST 的 hasGrpId 不被信任，而是从切片重新推导后比对」（注释 `:266-268`），可它推导的量与被推导的字段不是同一个语义 —— 推导出来的是「这条切片里有没有 grpId 属性」，字段记的是「内层 `<p:cTn>` 有没有 grpId」。对 8 条注入键，语料若在别的层带上 grpId，比较器会报出 `MANIFEST hasGrpId false vs corpus true` 与 `corpus slice for <key> already carries grpId (injection list is stale)` 两条**误导性**诊断（语料事实按内层规则仍是「无 grpId」）；对 95 条原生键，语料若把 grpId 挪到别的层，比较器则**一条都不报**（推导值仍为 true，与 MANIFEST 相同），只有生成器侧的互斥 throw 会拦住它 —— 也就是说新闸门对本切片声称关闭的那一类缺陷，在原生键上并没有独立判据。此外，比较器的「内层」用 `/<p:cTn[^>]*presetID="[^"]*"[^>]*>/`（`:305`）取**首个带 presetID 的**标签，而 `readMeta`/`nthCTn` 取的是**第三个** `<p:cTn>`（`gen:290` / `assert:646`）：「内层」在这套代码里有两种定义，当前语料恰好一致（实测 104 个语料文件里 `presetID` 出现在 0 个以上 `<p:cTn>` 的文件数为 0），一旦不一致，两侧会各指各的标签。
**Fix:** 让比较器复用生成器已经解析出的内层标签，而不是自己再写一套：把 `generator.readMeta(slice).hasGrpId`（或一个从 `generator` 导出的「内层 cTn 开标签」helper）用作 `derivedHasGrpId`，并在同一处统一「内层」的定义（建议以 `readMeta` 的第三个 `<p:cTn>` 为准，因为 `readMeta` 已经在 `extractTemplates` 里对 preset 三元组做过校验）；同时把 `:295` 的 `slice.indexOf('grpId=') !== -1` 也收成「内层是否带 grpId」，让「注入名单与语料事实对不上」这条诊断指向真正的错层，而不是被整段文本里的任意 grpId 触发。

### WR-02: assertTemplate 的 grpId 结论绑在调用方传入的 key 字符串上，harness 不再守「hasGrpId = 语料事实」这条核心契约

**File:** scripts/assert-animation-templates.cjs:665-698（`const hasGrpId = !!(meta && meta.hasGrpId);` / `const injectionKeys = loadInjectionKeys();` / 分支 `if (injectionKeys.indexOf(key) !== -1)`）
**Issue:** 本切片把 `hasGrpId` 定义成「语料内层 `<p:cTn>` 有没有 grpId」（95 true / 8 false），但 `assertTemplate` 的实现并没有按这个语义判定：情形二的入口是 **key 是否出现在注入名单里**（`:684`），而不是「这条模板的正文里 grpId 是语料自带还是注入补的」。实测（直接调用 harness）：

    valid injected body, real key, hasGrpId=false -> ACCEPTED
    valid injected body, real key, hasGrpId=true  -> ACCEPTED      ← 语料事实明明是 false，harness 照收
    valid injected body, TYPO key, hasGrpId=false -> REJECTED: the template carries a grpId attribute although the source slice has none
    valid injected body, triplet key, hasGrpId=false -> REJECTED: the template carries a grpId attribute although the source slice has none

也就是说，同一份**完全正确**的正文，只要调用方传进来的 `meta.key` 拼错或用旧式三元组键（`entr:26:0`），就会被报「源切片没有 grpId，可模板里有」；反过来，把注入键的 `hasGrpId` 谎报成 `true` 也会被接受 —— 02-05 承诺的「注入动作不参与该布尔值、`hasGrpId` 只记语料事实」在 harness 层没有任何判据守着，只有 `probeManifestShapeAndOrder` 的「严格互补」断言守着 MANIFEST 那一侧（`scripts/assert-animation-templates.cjs:1265-1277`）。第三方调用者（测试、后续阶段的脚本）只要传错 key，得到的就不是「这条模板违反不变量」而是「模板带了不该有的 grpId」，报错指向错误的原因，容易把排查带偏。
**Fix:** 把分支依据从「key 字符串」改成「正文事实」：harness 自行判定「内层 `<p:cTn>` 是否带 `grpId="__GRPID__"`」与「正文里 grpId 属性出现几次」，再用 `meta.hasGrpId`（语料事实）与之对账 —— 两者一致才通过，语料说有而正文没有 / 正文有而语料说没有都报错，并把 `meta.key` 只当作报错文案与注入名单的辅助信息（注入名单可用性检查已由 `loadInjectionKeys()` fail closed 保证：`:804-814`）。若仍要保留按 key 分支，至少把「key 不在注入名单」与「key 拼错」区分开，别用同一条「源切片没有 grpId」的文案。

### WR-03: 消费这套 grpId 契约的测试套件没跟上 —— 导出名对不上，且测试侧的 hasGrpId 语义与新契约相反

**File:** tests/animation-templates.test.cjs:32-37（`GRPID_INJECTION_KEYS,` 的 import）、:314、:719、:744（配合 scripts/gen-animation-templates.cjs:1077 的 `GRP_ID_INJECTION_KEYS,` 导出）
**Issue:** 测试侧引用的是 `GRPID_INJECTION_KEYS`，生成器导出的是 `GRP_ID_INJECTION_KEYS`（`scripts/gen-animation-templates.cjs:1077`）。实测 `require('./scripts/gen-animation-templates.cjs').GRPID_INJECTION_KEYS` → `undefined`，于是 `:314` 的 `GRPID_INJECTION_KEYS.has(key)` 与 `:719` 的 `injectableGrpId: GRPID_INJECTION_KEYS.has(key)` 都是必然抛错的调用（当前被更早的 `E-ANIM-101` 挡住，还没暴露）。更关键的是语义：测试的 `expectsGrpId()`（`:311-330`）第一条分支就是「在注入名单里 → 返回 true」，它表达的是「这条模板应当带 grpId 占位符」；本切片把 `hasGrpId` 改成了「语料内层 `<p:cTn>` 是否自带 grpId」，对 8 条注入键这个值为 **false**。于是 `:744` 的 `assertTemplate(template.xml, { key, hasGrpId: expectsGrpId(key, template, slices) })` 会给 8 条注入键传 `hasGrpId=true`，而新 harness 的情形一（`assert:669-681`）要求「整段 grpId 恰好 1 个 + 内层带占位符」—— 恰好会被接受：**注入分支（情形二）在测试里等于从未被执行过**，本切片新增的三条负例（`probeGrpIdNegatives`）也只在脚本闸门里跑，测试侧一条都没有。整套套件目前仍是红的：`node tests/animation-templates.test.cjs` → `Error: ERROR: resolveEffect() error: [E-ANIM-101] 未知效果名 "fadeIn"`（`:547`）；`node tests/animation-exit.test.cjs` → `FAIL  exitTemplates exports 42 templates: got 24 expected 42` + `TypeError: Cannot read properties of undefined (reading 'xml')`（`:196`）。这两个文件的最后一次改动提交 `0fca4622` 是 diff_base `4349e206` 的祖先，红灯先于本切片，但本切片改的正是它们消费的那份契约，且 02-05 计划 `02-05-PLAN.md:111` 明确写「明确不改动：… tests/ 下任何文件」—— 于是「契约翻转、消费者不动」被固化成了现状。
**Fix:** 本切片至少要把测试侧的契约对齐：import 改成 `GRP_ID_INJECTION_KEYS`（或由生成器额外导出 `GRPID_INJECTION_KEYS` 别名以兼容旧调用点），并把 `expectsGrpId()` 拆成两个量 —— 「模板是否应带占位符」（注入名单 + 语料自带，恒为 true）与「语料是否自带」（喂给 `meta.hasGrpId`）；顺带把 `probeGrpIdNegatives` 的三条负例复制进测试文件，使注入分支在回归里也被覆盖；效果名作废与退场模板数量这两项既有红灯请按上一轮 WR-01 的处置单独闭环（本轮不重复展开）。

### WR-04: 「内层 cTn 没有 presetID 就抛错」是不可达的状态守卫（上一轮同一条未闭环）

**File:** scripts/gen-animation-templates.cjs:393-398（`const innerRe = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/;` 与 `ERROR_PREFIX + 'the inner <p:cTn> carries no presetID (cannot inject grpId)'`）
**Category:** necessity
**Issue:** `injectGrpIdPlaceholder()` 的 `if (!match) throw` 分支在当前调用链上不可达：唯一调用点 `extractTemplates()` 先跑 `readMeta(raw)`（`scripts/gen-animation-templates.cjs:290-300`），而 `readMeta` 在内层 `<p:cTn>` 缺 `presetID` / `presetClass` / `presetSubtype` 时就会先抛 `the inner <p:cTn> misses presetID / presetClass / presetSubtype`；`placeholderize()` 只改属性值、从不删属性，也不会让 `presetID` 消失。于是能走到注入函数时 `innerRe` 必然匹配得到。这属于必要性复核里的「不可达状态守卫」（impossible-state guard）：增加阅读与维护成本，却不覆盖任何真实失败路径。本切片正好改动了这个函数（把整段短路换成内层标签判定），但没有把这块守卫一起收掉 —— 上一轮评审已登记同一条（上一轮编号 WR-04），本轮仍未闭环。
**Fix:** 删除该 `!match` 抛错分支，或让它复用上游已验证过的内层标签（与 WR-01 的修法一致：把「内层 `<p:cTn>`」的定位收敛到 `readMeta` 一处，注入函数直接接收已定位的标签），从而让「内层」在生成器里只有一种定义。

### IN-01: hasGrpId 这个事实只活在 MANIFEST 里，运行时模板模块不携带它

**File:** src/animations/MANIFEST.json:1062（以及 1090 / 1104 / 1246 / 1330 / 1344 / 1358 / 1372 的 7 处 `"hasGrpId": false`）；生成侧 scripts/gen-animation-templates.cjs:697-711（`buildModuleText` 只发 `presetKey / presetClass / presetId / presetSubtype / xml / source / defaultDuration / hasFormula`）、:762（MANIFEST 记录里才有 `hasGrpId: template.hasGrpId`）
**Issue:** 8 条记录的 `hasGrpId: false` 与它们正文里真实存在的 `grpId="__GRPID__"` 并存（例：`src/animations/entrance.ts:587` 的 `entrance_bounce`，内层 `<p:cTn>` 带 `grpId="__GRPID__" nodeType="__NODETYPE__"`），MANIFEST 的 notes（`:12`）已交代这是「语料事实」而非「模板带不带 grpId」，设计上是刻意的（守 D-08 十字段）。问题在于：这个事实**只有 MANIFEST 有**。四个运行时模板模块与 `src/animations/registry.ts:60` 的 `AnimationTemplate` 接口都不带 `hasGrpId`，所以后续阶段（Phase 03 的 `<p:bldLst>` 再生）想回答「这条模板正文里有没有 grpId 占位符」时，只能去读一个语义相反的 MANIFEST 字段或去正则扫正文。
**Fix:** Phase 03 开工前定夺：要么在运行时模板模块里补一个明确命名的字段（如 `grpIdPlaceholder: boolean`，与 MANIFEST 的 `hasGrpId` 同名会让语义打架），要么在 MANIFEST 的 notes 里把「读这个字段前先看 key 是否在注入名单里」写成可执行的口径（例如在 notes 里给出名单 JSON），并在 Phase 03 的清单消费处显式处理这 8 条。

### IN-02: 「全模板 grpId 恰好 1 个」这条规则与它自己的报错文案不一致

**File:** scripts/assert-animation-templates.cjs:676-680 与 :691-695（`the template carries ${grpIdCount} grpId attributes (expected exactly 1 on the inner p:cTn)`）
**Issue:** 规则统计的是**整段模板**里 `grpId=` 的出现次数（`:666` `countOf(frag, /grpId=/g)`），报错文案却说的是「恰好 1 个，在内层 `<p:cTn>` 上」。当下语料每个切片只有 1 处 grpId（实测 104 个语料文件：96 个文件恰好 1 处、8 个 0 处），所以两条规则今天等价；但一旦模板里合法地出现第二个 grpId（例如 Phase 03 生成的 `<p:bldP grpId="N">` 若落在模板正文内），这条按整段计数的规则会误杀，文案还会把人引到「内层」上去排查。
**Fix:** 把计数口径与文案对齐：要么只数「内层 `<p:cTn>` 上的 grpId」并另设一条「其它层不得出现 grpId」的独立规则（文案各说各的），要么保留整段计数但把文案改成「整段模板里 grpId 属性应恰好 1 个」。

### IN-03: D-08 十字段契约在两个文件里各存一份

**File:** scripts/compare-wps-corpus.cjs:61-72（`const MANIFEST_RECORD_FIELDS = [ ... 10 项 ... ]`）、:684-694（逐条比对记录字段集）、对照 scripts/assert-animation-templates.cjs:406-415（`MANIFEST_TEMPLATE_KEYS`，未导出）
**Issue:** 同一份「模板记录恰为十字段」的契约现在有两份拷贝，比较器自己的注释也承认了这一点（「那个常量目前没有导出，本计划不改那个文件，所以此处本地声明一次」，`:53-56`）。两份拷贝今天内容一致，但它们会被分别编辑：契约变更时要么两边一起改（漏一处就会让两道闸门给出互相矛盾的报错），要么先改一处（该处闸门立刻红，排查者需要同时读两个文件才知道真实契约）。
**Fix:** 从 `scripts/assert-animation-templates.cjs` 导出 `MANIFEST_TEMPLATE_KEYS`，比较器改为 `const { MANIFEST_TEMPLATE_KEYS } = require('./assert-animation-templates.cjs')`（或从生成器统一导出，生成器本就是两份契约的共同上游），让十字段只有一处定义。

### IN-04: 比较器在跑库闸门与自检之前就写盘 KEY-MAPPING.md

**File:** scripts/compare-wps-corpus.cjs:748（`fs.writeFileSync(OUTPUT, report, 'utf8');`）、:764-780（`problems` / `libraryProblems` / `mappingProblems` 的退出判定与 `probeLibraryGateNegatives` 自检）
**Issue:** 非 `--check` 模式（`npm run corpus:map`）下，写盘发生在库闸门与 4 反例自检之前：即使逐键闸门判出 `libraryProblems` 或自检失败并 `process.exit(1)`，仓里被跟踪的 `specs/wps-office-animation/KEY-MAPPING.md` 已经被改写过了。当前写出的内容只由语料与规格表推导、不依赖库内正文，所以「失败也写盘」不会污染内容，但顺序让「闸门失败 ⇒ 产物未被更新」这条直觉失效，也让 `corpus:map` 的失败态难以判断。
**Fix:** 把 `fs.writeFileSync(OUTPUT, report, 'utf8')` 移到全部闸门与自检通过之后（即 `mappingProblems` 判定之后、`OK` 摘要之前），失败时保持产物原样。

### IN-05: 引擎侧注释描述的「模板没有 __GRPID__ 占位符」分支今天已不可达

**File:** src/animations/engine.ts:70-71、:1561-1565（不在本次四文件审查范围内，但由本切片的 grpId 契约直接决定）
**Issue:** 引擎注释写着「模板自己没写 `__GRPID__` 占位符（如 emph:1:2）时，引擎**不注入** grpId 属性」（`:70-71`，代码 `:1561-1565` 同样只做「有占位符才替换」），而库里 103 条模板**全部**带 `__GRPID__`（harness 基线 `grpIdTemplates: 103`，`scripts/assert-animation-templates.cjs:1543`；D-35 注入的 8 条正是补齐了最后缺口）。于是注释举的例子 `emph:1:2` 在当前库里根本不存在（103 键重建后已无 `emph:*:2` 这类键），「引擎不注入 grpId 属性」这条分支成为死路径。
**Fix:** 在 Phase 03 处理 `<p:bldLst>` 再生时一并订正 `src/animations/engine.ts:70-71` / `:1561-1565` 的注释与例子；本轮不改（该文件不在本次审查范围内），仅登记为契约遗留。

### IN-06: 库闸门靠「复刻发射器的字符串字面量格式」读回模板正文

**File:** scripts/compare-wps-corpus.cjs:208-243（`readLibraryBodies()`）、:225（`escaped XML literal is not supported in `）
**Issue:** `readLibraryBodies()` 复刻了生成器 `buildModuleText()` 的发射格式来解析 `src/animations/*.ts`：两空格缩进的 `'key': {` 行、单独一行的 `    xml:`、下一行六空格缩进的单引号字面量、且正文里不含反斜杠转义。这条耦合是 fail closed 的（读不出就抛错退出，不会静默放行），但发射格式一变（换引号、转义策略调整、正文跨行），闸门会以「escaped XML literal is not supported」这类**格式错误**退出，而不是报出「库内正文与语料不一致」—— 排错方向会被带偏。另一处细节：该解析按「当前 key + 下一个 `xml:` 行」配对，遇到一个 key 下多个 `xml:` 字段（当前不存在）会把后一个正文归给前一个 key。
**Fix:** 让生成器额外导出一份机器可读的「键 → 正文」映射（例如 `generateAll()` 已有文件文本，可再加一个 `templateBodies()` 导出），比较器直接用它做比对，省掉对字面量格式的复刻；或者至少把错误文案分成「格式不认得」与「内容不一致」两类。

## Structural Findings (fallow)

> 本次评审未提供结构化预扫描（fallow）结果，故本节为空；以上条目全部为逐文件人工复核所得。
