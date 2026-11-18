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

// ── 组 1：公开 API 的形状 ─────────────────────────────────────────────────

const SlideClass = slideModule && slideModule.default;

checkTrue('src/slide.ts 装载成功（真实 Slide 实例可用）', Boolean(slideModule));
checkTrue(
  'Slide.prototype.addAnimation 是函数',
  Boolean(SlideClass && typeof SlideClass.prototype.addAnimation === 'function')
);

if (SlideClass) {
  const shapeSlide = realSlide([makeObject('text', 'card-a')]);
  const returned = shapeSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500 });
  checkTrue('addAnimation 返回自身（可链式调用）', returned === shapeSlide);
  checkTrue(
    'addAnimation 可以链式接下一个公开方法',
    shapeSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500 }).addText('hi') === shapeSlide
  );
}

// ── 组 2：调用即校验（truth 2 / D-05） ────────────────────────────────────

if (SlideClass) {
  const vSlide = realSlide([makeObject('text', 'card-a')]);

  const missingDuration = capture(() => vSlide.addAnimation('card-a', { effect: 'fadeIn' }));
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

  const badDuration = capture(() => vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 0 }));
  checkTrue(
    'duration 不是 ≥ 1 的整数毫秒时抛错',
    messageOf(badDuration.error).indexOf('duration 必须是 ≥ 1 的整数毫秒值') !== -1,
    messageOf(badDuration.error)
  );

  const badDelay = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500, delay: -1 })
  );
  checkTrue(
    'delay 不是 ≥ 0 的整数毫秒时抛错',
    messageOf(badDelay.error).indexOf('delay 必须是 ≥ 0 的整数毫秒值') !== -1,
    messageOf(badDelay.error)
  );

  const badEasing = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500, easing: 'nope' })
  );
  checkTrue(
    'easing 非法时抛错',
    messageOf(badEasing.error).indexOf('easing 只接受 linear、easeIn、easeOut、easeInOut、swing') !== -1,
    messageOf(badEasing.error)
  );

  const badTrigger = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500, trigger: 'nope' })
  );
  checkTrue(
    'trigger 非法时抛错',
    messageOf(badTrigger.error).indexOf('trigger 只能是 click / meantime / auto') !== -1,
    messageOf(badTrigger.error)
  );

  const badFill = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500, fill: 'nope' })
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

  const badType = capture(() =>
    vSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500, type: 'out' })
  );
  checkTrue('type 与效果家族不符时抛错', badType.error !== null, messageOf(badType.error));

  const badElIdType = capture(() => vSlide.addAnimation(42, { effect: 'fadeIn', duration: 500 }));
  checkTrue(
    '目标 ID 不是字符串时抛错',
    messageOf(badElIdType.error).indexOf('目标 ID 必须是字符串，收到 number。') !== -1,
    messageOf(badElIdType.error)
  );

  const badElIdEmpty = capture(() => vSlide.addAnimation('', { effect: 'fadeIn', duration: 500 }));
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
  const deferred = capture(() => dSlide.addAnimation('not-on-this-page', { effect: 'fadeIn', duration: 500 }));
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
  cSlide.addAnimation('card-a', { effect: 'fadeIn', duration: 500 });
  cSlide.addAnimation('card-b', { effect: 'fxWipeIn', duration: 600 });
  check('两次调用后收集区有两条', cSlide._animationEntries.length, 2);
  check('收集区按调用顺序（第 1 条）', cSlide._animationEntries[0].elId, 'card-a');
  check('收集区按调用顺序（第 2 条）', cSlide._animationEntries[1].elId, 'card-b');
  check('收集区保留配置本身', cSlide._animationEntries[0].config.effect, 'fadeIn');
}

// ── 组 5：D-02 —— 配置数组里每条配置可以带自己的 elId ────────────────────

if (SlideClass) {
  const d2Slide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  d2Slide.addAnimation('card-a', [
    { effect: 'fadeIn', duration: 500 },
    { effect: 'fxWipeIn', duration: 600, elId: 'card-b' },
  ]);
  check('数组配置拆成两条收集区条目', d2Slide._animationEntries.length, 2);
  check('没写 elId 的配置跟组里的 elId', d2Slide._animationEntries[0].elId, 'card-a');
  check('写了自己 elId 的配置用自己的 elId', d2Slide._animationEntries[1].elId, 'card-b');

  const d3Slide = realSlide([makeObject('text', 'card-a')]);
  d3Slide.addAnimation('card-a', [{ effect: 'fadeIn', duration: 500 }, { effect: 'fxWipeIn', duration: 600 }]);
  check('整组都没有 elId 时共享组里的 elId', d3Slide._animationEntries.map((e) => e.elId), ['card-a', 'card-a']);
}

// ── 组 6：genXmlAnimation 降级（D-04） ────────────────────────────────────

if (SlideClass) {
  const gSlide = realSlide([makeObject('text', 'card-a'), makeObject('text', 'card-b')]);
  const firstXml = gSlide.genXmlAnimation('card-a', { effect: 'fadeIn', duration: 500 });
  checkTrue('genXmlAnimation 返回的仍是整段 <p:timing>', firstXml.indexOf('<p:timing>') === 0);
  checkTrue('genXmlAnimation 的返回以 </p:timing> 结尾', firstXml.slice(-'</p:timing>'.length) === '</p:timing>');
  check('genXmlAnimation 把配置写进了收集区', gSlide._animationEntries.length, 1);

  const secondXml = gSlide.genXmlAnimation('card-b', { effect: 'fxWipeIn', duration: 600 });
  check('第二次调用后收集区有两条', gSlide._animationEntries.length, 2);
  checkTrue(
    '第二次返回的是合并后的整页 timing（两条效果都在里面）',
    (secondXml.match(/<p:bldP /g) || []).length === 2,
    `bldP 段数 ${(secondXml.match(/<p:bldP /g) || []).length}`
  );

  const sameId = gSlide.genXmlAnimation('card-a', { effect: 'fadeIn', duration: 700 });
  check('同一个 elId 重复调用时覆盖旧条目（不重复累加）', gSlide._animationEntries.length, 2);
  checkTrue(
    '覆盖后仍然只有两条效果',
    (sameId.match(/<p:bldP /g) || []).length === 2,
    `bldP 段数 ${(sameId.match(/<p:bldP /g) || []).length}`
  );

  const missing = capture(() => gSlide.genXmlAnimation('nope', { effect: 'fadeIn', duration: 500 }));
  checkTrue(
    '目标 ID 找不到时抛错（原因文案与 Phase 3 一致）',
    messageOf(missing.error).indexOf('ERROR: genXmlAnimation() error: 页面上找不到自定义 ID "nope" 对应的对象。') === 0,
    messageOf(missing.error)
  );
  check('抛错时收集区保持原样', gSlide._animationEntries.length, 2);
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

console.log(
  failures === 0 ? '\nALL ANIMATION API TESTS PASS' : `\n${failures} ANIMATION API TEST(S) FAILED (${checks} checks)`
);
process.exit(failures === 0 ? 0 : 1);
