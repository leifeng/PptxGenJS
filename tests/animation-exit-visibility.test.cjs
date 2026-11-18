/**
 * tests/animation-exit-visibility.test.cjs —— 退场动画的可见性时序回归
 * （debug 会话 node-demo-animation-noop 的守卫测试，第 3 个根因）。
 *
 * 背景：退场模板原先是从同族入场模板派生的 —— 入场模板开头有一个
 * `<p:set>` 把 `style.visibility` 置成 `visible`，派生器又在末尾追加了一个
 * 把 `style.visibility` 置成 `hidden` 的 `<p:set>`，**两者的延时都是 0**。
 * 于是退场动画一开始就把形状隐藏，动画播在一个看不见的形状上，肉眼就是
 * 「退场动画没效果」（动画窗格里有条目，点下去也确实触发了）。
 *
 * 真实 PowerPoint 的 9 个退场样本（无例外）只有**结尾一个** visibility 节点：
 *   `<p:set> … <p:strVal val="hidden"/> … <p:cond delay="dur-1"/> … </p:set>`
 * —— dur=500 → delay 499，dur=700 → delay 699。开头那个 `visible` 节点不存在。
 *
 * 再后来又发现第二层问题（第 4 轮根因）：**多段递进**的退场效果（弹跳、
 * 旋转、擦除这类由多段 anim/animScale 串起来的模板）整条链远长于 `duration`
 * —— 链上最晚一段的起点可能是 1834ms，而 `duration` 只有 500ms。若隐藏延时
 * 只按 `duration - 1` 算，形状会在第 1 段结束时（499ms）就被隐藏，后半段动画
 * 播在不可见的形状上，肉眼同样是「没效果」。
 *
 * 真实样本给出的口径是：**隐藏发生在整条动画链真正结束的前一毫秒**
 * （9/9 退场样本都是「隐藏延时 == 链终点 - 1」）。
 *
 * 本文件把四条不变式钉死（任何一条被破坏都必须变红）：
 *   1. 模板层：42 条退场模板每条恰好一个 visibility set，终值 `hidden`，
 *      延时是 `__ENDDELAY__` 占位符；模板里不再有 `val="visible"`；
 *   2. 端到端：**每一个**退场行为里，visibility set 的延时 ==
 *      该行为动画链真正结束时刻 - 1（链终点 = 各动画段 `delay + dur` 的最大值），
 *      占位符全部回填（输出里不残留 `__ENDDELAY__`）；
 *   3. 对照组：入场效果**仍然**保留开头的 `visible@0` —— 修退场不能把入场
 *      一起改掉（防过度修正）；
 *   4. 多段退场效果（链上最晚起点 > 0 的那批模板）的隐藏必须晚于 `duration`，
 *      防止实现回退到「只按单段 duration 算」的老口径。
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

/** 注册表加载失败时留 null（用它枚举全部退场效果）。 */
let registryModule = null;
try {
  registryModule = loadTsModule('src/animations/registry.ts');
} catch (error) {
  console.log(`NOTE  src/animations/registry.ts 加载失败：${error && error.message}`);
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

/**
 * 取出 timing 树里所有「行为 par」—— 也就是**自身**的 `<p:cTn>` 带 presetID 的
 * 最内层 `<p:par>`（父级 par 只是包装层，不算行为）。
 *
 * @param {string} xml XML 文本
 * @returns {Array<string>} 每个行为 par 的原文
 */
function behaviorBlocks(xml) {
  const text = String(xml);
  const blocks = [];
  const stack = [];
  const re = /<p:par>|<\/p:par>/g;
  let match = re.exec(text);
  while (match !== null) {
    if (match[0] === '<p:par>') {
      stack.push(match.index);
    } else {
      const start = stack.pop();
      if (start === undefined) {
        match = re.exec(text);
        continue;
      }
      const block = text.slice(start, match.index + match[0].length);
      // 行为 par = 自己这一层的 `<p:cTn>` 带 presetID（父包装层的 cTn 没有）
      const own = /^<p:par><p:cTn\b([^>]*)>/.exec(block);
      if (own && /presetID="/.test(own[1])) blocks.push(block);
    }
    match = re.exec(text);
  }
  return blocks;
}

/** 动画段标签（退场模板里出现的全部行为载荷）。 */
const SEGMENT_RE = /<p:(anim|animEffect|animScale|animRot|animClr|set)\b[^>]*>([\s\S]*?)<\/p:\1>/g;

/**
 * 取出一段 XML 里的所有动画段（anim / animEffect / animScale / … / set）。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{tag: string, dur: string|null, delay: string, visibility: boolean}>} 段列表
 */
function animationSegments(xml) {
  const out = [];
  const re = new RegExp(SEGMENT_RE.source, 'g');
  let match = re.exec(String(xml));
  while (match !== null) {
    const body = match[2];
    const ctn = /<p:cTn\b([^>]*)>/.exec(body);
    let dur = null;
    if (ctn) {
      const d = /dur="([^"]*)"/.exec(ctn[1]);
      if (d) dur = d[1];
    }
    const dm = /<p:cond delay="([^"]*)"/.exec(body);
    out.push({
      tag: match[1],
      dur,
      delay: dm ? dm[1] : '0',
      visibility: /<p:attrName>style\.visibility<\/p:attrName>/.test(body),
    });
    match = re.exec(String(xml));
  }
  return out;
}

/**
 * 计算一段行为 XML 的动画链终点（各动画段 `delay + dur` 的最大值）。
 *
 * 终态隐藏 `<p:set>` 自身不参与计算（它就是要被摆到链终点的那一段）。
 *
 * @param {string} block 行为 par 原文
 * @returns {number|null} 链终点（没有可计时段时返回 null）
 */
function chainEnd(block) {
  let end = null;
  for (const seg of animationSegments(block)) {
    if (seg.visibility) continue;
    const dur = Number(seg.dur);
    const delay = Number(seg.delay);
    if (!Number.isFinite(dur) || !Number.isFinite(delay)) continue;
    const segEnd = delay + dur;
    if (end === null || segEnd > end) end = segEnd;
  }
  return end;
}

/** 单段退场效果（不含 D-13 的 backOut* 组合体）。 */
const SINGLE_SEGMENT_EXIT_EFFECTS = [
  'fadeOut',
  'zoomOut',
  'rotateOut',
  'slideOutDown',
  'fxWheelOut1',
];

/**
 * 模板里最晚一段的**字面**起点（占位符与 indefinite 都不算）。
 *
 * @param {string} xml XML 文本
 * @returns {number} 最大字面延时
 */
function maxLiteralDelay(xml) {
  const re = /<p:cond\s+delay="(\d+)"/g;
  let max = 0;
  let match = re.exec(String(xml));
  while (match !== null) {
    const value = Number(match[1]);
    if (Number.isFinite(value) && value > max) max = value;
    match = re.exec(String(xml));
  }
  return max;
}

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

  // 多段递进的那批模板（链上最晚起点 > 0）—— 隐藏必须晚于 duration
  const multi = keys.filter((key) => maxLiteralDelay(exitTemplates[key].xml) > 0);
  check('EXIT-02：多段递进退场模板条数（链上最晚起点 > 0）', multi.length, 12);
}

// ── 2. 端到端：隐藏延时 == 动画链真正结束前一毫秒 ─────────────────────────
if (slide && registryModule && typeof registryModule.listEffects === 'function') {
  const outEffects = registryModule.listEffects('out');
  checkTrue('EXIT-03：注册表里枚举到退场效果', outEffects.length > 0);

  const offenders = [];
  for (const effect of outEffects) {
    for (const duration of [500, 700, 1000]) {
      const result = generate(slide, 'card-a', { effect, duration });
      if (result.error) {
        offenders.push(`${effect}@${duration}: 渲染抛错 ${result.error.message}`);
        continue;
      }
      const blocks = behaviorBlocks(result.xml);
      if (blocks.length === 0) {
        offenders.push(`${effect}@${duration}: 没有行为 par`);
        continue;
      }
      // 终态隐藏落在**整组**动画链的终点前一毫秒（组合体的两段同时播放，
      // 必须共用同一个终点 —— 否则第一段会先把形状隐藏掉，第二段播在看不见
      // 的形状上）。单段退场时「整组终点」就是它自己那段。
      const ends = blocks.map((block) => chainEnd(block)).filter((end) => end !== null);
      if (ends.length === 0) {
        offenders.push(`${effect}@${duration}: 算不出链终点`);
        continue;
      }
      const groupEnd = Math.max(...ends);
      for (const block of blocks) {
        const sets = visibilitySets(block);
        if (sets.length !== 1) {
          offenders.push(`${effect}@${duration}: visibility set ${sets.length} 个`);
          continue;
        }
        if (sets[0].value !== 'hidden') {
          offenders.push(`${effect}@${duration}: 终值 ${sets[0].value}`);
          continue;
        }
        if (Number(sets[0].delay) !== groupEnd - 1) {
          offenders.push(
            `${effect}@${duration}: 隐藏延时 ${sets[0].delay} ≠ 整组链终点 ${groupEnd} - 1`
          );
        }
      }
    }
  }
  check('EXIT-03：每个退场行为的隐藏延时 == 动画链终点 - 1', offenders, []);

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

  // 单段退场：链终点就是 duration，隐藏延时必须 == duration - 1
  // （真实样本 dur=500 → delay 499、dur=700 → delay 699）
  for (const effect of SINGLE_SEGMENT_EXIT_EFFECTS) {
    for (const duration of [500, 700, 1000]) {
      const result = generate(slide, 'card-a', { effect, duration });
      const sets = visibilitySets(result.xml);
      check(
        `EXIT-04：单段退场 ${effect}（duration=${duration}）隐藏延时 == duration - 1`,
        sets.length === 1 ? sets[0].delay : null,
        String(duration - 1)
      );
    }
  }

  // ── 3. 多段递进退场：隐藏必须晚于 duration（防回退到「只按单段算」）────
  // 注意：要挑**具体**的退场效果（链上最晚起点 > 0 的那批模板），
  // `rotateOut` 这类带方向编码的抽象名在不给 direction 时会落到别的模板上。
  for (const effect of [
    'bounceOut', // exit:26:0，最晚起点 1834
    'fadeOutTopLeft', // exit:25:0，最晚起点 500
    'rotateOutUpRight', // exit:30:0，最晚起点 800
    'lightSpeedOutRight', // exit:34:0，最晚起点 600
    'slideOutUp', // exit:38:0，最晚起点 864
  ]) {
    const result = generate(slide, 'card-a', { effect, duration: 500 });
    const sets = visibilitySets(result.xml);
    const delay = sets.length === 1 ? Number(sets[0].delay) : null;
    checkTrue(
      `EXIT-06：多段退场 ${effect} 的隐藏延时晚于 duration（> 499）`,
      delay !== null && delay > 499,
      `delay=${delay}`
    );
  }

  // ── 4. 对照组：入场效果仍然保留开头的 visible@0（防过度修正）──────────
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
  console.log('FAIL  EXIT-03：src/slide.ts 或注册表不可用，端到端断言无法执行');
}

console.log(`\n${failures === 0 ? 'PASS' : 'FAIL'}  ${checks - failures}/${checks} 项断言通过`);
process.exit(failures === 0 ? 0 : 1);
