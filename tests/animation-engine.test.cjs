/**
 * tests/animation-engine.test.cjs —— Phase 3「XML 拼接引擎与触发时序」的断言入口。
 *
 * 用 `tests/load-animation-module.cjs` 的 `loadTsModule` 在进程内加载
 * `src/animations/*.ts` 与 `src/slide.ts`：不依赖构建产物、不依赖打包产物、
 * 不依赖任何外部样本文件。
 *
 * 仓内没有 XML 解析器（唯一可用的 htmlparser2 是 HTML 语义，不适合 OOXML），
 * 因此本文件对 XML 的结构断言一律走字符串扫描：`countMatches` / `attrsOf` /
 * `ctnIds` / `parDepth` / `sliceBetween` 五个工具就是本阶段的全部手段。
 *
 * 写法沿用 Phase 2 的五个动画测试：`let failures = 0` + `check()` /
 * `checkTrue()` + 末尾 `process.exit(failures === 0 ? 0 : 1)`。
 *
 * Run with: `node tests/animation-engine.test.cjs`
 */

'use strict';

const { loadTsModule } = require('./load-animation-module.cjs');

// ── 断言工具层 ────────────────────────────────────────────────────────────

/** 失败信息要短：拼出来的 XML 有几千字符，截断后仍然够定位。 */
const MAX_LOGGED = 160;

/**
 * 把取值压成单行可打印文本。
 *
 * @param {any} value 取值
 * @returns {string} 单行文本
 */
function brief(value) {
  const text = typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value);
  if (typeof text !== 'string') return String(text);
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
  if (!condition) failures++;
  console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}${detail ? `: ${detail}` : ''}`);
}

// ── XML 字符串工具层（本阶段唯一的结构断言手段） ─────────────────────────

/**
 * 数一个正则在一段 XML 里匹配了几次。
 *
 * @param {string} xml XML 文本
 * @param {RegExp} re 正则（自动补 global 标志）
 * @returns {number} 匹配次数
 */
function countMatches(xml, re) {
  const flags = re.flags.indexOf('g') === -1 ? `${re.flags}g` : re.flags;
  const found = String(xml).match(new RegExp(re.source, flags));
  return found ? found.length : 0;
}

/**
 * 按标签正则逐个抓属性。
 *
 * @param {string} xml XML 文本
 * @param {RegExp} tagPattern 标签正则（例如 `/<p:cTn\b[^>]*>/`）
 * @returns {Array<Object>} 每个标签一个属性对象
 */
function attrsOf(xml, tagPattern) {
  const text = String(xml);
  const flags = tagPattern.flags.indexOf('g') === -1 ? `${tagPattern.flags}g` : tagPattern.flags;
  const re = new RegExp(tagPattern.source, flags);
  const found = [];
  let tag = re.exec(text);
  while (tag !== null) {
    const attrs = {};
    const attrRe = /([A-Za-z_:][-A-Za-z0-9_:.]*)="([^"]*)"/g;
    let attr = attrRe.exec(tag[0]);
    while (attr !== null) {
      attrs[attr[1]] = attr[2];
      attr = attrRe.exec(tag[0]);
    }
    found.push(attrs);
    tag = re.exec(text);
  }
  return found;
}

/**
 * 收集全部 `<p:cTn>` 的 id 数字（含 tmRoot / mainSeq）。
 *
 * @param {string} xml XML 文本
 * @returns {Array<number>} id 数组（文档顺序）
 */
function ctnIds(xml) {
  const ids = [];
  const re = /<p:cTn\b([^>]*)>/g;
  let tag = re.exec(String(xml));
  while (tag !== null) {
    const idMatch = /\bid="(\d+)"/.exec(tag[1]);
    if (idMatch) ids.push(Number(idMatch[1]));
    tag = re.exec(String(xml));
  }
  return ids;
}

/**
 * 走一遍 `<p:par>` / `<p:childTnLst>` 的嵌套深度。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{depth: number, inner: boolean, start: number}>} 每个 `<p:par>` 一条
 */
function parDepth(xml) {
  const text = String(xml);
  const found = [];
  const stack = [];
  const tokenRe = /<p:par\b[^>]*>|<\/p:par>/g;
  let token = tokenRe.exec(text);
  while (token !== null) {
    if (token[0] !== '</p:par>') {
      stack.push({ start: token.index, depth: stack.length });
    } else {
      const open = stack.pop();
      if (open) {
        const body = text.slice(open.start, token.index + token[0].length);
        found.push({
          depth: open.depth,
          inner: body.indexOf('presetID=') !== -1,
          start: open.start,
        });
      }
    }
    token = tokenRe.exec(text);
  }
  return found;
}

/**
 * 取 `open` 与 `close` 之间的子串（用于隔离 `<p:tnLst>` / `<p:bldLst>` 段落）。
 *
 * @param {string} xml XML 文本
 * @param {string} open 起标记
 * @param {string} close 止标记
 * @returns {string} 中间那段（找不到时返回空串）
 */
function sliceBetween(xml, open, close) {
  const text = String(xml);
  const from = text.indexOf(open);
  if (from === -1) return '';
  const start = from + open.length;
  const to = text.indexOf(close, start);
  if (to === -1) return '';
  return text.slice(start, to);
}

// ── 假 slide 工厂 ─────────────────────────────────────────────────────────

/**
 * 造一个只带 `_slideObjects` 的假 slide（引擎只靠它读目标）。
 *
 * @param {Array<Object>} [objects] 对象数组
 * @returns {{_slideObjects: Array<Object>}} 假 slide
 */
function makeSlide(objects) {
  return { _slideObjects: objects || [] };
}

/**
 * 造一个形状对象（只带引擎真正读的两项）。
 *
 * @param {string} type 对象类型（SLIDE_OBJECT_TYPES 成员）
 * @param {string} id 自定义 ID
 * @returns {Object} 对象
 */
function makeObject(type, id) {
  return { _type: type, options: { id } };
}

/** `src/slide.ts` 加载失败时留 null，测试里据此软失败而不是整文件崩掉。 */
let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

/**
 * 造一个真的 `Slide` 实例（走类本身，而不是假对象）。
 *
 * @param {Array<Object>} [objects] 对象数组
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

/** `src/animations/engine.ts` 在本任务里还没写出来 —— 软失败，不让文件崩掉。 */
let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 尚未就绪：${error && error.message}`);
}

// ── SC1–SC5 骨架断言（Wave 0 先立桩，后续计划逐条转绿） ─────────────────

// SC1：返回整段 `<p:timing>`（由 03-01 实现单效果，03-02 实现多效果数组）
check('SC1 骨架：genXmlAnimation 返回 <p:timing> 字符串（03-01 / 03-02）', false, true);
// SC2：自定义 ID 解析为数字 spid（由 03-01 实现）
check('SC2 骨架：自定义 ID 解析为数字 spid（03-01）', false, true);
// SC3：cTn id 唯一 + grpId ↔ bldLst 一一对应（由 03-02 实现）
check('SC3 骨架：cTn id 唯一且 bldLst 一一对应（03-02）', false, true);
// SC4：meantime / auto 嵌进中层 childTnLst（由 03-03 实现）
check('SC4 骨架：meantime / auto 嵌套进中层 childTnLst（03-03）', false, true);
// SC5：duration / delay 渲染 + 未知效果名报错（由 03-03 / 03-04 实现）
check('SC5 骨架：duration / delay 渲染且未知效果名报错（03-03 / 03-04）', false, true);

checkTrue('Wave 0：引擎模块已就位', Boolean(engine && engine.buildAnimationTiming));

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
