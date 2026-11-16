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

module.exports = {
  REPO_ROOT,
  SAMPLE_XML,
  ANIMATIONS_DIR,
  assertFileExists,
  assertSampleExists,
};
