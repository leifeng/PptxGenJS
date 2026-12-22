/*
 * NAME: demo_math_omml.js
 * DESC: 用 OMML（Office Math Markup Language）渲染公式，包含整行公式 <m:oMathPara>。
 *
 * USAGE: 在 demos/node 目录下运行
 *          node demo_math_omml.js
 *        依赖 `demos/node/node_modules/hcpptxgenjs`（由仓库根的 `gulp node` 拷入最新构建）。
 *
 * 要点：
 *   - `isMath: true` 才会走公式分支（普通文本里的尖括号会被转义）。
 *   - 两种形态都支持：
 *       <m:oMath>…</m:oMath>          —— 行内公式
 *       <m:oMathPara>…</m:oMathPara>  —— 整行（display）公式
 *   - 整行公式本身已经在 <m:oMathPara> 里了，就**不需要**再开 `mathBlock`；
 *     库里不会再套一层 <m:oMathPara>（重复包装会让 </a14:m> 与外层标签对不上）。
 */

import pptxgen from "hcpptxgenjs";

const exportName = "PptxGenJS_Math_OMML_Demo";

// ============================================================================
// 用户提供的整行公式（原样保留）：∑_{1≤i≤j≤n} x_ij
// ============================================================================
const OMML_SUM_PARA =`<m:oMathPara xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"><m:oMath><m:nary><m:naryPr><m:chr m:val="∑"/><m:limLoc m:val="undOvr"/><m:grow m:val="on"/><m:subHide m:val="off"/><m:supHide m:val="on"/></m:naryPr><m:sub><m:r><m:t xml:space="preserve">1≤i≤j≤n</m:t></m:r></m:sub><m:sup/><m:e/></m:nary><m:sSub><m:sSubPr><m:ctrlPr/></m:sSubPr><m:e><m:r><m:t xml:space="preserve">x</m:t></m:r></m:e><m:sub><m:r><m:t xml:space="preserve">ij</m:t></m:r></m:sub></m:sSub></m:oMath></m:oMathPara>`

// 同一条公式去掉外层 <m:oMathPara>，用于演示「行内公式」写法
const OMML_SUM_INLINE = OMML_SUM_PARA.replace(/^<m:oMathPara[^>]*>/, "").replace("</m:oMathPara>", "");

// ============================================================================

const pptx = new pptxgen();
pptx.layout = "LAYOUT_16x9";
pptx.author = "PptxGenJS OMML demo";
pptx.title = "OMML math demo";

// ----------------------------------------------------------------------------
// SLIDE 1: 整行公式 —— 直接传用户给的 <m:oMathPara>
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText("整行公式（<m:oMathPara> 原样传入）", {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addText(OMML_SUM_PARA, {
		x: 0.5, y: 1.8, w: 9, h: 1.4,
		fontSize: 24, color: "000000",
		isMath: true,
	});
	slide.addText("这是最初报错的那种写法：库不再重复包装，控制符仍然居中在 ∑ 下方。", {
		x: 0.5, y: 4.2, w: 9, h: 0.8,
		fontSize: 12, color: "595959",
	});
}

// ----------------------------------------------------------------------------
// SLIDE 2: 整行公式 + mathBlock（等价写法，也不会重复包装）
// ----------------------------------------------------------------------------
{
	const slide = pptx.addSlide();
	slide.addText("整行公式（另外开 mathBlock: true）", {
		x: 0.5, y: 0.4, w: 9, h: 0.6,
		fontSize: 20, bold: true, color: "1F3864",
	});
	slide.addText(OMML_SUM_PARA, {
		x: 0.5, y: 1.8, w: 9, h: 1.4,
		fontSize: 24, color: "000000",
		isMath: true,
		mathBlock: true,
	});
	slide.addText("传进来的已经是完整 <m:oMathPara> 时，mathBlock 不再生效（不会套两层）。", {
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
