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

const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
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
 * 收集**时间节点层级**里的 `<p:cond>` 的 delay（只取 `<p:stCondLst>` 内的）。
 *
 * 为什么不能直接扫全文的 `<p:cond>`：`<p:seq>` 上的
 * `<p:prevCondLst>` / `<p:nextCondLst>`（mainSeq 的点击推进条件源，见
 * `src/animations/engine.ts` 的 TIMING_BODY_CLOSE）里也有 `<p:cond>`，
 * 它们属于**序列级**条件，不是时间节点的起始条件，D3-14 断言不针对它们。
 *
 * @param {string} xml XML 文本
 * @returns {Array<string>} delay 列表（文档顺序）
 */
function stCondDelays(xml) {
  const text = String(xml);
  const delays = [];
  const listRe = /<p:stCondLst>([\s\S]*?)<\/p:stCondLst>/g;
  let list = listRe.exec(text);
  while (list !== null) {
    const condRe = /<p:cond\b[^>]*>/g;
    let cond = condRe.exec(list[1]);
    while (cond !== null) {
      const delayMatch = /\bdelay="([^"]*)"/.exec(cond[0]);
      delays.push(delayMatch ? delayMatch[1] : '');
      cond = condRe.exec(list[1]);
    }
    list = listRe.exec(text);
  }
  return delays;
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

// ── 公开类型双写的文本工具（Phase 4 / GEN-03） ────────────────────────────
//
// 仓内没有 TS 编译器跑类型断言（测试跑在 Node 里，只能读源码文本），
// 因此「两处类型定义逐字一致」用**文本比较**钉死：
// 把 interface 块切出来 → 逐行去掉行首缩进 → 两边逐字比对。

/**
 * 从一份 TS 源码里切出一个 interface 块（按大括号配对）。
 *
 * 块的起点是它自己的文档注释（`/**`）—— 文档注释也要逐字一致，
 * 所以一并切出来比对。
 *
 * @param {string} source TS 源码
 * @param {string} name interface 名
 * @returns {string} 去掉行首缩进后的 interface 块（找不到时返回空串）
 */
function extractInterfaceBlock(source, name) {
  const text = String(source);
  const at = text.indexOf(`interface ${name} {`);
  if (at === -1) return '';
  const open = text.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        const docStart = text.lastIndexOf('/**', at);
        const blockStart = docStart === -1 ? at : docStart;
        return text
          .slice(blockStart, i + 1)
          .split('\n')
          .map((line) => line.replace(/^[ \t]+/, ''))
          .join('\n');
      }
    }
  }
  return '';
}

/**
 * 取 interface 块的成员行（字段声明），不含接口自身的文档注释。
 *
 * @param {string} source TS 源码
 * @param {string} name interface 名
 * @returns {Array<string>} 成员行（已去行首缩进）
 */
function interfaceMemberLines(source, name) {
  const block = extractInterfaceBlock(source, name);
  if (!block) return [];
  const lines = block.split('\n');
  const start = lines.findIndex((line) => line.indexOf('interface ') === 0);
  return lines
    .slice(start === -1 ? 0 : start)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && line.indexOf('/**') !== 0 && line.indexOf('*') !== 0);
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

/** `src/animations/engine.ts` 加载失败时留 null，测试里据此软失败而不是整文件崩掉。 */
let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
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

// ── SC1–SC5 断言 ────────────────────────────────────────────────────────
//
// 归属（哪个计划负责哪一半）：
//   SC1 → 03-01 实现单效果 / 03-02 实现多效果数组
//   SC2 → 03-01（本计划全部）
//   SC3 → 03-01 实现单效果这一半 / 03-02 补齐多效果递增
//   SC4 → 03-01 实现 click 行 / 03-03 补齐 meantime / auto 嵌套
//   SC5 → 03-01 实现 duration 渲染与未知效果名报错 / 03-04 补齐参数面

checkTrue('引擎模块已就位（buildAnimationTiming 已导出）', Boolean(engine && engine.buildAnimationTiming));

const slide = realSlide([makeObject('text', 'card-a')]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

if (slide && engine) {
  // ── SC1：返回整段 `<p:timing>` ──────────────────────────────────────
  const single = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500 });
  const xml = single.xml;

  checkTrue('SC1：genXmlAnimation 不抛错', single.error === null, single.error ? single.error.message : '');
  checkTrue('SC1：返回的是字符串', typeof xml === 'string');
  checkTrue('SC1：字符串以 <p:timing> 开头', xml.indexOf('<p:timing>') === 0);
  checkTrue('SC1：字符串以 </p:timing> 结尾', xml.slice(-'</p:timing>'.length) === '</p:timing>');

  // ── 外壳：tmRoot = 1、mainSeq = 2（D3-05 / D3-06）───────────────────
  checkTrue(
    'SC1：外壳含 tmRoot 骨架 cTn（id=1）',
    xml.indexOf('<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">') !== -1
  );
  checkTrue(
    'SC1：外壳含 mainSeq 骨架 cTn（id=2）',
    xml.indexOf('<p:cTn id="2" dur="indefinite" nodeType="mainSeq">') !== -1
  );

  // ── 模板三层 par 的 cTn（id=3 / id=4）─────────────────────────────────
  checkTrue('SC1：模板外层 par 的 cTn 是 id=3', xml.indexOf('<p:cTn id="3" fill="hold">') !== -1);
  checkTrue('SC1：模板中层 par 的 cTn 是 id=4', xml.indexOf('<p:cTn id="4" fill="hold">') !== -1);

  // ── 最内层行为 par 的 cTn（id=5，带 presetID= 的那一段）──────────────
  //
  // fill 极性：D3-13 原先钉死这里是 fill="remove"（把仓外规范 animation-format.md §2.6
  // 的 CSS fill-mode 规则误搬到 OOXML 的 <p:cTn fill> 上），与真实 PowerPoint 样本
  // （动画示例.xml：52/52 入场 = fill="hold"）相反 —— PowerPoint 会在行为结束丢弃终态，
  // 表现为动画窗格有条目但不播放。本断言在 debug 会话 node-demo-animation-noop 中按
  // 真实样本纠正为 fill="hold"（改的是取值，不是口径）。
  checkTrue(
    'SC1：带 presetID= 的 cTn 是 id=5 / grpId=0 / nodeType=clickEffect / fill="hold"',
    xml.indexOf(
      '<p:cTn id="5" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect">'
    ) !== -1
  );

  // ── TRG-01 / TRG-03：nodeType 只落在带 presetID= 的那段 cTn 上 ───────
  const ctnAttrs = attrsOf(xml, /<p:cTn\b[^>]*>/g);
  check(
    'SC4（click 行）：nodeType 只出现在 tmRoot / mainSeq / 带 presetID 的那段 cTn 上',
    ctnAttrs.filter((a) => a.nodeType !== undefined).map((a) => a.id),
    ['1', '2', '5']
  );
  check(
    'SC4（click 行）：id=3 与 id=4 的两个 cTn 不带 nodeType',
    ctnAttrs.filter((a) => a.id === '3' || a.id === '4').map((a) => a.nodeType),
    [undefined, undefined]
  );

  // ── SC5：duration 渲染进 XML ────────────────────────────────────────
  checkTrue('SC5：duration 渲染成 dur="500"', xml.indexOf('dur="500"') !== -1);

  // ── SC2：自定义 ID → 数字 spid ───────────────────────────────────────
  checkTrue('SC2：目标写成 <p:spTgt spid="2"/>（索引 0 + 2）', xml.indexOf('<p:spTgt spid="2"/>') !== -1);

  // ── D3-07：`<p:bldLst>` 每效果一条 `<p:bldP>` ────────────────────────
  checkTrue(
    'SC3：<p:bldP spid="2" grpId="0" animBg="1"/> 存在',
    xml.indexOf('<p:bldP spid="2" grpId="0" animBg="1"/>') !== -1
  );
  checkTrue('SC3：</p:tnLst> 之后紧跟 <p:bldLst>', xml.indexOf('</p:tnLst><p:bldLst>') !== -1);
  check('SC3：<p:bldLst> 里恰好一条 <p:bldP>', countMatches(xml, /<p:bldP\b/g), 1);

  // ── SC3：cTn id 由同一个计数器分配、无一重复 ─────────────────────────
  check('SC3：cTn id 是 1 / 2 / 3..7（模板五个节点）', ctnIds(xml), [1, 2, 3, 4, 5, 6, 7]);
  check('SC3：cTn id 无一重复', new Set(ctnIds(xml)).size, ctnIds(xml).length);

  // ── D3-17 / T-03-17：token 级替换后不留占位符 ───────────────────────
  check('占位符一个都不残留', xml.indexOf('__'), -1);

  // ── SC2：解析不到目标 ID → 抛错并点名 ────────────────────────────────
  const missing = generate(slide, 'missing-id', { effect: 'fadeIn', duration: 500 });
  checkTrue('SC2：解析不到的目标 ID 抛错', missing.error !== null);
  checkTrue(
    'SC2：错误前缀是 ERROR: genXmlAnimation() error:',
    missing.error !== null && missing.error.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
    missing.error ? missing.error.message : ''
  );
  checkTrue(
    'SC2：错误消息点名了 missing-id',
    missing.error !== null && missing.error.message.indexOf('missing-id') !== -1
  );

  // ── TPL-06 / T-03-08：未知效果名由注册表自己抛错、原样上抛 ────────────
  const unknown = generate(slide, 'card-a', { effect: 'noSuchEffect', duration: 500 });
  checkTrue('TPL-06：未知效果名抛错', unknown.error !== null);
  checkTrue(
    'TPL-06：错误前缀是注册表自己的 ERROR: resolveEffect() error:（引擎不改写）',
    unknown.error !== null && unknown.error.message.indexOf('ERROR: resolveEffect() error:') === 0,
    unknown.error ? unknown.error.message : ''
  );
  checkTrue(
    'TPL-06：错误消息点名了被拒的效果名',
    unknown.error !== null && unknown.error.message.indexOf('noSuchEffect') !== -1
  );
  checkTrue(
    'TPL-06：错误消息列出了全部可用效果名',
    unknown.error !== null && unknown.error.message.indexOf('可用效果名') !== -1
  );

  // ── D3-16：duration 必填，缺失即报错并给 defaultDuration 作建议 ────────
  const noDuration = generate(slide, 'card-a', { effect: 'fadeIn' });
  checkTrue('D3-16：缺 duration 抛错', noDuration.error !== null);
  checkTrue(
    'D3-16：缺 duration 的错误前缀是 ERROR: genXmlAnimation() error:',
    noDuration.error !== null && noDuration.error.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
    noDuration.error ? noDuration.error.message : ''
  );
  checkTrue(
    'D3-16：缺 duration 的错误消息给出该模板的 defaultDuration（500ms）作建议',
    noDuration.error !== null && noDuration.error.message.indexOf('500') !== -1,
    noDuration.error ? noDuration.error.message : ''
  );

  // ── D3-22 / T-03-11：警告落到 slide 实例上 ───────────────────────────
  const warnSlide = realSlide([makeObject('text', 'card-a')]);
  check('D3-22：新建 slide 的 getAnimationWarnings() 是空数组', warnSlide.getAnimationWarnings(), []);
  checkTrue('D3-22：getAnimationWarnings() 返回数组', Array.isArray(warnSlide.getAnimationWarnings()));
  const degraded = generate(warnSlide, 'card-a', { effect: 'flipInX', duration: 1000 });
  checkTrue('D3-22：降级效果的解析不抛错', degraded.error === null, degraded.error ? degraded.error.message : '');
  checkTrue(
    'D3-22：降级效果的警告落到 slide 实例上（不静默丢弃）',
    warnSlide.getAnimationWarnings().length > 0
  );

  // ── D3-24 收窄：空字符串 ID 的对象不参与匹配 ──────────────────────────
  const emptyIdSlide = realSlide([makeObject('image', ''), makeObject('text', 'card-b')]);
  const emptyId = generate(emptyIdSlide, 'card-b', { effect: 'fadeIn', duration: 500 });
  checkTrue(
    'D3-24：空字符串 ID 的对象不参与匹配（不抛错）',
    emptyId.error === null,
    emptyId.error ? emptyId.error.message : ''
  );
  checkTrue('D3-24：目标是 card-b（索引 1 + 2 = 3）', emptyId.xml.indexOf('<p:spTgt spid="3"/>') !== -1);
  checkTrue(
    'D3-24：空字符串 ID 那个对象的 spid（2）没有出现在 spTgt 里',
    emptyId.xml.indexOf('<p:spTgt spid="2"/>') === -1
  );

  // ── D3-24：调用方把 '' 当目标 ID 传入 → 抛错 ──────────────────────────
  const blankTarget = generate(slide, '', { effect: 'fadeIn', duration: 500 });
  checkTrue('D3-24：目标 ID 为空字符串时抛错', blankTarget.error !== null);
  checkTrue(
    'D3-24：空目标 ID 的错误前缀是 ERROR: genXmlAnimation() error:',
    blankTarget.error !== null && blankTarget.error.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
    blankTarget.error ? blankTarget.error.message : ''
  );
  checkTrue(
    'D3-24：空目标 ID 的错误消息说明「目标 ID 不能为空字符串」',
    blankTarget.error !== null && blankTarget.error.message.indexOf('目标 ID 不能为空字符串') !== -1,
    blankTarget.error ? blankTarget.error.message : ''
  );

  // ── D3-03：同页多个对象同自定义 ID → 抛错并说明命中个数 ───────────────
  const dupSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-a')]);
  const duplicated = generate(dupSlide, 'card-a', { effect: 'fadeIn', duration: 500 });
  checkTrue('D3-03：同页重复的自定义 ID 抛错（不取第一个）', duplicated.error !== null);
  checkTrue(
    'D3-03：重复 ID 的错误前缀是 ERROR: genXmlAnimation() error:',
    duplicated.error !== null && duplicated.error.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
    duplicated.error ? duplicated.error.message : ''
  );
  checkTrue(
    'D3-03：重复 ID 的错误消息点名了 card-a',
    duplicated.error !== null && duplicated.error.message.indexOf('card-a') !== -1,
    duplicated.error ? duplicated.error.message : ''
  );
  checkTrue(
    'D3-03：重复 ID 的错误消息说明了命中个数（2）',
    duplicated.error !== null && duplicated.error.message.indexOf('2 个对象') !== -1,
    duplicated.error ? duplicated.error.message : ''
  );

  // ── D3-03：spid 不同源的目标类型逐一抛错 ──────────────────────────────
  for (const type of ['table', 'media', 'online', 'tablecell', 'notes']) {
    const typedSlide = realSlide([makeObject(type, 'card-a')]);
    const typed = generate(typedSlide, 'card-a', { effect: 'fadeIn', duration: 500 });
    checkTrue(
      `D3-03：${type} 类型的目标抛错`,
      typed.error !== null,
      typed.error ? typed.error.message : '没有抛错'
    );
    checkTrue(
      `D3-03：${type} 类型的错误前缀是 ERROR: genXmlAnimation() error:`,
      typed.error !== null && typed.error.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
      typed.error ? typed.error.message : ''
    );
    checkTrue(
      `D3-03：${type} 类型的错误消息说明该类型不支持`,
      typed.error !== null && typed.error.message.indexOf(type) !== -1,
      typed.error ? typed.error.message : ''
    );
  }

  // ── D3-14：delay 只落最内层行为 par，中层 par 的 cond 固定 0 ───────────
  const delaySlide = realSlide([makeObject('text', 'card-a')]);
  const delayed = generate(delaySlide, 'card-a', { effect: 'fadeIn', duration: 500, delay: 300 });
  checkTrue('D3-14：带 delay 的调用不抛错', delayed.error === null, delayed.error ? delayed.error.message : '');
  check(
    'D3-14：四个 <p:cond> 分别是 indefinite / 0（中层）/ 300（最内层）/ 0',
    stCondDelays(delayed.xml),
    ['indefinite', '0', '300', '0']
  );
  const noDelaySlide = realSlide([makeObject('text', 'card-a')]);
  const noDelay = generate(noDelaySlide, 'card-a', { effect: 'fadeIn', duration: 500 });
  check(
    'D3-14：不带 delay 时中层与最内层的 cond 都是 0',
    stCondDelays(noDelay.xml),
    ['indefinite', '0', '0', '0']
  );

  // ── 03-02 / SC1：数组分支 —— 一次收全、按配置顺序拼一棵 `<p:timing>` ────
  //
  // ASSUMPTION（03-02 T1）：配置数组里的每个效果都进**同一棵** `<p:timing>`，
  // 顺序 = 配置顺序；引擎不提供 append 式的增量构建器，也不重排。
  const arraySlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  const arrayResult = generate(arraySlide, 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fadeOut', duration: 500 },
  ]);
  const arrayXml = arrayResult.xml;

  checkTrue(
    'SC1（数组分支）：genXmlAnimation 不抛错',
    arrayResult.error === null,
    arrayResult.error ? arrayResult.error.message : ''
  );
  checkTrue('SC1（数组分支）：字符串以 <p:timing> 开头', arrayXml.indexOf('<p:timing>') === 0);
  checkTrue(
    'SC1（数组分支）：字符串以 </p:timing> 结尾',
    arrayXml.slice(-'</p:timing>'.length) === '</p:timing>'
  );

  // 用 presetClass 区分两段：entr:10:0 与 exit:10:0 的 presetID 都是 "10"，
  // 拿 presetID 分不出入场 / 退场。
  const entrPos = arrayXml.indexOf('presetClass="entr"');
  const exitPos = arrayXml.indexOf('presetClass="exit"');
  checkTrue(
    'SC1（数组分支）：两个效果都进了同一棵 timing（entr 段 + exit 段各一）',
    entrPos !== -1 && exitPos !== -1
  );
  checkTrue(
    'SC1（数组分支）：顺序按配置原样保留（entr 段在 exit 段之前，不重排）',
    entrPos !== -1 && exitPos !== -1 && entrPos < exitPos
  );
  check('SC1（数组分支）：entr 段恰好一处', countMatches(arrayXml, /presetClass="entr"/g), 1);
  check('SC1（数组分支）：exit 段恰好一处', countMatches(arrayXml, /presetClass="exit"/g), 1);

  // 两个目标各自解析（card-a → spid 2、card-b → spid 3）
  checkTrue('SC1（数组分支）：card-a 的 spid 是 2', arrayXml.indexOf('<p:spTgt spid="2"/>') !== -1);
  const cardBResult = generate(
    realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]),
    'card-b',
    [{ effect: 'fadeIn', duration: 500 }]
  );
  checkTrue(
    'SC1（数组分支）：另一个目标 card-b 单独调用不抛错',
    cardBResult.error === null,
    cardBResult.error ? cardBResult.error.message : ''
  );
  checkTrue(
    'SC1（数组分支）：card-b 的 spid 是 3（索引 1 + 2）',
    cardBResult.xml.indexOf('<p:spTgt spid="3"/>') !== -1
  );

  // GEN-01：数组里有一个未知效果名 → 整次抛错，不返回任何 XML
  const badArray = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'noSuchEffect', duration: 500 },
  ]);
  checkTrue('GEN-01：数组里有未知效果名时整次抛错', badArray.error !== null);
  checkTrue('GEN-01：抛错时不返回任何 XML（不返回半棵 timing）', badArray.xml === '');
  checkTrue(
    'GEN-01：错误消息点名了被拒的效果名 noSuchEffect',
    badArray.error !== null && badArray.error.message.indexOf('noSuchEffect') !== -1
  );

  // 三步 API 在位；引擎不导出 append 式的增量构建器（D3-08）
  checkTrue('03-02：prepareEffects 已导出', typeof engine.prepareEffects === 'function');
  checkTrue('03-02：renderEffectSegments 已导出', typeof engine.renderEffectSegments === 'function');
  checkTrue('03-02：renderTimingEnvelope 已导出', typeof engine.renderTimingEnvelope === 'function');
  check(
    '03-02：引擎不导出 append 式的增量构建器',
    Object.keys(engine).filter((name) => name.toLowerCase().indexOf('append') !== -1),
    []
  );

  // ── 03-02：第一步 prepareEffects 只解析、不产出 ─────────────────────────
  const prepared = engine.prepareEffects(arraySlide, 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fadeOut', duration: 500 },
  ]);
  check('03-02：prepareEffects 按配置顺序返回两个效果', prepared.length, 2);
  check('03-02：prepareEffects 的 index 是 0 / 1', prepared.map((one) => one.index), [0, 1]);
  check('03-02：prepareEffects 的 grpId 是 0 / 1', prepared.map((one) => one.grpId), [0, 1]);
  check(
    '03-02：prepareEffects 的 presetKeys 是 entr:10:0 / exit:10:0',
    prepared.map((one) => one.presetKeys[0]),
    ['entr:10:0', 'exit:10:0']
  );
  check('03-02：prepareEffects 解析出每个效果的模板正文', prepared.map((one) => one.templates.length), [1, 1]);

  let prepareError = null;
  try {
    engine.prepareEffects(realSlide([makeObject('text', 'card-a')]), 'card-a', [
      { effect: 'fadeIn', duration: 500 },
      { effect: 'noSuchEffect', duration: 500 },
    ]);
  } catch (error) {
    prepareError = error;
  }
  checkTrue('GEN-01：prepareEffects 在解析阶段就抛错（产出之前）', prepareError !== null);

  // ── 03-02：第二步 / 第三步各自可单独调用 ────────────────────────────────
  const segments = engine.renderEffectSegments(prepared);
  check('03-02：renderEffectSegments 一个模板一段', segments.length, 2);
  const envelope = engine.renderTimingEnvelope(segments, ['<p:bldP spid="2" grpId="0" animBg="1"/>']);
  checkTrue(
    '03-02：renderTimingEnvelope 拼出整段 <p:timing>',
    envelope.indexOf('<p:timing>') === 0 && envelope.slice(-'</p:timing>'.length) === '</p:timing>'
  );
  checkTrue(
    '03-02：renderTimingEnvelope 把片段放进 <p:tnLst>',
    envelope.indexOf(segments[0]) !== -1 && envelope.indexOf(segments[1]) !== -1
  );

  // ── 03-02 / SC3：多效果的 id 唯一、grpId 递增、bldP 一一对应 ─────────────
  //
  // 一次调用只解析一个目标 ID，所以同一个元素上的多个效果共用同一个 spid；
  // `<p:bldP>` 按**效果**计数，不按 par 段计数（D3-07 / GEN-05）。
  const idSlide = realSlide([makeObject('text', 'card-a')]);
  const twoEffects = generate(idSlide, 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fadeOut', duration: 500 },
  ]);
  const twoXml = twoEffects.xml;
  const twoIds = ctnIds(twoXml);

  checkTrue(
    'SC3（多效果）：双效果调用不抛错',
    twoEffects.error === null,
    twoEffects.error ? twoEffects.error.message : ''
  );
  check('SC3（多效果）：cTn id 两两不同', new Set(twoIds).size, twoIds.length);
  checkTrue('SC3（多效果）：id 里有 tmRoot 的 1', twoIds.indexOf(1) !== -1);
  checkTrue('SC3（多效果）：id 里有 mainSeq 的 2', twoIds.indexOf(2) !== -1);
  check(
    'SC3（多效果）：id 是 1..N 连续（效果 id 从 3 起、不跳号）',
    twoIds,
    twoIds.map((_, index) => index + 1)
  );

  // 计数器活在调用内部：第二次调用从 3 重新开始，不接着第一次的号走（D3-06）。
  const twoAgain = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fadeOut', duration: 500 },
  ]);
  check(
    'SC3（多效果）：第二次调用的 id 从头再来（计数器不跨调用续接）',
    ctnIds(twoAgain.xml),
    twoIds
  );

  // grpId 按效果顺序递增；用「带 presetID 的最内层 cTn」定位，不用「第一个 cTn」。
  const innerCtns = attrsOf(twoXml, /<p:cTn\b[^>]*presetID=[^>]*>/);
  check('SC3（多效果）：两个效果各有一个带 presetID 的最内层 cTn', innerCtns.length, 2);
  check('SC3（多效果）：第一个效果的内层 cTn grpId 是 0', innerCtns[0] && innerCtns[0].grpId, '0');
  check('SC3（多效果）：第二个效果的内层 cTn grpId 是 1', innerCtns[1] && innerCtns[1].grpId, '1');
  check(
    'SC3（多效果）：两个效果的 grpId 互不重复',
    new Set(innerCtns.map((one) => one.grpId)).size,
    innerCtns.length
  );

  // `<p:bldP>` 每效果一条，属性顺序固定 spid → grpId → animBg。
  const bldPs = attrsOf(twoXml, /<p:bldP\b[^>]*>/);
  check('SC3（多效果）：bldLst 里每效果一条 bldP（共 2 条）', bldPs.length, 2);
  check(
    'SC3（多效果）：第一条 bldP 是 spid=2 / grpId=0',
    [bldPs[0] && bldPs[0].spid, bldPs[0] && bldPs[0].grpId],
    ['2', '0']
  );
  check(
    'SC3（多效果）：第二条 bldP 是 spid=2 / grpId=1',
    [bldPs[1] && bldPs[1].spid, bldPs[1] && bldPs[1].grpId],
    ['2', '1']
  );
  checkTrue(
    'SC3（多效果）：bldP 的属性顺序是 spid → grpId → animBg',
    twoXml.indexOf('<p:bldP spid="2" grpId="0" animBg="1"/><p:bldP spid="2" grpId="1" animBg="1"/>') !== -1
  );
  checkTrue('SC3（多效果）：<p:bldLst> 紧跟 </p:tnLst>', twoXml.indexOf('</p:tnLst><p:bldLst>') !== -1);

  // ASSUMPTION（03-02 T2）：一次调用只解析一个目标 ID ⇒ 同一个元素上的两个
  // 效果共用同一个 spid；bldP 按效果计数 ⇒ 两条同 spid、不同 grpId。
  check('ASSUMPTION：两条 bldP 的 spid 相同（同一元素上的两个效果）', bldPs.map((one) => one.spid), [
    '2',
    '2',
  ]);
  check('ASSUMPTION：两条 bldP 的 grpId 不同（0 / 1）', bldPs.map((one) => one.grpId), ['0', '1']);

  // 模板带 `__GRPID__` 时行为节点才带 grpId 属性（emph:1:2 的源切片本来没有
  // grpId，生成器已按 D-35 给它补上占位符），bldLst 里也有它那条 bldP ——
  // 两处 grpId 相同，R2 的双向规则成立。
  //
  // 注册表里没有任何效果名映射到 emph:1:2 / emph:7:2，所以这条断言走
  // presetKey 入口；等 03-04 补齐效果名映射后，这条断言继续有效。
  const emphResult = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
    { presetKey: 'emph:1:2', duration: 2000 },
  ]);
  checkTrue(
    'SC3（强调模板）：emph:1:2 渲染不抛错',
    emphResult.error === null,
    emphResult.error ? emphResult.error.message : ''
  );
  const emphTnLst = sliceBetween(emphResult.xml, '<p:tnLst>', '</p:tnLst>');
  check('SC3（强调模板）：emph:1:2 的 <p:tnLst> 里带 grpId 属性', countMatches(emphTnLst, /grpId=/g), 1);
  checkTrue(
    'SC3（强调模板）：emph:1:2 在 bldLst 里仍有它那条 bldP',
    emphResult.xml.indexOf('<p:bldP spid="2" grpId="0" animBg="1"/>') !== -1
  );
  check('SC3（强调模板）：emph:1:2 只产生一条 bldP', countMatches(emphResult.xml, /<p:bldP\b/g), 1);

  // ── 03-02 / SC5：combo 的两段是**同一个点击组里的兄弟行为 par** ─────
  //
  // `backInDown` 是组合体：entr:2:7（下滑进入）+ entr:54:0（放大）。
  // 两段必须同时播放 ⇒ 它们是同一个点击组（深度 1 的 par 只有**一个**）
  // 里的两个最内层行为 par，第二段 nodeType="withEffect"（D3-19 / D3-23）。
  //
  // 旧断言把 combo 钉成「两个平级顶层点击组」（深度 1 的 par 恰有 2 个）——
  // 那正是缺陷本身：第二段变成要再点一次才播；退场 combo 更会在第一段
  // 结束时已把形状隐藏而彻底看不见。
  const comboSlide = realSlide([makeObject('text', 'card-a')]);
  const comboResult = generate(comboSlide, 'card-a', [{ effect: 'backInDown', duration: 1000 }]);
  const comboXml = comboResult.xml;

  checkTrue(
    'SC5（combo）：backInDown 渲染不抛错（降级不抛错，只给警告）',
    comboResult.error === null,
    comboResult.error ? comboResult.error.message : ''
  );
  check('SC5（combo）：presetID 出现 2 次（两段各一个最内层行为 par）', countMatches(comboXml, /presetID=/g), 2);

  // 一个点击组：深度 1 的 par 恰有**一个**（不是两个）。
  // parDepth 的 depth：tmRoot par = 0，每段模板的外 / 中 / 内三层 par = 1 / 2 / 3。
  const comboPars = parDepth(comboXml);
  const depthOne = comboPars.filter((one) => one.depth === 1);
  check('SC5（combo）：两段同属一个点击组（深度 1 的 par 恰有 1 个）', depthOne.length, 1);
  check(
    'SC5（combo）：同一个点击组里有 2 个最内层行为 par',
    comboPars.filter((one) => one.depth === 3).length,
    2
  );

  // 两个行为 par 都在这一个点击组里。
  const comboGroup = comboXml.slice(depthOne[0].start);
  checkTrue('SC5（combo）：第一段是 entr:2:7（presetID=2）', comboGroup.indexOf('presetID="2"') !== -1);
  checkTrue('SC5（combo）：第二段是 entr:54:0（presetID=54）', comboGroup.indexOf('presetID="54"') !== -1);
  checkTrue(
    'SC5（combo）：两段顺序同 presetKeys（presetID=2 在 presetID=54 之前）',
    comboGroup.indexOf('presetID="2"') < comboGroup.indexOf('presetID="54"')
  );

  // 第二段必须是 withEffect（与前一段同时播放），第一段才是 clickEffect。
  const comboInner = attrsOf(comboXml, /<p:cTn\b[^>]*presetID=[^>]*>/);
  check('SC5（combo）：两个最内层 cTn', comboInner.length, 2);
  check(
    'SC5（combo）：第一段 nodeType=clickEffect、第二段 nodeType=withEffect（同时播放）',
    comboInner.map((one) => one.nodeType),
    ['clickEffect', 'withEffect']
  );

  // 两段内层 cTn **各拿一个** grpId；外层 / 中层 cTn 不带 grpId。
  // 真实 PowerPoint（COM 参照文件实测）：clickEffect=0 / withEffect=1；
  // 共用一个 grpId 会被 PowerPoint 折叠成**一条**效果，第二段永远不播。
  check('SC5（combo）：两段内层 cTn 各拿一个 grpId（0 与 1）', comboInner.map((one) => one.grpId), [
    '0',
    '1',
  ]);
  const comboAllCtns = attrsOf(comboXml, /<p:cTn\b[^>]*>/);
  check(
    'SC5（combo）：只有最内层 cTn 带 grpId（外层 / 中层没有）',
    comboAllCtns.filter((one) => one.grpId !== undefined).length,
    2
  );

  // 两段各自连续取号，id 依然两两不同。
  const comboIds = ctnIds(comboXml);
  check('SC5（combo）：combo 的 cTn id 两两不同', new Set(comboIds).size, comboIds.length);
  check('SC5（combo）：combo 的 id 是 1..N 连续', comboIds, comboIds.map((_, index) => index + 1));

  // bldP 按**效果段**计数：两段 par 对应两条 bldP（D3-23）。
  check('SC5（combo）：bldLst 里每段一条 bldP（2 条）', countMatches(comboXml, /<p:bldP\b/g), 2);
  checkTrue(
    'SC5（combo）：两条 bldP 是 spid=2 grpId=0|1 animBg=1',
    comboXml.indexOf('<p:bldP spid="2" grpId="0" animBg="1"/>') !== -1 &&
      comboXml.indexOf('<p:bldP spid="2" grpId="1" animBg="1"/>') !== -1
  );

  // 降级提示必须能被 slide 取到（D3-21 / D3-22，不得静默丢弃）。
  const comboWarnings = comboSlide.getAnimationWarnings();
  checkTrue('SC5（combo）：getAnimationWarnings() 至少有一条', comboWarnings.length >= 1);
  checkTrue(
    'SC5（combo）：降级警告点名了 backInDown',
    comboWarnings.some((one) => one.indexOf('backInDown') !== -1),
    comboWarnings.join(' | ')
  );
}

// ── TRG 触发树与 par 三层切分（03-03 T1） ─────────────────────────────────
//
// 归属：
//   T-03-13 归属只由 planTriggerTree 决定（引擎不再自己判断谁挂谁下面）
//   T-03-05 嵌套只保留最内层行为 par（切分工具必须能定位到那一层）
//   T-03-06 首个 auto 早失败（在产出任何 XML 之前就抛错）

let trigger = null;
try {
  trigger = loadTsModule('src/animations/trigger.ts');
} catch (error) {
  trigger = null;
  console.log(`NOTE  src/animations/trigger.ts 加载失败：${error && error.message}`);
}

let registry = null;
try {
  registry = loadTsModule('src/animations/registry.ts');
} catch (error) {
  registry = null;
  console.log(`NOTE  src/animations/registry.ts 加载失败：${error && error.message}`);
}

checkTrue(
  'TRG：trigger 模块已就位（planTriggerTree / splitParLayers / replaceChildTnLstContent 已导出）',
  Boolean(
    trigger &&
      typeof trigger.planTriggerTree === 'function' &&
      typeof trigger.splitParLayers === 'function' &&
      typeof trigger.replaceChildTnLstContent === 'function'
  )
);

if (trigger && registry) {
  // ── TRG-A：页内首个效果是 afterEffect ⇒ 早失败（T-03-06 / D3-12）────────
  let autoError = null;
  try {
    trigger.planTriggerTree(['auto']);
  } catch (error) {
    autoError = error;
  }
  checkTrue('TRG-A：首个 auto 抛错', autoError !== null);
  checkTrue(
    'TRG-A：错误消息以 ERROR: genXmlAnimation() error: 开头',
    autoError ? autoError.message.indexOf('ERROR: genXmlAnimation() error:') === 0 : false,
    autoError ? autoError.message : ''
  );
  checkTrue(
    'TRG-A：错误消息点名 afterEffect 与「触发源」',
    autoError ? autoError.message.indexOf('afterEffect') !== -1 && autoError.message.indexOf('触发源') !== -1 : false,
    autoError ? autoError.message : ''
  );

  // ── TRG-B：页内首个效果是 meantime ⇒ 归一成 click（D3-12）────────────────
  const meantimeTree = trigger.planTriggerTree(['meantime']);
  check('TRG-B：首个 meantime 归成 1 个顶层组', meantimeTree.length, 1);
  check('TRG-B：那个组的 kind 是 click', meantimeTree[0].kind, 'click');
  check('TRG-B：那个组的 index 是 0', meantimeTree[0].index, 0);
  check('TRG-B：那个组没有子效果', meantimeTree[0].children.length, 0);

  // ── TRG-C：click + meantime + auto ⇒ 后两个挂在同一个组下（D3-11）────────
  const chainTree = trigger.planTriggerTree(['click', 'meantime', 'auto']);
  check('TRG-C：只有 1 个顶层组', chainTree.length, 1);
  check('TRG-C：那个组挂着 2 个子效果', chainTree[0].children.length, 2);
  check(
    'TRG-C：子效果的 kind 依次是 meantime / auto',
    chainTree[0].children.map((one) => one.kind),
    ['meantime', 'auto']
  );
  check(
    'TRG-C：子效果的 index 依次是 1 / 2',
    chainTree[0].children.map((one) => one.index),
    [1, 2]
  );

  // ── TRG-D：两个 click ⇒ 各自成组（D3-11）────────────────────────────────
  const twoClicks = trigger.planTriggerTree(['click', 'click', 'meantime']);
  check('TRG-D：有 2 个顶层组', twoClicks.length, 2);
  check('TRG-D：第 1 个组没有子效果', twoClicks[0].children.length, 0);
  check('TRG-D：第 2 个组挂着 1 个子效果', twoClicks[1].children.length, 1);
  check('TRG-D：第 2 个组的子效果是 meantime', twoClicks[1].children[0].kind, 'meantime');
  check('TRG-D：第 2 个组的子效果 index 是 2', twoClicks[1].children[0].index, 2);

  // ── TRG-E：par 三层切分（T-03-05 的地基）────────────────────────────────
  const entrTemplate = registry.getTemplateByPresetKey('entr:10:0');
  const layers = trigger.splitParLayers(entrTemplate, 'entr:10:0');
  checkTrue('TRG-E：inner 含 presetID="10"', layers.inner.indexOf('presetID="10"') !== -1);
  checkTrue('TRG-E：middle 含 delay="__DELAY__"', layers.middle.indexOf('delay="__DELAY__"') !== -1);
  checkTrue('TRG-E：outer 含 delay="indefinite"', layers.outer.indexOf('delay="indefinite"') !== -1);
  checkTrue('TRG-E：outer 包住 middle', layers.outer.indexOf(layers.middle) !== -1);
  checkTrue('TRG-E：middle 包住 inner', layers.middle.indexOf(layers.inner) !== -1);
  check(
    'TRG-E：按 ranges 切片能复原原文（三段是原文切片，不是拼出来的）',
    entrTemplate.slice(layers.ranges.outer.start, layers.ranges.outer.end),
    entrTemplate
  );
  check(
    'TRG-E：把中层塞回外层的 childTnLst 能还原原文（定位的是自己那层）',
    trigger.replaceChildTnLstContent(layers.outer, [layers.middle]),
    entrTemplate
  );
  checkTrue(
    'TRG-E：换中层 childTnLst 内容时，最内层 par 自己那层的 childTnLst 没被当成中层',
    trigger.replaceChildTnLstContent(layers.middle, ['<p:par>标记</p:par>']).indexOf(
      '<p:childTnLst><p:par>标记</p:par></p:childTnLst>'
    ) !== -1
  );
}

// ── SC4（触发时序）：click / meantime / auto 的分组与嵌套 ────────────────────
//
// 归属：SC4 → 03-01 实现 click 行 / 03-03 补齐 meantime / auto 嵌套。
//
// 断言一律**模板无关**：不写死 cTn 的 id 号段，也不写死绝对下标 ——
// 效果段靠 `presetClass` 区分（entr:10:0 与 exit:10:0 的 presetID 都是 "10"，
// 光看 presetID 分不出来）。

if (slide && engine) {
  /**
   * 走一遍 `<p:par>` 嵌套：每个 par 记下**自己**的 cTn 属性、深度与父 par。
   *
   * 「自己的 cTn」= 该 par 里第一个 `<p:cTn>`（模板骨架里 par 直接包着自己的
   * cTn）—— 不是「体内出现过 presetID=」：外层 / 中层 par 的体内也有 presetID。
   *
   * @param {string} xml XML 文本
   * @returns {Array<{start: number, depth: number, parentStart: number, attrs: Object, hasPresetId: boolean}>}
   */
  function parLayers(xml) {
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
          const ctn = /<p:cTn\b[^>]*>/.exec(body);
          const attrs = ctn ? attrsOf(ctn[0], /<p:cTn\b[^>]*>/g)[0] || {} : {};
          found.push({
            start: open.start,
            depth: open.depth,
            parentStart: stack.length ? stack[stack.length - 1].start : -1,
            attrs: attrs,
            hasPresetId: attrs.presetID !== undefined,
          });
        }
      }
      token = tokenRe.exec(text);
    }
    // 栈是「先出内层」，这里按起点排回文档顺序。
    found.sort((a, b) => a.start - b.start);
    return found;
  }

  // ── SC4-A：页内首个效果是 afterEffect ⇒ 早失败（D3-12 / T-03-06）──────
  const firstAuto = generate(slide, 'card-a', {
    effect: 'fadeIn',
    duration: 500,
    trigger: 'auto',
  });
  checkTrue('SC4-A：首个效果是 auto 时抛错', firstAuto.error !== null);
  checkTrue('SC4-A：抛错时一个字符的 XML 都没产出', firstAuto.xml === '');
  checkTrue(
    'SC4-A：错误消息点名 afterEffect',
    firstAuto.error ? firstAuto.error.message.indexOf('afterEffect') !== -1 : false,
    firstAuto.error ? firstAuto.error.message : ''
  );

  // ── SC4-B：页内首个效果是 meantime ⇒ 按 click 渲染（D3-12）──────────────
  const firstMeanwhile = generate(slide, 'card-a', {
    effect: 'fadeIn',
    duration: 500,
    trigger: 'meantime',
  });
  checkTrue('SC4-B：首个效果是 meantime 时不抛错', firstMeanwhile.error === null);
  checkTrue(
    'SC4-B：按 click 渲染（nodeType="clickEffect"）',
    firstMeanwhile.xml.indexOf('nodeType="clickEffect"') !== -1
  );
  checkTrue(
    'SC4-B：不渲染成 withEffect',
    firstMeanwhile.xml.indexOf('nodeType="withEffect"') === -1
  );
  check(
    'SC4-B：只有一段最内层行为 par',
    parLayers(firstMeanwhile.xml).filter((one) => one.hasPresetId).length,
    1
  );
  check(
    'SC4-B：那一段是 clickEffect',
    parLayers(firstMeanwhile.xml).filter((one) => one.hasPresetId)[0].attrs.nodeType,
    'clickEffect'
  );

  // ── SC4-C：click + meantime ⇒ 嵌进上一层（D3-09 / D3-11）────────────────
  const nested = generate(slide, 'card-a', [
    { effect: 'fadeIn', duration: 500, delay: 300, trigger: 'click' },
    { effect: 'fadeOut', duration: 400, delay: 200, trigger: 'meantime' },
  ]);
  checkTrue('SC4-C：click + meantime 不抛错', nested.error === null, nested.error ? nested.error.message : '');
  const nestedLayers = parLayers(nested.xml);
  const nestedBehaviors = nestedLayers.filter((one) => one.hasPresetId);
  check('SC4-C：顶层组只有 1 个（嵌套效果不另起外层 par）', nestedLayers.filter((one) => one.depth === 1).length, 1);
  check('SC4-C：最内层行为 par 有 2 段', nestedBehaviors.length, 2);
  check('SC4-C：两段行为 par 在同一层', nestedBehaviors[0].depth === nestedBehaviors[1].depth, true);
  check(
    'SC4-C：两段行为 par 挂在同一个父 par 下（同一个中层 par 的 childTnLst）',
    nestedBehaviors[0].parentStart === nestedBehaviors[1].parentStart,
    true
  );
  check(
    'SC4-C：两段行为 par 的 presetClass 依次是 entr / exit',
    nestedBehaviors.map((one) => one.attrs.presetClass),
    ['entr', 'exit']
  );
  check('SC4-C：两段行为 par 的 grpId 依次是 0 / 1', nestedBehaviors.map((one) => one.attrs.grpId), ['0', '1']);
  check('SC4-C：delay="indefinite" 恰好 1 次', countMatches(nested.xml, /delay="indefinite"/g), 1);
  check('SC4-C：nodeType="clickEffect" 恰好 1 次', countMatches(nested.xml, /nodeType="clickEffect"/g), 1);
  check('SC4-C：nodeType="withEffect" 恰好 1 次', countMatches(nested.xml, /nodeType="withEffect"/g), 1);
  checkTrue('SC4-C：组那一层的 delay 落在 300 上', nested.xml.indexOf('<p:cond delay="300"/>') !== -1);
  checkTrue('SC4-C：嵌套那一层的 delay 落在 200 上', nested.xml.indexOf('<p:cond delay="200"/>') !== -1);
  const nestedIds = ctnIds(nested.xml);
  check(
    'SC4-C：cTn id 在文档顺序上单调递增',
    nestedIds.every((value, index) => index === 0 || value > nestedIds[index - 1]),
    true
  );

  // ── SC4-D：click → meantime → auto 链式归为一组（D3-11）─────────────────
  const chained = generate(slide, 'card-a', [
    { effect: 'fadeIn', duration: 500, delay: 300, trigger: 'click' },
    { effect: 'fadeOut', duration: 400, delay: 200, trigger: 'meantime' },
    { effect: 'fadeIn', duration: 300, delay: 100, trigger: 'auto' },
  ]);
  checkTrue('SC4-D：链式三个效果不抛错', chained.error === null, chained.error ? chained.error.message : '');
  const chainedLayers = parLayers(chained.xml);
  const chainedBehaviors = chainedLayers.filter((one) => one.hasPresetId);
  check('SC4-D：链式的 3 个效果归成 1 个顶层组', chainedLayers.filter((one) => one.depth === 1).length, 1);
  check('SC4-D：最内层行为 par 有 3 段', chainedBehaviors.length, 3);
  check(
    'SC4-D：三种 nodeType 各 1 次',
    [
      countMatches(chained.xml, /nodeType="clickEffect"/g),
      countMatches(chained.xml, /nodeType="withEffect"/g),
      countMatches(chained.xml, /nodeType="afterEffect"/g),
    ],
    [1, 1, 1]
  );
  check(
    'SC4-D：内层 grpId 依次是 0 / 1 / 2',
    chainedBehaviors.map((one) => one.attrs.grpId),
    ['0', '1', '2']
  );
  check('SC4-D：<p:bldP> 恰好 3 条', countMatches(chained.xml, /<p:bldP\b/g), 3);
  check(
    'SC4-D：三段行为 par 都在同一个父 par 下',
    chainedBehaviors[0].parentStart === chainedBehaviors[1].parentStart &&
      chainedBehaviors[1].parentStart === chainedBehaviors[2].parentStart,
    true
  );

  // ── SC4-E：两个 click ⇒ 各自成组（D3-11）────────────────────────────────
  const twoClicks = generate(slide, 'card-a', [
    { effect: 'fadeIn', duration: 500, trigger: 'click' },
    { effect: 'fadeOut', duration: 400, trigger: 'click' },
  ]);
  checkTrue('SC4-E：两个 click 不抛错', twoClicks.error === null, twoClicks.error ? twoClicks.error.message : '');
  const twoClickLayers = parLayers(twoClicks.xml);
  const twoClickBehaviors = twoClickLayers.filter((one) => one.hasPresetId);
  check('SC4-E：两个 click 各自成组', twoClickLayers.filter((one) => one.depth === 1).length, 2);
  check('SC4-E：最内层行为 par 有 2 段', twoClickBehaviors.length, 2);
  check('SC4-E：nodeType="clickEffect" 出现 2 次', countMatches(twoClicks.xml, /nodeType="clickEffect"/g), 2);
  check('SC4-E：两个组各带一份 delay="indefinite"', countMatches(twoClicks.xml, /delay="indefinite"/g), 2);
  check(
    'SC4-E：两段行为 par 挂在不同的父 par 下（各自成组）',
    twoClickBehaviors[0].parentStart !== twoClickBehaviors[1].parentStart,
    true
  );

  // ── SC4-F：nodeType 只写在带 presetID= 的 cTn 上（T-03-07 / D3-10）──────
  check(
    'SC4-F：带 nodeType 的 cTn 只有 tmRoot / mainSeq 与那两段行为 par',
    attrsOf(nested.xml, /<p:cTn\b[^>]*>/g)
      .filter((one) => one.nodeType !== undefined)
      .map((one) => (one.presetID !== undefined ? 'presetID' : one.nodeType)),
    ['tmRoot', 'mainSeq', 'presetID', 'presetID']
  );
  check(
    'SC4-F：外层 / 中层的 cTn 都不带 nodeType',
    nestedLayers.filter((one) => one.depth === 1 || one.depth === 2).map((one) => one.attrs.nodeType),
    [undefined, undefined]
  );
  check(
    'SC4-F：withEffect 那一段自己带 presetID=',
    nestedBehaviors[1].attrs.presetID !== undefined && nestedBehaviors[1].attrs.nodeType === 'withEffect',
    true
  );
}

// ── PRM-01 断言（03-04 T3）───────────────────────────────────────────────
//
// 归属：03-04 负责参数面（duration / delay / type / easing / params）与
// 双入口（D3-20）。
//
// 断言口径：不写死 cTn 的 id 号段，一律靠「带 presetID= 的那一层」定位；
// delay 的落点靠「每一层 par 自己 cTn 之后的第一个 <p:cond>」判定。

if (slide && engine) {
  /**
   * 取标签上的属性（键 → 值）。
   *
   * @param {string} tag 标签原文
   * @returns {Object} 属性表
   */
  function tagAttrs(tag) {
    const attrs = {};
    const pattern = /([A-Za-z_:][-A-Za-z0-9_:.]*)="([^"]*)"/g;
    let one = pattern.exec(tag);
    while (one !== null) {
      attrs[one[1]] = one[2];
      one = pattern.exec(tag);
    }
    return attrs;
  }

  /**
   * 逐层拆出每个 par 的「自己的 cTn 属性」与「自己的 cond」。
   *
   * depth：tmRoot 那层是 0，往里每嵌一层 +1。
   *
   * @param {string} xml 整段 XML
   * @returns {Array<Object>} 每层 par 的描述
   */
  function parOwnLayers(xml) {
    const text = String(xml);
    const found = [];
    const stack = [];
    let cursor = 0;
    while (cursor < text.length) {
      const openAt = text.indexOf('<p:par', cursor);
      const closeAt = text.indexOf('</p:par>', cursor);
      if (openAt === -1 && closeAt === -1) break;
      if (openAt !== -1 && (closeAt === -1 || openAt < closeAt)) {
        stack.push({ start: openAt, depth: stack.length });
        cursor = text.indexOf('>', openAt) + 1;
        continue;
      }
      const open = stack.pop();
      if (open) {
        const body = text.slice(open.start, closeAt);
        const ctnAt = body.indexOf('<p:cTn');
        const ctnEnd = ctnAt === -1 ? -1 : body.indexOf('>', ctnAt);
        const attrs = ctnAt === -1 || ctnEnd === -1 ? {} : tagAttrs(body.slice(ctnAt, ctnEnd + 1));
        const after = ctnAt === -1 ? '' : body.slice(ctnEnd + 1);
        const condAt = after.indexOf('<p:cond ');
        const condEnd = condAt === -1 ? -1 : after.indexOf('>', condAt);
        found.push({
          depth: open.depth,
          start: open.start,
          attrs: attrs,
          hasPresetId: attrs.presetID !== undefined,
          cond: condAt === -1 || condEnd === -1 ? '' : after.slice(condAt, condEnd + 1),
        });
      }
      cursor = closeAt + '</p:par>'.length;
    }
    found.sort((a, b) => a.start - b.start);
    return found;
  }

  /**
   * 取「带 presetID= 的那一层」（最内层行为 par）。
   *
   * @param {string} xml 整段 XML
   * @returns {Object} 该层的描述
   */
  function behaviorLayer(xml) {
    const layers = parOwnLayers(xml).filter((one) => one.hasPresetId);
    return layers[0] || {};
  }

  /**
   * 取 cond 上的 delay 取值。
   *
   * @param {string} cond cond 标签原文
   * @returns {string|undefined} delay 取值
   */
  function condDelay(cond) {
    return tagAttrs(cond).delay;
  }

  /**
   * 统计子串出现次数。
   *
   * @param {string} text 原文
   * @param {string} needle 子串
   * @returns {number} 次数
   */
  function countOccurrences(text, needle) {
    let count = 0;
    let at = text.indexOf(needle);
    while (at !== -1) {
      count++;
      at = text.indexOf(needle, at + needle.length);
    }
    return count;
  }

  // ── duration：必填、有限、≥ 1 的整数（D3-16 / PRM-01 / T-03-09）─────────
  const dur600 = generate(slide, 'card-a', { effect: 'fadeIn', duration: 600 });
  checkTrue(
    'PRM-01：duration=600 渲染成 dur="600"',
    dur600.error === null && dur600.xml.indexOf('dur="600"') !== -1,
    dur600.error ? dur600.error.message : ''
  );
  const durMissing = generate(slide, 'card-a', { effect: 'fadeIn' });
  checkTrue('PRM-01：缺 duration 抛错', durMissing.error !== null);
  checkTrue(
    'PRM-01：缺 duration 的错误消息写明「duration 必填」',
    durMissing.error !== null && durMissing.error.message.indexOf('duration 必填') !== -1,
    durMissing.error ? durMissing.error.message : ''
  );
  checkTrue(
    'PRM-01：缺 duration 的错误消息带默认时长 500',
    durMissing.error !== null && durMissing.error.message.indexOf('500') !== -1,
    durMissing.error ? durMissing.error.message : ''
  );
  checkTrue(
    'PRM-01：duration=0 抛错',
    generate(slide, 'card-a', { effect: 'fadeIn', duration: 0 }).error !== null
  );
  checkTrue(
    'PRM-01：duration=-1 抛错',
    generate(slide, 'card-a', { effect: 'fadeIn', duration: -1 }).error !== null
  );
  checkTrue(
    'PRM-01：duration 不是数字时抛错',
    generate(slide, 'card-a', { effect: 'fadeIn', duration: 'x' }).error !== null
  );

  // ── delay：只落最内层 par 的 cond，中层固定 0（D3-14 / PRM-01）──────────
  const delayed = generate(slide, 'card-a', { effect: 'fadeIn', duration: 600, delay: 300 });
  const delayedLayers = parOwnLayers(delayed.xml);
  const delayedBehavior = delayedLayers.filter((one) => one.hasPresetId)[0] || {};
  const delayedMiddle = delayedLayers.filter((one) => one.depth === 2)[0] || {};
  checkTrue(
    'PRM-01：delay=300 落在最内层行为 par 的 cond 上',
    condDelay(delayedBehavior.cond) === '300',
    `cond=${delayedBehavior.cond}`
  );
  checkTrue(
    'PRM-01：中层 par 的 cond 固定为 delay="0"',
    condDelay(delayedMiddle.cond) === '0',
    `cond=${delayedMiddle.cond}`
  );

  // ── type：presetKey 入口要比家族（D3-18 / T-03-20）─────────────────────
  const typeMismatch = generate(slide, 'card-a', { presetKey: 'entr:10:0', duration: 500, type: 'out' });
  checkTrue('PRM-01：presetKey 与 type 家族不符时抛错', typeMismatch.error !== null);
  checkTrue(
    'PRM-01：家族不符的错误消息写明「type 与 presetKey 的家族不符」',
    typeMismatch.error !== null && typeMismatch.error.message.indexOf('type 与 presetKey 的家族不符') !== -1,
    typeMismatch.error ? typeMismatch.error.message : ''
  );
  const typeOk = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500, type: 'in' });
  checkTrue('PRM-01：效果名入口 type 为 in 时不抛错', typeOk.error === null, typeOk.error ? typeOk.error.message : '');

  // ── easing：只校验，不进 XML（D3-15 / T-03-21）──────────────────────────
  const easingBad = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500, easing: 'nope' });
  checkTrue('PRM-01：非法 easing 抛错', easingBad.error !== null);
  checkTrue(
    'PRM-01：非法 easing 的错误消息列出五个合法值',
    easingBad.error !== null &&
      ['linear', 'easeIn', 'easeOut', 'easeInOut', 'swing'].every(
        (one) => easingBad.error.message.indexOf(one) !== -1
      ),
    easingBad.error ? easingBad.error.message : ''
  );
  const easingOk = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500, easing: 'easeInOut' });
  checkTrue('PRM-01：合法 easing 不抛错', easingOk.error === null, easingOk.error ? easingOk.error.message : '');
  checkTrue('PRM-01：easing 不进 XML', easingOk.error === null && easingOk.xml.indexOf('easing') === -1);
  checkTrue(
    'PRM-01：easing 的取值不回显进 XML',
    easingOk.error === null && easingOk.xml.indexOf('easeInOut') === -1
  );

  // ── params：键与值的形状，两个入口各按各的白名单（D3-15 / T-03-20）────
  const paramsNumber = generate(slide, 'card-a', {
    effect: 'fxBlindsH',
    duration: 700,
    params: { '--ppt-slat': 16 },
  });
  checkTrue('PRM-01：params 的值不是字符串时抛错', paramsNumber.error !== null);
  checkTrue(
    'PRM-01：params 值类型错误的错误消息写明「必须是字符串」',
    paramsNumber.error !== null && paramsNumber.error.message.indexOf('必须是字符串') !== -1,
    paramsNumber.error ? paramsNumber.error.message : ''
  );
  const paramsBadKey = generate(slide, 'card-a', {
    effect: 'fadeIn',
    duration: 500,
    params: { '--ppt-slat': '16px' },
  });
  checkTrue('PRM-01：效果名入口不接受该参数时抛错', paramsBadKey.error !== null);
  checkTrue(
    'PRM-01：效果名入口的参数错误前缀是 resolveEffect',
    paramsBadKey.error !== null && paramsBadKey.error.message.indexOf('ERROR: resolveEffect() error:') === 0,
    paramsBadKey.error ? paramsBadKey.error.message : ''
  );
  const paramsPresetOk = generate(slide, 'card-a', {
    presetKey: 'entr:3:10',
    duration: 700,
    params: { '--ppt-slat': '16px' },
  });
  checkTrue(
    'PRM-01：presetKey 入口接受属于自己的参数',
    paramsPresetOk.error === null,
    paramsPresetOk.error ? paramsPresetOk.error.message : ''
  );
  const paramsPresetOk2 = generate(slide, 'card-a', {
    presetKey: 'entr:3:10',
    duration: 700,
    params: { '--ppt-reveal-pos': '0% 0%' },
  });
  checkTrue(
    'PRM-01：presetKey 入口接受 --ppt-reveal-pos',
    paramsPresetOk2.error === null,
    paramsPresetOk2.error ? paramsPresetOk2.error.message : ''
  );
  const paramsPresetBad = generate(slide, 'card-a', {
    presetKey: 'entr:10:0',
    duration: 500,
    params: { '--ppt-slat': '16px' },
  });
  checkTrue('PRM-01：presetKey 入口拒绝不属于它的参数', paramsPresetBad.error !== null);
  checkTrue(
    'PRM-01：presetKey 入口的参数错误消息列出可用参数',
    paramsPresetBad.error !== null && paramsPresetBad.error.message.indexOf('可用') !== -1,
    paramsPresetBad.error ? paramsPresetBad.error.message : ''
  );
  const paramsPresetNumber = generate(slide, 'card-a', {
    presetKey: 'entr:3:10',
    duration: 700,
    params: { '--ppt-slat': 16 },
  });
  checkTrue(
    'PRM-01：presetKey 入口的 params 值不是字符串时抛错',
    paramsPresetNumber.error !== null,
    paramsPresetNumber.error ? paramsPresetNumber.error.message : ''
  );

  // ── 双入口：逐字符相同（D3-20 / SC1）──────────────────────────────────
  const byEffect = generate(slide, 'card-a', { effect: 'fadeIn', duration: 500 });
  const byPreset = generate(slide, 'card-a', { presetKey: 'entr:10:0', duration: 500 });
  checkTrue('PRM-01：两个入口都不抛错', byEffect.error === null && byPreset.error === null);
  checkTrue('PRM-01：效果名入口与 presetKey 入口逐字符相同', byEffect.xml === byPreset.xml);
  const unknownPreset = generate(slide, 'card-a', { presetKey: 'entr:99:99', duration: 500 });
  checkTrue('PRM-01：未知 presetKey 抛错', unknownPreset.error !== null);
  checkTrue(
    'PRM-01：未知 presetKey 的错误消息列出可用 presetKey',
    unknownPreset.error !== null && unknownPreset.error.message.indexOf('可用 presetKey') !== -1,
    unknownPreset.error ? unknownPreset.error.message : ''
  );

  // ── 未知顶层键：容忍且不透传（SC5）────────────────────────────────────
  const unknownKeys = generate(slide, 'card-a', {
    effect: 'fadeIn',
    duration: 500,
    originalEffect: 'x',
    groupId: 7,
  });
  checkTrue('PRM-01：未知顶层键不抛错', unknownKeys.error === null, unknownKeys.error ? unknownKeys.error.message : '');
  checkTrue(
    'PRM-01：未知顶层键不进 XML',
    unknownKeys.error === null && unknownKeys.xml.indexOf('originalEffect') === -1
  );

  // ── 模板缺省占位符：模板没有的属性不注入（D3-13 / T-03-19）────────────
  //
  // emph:1:2 的源切片本来没有 grpId，生成器已按 D-35 给它补上占位符，
  // 所以现在内层段带 grpId，且与 <p:bldP> 的 grpId 一致。
  // 「模板没有占位符就不注入属性」这条引擎规则仍由下面 entr:11:0 的 dur
  // 断言覆盖；grpId 那一支由 tests/animation-regression.test.cjs 的库级
  // 反例覆盖（把某条模板的 grpId 占位符去掉 ⇒ 库级闸门必须翻红）。
  const emphPreset = generate(slide, 'card-a', { presetKey: 'emph:1:2', duration: 2000 });
  const emphLayer = behaviorLayer(emphPreset.xml);
  checkTrue(
    'PRM-01：模板带 grpId 占位符时，内层段带 grpId（与 <p:bldP> 同号）',
    emphLayer.attrs.grpId === '0',
    `attrs=${brief(emphLayer.attrs)}`
  );
  checkTrue(
    'PRM-01：模板带 grpId 占位符时，<p:bldLst> 里仍有且仅有一条 <p:bldP>',
    countOccurrences(emphPreset.xml, '<p:bldP ') === 1
  );
  const entrPreset = generate(slide, 'card-a', { presetKey: 'entr:11:0', duration: 1000 });
  const entrLayer = behaviorLayer(entrPreset.xml);
  checkTrue(
    'PRM-01：模板没有 dur 占位符时，内层段不带 dur',
    entrLayer.attrs.dur === undefined,
    `attrs=${brief(entrLayer.attrs)}`
  );

  // ── fill 推导与定点覆写（03-04 T2 / D3-13 / T-03-19 · Nyquist 补测）──────
  //
  // 口径：deriveFillForEffect 的家族映射逐个钉死；rewriteInnerFill 的三条硬约束
  // —— 模板本来没有 fill 属性时不许注入、开始标签之后的内容一个字都不许动、
  // 找不到带 presetID 的 cTn 就抛错（不兜底猜测）。
  //
  // 极性纠正（debug 会话 node-demo-animation-noop）：D3-13 原先钉死的是
  // 「out / path ⇒ hold，in / attention ⇒ remove」。该映射来自仓外规范
  // animation-format.md §2.6 的 CSS animation-fill-mode 语义（结束后清掉动画类与
  // 内联样式），与 OOXML 的 <p:cTn fill>（ST_TLTimeFillState：hold = 保留行为终态、
  // remove = 丢弃终态）在入场/强调上正好相反。三处独立证据都指向 hold：真实样本
  // 52/52 入场 = hold、模板库 × 样本交叉制表 119/119 一致、注册表 defaultFill
  // 117/117 = hold。下面 in / attention 两条就是原来的反极性断言 —— 改的是被证伪的
  // 取值，不是断言口径；专司本项的守卫见 tests/animation-fill-polarity.test.cjs。

  // ── 家族推导：四个家族都 ⇒ hold（原判 in / attention ⇒ remove 已按真实样本纠正）──
  check(
    'PRM-01：deriveFillForEffect("in") 推导为 hold（原断言 remove，已按真实样本纠正）',
    engine.deriveFillForEffect('in'),
    'hold'
  );
  check(
    'PRM-01：deriveFillForEffect("out") 推导为 hold',
    engine.deriveFillForEffect('out'),
    'hold'
  );
  check(
    'PRM-01：deriveFillForEffect("attention") 推导为 hold（原断言 remove，已按真实样本纠正）',
    engine.deriveFillForEffect('attention'),
    'hold'
  );
  check(
    'PRM-01：deriveFillForEffect("path") 推导为 hold',
    engine.deriveFillForEffect('path'),
    'hold'
  );
  check(
    'PRM-01：deriveFillForEffect("in", "hold") 显式值优先于家族推导',
    engine.deriveFillForEffect('in', 'hold'),
    'hold'
  );
  check(
    'PRM-01：deriveFillForEffect("out", "remove") 显式值优先于家族推导',
    engine.deriveFillForEffect('out', 'remove'),
    'remove'
  );

  // ── 模板本来就没有 fill 属性：不许注入 ─────────────────────────────────
  const noFillFragment =
    '<p:cTn id="9" presetID="10" presetClass="entr" presetSubtype="0" grpId="0" nodeType="clickEffect">' +
    '<p:set><p:cBhvr><p:cTn id="10" dur="500"/></p:cBhvr></p:set></p:cTn>';
  const noFillOut = engine.rewriteInnerFill(noFillFragment, 'remove');
  check(
    'PRM-01：模板没有 fill 属性时，rewriteInnerFill 的输出与输入逐字符相同',
    noFillOut,
    noFillFragment
  );
  checkTrue(
    'PRM-01：模板没有 fill 属性时，输出里没有被注入 fill=',
    countOccurrences(noFillOut, 'fill=') === 0
  );

  // ── 定点覆写：只改带 presetID= 的那个 cTn 的开始标签 ────────────────────
  const fillXml = byEffect.xml; // 真实 entr:10:0 的渲染结果（与 SC1 同一份）
  const fillCtnAttrs = attrsOf(fillXml, /<p:cTn\b[^>]*>/g);
  const presetCtnAttrs = fillCtnAttrs.filter((one) => one.presetID !== undefined);
  const removeCtnAttrs = fillCtnAttrs.filter((one) => one.fill === 'remove');
  const holdCtnAttrs = fillCtnAttrs.filter((one) => one.fill === 'hold');
  check('PRM-01：渲染结果里带 presetID= 的 cTn 只有一个', presetCtnAttrs.length, 1);
  // D3-13 反极性纠正：修复前这里断言「带 fill="remove" 的 cTn 恰有一个（就是行为那个）」，
  // 与真实样本相反；修复后行为 cTn 保持模板自带的 fill="hold"，整段不再出现 remove。
  check(
    'PRM-01：整段 XML 里不再有 fill="remove" 的 cTn（原断言「恰有一个」已按样本纠正）',
    removeCtnAttrs.length,
    0
  );
  check(
    'PRM-01：带 presetID="10" 的那个 cTn 是 fill="hold"（原断言为 remove，已按样本纠正）',
    presetCtnAttrs[0] ? presetCtnAttrs[0].fill : undefined,
    'hold'
  );
  check(
    'PRM-01：整段 XML 里带 fill="hold" 的 cTn 有四个（外层 / 中层 / 行为 / 子节点）',
    holdCtnAttrs.length,
    4
  );
  checkTrue(
    'PRM-01：外层 par 的 cTn（id=3）未被覆写，仍是 fill="hold"',
    fillXml.indexOf('<p:cTn id="3" fill="hold">') !== -1
  );
  checkTrue(
    'PRM-01：中层 par 的 cTn（id=4）未被覆写，仍是 fill="hold"',
    fillXml.indexOf('<p:cTn id="4" fill="hold">') !== -1
  );

  // 取「带 presetID= 的那个最内层行为 par」的整段（从 <p:par> 到它自己的 </p:par>）
  const fillLayer = parOwnLayers(fillXml).filter((one) => one.hasPresetId)[0] || {};
  const fillSegment =
    fillLayer.start === undefined
      ? ''
      : fillXml.slice(fillLayer.start, fillXml.indexOf('</p:par>', fillLayer.start) + '</p:par>'.length);
  checkTrue(
    'PRM-01：能从渲染结果里切出带 presetID="10" 的最内层行为 par',
    fillSegment.indexOf('presetID="10"') !== -1
  );

  // 改写前后：子节点自己的 fill="hold" 一个都没少。
  // 修复后行为 cTn 自己也是 fill="hold"，改写成 remove 会少掉恰好一个 hold ——
  // 少的那一个只能是行为 cTn，子节点 <p:set> 的 hold 必须原样保留。
  const holdBefore = countOccurrences(fillSegment, 'fill="hold"');
  const rewritten = engine.rewriteInnerFill(fillSegment, 'remove');
  const holdAfter = countOccurrences(rewritten, 'fill="hold"');
  check(
    'PRM-01：rewriteInnerFill 只换掉行为 cTn 的 fill（hold ⇒ remove），子节点的 hold 一个不少',
    holdAfter,
    holdBefore - 1
  );
  checkTrue(
    'PRM-01：rewriteInnerFill 改写后子节点的 fill="hold" 仍然存在',
    holdAfter >= 1 && rewritten.indexOf('fill="hold"') !== -1
  );
  checkTrue(
    'PRM-01：rewriteInnerFill 改写后带 presetID 的 cTn 仍是 fill="remove"',
    (attrsOf(rewritten, /<p:cTn\b[^>]*>/g).filter((one) => one.presetID !== undefined)[0] || {}).fill ===
      'remove'
  );

  // 子节点 <p:set> 里那个 cTn 逐字符不变
  const setCtnBefore = /<p:cTn\b[^>]*>/.exec(sliceBetween(fillSegment, '<p:set>', '</p:set>'));
  const setCtnAfter = /<p:cTn\b[^>]*>/.exec(sliceBetween(rewritten, '<p:set>', '</p:set>'));
  check(
    'PRM-01：rewriteInnerFill 不动子节点 <p:set> 里的 cTn（逐字符相同）',
    setCtnAfter ? setCtnAfter[0] : null,
    setCtnBefore ? setCtnBefore[0] : null
  );
  checkTrue(
    'PRM-01：子节点 <p:set> 的 cTn 本身仍带 fill="hold"',
    setCtnBefore !== null && setCtnBefore[0].indexOf('fill="hold"') !== -1,
    setCtnBefore ? brief(setCtnBefore[0]) : ''
  );

  // 渲染结果 vs 模板态（node-demo-animation-noop 修复后）：行为 cTn 保持模板自带的
  // fill="hold"，所以下面这次 replace 是空操作 —— templateState === fillSegment 正是
  // 「引擎没有把极性覆写成 remove」的直接证据。原断言编码的是 D3-13 的反极性
  //（模板态 = 把 remove 改回 hold，再改写回去与渲染结果逐字符比对），已按真实样本翻转。
  const templateState = fillSegment.replace(
    /(<p:cTn\b[^>]*presetID="10"[^>]*?)fill="remove"/,
    '$1fill="hold"'
  );
  checkTrue(
    'PRM-01：渲染结果与模板态一致（行为 cTn 仍是 fill="hold"，引擎未覆写极性）',
    templateState === fillSegment &&
      fillSegment.indexOf('presetID="10" presetClass="entr" presetSubtype="0" fill="hold"') !== -1
  );
  check(
    'PRM-01：rewriteInnerFill 去掉再写回 fill 与渲染结果逐字符相同（往返一致）',
    engine.rewriteInnerFill(engine.rewriteInnerFill(fillSegment, 'remove'), 'hold'),
    fillSegment
  );

  // ── 找不到带 presetID 的 cTn：抛错，不兜底猜测 ─────────────────────────
  let noPresetError = null;
  try {
    engine.rewriteInnerFill('<p:cTn id="9"><p:childTnLst/></p:cTn>', 'remove');
  } catch (error) {
    noPresetError = error;
  }
  checkTrue(
    'PRM-01：片段里没有带 presetID 的 cTn 时 rewriteInnerFill 抛错',
    noPresetError !== null
  );
  checkTrue(
    'PRM-01：找不到 presetID 的错误消息带引擎契约前缀',
    noPresetError !== null &&
      noPresetError.message.indexOf('ERROR: genXmlAnimation() error:') === 0,
    noPresetError ? noPresetError.message : ''
  );
  checkTrue(
    'PRM-01：找不到 presetID 的错误消息写明「presetID」',
    noPresetError !== null && noPresetError.message.indexOf('presetID') !== -1,
    noPresetError ? noPresetError.message : ''
  );
}

// ── 04-01：公开类型双写（GEN-03）────────────────────────────────────────────
//
// 公开类型的改动要同时写 `src/core-interfaces.ts` 与 `types/index.d.ts`，
// 两处**逐字一致**（D-16）。仓内没有跑类型断言的条件（测试在 Node 里跑，
// 只能读源码文本），所以「逐字一致」用文本比较钉死。

const coreInterfacesSource = fs.readFileSync(
  path.join(__dirname, '..', 'src', 'core-interfaces.ts'),
  'utf8'
);
const publicTypesSource = fs.readFileSync(
  path.join(__dirname, '..', 'types', 'index.d.ts'),
  'utf8'
);

checkTrue(
  '04-01：src/core-interfaces.ts 里有 AnimationEntry',
  extractInterfaceBlock(coreInterfacesSource, 'AnimationEntry').length > 0
);
checkTrue(
  '04-01：types/index.d.ts 里有 AnimationEntry',
  extractInterfaceBlock(publicTypesSource, 'AnimationEntry').length > 0
);
check(
  '04-01：AnimationEntry 在两处类型文件里逐字一致',
  extractInterfaceBlock(coreInterfacesSource, 'AnimationEntry'),
  extractInterfaceBlock(publicTypesSource, 'AnimationEntry')
);
check(
  '04-01：AnimationConfig 的成员在两处类型文件里逐字一致',
  interfaceMemberLines(coreInterfacesSource, 'AnimationConfig'),
  interfaceMemberLines(publicTypesSource, 'AnimationConfig')
);

const EXPECTED_CONFIG_MEMBERS = [
  'direction?: AnimationDirection;',
  'repeatCount?: number;',
  'autoReverse?: boolean;',
  'accelerate?: boolean | number;',
  'decelerate?: boolean | number;',
  'extensions?: Record<string, unknown>;',
];
const configMembers = interfaceMemberLines(coreInterfacesSource, 'AnimationConfig');
check(
  '04-01：AnimationConfig 多了 direction / repeatCount / autoReverse / accelerate / decelerate / extensions 六个可选字段',
  EXPECTED_CONFIG_MEMBERS.filter((one) => configMembers.indexOf(one) === -1),
  []
);
check(
  '04-01：AnimationEntry 的成员是 elId + config',
  interfaceMemberLines(coreInterfacesSource, 'AnimationEntry'),
  ['export interface AnimationEntry {', 'elId: string;', 'config: AnimationConfig;', '}']
);

// ── 04-01：整页动画入口（buildPageAnimationTiming / preparePageEffects）──────
//
// 归属：04-01（本计划）。
//   - 旧入口 buildAnimationTiming / prepareEffects 的输出必须与「改动前」逐字节
//     相同 → 用 sha256 黄金指纹钉死（指纹是改动前用同一份宿主抓的）。
//   - 整页入口 buildPageAnimationTiming 把整页条目汇成**一棵** `<p:timing>`：
//     触发树跨条目规划、grpId 与 cTn@id 跨条目连续、每个条目各自解析 spid。
//   - 错误契约：整页入口前缀 `ERROR: addAnimation() error: `，旧入口仍是
//     `ERROR: genXmlAnimation() error: `，两者**原因文本逐字相同**；注册表自己
//     抛的错误（`ERROR: resolveEffect() error: …`）原样上抛，不改写。

/**
 * sha256 指纹（用来钉死「逐字节不变」）。
 *
 * @param {string} text 待取指纹的文本
 * @returns {string} 十六进制摘要
 */
function sha256(text) {
  return crypto.createHash('sha256').update(String(text), 'utf8').digest('hex');
}

/**
 * 把「一个目标 ID + 一组配置」摊成整页条目（每个配置一格）。
 *
 * @param {string} elId 目标 ID
 * @param {Object|Array<Object>} config 配置（对象或数组）
 * @returns {Array<Object>} 整页条目
 */
function entriesFor(elId, config) {
  const list = Array.isArray(config) ? config : [config];
  return list.map((one) => ({ elId: elId, config: one }));
}

/**
 * 跑一段会抛错的代码并取回错误消息。
 *
 * @param {Function} fn 待执行的代码
 * @returns {string|null} 错误消息（没抛错时返回 null）
 */
function errorMessage(fn) {
  try {
    fn();
    return null;
  } catch (error) {
    return error && error.message ? error.message : String(error);
  }
}

// 三对象的假页（黄金指纹的宿主：card-a→2、card-b→3、card-c→4）。
const pageSlide = makeSlide([
  makeObject('shape', 'card-a'),
  makeObject('shape', 'card-b'),
  makeObject('shape', 'card-c'),
]);

// 「改动前」的黄金指纹。
//
// 05-05 / D-89 的重新基线：退场模板本体从 fill="remove" 回到 fill="hold" 之后，
// `prepared` 快照里带的是**模板原文**（prepareEffects 会把它一起报出来），所以
// 三个含退场效果（fadeOut）的用例的 prepared 指纹必须跟着换。渲染出的 `xml`
// 指纹**一个都没变** —— 因为 reconcile 阶段的 rewriteInnerFill() 四个家族都推
// hold，早就把模板本体的极性盖住了；这条「xml 不变、prepared 变」的对照本身
// 就是「本体修好了、渲染兜底没被绕过」的证据。
const GOLDEN_CASES = [
  {
    name: 'single',
    elId: 'card-a',
    config: { effect: 'fadeIn', duration: 500 },
    xml: 'cdc798bfe138e4d8b9a177a82f4a1b31c4def0eca3e24efbae5316487be154db',
    prepared: '0ad31ec79f9157f1ee9c97f6c290de3f22622ab64d6801a5f4653387f7ffc1b1',
  },
  {
    name: 'nested',
    elId: 'card-a',
    config: [
      { effect: 'fadeIn', duration: 500, delay: 300, trigger: 'click' },
      { effect: 'fadeOut', duration: 400, delay: 200, trigger: 'meantime' },
    ],
    xml: 'f8a2b699f20d0a3f145e8020ed82f8dd66360ebc1f9cb8c557ec55df89544856',
    prepared: '4c2a6c1ef85035af5004f25d629231e5e42a4651cdaa2fac6d330d88f17cd40a',
  },
  {
    name: 'combo',
    elId: 'card-a',
    config: { effect: 'backInDown', duration: 1000 },
    xml: '48025a3191a9d92a1ad857a9d76b2a5905940b3cd37666945af1066f23ad9096',
    prepared: '9873e575550ad7224b6a748f3ee13051b493e95e95588f27fb6585f03db93083',
  },
  {
    name: 'three',
    elId: 'card-a',
    config: [
      { effect: 'fadeIn', duration: 500, delay: 300, trigger: 'click' },
      { effect: 'fadeOut', duration: 400, delay: 200, trigger: 'meantime' },
      { effect: 'fadeIn', duration: 300, delay: 100, trigger: 'auto' },
    ],
    xml: 'df5ce25f3d5ad769b8158c45a761b13874f04d80d8ad9c7f617b88f4d09010ce',
    prepared: '831accf0a6f3c3e6c11b5e4285351ea9557755919278715083baab678fc829fe',
  },
  {
    name: 'twoTargetsSameCall',
    elId: 'card-b',
    config: [
      { effect: 'fadeIn', duration: 500 },
      { effect: 'fadeOut', duration: 400, trigger: 'click' },
    ],
    xml: '6f898f4a261091307182e6a4fd34bc63ec5ec22db87c13ec5d7d1c10c32dadfe',
    prepared: 'c6bb557409969920e2b617d8fa94d6c08b37066bb018056c81a8acd84e5be8eb',
  },
];

checkTrue(
  '04-01：引擎导出 buildPageAnimationTiming',
  typeof engine.buildPageAnimationTiming === 'function'
);
checkTrue(
  '04-01：引擎导出 preparePageEffects',
  typeof engine.preparePageEffects === 'function'
);

// ── 旧入口逐字节不变 + 整页入口与旧入口等价 ────────────────────────────────
for (const one of GOLDEN_CASES) {
  const legacyBuilt = engine.buildAnimationTiming(pageSlide, one.elId, one.config);
  check(
    `04-01：旧入口 buildAnimationTiming 的输出逐字节不变（${one.name}）`,
    sha256(legacyBuilt.xml),
    one.xml
  );
  const legacyPrepared = engine.prepareEffects(pageSlide, one.elId, one.config);
  check(
    `04-01：旧入口 prepareEffects 的输出逐字节不变（${one.name}）`,
    sha256(JSON.stringify(legacyPrepared)),
    one.prepared
  );
}

if (typeof engine.buildPageAnimationTiming === 'function' && typeof engine.preparePageEffects === 'function') {
  for (const one of GOLDEN_CASES) {
    const pageBuilt = engine.buildPageAnimationTiming(
      pageSlide,
      entriesFor(one.elId, one.config)
    );
    check(
      `04-01：整页入口与旧入口的 XML 逐字节相同（${one.name}）`,
      sha256(pageBuilt.xml),
      one.xml
    );
  }

// ── 整页：一棵 <p:timing>、每条目各自 spid、grpId 与 cTn@id 跨条目连续 ──────
const pageEntries = [
  { elId: 'card-a', config: { effect: 'fadeIn', duration: 500 } },
  { elId: 'card-b', config: { effect: 'fadeOut', duration: 400, trigger: 'click' } },
  { elId: 'card-c', config: { effect: 'fadeIn', duration: 300, trigger: 'meantime' } },
];
const pageXml = engine.buildPageAnimationTiming(pageSlide, pageEntries).xml;

check('04-01：整页只产出一棵 <p:timing>', countMatches(pageXml, /<p:timing>/g), 1);
check('04-01：整页的 <p:bldP> 一条一个效果段', countMatches(pageXml, /<p:bldP\b/g), 3);
check(
  '04-01：每个条目各自解析自己的 spid',
  attrsOf(pageXml, /<p:bldP\b[^>]*>/g).map((one) => one.spid),
  ['2', '3', '4']
);
check(
  '04-01：grpId 跨条目连续编号',
  attrsOf(pageXml, /<p:bldP\b[^>]*>/g).map((one) => one.grpId),
  ['0', '1', '2']
);
const pageCtnIds = ctnIds(pageXml);
check(
  '04-01：cTn@id 跨条目连续且页内唯一',
  pageCtnIds.length === new Set(pageCtnIds).size,
  true
);
check(
  '04-01：cTn@id 在文档顺序上严格递增（跨条目续号）',
  pageCtnIds.every((value, index) => index === 0 || value > pageCtnIds[index - 1]),
  true
);
check('04-01：整页有两个 click 组拥有者', countMatches(pageXml, /nodeType="clickEffect"/g), 2);
check('04-01：整页有一个 meantime 挂在前一个组下', countMatches(pageXml, /nodeType="withEffect"/g), 1);

// ── 触发树跨条目规划 ───────────────────────────────────────────────────────
const treeEntries = [
  { elId: 'card-a', config: { effect: 'fadeIn', duration: 500, trigger: 'click' } },
  { elId: 'card-b', config: { effect: 'fadeOut', duration: 400, trigger: 'meantime' } },
  { elId: 'card-c', config: { effect: 'fadeIn', duration: 300, trigger: 'click' } },
];
const treePrepared = engine.preparePageEffects(pageSlide, treeEntries);
check(
  '04-01：触发树跨条目规划（meantime 挂到前一个 click 组下）',
  treePrepared.map((one) => one.nested),
  [false, true, false]
);
check(
  '04-01：触发树跨条目规划（rawTrigger 保留原样）',
  treePrepared.map((one) => one.rawTrigger),
  ['click', 'meantime', 'click']
);
check(
  '04-01：preparePageEffects 逐条目解析 spid',
  treePrepared.map((one) => one.spid),
  [2, 3, 4]
);
const treeXml = engine.buildPageAnimationTiming(pageSlide, treeEntries).xml;
check('04-01：触发树跨条目：两个 click 组', countMatches(treeXml, /nodeType="clickEffect"/g), 2);
check('04-01：触发树跨条目：一个 meantime', countMatches(treeXml, /nodeType="withEffect"/g), 1);

// ── 错误契约：前缀随调用方走，原因文本逐字不变 ─────────────────────────────
const pageMissingId = errorMessage(() =>
  engine.buildPageAnimationTiming(pageSlide, [
    { elId: 'nope', config: { effect: 'fadeIn', duration: 500 } },
  ])
);
check(
  '04-01：整页入口的 spid 错误前缀是 addAnimation()',
  pageMissingId,
  'ERROR: addAnimation() error: 页面上找不到自定义 ID "nope" 对应的对象。'
);
const legacyMissingId = errorMessage(() =>
  engine.buildAnimationTiming(pageSlide, 'nope', { effect: 'fadeIn', duration: 500 })
);
check(
  '04-01：旧入口的 spid 错误前缀仍是 genXmlAnimation()',
  legacyMissingId,
  'ERROR: genXmlAnimation() error: 页面上找不到自定义 ID "nope" 对应的对象。'
);
check(
  '04-01：两个入口的原因文本逐字相同',
  pageMissingId === null || legacyMissingId === null
    ? null
    : pageMissingId.slice(pageMissingId.indexOf('error: ') + 'error: '.length),
  legacyMissingId === null ? null : legacyMissingId.slice(legacyMissingId.indexOf('error: ') + 'error: '.length)
);

const pageAutoFirst = errorMessage(() =>
  engine.buildPageAnimationTiming(pageSlide, [
    { elId: 'card-a', config: { effect: 'fadeIn', duration: 500, trigger: 'auto' } },
  ])
);
check(
  '04-01：整页入口首个 auto 的错误前缀是 addAnimation()',
  pageAutoFirst,
  'ERROR: addAnimation() error: 第一个效果不能是 afterEffect（trigger: \'auto\'）：本页没有可依附的前一个触发源。'
);

const pageBadTrigger = errorMessage(() =>
  engine.buildPageAnimationTiming(pageSlide, [
    { elId: 'card-a', config: { effect: 'fadeIn', duration: 500, trigger: 'bogus' } },
  ])
);
check(
  '04-01：整页入口的非法 trigger 错误前缀是 addAnimation()',
  pageBadTrigger,
  'ERROR: addAnimation() error: trigger 只能是 click / meantime / auto，收到 "bogus"。'
);

const pageUnknownEffect = errorMessage(() =>
  engine.buildPageAnimationTiming(pageSlide, [
    { elId: 'card-a', config: { effect: 'noSuchEffect', duration: 500 } },
  ])
);
checkTrue(
  '04-01：注册表错误原样上抛（不被改写成 addAnimation()）',
  pageUnknownEffect !== null &&
    pageUnknownEffect.indexOf('ERROR: resolveEffect() error: 未知效果名 "noSuchEffect"') === 0,
  pageUnknownEffect || ''
);
const legacyUnknownEffect = errorMessage(() =>
  engine.buildAnimationTiming(pageSlide, 'card-a', { effect: 'noSuchEffect', duration: 500 })
);
check(
  '04-01：注册表错误在两个入口里逐字相同',
  pageUnknownEffect,
  legacyUnknownEffect
);
}

// ── 04-01：动画库 barrel（src/animations/index.ts）再导出整页入口 ──────────────
let animationsBarrel = null;
try {
  animationsBarrel = loadTsModule('src/animations/index.ts');
} catch (error) {
  console.log('NOTE  animation barrel 加载失败：', error && error.message);
}
checkTrue(
  '04-01：动画库 barrel 已就位',
  Boolean(animationsBarrel),
  animationsBarrel ? '' : 'barrel 加载失败'
);
if (animationsBarrel) {
  checkTrue(
    '04-01：barrel 再导出 buildPageAnimationTiming',
    typeof animationsBarrel.buildPageAnimationTiming === 'function',
    typeof animationsBarrel.buildPageAnimationTiming
  );
  checkTrue(
    '04-01：barrel 再导出 preparePageEffects',
    typeof animationsBarrel.preparePageEffects === 'function',
    typeof animationsBarrel.preparePageEffects
  );
  checkTrue(
    '04-01：barrel 仍然再导出旧入口 buildAnimationTiming',
    typeof animationsBarrel.buildAnimationTiming === 'function',
    typeof animationsBarrel.buildAnimationTiming
  );
}

// ── 04-01：扩展参数口径（未识别的 extensions 字段静默忽略，D-17）──────────────
if (engine) {
  const plainConfig = { effect: 'fadeIn', duration: 500 };
  const plainBuilt = engine.buildPageAnimationTiming(pageSlide, [
    { elId: 'card-a', config: plainConfig },
  ]);
  const extensionBuilt = engine.buildPageAnimationTiming(pageSlide, [
    {
      elId: 'card-a',
      config: {
        effect: 'fadeIn',
        duration: 500,
        extensions: { unknownKey: 'x', anotherOne: 42, nested: { deep: true } },
      },
    },
  ]);
  check(
    '04-01：未识别的 extensions 字段被忽略（输出逐字节相同）',
    sha256(extensionBuilt.xml),
    sha256(plainBuilt.xml)
  );
  check(
    '04-01：未识别的 extensions 字段不产生 warning',
    extensionBuilt.warnings,
    []
  );

  // 新增的 5 个标量字段本阶段只加类型、不落地（04-03 / 04-04 负责）——
  // 这里只锁定「引擎照常工作、不抛错」。
  const scalarBuilt = engine.buildPageAnimationTiming(pageSlide, [
    {
      elId: 'card-a',
      config: {
        effect: 'fadeIn',
        duration: 500,
        direction: 'up',
        repeatCount: 3,
        autoReverse: true,
        accelerate: 0.5,
        decelerate: true,
      },
    },
  ]);
  checkTrue(
    '04-01：新增的标量字段不抛错（方向/重复/加减速本阶段不落地）',
    Boolean(scalarBuilt) && typeof scalarBuilt.xml === 'string' && scalarBuilt.xml.indexOf('<p:timing>') !== -1,
    scalarBuilt ? 'xml 长度 ' + scalarBuilt.xml.length : 'null'
  );
}

console.log(`\n${failures === 0 ? 'ALL PASS' : 'FAILURES'}: ${checks - failures}/${checks} checks passed`);
process.exit(failures === 0 ? 0 : 1);
