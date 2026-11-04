# Codebase Structure

**Analysis Date:** 2026-06-10

## Directory Layout

```
e:/git/PptxGenJS/
├── src/                      # Main source code (TypeScript)
│   ├── pptxgen.ts            # Main entry point - PptxGenJS class
│   ├── slide.ts              # Slide class - content addition methods
│   ├── core-interfaces.ts     # TypeScript interfaces and types
│   ├── core-enums.ts         # Enums, constants, frozen objects
│   ├── gen-objects.ts # Content definition functions
│   ├── gen-xml.ts            # XML generation functions
│   ├── gen-charts.ts         # Chart processing
│   ├── gen-tables.ts         # HTML table-to-slides conversion
│   ├── gen-media.ts          # Media encoding
│   ├── gen-utils.ts          # Utility functions
│   └── bld/                  # Build output directory
├── dist/                     # Published build artifacts
│   ├── pptxgen.cjs.js        # CommonJS build
│   ├── pptxgen.es.js         # ES module build
│   ├── pptxgen.bundle.js     # Browser bundle (with JSZip)
│   └── pptxgen.min.js        # Minified bundle
├── types/                    # TypeScript definition files
│   └── index.d.ts # Generated type definitions
├── demos/                    # Example implementations
│   ├── node/                 # Node.js demo
│   ├── browser/              # Browser demo
│   └── react-demo/           # React integration demo
├── tools/                    # Development tools
│   ├── data2chart.html       # Chart data tool
│   └── data2chart.css # Chart data styles
├── libs/                     # Bundled library files
│   ├── jszip.min.js # JSZip library
│   └── polyfill.min.js       # Polyfills
├── .planning/ # Planning documents
│   └── codebase/             # Codebase analysis docs
├── package.json              # Project configuration
├── tsconfig.json             # TypeScript configuration
├── rollup.config.js          # Rollup bundler configuration
├── gulpfile.js              # Build tasks (Gulp)
└── .prettierrc.js # Prettier formatting rules
```

## Directory Purposes

**src/ (Main Source):**
- Purpose: All TypeScript source code
- Contains: Library implementation, 9 core modules
- Key files: `pptxgen.ts` (entry), `slide.ts` (content API), `gen-*.ts` (generators)

**dist/ (Distribution):**
- Purpose: Published npm package artifacts
- Contains: Built JS files for different module formats
- Generated: Yes (by gulp build process)

**types/ (Type Definitions):**
- Purpose: TypeScript type definitions for consumers
- Contains: `index.d.ts` - generated from source interfaces
- Generated: Yes (via `npm run defs`)

**demos/ (Examples):**
- Purpose: Demonstrate library usage in different environments
- Contains: Node.js, browser, React examples
- Key files: `demos/node/demo.js`, `demos/react-demo/src/`

**tools/ (Development):**
- Purpose:辅助开发工具
- Contains: HTML-based chart data creation tool

**libs/ (Bundled Dependencies):**
- Purpose: Dependencies bundled with browser version
- Contains: JSZip, polyfills
- Generated: Yes

## Key File Locations

**Entry Points:**
- `src/pptxgen.ts` - Main class export
- `src/slide.ts` - Slide content API
- `dist/pptxgen.cjs.js` - Node.js entry (package.json "main")
- `dist/pptxgen.es.js` - ES module entry (package.json "module")

**Configuration:**
- `package.json` - Dependencies, scripts, npm config
- `tsconfig.json` - TypeScript compiler options
- `rollup.config.js` - Rollup bundler config
- `gulpfile.js` - Build automation tasks
- `.prettierrc.js` - Code formatting rules

**Core Implementation:**
- `src/pptxgen.ts` - PptxGenJS class (865 lines)
- `src/slide.ts` - Slide class (257 lines)
- `src/gen-objects.ts` - Object definition functions (~1400 lines)
- `src/gen-xml.ts` - XML generation (~3400 lines)
- `src/gen-charts.ts` - Chart generation (~2700 lines)
- `src/gen-tables.ts` - Table conversion (~1100 lines)
- `src/gen-media.ts` - Media encoding (~250 lines)
- `src/gen-utils.ts` - Utilities (~350 lines)
- `src/core-interfaces.ts` - Type definitions (~1400 lines)
- `src/core-enums.ts` - Constants/enums (~2500 lines)

## Naming Conventions

**Files:**
- Pattern: `kebab-case.ts`
- Examples: `gen-xml.ts`, `gen-utils.ts`, `core-interfaces.ts`

**Classes:**
- Pattern: PascalCase
- Examples: `class PptxGenJS`, `class Slide`

**Interfaces:**
- Pattern: PascalCase with `I` prefix for interfaces
- Examples: `ISlideObject`, `IChartOpts`, `PresSlide` (no I prefix for type aliases)

**Type Aliases:**
- Pattern: PascalCase
- Examples: `Coord`, `HexColor`, `CHART_NAME`

**Enums (Object.freeze objects):**
- Pattern: PascalCase for object, UPPER_SNAKE for properties
- Examples: `CHART_NAME`, `SLIDE_OBJECT_TYPES`, `AlignH`

**Functions:**
- Pattern: camelCase
- Examples: `addChartDefinition`, `makeXmlSlide`, `encodeXmlEntities`

**Private Members:**
- Pattern: `_underscorePrefix` for private fields
- Examples: `_slides`, `_presLayout`, `_chartCounter`

**Constants:**
- Pattern: UPPER_SNAKE_CASE
- Examples: `DEF_PRES_LAYOUT`, `EMU`, `CRLF`

## Where to Add New Code

**New Feature (Slide Content):**
- Primary: Add method to `src/slide.ts` 
- Implementation: Add definition function to `src/gen-objects.ts`
- XML generation: Add makeXml* function to `src/gen-xml.ts`
- Types: Add interface to `src/core-interfaces.ts`
- Example: `slide.addShape()` -> `genObj.addShapeDefinition()` -> `makeXmlShape()`

**New Chart Type:**
- Primary: Add type constant to `src/core-enums.ts`
- Implementation: Add case handling in `src/gen-charts.ts`
- No new method needed - charts use `addChart(type, data, opts)`

**New XML Component:**
- Primary: Add makeXml* function to `src/gen-xml.ts`
- Called from: `exportPresentation()` in `src/pptxgen.ts`
- Pattern: Return XML string, use `gen-utils.ts` helpers

**New Utility Function:**
- Primary: Add to `src/gen-utils.ts`
- Export: Add to module exports
- Example: `inch2Emu()`, `getUuid()`, `encodeXmlEntities()`

**New Type/Interface:**
- Primary: Add to `src/core-interfaces.ts`
- Also update: `types/index.d.ts` (or regenerate via `npm run defs`)

## Special Directories

**src/bld/ (Build Output):**
- Purpose: Intermediate build artifacts from Rollup
- Generated: Yes (by rollup)
- Committed: No (in .gitignore typically)

**dist/ (Distribution):**
- Purpose: Final published artifacts
- Generated: Yes (by gulp ship task)
- Committed: Yes (npm publish includes this)

**node_modules/ (Dependencies):**
- Purpose: npm installed packages
- Generated: Yes (by npm install)
- Committed: No (.gitignore)

**demos/react-demo/build/ (React Demo Build):**
- Purpose: React demo compiled output
- Generated: Yes (by create-react-app)
- Committed: No

**.planning/codebase/ (Planning):**
- Purpose: Codebase analysis documentation
- Generated: No (manually created)
- Committed: Yes (part of repository)

---

*Structure analysis: 2026-06-10*