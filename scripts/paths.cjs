/**
 * scripts/paths.cjs —— 仓库内路径的唯一来源。
 *
 * 生成器与测试都从这里取路径，不允许各自拼 `__dirname`，
 * 否则 `动画示例.xml` 一旦搬动，只有某一个入口会先坏掉。
 *
 * 约定：样本 `动画示例.xml` 是只读素材，永远不写回它。
 */

'use strict';

const fs = require('fs');
const path = require('path');

/** 仓库根目录（本文件位于 `<repo>/scripts/`）。 */
const REPO_ROOT = path.join(__dirname, '..');

/** 只读样本：一份真实的 PPT 动画时间线（单行 XML）。 */
const SAMPLE_XML = path.join(REPO_ROOT, '动画示例.xml');

/** 生成产物目录：占位符化后的模板模块。 */
const ANIMATIONS_DIR = path.join(REPO_ROOT, 'src', 'animations');

/** WPS/Office 动画规格目录：104 页语料 + 规格文档（只读素材）。 */
const SPECS_DIR = path.join(REPO_ROOT, 'specs', 'wps-office-animation');

/** 规格文档：键名、参数位置、行为节点与逐条说明的唯一出处。 */
const WPS_SPEC_DOC = path.join(SPECS_DIR, 'WPS与Office动画映射说明.md');

/** 语料目录：`slideNNN_<动画键>_<方向>.xml`，每页一份完整 p:timing 片段。 */
const WPS_CORPUS_DIR = path.join(SPECS_DIR, '动画XML配置');

/** 语料页数：规格文档第 5 节列出的实例数（103 个唯一键 + 第 64/65 页同源）。 */
const EXPECTED_CORPUS_SLIDES = 104;

/**
 * 样本缺失时抛错，错误文本里必须同时给出「缺哪个文件」和「应该在哪」。
 *
 * @param {string} file 期望存在的文件路径
 * @returns {string} 该路径（存在时）
 */
function assertFileExists(file) {
  if (!fs.existsSync(file)) {
    throw new Error(`ERROR: missing file ${path.basename(file)}, expected at ${file}`);
  }
  return file;
}

/**
 * 断言只读样本存在。
 *
 * @returns {string} 样本绝对路径
 */
function assertSampleExists() {
  return assertFileExists(SAMPLE_XML);
}

/**
 * 断言规格语料目录存在，且页数与规格文档一致。
 *
 * @returns {string[]} 语料文件绝对路径，按文件名排序
 */
function listCorpusFiles() {
  if (!fs.existsSync(WPS_CORPUS_DIR)) {
    throw new Error(`ERROR: missing corpus directory ${WPS_CORPUS_DIR}`);
  }
  const files = fs
    .readdirSync(WPS_CORPUS_DIR)
    .filter(name => name.endsWith('.xml'))
    .sort()
    .map(name => path.join(WPS_CORPUS_DIR, name));
  if (files.length !== EXPECTED_CORPUS_SLIDES) {
    throw new Error(
      `ERROR: the corpus holds ${files.length} slide files (expected ${EXPECTED_CORPUS_SLIDES})`,
    );
  }
  return files;
}

module.exports = {
  REPO_ROOT,
  SAMPLE_XML,
  ANIMATIONS_DIR,
  SPECS_DIR,
  WPS_SPEC_DOC,
  WPS_CORPUS_DIR,
  EXPECTED_CORPUS_SLIDES,
  assertFileExists,
  assertSampleExists,
  listCorpusFiles,
};
