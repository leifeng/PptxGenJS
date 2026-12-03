---
phase: "05"
slug: "powerpoint"
status: verified
# threats_open = count of OPEN threats at or above workflow.security_block_on severity (the blocking gate)
threats_open: 0
asvs_level: 1
created: "2026-11-20"
---

# Phase 05 — Security

> Per-phase security contract: threat register, accepted risks, and audit trail.

---

## Trust Boundaries

| Boundary | Description | Data Crossing |
|----------|-------------|---------------|
| 外来 slide XML → 校验器 | `src/animations/validate.ts` 的输入面：外部产出的幻灯片 XML 文本 | 不可信 XML 字符串（标签名 + 属性值） |
| 校验器 → 注册表 | 校验器只以 `getEffectByPreset()` 查效果是否存在 | 只读查询（仅元数据，不取模板正文） |
| 校验器 → 写盘闸门 | `src/gen-xml.ts` 在生成 slide XML 前取校验结论 | ok / skipped / skipReason / rules / effects / errors |
| 写盘闸门 → 抛错消息 | 校验失败时构造给调用方的 `Error` | 页号、规则名、违规项描述 |
| 违规信息回显 | violation.message 里回显外部属性值 | 转义后的 `&` `<` `>` 文本 |
| 模板正文 → 效果名/参数 | `src/animations/*.ts` 的模板正文被解析成效果元数据 | 模板字符串、默认时长、参数白名单 |
| 写盘调用方 → 写盘闸门 | `pptx.options.validateAnimations` 开关 | 布尔值（默认 true） |
| 幻灯片对象 → 校验上下文 | 幻灯片对象向校验器提供页号与上下文 | 标量上下文 |
| 页级/整册入口 → 调用方 | `slide.validateAnimations()` / `pptx.validateAnimations()` | 校验报告 |
| 仓外语料目录 → 仓内夹具 | `scripts/copy-real-samples.cjs` 把外部真实 PPT 语料拷进仓内 | XML 文本（逐字节） |
| 夹具 XML → 校验器 | `tests/fixtures/real-samples/` 作为真实语料输入 | XML 文本（只读） |
| 回归进程 → 夹具目录 | 测试只读夹具，注入用例一律在内存字符串副本上做 | 只读 |
| Node 编排 → powershell.exe | `tests/com-animation.test.cjs` 用参数数组拉起 harness | 参数数组（不拼 shell 字符串） |
| harness → PowerPoint COM | `scripts/com-verify.ps1` 通过 COM 打开被测 deck | 文件路径（仅作参数） |
| harness → 产物 XML（新增） | harness 自己解开被测 .pptx 读 `presetClass`，族判定不再依赖 COM 读数 | zip 条目文本（只读，句柄即读即释放） |
| 被测 pptx → PowerPoint | 只读打开（ReadOnly=true），打开前后比对长度与 mtime | 二进制文件 |
| 生成器 → 临时目录 → 仓库 | `tests/fixtures/com/generate-fixture.cjs` 生成 deck 与期望清单 | deck 二进制、期望清单 JSON |
| 模板样本 → 派生脚本 → 生成物 | `scripts/derive-templates.cjs` → `scripts/gen-animation-templates.cjs` → `src/animations/*.ts` | 模板正文 |
| demo 生成脚本 → 产物与断言 | `demos/node/demo_animation.js` 生成 deck 并断言基线 | 页数 / 效果数 |
| 共享基线模块 → demo / 测试 / COM | `demos/node/demo_animation_baseline.cjs` 是 demo 基线常量的**单一真相源** | 导出面（恰五个符号） |
| demo 失败注入 → demo 进程 | `DEMO_INJECT_FAIL_EFFECT` 环境变量（测试专用通道） | 效果名（不存在的名字） |
| 渲染异常来源 → 写盘错误文案 | 写盘 catch 按错误**来源**分流（标记 vs 无标记） | 错误对象 + 原始 message |
| 文档回写 → 下游阶段的引用 | 05-13 把作废基线刷成当前事实 | 标记字符串与基线数字 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-5-01 | Tampering | `src/animations/validate.ts`（外来 slide XML 输入） | high | mitigate | 自写单趟线性扫描器：全文件仅一处 import（`./registry`，validate.ts:53），无 fs/net/http、无第三方 XML 库、无 I/O；遇 `<!` 开头（DTD / 实体声明）直接判「无法解析」（validate.ts:370），畸形输入落成 R1 的 fail 违规项并返回 `ok=false`，全程零 `throw`、零 try/catch | closed |
| T-5-02 | Tampering | violation.message 回显（XML 注入面） | high | mitigate | 外来属性值统一转义：`escapeForMessage()` 替换 `&` `<` `>`（validate.ts:487），已用于 id / grpId / spid / nodeType / presetClass / presetID 与片段回显；标签名另有 `/^[A-Za-z_][A-Za-z0-9_.:-]*/` 白名单（validate.ts:403），校验器只读不写、不改写任何 XML | closed |
| T-5-SC | Tampering | npm/pip/cargo 安装 | low | accept | 本阶段零新增运行时依赖：阶段内唯一 package.json 提交 6e4257e8 只增 2 行 npm script，dependencies 仍为 @types/node / https / image-size / jszip（无第三方 XML 库）。见 AR-05-01 | closed |
| T-5-03 | Tampering | 写盘闸门的开关（`pptx.options.validateAnimations`） | high | mitigate | 默认开启：`src/pptxgen.ts:325` `options = { validateAnimations: true }`、`:764` `animationValidationEnabled: () => this.options.validateAnimations !== false`；关闭是唯一显式途径，关闭时报告带 `skipped=true` 与 `skipReason`「动画静态校验已跳过：第 N 页（… = false）」（gen-xml.ts:2250）并推入跳过告警，调用方无法把「没校验」误读成「校验通过」；断言见 tests/animation-validation.test.cjs:696-703 | closed |
| T-5-04 | Tampering | 闸门误判（放行坏 deck / 误杀好 deck） | medium | mitigate | 双向兜底：42 页真实语料 + 42 片段逐页自检全绿（tests/animation-validation.test.cjs:884-885「42 份整页 XML 全部合格」/「42 份行为片段全部合格」，本轮 837 项检查 0 失败）；真实 PowerPoint 回读交叉比对（`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` → 192 条断言 0 失败，含坏页负例被 PowerPoint 拒绝）；误杀表现为写盘前 `ok=false` 并抛 `ERROR: write() error: `（gen-xml.ts:2348，断言见 animation-validation.test.cjs:660） | closed |
| T-5-05 | Information Disclosure | `tests/fixtures/real-samples/` 入库内容 | medium | mitigate | `scripts/copy-real-samples.cjs` 只拷既定目录里匹配 `^slide[0-9]+\.xml$` / `^fragment[0-9]+\.xml$` 的文件，份数非 42 即非零退出（:43-50），不夹带同目录其它文件；逐份 `copyFileSync` 后做 `Buffer.equals` 自校验并逐份打印来源与字节（:59-72），合计字节不符或 mismatch 即退出 1（:87-95）；本轮复跑：仓内夹具实测 **42 整页 + 42 片段 = 84 份**（`tests/fixtures/real-samples/` 全量扫描，scanComplete=true / matchedTotal=84）；源目录 `E:/test/ppt/analysis/extracted/ppt/slides` 本机已不存在 ⇒ 拷贝脚本按设计非零退出（源缺失 ⇒ exit 1，见 :33-36），仓内夹具仍被回归套件逐份读取并全绿 | closed |
| T-5-06 | Denial of Service | 校验器扫描真实语料的耗时 | low | accept | 扫描器为单趟线性 while 循环 + `indexOf`（validate.ts:349），无递归、无正则回溯陷阱；84 份夹具（合计约 0.37 MB）在回归套件中全量跑完无超时。接受该开销，见 AR-05-02 | closed |
| T-5-07 | Denial of Service | COM 对象生命周期与挂死（`scripts/com-verify.ps1` / `tests/com-animation.test.cjs`） | high | mitigate | `scripts/com-verify.ps1:205` `$app.DisplayAlerts = 1`（ppAlertsNone）、`:215` `Presentations.Open(..., $true, $false, $false)`（ReadOnly=true / WithWindow=false）、`:302-308` finally 里 `Quit()` + `ReleaseComObject()` ×2；不调用 `SlideShowSettings.Run`（不做放映，:16）；Node 侧 `spawnSync` 带 timeout，超时后 `taskkill /F /IM POWERPNT.EXE`（com-animation.test.cjs:141）。本轮实跑：普通模式 186 条断言 / --full 192 条断言均 0 失败，输出含「运行结束后没有残留的 POWERPNT.EXE（基线 1）：残留 1 个」（本机已有 1 个常驻实例，套件按基线差值判定，未新增残留） | closed |
| T-5-08 | Elevation of Privilege | PowerShell 参数传入（命令注入面） | high | mitigate | Node 侧一律 `spawnSync` 参数数组 `['-NoProfile','-ExecutionPolicy','Bypass','-File', PS1_PATH, '-PptxPath', deckPath]`（com-animation.test.cjs:199-201），从不拼 shell 字符串（脚本注释 :180）；`scripts/com-verify.ps1` 全文件无 `Invoke-Expression`，外部输入只作 `param()` 形参（:27-30）；`-ExecutionPolicy Bypass` 只作用于这一次子进程 | closed |
| T-5-09 | Information Disclosure | 临时文件（夹具 deck / 中间 JSON / 取证 dump） | medium | mitigate | 一律放 `os.tmpdir()` 下 `mkdtempSync` 随机名子目录（com-animation.test.cjs:584），finally 里 `rmSync({recursive:true, force:true})` 删除（:590）；不写用户目录、不写仓内，dump 只含动画页 XML。本轮实测「临时目录已删除（无残留）」 | closed |
| T-5-10 | Tampering | 被测 pptx 被 PowerPoint 改写 | medium | mitigate | `scripts/com-verify.ps1:215` 以 `ReadOnly=$true` 打开；`:273-275` 打开前后比对文件长度与 `LastWriteTimeUtc`，变化即写入 errors 的 `file-rewritten` 并让比对失败（产物有伤不得当作通过）。本轮实测「PowerPoint 没有改写被测文件（errors 里无 file-rewritten）」 | closed |
| T-5-12 | Repudiation | 文档回写与硬规则改写（一次性、不可逆） | medium | mitigate | 回写提交 `cf0eff58` 的 numstat 显示 03/04 四份文档均为纯新增（+36/-0、+44/-0、+26/-0、+25/-0），历史决策行零删除；PROJECT.md 只改被实测推翻的 grpId 硬规则两处（:152、:190，见 `git show cf0eff58`），其余口径未动 | closed |
| T-5-13 | Tampering | demo 产物与断言数字 | low | mitigate | 基线数字写在脚本里而不是散落在文档里：`demos/node/demo_animation.js:459-460` 从共享基线模块读 `EXPECTED_PAGE_COUNT` / `EXPECTED_EFFECT_TOTAL`，不满足即打印 `DEMO-BASELINE-FAIL` 并非零退出（:473-475）；生成物 `demos/node/PptxGenJS_Animation_Demo.pptx` 不在版本控制内（git status 为 `??`） | closed |
| T-5-14 | Tampering | 模板生成链路的完整性（`scripts/derive-templates.cjs` → `src/animations/*.ts`） | high | mitigate | 唯一真相源在 `scripts/`：`derive-templates.cjs`（同族模板确定性改写）+ `handwritten-templates.cjs`（手写模板原始形态），由 `scripts/gen-animation-templates.cjs` 生成 `src/animations/*.ts`，生成文件头写明「由 scripts/gen-animation-templates.cjs 自动生成，请勿手改」；强制闸门 `npm run gen:animations:check` 做逐字节幂等比对（`checkAll()`，gen-animation-templates.cjs:1026-1042，不一致即抛 `ERROR: <file> differs from the generator output at line N`），`--check` 分支只读不写（本轮实测 `OK: --check wrote nothing (SHA-256 content hashes unchanged)`），人手改生成物会被立刻判出 | closed |
| T-5-15 | Repudiation | 模板改动后 COM 基线漂移 | medium | mitigate | 基线（108 页 / 111 效果 / triggerType 分布）不写死在任何测试里：`--full` 从共享基线模块读页数 / 效果数（com-animation.test.cjs:45-47、:539-540），triggerType 分布由**产物 XML 与 COM 两侧统计比对**（:545），两侧不一致即判失败。本轮实测：`full：总页数: got 108 expected 108`、`full：总效果数: got 111 expected 111`、`full：triggerType 分布（XML 与 COM 两侧统计一致）: got {"click":109,"with":2,"after":0} expected 同值` | closed |
| T-5-16 | Tampering | 库内模板本体被手改以绕过生成链路（`src/animations/*.ts` 生成物） | high | mitigate | 唯一真相源在 `scripts/`：`scripts/gen-animation-templates.cjs` 生成 `src/animations/*.ts`，生成文件头写明「由 scripts/gen-animation-templates.cjs 自动生成，请勿手改」；强制闸门 `npm run gen:animations:check` 走 `checkAll()`（:1026-1042）逐字节比对，不一致即抛 `ERROR: <file> differs from the generator output at line N`（:1042），`--check` 分支只读不写（三道写盘自证：SHA-256 内容哈希不变）。本轮实跑退出码 0、`OK: 5 generated file(s) match the committed sources: src/animations/MANIFEST.json, emphasis.ts, entrance.ts, exit.ts, path.ts`（本轮库容已从 168 重建为 103 条模板，生成物清单随之变为 5 份） | closed |
| T-5-17 | Repudiation | 为让库级断言变绿而放宽 R2 判据（`src/animations/validate.ts` 的 `evaluateR2()`） | high | mitigate | R2 判据**未被放宽**：`evaluateR2()`（validate.ts:664）当前的硬违规面是「grpId 页内唯一（行为节点之间 / `<p:bldP>` 之间）」，与 `<p:bldLst>` 在不在无关，重复 grpId 任何时候都判 fail；覆盖比较一段在 `<p:bldLst>` 缺省时判 **na**（缺省即不适用，不判 fail）。判定被三条会红的断言钉住（`node tests/animation-regression.test.cjs` 场景 7，:715-753）：缺省形态 ⇒ R2 = na 且 note 说明「缺省 / 不适用」；显式开启 bldLst ⇒ R2 = pass；内存里删掉一条 `<p:bldP grpId="1">` ⇒ R2 = fail 且违规点名孤立的 grpId。本轮实跑退出码 0、`ALL ANIMATION REGRESSION TESTS PASS (61 checks)`，该 61 checks 里含上述三条 R2 断言全绿。**注（口径更正）**：本行的判据内容在 2026-11-30 的 03-02 / REVIEW WR-01（a32843a6、3d689c41）由 Phase 3 修订过 —— R2 从「双向覆盖」改为「grpId 页内唯一 + 缺省不校验」，这**不是**放宽（缺省面从 fail 收到 na，但新增了更严的 grpId 唯一性硬违规），而是把判据对齐到引擎「默认不输出 `<p:bldLst>`」的现行口径（引擎零改动，见 `git diff --stat 8e4e2e84~1..c70a95a0 -- src/animations/` 为空）；上一轮审计记录的「注入式反例：摘掉 grpId 占位符报 R2×1」等锚点已被上述三条新断言取代，旧锚点不再作为证据 | closed |
| T-5-18 | Tampering | 输出形态改动使真实 PowerPoint 读回基线漂移（COM 套件） | medium | mitigate | 形态变了必须跑真机复测，基线漂移即判失败；COM 不可用时显式标注 SKIPPED 不得伪装通过（tests/com-animation.test.cjs:24-28 头部约定、:562 `SKIPPED: 未设置 PPTX_TEST_COM_RUN=1`、:571-575 COM 不可用时 SKIPPED，设 `PPTX_TEST_COM_REQUIRED=1` 时改为失败）。本轮实跑（实机 Office 15，非 SKIPPED）：`PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` → 退出码 0、`com-animation：186 条断言，0 条失败`；`--full` → `com-animation：192 条断言，0 条失败`，基线复核 `总页数 108 / 总效果数 111 / triggerType {click:109, with:2, after:0}` | closed |
| T-5-19 | Tampering | 为「写盘不再抛错」而静默吞掉闸门违规（`src/gen-xml.ts` / `src/pptxgen.ts`） | high | mitigate | 闸门判 fail 时仍必须抛 `ERROR: write() error: ` 并列出全部违规项：`makeXmlSlide()` 在 `!report.ok` 时抛 `buildAnimationValidationError()`（gen-xml.ts:2348），错误体逐条列出所有 fail 规则的违规项（buildAnimationValidationError，:2302-2318，不截断）。公开入口只把引擎 / 配置异常转成报告条目（gen-xml.ts:2372 的 `buildRenderFailureReport()`、pptxgen.ts:806-833 的逐页兜底），规则 fail 仍进 `failedRules`（pptxgen.ts:839-841）并使 `ok=false`（:844），没有放过任何一条规则 fail。断言见 animation-validation.test.cjs:660、:1061、:1311 | closed |
| T-5-20 | Repudiation | 关闸门时的「已跳过」被读成「全部通过」（`src/pptxgen.ts` 册级汇总） | medium | mitigate | 册级汇总必须带 `skipped: true` + `skipReason` 且文本含「已跳过」：`validateAnimations()` 统计跳过页数并在全部页都跳过时置 `skipped=true`（pptxgen.ts:845-846），`skipReason` 文案为「动画静态校验已跳过：共 N 页（pptx.options.validateAnimations = false）」（:847-851），三态汇总分别给出「已跳过 / 未执行任何规则」与「（其中 K 页已跳过校验）」（:852-864）；页级同源语义见 gen-xml.ts:2250。回归用例双向断言（animation-validation.test.cjs:1195-1246：关闸门 `skipped=true`、含「已跳过」、逐页也标跳过；开闸门 `skipped=false`、`skipReason=null`、汇总不含跳过标记；:1229 开闸门时 summary 不含「已跳过」），本轮该文件 837 项检查 0 失败 | closed |
| T-5-21 | Tampering | 公开类型双写漂移导致声明与实现不一致（`src/core-interfaces.ts` ↔ `types/index.d.ts`） | medium | mitigate | 两份声明必须逐字一致：回归用例对公开类型做整块抽取 + 归一化比对，漂移即失败（tests/animation-phase05-audit.test.cjs 组 5：类型清单 :494、整块抽取 :514-515 与归一化比对 :524-531、断言「6 个公开类型两侧字段级逐字一致」:531，另含 `types/index.d.ts` 独立类型检查 :600-606）。本轮 `node tests/animation-phase05-audit.test.cjs` 退出码 0、`合计 53 项检查，失败 0 项`。已知偏差（不判 open）：严格逐字节比较只差缩进（`types/index.d.ts` 在 namespace 内缩进 4 空格、`src/core-interfaces.ts` 缩进 2 空格），字段清单与注释逐行一致，两处比较都按空白归一化 | closed |
| T-5-22 | Tampering | demo 的期望值被硬编码成第二份数字 | high | mitigate | 期望值只来自 `demos/node/demo_animation_baseline.cjs` 的导出面（单一真相源模块，`:55` import、`:459-460` 取 EXPECTED_PAGE_COUNT / EXPECTED_EFFECT_TOTAL；模块自身 EFFECT_COUNT 由 `listEffects().length` 算出，不抄字面量）；实测该模块导出 `{"EFFECT_COUNT":103,"SCENARIO_PAGE_COUNT":5,"SCENARIO_EFFECT_COUNT":8,"EXPECTED_PAGE_COUNT":108,"EXPECTED_EFFECT_TOTAL":111}`；审计测试组 4 同样从该模块读（audit.test.cjs:382-384、:433-434），**demo 与审计测试里都不出现 122 / 134 / 108 / 111 / 103 任一形态的字面量**（本轮全量 grep：demos/node/demo_animation.js、demo_animation_baseline.cjs 两个文件对 `\b(122|134|108|111|103)\b` **零命中**；审计测试里唯一命中是 :317 的注释「103 条实例键」）；闸门 `! grep -qE 'DEMO_BASELINE_(PAGES|EFFECTS) = [0-9]+' tests/animation-phase05-audit.test.cjs` → PASS | closed |
| T-5-23 | Tampering | 为让 demo 挂得上零链模板而放宽引擎 | high | mitigate | 引擎零链分支（`src/animations/engine.ts`）一字不改：`git diff --stat 8e4e2e84~1..c70a95a0 -- src/animations/` **为空**（05-09 及其后的 05-10..05-13 五个计划区间内，`src/animations/` 只有 validate.ts 的 1 行注释改动，见 T-5-26）；demo 按模板能力取 duration：`durationFor(effect)` 读模板记录的 `chainLength === 0` ⇒ 1ms、否则 500ms（demo_animation.js:102-107），不写效果名例外名单 | closed |
| T-5-24 | Repudiation | demo 失败后仍写出 pptx，残缺产物被当成正常产物 | high | mitigate | fail fast 的退出发生在 `await pptx.writeFile()` **之前**：注入通道 `DEMO_INJECT_FAIL_EFFECT`（demo_animation.js:249）把不存在的效果名追加进清单，引擎在 addAnimation() 里真的抛错 ⇒ 走真实的 `DEMO-GENERATE-FAIL` 分支并 `process.exit(1)`（:276-277）；写盘在 :285（退出之后）。回归断言三条全绿（audit.test.cjs:480-486）：「demo 失败时退出码非零」status=1、「demo 失败时输出含 DEMO-GENERATE-FAIL」、「demo 失败时输出路径上没有产物」（`!fs.existsSync(failOutPath)`）—— 断言走 spawn 带 env 的注入通道，不是伪造输出 | closed |
| T-5-45 | Tampering | 组 4 的 stdout 期望串写成 demo 从不打印的形状 ⇒ 断言恒红、什么也证明不了 | high | mitigate | 期望串按 demo 实测的真实**算式**形状（基线 5 + 103 = 108）由共享模块导出拼出，一个字面量都不写（audit.test.cjs:389-410 的 `DEMO_PAGES_LINE` / `DEMO_EFFECTS_LINE` 全部由 DEMO_BASELINE 的五个导出拼接）；闸门 `node -e "…SCENARIO_PAGE_COUNT / SCENARIO_EFFECT_COUNT / DEMO_BASELINE_EFFECTS 三者缺一即失败"` → PASS（`OK group 4 builds the stdout expectation from the shared baseline`）；本轮实跑该断言绿（`PASS demo 页数基线 108` / `PASS demo 效果总数基线 111`），证明期望串与 demo 真实 stdout 逐字相同 | closed |
| T-5-25 | Repudiation | 「npm test 全绿」继续只覆盖门控后的段，门控绿而检查红 | high | mitigate | 两道环境变量门控**已从代码里彻底删除**：`ANIMATION_VALIDATION_PHASE05` 与 `ANIMATION_VALIDATION_CORPUS` 在 `tests/` 与 `scripts/` 全目录 grep **零命中**（仅在 .planning 文档与历史归档里作为「曾经有过什么门控」的脉络记录保留）；审计三组与 42 页语料段无条件执行。断言总数显著上升且已进入 `npm test` 常态：本轮实跑 `node tests/animation-phase05-audit.test.cjs` → `合计 53 项检查，失败 0 项`（摘门控前 31 项）、`node tests/animation-validation.test.cjs` → `合计 837 项检查，失败 0 项`（摘门控前 209 项）、`npm test` → `17 files / 0 failed` | closed |
| T-5-26 | Tampering | 为让摘门控后的套件变绿而放宽校验规则或删断言 | high | mitigate | 规则表 R1..R7 与返回值键集合一字未改：`git diff --stat 8e4e2e84~1..c70a95a0 -- src/animations/validate.ts` = **1 insertion / 1 deletion**，且该唯一改动是 R7 的 JSDoc **注释**一行（「实测 134 = 134」→ 不含具体数字的当前口径，validate.ts:1004 附近）；`VALIDATION_RULES`（validate.ts:164）与 `evaluateR2()`（:664）的判定逻辑未动，返回值键集合仍是 ok / pageNumber / skipped / skipReason / rules / effects / errors（validate.ts:128-144、:1165、:1200-1201）；断言条数只增不减（31 → 53 项、209 → 837 项）；na 不当 pass：42 页语料段的 R2/R6/R7 在无适用数据时判 **na** 且断言逐条核对分布（animation-validation.test.cjs:884-895，输出「R1/R3/R4/R5 全 pass，R2/R6/R7 全 na，无 fail」） | closed |
| T-5-27 | Tampering | 摘门控误伤 COM 套件，让无 Office 的机器挂掉 | medium | mitigate | COM 套件的环境门控语义**一字未动**：`PPTX_TEST_COM_RUN` / `PPTX_TEST_COM_REQUIRED` 的读取分支仍在（com-animation.test.cjs:561-575：不设 ⇒ 打印 SKIPPED 且退出码 0、不起 PowerPoint 进程；COM 不可用 ⇒ SKIPPED；`PPTX_TEST_COM_REQUIRED=1` ⇒ 改为失败）；05-10 区间 `git diff --name-only 90610812~1..0e3725e4` 只含 6 个文件（ROADMAP / STATE / 05-10-SUMMARY / validate.ts 注释 / 两个测试文件），**不含** `tests/com-animation.test.cjs` 与 `scripts/com-verify.ps1` | closed |
| T-5-28 | Tampering | 零链断言把效果名写死，新增零链模板时断言静默失效 | medium | mitigate | 零链模板从**模板记录的 `chainLength === 0`** 读出，不写死效果名（animation-validation.test.cjs:929-931 `.filter((key) => templateRecords[key].chainLength === 0)`）；断言覆盖「非 1ms 报错且点名」与「1ms 通过」两侧（:957-971：非 1ms ⇒ 抛错并点名该效果 + 文案含「只接受原生 1ms」；1ms ⇒ 不抛错且真的产出带 presetID 的行为节点），并先断言「零链模板至少有一条（否则本段断言是空的，钉不住任何东西）」（:935）；本轮实测全绿（`零链模板至少有一条…` / `零链模板用非 1ms duration 抛错并点名该效果：entrance_appear` / `零链模板用 1ms 通过：entrance_appear`） | closed |
| T-5-29 | Tampering | 为统一错误文案把非动画错误也包进动画 catch | high | mitigate | 整页渲染的 catch **保留原位**（gen-xml.ts:2324-2343），改按**错误来源**分流：动画渲染路径抛出的错误带可判别标记 `__pptxgenAnimationRenderFailure`（:2058、`markAnimationRenderFailure()` :2063、挂标记点 :1970），写盘 catch 用 `isAnimationRenderFailure()`（:2073）分流 —— 有标记 ⇒ 保留「写盘前缀 + 页号 + 动画时序渲染失败 + 原因」四层；无标记 ⇒ 保留「写盘前缀 + 页号 + 原因」三层、去掉动画那半句（:2340-2342）。回归断言双向钉住（animation-validation.test.cjs:1251-1303：非动画（非法超链接）⇒ 消息不含「动画时序渲染失败」但仍以 `ERROR: write() error: ` 开头、仍带「第 1 页」、仍含 hyperlink；动画渲染失败对照 ⇒ 四层全留） | closed |
| T-5-43 | Tampering | 把「动画时序渲染失败」挪到 buildSlideValidationReport 外面的 catch —— 那里根本不渲染，接不到任何动画错误 | high | mitigate | catch **未挪位**：`makeXmlSlide()`（gen-xml.ts:2324）里 catch 仍包住 `renderSlideXml(slide)`，`buildSlideValidationReport(slide, slideXml)` 仍在 try 之外、拿到已渲染好的 XML（:2346）；分流靠标记而非位置。验收断言钉住「动画失败仍带动画文案 + 页码 + 原因」这一侧（animation-validation.test.cjs:1279-1303：仍以 `ERROR: write() error: ` 开头、仍带「第 1 页」、仍带「动画时序渲染失败」、仍含原始原因「页面上找不到自定义 ID」），本轮实跑 837 项 0 失败 | closed |
| T-5-30 | Repudiation | 关闸门 + 渲染失败被报成 ok=true（读成「已通过」） | high | mitigate | 页级 `ok` 改为「errors 非空的反值」：`applyAnimationValidation()`（gen-xml.ts:2243-2268）在关闸门分支先算 `hasRenderError = report.errors.length > 0`（:2258），返回 `ok: !hasRenderError`（:2260）—— `skipped`（有没有执行规则）与 `ok`（有没有渲染失败）成为两个独立维度；册级 summary 带上渲染错误计数（pptxgen.ts:859、:863 的 `项渲染错误`）。三条断言双向钉住（animation-validation.test.cjs:1304-1340、:1342-1379）：关闸门 + 渲染失败 ⇒ ok=false / skipped=true / skipReason 含「已跳过」/ errors 非空 / 册级 summary 含「渲染错误」与计数；关闸门 + 渲染成功 ⇒ ok 仍为 true（不回归）；无渲染错误时文案不漂移 | closed |
| T-5-31 | Tampering | 借 WR-03 复活方向面，或顺手改引擎 / 注册表 | medium | mitigate | 方向面保持物理退役：`git diff --stat 292b5661~1..0ead2443 -- src/animations/engine.ts src/animations/registry.ts` **为空**（05-11 区间引擎与注册表零改动）；退役由三条断言钉住（animation-validation.test.cjs:1380-1447：`slide.addAnimation(el, { direction: 'left' })` 调用期抛错且消息点名「方向已折进动画键名」且不挂 error.code；`registry.resolveEffect` 传 direction ⇒ error.code 是 `E-ANIM-104` 且消息带 `[E-ANIM-104]`；`addAnimation` 传 params ⇒ error.code 是 `E-ANIM-105` 且消息带该标记） | closed |
| T-5-32 | Tampering | 为让本计划变绿而顺手修 eslint 存量债（架构级改动） | medium | mitigate | 本轮明确不修：`node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` 实测 **58 problems（17 errors, 41 warnings）**，与 05-11 改动前完全一致（05-11 新增的代码自身零新增 error）；该计数已抄进 deferred-items.md 的两条 open 登记项（registry.ts 13 problems / gen-xml.ts + slide.ts 45 problems），eslint 债仍为 open、范围外 + 架构级决定（需先动 tsconfig 的 lib） | closed |
| T-5-33 | Tampering | 族判定继续用 EffectType 数值区间（emphasis_blink 被判成 in） | high | mitigate | 数值区间启发式**整条退役**：`scripts/com-verify.ps1` 里对 `Get-FamilyFromEffectType` / `EffectType` 区间比较的 grep **零命中**，`EffectType` 只作为读数被记录（:239）不再参与族判定；族实际值来自**产物 XML 的 presetClass**（harness 自己解 pptx：`Get-PptxSlideTimingClasses()` :94、`[System.IO.Compression.ZipFile]::OpenRead` :98、按文档序扫 `presetClass="([^"]+)"` :143，再由 `Get-FamilyFromPresetClass()` :54 映射 entr→in / emph→attention / exit→out / path→path）；XML 行为节点数与 COM 效果数不一致时记 `family-count-mismatch` 并让比对失败（:229-233），不按位置硬配。断言覆盖 emphasis_blink 那一项（com-animation.test.cjs:298-315：`emphasis_blink 的族是 attention（不靠 EffectType 数值区间）` + `其 effectType 读数是 0（族与它无关）`），本轮实机实跑 186 条断言 0 失败 | closed |
| T-5-44 | Tampering | 把族判定挪回 Node 侧、绕开 D5-16 命名的组件（harness 自己解 pptx 读 XML） | medium | mitigate | 族判定**留在 harness 内**：`scripts/com-verify.ps1` 里 `ZipFile|OpenRead` 齐备（:98）且自己读出逐页 presetClass 序列（:94-143、:192）；Node 侧只做**比对、不算族**（com-animation.test.cjs:250 只 `check(`${where} family`, actual.family, expectedEffect.family)` 比对 harness 给的值；:254-257 断言 presetClass 取值合法；Node 侧的 jszip（:360、:388）只用于**导出 XML dump** 与**统计 triggerType 分布**，不参与族判定） | closed |
| T-5-34 | Repudiation | accel/decel 的期望值改成「配置说的」或「引擎写的」，而不是实测值 | high | mitigate | 期望值按 COM 实测重生：`tests/fixtures/com/expected.json` 里 `accelerate` / `decelerate` 全部取实测读数（行为级 cBhvr 层恒为 0 ⇒ 标 `accelerateMachineVerifiable: false` 等机器不可验证标记并转人工 UAT；唯一例外 `path_right` 是效果级，实测 0.5 / 0.5 且标 machineVerifiable: true）；引擎零改动（`git diff --stat f59c2d7f~1..8d6906d9 -- src/animations/` **为空**）；caliberNotes 写明读回限制与人工 UAT 归属（expected.json:3-10）；期望清单由生成器产出而非手写快照（本轮实测 `node tests/fixtures/com/generate-fixture.cjs --update <tmp>` 与仓内 expected.json **逐字节相同**） | closed |
| T-5-35 | Tampering | 为让 COM 读得出曲线而把 accel/decel 改写到效果级 | high | mitigate | 引擎落层不动（`git diff --stat f59c2d7f~1..8d6906d9 -- src/animations/` 为空）；落层口径以真实 PowerPoint 语料为准（行为级 cBhvr 层 ⇒ COM 读回恒 0；效果级 path_right 是唯一例外）；只改期望清单与机读标记（`tests/fixtures/com/expected.json`、`tests/fixtures/com/generate-fixture.cjs`），引擎与模板正文一字未改 | closed |
| T-5-36 | Tampering | --full 的基线又写死一份数字 | medium | mitigate | 页数 / 效果数读共享基线模块（com-animation.test.cjs:45-47 require `demos/node/demo_animation_baseline.cjs`、:539 `check('full：总页数', got.json.slides.length, EXPECTED_PAGE_COUNT)`、:540 效果数）；triggerType 分布从**产物 XML 与 COM 两侧统计比对**（:545，不写死 `click:123`）；三条写死的旧期望值（122 / 134 / click:123）在该文件的 grep **零命中**（本轮全文件扫描确认） | closed |
| T-5-37 | Repudiation | COM 不可用时把 SKIPPED 写成「已验证通过」 | medium | mitigate | 本轮**实机取证、非 SKIPPED**：05-12-SUMMARY.md 标题段写明「## 实测取证（本机有真实 PowerPoint 15，非 SKIPPED）」，并逐条列出实机复测输出与未覆盖分支（COM 门控的 `PPTX_TEST_COM_REQUIRED=1` 分支本机走不到 ⇒ 如实标注，理由是「COM 可用时该分支不触发」）；代码侧 SKIPPED 语义不变（com-animation.test.cjs:562、:571-575）；本轮复跑同样走的是实机路径（输出含真实 COM 断言与「PowerPoint 没有改写被测文件」） | closed |
| T-5-38 | Tampering | 规划文档继续把 168 / 122 / 134 当作当前事实 | high | mitigate | 四份活文档逐行刷数（PROJECT.md / ROADMAP.md / REQUIREMENTS.md / STATE.md）；两条 grep 闸门本轮实跑均 PASS：`node -e "…/168/.test(l) && !/作废|历史|D-19|旧口径/ …"` ⇒ `OK no stale 168 asserted as current fact in the four live planning docs`；`node -e "…/122|134/.test(l) && !/作废|历史|旧库/ …"` ⇒ `OK no stale 122/134 asserted as current fact`；现行口径为 103 条模板 / 103 个实例键 / 104 页语料 / demo 108 页 / 111 效果，117 保留为外部文档口径并标注不作回归基准 | closed |
| T-5-39 | Repudiation | 人工 UAT 项被写成「已通过」，未验证项被算进完成度 | high | mitigate | 05-VALIDATION.md 的 6 条人工项**保留未完成状态**且各带验收步骤（本轮实跑结构闸门：`OK 6 manual UAT rows, each with >=3 numbered steps`）；Phase 3 的 9 项 pending 逐条重判（03-UAT.md：`retired: 2`、其余判为 machine-verified / machine-verifiable 且「观感已转人工 UAT」）；本计划只登记不做（D5-17），签核栏仍为 `Approval:** pending` | closed |
| T-5-40 | Tampering | 为「统一口径」而篡改历史归档与首轮计划 / 总结 | medium | mitigate | `.planning/archive/**` 与 05-01..05-08 的 PLAN / SUMMARY 的 git diff **为空**（本轮实测 `git diff --stat <05-13 区间> -- .planning/archive/` 与 `-- .planning/phases/05-powerpoint/05-0[1-8]-PLAN.md …05-0[1-8]-SUMMARY.md` 均无输出）；历史行保留并加「已作废」标注（如 PROJECT.md:20、ROADMAP.md:234、STATE.md:70 等） | closed |
| T-5-41 | Repudiation | 文档里写下未经实测的断言总数 | medium | mitigate | 05-VALIDATION.md 的每个期望值都取自本轮实跑输出（本轮复核：审计 **53 项 / 0 失败**、验证 **837 项 / 0 失败**、回归 **61 checks**、COM 普通 **186 条断言 / 0 失败**、COM --full **192 条断言 / 0 失败**、全量 `npm test` **17 files / 0 failed**，与 05-VALIDATION.md:26-32、:77-89 记录的数字逐项一致）；断言总数变化时重取不抄旧数 | closed |
| T-5-42 | Tampering | 为让文档一致而顺手改动运行时代码 | medium | mitigate | 本计划的 git diff 只允许含 `.planning/**` 下的文件 —— 本轮实测 `git diff --name-only <05-13 区间>` 过滤 `^\.planning/` 后**为空**（05-13 的 4 个提交只动 PROJECT.md / REQUIREMENTS.md / ROADMAP.md / STATE.md / 03-UAT.md / 03-VERIFICATION.md / 04-VERIFICATION.md / 05-CONTEXT.md / 05-VALIDATION.md / 05-VERIFICATION.md / deferred-items.md）；代码回归无破（npm test 17 files / 0 failed、tsc 退出码 0、gen:animations:check 退出码 0） | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

*本表共 45 行：44 条实质威胁（T-5-01..T-5-10、T-5-12..T-5-45）+ 1 条范围行（T-5-SC，依赖安装面）。*
*增量说明：T-5-22..T-5-45 由 05-09..05-13 五个计划引入 —— 05-09（T-5-22 / 23 / 24 / 45）、05-10（T-5-25 / 26 / 27 / 28）、05-11（T-5-29 / 43 / 30 / 31 / 32）、05-12（T-5-33 / 44 / 34 / 35 / 36 / 37）、05-13（T-5-38 / 39 / 40 / 41 / 42）。每一份计划都带一条保留的 T-5-SC 范围行 —— 那是**同一条**供应链范围行，**只登记一次**，不按计划重复计数。*
*编号空档说明：T-5-11 在本阶段未被使用 —— 05-01..05-13 全部十三份计划的 STRIDE 表里都不存在这一行（本轮再次全仓检索 `T-5-11`，仍是零命中），因此登记表里也没有该条目；这是编号空档，不是遗漏的威胁。*
*口径更正说明：T-5-17 的判据内容在 2026-11-30 由 Phase 3 的 03-02 / REVIEW WR-01 修订过（R2 从「双向覆盖」改为「grpId 页内唯一 + 缺省不校验」），上一轮审计引用的旧锚点已由新的三条 R2 断言取代；本轮已按现行代码重新取证，结论不变（closed）。*
*核验口径：`workflow.security_asvs_level` 与 `workflow.security_block_on` 均未配置，取默认值 asvs_level=1 / block_on=high。每条结论都基于「实际代码 + 实际运行」证据，不依据计划文本自证。*

---

## Accepted Risks Log

| Risk ID | Threat Ref | Rationale | Accepted By | Date |
|---------|------------|-----------|-------------|------|
| AR-05-01 | T-5-SC | 本阶段零新增运行时依赖（不引第三方 XML 库、不加任何 devDependency），供应链新增面为零；接受该风险。 | 阶段计划作者（05-01-PLAN.md 风险登记） | 2026-11-19 |
| AR-05-02 | T-5-06 | 扫描是单趟线性字符串扫描（无递归、无正则回溯陷阱），84 份合计约 0.37 MB，实测量级在秒级以内，无可利用的放大路径；接受该开销。 | 阶段计划作者（05-03-PLAN.md 风险登记） | 2026-11-19 |

*Accepted risks do not resurface in future audit runs.*

---

## Security Audit Trail

| Audit Date | Threats Total | Closed | Open | Run By |
|------------|---------------|--------|------|--------|
| 2026-11-20 | 15 | 15 | 0 | gsd-security-auditor（secure-phase hook 内联核验，未派生子代理；首轮：覆盖 05-01..05-06 的 15 行） |
| 2026-11-20 | 21 | 21 | 0 | gsd-security-auditor（secure-phase hook 内联核验，未派生子代理；二轮复核：补验 05-07 / 05-08 缺口关闭计划新增的 T-5-16..T-5-21，并复看写盘闸门与 COM harness 仍成立） |
| 2026-12-03 | 45 | 45 | 0 | gsd-security-auditor（secure-phase hook 内联核验，未派生子代理；三轮复核：补验 05-09..05-13 五个计划新增的 T-5-22..T-5-45 共 24 行，并按现行代码刷新前两轮全部 21 行的行号锚点与证据） |

---

## 核验方法与实跑记录

本轮（2026-12-03 三轮复核：补验 05-09..05-13 五个计划新增的 T-5-22..T-5-45，并按现行代码刷新前两轮全部 21 行的行号锚点与证据）除逐条读码取证外，还实际跑了下面这些检查（命令与结果均取自本机实跑）：

| 覆盖面 | 命令 | 结果 |
|--------|------|------|
| 全量回归（T-5-25 / 26 / 42） | `npm test` | 退出码 0；`17 files / 0 failed` |
| T-5-22 / 24 / 45 审计组 4 | `node tests/animation-phase05-audit.test.cjs` | 退出码 0；`合计 53 项检查，失败 0 项`；含 `PASS demo 失败时退出码非零: status=1` / `PASS demo 失败时输出含 DEMO-GENERATE-FAIL` / `PASS demo 失败时输出路径上没有产物` / `PASS demo 页数基线 108` / `PASS demo 效果总数基线 111` |
| T-5-25 / 26 / 28 静态校验回归 | `node tests/animation-validation.test.cjs` | 退出码 0；`合计 837 项检查，失败 0 项`；含 `PASS 零链模板至少有一条（否则本段断言是空的，钉不住任何东西）` / `PASS 零链模板用非 1ms duration 抛错并点名该效果：entrance_appear` / `PASS 零链模板用 1ms 通过：entrance_appear` / `PASS 注入用例结束后夹具仍是 42 + 42 份` |
| T-5-17 R2 判据未被放宽 | `node tests/animation-regression.test.cjs` | 退出码 0；`ALL ANIMATION REGRESSION TESTS PASS (61 checks)`；含 `PASS R2 缺省：status === na` / `PASS R2 开启：status === pass` / `PASS R2 注入：status === fail` + 违规点名孤立的 grpId="1" |
| T-5-33 / 34 / 36 / 37 PowerPoint COM 实测（普通） | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs` | 退出码 0；`com-animation：186 条断言，0 条失败`；含 `PASS fixture：emphasis_blink 的族是 attention（不靠 EffectType 数值区间）: family="attention" presetClass="emph"` / `PASS fixture：emphasis_blink 的 effectType 读数是 0（族与它无关）` / `PASS 负例：坏页被 PowerPoint 拒绝或修复（D-66）` / `PASS 临时目录已删除（无残留）`；本机 Office 存在，本轮走的是**实机路径**（非 SKIPPED） |
| T-5-15 / 18 / 36 PowerPoint COM 实测（--full） | `PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs --full` | 退出码 0；`com-animation：192 条断言，0 条失败`；含 `PASS full：总页数: got 108 expected 108` / `PASS full：总效果数: got 111 expected 111` / `PASS full：triggerType 分布（XML 与 COM 两侧统计一致）: got {"click":109,"with":2,"after":0} expected 同值` / `PASS full：PowerPoint 没有改写被测文件（errors 里无 file-rewritten）` |
| T-5-14 / 16 模板生成幂等 | `npm run gen:animations:check` | 退出码 0；`OK: 5 generated file(s) match the committed sources: src/animations/MANIFEST.json, emphasis.ts, entrance.ts, exit.ts, path.ts`；`OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`；`OK: --check wrote nothing (SHA-256 content hashes unchanged)` |
| 类型检查（T-5-42） | `npx tsc --noEmit -p tsconfig.json` | 退出码 0，无诊断输出 |
| T-5-22 单一真相源 | `node -e "require('./demos/node/demo_animation_baseline.cjs')"` | 退出码 0；导出 `{"EFFECT_COUNT":103,"SCENARIO_PAGE_COUNT":5,"SCENARIO_EFFECT_COUNT":8,"EXPECTED_PAGE_COUNT":108,"EXPECTED_EFFECT_TOTAL":111}`；对 `\b(122|134|108|111|103)\b` 在 demos/node/demo_animation.js 与 demo_animation_baseline.cjs 两个文件的 grep **零命中** |
| T-5-22 / 45 审计组 4 同源闸门 | `! grep -qE 'DEMO_BASELINE_(PAGES|EFFECTS) = [0-9]+' tests/animation-phase05-audit.test.cjs`；`node -e "…SCENARIO_PAGE_COUNT / SCENARIO_EFFECT_COUNT / DEMO_BASELINE_EFFECTS 三者缺一即失败"` | 两条均 PASS（`PASS no hardcoded baseline constants`、`OK group 4 builds the stdout expectation from the shared baseline`） |
| T-5-23 / 31 / 35 引擎与注册表零改动 | `git diff --stat 8e4e2e84~1..c70a95a0 -- src/animations/`；`git diff --stat 292b5661~1..0ead2443 -- src/animations/engine.ts src/animations/registry.ts`；`git diff --stat f59c2d7f~1..8d6906d9 -- src/animations/` | 三条**均为空**（05-09..05-13 区间内 `src/animations/` 的唯一改动是 validate.ts 的 1 行注释，见 T-5-26） |
| T-5-26 规则表与返回值键集合未改 | `git diff --stat 8e4e2e84~1..c70a95a0 -- src/animations/validate.ts` | 退出码 0；`1 insertion(+), 1 deletion(-)`，且唯一改动是 R7 的 JSDoc 注释一行；`VALIDATION_RULES`（:164）与 `evaluateR2()`（:664）未动 |
| T-5-25 两道环境门控已彻底退役 | grep `ANIMATION_VALIDATION_PHASE05` / `ANIMATION_VALIDATION_CORPUS`（`tests/`、`scripts/` 全目录） | **零命中**（仅 .planning 文档与历史归档里作为脉络记录保留） |
| T-5-27 COM 门控语义未被摘门控波及 | `git diff --name-only 90610812~1..0e3725e4` | 05-10 区间只含 6 个文件，**不含** `tests/com-animation.test.cjs` 与 `scripts/com-verify.ps1`；两者的 `PPTX_TEST_COM_RUN` / `PPTX_TEST_COM_REQUIRED` 分支仍在（com-animation.test.cjs:561-575） |
| T-5-33 / 44 族判定读产物 XML | grep `Get-FamilyFromEffectType` / EffectType 区间比较 / `ZipFile|OpenRead`（scripts/com-verify.ps1） | 数值区间启发式**零命中**；`ZipFile`（:98）、`Get-PptxSlideTimingClasses()`（:94）、`Get-FamilyFromPresetClass()`（:54）、`family-count-mismatch`（:231）齐备；Node 侧 jszip 只用于导出 XML dump 与统计 triggerType（com-animation.test.cjs:360、:388），不参与族判定 |
| T-5-34 期望清单是生成物而非手写快照 | `node tests/fixtures/com/generate-fixture.cjs --update <tmp>` 后与仓内 `tests/fixtures/com/expected.json` 逐字节比对 | 退出码 0；两者**逐字节相同**（`OK expected.json byte-identical to generator output`） |
| T-5-32 eslint 存量债计数未变 | `node node_modules/eslint/bin/eslint.js src/animations/registry.ts src/gen-xml.ts src/slide.ts` | `✖ 58 problems (17 errors, 41 warnings)` —— 与 05-11 记录完全一致（05-11 新增代码零新增 error）；两条 eslint 债仍为 open（范围外 + 架构级决定） |
| T-5-38 活文档无作废基线当事实 | 05-13 的两条 grep 闸门（168 与 122/134） | 均 PASS：`OK no stale 168 asserted as current fact in the four live planning docs`、`OK no stale 122/134 asserted as current fact` |
| T-5-39 人工 UAT 登记完整 | 05-VALIDATION.md 结构闸门 | PASS：`OK 6 manual UAT rows, each with >=3 numbered steps`；签核栏仍为 `Approval:** pending` |
| T-5-40 / 42 历史与代码零改动 | `git diff --stat <05-13 区间> -- .planning/archive/` 与 `-- 05-0[1-8]-PLAN.md / 05-0[1-8]-SUMMARY.md`；`git diff --name-only <05-13 区间>` 过滤 `^\.planning/` | 三条**均为空**（历史归档与首轮计划 / 总结零改动；05-13 只动 .planning/** 下的文档） |
| T-5-05 夹具库存 | 全量扫描 `tests/fixtures/real-samples/` | **84 份**（42 整页 + 42 片段），scanComplete=true / matchedTotal=84；注：本机源目录 `E:/test/ppt/analysis/extracted/ppt/slides` 已不存在 ⇒ 拷贝脚本按设计非零退出（源缺失即 exit 1），仓内夹具仍被回归套件逐份读取并全绿 |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter
- [x] 05-09..05-13 五个计划新增的 T-5-22..T-5-45 共 24 条已逐条对照实际代码 + 实跑取证后入表
- [x] T-5-SC 是同一条保留的范围行，五份计划各带一份但**只登记一次**
- [x] 前两轮全部 21 行的行号锚点已按现行代码刷新（validate.ts / gen-xml.ts / pptxgen.ts / com-verify.ps1 与各测试文件在 05-09..05-13 区间内均已变动）
- [x] T-5-17 的判据内容在 2026-11-30 被 Phase 3 修订过，已按现行代码重新取证并更新证据（结论不变）

**Approval:** verified 2026-12-03（三轮共 45 条威胁，全部 closed，`threats_open = 0`）

## Security Audit 2026-12-03

| Metric | Count |
|---|---|
| Threats found | 45 |
| Closed | 45 |
| Open | 0 |
