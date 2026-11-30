/**
 * tests/animation-exit.test.cjs —— 退场族 24 条模板 + 隐藏时刻套件。
 *
 * 口径（03-CONTEXT.md D3-29 / D3-30 / D3-31 / D3-35；语料重建 2026-11-26）：
 *
 *   - 库内退场模板 **24 条**，总模板 **103 条**（56 / 22 / 24 / 1），语料 **104 页**；
 *   - 每条退场模板恰有一处把形状置 `hidden` 的 `<p:set>`，其 delay 由生成器
 *     占位符化成 `__HIDEDELAY__`（不使用旧 `__ENDDELAY__`）；
 *   - 渲染后的隐藏延时 = **相对效果起点**的「渲染后链长 − 1ms」：
 *     `duration=500 ⇒ 499`、`duration=2000 ⇒ 1999`；
 *     绝对隐藏时刻 = 效果 cTn 的 delay + 该相对值（`1000 / 2000 ⇒ 2999`）；
 *   - 入场 / 强调 / 路径模板**不出现隐藏语义**（对照断言）；
 *   - 退场模板本体不残留 `fill="remove"`（D-89 / D3-36）。
 *
 * 写法沿用 SP-5：手搓 node + check()/checkTrue()，不引 XML 解析器。
 *
 * Run with: `node tests/animation-exit.test.cjs`
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

const generator = require('../scripts/gen-animation-templates.cjs');

let failures = 0;
let checks = 0;

function check(label, actual, expected) {
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  checks++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${JSON.stringify(actual)} expected ${JSON.stringify(expected)}`);
}

function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

// ── 模块装载 ──────────────────────────────────────────────────────────────

const exitModule = loadTsModule('src/animations/exit.ts');
const entranceModule = loadTsModule('src/animations/entrance.ts');
const emphasisModule = loadTsModule('src/animations/emphasis.ts');
const pathModule = loadTsModule('src/animations/path.ts');
const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');

const exitTemplates = exitModule.exitTemplates;
const entranceTemplates = entranceModule.entranceTemplates;
const emphasisTemplates = emphasisModule.emphasisTemplates;
const pathTemplates = pathModule.pathTemplates;

function countMatches(text, re) {
  const flags = re.flags.indexOf('g') === -1 ? `${re.flags}g` : re.flags;
  const found = String(text).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

/** 取所有 `style.visibility` 的 `<p:set>` 的 (delay, value)。 */
function visibilitySets(xml) {
  const out = [];
  const re = /<p:set>[\s\S]*?<\/p:set>/g;
  let match = re.exec(String(xml));
  while (match !== null) {
    const block = match[0];
    if (/style\.visibility/.test(block)) {
      const cond = /<p:cond\s+delay="([^"]*)"/.exec(block);
      const value = /<p:strVal val="([^"]*)"\/>/.exec(block);
      out.push({ delay: cond ? Number(cond[1]) : NaN, value: value ? value[1] : null });
    }
    match = re.exec(String(xml));
  }
  return out;
}

const host = { _slideObjects: [{ _type: 'shape', options: { id: 'card-a' } }] };
function render(effect, duration, delay) {
  const config = { effect, duration };
  if (delay !== undefined) config.delay = delay;
  return engine.buildPageAnimationTiming(host, [{ elId: 'card-a', config }], 'addAnimation').xml;
}

// ── 1. 库容：24 条退场 / 103 条总数 / 104 页语料 ─────────────────────────

const exitKeys = Object.keys(exitTemplates).sort();
check('退场模板恰好 24 条', exitKeys.length, 24);
check('生成器常量的退场条数 == 24', generator.LIBRARY_COUNTS.exit, 24);
check('模板总数 == 103', generator.EXPECTED_LIBRARY_TOTAL, 103);
check('语料页数 == 104', generator.EXPECTED_CORPUS_PAGES, 104);

check('入场族 56 条', Object.keys(entranceTemplates).length, generator.LIBRARY_COUNTS.entr);
check('强调族 22 条', Object.keys(emphasisTemplates).length, generator.LIBRARY_COUNTS.emph);
check('路径族 1 条', Object.keys(pathTemplates).length, generator.LIBRARY_COUNTS.path);
check(
  '四族合计 == 103',
  Object.keys(entranceTemplates).length +
    Object.keys(emphasisTemplates).length +
    Object.keys(exitTemplates).length +
    Object.keys(pathTemplates).length,
  103
);

check('每个退场键都以 exit_ 开头', exitKeys.filter((key) => key.indexOf('exit_') !== 0), []);
check(
  '每个退场模板的 presetClass 都是 exit',
  exitKeys.filter((key) => exitTemplates[key].presetClass !== 'exit'),
  []
);
check(
  '每个退场模板的 presetKey 字段 == 键名',
  exitKeys.filter((key) => exitTemplates[key].presetKey !== key),
  []
);

// ── 2. 每条退场模板：一处 __HIDEDELAY__ + hidden 语义 + 不残留 remove ─────

const missingHidePlaceholder = [];
const multipleHidePlaceholders = [];
const missingHiddenSet = [];
const removeFillBodies = [];
const endDelayBodies = [];

for (const key of exitKeys) {
  const xml = exitTemplates[key].xml;
  const placeholderCount = countMatches(xml, /__HIDEDELAY__/g);
  if (placeholderCount === 0) missingHidePlaceholder.push(key);
  if (placeholderCount > 1) multipleHidePlaceholders.push(`${key}×${placeholderCount}`);

  const hidden = visibilitySets(xml).filter((one) => one.value === 'hidden');
  if (hidden.length !== 1) missingHiddenSet.push(`${key}×${hidden.length}`);

  if (/fill="remove"/.test(xml)) removeFillBodies.push(key);
  if (/__ENDDELAY__/.test(xml)) endDelayBodies.push(key);
}

check('每条退场模板恰有一处 __HIDEDELAY__（一条也不缺）', missingHidePlaceholder, []);
check('每条退场模板的 __HIDEDELAY__ 不超过一处', multipleHidePlaceholders, []);
check('每条退场模板恰有一处把形状置 hidden 的 <p:set>', missingHiddenSet, []);
check('退场模板本体不残留 fill="remove"（D-89）', removeFillBodies, []);
check('退场模板不再使用旧占位符 __ENDDELAY__', endDelayBodies, []);

// ── 3. 入场 / 强调 / 路径：没有隐藏语义（对照断言） ───────────────────────

const nonExit = [
  ['entrance', entranceTemplates],
  ['emphasis', emphasisTemplates],
  ['path', pathTemplates],
];
const nonExitHidden = [];
const nonExitHidePlaceholder = [];
for (const [family, table] of nonExit) {
  for (const key of Object.keys(table)) {
    const xml = table[key].xml;
    // emphasis_blink 的 hidden→visible 是强调动画本身（闪烁），不是退场终态；
    // 对照断言只要求入场 / 路径不出现隐藏语义。
    if ((family === 'entrance' || family === 'path') && /<p:strVal val="hidden"\/>/.test(xml)) {
      nonExitHidden.push(`${family}/${key}`);
    }
    if (xml.indexOf('__HIDEDELAY__') !== -1) nonExitHidePlaceholder.push(`${family}/${key}`);
  }
}
check('入场 / 路径模板都不出现隐藏语义', nonExitHidden, []);
check('入场 / 强调 / 路径模板都不带 __HIDEDELAY__', nonExitHidePlaceholder, []);

// ── 4. 注册表：24 个退场实例键 1:1 命中退场模板 ──────────────────────────

check('注册表 out 族恰好 24 个实例键', registry.listEffects('out').length, 24);
check(
  '注册表 out 族名字集合 == exitTemplates 键集合',
  registry.listEffects('out').slice().sort(),
  exitKeys
);

const badResolution = [];
for (const key of exitKeys) {
  let resolved = null;
  try {
    resolved = registry.resolveEffect(key);
  } catch (error) {
    badResolution.push(`${key}: ${error.message.slice(0, 80)}`);
    continue;
  }
  if (resolved.presetKeys.length !== 1 || resolved.presetKeys[0] !== key) {
    badResolution.push(`${key}: presetKeys=${JSON.stringify(resolved.presetKeys)}`);
    continue;
  }
  if (!Array.isArray(resolved.templates) || resolved.templates.length !== 1 || !resolved.templates[0].length) {
    badResolution.push(`${key}: template body missing`);
  }
  try {
    registry.getTemplateByPresetKey(key);
  } catch (error) {
    badResolution.push(`${key}: getTemplateByPresetKey misses`);
  }
}
check('24 个退场实例键各自 1:1 命中退场模板', badResolution, []);

// ── 5. 隐藏延时：相对效果起点的「渲染后链长 − 1ms」 ──────────────────────

const exitFade500 = visibilitySets(render('exit_fade', 500, 0)).filter((one) => one.value === 'hidden');
check('exit_fade / delay=0 / duration=500 ⇒ 隐藏延时 499（相对值）', exitFade500.map((one) => one.delay), [499]);

const exitFadeLate = visibilitySets(render('exit_fade', 2000, 1000)).filter((one) => one.value === 'hidden');
check('exit_fade / delay=1000 / duration=2000 ⇒ 隐藏延时 1999（相对值，与 delay 无关）', exitFadeLate.map((one) => one.delay), [1999]);

// 绝对隐藏时刻 = 效果 cTn 自己的起点延时 + 隐藏 set 的相对延时。
const effectCtnDelay = (xml) => {
  const at = String(xml).indexOf('presetID=');
  if (at === -1) return -1;
  const cond = /<p:cond\b[^>]*\bdelay="([^"]*)"/.exec(String(xml).slice(at));
  return cond ? Number(cond[1]) : -1;
};
const lateXml = render('exit_fade', 2000, 1000);
check('exit_fade / delay=1000 ⇒ 效果 cTn 起点 1000ms', effectCtnDelay(lateXml), 1000);
check(
  'exit_fade / delay=1000 / duration=2000 ⇒ 绝对隐藏时刻 2999ms',
  effectCtnDelay(lateXml) + Number(exitFadeLate[0].delay),
  2999
);

// 每条退场键在「duration = 该模板默认链长」时，隐藏延时 == 链长 − 1。
const hiddenMismatch = [];
for (const key of exitKeys) {
  const duration = Math.max(1, Math.round(Number(exitTemplates[key].defaultDuration) || 0));
  const hidden = visibilitySets(render(key, duration, 0)).filter((one) => one.value === 'hidden');
  if (hidden.length !== 1 || hidden[0].delay !== duration - 1) {
    hiddenMismatch.push(`${key}: delay=${hidden.map((one) => one.delay).join(',')} expected ${duration - 1}`);
  }
}
check('24 条退场模板：隐藏延时都等于「相对效果起点的链长 − 1ms」', hiddenMismatch, []);

console.log(
  failures === 0
    ? `\nALL ANIMATION EXIT TESTS PASS (${checks} checks)`
    : `\n${failures} of ${checks} ANIMATION EXIT TEST(S) FAILED`
);
process.exit(failures === 0 ? 0 : 1);
