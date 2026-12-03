/**
 * NAME: demo_animation.js
 * AUTH: Claude (AI 辅助生成，用于 Phase-04 动画 API 的人工检查)
 * DATE: 20261117
 * DESC: PptxGenJS Phase-4 动画 API（`slide.addAnimation()` + 写盘自动注入 `<p:timing>`）
 *       的人工检查用 demo。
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
 * Phase 4 之后：库自己写 `<p:timing>`，demo 不再手工注入
 * ---------------------------------------------------------------------------
 *
 * Phase 3 只交付「拼装引擎」（`slide.genXmlAnimation()` 返回整段 timing XML），
 * **写盘注入是 Phase 4 的 GEN-03**。现在 `src/gen-xml.ts` 的 `makeXmlSlide()` 会把
 * 本页收集区里的动画配置渲染成一棵 `<p:timing>`，插在 `<p:clrMapOvr>` 之后 ——
 * 对应 CT_Slide 的合法子元素顺序 `cSld → clrMapOvr → transition → timing`。
 *
 * 所以本 demo 现在只做三件事：① `slide.addAnimation(elId, config)` 声明动画；
 * ② `pptx.writeFile()` 写盘；③ 复读写出来的文件自检。**不再**用 jszip 往
 * slideN.xml 里塞 timing（Phase 3 那段后处理已经删掉）。
 *
 * ---------------------------------------------------------------------------
 * 一页可以挂几个动画
 * ---------------------------------------------------------------------------
 *
 * 同页多次 `addAnimation()` 按**调用顺序**累积，写盘时合并成**一棵** `<p:timing>`
 * （SC1）：一个 slide 只能有一份 timing，多段 timing 塞进同一页是非法 XML。
 * 本 demo 的第 1、2 页是「一次调用两个效果」，第 5 页是「两次调用两个形状」——
 * 两种写法出来的页面上都只有一棵 timing。
 *
 * ---------------------------------------------------------------------------
 * 触发语义的坑（D3-11 / D3-12 / D-03）
 * ---------------------------------------------------------------------------
 *
 * 触发树按**整页**规划（`src/animations/trigger.ts` 的 `planTriggerTree`）：
 * 数组里第 1 个 `meantime` 会被归一成 `click`，`meantime` 必须依附它前面的效果。
 * 同一次调用里的两个配置天然挨着；**跨调用**的 `meantime` / `auto` 也会挂到页面上
 * 前一个效果上（D-03），所以「click + meantime」写成一次调用或两次调用都成立。
 */

import { createRequire } from 'module';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// 共享基线模块（D5-03 / D5-09）：demo 基线常量的**单一真相源**。
// ESM 默认导入 CJS 是 Node 的标准行为（仓内已有 createRequire 加载器的先例）。
import baseline from './demo_animation_baseline.cjs';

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
const { listEffects, ANIMATION_REGISTRY } = loadTsModule('src/animations/registry.ts');
const { buildPageAnimationTiming } = loadTsModule('src/animations/engine.ts');

// 四张模板表 —— 「原生时长」这个知识的**唯一**来源（D5-08 / D5-11）。
// 不读 MANIFEST.json（它自述为审计快照、不是运行期输入），也不建第二份数据源。
const { entranceTemplates } = loadTsModule('src/animations/entrance.ts');
const { emphasisTemplates } = loadTsModule('src/animations/emphasis.ts');
const { exitTemplates } = loadTsModule('src/animations/exit.ts');
const { pathTemplates } = loadTsModule('src/animations/path.ts');

/** 模板键 → 模板记录（四张表合并）。 */
const TEMPLATE_RECORDS = Object.assign(
	{},
	entranceTemplates,
	emphasisTemplates,
	exitTemplates,
	pathTemplates
);

/**
 * 按**模板能力**取时长（D5-08）。
 *
 * 零链模板（模板记录 chainLength === 0）没有可缩放的段落，只接受原生 1ms；
 * 其余模板给 500ms。判定只看模板记录里的 chainLength —— 不看 defaultDuration
 * （那是整链总长：entrance_fade=500 / entrance_bounce=1822 / emphasis_teeter=560，
 * 都不是判定依据），也不按效果名建例外名单。
 *
 * 查不到模板记录时返回 500（不抛错）：让引擎照常报错并点名这个效果。
 *
 * @param {string} effect 效果名
 * @returns {number} 该效果的时长（毫秒）
 */
function durationFor(effect) {
	const entry = ANIMATION_REGISTRY[effect];
	const presetKey = entry && entry.presetKeys && entry.presetKeys.length ? entry.presetKeys[0] : effect;
	const record = TEMPLATE_RECORDS[presetKey];
	if (!record) return 500;
	return record.chainLength === 0 ? 1 : 500;
}

/** 挂了动画的页（页号集合；一页可以挂多次 addAnimation，库会合并成一棵 timing）。 */
const animatedPages = new Set();
/** 每页的报告行。 */
const report = [];
/** 引擎告警（近似/降级提示），按效果名聚合。 */
const warnings = [];

/**
 * 给一页挂上动画（Phase 4 的公开入口）。
 *
 * `slide.addAnimation()` **调用即校验**：效果名、type 与家族、参数键与取值、
 * duration、delay、trigger、easing、fill 不合法就当场抛
 * `ERROR: addAnimation() error: …`；elId → spid 的解析推迟到写盘时（那时页面上的
 * 对象已经齐了）。配置进收集区，写盘时合并成一棵 `<p:timing>`。
 *
 * @param {object} slide 幻灯片实例
 * @param {number} slideNo 页号（1 起，与 slideN.xml 对齐）
 * @param {string} elId 目标对象的自定义 ID
 * @param {object|object[]} config 动画配置（一条或多条）
 * @returns {string} 该页的 timing XML（预览用；写盘那份由库生成）
 */
function attachAnimation(slide, slideNo, elId, config) {
	slide.addAnimation(elId, config);
	animatedPages.add(slideNo);
	for (const w of slide.getAnimationWarnings()) {
		warnings.push({ slideNo, message: w });
	}
	// 预览一份**整页** timing XML（收集区里的全部条目）——只为了打印报告 / 写回页面，
	// 真正写盘的那份由库自己生成。
	const preview = buildPageAnimationTiming(slide, slide._animationEntries, 'addAnimation');
	return preview.xml;
}

/**
 * 一页的标题 + 底部说明（这两个对象不参与动画，但会占 spid）。
 *
 * @param {object} slide 幻灯片实例
 * @param {string} title 标题
 * @param {string} note 底部说明
 */
function annotate(slide, title, note) {
	// 固定中文字体：主题字体是 Calibri，粗体中文会落到回退字体，
	// PowerPoint 导出成图时字形会叠压（UAT 目视核对要用得到）。
	slide.addText(title, { x: 0.35, y: 0.18, w: 9.3, h: 0.45, fontSize: 16, bold: true, fontFace: 'Microsoft YaHei' });
	slide.addText(note, { x: 0.35, y: 4.7, w: 9.3, h: 0.75, fontSize: 11, color: '595959', fontFace: 'Microsoft YaHei' });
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
pptx.title = 'PptxGenJS Phase-4 动画 API 人工检查';

console.log(`\n=== PptxGenJS Phase-4 动画 demo ===`);
console.log(`源码：${path.join(REPO, 'src', 'pptxgen.ts')}（进程内加载，未 build）`);

// --- 第 1 页：UAT-1 —— 同一形状 + 两个效果（两条同 spid、不同 grpId 的 <p:bldP>） ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-1 ｜ 同一形状 + 两个效果', '看动画窗格：文件不提示修复；两个效果各自独立成组（两条 <p:bldP> 同 spid、不同 grpId）。');
	slide.addShape('rect', { id: 'card-a', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '4472C4' } });
	const xml = attachAnimation(slide, 1, 'card-a', [
		{ effect: 'entrance_fade', duration: 500, trigger: 'click' },
		{ effect: 'entrance_zoom_in', duration: 500, trigger: 'click' },
	]);
	report.push({ page: 1, what: 'UAT-1 同一形状两效果', ...inspect(xml), xml });
}

// --- 第 2 页：UAT-2 —— click + meantime（一次点击内两段衔接） ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-2 ｜ click + meantime 的播放时序', '一次点击内两段动画顺序衔接，不需要第二次点击（nodeType 应为 clickEffect + withEffect）。');
	slide.addShape('rect', { id: 'seq-a', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: 'ED7D31' } });
	// 触发树按「整页」规划 —— 同一页上的效果会排成一条序列。
	const xml = attachAnimation(slide, 2, 'seq-a', [
		{ effect: 'entrance_fade', duration: 500, trigger: 'click' },
		{ effect: 'entrance_zoom_in', duration: 500, trigger: 'meantime' },
	]);
	report.push({ page: 2, what: 'UAT-2 click+meantime', ...inspect(xml), xml });
}

// --- 第 3 页：UAT-3a —— 入场效果的 fill 极性 ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-3a ｜ 入场效果的 fill 极性', '真实样本：入场用 fill="hold"；修复后当前实现（engine.ts deriveFillForEffect）同样是 fill="hold"（debug 会话 node-demo-animation-noop 已修）。');
	slide.addShape('rect', { id: 'entrance-1', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '70AD47' } });
	const xml = attachAnimation(slide, 3, 'entrance-1', { effect: 'entrance_fade', duration: 500 });
	report.push({ page: 3, what: 'UAT-3a 入场 fill', ...inspect(xml), xml });
}

// --- 第 4 页：UAT-3b —— 退场效果的 fill 极性 ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'UAT-3b ｜ 退场效果的 fill 极性', '真实样本里没有退场行为，退场极性无实证：按 OOXML 终态语义与注册表 defaultFill 取 hold（待真机验证）；当前实现给的是 fill="hold"。两页对照着看播放结果。');
	slide.addShape('rect', { id: 'exit-1', x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: 'C00000' } });
	const xml = attachAnimation(slide, 4, 'exit-1', { effect: 'exit_fade', duration: 500 });
	report.push({ page: 4, what: 'UAT-3b 退场 fill', ...inspect(xml), xml });
}

// --- 第 5 页：SC1 —— 两次 addAnimation（两个形状）合并成一棵 <p:timing> ---
{
	const slide = pptx.addSlide();
	annotate(slide, 'SC-1 ｜ 两次 addAnimation 合并成一棵 timing', '两个形状各挂一个效果：调用顺序累积，写盘时合并成**一棵** <p:timing>（第二个是 meantime，挂在第一个后面）。');
	slide.addShape('rect', { id: 'merge-a', x: 2.2, y: 2.1, w: 2.2, h: 1.3, fill: { color: '4472C4' } });
	slide.addShape('rect', { id: 'merge-b', x: 5.6, y: 2.1, w: 2.2, h: 1.3, fill: { color: 'ED7D31' } });
	attachAnimation(slide, 5, 'merge-a', { effect: 'entrance_fade', duration: 500, trigger: 'click' });
	const xml = attachAnimation(slide, 5, 'merge-b', { effect: 'entrance_zoom_in', duration: 500, trigger: 'meantime' });
	report.push({ page: 5, what: 'SC-1 两次调用合并', ...inspect(xml), xml });
}

// --- 第 6 页起：UAT-4 —— 注册表里每个效果各一页（F5 连播即可扫一遍） ---
const effects = listEffects();
// 测试专用失败注入通道（D5-07 的可观测面）：变量非空时，把它的值当作**一个额外**
// 的效果名追加到清单末尾。它不在注册表里 ⇒ attachAnimation() 真的抛错 ⇒ demo
// 走的是真实的 DEMO-GENERATE-FAIL 分支（不是伪造的失败输出）。
// 变量未设时清单不变 ⇒ 基线页数 / 效果数不变，行为与改动前逐字相同。
const INJECT_FAIL_EFFECT = process.env.DEMO_INJECT_FAIL_EFFECT;
if (INJECT_FAIL_EFFECT) {
	effects.push(INJECT_FAIL_EFFECT);
}
console.log(`效果目录：${effects.length} 个（来自 src/animations/registry.ts 的 listEffects()）`);

effects.forEach((effect, index) => {
	const slide = pptx.addSlide();
	const slideNo = index + 6;
	annotate(slide, `第 ${slideNo} 页 ｜ ${index + 1}. ${effect}`, 'F5 连播：每页一个效果，动画只挂在这个蓝块上。');
	const elId = `fx-${index}`;
	slide.addShape('rect', { id: elId, x: 3.9, y: 2.1, w: 2.2, h: 1.3, fill: { color: '5B9BD5' } });
	try {
		const xml = attachAnimation(slide, slideNo, elId, { effect, duration: durationFor(effect) });
		const info = inspect(xml);
		const entry = ANIMATION_REGISTRY[effect];
		const preset = entry ? `presetID=${entry.presetId} presetSubtype=${entry.presetSubtype}` : '(无映射)';
		// 把事实写回页面上，翻页时不用回头查控制台。
		slide.addText(`${preset}  ·  fill=${info.fills.join(',')}  ·  ${info.nodeTypes.join(' / ')}`, {
			x: 0.35, y: 0.62, w: 9.3, h: 0.3, fontSize: 10, color: '808080', fontFace: 'Microsoft YaHei',
		});
		report.push({ page: slideNo, what: effect, ...info, xml });
	} catch (err) {
		// fail fast（D5-07）：任何效果生成失败 ⇒ 立刻打印可被外部 grep 的固定前缀
		// 并以非零退出码结束进程。退出发生在 `await pptx.writeFile()` **之前**
		// ⇒ 失败时磁盘上不产生演示 deck（残缺产物看起来像正常产物最危险）。
		const reason = err && err.message ? err.message : String(err);
		console.error(`DEMO-GENERATE-FAIL  ${effect}: ${reason}`);
		process.exit(1);
	}
});

// ---------------------------------------------------------------------------
// 写盘 —— 库自己把 <p:timing> 注入到 slideN.xml（GEN-03）
// ---------------------------------------------------------------------------

await pptx.writeFile({ fileName: OUT_FILE });

// ---------------------------------------------------------------------------
// Phase 5 / VLD-01：生成之后自动跑一次整篇静态校验（基线：5 页场景 + 每个注册表效果 1 页）
// ---------------------------------------------------------------------------

// 整篇静态校验：与写盘闸门走同一套规则、同一份渲染结果（口径一致，D-15）。
// 只跑一次 —— 报告里的效果清单与逐规则状态都从这一份结果出。
const validation = pptx.validateAnimations();

/** 整篇的效果总数：每个带 presetID 的行为节点算一个效果。 */
const effectTotal = validation.pages.reduce((sum, entry) => sum + entry.report.effects.length, 0);

/** 逐规则的 pass / fail / na 计数（整篇口径）。 */
const ruleStats = new Map();
for (const entry of validation.pages) {
	for (const rule of entry.report.rules) {
		const stat = ruleStats.get(rule.rule) || { rule: rule.rule, title: rule.title, pass: 0, fail: 0, na: 0 };
		stat[rule.status] += 1;
		ruleStats.set(rule.rule, stat);
	}
}

// ---------------------------------------------------------------------------
// 自检：写出来的 slideN.xml 是不是合法、spid 是否指向真实存在的形状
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
 * 检查一页写出来的 slideN.xml。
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

// 复读刚写出来的文件，逐页自检。
const verifyZip = await JSZip.loadAsync(fs.readFileSync(OUT_FILE));
const verifyProblems = [];
for (const slideNo of animatedPages.keys()) {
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

console.log(`\n--- 定点检查页（第 1-5 页）的完整 timing XML ---\n`);
for (const item of report.slice(0, 5)) {
	console.log(`【第 ${item.page} 页】${item.what}`);
	console.log(`  bldP      : ${item.bldPs.join('  ') || '(none)'}`);
	console.log(`  nodeType  : ${item.nodeTypes.join(', ')}`);
	console.log(`  fill(行为): ${item.fills.join(', ')}`);
	console.log(`  XML       : ${item.xml}\n`);
}

console.log(`--- 效果目录（第 6 页起，共 ${effects.length} 页）---`);
for (const item of report.slice(5)) {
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

// 生成失败 ⇒ 早已 fail fast 退出（D5-07）；走到这一行说明全部效果都挂上了。
console.log(`\n全部 ${effects.length} 个效果都拼出了 timing，无失败项。`);

if (verifyProblems.length > 0) {
	console.log(`\n--- 自检未通过 ${verifyProblems.length} 条 ---`);
	for (const p of verifyProblems) console.log(`  ! ${p}`);
} else {
	console.log(`\n自检通过：${animatedPages.size} 页的 slideN.xml 标签配平、前缀已声明、spid 命中真实形状、cTn id 无重复。`);
}

const outBytes = fs.statSync(OUT_FILE).size;
console.log(`\n输出：${OUT_FILE}（${outBytes} 字节，共 ${pptx.slides.length} 页，${animatedPages.size} 页带动画）`);
console.log(`用 PowerPoint 打开后按 F5 逐页播放；控制台上的 bldP / nodeType / fill 可与 slideN.xml 对照。`);

// --- 静态校验报告（Phase 5 / VLD-01） ----------------------------------------
console.log(`\n--- 动画静态校验（pptx.validateAnimations()，Phase 5 / VLD-01）---`);
console.log(`页数：${validation.pages.length}（基线 5 + ${effects.length} = ${5 + effects.length}）`);
console.log(
	`失败规则数：${validation.failedRules.length}` +
		(validation.failedRules.length > 0 ? `（${validation.failedRules.join(', ')}）` : '')
);
console.log(`效果总数：${effectTotal}（基线 ${effects.length} + 8 = ${effects.length + 8}）`);
console.log(`结论：${validation.ok ? '全部规则通过' : '存在未通过的规则'} —— ${validation.summary}`);
console.log('逐规则状态（pass / fail / na，按页统计）：');
for (const stat of [...ruleStats.values()].sort((a, b) => a.rule.localeCompare(b.rule))) {
	console.log(`  ${stat.rule}  ${stat.title}  pass=${stat.pass} fail=${stat.fail} na=${stat.na}`);
}

// --- 基线断言：模板改动之后页数 / 效果数不得漂移（D-36 / D-83） --------------
// 页数 = 5 页场景页 + 每个注册表效果 1 页；效果总数 = 场景页那 8 个 + 注册表效果数。
// 期望值来自**共享基线模块** demos/node/demo_animation_baseline.cjs（D5-03 / D5-09）：
// 那份模块自己读注册表算出效果数、再推出页数 / 效果总数 —— demo 与审计测试都从
// 它读，同一件事只有一份来源（重建前这个 demo 录的旧库基线早已作废）。
// 库里效果数自身的契约由 scripts/assert-registry-contract.cjs 守；这里守的是
// 「5 页场景 + 每效果一页」这套结构没被动过（某效果挂不上 ⇒ 页数或效果数对不上）。
// 上面那两行 stdout 的算式仍由 demo 自己算（effects.length / 5 / 8）——
// 两边各自算出的结果必须相等，这正是「同源」要证明的东西。
const EXPECTED_PAGE_COUNT = baseline.EXPECTED_PAGE_COUNT;
const EXPECTED_EFFECT_TOTAL = baseline.EXPECTED_EFFECT_TOTAL;
const baselineProblems = [];
const pageCountOk = validation.pages.length === EXPECTED_PAGE_COUNT;
const effectCountOk = effectTotal === EXPECTED_EFFECT_TOTAL;
if (!pageCountOk) {
	baselineProblems.push(`页数 ${validation.pages.length} ≠ 基线 ${EXPECTED_PAGE_COUNT}`);
}
if (!effectCountOk) {
	baselineProblems.push(`效果总数 ${effectTotal} ≠ 基线 ${EXPECTED_EFFECT_TOTAL}`);
}
if (!validation.ok) {
	baselineProblems.push(`静态校验未通过（失败规则：${validation.failedRules.join(', ') || '未知'}）`);
}
if (baselineProblems.length > 0) {
	console.error(`\nDEMO-BASELINE-FAIL  ${baselineProblems.join('；')}`);
	process.exit(1);
}
console.log(`基线校验通过：${validation.pages.length} 页 / ${effectTotal} 效果，与本机基线一致。\n`);
