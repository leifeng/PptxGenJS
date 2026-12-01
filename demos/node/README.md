# Node.js Demo

## Regular Node Demo

### Usage

Generate a simple presentation.

```bash
node demo.js
```

Generate a presentation with all demo objects (like the browser demo).

```bash
node demo.js All
```

Generate a presentation with selected demo objects (e.g.: 'Table', 'Text', etc.).  
(See `../common/demos.js` for all tests)

```bash
node demo.js Text
```

## Stream Demo

The `demo_stream.js` file requires the `express` package to demonstrate streaming.

### Usage

```bash
node demo_stream.js
```

Then visit `http://localhost:3000/` on a local web browser to download the streamed file.

## Animation Demo (Phase 4)

Generates `PptxGenJS_Animation_Demo.pptx` for manually checking the animation
engine (`<p:timing>` assembly) in real PowerPoint.

### Usage

```bash
node demo_animation.js
```

Then open `PptxGenJS_Animation_Demo.pptx` in PowerPoint and press `F5`.

The deck has 4 targeted pages (UAT-1..UAT-3b: two effects on one shape,
`click + meantime` sequencing, entrance vs exit `fill` polarity) followed
by one page per registered effect (103 instance keys from
`src/animations/registry.ts`). Each page animates exactly one shape.

Effect names are **instance keys** (`entrance_fade`, `entrance_fly_left`,
`exit_zoom_out_bottom`, …) — direction is folded into the key name, there is
no separate `direction` field and no `params` face. The same 103 keys are the
upstream `pptist-react` catalog (`pptist-react/doc/animation-names.json`), so
an upstream `animations[]` array can be passed through as-is.

The script loads the local engine source in-process (via
`tests/load-animation-module.cjs`), so it needs no prior `npm run build` and does
not use the stale `dist/` bundle. The deck is written through
`slide.addAnimation()` + `pptx.writeFile()`; the library injects
`<p:timing>` into `slideN.xml` itself (child order `cSld → clrMapOvr →
transition → timing`), so the script no longer post-processes the `.pptx`.

The console prints, per page, the `<p:bldP>` / `nodeType` / `fill` facts plus the
engine's approximation/downgrade warnings, and runs a self-check over every
written `slideN.xml` (tag balance, namespace prefixes, `spid` targets, unique
`cTn id`s).

## Minimal Animation Demo

`demo_animation_minimal.js` is the smallest possible animation case: one page,
one shape, one `entrance_fade` effect.

```bash
node demo_animation_minimal.js
```

Output: `PptxGenJS_Animation_Minimal.pptx`. The console prints the injected
`<p:timing>` facts (exactly one `<p:timing>`, `nodeType="clickEffect"`, one
`<p:bldP spid="3" grpId="0" animBg="1"/>`).

## Basic Animation Demo (no direction variants)

`demo_animation_basic.js` generates one page per **basic (directionless)**
effect — the registry effects whose key carries no direction token
(`entrance_fade`, `entrance_zoom_in`, `entrance_box_in`,
`emphasis_teeter`, …). Directional variants (`entrance_fly_left`,
`entrance_wipe_bottom`, `exit_zoom_out_bottom`, …) are excluded.

> The direction/params selection predicates in that script were written against
> the pre-corpus registry (`direction` / `directionEncoding` fields, which are
> now retired). Verify its filter against the current `registry.ts` before
> trusting the page count.

```bash
node demo_animation_basic.js
```

Output: `PptxGenJS_Animation_Basic.pptx` (38 pages). Open in PowerPoint and press
`F5` to step through them.

