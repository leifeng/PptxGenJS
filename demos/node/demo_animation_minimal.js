/**
 * NAME: demo_animation_minimal.js
 * DESC: PptxGenJS 动画 API（`slide.addAnimation()`）的**最小**用例：
 *       一页、一个形状、一个淡入效果，写盘时由库自动注入 `<p:timing>`。
 *
 * USAGE: `node demo_animation_minimal.js [输出路径]`
 *        不传参数就写到 `demos/node/PptxGenJS_Animation_Minimal.pptx`。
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
  : path.join(HERE, 'PptxGenJS_Animation_Minimal.pptx');

// 从仓库源码直接加载（不依赖 dist/，无需 build）。
const { loadTsModule } = require(path.join(REPO, 'tests', 'load-animation-module.cjs'));
const JSZip = require(path.join(REPO, 'node_modules', 'jszip'));
const PptxGenJS = loadTsModule('src/pptxgen.ts').default;

// 1) 建 deck：16:9，一页。
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';
pptx.title = 'PptxGenJS 最小动画用例';

const slide = pptx.addSlide();
slide.addText('最小动画用例：点击后淡入蓝色方块', {
  x: 0.4, y: 0.5, w: 9.2, h: 0.5, fontSize: 20, bold: true,
});
slide.addShape('rect', {
  id: 'box',
  x: 3.9, y: 2.2, w: 2.2, h: 1.2,
  fill: { color: '4472C4' },
});

// 2) 唯一的动画 API 调用：目标对象的自定义 ID + 一条配置。
//    - effect  : 效果名（注册表里查，大小写敏感）
//    - duration: 时长（毫秒）
//    - trigger : click / meantime / auto
slide.addAnimation('box', { effect: 'entrance_fade', duration: 500, trigger: 'click' });

// 3) 写盘 —— 库自己把 <p:timing> 注入到 ppt/slides/slide1.xml。
await pptx.writeFile({ fileName: OUT_FILE });

// 4) 自检：确认写出来的 slide1.xml 里确实有一棵 timing、且只挂了一个效果。
const zip = await JSZip.loadAsync(fs.readFileSync(OUT_FILE));
const slideXml = await zip.file('ppt/slides/slide1.xml').async('string');
const nodeTypes = [...new Set(slideXml.match(/nodeType="[a-zA-Z]+"/g) || [])];
const bldPs = slideXml.match(/<p:bldP [^>]*\/>/g) || [];
const timingCount = (slideXml.match(/<p:timing>/g) || []).length;
const warnings = typeof slide.getAnimationWarnings === 'function' ? slide.getAnimationWarnings() : [];

console.log('=== PptxGenJS 最小动画用例 ===');
console.log('输出      :', OUT_FILE, '(' + fs.statSync(OUT_FILE).size + ' 字节)');
console.log('页数      :', pptx.slides.length, '（其中带动画的页：1）');
console.log('<p:timing> 段数 :', timingCount);
console.log('nodeType  :', nodeTypes.join(', ') || '(none)');
console.log('<p:bldP>  :', bldPs.join('  ') || '(none)');
console.log('引擎告警  :', warnings.length ? warnings.join(' | ') : '(无)');
console.log('用 PowerPoint 打开该 pptx 后按 F5，鼠标单击即可看到方块淡入。');
