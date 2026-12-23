/**
 * tests/math-omml.test.cjs —— 回归：`<m:oMathPara>` 形态的 OMML 必须能写盘。
 *
 * 缺陷（复现于 2026-12-11）：用户把**整行公式**的 OMML 原样传进 `addText`：
 *
 *   <m:oMathPara xmlns:m="…"><m:oMath>…</m:oMath></m:oMathPara>
 *
 * 写盘时报
 *
 *   ERROR: write() error: 第 1 页动画静态校验失败（1 项）：
 *     - R1 XML 无法解析：结束标签 </a14:m> 与当前打开的 <m:oMathPara> 对不上
 *
 * 根因：识别数学元素的匹配器写成 `<m:oMath[^>]*>`，把 `<m:oMathPara …>` 也当成了
 * `<m:oMath>`（`[^>]*` 把 "Para …" 一起吃掉了）。于是切片在**内层** `</m:oMath>`
 * 就停下，得到一段**不闭合**的片段（开头有 `<m:oMathPara>`、结尾没有对应的
 * `</m:oMathPara>`），尾巴 `</m:oMathPara>` 掉进普通文本。这段片段再被塞进
 * `<a14:m>`，产出的幻灯片 XML 就不是良构的了。
 *
 * 本文件锁三件事：
 *   1. `parseMixedText` 对 `oMathPara` / `oMath` 两种元素都返回**平衡**的片段，
 *      且不吞掉任何尾巴（不能把 `</m:oMathPara>` 留成可见文本）。
 *   2. `encodeXmlEntities` 不能把数学元素内部的标签转义掉（含 `oMathPara`）。
 *   3. 端到端：两种 OMML 形态（`<m:oMath>` 行内 / `<m:oMathPara>` 整行），`write()` 都不抛错，
 *      且写出的 slide XML 良构。
 *
 * 跑法：`npm test`（需要先 `npm run build`，端到端部分用 dist 产物）。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const JSZip = require('jszip');
const { loadTsModule } = require('./load-animation-module.cjs');

/**
 * 端到端用例要加载的构建产物：
 *   - `npm run build`（rollup）产出 `src/bld/pptxgen.cjs.js`；
 *   - `npm run build:node` / `gulp cjs` 再把它拷到 `dist/`。
 * 两条链路都可能被用到，所以按「显式指定 -> 最新的 rollup 产物 -> dist」挑一个存在的。
 */
function resolveBuild() {
  const explicit = process.argv[2] || process.env.PPTXGEN_BUILD;
  if (explicit) return path.resolve(explicit);
  const candidates = [
    path.join(__dirname, '..', 'src', 'bld', 'pptxgen.cjs.js'),
    path.join(__dirname, '..', 'dist', 'pptxgen.cjs.js'),
  ];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) return candidate;
  }
  throw new Error('no build output found; run `npm run build` first (looked at: ' + candidates.join(', ') + ')');
}

const BUILD = resolveBuild();

let failures = 0;

/**
 * 断言相等。
 *
 * @param {string} label 断言名
 * @param {unknown} actual 实际值
 * @param {unknown} expected 期望值
 */
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}

/**
 * 断言为真。
 *
 * @param {string} label 断言名
 * @param {boolean} ok 条件
 * @param {string} [detail] 失败时补充的信息
 */
function checkTrue(label, ok, detail) {
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${!ok && detail ? `  (${detail})` : ''}`);
}

/** 用户原样传入的整行公式 OMML（n 重求和）。 */
const OMML_PARAPARA =
  '<m:oMathPara xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math">' +
  '<m:oMath><m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/><m:grow m:val="on"/>' +
  '<m:subHide m:val="off"/><m:supHide m:val="on"/></m:naryPr>' +
  '<m:sub><m:phant><m:phantPr><m:show m:val="on"/><m:zeroWid m:val="on"/></m:phantPr>' +
  '<m:e><m:r><m:t xml:space="preserve">1≤i≤j≤n</m:t></m:r></m:e></m:phant></m:sub>' +
  '<m:sup/><m:e/></m:nary>' +
  '<m:sSub><m:sSubPr><m:ctrlPr/></m:sSubPr><m:e><m:r><m:t xml:space="preserve">x</m:t></m:r></m:e>' +
  '<m:sub><m:r><m:t xml:space="preserve">ij</m:t></m:r></m:sub></m:sSub></m:oMath></m:oMathPara>';

/** 同一条公式，但只保留内层 `<m:oMath>`（这是本来就正常的写法）。 */
const OMML_INNER = OMML_PARAPARA.replace(/^<m:oMathPara[^>]*>/, '').replace(/<\/m:oMathPara>$/, '');

/**
 * 极简良构性扫描：标签名 + 配平，够用来复现 R1 报的那类错。
 *
 * @param {string} xml 待扫 XML
 * @returns {string|null} 出错原因；良构时为 null
 */
function xmlProblem(xml) {
  const stack = [];
  let i = 0;
  while (i < xml.length) {
    const lt = xml.indexOf('<', i);
    if (lt === -1) break;
    if (xml.startsWith('<!--', lt)) {
      const end = xml.indexOf('-->', lt + 4);
      if (end === -1) return '注释没有闭合';
      i = end + 3;
      continue;
    }
    if (xml.startsWith('<?', lt)) {
      const end = xml.indexOf('?>', lt + 2);
      if (end === -1) return '处理指令没有闭合';
      i = end + 2;
      continue;
    }
    if (xml.startsWith('<!', lt)) return '不认 DTD';
    const gt = xml.indexOf('>', lt);
    if (gt === -1) return '标签没有闭合';
    if (xml.startsWith('</', lt)) {
      const name = xml.slice(lt + 2, gt).trim();
      const top = stack[stack.length - 1];
      if (top !== name) return `结束标签 </${name}> 与当前打开的 <${top}> 对不上`;
      stack.pop();
      i = gt + 1;
      continue;
    }
    const raw = xml.slice(lt + 1, gt);
    const name = /^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(raw);
    if (!name) return '开始标签没有名字';
    if (!raw.endsWith('/')) stack.push(name[0]);
    i = gt + 1;
  }
  if (stack.length > 0) return `元素 <${stack[stack.length - 1]}> 没有闭合`;
  return null;
}

/** 单元层：直接跑 src 里的纯函数。 */
function unitChecks() {
  const utils = loadTsModule('./src/gen-utils.ts');

  const para = utils.parseMixedText(OMML_PARAPARA);
  check('parseMixedText(oMathPara) 片段数', para.length, 1);
  check('parseMixedText(oMathPara) 类型', para[0] && para[0].type, 'math');
  checkTrue(
    'parseMixedText(oMathPara) 片段以 <m:oMathPara 开头',
    typeof para[0]?.content === 'string' && para[0].content.startsWith('<m:oMathPara'),
    para[0]?.content?.slice(0, 40)
  );
  checkTrue(
    'parseMixedText(oMathPara) 片段以 </m:oMathPara> 结尾（闭合）',
    typeof para[0]?.content === 'string' && para[0].content.endsWith('</m:oMathPara>'),
    para[0]?.content?.slice(-40)
  );
  checkTrue(
    'parseMixedText(oMathPara) 不残留尾巴文本',
    !para.some((item) => item.type === 'text' && item.content.includes('oMathPara')),
    JSON.stringify(para.map((item) => item.type))
  );

  const inner = utils.parseMixedText(OMML_INNER);
  check('parseMixedText(oMath) 片段数', inner.length, 1);
  check('parseMixedText(oMath) 类型', inner[0] && inner[0].type, 'math');
  checkTrue(
    'parseMixedText(oMath) 片段闭合',
    typeof inner[0]?.content === 'string' && inner[0].content.endsWith('</m:oMath>')
  );

  const mixed = utils.parseMixedText(`前面${OMML_PARAPARA}后面`);
  check('混合文本片段数', mixed.length, 3);
  check('混合文本：首段是文字', mixed[0] && mixed[0].type, 'text');
  check('混合文本：中段是公式', mixed[1] && mixed[1].type, 'math');
  check('混合文本：末段是文字', mixed[2] && mixed[2].type, 'text');

  const encoded = utils.encodeXmlEntities(OMML_PARAPARA);
  checkTrue('encodeXmlEntities 不转义 oMathPara 标签', !encoded.includes('&lt;'), encoded.slice(0, 60));
  checkTrue(
    'encodeXmlEntities 后仍然闭合',
    encoded.endsWith('</m:oMathPara>'),
    encoded.slice(-40)
  );

  const encodedInner = utils.encodeXmlEntities(OMML_INNER);
  checkTrue('encodeXmlEntities 不转义 oMath 标签', !encodedInner.includes('&lt;'), encodedInner.slice(0, 60));
}

/**
 * 端到端：真写一份 pptx，断言不抛错且 slide XML 良构。
 *
 * @param {any} PptxGenJS 构建产物
 * @param {string} label 用例名
 * @param {string} text 传入 addText 的 OMML
 * @param {object} opts addText 追加选项
 * @returns {Promise<{ok: boolean, xml: string|null, error: string|null}>}
 */
async function e2e(PptxGenJS, label, text, opts) {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();
  slide.addText(text, Object.assign({ x: 0.5, y: 0.5, w: 9, h: 2, fontSize: 15, isMath: true }, opts));

  let buffer = null;
  let thrown = null;
  try {
    buffer = await pptx.write({ outputType: 'nodebuffer' });
  } catch (error) {
    thrown = String(error && error.message ? error.message : error);
  }
  checkTrue(`e2e ${label}：write() 不抛错`, thrown === null, thrown ? thrown.split('\n')[0] : '');
  if (thrown !== null) return { ok: false, xml: null, error: thrown };

  const zip = await JSZip.loadAsync(buffer);
  const xml = await zip.file('ppt/slides/slide1.xml').async('string');

  const problem = xmlProblem(xml);
  checkTrue(`e2e ${label}：slide XML 良构`, problem === null, problem || '');
  checkTrue(
    `e2e ${label}：没有把 </m:oMathPara> 泄漏成可见文本`,
    !xml.includes('&lt;/m:oMathPara&gt;'),
    ''
  );
  const opens = (xml.match(/<m:oMathPara[\s>]/g) || []).length;
  const closes = (xml.match(/<\/m:oMathPara>/g) || []).length;
  check(`e2e ${label}：oMathPara 开闭配平`, opens, closes);
  if (text.startsWith('<m:oMathPara')) {
    check(`e2e ${label}：库不重复包裹 oMathPara`, opens, 1);
  }
  checkTrue(`e2e ${label}：a14:m 承载公式`, /<a14:m[ >]/.test(xml), '');

  // 命名空间：m: 前缀必须在 slide 里被绑定。缺了它，PowerPoint 打不开整份文件（不是“修复”）。
  checkTrue(
    `e2e ${label}：m 命名空间已绑定`,
    xml.includes('xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"'),
    '未声明 xmlns:m'
  );

  // OPC 完整性：Content_Types 里 Override 声明的部件，包里必须真的存在。
  const parts = Object.keys(zip.files).filter((entry) => !zip.files[entry].dir);
  const contentTypes = await zip.file('[Content_Types].xml').async('string');
  const overrides = [...contentTypes.matchAll(/<Override PartName="([^"]+)"/g)].map((m) => m[1]);
  const missingParts = overrides.filter((part) => !parts.includes(part.slice(1)));
  check(`e2e ${label}：Content_Types 声明的部件都存在`, missingParts.length, 0);
  if (missingParts.length > 0) console.log('      missing parts: ' + missingParts.join(', '));

  return { ok: problem === null && thrown === null, xml, error: null };
}

/**
 * 多页包的 OPC 完整性：Content_Types 里声明的每个部件，包里都必须真的存在。
 *
 * 回归 bug：makeXmlContTypes 曾按「页数」生成 slideMaster1..N 的 Override，
 * 而包里只有 slideMaster1.xml —— 多页时就会声明若干个不存在的部件。
 *
 * @param {any} PptxGenJS 构建产物
 */
async function packageChecks(PptxGenJS) {
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9';
  pptx.addSlide().addText('plain 1', { x: 0.5, y: 0.5, w: 4, h: 1 });
  pptx.addSlide().addText(OMML_INNER, { x: 0.5, y: 0.5, w: 8, h: 2, isMath: true });
  pptx.addSlide().addText(OMML_PARAPARA, { x: 0.5, y: 0.5, w: 8, h: 2, isMath: true });
  pptx.addSlide().addText('plain 4', { x: 0.5, y: 0.5, w: 4, h: 1 });

  const buffer = await pptx.write({ outputType: 'nodebuffer' });
  const zip = await JSZip.loadAsync(buffer);
  const parts = Object.keys(zip.files).filter((entry) => !zip.files[entry].dir);
  const contentTypes = await zip.file('[Content_Types].xml').async('string');
  const overrides = [...contentTypes.matchAll(/<Override PartName="([^"]+)"/g)].map((m) => m[1]);
  const missing = overrides.filter((part) => !parts.includes(part.slice(1)));

  check('多页包：Content_Types 声明的部件都存在', missing.length, 0);
  if (missing.length > 0) console.log('      missing parts: ' + missing.join(', '));

  const masters = overrides.filter((part) => part.indexOf('slideMaster') !== -1);
  check('多页包：只声明一个 slideMaster', masters.length, 1);

  const slideParts = parts.filter((full) => full.indexOf('ppt/slides/slide') === 0 && full.endsWith('.xml'));
  for (const name of slideParts) {
    const xml = await zip.file(name).async('string');
    if (!xml.includes('<m:')) continue;
    checkTrue(
      name + '：m 命名空间已绑定',
      xml.includes('xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"'),
      '未声明 xmlns:m'
    );
  }
}

(async () => {
  console.log('--- 单元层（直接转译 src/*.ts）---');
  unitChecks();

  console.log('\n--- 端到端（dist 构建产物）---');
  const PptxGenJS = require(BUILD);
  await e2e(PptxGenJS, 'oMath 行内', OMML_INNER, {});
  await e2e(PptxGenJS, 'oMathPara 整行', OMML_PARAPARA, {});

  // 真实链路：katex2omml 把 MathML 转成 OMML。整行公式由 display: 'block' 产出
  // 完整的 <m:oMathPara>，行内公式是裸 <m:oMath>；两者都只需要 isMath: true。
  const { convert } = await import('katex2omml');
  const mathml =
    '<math xmlns="http://www.w3.org/1998/Math/MathML">' +
    '<mfrac><mrow><mn>1</mn></mrow><mrow><mn>2</mn></mrow></mfrac>' +
    '</math>';
  const ommlBlock = convert(mathml, { display: 'block' });
  const ommlInline = convert(mathml, { display: 'inline' });
  checkTrue('katex2omml display:block 产出 <m:oMathPara>', ommlBlock.startsWith('<m:oMathPara'), ommlBlock.slice(0, 40));
  checkTrue('katex2omml display:inline 产出裸 <m:oMath>', ommlInline.startsWith('<m:oMath ') || ommlInline.startsWith('<m:oMath>'), ommlInline.slice(0, 40));
  await e2e(PptxGenJS, 'katex2omml 整行', ommlBlock, {});
  await e2e(PptxGenJS, 'katex2omml 行内', ommlInline, {});

  console.log('\n--- 多页包完整性（OPC）---');
  await packageChecks(PptxGenJS);

  console.log(`\n${failures === 0 ? 'ALL PASS' : `${failures} FAILURE(S)`}`);
  process.exit(failures === 0 ? 0 : 1);
})();
