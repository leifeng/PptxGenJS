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
`<p:timing>` facts (exactly one `<p:timing>`, `nodeType="clickEffect"`) and the
engine's static-validation result.

`demo_animation_minimal.cjs` is the same case in CommonJS, loading the built
`dist/pptxgen.cjs.js` instead of the TypeScript source — run it after
`npm run build` to check the published bundle:

```bash
node demo_animation_minimal.cjs
```

> `<p:bldP>` is **not** emitted by default (D3-33 / D3-34): real PowerPoint
> shape-level animations carry no `<p:bldLst>` on any of the 104 corpus pages,
> so the engine only writes one behind an internal switch.

## Basic Animation Demo (no direction variants)

`demo_animation_basic.js` generates one page per **basic (directionless)**
effect. Direction is decided by the corpus header, not by a registry field:
the script reads every `specs/wps-office-animation/动画XML配置/*.xml`,
keeps the keys whose `方向/变体` field is `无`, and animates exactly those.

That yields 12 effects: `entrance_appear`, `entrance_fade`,
`entrance_dissolve`, `entrance_bounce`, `entrance_spinner`, `entrance_ascend`,
`entrance_descend`, `entrance_fadedswivel`, `exit_fade`, `path_right`,
`emphasis_teeter`, `emphasis_blink`. Every directional variant
(`entrance_fly_left`, `entrance_wipe_bottom`, `exit_zoom_out_bottom`, …) is
excluded.

> Direction lives in the **corpus header**, not in `registry.ts`. The
> `direction` / `directionEncoding` registry fields are retired: every entry
> carries `direction: undefined` and `directionEncoding: 'none'`, so filtering
> on them silently selects all 103 effects instead of the 12 directionless ones.

Duration comes from template capability: zero-chain templates
(`chainLength === 0`, e.g. `entrance_appear`) only accept the native 1 ms,
everything else gets 500 ms.

```bash
node demo_animation_basic.js
```

Output: `PptxGenJS_Animation_Basic.pptx` (12 pages). Open in PowerPoint and press
`F5` to step through them.

## Two Elements, Two Animations

`demo_two_texts.js` animates two text boxes on one page, each with its own
effect, and demonstrates that the library merges them into a single
`<p:timing>`:

```bash
node demo_two_texts.js
```

`text-a` gets `entrance_fade` (500 ms) and `text-b` gets `entrance_fly_bottom`
(700 ms), both on `click` — so `F5` needs two clicks. Each `addAnimation()`
accumulates into the page's entry list; the library assigns unique `cTn id`s
and per-effect `grpId`s and injects one `<p:timing>` at write time. Nothing
post-processes the `.pptx`.

Output: `PptxGenJS_Two_Texts.pptx`. The console re-reads the written
`slide1.xml` and self-checks there is exactly one `<p:timing>`, two effect
segments, two click groups, unique `cTn id`s, unique `grpId`s, and two distinct
`spid` targets that exist on the page.

