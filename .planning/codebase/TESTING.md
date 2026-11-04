# Testing Patterns

**Analysis Date:** 2026-06-10 · **Updated:** 2026-11-04（v1.0 里程碑后）

---

## Test Framework

**Status:** 无第三方测试框架，但已建立**首个回归测试套件**（plain node，无新依赖）

仓库仍**没有** Jest / Vitest / Mocha 配置，也没有覆盖率要求。

**测试相关文件：**
- `tests/custom-id.test.cjs` —— 回归测试（2026-11-04 随 v1.0 里程碑加入），`npm test` 运行
- `demos/react-demo/src/App.test.js` —— React app 自带的测试（与本库无关）

## Test File Organization

**Location:** `tests/`

- `tests/custom-id.test.cjs` —— 自定义 ID 的 XML 契约回归测试

**约定：**
- 纯 node 脚本，无测试框架依赖
- 断言用简单的 `check(label, actual, expected)` 帮助函数，输出 `PASS` / `FAIL` 行
- 失败时 `process.exit(1)` —— 可直接用于 CI
- 支持传入构建路径：`node tests/custom-id.test.cjs [path/to/pptxgen.cjs.js]`，或 `PPTGEN_BUILD=...`
  —— 这也是"对修复前的构建跑同一套断言、验证断言非空洞"的手法

**Demo-based testing（仍然保留）：**
- `demos/node/demo.js` —— Node.js 用法示例
- `demos/node/demo_stream.js` —— Stream 导出示例
- `demos/browser/index.html` —— 浏览器 demo
- `demos/react-demo/` —— React 集成 demo

## Manual Testing Approach

**Run all demos:**
From PR template: "Run All Demos" feature on browser demo to verify no errors

**Build verification:**
```bash
npm run build     # TypeScript compilation and bundling
npm run ship      # Production build
npm test          # Regression tests
```

> ⚠️ **构建陷阱**：`gulp build min cjs es bundle` 作为**独立 CLI 参数**会被 Gulp **并发执行**，导致 `build`（写 `src/bld/*`）最后完成，而 `cjs`/`es`/`bundle` 已经拷走了**上一版** `src/bld` —— "构建成功"却发出陈旧产物。必须用 `gulp --series build min cjs es bundle nodeTest reactTestDefs` 或 `yarn ship`（内部即 `series`），并在验证前确认改动确实落进了 `dist/pptxgen.cjs.js`。

**Demo locations:**
- `demos/node/` - Node.js CommonJS examples
- `demos/browser/` - Browser/global script examples
- `demos/modules/` - ES6 module examples
- `demos/react-demo/` - React component examples

## ⚠️ 产物有效性验证（v1.0 新增维度）

**类型检查与编译通过 ≠ 产物可用。** v1.0 交付的自定义 ID 功能曾在编译通过、XML 属性断言通过、UAT 全绿的状态下，生成 **PowerPoint 拒绝打开**的文件 —— 因为 `<p:cNvPr @id>` 按 ECMA-376 是 `ST_DrawingElementId`（unsignedInt），非数字值会被 PowerPoint 整体拒绝。

因此验证新增一维：**生成的文件必须能被真实 PowerPoint 打开**。本机装有 Office15，可用 COM 自动化程序化验证：

```powershell
$ppt = New-Object -ComObject PowerPoint.Application
$ppt.DisplayAlerts = 1                                   # ppAlertsNone
$pres = $ppt.Presentations.Open($file, $true, $false, $false)   # ReadOnly, Untitled, WithWindow=false
```

打开失败会抛 `Error HRESULT E_FAIL has been returned from a call to a COM component`。
**必须做对照实验**（同目录、同构建、只改一个变量），否则会把"COM 环境坏了"误判成"文件坏了"。

## Build and CI/CD

**Build system:** Gulp + Rollup

**Gulp tasks:**
- `gulp build` - Rollup bundling
- `gulp ship` - Full production build (build + min + cjs + es + bundle + demo copies)
- `gulp default` - Same as ship
- `gulp node` - Build + cjs + node test

**CI/CD:**
- No GitHub Actions workflows found in `.github/workflows/`
- No automated test pipeline configured（`npm test` 已可作为 CI 步骤接入，但尚未接入）

**PR template checklist:**
- "I have used the 'Run All Demos' feature on the browser demo and no errors were found"
- "I have included code/tests that prove my fix is effective or that my feature works"

## Coverage

**Enforcement:** None

**Actual coverage:** Unknown (no coverage reports generated)

## Test Types

**Unit tests:** Not implemented（`tests/custom-id.test.cjs` 是契约级回归测试，非通用单元测试）
**Integration tests:** 部分 —— 自定义 ID 测试覆盖到 XML 产物级别
**E2E tests:** Not implemented

## Mocking

**Framework:** None

**Approach:** 真实生成产物后检查解压出的 XML（用 `jszip` 读取 `ppt/slides/slideN.xml`），不做 mock

## Type Testing

**Type definition validation:**
- `npm run defs` - Generates type definitions and copies to demo projects
- `gulp reactTestDefs` - Copies type definitions to react-demo

**Type checking:**
- `tsc --noEmit -p tsconfig.json`
- `tsc --noEmit types/index.d.ts`（`types/index.d.ts` 是独立声明文件，需单独检查）
- ESLint with TypeScript support
- `@typescript-eslint` rules enforce some type safety

## Known Testing Gaps

**Critical missing testing:**
- 除自定义 ID 外，核心功能仍无自动化测试
- 无覆盖率跟踪
- 无 CI 流水线

**Consequence:**
- 核心文件改动仍需手动跑 demo
- 回归风险依然存在（v1.0 正是靠人工发现"文件打不开"这一类问题）

## Recommendations

1. 把 `npm test` 接入 CI（`.github/workflows/`）
2. 为 `src/gen-utils.ts` 的工具函数补单元测试
3. 引入 Jest 或 Vitest 统一测试入口（当前 plain node 脚本无法并行与报告覆盖率）
4. 增加**产物可打开性**检查作为常规门禁（COM 自动化可行，但需注意 CI 环境通常没有 PowerPoint —— 可考虑 schema 校验替代）
5. 覆盖率跟踪与阈值

---

*Testing analysis: 2026-06-10 · Updated: 2026-11-04 after v1.0 milestone*
