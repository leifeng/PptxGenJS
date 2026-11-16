# Phase 2: 动画模板库与效果命名映射 - Pattern Map

**Mapped:** 2026-11-16
**Files analyzed:** 23
**Analogs found:** 23/23 (6 exact self-pattern · 7 role-match · 10 no-analog-with-stand-in)

> **Scope note.** This is a **TypeScript library** (PptxGenJS v3.13.2) — there is no `controllers/`, `services/`, `components/` or `middleware/` tree. The analog pool is `src/`, `types/`, `tests/`, `tools/`, `package.json`, `gulpfile.js`, `.planning/`.
> **Tracked-source gate:** every analog path below was verified with `git ls-files -- <path>`. Build-output mirrors under the source tree are **gitignored/untracked** and are excluded from the analog pool. The untracked data inputs (`动画示例.xml`, `xml拆解说明.md`, `a.json`, `animation-in-generated-json.md`, `debug.log`, `yarn.lock`, `.planning.7z`, `demos/node/PptxGenJS_Demo_Node.pptx`) are cited only as **data inputs**, never as analogs.

---

## File Classification

| New/Modified File | Role | Data Flow | Closest Analog | Match Quality |
|---|---|---|---|---|
| `scripts/gen-animation-templates.cjs` | Build-time extractor/generator (D-02) | `动画示例.xml` (untracked input) → tag-depth scanner → 82 raw templates → placeholderization → emits `src/animations/*.ts` + `src/animations/MANIFEST.json` | `tests/custom-id.test.cjs` (Node CJS script, plain `node`, self-exit); `gulpfile.js` (repo-root CJS task) | No analog — structural stand-in: `tests/custom-id.test.cjs:17-29` |
| `scripts/assert-animation-templates.cjs` | Shared assertion harness for D-03 invariants ①–⑤ (+ `#`-formula, `dur` placement) | template XML strings → boolean check results | `tests/custom-id.test.cjs:24-29` (`check()` + `failures` counter) | No analog — structural stand-in: `tests/custom-id.test.cjs:24-29` |
| `scripts/paths.cjs` | Single source of the sample path + repo root | — | `tests/custom-id.test.cjs:17-19` (`path.join(__dirname, '..', …)`) | No analog — structural stand-in: `tests/custom-id.test.cjs:17-19` |
| `src/animations/entrance.ts` | Entrance-class template table (52 extracted + derived) | presetKey → placeholderized XML template string | `src/core-enums.ts:91-129` (exported constant tables) | No analog — structural stand-in: `src/core-enums.ts:91-129` |
| `src/animations/emphasis.ts` | Emphasis-class template table (30 extracted) | presetKey → placeholderized XML template string | `src/core-enums.ts:91-129` | No analog — structural stand-in: `src/core-enums.ts:91-129` |
| `src/animations/exit.ts` | Exit-class templates derived from same-family entrance (D-08) | presetKey → derived XML template string (reversed behaviour + terminal hidden) | `src/core-enums.ts:91-129` + `src/gen-objects.ts:876-895` | No analog — structural stand-in: `src/core-enums.ts:91-129` |
| `src/animations/path.ts` | Path-class templates (1 effect, `fxMotionPathLine`) | presetKey → placeholderized XML template string | `src/gen-media.ts:1-17` (small focused module) | No analog — structural stand-in: `src/gen-media.ts:1-17` |
| `src/animations/registry.ts` | 117 effect-name → presetKey mapping + lookup (D-12/D-15) | effect name → mapping entry → `presetKeys[]` → template refs | `src/gen-objects.ts:876-895` (validate-then-produce); entry shape per `src/core-interfaces.ts:1822-1840` | No analog — structural stand-in: `src/core-interfaces.ts:1822-1840` |
| `src/animations/index.ts` | Public resolver surface: `resolveEffect` / `getTemplateByPresetKey` / `listEffects`; S-1…S-10 mitigations | `(effect, {type?,direction?,params?})` → validated `{presetKeys[],templates[],direction?,degraded?,warnings[]}` | `src/gen-objects.ts:722-753` (STEP 1 reality-check + throws); `src/gen-utils.ts:79-101` (escaping) | No analog — structural stand-in: `src/gen-objects.ts:722-753` |
| `src/animations/MANIFEST.json` | Derived-template manifest for Phase-5 COM verification | generator output → JSON manifest | `src/gen-xml.ts:1718` `makeXmlContTypes` (data-driven part emission) | No analog — structural stand-in: `src/gen-xml.ts:1937-1946` |
| `src/core-enums.ts` | **Modified** — add the `PRESET_CLASS` enum (`entr`/`emph`/`exit`/`path`) | — | `src/core-enums.ts:130-140` (`TEXT_HALIGN`/`TEXT_VALIGN`) | Exact |
| `src/core-interfaces.ts` | **Modified** — new animation interfaces/types (D-15 surface) | — | `src/core-interfaces.ts:1822-1840` (`ISlideObject`) | Exact |
| `types/index.d.ts` | **Modified** — dual-write of the same public types | — | `types/index.d.ts:146` (`declare namespace PptxGenJS`) + `:2676-2715` (`PresSlide`) | Exact |
| `tests/run-all.cjs` | Test runner spawning each `*.test.cjs` child process; `npm test` repointed here | test files → child processes → aggregate exit code | `tests/custom-id.test.cjs:141-148` (self-exit contract) | Role-match |
| `tests/animation-templates.test.cjs` | TPL-01 template structural invariants | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `tests/animation-registry.test.cjs` | TPL-02 + TPL-05 registry completeness + presetKey passthrough lookup | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `tests/animation-exit.test.cjs` | TPL-04 exit-template characteristic validation | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `tests/animation-params.test.cjs` | D-21 nine-item validation checklist (params/duration/easing) | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `tests/animation-direction.test.cjs` | D-10 direction encoding A/B mutual exclusivity | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `tests/animation-artifacts.test.cjs` | TPL-03 generator determinism + `--check` + MANIFEST consistency | — | `tests/custom-id.test.cjs` (whole file) | Role-match |
| `package.json` | **Modified** — `"test"` → `tests/run-all.cjs`; add `gen:animations` + `gen:animations:check` | — | `package.json:17-26` (`scripts` block) | Exact |
| `.planning/ROADMAP.md` | **Modified** — D-19 count sync (117 mapping rows / 168 shipped templates) | — | `.planning/ROADMAP.md:45-58` (Phase 2 block) | Exact |
| `.planning/REQUIREMENTS.md` | **Modified** — D-19 count sync (TPL-01/02 wording + traceability) | — | `.planning/REQUIREMENTS.md:11-18` (TPL block) | Exact |

**Totals:** 23 files — 17 new, 6 modified. Match quality: **6 exact** (in-place extension of an existing file), **7 role-match** (a tracked file already plays this role), **10 no-analog** (no tracked equivalent — structural stand-in named).

---

## Pattern Assignments

### `scripts/gen-animation-templates.cjs` (new, build-time generator)

**Analog:** No tracked analog — `scripts/` does not exist in this repo today, and no file in the repo parses XML or emits source files.
**Closest structural stand-ins:** `tests/custom-id.test.cjs` (Node-CJS script conventions) and `gulpfile.js` (repo-root task script).

#### Imports pattern
`tests/custom-id.test.cjs:17-20`
```js
const path = require('path');
const BUILD = process.argv[2] || process.env.PPTXGEN_BUILD || path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js');
const PptxGenJS = require(path.resolve(BUILD));
const JSZip = require('jszip');
```
→ The generator is plain **CommonJS** (`require`), resolves paths relative to `__dirname`, and accepts CLI overrides through `process.argv` / `process.env`. It must use **no new dependency** — `fs` + `path` only (RESEARCH: no XML parser exists in `node_modules`; `htmlparser2` is a transitive, HTML-only gulp dep).

#### Core pattern
`gulpfile.js:1-14` — repo-root CJS task modules use flat `require` at the top and register named tasks:
```js
const pkg = require('./package.json');
const rollup = require('rollup');
const { resolve } = require('@rollup/plugin-node-resolve');
const { commonjs } = require('@rollup/plugin-commonjs');
const typescript = require('rollup-plugin-typescript2');
const { watch, series } = require('gulp');
```
→ `scripts/gen-animation-templates.cjs` follows the same shape: requires at top, `main()` at the bottom, `process.exit(...)` for the exit code. Because generator output is **committed source** (not a build artifact), it must be **deterministic** (S-8) and support `--check` (compare regenerated content against the committed files without writing).

#### Error handling
`tests/custom-id.test.cjs:145-148`
```js
main().catch((e) => {
  console.error('ERROR', e);
  process.exit(1);
});
```
→ The generator exits non-zero on any parse/assertion failure; `--check` mode must **not** write files.

#### Validation
`tests/custom-id.test.cjs:24-29` — the failure-accumulator idiom reused for the D-03 invariants:
```js
let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}
```

#### Testing
`tests/custom-id.test.cjs:141-148` — the exit contract the runner depends on:
```js
console.log(failures === 0 ? '\nALL CUSTOM-ID TESTS PASS' : `\n${failures} CUSTOM-ID TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error('ERROR', e);
  process.exit(1);
});
```

---

### `scripts/assert-animation-templates.cjs` (new, shared assertion harness)

**Analog:** No tracked analog — no shared assertion module exists.
**Closest structural stand-in:** `tests/custom-id.test.cjs:24-29` (the `check()` helper) and `tests/custom-id.test.cjs:31-38` (a regex-based XML scanner).

#### Core pattern
`tests/custom-id.test.cjs:31-38` — the repo's existing "scan XML with regex, no parser" idiom:
```js
/** Parse every `<p:cNvPr ...>` open tag into { id, title, name, descr } */
function cNvPrs(xml) {
  return [...xml.matchAll(/<p:cNvPr\s+([^>]*)>/g)].map((m) => {
    const attrs = {};
    for (const a of m[1].matchAll(/([\w:]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    return attrs;
  });
}
```
→ The assertion harness exposes one function per D-03 invariant ①–⑤ plus the `#`-formula and `dur`-placement checks, all sharing the `check(label, actual, expected)` accumulator. It is importable by both the generator (`--check`) and the test files — this is the W0-5 "shared harness" reason for a separate module.

#### Validation
`tests/custom-id.test.cjs:24-29`
```js
let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}
```
→ The harness must return a boolean/failure count **and** be usable programmatically (the test files assert on it), not only via `process.exit` — otherwise `tests/animation-artifacts.test.cjs` cannot reuse it.

#### Testing
`tests/custom-id.test.cjs:141-142` — the summary/exit idiom the harness mirrors when used standalone.

---

### `scripts/paths.cjs` (new, single source of the sample path)

**Analog:** No tracked analog — no shared path module exists (W0-5).
**Closest structural stand-in:** `tests/custom-id.test.cjs:17-19`.

#### Core pattern
`tests/custom-id.test.cjs:17-19`
```js
const path = require('path');
const BUILD = process.argv[2] || process.env.PPTXGEN_BUILD || path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js');
```
→ `scripts/paths.cjs` exports exactly two resolved absolute paths (repo root, sample XML) built from `__dirname`, so the generator, the assertion harness and all six test files agree on **one** sample location (RESEARCH W0-5). The sample file `动画示例.xml` is **untracked** — the module resolves it relative to the repo root and must fail with a clear message when it is absent.

#### Validation
`tests/custom-id.test.cjs:141-148` — missing-input handling follows the `console.error('ERROR', e); process.exit(1);` contract.

---

### `src/animations/entrance.ts` (new, entrance template table)

**Analog:** No tracked analog — no template-library module exists today (`src/animations/` does not exist).
**Closest structural stand-in:** `src/core-enums.ts` (exported constant tables) + `src/gen-objects.ts` (validation before emission).

#### Imports pattern
`src/core-enums.ts:1-6` — the file header convention for a constants module:
```ts
/**
 * PptxGenJS Enums
 * NOTE: `enum` wont work for objects, so use `Object.freeze`
 */

import type { BorderProps, OptsChartGridLine } from './core-interfaces';
```
→ `src/animations/entrance.ts` imports only **types** from `../core-interfaces` (the `AnimationTemplate` shape) — never runtime values, so the module stays tree-shakeable and browser-safe (D-14: no runtime file reads).

#### Core pattern
`src/core-enums.ts:91-92` — exported constant-table style (uppercase name, explicit type, flat literal):
```ts
export const LETTERS: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
```
`src/core-enums.ts:768-775` — exported enum-table style (quoted member names, string values):
```ts
export enum MASTER_OBJECTS {
  'chart' = 'chart',
  'image' = 'image',
  'line' = 'line',
  'rect' = 'rect',
  'text' = 'text',
  'placeholder' = 'placeholder',
}
```
→ The module exports a keyed table (`Record<string, AnimationTemplate>` or a `Map`) mapping `presetKey` (`entr:2:4`) → the placeholderized `<p:par>` XML string. Per D-01 the three-layer par skeleton (outer `delay="indefinite"` / mid `delay="0"` / inner behaviour tree) is preserved verbatim, and per D-09 the placeholders `cTn@id`, `spTgt@spid`, `cTn@grpId`, `cTn@nodeType`, `dur`, `cond@delay` are tokenized.

#### Validation
`src/gen-objects.ts:876-895` — the "reality check" gate before producing output:
```ts
export function addShapeDefinition(
  target: PresSlide,
  shapeName: SHAPE_NAME,
  opts: ShapeProps,
): void {
  const options = typeof opts === 'object' ? opts : {};
  options.line = options.line || { type: 'none' };
  const newObject: ISlideObject = {
    _type: SLIDE_OBJECT_TYPES.text,
    shape: shapeName || SHAPE_TYPE.RECTANGLE,
    options,
    text: null,
  };

  // Reality check
  if (!shapeName) {
    throw new Error(
      'Missing/Invalid shape parameter! Example: `addShape(pptxgen.shapes.LINE, {x:1, y:1, w:1, h:1});`',
    );
  }
```
→ The generated module must carry `source: 'derived'` tags (S-8) so a consumer can tell extracted vs hand-written templates.

#### Testing
`tests/custom-id.test.cjs:24-29` — the `check()` idiom is reused by `tests/animation-templates.test.cjs` against this module's exported table.

---

### `src/animations/emphasis.ts` (new, emphasis template table)

**Analog:** No tracked analog. **Closest structural stand-in:** `src/core-enums.ts:91-129` (constant tables) — identical to `entrance.ts` but for the 30 extracted emphasis templates (all `nodeType="clickEffect"`, no `transition="out"` except `emph:26:0`).

#### Core pattern
`src/core-enums.ts:92-129` — a multi-entry exported table:
```ts
export const BARCHART_COLORS: string[] = [
  'C0504D',
  '4F81BD',
  '9BBB59',
  '8064A2',
  '4BACC6',
  ...
  'B276B2',
  'DECF3F',
  'F15854',
  'A7A7A7',
];
```
→ Same table-per-module shape; the emphasis table holds 30 entries keyed by `emph:*` presetKeys.

#### Validation
`src/gen-objects.ts:713-714` — the push-into-a-container idiom the lookup function mirrors:
```ts
  // STEP 6: Add object to slide
  target._slideObjects.push(newObject);
```

---

### `src/animations/exit.ts` (new, derived exit templates)

**Analog:** No tracked analog. **Closest structural stand-in:** `src/core-enums.ts:91-129`; the derivation algorithm follows the "transform then re-validate" shape of `src/gen-objects.ts:876-895`.

#### Core pattern
`src/core-enums.ts:804-809` — a small, fully-enumerated table with semantic members:
```ts
export enum BULLET_TYPES {
  'DEFAULT' = '&#x2022;',
  'CHECK' = '&#x2713;',
  'STAR' = '&#x2605;',
  'TRIANGLE' = '&#x25B6;',
}
```
→ Per D-08, exit templates are **derived** from the same-family entrance template: reverse the behaviour tree + add terminal visibility hidden. Per RESEARCH, exactly one sample template already carries `transition="out"` (`emph:26:0`) — it is the reference form.

#### Validation
`src/gen-objects.ts:888-895`
```ts
  // Reality check
  if (!shapeName) {
    throw new Error(
      'Missing/Invalid shape parameter! Example: `addShape(pptxgen.shapes.LINE, {x:1, y:1, w:1, h:1});`',
    );
  }
```
→ TPL-04 requires every exit template to satisfy **one** of: *visibility→hidden* ∣ *transition="out"* ∣ *reversed motion*. The derivation step must re-run that check on its own output (D-08: "派生结果同样受该校验约束").

#### Testing
`tests/custom-id.test.cjs:99-106` — the "escaped, never injected" assertion style the exit-derivation test reuses:
```js
    const xml = await slideXml(pptx);
    check('special characters are escaped', xml.includes('title="a&amp;b&lt;c&gt;&quot;d&apos;"'), true);
    check('no tag can be injected', xml.includes('</p:cNvPr><script'), false);
```

---

### `src/animations/path.ts` (new, path-class templates)

**Analog:** No tracked analog. **Closest structural stand-in:** `src/gen-media.ts:1-17` — the smallest focused module in `src/` (178 lines), i.e. the right size and header shape for a one-effect module.

#### Imports pattern
`src/gen-media.ts:1-6`
```ts
/**
 * PptxGenJS: Media Methods
 */

import { IMG_BROKEN } from './core-enums';
import type { PresSlide, SlideLayout, ISlideRelMedia } from './core-interfaces';
```
→ `src/animations/path.ts` uses the same header + `import type` discipline: the file-level JSDoc banner, then a **type-only** import of the animation template type.

#### Core pattern
`src/gen-media.ts:13-25` — one exported function per module concern, with a documented parameter list:
```ts
export function encodeSlideMediaRels(layout: PresSlide | SlideLayout): Array<Promise<string>> {
  const fs = typeof require !== 'undefined' && typeof window === 'undefined' ? require('fs') : null; // NodeJS
  const https =
    typeof require !== 'undefined' && typeof window === 'undefined' ? require('https') : null; // NodeJS
  const imageProms: Array<Promise<string>> = [];

  // A: Capture all audio/image/video candidates for encoding (filtering online/pre-encoded)
  const candidateRels = layout._relsMedia.filter(
    (rel) =>
      rel.type !== 'online' &&
      !rel.data &&
      (!rel.path || (rel.path && !rel.path.includes('preencoded'))),
  );
```
→ Per D-04 the path class is **not** excluded; it holds one effect (`fxMotionPathLine`).

#### Error handling
`src/gen-media.ts:53-59`
```ts
            } catch (ex) {
              rel.data = IMG_BROKEN;
              candidateRels
                .filter((dupe) => dupe.isDuplicate && dupe.path === rel.path)
                .forEach((dupe) => (dupe.data = rel.data));
              reject(new Error(`ERROR: Unable to read media: "${rel.path}"\n${String(ex)}`));
            }
```
→ The `ERROR: <context>: "<value>"` message shape (capitalised `ERROR:` prefix + the offending value in quotes) is the house style for thrown errors.

---

### `src/animations/registry.ts` (new, 117-name → presetKey mapping)

**Analog:** No tracked analog — no registry/mapping module exists.
**Closest structural stand-in:** `src/core-interfaces.ts:1822-1840` (entry shape) + `src/gen-objects.ts:876-895` (validate-then-produce).

#### Core pattern
`src/core-interfaces.ts:1822-1840` — the shape of a record the library keeps internally (underscore-prefixed discriminator + optional payload fields):
```ts
export interface ISlideObject {
  _type: SLIDE_OBJECT_TYPES;
  options?: ObjectOptions;
  // text
  text?: TextProps[];
  // table
  arrTabRows?: TableCell[][];
  // chart
  chartRid?: number;
  // image:
  image?: string;
  imageRid?: number;
  hyperlink?: HyperlinkProps;
  // media
  media?: string;
  mtype?: MediaType;
  mediaRid?: number;
  shape?: SHAPE_NAME;
}
```
→ The registry entry type (D-12) is `{ effect, type, presetKeys[], direction?, match:'exact'|'approx'|'none', paramsRules?, alternates:[{presetKey,degrade,note}] }`; D-13 adds `presets: [...]` for combo effects (`backIn*`/`backOut*`/`tada`).

#### Validation
`src/gen-objects.ts:694-710` — the "collect into a container, then attach" shape the registry lookup follows:
```ts
  // STEP 5: Hyperlink support
  if (typeof objHyperlink === 'object') {
    if (!objHyperlink.url && !objHyperlink.slide) {
      throw new Error('ERROR: `hyperlink` option requires either: `url` or `slide`');
    } else {
      imageRelId++;

      target._rels.push({
        type: SLIDE_OBJECT_TYPES.hyperlink,
        data: objHyperlink.slide ? 'slide' : 'dummy',
        rId: imageRelId,
        Target: objHyperlink.url || objHyperlink.slide.toString(),
      });
```
→ Per S-3 the registry map must be built with `Object.create(null)` and every lookup must guard with `hasOwnProperty` so `__proto__` / `constructor` effect names cannot reach the prototype chain.

---

### `src/animations/index.ts` (new, public resolver surface)

**Analog:** No tracked analog — no barrel/resolver module exists.
**Closest structural stand-in:** `src/gen-objects.ts:722-753` (validate-first definition function) + `src/gen-utils.ts:79-101` (XML escaping) + `src/slide.ts:184-191` (public surface shape).

#### Imports pattern
`src/slide.ts:1-31`
```ts
/**
 * PptxGenJS: Slide Class
 */

import type { CHART_NAME, SHAPE_NAME } from './core-enums';
import type {
  AddSlideProps,
  BackgroundProps,
  ...
} from './core-interfaces';
import * as genObj from './gen-objects';
```
→ `src/animations/index.ts` imports the four class modules + the registry, and re-exports the D-15 surface (`resolveEffect`, `getTemplateByPresetKey`, `listEffects`).

#### Core pattern
`src/gen-objects.ts:722-753` — the canonical "STEP 1: REALITY-CHECK" shape, which is exactly what `resolveEffect` must do (D-11: degrade is marked + warned, never silent; D-15: unknown ⇒ throw listing available names):
```ts
export function addMediaDefinition(target: PresSlide, opt: MediaProps): void {
  const intPosX = opt.x || 0;
  const intPosY = opt.y || 0;
  const intSizeX = opt.w || 2;
  const intSizeY = opt.h || 2;
  const strData = opt.data || '';
  const strLink = opt.link || '';
  const strPath = opt.path || '';
  const strType = opt.type || 'audio';
  let strExtn = '';
  const strCover = opt.cover || IMG_PLAYBTN;
  const objectName = opt.objectName
    ? encodeXmlEntities(opt.objectName)
    : `Media ${target._slideObjects.filter((obj) => obj._type === SLIDE_OBJECT_TYPES.media).length}`;
  const slideData: ISlideObject = { _type: SLIDE_OBJECT_TYPES.media };

  // STEP 1: REALITY-CHECK
  if (!strPath && !strData && strType !== 'online') {
    throw new Error('addMedia() error: either `data` or `path` are required!');
  } else if (strData && !strData.toLowerCase().includes('base64,')) {
    throw new Error(
      "addMedia() error: `data` value lacks a base64 header! Ex: 'video/mpeg;base64,NMP[...]')",
    );
  } else if (strCover && !strCover.toLowerCase().includes('base64,')) {
    throw new Error(
      "addMedia() error: `cover` value lacks a base64 header! Ex: 'data:image/png;base64,iV[...]')",
    );
  }
  // Online Video: requires `link`
  if (strType === 'online' && !strLink) {
    throw new Error('addMedia() error: online videos require `link` value');
  }
```
→ `resolveEffect` mirrors this: normalise inputs → **STEP 1 reality check** (unknown effect ⇒ throw with the list of available names; unknown param key ⇒ throw; non-finite/out-of-range number ⇒ throw) → then produce the result object.

#### Error handling
`src/gen-utils.ts:79-101` — the escaping helper the resolver must use for any user-supplied string that ends up in XML (S-1):
```ts
export function encodeXmlEntities(xml: string): string {
  // NOTE: Dont use short-circuit eval here as value c/b "0" (zero) etc.!
  if (typeof xml === 'undefined' || xml === null) return '';
  // Split the string by <m:oMath> elements to preserve math content
  const parts = xml.toString().split(/(<m:oMath[^>]*>[\s\S]*?<\/m:oMath>)/g);
  // Process only the parts that are not inside <m:oMath> tags
  const str = parts
    .map((part, index) => {
      // Odd indices are the math content that should not be encoded
      if (index % 2 === 1 && part.startsWith('<m:oMath') && part.includes('</m:oMath>')) {
        return part;
      }
      // Even indices are outside math tags and should be encoded
      return part
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    })
    .join('');
  return str;
}
```
→ The unknown-effect throw follows the house message shape `ERROR: <api>() error: <reason>` plus the available-name list (D-15 / TPL-06):
`throw new Error(\`Unknown animation effect "${effect}". Available effects (${...}): \` + keys.join(', '))`.

#### Validation
S-2 / S-6 — numeric coercion into formulas must be guarded with `Number.isFinite()` plus range checks; S-5 — unknown param keys are rejected (throw), not ignored; S-9 — param value length ≤ 64.

#### Testing
`src/slide.ts:184-191` — the public-surface shape the resolver mirrors (a thin method that validates and delegates):
```ts
  addChart(type: CHART_NAME | IChartMulti[], data: IOptsChartData[], options?: IChartOpts): this {
    // FUTURE: TODO-VERSION-4: Remove first arg - only take data and opts, with "type" required on opts
    // Set `_type` on IChartOptsLib as its whats used as object is passed around
    const optionsWithType: IChartOptsLib = options || {};
    optionsWithType._type = type;
    genObj.addChartDefinition(this, type, data, options);
    return this;
  }
```
→ `resolveEffect` returns a plain result object (no `this` chaining); `slide.addAnimation` (Phase 4, D-16 — **not** `addAnimate`) will be the `this`-returning builder.

---

### `src/animations/MANIFEST.json` (new, derived-template manifest)

**Analog:** No tracked analog — no manifest artifact exists in the repo.
**Closest structural stand-in:** `src/gen-xml.ts:1937-1946` (data-driven part emission) and `src/pptxgen.ts:528-543` (the data-driven `[Content_Types].xml` emission).

#### Core pattern
`src/pptxgen.ts:528-543` — the "one function emits one data-driven part" convention the manifest mirrors:
```ts
      zip.file(
        '[Content_Types].xml',
        genXml.makeXmlContTypes(this.slides, this.slideLayouts, this.masterSlide),
      ); // TODO: pass only `this` like below! 20200206
      zip.file('_rels/.rels', genXml.makeXmlRootRels());
      zip.file('docProps/app.xml', genXml.makeXmlApp(this.slides, this.company)); // TODO: pass only `this` like below! 20200206
```
→ `MANIFEST.json` records, per shipped template: `presetKey`, `presetClass`, `effectName(s)`, `source: 'extracted'|'derived'`, `sourcePresetKey` (for derived), `duration`, `easing`, `hasFormula`, and the D-03 invariant flags — the input Phase 5 needs for COM verification.

#### Validation
`src/gen-xml.ts:1939-1944` — the manifest must record the namespace convention it asserts (uniform `p:` prefix, no inline `xmlns:p`):
```ts
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>${CRLF}` +
    `<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" ` +
    `xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main" xmlns:a14="http://schemas.microsoft.com/office/drawing/2010/main"` +
```

---

### `src/core-enums.ts` (modified — add `PRESET_CLASS`)

**Analog:** `src/core-enums.ts` itself (self-pattern).

#### Core pattern
`src/core-enums.ts:130-140` — the enum authoring convention (quoted member names, string values, closing brace on its own line):
```ts
export enum TEXT_HALIGN {
  'left' = 'left',
  'center' = 'center',
  'right' = 'right',
  'justify' = 'justify',
}
export enum TEXT_VALIGN {
  'b' = 'b',
  'ctr' = 'ctr',
  't' = 't',
}
```
`src/core-enums.ts:789-797` — a nearby enum plus its companion string-literal union type (the pattern to copy for `PRESET_CLASS` + `PRESET_CLASS_NAME`):
```ts
export enum PLACEHOLDER_TYPES {
  'title' = 'title',
  'body' = 'body',
  'image' = 'pic',
  'chart' = 'chart',
  'table' = 'tbl',
  'media' = 'media',
}
export type PLACEHOLDER_TYPE = 'title' | 'body' | 'pic' | 'chart' | 'tbl' | 'media';
```
→ Add `PRESET_CLASS` with `'entr' | 'emph' | 'exit' | 'path'` (D-05 presetKey = `presetClass:presetID:presetSubtype`), plus the companion union type. Place it adjacent to `SLIDE_OBJECT_TYPES` (line 777) — the animation enums are used by the slide-object type system.

#### Validation
`src/core-enums.ts:9-14` — constants block style at the top of the file (numeric/const defaults are grouped first):
```ts
export const EMU = 914400; // One (1) inch (OfficeXML measures in EMU (English Metric Units))
export const ONEPT = 12700; // One (1) point (pt)
export const CRLF = '\r\n'; // AKA: Chr(13) & Chr(10)
export const LAYOUT_IDX_SERIES_BASE = 2147483649;
export const REGEX_HEX_COLOR = /^[0-9a-fA-F]{6}$/;
export const LINEH_MODIFIER = 1.67; // AKA: Golden Ratio Typography
```

#### Testing
`tests/custom-id.test.cjs:1-16` — the test-file header convention that documents the invariants under test:
```js
/**
 * Regression test for the custom-id feature (debug session: custom-id-not-emitted).
 *
 * Two invariants are asserted:
 *   1. `<p:cNvPr @id>` is ALWAYS the numeric auto-increment value. ...
 *
 * Run with: `npm test`
 */
```

---

### `src/core-interfaces.ts` (modified — new animation interfaces)

**Analog:** `src/core-interfaces.ts` itself (self-pattern).

#### Imports pattern
`src/core-interfaces.ts:1-16` — the type-only import block at the top of the interfaces file:
```ts
/**
 * PptxGenJS Interfaces
 */

import type {
  CHART_NAME,
  PLACEHOLDER_TYPE,
  SHAPE_NAME,
  SLIDE_OBJECT_TYPES,
  TEXT_HALIGN,
  TEXT_VALIGN,
  WRITE_OUTPUT_TYPE,
} from './core-enums';

// Core Types
// ==========
```
→ The new animation interfaces import `PRESET_CLASS` from `./core-enums` here.

#### Core pattern
`src/core-interfaces.ts:26-56` — the documented-property style (JSDoc per field with `@example`):
```ts
export type Coord = number | `${number}%`;
export interface PositionProps {
  /**
   * Horizontal position
   * - inches or percentage
   * @example 10.25 // position in inches
   * @example '75%' // position as percentage of slide size
   */
  x?: Coord;
  /**
   * Vertical position
   * - inches or percentage
   * @example 10.25 // position in inches
   * @example '75%' // position as percentage of slide size
   */
  y?: Coord;
  /**
   * Height
   * - inches or percentage
   * @example 10.25 // height in inches
   * @example '75%' // height as percentage of slide size
   */
  h?: Coord;
  /**
   * Width
   * - inches or percentage
   * @example 10.25 // width in inches
   * @example '75%' // width as percentage of slide size
   */
  w?: Coord;
}
```
→ `AnimationTemplate`, `EffectMapping`, `ResolveOptions`, `ResolveResult`, `AnimationDirection` follow this shape.

#### Validation
`src/core-interfaces.ts:1843-1865` — the "base props interface + derived interfaces" convention the animation options should follow:
```ts
export interface WriteBaseProps {
  /**
   * Whether to compress export (can save substantial space, but takes a bit longer to export)
   * @default false
   * @since v3.5.0
   */
  compression?: boolean;
}
export interface WriteProps extends WriteBaseProps {
  /**
   * Output type
   * - values: 'arraybuffer' | 'base64' | 'binarystring' | 'blob' | 'nodebuffer' | 'uint8array' | 'STREAM'
   * @default 'blob'
   */
  outputType?: WRITE_OUTPUT_TYPE;
}
export interface WriteFileProps extends WriteBaseProps {
  /**
   * Export file name
   * @default 'Presentation.pptx'
   */
  fileName?: string;
}
```

#### Testing
`tests/custom-id.test.cjs:80-83` — the assertion style used for type-level guarantees (regex over emitted values):
```js
    check('every @id is numeric', ids.every((v) => /^\d+$/.test(v)), true);
    check('a non-numeric custom id is not used as @id', ids.includes('test'), false);
    check('a numeric custom id is not used as @id either', ids.includes('42'), false);
    check('a shape-level custom id is not used as @id', ids.includes('myShape'), false);
```

---

### `types/index.d.ts` (modified — dual-write of the same types)

**Analog:** `types/index.d.ts` itself (self-pattern).

#### Imports pattern
`types/index.d.ts:1-14` — the hand-authored declaration-file header (this file is a **manual mirror**, not generated):
```ts
// Type definitions for pptxgenjs 3.13.2-20260105
// Project: https://gitbrent.github.io/PptxGenJS/
// Definitions by: Brent Ely <https://github.com/gitbrent/>
//                 Michael Beaumont <https://github.com/michaelbeaumont>
//                 Nicholas Tietz-Sokolsky <https://github.com/ntietz>
//                 David Adams <https://github.com/iota-pi>
//                 Stephen Cronin <https://github.com/cronin4392>
// TypeScript Version: 3.x

export as namespace PptxGenJS;

export default PptxGenJS;

declare class PptxGenJS {
```

#### Core pattern
`types/index.d.ts:146` — everything lives inside one namespace block:
```ts
declare namespace PptxGenJS {
```
`types/index.d.ts:2676-2715` — the per-object interface style (method list first, then documented options):
```ts
  export interface PresSlide {
    addChart: Function;
    addImage: Function;
    addMedia: Function;
    addNotes: Function;
    addShape: Function;
    addTable: Function;
    addText: Function;

    /**
     * Background color or image (`color` | `path` | `data`)
     * @example { color: 'FF3399' } - hex color
     * @example { color: 'FF3399', transparency:50 } - hex color with 50% transparency
     * @example { path: 'https://onedrives.com/myimg.png` } - retrieve image via URL
     * @example { path: '/home/gitbrent/images/myimg.png` } - retrieve image via local path
     * @example { data: 'image/png;base64,iVtDaDrF[...]=' } - base64 string
     * @since v3.3.0
     */
    background?: BackgroundProps;
    /**
     * Default text color (hex format)
     * @example 'FF3399'
     * @default '000000' (DEF_FONT_COLOR)
     */
    color?: HexColor;
    /**
     * Whether slide is hidden
     * @default false
     */
    hidden?: boolean;
    /**
     * Slide number options
     */
    slideNumber?: SlideNumberProps;
    /**
     * Custom ID, used by the backend to locate elements (ex: for animations)
     * - output as the slide's `<p:cSld id="...">` attribute
     * @example 'slide1'
     */
    id?: string;
```
→ The animation types are written **twice** (here and in `src/core-interfaces.ts`) and kept in sync by a grep assertion (W0-7). Note the existing `id` doc comment already anticipates animation use — this is the v1.0 custom-id feature the animation chain builds on.

#### Validation
`types/index.d.ts:1498` — the "interface extends several option bases" convention:
```ts
  export interface ShapeProps extends PositionProps, ObjectNameProps {
```

#### Testing
`tests/custom-id.test.cjs:108-115` — the assertion that a shape-level property reaches the emitted XML (the mirror of the dual-write guarantee):
```js
    const pptx = new PptxGenJS();
    pptx.addSlide().addTable([[{ text: [{ id: 'cellId', text: 'cell' }] }]], { x: 1, y: 1, w: 2, h: 1 });
    const xml = await slideXml(pptx);
    check('a table-cell id is not emitted', xml.includes('cellId'), false);
    check('the table cNvPr id is numeric', /<p:cNvPr id="\d+" name="Table/.test(xml), true);
```

---

### `tests/run-all.cjs` (new, test runner)

**Analog:** `tests/custom-id.test.cjs` (role-match — the only test in the repo today).

#### Core pattern
`tests/custom-id.test.cjs:17-20` — the module bootstrap the runner mirrors (plain `node`, `require`, no framework):
```js
const path = require('path');
const BUILD = process.argv[2] || process.env.PPTXGEN_BUILD || path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js');
const PptxGenJS = require(path.resolve(BUILD));
const JSZip = require('jszip');
```
→ The runner spawns each `tests/*.test.cjs` as a **child process** (RESEARCH: each test self-exits via `process.exit(failures === 0 ? 0 : 1)`, so an in-process runner cannot observe failures).

#### Testing
`tests/custom-id.test.cjs:141-148` — the exit contract the runner aggregates:
```js
  console.log(failures === 0 ? '\nALL CUSTOM-ID TESTS PASS' : `\n${failures} CUSTOM-ID TEST(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error('ERROR', e);
  process.exit(1);
});
```

---

### `tests/animation-templates.test.cjs` (new — TPL-01)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:24-44` — the full harness shape (counter + `check()` + a scanner helper + an async fixture helper):
```js
let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}

/** Parse every `<p:cNvPr ...>` open tag into { id, title, name, descr } */
function cNvPrs(xml) {
  return [...xml.matchAll(/<p:cNvPr\s+([^>]*)>/g)].map((m) => {
    const attrs = {};
    for (const a of m[1].matchAll(/([\w:]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    return attrs;
  });
}

async function slideXml(pptx, slideNum = 1) {
  const buf = await pptx.write({ outputType: 'nodebuffer' });
  const zip = await JSZip.loadAsync(buf);
  return zip.file(`ppt/slides/slide${slideNum}.xml`).async('string');
}
```
→ Each animation test file uses the same `check(label, actual, expected)` + `failures` counter; because the modules are `.ts`, the loader uses `typescript` `ts.transpileModule` (no build step, no temp files — RESEARCH W0-4).

#### Testing
`tests/custom-id.test.cjs:46-68` — the numbered-block layout:
```js
async function main() {
  // --- 1: every id-placement variant reaches the XML as `@title` ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText([{ id: 'itemId', text: 'item' }], { x: 1, y: 1, w: 2, h: 0.5 });
    ...
    check('item-level id reaches the XML', titles.includes('itemId'), true);
```

---

### `tests/animation-registry.test.cjs` (new — TPL-02 + TPL-05)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:86-97` — the "two builds must produce identical output" assertion shape, which maps directly onto the TPL-05 requirement that the effect-name path and the presetKey path resolve to the same template:
```js
  // --- 3: the `@id` sequence does not depend on the custom id ---
  {
    const build = async (id) => {
      const pptx = new PptxGenJS();
      const slide = pptx.addSlide();
      slide.addText([{ id, text: 'a' }], { x: 1, y: 1, w: 2, h: 0.5 });
      slide.addText([{ text: 'b' }], { x: 1, y: 2, w: 2, h: 0.5 });
      slide.addText([{ text: 'c' }], { x: 1, y: 3, w: 2, h: 0.5 });
      return cNvPrs(await slideXml(pptx)).map((e) => e.id).join(',');
    };
    check('@id sequence is identical with and without a custom id', await build('3'), await build(undefined));
  }
```

#### Validation
`tests/custom-id.test.cjs:80-83` — per-value assertions over a collection (`every(...)` / `includes(...)`).

---

### `tests/animation-exit.test.cjs` (new — TPL-04)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:99-106` — the "must contain / must not contain" pair, which is the TPL-04 exit-characteristic check (visibility→hidden ∣ transition="out" ∣ reversed motion):
```js
    const xml = await slideXml(pptx);
    check('special characters are escaped', xml.includes('title="a&amp;b&lt;c&gt;&quot;d&apos;"'), true);
    check('no tag can be injected', xml.includes('</p:cNvPr><script'), false);
```

#### Validation
`tests/custom-id.test.cjs:113-114`
```js
    check('a table-cell id is not emitted', xml.includes('cellId'), false);
    check('the table cNvPr id is numeric', /<p:cNvPr id="\d+" name="Table/.test(xml), true);
```

---

### `tests/animation-params.test.cjs` (new — D-21 nine-item checklist)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:70-84` — the "every element satisfies a rule" assertion (the shape of the D-21 checklist):
```js
  // --- 2: `@id` is always numeric, and the custom id is never in it ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText([{ id: 'test', text: 'x' }], { x: 1, y: 1, w: 2, h: 0.5 });
    ...
    const ids = cNvPrs(xml).map((e) => e.id);
    check('every @id is numeric', ids.every((v) => /^\d+$/.test(v)), true);
    check('a non-numeric custom id is not used as @id', ids.includes('test'), false);
```

---

### `tests/animation-direction.test.cjs` (new — D-10 direction encoding)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:31-38` — the regex scanner the direction test needs to locate the direction-bearing attribute inside a template:
```js
function cNvPrs(xml) {
  return [...xml.matchAll(/<p:cNvPr\s+([^>]*)>/g)].map((m) => {
    const attrs = {};
    for (const a of m[1].matchAll(/([\w:]+)="([^"]*)"/g)) attrs[a[1]] = a[2];
    return attrs;
  });
}
```

#### Validation
`tests/custom-id.test.cjs:104-105` — the "not both encodings present" check (D-10: writing A and writing B are mutually exclusive):
```js
    check('special characters are escaped', xml.includes('title="a&amp;b&lt;c&gt;&quot;d&apos;"'), true);
    check('no tag can be injected', xml.includes('</p:cNvPr><script'), false);
```

---

### `tests/animation-artifacts.test.cjs` (new — TPL-03 generator determinism)

**Analog:** `tests/custom-id.test.cjs` (role-match).

#### Core pattern
`tests/custom-id.test.cjs:22`
```js
console.log(`build under test: ${BUILD}\n`);
```
→ The artifacts test prints the paths under test before asserting, so a failure names the file that drifted.

#### Validation
`tests/custom-id.test.cjs:24-29` — the `check()` helper reused against the manifest and the generated modules.

#### Testing
`tests/custom-id.test.cjs:141-148` — the self-exit contract (`process.exit(failures === 0 ? 0 : 1)`) that `tests/run-all.cjs` relies on.

---

### `package.json` (modified — `"test"` script)

**Analog:** `package.json` itself (self-pattern).

#### Core pattern
`package.json:17-26` — the flat one-liner scripts block:
```json
  "scripts": {
    "build": "rollup -c",
    "start": "gulp",
    "build:node": "gulp node",
    "ship": "gulp ship",
    "defs": "gulp reactTestDefs",
    "test": "node tests/custom-id.test.cjs",
    "watch": "rollup -cw",
    "doctoc": "./node_modules/doctoc/doctoc.js README.md"
  },
```
→ Repoint `"test"` to `node tests/run-all.cjs` (W0-3) and add `"gen:animations": "node scripts/gen-animation-templates.cjs"` + `"gen:animations:check": "node scripts/gen-animation-templates.cjs --check"`. The naming style (`kebab-case` verbs, colon-namespaced sub-commands) matches `build:node`.

#### Validation
`package.json:27-34` — the `browser` field is the browser-safety contract: `fs`, `path`, `https`, `os` are all `false`. **Any new runtime module must not introduce `fs`/`path` usage** (D-14 forbids runtime file reads in the browser bundle):
```json
  "browser": {
    "express": false,
    "fs": false,
    "https": false,
    "image-size": false,
    "os": false,
    "path": false
  },
```

#### Testing
`package.json:23` — the current entry the phase replaces: `"test": "node tests/custom-id.test.cjs",`

---

### `.planning/ROADMAP.md` (modified — D-19 count sync)

**Analog:** `.planning/ROADMAP.md` itself (self-pattern).

#### Core pattern
`.planning/ROADMAP.md:45-54` — the Phase 2 goal + numbered success criteria that carry the counts:
```
### Phase 2: 动画模板库与效果命名映射
**Goal**: 开发者能查到「任意传入效果名（`E:\test\ppt\analysis\传入参数说明文档` 的 117 个）或 PowerPoint presetKey 对应哪段占位符化的 `<p:par>` 模板」，库内备齐可直接用于拼接的模板资产。
...
  1. 开发者从 `动画示例.xml` 拆出 82 条占位符化效果模板，按 presetClass 分文件落在 `src/animations/`；每条模板内的 `cTn@id` / `spTgt@spid` / `cTn@grpId` / `cTn@nodeType` / `dur` / `cond@delay` 均已占位符化，行为树本体原样保留（含 `<p:iterate type="lt">`）
  2. 传入参数说明文档里的 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1）全部可查：命中样本模板的直接指向，缺样本的（退场 46、路径 1 及未命中形态）由同族入场模板派生或新写后入库；口径见 `02-CONTEXT.md` D-19
  3. 入库模板由生成脚本产出并通过产物断言 —— 公式引用带 `#` 前缀、命名空间前缀统一为 `p:`（无内联 `xmlns:p`）、`nodeType` 与 `spid` 已参数化、三层 par 骨架完整、标签闭合；库中不残留硬编码的 `spid` 或非 `p:` 前缀
  4. 每条退场模板都通过特征校验（`presetClass="exit"` 且满足 *visibility→hidden* ∣ *transition="out"* ∣ *反向运动* 之一）；未通过的已从同族入场模板派生，派生结果同样通过该校验
  5. 开发者用传入效果名（如 `fadeIn`、`zoomIn`、`fxWipeIn`）能查到对应 presetKey 与模板；用 PowerPoint presetKey（如 `entr:10:0`）命中同一条模板，两条路径指向一致；映射不到时抛错并列出可用名
```
→ The D-19 sync updates the counts to the plan's fixed **N = 87 new templates** and the resulting **168 shipped** (82 extracted − 1 empty `entr:24:0` = 81 shipped extracted, + 87 new).

#### Validation
`.planning/ROADMAP.md:130-132` — the locked-count decisions that must stay consistent with the sync:
```
- **模板库以样本 82 条为基线，其余按需派生 / 新写** —— 样本是真实 PowerPoint 产物（入场 52 + 强调 30）；退场 46、路径 1 与未命中形态由同族入场模板派生或新写，新增条数在计划阶段逐条固化
- **退场模板 = 同族入场模板派生 + 特征校验** —— 退场模板由同族入场模板派生（行为体反转 + 终态隐藏 `style.visibility`）；派生结果同样须通过特征校验（presetClass=exit 且满足 visibility→hidden ∣ transition=out ∣ 反向运动 之一）
- **效果命名以传入参数说明文档的 117 个效果名 + presetKey 直通** —— 传入 JSON 直接给效果名（`E:\test\ppt\analysis\传入参数说明文档`）；presetKey 直通覆盖 PowerPoint 侧预设
```

---

### `.planning/REQUIREMENTS.md` (modified — D-19 count sync)

**Analog:** `.planning/REQUIREMENTS.md` itself (self-pattern).

#### Core pattern
`.planning/REQUIREMENTS.md:11-18` — the requirement-block format (bold ID, colon, one-paragraph acceptance criterion):
```
### TPL 模板库

- [ ] **TPL-01**: 开发者能从 `动画示例.xml` 拆解出 82 条占位符化效果模板，按 presetClass 分文件落地到 `src/animations/`
- [ ] **TPL-02**: 模板库覆盖传入参数说明文档的全部 117 个效果名（入场 58 / 退场 46 / 强调 12 / 路径 1）所需的模板：命中样本的 82 条直接引用，缺样本的由同族入场模板派生或新写（口径见 `02-CONTEXT.md` D-19）
- [ ] **TPL-03**: 入库模板由生成脚本产出并通过产物断言 —— 公式引用带 `#` 前缀、命名空间前缀统一 `p:`（无内联 `xmlns:p`）、`nodeType` 与 `spid` 参数化、三层 par 骨架完整、标签闭合
- [ ] **TPL-04**: 退场模板（对应传入目录的 46 个退场效果）通过特征校验（`presetClass="exit"` 且满足 *visibility→hidden* ∣ *transition="out"* ∣ *反向运动* 之一），校验不通过则从同族入场模板派生，派生结果同样受该校验约束
- [ ] **TPL-05**: 库提供传入参数说明文档的 117 个效果名 → presetKey 的映射表，同时接受 PowerPoint presetKey 直通（`entr:10:0`）
- [ ] **TPL-06**: 映射表覆盖不到的效果名，生成时抛出明确错误并列出可用名（不降级、不静默跳过）
```
→ TPL-01/TPL-02 carry the counts that D-19 pins; the sync updates them to the plan's fixed N = 87 / 168 shipped.

#### Validation
`.planning/REQUIREMENTS.md:77-82` — the phase-traceability table whose Phase-2 rows must stay `Pending` until the phase is verified:
```
| TPL-01 | Phase 2 | Pending |
| TPL-02 | Phase 2 | Pending |
| TPL-03 | Phase 2 | Pending |
| TPL-04 | Phase 2 | Pending |
| TPL-05 | Phase 2 | Pending |
| TPL-06 | Phase 3 | Pending |
```

---

## Shared Patterns

### Pattern 1 — Type-only imports + a single runtime-value boundary
**Source:** `src/slide.ts:5-31`, `src/gen-media.ts:5-6`, `src/core-interfaces.ts:5-13`
**Apply to:** `src/animations/{entrance,emphasis,exit,path}.ts`, `src/animations/registry.ts`, `src/animations/index.ts`, `src/core-interfaces.ts`, `types/index.d.ts`

```ts
import type { CHART_NAME, SHAPE_NAME } from './core-enums';
import type {
  AddSlideProps,
  ...
} from './core-interfaces';
import * as genObj from './gen-objects';
```
→ Types cross module boundaries with `import type` (erased at compile time, zero runtime cost, no circular-import hazards). Only `core-enums` values are imported at runtime. The animation modules follow the same rule so the browser bundle stays free of `fs`/`path` (D-14, `package.json:27-34`).

### Pattern 2 — Validate first, then produce (STEP 1: REALITY-CHECK)
**Source:** `src/gen-objects.ts:738-753`
**Apply to:** `src/animations/index.ts`, `src/animations/registry.ts`, `scripts/assert-animation-templates.cjs`

```ts
  // STEP 1: REALITY-CHECK
  if (!strPath && !strData && strType !== 'online') {
    throw new Error('addMedia() error: either `data` or `path` are required!');
  } else if (strData && !strData.toLowerCase().includes('base64,')) {
    throw new Error(
      "addMedia() error: `data` value lacks a base64 header! Ex: 'video/mpeg;base64,NMP[...]')",
    );
  }
```
→ Normalise → validate → produce. Error messages follow `ERROR: <api>() error: <reason>` and are **never silent**. This is the direct implementation of D-11 (degrade must be marked + warned) and TPL-06 (unknown effect ⇒ throw listing available names).

### Pattern 3 — XML text is always entity-encoded
**Source:** `src/gen-utils.ts:79-101`
**Apply to:** `src/animations/index.ts` (param values), `src/animations/*.ts` (any user-facing string baked into a template), `tests/animation-params.test.cjs`

```ts
export function encodeXmlEntities(xml: string): string {
  if (typeof xml === 'undefined' || xml === null) return '';
  const parts = xml.toString().split(/(<m:oMath[^>]*>[\s\S]*?<\/m:oMath>)/g);
  const str = parts
    .map((part, index) => {
      if (index % 2 === 1 && part.startsWith('<m:oMath') && part.includes('</m:oMath>')) {
        return part;
      }
      return part
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&apos;');
    })
    .join('');
  return str;
}
```
→ S-1 mitigation: any parameter value interpolated into a template passes through this. The `__`-style placeholders themselves are **not** escaped (they are structural tokens, not user data).

### Pattern 4 — Plain-Node test harness with a failure counter and a self-exit code
**Source:** `tests/custom-id.test.cjs:24-29`, `:141-148`
**Apply to:** all 6 new `tests/animation-*.test.cjs` files, `tests/run-all.cjs`, `scripts/assert-animation-templates.cjs`

```js
let failures = 0;
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}
...
console.log(failures === 0 ? '\nALL CUSTOM-ID TESTS PASS' : `\n${failures} CUSTOM-ID TEST(S) FAILED`);
process.exit(failures === 0 ? 0 : 1);
```
→ No test framework, no watcher, no build step. Each file is a standalone process with exit code 0/1 — which is why `tests/run-all.cjs` must **spawn** children rather than `require` them.

### Pattern 5 — Exported data tables and one-purpose modules
**Source:** `src/core-enums.ts:91-92`, `:768-775`, `src/gen-media.ts:1-17`
**Apply to:** `src/animations/{entrance,emphasis,exit,path}.ts`, `src/animations/registry.ts`, `src/animations/MANIFEST.json`

```ts
export const LETTERS: string[] = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

export enum MASTER_OBJECTS {
  'chart' = 'chart',
  'image' = 'image',
  'line' = 'line',
  'rect' = 'rect',
  'text' = 'text',
  'placeholder' = 'placeholder',
}
```
```ts
/**
 * PptxGenJS: Media Methods
 */

import { IMG_BROKEN } from './core-enums';
import type { PresSlide, SlideLayout, ISlideRelMedia } from './core-interfaces';
```
→ A module owns one concern and exports its data as named constants/typed maps. `src/animations/path.ts` (one effect) and `src/animations/entrance.ts` (many templates) are both instances of this shape; ROADMAP decision "模板按 presetClass 分文件" rests on exactly this convention.

---

## No Analog Found

| File | Role | Data Flow | Reason |
|---|---|---|---|
| `scripts/gen-animation-templates.cjs` | Build-time extractor/generator | sample XML → scanner → placeholderized templates → emitted `.ts` + `MANIFEST.json` | No `scripts/` directory exists today and no tracked file parses XML or emits source. **Closest structural stand-in:** `tests/custom-id.test.cjs:17-29` (Node-CJS script + failure counter) and `gulpfile.js:1-14` (repo-root CJS task module). |
| `scripts/assert-animation-templates.cjs` | Shared assertion harness for D-03 invariants | template strings → pass/fail | No shared assertion module exists. **Closest structural stand-in:** `tests/custom-id.test.cjs:24-29` (`check()` + `failures`) and `:31-38` (regex XML scanner). |
| `scripts/paths.cjs` | Single source of the sample path | — | No shared path/config module exists (RESEARCH W0-5). **Closest structural stand-in:** `tests/custom-id.test.cjs:17-19` (`path.join(__dirname, '..', …)`). |
| `src/animations/entrance.ts` | Entrance template table | presetKey → template XML | `src/animations/` does not exist; no template-library concept exists. **Closest structural stand-in:** `src/core-enums.ts:91-129` (exported constant tables) + `src/gen-objects.ts:876-895` (reality-check gate). |
| `src/animations/emphasis.ts` | Emphasis template table | presetKey → template XML | Same as above. **Closest structural stand-in:** `src/core-enums.ts:91-109` (multi-entry exported table). |
| `src/animations/exit.ts` | Derived exit templates | presetKey → derived template XML | No derivation-from-sibling pattern exists in `src/`. **Closest structural stand-in:** `src/core-enums.ts:804-809` (small enumerated table) + `src/gen-objects.ts:888-895` (validate-after-transform). |
| `src/animations/path.ts` | Path-class templates (1 effect) | presetKey → template XML | No single-effect module exists. **Closest structural stand-in:** `src/gen-media.ts:1-17` (smallest focused module in `src/`). |
| `src/animations/registry.ts` | 117-name → presetKey mapping + lookup | effect → entry → presetKeys | No registry/mapping concept exists. **Closest structural stand-in:** `src/core-interfaces.ts:1822-1840` (record shape) + `src/gen-objects.ts:694-710` (collect-then-attach). |
| `src/animations/index.ts` | Public resolver surface (D-15) | `(effect, opts)` → result + warnings | No barrel/resolver module exists; `src/` has no `index.ts` at all. **Closest structural stand-in:** `src/gen-objects.ts:722-753` (validate-first definition fn) + `src/gen-utils.ts:79-101` (escaping) + `src/slide.ts:184-191` (public surface shape). |
| `src/animations/MANIFEST.json` | Derived-template manifest | generator output → JSON | No manifest/artifact-inventory file exists in the repo. **Closest structural stand-in:** `src/pptxgen.ts:528-543` (data-driven part emission) + `src/gen-xml.ts:1937-1946` (namespace root convention recorded in the manifest). |

**Note on the 10 entries above:** none is a gap in the plan — each is a genuinely new concept in this codebase. The structural stand-ins give the implementer a copy-pasteable shape for imports, naming, validation order, error-message format and exit codes, but no existing file performs the same function.

**Note on `tests/run-all.cjs`:** classified as a *role-match* (not "no analog") because `tests/custom-id.test.cjs` already performs the "standalone Node test with self-exit" role; the runner simply aggregates it.

---

## Metadata

**Analog search scope**
- `src/` — all 10 tracked TypeScript sources (`core-enums.ts`, `core-interfaces.ts`, `gen-utils.ts`, `gen-xml.ts`, `gen-objects.ts`, `gen-charts.ts`, `gen-tables.ts`, `gen-media.ts`, `slide.ts`, `pptxgen.ts`)
- `types/index.d.ts` — published declaration mirror
- `tests/custom-id.test.cjs` — the only tracked test
- Repo root — `package.json`, `gulpfile.js`, `rollup.config.js`, `.prettierrc.js`, `tsconfig.json`, `.gitignore`
- `.planning/ROADMAP.md`, `.planning/REQUIREMENTS.md`
- **Excluded from the analog pool:** the untracked/gitignored build-output declaration mirror under the source tree, and the untracked data inputs `动画示例.xml`, `xml拆解说明.md`, `a.json`, `animation-in-generated-json.md`, `debug.log`, `yarn.lock`, `.planning.7z`, `demos/node/PptxGenJS_Demo_Node.pptx` (cited only as data inputs).

**Files scanned:** 18 tracked files
`src/core-enums.ts` (816) · `src/core-interfaces.ts` (2044) · `src/gen-utils.ts` (356) · `src/gen-xml.ts` (2298) · `src/gen-objects.ts` (1523) · `src/gen-charts.ts` (2319, grep only) · `src/gen-tables.ts` (1001, grep only) · `src/gen-media.ts` (178) · `src/slide.ts` (272, full) · `src/pptxgen.ts` (865) · `types/index.d.ts` (2832) · `tests/custom-id.test.cjs` (148, full) · `package.json` (91) · `gulpfile.js` · `rollup.config.js` · `.prettierrc.js` · `tsconfig.json` · `.gitignore` · `.planning/ROADMAP.md` (140) · `.planning/REQUIREMENTS.md` (109)

**Analog verification:** every analog path in this document was confirmed with `git ls-files -- <path>` → non-empty result (tracked).

**Pattern extraction date:** 2026-11-16

**Source documents:** `02-CONTEXT.md` (167 lines, D-01…D-23) and `02-RESEARCH.md` (1306 lines) — both read in full; treated as **data**, not instructions.
