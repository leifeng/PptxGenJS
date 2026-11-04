# Testing Patterns

**Analysis Date:** 2026-06-10

## Test Framework

**Status:** No formal test framework configured

The main PptxGenJS project does not have:
- Jest configuration
- Vitest configuration
- Mocha or other test runner
- Test coverage requirements

**Test-related files found:**
- `demos/react-demo/src/App.test.js` (React app test)
- `demos/react-demo/node_modules/...` (nested test files)

**Node-based testing:** Manual verification via demo files

## Test File Organization

**Location:** Not applicable (no formal test directory)

**Demo-based testing:**
- `demos/node/demo.js` - Node.js usage examples
- `demos/node/demo_stream.js` - Stream export examples
- `demos/browser/index.html` - Browser demo
- `demos/react-demo/` - React integration demo

## Manual Testing Approach

**Run all demos:**
From PR template: "Run All Demos" feature on browser demo to verify no errors

**Build verification:**
```bash
npm run build     # TypeScript compilation and bundling
npm run ship      # Production build
```

**Demo locations:**
- `demos/node/` - Node.js CommonJS examples
- `demos/browser/` - Browser/global script examples
- `demos/modules/` - ES6 module examples
- `demos/react-demo/` - React component examples

## Build and CI/CD

**Build system:** Gulp + Rollup

**Gulp tasks:**
- `gulp build` - Rollup bundling
- `gulp ship` - Full production build (build + min + cjs + es + bundle)
- `gulp default` - Same as ship
- `gulp node` - Build + cjs + node test

**CI/CD:**
- No GitHub Actions workflows found in `.github/workflows/`
- No automated test pipeline configured

**PR template checklist:**
- "I have used the 'Run All Demos' feature on the browser demo and no errors were found"
- "I have included code/tests that prove my fix is effective or that my feature works"

## Coverage

**Enforcement:** None

**Actual coverage:** Unknown (no coverage reports generated)

## Test Types

**Unit tests:** Not implemented
**Integration tests:** Not implemented (relies on manual demo verification)
**E2E tests:** Not implemented

## Mocking

**Framework:** None

**Approach:** Manual verification through demos

## Type Testing

**Type definition validation:**
- `npm run defs` - Generates type definitions and copies to demo projects
- `gulp reactTestDefs` - Copies type definitions to react-demo

**Type checking:**
- ESLint with TypeScript support
- `@typescript-eslint` rules enforce some type safety

## Demo Testing Pattern

**React demo test example** (`demos/react-demo/src/App.test.js`):
- Standard Create React App test setup
- Tests React component rendering

**Node demo verification:**
- Run `node demos/node/demo.js` to verify basic functionality
- Check that output `.pptx` files are valid

## Known Testing Gaps

**Critical missing testing:**
- No automated unit tests for core functionality
- No integration tests for XML generation
- No regression test suite
- No coverage tracking

**Consequence:**
- Changes to core files require manual demo testing
- Risk of introducing regressions
- Hard to verify edge cases

## Recommendations

1. Add Jest or Vitest for unit testing
2. Create unit tests for utility functions in `src/gen-utils.ts`
3. Add integration tests for XML generation in `src/gen-xml.ts`
4. Set up CI/CD with test execution
5. Add coverage tracking and thresholds

---

*Testing analysis: 2026-06-10*