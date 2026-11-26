---
phase: "02-animation-template-library"
verified: "2026-11-26T04:42:15Z"
status: "gaps_found"
score: "20/22 must-haves verified"
covered_files:
  - ".planning/phases/02-animation-template-library/02-01-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-01-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-02-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-02-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-03-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-03-SUMMARY.md"
  - ".planning/phases/02-animation-template-library/02-04-PLAN.md"
  - ".planning/phases/02-animation-template-library/02-04-SUMMARY.md"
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
covered_digest: "v4:sha256:c6eb63e7423143650eb1d9dea360d428daad54b4bd1e264fbabe503ec635edd0"
behavior_unverified: 0
overrides_applied: false
overrides: []
re_verification:
  previous_status: "human_needed"
  previous_score: "1.0"
  gaps_closed: []
  gaps_remaining: []
  regressions: []
gaps:
  - truth: "库内模板正文与语料切片的任何差异必须由 --check 报告，不得被手工抹平（AC-68 / AC-70 / SPEC:94 模板正文原样来自语料）"
    status: "partial"
    reason: "8 条注入体确实偏离语料切片（PROBE A 实测：103 条模板对 104 页语料，占位符化后 96 条逐字节相同、8 条仅差 grpId、0 条差得更多），而这 8 条的偏差在仓库内没有任何闸门把「库内正文 ↔ 语料切片」逐键对比；compare-wps-corpus.cjs 的 normaliseBody(:106-116) 只作用于语料侧，唯一的 XML 比对是 KEY-MAPPING 的文件名列(:248)，AC-68/AC-70 要求的「差异须由 --check 报出」只由 gen --check 的自证闭环满足（改生成器→重新生成→自洽）。这些文件在上一轮 verified（2026-11-25，commit 6cd2918f）之后被 01857314 修改，按 verifier-evidence-gate.md 该发现直接阻塞、不降级为 advisory。"
    artifacts:
      - path: "scripts/compare-wps-corpus.cjs"
        issue: "只比较语料自身规格与 KEY-MAPPING 报告；从不对库内正文与语料切片做逐键对比"
      - path: "scripts/gen-animation-templates.cjs"
        issue: "hasGrpId 由注入方自算（:496 meta.hasGrpId || needsGrpIdInjection），差异源头即在此"
      - path: "src/animations/exit.ts"
        issue: "5 条 exit 模板（exit_fade / exit_wheel_1..4 / exit_wheel_8 / exit_wipe_top / right / bottom / left 中的注入键）正文与语料切片差一个 grpId 属性"
      - path: "src/animations/entrance.ts"
        issue: "3 条 entrance 模板（entrance_bounce / entrance_descend / entrance_fadedswivel）正文与语料切片差一个 grpId 属性"
      - path: "src/animations/MANIFEST.json"
        issue: "8 条记录的 hasGrpId 全为 true，但记录本身不标「由生成器注入」，无法与被语料证实的 true 区分"
    missing:
      - "逐键的「库内正文 ↔ 语料切片」对比闸门（96 条要求逐字节相等；8 条要求仅允许 grpId 位置差，且 8 键白名单只有一份）"
      - "MANIFEST 记录里可区分「语料原生 hasGrpId」与「D-35 注入 hasGrpId」的字段或来源标记"
  - truth: "hasGrpId 的判定必须落在语料内层 cTn 上，且断言不得由注入方自证（D-35 / 02-VALIDATION.md §11 F-02-02）"
    status: "failed"
    reason: "生成器守卫按整段 XML 判断（scripts/gen-animation-templates.cjs:382-384 的 xml.indexOf('grpId=')，innerRe 在 :385），共用断言同样按整段判断（scripts/assert-animation-templates.cjs:661-667），record.hasGrpId 又由注入方自算（:496）。PROBE C 已构造反例：把语料页 entrance_fade 内层 cTn 的 grpId 摘掉、挪到中层 cTn 后，guard_injected=FALSE（守卫提前返回）、产物内层 cTn 最终没有 grpId，而 assertTemplate(..., hasGrpId:true) 仍 PASSES；反方向 hasGrpId:false 能正确报错。真实语料当前不触发（自测 pagesWithGrpIdNotOnInnerCTn=0、pagesWithMoreThanOneGrpId=0），属潜伏缺陷：守卫与断言互为同一盲点，无法发现「整段里有 grpId 但不在内层 cTn」。同样受 evidence-gate 约束（相关文件在上一轮 verified 后被 01857314 修改）。"
    artifacts:
      - path: "scripts/gen-animation-templates.cjs"
        issue: "injectGrpIdPlaceholder 的守卫看整段（:382-384），不可达 throw 在 :387-391"
      - path: "scripts/assert-animation-templates.cjs"
        issue: "共用断言用 frag.indexOf 看整段（:661-667），与守卫同一盲点；库级计数基线 grpIdTemplates:103(:1289，校验于 :883-885)"
    missing:
      - "把注入守卫改成「命中的内层 cTn 自身没有 grpId 才注入」（或用 readMeta 读到的 tags[2] 结果判定）"
      - "把 record.hasGrpId 改成 meta.hasGrpId，并让共用断言直接检查内层 cTn 标签"
      - "一条能覆盖「整段有 grpId 但内层 cTn 无」的负向用例"
deferred:
  - truth: "ROADMAP.md / REQUIREMENTS.md / PROJECT.md / STATE.md 仍写 117 个效果名 / 168 条模板 / 82 容器 / 81 入库 / 87 新写 / 42 条派生退场等旧口径"
    addressed_in: "Phase 03 / 04 / 05 + 阶段收尾（close-out）同步"
    evidence: "02-SPEC.md:14-16 明确以 SPEC 的 103/104/56/22/24/1 为准并取代 ROADMAP/REQUIREMENTS 数字；02-04-PLAN.md:178 规定本阶段不改这些文件；本轮复读 ROADMAP.md:46-54 与 REQUIREMENTS.md:13-17 确认旧数字仍在。判据取 SPEC，故旧口径不构成 truth 失败（沿用旧报告 DEF-01）。"
  - truth: "回归套件 17 个文件 / 16 个失败（仅 custom-id.test.cjs 通过），断言仍是 103 键重建前的旧标准"
    addressed_in: "Phase 03 / 04 / 05"
    evidence: ".git/gsd-handoff/reg-head-20261126.txt（本轮）与 reg-head.txt（2026-11-25 f5816c35 时点）各 1459 行 FAIL/PASS，排序后 diff 为空 ⇒ 本轮修复未新增失败；根因是 9359badf 的 103 键重建 + 旧标准断言（典型报错 ERROR: resolveEffect() error: [E-ANIM-101] 未知效果名 \"fadeIn\"），归属见 02-CONTEXT.md:45/:48（D-01 不改 tests/、D-04 照实记录）与 02-VALIDATION.md §9（不是本阶段的验收失败信号）。"
  - truth: "代码审查遗留项（open 10 / total 21：WR-01..WR-04、IN-01..IN-06 等）"
    addressed_in: "Phase 03 / 04 / 05（按 02-REVIEW-DISPOSITION.md 的逐条 owner）"
    evidence: "02-REVIEW-DISPOSITION.md:open=10、fixed=1（WR-05）、deferred=10；本轮已把 WR-02/WR-03 从 deferred 提升为 GAP-1/GAP-2（不再留在 deferred），WR-01/WR-04 已用探针证明修复成立（gen --bogus-flag 退出 2 不写盘；KEY-MAPPING.md --check 逐字节比对）。"
  - truth: "AC-10 的转义子句与 AC-62 的 engine.ts 回填路径在仓库内没有常驻断言（02-VALIDATION.md §11 F-02-01）"
    addressed_in: "Phase 03 / 04 / 05"
    evidence: "02-VALIDATION.md §11 将两条标为 Manual-Only；本轮已用探针把两条都变成机器可验证事实（见 Truth T15 与 Probe P-08/P-09），故 truth 本身 VERIFIED，缺的只是常驻断言（沿用旧报告 DEF-04，并与 02-REVIEW-DISPOSITION.md IN-10 的 owner 一致）。"
advisory:
  - finding: "assert-animation-templates.cjs --all 以语料为数据源（:782 用 generator.extractTemplates()），手改生成物的正文只有在 gen --check 下才暴露；两个闸门不可合并"
    category: "architectural"
    reason: "两闸门分工：gen --check 保证「生成物 ↔ 生成器」一致，assert --all 保证「生成物语义 ↔ 语料规格」一致；合并会让手改同时被语料重新派生掩盖。"
    evidence_status: "code-read + 实测：手改 exit.ts 的一条 body 后 gen --check exit 1 报 differs at line 120，而 compare --check / assert --all 仍为 OK"
  - finding: "语料 56 处 fmla=\"\" (fill-mode 空) 是 WPS 导出原样，不是本阶段引入的缺陷"
    category: "other"
    reason: "AC-71/AC-65 只约束库内模板不写 a:t/p:txBody 且不改写语料语义；改写这类语料属性属于 Phase 02 明确排除的范围（SPEC:94）。"
    evidence_status: "语料普查：104 页中 56 处 fmla 为空字符串，且库内模板按语料原样保留"
  - finding: "上一轮 02-VERIFICATION.md 记录的 covered_files/covered_digest 已过期（旧 digest v4:sha256:badf9ccd…12281）"
    category: "other"
    reason: "本报告以本轮自跑指纹为准（covered_files 21 项 / covered_digest v4:sha256:c6eb63e7…635edd0），旧记录仅作历史。"
    evidence_status: "自跑 query verification.fingerprint，EXIT=0"
behavior_unverified_items: []
coincidental_reliance_items: []
human_verification: []
---

# Phase 2: 动画模板库与效果命名映射 Verification Report

**Phase Goal:** 开发者能查到「任意传入效果名（E:\test\ppt\analysis\传入参数说明文档 的 117 个）或 PowerPoint presetKey 对应哪段占位符化的 <p:par> 模板」，库内备齐可直接用于拼接的模板资产。（原文引自 .planning/ROADMAP.md:46；其中 117/168 口径已被 02-SPEC.md 取代，见 DEF-01）

**Verified:** 2026-11-26T04:42:15Z —— HEAD 4349e2064742a5912128422cc1773b0b47ed7315，node v24.22.1，工作树维持进入时的脏状态（未清理、未提交、未做任何 git 写操作）
**Status:** gaps_found
**Re-verification:** Yes —— 上一轮报告（commit 6cd2918f，verified 2026-11-25，status human_needed）之后，落地了代码审查必修（9dbe4ef0）、D-35 grpId 注入（01857314）、demo 基线校准（1d6cd3ab）与 UAT 签署（f5816c35）。

## 判定依据（本轮全部自跑，不引用 SUMMARY/REVIEW 自述）

- 判据对象：02-SPEC.md 的 11 条需求（R1–R11）+ 71 条 LOAC + 4 个 PLAN 的 must_haves；SUMMARY/REVIEW/REVIEW-DISPOSITION 只作线索，不作证据。
- 71 条 AC 中「守卫/闸门型」契约一律用实际运行证明。特别地，scripts/*.cjs 里出现的 71 个 AC 编号全部只存在于注释块（scripts/assert-animation-templates.cjs:38-344 的落点表），没有任何代码解析 AC 编号 —— 因此本报告的每条证据都是一次真实执行或一次真实代码读取，而不是引用注释表。
- 六个闸门、指纹、mtime 批次不变式、语料/库内普查、负面探针均为本轮亲自执行；探针脚本写在系统临时目录（C:/Users/zcl/AppData/Local/Temp/），仓库内不新增任何文件。

## Goal Achievement

### Observable Truths

| # | Truth | Status | Evidence |
|---|-------|--------|----------|
| T1 | 语料到库的计数精确：104 页 / 103 键 / 103 正文 / entr56-emph22-exit24-path1，退场 24 条含 10 条 transition="out" | VERIFIED | 闸门②输出 pages=104 keys=103 bodies=103 triplets=85 classes={entr:56,exit:24,path:1,emph:23} templates={entr:56,exit:24,path:1,emph:22} manifest=103；闸门③ OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)；自测 MANIFEST.counts={total:103,byPresetClass:{entr:56,emph:22,exit:24,path:1},slides:104} |
| T2 | 生成物只能由生成器产出；--check 逐字节比对且零写盘（AC-06/36/37/38/39） | VERIFIED | 闸门①三行 OK（5 generated file(s) match the committed sources / 103 template(s) passed assertions / --check wrote nothing (mtime/size unchanged)）；探针 gen --bogus-flag → stderr "ERROR: gen-animation-templates.cjs() error: unknown argument(s): --bogus-flag"、EXIT=2、git status --porcelain src/animations 为空（WR-01 已修） |
| T3 | 五个生成物出自同一次生成运行（批次不变式） | VERIFIED | 自测 mtime：MANIFEST 2026-11-25 15:25:22.014、emphasis .028、entrance .029、exit .034、path .036（+0800），跨度 22.4 ms ≪ GENERATED_BATCH_WINDOW_MS=2000（scripts/gen-animation-templates.cjs:48）；git status --porcelain src/animations 为空 |
| T4 | 实例键是唯一主键，三元组不再是键（AC-02/17/19/20） | VERIFIED | getTemplateByPresetKey("entr:10:99") → E-ANIM-106「未知 presetKey "entr:10:99"（键是实例键，如 entrance_fade；三元组 entr:10:0 已不再作为键）」；闸门④ OK: registry contract guard passed (exports=11, tracked key=exit_fade) |
| T5 | 查询面恰为 6 个契约导出（+4 兼容 +1 非契约 = 11 个运行时符号）（AC-03/21/22/23） | VERIFIED | 探针 EXPORTS n=11 名单（ANIMATION_REGISTRY, DIRECTION_PRESET_MAP, deriveDirectionFromParams, escapeTemplateValue, getEffectByPreset, getRegistryEntry, getTemplateByPresetKey, listEffects, listParamsKeysForPresetKey, resolveEffect, validateParamsForPresetKey）；闸门① OK: registry export surface = 11 runtime symbols |
| T6 | 空键与非字符串输入行为有定义，不抛未捕获异常（AC-18） | VERIFIED | getRegistryEntry("")/(123) → undefined 不抛；resolveEffect("")/(123) → E-ANIM-101，消息回显空串 / "123"（探针 P-06） |
| T7 | 未知效果名 / 未知 presetKey 必须报错并列出全部可用名（AC-04/26/27/28/30/31） | VERIFIED | resolveEffect("nopeXYZ") → E-ANIM-101，附「可用效果名（共 103 个）：」与按族分组（entrance 64 / exit 24 / emphasis 14 / path 1）；getTemplateByPresetKey 失败消息附「可用 presetKey（共 103 个）：」 |
| T8 | 报错中回显的被拒值必须转义（AC-29） | VERIFIED | resolveEffect('a"b<c>d') 的消息把该值渲染为 a&quot;b&lt;c&gt;d（无原始引号/尖括号；探针 P-07） |
| T9 | 选项守卫顺序 type → direction → params（AC-05/32/34/35） | VERIFIED | {type:"out"} → E-ANIM-103；{direction:"right"} → E-ANIM-104；{params:{foo:1}} → E-ANIM-105；三键同传 {type:"nope",direction:"right",params:{x:1}} → E-ANIM-107（type 归一化在先） |
| T10 | opts 缺省等价于只传 effect，params {} 合法（AC-33） | VERIFIED | resolveEffect("entrance_fade") / (…, null) / (…, {params:{}}) 均 OK；validateParamsForPresetKey("entrance_fade", {}) → {}（WR-05 的 :690 归一化） |
| T11 | 共用断言①–⑤+⑤-b 在 103/103 上成立（AC-07/40..46） | VERIFIED | 闸门③ OK: 103 template(s) passed assertions；--all 与 gen --check 的内置断言双跑一致 |
| T12 | 退场语义 24/24 成立：p:set dur="1" fill="hold" → style.visibility=hidden（AC-08/48..52） | VERIFIED | 自测 exit 24/24 均带该 p:set 与 style.visibility->hidden；10 条带 transition="out"（exit_fade / exit_wheel_1..4 / exit_wheel_8 / exit_wipe_top,right,bottom,left）；与语料 24 页 exit 一一对应 |
| T13 | MANIFEST 结构与注册表键集等价（AC-09/53..58） | VERIFIED | templatesLen=103、keys equal=true、顶层键恰 [manifestVersion,generator,sourceOfTruth,notes,counts,templates]、manifestVersion=2；notes[5] 自述 D-35 的 8 键注入 |
| T14 | 占位符集合恰 6 种、落位正确、计数精确（AC-59..64） | VERIFIED | 普查：__ID__ 103/103、__SPID__ 103/103、__NODETYPE__ 103/103、__DELAY__ 恰 2（共 206）、__DUR__ 102（唯一缺 entrance_appear）、__GRPID__ 103/103（D-35 之后）；集合外无第 7 种占位符 |
| T15 | escapeTemplateValue 是唯一转义出口，回填点全部经过它（AC-10 转义子句 / AC-62） | VERIFIED | escapeTemplateValue('a&b<c>"d"') === a&amp;b&lt;c&gt;&quot;d&quot;（与 SPEC 期望逐字相同，故 02-VALIDATION 的 Manual-Only 判定可降级）；实现见 src/animations/registry.ts:850-852；engine.ts 回填点 :1541/:1548/:1554/:1560/:1565/:1566/:1567 与 renderInnerLayer :1609-1622 全部走该函数 |
| T16 | 语料只读；生成可重复且逐字节一致（AC-11/65/67） | VERIFIED | 语料目录 git status 干净、语料最新 mtime 2026-11-24 05:47:44.965Z（早于生成时刻 2026-11-25 15:25:22）；gen --check 的 checkAll 在内存中重算全部 5 个文件并与磁盘逐字节比对（差异即 exit 1），本轮绿 ⇒ 同一输入重算必得同一输出；手改探针还原后 sha256 与备份一致（511d2aa2…eae42）、mtime 未变 |
| T17 | KEY-MAPPING.md 由脚本生成且由 --check 逐字节把关（AC-11 / AC-68 映射子句） | VERIFIED | 闸门② OK (check only, nothing written)；scripts/compare-wps-corpus.cjs:293-305 失配即 "KEY-MAPPING.md differs from the rebuilt report at line N" 并 exit 1；文件头写明「生成物，勿手改」，覆盖 103 键 ↔ 104 实例 |
| T18 | 104 页 / 103 键的差额是第 64/65 页的共用键（AC-66） | VERIFIED | 闸门②输出 triplets=85；共享键断言恰 1 个 emphasis_grow_shrink_grow_vertical（页 64/65）；去重后 bodies=103 |
| T19 | 发布面恰为 [dist, types]，语料与脚本不外发布（AC-69） | VERIFIED | 闸门⑤ OK: publish surface is exactly [dist, types]；package.json files 恰 2 项（探针与闸门⑤一致） |
| T20 | 模板不写 a:t / p:txBody / 内联 xmlns（AC-71 + SPEC:100-106） | VERIFIED | 四个生成模块普查：a_t=0、p_txBody=0、xmlns=0 |
| T21 | 库内正文与语料切片的任何差异必须由 --check 报告，不得被手工抹平（AC-68 / AC-70 / SPEC:94「模板正文原样来自语料」） | FAILED | PROBE A：103 条模板对 104 页语料（占位符化后）逐字节 = 96 相同 / 8 仅差 grpId 占位符 / 0 差得更多；这 8 条正是 GRP_ID_INJECTION_KEYS（页 58,59,60,61,62,79,103,104 = exit_wipe_bottom, exit_wipe_left, exit_wipe_right, exit_wipe_top, exit_fade, entrance_bounce, entrance_descend, entrance_fadedswivel）。仓库内没有任何闸门做「库内正文 ↔ 语料切片」对比（normaliseBody 只作用语料侧 :106-116，唯一的 XML 比对是 KEY-MAPPING 的文件名列 :248），差异只能靠 gen --check 的自证闭环「满足」→ 见 GAP-1 |
| T22 | hasGrpId 的判定必须落在语料内层 cTn 上，且断言不得由注入方自证（D-35 / 02-VALIDATION.md §11 F-02-02） | FAILED | 生成器守卫按整段判断（scripts/gen-animation-templates.cjs:382-384，innerRe :385），record.hasGrpId = meta.hasGrpId 或 needsGrpIdInjection(:496)，共用断言同样按整段判断（scripts/assert-animation-templates.cjs:661-667）。PROBE C：摘掉页 entrance_fade 内层 cTn 的 grpId 并挪到中层 cTn 后，guard_injected=FALSE、产物内层 cTn 无 grpId，而 assertTemplate(..., hasGrpId:true) 仍 PASSES；反方向 hasGrpId:false 能报错 → 见 GAP-2 |

**Truths 汇总：22 条，VERIFIED 20 条，FAILED 2 条（T21 partial、T22 failed）→ score 20/22。**

## Deferred Items

| # | Item | Addressed In | Evidence |
|---|------|--------------|----------|
| DEF-01 | ROADMAP.md / REQUIREMENTS.md / PROJECT.md / STATE.md 仍写 117 个效果名 / 168 条模板 / 82 容器 / 81 入库 / 87 新写 / 42 条派生退场等旧口径 | Phase 03 / 04 / 05 + 阶段收尾同步 | 02-SPEC.md:14-16 明确以 SPEC 的 103/104/56/22/24/1 为准并取代上述数字；02-04-PLAN.md:178 规定本阶段不改这些文件；本轮复读 ROADMAP.md:46-54、REQUIREMENTS.md:13-17 确认旧数字仍在。判据取 SPEC，故不构成 truth 失败 |
| DEF-02 | 回归套件 17 个文件 / 16 个失败，仅 tests/custom-id.test.cjs 通过（断言仍是 103 键重建前的旧标准） | Phase 03 / 04 / 05 | reg-head-20261126.txt 与 reg-head.txt 各 1459 行 FAIL/PASS 排序后 diff 为空 ⇒ 本轮无新增失败；根因 9359badf 的 103 键重建 + 旧标准断言（典型 ERROR: resolveEffect() error: [E-ANIM-101] 未知效果名 "fadeIn"）；02-CONTEXT.md:45/:48（D-01/D-04）、02-VALIDATION.md §9 |
| DEF-03 | 代码审查遗留 open 10 / total 21（WR-01..WR-04、IN-01..IN-06 等） | Phase 03 / 04 / 05（逐条 owner 见 02-REVIEW-DISPOSITION.md） | 02-REVIEW-DISPOSITION.md open=10 / fixed=1（WR-05）/ deferred=10；本轮把 WR-02、WR-03 提升为 GAP-1/GAP-2，WR-01/WR-04 已用探针证明修复成立 |
| DEF-04 | AC-10 转义子句与 AC-62 engine.ts 回填路径在仓库内无常驻断言（02-VALIDATION.md §11 F-02-01） | Phase 03 / 04 / 05 | 两条原被标 Manual-Only；本轮已用探针把行为证明为机器可验证（Truth T15、Probe P-08/P-09），缺的只是常驻断言，truth 本身 VERIFIED |

## Advisory（New Scope, Unevidenced）

> 复验证模式下本节必须保留；以下三条为旧报告已记录、本轮复核后仍成立的观察，不是新增未证指控。

| # | Finding | Category | Why Advisory | Evidence Status |
|---|---------|----------|--------------|-----------------|
| ADV-01 | assert-animation-templates.cjs --all 以语料为数据源（:782 用 generator.extractTemplates()），手改生成物正文只有在 gen --check 下才暴露；两闸门不可合并 | architectural | 分工：gen --check 保证「生成物 ↔ 生成器」一致，assert --all 保证「生成物语义 ↔ 语料规格」一致；合并会让手改同时被语料重新派生掩盖 | 实测：手改 exit.ts 一条正文 → gen --check exit 1 报 differs at line 120，而 compare --check / assert --all 仍 OK |
| ADV-02 | 语料 56 处 fmla="" （fill-mode 空）是 WPS 导出原样 | other | 改写这类语料属性属于 Phase 02 明确排除的范围（SPEC:94 模板正文原样来自语料） | 语料普查 104 页、56 处空值 |
| ADV-03 | 上一轮报告记录的 covered_files/covered_digest 已过期（旧 digest v4:sha256:badf9ccd…12281） | other | 本报告以本轮自跑指纹为准 | 自跑 query verification.fingerprint，EXIT=0 |

## Required Artifacts

| Artifact | Expected | Status | Details |
|----------|----------|--------|---------|
| src/animations/entrance.ts | 56 条 entrance 模板，占位符化，正文来自语料 | EXISTS + SUBSTANTIVE | 92885 字节；git 干净；占位符普查 __GRPID__ 全在；闸门③全绿 |
| src/animations/emphasis.ts | 22 条 emphasis 模板 | EXISTS + SUBSTANTIVE | 23180 字节；14 族 × 12 键的共享键结构由闸门②的共享键断言复核 |
| src/animations/exit.ts | 24 条 exit 模板，含退场特征 | EXISTS + SUBSTANTIVE | 39062 字节；24/24 带 visibility→hidden；10 条 transition="out" |
| src/animations/path.ts | 1 条 path 模板 | EXISTS + SUBSTANTIVE | 2498 字节；path 计数 = 1 |
| src/animations/MANIFEST.json | 103 条记录 + 计数 + 来源说明 | EXISTS + SUBSTANTIVE | 33314 字节；keys 与注册表等价；notes[5] 自述 D-35 |
| src/animations/registry.ts | 11 个运行时导出 + 7 个错误码 + 唯一转义出口 | EXISTS + SUBSTANTIVE | 导出面 11（闸门①④）；E-ANIM-101..107 定义于 :269-284；escapeTemplateValue :850-852 |
| scripts/gen-animation-templates.cjs | 唯一生成器 + --check + 未知旗标退出 2 | EXISTS + SUBSTANTIVE | 闸门①全绿；--bogus-flag 退出 2 且零写盘 |
| scripts/compare-wps-corpus.cjs | 语料 ↔ KEY-MAPPING 生成与 --check | EXISTS（部分缺位） | --check 绿、逐字节比对 KEY-MAPPING；但从不比对「库内正文 ↔ 语料切片」（T21/GAP-1） |
| scripts/assert-animation-templates.cjs | 共用断言①–⑤+⑤-b + --all | EXISTS（断言判别粒度不足） | 103/103 通过；hasGrpId 检查看整段（:661-667，T22/GAP-2） |
| scripts/assert-registry-contract.cjs | 导出面/键/错误码契约 | EXISTS + SUBSTANTIVE | 闸门④ OK (exports=11, tracked key=exit_fade) |
| scripts/assert-publish-surface.cjs | 发布面恰 [dist, types] | EXISTS + SUBSTANTIVE | 闸门⑤ OK |
| specs/wps-office-animation/KEY-MAPPING.md | 生成物，103 键 ↔ 104 实例，勿手改 | EXISTS + SUBSTANTIVE | --check 逐字节一致；无 grpId 相关列 |
| package.json | files = ["dist","types"]；脚本入口 | EXISTS + SUBSTANTIVE | 闸门⑤；files 恰 2 项 |

## Key Link Verification

| From | To | Via | Status | Details |
|------|----|-----|--------|---------|
| 语料 XML（104 页） | 四个模块 + MANIFEST | generator.extractTemplates → generateAll | WIRED | 闸门①「5 generated file(s) match」；一次运行产出全部 5 个文件，mtime 跨度 22.4 ms |
| 生成物 | 语料规格 | compare-wps-corpus.cjs --check（仅 KEY-MAPPING 与语料规格） | PARTIAL | 工作树干净时绿；手改 exit.ts 正文时仍绿（差异只在 gen --check 报出）→ GAP-1 |
| 生成物 | 注册表键集 | MANIFEST.templates ↔ ANIMATION_REGISTRY keys | WIRED | 探针 keys equal=true（103/103） |
| MANIFEST.hasGrpId | 语料内层 cTn 的 grpId | generator.readMeta(:269-293) → record.hasGrpId(:496) | PARTIAL | 由注入方自算（meta.hasGrpId 或 needsGrpIdInjection）；PROBE C 反例 → GAP-2 |
| 注册表转义出口 | engine 回填 | escapeTemplateValue(:850-852) ← engine.ts 回填点 :1541-1567 / :1609-1622 | WIRED | AC-62 结构上成立（代码读取 + 探针 P-08 验证函数行为） |
| 六个闸门命令 | 02-04-PLAN.md 的 verify 链 | 逐条执行、逐条比对 required OK 行 | WIRED | 6/6 exit 0，输出行与 PLAN 的 fails_when 期望逐字吻合 |

## Data-Flow Trace (Level 4)

语料 104 页 XML → extractRawContainers/extractTemplates（readMeta 读第 3 个 <p:cTn> 取 presetID/presetClass/presetSubtype，hasGrpId 取该标签属性）→ placeholderize（只改属性值：6 种占位符）→（8 键额外）injectGrpIdPlaceholder → 写 src/animations/{entrance,emphasis,exit,path}.ts + MANIFEST.json → registry 建立实例键索引与 6 个查询面 → engine.ts 渲染时回填 __ID__/__SPID__/__GRPID__/__NODETYPE__/__DUR__/__DELAY__（全部经 escapeTemplateValue）→ demo 实跑产出 108 页 / 111 效果。

- 端到端有真实数据流：demo 在临时目录实跑 exit 0，R1–R7 每条规则 108 页全通过。
- 唯一断点是「语料 → 库」的 8 条注入段：数据流本身正确（PROBE A 证明只差 grpId），但该段没有独立闸门，也没有在 MANIFEST 中标注来源差异（GAP-1/GAP-2 的落点）。

## Behavioral Spot-Checks

| Behavior | Command | Result | Status |
|----------|---------|--------|--------|
| 生成物与生成器逐字节一致且零写盘 | node scripts/gen-animation-templates.cjs --check | 三行 OK，exit 0，mtime/size 未变 | PASS |
| 语料 ↔ KEY-MAPPING 一致且零写盘 | node scripts/compare-wps-corpus.cjs --check | pages=104 keys=103 bodies=103 triplets=85 …；OK (check only, nothing written)；exit 0 | PASS |
| 共用断言全绿 | node scripts/assert-animation-templates.cjs --all | OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)；exit 0 | PASS |
| 注册表契约 | node scripts/assert-registry-contract.cjs | OK: registry contract guard passed (exports=11, tracked key=exit_fade)；exit 0 | PASS |
| 发布面 | node scripts/assert-publish-surface.cjs | OK: publish surface is exactly [dist, types]；exit 0 | PASS |
| 类型检查 | npx tsc --noEmit -p tsconfig.json | exit 0（stderr 仅 npm 配置告警） | PASS |
| demo 基线 108 页 / 111 效果 | node demos/node/demo_animation.js（在临时目录执行，仓库未变） | exit 0；输出 108 页、111 效果、R1–R7 各 pass=108 fail=0 na=0、基线校验通过 | PASS |
| 回归无新增失败 | 两轮日志分别抽取 FAIL/PASS 行、排序后比对（共 1459 行） | 排序后差异为空（无新增失败） | PASS |

## Probe Execution

| Probe | Command | Result | Status |
|-------|---------|--------|--------|
| P-01 指纹 | query verification.fingerprint（13 个显式路径） | covered_files=21，covered_digest=v4:sha256:c6eb63e7…635edd0，exit 0 | PASS |
| P-02 未知旗标 | node scripts/gen-animation-templates.cjs --bogus-flag | usage + unknown argument(s)，exit 2，零写盘（WR-01） | PASS |
| P-03 手改生成物 | 临时改 exit.ts 正文后 node gen --check | exit 1，"src/animations/exit.ts differs from the generator output at line 120" | PASS（差异确实被捕获） |
| P-03 手改生成物 | 给 src/animations/exit.ts 末尾追加一行注释后 node scripts/gen-animation-templates.cjs --check（随后按 cp -p 备份还原） | exit 1，报 src/animations/exit.ts differs from the generator output at line 120；还原后 sha256=511d2aa2…eae42 与备份相同、mtime 未变、git status --porcelain 为空、--check 复绿 | PASS（差异确实被捕获，且仓库状态复原） |
| P-05 注入守卫粒度（PROBE C） | 同脚本构造「整段有 grpId、内层无」 | guard_injected=FALSE，内层无 grpId，assertTemplate(hasGrpId:true) 仍 PASSES；反向 hasGrpId:false 能报错 | FAIL（GAP-2） |
| P-06 注册表边界输入 | ac18-probe.cjs | 见 T6/T7（undefined / 103 名单 / 排序 / emph:6 12 键升序 / emph:999 found:false） | PASS |
| P-07 报错转义与可用名清单 | ac29-probe.cjs | a&quot;b&lt;c&gt;d；可用效果名（共 103 个）…；__proto__ → E-ANIM-102 | PASS |
| P-08 AC-10 转义子句 | loadTsModule('src/animations/registry.ts') 直接调用 | escapeTemplateValue('a&b<c>"d"') = a&amp;b&lt;c&gt;&quot;d&quot; | PASS（Manual-Only 判定可降级） |
| P-09 AC-62 回填路径 | 读 engine.ts:1541-1567 / 1609-1622 | 每个回填点都调 escapeTemplateValue | PASS（结构成立） |
| P-10 批次不变式 | stat 五个生成物 | 跨度 22.4 ms ≪ 2000 | PASS |

## Requirements Coverage

| Requirement | Source | Status | Evidence |
|-------------|--------|--------|----------|
| TPL-01（模板入库、按 presetClass 分文件） | REQUIREMENTS.md:13 | SATISFIED（口径已由 SPEC 更新） | 5 个文件 + MANIFEST；闸门①②③全绿；旧数字 81/82 由 SPEC 的 81 页可变现（见 DEF-01） |
| TPL-02（覆盖全部效果名所需的模板） | REQUIREMENTS.md:14 | SATISFIED（口径已由 SPEC 更新） | 103 键覆盖 listEffects() 的 103 条，104 页语料无遗漏（闸门② keys=103）；旧 117/168 由 SPEC 取代 |
| TPL-03（生成脚本产出 + 产物断言） | REQUIREMENTS.md:15 | SATISFIED | 闸门①③；断言①–⑤+⑤-b 103/103 |
| TPL-04（退场模板特征校验） | REQUIREMENTS.md:16 | SATISFIED | 24/24 visibility→hidden，10 条 transition="out"；闸门①③ |
| TPL-05（效果名 → presetKey 映射，且接受 presetKey 直通） | REQUIREMENTS.md:17 | SATISFIED | 注册表 6 个查询面 + 4 兼容导出；KEY-MAPPING 103 键 ↔ 104 实例 |

- R1–R11 与 AC-01..AC-71 的逐条落点见上文 Truths 表（每条 Truth 的 Evidence 列已标出对应的 AC 号）；没有发现任何「没有任何 Truth 覆盖的孤立需求」。
- 覆盖缺口：无 orphan requirement；71 条 AC 中 69 条由闸门或探针直接证明，2 条（AC-68 的「库内正文 ↔ 语料」子句、AC-70 的注入自证）正是 GAP-1/GAP-2。

## Anti-Patterns Found

| Pattern | Found? | Where / Note |
|---------|--------|--------------|
| TBD / FIXME / XXX / HACK / WIP 债务标记 | 否 | grep 覆盖 src/animations + scripts/*.cjs = 0 匹配 → 不构成 blocker |
| 占位实现 / 空函数 / 硬编码空返回 | 否 | 14 个必查文件均为实实现；导出面与错误码齐备 |
| 文档漂移（非代码债） | 是（WARNING） | 02-SPEC.md:17/:68/:197 与 02-01-PLAN.md:31/:236 仍写「__GRPID__ 非全覆盖 / 95/103」，D-35 之后实际为 103/103；engine.ts:1561-1564 注释仍是 168 条的旧说法（IN-04）。属 IN-03/IN-04 的记录问题，已归 DEF-03，不影响 status |
| 手改生成物抹平差异 | 否（有闸门兜住） | gen --check 能报出（P-03）；但「语料 ↔ 库内正文」这一层无闸门（GAP-1） |

## Human Verification Required

**None（本节为空）。**

- 02-UAT.md 已签署：status complete，updated 2026-11-25T08:17:55.694Z，Summary 2 / passed 2 / issues 0 / pending 0 / skipped 0 / blocked 0；HV-01（103 条模板在 PowerPoint 实际渲染）与 HV-02（24 条退场模板 visibility→hidden + transition="out" 语义）均为 pass。
- UAT 提交 f5816c35（16:17:58 +0800）晚于两处修复 01857314（16:09:38）与 1d6cd3ab（16:09:40），故该签署覆盖当前代码。
- 4 个 PLAN 的 human-check 块计数为 0；本轮未发现新的「机器不可验证」项。按章程 Step 8/9，已签署项不重复提出，故 human_verification 为空。
- 说明：本阶段 status 由 GAP-1/GAP-2 决定（Step 9 规则 1），即便 human_verification 为空也不满足「passed」条件。

## Gaps Summary

**GAP-1 —— 8 条注入体的「库内正文 ↔ 语料切片」差异没有任何闸门把关（T21）**
- 事实：PROBE A 逐键比对 103 条模板与 104 页语料的占位符化切片：96 条逐字节相同，8 条仅差 grpId 占位符，0 条差得更多 —— 即偏差范围完全等于 GRP_ID_INJECTION_KEYS 的注入。
- 缺口：AC-68/AC-70 要求「语料与生成物的任何差异必须由 --check 报告、不得手改抹平」，而仓库里真正被闸门覆盖的只有「生成物 ↔ 生成器」（gen --check）与「语料 ↔ KEY-MAPPING」（compare --check）。compare-wps-corpus.cjs 的 normaliseBody 只作用于语料侧，从不读取库内正文；KEY-MAPPING.md 也没有 grpId 列。所以对这 8 条，唯一能报出的差异是「有人改了生成物」而不是「生成物偏离了语料」：改生成器→重新生成→自洽，闸门永远绿。
- 为什么阻塞：相关文件（scripts/gen-animation-templates.cjs、src/animations/{entrance,exit}.ts、MANIFEST.json）在上一轮 verified（6cd2918f，2026-11-25）之后被 01857314 修改（git log --since 只返回这一个提交），按 verifier-evidence-gate.md「carried-forward / git-modified-since-previous-verified ⇒ 阻塞」，不得降级为 advisory。
- 建议修法（不属本次改动范围）：在 compare-wps-corpus.cjs 增加库内正文 ↔ 语料切片的逐键对比（96 条要求逐字节相等；8 条要求「仅在 placeholderize 后 grpId 位置不同」），并让 8 键白名单与生成器共用同一份常量（现为 gen:112 一份、测试侧另一份，IN-05）。

**GAP-2 —— hasGrpId 的守卫与断言互为同一盲点，且由注入方自证（T22）**
- 事实：生成器守卫按整段 XML 判断（gen:382-384），record.hasGrpId = meta.hasGrpId || needsGrpIdInjection(:496)；共用断言同样按整段判断（assert-animation-templates.cjs:661-667）。PROBE C 构造「整段有 grpId、内层 cTn 无」：guard_injected=FALSE、产物内层无 grpId、assertTemplate(hasGrpId:true) 仍 PASSES（反向 hasGrpId:false 能报错）。
- 缺口：判定粒度错在「整段」而不是「内层 cTn」；断言对 8 条注入体恒真（注入方自证），02-VALIDATION.md §11 F-02-02 已记录该点，但把它列为 Manual-Only 并推给 Phase 03/04/05。
- 为什么阻塞：与 GAP-1 同一批文件、同一轮修改（01857314），且是真实可构造的缺陷（虽真实语料当前不触发：pagesWithGrpIdNotOnInnerCTn=0、pagesWithMoreThanOneGrpId=0）。
- 建议修法：守卫改为「命中的内层 cTn 自身没有 grpId 才注入」（或直接用 readMeta 的 tags[2] 判定）；record.hasGrpId 改为 meta.hasGrpId；共用断言直接检查内层 cTn 标签；补一条负向用例覆盖「整段有 grpId、内层无」。

**Step 9 判定链**：任一 truth FAILED（T21/T22）→ 规则 1 命中 → status = gaps_found。Step 9b 复核：roadmap.analyze 对 Phase 3/4/5 的 goal 为 null，遂用 ROADMAP.md 散文核对 —— Phase 3 = GEN/TRG/TPL-06 时间轴与触发引擎、Phase 4 = addAnimation 公开 API、Phase 5 = PowerPoint/COM 真机验证，均未覆盖「语料 ↔ 库内正文的逐键闸门」与「注入守卫粒度」，按「Be conservative」原则这两条不作 deferred。

## 复现命令

    # 六闸门
    node scripts/gen-animation-templates.cjs --check
    node scripts/compare-wps-corpus.cjs --check
    node scripts/assert-animation-templates.cjs --all
    node scripts/assert-registry-contract.cjs
    node scripts/assert-publish-surface.cjs
    npx tsc --noEmit -p tsconfig.json

    # 指纹（输出直接进 frontmatter）
    node "C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs" query verification.fingerprint ".planning/phases/02-animation-template-library" package.json scripts/assert-animation-templates.cjs scripts/assert-publish-surface.cjs scripts/assert-registry-contract.cjs scripts/compare-wps-corpus.cjs scripts/gen-animation-templates.cjs specs/wps-office-animation/KEY-MAPPING.md src/animations/MANIFEST.json src/animations/emphasis.ts src/animations/entrance.ts src/animations/exit.ts src/animations/path.ts src/animations/registry.ts

    # 本报告状态自检
    node "C:/Users/zcl/.claude/gsd-core/bin/gsd-tools.cjs" query verification.status ".planning/phases/02-animation-template-library"

    # G-2 反例（PROBE A / PROBE C 的核心逻辑）
    node C:/Users/zcl/AppData/Local/Temp/g2-probe.cjs
