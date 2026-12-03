/**
 * NAME: demo_two_texts.js
 * AUTH: DeepSeek Harness（示例代码）
 * DATE: 20261118
 * DESC: PptxGenJS 动画引擎用法示例 —— **一页里两个文本元素，各有各的动画**。
 *
 * USAGE: `node demos/node/demo_two_texts.js [输出路径]`
 *        默认写 `demos/node/PptxGenJS_Two_Texts.pptx`。
 *
 * ---------------------------------------------------------------------------
 * 这个例子要说明的东西
 * ---------------------------------------------------------------------------
 *
 * 1) 动画是**按对象的自定义 id** 挂上去的：给元素加 `id: 'text-a'`，
 *    然后 `slide.addAnimation('text-a', { effect: 'entrance_fade', duration: 500 })`。
 *    `duration` 是**必填**的（D3-16），没有默认值。
 *
 * 2) **同页多次 `addAnimation()` 会合并成一棵 `<p:timing>`** —— 一页只能有一份
 *    timing，但库在写盘时自动合并：两条规则由库保证，调用方不用管。
 *      a) cTn 的 `id` 全页唯一；
 *      b) `grpId` 逐效果段唯一 —— 否则 PowerPoint 按 (spid, build) 把两个元素的
 *         动画折叠成同一个 build group。
 *    写盘时由库把 `<p:timing>` 注入 `ppt/slides/slide1.xml`，调用方**不需要**
 *    自己拼 XML，也不需要再用 jszip 插回去。
 *
 * 3) 触发语义：每条配置默认 `trigger: 'click'`，所以本页是**点两次** ——
 *    第一次淡入 text-a，第二次飞入 text-b。把第二条改成 `trigger: 'meantime'`
 *    就能让它跟在第一条后面自动播放。
 *
 * 4) 效果名是**实例键**，方向折在键名里（`entrance_fade` / `entrance_fly_bottom`），
 *    不另传 `direction` —— 传了会当场抛错。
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
	: path.join(HERE, 'PptxGenJS_Two_Texts.pptx');

// 从仓库源码直接加载（不依赖 dist/，也不需要先 npm run build）
const { loadTsModule } = require(path.join(REPO, 'tests', 'load-animation-module.cjs'));
const JSZip = require(path.join(REPO, 'node_modules', 'jszip'));

const PptxGenJS = loadTsModule('src/pptxgen.ts').default;

// ---------------------------------------------------------------------------
// 建 deck：两个文本元素，各有各的动画
// ---------------------------------------------------------------------------

const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9'; // 10 x 5.625 in
pptx.title = 'PptxGenJS 动画示例：两个文本元素各自的动画';

const slide = pptx.addSlide();
slide.background = { color: 'FFFFFF' };

// ① 两个文本元素：id 是动画的定位依据（大小写敏感）
slide.addText('第一个文本：淡入', {
	id: 'text-a',
	x: 0.8,
	y: 1.4,
	w: 8.4,
	h: 0.9,
	fontSize: 32,
	bold: true,
	color: '1F4E79',
});
slide.addText('第二个文本：下滑进入', {
	id: 'text-b',
	x: 0.8,
	y: 2.9,
	w: 8.4,
	h: 0.9,
	fontSize: 32,
	bold: true,
	color: 'A33A3A',
});

// ② 两个元素各挂一段动画：duration 必填；trigger 默认 click。
//    库在写盘时把这两段合并成一棵 <p:timing>，并注入 slide1.xml。
slide.addAnimation('text-a', {
	effect: 'entrance_fade',
	duration: 500,
	trigger: 'click',
});
slide.addAnimation('text-b', {
	effect: 'entrance_fly_bottom',
	duration: 700,
	trigger: 'click',
});

const warnings = slide.getAnimationWarnings();

// ---------------------------------------------------------------------------
// 写盘（库自动注入 <p:timing>）
// ---------------------------------------------------------------------------

await pptx.writeFile({ fileName: OUT_FILE });

// ---------------------------------------------------------------------------
// 自检：读回写好的 pptx，核对 timing 树
// ---------------------------------------------------------------------------

const problems = [];
const zip = await JSZip.loadAsync(fs.readFileSync(OUT_FILE));
const xml = await zip.file('ppt/slides/slide1.xml').async('string');

// 一页只能有一份 timing
const timings = (xml.match(/<p:timing>/g) || []).length;
if (timings !== 1) problems.push(`slide1.xml 里有 ${timings} 段 <p:timing>（应为 1）`);

// 两个效果段（每个效果段一条 presetID）
const behaviors = (xml.match(/presetID="\d+"/g) || []).length;
if (behaviors !== 2) problems.push(`效果段数 ${behaviors}（应为 2）`);

// 两个点击组（每条 click 触发一段 delay="indefinite"）
const clicks = (xml.match(/delay="indefinite"/g) || []).length;
if (clicks !== 2) problems.push(`点击组数 ${clicks}（应为 2）`);

// cTn 的 id 全页唯一
const cTnIds = [...xml.matchAll(/<p:cTn\s+id="(\d+)"/g)].map((m) => Number(m[1]));
const dupIds = cTnIds.filter((id, i) => cTnIds.indexOf(id) !== i);
if (dupIds.length) problems.push(`cTn id 重复：${[...new Set(dupIds)].join(',')}`);

// grpId 逐效果段唯一
const grpIds = [...xml.matchAll(/grpId="(\d+)"/g)].map((m) => Number(m[1]));
const dupGrp = grpIds.filter((id, i) => grpIds.indexOf(id) !== i);
if (dupGrp.length) problems.push(`grpId 重复：${[...new Set(dupGrp)].join(',')}`);

// spTgt 的 spid 必须指向页面上真实存在的形状
const shapeIds = new Set([...xml.matchAll(/<p:cNvPr\s+id="(\d+)"/g)].map((m) => Number(m[1])));
const targets = [...xml.matchAll(/<p:spTgt\s+spid="(\d+)"/g)].map((m) => Number(m[1]));
for (const spid of targets) {
	if (!shapeIds.has(spid)) problems.push(`<p:spTgt spid="${spid}"> 指向不存在的形状`);
}

// 两个目标必须是不同的形状（否则两个动画会落在同一个对象上）
const uniqueTargets = [...new Set(targets)];
if (uniqueTargets.length !== 2) {
	problems.push(`动画目标只落在 ${uniqueTargets.length} 个形状上（应为 2）`);
}

console.log('=== 两个文本元素各自动画 ===');
console.log(`输出：${OUT_FILE}`);
console.log(`text-a → entrance_fade 500ms（click）`);
console.log(`text-b → entrance_fly_bottom 700ms（click）`);
console.log(`<p:timing> 段数：${timings}`);
console.log(`效果段：${behaviors}，点击组：${clicks}`);
console.log(`目标 spid：${uniqueTargets.join(', ')}`);
console.log(`cTn id：${cTnIds.join(',')}`);
console.log(`引擎告警：${warnings.length ? warnings.join(' | ') : '（无）'}`);
console.log(`自检：${problems.length ? '❌ ' + problems.join('；') : '✅ 通过'}`);
if (problems.length) process.exit(1);
