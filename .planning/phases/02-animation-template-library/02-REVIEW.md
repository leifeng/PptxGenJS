---
phase: 02-animation-template-library
reviewed: 2026-11-25T09:18:00Z
depth: standard
files_reviewed: 6
files_reviewed_list:
  - demos/node/demo_animation.js
  - scripts/assert-animation-templates.cjs
  - scripts/gen-animation-templates.cjs
  - src/animations/MANIFEST.json
  - src/animations/entrance.ts
  - src/animations/exit.ts
findings:
  critical: 0
  warning: 3
  info: 6
  total: 9
  necessity: 1
status: issues_found
---

## Summary

- **审查对象**：Phase 02 第二轮改动，提交区间 `0db1d7d1..HEAD`。本轮实质改动两件事 —— ① 效果名切到语料派生的 103 键并让 demo 换用新名、重校基线（`1d6cd3ab`）；② 为 8 条语料缺 grpId 的模板注入 `grpId="__GRPID__"` 占位符（`01857314`，决策号 D-35）；另把写盘闸门基线 `grpIdTemplates` 由 95 改成 103（`scripts/assert-animation-templates.cjs:1289`）。
- **范围核对**：lead 给定的 6 个文件与 `git diff --stat 0db1d7d1 -- <6 paths>` 完全吻合（demo_animation.js 54 行 / assert-animation-templates.cjs 2 行 / gen-animation-templates.cjs +76 行 / MANIFEST.json 19 行 / entrance.ts 6 行 / exit.ts 10 行）。工作树里另有未提交改动与未跟踪产物，**不在本报告范围内**，见 IN-06。
- **基线口径（仍以 103 键 / 104 语料页 / entr 56 · emph 22 · exit 24 · path 1 为准）**：旧的「117 效果名 / 168 模板」口径本轮再次出现在源码注释里（`src/animations/engine.ts:1564`），见 IN-04。
- **校验证据（只读命令，退出码全为 0）**：`node scripts/gen-animation-templates.cjs --check`（"OK: 5 generated file(s) match the committed sources" / "OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)" / "--check wrote nothing"）、`node scripts/compare-wps-corpus.cjs --check`（"OK (check only, nothing written)"）、`node scripts/assert-animation-templates.cjs --all`（"OK: 103 template(s) passed assertions"）；demo 实跑一遍（输出写到临时路径 `C:/Users/zcl/AppData/Local/Temp/gsd-review-anim-demo.pptx`，未污染仓库）："全部 103 个效果都拼出了 timing，无失败项"、"页数：108（基线 5 + 103 = 108）"、"效果总数：111（基线 103 + 8 = 111）"、7 条校验规则 pass=108 fail=0、退出码 0。
- **结论**：Critical 0 / Warning 3 / Info 6（total 9），另有 **necessity 1**（WR-04，按角色文件规则单独计入 `necessity`、不计入 `total`）。本轮改动在功能上成立：103 条模板全部通过 harness、demo 的 108 页 / 111 效果基线复现无误；问题集中在**新引入的注入机制缺少配套闸门**（WR-02 / WR-03）、**测试套件自语料重建起就没转绿**（WR-01）以及**若干元数据与常量自解释性**（Info）。
- **安全性**：本阶段无外部输入面、无鉴权、无反序列化路径；生成器在键冲突时只回显键名 / 页码 / 首个差异行，不回显语料正文，无注入面。
- **处置建议**：**本阶段 open** —— WR-02（给语料闸门补「库内正文 ↔ 语料切片」逐键比对）、WR-03（把注入守卫的判定粒度改到内层行为 `cTn`）；**Phase 03 开工前必须闭环** —— WR-01（把 `yarn test` 转绿并设为 Phase 03 出口闸门；当前 DEF-02 无 owner、无截止）、WR-04（删掉不可达抛错分支）；**Info 仅记录**（IN-01 ~ IN-06）。

## Narrative Findings (AI reviewer)

> 本轮无 Critical。条目按严重度前缀排列：`WR-` = 逻辑错误 / 闸门缺口 / 静默失效路径，`IN-` = 元数据自解释性、魔法数、重复与工作树卫生。`WR-04` 另带 `**Category:** necessity`。

### WR-01: 效果名作废后整个动画回归套件一直红着，而这份债务的归属被基线选点掩盖了

**File:** tests/animation-templates.test.cjs:547（根因提交在本阶段自己的 `9359badf`；本轮改动面见 demos/node/demo_animation.js:156-157,189 与 scripts/gen-animation-templates.cjs:112-121）
**Issue:** 103 键重建（`9359badf`「用 WPS/Office 语料重建模板库（103 键 / 104 页）」，commit 时间 2026-11-24 15:44:39 +0800）作废了旧效果名，但 `tests/` 从未同步迁移：`git log --oneline -3 -- tests/animation-templates.test.cjs` 的最后一条是 `0fca4622`（2026-11-20 12:20:59），早于重建；`git diff --stat 95c48e97..HEAD -- tests/` 为空可以佐证「没动过」，却不能佐证「不是本阶段引入」—— 阶段基线 `95c48e97`（2026-11-25 10:19:12）本身就取在重建提交**之后**，于是"基线口径"里已经带着旧名作废的后果。第一手复跑：`node tests/animation-engine.test.cjs`、`node tests/animation-api.test.cjs` 均以 `code: 'E-ANIM-101'` 崩出；`node tests/animation-templates.test.cjs` 在 `:547` 抛 `[E-ANIM-101] 未知效果名 "fadeIn"（…可用效果名（共 103 个））`。旧名散落在 animation-api / animation-engine / animation-direction / animation-params / animation-exit / animation-exit-visibility / animation-combo-group / animation-fill-polarity / animation-registry / animation-validation / animation-regression / com-animation 以及 `tests/fixtures/com/`（fadeIn / fadeOut / zoomIn）。阶段自己在 `02-VERIFICATION.md:220-222`（§8）已判定"17 个文件 16 个失败"并登记 DEF-02（deferred 到 Phase 03/04/05、不计 gap），但**没有 owner、没有出口闸门**：`yarn test` 与 `node tests/run-all.cjs` 会一直以退出码 1 存在，后续阶段（03/04/05）从此没有任何可用的回归信号，而本阶段的 UAT / verification 结论是建立在脚本闸门而非测试套件上的。同一批改名动作在本轮 demo 侧做了（`demos/node/demo_animation.js` 换成 entrance_fade / entrance_zoom_in / exit_fade），测试侧没做 —— 这正是本轮范围内可以直接收口的部分。
**Fix:** 本阶段（或最迟 Phase 03 开工前）把 `tests/` 里的旧效果名批量迁到 103 键（纯机械替换，可用 `src/animations/registry.ts` 的 `listEffects()` 对照补全方向变体），改完把 `yarn test` 退出码 0 写成 Phase 03 的出口验收项；若确实要保留旧名兼容，则在注册表里显式落一张"旧名 → 新键"别名表并让别名只活在兼容层，同时把 DEF-02 标注为"已由别名表覆盖"而不是无限期挂起。

### WR-02: D-35 让库内正文偏离语料，而没有任何闸门比对「库内正文 ↔ 语料切片」

**File:** scripts/compare-wps-corpus.cjs:169-177（配合 scripts/gen-animation-templates.cjs:381-400、src/animations/MANIFEST.json:11）
**Issue:** 语料里那 8 条切片的行为节点本来就没有 grpId（例：`specs/wps-office-animation/动画XML配置/slide062_exit_fade.xml` 的头部写 `grpId=None`，正文里的内层 `<p:cTn id="5" presetID="10" presetClass="exit" presetSubtype="0" fill="hold" nodeType="clickEffect">` 也没有 grpId 属性；8 个文件各自全文里唯一的 "grpId=" 出现就是头部那句 `grpId=None`），D-35 由生成器给它们补上 `grpId="__GRPID__"`，于是**库内正文不再等于语料正文**（8/103 条）。这件事本身有决策依据，但配套闸门没跟上：① `gen-animation-templates.cjs --check` 只把已提交的 5 个生成物与"同一份语料重新生成一遍"的结果逐字节比对，生成器自己改写正文这件事永远不可能被它发现；② `compare-wps-corpus.cjs --check` 从头到尾只比对键、三元组、分类计数、104↔103 的共享键与页数，`normaliseBody`（:106）只在**语料侧**用来数去重正文（:169、:174-175），唯一的 xml 比较是规格表里的文件名列（:248）—— 生成物的正文一次都没跟语料切片比过。结果是 SPEC 承诺的"模板正文原样来自语料"（02-SPEC.md:94）与 AC-68 / AC-70"语料与生成物的差异必须由 --check 报出"（02-SPEC.md:207-211）在这 8 条上已经不成立，而**没有任何机器校验会发现**；将来谁往 `injectGrpIdPlaceholder` 里多加一个属性、把注入位置改错、或改动 `GRP_ID_INJECTION_KEYS` 的语义，全部能静默过闸门。MANIFEST 的 `notes` 里那条 D-35 说明是散文式的（第 11 行），不是可校验的白名单。
**Fix:** 在 `compare-wps-corpus.cjs --check` 里补一道逐键正文比对：取语料切片 → 过同一套占位符化 → 与生成物正文逐行对比，差异只允许是"D-35 白名单键（8 个）上多出的那一处 `grpId="__GRPID__"` 属性"，出现任何其它差异就报出行号并非零退出；把白名单提成一份机器可读的清单（例如生成器导出的 `grpIdInjectedKeys`），让 `MANIFEST.json` 的 notes、生成器常量与闸门共用同一份数据。

### WR-03: 注入守卫的判定粒度错了 —— 它看的是"整段有没有 grpId"，真正要判的是"内层行为 cTn 有没有 grpId"

**File:** scripts/gen-animation-templates.cjs:381-396（配合 :492-496 与 scripts/assert-animation-templates.cjs:661-664）
**Issue:** `injectGrpIdPlaceholder()` 的第一行是 `if (xml.indexOf('grpId=') !== -1) return xml;`（:382），判据是**整段模板正文**里有没有出现 grpId 属性；而真正要补的属性在**内层行为 `<p:cTn>`** 上（`readMeta()` 在 :290 就是按内层 `cTn` 的属性算 `hasGrpId` 的）。两个粒度今天恰好一致 —— 8 条目标切片的正文里一个 grpId 属性都没有，所以提前返回分支对这 8 个调用点恒不成立；可一旦语料片段在**任何其它元素**上出现 grpId（例如生成器日后把 `<p:bldP grpId>` 也占位符化，或语料重新采集时多带了一个 grpId），注入就会**静默不生效**：而 `hasGrpId` 仍被 :496 的 `meta.hasGrpId || needsGrpIdInjection` 置为 true，写进 MANIFEST；harness 的 grpId 断言（`scripts/assert-animation-templates.cjs:661-664`）只要求 `grpId="__GRPID__"` 在**片段里出现过**，别处的 grpId 也能骗过它 —— 于是"行为节点缺 grpId"这一缺陷会一路穿到写盘，直到 R2（grpId ↔ bldLst 双向覆盖）在 .pptx 闸门上才翻红，本阶段的模板级闸门完全看不见。另外 `injectGrpIdPlaceholder` 用 `innerRe`（:385，"首个带 presetID 的 cTn"）自己重新定位内层节点，而 `readMeta` 用的是"第三个 `<p:cTn>`"（:274-286），两套"内层"定义并不共享同一个来源。
**Fix:** 把注入的判定改成"内层行为 `<p:cTn>` 是否带 grpId" —— 复用 `readMeta()` 已解析出的 `meta.hasGrpId`，或让 `injectGrpIdPlaceholder` 直接接收 `readMeta` 定位到的内层标签而不是重新用正则找；提前返回只在"内层 `cTn` 已带 grpId"时成立。顺带把 harness 的 grpId 断言从"片段里出现过 `grpId="__GRPID__"`"收紧到"内层行为 `cTn` 上带 `grpId="__GRPID__"`"，否则它兜不住同类的错位。

### WR-04: 「找不到内层 cTn 就抛错」是不可达的状态守卫

**File:** scripts/gen-animation-templates.cjs:385-391
**Category:** necessity
**Issue:** `injectGrpIdPlaceholder()` 里有一段防御性抛错：`const match = xml.match(innerRe); if (!match) throw new Error(ERROR_PREFIX + 'the inner <p:cTn> carries no presetID (cannot inject grpId)');`。这个状态在当前调用链上不可能出现 —— 唯一的调用点 `extractTemplates()` 先执行 `readMeta(raw)`（:482），而 `readMeta` 在内层 `<p:cTn>` 缺 presetID / presetClass / presetSubtype 时就会先抛 `the inner <p:cTn> misses presetID / presetClass / presetSubtype`（:277-283），也就是说能走到注入函数时，内层 `cTn` 必然带 presetID，`innerRe` 必然匹配得到；同时 `placeholderize()` 只改属性值、从不删属性，也不会让 presetID 消失。该守卫是"不可能状态守卫"（impossible-state guard），属于必要性复核里应被指出的类型：它增加了阅读与维护成本，却不覆盖任何真实的失败路径。
**Fix:** 删除这段 `!match` 抛错分支（匹配失败时让 `match[0]` 抛原生 TypeError 也比一条永不触发的守卫更诚实），或改成复用上游已经验证过的内层标签（见 WR-03 的修法），把"内层节点"这一定义收敛到一处。

### IN-01: demo 基线里的 `EFFECT_COUNT = 103` 与 `+ 8` 是两处魔法数，注释描述的意图与断言实际守的东西对不上

**File:** demos/node/demo_animation.js:408-410
**Issue:** 注释说"这里守的是「5 页场景 + 每效果一页」这套结构没被动过（某效果挂不上 ⇒ 页数或效果数对不上）"，但代码实际钉住的是**库大小**：`const EFFECT_COUNT = 103;`、`const EXPECTED_PAGE_COUNT = 5 + EFFECT_COUNT;`、`const EXPECTED_EFFECT_TOTAL = EFFECT_COUNT + 8;`。库大小这条契约本来就由 `scripts/assert-registry-contract.cjs` 守着，而场景页那 8 个效果（:156-157、:169-170、:180、:189、:199-200 共 8 处）是 demo 自己的代码事实，被写成了一个裸字面量 `8`。一旦有人给场景页加一个效果，断言会报"效果总数 112 ≠ 基线 111"—— 文案既不指向真因，改法也要求先记得去翻这个魔法数。
**Fix:** 把场景页效果数从代码里数出来（例如统计 5 个场景页上实际挂载的效果个数）而不是写死 8，并让 `EFFECT_COUNT` 与注册表实际条目数做一个显式对照（要么直接用 `listEffects().length` + 明确的"库大小漂移"提示，要么保留 103 但把注释改成"这里钉的是库大小"）。

### IN-02: 控制台把实时值印成了「基线」，与真正被断言的常量不是同一个数

**File:** demos/node/demo_animation.js:390,395
**Issue:** ``console.log(`页数：${validation.pages.length}（基线 5 + ${effects.length} = ${5 + effects.length}）`)`` 与 ``console.log(`效果总数：${effectTotal}（基线 ${effects.length} + 8 = ${effects.length + 8}）`)`` 里"基线"两个字后面跟的是**实时值**（`validation.pages.length` / `effects.length`），而断言比的是 `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`（:409-410）。注册表一旦增删效果，打印出来的"基线 104 + 8"与实际强制的基线 103/111 会不一致，读日志的人会被引向错误的数。
**Fix:** 打印常量而不是实时值（`基线 5 + ${EXPECTED_PAGE_COUNT - 5}` / `基线 ${EXPECTED_EFFECT_TOTAL - 8} + 8`），实时值单独用"实测"字样标注。

### IN-03: MANIFEST 的 `hasGrpId` 语义被 D-35 改掉了，但字段本身没有自解释

**File:** src/animations/MANIFEST.json:11（notes 里的 D-35 条目；被翻转的 8 条记录见 :1049 entrance_bounce、:1235 exit_fade、:1319 exit_wipe_top 等）
**Issue:** `hasGrpId` 原本的含义是"语料切片的行为 `cTn` 带 grpId"（harness 的报错文案就是这么说的：`scripts/assert-animation-templates.cjs:664` 'grpId="__GRPID__" is missing although the source slice carries a grpId'）。D-35 之后，这 8 条的语料头部明明写着 `grpId=None`，MANIFEST 里却是 `hasGrpId: true` —— 字段含义从"语料事实"变成了"生成模板事实"。notes 第 11 行只列出了哪 8 个键被补过，没有说明字段语义变了，因此任何后来读 MANIFEST 的人（包括把 MANIFEST 当语料侧索引的下游脚本）无法区分"语料自带"与"生成器补的"，而这个区分正是 WR-02 那道闸门需要的数据。
**Fix:** 给这 8 条补一个来源字段（例如 `grpIdSource: "injected"`，其余为 `"corpus"`），或在 notes 里明确写出"hasGrpId 指生成模板是否带 grpId 占位符，不代表语料切片自带"。

### IN-04: 决策号 D-35 被复用于两套不同内容，且上一套的说法还留在源码注释里

**File:** scripts/gen-animation-templates.cjs:112-121（决策号 D-35）；src/animations/engine.ts:1564（超出本轮 6 文件范围，但由本轮 D-35 直接引发）
**Issue:** 仓库里"D-35"现在指两件事：`0fca4622`「fix(animations): 按 D-35 给 emph:1:2 / emph:7:2 补 grpId 占位符（G-1，方向 A）」（2026-11-20，重建前的旧模板集）与本轮 `01857314`「为 8 条缺失 grpId 的模板注入 grpId 占位符（D-35）」（重建后的 103 键语料）。同一编号两套内容，追溯决策时会串。另外 `src/animations/engine.ts:1564` 的注释仍写着"库内 168 条模板现在都带这个占位符（emph:1:2 / emph:7:2 由生成器按 D-35 补齐）"—— 168 是早已作废的旧口径，且描述的是上一套 D-35；本轮之后真实的说法是"103 条模板，8 条由生成器按 D-35 补齐"。
**Fix:** 给本轮的 D-35 换一个不冲突的编号（例如 D-35b / D-3x）并在 `02-REVIEW-DISPOSITION.md` 里注明其与旧 D-35 的关系；同时把 `src/animations/engine.ts:1564` 的注释改成当前口径（103 条 / 8 条注入 / 现行决策号）。

### IN-05: D-35 的 8 键清单在生成器与测试里各存一份，靠人工同步

**File:** scripts/gen-animation-templates.cjs:112-121（`GRP_ID_INJECTION_KEYS`）与 tests/animation-templates.test.cjs:315-333（`GRPID_INJECTION_KEYS`）
**Issue:** 同一份"哪 8 条要补 grpId"的知识被写了两遍。测试侧的 `expectsGrpId()` 显式识别注入名单，所以 D-35 不会打破模板测试（这一点是好的）；但两份清单不同步时报出来的会是 harness 规则文案（"the template carries a grpId attribute although the source slice has none"），而不是"清单漂移"，排查方向会被带偏。
**Fix:** 让生成器导出这份键清单（生成物或共享小模块），测试从同一处读取；若不愿导出，则在两处各加一句"与 scripts/gen-animation-templates.cjs:112-121 保持同步"的显式互指注释。

### IN-06: 工作树里还有未审查的改动、二进制产物，以及两个仍在用已作废效果名的新 demo 脚本

**File:** demos/node/demo_two_texts.js:176,180（另见 demos/node/demo.js 与 demos/node/README.md 的未提交改动）
**Issue:** 编排者要提交本轮成果时，工作树里的状态比这 6 个文件更杂：① `demos/node/demo.js`（358 行）与 `demos/node/README.md`（131 行）是**未提交**改动（diff 里没有任何 effect/anim 相关行，属普通 demo 改写，未被本轮审查覆盖）；② 约 30 个未跟踪产物在库里，包括 7 个 `.pptx` 二进制、`.planning.7z`、`a.json`、`debug.log`、`yarn.lock`；③ 两个新 demo 脚本仍用已作废的效果名 —— `demos/node/demo_two_texts.js:176` 的 `effect: 'fadeIn'` 与 :180 的 `effect: 'slideInDown'` 在 103 键注册表里都查不到，脚本一跑就会抛 `[E-ANIM-101] 未知效果名`（同批的 `demo_animation_basic.js` 走 `listEffects()` 取名，是好的，只有文件头注释里还留着旧名清单）。若提交时用 `git add -A`，未审查的 demo 改写、二进制与一个必然报错的脚本会一起进阶段提交。
**Fix:** 本阶段只提交已审查的 6 个文件与阶段文档；把 `*.pptx`、`.planning.7z`、`a.json`、`debug.log`、临时脚本等写进 `.gitignore`；把 `demo_two_texts.js` 的两个效果名换成现行键（如 `entrance_fade` / `exit_zoom_out_bottom`）后再决定是否入库。
