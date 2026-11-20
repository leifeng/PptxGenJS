# Phase 05 — UI Review

**Audited:** 2026-11-20（refresh）
**Scope:** phase 05「静态校验、PowerPoint 实测与回归测试」· milestone v1.1 · 需求 VLD-01 / VLD-02 / VLD-03 · 8 个 plan（05-01 … 05-08）全部执行完毕，phase 目录内 8 组 `05-0N-PLAN.md` + `05-0N-SUMMARY.md` 齐备
**Baseline:** 无基线 —— 本 phase 无 `05-UI-SPEC.md`；全仓库（含未跟踪文件）不存在任何 `*-UI-SPEC.md`
**Screenshots:** 未采集 —— 本仓库没有 dev server（`package.json` 的 scripts 无 `serve`/`dev`），本 phase 未采集任何截图
**Interaction captures:** off（`workflow.ui_interaction_capture` = false）

| 判定项 | 结果 |
| --- | --- |
| UI 表面 | ✗ 不存在 |
| UI-SPEC 基线 | ✗ 不存在 |
| 截图证据 | ✗ 未采集（本仓库无 dev server） |
| 交互捕获 | ○ 关闭（`workflow.ui_interaction_capture` = false） |
| 六支柱判定 | ✗ 全部不适用（不赋分、不评分） |

---

## 重要前提：本 phase 不存在 UI 表面

phase 05 的交付物是 **Node.js/TypeScript 库**（PptxGenJS，生成 OOXML `.pptx` 文件）与 **Windows PowerShell COM 校验脚本**（`scripts/com-verify.ps1`，以 `Presentations.Open` 只读方式驱动本机 Microsoft PowerPoint 回读动画效果）。两者都不产生浏览器界面，也不引入组件库、样式表或设计 token，因此 6 支柱 UI 审计（面向渲染界面）在本 phase **没有可审对象**。

### 闸门实测

`gsd_run check ui-safety-gate 05 --raw` 输出（exit 0）：

```json
{
  "frontend": false,
  "hasUiFiles": false,
  "hasFrontendEvidence": false,
  "hasUiSpec": false,
  "block": false
}
```

`block: false` 表示闸门**不拦截**流程（并非「存在 UI 待审」）；四个布尔位同时为 `false`，与上面的前提一致。

### 改动面实测

`gsd_run check evaluation-scope --phase 5 --raw` → `status: resolved`、`source: task-commits`、`rangeBase: 8a081fac6943459407053c56b1fc7bcf3a895b4d`、`missingOnDisk: []`、`unreachable: []`、`outsideUnion: ["tests/animation-phase05-audit.test.cjs"]`（该文件由 diff 路径覆盖，未被登记进 task-commits 清单）。18 个任务提交合计 111 个唯一文件：

| 维度 | 实测值 |
| --- | --- |
| 任务提交数 | 18 |
| 唯一文件数 | 111 |
| 文件类型分布 | xml 84、ts 13、cjs 9、json 3、ps1 1、js 1 |
| UI 扩展名命中（`.html`/`.css`/`.scss`/`.less`/`.jsx`/`.tsx`/`.vue`/`.svelte`） | 0 |
| UI 路径命中（`components`/`pages`/`views`/`screens`/`layouts`/`frontend`/`ui`） | 0 |

补充全量 diff：`git diff --name-only 8a081fac..HEAD`（phase 04 收口 → HEAD `5be831ba`，该区间共 59 个提交、148 个文件），扩展名分布为 md 35 / xml 84 / ts 13 / cjs 11 / json 3 / ps1 1 / js 1，同样 **0 个 UI 扩展名命中、0 个 UI 路径命中**；并且 `git log --oneline 8a081fac..HEAD -- '*.html' '*.css' '*.jsx' '*.tsx' '*.vue' '*.svelte'` 输出为空 —— **该区间内没有任何一个提交碰过 UI 文件**。

排除 fixtures 与 `.planning/` 文档后的实际代码改动面，全部为 TS 源码、类型声明、Node 脚本、PowerShell 脚本、测试与一个 Node demo，无一是界面文件：

`src/animations/{index,registry,validate,engine,emphasis,entrance,exit,path}.ts`、`src/core-interfaces.ts`、`src/pptxgen.ts`、`src/slide.ts`、`src/gen-xml.ts`、`src/animations/MANIFEST.json`、`types/index.d.ts`、`scripts/com-verify.ps1`、`scripts/copy-real-samples.cjs`、`scripts/derive-templates.cjs`、`scripts/gen-animation-templates.cjs`、`tests/animation-{api,engine,phase05-audit,regression,templates,validation}.test.cjs`、`tests/com-animation.test.cjs`、`tests/fixtures/com/{expected.json,generate-fixture.cjs}`、`tests/fixtures/real-samples/`（42 slide XML + 42 fragment XML）、`package.json`、`demos/node/demo_animation.js`

### UI 依赖实测

- 全区间内**仅 1 个提交**触碰过 `package.json`：`6e4257e8 feat(05-04): add PowerPoint COM roundtrip test and test:com scripts`，其 diff 仅新增两个 npm 脚本 `test:com` 与 `test:com:ps`。
- `dependencies` / `devDependencies` / `peerDependencies` 区块在整个区间的 diff 为**空**（`no dependency-block change`）；`package-lock.json`、`yarn.lock`、`pnpm-lock.yaml` 在区间内**均无变更**。
- HEAD `package.json` 的依赖清单中**没有任何 UI 框架运行时**（无 react / vue / svelte / angular / preact / solid-js / jquery / tailwindcss / bootstrap / bulma / styled-components / @emotion / @mui / antd / @chakra-ui / vuetify / storybook / playwright / puppeteer / vite / webpack 等）。
- 依赖表中确有 `eslint-plugin-react`（ESLint 规则插件，仅用于 lint `.tsx` 源码，不是 UI 运行时）与 `express`（浏览器 demo 用的服务端库）—— 两者**均为区间之前就存在的既有依赖**，区间内的依赖区块 diff 为空可证本 phase 未新增或变更任何依赖。

结论：**8 个 plan 未引入任何 UI 框架、样式库或前端构建链**。

### 截图面实测

| 探测端口 | HTTP 状态 | 结论 |
| --- | --- | --- |
| 3000 | 200 | 响应页面 `<title>登录</title>` —— 本机另一个外部应用，与本仓库无关（本仓库 scripts 无 `serve`/`dev`，无进程由本仓库提供该页面） |
| 5173 | 000 | 无响应 |
| 8080 | 000 | 无响应 |

因此不存在「本仓库的 dev server」，**本 phase 未采集任何截图**；`.planning/ui-reviews/` 目录存在但仅含一个被跟踪的 `.gitignore`，捕获产物数为 0，没有需要纳入忽略规则的产物。

### 仓库中确实存在的前端资产（但不属于本 phase）

仓库里有 9 个被跟踪的 UI 扩展名文件：`demos/browser/css/style.css`、`demos/browser/index.html`、`demos/react-demo/public/index.html`、`demos/react-demo/src/App.css`、`demos/react-demo/src/index.css`、`demos/react-demo/src/res.tsx`、`demos/react-demo/src/tstest/Test.tsx`、`tools/data2chart.css`、`tools/data2chart.html`；此外 `demos/react-demo/` 下另有 `src/App.js`、`src/index.js`、`src/logo.svg` 及被 `demos/react-demo/.gitignore` 忽略的 `/build` 输出（15 个文件）。

它们**不在 phase 05 的评价范围内**（既不在那 18 个任务提交中，也不在 `8a081fac..HEAD` 的 148 个文件 diff 中），也不构成本 phase 的交付物，因此本记录不对其做任何审计、评分或设计评价。

---

## Pillar 判定

| Pillar | 判定 | 理由 |
| --- | --- | --- |
| 1. Copywriting | 不适用 | 六支柱中的 Copywriting 审的是界面上的文案层级与措辞。本 phase 无界面；其用户可见面是库 API 与错误消息（`src/gen-xml.ts:2059` 的 `动画静态校验失败：${message}（修复建议：${ANIMATION_RENDER_FAILURE_FIX_HINT}）`、`src/gen-xml.ts:2223` 的 `动画静态校验已跳过：第 ${pageNumber} 页（pptx.options.validateAnimations = false）`、`src/pptxgen.ts:827` 的 `第 ${pageNumber} 页动画静态校验失败：${message}`），属于 API/文档面，不在本次 6 支柱 UI 审计的判定范围内；同类文案面审计已在 `.planning/phases/03-xml/03-UI-REVIEW.md` 中以 Copywriting / Experience Design 专项覆盖。 |
| 2. Visuals | 不适用 | 无被审界面：0 个 UI 扩展名文件、0 个组件/页面目录；交付物为 `.pptx` 生成器与 COM 校验脚本，不存在视觉交付物。 |
| 3. Color | 不适用 | 同上 —— 本 phase 未引入任何样式表、设计 token 或主题色（依赖区块 diff 为空可证）。 |
| 4. Typography | 不适用 | 同上 —— 本 phase 未引入任何字体/排版相关产物。 |
| 5. Spacing | 不适用 | 同上 —— 本 phase 未引入任何布局或间距相关产物。 |
| 6. Experience Design | 不适用 | 本 phase 不存在用户交互界面（无组件库、无交互流程、无路由/页面）；其「体验」体现在生成的 PPTX 在 PowerPoint 中的播放结果与 COM 实测数据上，属功能验证范畴，已由 `05-VERIFICATION.md` 与 `tests/com-animation.test.cjs` 覆盖。 |

**Overall: 不适用（不评分）**

> 口径说明（与 `03-UI-REVIEW.md` 的差异）：phase 03 的 `03-UI-REVIEW.md` 对视觉四支柱打了 `1/4`，并在文中明确限定其含义为「本 phase 不存在视觉交付物可供验证」，而非对某个界面的缺陷断言。本记录按任务约束**不赋任何分数**、统一改用「不适用」表述，以免 `1/4` 之类数字被误读为真实评分或低分。两份记录描述的是同一类事实（无 UI 表面），仅记录方式不同。

---

## Top 3 Priority Fixes

无。本 phase 无 UI 表面，因而没有可提出的 UI 修复项；此处不填充占位条目。

---

## Detailed Findings

### FINDING-1：本 phase 的交付链路全部位于「非 UI」平面

- 证据：上文闸门输出、改动面统计与截图面探测（均为实测）。
- 事实：交付链路为 `validateAnimationTiming()`（`src/animations/validate.ts`，在 `src/gen-xml.ts:52` 被引入）→ 写盘闸门（`src/gen-xml.ts:2002` 起）→ `slide.validateAnimations()`（`src/slide.ts:393`）与 `pptx.validateAnimations()`（`src/pptxgen.ts:804`，开关 `pptx.options.validateAnimations` 默认 `true`，见 `src/pptxgen.ts:325`）→ `scripts/com-verify.ps1` 经 PowerPoint COM 只读打开并回读效果。
- 判定：以上均为库 API 与脚本行为，不存在界面层，6 支柱无被审对象。

### FINDING-2：本记录不含任何虚构的评分、截图或设计观察

- 约束：本次审计只允许基于实测证据作结论。本 phase 不存在截图、渲染界面或设计观察可写，故六项支柱一律记为「不适用」。
- 事实：本记录中出现的端口号均来自本次实测探测（3000 / 5173 / 8080），未出现的端口不会被写入；未采集的截图不会以任何形式出现。

### FINDING-3：仓库既有前端资产不构成 phase 05 的审计对象

- 证据：上节列出的 9 个被跟踪前端文件（外加 `demos/react-demo/` 的既有 React demo 与被忽略的 `/build` 输出）均不在 phase 05 的任务提交与 diff 范围内。
- 判定：若后续 phase 改动这些资产，应先产出对应的 `*-UI-SPEC.md` 再走 `ui-review` 流程；本 phase 不做预判，也不给出任何针对它们的建议。

---

## 本次刷新与上一版记录的差异

本记录为**原地刷新**：上一版记录基于较早的提交集，本次以 `8a081fac6943459407053c56b1fc7bcf3a895b4d`（phase 04 收口）→ `5be831badfbd0ba4884c5623b343a702b47ab543`（当前 HEAD，分支 `chore/ts59-eslint9-toolchain-and-format`）重新取证。

| 项 | 上一版 | 本次刷新 |
| --- | --- | --- |
| 评价范围来源 | `evaluation-scope`：16 提交 / 104 文件 | `evaluation-scope`：18 提交 / 111 文件 |
| 全量 diff | 134 文件 | 148 文件 / 59 提交（base `8a081fac` → HEAD `5be831ba`） |
| UI 扩展名命中 | 0 | 0 |
| UI 路径命中 | 0 | 0 |
| UI 依赖变更 | 未单独取证 | 新增取证：区间内依赖区块 diff 为空、无 lockfile 变更 |
| `.planning/ui-reviews/` | 记为「不存在（0 项）」 | 实际存在，仅含被跟踪的 `.gitignore`，捕获产物 0 项 |
| 六支柱结论 | 全部不适用 | 全部不适用（未变） |

差异来源：首轮验证后追加的 05-07、05-08 两个 gap_closure plan 及其收口提交进入了范围。**判定结论不变** —— 本 phase 始终不存在 UI 表面。特别说明：`acb0418d`、`87960441` 两个 05-08 代码提交落在 `8a081fac..HEAD` 区间内但未被登记进 `evaluation-scope` 的 task-commits 清单，git 区间路径已覆盖它们，二者同样 0 个 UI 路径命中。

---

## 证据来源（Files Audited）

本次审计**未审计任何 UI 文件**（不存在被审对象）。以下列出的是上述判定所依据的实测来源：

| 来源 | 用途 |
| --- | --- |
| `gsd_run check ui-safety-gate 05 --raw` | 前端/UI 闸门判定 |
| `gsd_run check evaluation-scope --phase 5 --raw` | 本 phase 评价范围（提交数、文件数、扩展名分布、UI 命中数） |
| `git diff --name-only 8a081fac..HEAD` | phase 04 收口 → HEAD 的完整改动面 |
| `git log --oneline 8a081fac..HEAD -- '*.html' '*.css' '*.jsx' '*.tsx' '*.vue' '*.svelte'` | 区间内是否有提交触碰过 UI 文件（输出为空） |
| `git diff 8a081fac..HEAD -- package.json` | 依赖区块是否变化（仅新增两条 npm 脚本） |
| `git diff --name-only 8a081fac..HEAD -- package-lock.json yarn.lock pnpm-lock.yaml` | lockfile 是否变化（无） |
| `package.json`（scripts） | 确认无 `serve`/`dev` 脚本 |
| `localhost:3000` / `:5173` / `:8080` 探测 | 截图面可行性 |
| `git ls-files` / `git status --porcelain` | 全仓库 `*-UI-SPEC.md` 与 UI 资产清单 |
| `.planning/phases/05-powerpoint/` 目录清单 | 确认 8 组 PLAN/SUMMARY 齐备、无 `05-UI-SPEC.md` |
| `src/animations/validate.ts`、`src/slide.ts`、`src/pptxgen.ts`、`src/gen-xml.ts`、`scripts/com-verify.ps1` | 确认交付物性质（库 API + COM 脚本）与错误文案原文 |

---

## 复现命令

```bash
/c/Users/zcl/.claude/gsd-core/bin/gsd_run check ui-safety-gate 05 --raw
/c/Users/zcl/.claude/gsd-core/bin/gsd_run check evaluation-scope --phase 5 --raw
git diff --name-only 8a081fac..HEAD
git log --oneline 8a081fac..HEAD -- '*.html' '*.css' '*.jsx' '*.tsx' '*.vue' '*.svelte'
git diff 8a081fac..HEAD -- package.json
for PORT in 3000 5173 8080; do curl -sL --max-time 5 -o /dev/null -w "%{http_code}\n" http://localhost:$PORT; done
```
