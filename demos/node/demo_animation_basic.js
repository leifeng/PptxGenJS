/**
 * NAME: demo_animation_basic.js
 * DESC: 只生成**基础（不带方向）**的动画 —— 语料头里「方向/变体」为「无」的那批
 *       效果（entrance_fade / entrance_dissolve / exit_fade / emphasis_teeter /
 *       entrance_bounce / entrance_spinner …）。
 *       有方向变体的（entrance_fly_bottom|left|right|top、entrance_wipe_*、
 *       entrance_zoom_in_center、exit_zoom_out_bottom …）一律不生成；
 *       每页一个效果，F5 逐页就能扫完。
 *
 *       方向判定来自**语料头**（`specs/wps-office-animation/动画XML配置/`），
 *       不是注册表字段 —— 方向面已退役（direction 折进实例键名），
 *       注册表条目里的 `direction` 恒为空、`directionEncoding` 恒为 'none'，
 *       用它过滤会把 103 个效果全放出来。
 *
 * USAGE: `node demo_animation_basic.js [输出路径]`
 *        不传参数就写到 `demos/node/PptxGenJS_Animation_Basic.pptx`。
 *
 * 与 demo_animation.js 同一个 loader：进程内把仓库源码 `src/*.ts` 转成 JS 求值，
 * 所以**不需要先 `npm run build`**，也不依赖可能过期的 `dist/`。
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
  : path.join(HERE, 'PptxGenJS_Animation_Basic.pptx');

// 从仓库源码直接加载（不依赖 dist/，无需 build）。
const { loadTsModule } = require(path.join(REPO, 'tests', 'load-animation-module.cjs'));
const JSZip = require(path.join(REPO, 'node_modules', 'jszip'));
const PptxGenJS = loadTsModule('src/pptxgen.ts').default;
const { listEffects } = loadTsModule('src/animations/registry.ts');

// 四张模板表 —— 「这条效果能不能缩放时长」这个知识的唯一来源（D5-08）。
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
 * 语料头里「方向/变体」为「无」的效果名。
 *
 * 方向判定只有一个出处 —— 语料头的「方向/变体」字段。语料头同时给出
 * 动画键与方向，所以这里按**键**聚合，104 页里同键的两页
 * （emphasis_grow_shrink_grow_vertical 的第 64/65 页）只算一次。
 *
 * @returns {Set<string>} 无方向效果的实例键集合
 */
function collectDirectionlessEffects() {
	const corpusDir = path.join(REPO, 'specs', 'wps-office-animation', '动画XML配置');
	const names = fs
		.readdirSync(corpusDir)
		.filter((name) => name.endsWith('.xml'))
		.sort();
	const result = new Set();
	for (const name of names) {
		const text = fs.readFileSync(path.join(corpusDir, name), 'utf8');
		const key = text.match(/动画键:\s*([A-Za-z0-9_-]+)/);
		const direction = text.match(/方向\/变体:\s*([^|\r\n]*)/);
		if (!key || !direction) continue;
		if (direction[1].trim() === '无') result.add(key[1]);
	}
	return result;
}

/**
 * 挑出「基础（不带方向）」的效果。
 *
 * @returns {string[]} 效果名清单
 */
function listBasicEffects() {
	const directionless = collectDirectionlessEffects();
	return listEffects().filter((name) => directionless.has(name));
}

/**
 * 按**模板能力**取时长（D5-08）。
 *
 * 零链模板（chainLength === 0）只有一段 1ms 的显隐 set，没有可缩放的
 * 段落 —— 只接受原生 1ms 时长；其余模板给 500ms。判定只看模板记录里的
 * chainLength，不看 defaultDuration（那是整链总长，不是判定依据）。
 *
 * @param {string} effect 效果名
 * @returns {number} 该效果的时长（毫秒）
 */
function durationFor(effect) {
	const record = TEMPLATE_RECORDS[effect];
	if (!record) return 500;
	return record.chainLength === 0 ? 1 : 500;
}

const basicEffects = listBasicEffects();

// --- 建 deck：每个基础效果一页 -------------------------------------------------
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';
pptx.title = 'PptxGenJS 基础动画（不带方向）';

basicEffects.forEach((effect, index) => {
  const slide = pptx.addSlide();
  slide.addText(`${index + 1}. ${effect}`, {
    x: 0.4, y: 0.35, w: 9.2, h: 0.45, fontSize: 18, bold: true,
  });
  slide.addText('基础效果（无方向变体）', {
    x: 0.4, y: 0.8, w: 9.2, h: 0.3, fontSize: 11, color: '808080',
  });
  const elId = `fx-${index}`;
  slide.addShape('rect', {
    id: elId, x: 3.9, y: 2.2, w: 2.2, h: 1.2, fill: { color: '4472C4' },
  });
  // 唯一的动画 API 调用：目标 ID + 配置（方向折在 effect 键名里，不另传）。
  slide.addAnimation(elId, { effect, duration: durationFor(effect), trigger: 'click' });
});

await pptx.writeFile({ fileName: OUT_FILE });

// --- 自检：每页都要有且仅有一棵 <p:timing>，且至少一个行为节点 --------------------
const zip = await JSZip.loadAsync(fs.readFileSync(OUT_FILE));
const problems = [];
let checked = 0;
for (let i = 1; i <= basicEffects.length; i++) {
  const entry = zip.file(`ppt/slides/slide${i}.xml`);
  if (!entry) {
    problems.push(`slide${i}.xml 缺失`);
    continue;
  }
  const xml = await entry.async('string');
  const timings = (xml.match(/<p:timing>/g) || []).length;
  const behaviors = (xml.match(/presetID="\d+"/g) || []).length;
  if (timings !== 1) problems.push(`slide${i}.xml 里有 ${timings} 段 <p:timing>`);
  if (behaviors < 1) problems.push(`slide${i}.xml 没有行为节点`);
  checked++;
}

console.log('=== PptxGenJS 基础动画（不带方向）===');
console.log('输出     :', OUT_FILE, `(${fs.statSync(OUT_FILE).size} 字节)`);
console.log('效果数   :', basicEffects.length);
console.log('效果清单 :', basicEffects.join(', '));
console.log('页数     :', pptx.slides.length, '（每页一个效果）');
console.log(
  '自检     :',
  problems.length ? problems.join(' | ') : `通过（${checked} 页均含且仅含一棵 <p:timing>）`
);
console.log('用 PowerPoint 打开后按 F5 逐页查看；每页只有一次单击触发的淡入/缩放等基础效果。');
