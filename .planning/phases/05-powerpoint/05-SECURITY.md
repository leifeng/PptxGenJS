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
| 校验器 → 写盘闸门 | `src/gen-xml.ts` 在生成 slide XML 前取校验结论 | ok / skipped / skipReason / rules / effects |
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
| 被测 pptx → PowerPoint | 只读打开（ReadOnly=true），打开前后比对长度与 mtime | 二进制文件 |
| 生成器 → 临时目录 → 仓库 | `tests/fixtures/com/generate-fixture.cjs` 生成 deck 与期望清单 | deck 二进制、期望清单 JSON |
| 模板样本 → 派生脚本 → 生成物 | `scripts/derive-templates.cjs` → `scripts/gen-animation-templates.cjs` → `src/animations/*.ts` | 模板正文 |
| demo 生成脚本 → 产物与断言 | `demos/node/demo_animation.js` 生成 deck 并断言基线 | 页数 / 效果数 |
| 文档回写 → 下游阶段的引用 | 05-06 把实测口径写回 03/04 文档 | 标记字符串与基线数字 |

---

## Threat Register

| Threat ID | Category | Component | Severity | Disposition | Mitigation | Status |
|-----------|----------|-----------|----------|-------------|------------|--------|
| T-5-01 | Tampering | `src/animations/validate.ts`（外来 slide XML 输入） | high | mitigate | 自写单趟线性扫描器：全文件仅一处 import（`./registry`，validate.ts:51），无 fs/net/http、无第三方 XML 库、无 I/O；遇 `<!` 开头（DTD / 实体声明）直接判「无法解析」（validate.ts:359），畸形输入落成 R1 的 fail 违规项并返回 `ok=false`（validate.ts:1039、:1052-1063），全程零 `throw`、零 try/catch | closed |
| T-5-02 | Tampering | violation.message 回显（XML 注入面） | high | mitigate | 外来属性值统一转义：`escapeForMessage()` 替换 `&` `<` `>`（validate.ts:475），已用于 id(:616)、grpId(:700,:716)、spid(:757,:772)、nodeType(:810,:832)、presetClass(:891)、presetID(:893) 与片段(:1052)；标签名另有 `/^[A-Za-z_][A-Za-z0-9_.:-]*/` 白名单（validate.ts:391），校验器只读不写、不改写任何 XML | closed |
| T-5-SC | Tampering | npm/pip/cargo 安装 | low | accept | 本阶段零新增运行时依赖：阶段内唯一 package.json 提交 6e4257e8 只增 2 行 npm script，dependencies 仍为 @types/node / https / image-size / jszip（无第三方 XML 库）。见 AR-05-01 | closed |
| T-5-03 | Tampering | 写盘闸门的开关（`pptx.options.validateAnimations`） | high | mitigate | 默认开启：`src/pptxgen.ts:325` `options = { validateAnimations: true }`、`:764` `animationValidationEnabled: () => this.options.validateAnimations !== false`；关闭是唯一显式途径，关闭时报告带 `skipped=true` 与 `skipReason`「动画静态校验已跳过：第 N 页（… = false）」（gen-xml.ts:2222-2239）并推入跳过告警，调用方无法把「没校验」误读成「校验通过」；断言见 tests/animation-validation.test.cjs:453-457 | closed |
| T-5-04 | Tampering | 闸门误判（放行坏 deck / 误杀好 deck） | medium | mitigate | 双向兜底：42 页真实语料 + 42 片段逐页自检全绿（tests/animation-validation.test.cjs:521-565，本轮 782 项检查 0 失败）；真实 PowerPoint 回读交叉比对（`npm run test:com` → 206 条断言 0 失败，含坏页负例被 PowerPoint 拒绝）；误杀表现为写盘前 `ok=false` 并抛 `ERROR: write() error: `（gen-xml.ts:2303-2306，断言见 animation-validation.test.cjs:421-422、:515） | closed |
| T-5-05 | Information Disclosure | `tests/fixtures/real-samples/` 入库内容 | medium | mitigate | `scripts/copy-real-samples.cjs` 只拷既定目录里匹配 `^slide[0-9]+\.xml$` / `^fragment[0-9]+\.xml$` 的文件，份数非 42 即非零退出（:43-50），不夹带同目录其它文件；逐份 `copyFileSync` 后做 `Buffer.equals` 自校验并逐份打印来源与字节（:59-72），合计字节不符或 mismatch 即退出 1（:87-95）；本轮复跑：84 份、source bytes = dest bytes = 468475、byte mismatches = 0、`OK: 84 fixtures byte-identical to source` | closed |
| T-5-06 | Denial of Service | 校验器扫描真实语料的耗时 | low | accept | 扫描器为单趟线性 while 循环 + `indexOf`（validate.ts:330-414），无递归、无正则回溯陷阱；84 份夹具（合计约 0.37 MB）在回归套件中全量跑完无超时。接受该开销，见 AR-05-02 | closed |
| T-5-07 | Denial of Service | COM 对象生命周期与挂死（`scripts/com-verify.ps1` / `tests/com-animation.test.cjs`） | high | mitigate | `scripts/com-verify.ps1:99` `$app.DisplayAlerts = 1`（ppAlertsNone）、`:109` `Presentations.Open(..., $true, $false, $false)`（ReadOnly=true / WithWindow=false）、`:169-185` finally 里 `Close()` + `Quit()` + `ReleaseComObject()` ×2；不调用 `SlideShowSettings.Run`（不做放映）；Node 侧 `spawnSync` 带 timeout（夹具 120 s / 全量 600 s），超时后 `taskkill /F /IM POWERPNT.EXE`（com-animation.test.cjs:127-134）。本轮实测退出码 0，且「运行结束后没有残留的 POWERPNT.EXE（基线 0）」 | closed |
| T-5-08 | Elevation of Privilege | PowerShell 参数传入（命令注入面） | high | mitigate | Node 侧一律 `spawnSync` 参数数组 `['-NoProfile','-ExecutionPolicy','Bypass','-File', PS1_PATH, '-PptxPath', deckPath]`（com-animation.test.cjs:187-191），从不拼 shell 字符串（脚本注释 :180）；`scripts/com-verify.ps1` 全 206 行无 `Invoke-Expression`，外部输入只作 `param()` 形参；`-ExecutionPolicy Bypass` 只作用于这一次子进程 | closed |
| T-5-09 | Information Disclosure | 临时文件（夹具 deck / 中间 JSON / 取证 dump） | medium | mitigate | 一律放 `os.tmpdir()` 下 `mkdtempSync` 随机名子目录（com-animation.test.cjs:485），finally 里 `rmSync({recursive:true, force:true})` 删除（:486-492，:495 断言目录已删）；不写用户目录、不写仓内，dump 只含动画页 XML。本轮实测「临时目录已删除（无残留）」 | closed |
| T-5-10 | Tampering | 被测 pptx 被 PowerPoint 改写 | medium | mitigate | `scripts/com-verify.ps1:109` 以 `ReadOnly=$true` 打开；`:146-148` 打开前后比对文件长度与 `LastWriteTimeUtc`，变化即写入 errors 的 `file-rewritten` 并让比对失败（产物有伤不得当作通过）。本轮实测「PowerPoint 没有改写被测文件（errors 里无 file-rewritten）」 | closed |
| T-5-12 | Repudiation | 文档回写与硬规则改写（一次性、不可逆） | medium | mitigate | 回写提交 `cf0eff58` 的 numstat 显示 03/04 四份文档均为纯新增（+36/-0、+44/-0、+26/-0、+25/-0），历史决策行零删除；PROJECT.md 只改被实测推翻的 grpId 硬规则两处（:152、:190，见 `git show cf0eff58`），其余口径未动；05-06-PLAN.md:214 的 node 断言本轮复跑输出 `closeout docs OK`、退出码 0（照抄会失败：该计划里的断言把路径写成 `.planning/plases/03-xml/03-CONTEXT.md`，`plases` 少了 `h`，直接跑会 ENOENT；把路径纠正为 `.planning/phases/...` 后即通过——属计划文本笔误，回写事实本身由 `git show --numstat cf0eff58` 独立佐证） | closed |
| T-5-13 | Tampering | demo 产物与断言数字 | low | mitigate | 基线数字写在脚本里而不是散落在文档里：`demos/node/demo_animation.js:400` `validation.pages.length === 122`、`:401` `effectTotal === 134`，不满足即打印 `DEMO-BASELINE-FAIL` 并非零退出（:403-412）；生成物 `demos/node/PptxGenJS_Animation_Demo.pptx` 不在版本控制内（git status 为 `??`） | closed |
| T-5-14 | Tampering | 模板生成链路的完整性（`scripts/derive-templates.cjs` → `src/animations/*.ts`） | high | mitigate | 唯一真相源在 `scripts/`：`derive-templates.cjs`（同族模板确定性改写）+ `handwritten-templates.cjs`（手写模板原始形态），由 `scripts/gen-animation-templates.cjs` 生成 `src/animations/*.ts`（:616），生成文件头写明「由 scripts/gen-animation-templates.cjs 自动生成，请勿手改」（:469）；强制闸门 `npm run gen:animations:check` 做逐字节幂等比对，本轮实测 `OK: 4 generated file(s) match the committed sources`，人手改生成物会被立刻判出 | closed |
| T-5-15 | Repudiation | 模板改动后 COM 基线漂移 | medium | mitigate | 基线（122 页 / 134 效果 / triggerType 1:123、2:11、3:0）在模板改动前由 05-04 测得；改动后由 05-06 用 `npm run test:com` 复测同一基线，两次数字不一致即判失败。本轮实测：`总页数: got 122 expected 122`、`总效果数: got 134 expected 134`、`triggerType 分布: got {click:123, with:11, after:0} expected 同值` | closed |
| T-5-16 | Tampering | 库内模板本体被手改以绕过生成链路（`src/animations/*.ts` 生成物） | high | mitigate | 唯一真相源在 `scripts/`：`scripts/gen-animation-templates.cjs` 生成 `src/animations/*.ts`（:616），生成文件头写明「由 scripts/gen-animation-templates.cjs 自动生成，请勿手改」（:469）；强制闸门 `npm run gen:animations:check` 走 `checkAll()`（:695-713）逐字节比对，不一致即抛 `ERROR: <file> differs from the generator output at line N`（:705-707），`--check` 分支只读不写（:743-746，生成只发生在 :755），人手改生成物会被立刻判出。本轮实跑退出码 0、`OK: 4 generated file(s) match the committed sources: src/animations/emphasis.ts, entrance.ts, exit.ts, path.ts`；05-07 的修复提交 0fca4622 只动 `scripts/` 与再生成的 `src/animations/*.ts`，无手工编辑生成物 | closed |
| T-5-17 | Repudiation | 为让库级断言变绿而放宽 R2 判据（`src/animations/validate.ts` 的 `evaluateR2()`） | high | mitigate | R2 规则语义与文案不动：`git diff 34eb2602..ae8cdf6f -- src/animations/validate.ts` 为空（05-07 未碰该文件），`git diff 4d4c4f0b..HEAD -- src/animations/validate.ts` 只新增 `errors` 字段，R2 定义（validate.ts:162-164）与 `evaluateR2()`（:643）未动；判据未松由双向证明：真库 168 条模板逐条过默认写盘闸门零错误（回归断言「真库：每条模板逐条过默认开启的写盘闸门 ⇒ 无错误」），注入式反例「摘掉 grpId 占位符」报 `E-GATE-FAIL` / R2×1、「占位符换成对不上的固定 grpId」报 `E-GATE-FAIL` / R2×2，且注入只改内存副本（仓内 `src/animations/emphasis.ts` 没被动过）。本轮 `node tests/animation-regression.test.cjs` 退出码 0、`ALL ANIMATION REGRESSION TESTS PASS (58 checks)` | closed |
| T-5-18 | Tampering | 输出形态改动使真实 PowerPoint 读回基线漂移（`npm run test:com`） | medium | mitigate | 形态变了必须跑真机复测，基线 122 页 / 134 效果 / triggerType 1:123、2:11、3:0 任一数字漂移即判失败；COM 不可用时显式标注 SKIPPED 不得伪装通过（tests/com-animation.test.cjs:23 头部约定、:472 `SKIPPED: PowerPoint COM 不可用（本机未安装 Office）`，设 `PPTX_TEST_COM_REQUIRED=1` 时改为失败）。本轮实跑退出码 0、`com-animation：206 条断言，0 条失败`，基线复核 `总页数 122 / 总效果数 134 / triggerType {click:123, with:11, after:0}`，并含「PowerPoint 没有改写被测文件」「临时目录已删除（无残留）」「没有残留的 POWERPNT.EXE（基线 0）」 | closed |
| T-5-19 | Tampering | 为「写盘不再抛错」而静默吞掉闸门违规（`src/gen-xml.ts` / `src/pptxgen.ts`） | high | mitigate | 闸门判 fail 时仍必须抛 `ERROR: write() error: …` 并列出全部违规项：`makeXmlSlide()` 在 `!report.ok` 时抛 `buildAnimationValidationError()`（gen-xml.ts:2303-2306），错误体逐条列出所有 fail 规则的违规项（:2266-2281，不截断）；渲染异常同样走 `ERROR: write() error: 第 N 页动画时序渲染失败：…`（:2298-2300）。公开入口只把引擎 / 配置异常转成报告条目（gen-xml.ts:2327-2330 的 `buildRenderFailureReport()`、pptxgen.ts:812-832 的逐页兜底），规则 fail 仍进 `failedRules`（pptxgen.ts:838-842）并使 `ok=false`（:844），没有放过任何一条规则 fail。断言见 animation-validation.test.cjs:421-422、:515、:835、:856（本轮 782 项检查 0 失败） | closed |
| T-5-20 | Repudiation | 关闸门时的「已跳过」被读成「全部通过」（`src/pptxgen.ts` 册级汇总） | medium | mitigate | 册级汇总必须带 `skipped: true` + `skipReason` 且文本含「已跳过」：`validateAnimations()` 统计跳过页数并在全部页都跳过时置 `skipped=true`（pptxgen.ts:845-846），`skipReason` 文案为「动画静态校验已跳过：共 N 页（pptx.options.validateAnimations = false）」（:847-851），三态汇总分别给出「已跳过 / 未执行任何规则」与「（其中 K 页已跳过校验）」（:852-861）；页级同源语义见 gen-xml.ts:2222-2239。回归用例双向断言（animation-validation.test.cjs:864-898：关闸门 `skipped=true`、含「已跳过」、逐页也标跳过；开闸门 `skipped=false`、`skipReason=null`、汇总不含跳过标记；:907-915 无 `<p:timing>` 的页同样标已跳过），本轮该文件 782 项检查 0 失败 | closed |
| T-5-21 | Tampering | 公开类型双写漂移导致声明与实现不一致（`src/core-interfaces.ts` ↔ `types/index.d.ts`） | medium | mitigate | 两份声明必须逐字一致：回归用例对公开类型做整块抽取 + 归一化比对，漂移即失败（tests/animation-phase05-audit.test.cjs 组 5：类型清单 :401-408、整块抽取与比对 :420-437、断言「6 个公开类型两侧字段级逐字一致」:438，另含 `types/index.d.ts` 独立类型检查 :476-513 与既有 `addAnimation` 声明保留 :467-469）。本轮 `node tests/animation-phase05-audit.test.cjs` 退出码 0、`合计 52 项检查，失败 0 项`；05-08-PLAN.md:235 的整块比对命令复跑输出 `AnimationValidationReport len=501/501, PresentationAnimationValidationReport len=535/535, AnimationValidationViolation len=102/102, OK dual-write 3 interfaces match`。已知偏差（不判 open）：严格逐字节比较只差缩进（`types/index.d.ts` 在 namespace 内缩进 4 空格、`src/core-interfaces.ts` 缩进 2 空格），字段清单与注释逐行一致，两处比较都按空白归一化 | closed |

*Status: open · closed · open — below high threshold (non-blocking)*
*Severity: critical > high > medium > low — only open threats at or above workflow.security_block_on count toward threats_open*
*Disposition: mitigate (implementation required) · accept (documented risk) · transfer (third-party)*

*本表共 21 行：20 条实质威胁（T-5-01..T-5-10、T-5-12..T-5-21）+ 1 条范围行（T-5-SC，依赖安装面）。*
*增量说明：T-5-16..T-5-21 六行由缺口关闭计划引入——05-07-PLAN.md:242-244（T-5-16 / T-5-17 / T-5-18）与 05-08-PLAN.md:258-260（T-5-19 / T-5-20 / T-5-21）；首轮登记（2026-11-20，15 行）未覆盖这六条，本轮（二轮复核）逐条对照实际代码取证后入表。*
*编号空档说明：T-5-11 在本阶段未被使用——05-01..05-08 八份计划（含缺口关闭计划 05-07 / 05-08）的 STRIDE 表里都不存在这一行（本轮再次全仓检索 `T-5-11`，仍是零命中），因此登记表里也没有该条目；这是编号空档，不是遗漏的威胁。*
*核验口径：`workflow.security_asvs_level` 与 `workflow.security_block_on` 均未配置，取默认值 asvs_level=1 / block_on=high。每条结论都基于「实际代码 + 实际运行」证据，不依据计划文本自证。*
*T-5-05 的「逐份记录来源与字节长度」落在拷贝脚本的逐份日志（copy-real-samples.cjs:71，形如 `fragment41.xml <= fragment41.xml (2714 bytes)`）与 05-03-SUMMARY.md 的合计 468475 字节；仓内未单独落一份逐份清单文件。*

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

---

## 核验方法与实跑记录

本轮（2026-11-20 二轮复核：补验 05-07 / 05-08 缺口关闭计划新增的 T-5-16..T-5-21，并复看写盘闸门与 COM harness 在这两轮改动后是否仍成立）除逐条读码取证外，还实际跑了下面这些检查（命令与结果均取自本机实跑）：

| 覆盖面 | 命令 | 结果 |
|--------|------|------|
| T-5-14 模板生成幂等 | `npm run gen:animations:check` | 退出码 0；`OK: 4 generated file(s) match the committed sources: src/animations/emphasis.ts, entrance.ts, exit.ts, path.ts` |
| T-5-01/02/04/05/06 静态校验回归 | `node tests/animation-validation.test.cjs` | 退出码 0；`合计 782 项检查，失败 0 项`（二轮复跑，首轮为 745 项），含「注入用例结束后夹具仍是 42 + 42 份」 |
| T-5-07/09/10/15 PowerPoint COM 实测 | `npm run test:com` | 退出码 0；`com-animation：206 条断言，0 条失败`；含「PowerPoint 没有改写被测文件」「临时目录已删除（无残留）」「没有残留的 POWERPNT.EXE（基线 0）」「总页数 122 / 总效果数 134 / triggerType {click:123, with:11, after:0}」；本机 Office 存在（`C:/Program Files/Microsoft Office/Office15/POWERPNT.EXE`），本轮未走 SKIPPED 分支；Office 缺失时按 tests/com-animation.test.cjs:23 / :472 打印 `SKIPPED` 并退出 0（`PPTX_TEST_COM_REQUIRED=1` 时改为失败），不得伪装通过 |
| 全量回归 | `node tests/run-all.cjs` | 退出码 0；`17 files / 0 failed` |
| 类型检查 | `npx tsc --noEmit -p tsconfig.json` | 退出码 0，无诊断输出 |
| T-5-05 语料拷贝自校验 | `REAL_SAMPLES_DEST=<tmp> node scripts/copy-real-samples.cjs`（源目录用脚本默认的仓外真实语料目录） | 退出码 0；`slides copied: 42`、`fragments copied: 42`、`source bytes: 468475`、`dest bytes: 468475`、`byte mismatches: 0`、`OK: 84 fixtures byte-identical to source` |
| 期望清单是生成物而非手写快照 | `node tests/fixtures/com/generate-fixture.cjs --update <tmp>/expected.json` 后与仓内 `tests/fixtures/com/expected.json` 比对 | 退出码 0；两者逐字节相同（文件头 `generatedBy: tests/fixtures/com/generate-fixture.cjs`），说明仓内期望清单由生成器产出、不是人工快照 |
| T-5-12 文档回写标记核对 | 复跑 05-06-PLAN.md:214 的 node 断言（脚本从计划里抽出后写在仓外，执行后删除） | 退出码 0；输出 `closeout docs OK`。注意：该断言文本里路径写成 `.planning/plases/03-xml/03-CONTEXT.md`（`plases` 少 `h`），照抄会 ENOENT 失败；本轮纠正为 `.planning/phases/...` 后复跑通过，属计划文本笔误，不是回写缺失 |
| T-5-12 回写只增不删 | `git show --numstat cf0eff58` | 03/04 四份文档纯新增（+36/-0、+44/-0、+26/-0、+25/-0）；PROJECT.md 仅 2 行改动（grpId 规则 :152 / :190） |
| T-5-SC 依赖面 | `git log --oneline -- package.json`（阶段内范围） | 唯一提交 6e4257e8 只增 2 行 npm script，`dependencies` 无新增 |
| T-5-17 R2 判据未被放宽 | `git diff 34eb2602..ae8cdf6f -- src/animations/validate.ts`；`git diff 4d4c4f0b..HEAD -- src/animations/validate.ts`；`node tests/animation-regression.test.cjs` | 05-07 区间该文件 diff 为空；到 HEAD 的 diff 只新增 `errors` 字段（R2 定义 :162-164、`evaluateR2()` :643 未动）；回归退出码 0，`ALL ANIMATION REGRESSION TESTS PASS (58 checks)`，含「真库：每条模板逐条过默认开启的写盘闸门 ⇒ 无错误」与两条注入式反例（`E-GATE-FAIL` / R2×1、R2×2），注入只改内存副本 |
| T-5-19 闸门仍抛错并列出全部违规项 | `node tests/animation-validation.test.cjs`（写盘前缀断言 :421-422、:515、:835、:856）+ 读码 gen-xml.ts:2303-2306 / :2266-2281 | 退出码 0（782 项检查 0 失败）；闸门 `!report.ok` 即抛 `ERROR: write() error: 第 N 页动画静态校验失败（K 项）` 并逐条列出违规项；公开入口只把引擎 / 配置异常转成报告条目（gen-xml.ts:2327-2330、pptxgen.ts:812-832），规则 fail 仍进 `failedRules`（pptxgen.ts:838-842） |
| T-5-20 「已跳过」语义双向断言 | `node tests/animation-validation.test.cjs`（:864-898、:907-915） | 退出码 0；关闸门时 `skipped=true`、`skipReason` 含「已跳过」、汇总含「已跳过」；开闸门时 `skipped=false`、`skipReason=null`、汇总不含跳过标记；无 `<p:timing>` 的页同样标已跳过 |
| T-5-21 公开类型双写比对 | `node tests/animation-phase05-audit.test.cjs`；05-08-PLAN.md:235 的整块比对命令 | 退出码 0，`合计 52 项检查，失败 0 项`；整块比对输出 `AnimationValidationReport len=501/501, PresentationAnimationValidationReport len=535/535, AnimationValidationViolation len=102/102, OK dual-write 3 interfaces match`；严格逐字节比较只差缩进（`types/index.d.ts` 4 空格 vs `src/core-interfaces.ts` 2 空格），字段与注释逐行一致，两处比较均按空白归一化 |

---

## Sign-Off

- [x] All threats have a disposition (mitigate / accept / transfer)
- [x] Accepted risks documented in Accepted Risks Log
- [x] `threats_open: 0` confirmed
- [x] `status: verified` set in frontmatter
- [x] 05-07 / 05-08 缺口关闭计划新增的 T-5-16..T-5-21 六条已逐条对照实际代码取证并入表
- [x] 05-07 / 05-08 改动后复看写盘闸门（`src/gen-xml.ts`）与 COM harness（`scripts/com-verify.ps1`），此前判定的 15 条仍然成立

**Approval:** verified 2026-11-20（两轮共 21 条威胁，全部 closed，`threats_open = 0`）

## Security Audit 2026-11-20

| Metric | Count |
|---|---|
| Threats found | 21 |
| Closed | 21 |
| Open | 0 |
