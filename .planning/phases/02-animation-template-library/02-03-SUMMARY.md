---
phase: 02-animation-template-library
plan: "03"
subsystem: animations
tags: [animations, wps-corpus, gates, check-mode, write-self-proof, key-conflicts, error-grammar, tpl-01, tpl-02, tpl-03]

requires:
  - phase: 02-animation-template-library/02-01
    provides: scripts/assert-animation-templates.cjs 的 assertAllTemplates() 与 probeLibrary()（--all CLI + 四组聚合探针），本计划在 --check 编排里直接调用它实现一闸门双判
  - phase: 01-custom-id-support
    provides: v1.0 交付的字符串自定义 ID —— 模板占位符回填的前提（本计划只动 scripts/ 下的闸门脚本，不触碰运行时）
provides:
  - scripts/gen-animation-templates.cjs 的 --check 三步编排：5 个生成文件逐字节比对 → 103 次 assertTemplate（连跑两次且结论必须一致）→ 写盘自证
  - scripts/gen-animation-templates.cjs 的键冲突收集式报告：一次报出全部冲突，只回显键名、两个页码与首个差异行号
  - scripts/gen-animation-templates.cjs 与 scripts/compare-wps-corpus.cjs 的统一错误文法 ERROR: <来源>() error: <原因>
  - scripts/compare-wps-corpus.cjs 的共享键显式断言：104 页与 103 键的差额恰为第 64/65 页共用 emphasis_grow_shrink_grow_vertical 一处
affects: [02-04, phase-3-concatenation-engine, phase-4-slide-api, phase-5-com-verification]

actuals:
  tokens: 9627
  tasks: 3
  commits: 3

plan_head_before: d3951a305d273f2c163a0e5f05b82f50efcb318c
plan_head_after: 2ed6cc680306b4d3e9e780a0881fb4af42873646

tech-stack:
  added: []
  patterns:
    - "--check 三步编排：逐字节比对 → 103 次断言 → 写盘自证；三段 OK 文本与行序由计划唯一确定，后续计划只能在其后追加"
    - "写盘自证用 mtime 与 size 双快照 + 生成物批次一致性 + 生成物相对语料的新鲜度，三判据共用同一条错误文案"
    - "错误文法统一为 ERROR: <来源>() error: <原因>；同类问题一次报全（收集式），冲突类文案只回显键名与页码不回显正文"
    - "与只读语料相关的基数常量集中在脚本顶部，改错即变红"

key-files:
  created:
    - .planning/phases/02-animation-template-library/02-03-SUMMARY.md
  modified:
    - scripts/gen-animation-templates.cjs
    - scripts/compare-wps-corpus.cjs

key-decisions:
  - "--check 的成功路径只打印三段固定 OK 文本；写盘自证的成功行只在自证通过后打印，失败路径只报错误前缀行，两者不可能同时出现"
  - "写盘自证不只做运行内前后快照：批次一致性与新鲜度两判用来抓「运行前生成物就被改旧」的伪装，阈值统一为 2000 ms"
  - "键冲突只记键名、两个页码与首个差异行号，不回显模板正文（威胁 T-02-39）"
  - "冲突判定复用既有的 firstDifferingLine()，不另写第二套正文比对逻辑，避免两套口径漂移"
  - "共享键期望值集中在比较器脚本顶部常量（个数 / 键名 / 页码集合），不散落在条件表达式里"
  - "两侧前缀各自一个常量：ERROR: gen-animation-templates.cjs() error: 与 ERROR: compare-wps-corpus.cjs() error:，句式相同、来源不同"
  - "导出面赋值必须先于 CLI 块：断言 harness 的 loadGenerator() 会在一次 CLI 运行内部回 require 本文件"

patterns-established:
  - "反向验证是交付物的一部分：每条契约都要做过一次改错即变红并按字节还原，git status 无残留才算数"
  - "闸门命令一律串行执行，不与生成过程并发；--check 自身还要在编排内部证明自己没有写盘"

requirements-completed: [TPL-01, TPL-02, TPL-03]

coverage:
  - id: D1
    description: "--check 一次运行同时完成 5 个生成文件的逐字节比对与 103 次 assertTemplate，并打印三行 OK 与 5 个文件名"
    requirement: TPL-03
    verification:
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check"
        status: pass
    human_judgment: false
  - id: D2
    description: "写盘自证：5 个生成物与 104 个语料文件在编排前后的 mtime 与 size 完全一致"
    requirement: TPL-01
    verification:
      - kind: integration
        ref: "node scripts/gen-animation-templates.cjs --check（第三行 OK: --check wrote nothing (mtime/size unchanged)）"
        status: pass
    human_judgment: false
  - id: D3
    description: "键冲突一次报出全部冲突，文案带统一前缀且不回显模板正文"
    requirement: TPL-02
    verification:
      - kind: other
        ref: "语料目录之外合成两页同键不同正文 → 一次列出 2 条冲突"
        status: pass
    human_judgment: false
  - id: D4
    description: "生成器与比较器的全部错误站点统一到 ERROR: <来源>() error: 前缀，退出码 1"
    requirement: TPL-03
    verification:
      - kind: other
        ref: "grep ERROR: 两个脚本 → 只剩前缀常量与其使用点"
        status: pass
    human_judgment: false
  - id: D5
    description: "104 页与 103 键的差额恰为一处：第 64/65 页共用 emphasis_grow_shrink_grow_vertical"
    requirement: TPL-02
    verification:
      - kind: integration
        ref: "node scripts/compare-wps-corpus.cjs --check"
        status: pass
    human_judgment: false
  - id: D6
    description: "页级 emph = 23 与模板级 emph = 22 两个基准并存且未被混淆"
    requirement: TPL-02
    verification:
      - kind: other
        ref: "统计行 classes 段的 emph 为 23，templates 段的 emph 为 22"
        status: pass
    human_judgment: false

# Metrics
duration: 55 min
completed: 2026-11-25
status: complete
---
# Phase 02 Plan 03: 动画模板库闸门收敛与统一错误文法 Summary

**把「语料 → 生成物」这条唯一权威链收敛到一条命令里判定：`node scripts/gen-animation-templates.cjs --check` 一次运行同时完成 5 个生成文件的逐字节比对、103 次模板断言与写盘自证；生成器与比较器的全部错误站点统一到 `ERROR: <来源>() error:` 文法；生成器对同一键的正文冲突改为一次报出全部。**

## Performance

- **Duration:** 约 55 min（会话自 2026-11-25T11:02+08:00 起；三个生产提交落在 11:32:43 / 11:49:06 / 11:51:06 +0800，含本 SUMMARY 落盘与提交）
- **Started:** 2026-11-25T11:02+08:00（首个根路径守卫检查）
- **Completed:** 2026-11-25 03:55+08:00（本 SUMMARY 落盘时刻）
- **Tasks:** 3
- **Files modified:** 2（scripts/ 下两个闸门脚本）+ 本 SUMMARY 新建
- **Tokens 估算:** 生产改动 21367 字符 ÷ 4 ≈ 5342，加本 SUMMARY 文档字符数 ÷ 4，合计约 9627（估算值；本环境无精确 token 计数器）

## Accomplishments

- 生成器的 --check 变成三步编排：① 5 个生成文件逐字节比对 → ② 103 次模板断言（assertAllTemplates 连跑两次且两次结论必须一致）→ ③ 写盘自证（5 个生成物 + 104 个语料文件的 mtime/size 前后快照、生成物批次一致性、生成物相对语料的新鲜度）。三段 OK 文本与行序由计划唯一确定，02-04 只能在其后追加。
- 键冲突改为收集式：遍历结束后一次性报出全部冲突，文案只回显键名、两个页码与首个差异行号，不回显模板正文 —— 一个冲突不再掩盖后续冲突。
- 生成器与比较器的全部错误站点统一到 ERROR: gen-animation-templates.cjs() error: 与 ERROR: compare-wps-corpus.cjs() error: 两个前缀，失败一律退出码 1。
- 比较器新增共享键显式断言：104 页与 103 键的差额必须恰好来自一个共享键，该键必须是 emphasis_grow_shrink_grow_vertical，共享页码必须恰为 64 与 65；否则压进 problems[] 报 corpus key sharing drifted。
- 三条反向验证全部实测为红并按字节还原：mtime 改旧 → --check 退出 1 且不打印自证成功行；语料目录之外造两页同键不同正文 → 一次列出全部冲突；共享键期望改成 2 个 → 比较器退出 1 并报 corpus key sharing drifted。

## Task Commits

Each task was committed atomically:

1. **Task 1: --check 三步编排与写盘自证** — scripts/gen-animation-templates.cjs（+165/-15） - `3a4017bc` (feat)
2. **Task 2: 键冲突收集式报告与生成器统一错误前缀** — scripts/gen-animation-templates.cjs（+65/-22） - `bbdf5dea` (feat)
3. **Task 3: 比较器统一错误前缀与共享键断言** — scripts/compare-wps-corpus.cjs（+37/-3） - `2ed6cc68` (feat)

**Plan metadata:** 本 SUMMARY 由 `docs(02-03): 记录计划 02-03 的执行摘要` 提交；该提交无法在自身内容里自引用，其 SHA 由最终汇报给出。

- `plan_head_before` = `d3951a305d273f2c163a0e5f05b82f50efcb318c`（docs(phase-02): update tracking after wave 1）
- `plan_head_after` = `2ed6cc680306b4d3e9e780a0881fb4af42873646`（任务 3 提交）
- 本计划生产提交数 = 3（SUMMARY 自身的 docs 提交另计）

## 任务明细与实测证据

### Task 1 — --check 三步编排与写盘自证（scripts/gen-animation-templates.cjs）

- 建了什么：
  - 新增 runCheck()：第一步调用既有 checkAll() 做 5 个生成文件的逐字节比对，打印 `OK: 5 generated file(s) match the committed sources:` 与 5 个文件名；第二步从 scripts/assert-animation-templates.cjs 引入 assertAllTemplates()，对 103 条模板连跑两次，用 JSON.stringify 比对两次结论，不一致即抛错，并交叉核对 LIBRARY_COUNTS 与 EXPECTED_LIBRARY_TOTAL；第三步做写盘自证，自证通过才打印成功行。
  - 写盘自证 assertNothingWritten()：对 5 个生成物与 104 个语料 slideNNN XML 在编排前后各做一次 mtime + size 快照并逐项比对；再对 5 个生成物做批次一致性判断（mtime 最大最小差不超过 2000 ms）与新鲜度判断（生成物不得比最新语料文件旧超过 2000 ms）。任一失败统一抛 `ERROR: gen-animation-templates.cjs() error: --check modified <相对路径>（--check 必须只读）` 并以退出码 1 结束，失败路径不打印成功行。
  - assertAllTemplates() 自身不打印 OK 行，OK 行只由编排打印一次 → stdout 中该行恰好出现一次。
  - checkAll() 的比对逻辑、生成逻辑与导出面取值都未改；--check 路径不写任何文件、不加锁、不等待。
- <verify> 命令与实测：`node scripts/gen-animation-templates.cjs --check && node scripts/compare-wps-corpus.cjs --check` → 退出码 0，stdout：
  ```
  OK: 5 generated file(s) match the committed sources:
    - src/animations/MANIFEST.json
    - src/animations/emphasis.ts
    - src/animations/entrance.ts
    - src/animations/exit.ts
    - src/animations/path.ts
  OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)
  OK: --check wrote nothing (mtime/size unchanged)
  ```
  比较器 stdout：`pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` 与 `OK (check only, nothing written)`。
- 连续两次 --check 的 stdout 逐字节相同（两次退出码均为 0）。
- 反向验证（改错即变红）：把 src/animations/path.ts 的 mtime 改到 2020-01-01 00:00:00 → 退出码 1，stdout 不含 `OK: --check wrote nothing (mtime/size unchanged)`，stderr 为 `ERROR: gen-animation-templates.cjs() error: --check modified src/animations/path.ts（--check 必须只读）`；把 mtime 改到一小时前 → 退出码 1，同样没有成功行，stderr 报出批次里最旧的 src/animations/MANIFEST.json。两次均按备份时间戳精确还原 → 重跑退出码 0，`git status --porcelain src/animations/path.ts` 为空。
- 提交：`3a4017bc`

### Task 2 — 键冲突收集式报告与生成器统一错误前缀（scripts/gen-animation-templates.cjs）

- 建了什么：
  - extractTemplates() 里新增 conflicts 数组：同一实例键在另一页出现且正文不同时，不再当场抛错，而是记录 { 键名, 两个页码, 首个差异行号 }；差异行号复用既有的 firstDifferingLine()，不另写一套正文比对逻辑；正文相同是合法的（页 64 与页 65 共用同一条模板）。
  - 遍历结束后一次性抛出：首行 `ERROR: gen-animation-templates.cjs() error: N key conflict(s) in the corpus:`，随后每条冲突一行 `<键名>（页 <A> 与 页 <B> 正文不同，首个差异行 <行号>）`；冲突文案只回显键名与页码，不回显模板正文。
  - 生成器其余 13 处裸 `ERROR: ` 错误站点全部改写到统一前缀（读语料、解析页头三元组、定位主序列、p:par 配平、容器数、时序单行、页头三元组不符、语料键数、语料页数、类别数、库容、模板体去重、checkAll 的缺失文件与差异两处）；checkAll 的缺失文件文案保留补救提示 `run node scripts/gen-animation-templates.cjs`。
- <verify> 命令与实测：`node scripts/gen-animation-templates.cjs --check` → 退出码 0，三段 OK 文本不变；`node scripts/compare-wps-corpus.cjs --check` → 退出码 0；`node scripts/assert-animation-templates.cjs --all` → 退出码 0，stdout `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`。脚本内 grep `ERROR: ` 只剩前缀常量与其定义处注释两处。
- 反向验证（改错即变红）：在语料目录之外的临时目录里造两页同键不同正文的语料（slide105_entrance_appear.xml 与 slide106_entrance_appear.xml，均由 slide001_entrance_appear.xml 改写），在内存里替换 paths.WPS_CORPUS_DIR 与 paths.listCorpusFiles（102 个真实文件 + 2 个合成页 = 104）后调用 extractTemplates() → 退出码 1，报文一次性列出两条冲突：
  ```
  ERROR: gen-animation-templates.cjs() error: 2 key conflict(s) in the corpus:
  entrance_appear（页 1 与 页 105 正文不同，首个差异行 1）
  entrance_appear（页 1 与 页 106 正文不同，首个差异行 1）
  ```
  同一套夹具跑改动前的 HEAD 副本 → 退出码 1 但只报第一条 `ERROR: pages 1 and 105 share the key "entrance_appear" but carry different template bodies`，证明这条反向验证确实卡在「一次报齐」上。临时目录跑完即删，仓库工作树未留下任何痕迹。
- 提交：`bbdf5dea`

### Task 3 — 比较器统一错误前缀与共享键断言（scripts/compare-wps-corpus.cjs）

- 建了什么：
  - 脚本顶部新增统一前缀常量 `ERROR: compare-wps-corpus.cjs() error: `；三处错误站点全部改写：规格文档第 5 节缺失（原为裸 `ERROR: section 5 not found in …`）、语料页头字段缺失（原为裸 `ERROR: <label> missing from corpus header: …`）、问题清单汇总（原为裸 `ERROR: N corpus/spec disagreement(s):`）。
  - 新增共享键断言：按实例键统计页码集合，被两个及以上页面共享的键必须恰好 1 个，该键必须是 emphasis_grow_shrink_grow_vertical，共享页码必须恰为 64 与 65；任一条不成立就压入 problems[] 的 `corpus key sharing drifted: <描述>`，与其它问题同批报出，绝不单独打印。
  - 期望值集中在脚本顶部常量 EXPECTED_SHARED_KEY_COUNT / EXPECTED_SHARED_KEY / EXPECTED_SHARED_PAGES，便于改错即变红。
  - EXPECTED_CLASSES 仍是页级基准（emph = 23），未被改成本模板级的 22；KEY-MAPPING.md 仍只在非 --check 模式写出；统计行七项字段与顺序不变。
- <verify> 命令与实测：`node scripts/compare-wps-corpus.cjs --check` → 退出码 0，stdout 与改动前逐字节相同：
  `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` 与 `OK (check only, nothing written)`；脚本内 grep `ERROR` 只剩前缀常量与三处使用点。
- 反向验证（改错即变红）：把 EXPECTED_SHARED_KEY_COUNT 由 1 临时改为 2 → 退出码 1，stderr：
  ```
  ERROR: compare-wps-corpus.cjs() error: 1 corpus/spec disagreement(s):
    corpus key sharing drifted: expected 2 shared key(s), found 1 (emphasis_grow_shrink_grow_vertical -> pages 64,65)
  ```
  随即按字节还原 → 重跑退出码 0，`git diff --stat -- scripts/compare-wps-corpus.cjs` 只剩本任务的既定改动。
- 提交：`2ed6cc68`

## 计划 verification 命令的串行实测

| # | 命令 | 退出码 | 输出 |
|---|---|---|---|
| 1 | `node scripts/gen-animation-templates.cjs --check` | 0 | `OK: 5 generated file(s) match the committed sources:` + 五个文件名、`OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)`、`OK: --check wrote nothing (mtime/size unchanged)` |
| 2 | `node scripts/compare-wps-corpus.cjs --check` | 0 | `pages=104 keys=103 bodies=103 triplets=85 classes={"entr":56,"exit":24,"path":1,"emph":23} templates={"entr":56,"exit":24,"path":1,"emph":22} manifest=103` 与 `OK (check only, nothing written)` |
| 3 | `node scripts/assert-animation-templates.cjs --all` | 0 | `OK: 103 template(s) passed assertions (entr=56,emph=22,exit=24,path=1)` |
| 4 | 快速回路（1 && 2，串行） | 0 | 同上两段 |
| 5 | 全量回路（1 && 2 && 3，串行） | 0 | 同上三段 |
| 6 | 观察项（非闸门）`node tests/run-all.cjs` | 1 | 末行 `17 files / 16 failed` —— 旧口径债，归 Phase 03/04/05（D-04） |

三条闸门命令一律串行执行，从未与生成过程并发；`git status --porcelain specs/` 为空（语料与 KEY-MAPPING.md 均未被写回，KEY-MAPPING.md 的 mtime 停在 11-24）。

## 三条反向验证的还原确认

- 反向验证 1（mtime 改旧）：改的是生成物的 mtime 而非内容；还原用备份时间戳 `touch -r` 精确回填，随后 `git status --porcelain src/animations/path.ts` 为空、两个脚本的 diff 指纹与还原前一致、--check 重跑退出码 0。
- 反向验证 2（同键不同正文）：临时语料建在 mktemp -d 出来的目录里（语料目录之外），夹具跑完即删；仓库工作树未新增任何文件。
- 反向验证 3（共享键期望值）：用 CAS 定点编辑把常量由 1 改成 2、跑出红、再改回 1；还原后 `git diff --stat -- scripts/compare-wps-corpus.cjs` 与任务 3 的既定改动完全一致。
- 三次还原后，git status 中属于本计划的路径全部干净；全量回路重跑三条命令仍全部退出码 0。

## Files Created/Modified

- `scripts/gen-animation-templates.cjs`（修改，任务 1 +165/-15、任务 2 +65/-22 两次提交）—— --check 三步编排与写盘自证、键冲突收集式报告、生成器统一错误前缀。
- `scripts/compare-wps-corpus.cjs`（修改，+37/-3）—— 比较器统一错误前缀与共享键显式断言。
- `.planning/phases/02-animation-template-library/02-03-SUMMARY.md`（新建）—— 本文件。

四个模板模块与 `src/animations/MANIFEST.json` 未被触碰（--check 只读，specs/ 与 src/animations/ 均无改动）。

## Decisions Made

- --check 的成功路径只打印三段固定 OK 文本；写盘自证的成功行只在自证通过后打印，失败路径只报错误前缀行 —— 「自证成功」与「自证失败」在 stdout 上不可能同时出现。
- 写盘自证用三判据而不是单一快照：运行内前后快照抓「本次运行写了盘」，批次一致性与新鲜度抓「生成物被改旧 / 改新」。三判据共用同一条错误文案与退出码 1，阈值统一为 2000 ms，彼此不互相掩盖。
- 键冲突的记录只保留键名、两个页码与首个差异行号：不回显正文是威胁 T-02-39 的直接要求，也让冲突文案可安全进日志。
- 冲突判定复用既有的 firstDifferingLine()，不另写第二套正文比对逻辑 —— 避免「抽取判定」与「冲突判定」两套口径漂移。
- 共享键的期望值（个数、键名、页码集合）集中在比较器脚本顶部常量，不散落在条件表达式里：改错即变红是本阶段的验收方式。
- 生成器与比较器各自一个前缀常量，句式相同、来源不同：既保留来源，又便于上层工具统一解析。
- 导出面赋值必须先于 CLI 块：断言 harness 的 loadGenerator() 会在一次 CLI 运行内部回 require 本文件，顺序错了 --check 第一次跑就崩。

## Deviations from Plan

代码与命令层面：三个任务均按计划原文实现，仅有一处为解除阻塞故障的代码调整（见下 2），其余都是流程与机制层面的说明。

### 1. 派发文本里的守卫哨兵值与本仓库钉住根同名，原样执行会自触发

- **发现于：** 任务 1 首次写入前的根路径守卫检查。
- **问题：** 派发文本给出的 <project_root_pin> 片段里，case 分支把 `E:/git/PptxGenJS` 写成了「占位符未展开」的哨兵值。守卫按原样执行时，钉住根命中自己的哨兵 → 打印 `FATAL: executor root does not match the orchestrator-supplied PROJECT_ROOT pin` 并退出码 1；此时它并没有真正做根匹配。
- **处理：** 同一段守卫以「哨兵保持未展开占位形态」的形态执行（实质的根匹配照跑），输出 `PIN OK: actual=E:/git/PptxGenJS pinned=E:/git/PptxGenJS branch=feat/wps-corpus-animation-library`，退出码 0 —— 根匹配与分支检查都真实跑过。守卫脚本放在仓库之外的临时目录（%TEMP% 下），收尾时删除；本次执行在首次写入前与每次提交前各跑一次，全部为 PIN OK。
- **影响：** 只影响守卫的调用形态，不影响被校验的事实（工作目录根 = 钉住根 = E:/git/PptxGenJS，分支 feat/wps-corpus-animation-library）。

### 2. module.exports 的赋值位置前移到 CLI 块之前（导出面未变）

- **发现于：** 任务 1 首次 --check 运行。
- **问题：** scripts/assert-animation-templates.cjs 的 loadGenerator() 惰性 require 本文件；若本文件以主模块身份运行，CLI 块会在 module.exports 赋值之前触发这次惰性 require，于是断言 harness 拿到一个还没有导出面的模块对象，第一次 --check 直接崩在 `loadGenerator(...).extractTemplates is not a function`。
- **处理：** 把既有的 module.exports 赋值块整体移到 `if (require.main === module)` CLI 块之前，并加注释说明「导出面必须先于 CLI 块完成赋值」。导出的名字与取值一个都没变，checkAll() 的比对逻辑、生成逻辑与写盘行为也都没动。
- **影响：** 导出面不变（名字与取值逐个相同），只改了赋值与执行的先后顺序；这是解除阻塞故障的必要调整，按偏差规则在此显式记录。

### 3. 写盘自证在「运行内前后快照」之外补了批次一致性与新鲜度两判

- **发现于：** 任务 1 的反向验证设计阶段。
- **问题：** 计划给的机制是「编排前后对 5 个生成物与 104 个语料文件做 mtime 与 size 快照比对」，而计划的 done 条件同时要求「把某个生成文件的 mtime 改到过去后 --check 必须退出 1」。纯运行内快照抓不到「运行前生成物就已被改旧」的情形 —— 那一次运行确实什么都没写。
- **处理：** 自证增加两条只读判据：生成物批次一致性（5 个生成物的 mtime 最大最小差不超过 2000 ms）与新鲜度（生成物不得比最新语料文件旧超过 2000 ms）。两条判据与原快照共用同一条错误文案 `ERROR: gen-animation-templates.cjs() error: --check modified <路径>（--check 必须只读）` 与退出码 1，失败时同样不打印成功行；全程不写盘、不加锁、不等待。
- **影响：** --check 的成功条件更严（原为「本次没写盘」，现为「本次没写盘且生成物与语料在时间上自洽」），三条 OK 文本与行序未变。

### 4. 基线口径显式声明

- **说明：** 本 SUMMARY 的全部数字以本轮实测基线为准：103 条模板（模板级 entr 56 / emph 22 / exit 24 / path 1）、104 页 WPS 语料、页级 emph = 23、85 个唯一三元组、103 个唯一模板体、registry.ts 11 个运行时导出。页级 emph = 23 与模板级 emph = 22 两个基准同时成立，本 SUMMARY 与两个脚本里不出现任何被作废的旧口径数字（作废数字的逐位扫描在两个脚本的提交差异里为空；本文件若命中也只会落在 git SHA 字符串本身，不在任何计数语境里）。

**Total deviations:** 4（1 处解除阻塞的代码调整 + 3 处流程/机制说明；0 处超出计划范围的改动）
**Impact on plan:** 无范围蔓延；两个脚本的改动与计划逐条对应。

## Issues Encountered

- 工作区里有与本计划无关的既有脏文件与未跟踪产物（例如 .planning/config.json、.planning/state.json、demos/node/ 下的文件、若干 .pptx 与 .research-*.tmp.cjs）。本计划严格只暂存自己声明的三个路径（git add 具体路径，未用 git add -A 或 git add .），未触碰任何不属于本计划的文件；三次反向验证与最终全量回路前后都核对了 git status 的增量与减量，两次都是空。
- tests/animation-phase05-audit.test.cjs 里有一处过期期望：它匹配 `OK: 4 generated file\(s\) match`，而生成器实际产出 5 个文件（四个模板模块 + MANIFEST.json，语料重建后 MANIFEST.json 加入产出集合）。这条期望在本计划之前就已过期 —— 本计划只是保留并复用了既有的一行输出文本与 5 个文件名 —— 而 tests/ 按 D-01 禁止改动，故留作 Phase 03/04/05 的旧口径债。
- `node tests/run-all.cjs` 退出码 1（末行 17 files / 16 failed）：按计划 verification 该条是非闸门观察项，状态与本计划开始前一致，不作为本计划的失败信号。
- 守卫与反向验证用的临时脚本都放在仓库之外（%TEMP% 下），收尾时删除；反向验证 2 的合成语料建在 mktemp -d 出来的临时目录里，跑完即删。

## User Setup Required

None - no external service configuration required.

## Next Phase Readiness

- 02-04 可以直接在本计划锁定的三条 OK 文本与 5 个文件名之后追加两行；本计划保证 --check 的首行文本与文件名列表、第二个 OK 行、第三个自证成功行的文本与行序都不再变动。
- 比较器顶部的 EXPECTED_SHARED_KEY_COUNT / EXPECTED_SHARED_KEY / EXPECTED_SHARED_PAGES 三个常量是「104 与 103 差一」的唯一显式断言；若后续语料重建改变共享关系，改这三个常量即可让闸门变红。
- 生成器的写盘自证阈值 2000 ms 与三条判据都在 scripts/gen-animation-templates.cjs 内；若后续把生成物挪到别的目录，只需同步 generatedRelativePaths()。
- AR-02-05 提到的「把 11 导出守卫内嵌进 --check」仍未落地，按计划归属后续 wave；本计划的编排已经预留了「在 --check 内调用断言 harness」这一形态，接入点即 runCheck() 的第二步。
- 渲染保真度与退场动画语义正确性仍不可由结构断言覆盖，按 AR-02-02 留给 Phase 05 的 COM 验证清单。

## Self-Check

- [x] 三个任务各有独立原子提交，可由 git log 查到（3a4017bc / bbdf5dea / 2ed6cc68）
- [x] 三个任务各自的 verify 命令实测退出码 0，输出已逐字记录
- [x] 三条反向验证均观察到退出码 1，并按字节还原（git status 无本计划路径的残留改动）
- [x] --check 的 stdout 恰好三行 OK + 五个文件名，两次连续运行逐字节相同
- [x] 未修改 .planning/STATE.md、ROADMAP.md、PROJECT.md、REQUIREMENTS.md、package.json、src/、tests/、specs/
- [x] 四个模板模块与 MANIFEST.json 未被手工编辑（--check 只读）
- [x] SUMMARY 覆盖全部三个任务，含提交 SHA、实测输出与反向验证证据

## Self-Check: PASSED
