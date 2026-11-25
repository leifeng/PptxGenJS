/**
 * scripts/assert-publish-surface.cjs —— 发布面守卫（计划 02-01 / Task 3）。
 *
 * 这道闸门钉住 D-15 / G-03 的发布面约束：
 *
 *   1. `files` 白名单：package.json 的 files 必须与 ['dist','types'] 深度相等，
 *      且顺序敏感 —— ['types','dist'] 同样算违规；
 *   2. 发布字段扫描：files / main / module / types / exports 的序列化文本里
 *      不得出现 'specs/'、'wps-office-animation' 或语料目录名 —— 语料是只读输入，
 *      永远不是发布产物（「语料未被发布」这一事实由本条单独承担）；
 *   3. scripts 段：不得出现指向网络命令或仓库外路径的命令；本阶段新增的三条
 *      别名只允许指向 node scripts/ 下已经存在的文件。
 *
 * 边界：只读 —— 不写盘、不改 package.json、不碰语料目录（T-02-32）。
 * 失败时收集全部问题、一次性报出并以退出码 1 结束；成功打印单行 OK 摘要。
 *
 * 唯一权威的 OK 文案：'OK: publish surface is exactly [dist, types]'
 * （02-04 的 --check 第五行必须与它逐字节相同）。
 *
 * Run with: `node scripts/assert-publish-surface.cjs`
 */

'use strict';

const fs = require('fs');
const path = require('path');

const { REPO_ROOT, WPS_CORPUS_DIR } = require('./paths.cjs');

/** 统一失败前缀（D-06 / G-05）：'ERROR: <source>() error: <reason>'。 */
const ERROR_PREFIX = 'ERROR: assert-publish-surface.cjs() error: ';

/** D-15：发布白名单的唯一合法取值（顺序敏感）。 */
const EXPECTED_FILES = ['dist', 'types'];

/** 语料目录名 —— 发布字段里出现即视为泄露语料。 */
const CORPUS_DIR_NAME = path.basename(WPS_CORPUS_DIR);

/** 语料在发布字段里的特征串。 */
const CORPUS_MARKERS = ['specs/', 'wps-office-animation', CORPUS_DIR_NAME];

/** 本阶段新增的三条 npm script 别名（命令串逐字对照）。 */
const REQUIRED_ALIASES = {
  'animations:assert': 'node scripts/assert-animation-templates.cjs --all',
  'registry:check': 'node scripts/assert-registry-contract.cjs',
  'publish:check': 'node scripts/assert-publish-surface.cjs',
};

/** scripts 段里不允许出现的网络命令关键字（小写逐字子串匹配）。 */
const NETWORK_COMMANDS = [
  'curl',
  'wget',
  'ssh',
  'scp',
  'sftp',
  'telnet',
  'rsync',
  'npm publish',
  'npm install',
  'yarn publish',
  'yarn add',
  'pnpm publish',
  'pnpm add',
  'git clone',
  'git fetch',
  'git pull',
  'git push',
  'invoke-webrequest',
  'invoke-restmethod',
  'http://',
  'https://',
];

/** 路径分隔符：反斜杠运行时生成，避免在脚本文本里写死转义。 */
const SLASH = '/';
const BACKSLASH = String.fromCharCode(92);

/**
 * 把任意值压成一行短文本。
 *
 * @param {*} value 待描述的值
 * @returns {string} 短文本
 */
function describe(value) {
  const text = JSON.stringify(value);
  return typeof text === 'string' ? text : String(value);
}

/**
 * 判断一个字符是不是 ASCII 字母。
 *
 * @param {string} ch 待判断的字符
 * @returns {boolean} 是字母时为 true
 */
function isAsciiLetter(ch) {
  const code = ch.charCodeAt(0);
  return (code >= 65 && code <= 90) || (code >= 97 && code <= 122);
}

/**
 * 判断一段命令是否指向仓库外的路径。
 *
 * @param {string} command 命令串
 * @returns {boolean} 命中仓库外路径特征时为 true
 */
function pointsOutsideRepo(command) {
  const text = command.trim();
  if (text.startsWith(SLASH)) return true;
  if (text.startsWith(BACKSLASH + BACKSLASH)) return true;
  if (text.length >= 3 && text[1] === ':' && isAsciiLetter(text[0])) {
    if (text[2] === BACKSLASH || text[2] === SLASH) return true;
  }
  if (text.includes('..' + SLASH)) return true;
  if (text.includes('..' + BACKSLASH)) return true;
  if (text.startsWith('~')) return true;
  if (text.includes('$HOME')) return true;
  if (text.toUpperCase().includes('%USERPROFILE%')) return true;
  return false;
}

/**
 * 从一条 npm script 命令里取出它指向的脚本文件。
 *
 * 只认 `node scripts/<file>` 形态：目标必须落在 scripts/ 目录内。
 *
 * @param {string} command 命令串
 * @returns {string|null} 仓库内的绝对路径；形态不符时返回 null
 */
function resolveScriptTarget(command) {
  const tokens = command.trim().split(/\s+/).filter(token => token.length > 0);
  if (tokens.length < 2 || tokens[0] !== 'node') return null;
  const target = tokens[1];
  const lower = target.toLowerCase();
  const isScript = lower.endsWith('.cjs') || lower.endsWith('.mjs') || lower.endsWith('.js');
  if (!isScript) return null;
  if (!target.startsWith('scripts' + SLASH)) return null;
  const absolute = path.join(REPO_ROOT, target);
  const relative = path.relative(REPO_ROOT, absolute);
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null;
  return absolute;
}

/**
 * 读取并解析仓库根目录下的 package.json。
 *
 * @returns {object} package.json 的内容
 */
function readPackageJson() {
  const file = path.join(REPO_ROOT, 'package.json');
  let text = '';
  try {
    text = fs.readFileSync(file, 'utf8');
  } catch (error) {
    throw new Error(
      ERROR_PREFIX +
        'cannot read ' +
        file +
        ': ' +
        (error && error.message ? error.message : String(error))
    );
  }
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(
      ERROR_PREFIX +
        'cannot parse ' +
        file +
        ': ' +
        (error && error.message ? error.message : String(error))
    );
  }
}

/**
 * 断言一：files 白名单恰为 ['dist','types']（深度相等且顺序敏感）。
 *
 * @param {object} pkg package.json 的内容
 * @param {string[]} problems 违规项收集器
 */
function checkFilesWhitelist(pkg, problems) {
  const actual = pkg.files;
  const same =
    Array.isArray(actual) &&
    actual.length === EXPECTED_FILES.length &&
    actual.every((entry, index) => entry === EXPECTED_FILES[index]);
  if (!same) {
    problems.push(
      'package.json files must be exactly ' +
        describe(EXPECTED_FILES) +
        ' (order-sensitive), got ' +
        describe(actual)
    );
  }
}

/**
 * 断言二：发布字段里不得出现语料路径特征。
 *
 * @param {object} pkg package.json 的内容
 * @param {string[]} problems 违规项收集器
 */
function checkPublishFields(pkg, problems) {
  const fields = ['files', 'main', 'module', 'types', 'exports'];
  for (const field of fields) {
    const text = JSON.stringify(pkg[field] === undefined ? '' : pkg[field]);
    for (const marker of CORPUS_MARKERS) {
      if (text.indexOf(marker) !== -1) {
        problems.push(
          'publish field "' + field + '" leaks the corpus marker "' + marker + '": ' + text
        );
      }
    }
  }
}

/**
 * 断言三：scripts 段不得指向网络命令或仓库外路径；三条新别名只指向
 * node scripts/ 下已经存在的文件。
 *
 * @param {object} pkg package.json 的内容
 * @param {string[]} problems 违规项收集器
 */
function checkScripts(pkg, problems) {
  const scripts = pkg.scripts;
  if (!scripts || typeof scripts !== 'object') {
    problems.push('package.json has no scripts section');
    return;
  }
  for (const name of Object.keys(scripts)) {
    const command = scripts[name];
    if (typeof command !== 'string' || !command.trim().length) {
      problems.push('scripts."' + name + '" is not a non-empty command string');
      continue;
    }
    const lower = command.toLowerCase();
    for (const keyword of NETWORK_COMMANDS) {
      if (lower.indexOf(keyword) !== -1) {
        problems.push(
          'scripts."' + name + '" points at a network command ("' + keyword + '"): ' + command
        );
      }
    }
    if (pointsOutsideRepo(command)) {
      problems.push('scripts."' + name + '" points outside the repository: ' + command);
    }
  }
  for (const name of Object.keys(REQUIRED_ALIASES)) {
    const expected = REQUIRED_ALIASES[name];
    const actual = scripts[name];
    if (actual === undefined) {
      problems.push(
        'package.json is missing the "' + name + '" alias (expected "' + expected + '")'
      );
      continue;
    }
    if (actual !== expected) {
      problems.push(
        'scripts."' + name + '" must be exactly "' + expected + '", got "' + actual + '"'
      );
      continue;
    }
    const target = resolveScriptTarget(actual);
    if (!target) {
      problems.push(
        'scripts."' + name + '" does not point at a node script under scripts/: ' + actual
      );
      continue;
    }
    if (!fs.existsSync(target)) {
      problems.push(
        'scripts."' + name + '" points at a missing file: ' + path.relative(REPO_ROOT, target)
      );
    }
  }
}

/**
 * 跑完整道发布面守卫（CLI 用：三条断言一起收）。
 *
 * @returns {string[]} 全部违规项（空数组表示通过）
 */
function collectPublishSurfaceProblems() {
  const pkg = readPackageJson();
  const problems = [];
  checkFilesWhitelist(pkg, problems);
  checkPublishFields(pkg, problems);
  checkScripts(pkg, problems);
  return problems;
}

/**
 * 窄接口：只做发布面的两条断言（files 白名单 + 发布字段扫描）。
 *
 * 供 `node scripts/gen-animation-templates.cjs --check` 内嵌调用：package.json
 * 的 files 必须严格等于 ['dist','types']，发布字段里不得漏出语料路径特征。
 * 不打印任何输出 —— 失败时抛带统一前缀的错误，由调用方决定退出码与文案。
 *
 * @returns {string[]} 通过校验的 files 白名单
 * @throws {Error} 任一条断言不成立时抛出（统一前缀）
 */
function checkPublishSurface() {
  const pkg = readPackageJson();
  const problems = [];
  checkFilesWhitelist(pkg, problems);
  checkPublishFields(pkg, problems);
  if (problems.length) {
    throw new Error(
      ERROR_PREFIX +
        problems.length +
        ' publish-surface violation(s):\n  ' +
        problems.join('\n  ')
    );
  }
  return pkg.files.slice();
}

/**
 * CLI 入口。
 *
 * @returns {number} 退出码（0 通过、1 有违规）
 */
function main() {
  const problems = collectPublishSurfaceProblems();
  if (problems.length) {
    process.stderr.write(
      ERROR_PREFIX +
        problems.length +
        ' publish-surface violation(s):\n  ' +
        problems.join('\n  ') +
        '\n'
    );
    return 1;
  }
  process.stdout.write('OK: publish surface is exactly [dist, types]\n');
  return 0;
}

module.exports = {
  checkPublishSurface,
  EXPECTED_FILES,
  REQUIRED_ALIASES,
  CORPUS_MARKERS,
};

if (require.main === module) {
  let exitCode = 0;
  try {
    exitCode = main();
  } catch (error) {
    const message = error && error.message ? error.message : String(error);
    process.stderr.write(
      (message.indexOf(ERROR_PREFIX) === 0 ? message : ERROR_PREFIX + message) + '\n'
    );
    exitCode = 1;
  }
  if (exitCode) {
    process.exit(exitCode);
  }
}
