/**
 * NAME: demo_animation_minimal.cjs
 * DESC: PptxGenJS 动画 API（`slide.addAnimation()`）的最小 CommonJS 用例：
 *       一页、一个带自定义 ID 的形状、一条淡入配置。
 *       写盘时由库自动把 `<p:timing>` 注入 `ppt/slides/slide1.xml`。
 *
 * USAGE: `node demo_animation_minimal.cjs [输出路径]`
 *        不传参数写到 `demos/node/PptxGenJS_Animation_Minimal_CJS.pptx`。
 *
 * 本仓库内直接用构建产物（`dist/`）。装成 npm 包后换成：
 *   const PptxGenJS = require('hcpptxgenjs');   // 或 require('pptxgenjs')
 */

const path = require('path');
const fs = require('fs');

const PptxGenJS = require(path.join(__dirname, '..', '..', 'dist', 'pptxgen.cjs.js'));
const JSZip = require(path.join(__dirname, '..', '..', 'node_modules', 'jszip'));

const OUT_FILE = process.argv[2]
  ? path.resolve(process.argv[2])
  : path.join(__dirname, 'PptxGenJS_Animation_Minimal_CJS.pptx');

// 1) 建 deck：16:9，一页。
const pptx = new PptxGenJS();
pptx.layout = 'LAYOUT_16x9';
const slide = pptx.addSlide();

// 2) 目标对象必须有自定义 `id` —— 动画靠它定位（写盘时才解析成数字 spid）。
slide.addShape('rect', {
  id: 'box',
  x: 3.9, y: 2.2, w: 2.2, h: 1.2,
  fill: { color: '4472C4' },
});

// 3) 唯一的动画 API 调用：目标 ID + 一条配置。
//    - effect  : 效果名（103 个实例键之一，大小写敏感，如 entrance_fade / exit_wipe_left）
//    - duration: 时长（毫秒，必填）
//    - trigger : click（默认）/ meantime / auto
//    - delay   : 延时（毫秒，默认 0）
slide.addAnimation('box', { effect: 'entrance_fade', duration: 500, trigger: 'click' });

// 4) 写盘 —— 库自动注入 <p:timing>。
pptx.writeFile({ fileName: OUT_FILE }).then(async () => {
  const zip = await JSZip.loadAsync(fs.readFileSync(OUT_FILE));
  const xml = await zip.file('ppt/slides/slide1.xml').async('string');
  console.log('输出        :', OUT_FILE, `(${fs.statSync(OUT_FILE).size} 字节)`);
  console.log('<p:timing> :', (xml.match(/<p:timing>/g) || []).length, '段');
  console.log('presetID    :', (xml.match(/presetID="\d+"/g) || []).join(', ') || '(none)');
  console.log('引擎告警    :', slide.getAnimationWarnings().join(' | ') || '(无)');
  console.log('用 PowerPoint 打开后按 F5，单击即可看到方块淡入。');
});
