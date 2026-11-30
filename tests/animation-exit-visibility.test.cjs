/**
 * tests/animation-exit-visibility.test.cjs —— 退场动画的可见性时序（语料重建后）。
 *
 * 语料里的退场模板只有**结尾一个** visibility `<p:set>`：
 *
 *   `<p:set> … <p:strVal val="hidden"/> … <p:cond delay="__HIDEDELAY__"/> … </p:set>`
 *
 * 引擎在渲染时把 `__HIDEDELAY__` 重算成：
 *
 *   隐藏延时（相对效果起点） = max(0, 渲染后整条动画链的跨度 - 1)
 *
 * 隐藏 `<p:set>` 位于带 `presetID` 的效果 cTn 的 `childTnLst` 内，它的
 * `<p:cond delay>` 是**相对**那个效果 cTn 的起点的；效果 cTn 自己的起点已经
 * 承担了 `config.delay`。所以属性值与 `config.delay` 无关：
 *
 *   相对属性值：duration=500 → 499；duration=2000 → 1999。
 *   绝对隐藏时刻 = 效果 cTn 的 delay + 相对属性值：
 *   delay=0 / duration=500 → 499；delay=1000 / duration=2000 → 2999。
 *
 * 语料里的字面值（499 / 699）是「原始链长」的产物，是**相对**值。
 *
 * 本文件钉住的不变式：
 *   1. 模板层：24 条退场模板每条恰好一个 hidden set，延时是 `__HIDEDELAY__`；
 *      模板里没有 `val="visible"`，也没有旧的 `__ENDDELAY__`；
 *   2. 端到端：每个退场效果 × 多个 duration，隐藏延时（相对）== duration - 1；
 *      绝对隐藏时刻 = 效果起点 delay + duration - 1
 *      （delay=1000 / duration=2000 ⇒ 1000 + 1999 = 2999）；
 *   3. 占位符全部回填（输出里不残留 `__`）；
 *   4. 对照组：入场模板保留开头的 `visible@0`，没有 hidden 语义；
 *   5. 强调 / 路径模板不含 hidden set（非退场家族不该有隐藏时刻）。
 *
 * Run with: node tests/animation-exit-visibility.test.cjs
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层 ────────────────────────────────────────────────────────────

const MAX_LOGGED = 160;

/**
 * 把取值压成单行可打印文本。
 *
 * @param {any} value 取值
 * @returns {string} 单行文本
 */
function brief(value) {
  const text = JSON.stringify(value);
  if (typeof text !== 'string') return String(value);
  return text.length > MAX_LOGGED ? `${text.slice(0, MAX_LOGGED)}…(${text.length} chars)` : text;
}

let failures = 0;
let checks = 0;

/**
 * 比较两个值（按 JSON 结构比）。
 *
 * @param {string} label 断言名
 * @param {any} actual 实际值
 * @param {any} expected 期望值
 */
function check(label, actual, expected) {
  checks++;
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: got ${brief(actual)} expected ${brief(expected)}`);
}

/**
 * 断言一个布尔条件。
 *
 * @param {string} label 断言名
 * @param {boolean} condition 条件
 * @param {string} [detail] 失败时补充说明
 */
function checkTrue(label, condition, detail) {
  checks++;
  const ok = Boolean(condition);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || detail === undefined ? '' : `: ${detail}`}`);
}

// ── 模块装载 ──────────────────────────────────────────────────────────────

const exitTemplates = loadTsModule('src/animations/exit.ts').exitTemplates;
const entranceTemplates = loadTsModule('src/animations/entrance.ts').entranceTemplates;
const emphasisTemplates = loadTsModule('src/animations/emphasis.ts').emphasisTemplates;
const pathTemplates = loadTsModule('src/animations/path.ts').pathTemplates;
const registry = loadTsModule('src/animations/registry.ts');
const engine = loadTsModule('src/animations/engine.ts');

let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

/**
 * 造一个真的 `Slide` 实例。
 *
 * @param {Array<Object>} objects 对象数组
 * @returns {Object|null} Slide 实例
 */
function realSlide(objects) {
  const SlideClass = slideModule && slideModule.default;
  if (!SlideClass) return null;
  const slide = new SlideClass({
    addSlide: () => null,
    getSlide: () => null,
    presLayout: 'LAYOUT_16x9',
    setSlideNum: () => undefined,
    slideId: 1,
    slideRId: 2,
    slideNumber: 1,
  });
  slide._slideObjects = objects || [];
  return slide;
}

/**
 * 调用 `genXmlAnimation` 并把结果 / 异常收成一对。
 *
 * @param {Object} slide Slide 实例
 * @param {string} elId 目标 ID
 * @param {Object} config 动画配置
 * @returns {{xml: string, error: Error|null}} 结果与异常
 */
function generate(slide, elId, config) {
  try {
    return { xml: slide.genXmlAnimation(elId, config), error: null };
  } catch (error) {
    return { xml: '', error };
  }
}

// ── XML 扫描工具 ──────────────────────────────────────────────────────────

/**
 * 取出一段 XML 里所有「改 `style.visibility` 的 `<p:set>`」。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{value: string|null, delay: string|null}>} 每个 set 的终值与延时
 */
function visibilitySets(xml) {
  const found = [];
  const re = /<p:set>([\s\S]*?)<\/p:set>/g;
  let match = re.exec(String(xml));
  while (match !== null) {
    const body = match[1];
    if (/<p:attrName>style\.visibility<\/p:attrName>/.test(body)) {
      const value = /<p:strVal val="([^"]*)"\/>/.exec(body);
      const delay = /<p:cond delay="([^"]*)"\/>/.exec(body);
      found.push({ value: value ? value[1] : null, delay: delay ? delay[1] : null });
    }
    match = re.exec(String(xml));
  }
  return found;
}

// ── 1. 模板层：24 条退场模板的 hidden set ────────────────────────────────

const exitKeys = Object.keys(exitTemplates);
check('EXIT-01：退场模板条数 = 24', exitKeys.length, 24);
check(
  'EXIT-01：退场模板恰好覆盖注册表的 out 家族（24 条实例键）',
  exitKeys.slice().sort(),
  registry.listEffects('out').slice().sort()
);

const badTemplateSets = [];
for (const key of exitKeys) {
  const sets = visibilitySets(exitTemplates[key].xml);
  if (sets.length !== 1 || sets[0].value !== 'hidden' || sets[0].delay !== '__HIDEDELAY__') {
    badTemplateSets.push(`${key}: ${JSON.stringify(sets)}`);
  }
}
check('EXIT-01：每条退场模板恰好一个 hidden@__HIDEDELAY__', badTemplateSets, []);

check(
  'EXIT-02：退场模板里没有 val="visible"',
  exitKeys.filter((key) => exitTemplates[key].xml.indexOf('val="visible"') !== -1),
  []
);
check(
  'EXIT-02：旧的 __ENDDELAY__ 占位符已全部替换为 __HIDEDELAY__',
  exitKeys.filter((key) => exitTemplates[key].xml.indexOf('__ENDDELAY__') !== -1),
  []
);
check(
  'EXIT-02：每条退场模板恰好一个 hidden set',
  exitKeys.filter((key) => visibilitySets(exitTemplates[key].xml).length !== 1),
  []
);

// ── 2. 端到端：隐藏延时（相对效果起点）= duration - 1 ────────────────────

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

const outEffects = registry.listEffects('out');
check('EXIT-03：注册表里枚举到 24 个退场效果', outEffects.length, 24);

const offenders = [];
for (const effect of outEffects) {
  for (const duration of [500, 700, 1000]) {
    const result = generate(slide, 'card-a', { effect, duration });
    if (result.error) {
      offenders.push(`${effect}@${duration}: 渲染抛错 ${result.error.message}`);
      continue;
    }
    const sets = visibilitySets(result.xml);
    if (sets.length !== 1) {
      offenders.push(`${effect}@${duration}: visibility set ${sets.length} 个`);
      continue;
    }
    if (sets[0].value !== 'hidden') {
      offenders.push(`${effect}@${duration}: 终值 ${sets[0].value}`);
      continue;
    }
    if (Number(sets[0].delay) !== duration - 1) {
      offenders.push(`${effect}@${duration}: 隐藏延时（相对）${sets[0].delay} ≠ ${duration} - 1`);
      continue;
    }
    if (result.xml.indexOf('__') !== -1) {
      offenders.push(`${effect}@${duration}: 残留占位符`);
    }
  }
}
check('EXIT-03：每个退场效果的隐藏延时（相对效果起点）== duration - 1 且无残留占位符', offenders, []);

// 两个基准：相对属性值 499 / 1999；绝对隐藏时刻 499 / 2999。
const baseline = generate(slide, 'card-a', { effect: 'exit_fade', duration: 500 });
check(
  'EXIT-04：exit_fade duration=500 / delay=0 → hidden @ 499ms（相对值）',
  visibilitySets(baseline.xml).map((set) => set.delay),
  ['499']
);

const late = generate(slide, 'card-a', { effect: 'exit_fade', duration: 2000, delay: 1000 });
check(
  'EXIT-04：exit_fade duration=2000 / delay=1000 → hidden @ 1999ms（相对值，与 delay 无关）',
  visibilitySets(late.xml).map((set) => set.delay),
  ['1999']
);
check(
  'EXIT-04：late 渲染不残留旧字面量 699',
  late.xml.indexOf('delay="699"'),
  -1
);

// 绝对隐藏时刻 = 效果 cTn 自己的起点延时 + 隐藏 set 的相对延时。
const effectCtnDelay = (xml) => {
  const at = String(xml).indexOf('presetID=');
  if (at === -1) return -1;
  const cond = /<p:cond\b[^>]*\bdelay="([^"]*)"/.exec(String(xml).slice(at));
  return cond ? Number(cond[1]) : -1;
};
check(
  'EXIT-04：exit_fade duration=2000 / delay=1000 → 效果 cTn 起点 1000ms',
  effectCtnDelay(late.xml),
  1000
);
check(
  'EXIT-04：绝对隐藏时刻 = 起点 1000 + 相对 1999 ⇒ 2999ms',
  effectCtnDelay(late.xml) + Number(visibilitySets(late.xml)[0].delay),
  2999
);

// 链跨度仍然是 user duration（隐藏时刻不是按单段 dur 算的旁证）。
const engineXml = engine
  .buildAnimationTiming(realSlide([{ _type: 'text', options: { id: 'card-a' } }]), 'card-a', {
    effect: 'exit_fade',
    duration: 2000,
    delay: 1000,
  })
  .xml;
checkTrue(
  'EXIT-04：行为段 dur=2000（整链跨度 = user duration）',
  engineXml.indexOf('<p:cTn id="6" dur="2000"/>') !== -1,
  brief(engineXml.slice(0, 200))
);

// ── 3. 对照组：入场模板的 visible@0，没有 hidden 语义 ─────────────────────

const entranceKeys = Object.keys(entranceTemplates);
check('EXIT-05：entr 模板表 56 条（另有 8 个 entrance_spin_* 复用 emph 模板）', entranceKeys.length, 56);
check(
  'EXIT-05：按名字前缀的 entrance_* 共 64 个实例键',
  registry.listEffects().filter((name) => name.indexOf('entrance_') === 0).length,
  64
);

const badEntrySets = [];
for (const key of entranceKeys) {
  const sets = visibilitySets(entranceTemplates[key].xml);
  const delayOk = sets.length === 1 && (sets[0].delay === '0' || /^__DELAY_\d+__$/.test(sets[0].delay));
  if (sets.length !== 1 || sets[0].value !== 'visible' || !delayOk) {
    badEntrySets.push(`${key}: ${JSON.stringify(sets)}`);
  }
  if (entranceTemplates[key].xml.indexOf('val="hidden"') !== -1) {
    badEntrySets.push(`${key}: 入场模板带 hidden 终值`);
  }
}
check('EXIT-05：每条 entr 模板恰好一个 visible 开头的 set 且无 hidden', badEntrySets, []);

// 8 个 entrance_spin_* 的 presetClass 是 emph，模板里没有 visibility set。
const spinKeys = registry.listEffects().filter((name) => name.indexOf('entrance_spin_') === 0);
check('EXIT-05：entrance_spin_* 共 8 个', spinKeys.length, 8);
check(
  'EXIT-05：entrance_spin_* 复用的 emph 模板没有 visibility set',
  spinKeys.filter((key) => visibilitySets(emphasisTemplates[key].xml).length !== 0),
  []
);

const entrance = generate(slide, 'card-a', { effect: 'entrance_fade', duration: 500 });
check(
  'EXIT-05：入场效果渲染后 visibility set 仍是 visible@0',
  visibilitySets(entrance.xml),
  [{ value: 'visible', delay: '0' }]
);

const appear = generate(slide, 'card-a', { effect: 'entrance_appear', duration: 1 });
check(
  'EXIT-05：零链入场 entrance_appear 也是 visible@0',
  visibilitySets(appear.xml),
  [{ value: 'visible', delay: '0' }]
);

// ── 4. 强调 / 路径模板不含 hidden set ─────────────────────────────────────

const nonExitHidden = [];
for (const [family, table] of [
  ['emphasis', emphasisTemplates],
  ['path', pathTemplates],
]) {
  for (const key of Object.keys(table)) {
    const sets = visibilitySets(table[key].xml);
    if (sets.some((set) => set.value === 'hidden')) nonExitHidden.push(`${family}/${key}`);
  }
}
check('EXIT-06：强调 / 路径模板没有 hidden set', nonExitHidden, []);

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}  ${checks - failures}/${checks} 项断言通过`);
process.exit(failures === 0 ? 0 : 1);
