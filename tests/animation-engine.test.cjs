/**
 * tests/animation-engine.test.cjs —— Phase 3「XML 拼接引擎与触发时序」的断言入口。
 *
 * 本套件按 03-04 语料重建后的方言书写：效果名一律是**实例键**（如
 * `entrance_fade` / `exit_fade`），不是旧的族 + direction 组合名。断言覆盖：
 *
 *   - SC1–SC5：整段 `<p:timing>`、spid 解析、cTn id 唯一、触发嵌套、duration 渲染；
 *   - 整链缩放：duration 是整个效果链的**跨度**，不是单段时长；
 *   - 隐藏时刻：退场模板的 `__HIDEDELAY__` = max(0, 链长 - 1)（**相对效果起点**）；
 *     绝对隐藏时刻 = 效果 cTn 的 delay + 链长 - 1；
 *   - 零链 / D_min：entrance_appear 只接受原生 1ms；bounce / teeter 有最小可满足时长；
 *   - 默认不写 `<p:bldLst>`；参数面关闭（任何 params 键都拒绝）；easing 只收数值。
 *
 * 用 `tests/load-animation-module.cjs` 的 `loadTsModule` 在进程内加载
 * `src/animations/*.ts` 与 `src/slide.ts`：不依赖构建产物、不依赖打包产物、
 * 不依赖任何外部样本文件。
 *
 * 仓内没有 XML 解析器（唯一可用的 htmlparser2 是 HTML 语义，不适合 OOXML），
 * 因此本文件对 XML 的结构断言一律走字符串扫描：`countMatches` / `attrsOf` /
 * `ctnIds` / `parDepth` / `sliceBetween` 是本阶段的全部手段。
 *
 * Run with: `node tests/animation-engine.test.cjs`
 */

'use strict';

const fs = require('fs');
const path = require('path');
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

// ── XML 字符串工具层 ──────────────────────────────────────────────────────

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
 * @param {RegExp} tagPattern 标签正则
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
 * 收集**时间节点层级**里的 `<p:cond>` 的 delay。
 *
 * 只取 `<p:stCondLst>` 内的 cond；`<p:prevCondLst>` / `<p:nextCondLst>` 是
 * 序列级条件，不属于 D3-14 的断言范围。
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
 * 取 `open` 与 `close` 之间的子串。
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

/**
 * 收集一段 timing 里所有**带数值 dur** 的 cTn，并配上它自己的起始 delay。
 *
 * 缩放后的整条链就是这些节点的并集：每个节点的 `delay + dur` 是它的结束时刻。
 * 模板里带 `dur` 的行为 cTn 都是叶子节点（父 cTn 只有 fill / presetID，没有 dur），
 * 所以「下一个 `<p:cTn>` 之前的正文」就是这个节点自己的正文，不会串到子节点。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{dur: number, delay: number, end: number}>} 节点列表（文档顺序）
 */
function chainParts(xml) {
  const text = String(xml);
  const tags = [];
  const tagRe = /<p:cTn\b[^>]*>/g;
  let tag = tagRe.exec(text);
  while (tag !== null) {
    tags.push({ tag: tag[0], start: tag.index, end: tagRe.lastIndex });
    tag = tagRe.exec(text);
  }
  const parts = [];
  for (let i = 0; i < tags.length; i++) {
    const durMatch = /\bdur="(\d+)"/.exec(tags[i].tag);
    if (!durMatch) continue;
    const bodyEnd = i + 1 < tags.length ? tags[i + 1].start : text.length;
    const body = text.slice(tags[i].end, bodyEnd);
    const delayMatch = /<p:stCondLst>[\s\S]*?<p:cond\b[^>]*\bdelay="(\d+)"/.exec(body);
    const delay = delayMatch ? Number(delayMatch[1]) : 0;
    const dur = Number(durMatch[1]);
    parts.push({ dur, delay, end: delay + dur, start: tags[i].start });
  }
  return parts;
}

/**
 * 收集行为段落（排除 `<p:set>` 显隐节点）。
 *
 * 入场 / 退场模板都带一个 visibility `<p:set>`：它负责「出现 / 消失」这一刻，
 * 不参与 duration 的整链缩放。缩放断言只看行为段落。
 *
 * @param {string} xml XML 文本
 * @returns {Array<{dur: number, delay: number, end: number, start: number}>} 行为节点
 */
function behaviorParts(xml) {
  const text = String(xml);
  const setRanges = [];
  const setRe = /<p:set>[\s\S]*?<\/p:set>/g;
  let set = setRe.exec(text);
  while (set !== null) {
    setRanges.push([set.index, set.index + set[0].length]);
    set = setRe.exec(text);
  }
  return chainParts(xml).filter(
    (part) => !setRanges.some((range) => part.start >= range[0] && part.start < range[1])
  );
}

/**
 * 整条链的渲染跨度：max(delay + dur) - min(delay)。
 *
 * 有行为段落时只看行为段落；零链模板（entrance_appear）只剩一个显隐 set，
 * 此时退回到全部数值节点。
 *
 * @param {string} xml XML 文本
 * @returns {number} 跨度（毫秒）
 */
function chainSpan(xml) {
  const behavior = behaviorParts(xml);
  const parts = behavior.length > 0 ? behavior : chainParts(xml);
  if (parts.length === 0) return 0;
  const ends = parts.map((part) => part.end);
  const delays = parts.map((part) => part.delay);
  return Math.max.apply(null, ends) - Math.min.apply(null, delays);
}

/**
 * 取退场模板里 `<p:set>` 的隐藏延时（visibility 显隐段落的 delay）。
 *
 * 这个值是**相对效果起点**的：隐藏 `<p:set>` 位于带 `presetID` 的效果 cTn 的
 * `childTnLst` 内，它的 `<p:cond delay>` 相对那个效果 cTn 自己的起点。
 *
 * @param {string} xml XML 文本
 * @returns {number} 相对延时（毫秒；没有 set 时返回 -1）
 */
function hiddenSetDelay(xml) {
  const block = sliceBetween(xml, '<p:set>', '</p:set>');
  if (!block) return -1;
  const conds = attrsOf(block, /<p:cond\b[^>]*>/g);
  return conds.length > 0 && conds[0].delay !== undefined ? Number(conds[0].delay) : -1;
}

/**
 * 取带 `presetID` 的效果 cTn 自己的 `<p:cond delay>`（效果起点，毫秒）。
 *
 * 隐藏 `<p:set>` 的延时相对这个值，所以「绝对隐藏时刻」= 本值 + 隐藏 set 的延时。
 *
 * @param {string} xml XML 文本
 * @returns {number} 效果起点的延时（毫秒；找不到效果 cTn 时返回 -1）
 */
function effectCtnDelay(xml) {
  const text = String(xml);
  const at = text.indexOf('presetID=');
  if (at === -1) return -1;
  const cond = /<p:cond\b[^>]*\bdelay="([^"]*)"/.exec(text.slice(at));
  return cond ? Number(cond[1]) : -1;
}

// ── 公开类型双写的文本工具（Phase 4 / GEN-03） ────────────────────────────

/**
 * 从一份 TS 源码里切出一个 interface 块（按大括号配对）。
 *
 * @param {string} source TS 源码
 * @param {string} name interface 名
 * @returns {string} 去掉行首缩进后的 interface 块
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
 * 取 interface 块的成员行。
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
 * @param {string} type 对象类型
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
 * 造一个真的 `Slide` 实例。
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

/** `src/animations/engine.ts` 加载失败时留 null。 */
let engine = null;
try {
  engine = loadTsModule('src/animations/engine.ts');
} catch (error) {
  engine = null;
  console.log(`NOTE  src/animations/engine.ts 加载失败：${error && error.message}`);
}

/**
 * 调用 `genXmlAnimation` 并把结果 / 异常收成一对。
 *
 * @param {Object} slide Slide 实例
 * @param {string} elId 目标 ID
 * @param {Object|Array<Object>} config 动画配置
 * @returns {{xml: string, error: Error|null}} 结果与异常
 */
function generate(slide, elId, config) {
  try {
    return { xml: slide.genXmlAnimation(elId, config), error: null };
  } catch (error) {
    return { xml: '', error };
  }
}

// ── 模块就位 ──────────────────────────────────────────────────────────────

checkTrue('引擎模块已就位（buildAnimationTiming 已导出）', Boolean(engine && engine.buildAnimationTiming));

const slide = realSlide([makeObject('text', 'card-a')]);
checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slide));

if (!slide || !engine) {
  console.log(`\n${checks - failures}/${checks} checks passed, ${failures} failed`);
  process.exit(1);
}

// ── SC1：单效果（实例键 entrance_fade，duration 500）─────────────────────
//
// 语料重建后模板是实例级：entrance_fade 的 presetID=10 / presetClass=entr /
// presetSubtype=0，cTn 结构是 1(tmRoot) / 2(mainSeq) / 3(外层par) / 4(中层par) /
// 5(行为par) / 6(animEffect 行为) / 7(结束 set)。

const single = generate(slide, 'card-a', { effect: 'entrance_fade', duration: 500 });
const xml = single.xml;

checkTrue('SC1：genXmlAnimation 不抛错', single.error === null, single.error ? single.error.message : '');
checkTrue('SC1：返回的是字符串', typeof xml === 'string');
checkTrue('SC1：字符串以 <p:timing> 开头', xml.indexOf('<p:timing>') === 0);
checkTrue('SC1：字符串以 </p:timing> 结尾', xml.slice(-'</p:timing>'.length) === '</p:timing>');

checkTrue(
  'SC1：外壳含 tmRoot 骨架 cTn（id=1）',
  xml.indexOf('<p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">') !== -1
);
checkTrue(
  'SC1：外壳含 mainSeq 骨架 cTn（id=2）',
  xml.indexOf('<p:cTn id="2" dur="indefinite" nodeType="mainSeq">') !== -1
);
checkTrue('SC1：模板外层 par 的 cTn 是 id=3', xml.indexOf('<p:cTn id="3" fill="hold">') !== -1);
checkTrue('SC1：模板中层 par 的 cTn 是 id=4', xml.indexOf('<p:cTn id="4" fill="hold">') !== -1);
checkTrue(
  'SC1：行为 cTn 是 id=5 / presetID=10 / entr / fill=hold / grpId=0 / clickEffect',
  xml.indexOf(
    '<p:cTn id="5" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="0" nodeType="clickEffect">'
  ) !== -1
);

// TRG-01 / TRG-03：nodeType 只落在 tmRoot / mainSeq / 带 presetID 的行为 cTn 上。
const ctnAttrs = attrsOf(xml, /<p:cTn\b[^>]*>/g);
check(
  'SC4（click 行）：nodeType 只出现在 id=1 / 2 / 5 上',
  ctnAttrs.filter((a) => a.nodeType !== undefined).map((a) => a.id),
  ['1', '2', '5']
);
check(
  'SC4（click 行）：id=3 与 id=4 的两个 cTn 不带 nodeType',
  ctnAttrs.filter((a) => a.id === '3' || a.id === '4').map((a) => a.nodeType),
  [undefined, undefined]
);

checkTrue('SC5：duration 渲染成 dur="500"', xml.indexOf('dur="500"') !== -1);
checkTrue('SC2：目标写成 <p:spTgt spid="2"/>（索引 0 + 2）', xml.indexOf('<p:spTgt spid="2"/>') !== -1);

// 默认不写 <p:bldLst>：D3-07 在语料重建后收窄为「默认为空、只有显式 emitBuildList 才写」。
check('SC3：默认不写 <p:bldLst>', xml.indexOf('<p:bldLst>'), -1);
check('SC3：默认不写 <p:bldP>', countMatches(xml, /<p:bldP\b/g), 0);

check('SC3：cTn id 是 1 / 2 / 3..7（模板五个节点）', ctnIds(xml), [1, 2, 3, 4, 5, 6, 7]);
check('SC3：cTn id 无一重复', new Set(ctnIds(xml)).size, ctnIds(xml).length);
check('占位符一个都不残留', xml.indexOf('__'), -1);
check('grpId 每效果只有一个（0）', countMatches(xml, /\bgrpId="/g), 1);
check(
  'fill 极性：带 fill 的 cTn 全部是 hold（4 处）',
  ctnAttrs.filter((a) => a.fill !== undefined).map((a) => a.fill),
  ['hold', 'hold', 'hold', 'hold']
);

// ── SC2：解析不到目标 / 空目标 / 重复 ID / 不支持的类型 ──────────────────

const missing = generate(slide, 'missing-id', { effect: 'entrance_fade', duration: 500 });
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

const blankTarget = generate(slide, '', { effect: 'entrance_fade', duration: 500 });
checkTrue('D3-24：目标 ID 为空字符串时抛错', blankTarget.error !== null);
checkTrue(
  'D3-24：错误消息说明「目标 ID 不能为空字符串」',
  blankTarget.error !== null && blankTarget.error.message.indexOf('目标 ID 不能为空字符串') !== -1,
  blankTarget.error ? blankTarget.error.message : ''
);

const emptyIdSlide = realSlide([makeObject('image', ''), makeObject('text', 'card-b')]);
const emptyId = generate(emptyIdSlide, 'card-b', { effect: 'entrance_fade', duration: 500 });
checkTrue('D3-24：空字符串 ID 的对象不参与匹配（不抛错）', emptyId.error === null, emptyId.error ? emptyId.error.message : '');
checkTrue('D3-24：目标是 card-b（索引 1 + 2 = 3）', emptyId.xml.indexOf('<p:spTgt spid="3"/>') !== -1);
checkTrue('D3-24：空字符串 ID 那个对象的 spid=2 没有出现', emptyId.xml.indexOf('<p:spTgt spid="2"/>') === -1);

const dupSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-a')]);
const duplicated = generate(dupSlide, 'card-a', { effect: 'entrance_fade', duration: 500 });
checkTrue('D3-03：同页重复的自定义 ID 抛错（不取第一个）', duplicated.error !== null);
checkTrue(
  'D3-03：错误消息点名了 card-a 并说明命中 2 个对象',
  duplicated.error !== null &&
    duplicated.error.message.indexOf('card-a') !== -1 &&
    duplicated.error.message.indexOf('2 个对象') !== -1,
  duplicated.error ? duplicated.error.message : ''
);

for (const type of ['table', 'media', 'online', 'tablecell', 'notes']) {
  const typed = generate(realSlide([makeObject(type, 'card-a')]), 'card-a', {
    effect: 'entrance_fade',
    duration: 500,
  });
  checkTrue(
    `D3-03：${type} 类型的目标抛错并点名类型`,
    typed.error !== null && typed.error.message.indexOf(type) !== -1,
    typed.error ? typed.error.message : '没有抛错'
  );
}

// ── TPL-06：未知效果名由注册表抛错、引擎原样上抛 ────────────────────────

const unknown = generate(slide, 'card-a', { effect: 'noSuchEffect', duration: 500 });
checkTrue('TPL-06：未知效果名抛错', unknown.error !== null);
checkTrue(
  'TPL-06：错误前缀是 ERROR: resolveEffect() error:',
  unknown.error !== null && unknown.error.message.indexOf('ERROR: resolveEffect() error:') === 0,
  unknown.error ? unknown.error.message : ''
);
checkTrue(
  'TPL-06：错误消息点名被拒的效果名、并列出 103 个可用效果',
  unknown.error !== null &&
    unknown.error.message.indexOf('noSuchEffect') !== -1 &&
    unknown.error.message.indexOf('共 103 个') !== -1 &&
    unknown.error.message.indexOf('entrance_fade') !== -1 &&
    unknown.error.message.indexOf('exit_fade') !== -1,
  unknown.error ? unknown.error.message : ''
);

// ── D3-16：duration 必填（实例键下仍然必填）─────────────────────────────

const noDuration = generate(slide, 'card-a', { effect: 'entrance_fade' });
checkTrue('D3-16：缺 duration 抛错', noDuration.error !== null);
checkTrue(
  'D3-16：错误消息给出 defaultDuration（500ms）作建议',
  noDuration.error !== null &&
    noDuration.error.message.indexOf('duration 必填') !== -1 &&
    noDuration.error.message.indexOf('500') !== -1,
  noDuration.error ? noDuration.error.message : ''
);

const zeroDuration = generate(slide, 'card-a', { effect: 'entrance_fade', duration: 0 });
checkTrue(
  'D3-16：duration=0 抛错并说明必须是 ≥ 1 的整数',
  zeroDuration.error !== null && zeroDuration.error.message.indexOf('必须是 ≥ 1 的整数毫秒值') !== -1,
  zeroDuration.error ? zeroDuration.error.message : ''
);

// ── D3-14：delay 只落最内层行为 par ───────────────────────────────────────

const delayed = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  delay: 300,
});
checkTrue('D3-14：带 delay 的调用不抛错', delayed.error === null, delayed.error ? delayed.error.message : '');
check(
  'D3-14：四个 <p:cond> 分别是 indefinite / 0 / 300 / 0',
  stCondDelays(delayed.xml),
  ['indefinite', '0', '300', '0']
);

const noDelay = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
});
check(
  'D3-14：不带 delay 时中层与最内层的 cond 都是 0',
  stCondDelays(noDelay.xml),
  ['indefinite', '0', '0', '0']
);

// ── 数组分支：一次收全、按配置顺序拼一棵 `<p:timing>` ─────────────────────

const arraySlide = realSlide([makeObject('text', 'card-a')]);
const arrayResult = generate(arraySlide, 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'exit_fade', duration: 500 },
]);
const arrayXml = arrayResult.xml;

checkTrue('SC1（数组分支）：genXmlAnimation 不抛错', arrayResult.error === null, arrayResult.error ? arrayResult.error.message : '');
checkTrue('SC1（数组分支）：字符串以 <p:timing> 开头', arrayXml.indexOf('<p:timing>') === 0);
const entrPos = arrayXml.indexOf('presetClass="entr"');
const exitPos = arrayXml.indexOf('presetClass="exit"');
check('SC1（数组分支）：entr 段恰好一处', countMatches(arrayXml, /presetClass="entr"/g), 1);
check('SC1（数组分支）：exit 段恰好一处', countMatches(arrayXml, /presetClass="exit"/g), 1);
checkTrue(
  'SC1（数组分支）：顺序按配置原样保留（entr 段在 exit 段之前）',
  entrPos !== -1 && exitPos !== -1 && entrPos < exitPos
);
checkTrue('SC1（数组分支）：两个效果共用目标 spid=2', arrayXml.indexOf('<p:spTgt spid="2"/>') !== -1);
check('SC1（数组分支）：默认不写 <p:bldP>', countMatches(arrayXml, /<p:bldP\b/g), 0);

const badArray = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'noSuchEffect', duration: 500 },
]);
checkTrue('GEN-01：数组里有未知效果名时整次抛错', badArray.error !== null);
checkTrue('GEN-01：抛错时不返回任何 XML', badArray.xml === '');
checkTrue(
  'GEN-01：错误消息点名了被拒的效果名 noSuchEffect',
  badArray.error !== null && badArray.error.message.indexOf('noSuchEffect') !== -1
);

// ── 三步 API：prepareEffects / renderEffectSegments / renderTimingEnvelope ─

checkTrue('03-02：prepareEffects 已导出', typeof engine.prepareEffects === 'function');
checkTrue('03-02：renderEffectSegments 已导出', typeof engine.renderEffectSegments === 'function');
checkTrue('03-02：renderTimingEnvelope 已导出', typeof engine.renderTimingEnvelope === 'function');
check(
  '03-02：引擎不导出 append 式的增量构建器',
  Object.keys(engine).filter((name) => name.toLowerCase().indexOf('append') !== -1),
  []
);

const prepared = engine.prepareEffects(arraySlide, 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'exit_fade', duration: 500 },
]);
check('03-02：prepareEffects 按配置顺序返回两个效果', prepared.length, 2);
check('03-02：prepareEffects 的 index 是 0 / 1', prepared.map((one) => one.index), [0, 1]);
check('03-02：prepareEffects 的 grpId 是 0 / 1', prepared.map((one) => one.grpId), [0, 1]);
check(
  '03-02：prepareEffects 的 presetKeys 是实例键 entrance_fade / exit_fade',
  prepared.map((one) => one.presetKeys),
  [['entrance_fade'], ['exit_fade']]
);
check('03-02：prepareEffects 每效果一个模板', prepared.map((one) => one.templates.length), [1, 1]);

let prepareError = null;
try {
  engine.prepareEffects(realSlide([makeObject('text', 'card-a')]), 'card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'noSuchEffect', duration: 500 },
  ]);
} catch (error) {
  prepareError = error;
}
checkTrue('GEN-01：prepareEffects 在解析阶段就抛错（产出之前）', prepareError !== null);

const segments = engine.renderEffectSegments(prepared);
check('03-02：renderEffectSegments 一个模板一段', segments.length, 2);
const envelopeDefault = engine.renderTimingEnvelope(segments, ['<p:bldP spid="2" grpId="0" animBg="1"/>']);
checkTrue(
  '03-02：renderTimingEnvelope 拼出整段 <p:timing>',
  envelopeDefault.indexOf('<p:timing>') === 0 && envelopeDefault.slice(-'</p:timing>'.length) === '</p:timing>'
);
checkTrue(
  '03-02：renderTimingEnvelope 把片段放进 <p:tnLst>',
  envelopeDefault.indexOf(segments[0]) !== -1 && envelopeDefault.indexOf(segments[1]) !== -1
);
check('03-02：renderTimingEnvelope 默认吞掉 bldPs（不写 <p:bldP>）', countMatches(envelopeDefault, /<p:bldP\b/g), 0);
const envelopeEmit = engine.renderTimingEnvelope(segments, ['<p:bldP spid="2" grpId="0" animBg="1"/>'], true);
checkTrue(
  '03-02：显式 emitBuildList=true 才写 </p:tnLst><p:bldLst>',
  envelopeEmit.indexOf('</p:tnLst><p:bldLst>') !== -1 && countMatches(envelopeEmit, /<p:bldP\b/g) === 1
);

// ── SC3：多效果 id 唯一、连续，计数器每次调用从 3 重新开始 ───────────────

const twoEffects = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'exit_fade', duration: 500 },
]);
const twoIds = ctnIds(twoEffects.xml);
checkTrue('SC3（多效果）：双效果调用不抛错', twoEffects.error === null, twoEffects.error ? twoEffects.error.message : '');
check('SC3（多效果）：cTn id 两两不同', new Set(twoIds).size, twoIds.length);
check('SC3（多效果）：id 是 1..N 连续（效果 id 从 3 起、不跳号）', twoIds, twoIds.map((_, index) => index + 1));

const twoAgain = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'exit_fade', duration: 500 },
]);
check('SC3（多效果）：计数器活在调用内部（第二次调用从 3 重新开始）', ctnIds(twoAgain.xml), twoIds);

// ── 整链缩放：duration 是整条链的跨度，不是单段时长 ─────────────────────

const bounceXml = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_bounce',
  duration: 1000,
}).xml;
const bounceParts = behaviorParts(bounceXml);
checkTrue('缩放：entrance_bounce 由多段组成（≥ 14 个数值 dur 节点）', bounceParts.length >= 14, String(bounceParts.length));
check('缩放：duration=1000 时渲染后整链跨度精确为 1000', chainSpan(bounceXml), 1000);
check(
  '缩放：整链最后一段的结束时刻等于用户 duration（差值被链尾吸收）',
  bounceParts[bounceParts.length - 1].end,
  1000
);
check('缩放：0ms 段落被抬到 1ms（没有 dur="0"）', bounceParts.filter((part) => part.dur === 0).length, 0);
checkTrue(
  '缩放：各段时长之和不等于 duration（证明是跨度缩放，不是按比例均分单段）',
  bounceParts.reduce((sum, part) => sum + part.dur, 0) > 1000
);

const bounceMin = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_bounce',
  duration: 7,
});
checkTrue('D_min：entrance_bounce duration=7（最小可满足）不抛错', bounceMin.error === null, bounceMin.error ? bounceMin.error.message : '');
check('D_min：duration=7 时整链跨度精确为 7', chainSpan(bounceMin.xml), 7);

const bounceTooShort = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_bounce',
  duration: 6,
});
checkTrue('D_min：entrance_bounce duration=6 抛错', bounceTooShort.error !== null);
checkTrue(
  'D_min：错误文案给出 7ms 与链长 2000ms',
  bounceTooShort.error !== null &&
    bounceTooShort.error.message.indexOf('最小可满足时长 7ms') !== -1 &&
    bounceTooShort.error.message.indexOf('链长 2000ms') !== -1,
  bounceTooShort.error ? bounceTooShort.error.message : ''
);

const teeterMin = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'emphasis_teeter',
  duration: 3,
});
checkTrue('D_min：emphasis_teeter duration=3 不抛错', teeterMin.error === null, teeterMin.error ? teeterMin.error.message : '');
check('D_min：emphasis_teeter duration=3 时跨度精确为 3', chainSpan(teeterMin.xml), 3);

const teeterTooShort = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'emphasis_teeter',
  duration: 2,
});
checkTrue(
  'D_min：emphasis_teeter duration=2 抛错并给出 3ms / 链长 700ms',
  teeterTooShort.error !== null &&
    teeterTooShort.error.message.indexOf('最小可满足时长 3ms') !== -1 &&
    teeterTooShort.error.message.indexOf('链长 700ms') !== -1,
  teeterTooShort.error ? teeterTooShort.error.message : ''
);

// ── 零链：entrance_appear 只有一段 1ms 的显隐 set，只接受原生 1ms ────────

const appearNoDuration = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_appear',
});
checkTrue('零链：entrance_appear 缺 duration 抛错', appearNoDuration.error !== null);
checkTrue(
  '零链：缺 duration 的文案是「duration 必填」并建议 1ms',
  appearNoDuration.error !== null &&
    appearNoDuration.error.message.indexOf('duration 必填') !== -1 &&
    appearNoDuration.error.message.indexOf('1ms') !== -1,
  appearNoDuration.error ? appearNoDuration.error.message : ''
);

const appearNative = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_appear',
  duration: 1,
});
checkTrue('零链：duration=1 原生渲染不抛错', appearNative.error === null, appearNative.error ? appearNative.error.message : '');
check('零链：原生渲染只有一段数值 dur 节点', chainParts(appearNative.xml).length, 1);
check('零链：原生渲染跨度精确为 1ms', chainSpan(appearNative.xml), 1);

const appearScaled = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_appear',
  duration: 500,
});
checkTrue(
  '零链：duration=500 抛错并说明「只接受原生 1ms」',
  appearScaled.error !== null && appearScaled.error.message.indexOf('只接受原生 1ms') !== -1,
  appearScaled.error ? appearScaled.error.message : ''
);

const appearZero = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_appear',
  duration: 0,
});
checkTrue(
  '零链：duration=0 先撞整数校验（≥ 1）',
  appearZero.error !== null && appearZero.error.message.indexOf('必须是 ≥ 1 的整数毫秒值') !== -1,
  appearZero.error ? appearZero.error.message : ''
);

// ── 隐藏时刻：exit_fade 的 set 延时 = max(0, 链长 - 1)（相对效果起点） ──────

const exitBaseline = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'exit_fade',
  duration: 500,
});
checkTrue('隐藏时刻：exit_fade 500ms 不抛错', exitBaseline.error === null, exitBaseline.error ? exitBaseline.error.message : '');
check('隐藏时刻：delay=0 / 链长=500 → set 在 499ms', hiddenSetDelay(exitBaseline.xml), 499);
check('隐藏时刻：exit_fade 的链跨度是 500', chainSpan(exitBaseline.xml), 500);
check('隐藏时刻：499 基准下没有旧的字面量 699', exitBaseline.xml.indexOf('delay="699"'), -1);

const exitLate = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'exit_fade',
  duration: 2000,
  delay: 1000,
});
checkTrue('隐藏时刻：exit_fade 2000ms + delay 1000 不抛错', exitLate.error === null, exitLate.error ? exitLate.error.message : '');
check('隐藏时刻：delay=1000 / 链长=2000 → set 仍是 1999ms（相对值与 delay 无关）', hiddenSetDelay(exitLate.xml), 1999);
check('隐藏时刻：2000ms 的链跨度精确为 2000', chainSpan(exitLate.xml), 2000);

// 绝对隐藏时刻 = 效果 cTn 自己的起点延时 + 隐藏 set 的相对延时（D3-30 口径）。
check('隐藏时刻：delay=1000 / 链长=2000 → 效果 cTn 起点是 1000ms', effectCtnDelay(exitLate.xml), 1000);
check(
  '隐藏时刻（绝对）：效果起点 1000 + set 相对 1999 ⇒ 绝对隐藏时刻 2999ms',
  effectCtnDelay(exitLate.xml) + hiddenSetDelay(exitLate.xml),
  2999
);
check(
  '隐藏时刻（绝对）：delay=0 / 链长=500 → 绝对隐藏时刻 499ms',
  effectCtnDelay(exitBaseline.xml) + hiddenSetDelay(exitBaseline.xml),
  499
);

const entranceVisibility = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
});
check('隐藏时刻：入场模板没有 val="hidden" 的显隐 set', entranceVisibility.xml.indexOf('val="hidden"'), -1);
checkTrue(
  '隐藏时刻：入场模板的显隐 set 是 val="visible"',
  entranceVisibility.xml.indexOf('<p:strVal val="visible"/>') !== -1
);

// ── fill：默认保留模板自带值；显式 hold/remove 只改行为节点 ──────────────

check('fill：deriveFillForEffect 未显式给值时返回 undefined（保留模板）', engine.deriveFillForEffect('entrance', undefined), undefined);
check('fill：deriveFillForEffect 透传显式 remove', engine.deriveFillForEffect('entrance', 'remove'), 'remove');
check('fill：deriveFillForEffect 透传显式 hold', engine.deriveFillForEffect('exit', 'hold'), 'hold');

const oneSegment = engine.renderEffectSegments(prepared)[0];
check(
  'fill：rewriteInnerFill(fill=undefined) 逐字符原样返回',
  engine.rewriteInnerFill(oneSegment, undefined) === oneSegment,
  true
);
const removedSegment = engine.rewriteInnerFill(oneSegment, 'remove');
checkTrue(
  'fill：rewriteInnerFill(fill=remove) 只改带 presetID 的行为 cTn',
  /<p:cTn[^>]*presetID=[^>]*fill="remove"/.test(removedSegment),
  brief(removedSegment.slice(0, MAX_LOGGED))
);
checkTrue(
  'fill：子 <p:set> 上的 fill="hold" 不被连带改动',
  removedSegment.indexOf('<p:set>') === -1 || /<p:set>[\s\S]*<p:cTn[^>]*fill="hold"/.test(removedSegment),
  brief(removedSegment.slice(0, MAX_LOGGED))
);

// ── easing：只收数值型 accel / decel，CSS 字符串被拒 ─────────────────────

const eased = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  easing: { accel: 5000, decel: 25000 },
});
checkTrue('easing：数值型 accel/decel 不抛错', eased.error === null, eased.error ? eased.error.message : '');
checkTrue(
  'easing：accel="5000" / decel="25000" 落在行为 cTn 上',
  eased.xml.indexOf('accel="5000"') !== -1 && eased.xml.indexOf('decel="25000"') !== -1
);

const cssEasing = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  easing: 'ease-in',
});
checkTrue('easing：CSS 字符串被拒', cssEasing.error !== null);
checkTrue(
  'easing：拒绝文案说明只接受数值型 accel / decel（千分比 0–100000）',
  cssEasing.error !== null &&
    cssEasing.error.message.indexOf('只接受数值型 accel / decel') !== -1 &&
    cssEasing.error.message.indexOf('0–100000') !== -1,
  cssEasing.error ? cssEasing.error.message : ''
);

const outOfRangeEasing = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  easing: { accel: 100001 },
});
checkTrue(
  'easing：越界的 accel 被拒',
  outOfRangeEasing.error !== null && outOfRangeEasing.error.message.indexOf('100001') !== -1,
  outOfRangeEasing.error ? outOfRangeEasing.error.message : ''
);

// ── 参数面关闭（D3-38）：任何 params 键都拒绝；空 {} 零影响 ──────────────

const paramsRejected = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  params: { direction: 'left' },
});
checkTrue('D3-38：params 带任何键都抛错', paramsRejected.error !== null);
checkTrue(
  'D3-38：拒绝文案说明参数面已折进实例键名',
  paramsRejected.error !== null &&
    paramsRejected.error.message.indexOf('不接受参数') !== -1 &&
    paramsRejected.error.message.indexOf('direction') !== -1 &&
    paramsRejected.error.message.indexOf('实例键名') !== -1,
  paramsRejected.error ? paramsRejected.error.message : ''
);

const emptyParams = generate(realSlide([makeObject('text', 'card-a')]), 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
  params: {},
});
checkTrue('D3-38：空 params={} 不抛错（零影响）', emptyParams.error === null, emptyParams.error ? emptyParams.error.message : '');
check('D3-38：空 params={} 与不传 params 的 XML 逐字符相同', emptyParams.xml === xml, true);

// ── 04-01：单效果 API 与页面入口逐项等价 ─────────────────────────────────

const equivalenceHost = makeSlide([makeObject('text', 'card-a')]);
const singleXml = engine.buildAnimationTiming(equivalenceHost, 'card-a', {
  effect: 'entrance_fade',
  duration: 500,
}).xml;
const pageXml = engine.buildPageAnimationTiming(equivalenceHost, [
  { elId: 'card-a', config: { effect: 'entrance_fade', duration: 500 } },
]).xml;
check('04-01：buildAnimationTiming 与 buildPageAnimationTiming 逐字符相等', singleXml === pageXml, true);

const singlePrepared = engine.prepareEffects(equivalenceHost, 'card-a', [
  { effect: 'entrance_fade', duration: 500 },
  { effect: 'exit_fade', duration: 500 },
]);
const pagePrepared = engine.preparePageEffects(equivalenceHost, [
  { elId: 'card-a', config: { effect: 'entrance_fade', duration: 500 } },
  { elId: 'card-a', config: { effect: 'exit_fade', duration: 500 } },
]);
check('04-01：prepareEffects 与 preparePageEffects 结构相等', JSON.stringify(singlePrepared) === JSON.stringify(pagePrepared), true);

const pageHost = makeSlide([
  makeObject('text', 'card-a'),
  makeObject('text', 'card-b'),
  makeObject('text', 'card-c'),
]);
const pageResult = engine.buildPageAnimationTiming(pageHost, [
  { elId: 'card-a', config: { effect: 'entrance_fade', duration: 500 } },
  { elId: 'card-b', config: { effect: 'exit_fade', duration: 500, trigger: 'click' } },
  { elId: 'card-c', config: { effect: 'entrance_fade', duration: 500, trigger: 'meantime' } },
]);
check('04-01：整页只有一个 <p:timing>', countMatches(pageResult.xml, /<p:timing>/g), 1);
check('04-01：整页默认不写 <p:bldP>', countMatches(pageResult.xml, /<p:bldP\b/g), 0);
check(
  '04-01：nodeType 是 clickEffect / clickEffect / withEffect',
  attrsOf(pageResult.xml, /<p:cTn\b[^>]*\bnodeType="(?:clickEffect|withEffect)"/g).map((a) => a.nodeType),
  ['clickEffect', 'clickEffect', 'withEffect']
);
const pageSpids = attrsOf(pageResult.xml, /<p:spTgt\b[^>]*>/g).map((a) => a.spid);
checkTrue(
  '04-01：三个目标 spid 2 / 3 / 4 都出现',
  pageSpids.indexOf('2') !== -1 && pageSpids.indexOf('3') !== -1 && pageSpids.indexOf('4') !== -1
);
const pageIds = ctnIds(pageResult.xml);
check('04-01：整页 cTn id 连续且唯一', pageIds, pageIds.map((_, index) => index + 1));

// ── D3-33 / D3-34：emitBuildList 活路径 —— bldP 与页内 grpId 双向覆盖 ─────
//
// GAP-A：此前只有手写的 renderTimingEnvelope(['<p:bldP …/>'], true) 覆盖了外壳，
// buildPageAnimationTiming 的第 4 个参数（emitBuildList）没有活调用方。这一段
// 让三个效果（click / meantime / auto）落在两个目标上，从产物 XML 独立推导
// grpId 与 spid，再对 bldLst 做双向覆盖断言：漏一条或多一条都必须判红。

const bldHost = makeSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
const bldEntries = [
  { elId: 'card-a', config: { effect: 'entrance_fade', duration: 500, trigger: 'click' } },
  { elId: 'card-a', config: { effect: 'exit_fade', duration: 500, trigger: 'meantime' } },
  { elId: 'card-b', config: { effect: 'entrance_fade', duration: 500, trigger: 'auto' } },
];
const bldEmit = engine.buildPageAnimationTiming(bldHost, bldEntries, 'addAnimation', true).xml;
const bldDefault = engine.buildPageAnimationTiming(bldHost, bldEntries, 'addAnimation').xml;

check('D3-33：默认（不传 emitBuildList）仍不写 <p:bldLst>', bldDefault.indexOf('<p:bldLst>'), -1);
check('D3-33：默认（不传 emitBuildList）仍不写 <p:bldP>', countMatches(bldDefault, /<p:bldP\b/g), 0);
check('D3-34：emitBuildList=true 时 <p:bldLst> 恰好 1 个', countMatches(bldEmit, /<p:bldLst>/g), 1);

// 独立推导页内 grpId：带 presetID 的行为 cTn，按文档顺序（不读实现内部状态）。
const bldBehaviorAttrs = attrsOf(bldEmit, /<p:cTn\b[^>]*>/g).filter(
  (attrs) => attrs.presetID !== undefined && attrs.grpId !== undefined
);
const bldBehaviorGrpIds = bldBehaviorAttrs.map((attrs) => attrs.grpId);
const bldAttrs = attrsOf(bldEmit, /<p:bldP\b[^>]*>/g);

check('D3-34：三个效果 ⇒ 页内 3 个行为 grpId（0 / 1 / 2）', bldBehaviorGrpIds, ['0', '1', '2']);
check('D3-34：三个效果 ⇒ 恰好 3 条 <p:bldP>', bldAttrs.length, 3);
check('D3-34：3 条 bldP 的 grpId 互不相同', new Set(bldAttrs.map((attrs) => attrs.grpId)).size, 3);
check(
  'D3-34：每个页内 grpId 都有一条 bldP（页内 → bldLst）',
  bldBehaviorGrpIds.filter((grpId) => !bldAttrs.some((attrs) => attrs.grpId === grpId)),
  []
);
check(
  'D3-34：每条 bldP 的 grpId 都在页内（bldLst → 页内）',
  bldAttrs.map((attrs) => attrs.grpId).filter((grpId) => bldBehaviorGrpIds.indexOf(grpId) === -1),
  []
);
check(
  'D3-34：bldP grpId 集合与页内 grpId 集合排序后完全相同',
  bldAttrs.map((attrs) => attrs.grpId).slice().sort(),
  bldBehaviorGrpIds.slice().sort()
);

// spid 对应：每个行为 cTn 到下一段行为 cTn 之间的第一个 <p:spTgt> 就是该效果的目标。
// bldP 的 spid 必须等于它所属效果的 spTgt spid（card-a 两个效果 → 2，card-b → 3）。
const bldBehaviorTags = [];
const bldTagRe = /<p:cTn\b[^>]*>/g;
let bldTag = bldTagRe.exec(bldEmit);
while (bldTag !== null) {
  if (/\bpresetID="/.test(bldTag[0]) && /\bgrpId="/.test(bldTag[0])) {
    bldBehaviorTags.push({ tag: bldTag[0], start: bldTag.index, end: bldTagRe.lastIndex });
  }
  bldTag = bldTagRe.exec(bldEmit);
}
const spidByGrpId = {};
for (let index = 0; index < bldBehaviorTags.length; index++) {
  const stop = index + 1 < bldBehaviorTags.length ? bldBehaviorTags[index + 1].start : bldEmit.length;
  const region = bldEmit.slice(bldBehaviorTags[index].end, stop);
  const grpIdMatch = /\bgrpId="([^"]*)"/.exec(bldBehaviorTags[index].tag);
  const spidMatch = /<p:spTgt\b[^>]*\bspid="([^"]*)"/.exec(region);
  spidByGrpId[grpIdMatch[1]] = spidMatch ? spidMatch[1] : null;
}
check(
  'D3-34：每个效果都能从自己的片段里读出 spTgt spid（2 / 2 / 3）',
  ['0', '1', '2'].map((grpId) => spidByGrpId[grpId]),
  ['2', '2', '3']
);
check(
  'D3-34：每条 bldP 的 spid == 该效果 <p:spTgt> 的 spid',
  bldAttrs.filter((attrs) => spidByGrpId[attrs.grpId] !== attrs.spid),
  []
);

// ── 公开类型双写：两份 AnimationTemplate 逐字一致且带语料字段 ────────────

const repoRoot = path.resolve(__dirname, '..');
const coreSource = fs.readFileSync(path.join(repoRoot, 'src', 'core-interfaces.ts'), 'utf8');
const typesSource = fs.readFileSync(path.join(repoRoot, 'types', 'index.d.ts'), 'utf8');
const coreBlock = extractInterfaceBlock(coreSource, 'AnimationTemplate');
const typesBlock = extractInterfaceBlock(typesSource, 'AnimationTemplate');
checkTrue('GEN-03：两份公开类型里都能找到 AnimationTemplate', coreBlock.length > 0 && typesBlock.length > 0);
check('GEN-03：core-interfaces.ts 与 types/index.d.ts 的 AnimationTemplate 逐字一致', coreBlock === typesBlock, true);
const coreMembers = interfaceMemberLines(coreSource, 'AnimationTemplate').join('\n');
checkTrue(
  'GEN-03：AnimationTemplate 含 chainLength / segments / hiddenDelay',
  coreMembers.indexOf('chainLength') !== -1 &&
    coreMembers.indexOf('segments') !== -1 &&
    coreMembers.indexOf('hiddenDelay') !== -1
);
checkTrue(
  "GEN-03：AnimationTemplate.source 含 'corpus'",
  coreMembers.indexOf("'corpus'") !== -1,
  brief(coreMembers)
);

// ── 汇总 ──────────────────────────────────────────────────────────────────

console.log(`\n${checks - failures}/${checks} checks passed, ${failures} failed`);
process.exit(failures === 0 ? 0 : 1);
