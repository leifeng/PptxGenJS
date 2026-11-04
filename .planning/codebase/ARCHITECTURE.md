<!-- refreshed: 2026-06-10 -->
# Architecture

**Analysis Date:** 2026-06-10

## System Overview

PptxGenJS is a JavaScript library for programmatically generating Microsoft PowerPoint (.pptx) presentations. It follows a **builder pattern** where users create a `PptxGenJS` instance, add slides with content, and export to a .pptx file.

```text
┌─────────────────────────────────────────────────────────────┐
│                      PptxGenJS Class │
│                   `src/pptxgen.ts`                          │
├──────────────────┬──────────────────┬───────────────────────┤
│   Slide Class │   gen-objects │   gen-xml │
│  `src/slide.ts`  │ `src/gen-objects` │  `src/gen-xml.ts`     │
│                  │                  │                       │
│  addSlide() │  addChartDef()   │  makeXmlSlide()       │
│  addShape()      │  addImageDef()   │  makeXmlLayout()      │
│  addText()       │  addTextDef()    │  makeXmlPresentation()│
│  addTable()      │  addShapeDef()   │  makeXmlTheme()       │
│  addChart()      │  addMediaDef()   │  makeXmlMaster()      │
│  addImage()      │ addTableDef()   │ │
│  addMedia()      │                  │                       │
└────────┬─────────┴────────┬─────────┴──────────┬────────────┘
         │                  │                     │
         ▼                  ▼                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    JSZip Archive │
│            (PPTX is a zip of XML files)                      │
└─────────────────────────────────────────────────────────────┘
```

## Component Responsibilities

| Component | Responsibility | File |
|-----------|----------------|------|
| PptxGenJS | Main entry point - manages slides, layouts, export | `src/pptxgen.ts` |
| Slide | Represents a single slide with content objects | `src/slide.ts` |
| gen-objects | Creates definitions for charts, images, shapes, text, tables, media | `src/gen-objects.ts` |
| gen-xml | Serializes slide/layout/presentation data to PPTX XML format | `src/gen-xml.ts` |
| gen-charts | Chart data processing and Excel worksheet generation | `src/gen-charts.ts` |
| gen-tables | Table-to-slides HTML conversion | `src/gen-tables.ts` |
| gen-media | Media encoding (base64) for embedding | `src/gen-media.ts` |
| gen-utils | Utility functions (unit conversion, XML encoding, UUID generation) | `src/gen-utils.ts` |
| core-interfaces | TypeScript interfaces for all types | `src/core-interfaces.ts` |
| core-enums | Enums, constants, and frozen objects | `src/core-enums.ts` |

## Pattern Overview

**Overall:** Builder Pattern with Two-Phase Processing

**Key Characteristics:**
1. **Builder Pattern**: Users build presentations by chaining method calls on `PptxGenJS` and `Slide` instances
2. **Two-Phase Processing**: 
   - Phase 1: Content definition (addChart, addShape, addText, etc.)
   - Phase 2: XML serialization and export (writeFile, write, stream)
3. **State Accumulation**: Content is accumulated in-memory on slide objects until export
4. **OOXML Generation**: All content is converted to Office Open XML format during export

## Layers

**User API Layer:**
- Purpose: Provide fluent API for defining presentation content
- Location: `src/pptxgen.ts`, `src/slide.ts`
- Contains: PptxGenJS class, Slide class with add* methods
- Depends on: gen-*, core-interfaces, core-enums
- Used by: Consumer code (browsers, Node.js)

**Content Definition Layer:**
- Purpose: Transform user input into internal slide object structures
- Location: `src/gen-objects.ts`, `src/gen-tables.ts`
- Contains: Definition functions (addChartDefinition, addTextDefinition, etc.)
- Depends on: core-interfaces, core-enums, gen-utils
- Used by: Slide methods

**XML Generation Layer:**
- Purpose: Convert internal structures to PPTX-compliant XML strings
- Location: `src/gen-xml.ts`
- Contains: makeXml* functions for each PPTX component
- Depends on: gen-utils
- Used by: PptxGenJS.exportPresentation()

**Media Processing Layer:**
- Purpose: Handle media encoding and chart data files
- Location: `src/gen-media.ts`, `src/gen-charts.ts`
- Contains: encodeSlideMediaRels, createExcelWorksheet
- Depends on: JSZip
- Used by: PptxGenJS.exportPresentation()

## Data Flow

### Primary Request Path (Creating and Exporting)

1. **Instantiation** (`src/pptxgen.ts:314`) - `new PptxGenJS()` initializes layouts and empty slides array
2. **Slide Creation** (`src/pptxgen.ts:724`) - `pptx.addSlide()` creates new Slide instance
3. **Content Addition** (`src/slide.ts:169-256`) - `slide.addChart/addShape/addText/etc()` calls gen-* definition functions
4. **Object Storage** - Content stored in `slide._slideObjects[]` and `slide._rels*[]` arrays
5. **Export** (`src/pptxgen.ts:495`) - `writeFile()/write()/stream()` calls `exportPresentation()`
6. **Media Encoding** (`src/pptxgen.ts:503-509`) - All media rels encoded to base64
7. **XML Generation** (`src/gen-xml.ts`) - Each makeXml* function generates XML strings
8. **ZIP Assembly** - JSZip collects all XML files and media into .pptx archive
9. **Output** - Returns Blob (browser), Buffer/ArrayBuffer (Node), or writes to filesystem

### Chart Creation Path

1. `slide.addChart(type, data, options)` (`src/slide.ts:169`)
2. `genObj.addChartDefinition()` (`src/gen-objects.ts:142`)
3. Chart data stored in `slide._relsChart[]`
4. During export: `genCharts.createExcelWorksheet()` (`src/gen-charts.ts`)
5. Creates embedded Excel file in PPTX zip

### Table Auto-Paging Path

1. `slide.addTable(rows, options)` (`src/slide.ts:231`)
2. `genObj.addTableDefinition()` may create additional slides
3. `this._newAutoPagedSlides` tracks overflow slides
4. Each paged slide added via `addNewSlide` callback

## Key Abstractions

**PresSlide (Presentation Slide):**
- Purpose: Represents a slide with all its content
- Examples: `src/pptxgen.ts:359-379` (masterSlide), `src/slide.ts:32-80`
- Pattern: Object with methods and internal state arrays

**SlideLayout:**
- Purpose: Slide master/layout definition
- Examples: `src/pptxgen.ts:343-356` (default layout), `src/pptxgen.ts:728-735` (per-slide layout)
- Pattern: Stored in `_slideLayouts[]` array

**ISlideObject:**
- Purpose: Union type for any slide content (chart, image, shape, table, text, etc.)
- Location: `src/core-interfaces.ts`
- Pattern: Discriminated union with `_type` property

**Chart/Media Relationships:**
- Purpose: Track external dependencies (images, embedded Excel for charts)
- Examples: `_relsChart[]`, `_relsMedia[]` on slides
- Pattern: Relationship system with rId tracking

## Entry Points

**Module Entry:**
- Location: `src/pptxgen.ts`
- Exports: Default export of PptxGenJS class
- Rollup input: `rollup.config.js:7` - `input: 'src/pptxgen.ts'`

**Browser Bundle:**
- Location: `dist/pptxgen.bundle.js`
- Format: IIFE with JSZip bundled
- Usage: `<script src="pptxgen.bundle.js">`

**Node.js Module:**
- Location: `dist/pptxgen.cjs.js`
- Format: CommonJS
- Usage: `const PptxGenJS = require('hcpptxgenjs')`

**ES Module:**
- Location: `dist/pptxgen.es.js`
- Format: ES6 modules
- Usage: `import PptxGenJS from 'hcpptxgenjs'`

## Architectural Constraints

- **Single-threaded:** All processing is synchronous except file I/O (Promise-based export)
- **In-memory state:** All slide content accumulated in memory until export
- **No streaming write:** Entire PPTX must be generated before writing to disk
- **Global state in gen-objects:** `_chartCounter` variable at module scope (`src/gen-objects.ts:60`)
- **Circular dependencies:** None detected
- **Mutable constants:** core-enums uses `Object.freeze()` on objects (not deep freeze)

## Anti-Patterns

### Direct console.log in Utility Code

**What happens:** `gen-utils.ts` contains `console.log('str', str)` at line 100
**Why it's wrong:** Utility functions should not have side effects; this causes debug output during production use
**Do this instead:** Remove console.log statements or use a configurable logger

### Deprecated Property Support Without Migration Path

**What happens:** Properties like `bkgd` (deprecated v3.3.0), `fill` (deprecated v3.6.0) still work via setter/getter proxies
**Why it's wrong:** Technical debt; maintains backward compatibility code paths
**Do this instead:** Consider version-specific migration guides for v4.0.0 removal

### TODO Comments in Production Code

**What happens:** Multiple `TODO` comments in `gen-objects.ts` and `gen-xml.ts`
**Why it's wrong:** Indicates incomplete implementations or known issues
**Do this instead:** Create GitHub issues for tracked TODOs or implement them

## Error Handling

**Strategy:** Silent warnings with console.warn for recoverable situations; thrown errors for fatal issues

**Patterns:**
- Layout validation: `throw new Error('UNKNOWN-LAYOUT')` (`src/pptxgen.ts:127`)
- Missing required props: `console.warn()` then early return
- Type coercion: Silent string/number conversions in `getSmartParseNumber()`

## Cross-Cutting Concerns

**Logging:** console.warn for user errors, console.log for debug output (should be removed)
**Validation:** Property setters validate and coerce types
**Unit Conversion:** All internal measurements use EMU (English Metric Units); 1 inch = 914400 EMU
**XML Encoding:** `encodeXmlEntities()` handles special characters; preserves `<m:oMath>` content

---

*Architecture analysis: 2026-06-10*