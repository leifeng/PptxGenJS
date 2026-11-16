/**
 * tests/run-all.cjs —— 跑完 tests/ 下的全部回归，并汇总各自的退出码。
 *
 * 用法：
 *
 *   npm test                 # 等价于 node tests/run-all.cjs，跑全部 *.test.cjs
 *   node tests/run-all.cjs   # 同上
 *   node tests/run-all.cjs registry exit   # 只跑名字里含这些片段的测试
 *
 * ⚠️ `npm test` 依赖 `npm run build`：`tests/custom-id.test.cjs` 直接 require
 * 构建产物 `dist/pptxgen.cjs.js`，而 `dist/` 是 .gitignore 里的产物目录 ——
 * 干净检出时没有任何构建输出，必须先 `npm run build`（rollup）再跑测试，
 * 否则该文件会因找不到模块而失败。其余动画回归走 `tests/load-animation-module.cjs`
 * 在进程内转译 `.ts`，不依赖构建。
 *
 * 汇总规则（故意不吞失败）：任何一个子进程的退出码非 0，本脚本最终退出码就是 1；
 * 子进程用 `stdio: 'inherit'`，失败细节原样留在终端里。只用 Node 内置模块。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

const TESTS_DIR = __dirname;
const BUILD_FILE = path.join(TESTS_DIR, '..', 'dist', 'pptxgen.cjs.js');

/**
 * 列出要跑的测试文件（按文件名排序，保证输出顺序稳定）。
 *
 * @param {string[]} filters 命令行给的名字片段；空数组表示全跑
 * @returns {string[]} 相对 tests/ 的文件名
 */
function discover(filters) {
  return fs
    .readdirSync(TESTS_DIR)
    .filter((name) => /\.test\.cjs$/.test(name))
    .filter((name) => filters.length === 0 || filters.some((frag) => name.indexOf(frag) !== -1))
    .sort();
}

/**
 * 逐个 spawn 测试文件。
 *
 * @param {string[]} files 测试文件名
 * @returns {{file: string, code: number}[]} 每个文件的退出码
 */
function runAll(files) {
  return files.map((file) => {
    process.stdout.write(`\n=== ${file} ${'='.repeat(Math.max(0, 60 - file.length))}\n`);
    const result = spawnSync(process.execPath, [path.join(TESTS_DIR, file)], { stdio: 'inherit' });
    // 被信号杀掉时 status 为 null —— 当作失败处理，绝不当作 0。
    const code = result.status === null ? 1 : result.status;
    if (result.error) {
      console.error(`spawn failed: ${file}: ${result.error.message}`);
    }
    return { file, code };
  });
}

function main() {
  if (!fs.existsSync(BUILD_FILE)) {
    console.warn(
      `\nwarning: ${BUILD_FILE} does not exist — run \`npm run build\` first ` +
        '(tests/custom-id.test.cjs loads that build output).\n'
    );
  }

  const files = discover(process.argv.slice(2));
  if (files.length === 0) {
    console.error('no tests/*.test.cjs matched');
    process.exit(1);
  }

  const results = runAll(files);
  const failed = results.filter((r) => r.code !== 0);

  process.stdout.write('\n=== summary ' + '='.repeat(50) + '\n');
  for (const r of results) {
    process.stdout.write(`${r.code === 0 ? 'PASS' : 'FAIL'}  ${r.file} (exit ${r.code})\n`);
  }
  process.stdout.write(`\n${results.length} files / ${failed.length} failed\n`);
  process.exit(failed.length === 0 ? 0 : 1);
}

main();
