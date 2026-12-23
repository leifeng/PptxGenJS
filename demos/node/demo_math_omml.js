/*
 * NAME: demo_math_omml.js
 * DESC: 用 katex2omml 把 MathML 转成 OMML 后交给 PptxGenJS 渲染公式（行内 <m:oMath> 与整行 <m:oMathPara>）。
 *
 * USAGE: 在 demos/node 目录下运行
 *          node demo_math_omml.js
 *        依赖 `demos/node/node_modules/hcpptxgenjs`（由仓库根的 `gulp node` 拷入最新构建）
 *        与仓库根安装的 `katex2omml`。
 *
 * 要点：
 *   - `isMath: true` 必须保留：否则 OMML 片段会被当成普通文本转义成可见尖括号。
 *   - 行内还是整行由传给 katex2omml 的 `display` 决定：
 *       convert(mathml)                        -> <m:oMath>…</m:oMath>            行内
 *       convert(mathml, { display: 'block' })  -> <m:oMathPara>…</m:oMathPara>  整行
 *   - PptxGenJS 不再提供 `mathBlock`：OMML 原样放进 <a14:m>，不再替调用方包裹 <m:oMathPara>。
 */

import pptxgen from "hcpptxgenjs";
import { convert } from "katex2omml";

const exportName = "PptxGenJS_Math_OMML_Demo";

// ============================================================================
// 公式的 MathML 输入（实际项目里可由 KaTeX `renderToString(latex, { output: 'mathml' })` 产出）
// ============================================================================
// ∑_{1≤i≤j≤n} x_ij
const MATHML_SUM = `<math xmlns="http://www.w3.org/1998/Math/MathML">
  <mrow>
    <munderover>
      <mo>∑</mo>
      <mrow><mn>1</mn><mo>≤</mo><mi>i</mi><mo>≤</mo><mi>j</mi><mo>≤</mo><mi>n</mi></mrow>
      <mi></mi>
    </munderover>
    <msub><mi>x</mi><mrow><mi>i</mi><mi>j</mi></mrow></msub>
  </mrow>
</math>`;

// 二次方程求根公式：(-b ± √(b² - 4ac)) / 2a
const MATHML_QUADRATIC = `<math xmlns="http://www.w3.org/1998/Math/MathML">
  <mfrac>
    <mrow>
      <mo>−</mo><mi>b</mi><mo>±</mo>
      <msqrt>
        <mrow><msup><mi>b</mi><mn>2</mn></msup><mo>−</mo><mn>4</mn><mi>a</mi><mi>c</mi></mrow>
      </msqrt>
    </mrow>
    <mrow><mn>2</mn><mi>a</mi></mrow>
  </mfrac>
</math>`;

// 整行公式：display: 'block' -> 完整 <m:oMathPara>…</m:oMathPara>
const OMML_SUM_PARA = convert(MATHML_SUM, { display: "block" });
// 行内公式：display: 'inline' -> 裸 <m:oMath>…</m:oMath>
const OMML_SUM_INLINE = convert(MATHML_SUM, { display: "inline" });
// 二次方程求根公式，整行
const OMML_QUADRATIC_PARA = convert(MATHML_QUADRATIC, { display: "block" });

// ============================================================================

const pptx = new pptxgen();
pptx.layout = "LAYOUT_16x9";
pptx.author = "PptxGenJS OMML demo";
pptx.title = "OMML math demo";

// ----------------------------------------------------------------------------
// SLIDE 1: 整行公式 —— katex2omml 直接产出完整的 <m:oMathPara>
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText("整行公式（katex2omml 由 MathML 生成）", {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addText(OMML_SUM_PARA, {
		x: 0.5, y: 1.8, w: 9, h: 1.4,
		fontSize: 24, color: "000000",
		isMath: true,
	});
	slide.addText("katex2omml 直接给出 <m:oMathPara>，PptxGenJS 原样放进 <a14:m>，不会再套一层。", {
		x: 0.5, y: 4.2, w: 9, h: 0.8,
		fontSize: 12, color: "595959",
	});
}

// ----------------------------------------------------------------------------
// SLIDE 2: 整行公式 —— katex2omml 的 display: 'block' 产出完整 <m:oMathPara>
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText('整行公式（katex2omml display: "block"）', {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addText(OMML_QUADRATIC_PARA, {
		x: 0.5, y: 1.8, w: 9, h: 1.4,
		fontSize: 24, color: "000000",
		isMath: true,
	});
	slide.addText("整行还是行内由 display 选项决定；PPTX 端只需 isMath: true，不再需要 mathBlock。", {
		x: 0.5, y: 4.2, w: 9, h: 0.8,
		fontSize: 12, color: "595959",
	});
}

// ----------------------------------------------------------------------------
// SLIDE 3: 行内公式混排
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText("行内公式混排", {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addText("当 n 充分大时，" + OMML_SUM_INLINE + " 收敛，其中每一项为 x 的第 i 行第 j 列元素。", {
		x: 0.5, y: 1.6, w: 9, h: 1.6,
		fontSize: 18, color: "000000",
		isMath: true,
	});
	slide.addText("公式与正文在同一个 a:p 里混排；只有公式片段走 <a14:m>，正文照常转义。", {
		x: 0.5, y: 4.2, w: 9, h: 0.8,
		fontSize: 12, color: "595959",
	});
}

// ----------------------------------------------------------------------------
// SLIDE 4: 表格单元格里放公式
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText("表格单元格里的公式", {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addTable(
		[
			[
				{ text: "符号", options: { bold: true, fill: "DEEAF6" } },
				{ text: "含义", options: { bold: true, fill: "DEEAF6" } },
			],
			[
				{ text: "x_ij", options: { fontFace: "Cambria Math" } },
				{ text: "第 i 行第 j 列元素", options: {} },
			],
			[
				{ text: OMML_SUM_INLINE, options: { isMath: true, fontSize: 16 } },
				{ text: "全部上三角元素之和", options: {} },
			],
		],
		{ x: 0.5, y: 1.4, w: 9, colW: [2.5, 6.5], border: { pt: 1, color: "BFBFBF" }, fontSize: 14 }
	);
}

// ============================================================================

pptx
	.writeFile({ fileName: exportName })
	.then((fileName) => {
		console.log("exported: " + fileName);
		console.log("slides  : " + pptx.slides.length);
	})
	.catch((err) => {
		console.error("ERROR: " + err);
		process.exitCode = 1;
	});
