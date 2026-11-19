'use strict';

/**
 * scripts/copy-real-samples.cjs —— 把仓外真实 PowerPoint 语料**逐字节**拷进
 * tests/fixtures/real-samples/（05-03 Task 1，D-30）。
 *
 * 源目录（可用环境变量覆盖，便于验证「份数不是 42 时非零退出」）：
 *   REAL_SAMPLES_SLIDES  默认 E:/test/ppt/analysis/extracted/ppt/slides
 *   REAL_SAMPLES_FRAGS   默认 E:/test/ppt/analysis/animations
 * 目标目录：
 *   REAL_SAMPLES_DEST    默认 tests/fixtures/real-samples
 *
 * 规则：两批各 42 份，按文件名里第一段数字升序排序后逐字节 fs.copyFileSync，
 * 不裁剪、不重排、不美化。拷完立刻自校验（份数 + 每份字节长度 + 合计字节数）。
 * 源目录缺失或份数不是 42 ⇒ 非零退出并打印实际份数，绝不静默跳过。
 */

const fs = require('fs');
const path = require('path');

const SRC_SLIDES = process.env.REAL_SAMPLES_SLIDES || 'E:/test/ppt/analysis/extracted/ppt/slides';
const SRC_FRAGS = process.env.REAL_SAMPLES_FRAGS || 'E:/test/ppt/analysis/animations';
const DEST = process.env.REAL_SAMPLES_DEST || path.join('tests', 'fixtures', 'real-samples');
const EXPECTED = 42;

const numOf = (f) => {
  const m = f.match(/[0-9]+/);
  return m ? parseInt(m[0], 10) : 0;
};
const byNum = (a, b) => numOf(a) - numOf(b);

const listXml = (dir, pattern) => {
  if (!fs.existsSync(dir)) {
    console.error('ERROR: source directory is missing: ' + dir);
    process.exit(1);
  }
  return fs
    .readdirSync(dir)
    .filter((f) => pattern.test(f))
    .sort(byNum);
};

const slides = listXml(SRC_SLIDES, /^slide[0-9]+\.xml$/);
const frags = listXml(SRC_FRAGS, /\.xml$/);

if (slides.length !== EXPECTED || frags.length !== EXPECTED) {
  console.error(
    'ERROR: expected ' + EXPECTED + ' slides and ' + EXPECTED + ' fragments, got ' + slides.length + ' and ' + frags.length
  );
  process.exit(1);
}

fs.mkdirSync(DEST, { recursive: true });

let srcBytes = 0;
let destBytes = 0;
let mismatches = 0;

const copyOne = (srcDir, srcName, destName) => {
  const from = path.join(srcDir, srcName);
  const to = path.join(DEST, destName);
  fs.copyFileSync(from, to);
  const a = fs.readFileSync(from);
  const b = fs.readFileSync(to);
  srcBytes += a.length;
  destBytes += b.length;
  if (!a.equals(b)) {
    console.error('BYTES MISMATCH: ' + destName + ' <- ' + srcName);
    mismatches += 1;
  }
  console.log('  ' + destName + ' <= ' + srcName + ' (' + b.length + ' bytes)');
};

console.log('slides source:    ' + SRC_SLIDES);
console.log('fragments source: ' + SRC_FRAGS);
console.log('destination:      ' + DEST);

for (let i = 0; i < slides.length; i += 1) copyOne(SRC_SLIDES, slides[i], 'slide' + (i + 1) + '.xml');
for (let i = 0; i < frags.length; i += 1) copyOne(SRC_FRAGS, frags[i], 'fragment' + (i + 1) + '.xml');

const destFiles = fs.readdirSync(DEST);
const destSlides = destFiles.filter((f) => /^slide[0-9]+\.xml$/.test(f)).length;
const destFrags = destFiles.filter((f) => /^fragment[0-9]+\.xml$/.test(f)).length;

console.log('slides copied:     ' + slides.length + ' (dest has ' + destSlides + ')');
console.log('fragments copied:  ' + frags.length + ' (dest has ' + destFrags + ')');
console.log('source bytes:      ' + srcBytes);
console.log('dest bytes:        ' + destBytes);
console.log('byte mismatches:   ' + mismatches);

if (destSlides !== EXPECTED || destFrags !== EXPECTED || srcBytes !== destBytes || mismatches !== 0) {
  console.error('ERROR: post-copy self-check failed');
  process.exit(1);
}
console.log('OK: 84 fixtures byte-identical to source (' + srcBytes + ' bytes)');
