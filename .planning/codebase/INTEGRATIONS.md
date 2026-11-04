# External Integrations

**Analysis Date:** 2026-06-10

## Data Formats

**Output Format:**
- OOXML (Office Open XML) - PowerPoint file format (.pptx)
- OOXML is ZIP-based, using jszip for compression

**Input Format:**
- HTML tables - Via `tableToSlides()` method for HTML-to-PowerPoint conversion
- Images (various formats via browser/Node image handling)

## External Libraries

**Required Runtime:**
- jszip 3.10.1 - ZIP archive creation for OOXML packaging
- image-size 1.0.0 - Image dimension detection (for layout calculations)

**CDN Distribution:**
- jsDelivr - CDN hosting for browser bundle distribution
- Bundle available at: `https://cdn.jsdelivr.net/gh/gitbrent/PptxGenJS@version/dist/`

## Framework Integrations

**React:**
- react-pptx - Community-maintained React wrapper (https://github.com/wyozi/react-pptx)
- React type definitions included via `types/index.d.ts`

**Angular/React/Node:**
- Supports ES6 imports for Angular and React
- CommonJS build (`dist/pptxgen.cjs.js`) for Node.js
- ES Module build (`dist/pptxgen.es.js`) for bundlers
- IIFE bundle (`dist/pptxgen.bundle.js`) for direct browser script tags

**Electron:**
- Compatible (browser + Node.js environment)

## Build Outputs

**Distribution Files:**
- `dist/pptxgen.cjs.js` - CommonJS module
- `dist/pptxgen.es.js` - ES module
- `dist/pptxgen.bundle.js` - IIFE bundle (browser, includes jszip)
- `dist/pptxgen.min.js` - Minified IIFE bundle
- `types/index.d.ts` - TypeScript definitions

## NPM Publishing

**Registry:**
- npm (published as `pptxgenjs`)
- GitHub releases for version distribution

## Browser Compatibility

**Supported:**
- All modern desktop and mobile browsers
- IE11 (via bundle version)

## File Structure for Integrations

**Entry Points:**
- `src/pptxgen.ts` - Main library entry
- `dist/pptxgen.cjs.js` - Node.js import
- `dist/pptxgen.es.js` - ES module import

**Type Definitions:**
- `types/index.d.ts` - Public API types

## Key Library Patterns

**Import Pattern:**
```typescript
import pptxgen from 'pptxgenjs';  // ES6
// or
let pptxgen = require('pptxgenjs'); // CommonJS
```

**Basic Usage:**
```typescript
let pres = new pptxgen();
let slide = pres.addSlide();
slide.addText("Hello World", { x: 1, y: 1 });
pres.writeFile();
```

---

*Integration audit: 2026-06-10*