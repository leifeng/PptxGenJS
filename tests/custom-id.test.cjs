/**
 * Regression test for the custom-id feature (debug session: custom-id-not-emitted).
 *
 * Two invariants are asserted:
 *   1. `<p:cNvPr @id>` is ALWAYS the numeric auto-increment value. ECMA-376 types it as
 *      `ST_DrawingElementId` (unsignedInt) and PowerPoint REFUSES TO OPEN a deck whose
 *      cNvPr id is not numeric (measured with PowerPoint 15.0: COM `Presentations.Open`
 *      -> E_FAIL for every non-numeric value).
 *   2. The user's custom id travels in the sibling `@title` attribute, never in `@id`.
 *
 * Run with: `npm test`
 *
 * Optionally point it at another build to compare:
 *   node tests/custom-id.test.cjs [path/to/pptxgen.cjs.js]
 *   PPTXGEN_BUILD=... node tests/custom-id.test.cjs
 */
const path = require('path');
const BUILD = process.argv[2] || process.env.PPTXGEN_BUILD || path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js');
const PptxGenJS = require(path.resolve(BUILD));
const JSZip = require('jszip');

console.log(`build under test: ${BUILD}\n`);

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

async function main() {
  // --- 1: every id-placement variant reaches the XML as `@title` ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText([{ id: 'itemId', text: 'item' }], { x: 1, y: 1, w: 2, h: 0.5 });
    slide.addText([{ text: 'item options' }], { id: 'shapeId', x: 1, y: 2, w: 2, h: 0.5 });
    slide.addText([{ text: 'no id' }], { x: 1, y: 3, w: 2, h: 0.5 });
    slide.addText([{ id: 'loses', text: 'both' }], { id: 'wins', x: 1, y: 4, w: 2, h: 0.5 });
    slide.addText([{ text: 'x', options: { id: 'itemOptId' } }], { x: 1, y: 5, w: 2, h: 0.5 });
    slide.addText([{ text: 'first' }, { id: 'laterItemId', text: 'second' }], { x: 1, y: 6, w: 2, h: 0.5 });
    slide.addShape(pptx.ShapeType.rect, { id: 'addShapeId', x: 4, y: 1, w: 1, h: 1 });

    const xml = await slideXml(pptx);
    const titles = cNvPrs(xml).map((e) => e.title);
    check('item-level id reaches the XML', titles.includes('itemId'), true);
    check('shape-level id reaches the XML', titles.includes('shapeId'), true);
    check('item options.id reaches the XML', titles.includes('itemOptId'), true);
    check('a later item id reaches the XML', titles.includes('laterItemId'), true);
    check('addShape id reaches the XML', titles.includes('addShapeId'), true);
    check('shape-level id wins over item id', titles.includes('wins'), true);
    check('the losing item id is not emitted', titles.includes('loses'), false);
  }

  // --- 2: `@id` is always numeric, and the custom id is never in it ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText([{ id: 'test', text: 'x' }], { x: 1, y: 1, w: 2, h: 0.5 });
    slide.addText([{ id: '42', text: 'y' }], { x: 1, y: 2, w: 2, h: 0.5 });
    slide.addShape(pptx.ShapeType.rect, { id: 'myShape', x: 4, y: 1, w: 1, h: 1 });

    const xml = await slideXml(pptx);
    const ids = cNvPrs(xml).map((e) => e.id);
    check('every @id is numeric', ids.every((v) => /^\d+$/.test(v)), true);
    check('a non-numeric custom id is not used as @id', ids.includes('test'), false);
    check('a numeric custom id is not used as @id either', ids.includes('42'), false);
    check('a shape-level custom id is not used as @id', ids.includes('myShape'), false);
  }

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

  // --- 4: XML-special characters in the id are escaped, never injected ---
  {
    const pptx = new PptxGenJS();
    pptx.addSlide().addText([{ id: 'a&b<c>"d\'', text: 'x' }], { x: 1, y: 1, w: 2, h: 0.5 });
    const xml = await slideXml(pptx);
    check('special characters are escaped', xml.includes('title="a&amp;b&lt;c&gt;&quot;d&apos;"'), true);
    check('no tag can be injected', xml.includes('</p:cNvPr><script'), false);
  }

  // --- 5: a table cell has no `<p:cNvPr>` of its own, so a cell id is ignored ---
  {
    const pptx = new PptxGenJS();
    pptx.addSlide().addTable([[{ text: [{ id: 'cellId', text: 'cell' }] }]], { x: 1, y: 1, w: 2, h: 1 });
    const xml = await slideXml(pptx);
    check('a table-cell id is not emitted', xml.includes('cellId'), false);
    check('the table cNvPr id is numeric', /<p:cNvPr id="\d+" name="Table/.test(xml), true);
  }

  // --- 6: images and charts carry a custom id too ---
  //     (addImageDefinition rebuilds its options object field-by-field, so `id` must be
  //      copied explicitly or it is silently dropped before reaching the XML)
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    const png =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
    slide.addImage({ data: png, id: 'imageId', x: 1, y: 1, w: 1, h: 1 });
    slide.addChart(pptx.ChartType.bar, [{ name: 'x', labels: ['a'], values: [1] }], {
      id: 'chartId',
      x: 3,
      y: 1,
      w: 3,
      h: 2,
    });

    const xml = await slideXml(pptx);
    const entries = cNvPrs(xml);
    check('addImage id reaches the XML', entries.map((e) => e.title).includes('imageId'), true);
    check('addChart id reaches the XML', entries.map((e) => e.title).includes('chartId'), true);
    check('every @id is still numeric (image + chart)', entries.every((e) => /^\d+$/.test(e.id)), true);
  }

  console.log(failures === 0 ? '\nALL CUSTOM-ID TESTS PASS' : `\n${failures} CUSTOM-ID TEST(S) FAILED`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((e) => {
  console.error('ERROR', e);
  process.exit(1);
});
