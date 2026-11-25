---
phase: 02-animation-template-library
verified: 2026-11-25
status: human_needed
score: 1.0
covered_files:
  - .planning/phases/02-animation-template-library/02-01-PLAN.md
  - .planning/phases/02-animation-template-library/02-01-SUMMARY.md
  - .planning/phases/02-animation-template-library/02-02-PLAN.md
  - .planning/phases/02-animation-template-library/02-02-SUMMARY.md
  - .planning/phases/02-animation-template-library/02-03-PLAN.md
  - .planning/phases/02-animation-template-library/02-03-SUMMARY.md
  - .planning/phases/02-animation-template-library/02-04-PLAN.md
  - .planning/phases/02-animation-template-library/02-04-SUMMARY.md
  - package.json
  - scripts/assert-animation-templates.cjs
  - scripts/assert-publish-surface.cjs
  - scripts/assert-registry-contract.cjs
  - scripts/compare-wps-corpus.cjs
  - scripts/gen-animation-templates.cjs
  - specs/wps-office-animation/KEY-MAPPING.md
  - src/animations/MANIFEST.json
  - src/animations/emphasis.ts
  - src/animations/entrance.ts
  - src/animations/exit.ts
  - src/animations/path.ts
  - src/animations/registry.ts
covered_digest: "v4:sha256:badf9ccdb15df2ba7c93c28d4350d1f2fb58dbd9e80e391373023eb945e12281"
behavior_unverified: true
overrides_applied: false
overrides: []
re_verification: true
gaps: []
deferred:
  - id: DEF-01
    title: ROADMAP/REQUIREMENTS/PROJECT/STATE 仍用旧口径数字（117 效果名 / 168 库容 / 81 / 87 / 82）
    reason: 任务书 §4(a) 裁定为口径漂移，须由后续阶段统一校准；本阶段不自行改这些文件。
    owner: Phase 03 / 04 / 05
    evidence: 02-SPEC.md:14-16、02-CONTEXT.md:183、02-04-PLAN.md:178
  - id: DEF-02
    title: 回归测试债：yarn test 与 node tests/run-all.cjs 退出码 1（17 个文件 16 个失败）
    reason: 同一批测试在基线 worktree 95c48e97 复跑逐文件失败计数完全一致，且 git diff --stat 95c48e97..HEAD -- tests/ 为空，属旧基线口径债务而非本阶段引入。
    owner: Phase 03 / 04 / 05
    evidence: 02-CONTEXT.md:45(D-01)、02-CONTEXT.md:48(D-04)
  - id: DEF-03
    title: 阶段 02 代码评审发现 17 条 deferred（WR-03 / WR-06 / WR-07 + IN-01..IN-14）
    reason: 02-REVIEW-DISPOSITION.md 台账 open=0，17 条已各自登记推迟目标与归属阶段；已修的 WR-01/02/04/05 由本轮直接读码与红路径复验。
    owner: 见 02-REVIEW-DISPOSITION.md（WR-03→03；WR-06→03/04/05；WR-07→04/05；IN-01→03；IN-02→04/05；IN-03/04/05/07/08/09/10/11→03/04/05；IN-12→05；IN-06→05；IN-13/IN-14→阶段收尾）
    evidence: 02-REVIEW-DISPOSITION.md、02-REVIEW-FIX.md
  - id: DEF-04
    title: AC-10 转义子句与 AC-62 回填路径在仓内没有永久断言
    reason: 两条行为本轮已实测成立（见行为验证 §5），但断言尚未固化进 scripts/assert-animation-templates.cjs；02-VALIDATION.md §9 已登记。
    owner: Phase 03 / 04 / 05
    evidence: 02-VALIDATION.md §9
advisory:
  - id: ADV-01
    title: assert --all 的数据源是语料，手改生成物只能由 gen --check 兜住
    reason: assert-animation-templates.cjs 经 loadGenerator().extractTemplates() 读 specs/ 语料（scripts/assert-animation-templates.cjs:756-770、scripts/gen-animation-templates.cjs:393-394），因此生成物被手改时 assert --all 仍可能为绿；实测确认（RED_C）。两条闸门需保持并列，不可合并。
    owner: 架构提醒
    evidence: scripts/assert-animation-templates.cjs:756-770、scripts/gen-animation-templates.cjs:393-394
  - id: ADV-02
    title: 语料里 56 处 fmla="" 是 WPS 导出原样，不是占位符回填产物
    reason: 若后续新增“空属性值即失败”的断言，需先把 fmla 与占位符回填空值区分开，否则会误报。
    owner: Phase 03 / 04 / 05
    evidence: specs/wps-office-animation/动画XML配置/*.xml 中 fmla="" 计数 56；AC-61 未被违反
  - id: ADV-03
    title: 旧轮 02-VERIFICATION.md（Nov 16）的 covered_files 已失效
    reason: 旧文件 status=passed 但 covered_files 指向上一轮文件，指纹不可复现；本轮按任务书整份覆盖。
    owner: 本轮已处理
    evidence: 任务书 §1
behavior_unverified_items:
  - id: BV-01
    ref: HV-01
    behavior: 103 条模板在 PowerPoint 中的实际渲染效果
    why: 需要真实 PowerPoint 渲染管线，本环境不可得
  - id: BV-02
    ref: HV-02
    behavior: 24 条退场模板的退场语义正确性
    why: 需要真实 PowerPoint 渲染管线，本环境不可得
coincidental_reliance_items: []
human_verification:
  - id: HV-01
    item: 103 条模板在 PowerPoint 中的实际渲染效果（打开/转图目视核对）
    reason: 需要真实 PowerPoint 渲染管线，仓内无法自动判定；02-VALIDATION.md §7 已登记为 Manual-Only 并推迟到 Phase 5 COM。
    scheduled: Phase 05（COM 验证）
  - id: HV-02
    item: 24 条退场模板的退场语义正确性（style.visibility→hidden 与 transition="out" 的实际退场表现）
    reason: 需要真实 PowerPoint 渲染管线，仓内无法自动判定；02-VALIDATION.md §7 已登记为 Manual-Only 并推迟到 Phase 5。
    scheduled: Phase 05
---

# 阶段 02 验证报告 —— 动画模板库与效果命名映射

- 验证者：gsd-verifier（子代理 verifier-02，独立取证，未采信 SUMMARY 自述）
- 验证日期：2026-11-25；仓库 HEAD = e51ba966；基线起点 = 95c48e97
- 验证模式：RE-VERIFICATION（阶段目录已有旧轮 02-VERIFICATION.md，其 covered_files 已失效，本轮整份覆盖）
- 需求基线：.planning/phases/02-animation-template-library/02-SPEC.md（11 条需求 R1..R11 + 71 条 AC），不采用 ROADMAP/REQUIREMENTS 的 117/168 旧口径

## 1. 阶段目标与总体判定

阶段 02 的目标是：用 WPS 语料重建一个 103 条模板的动画模板库，并给出效果名 → 模板的命名映射契约；模板只能由生成器产出，仓内以 `--check` 闸门兜住，查询面只暴露 6 个契约符号。

| 判定维度 | 结论 |
| --- | --- |
| 11 条需求（R1..R11） | 全部 VERIFIED |
| 71 条 AC | 全部 VERIFIED（71 个互异 AC 编号在 scripts/ 下有守卫落点，与 02-VALIDATION.md §5.1 的 8+7+30+25+1 完全对齐） |
| 6 条闸门 | 全部 exit 0，且在离仓副本上用 12 种变异证明其非空转 |
| 缺口（gaps） | 0 条 |
| 需人工验证（human_verification） | 2 条（PowerPoint 渲染与退场语义，需真实 Office 管线） |
| 最终 status | **human_needed** |

判定依据（角色章程 Step 9 顺序）：① 无 FAILED 真相 / MISSING / STUB / NOT_WIRED / blocker 反模式 → 不判 gaps_found；② 存在 2 条 human verification 项 → 判 human_needed；③ 「全绿且无 human 项 → passed」不成立，故不写 passed。

## 2. Observable Truths（可观测真相）

下表每一行都是本轮亲自执行命令得到的输出，不是任何 SUMMARY 的自述。

| # | 可观测真相 | 证据 | 判定 |
| --- | --- | --- | --- |
| T1 | 生成器 `--check` 通过：5 个生成物逐字节一致、103 模板断言通过、registry 导出面 = 11、发布面 = [dist, types] | `node scripts/gen-animation-templates.cjs --check` → exit 0；输出 “OK: 5 generated file(s) match the committed sources” / “OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)” / “OK: registry export surface = 11 runtime symbols” / “OK: publish surface is exactly [dist, types]” | VERIFIED |
| T2 | 语料闸门通过：104 页 ↔ 103 键，页面级 emph=23 与模板级 emph=22 的差额已显式建模 | `node scripts/compare-wps-corpus.cjs --check` → exit 0；pages=104 keys=103 bodies=103 triplets=85 classes={entr56,exit24,path1,emph23} templates={entr56,exit24,path1,emph22} manifest=103；“OK (check only, nothing written)” | VERIFIED |
| T3 | 全库断言闸门通过 | `node scripts/assert-animation-templates.cjs --all` → exit 0；“OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)” | VERIFIED |
| T4 | registry 契约闸门通过：运行时导出恰 11 | `node scripts/assert-registry-contract.cjs` → exit 0；exports=11 | VERIFIED |
| T5 | 发布面闸门通过 | `node scripts/assert-publish-surface.cjs` → exit 0；[dist, types] | VERIFIED |
| T6 | 类型检查通过 | `npx tsc --noEmit` → exit 0，无输出 | VERIFIED |
| T7 | 103 条模板 / 104 页语料 / 分族 56-22-24-1 / source=corpus | 模板探针：emphasis 22 / entrance 56 / exit 24 / path 1；MANIFEST counts={total:103,byPresetClass:{entr:56,emph:22,exit:24,path:1},slides:104,source:'corpus'} | VERIFIED |
| T8 | 契约面只暴露 6 个查询符号，运行时导出共 11（6 契约 + 5 @deprecated 兼容符号） | 实际 export 行 17 条（6 条纯类型 + 11 条运行时）；registry.ts 的 @deprecated 恰 5 处（:771/:783/:799/:824/:846） | VERIFIED |
| T9 | 错误码恰 7 个 E-ANIM-101..107，前缀统一为 `ERROR: <api>() error: [<code>] <reason>` | registry.ts:269-284 ERROR_CODES 表 7 项；resolverError() :297-307；探针实测 `resolveEffect('')` → E-ANIM-101，消息前缀 “ERROR: resolveEffect() error: ”，并附完整 103 个可用效果名清单（四族 emphasis 14 / entrance 64 / exit 24 / path 1，不截断） | VERIFIED |
| T10 | 保留名走原型防御；未知 presetKey 与旧三元组键报 E-ANIM-106 | `resolveEffect('__proto__')` → E-ANIM-102（文案点名 __proto__ 会顺着原型链伪装成注册表条目）；`getTemplateByPresetKey('entr:10:0')` → E-ANIM-106（文案说明键是实例键，如 entrance_fade） | VERIFIED |
| T11 | 守卫顺序 = type → direction → params | 探针：非法 type → E-ANIM-107；族不符 → E-ANIM-103；direction → E-ANIM-104；params → E-ANIM-105；`validateParamsForPresetKey('entrance_fade',{})` → {}；`resolveEffect('exit_fade',{params:{}})` 正常返回 | VERIFIED |
| T12 | MANIFEST 形状合规 | manifestVersion=2；顶层键恰 [manifestVersion,generator,sourceOfTruth,notes,counts,templates]；templates 103 条、每条 10 个规定字段 0 缺失；easing 100 条为 null、0 条空串；顺序 emph→entr→exit→path；emphasis_grow_shrink_grow_vertical 的 slides=[64,65]；MANIFEST 键集合 == ANIMATION_REGISTRY 键集合 | VERIFIED |
| T13 | 占位符契约成立：恰 6 个占位符、__DELAY__ 每条恰 2 处、__DUR__ 仅 entrance_appear 缺失、__GRPID__ 非全覆盖 | 模板探针统计；`escapeTemplateValue('a&b<c>"d"')` → `a&amp;b&lt;c&gt;&quot;d&quot;` | VERIFIED |
| T14 | 退场特征成立：24 条 exit 全含 p:set + style.visibility→hidden，transition="out" 恰 10 条 | 模板探针；与 harness baseline（exitTemplates 24 / transitionOut 10，键集合 exit_fade、exit_wheel_1..4、exit_wheel_8、exit_wipe_top/right/bottom/left）一致 | VERIFIED |
| T15 | 生成物必须同批生成（mtime 批次不变量）成立 | MANIFEST.json 12:46:21.929657900、emphasis.ts .936654500、entrance.ts .937653300、exit.ts .965639600、path.ts .967448100（跨度 38ms，远小于生成器 GENERATED_BATCH_WINDOW_MS = 2000）；gen --check 自带批次守卫（scripts/gen-animation-templates.cjs:48、:787） | VERIFIED |
| T16 | KEY-MAPPING.md 是生成物且由语料闸门把关 | compare-wps-corpus.cjs:293-305 的 --check 分支做逐行比对后写 mappingProblems，非 --check 才写盘（:306-308），problems 非空则 exit 1（:323-326）；离仓副本改一行 → exit 1，文案 “KEY-MAPPING.md differs from the rebuilt report at line 125” | VERIFIED |
| T17 | 语料只读，生成器不改 specs/ | 离仓副本：语料多一页 → “the corpus holds 105 slide files (expected 104)”；nodeType 漂移 → “--check modified src\animations\MANIFEST.json（--check 必须只读）”，恢复后 exit 0 | VERIFIED |
| T18 | 发布面白名单恰 [dist, types]，语料不进 npm 产物 | publish:check 通过；`npm pack --dry-run` 的 Tarball Contents 共 10 个文件（LICENSE、README.md、dist/pptxgen.bundle.js(+map)、dist/pptxgen.cjs.js、dist/pptxgen.es.js、dist/pptxgen.min.js(+map)、package.json、types/index.d.ts），无 specs/ | VERIFIED |
| T19 | 断言非空转（变异红路径） | 见 §4：11 类变异被逐条捕获并给出具体消息 | VERIFIED |
| T20 | 模板回填不留残缺占位符、输出无裸 & | 运行时探针（engine.buildPageAnimationTiming，elId 含敌意字符）：XML 长 1426、残留占位符 0、裸 & 0、占位符无恶意外泄 | VERIFIED |

## 3. 需求覆盖（11 需求 + 71 AC）

| 需求 / 计划 must-have | AC | 判定 | 关键证据 |
| --- | --- | --- | --- |
| R1 语料驱动的模板库 | AC-01,12,13,14,15,16 | VERIFIED | T7/T12；103 模板全部 source='corpus'；共享键 emphasis_grow_shrink_grow_vertical 覆盖第 64/65 页 |
| R2 实例键是唯一主键 | AC-02,17,18,19,20 | VERIFIED | 103 键唯一、字符集全部匹配 ^[a-z0-9_]+$；getEffectByPreset('emph',6) 返回 12 条 presetKey 且字典序升序；旧效果名 fadeIn → E-ANIM-101 |
| R3 契约面 6 + 兼容面 | AC-03,21,22,23,24,25 | VERIFIED | T8；listEffects()=103，分族 in=56 / out=24 / attention=22 / path=1 |
| R4 未知即报错 | AC-04,26,27,28,29,30,31 | VERIFIED | T9/T10；被拒值已转义（`<b>&"x"` → &lt;b&gt;&amp;&quot;x&quot;） |
| R5 只接受 effect 与 type | AC-05,32,33,34,35 | VERIFIED | T11 |
| R6 生成器独占 + --check 闸门 | AC-06,36,37,38,39 | VERIFIED | T1/T15/T17；两次生成逐字节相同、--check 不写盘 |
| R7 模板不变量 | AC-07,40..47 | VERIFIED | 变异红路径覆盖 spid/nodeType/xmlns/前缀/三层 p:par/标签配平/__DELAY__ 落位/行为树非空；assertAllTemplates() 连跑两次结果一致（AC-47） |
| R8 退场特征 | AC-08,48..52 | VERIFIED | T14 |
| R9 MANIFEST 是生成物 | AC-09,53..58 | VERIFIED | T12；手改 MANIFEST.json 会被 gen --check 的逐字节比对挡下 |
| R10 占位符与转义 | AC-10,59..64 | VERIFIED | T13/T20 |
| R11 语料只读 + 差异上报 | AC-11,65..68 | VERIFIED | T16/T17 |
| 负向 AC-69 发布面 | AC-69 | VERIFIED | T18 |
| 负向 AC-70 不得手改生成物 | AC-70 | VERIFIED | 离仓副本手改 emphasis.ts → gen --check exit 1（“src/animations/emphasis.ts differs from the generator output at line 11”） |
| 负向 AC-71 不得写用户对象内容 | AC-71 | VERIFIED | 属性白名单实测恰 {ppt_x,ppt_y,ppt_w,ppt_h,r,style.rotation,style.visibility}；无模板含 <a:t> / <p:txBody>；离仓副本注入 <a:t> / <p:txBody> / style.fill 后 assert --all 依次 exit 1 |

AC 落点核对：`grep` scripts/ 下四个脚本共出现 71 个互异编号 AC-01..AC-71（无缺号），与 02-VALIDATION.md §5.1 的 8(gen) + 7(corpus) + 30(assert) + 25(registry) + 1(publish) = 71 逐一对齐。

## 4. 红路径变异探针（证明守卫不是空转）

全部在离仓副本（C:/Users/zcl/AppData/Local/Temp/gsd02red）或进程内副本上执行，仓库零改动；每条变异都必须让对应闸门变红才算数。

| 编号 | 变异 | 观察到的失败 | 判定 |
| --- | --- | --- | --- |
| RED_A | registry.ts 追加第 12 个运行时导出 | registry:check exit 1：“registry.ts runtime export surface does not match the expected 11 symbols (got 12: ANIMATION_REGISTRY, DIRECTION_PRESET_MAP, __probeExtra, …)”；gen --check 同样 exit 1（“registry guard failed: …”） | 捕获 |
| RED_B | package.json files 改成 [dist,types,specs] | publish:check exit 1：“package.json files must be exactly ["dist","types"] (order-sensitive), got ["dist","types","specs"]”；gen --check exit 1（“publish guard failed: …”） | 捕获 |
| RED_C | 手改 src/animations/emphasis.ts | gen --check exit 1：“src/animations/emphasis.ts differs from the generator output at line 11” | 捕获 |
| RED_D | 改一行 KEY-MAPPING.md | compare --check exit 1：“KEY-MAPPING.md differs from the rebuilt report at line 125” | 捕获 |
| RED_E | 未知旗标 | 打印 usage 且 exit 2，生成物 sha256 未变（不写盘） | 捕获 |
| RED_F | 语料多一页 / nodeType 漂移 | “the corpus holds 105 slide files (expected 104)” / “--check modified src\animations\MANIFEST.json（--check 必须只读）” | 捕获 |
| RED_G | 语料注入 <a:t>boom</a:t> | assert --all exit 1：“Template entrance_fade: the template body carries a text run (<a:t)” | 捕获 |
| RED_H | 语料注入 <p:txBody/> | assert --all exit 1：“Template entrance_fade: the template body carries a <p:txBody>” | 捕获 |
| RED_I | 语料属性名改为 style.fill | assert --all exit 1：“Template entrance_fade: <p:attrName>style.fill</p:attrName> is outside the allow list” | 捕获 |
| RED_J | 进程内改写模板正文（8 类语义变异） | 全部被 assertTemplate 拦下并点名：spid 写死 → “<p:spTgt> carries spid="10" (expected __SPID__)”；nodeType 写死 → “nodeType is not the __NODETYPE__ placeholder”；注入 xmlns → “the template declares an xmlns: attribute”；元素前缀越界 → “<p:animXScale> opens 1 times but closes 0 times”；__DELAY__ 落位丢失 → “the inner layer has no <p:cond delay="__DELAY__"/>”；标签不配平 → “the template does not end with </p:par>”；空 spid → “carries spid="" (expected __SPID__)”；占位符缺失 → “__ID__ appears 0 times but the template has 4 <p:cTn> elements”；未变异的基线 → 通过 | 捕获 |

所有变异在恢复后对应闸门均回到 exit 0（断言幂等、生成物逐字节还原）。

## 5. 行为验证专项（两条 Manual-Only 的可验证性裁定）

02-VALIDATION.md §7 把 4 条列为 Manual-Only。逐条裁定如下：

| 项 | 裁定 | 依据 |
| --- | --- | --- |
| AC-10 转义子句 | **可自动验证，已验证** | `escapeTemplateValue('a&b<c>"d"')` === `a&amp;b&lt;c&gt;&quot;d&quot;`（registry.ts:850-852）；被拒值同样被转义 |
| AC-62 回填必须经 escapeTemplateValue | **可自动验证，已验证** | 运行时探针：engine.buildPageAnimationTiming 产出 XML 1426 字符、残留占位符 0、裸 & 0、敌意字符未进入占位符；静态 18 处调用点全部走 escapeTemplateValue |
| 103 条模板在 PowerPoint 的渲染效果 | **不可自动验证 → human_verification** | 需真实 PowerPoint 渲染管线 |
| 24 条退场模板的退场语义 | **不可自动验证 → human_verification** | 需真实 PowerPoint 渲染管线 |

前两条的永久断言缺口登记为 DEF-04（deferred，不计 gap，因为行为本身已实测成立）。

## 6. Required Artifacts（必需产物）

| 产物 | 状态 | 证据 |
| --- | --- | --- |
| src/animations/registry.ts（契约面 + 兼容面 + 7 错误码） | PRESENT | 11 个运行时导出；ERROR_CODES 恰 7 项；@deprecated 恰 5 处 |
| src/animations/{entrance,emphasis,exit,path}.ts | PRESENT / GENERATED | 103 条模板，4 个模块导出形状均为 Record<string, AnimationTemplate> |
| src/animations/MANIFEST.json | PRESENT / GENERATED | manifestVersion=2；顶层 6 键；103 条模板 |
| specs/wps-office-animation/KEY-MAPPING.md | PRESENT / GENERATED | 由 compare-wps-corpus.cjs --check 逐行比对把关 |
| scripts/gen-animation-templates.cjs | PRESENT | 生成器 + --check + 批次守卫 + registry/发布面子守卫 |
| scripts/assert-animation-templates.cjs | PRESENT | 6 组聚合探针 + 103 条模板断言 |
| scripts/assert-registry-contract.cjs | PRESENT | 导出面 / 错误码 / @deprecated 计数守卫 |
| scripts/assert-publish-surface.cjs | PRESENT | files 白名单守卫 |
| scripts/compare-wps-corpus.cjs | PRESENT | 语料只读 + 差异报告 |

无 MISSING / STUB / NOT_WIRED：11 个运行时导出全部有实现体；生成器有真实写盘路径与 --check 只读路径两条分支；断言脚本以真实模板与真实语料为输入。

## 7. Key Link Verification（链路连通）

| 链路 | 验证 | 结果 |
| --- | --- | --- |
| 语料 → 生成器 → 5 个生成物 → registry → MANIFEST | 三方键集合完全相等（MANIFEST.keys == ANIMATION_REGISTRY.keys，103 == 103） | 连通 |
| 语料 → compare-wps-corpus → KEY-MAPPING.md | --check 逐行比对生效（RED_D 捕获） | 连通 |
| 生成器 → assert-animation-templates | 断言直接消费生成器 extractTemplates() 的 103 条记录 | 连通 |
| engine.ts → registry.escapeTemplateValue → 模板回填 | 运行时探针：占位符全消、裸 & 为 0 | 连通 |
| package.json → npm 产物 | npm pack --dry-run 10 个文件，无语料 | 连通 |

## 8. 回归测试债判定（不计 gap）

`yarn test` 与 `node tests/run-all.cjs` 退出码 1（17 个文件 16 个失败）。本轮复核结论：同一批测试在基线 worktree 95c48e97 复跑，逐文件失败计数完全一致（115/1033、36/44、29/6、16/15、9/30、7/2、7/0、4/0、3/1、1/0、1/1、1/19），且 `git diff --stat 95c48e97..HEAD -- tests/` 为空——属旧基线口径债务（117/168/42/旧命名族 entr/emphasis 等），非本阶段引入。按任务书 §5 登记 DEF-02（deferred，Phase 03/04/05），不计 gap。

## 9. Gaps Summary

**0 条。**

本轮未发现 MISSING 产物、STUB 实现、NOT_WIRED 链路、假绿断言、绕过后端的 Cop-out（模板无时间轴伪造），也未发现本阶段引入的测试失败。

## 10. 复现命令

```bash
cd E:/git/PptxGenJS
node scripts/gen-animation-templates.cjs --check
node scripts/compare-wps-corpus.cjs --check
node scripts/assert-animation-templates.cjs --all
node scripts/assert-registry-contract.cjs
node scripts/assert-publish-surface.cjs
npx tsc --noEmit
node "C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs" query verification.fingerprint ".planning/phases/02-animation-template-library" --files package.json,scripts/assert-animation-templates.cjs,scripts/assert-publish-surface.cjs,scripts/assert-registry-contract.cjs,scripts/compare-wps-corpus.cjs,scripts/gen-animation-templates.cjs,specs/wps-office-animation/KEY-MAPPING.md,src/animations/MANIFEST.json,src/animations/emphasis.ts,src/animations/entrance.ts,src/animations/exit.ts,src/animations/path.ts,src/animations/registry.ts
node "C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs" query verification.status ".planning/phases/02-animation-template-library"
```

- covered_files（21 项）与 covered_digest（v4:sha256:badf9ccdb15df2ba7c93c28d4350d1f2fb58dbd9e80e391373023eb945e12281）由上述指纹命令原样输出抄录，未手写。
- 验证过程中未执行任何 git 写操作，未修改 src/ scripts/ tests/ 与任何 .planning 文件（除本报告）；离仓负向探针一律在临时副本上进行。
