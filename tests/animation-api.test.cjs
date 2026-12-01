/**
 * tests/animation-api.test.cjs —— Phase 4「公开动画 API 与写盘注入」的断言入口。
 *
 * 覆盖 04-02 计划里的九条 truth：
 *   - `slide.addAnimation(elId, config)` 的形状与链式返回（D-01）；
 *   - 调用即校验，错误前缀 `ERROR: addAnimation() error: …`（D-05）；
 *   - elId → spid 的解析**推迟到写盘**（D-05 / D-06）；
 *   - 收集区按调用顺序累积（`_animationEntries`，D-03 / D-09）；
 *   - D-02：配置数组里每条配置可以带自己的 `elId`；
 *   - `genXmlAnimation` 降级为「加入收集区 + 返回当前整页 timing」（D-04）；
 *   - 写盘时注入**一棵** `<p:timing>`（SC1）；
 *   - 没有动画配置时一个字节都不拼（SC5 黄金样本）。
 *
 * 用 `tests/load-animation-module.cjs` 的 `loadTsModule` 在进程内加载源码：
 * 不依赖构建产物、不依赖打包产物、不依赖任何外部样本文件。
 *
 * Run with: `node tests/animation-api.test.cjs`
 */

'use strict';

const fs = require('fs');
const path = require('path');
const { loadTsModule } = require('./load-animation-module.cjs');

const REPO_ROOT = path.join(__dirname, '..');

// ── 断言工具层 ────────────────────────────────────────────────────────────

let failures = 0;
let checks = 0;

/**
 * 把取值压成单行可打印文本。
 *
 * @param {any} value 取值
 * @returns {string} 单行文本
 */
function brief(value) {
  let text;
  try {
    text = JSON.stringify(value);
  } catch (error) {
    text = String(value);
  }
  if (typeof text !== 'string') return String(text);
  return text.length > 160 ? `${text.slice(0, 160)}…(${text.length} chars)` : text;
}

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

// ── 模块装载 ──────────────────────────────────────────────────────────────

/** `src/slide.ts` 加载失败时留 null，测试里据此软失败而不是整文件崩掉。 */
let slideModule = null;
try {
  slideModule = loadTsModule('src/slide.ts');
} catch (error) {
  slideModule = null;
  console.log(`NOTE  src/slide.ts 加载失败：${error && error.message}`);
}

/** `src/pptxgen.ts` 与 `src/gen-xml.ts` 装载失败时留 null，测试里据此软失败。 */
let pptxModule = null;
let genXmlModule = null;
try {
  pptxModule = loadTsModule('src/pptxgen.ts');
  genXmlModule = loadTsModule('src/gen-xml.ts');
} catch (error) {
  console.log(`NOTE  写盘期模块装载失败：${error && error.message}`);
}

/** PptxGenJS 主类（写盘用）。 */
const PptxGenJS = pptxModule && pptxModule.default;

/** 解包 .pptx 用（devDependency，仓库里已有）。 */
const JSZip = require('jszip');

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

/**
 * 造一个占位对象（只需要 `_type` 与自定义 ID）。
 *
 * @param {string} type 对象类型
 * @param {string} id 自定义 ID
 * @returns {Object} 占位对象
 */
function makeObject(type, id) {
  return { _type: type, options: { id } };
}

/**
 * 调用一个函数，把异常收成 `{ error }` 便于断言。
 *
 * @param {Function} fn 待调用函数
 * @returns {{error: Error|null}} 异常（没有异常时为 null）
 */
function capture(fn) {
  try {
    fn();
    return { error: null };
  } catch (error) {
    return { error };
  }
}

/**
 * 取错误的完整文案。
 *
 * @param {Error|null} error 异常
 * @returns {string} 错误文案（没有异常时是空串）
 */
function messageOf(error) {
  return error ? String(error.message) : '';
}

/**
 * 数一段 timing 里有几个效果（每个效果一个带 presetID= 的行为 cTn）。
 *
 * 语料重建后默认不写 <p:bldLst>，效果计数改看 presetID=。
 *
 * @param {string} xml XML
 * @returns {number} 效果数
 */
function effectCount(xml) {
  return (String(xml).match(/\bpresetID="/g) || []).length;
}

// ── 组 1：公开 API 的形状 ─────────────────────────────────────────────────

const SlideClass = slideModule && slideModule.default;

checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slideModule));
checkTrue(
  'Slide.prototype.addAnimation 是函数',
  Boolean(SlideClass && typeof SlideClass.prototype.addAnimation === 'function')
);

if (SlideClass) {
  const shapeSlide = realSlide([makeObject('text', 'card-a')]);
  const returned = shapeSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500 });
  checkTrue('addAnimation 返回自身（可链式调用）', returned === shapeSlide);
  checkTrue(
    'addAnimation 可以链式接下一个公开方法',
    shapeSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500 }).addText('hi') === shapeSlide
  );
}

// ── 组 2：调用即校验（truth 2 / D-05） ────────────────────────────────────

if (SlideClass) {
  const vSlide = realSlide([makeObject('text', 'card-a')]);

  const missingDuration = capture(() => vSlide.addAnimation('card-a', { effect: 'entrance_fade' }));
  checkTrue('缺 duration 时抛错', missingDuration.error !== null);
  checkTrue(
    '缺 duration 时前缀是 addAnimation()',
    messageOf(missingDuration.error).indexOf('ERROR: addAnimation() error: ') === 0,
    messageOf(missingDuration.error)
  );
  checkTrue(
    '缺 duration 时沿用引擎的原因文案',
    messageOf(missingDuration.error).indexOf('duration 必填') !== -1,
    messageOf(missingDuration.error)
  );

  const badDuration = capture(() => vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 0 }));
  checkTrue(
    'duration 不是 ≥ 1 的整数毫秒时抛错',
    messageOf(badDuration.error).indexOf('duration 必须是 ≥ 1 的整数毫秒值') !== -1,
    messageOf(badDuration.error)
  );

  const badDelay = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, delay: -1 })
  );
  checkTrue(
    'delay 不是 ≥ 0 的整数毫秒时抛错',
    messageOf(badDelay.error).indexOf('delay 必须是 ≥ 0 的整数毫秒值') !== -1,
    messageOf(badDelay.error)
  );

  // 上界（REVIEW WR-12）：dur / delay 是 p:ST_TLTime（xsd:unsignedInt，4294967295）。
  // 超界的值写进 slideN.xml 会产出 schema 非法的文件（PowerPoint 可能进「修复」流程）。
  const hugeDuration = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 4294967296 })
  );
  checkTrue(
    'duration 超过 32 位上界时抛错',
    messageOf(hugeDuration.error).indexOf('p:ST_TLTime 上界') !== -1,
    messageOf(hugeDuration.error)
  );

  const exponentDuration = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 1e21 })
  );
  checkTrue(
    'duration 是指数形式的大数时抛错（不写进 XML）',
    messageOf(exponentDuration.error).indexOf('p:ST_TLTime 上界') !== -1,
    messageOf(exponentDuration.error)
  );

  const hugeDelay = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, delay: 4294967296 })
  );
  checkTrue(
    'delay 超过 32 位上界时抛错',
    messageOf(hugeDelay.error).indexOf('p:ST_TLTime 上界') !== -1,
    messageOf(hugeDelay.error)
  );

  const badEasing = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, easing: 'nope' })
  );
  checkTrue(
    'easing 非法时抛错',
    messageOf(badEasing.error).indexOf('easing 只接受数值型 accel / decel') !== -1,
    messageOf(badEasing.error)
  );

  const badTrigger = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, trigger: 'nope' })
  );
  checkTrue(
    'trigger 非法时抛错',
    messageOf(badTrigger.error).indexOf('trigger 只能是 click / meantime / auto') !== -1,
    messageOf(badTrigger.error)
  );

  const badFill = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, fill: 'nope' })
  );
  checkTrue(
    'fill 非法时抛错（引擎不管 fill，入口自己管）',
    messageOf(badFill.error).indexOf('ERROR: addAnimation() error: ') === 0 &&
      messageOf(badFill.error).indexOf('fill 只接受 hold、remove') !== -1,
    messageOf(badFill.error)
  );

  const emptyArray = capture(() => vSlide.addAnimation('card-a', []));
  checkTrue(
    '配置数组为空时抛错',
    messageOf(emptyArray.error).indexOf('动画配置为空（至少要给一个效果）。') !== -1,
    messageOf(emptyArray.error)
  );

  const badItem = capture(() => vSlide.addAnimation('card-a', ['nope']));
  checkTrue(
    '配置数组里有非对象项时抛错',
    messageOf(badItem.error).indexOf('动画配置数组第 1 项不是对象。') !== -1,
    messageOf(badItem.error)
  );

  const badConfig = capture(() => vSlide.addAnimation('card-a', 'nope'));
  checkTrue(
    '配置不是对象时抛错',
    messageOf(badConfig.error).indexOf('动画配置必须是对象或对象数组。') !== -1,
    messageOf(badConfig.error)
  );

  const unknownEffect = capture(() => vSlide.addAnimation('card-a', { effect: 'noSuchEffect', duration: 500 }));
  checkTrue('未知效果名时抛错', unknownEffect.error !== null);
  checkTrue(
    '未知效果名时注册表的错误原样上抛（Phase 3 的 D3-04 口径）',
    messageOf(unknownEffect.error).indexOf('ERROR: resolveEffect() error: ') === 0,
    messageOf(unknownEffect.error)
  );

  // D-19 路线 A：type 不读不验不透传 —— 跨家族的 type 在调用期不再抛错。
  // 用独立的 slide：vSlide 的收集区必须保持为空（下面的断言要它仍是 0）。
  const typeSlide = realSlide([makeObject('text', 'card-a')]);
  const ignoredType = capture(() =>
    typeSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, type: 'out' })
  );
  checkTrue(
    'type 与效果家族不符时不再抛错（D-19 路线 A）',
    ignoredType.error === null,
    messageOf(ignoredType.error)
  );
  check('跨家族 type 的配置照样进了收集区', typeSlide._animationEntries.length, 1);

  const badElIdType = capture(() => vSlide.addAnimation(42, { effect: 'entrance_fade', duration: 500 }));
  checkTrue(
    '目标 ID 不是字符串时抛错',
    messageOf(badElIdType.error).indexOf('目标 ID 必须是字符串，收到 number。') !== -1,
    messageOf(badElIdType.error)
  );

  const badElIdEmpty = capture(() => vSlide.addAnimation('', { effect: 'entrance_fade', duration: 500 }));
  checkTrue(
    '目标 ID 是空串时抛错',
    messageOf(badElIdEmpty.error).indexOf('目标 ID 不能为空字符串。') !== -1,
    messageOf(badElIdEmpty.error)
  );

  check('校验失败不会往收集区里塞东西', vSlide._animationEntries.length, 0);
}

// ── 组 3：调用时**不**解析 elId → spid（truth 2 / D-05） ──────────────────

if (SlideClass) {
  const dSlide = realSlide([makeObject('text', 'card-a')]);
  const deferred = capture(() => dSlide.addAnimation('not-on-this-page', { effect: 'entrance_fade', duration: 500 }));
  checkTrue(
    '调用时不做 elId → spid 解析（目标对象还不存在也不报错）',
    deferred.error === null,
    messageOf(deferred.error)
  );
  check('这条配置已经进了收集区', dSlide._animationEntries.length, 1);
}

// ── 组 4：收集区按调用顺序累积（truth 3 / D-03 / D-09） ───────────────────

if (SlideClass) {
  const cSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  cSlide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500 });
  cSlide.addAnimation('card-b', { effect: 'exit_wipe_left', duration: 600 });
  check('两次调用后收集区有两条', cSlide._animationEntries.length, 2);
  check('收集区按调用顺序（第 1 条）', cSlide._animationEntries[0].elId, 'card-a');
  check('收集区按调用顺序（第 2 条）', cSlide._animationEntries[1].elId, 'card-b');
  check('收集区保留配置本身', cSlide._animationEntries[0].config.effect, 'entrance_fade');
}

// ── 组 5：D-02 —— 配置数组里每条配置可以带自己的 elId ────────────────────

if (SlideClass) {
  const d2Slide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  d2Slide.addAnimation('card-a', [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'exit_wipe_left', duration: 600, elId: 'card-b' },
  ]);
  check('数组配置拆成两条收集区条目', d2Slide._animationEntries.length, 2);
  check('没写 elId 的配置跟组里的 elId', d2Slide._animationEntries[0].elId, 'card-a');
  check('写了自己 elId 的配置用自己的 elId', d2Slide._animationEntries[1].elId, 'card-b');

  const d3Slide = realSlide([makeObject('text', 'card-a')]);
  d3Slide.addAnimation('card-a', [{ effect: 'entrance_fade', duration: 500 }, { effect: 'exit_wipe_left', duration: 600 }]);
  check('整组都没有 elId 时共享组里的 elId', d3Slide._animationEntries.map((e) => e.elId), ['card-a', 'card-a']);
}

// ── 组 5b：上游 animations[] 整段原样传入（GEN-03 / D-02 / D-22）────────────

// 上游（仓外 pptist-react 面板）给的是六字段全带的对象：id、elId、effect、type、
// duration、trigger。这里逐字照搬，既不剥字段也不改写 effect —— 否则测的就是库内
// 契约的自言自语，而不是「上游数组可用」。
const UPSTREAM_ANIMATIONS = [
  {
    id: 'upstream-anim-1',
    elId: 'card-a',
    effect: 'entrance_fade',
    type: 'in',
    duration: 500,
    trigger: 'click',
  },
  {
    id: 'upstream-anim-2',
    elId: 'card-b',
    // 上游把 8 条陀螺旋放进入场面板：type 是 'in'，库内族却是 attention（emph）。
    effect: 'entrance_spin_full_cw',
    type: 'in',
    duration: 700,
    trigger: 'click',
  },
];

if (SlideClass) {
  const upSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  const upstreamFeed = capture(() => upSlide.addAnimation('card-a', UPSTREAM_ANIMATIONS));
  checkTrue(
    "上游 animations[] 六字段整段喂进 addAnimation 不抛错（含 type: 'in' 的陀螺旋）",
    upstreamFeed.error === null,
    messageOf(upstreamFeed.error)
  );
  check('上游 animations[] 收集区条数等于数组长度', upSlide._animationEntries.length, 2);
  check(
    '上游 animations[] 每条用自己的 elId（不是第一个参数）',
    upSlide._animationEntries.map((entry) => entry.elId),
    ['card-a', 'card-b']
  );
  check(
    '上游 animations[] 的 effect 原样保留（零映射，D-18）',
    upSlide._animationEntries.map((entry) => entry.config.effect),
    ['entrance_fade', 'entrance_spin_full_cw']
  );
}

// ── 组 6：genXmlAnimation 降级（D-04） ────────────────────────────────────

if (SlideClass) {
  const gSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  const firstXml = gSlide.genXmlAnimation('card-a', { effect: 'entrance_fade', duration: 500 });
  checkTrue('genXmlAnimation 返回的仍是整段 <p:timing>', firstXml.indexOf('<p:timing>') === 0);
  checkTrue('genXmlAnimation 的返回以 </p:timing> 结尾', firstXml.slice(-'</p:timing>'.length) === '</p:timing>');
  check('genXmlAnimation 把配置写进了收集区', gSlide._animationEntries.length, 1);

  const secondXml = gSlide.genXmlAnimation('card-b', { effect: 'exit_wipe_left', duration: 600 });
  check('第二次调用后收集区有两条', gSlide._animationEntries.length, 2);
  checkTrue(
    '第二次返回的是合并后的整页 timing（两条效果都在里面）',
    effectCount(secondXml) === 2,
    `效果数 ${effectCount(secondXml)}`
  );

  const sameId = gSlide.genXmlAnimation('card-a', { effect: 'entrance_fade', duration: 700 });
  check('同一个 elId 重复调用时覆盖旧条目（不重复累加）', gSlide._animationEntries.length, 2);
  checkTrue(
    '覆盖后仍然只有两条效果',
    effectCount(sameId) === 2,
    `效果数 ${effectCount(sameId)}`
  );

  const missing = capture(() => gSlide.genXmlAnimation('nope', { effect: 'entrance_fade', duration: 500 }));
  checkTrue(
    '目标 ID 找不到时抛错（原因文案与 Phase 3 一致）',
    messageOf(missing.error).indexOf('ERROR: genXmlAnimation() error: 页面上找不到自定义 ID "nope" 对应的对象。') === 0,
    messageOf(missing.error)
  );
  check('抛错时收集区保持原样', gSlide._animationEntries.length, 2);
}

// ── 组 6b：REVIEW WR-01 / WR-02 回归 ─────────────────────────────────────

if (SlideClass) {
  // WR-01：genXmlAnimation 每次都渲染**整页**。语料重建后参数面关闭、
  // 模板全部有行为节点，运行期不再产生警告 —— 重复调用仍必须保持空数组，
  // 不能因为整页重渲染把同一条警告反复堆进去。
  const wSlide = realSlide([
    makeObject('text', 'card-a'),
    makeObject('text', 'card-b'),
    makeObject('text', 'card-c'),
  ]);
  const plain = { effect: 'entrance_fade', duration: 500 };
  wSlide.genXmlAnimation('card-a', plain);
  const afterOne = wSlide.getAnimationWarnings().length;
  wSlide.genXmlAnimation('card-b', plain);
  wSlide.genXmlAnimation('card-c', plain);
  const afterThree = wSlide.getAnimationWarnings().length;
  check('WR-01：一次调用后没有警告', afterOne, 0);
  check('WR-01：三次调用后仍然没有警告（不按调用次数累积）', afterThree, 0);
  check('WR-01：警告列表是空数组', wSlide.getAnimationWarnings(), []);

  // WR-02：配置数组里每条都可以带自己的 elId（D-02）。覆盖必须按
  // **替换集**去匹配，否则只认外层 elId，被覆盖目标的旧条目会活下来，
  // 每次重复调用都追加一份。
  const rSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  const argList = [
    { effect: 'entrance_fade', duration: 500 },
    { effect: 'entrance_fade', duration: 500, elId: 'card-b' },
  ];
  rSlide.genXmlAnimation('card-a', argList);
  rSlide.genXmlAnimation('card-a', argList);
  rSlide.genXmlAnimation('card-a', argList);
  check(
    'WR-02：配置自带 elId 时重复调用不追加重复条目',
    rSlide._animationEntries.length,
    2
  );
  check(
    'WR-02：替换后目标集合正确',
    rSlide._animationEntries.map((e) => e.elId),
    ['card-a', 'card-b']
  );
  const rXml = rSlide.genXmlAnimation('card-a', argList);
  check(
    'WR-02：写盘 timing 里每个目标只有一条效果（没被重复堆叠）',
    effectCount(rXml),
    2
  );
}

// ── 组 6c：REVIEW WR-03 回归 ─────────────────────────────────────────────

if (SlideClass) {
  // addAnimation 允许目标 ID 还没上页面（D-05：elId → spid 推迟到写盘）。
  // 旧入口 genXmlAnimation 若拿**整页**去解析，就会被这条延迟条目牵连：
  // 调用方问的是 card-x，报错却说 "later" 找不到。
  const d3Slide = realSlide([makeObject('text', 'card-x')]);
  d3Slide.addAnimation('later-not-yet', { effect: 'entrance_fade', duration: 500 });
  let d3Xml = '';
  let d3Err = null;
  try {
    d3Xml = d3Slide.genXmlAnimation('card-x', { effect: 'entrance_fade', duration: 500 });
  } catch (error) {
    d3Err = error;
  }
  checkTrue(
    'WR-03：延迟解析的目标不会让无关的 genXmlAnimation 调用抛错',
    d3Err === null && d3Xml.indexOf('<p:timing>') === 0,
    d3Err ? messageOf(d3Err) : d3Xml.slice(0, 120)
  );
  checkTrue(
    'WR-03：返回的整页 timing 里两条效果都在',
    effectCount(d3Xml) === 2,
    `效果数 ${effectCount(d3Xml)}`
  );

  // Phase 3 的既有契约不能松：**本调用自己的**目标仍要即时解析并报错。
  const ownMissing = capture(() =>
    d3Slide.genXmlAnimation('nope', { effect: 'entrance_fade', duration: 500 })
  );
  checkTrue(
    'WR-03：本调用自己的目标仍按 Phase 3 口径即时报错',
    messageOf(ownMissing.error).indexOf(
      'ERROR: genXmlAnimation() error: 页面上找不到自定义 ID "nope" 对应的对象。'
    ) === 0,
    messageOf(ownMissing.error)
  );

  // IN-01：两个公开入口必须遵守同一条 fill 契约。
  const fillSlide = realSlide([makeObject('text', 'card-x')]);
  const fillBad = capture(() =>
    fillSlide.genXmlAnimation('card-x', { effect: 'entrance_fade', duration: 500, fill: 'bogus' })
  );
  checkTrue(
    'IN-01：genXmlAnimation 与 addAnimation 一样拒绝非法 fill',
    fillBad.error !== null &&
      messageOf(fillBad.error).indexOf(
        'ERROR: genXmlAnimation() error: fill 只接受 hold、remove，收到 bogus。'
      ) === 0,
    fillBad.error ? messageOf(fillBad.error) : '被静默接受了'
  );
  check(
    'IN-01：拒绝时收集区保持原样',
    fillSlide._animationEntries.length,
    0
  );
}

// ── 组 7：@deprecated 标记 ────────────────────────────────────────────────

{
  const slideSrc = fs.readFileSync(path.join(REPO_ROOT, 'src/slide.ts'), 'utf8');
  const deprecatedAt = slideSrc.indexOf('@deprecated');
  const genXmlAt = slideSrc.indexOf('genXmlAnimation');
  checkTrue(
    'genXmlAnimation 标了 @deprecated',
    deprecatedAt !== -1 && genXmlAt !== -1 && deprecatedAt < genXmlAt,
    `@deprecated@${deprecatedAt} genXmlAnimation@${genXmlAt}`
  );
}

// ── 组 8：SC5 黄金样本 —— 没有动画配置时一个字节都不拼 ──────────────────────
//
// 黄金样本是**改动 `src/gen-xml.ts` 之前**抓下来的 `makeXmlSlide()` 输出：
// 同一份源码、同样的构造顺序（页名带页号，顺序必须一模一样）。
// 断言是**逐字节**比较 —— 任何一个字节变了都红（口径 5 / D-08）。

/** 改动前抓下来的 `makeXmlSlide()` 输出（逐字节黄金样本）。 */
const GOLDEN_SAMPLES = {
  "empty": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 1\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>",
  "shapesText": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 2\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id=\"2\" title=\"box-a\" name=\"Shape 0\"></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x=\"914400\" y=\"914400\"/><a:ext cx=\"1828800\" cy=\"914400\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst></a:avLst></a:prstGeom><a:solidFill><a:srgbClr val=\"FF0000\"/></a:solidFill><a:ln></a:ln></p:spPr></p:sp><p:sp><p:nvSpPr><p:cNvPr id=\"3\" title=\"text-a\" name=\"Text 1\"></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x=\"914400\" y=\"2743200\"/><a:ext cx=\"2743200\" cy=\"457200\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst></a:avLst></a:prstGeom><a:noFill/><a:ln></a:ln></p:spPr><p:txBody><a:bodyPr wrap=\"square\" rtlCol=\"0\" anchor=\"ctr\"></a:bodyPr><a:lstStyle/><a:p><a:pPr indent=\"0\" marL=\"0\"><a:buNone/></a:pPr><a:r><a:rPr lang=\"zh-CN\" altLang=\"en-US\" dirty=\"0\"><a:solidFill><a:srgbClr val=\"000000\"/></a:solidFill></a:rPr><a:t>hello</a:t></a:r><a:endParaRPr lang=\"zh-CN\" altLang=\"en-US\" dirty=\"0\"/></a:p></p:txBody></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>",
  "image": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 3\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr><p:pic>  <p:nvPicPr><p:cNvPr id=\"2\" name=\"Image 0\" descr=\"sample.png\">    </p:cNvPr>    <p:cNvPicPr><a:picLocks noChangeAspect=\"1\"/></p:cNvPicPr>    <p:nvPr></p:nvPr>  </p:nvPicPr><p:blipFill><a:blip r:embed=\"rId1\"></a:blip>  <a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr> <a:xfrm>  <a:off x=\"914400\" y=\"914400\"/>  <a:ext cx=\"1828800\" cy=\"1828800\"/> </a:xfrm> <a:prstGeom prst=\"rect\"><a:avLst/></a:prstGeom></p:spPr></p:pic></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>",
  "chart": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 4\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr><p:graphicFrame> <p:nvGraphicFramePr>   <p:cNvPr id=\"2\" name=\"Chart 0\" descr=\"\"/>   <p:cNvGraphicFramePr/>   <p:nvPr></p:nvPr> </p:nvGraphicFramePr> <p:xfrm><a:off x=\"914400\" y=\"914400\"/><a:ext cx=\"3657600\" cy=\"2743200\"/></p:xfrm> <a:graphic xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\">  <a:graphicData uri=\"http://schemas.openxmlformats.org/drawingml/2006/chart\">   <c:chart r:id=\"rId1\" xmlns:c=\"http://schemas.openxmlformats.org/drawingml/2006/chart\"/>  </a:graphicData> </a:graphic></p:graphicFrame></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>",
  "table": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 5\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr><p:graphicFrame><p:nvGraphicFramePr><p:cNvPr id=\"6\" name=\"Table 0\"/><p:cNvGraphicFramePr><a:graphicFrameLocks noGrp=\"1\"/></p:cNvGraphicFramePr>  <p:nvPr><p:extLst><p:ext uri=\"{D42A27DB-BD31-4B8C-83A1-F6EECF244321}\"><p14:modId xmlns:p14=\"http://schemas.microsoft.com/office/powerpoint/2010/main\" val=\"1579011935\"/></p:ext></p:extLst></p:nvPr></p:nvGraphicFramePr><p:xfrm><a:off x=\"914400\" y=\"914400\"/><a:ext cx=\"3657600\" cy=\"914400\"/></p:xfrm><a:graphic><a:graphicData uri=\"http://schemas.openxmlformats.org/drawingml/2006/table\"><a:tbl><a:tblPr/><a:tblGrid><a:gridCol w=\"1828800\"/><a:gridCol w=\"1828800\"/></a:tblGrid><a:tr h=\"457200\"><a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr indent=\"0\" marL=\"0\"><a:buNone/></a:pPr><a:r><a:rPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"><a:solidFill><a:srgbClr val=\"000000\"/></a:solidFill></a:rPr><a:t>h1</a:t></a:r><a:endParaRPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"/></a:p></a:txBody><a:tcPr marL=\"91440\" marR=\"91440\" marT=\"45720\" marB=\"45720\"><a:lnL w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnL><a:lnR w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnR><a:lnT w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnT><a:lnB w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnB>  </a:tcPr> </a:tc><a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr indent=\"0\" marL=\"0\"><a:buNone/></a:pPr><a:r><a:rPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"><a:solidFill><a:srgbClr val=\"000000\"/></a:solidFill></a:rPr><a:t>h2</a:t></a:r><a:endParaRPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"/></a:p></a:txBody><a:tcPr marL=\"91440\" marR=\"91440\" marT=\"45720\" marB=\"45720\"><a:lnL w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnL><a:lnR w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnR><a:lnT w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnT><a:lnB w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnB>  </a:tcPr> </a:tc></a:tr><a:tr h=\"457200\"><a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr indent=\"0\" marL=\"0\"><a:buNone/></a:pPr><a:r><a:rPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"><a:solidFill><a:srgbClr val=\"000000\"/></a:solidFill></a:rPr><a:t>v1</a:t></a:r><a:endParaRPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"/></a:p></a:txBody><a:tcPr marL=\"91440\" marR=\"91440\" marT=\"45720\" marB=\"45720\"><a:lnL w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnL><a:lnR w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnR><a:lnT w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnT><a:lnB w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnB>  </a:tcPr> </a:tc><a:tc><a:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr indent=\"0\" marL=\"0\"><a:buNone/></a:pPr><a:r><a:rPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"><a:solidFill><a:srgbClr val=\"000000\"/></a:solidFill></a:rPr><a:t>v2</a:t></a:r><a:endParaRPr lang=\"zh-CN\" altLang=\"en-US\" sz=\"1200\" dirty=\"0\"/></a:p></a:txBody><a:tcPr marL=\"91440\" marR=\"91440\" marT=\"45720\" marB=\"45720\"><a:lnL w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnL><a:lnR w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnR><a:lnT w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnT><a:lnB w=\"0\" cap=\"flat\" cmpd=\"sng\" algn=\"ctr\"><a:noFill/></a:lnB>  </a:tcPr> </a:tc></a:tr>      </a:tbl>    </a:graphicData>  </a:graphic></p:graphicFrame></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>",
  "legacyAnimation": "<?xml version=\"1.0\" encoding=\"UTF-8\" standalone=\"yes\"?>\r\n<p:sld xmlns:a=\"http://schemas.openxmlformats.org/drawingml/2006/main\" xmlns:r=\"http://schemas.openxmlformats.org/officeDocument/2006/relationships\" xmlns:p=\"http://schemas.openxmlformats.org/presentationml/2006/main\" xmlns:a14=\"http://schemas.microsoft.com/office/drawing/2010/main\"><p:cSld name=\"Slide 6\"><p:spTree><p:nvGrpSpPr><p:cNvPr id=\"1\" name=\"\"/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr><a:xfrm><a:off x=\"0\" y=\"0\"/><a:ext cx=\"0\" cy=\"0\"/><a:chOff x=\"0\" y=\"0\"/><a:chExt cx=\"0\" cy=\"0\"/></a:xfrm></p:grpSpPr><p:sp><p:nvSpPr><p:cNvPr id=\"2\" title=\"card-a\" name=\"Shape 0\"></p:cNvPr><p:cNvSpPr/><p:nvPr></p:nvPr></p:nvSpPr><p:spPr><a:xfrm><a:off x=\"914400\" y=\"914400\"/><a:ext cx=\"1828800\" cy=\"914400\"/></a:xfrm><a:prstGeom prst=\"rect\"><a:avLst></a:avLst></a:prstGeom><a:noFill/><a:ln></a:ln></p:spPr></p:sp></p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>"
};

/**
 * 造出与抓黄金样本时**完全一样**的几页。
 *
 * @returns {Object} 页名 → slide 实例
 */
function buildGoldenSlides() {
  const pptx = new PptxGenJS();
  const slides = {};

  slides.empty = pptx.addSlide();

  {
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'box-a', x: 1, y: 1, w: 2, h: 1, fill: { color: 'FF0000' } });
    slide.addText('hello', { id: 'text-a', x: 1, y: 3, w: 3, h: 0.5 });
    slides.shapesText = slide;
  }

  {
    const slide = pptx.addSlide();
    slide.addImage({ path: 'sample.png', x: 1, y: 1, w: 2, h: 2 });
    slides.image = slide;
  }

  {
    const slide = pptx.addSlide();
    slide.addChart('bar', [{ name: 'S1', labels: ['a', 'b'], values: [1, 2] }], {
      x: 1,
      y: 1,
      w: 4,
      h: 3,
    });
    slides.chart = slide;
  }

  {
    const slide = pptx.addSlide();
    slide.addTable(
      [
        ['h1', 'h2'],
        ['v1', 'v2'],
      ],
      { x: 1, y: 1, w: 4, h: 1 }
    );
    slides.table = slide;
  }

  {
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    slide.genXmlAnimation('card-a', { effect: 'entrance_fade', duration: 500 });
    slides.legacyAnimation = slide;
  }

  return slides;
}

if (genXmlModule && PptxGenJS) {
  const goldenSlides = buildGoldenSlides();
  for (const name of ['empty', 'shapesText', 'image', 'chart', 'table']) {
    const actual = genXmlModule.makeXmlSlide(goldenSlides[name]);
    checkTrue(
      `SC5：${name} 页与改动前的黄金样本逐字节相同`,
      actual === GOLDEN_SAMPLES[name],
      `实际 ${actual.length} 字符 / 黄金 ${GOLDEN_SAMPLES[name].length} 字符`
    );
  }

  // 旧入口（genXmlAnimation）的页面：现在会多出一整段 <p:timing>，其余字节不变。
  const legacyActual = genXmlModule.makeXmlSlide(goldenSlides.legacyAnimation);
  const legacyGolden = GOLDEN_SAMPLES.legacyAnimation;
  const head = legacyGolden.slice(0, legacyGolden.length - '</p:sld>'.length);
  const tail = legacyActual.slice(head.length);
  checkTrue(
    'SC5：旧入口页面除了 <p:timing> 之外逐字节不变',
    legacyActual.slice(0, head.length) === head
  );
  checkTrue(
    'SC5：旧入口页面多出来的正是 <p:timing>',
    tail.indexOf('<p:timing>') === 0 && tail.slice(-'</p:sld>'.length) === '</p:sld>',
    `尾巴 ${brief(tail.slice(0, 48))}`
  );
} else {
  checkTrue('SC5：写盘期模块装载成功', false, 'src/pptxgen.ts 或 src/gen-xml.ts 没装上');
}

// ── 组 9 / 组 10：写盘期断言（要真的写一次 .pptx） ─────────────────────────

/**
 * 写出 pptx 并取回某一页的 slide XML。
 *
 * @param {Object} pptx PptxGenJS 实例
 * @param {number} [slideNo] 页号（1 起）
 * @returns {Promise<string>} slide XML
 */
async function writeSlideXml(pptx, slideNo = 1) {
  const buf = await pptx.write({ outputType: 'nodebuffer' });
  const zip = await JSZip.loadAsync(buf);
  return zip.file(`ppt/slides/slide${slideNo}.xml`).async('string');
}

/**
 * 取一段 XML 里所有 `<p:cTn id="N">` 的 N。
 *
 * @param {string} xml XML
 * @returns {Array<string>} id 列表
 */
function ctnIdsOf(xml) {
  const ids = [];
  const pattern = /<p:cTn id="(\d+)"/g;
  let match = pattern.exec(xml);
  while (match) {
    ids.push(match[1]);
    match = pattern.exec(xml);
  }
  return ids;
}

/**
 * 取一段 XML 里所有 `<p:spTgt spid="N"/>` 的 N。
 *
 * @param {string} xml XML
 * @returns {Array<string>} spid 列表
 */
function spTgtIdsOf(xml) {
  const ids = [];
  const pattern = /<p:spTgt spid="(\d+)"\/>/g;
  let match = pattern.exec(xml);
  while (match) {
    ids.push(match[1]);
    match = pattern.exec(xml);
  }
  return ids;
}

/**
 * 写盘期的断言：SC1（合并成一棵 timing）、D-06（写盘期报错）、口径 4（警告回填）。
 *
 * @returns {Promise<void>} 结束
 */
async function writeTimeChecks() {
  if (!PptxGenJS) {
    checkTrue('写盘期模块装载成功', false, 'src/pptxgen.ts 没装上');
    return;
  }

  // ── SC1：同页多次 addAnimation 合并成**一棵** <p:timing> ──────────────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    slide.addShape('rect', { id: 'card-b', x: 1, y: 3, w: 2, h: 1 });
    slide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500 });
    slide.addAnimation('card-b', { effect: 'exit_wipe_left', duration: 600, trigger: 'meantime' });

    const xml = await writeSlideXml(pptx, 1);
    checkTrue('SC1：整页只有一棵 <p:timing>', (xml.match(/<p:timing>/g) || []).length === 1);
    checkTrue(
      'SC1：两个效果都在同一棵 timing 里',
      effectCount(xml) === 2,
      `效果数 ${effectCount(xml)}`
    );
    checkTrue(
      'SC1：<p:timing> 排在 <p:clrMapOvr> 之后（CT_Slide 的子元素顺序）',
      xml.indexOf('<p:timing>') > xml.indexOf('<p:clrMapOvr>') &&
        xml.indexOf('<p:timing>') < xml.indexOf('</p:sld>')
    );
    const spids = spTgtIdsOf(xml);
    const cNvPrIds = [];
    const cNvPrPattern = /<p:cNvPr id="(\d+)"/g;
    let cNvPrMatch = cNvPrPattern.exec(xml);
    while (cNvPrMatch) {
      cNvPrIds.push(cNvPrMatch[1]);
      cNvPrMatch = cNvPrPattern.exec(xml);
    }
    checkTrue(
      'SC1：每个 spid 都能在页面上找到对应的对象',
      spids.length >= 2 &&
        spids.every((id) => cNvPrIds.indexOf(id) !== -1) &&
        new Set(spids).size === 2,
      `spid ${spids.join(',')} / 页面对象 ${cNvPrIds.join(',')}`
    );
    const ctnIds = ctnIdsOf(xml);
    checkTrue('SC1：cTn id 不重复', new Set(ctnIds).size === ctnIds.length, ctnIds.join(','));
    checkTrue(
      'SC1：timing 段落标签自闭合（<p:timing> 与 </p:timing> 各一个）',
      (xml.match(/<p:timing>/g) || []).length === (xml.match(/<\/p:timing>/g) || []).length
    );
  }

  // ── D-19 路线 A：跨家族 type 走完调用 → 写盘，字节仍按 presetClass ──────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    // 上游按 UI 面板分组给的 type='out'；库内族恒取 entrance_fade 的 presetClass=entr。
    slide.addAnimation('card-a', { effect: 'entrance_fade', duration: 500, type: 'out' });

    const xml = await writeSlideXml(pptx, 1);
    checkTrue(
      'D-19：跨家族 type 的页面仍只有一棵 <p:timing>',
      (xml.match(/<p:timing>/g) || []).length === 1
    );
    checkTrue(
      'D-19：族属性 presetClass 仍取模板自带值 entr',
      xml.indexOf('presetClass="entr"') !== -1
    );
    // 断言面收在 <p:timing> 子树里：页面自己的形状标记会带 type= 属性（如
    // <a:headEnd type="none"/>），那是与动画无关的既有产物。
    // 属性名后缀不算：nodeType=" 与 presetSubtype=" 都含 type= 子串，只有被空白
    // 界定的独立 type 属性才叫透传 —— 归零即证明 type 没有进动画 XML。
    const timing = xml.slice(xml.indexOf('<p:timing>'), xml.indexOf('</p:timing>'));
    checkTrue(
      'D-19：<p:timing> 里不出现独立的 type= 属性（type 不透传进产物）',
      !/\stype="/.test(timing),
      brief(timing.slice(0, 200))
    );
  }

  // ── 上游 animations[]：从声明到写盘的端到端（GEN-03 / D-02 / D-22）──────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    slide.addShape('rect', { id: 'card-b', x: 1, y: 3, w: 2, h: 1 });
    slide.addAnimation('card-a', UPSTREAM_ANIMATIONS);

    const xml = await writeSlideXml(pptx, 1);
    checkTrue('上游数组：整页只有一棵 <p:timing>', (xml.match(/<p:timing>/g) || []).length === 1);
    checkTrue(
      '上游数组：带 presetID 的效果节点数等于数组长度',
      effectCount(xml) === 2,
      'effect count ' + effectCount(xml)
    );
    checkTrue(
      '上游数组：第一条的族按模板 presetClass=entr',
      xml.indexOf('presetClass="entr"') !== -1
    );
    checkTrue(
      '上游数组：第二条的族按模板 presetClass=emph（不按上游 type 推）',
      xml.indexOf('presetClass="emph"') !== -1
    );
    checkTrue(
      '上游数组：上游 id 一个都不落 XML（D-22）',
      xml.indexOf('upstream-anim-1') === -1 && xml.indexOf('upstream-anim-2') === -1
    );
    const timing = xml.slice(xml.indexOf('<p:timing>'), xml.indexOf('</p:timing>'));
    checkTrue(
      '上游数组：<p:timing> 里不出现独立的 type= 属性',
      !/\stype="/.test(timing),
      brief(timing.slice(0, 200))
    );
  }

  // ── 上游形状 + 扩展参数：四个扩展属性照旧落地（PRM-03）──────────────────
  {
    const upstreamShape = {
      id: 'upstream-anim-3',
      elId: 'card-a',
      effect: 'entrance_fade',
      type: 'in',
      duration: 500,
      trigger: 'click',
    };

    const extrasPptx = new PptxGenJS();
    const extrasSlide = extrasPptx.addSlide();
    extrasSlide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    extrasSlide.addAnimation('card-a', {
      ...upstreamShape,
      repeatCount: 3,
      autoReverse: true,
      accelerate: 0.25,
      decelerate: 0.5,
    });
    const extrasXml = await writeSlideXml(extrasPptx, 1);
    checkTrue(
      '上游形状 + repeatCount=3 ⇒ repeatCount="3000"',
      extrasXml.indexOf('repeatCount="3000"') !== -1
    );
    checkTrue('上游形状 + autoReverse=true ⇒ autoRev="1"', extrasXml.indexOf('autoRev="1"') !== -1);
    checkTrue('上游形状 + accelerate=0.25 ⇒ accel="25000"', extrasXml.indexOf('accel="25000"') !== -1);
    checkTrue('上游形状 + decelerate=0.5 ⇒ decel="50000"', extrasXml.indexOf('decel="50000"') !== -1);

    // 对照 1：同一配置去掉四个扩展字段 ⇒ 四处属性都不落（模板自带值不动）
    const cleanPptx = new PptxGenJS();
    const cleanSlide = cleanPptx.addSlide();
    cleanSlide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    cleanSlide.addAnimation('card-a', upstreamShape);
    const cleanXml = await writeSlideXml(cleanPptx, 1);
    checkTrue('不给 repeatCount ⇒ 不落 repeatCount 属性', cleanXml.indexOf('repeatCount="') === -1);
    checkTrue('不给 autoReverse ⇒ 不落 autoRev 属性', cleanXml.indexOf('autoRev="') === -1);
    checkTrue('不给 accelerate ⇒ 不落 accel 属性', cleanXml.indexOf('accel="') === -1);
    checkTrue('不给 decelerate ⇒ 不落 decel 属性', cleanXml.indexOf('decel="') === -1);
    // 对照灵敏度：带四个扩展字段那次与干净那次确实不是同一串字节 —— 证明下面的
    // 「逐字节相同」不是拿两串天生相同的文本在自证。
    checkTrue('对照灵敏度：带扩展字段那次与干净那次确实不同字节', extrasXml !== cleanXml);

    // 对照 2：同一上游形状再带一段未知 extensions ⇒ 逐字节相同、无降级 warning
    const dirtyPptx = new PptxGenJS();
    const dirtySlide = dirtyPptx.addSlide();
    dirtySlide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    dirtySlide.addAnimation('card-a', {
      ...upstreamShape,
      extensions: {
        effectOptions: { direction: 'right' },
        sound: true,
        originalEffect: 'fadeIn',
        originalTrigger: 'afterPrevious',
      },
    });
    const dirtyXml = await writeSlideXml(dirtyPptx, 1);
    checkTrue(
      '未知 extensions 不改变一个字节（与干净上游形状写盘逐字节相同）',
      dirtyXml === cleanXml,
      'clean ' + cleanXml.length + ' / dirty ' + dirtyXml.length
    );
    const dirtyWarnings = dirtySlide.getAnimationWarnings();
    checkTrue(
      '未知 extensions 不产生「条动画配置无法解析」降级 warning',
      dirtyWarnings.every((note) => note.indexOf('无法解析') === -1),
      brief(dirtyWarnings)
    );
  }
  // ── SC5：没有动画的页写出来也不含 <p:timing> ──────────────────────────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'box-a', x: 1, y: 1, w: 2, h: 1 });
    const xml = await writeSlideXml(pptx, 1);
    checkTrue('SC5：没调 addAnimation 的页写出来不含 <p:timing>', xml.indexOf('<p:timing>') === -1);
  }

  // ── D-06：写盘时 elId 找不到 → 抛错（不静默丢动画） ────────────────────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('not-here', { effect: 'entrance_fade', duration: 500 });
    let writeError = null;
    try {
      await pptx.write({ outputType: 'nodebuffer' });
    } catch (error) {
      writeError = error;
    }
    checkTrue('D-06：写盘时目标 ID 找不到会抛错', writeError !== null);
    const writeMessage = messageOf(writeError);
    checkTrue(
      'D-06：错误前缀是 write()，带页码与原始原因（05-08 WR-02）',
      writeMessage.indexOf('ERROR: write() error: ') === 0 &&
        writeMessage.indexOf('第 1 页') !== -1 &&
        writeMessage.indexOf('页面上找不到自定义 ID "not-here" 对应的对象。') !== -1,
      writeMessage
    );
    checkTrue(
      'D-06：写盘错误不再出现引擎内部前缀 addAnimation()',
      writeMessage.indexOf('addAnimation() error:') === -1,
      writeMessage
    );
  }

  // ── 口径 4：语料重建后没有降级路径，写盘期警告必须保持为空 ─────────────
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addShape('rect', { id: 'card-a', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('card-a', { effect: 'entrance_fade', duration: 1000 });
    await pptx.write({ outputType: 'nodebuffer' });
    const firstWrite = slide.getAnimationWarnings();
    checkTrue(
      '写盘后的静态校验通过信息回填进 getAnimationWarnings()',
      firstWrite.some((note) => note.indexOf('动画静态校验通过') !== -1),
      brief(firstWrite)
    );
    check('写盘后 getAnimationWarnings() 无重复条目', firstWrite.length, new Set(firstWrite).size);

    // 写第二次（write() / writeFile() 各自都会重新渲染本页），警告不能翻倍。
    await pptx.write({ outputType: 'nodebuffer' });
    check(
      '重复写盘不会让 getAnimationWarnings() 翻倍',
      slide.getAnimationWarnings().length,
      firstWrite.length
    );
  }
}

writeTimeChecks()
  .then(() => {
    console.log(
      failures === 0
        ? '\nALL ANIMATION API TESTS PASS'
        : `\n${failures} ANIMATION API TEST(S) FAILED (${checks} checks)`
    );
    process.exit(failures === 0 ? 0 : 1);
  })
  .catch((error) => {
    failures++;
    console.log(`FAIL  写盘期断言崩了：${error && error.stack}`);
    console.log(`\n${failures} ANIMATION API TEST(S) FAILED (${checks} checks)`);
    process.exit(1);
  });
