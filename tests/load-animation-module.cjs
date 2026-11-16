/**
 * tests/load-animation-module.cjs —— 在进程内加载 `src/animations/*.ts`。
 *
 * 不写临时文件、不依赖 `dist/`：用仓库里已有的 `typescript` 把 `.ts` 转成 JS，
 * 再在 `new Function` 里求值。跨模块 import 用同一个 loader 递归解析，
 * 相对路径以被加载文件所在目录为基准。
 */

'use strict';

const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const REPO_ROOT = path.join(__dirname, '..');

const COMPILER_OPTIONS = {
  module: ts.ModuleKind.CommonJS,
  target: ts.ScriptTarget.ES2020,
  esModuleInterop: true,
};

/**
 * 把一个 `.ts` 文件转成 CommonJS 的 JS 源码。
 *
 * @param {string} file 绝对路径
 * @returns {string} JS 源码
 */
function transpile(file) {
  const source = fs.readFileSync(file, 'utf8');
  const output = ts.transpileModule(source, {
    compilerOptions: COMPILER_OPTIONS,
    fileName: file,
  });
  return output.outputText;
}

/**
 * 解析一个相对说明符对应的 `.ts` 文件。
 *
 * @param {string} fromDir 发起方的目录
 * @param {string} specifier 相对说明符（以 `.` 开头）
 * @returns {string} 绝对路径
 */
function resolveTypeScript(fromDir, specifier) {
  const base = path.resolve(fromDir, specifier);
  const candidates = [base + '.ts', path.join(base, 'index.ts')];
  for (const candidate of candidates) {
    if (fs.existsSync(candidate)) {
      return candidate;
    }
  }
  throw new Error(`Cannot resolve "${specifier}" from ${fromDir}`);
}

/**
 * 加载一个 TypeScript 模块并返回它的 `module.exports`。
 *
 * @param {string} relPath 相对路径（相对 `fromDir`，缺省相对仓库根目录）
 * @param {string} [fromDir] 相对路径的基准目录
 * @returns {any} 模块导出
 */
function loadTsModule(relPath, fromDir) {
  const baseDir = fromDir || REPO_ROOT;
  const file = path.resolve(baseDir, relPath);
  const js = transpile(file);

  const localRequire = (specifier) => {
    if (specifier.startsWith('.')) {
      const resolved = resolveTypeScript(path.dirname(file), specifier);
      return loadTsModule(resolved, path.dirname(resolved));
    }
    return require(specifier);
  };

  const moduleObject = { exports: {} };
  const factory = new Function('exports', 'require', 'module', '__filename', '__dirname', js);
  factory(
    moduleObject.exports,
    localRequire,
    moduleObject,
    file,
    path.dirname(file)
  );
  return moduleObject.exports;
}

module.exports = { loadTsModule };
