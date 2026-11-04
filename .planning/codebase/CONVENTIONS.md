# Coding Conventions

**Analysis Date:** 2026-06-10

## Language and Type System

**Language:** TypeScript 4.7.4
**Target:** ES2020
**Module:** ES6 modules
**Strict Mode:** Disabled (`strictNullChecks: false`)

## Formatting

**Tool:** Prettier
**Config file:** `.prettierrc.js`

| Setting | Value |
|---------|-------|
| Print width | 100 characters |
| Tab width | 2 spaces |
| Use tabs | No |
| Semicolons | Yes |
| Quotes | Single quotes |
| Quote props | As-needed |
| Trailing commas | All |
| Bracket spacing | Yes |
| Arrow parens | Always |
| End of line | LF |

## Linting

**Tool:** ESLint 8.22.0
**Config file:** `.eslintrc.js`

**Extends:**
- `standard-with-typescript`
- `plugin:@typescript-eslint/recommended`
- `plugin:react/recommended`
- `prettier`

**Key rules:**
- `@typescript-eslint/restrict-plus-operands`: warn
- `@typescript-eslint/restrict-template-expressions`: warn
- `@typescript-eslint/strict-boolean-expressions`: off
- `no-lone-blocks`: off

**Ignored patterns:** `.eslintrc.js`, `*.mjs`, `demos/*`, `index.d.ts`, `gulpfile.js`

## Naming Conventions

**Files:**
- TypeScript source: `camelCase.ts` (e.g., `gen-utils.ts`, `core-interfaces.ts`)
- Build output: Various formats in `src/bld/`
- Demos: `camelCase.js` or `kebab-case.mjs`

**Classes:**
- PascalCase (e.g., `class PptxGenJS`, `class Slide`)

**Interfaces:**
- PascalCase with `I` prefix for legacy chart interfaces (e.g., `IChartProps`, `IOptsChartData`)
- PascalCase without prefix for newer interfaces (e.g., `TableProps`, `SlideLayout`)

**Functions:**
- camelCase (e.g., `addSlideDefinition`, `createColorElement`)
- Named exports for utility functions

**Variables:**
- camelCase (e.g., `_slideNum`, `_presLayout`)
- Private class members prefixed with `_`

**Types/Enums:**
- PascalCase (e.g., `Coord`, `HexColor`, `ChartType`)

## Import Organization

**Order (per source files):**
1. External dependencies (e.g., `JSZip`)
2. Internal module imports from same package (e.g., `'./core-enums'`)
3. Namespace imports using `* as` (e.g., `import * as genCharts from './gen-charts'`)

**Example from `src/pptxgen.ts`:**
```typescript
import JSZip from 'jszip';
import Slide from './slide';
import { AlignH, AlignV, ... } from './core-enums';
import { AddSlideProps, IPresentationProps, ... } from './core-interfaces';
import * as genCharts from './gen-charts';
import * as genObj from './gen-objects';
```

## Code Style

**Interfaces vs Types:**
- Interfaces preferred for object shapes that may be extended
- Type aliases for unions, intersections, and primitives

**Module exports:**
- Default export for main classes (e.g., `export default class PptxGenJS`)
- Named exports for utility functions (e.g., `export function encodeXmlEntities`)

**JSDoc usage:**
- File-level documentation with MIT license header
- Class documentation
- Function documentation for public APIs
- `@see` references for external documentation

**Comments:**
- Inline comments for implementation details
- `TODO: ` prefix for future improvements
- `FIXME: ` prefix for known issues
- `HACK: ` prefix for workaround code

## Build and Distribution

**Build tools:**
- Rollup for bundling (primary)
- Gulp for build orchestration (legacy)
- TypeScript compiler via rollup-plugin-typescript2

**Output formats:**
- IIFE (browser): `dist/pptxgen.js`
- CommonJS: `dist/pptxgen.cjs.js`
- ES Modules: `dist/pptxgen.es.js`

**Build pipeline:**
```bash
npm run build     # rollup build
npm run start     # gulp watch mode
npm run ship      # full production build
```

## Commit Conventions

From PR template, change types:
- Bug fix
- New feature
- Documentation update

**Submission guidelines:**
- Only modify `src/*.ts` files
- Do not submit `dist` or `src/bld` files
- New properties must be added to `src/core-interfaces.ts` and `types/index.d.ts`
- New features must be included in `demos/modules/*.mjs`

## Anti-Patterns

**Mutable exports:**
- Direct mutation of parameters passed in (observed in `gen-objects.ts`)

**Inconsistent null handling:**
- Project has `strictNullChecks: false`, leading to implicit `| null`/`| undefined` types

**TODO items not addressed:**
- Extensive `TODO: ` comments throughout codebase suggesting deferred design decisions

---

*Convention analysis: 2026-06-10*