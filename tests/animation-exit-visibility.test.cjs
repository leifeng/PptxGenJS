/**
 * tests/animation-exit-visibility.test.cjs —— 退场动画的可见性时序回归
 * （debug 会话 node-demo-animation-noop 的守卫测试，第 3 个根因）。
 *
 * 背景：退场模板原先是从同族入场模板派生的 —— 入场模板开头有一个
 * `<p:set>` 把 `style.visibility` 置成 `visible`，派生器又在末尾追加了一个
 * 把 `style.visibility` 置成 `hidden` 的 `<p:set>`，**两者的延时都是 0**。
 * 于是退场动画一开始就���形状隐藏，动画播在一个看不见的形状上，肉眼就是
 * 「退场动画没效果」（动画窗格里有条目，点下去也确实触发了）。
 *
 * 真实 PowerPoint 的 9 个退场样本（无例外）只有**结尾一个** visibility 节点：
 *   `<p:set> … <p:strVal val="hidden"/> … <p:cond delay="dur-1"/> … </p:set>`
 * —— dur=500 → delay 499，dur=700 → delay 699。开头那个 `visible` 节点不存在。
 *
 * 本文件把三条不变式钉死（任何一条被破坏都必须变红）：
 *   1. 模板层：42 条退场模板每条恰好一个 visibility set，终值 `hidden`，
 *      延时是 `__ENDDELAY__` 占位符；模板里不再有 `val="visible"`；
 *   2. 端到端：渲染出的 timing 里那个 visibility set 的延时 == duration - 1，
 *      占位符全部回填（输出里不残留 `__ENDDELAY__`）；
 *   3. 对照组：入场效果**仍然**保留开头的 `visible@0` —— 修退场不能把入场
 *      一起改掉（防过度修正）。
 *
 * 写法沿用 tests/animation-fill-polarity.test.cjs：`let failures = 0` +
 * `check()` / `checkTrue()` + 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * Run with: node tests/animation-exit-visibility.test.cjs
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层（与 animation-fill-polarity.test.cjs 同款）──────────────────

/** 失败信息要短：拼出来的 XML 有几千字符，截断后仍然够定位。 */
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
 * @param {string} [detail] 失败时补一句细节
 */
function checkTrue(label, condition, detail) {
  checks++;
  const ok = Boolean(condition);
  if (!ok) failures++;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${ok || detail === undefined ? '' : `: ${detail}`}`);
}

// ── 模块装载 ──────────────────────────────────────────────────────────────

/** 模板库加载失败时留 null，据此软失败而不是整文件崩掉。 */
let exitTemplates = null;
try {
  exitTemplates = loadTsModule('src/animations/exit.ts').exitTemplates;
} catch (error) {
  console.log(`NOTE  src/animations/exit.ts 加载失败：${error && error.message}`);
}

/** `src/slide.ts` 加载失败时留 null，据此软失败而不是整文件崩掉。 */
let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

/**
 * 造一个真的 `Slide` 实例（走类本身，而不是假对象）。
 *
 * @param {Array<Object>} objects 对象数组
 * @returns {Object|null} Slide 实例（类加载失败时返回 null）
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
 * 调用 `genXmlAnimation` 并把结果 / 异常收成一对，便于断言。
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

// ── XML 扫描工具（仓内没有 OOXML 解析器，只有字符串扫描）──────────────────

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

/** 单段退场效果（不含 D-13 的 backOut* 组合体）。 */
const SINGLE_SEGMENT_EXIT_EFFECTS = [
  'fadeOut',
  'bounceOut',
  'zoomOut',
  'rotateOut',
  'slideOutDown',
  'fxWheelOut1',
  'lightSpeedOutRight',
];

// ── 断言 ──────────────────────────────────────────────────────────────────

checkTrue('退场模板库已就位', Boolean(exitTemplates && Object.keys(exitTemplates).length > 0));

const slide = realSlide([{ _type: 'text', options: { id: 'card-a' } }]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

// ── 1. 模板层：每条退场模板只有一个 visibility 节点，且是结尾那个 hidden ──
if (exitTemplates) {
  const keys = Object.keys(exitTemplates);
  check('EXIT-01：退场模板条数', keys.length, 42);

  const bad = [];
  for (const key of keys) {
    const sets = visibilitySets(exitTemplates[key].xml);
    if (
      sets.length !== 1 ||
      sets[0].value !== 'hidden' ||
      sets[0].delay !== '__ENDDELAY__'
    ) {
      bad.push(`${key}: ${JSON.stringify(sets)}`);
    }
  }
  check('EXIT-01：每条退场模板恰好一个 visibility set（hidden@__ENDDELAY__）', bad, []);

  const visibleLeftovers = keys.filter((key) =>
    /<p:strVal val="visible"\/>/.test(exitTemplates[key].xml)
  );
  check('EXIT-02：退场模板里不再有 val="visible" 的 set', visibleLeftovers, []);

  const unsubstituted = keys.filter((key) => exitTemplates[key].xml.indexOf('__ENDDELAY__') === -1);
  check('EXIT-02：每条退场模板都带 __ENDDELAY__ 占位符', unsubstituted.length, 0);
}

// ── 2. 端到端：渲染出的 visibility set 延时 == duration - 1 ─────────────────
if (slide) {
  for (const effect of SINGLE_SEGMENT_EXIT_EFFECTS) {
    for (const duration of [500, 700, 1000]) {
      const result = generate(slide, 'card-a', { effect, duration });
      checkTrue(
        `EXIT-03：${effect}（duration=${duration}）渲染不抛错`,
        result.error === null,
        result.error ? result.error.message : ''
      );
      const sets = visibilitySets(result.xml);
      check(
        `EXIT-03：${effect}（duration=${duration}）恰好一个 visibility set`,
        sets.length,
        1
      );
      check(
        `EXIT-03：${effect}（duration=${duration}）终值是 hidden`,
        sets.length === 1 ? sets[0].value : null,
        'hidden'
      );
      check(
        `EXIT-03：${effect}（duration=${duration}）延时是 duration - 1`,
        sets.length === 1 ? sets[0].delay : null,
        String(duration - 1)
      );
    }
  }

  // 占位符必须全部回填：输出里不该再出现 `__ENDDELAY__`。
  const one = generate(slide, 'card-a', { effect: 'fadeOut', duration: 500 });
  checkTrue(
    'EXIT-04：渲染结果里不残留 __ENDDELAY__ 占位符',
    one.xml.indexOf('__ENDDELAY__') === -1
  );
  checkTrue(
    'EXIT-04：渲染结果里不残留 val="visible"（退场不再有开头置可见）',
    one.xml.indexOf('<p:strVal val="visible"/>') === -1
  );

  // ── 3. 对照组：入场效果仍然保留开头的 visible@0（防过度修正）──────────
  const fadeIn = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500 });
  const inSets = visibilitySets(fadeIn.xml);
  check('EXIT-05：入场效果恰好一个 visibility set', inSets.length, 1);
  check(
    'EXIT-05：入场效果的终值仍是 visible',
    inSets.length === 1 ? inSets[0].value : null,
    'visible'
  );
  check(
    'EXIT-05：入场效果的 visibility set 仍在开头（delay=0）',
    inSets.length === 1 ? inSets[0].delay : null,
    '0'
  );
} else {
  checks += 1;
  failures += 1;
  console.log('FAIL  EXIT-03：src/slide.ts 不可用，端到端断言无法执行');
}

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}  ${checks - failures}/${checks} 项断言通过`);
process.exit(failures === 0 ? 0 : 1);
