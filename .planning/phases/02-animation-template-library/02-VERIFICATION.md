---
phase: "02-animation-template-library"
verified: "2026-11-26T10:28:43Z"
status: "passed"
score: "22/22 must-haves verified"
covered_files:
  - ".planning/phases/02-animation-template-library/02-01-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-01-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-02-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-02-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-03-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-03-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-04-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-04-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-05-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-05-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-06-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-06-SUMMARY.md"
  - "package.json"
  - "scripts/assert-animation-templates.cjs"
  - "scripts/assert-publish-surface.cjs"
  - "scripts/assert-registry-contract.cjs"
  - "scripts/compare-wps-corpus.cjs"
  - "scripts/gen-animation-templates.cjs"
  - "specs/wps-office-animation/KEY-MAPPING.md"
  - "src/animations/MANIFEST.json"
  - "src/animations/emphasis.ts"
  - "src/animations/entrance.ts"
  - "src/animations/exit.ts"
  - "src/animations/path.ts"
  - "src/animations/registry.ts"
covered_digest: "v4:sha256:3c086c4a344f4a9656d210eac25b989b70b58db25715cf0d7a07487740833adf"
behavior_unverified: 0
behavior_unverified_items: []
coincidental_reliance_items: []
overrides_applied: false
overrides: []
re_verification:
  previous_status: "gaps_found"
  previous_score: "20/22 must-haves verified"
  gaps_closed:
    - "GAP-1（原 T21）库内模板正文与语料切片逐键对比缺失 —— 02-06（commits d400ae68 + 5a6a3bab）"
    - "GAP-2（原 T22）hasGrpId 真值来源是注入器自证而非语料事实 —— 02-05（commits 4164d38c + ac8870c0）"
  gaps_remaining: []
  regressions: []
gaps: []
deferred:
  - id: "DEF-01"
    truth: "ROADMAP.md / REQUIREMENTS.md / PROJECT.md / STATE.md 里仍留有 117/168/82/81/87 等旧数字"
    reason: "SPEC:14-16 已用 104 页 / 103 键 / 56-22-24-1 取代；02-04-PLAN.md:178 明令本阶段不得改动这些规划文档"
    ownership: "Phase 03/04/05 与 phase close-out"
  - id: "DEF-02"
    truth: "回归套件 17 文件 / 16 failed（仅 tests/custom-id.test.cjs 通过），断言按旧 103 键之前的标准"
    reason: "02-VALIDATION.md §9 第 3 项登记为既有 legacy 债务、X-L7「observation only, not an acceptance gate」；02-CONTEXT.md D-01/D-04 禁止本阶段改 tests/（root cause 3359badf 为旧标准重建）"
    ownership: "Phase 03/04/05"
  - id: "DEF-03"
    truth: "代码审查遗留项：02-REVIEW-DISPOSITION.md 记录 10 open / 21 total（WR-01..WR-04、IN-01..IN-06）"
    reason: "处置文件按项目流程保留 open；其中 WR-02/WR-03 触及的「hasGrpId = 语料事实」契约已由 02-05/02-06 两道闸门在实现层封住，但处置记录本轮未重审（超出只写 VERIFICATION.md 的权限）"
    ownership: "后续阶段按处置文件 triage"
  - id: "DEF-04"
    truth: "AC-10 转义子句与 AC-62 回填路径缺少永久断言（02-VALIDATION.md §11 F-02-01）"
    reason: "本轮 P-05/P-06 探针绿（escapeTemplateValue 仍是唯一出口、引擎回填点全部经过它），但缺常驻断言"
    ownership: "Phase 03/04/05 测试补齐"
advisory:
  - id: "ADV-01"
    summary: "assert-animation-templates.cjs --all 通过 generator.extractTemplates()（:782）读语料，因此手工改生成物只能被 gen --check 抓住；两道闸门不能合并成一道"
    evidence_status: "code-read"
    ownership: "review backlog（IN-04 同族）"
  - id: "ADV-02"
    summary: "56 条语料 p:par 的 fmla=\"\" 是 WPS 原样（SPEC:94 要求正文原样来自语料），不是库侧缺陷"
    evidence_status: "code-read"
    ownership: "无（记录事实）"
  - id: "ADV-03"
    summary: "上一轮报告里的 covered_files（21 项）/ covered_digest（c6eb63e7…）已过期；以本轮指纹（25 项 / 3c086c4a…）为准"
    evidence_status: "tool-output"
    ownership: "无（本轮已刷新）"
  - id: "ADV-04"
    summary: "compare-wps-corpus.cjs:280 从整段语料切片推导 hasGrpId（slice.indexOf('grpId=\"__GRPID__\"')），而 gen/assert 的判定读内层 p:cTn；当前 104 个切片中 grpId 只出现在内层，故二者等价、不推翻 T22；若语料将来出现外层 grpId，比较器需同步内层判定（已登记为 review WR-01，open/deferred）"
    evidence_status: "code-read"
    ownership: "Phase 03/04/05 review triage"
human_verification: []
---

# Phase 02: Animation Template Library 验证报告（复验轮 / re-verification）

**Phase Goal:** 开发者能查到「任意传入效果名（E:\test\ppt\analysis\传入参数说明文档 的 117 个）或 PowerPoint presetKey 对应哪段占位符化的 `<p:par>` 模板」，库内备齐可直接用于拼接的模板资产。

**Verified:** 2026-11-26T10:28:43Z（本轮，HEAD `6e0026b2`，node v24.22.1）
**Status:** ✓ passed
**Re-verification:** 是（上一轮报告 commit `6cd2918f`，status gaps_found / score 20/22，verified 2026-11-26T04:42:15Z）

本轮是 gap closure 后的复验：两轮报告之间新增了 02-05、02-06 两个 gap_closure plan，恰好对应上一轮的两个 gap。本轮按 re-verification 规则复用上一轮全部 must-haves（T1–T22 原文保持不变），对失败项（T21/T22）做完整三级检查，对已通过项做快速回归（只重新跑可执行门禁，并核对相关文件自上次验证后是否被改动）。

## 判定依据（本轮证据来源）

- **SUMMARY 的声明不是证据。** 02-05-SUMMARY / 02-06-SUMMARY 里「95/8 期望已导出」「4 夹具全被拒」等句子只当线索，实际结论一律回到当前代码与命令输出。
- 六个 plan-level 只读门禁本轮全部重新执行，exit 0（输出见 Behavioral Spot-Checks）。
- 两份独立探针（不写仓库）：MANIFEST 结构探针、用 `fs.readFileSync` 内存补丁制造模板正文漂移的 compare 拒收探针（子进程 exit 1，仓库零写入）。
- 指纹由 `gsd_run query verification.fingerprint` 现场计算（仓库相对路径；用绝对路径会 fail closed），本报告 frontmatter 的 covered_files / covered_digest 是它的原样输出，未手写。
- 债务标记扫描（TBD/FIXME/XXX）、decision-coverage 门禁、语料只读与批次不变式均在本轮重新检查。

### 六个门禁（本轮执行，全部 exit 0）

| # | 命令 | 结果摘要 |
|---|------|----------|
| 1 | `node scripts/gen-animation-templates.cjs --check` | 5 个生成物与提交源逐字节一致；103 条模板断言通过（entr=56,emph=22,exit=24,path=1）；--check 零写盘；11 个运行时导出；发布面 [dist, types] |
| 2 | `node scripts/compare-wps-corpus.cjs --check` | pages=104 keys=103 bodies=103 triplets=85 classes={entr:56,exit:24,path:1,emph:23} templates={entr:56,exit:24,path:1,emph:22} manifest=103 library-bodies=103 slices=104 **byte-equal=96** **grpId-injection-only=8**；library gate self-check (4/4 rejected)；check only 零写盘 |
| 3 | `node scripts/assert-animation-templates.cjs --all` | grpId negatives (3/3 rejected)；103 条模板全部通过（entr=56,emph=22,exit=24,path=1） |
| 4 | `node scripts/assert-registry-contract.cjs` | registry contract guard passed（exports=11，tracked key=exit_fade） |
| 5 | `node scripts/assert-publish-surface.cjs` | publish surface 恰为 [dist, types] |
| 6 | `npx tsc --noEmit -p tsconfig.json` | exit 0（仅 npm warn Unknown user config 噪声） |

`gsd_run check decision-coverage-verify` 本轮结果：`{"skipped":false,"blocking":false,"total":16,"honored":16,"not_honored":[],"message":"All trackable CONTEXT.md decisions are honored by shipped artifacts."}` exit 0。

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T1 | 语料到库的计数精确：104 页 / 103 键 / 103 正文 / entr56-emph22-exit24-path1，退场 24 条含 10 条 transition="out" | ✓ VERIFIED | 闸门② stats `pages=104 keys=103 bodies=103 triplets=85 ... manifest=103`；闸门③ `103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`；MANIFEST 探针 `slides=104` 且 sum(slides)=104、`counts.byPresetClass={entr:56,emph:22,exit:24,path:1}`；exit 24/10 transition="out" 由 `probeExitCharacteristics`（exit 模块自 01857314 起未变）复跑绿 |
| T2 | 生成物只能由生成器产出；--check 逐字节比对且零写盘（AC-06/36/37/38/39） | ✓ VERIFIED | 闸门① `5 generated file(s) match the committed sources` + `OK: --check wrote nothing (mtime/size unchanged)`；`node scripts/gen-animation-templates.cjs --bogus-flag` 本轮仍 exit 2（未知参数，零写盘）；执行后 `git status --porcelain src/animations specs/wps-office-animation` 为空 |
| T3 | 五个生成物出自同一次生成运行（批次不变式） | ✓ VERIFIED | 本轮 stat：MANIFEST.json 15:48:17.248、emphasis.ts .255、entrance.ts .256、exit.ts .257、path.ts .258（+0800）——跨度 10.0 ms ≪ `GENERATED_BATCH_WINDOW_MS=2000`（scripts/gen-animation-templates.cjs:48）；五文件同批重建于 ac8870c0 |
| T4 | 实例键是唯一主键，三元组不再是键（AC-02/17/19/20） | ✓ VERIFIED | `src/animations/registry.ts` 自 9dbe4ef0（2026-11-25 14:19 +0800，早于上一轮 verified）起未改动，上一轮边界探针结论继续成立：getTemplateByPresetKey("entr:10:99") → `E-ANIM-106`（三元组不可查）；闸门④本轮复跑绿（tracked key=exit_fade） |
| T5 | 查询面恰为 6 个契约导出（+4 兼容 +1 非契约 = 11 个运行时符号）（AC-03/21/22/23） | ✓ VERIFIED | 闸门① 与闸门④本轮均输出 `exports=11`；registry.ts 未变（9dbe4ef0），上一轮逐名清点（6 契约 / 4 兼容 / 1 非契约）继续成立 |
| T6 | 空键与非字符串输入行为有定义，不抛未捕获异常（AC-18） | ✓ VERIFIED | registry.ts 未变；上一轮探针 `getRegistryEntry("")→undefined`、`resolveEffect("")→E-ANIM-101` 仍成立；本轮闸门④复跑绿 |
| T7 | 未知效果名 / 未知 presetKey 必须报错并列出全部可用名（AC-04/26/27/28/30/31） | ✓ VERIFIED | registry.ts 未变；上一轮探针实测未知 effect / presetKey 报错列出 103 个名字（按 family：entrance 64 / exit 24 / emphasis 14 / path 1）；本轮 103 模板断言复跑绿 |
| T8 | 报错中回显的被拒值必须转义（AC-29） | ✓ VERIFIED | registry.ts 未变；上一轮探针 `a"b<c>d` 在报错文本中呈现为 `a&quot;b&lt;c&gt;d`；escape 出口本轮复核仍在 registry.ts:850 |
| T9 | 选项守卫顺序 type → direction → params（AC-05/32/34/35） | ✓ VERIFIED | registry.ts 未变；上一轮探针分别得到 `E-ANIM-103/104/105`，组合错误得 `E-ANIM-107`，顺序未倒置 |
| T10 | opts 缺省等价于只传 effect，params {} 合法（AC-33） | ✓ VERIFIED | registry.ts 未变；上一轮探针：省略 opts 与只传 effect 输出一致，`validateParamsForPresetKey("entrance_fade", {})` 合法 |
| T11 | 共用断言①–⑤+⑤-b 在 103/103 上成立（AC-07/40..46） | ✓ VERIFIED | 闸门③本轮：`103 template(s) passed assertions`（含 probePlaceholderCoverage / probeExitCharacteristics / probeAttributeAllowlist / probePlaceholderPlacement / probeManifestShapeAndOrder 全部在册） |
| T12 | 退场语义 24/24 成立：p:set dur="1" fill="hold" → style.visibility=hidden（AC-08/48..52） | ✓ VERIFIED | 闸门③ `probeExitCharacteristics` 复跑绿（24/24；10 条带 transition="out" 的键集精确匹配）；exit.ts 自 01857314 后未改 |
| T13 | MANIFEST 结构与注册表键集等价（AC-09/53..58） | ✓ VERIFIED | 独立 MANIFEST 探针（本轮）：`manifestVersion=2 records=103 fields=10 slides=104 true=95 false=8 falseKeys=8 libraryKeys=103 notes=7`；顶层键恰为 [counts,generator,manifestVersion,notes,sourceOfTruth,templates]；每条记录字段恰为 D-08 十项；MANIFEST 键集 = 从四个模板模块独立解析出的 103 键；无重复键 |
| T14 | 占位符集合恰 6 种、落位正确、计数精确（AC-59..64） | ✓ VERIFIED | 闸门③ `probePlaceholderCoverage` 复跑绿：__ID__ 103 / __SPID__ 103 / __NODETYPE__ 103 / __DELAY__ 206 / __DUR__ 102（仅 entrance_appear 无）/ __GRPID__ 103；`probePlaceholderPlacement` 复跑绿 |
| T15 | escapeTemplateValue 是唯一转义出口，回填点全部经过它（AC-10 转义子句 / AC-62） | ✓ VERIFIED | 本轮 grep 复核出口仍在 `src/animations/registry.ts:850`；引擎回填点 `src/animations/engine.ts`:1542/1550/1557/1560/1565/1566/1567 与 1605/1609/1616/1619/1620/1621/1622 全部包住 escapeTemplateValue，另有 :2056 bldP 属性；engine.ts 自 0fca4622（2026-11-20）未变，上一轮 AC-10 探针仍成立 |
| T16 | 语料只读；生成可重复且逐字节一致（AC-11/65/67） | ✓ VERIFIED | `git status --porcelain specs/wps-office-animation src/animations` 为空；`find specs/wps-office-animation/动画XML配置 -type f -newer src/animations/MANIFEST.json` 无输出（语料早于本次生成）；闸门①以同一语料重跑，5 个生成物逐字节一致 |
| T17 | KEY-MAPPING.md 由脚本生成且由 --check 逐字节把关（AC-11 / AC-68 映射子句） | ✓ VERIFIED | 闸门② 复跑绿并输出 `OK (check only, nothing written)`；当前字节门 `scripts/compare-wps-corpus.cjs:731-749`，漂移时报 `KEY-MAPPING.md differs from the rebuilt report at line N` 并 exit 1 |
| T18 | 104 页 / 103 键的差额是第 64/65 页的共用键（AC-66） | ✓ VERIFIED | 闸门② stats `triplets=85`；共用键断言（恰 1 个：emphasis_grow_shrink_grow_vertical，页 64/65）在 compare 的 MANIFEST↔corpus 交叉断言段复跑绿 |
| T19 | 发布面恰为 [dist, types]，语料与脚本不外发布（AC-69） | ✓ VERIFIED | 闸门⑤ `OK: publish surface is exactly [dist, types]`；闸门①也把该断言作为内嵌门禁重新跑过，exit 0 |
| T20 | 模板不写 a:t / p:txBody / 内联 xmlns（AC-71 + SPEC:100-106） | ✓ VERIFIED | 闸门③ `probeAttributeAllowlist` 复跑绿（a:t=0 / p:txBody=0 / 内联 xmlns=0）；四个模板模块自上一轮后未改动 |
| T21 | 库内正文与语料切片的任何差异必须由 --check 报告，不得被手工抹平（AC-68 / AC-70 / SPEC:94「模板正文原样来自语料」） | ✓ VERIFIED（上一轮 FAILED，本轮闭合） | 见下方 GAP-1 闭合证据：compare 新增 `readLibraryBodies()`（:208-240）逐键读回库内正文、`compareTemplateBody()`（:276-319）与占位符化切片逐字节对比；闸门②输出 `library-bodies=103 slices=104 byte-equal=96 grpId-injection-only=8` + `OK: library gate self-check (4/4 rejected)`；本轮内存储补丁探针把 entrance_appear 正文改 1 字节，compare exit 1 并报 `entrance_appear (page 1): template body differs from the corpus slice` |
| T22 | hasGrpId 的判定必须落在语料内层 cTn 上，且断言不得由注入方自证（D-35 / 02-VALIDATION.md §11 F-02-02） | ✓ VERIFIED（上一轮 FAILED，本轮闭合） | 见下方 GAP-2 闭合证据：gen 的注入守卫只匹配内层 `<p:cTn ... presetID="...">` 开标签（:392-412，属性判定 :403-406）；`hasGrpId = meta.hasGrpId`（:525）；assertTemplate 三分支只读 `nthCTn(frag,2)` 属性（:663-700），负例 3/3 被拒；MANIFEST 95 true / 8 false，且与 8 键注入表严格互补 |

**Score:** 22/22 truths verified（0 FAILED / 0 UNCERTAIN / 0 PRESENT_BEHAVIOR_UNVERIFIED）

### GAP-1 闭合证据（T21，02-06 / commits d400ae68 + 5a6a3bab）

- 库内正文读取：`scripts/compare-wps-corpus.cjs` `readLibraryBodies()` :208-240 按模板文件逐行解析 `xml:` 标记与 `'<p:par>...'` 字面量，遇到反斜杠转义 / 重复键 / 正文先于键都抛错（不是「解析不到就跳过」）。
- 逐键对比：`compareTemplateBody()` :276-319 —— 非注入键要求库内正文与占位符化切片**逐字节相等**（:315-317）；注入键要求切片里没有 `grpId=`（:295）、正文里 `grpId="__GRPID__"` 恰 1 个（:298-304）、且恰好位于内层 `presetID` 开标签（:305-308），剥掉这一个注入占位符后必须与切片逐字节相等（:309-314）。任何不完全等于这两种形态的差异都记入 problems，最终 `ERROR: compare-wps-corpus.cjs() error: N library/corpus body disagreement(s)`（:768-774）并 exit 1。
- 计数由闸门自身推导而非字面常量（D-07）：`grpIdOnly === INJECTION_KEYS.length`（:631-635）、`byteEqual + grpIdOnly === comparisons`（:625-630），因此 96 是「104 切片 − 8 个注入键」的推论；本轮输出 96/8/104 与之一致。
- 自检 4/4：`probeLibraryGateNegatives()`（:340-473，调用 :779-789）现场构造单字节改写、注入键缺占位符、非注入键多出占位符、占位符搬到第二个 cTn 四种反例，全部必须产生 problems，否则抛 `library gate self-check <case> was accepted`；闸门②输出 `OK: library gate self-check (4/4 rejected)`。
- 活体拒收（本轮独立探针）：用 `node -r <preload>` 在子进程内劫持 `fs.readFileSync`，把 `src/animations/entrance.ts` 里 entrance_appear 的 `__ID__` 改成 `__ID_MUT__`（仅内存，不落盘），compare 子进程 exit 1，stderr 含 `2 library/corpus body disagreement(s)`、`entrance_appear (page 1): template body differs from the corpus slice` 与 `compared 104 slices but classified 103`。证明该闸门对手工抹平 / 正文漂移确实 fail closed，而不是只做语料侧归一化。
- 上一轮 GAP-1 的具体缺口——`compare-wps-corpus.cjs` 只归一化语料侧、从不读库内正文；唯一的 XML 对比是 KEY-MAPPING 文件名列——现在被 :208-240 / :276-319 直接补上；`scripts/` 中「整段文本查 grpId」的旧写法仅剩 compare 语料侧 :280/:295/:306（属语料事实推导，合法），0 处 `meta.hasGrpId || needsGrpIdInjection`。

### GAP-2 闭合证据（T22，02-05 / commits 4164d38c + ac8870c0）

- 注入守卫：`scripts/gen-animation-templates.cjs` `injectGrpIdPlaceholder()` :392-412 —— 内层标签正则 `/<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/`（:393）只匹配到内层 `<p:cTn>`；匹配不到直接抛 `...the inner <p:cTn> carries no presetID (cannot inject grpId)`（:396-398）；`hasOwnProperty(parseAttributes(tag),'grpId')` 只对**匹配到的这个内层标签**判定（:403-406，注释写明旧「整段文本短路」已为 T22 删除），因此「把 grpId 搬到中层 cTn」不再能短路注入。
- hasGrpId 的来源：`extractTemplates` 里 `const hasGrpId = meta.hasGrpId`（:525），meta 来自 `readMeta(slice)`（语料切片事实）；注入逻辑另走 `needsGrpIdInjection = GRP_ID_INJECTION_KEYS.indexOf(header.key) !== -1`（:508），二者互不赋值。两条互斥性守卫：声明在 8 键表里但语料自带 grpId → 抛；不在表里且语料无 grpId → 抛（:514-524）。
- 期望值导出：`GRP_ID_INJECTION_KEYS` :112-121（8 键）、`EXPECTED_GRP_ID_CORPUS_NATIVE = 95` :131、`EXPECTED_GRP_ID_INJECTED = 8` :132，并在模块 exports（:1073-1080）里导出；库级分布自检 :619-632 在 95/8 不符时抛 `the library splits into N corpus-native grpId template(s) and M injected one(s) (expected 95 and 8)`。
- 断言侧：`scripts/assert-animation-templates.cjs` `assertTemplate` 的 grpId 分支 :663-700 只读内层 `nthCTn(frag,2)` 的属性（:643/:647）：hasGrpId=true 要求内层带 `__GRPID__` 且全模板 grpId 恰 1 个；hasGrpId=false 且在注入表里要求内层有占位符；hasGrpId=false 且不在表里要求全模板 0 个 grpId。`loadInjectionKeys()` :804-815 从 generator 读 8 键表，不是 8 元素数组就 fail closed。
- 负例探针：`probeGrpIdNegatives()` :1459-1526 用真实模板构造三个反例 —— A 把 grpId 搬到中层（应报 inner p:cTn）、B 注入键内层缺占位符、C 内层保留 + 中层多出（应报 expected exactly 1）—— 循环 :1507-1523 要求每个都被拒且消息含预期子串，任一被接受即抛 `grpId negative case ... was accepted`；闸门③输出 `OK: grpId negatives (3/3 rejected)`，并且在 `--all` 的 probeLibrary 序列 :1569 最前面执行。
- MANIFEST 侧：`probeManifestShapeAndOrder` 的 grpId 断言 :1251-1296 —— 每条的 `hasGrpId` 必须与「key 是否在 GRP_ID_INJECTION_KEYS」严格互补（:1271-1278），注入数/语料原生数必须等于 generator 导出的 8/95（:1285-1295）；独立 MANIFEST 探针本轮实测 true=95 / false=8，false 键集恰等于 8 键表，且记录字段仍是 D-08 十项、manifestVersion 保持 2、notes 明确写出 95/8 与内层 cTn 事实。
- 上一轮 PROBE C 的具体缺口——把 grpId 从内层搬到中层后 `guard_injected=FALSE`、产物内层缺 grpId、而 `assertTemplate(..., hasGrpId:true)` 仍 PASS——现在被注入守卫（:403-406）与 assert 内层分支（:663-700）双重拒绝；反例 A/B 就是它的回归覆盖。

### Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| `src/animations/entrance.ts` | 56 条入口模板 | ✓ EXISTS + SUBSTANTIVE | 92885 bytes；gen --check 逐字节一致；103 条断言通过 |
| `src/animations/emphasis.ts` | 22 条强调模板 | ✓ EXISTS + SUBSTANTIVE | 23180 bytes；同上 |
| `src/animations/exit.ts` | 24 条退场模板 | ✓ EXISTS + SUBSTANTIVE | 39062 bytes；24/24 退场语义断言绿 |
| `src/animations/path.ts` | 1 条路径模板 | ✓ EXISTS + SUBSTANTIVE | 2498 bytes；同上 |
| `src/animations/MANIFEST.json` | 103 条十字段元数据 | ✓ EXISTS + SUBSTANTIVE | 33804 bytes，manifestVersion=2，103 记录 × 10 字段，slides 合计 104，hasGrpId 95 true / 8 false |
| `src/animations/registry.ts` | 查询面（6 契约导出） | ✓ EXISTS + SUBSTANTIVE | 11 运行时导出；E-ANIM-101..107 在 :269-284；escapeTemplateValue 出口 :850；自 9dbe4ef0 未变 |
| `scripts/gen-animation-templates.cjs` | 生成器 + --check + 断言 | ✓ EXISTS + SUBSTANTIVE | 生成/检查/断言三用；本轮的注入守卫、95/8 分布自检与 exports 均在此 |
| `scripts/compare-wps-corpus.cjs` | 语料↔规格 ↔ 库内正文闸门 | ✓ EXISTS + SUBSTANTIVE | 新增 readLibraryBodies/compareTemplateBody/probeLibraryGateNegatives，本轮输出 96/8/104 + 4/4 自检 |
| `scripts/assert-animation-templates.cjs` | 模板断言 | ✓ EXISTS + SUBSTANTIVE | 103/103 + 3/3 grpId negatives；内层 cTn 判定 :663-700 |
| `scripts/assert-registry-contract.cjs` | 注册表契约 | ✓ EXISTS + SUBSTANTIVE | exit 0（exports=11，tracked key=exit_fade） |
| `scripts/assert-publish-surface.cjs` | 发布面 | ✓ EXISTS + SUBSTANTIVE | exit 0（[dist, types]） |
| `specs/wps-office-animation/KEY-MAPPING.md` | 103 键映射报告 | ✓ EXISTS + SUBSTANTIVE | --check 逐字节门绿且零写盘 |
| `package.json` | 发布面配置 | ✓ EXISTS + SUBSTANTIVE | 发布面仍为 [dist, types]；无新增依赖 |

### Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| 语料 XML（104 页） | 4 个模板模块 + MANIFEST | `extractTemplates` / `generateAll` / `placeholderize` | ✓ WIRED | 闸门① 5 个生成物与提交源逐字节一致，语料计数 104/103 对上 |
| 库内模板正文 | 占位符化语料切片 | compare `readLibraryBodies` → `compareTemplateBody` | ✓ WIRED（上一轮 PARTIAL，本轮闭合） | 103 正文 × 104 切片逐键对比，96 byte-equal + 8 仅注入 grpId；活体漂移探针 exit 1 |
| MANIFEST 键集 | registry 查询键集 | generator 生成 / 断言 | ✓ WIRED | 独立探针：libraryKeys=103 = MANIFEST 103 键，无重复；闸门④ exit 0 |
| MANIFEST.hasGrpId | 语料内层 p:cTn 事实 | gen `readMeta` → `record.hasGrpId` → `assertTemplate` | ✓ WIRED（上一轮 PARTIAL，本轮闭合） | gen :525 只取 meta；assert :663-700 只读内层；95/8 与 8 键表严格互补；3/3 负例被拒 |
| escapeTemplateValue 出口 | engine 回填点 | registry.ts:850 → engine.ts 多行 replace/getter | ✓ WIRED | 13 个回填调用点本轮 grep 复核全部经过出口；engine.ts 自 0fca4622 未变 |
| 六个验证门禁 | 本报告结论 | 本轮执行 | ✓ WIRED | 6/6 exit 0；另有 MANIFEST 探针 / 漂移探针 / decision-coverage / 债务扫描 |

### Data-Flow Trace

语料 XML → `extractRawContainers` / `readMeta` / `placeholderize` → 占位符化模板正文 + hasGrpId 事实 → 模板模块 / MANIFEST.json → assertTemplate + compareTemplateBody 两道闸门 → 门禁输出。

上一轮的两处断点（库内正文没有回读对比、hasGrpId 由注入方自证）现在都已接上：compare 从库内读回正文再与切片对质；gen/assert 的 grpId 判定只落在 meta（语料切片）与内层 `<p:cTn>` 上。剩余的可接受偏差只有 8 条文档化的注入键（语料原件无 grpId，模板用 `__GRPID__` 占位，运行时由引擎用 slide 的 grpId 回填），这正是 96+8 的来源，已由闸门自身的计数恒等式固定。

### Behavioral Spot-Checks

| # | 命令 | 预期 | 实际 | 结果 |
|---|------|------|------|------|
| 1 | `node scripts/gen-animation-templates.cjs --check` | 5 文件一致 + 零写盘 | exit 0，5/5，103 断言 | ✓ PASS |
| 2 | `node scripts/compare-wps-corpus.cjs --check` | 96/8 + 4/4 自检 | exit 0，stats 含 `byte-equal=96 grpId-injection-only=8`，`library gate self-check (4/4 rejected)` | ✓ PASS |
| 3 | `node scripts/assert-animation-templates.cjs --all` | 3/3 负例 + 103/103 | exit 0，两行 OK | ✓ PASS |
| 4 | `node scripts/assert-registry-contract.cjs` | 11 exports | exit 0，exports=11 | ✓ PASS |
| 5 | `node scripts/assert-publish-surface.cjs` | [dist, types] | exit 0 | ✓ PASS |
| 6 | `npx tsc --noEmit -p tsconfig.json` | 无类型错误 | exit 0 | ✓ PASS |
| 7 | MANIFEST 独立探针（Temp） | 103/10/95/8/104 | exit 0，`records=103 fields=10 slides=104 true=95 false=8` | ✓ PASS |
| 8 | 内存漂移探针（`node -r preload` 改 entrance_appear 1 字节） | compare 拒收 | 子进程 exit 1，`2 library/corpus body disagreement(s)`，`template body differs from the corpus slice` | ✓ PASS（fail closed） |
| 9 | `node scripts/gen-animation-templates.cjs --bogus-flag` | 未知参数报错 | exit 2，零写盘 | ✓ PASS |
| 10 | `gsd_run check decision-coverage-verify` | 决策全被尊重 | 16/16 honored，blocking:false | ✓ PASS |
| 11 | 语料/生成物只读检查 | 工作区干净 | `git status --porcelain src/animations specs/wps-office-animation` 空；无语料文件新于 MANIFEST | ✓ PASS |
| 12 | 债务标记扫描 | 无 TBD/FIXME/XXX | scripts/*.cjs、src/animations/*.ts、MANIFEST.json 均 0 | ✓ PASS |

### Probe Execution

| Probe | 命令/方法 | 输出 | 判定 |
|-------|-----------|------|------|
| P-01 指纹（本轮） | `gsd_run query verification.fingerprint "<phase_dir>" <25 个仓库相对路径>` | covered_files 25 项；`v4:sha256:3c086c4a344f4a9656d210eac25b989b70b58db25715cf0d7a07487740833adf` | PASS（绝对路径版本会 fail closed，已记录教训） |
| P-02 未知参数 | `node scripts/gen-animation-templates.cjs --bogus-flag` | exit 2；零写盘 | PASS |
| P-03 库内正文漂移 | 子进程 `fs.readFileSync` 补丁，entrance_appear `__ID__`→`__ID_MUT__` | exit 1；2 条 disagreement；命中 page 1 + 104/103 分类不等 | PASS（GAP-1 活体证据） |
| P-04 grpId 负例 | `node scripts/assert-animation-templates.cjs --all` | `OK: grpId negatives (3/3 rejected)` | PASS（GAP-2 活体证据） |
| P-05 库闸门自检 | `node scripts/compare-wps-corpus.cjs --check` | `OK: library gate self-check (4/4 rejected)` | PASS |
| P-06 MANIFEST 结构 | Temp 脚本独立解析 | 103 记录 / 10 字段 / 95 true / 8 false / slides 104 / notes 7 / libraryKeys 103 | PASS |
| P-07 批次不变式 | stat 五个生成物 | mtime 跨度 10.0 ms < 2000 ms | PASS |
| P-08 注册表边界 | 上一轮探针（registry.ts 未变） | E-ANIM-101/103..107、103 名单、转义 | PASS（carried，代码未变） |
| P-09 转义出口/回填 | grep + 上一轮探针（registry/engine 未变） | 出口 :850；回填点全部经过它 | PASS |
| P-10 决策覆盖 | `gsd_run check decision-coverage-verify` | 16/16 honored | PASS |
| P-11 债务标记 | grep TBD/FIXME/XXX | 0 | PASS |
| P-12 语料只读/可重复 | git status + find -newer + gen --check | 干净、语料更旧、产物一致 | PASS |

### Requirements Coverage

| Requirement | 描述 | 状态 | Evidence |
|-------------|------|------|----------|
| TPL-01 | 入库 103 条效果模板（56/22/24/1） | ✓ SATISFIED | 闸门①/③ 103 条全绿；闸门② manifest=103 |
| TPL-02 | 按效果名 / presetKey 查询到模板与元数据 | ✓ SATISFIED | 闸门①/④ 11 导出；registry.ts 未变的边界探针；MANIFEST 键集等价 |
| TPL-03 | 占位符化、可直接拼接的模板正文 | ✓ SATISFIED | 闸门②：103 正文 vs 104 切片，96 byte-equal + 8 仅注入 grpId；6 种占位符计数精确 |
| TPL-04 | 语料↔库的映射报告（KEY-MAPPING.md） | ✓ SATISFIED | 闸门② --check 零写盘；KEY-MAPPING 字节门 :731-749；triplets=85 |
| TPL-05 | hasGrpId 等语料事实与模板一致、可被断言守住 | ✓ SATISFIED | gen :525 + assert :663-700 + MANIFEST 95/8 严格互补 + 3/3 负例；闸门② 交叉断言 |

- 覆盖 5/5，无遗漏、无未映射 ID。
- `.planning/REQUIREMENTS.md` 中 TPL-01..TPL-05 均标 `Complete`（映射表 :79-83；描述行 :13-17）。
- 02-05-PLAN frontmatter `requirements: [TPL-01, TPL-03]`、02-06-PLAN `requirements: [TPL-03, TPL-04]`，两者 `requirements_addressed` 均列全部五个 ID，因此 TPL-02/TPL-05 也有对应 plan 账目。

### Anti-Patterns Found

| 模式 | 位置 | 严重度 | 说明 |
|------|------|--------|------|
| 债务标记 TBD/FIXME/XXX | scripts/*.cjs、src/animations/*.ts、MANIFEST.json | 无 | 本轮扫描 0 命中 |
| 占位实现 / stub | 生成物与断言脚本 | 无 | 六个门禁全绿；103/103 断言；4/4 + 3/3 负例 |
| 手工抹平模板差异 | 库内正文 vs 语料 | 无（已修复） | 上一轮 GAP-1；现在 compare 逐键回读并 fail closed（P-03 活体证明） |
| 注入方自证 grpId | gen/assert | 无（已修复） | 上一轮 GAP-2；现在只读 meta + 内层 cTn，3/3 负例 |
| 文档漂移（旧数字） | 02-SPEC.md:17/:68/:197、02-01-PLAN.md:31/:236（95/103 旧口径）；src/animations/engine.ts:1561-1564（旧 168 文案） | WARNING | 已登记为 review Info 项 / DEF-01，不阻塞本阶段目标；本阶段禁止改这些规划文档 |

### Deferred Items

| ID | 内容 | 归属 |
|----|------|------|
| DEF-01 | 旧 117/168/82/81/87 数字仍在 ROADMAP/REQUIREMENTS/PROJECT/STATE；SPEC:14-16 已取代 | Phase 03/04/05 + close-out |
| DEF-02 | 回归套件 17 文件 / 16 failed 为既有 legacy 基线（02-VALIDATION.md §9 第 3 项，X-L7 仅观察）；tests/ 受 D-01 保护 | Phase 03/04/05 |
| DEF-03 | 02-REVIEW-DISPOSITION.md 仍记录 10 open / 21 total（WR-01..04、IN-01..06） | 后续阶段 triage |
| DEF-04 | AC-10/AC-62 缺常驻断言（02-VALIDATION.md §11 F-02-01），探针绿 | Phase 03/04/05 测试补齐 |

### Advisory（New Scope, Unevidenced）

| ID | 内容 | 证据状态 | 归属 |
|----|------|----------|------|
| ADV-01 | assert --all 通过 generator.extractTemplates()（:782）读语料，手工改生成物只能被 gen --check 抓住；两道闸门不可合并 | code-read | review backlog |
| ADV-02 | 语料 56 条 p:par 的 fmla="" 是 WPS 原样（SPEC:94 要求原样入库） | code-read | 无（事实记录） |
| ADV-03 | 上一轮的 covered_files（21）/digest（c6eb63e7…）已过期；以本轮 25 项 / 3c086c4a… 为准 | tool-output | 无（已刷新） |
| ADV-04 | compare :280 从整段切片推导 hasGrpId，gen/assert 读内层 cTn；当前语料二者等价，若未来外层出现 grpId，比较器需同步内层判定（review WR-01，open/deferred） | code-read | Phase 03/04/05 review triage |

### Human Verification Required

None。

- 本阶段是库/基础设施交付，六个门禁 + 独立探针已覆盖全部 must-haves；`behavior_unverified = 0`，无 PRESENT_BEHAVIOR_UNVERIFIED 项。
- UAT 已在上一轮完成：`02-UAT.md` status complete，2/2 passed（103 条模板在 PowerPoint 中渲染；24 条退场的 visibility→hidden + transition="out"），updated 2026-11-25T08:17:55.694Z，commit f5816c35。
- gap closure 之后 UAT 仍有效：四个模板模块最后一次改动是 01857314（2026-11-25 16:09:38 +0800，**早于** UAT 签名 f5816c35 16:17:58）；之后 `src/animations` 唯一改动是 MANIFEST 元数据（hasGrpId 95/8），模板正文体积（92885/23180/39062/2498）与上一轮记录一致，渲染内容未变。

### Gaps Summary

上一轮报告的两个 gap 都已闭合，本轮未发现新 gap：

- **GAP-1（T21）**：库内正文 vs 语料切片逐键对比缺失。02-06 增加 `readLibraryBodies` / `compareTemplateBody` / `probeLibraryGateNegatives`，闸门②本轮输出 96/8/104 与 4/4 自检；本轮内存漂移探针让 compare 对 1 字节改写 exit 1。**CLOSED**。
- **GAP-2（T22）**：hasGrpId 由注入方自证。02-05 让注入守卫只匹配内层 `<p:cTn>`、`hasGrpId = meta.hasGrpId`、assert 只读 `nthCTn(frag,2)`，并导出 95/8 期望 + 3/3 负例；MANIFEST 独立探针实测 95 true / 8 false 且与 8 键表严格互补。**CLOSED**。

判定路径：22 条 must-have 全部 VERIFIED；无 FAILED、无 UNCERTAIN、无 blocker anti-pattern；Human Verification Required 为空；behavior_unverified=0。按 verifier 决策树 → **status: passed**。

### Verification Metadata

| 项 | 值 |
|----|----|
| 复验轮 | 2（上一轮 commit 6cd2918f，status gaps_found，score 20/22，verified 2026-11-26T04:42:15Z） |
| HEAD | `6e0026b2`（2026-11-26 18:18:00 +0800，docs(02): add code review report） |
| Node | v24.22.1 |
| 门禁 | 6/6 exit 0 |
| 指纹 | covered_files 25 项 / `v4:sha256:3c086c4a344f4a9656d210eac25b989b70b58db25715cf0d7a07487740833adf` |
| 状态查询 | `gsd_run query verification.status "<phase_dir>"`（写盘后执行，预期 `passed`） |
| 既有基线 | `yarn test` / `node tests/run-all.cjs`：17 文件 / 16 failed，仅 observation（02-VALIDATION.md §9 第 3 项，X-L7），非本阶段信号 |

### 复现命令

```bash
cd /e/git/PptxGenJS
node scripts/gen-animation-templates.cjs --check
node scripts/compare-wps-corpus.cjs --check
node scripts/assert-animation-templates.cjs --all
node scripts/assert-registry-contract.cjs
node scripts/assert-publish-surface.cjs
npx tsc --noEmit -p tsconfig.json

# 指纹（仓库相对路径；绝对路径会 fail closed）
GSD_RUN='C:/Users/zcl/.claude/gsd-core/bin/gsd_run'
"$GSD_RUN" query verification.fingerprint "E:/git/PptxGenJS/.planning/phases/02-animation-template-library" \
  .planning/phases/02-animation-template-library/02-01-PLAN.md \
  .planning/phases/02-animation-template-library/02-01-SUMMARY.md \
  .planning/phases/02-animation-template-library/02-02-PLAN.md \
  .planning/phases/02-animation-template-library/02-02-SUMMARY.md \
  .planning/phases/02-animation-template-library/02-03-PLAN.md \
  .planning/phases/02-animation-template-library/02-03-SUMMARY.md \
  .planning/phases/02-animation-template-library/02-04-PLAN.md \
  .planning/phases/02-animation-template-library/02-04-SUMMARY.md \
  .planning/phases/02-animation-template-library/02-05-PLAN.md \
  .planning/phases/02-animation-template-library/02-05-SUMMARY.md \
  .planning/phases/02-animation-template-library/02-06-PLAN.md \
  .planning/phases/02-animation-template-library/02-06-SUMMARY.md \
  package.json \
  scripts/assert-animation-templates.cjs \
  scripts/assert-publish-surface.cjs \
  scripts/assert-registry-contract.cjs \
  scripts/compare-wps-corpus.cjs \
  scripts/gen-animation-templates.cjs \
  specs/wps-office-animation/KEY-MAPPING.md \
  src/animations/MANIFEST.json \
  src/animations/emphasis.ts \
  src/animations/entrance.ts \
  src/animations/exit.ts \
  src/animations/path.ts \
  src/animations/registry.ts

"$GSD_RUN" query verification.status "E:/git/PptxGenJS/.planning/phases/02-animation-template-library"

# 本轮独立探针（不写仓库；Temp 脚本）
node C:/Users/zcl/AppData/Local/Temp/verify02-manifest.cjs
node C:/Users/zcl/AppData/Local/Temp/verify02-mutate.cjs   # 子进程 preload 内存改写 + compare 拒收
```

---

*Verified: 2026-11-26T10:28:43Z*
*Verifier: Claude (subagent, gsd-verifier)*
