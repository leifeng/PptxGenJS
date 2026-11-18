/**
 * NAME: demo_animation.js
 * AUTH: Claude (AI 辅助生成，用于 Phase-03 动画引擎的人工检查)
 * DATE: 20261117
 * DESC: PptxGenJS Phase-3 动画引擎（<p:timing> 拼接）的人工检查用 demo。
 *
 * 产出 `demos/node/PptxGenJS_Animation_Demo.pptx`，用 PowerPoint 打开后按 F5
 * 逐页看动画即可。控制台会同步打印每一页的 `<p:bldP>` / `nodeType` / `fill`，
 * 方便对着 slideN.xml 核对。
 *
 * USAGE: `node demo_animation.js [输出路径]` —— 不传参数就写
 *        `demos/node/PptxGenJS_Animation_Demo.pptx`；原文件被 PowerPoint 占用时
 *        传别的路径（例如 `demos/node/PptxGenJS_Animation_Demo.fixed.pptx`）避免 EPERM。
 *
 * ---------------------------------------------------------------------------
 * 为什么 demo 要自己往 slideN.xml 里塞 `<p:timing>`
 * ---------------------------------------------------------------------------
 *
 * Phase 3 只交付「拼装引擎」（`slide.genXmlAnimation()` 返回整段 timing XML），
 * **写盘注入是 Phase 4 的 GEN-03**：`src/gen-xml.ts` 的 `makeXmlSlide()` 现在只写
 * `p:cSld` + `p:clrMapOvr`，没有 `p:timing`。所以本 demo 在 `pptx.write()` 之后
 * 用 jszip 把 timing 插回 `ppt/slides/slideN.xml`，插在 `</p:sld>` 之前 ——
 * 对应 CT_Slide 的合法子元素顺序 `cSld → clrMapOvr → transition → timing`。
 *
 * 库源码不动：这份后处理逻辑在 Phase 4 里会被 `makeXmlSlide()` 正式接管。
 *
 * ---------------------------------------------------------------------------
 * 为什么一页只放一个动画形状
 * ---------------------------------------------------------------------------
 *
 * `genXmlAnimation(elId, config)` 一次调用只产出一整段 `<p:timing>`（含 tmRoot /
 * mainSeq / `<p:bldLst>`），并且只针对一个 elId —— 页内多个形状各自动画属于
 * Phase 4 的合并职责。两段 timing 塞进同一页是非法 XML（一个 slide 只能有一份
 * timing，且 cTn id 会撞车），所以本 demo 严格「一页一段 timing」。
 *
 * ---------------------------------------------------------------------------
 * 触发语义的坑（D3-11 / D3-12）
 * ---------------------------------------------------------------------------
 *
 * 触发树按**单次调用的配置数组**规划（`src/animations/trigger.ts` 的
 * `planTriggerTree`）：数组里第 1 个 `meantime` 会被归一成 `click`，`meantime`
 * 必须和它依附的前一个效果写在**同一次调用**里。所以 UAT-2 的「click + meantime」
 * 是同一次调用传两个 config，而不是分两次调用。
 */

import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
const HERE = path.dirname(fileURLToPath(import.meta.url));
const REPO = path.resolve(HERE, '..', '..');
const OUT_FILE = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(HERE, 'PptxGenJS_Animation_Demo.pptx');

// 从仓库源码直接加载 Phase-3 引擎：不依赖 `dist/`（那是 11-04 的旧包，没有动画代码），
// 也不需要先 `npm run build`。loader 就是测试用的那一个 —— 进程内把 .ts 转成 JS 求值。
const { loadTsModule } = require(path.join(REPO, 'tests', 'load-animation-module.cjs'));
const JSZip = require(path.join(REPO, 'node_modules', 'jszip'));

const PptxGenJS = loadTsModule('src/pptxgen.ts').default;
const { listEffects } = loadTsModule('src/animations/registry.ts');

/** 每页注入的 `<p:timing>`。slideNo（1 起）→ XML。 */
const timings = new Map();
/** 每页的报告行。 */
const report = [];
/** 引擎告警（近似/降级提示），按效果名聚合。 */
const warnings = [];
/** 生成失败的效果（若有）。 */
const failures = [];

/**
 * 给一页挂上唯一的动画，并登记它的 timing XML。
 *
 * @param {object} slide 幻灯片实例
 * @param {number} slideNo 页号（1 起，与 slideN.xml 对齐）
 * @param {string} elId 目标对象的自定义 ID
 * @param {object|object[]} config 动画配置（一条或多条）
 * @returns {string} 该页的 timing XML
 */
function attachAnimation(slide, slideNo, elId, config) {
	if (timings.has(slideNo)) {
		throw new Error(`第 ${slideNo} 页已经挂过动画了：一页只能有一段 timing。`);
	}
	const xml = slide.genXmlAnimation(elId, config);
	timings.set(slideNo, xml);
	for (const w of slide.getAnimationWarnings()) {
		warnings.push({ slideNo, message: w });
	}
	return xml;
}

/**
 * 一页的标题 + 底部说明（这两个对象不参与动画，但会占 spid）。
 *
 * @param {object} slide 幻灯片实例
 * @param {string} title 标题
 * @param {string} note 底部说明
 */
function annotate(slide, title, note) {
	slide.addText(title, { x: 0.35, y: 0.18, w: 9.3, h: 0.45, fontSize: 16, bold: true });
	slide.addText(note, { x: 0.35, y: 4.7, w: 9.3, h: 0.75, fontSize: 11, color: '595959' });
}

/**
 * 从一段 timing XML 里抠出关键事实，报告用。
 *
 * @param {string} xml timing XML
 * @returns {object} { bldPs, nodeTypes, fills }
 */
function inspect(xml) {
	return {
		bldPs: xml.match(/<p:bldP [^>]*\/>/g) || [],
		nodeTypes: [...new Set((xml.match(/nodeType="[a-zA-Z]+"/g) || []).map((s) => s.slice(10, -1)))],
		fills: [
			...new Set(
				(xml.match(/<p:cTn[^>]*presetID="[^"]*"[^>]*>/g) || []).map((s) => {
					const m = s.match(/fill="([a-z]+)"/);
					return m ? m[1] : '(none)';
				})
			),
		],
	};
}

// ---------------------------------------------------------------------------
// 建 deck
// ---------------------------------------------------------------------------

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 in
pptx.title = 'PptxGenJS Phase-3 动画引擎人工检查';

console.log(`\n=== PptxGenJS Phase-3 动画 demo ===`);
console.log(`源码：${path.join(REPO, 'src', 'pptxgen.ts')}（进程内加载，未 build）`);

// --- 第 1 页：UAT-1 —— 同一形状 + 两个效果（两条同 spid、不同 grpId 的 <p:bldP>） ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-1 ｜ 同一形状 + 两个效果', '看动画窗格：文件不提示修复；两个效果各自独立成组（两条 <p:bldP> 同 spid、不同 grpId）。');
	slide.addShape('rect', { id: 'card-a', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '4472C4' } });
	const xml = attachAnimation(slide, 1, 'card-a', [
		{ effect: 'fadeIn', duration: 500, trigger: 'click' },
		{ effect: 'zoomIn', duration: 500, trigger: 'click' },
	]);
	report.push({ page: 1, what: 'UAT-1 同一形状两效果', ...inspect(xml), xml });
}

// --- 第 2 页：UAT-2 —— click + meantime（一次点击内两段衔接） ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-2 ｜ click + meantime 的播放时序', '一次点击内两段动画顺序衔接，不需要第二次点击（nodeType 应为 clickEffect + withEffect）。');
	slide.addShape('rect', { id: 'seq-a', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: 'ED7D31' } });
	// 触发树按「单次调用的配置数组」规划 —— 两个效果必须写在同一次调用里。
	const xml = attachAnimation(slide, 2, 'seq-a', [
		{ effect: 'fadeIn', duration: 500, trigger: 'click' },
		{ effect: 'zoomIn', duration: 500, trigger: 'meantime' },
	]);
	report.push({ page: 2, what: 'UAT-2 click+meantime', ...inspect(xml), xml });
}

// --- 第 3 页：UAT-3a —— 入场效果的 fill 极性 ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-3a ｜ 入场效果的 fill 极性', '真实样本：入场用 fill="hold"；修复后当前实现（engine.ts deriveFillForEffect）同样是 fill="hold"（debug 会话 node-demo-animation-noop 已修）。');
	slide.addShape('rect', { id: 'entrance-1', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '70AD47' } });
	const xml = attachAnimation(slide, 3, 'entrance-1', { effect: 'fadeIn', duration: 500 });
	report.push({ page: 3, what: 'UAT-3a 入场 fill', ...inspect(xml), xml });
}

// --- 第 4 页：UAT-3b —— 退场效果的 fill 极性 ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-3b ｜ 退场效果的 fill 极性', '真实样本里没有退场行为，退场极性无实证：按 OOXML 终态语义与注册表 defaultFill 取 hold（待真机验证）；当前实现给的是 fill="hold"。两页对照着看播放结果。');
	slide.addShape('rect', { id: 'exit-1', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: 'C00000' } });
	const xml = attachAnimation(slide, 4, 'exit-1', { effect: 'fadeOut', duration: 500 });
	report.push({ page: 4, what: 'UAT-3b 退场 fill', ...inspect(xml), xml });
}

// --- 第 5 页起：UAT-4 —— 注册表里每个效果各一页（F5 连播即可扫一遍） ---
const effects = listEffects();
console.log(`效果目录：${effects.length} 个（来自 src/animations/registry.ts 的 listEffects()）`);

effects.forEach((effect, index) => {
	const slide = pptx.addSlide();
	const slideNo = index + 5;
	annotate(slide, `${index + 1}. ${effect}`, 'F5 连播：每页一个效果，动画只挂在这个蓝块上。');
	const elId = `fx-${index}`;
	slide.addShape('rect', { id: elId, x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '5B9BD5' } });
	try {
		const xml = attachAnimation(slide, slideNo, elId, { effect, duration: 500 });
		const info = inspect(xml);
		// 把事实写回页面上，翻页时不用回头查控制台。
		slide.addText(`fill=${info.fills.join(',')}  ·  ${info.nodeTypes.join(' / ')}`, {
			x: 0.35, y: 0.62, w: 9.3, h: 0.3, fontSize: 10, color: '808080',
		});
		report.push({ page: slideNo, what: effect, ...info, xml });
	} catch (err) {
		failures.push({ effect, message: err && err.message ? err.message : String(err) });
	}
});

// ---------------------------------------------------------------------------
// 写盘 + 把 timing 注入回 slideN.xml
// ---------------------------------------------------------------------------

/**
 * 把收集到的 timing 注入到写好的 .pptx 里。
 *
 * @param {Buffer} buffer pptx.write() 出来的 buffer
 * @returns {Promise<Buffer>} 注入了 timing 的 pptx
 */
async function injectTimings(buffer) {
	const zip = await JSZip.loadAsync(buffer);
	for (const [slideNo, timing] of timings) {
		const name = `ppt/slides/slide${slideNo}.xml`;
		const entry = zip.file(name);
		if (!entry) {
			failures.push({ effect: `slide${slideNo}`, message: `找不到 ${name}` });
			continue;
		}
		const xml = await entry.async('string');
		if (xml.indexOf('<p:timing>') !== -1) {
			failures.push({ effect: `slide${slideNo}`, message: `${name} 里已经有 <p:timing>，跳过` });
			continue;
		}
		// 用函数形式做替换：timing 里如果出现 `$` 不会被当成替换模式。
		const patched = xml.replace('</p:sld>', () => timing + '</p:sld>');
		zip.file(name, patched);
	}
	return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

// ---------------------------------------------------------------------------
// 自检：注入结果是不是合法、spid 是否指向真实存在的形状
// ---------------------------------------------------------------------------

/**
 * 标签配平检查（timing 片段内）。
 *
 * @param {string} fragment XML 片段
 * @returns {string|null} 错误描述，或 null 表示通过
 */
function checkTagBalance(fragment) {
	const stack = [];
	const re = /<(\/?)([a-zA-Z][\w:.-]*)([^>]*?)(\/?)>/g;
	let m;
	while ((m = re.exec(fragment)) !== null) {
		const [, closing, name, , selfClose] = m;
		if (closing) {
			const top = stack.pop();
			if (top !== name) return `闭合 </${name}> 与栈顶 <${top || '(空)'}> 不匹配`;
		} else if (!selfClose) {
			stack.push(name);
		}
	}
	return stack.length > 0 ? `未闭合标签：${stack.join(' > ')}` : null;
}

/**
 * 检查一页注入后的 slideN.xml。
 *
 * @param {string} xml 完整的 slideN.xml
 * @returns {string[]} 问题列表（空 = 通过）
 */
function checkSlide(xml) {
	const problems = [];
	const timingAt = xml.indexOf('<p:timing>');
	if (timingAt < 0) {
		problems.push('没有 <p:timing>');
		return problems;
	}
	if ((xml.match(/<p:timing>/g) || []).length > 1) problems.push('出现了多段 <p:timing>');
	const clrAt = xml.indexOf('<p:clrMapOvr');
	if (clrAt < 0 || clrAt > timingAt) problems.push('<p:timing> 没有排在 <p:clrMapOvr> 之后');

	const fragment = xml.slice(timingAt, xml.indexOf('</p:timing>') + '</p:timing>'.length);

	const tagErr = checkTagBalance(fragment);
	if (tagErr) problems.push(`标签配平：${tagErr}`);

	// 用到的前缀必须在 <p:sld> 根元素上声明过（a / p / r / a14 / p14 …）。
	// 注意：slideN.xml 开头是 `<?xml …?>` 声明，不能用 indexOf('>') 找根元素。
	const rootStart = xml.indexOf('<p:sld');
	const rootTag = xml.slice(rootStart, xml.indexOf('>', rootStart) + 1);
	const declared = new Set((rootTag.match(/xmlns:([\w-]+)=/g) || []).map((s) => s.slice(6, -1)));
	const used = new Set((fragment.match(/<\/?([a-zA-Z][\w-]*):/g) || []).map((s) => (s.startsWith('</') ? s.slice(2, -1) : s.slice(1, -1))));
	for (const prefix of used) {
		if (!declared.has(prefix)) problems.push(`前缀 ${prefix}: 未在 <p:sld> 上声明`);
	}

	// spid 必须指向该页真实存在的形状 id（写盘是 <p:cNvPr id="N">）。
	const shapeIds = new Set([...xml.matchAll(/<p:cNvPr id="(\d+)"/g)].map((m) => m[1]));
	const spids = [...fragment.matchAll(/<p:spTgt spid="(\d+)"/g)].map((m) => m[1]);
	for (const spid of spids) {
		if (!shapeIds.has(spid)) problems.push(`spid=${spid} 在本页找不到对应的 <p:cNvPr id="${spid}">`);
	}

	// timing 内的 cTn id 必须唯一（两段 timing 拼在一起就会撞）。
	const ctnIds = [...fragment.matchAll(/<p:cTn id="(\d+)"/g)].map((m) => m[1]);
	const dupes = ctnIds.filter((v, i) => ctnIds.indexOf(v) !== i);
	for (const d of [...new Set(dupes)]) problems.push(`cTn id=${d} 重复`);

	return problems;
}

const raw = await pptx.write({ outputType: 'nodebuffer' });
const patched = await injectTimings(raw);
fs.writeFileSync(OUT_FILE, patched);

// 复读刚写出来的文件，逐页自检。
const verifyZip = await JSZip.loadAsync(patched);
const verifyProblems = [];
for (const slideNo of timings.keys()) {
	const entry = verifyZip.file(`ppt/slides/slide${slideNo}.xml`);
	if (!entry) {
		verifyProblems.push(`slide${slideNo}.xml 缺失`);
		continue;
	}
	for (const p of checkSlide(await entry.async('string'))) verifyProblems.push(`slide${slideNo}.xml: ${p}`);
}

// ---------------------------------------------------------------------------
// 报告
// ---------------------------------------------------------------------------

console.log(`\n--- 定点检查页（第 1-4 页）的完整 timing XML ---\n`);
for (const item of report.slice(0, 4)) {
	console.log(`【第 ${item.page} 页】${item.what}`);
	console.log(`  bldP      : ${item.bldPs.join('  ') || '(none)'}`);
	console.log(`  nodeType  : ${item.nodeTypes.join(', ')}`);
	console.log(`  fill(行为): ${item.fills.join(', ')}`);
	console.log(`  XML       : ${item.xml}\n`);
}

console.log(`--- 效果目录（第 5 页起，共 ${effects.length} 页）---`);
for (const item of report.slice(4)) {
	console.log(
		`  p${String(item.page).padStart(3, ' ')}  ${item.what.padEnd(24, ' ')} ` +
			`nodeType=${item.nodeTypes.join('+').padEnd(22, ' ')} fill=${item.fills.join(',')} ` +
			`bldP=${item.bldPs.join(' ')}`
	);
}

if (warnings.length > 0) {
	console.log(`\n--- 引擎告警 ${warnings.length} 条（近似 / 降级提示，D-11 要求不能静默）---`);
	for (const w of warnings) {
		console.log(`  p${String(w.slideNo).padStart(3, ' ')}  ${w.message.replace(/\s+/g, ' ')}`);
	}
}

if (failures.length > 0) {
	console.log(`\n--- 生成失败 ${failures.length} 条 ---`);
	for (const f of failures) console.log(`  ! ${f.effect}: ${f.message}`);
} else {
	console.log(`\n全部 ${effects.length} 个效果都拼出了 timing，无失败项。`);
}

if (verifyProblems.length > 0) {
	console.log(`\n--- 自检未通过 ${verifyProblems.length} 条 ---`);
	for (const p of verifyProblems) console.log(`  ! ${p}`);
} else {
	console.log(`\n自检通过：${timings.size} 页的 slideN.xml 标签配平、前缀已声明、spid 命中真实形状、cTn id 无重复。`);
}

console.log(`\n输出：${OUT_FILE}（${patched.length} 字节，共 ${pptx.slides.length} 页，注入 ${timings.size} 段 timing）`);
console.log(`用 PowerPoint 打开后按 F5 逐页播放；控制台上的 bldP / nodeType / fill 可与 slideN.xml 对照。\n`);
