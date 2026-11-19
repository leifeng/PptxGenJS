/**
 * scripts/derive-templates.cjs —— 退场模板派生（D-08）。
 *
 * 输入：02-01 的生成器切出来的入场 / 强调模板池（已经占位符化）。
 * 输出：退场模板池 —— 占位符化 + 行为反向 + 末尾追加终态隐藏节点。
 *
 * 派生规则（计划 02-02 锁定）：
 *
 *   1. 内层 `<p:cTn>`：`presetClass` → `exit`，`presetSubtype` → 分配到的
 *      subtype；`fill` **原样保留来源模板的取值**（D-89：退场族的行为终态
 *      也是「保留」而不是「丢弃」，不再逐条改写成 `remove`）。
 *   2. `<p:animEffect transition="in">` → `transition="out"`。
 *   3. 运动反向：`<p:anim>` 的 from/to 互换、`<p:tavLst>` 的取值序列逆序、
 *      `<p:animScale>` 的 from/to 互换、`<p:animRot>` / `<p:anim by>` 取反。
 *   4. 摘掉从入场模板继承来的「开头就置 visible」`<p:set>` —— 真实退场
 *      样本（9/9）只在**结尾**有一个 visibility 节点。
 *   5. 行为树末尾追加终态隐藏 `<p:set>`：目标 `style.visibility`，终值
 *      `hidden`，`dur` 保持字面 `1`（OQ-08），延时用 `__ENDDELAY__`
 *      占位符（引擎回填「动画链真正结束前一毫秒」= 模板里最晚一段的
 *      起点 + `duration - 1`；真实样本 dur=500 的单段效果 → delay 499）。
 *
 * 三条硬规矩：
 *
 *   a. 只改属性「值」，不改属性「顺序」，不改自闭合形式。
 *   b. 每条派生结果都要再跑一遍 `assertTemplate` —— 派生坏了就修派生逻辑，
 *      不放宽断言。
 *   c. 纯字符串改写：不引 XML 解析器，不加依赖。
 *
 * 方向旋钮（工程决定，见 02-02-SUMMARY.md 的 Decisions）：
 *
 *   样本里只有「一个方向」的入场模板（方向变体属于 02-03），所以退场家族的
 *   方向靠三个旋钮从同族入场模板里推出来：
 *
 *   - `flip`：把该轴上形如 `#ppt_x-.1` 的带符号偏移取反（`'x'` / `'y'` / `'xy'`）。
 *   - `swap`：把 `ppt_x` 与 `ppt_y` 互换（属性名与 `#ppt_x` / `#ppt_y` 引用同步换）。
 *   - `scale`：把该轴上带符号偏移的幅度乘以系数（「一屏」「2000px」的量级）。
 *
 *   旋钮先作用在「入场方向」的取值上，再做运动反向，于是退场的方向 =
 *   入场方向的反向（flip/swap 再翻一次）。
 */

'use strict';

const { assertTemplate } = require('./assert-animation-templates.cjs');

/** 占位符字面量 —— 只用于终态隐藏片段，行为树里的占位符由 02-01 的生成器负责。 */
const PLACEHOLDER = {
  id: '__ID__',
  spid: '__SPID__',
};

/** 退场模板条数 —— 计数自检（T-02-09）：不等于 42 就报错退出。 */
const EXPECTED_EXIT_COUNT = 42;

/**
 * 终态隐藏片段 —— 原始写法，不带任何占位符。
 *
 * 占位符化由 `placeholderizeFragment()` 单独做（只换 `id` 与 `spid`）：
 * 整份 `placeholderize()` 会把最先出现的两处 `<p:cond delay="0"/>` 换成
 * `__DELAY__`，对已经占位符化的模板重跑会改坏行为树里的延时。
 */
const TERMINAL_HIDE_FRAGMENT = [
  '<p:set>',
  '<p:cBhvr>',
  '<p:cTn id="0" dur="1" fill="hold">',
  '<p:stCondLst><p:cond delay="__ENDDELAY__"/></p:stCondLst>',
  '</p:cTn>',
  '<p:tgtEl><p:spTgt spid="0"/></p:tgtEl>',
  '<p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst>',
  '</p:cBhvr>',
  '<p:to><p:strVal val="hidden"/></p:to>',
  '</p:set>',
].join('');

/**
 * 退场变体表 —— 46 个退场效果名里，42 个各有自己的模板体，
 * 另外 4 个（backOut*）是 D-13 的组合体（位移模板 + 弹跳模板），不占模板体。
 *
 * 表的顺序决定 subtype 的编号顺序：同一个 base 的变体按出现顺序拿
 * 0、1、2……（`assignPresetKeys()`）。
 *
 * `effect` 逐字取自 `animation-format.md` §4.2 的退场目录（D-18）。
 */
const EXIT_VARIANTS = [
  // —— 浮现（fade）家族 ——
  { effect: 'fadeOut', base: 'entr:10:0' },
  { effect: 'fadeOutLeft', base: 'entr:40:0', scale: { axis: 'x', factor: 10 } },
  { effect: 'fadeOutLeftBig', base: 'entr:40:0', scale: { axis: 'x', factor: 20 } },
  { effect: 'fadeOutRight', base: 'entr:40:0', flip: 'x', scale: { axis: 'x', factor: 10 } },
  { effect: 'fadeOutRightBig', base: 'entr:40:0', flip: 'x', scale: { axis: 'x', factor: 20 } },
  { effect: 'fadeOutDown', base: 'entr:42:0', scale: { axis: 'y', factor: 10 } },
  { effect: 'fadeOutDownBig', base: 'entr:42:0', scale: { axis: 'y', factor: 20 } },
  { effect: 'fadeOutUp', base: 'entr:47:0', scale: { axis: 'y', factor: 10 } },
  { effect: 'fadeOutUpBig', base: 'entr:47:0', scale: { axis: 'y', factor: 20 } },
  { effect: 'fadeOutTopLeft', base: 'entr:25:0', flip: 'x' },
  { effect: 'fadeOutTopRight', base: 'entr:25:0' },
  { effect: 'fadeOutBottomLeft', base: 'entr:25:0', flip: 'xy' },
  { effect: 'fadeOutBottomRight', base: 'entr:25:0', flip: 'y' },

  // —— 旋转（rotate）家族 ——
  { effect: 'rotateOut', base: 'entr:48:0' },
  { effect: 'rotateOutUpRight', base: 'entr:30:0' },
  { effect: 'rotateOutUpLeft', base: 'entr:30:0', flip: 'x' },
  { effect: 'rotateOutDownRight', base: 'entr:30:0', flip: 'y' },
  { effect: 'rotateOutDownLeft', base: 'entr:30:0', flip: 'xy' },

  // —— 缩放（zoom）家族 ——
  { effect: 'zoomOut', base: 'entr:41:0' },
  { effect: 'zoomOutLeft', base: 'entr:54:0' },
  { effect: 'zoomOutRight', base: 'entr:54:0', flip: 'x' },
  { effect: 'zoomOutUp', base: 'entr:54:0', swap: true },
  { effect: 'zoomOutDown', base: 'entr:54:0', flip: 'y', swap: true },

  // —— 滑出（slide）家族 ——
  { effect: 'slideOutDown', base: 'entr:2:4' },
  { effect: 'slideOutUp', base: 'entr:38:0' },
  { effect: 'slideOutLeft', base: 'entr:29:0', scale: { axis: 'x', factor: 5 } },
  { effect: 'slideOutRight', base: 'entr:29:0', flip: 'x', scale: { axis: 'x', factor: 5 } },

  // —— 弹跳（bounce）家族 ——
  { effect: 'bounceOut', base: 'entr:26:0' },
  { effect: 'bounceOutLeft', base: 'entr:54:0', scale: { axis: 'x', factor: 5 } },
  { effect: 'bounceOutRight', base: 'entr:54:0', flip: 'x', scale: { axis: 'x', factor: 5 } },
  { effect: 'bounceOutUp', base: 'entr:54:0', swap: true, scale: { axis: 'y', factor: 5 } },
  { effect: 'bounceOutDown', base: 'entr:54:0', flip: 'y', swap: true, scale: { axis: 'y', factor: 5 } },

  // —— 翻转（flip）家族 ——
  { effect: 'flipOutX', base: 'entr:35:0' },
  { effect: 'flipOutY', base: 'entr:15:0' },

  // —— 飞出（lightSpeed）家族 ——
  { effect: 'lightSpeedOutRight', base: 'entr:34:0', flip: 'x' },
  { effect: 'lightSpeedOutLeft', base: 'entr:34:0' },

  // —— fx 家族 ——
  { effect: 'fxWipeOut', base: 'entr:22:4' },
  { effect: 'fxBoxOut', base: 'entr:4:16' },
  { effect: 'fxWheelOut1', base: 'entr:21:1' },
  { effect: 'fxWheelOut2', base: 'entr:21:1', filter: 'wheel(2)' },
  { effect: 'fxWheelOut4', base: 'entr:21:1', filter: 'wheel(4)' },
  { effect: 'fxWheelOut8', base: 'entr:21:1', filter: 'wheel(8)' },
];

/** 退场模板的默认时长（D-23）：animate.css 家族 1000ms，fx* 家族 700ms。 */
const FX_EFFECTS = ['fxWipeOut', 'fxBoxOut', 'fxWheelOut1', 'fxWheelOut2', 'fxWheelOut4', 'fxWheelOut8'];
const FX_DURATION = 700;
const DEFAULT_DURATION = 1000;

/** 过滤器方向词的逆向表 —— 退场的擦除方向与入场相反。 */
const FILTER_DIRECTIONS = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
  in: 'out',
  out: 'in',
};

/**
 * 给终态隐藏片段单独做占位符化。
 *
 * 只换 `<p:cTn>` 的 `id` 与 `<p:spTgt>` 的 `spid`：
 * `<p:set>` 的 `dur` 按 OQ-08 保持字面值，`<p:cond delay="__ENDDELAY__"/>`
 * 是引擎回填的占位符，也不动。
 *
 * @param {string} fragment 原始片段
 * @returns {string} 占位符化后的片段
 */
function placeholderizeFragment(fragment) {
  let out = fragment.replace(/(<p:cTn\b[^>]*?)\sid="[^"]*"/g, (full, head) => `${head} id="${PLACEHOLDER.id}"`);
  out = out.replace(/spid="[^"]*"/g, `spid="${PLACEHOLDER.spid}"`);
  return out;
}

/**
 * 分配退场模板的 presetKey。
 *
 * 规则（计划 02-02 锁定）：`exit:<同族入场模板的 presetID>:<递增的 subtype>`。
 * subtype 从 0 开始，按变体表里的出现顺序递增 —— 也就是「该 base 既有最大
 * subtype + 1 起」的等价写法（退场类别一开始是空的）。
 *
 * @param {Array<{baseKey:string,variantKey:string}>} candidates 变体清单
 * @returns {Object<string,string>} variantKey → presetKey
 */
function assignPresetKeys(candidates) {
  const counters = Object.create(null);
  const result = Object.create(null);

  for (const candidate of candidates) {
    const parts = String(candidate.baseKey).split(':');
    const presetId = parts[1];
    if (!/^\d+$/.test(presetId || '')) {
      throw new Error(`ERROR: base key "${candidate.baseKey}" carries no numeric presetID`);
    }
    const next = counters[presetId] === undefined ? 0 : counters[presetId] + 1;
    counters[presetId] = next;
    result[candidate.variantKey] = `exit:${presetId}:${next}`;
  }

  return result;
}

/**
 * 找出内层 `<p:cTn>`（第 3 个 `<p:cTn>`）。
 *
 * @param {string} xml 模板文本
 * @returns {{start:number,end:number,tag:string}|null} 位置与标签文本
 */
function findInnerCTn(xml) {
  const re = /<p:cTn\b[^>]*>/g;
  let count = 0;
  let match = re.exec(xml);
  while (match !== null) {
    count += 1;
    if (count === 3) {
      return { start: match.index, end: match.index + match[0].length, tag: match[0] };
    }
    match = re.exec(xml);
  }
  return null;
}

/**
 * 改写内层 `<p:cTn>`：presetClass → exit，presetSubtype → 分配值；
 * `fill` 原样保留（D-89）。
 *
 * @param {string} xml 模板文本
 * @param {number} presetSubtype 分配到的 subtype
 * @returns {string} 改写后的文本
 */
function rewriteInnerCTn(xml, presetSubtype) {
  const inner = findInnerCTn(xml);
  if (!inner) {
    throw new Error('ERROR: the source template carries no inner <p:cTn>');
  }

  let tag = inner.tag;
  tag = tag.replace(/presetClass="[^"]*"/, 'presetClass="exit"');
  tag = tag.replace(/presetSubtype="[^"]*"/, `presetSubtype="${presetSubtype}"`);
  // D-89：fill 必须保留来源模板的取值，不再改写成 remove。
  // 退场与入场一样是「行为终态保留」（ST_TLTimeFillState 的 hold）—— 把本体
  // 改成 remove 会让 PowerPoint 在行为结束丢弃终态，退场就表现为「形状提前
  // 回弹」，与真实 PowerPoint 产物不一致。渲染期 rewriteInnerFill() 仍按家族
  // 推导覆写一次作兜底，但模板本体自己就是对的，兜底不再承担纠偏；来源模板
  // 本来没有 fill 属性时同样不注入（与引擎「没写就不注入」的口径一致）。

  return xml.slice(0, inner.start) + tag + xml.slice(inner.end);
}

/**
 * 数字格式化：去掉浮点尾巴。
 *
 * @param {number} value 数值
 * @returns {string} 文本
 */
function formatNumber(value) {
  const rounded = Math.round(value * 1e6) / 1e6;
  return String(rounded);
}

/**
 * 交换 `ppt_x` 与 `ppt_y`（属性名与 `#ppt_x` / `#ppt_y` 引用同步换）。
 *
 * @param {string} text 文本
 * @returns {string} 交换后的文本
 */
function swapAxes(text) {
  return text.replace(/ppt_x|ppt_y/g, (match) => (match === 'ppt_x' ? 'ppt_y' : 'ppt_x'));
}

/**
 * 取出 `<p:anim>` / `<p:animScale>` / `<p:animRot>` 块里被动画的属性名。
 *
 * @param {string} block 行为节点
 * @returns {string} 属性名（没有就返回空串）
 */
function attrNameOf(block) {
  const match = /<p:attrName>([^<]+)<\/p:attrName>/.exec(block);
  return match ? match[1].trim() : '';
}

/**
 * 把某一轴上形如 `#ppt_x-.1` 的带符号偏移按旋钮改写。
 *
 * `mode` 为 `flip` 时取反符号，为 `scale` 时把幅度乘以 `factor`。
 * 只认「轴名 + 符号 + 数字」这种写法，`#ppt_w*0.05`（比例）与
 * `#ppt_h/10`（商）不动。
 *
 * @param {string} text 文本
 * @param {string} axis 轴名（'x' / 'y'）
 * @param {string} mode 'flip' / 'scale'
 * @param {number} factor 系数（scale 模式用）
 * @returns {string} 改写后的文本
 */
function transformOffsets(text, axis, mode, factor) {
  const pattern = new RegExp(`#ppt_${axis}([+-])(\\d*\\.?\\d+)`, 'g');
  return text.replace(pattern, (full, sign, number) => {
    if (mode === 'flip') {
      return `#ppt_${axis}${sign === '-' ? '+' : '-'}${number}`;
    }
    return `#ppt_${axis}${sign}${formatNumber(Number(number) * factor)}`;
  });
}

/**
 * 取反一个公式表达式（`by` 属性与 from/to 属性里的表达式）。
 *
 * 逐项取反：`-a + b` ⇒ `+a - b`，`a - b` ⇒ `-a + b`。
 * 取反两次回到原值（flip 与运动反向都会用到它）。
 *
 * @param {string} expression 表达式
 * @returns {string} 取反后的表达式
 */
function negateExpression(expression) {
  const value = String(expression).trim();
  if (!/[0-9]/.test(value)) {
    return value;
  }

  const wrapped = value.startsWith('(') && value.endsWith(')');
  const inner = wrapped ? value.slice(1, -1) : value;
  const tokens = inner.match(/[+-]?[^+-]+/g);
  if (!tokens || !tokens.length) {
    return value;
  }

  let rebuilt = '';
  tokens.forEach((token, index) => {
    const sign = token[0] === '+' || token[0] === '-' ? token[0] : '+';
    const body = sign === '+' || sign === '-' ? token.slice(1) : token;
    const flipped = sign === '+' ? '-' : '+';
    if (index === 0) {
      rebuilt += (flipped === '-' ? '-' : '') + body;
    } else {
      rebuilt += flipped + body;
    }
  });

  return wrapped ? `(${rebuilt})` : rebuilt;
}

/**
 * 取反属性值里的表达式（只认带括号的写法）。
 *
 * 样本里的 from/to 属性值写成 `(-#ppt_w/2)` 这种带括号的形式 ——
 * 反向运动要交换 from/to，方向旋钮要把括号里的偏移取反。
 *
 * @param {string} block 行为节点
 * @param {Array<string>} names 属性名
 * @returns {string} 改写后的块
 */
function negateAttributeExpressions(block, names) {
  const pattern = new RegExp(`\\s(${names.join('|')})="([^"]*)"`, 'g');
  return block.replace(pattern, (full, name, value) => {
    const trimmed = value.trim();
    if (!trimmed.startsWith('(') || !trimmed.endsWith(')')) {
      return full;
    }
    return ` ${name}="${negateExpression(value)}"`;
  });
}

/**
 * 互换 `<p:anim>` 的 `from` 与 `to` 属性值。
 *
 * @param {string} block 行为节点
 * @returns {string} 改写后的块
 */
function swapFromToAttributes(block) {
  const from = /\sfrom="([^"]*)"/.exec(block);
  const to = /\sto="([^"]*)"/.exec(block);
  if (!from || !to) {
    return block;
  }
  let out = block.replace(/\sfrom="[^"]*"/, ` from="${to[1]}"`);
  out = out.replace(/\sto="[^"]*"/, ` to="${from[1]}"`);
  return out;
}

/**
 * 取反 `<p:anim by="...">` 的增量。
 *
 * @param {string} block 行为节点
 * @returns {string} 改写后的块
 */
function negateByAttribute(block) {
  const by = /\sby="([^"]*)"/.exec(block);
  if (!by) {
    return block;
  }
  return block.replace(/\sby="[^"]*"/, ` by="${negateExpression(by[1])}"`);
}

/**
 * 把 `<p:tavLst>` 里的取值序列逆序（每个 `<p:tav>` 保留自己的 `tm`）。
 *
 * @param {string} block 行为节点
 * @returns {string} 改写后的块
 */
function reverseTavValues(block) {
  return block.replace(/<p:tavLst>([\s\S]*?)<\/p:tavLst>/g, (full, inner) => {
    const tavRe = /<p:tav\b([^>]*)>([\s\S]*?)<\/p:tav>/g;
    const parts = [];
    let match = tavRe.exec(inner);
    while (match !== null) {
      parts.push({ open: match[1], body: match[2] });
      match = tavRe.exec(inner);
    }
    if (parts.length < 2) {
      return full;
    }
    const bodies = parts.map((part) => part.body).reverse();
    let rebuilt = '';
    for (let i = 0; i < parts.length; i += 1) {
      rebuilt += `<p:tav${parts[i].open}>${bodies[i]}</p:tav>`;
    }
    return `<p:tavLst>${rebuilt}</p:tavLst>`;
  });
}

/**
 * 互换 `<p:animScale>` / `<p:animRot>` 的 `<p:from>` 与 `<p:to>` 子元素。
 *
 * @param {string} block 行为节点
 * @returns {string} 改写后的块
 */
function swapFromToElements(block) {
  const from = /<p:from\b[^>]*\/>/.exec(block);
  const to = /<p:to\b[^>]*\/>/.exec(block);
  if (!from || !to) {
    return block;
  }
  let out = block.replace(from[0], '@@FROM@@');
  out = out.replace(to[0], from[0]);
  out = out.replace('@@FROM@@', to[0]);
  return out;
}

/**
 * 取反 `<p:animRot>` 的 `<p:by x="..." y="..."/>`。
 *
 * @param {string} block 行为节点
 * @returns {string} 改写后的块
 */
function negateByElements(block) {
  return block.replace(/<p:by\b[^>]*\/>/g, (full) => {
    let out = full;
    out = out.replace(/="(-?\d*\.?\d+)"/g, (match, number) => `="${formatNumber(-Number(number))}"`);
    return out;
  });
}

/**
 * 把连续的 `<p:animScale>` 序列逆序。
 *
 * 弹跳（`entr:26:0`）的挤压-拉伸是一串 to-only 的 `<p:animScale>`：
 * 入场是「压扁 → 弹回」，退场就该倒着播，于是逆序这一串即可。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的文本
 */
function reverseAnimScaleRuns(xml) {
  const runRe = /(?:\s*<p:animScale\b[^>]*>[\s\S]*?<\/p:animScale>)+/g;
  return xml.replace(runRe, (run) => {
    // split 带上捕获组 ⇒ 偶数位是块、奇数位是块之间的分隔空白。
    const segments = run.split(/(<p:animScale\b[^>]*>[\s\S]*?<\/p:animScale>)/);
    const blocks = segments.filter((segment, index) => index % 2 === 1);
    if (blocks.length < 2) {
      return run;
    }
    let cursor = 0;
    return segments
      .map((segment, index) => (index % 2 === 1 ? blocks[blocks.length - 1 - cursor++] : segment))
      .join('');
  });
}

/**
 * 行为反向：把入场运动倒过来播。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的文本
 */
function reverseMotion(xml) {
  let out = xml.replace(/<p:(anim|animScale|animRot|animMotion)\b[^>]*>[\s\S]*?<\/p:\1>/g, (block, tag) => {
    let result = block;
    if (tag === 'anim' || tag === 'animMotion') {
      result = swapFromToAttributes(result);
      result = negateByAttribute(result);
    } else {
      result = swapFromToElements(result);
      result = negateByElements(result);
    }
    result = reverseTavValues(result);
    return result;
  });
  out = reverseAnimScaleRuns(out);
  return out;
}

/**
 * 方向旋钮：flip / swap / scale。
 *
 * 旋钮先作用在「入场方向」的取值上，之后才做运动反向 ——
 * 于是退场方向 = 入场方向的反向（flip / swap 再翻一次）。
 *
 * @param {string} xml 模板文本
 * @param {Object} options 变体选项
 * @returns {string} 改写后的文本
 */
function applyOrientation(xml, options) {
  let out = options.swap ? swapAxes(xml) : xml;

  const flip = options.flip || '';
  const scale = options.scale;

  out = out.replace(/<p:(anim|animScale|animRot|animMotion)\b[^>]*>[\s\S]*?<\/p:\1>/g, (block) => {
    const attrName = attrNameOf(block);
    const axis = attrName === 'ppt_x' ? 'x' : attrName === 'ppt_y' ? 'y' : '';
    if (!axis) {
      return block;
    }
    let result = block;
    if (flip.indexOf(axis) !== -1) {
      result = transformOffsets(result, axis, 'flip', 1);
      result = negateAttributeExpressions(result, ['from', 'to']);
      result = negateAttributeExpressions(result, ['by']);
    }
    if (scale && scale.axis === axis) {
      result = transformOffsets(result, axis, 'scale', scale.factor);
    }
    return result;
  });

  return out;
}

/**
 * 过滤器的方向取反（擦除方向与入场相反）。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的文本
 */
function reverseFilterDirection(xml) {
  return xml.replace(/filter="([^"]*)"/g, (full, value) => {
    const reversed = value.replace(/\(([^)]*)\)/, (match, inner) => {
      const key = inner.trim().toLowerCase();
      return FILTER_DIRECTIONS[key] ? `(${FILTER_DIRECTIONS[key]})` : match;
    });
    return `filter="${reversed}"`;
  });
}

/**
 * 覆盖 `<p:animEffect>` 的过滤器（fxWheelOut2/4/8 的扇区数）。
 *
 * @param {string} xml 模板文本
 * @param {string} filter 新的过滤器
 * @returns {string} 改写后的文本
 */
function overrideFilter(xml, filter) {
  return xml.replace(/filter="[^"]*"/, `filter="${filter}"`);
}

/**
 * 摘掉从入场模板继承来的「开头就置 visible」节点。
 *
 * 真实 PowerPoint 的退场效果（9 个真实样本，无一例外）**只有**结尾那一个
 * `style.visibility=hidden` 的 `<p:set>`，而且它的 `<p:cond delay>` 是
 * `dur - 1`（dur=500 → 499，dur=700 → 699）。开头那个 `visible` 是入场
 * 模板带来的 —— 留在退场模板里会在动画开始前就把形状摆成可见态，
 * 与真实产物不一致；更重要的是，如果把 hidden 放在开头，动画就会播在
 * 一个不可见的形状上，肉眼看就是「没效果」。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的文本
 */
function stripEntranceVisibilitySet(xml) {
  return xml.replace(/<p:set>[\s\S]*?<\/p:set>/g, (block) => {
    const isVisibility = /<p:attrName>style\.visibility<\/p:attrName>/.test(block);
    const isVisible = /<p:strVal val="visible"\/>/.test(block);
    return isVisibility && isVisible ? '' : block;
  });
}

/**
 * 在行为树末尾追加终态隐藏节点。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的文本
 */
function appendTerminalHide(xml) {
  const marker = '</p:childTnLst>';
  const at = xml.indexOf(marker);
  if (at === -1) {
    throw new Error('ERROR: the source template carries no inner <p:childTnLst>');
  }
  const fragment = placeholderizeFragment(TERMINAL_HIDE_FRAGMENT);
  return xml.slice(0, at) + fragment + xml.slice(at);
}

/**
 * 把一条入场模板派生成一条退场模板。
 *
 * @param {string} sourceXml 源模板（已占位符化）
 * @param {Object} options 派生选项
 * @returns {string} 退场模板
 */
function deriveExitXml(sourceXml, options) {
  let xml = rewriteInnerCTn(sourceXml, options.presetSubtype);
  xml = xml.replace(/transition="in"/g, 'transition="out"');
  xml = applyOrientation(xml, options);
  xml = reverseMotion(xml);
  xml = reverseFilterDirection(xml);
  if (options.filter) {
    xml = overrideFilter(xml, options.filter);
  }
  xml = stripEntranceVisibilitySet(xml);
  xml = appendTerminalHide(xml);
  return xml;
}

/**
 * 从入场 / 强调模板池派生退场模板池。
 *
 * @param {Object<string,Object>} extracted 源模板池（presetKey → 模板）
 * @returns {Object<string,Object>} 退场模板池（presetKey → 模板）
 */
function deriveExitTemplates(extracted) {
  if (EXIT_VARIANTS.length !== EXPECTED_EXIT_COUNT) {
    throw new Error(
      `ERROR: the exit variant table carries ${EXIT_VARIANTS.length} entries (expected ${EXPECTED_EXIT_COUNT})`
    );
  }

  const candidates = EXIT_VARIANTS.map((variant) => ({ baseKey: variant.base, variantKey: variant.effect }));
  const presetKeys = assignPresetKeys(candidates);
  const templates = Object.create(null);

  for (const variant of EXIT_VARIANTS) {
    const source = extracted ? extracted[variant.base] : null;
    if (!source) {
      throw new Error(`ERROR: exit variant "${variant.effect}" has no source template "${variant.base}"`);
    }

    const presetKey = presetKeys[variant.effect];
    const parts = presetKey.split(':');
    const presetId = Number(parts[1]);
    const presetSubtype = Number(parts[2]);

    const xml = deriveExitXml(source.xml, {
      presetId,
      presetSubtype,
      flip: variant.flip,
      swap: variant.swap,
      scale: variant.scale,
      filter: variant.filter,
    });

    // 派生结果也要过同一道闸门 —— 派生坏了就修派生逻辑。
    assertTemplate(xml, { key: presetKey, hasGrpId: source.hasGrpId });

    templates[presetKey] = {
      presetKey,
      presetClass: 'exit',
      presetId,
      presetSubtype,
      hasGrpId: source.hasGrpId,
      xml,
      source: 'derived',
      sourcePresetKey: variant.base,
      defaultDuration: FX_EFFECTS.indexOf(variant.effect) !== -1 ? FX_DURATION : DEFAULT_DURATION,
      hasFormula: xml.indexOf('fmla="') !== -1,
    };
  }

  const count = Object.keys(templates).length;
  if (count !== EXPECTED_EXIT_COUNT) {
    throw new Error(`ERROR: derived ${count} exit templates (expected ${EXPECTED_EXIT_COUNT})`);
  }

  return templates;
}

// ───────────────────────────────────────────────────────────────────────────
// 方向变体（计划 02-03 Task 1 / D-09）
// ───────────────────────────────────────────────────────────────────────────

/**
 * 方向变体表里的条目数（派生 28 条）。
 *
 * 计划 02-03 锁定的方向变体总数是 30 条 = 这里的 28 条派生件
 * + 2 条手写的翻转降级体（entr:30:5 / entr:30:6，在
 * scripts/handwritten-templates.cjs 里）。
 */
const EXPECTED_DERIVED_DIRECTION_COUNT = 28;

/**
 * 方向变体总数（计划 02-03 锁定 30 条）。
 */
const EXPECTED_DIRECTION_COUNT = 30;

/**
 * 方向变体表。
 *
 * 每条记录写清三件事：
 *   - `base`：来源模板（样本抽取件）的 presetKey；
 *   - `presetKey`：变体自己的 presetKey —— 工程命名
 *     `class:<base 的 presetID>:<该 presetID 既有最大 subtype + 1 起递增>`；
 *   - `transform` + `params`：对来源模板正文做的确定性改写。
 *
 * 方向判读统一按文档 animation-format.md §9.2（D-18 唯一权威源）：
 *   - 纵向后缀 Up/Down = 元素的移动方向（Up ⇒ 起点在 +ppt_y 侧 ⇒ 元素向上移动）；
 *   - 水平后缀 Left/Right = 来源侧（Left ⇒ 起点在 -ppt_x 侧 ⇒ 元素向 +x 移动）。
 *
 * 判定依据只能是模板正文里 `#ppt_x` / `#ppt_y` 的 from→to 相对偏移 ——
 * 每条的偏移都写进注册表 note，测试会拿 note 与正文反算的移动向量比对。
 */
const DIRECTION_VARIANTS = [
  // ── 弹跳族（bounceIn*）：基础体 entr:26:0，只改位移分量的起点偏移；
  //    4 条 fmla 弹跳弧线一个字节都不动。
  { effect: 'bounceInLeft', base: 'entr:26:0', presetKey: 'entr:26:1', transform: 'travel', params: { from: { ppt_x: '#ppt_x-0.25' } } },
  { effect: 'bounceInRight', base: 'entr:26:0', presetKey: 'entr:26:2', transform: 'travel', params: { from: { ppt_x: '#ppt_x+0.25' } } },
  { effect: 'bounceInUp', base: 'entr:26:0', presetKey: 'entr:26:3', transform: 'bounceVertical', params: { from: '#ppt_y+0.25' } },
  { effect: 'bounceInDown', base: 'entr:26:0', presetKey: 'entr:26:4', transform: 'bounceVertical', params: { from: '#ppt_y-0.25' } },

  // ── 浮现线性族（fadeIn*）：entr:40:0 是横向位移体，entr:42:0 是纵向位移体。
  { effect: 'fadeInLeft', base: 'entr:40:0', presetKey: 'entr:40:1', transform: 'travel', params: { from: { ppt_x: '#ppt_x-.1' } } },
  { effect: 'fadeInRight', base: 'entr:40:0', presetKey: 'entr:40:2', transform: 'travel', params: { from: { ppt_x: '#ppt_x+.1' } } },
  { effect: 'fadeInUp', base: 'entr:42:0', presetKey: 'entr:42:1', transform: 'travel', params: { from: { ppt_y: '#ppt_y+.1' } } },
  { effect: 'fadeInDown', base: 'entr:42:0', presetKey: 'entr:42:2', transform: 'travel', params: { from: { ppt_y: '#ppt_y-.1' } } },

  // ── 浮现角落族（fadeIn*）：起点落在对应角上（横竖各走一份偏移）。
  { effect: 'fadeInTopLeft', base: 'entr:40:0', presetKey: 'entr:40:3', transform: 'travel', params: { from: { ppt_x: '#ppt_x-.1', ppt_y: '#ppt_y-.1' } } },
  { effect: 'fadeInTopRight', base: 'entr:40:0', presetKey: 'entr:40:4', transform: 'travel', params: { from: { ppt_x: '#ppt_x+.1', ppt_y: '#ppt_y-.1' } } },
  { effect: 'fadeInBottomLeft', base: 'entr:40:0', presetKey: 'entr:40:5', transform: 'travel', params: { from: { ppt_x: '#ppt_x-.1', ppt_y: '#ppt_y+.1' } } },
  { effect: 'fadeInBottomRight', base: 'entr:40:0', presetKey: 'entr:40:6', transform: 'travel', params: { from: { ppt_x: '#ppt_x+.1', ppt_y: '#ppt_y+.1' } } },

  // ── 浮现长距族（fadeIn*Big）：长距写成样本自己的相对因子形式
  //    （#ppt_x-2 / #ppt_y+2 一类），不写死像素。
  { effect: 'fadeInLeftBig', base: 'entr:40:0', presetKey: 'entr:40:7', transform: 'travel', params: { from: { ppt_x: '#ppt_x-2' } } },
  { effect: 'fadeInRightBig', base: 'entr:40:0', presetKey: 'entr:40:8', transform: 'travel', params: { from: { ppt_x: '#ppt_x+2' } } },
  { effect: 'fadeInUpBig', base: 'entr:42:0', presetKey: 'entr:42:3', transform: 'travel', params: { from: { ppt_y: '#ppt_y+2' } } },
  { effect: 'fadeInDownBig', base: 'entr:42:0', presetKey: 'entr:42:4', transform: 'travel', params: { from: { ppt_y: '#ppt_y-2' } } },

  // ── 旋转角落族（rotateIn*）：基础体 entr:30:0（旋转 + 淡入 + 位移）。
  //    角度按文档统一成 45°（§9.4 由本项目接管上角支点），位移向量指向该角。
  { effect: 'rotateInDownLeft', base: 'entr:30:0', presetKey: 'entr:30:1', transform: 'rotateCorner', params: { rotation: '-45', from: { ppt_x: '#ppt_x+0.4', ppt_y: '#ppt_y-0.4' }, mid: { ppt_x: '#ppt_x-0.05', ppt_y: '#ppt_y+0.1' } } },
  { effect: 'rotateInDownRight', base: 'entr:30:0', presetKey: 'entr:30:2', transform: 'rotateCorner', params: { rotation: '45', from: { ppt_x: '#ppt_x-0.4', ppt_y: '#ppt_y-0.4' }, mid: { ppt_x: '#ppt_x+0.05', ppt_y: '#ppt_y+0.1' } } },
  { effect: 'rotateInUpLeft', base: 'entr:30:0', presetKey: 'entr:30:3', transform: 'rotateCorner', params: { rotation: '45', from: { ppt_x: '#ppt_x+0.4', ppt_y: '#ppt_y+0.4' }, mid: { ppt_x: '#ppt_x-0.05', ppt_y: '#ppt_y-0.1' } } },
  { effect: 'rotateInUpRight', base: 'entr:30:0', presetKey: 'entr:30:4', transform: 'rotateCorner', params: { rotation: '-45', from: { ppt_x: '#ppt_x-0.4', ppt_y: '#ppt_y+0.4' }, mid: { ppt_x: '#ppt_x+0.05', ppt_y: '#ppt_y-0.1' } } },

  // ── 缩放方向族（zoomIn*）：基础体 entr:54:0。宽度改成
  //    「原大小 → 10% → 原大小」的三关键帧（先缩小 → 位移 → 再放大），
  //    位移落在对应轴上，另一轴保持静止。
  { effect: 'zoomInLeft', base: 'entr:54:0', presetKey: 'entr:54:1', transform: 'zoom', params: { table: [{ tm: 0, value: '#ppt_w' }, { tm: 50000, value: '#ppt_w*0.1' }, { tm: 100000, value: '#ppt_w' }], from: { ppt_x: '#ppt_x-.2', ppt_y: '#ppt_y' } } },
  { effect: 'zoomInRight', base: 'entr:54:0', presetKey: 'entr:54:2', transform: 'zoom', params: { table: [{ tm: 0, value: '#ppt_w' }, { tm: 50000, value: '#ppt_w*0.1' }, { tm: 100000, value: '#ppt_w' }], from: { ppt_x: '#ppt_x+.2', ppt_y: '#ppt_y' } } },
  { effect: 'zoomInUp', base: 'entr:54:0', presetKey: 'entr:54:3', transform: 'zoom', params: { table: [{ tm: 0, value: '#ppt_w' }, { tm: 50000, value: '#ppt_w*0.1' }, { tm: 100000, value: '#ppt_w' }], from: { ppt_x: '#ppt_x', ppt_y: '#ppt_y+.2' } } },
  { effect: 'zoomInDown', base: 'entr:54:0', presetKey: 'entr:54:4', transform: 'zoom', params: { table: [{ tm: 0, value: '#ppt_w' }, { tm: 50000, value: '#ppt_w*0.1' }, { tm: 100000, value: '#ppt_w' }], from: { ppt_x: '#ppt_x', ppt_y: '#ppt_y-.2' } } },

  // ── 滑入族（slideIn*）：基础体 entr:2:4（纯位移，不改透明度）。
  //    横向变体把纵向位移分量改写成横向，Down 变体把纵向位移改成向下来。
  { effect: 'slideInLeft', base: 'entr:2:4', presetKey: 'entr:2:5', transform: 'travel', params: { from: { ppt_x: '-1-#ppt_w/2', ppt_y: '#ppt_y' } } },
  { effect: 'slideInRight', base: 'entr:2:4', presetKey: 'entr:2:6', transform: 'travel', params: { from: { ppt_x: '1+#ppt_w/2', ppt_y: '#ppt_y' } } },
  { effect: 'slideInDown', base: 'entr:2:4', presetKey: 'entr:2:7', transform: 'travel', params: { from: { ppt_x: '#ppt_x', ppt_y: '-1-#ppt_h/2' } } },

  // ── 飞入镜像（lightSpeedInRight）：基础体 entr:34:0 的横向镜像 + 反向斜切。
  { effect: 'lightSpeedInRight', base: 'entr:34:0', presetKey: 'entr:34:1', transform: 'lightSpeedMirror', params: {} },
];

/**
 * 找出正文里针对某个属性的所有 `<p:anim>` 块。
 *
 * @param {string} xml 模板文本
 * @param {string} attrName 属性名（ppt_x / ppt_y / style.rotation / xshear …）
 * @returns {Array<{start:number,end:number,block:string}>} 块的位置与正文
 */
function findAnimBlocks(xml, attrName) {
  const blocks = [];
  const re = /<p:anim\b[^>]*>[\s\S]*?<\/p:anim>/g;
  let match = re.exec(xml);
  while (match !== null) {
    if (attrNameOf(match[0]) === attrName) {
      blocks.push({ start: match.index, end: match.index + match[0].length, block: match[0] });
    }
    match = re.exec(xml);
  }
  return blocks;
}

/**
 * 改写某个 `<p:anim>` 块里靠前的若干个关键帧取值。
 *
 * 带 `fmla=` 的关键帧原样保留 —— 弹跳模板的 4 条公式必须逐字节不变。
 *
 * @param {string} block 行为节点
 * @param {Array<string>} values 取值序列（按关键帧顺序）
 * @returns {string} 改写后的块
 */
function setTavValues(block, values) {
  let seen = 0;
  return block.replace(/<p:tav\b([^>]*)>([\s\S]*?)<\/p:tav>/g, (full, open, body) => {
    if (seen >= values.length || /\bfmla=/.test(open)) {
      return full;
    }
    const value = values[seen];
    seen += 1;
    const replaced = body.replace(/<p:(?:strVal|fltVal)\b[^>]*\/>/, `<p:strVal val="${value}"/>`);
    return `<p:tav${open}>${replaced}</p:tav>`;
  });
}

/**
 * 改写某个属性上第 occurrence 个 `<p:anim>` 块的关键帧取值。
 *
 * @param {string} xml 模板文本
 * @param {string} attrName 属性名
 * @param {number} occurrence 第几个同名块（0 起）
 * @param {Array<string>} values 取值序列
 * @returns {string} 改写后的模板文本
 */
function setAxisTavValues(xml, attrName, occurrence, values) {
  const blocks = findAnimBlocks(xml, attrName);
  const target = blocks[occurrence];
  if (!target) {
    throw new Error(`ERROR: no <p:anim> block for "${attrName}" (occurrence ${occurrence})`);
  }
  const next = setTavValues(target.block, values);
  return xml.slice(0, target.start) + next + xml.slice(target.end);
}

/**
 * 替换某个属性上第 occurrence 个 `<p:anim>` 块的关键帧表。
 *
 * @param {string} xml 模板文本
 * @param {string} attrName 属性名
 * @param {number} occurrence 第几个同名块（0 起）
 * @param {Array<{tm:number,value:string}>} entries 关键帧表
 * @returns {string} 改写后的模板文本
 */
function setAxisTavTable(xml, attrName, occurrence, entries) {
  const blocks = findAnimBlocks(xml, attrName);
  const target = blocks[occurrence];
  if (!target) {
    throw new Error(`ERROR: no <p:anim> block for "${attrName}" (occurrence ${occurrence})`);
  }
  const table = entries
    .map((entry) => `<p:tav tm="${entry.tm}"><p:val><p:strVal val="${entry.value}"/></p:val></p:tav>`)
    .join('');
  const next = target.block.replace(/<p:tavLst>[\s\S]*?<\/p:tavLst>/, `<p:tavLst>${table}</p:tavLst>`);
  return xml.slice(0, target.start) + next + xml.slice(target.end);
}

/**
 * 改写内层 `<p:cTn>` 的 presetSubtype（其它属性一律不动）。
 *
 * @param {string} xml 模板文本
 * @param {number} presetSubtype 新的 subtype
 * @returns {string} 改写后的文本
 */
function setInnerPresetSubtype(xml, presetSubtype) {
  const inner = findInnerCTn(xml);
  if (!inner) {
    throw new Error('ERROR: the source template carries no inner <p:cTn>');
  }
  const tag = inner.tag.replace(/presetSubtype="[^"]*"/, `presetSubtype="${presetSubtype}"`);
  return xml.slice(0, inner.start) + tag + xml.slice(inner.end);
}

/**
 * 位移族变换：改写各轴的起点偏移（from→to 的第一个关键帧）。
 *
 * @param {string} xml 模板文本
 * @param {{from:Object<string,string>}} params 起点偏移表
 * @returns {string} 改写后的模板文本
 */
function transformTravel(xml, params) {
  let out = xml;
  for (const attrName of Object.keys(params.from)) {
    out = setAxisTavValues(out, attrName, 0, [params.from[attrName]]);
  }
  return out;
}

/**
 * 弹跳纵向变体：把横向位移分量改写成纵向位移分量。
 *
 * 位移动画挪到 4 条 fmla 弧线之后（它是最后一条写 ppt_y 的动画），
 * fmla 的取值一个字节都不动。
 *
 * @param {string} xml 模板文本
 * @param {{from:string}} params 起点偏移
 * @returns {string} 改写后的模板文本
 */
function transformBounceVertical(xml, params) {
  const blocks = findAnimBlocks(xml, 'ppt_x');
  const travel = blocks[0];
  if (!travel) {
    throw new Error('ERROR: the bounce base carries no <p:anim> block for "ppt_x"');
  }
  let moved = travel.block.replace('<p:attrName>ppt_x</p:attrName>', '<p:attrName>ppt_y</p:attrName>');
  moved = setTavValues(moved, [params.from, '#ppt_y']);

  let out = xml.slice(0, travel.start) + xml.slice(travel.end);
  const scaleAt = out.indexOf('<p:animScale');
  if (scaleAt === -1) {
    throw new Error('ERROR: the bounce base carries no <p:animScale> run');
  }
  return out.slice(0, scaleAt) + moved + out.slice(scaleAt);
}

/**
 * 旋转角落变体：角度改成 45°，位移向量指向该角。
 *
 * @param {string} xml 模板文本
 * @param {Object} params 角度与起点 / 中途偏移
 * @returns {string} 改写后的模板文本
 */
function transformRotateCorner(xml, params) {
  let out = setAxisTavValues(xml, 'style.rotation', 0, [params.rotation]);
  for (const attrName of Object.keys(params.from)) {
    out = setAxisTavValues(out, attrName, 0, [params.from[attrName], params.mid[attrName]]);
    out = setAxisTavValues(out, attrName, 1, [params.mid[attrName]]);
  }
  return out;
}

/**
 * 缩放方向变体：宽度改成三关键帧，再叠加对应轴的位移。
 *
 * @param {string} xml 模板文本
 * @param {Object} params 关键帧表与起点偏移
 * @returns {string} 改写后的模板文本
 */
function transformZoom(xml, params) {
  let out = setAxisTavTable(xml, 'ppt_w', 0, params.table);
  for (const attrName of Object.keys(params.from)) {
    out = setAxisTavValues(out, attrName, 0, [params.from[attrName]]);
  }
  return out;
}

/**
 * 飞入镜像：横向位移取镜像，斜切方向取反（文档：反向 30° 斜切）。
 *
 * @param {string} xml 模板文本
 * @returns {string} 改写后的模板文本
 */
function transformLightSpeedMirror(xml) {
  const blocks = [];
  const re = /<p:anim\b[^>]*>[\s\S]*?<\/p:anim>/g;
  let match = re.exec(xml);
  while (match !== null) {
    blocks.push({ start: match.index, end: match.index + match[0].length, block: match[0] });
    match = re.exec(xml);
  }

  let out = xml;
  for (let i = blocks.length - 1; i >= 0; i -= 1) {
    const entry = blocks[i];
    const name = attrNameOf(entry.block);
    let next = entry.block;
    if (name === 'ppt_x' && /\sfrom="/.test(entry.block)) {
      next = next.replace(/\sfrom="[^"]*"/, ' from="(#ppt_w/2)"').replace(/\sto="[^"]*"/, ' to="(#ppt_x)"');
    } else if (name === 'xshear') {
      next = next.replace(/\sto="[^"]*"/, ' to="1.0"');
    } else if (name === 'ppt_x' && /\sby="/.test(entry.block)) {
      next = next.replace(/\sby="[^"]*"/, ' by="(-#ppt_h/3-#ppt_w*0.1)"');
    }
    if (next !== entry.block) {
      out = out.slice(0, entry.start) + next + out.slice(entry.end);
    }
  }
  return out;
}

/**
 * 方向变体变换表。
 */
const DIRECTION_TRANSFORMS = {
  travel: transformTravel,
  bounceVertical: transformBounceVertical,
  rotateCorner: transformRotateCorner,
  zoom: transformZoom,
  lightSpeedMirror: transformLightSpeedMirror,
};

/**
 * 从样本模板池派生方向变体模板池。
 *
 * 派生件与抽取件走同一道占位符化 + assertTemplate 闸门（D-03）：
 * 派生坏了就修派生逻辑，不许放宽断言。
 *
 * @param {Object<string,Object>} extracted 源模板池（presetKey → 模板）
 * @returns {Object<string,Object>} 方向变体模板池（presetKey → 模板）
 */
function deriveDirectionVariants(extracted) {
  if (DIRECTION_VARIANTS.length !== EXPECTED_DERIVED_DIRECTION_COUNT) {
    throw new Error(
      `ERROR: the direction variant table carries ${DIRECTION_VARIANTS.length} entries (expected ${EXPECTED_DERIVED_DIRECTION_COUNT})`
    );
  }

  const templates = Object.create(null);

  for (const variant of DIRECTION_VARIANTS) {
    const source = extracted ? extracted[variant.base] : null;
    if (!source) {
      throw new Error(`ERROR: direction variant "${variant.effect}" has no source template "${variant.base}"`);
    }
    const transform = DIRECTION_TRANSFORMS[variant.transform];
    if (!transform) {
      throw new Error(`ERROR: direction variant "${variant.effect}" names an unknown transform "${variant.transform}"`);
    }

    const parts = variant.presetKey.split(':');
    const presetId = Number(parts[1]);
    const presetSubtype = Number(parts[2]);

    let xml = transform(source.xml, variant.params || {});
    xml = setInnerPresetSubtype(xml, presetSubtype);

    assertTemplate(xml, { key: variant.presetKey, hasGrpId: source.hasGrpId });

    templates[variant.presetKey] = {
      presetKey: variant.presetKey,
      presetClass: 'entr',
      presetId,
      presetSubtype,
      hasGrpId: source.hasGrpId,
      xml,
      source: 'derived',
      sourcePresetKey: variant.base,
      defaultDuration: DEFAULT_DURATION,
      hasFormula: xml.indexOf('fmla="') !== -1,
    };
  }

  const count = Object.keys(templates).length;
  if (count !== EXPECTED_DERIVED_DIRECTION_COUNT) {
    throw new Error(`ERROR: derived ${count} direction variants (expected ${EXPECTED_DERIVED_DIRECTION_COUNT})`);
  }

  return templates;
}

// ───────────────────────────────────────────────────────────────────────────
// 路径模板（计划 02-03 Task 2 / D-04）
// ───────────────────────────────────────────────────────────────────────────

/**
 * 路径模板的来源：样本里唯一带 `p:animMotion` 的入场模板。
 */
const PATH_SOURCE = 'entr:52:0';

/**
 * 路径模板池的条目数（计划锁定 1 条）。
 */
const EXPECTED_PATH_COUNT = 1;

/**
 * 把内层 `<p:cTn>` 的 presetClass 换成另一个类别。
 *
 * @param {string} xml 模板文本
 * @param {string} presetClass 新的 presetClass
 * @returns {string} 改写后的模板文本
 */
function rewriteInnerCTnClass(xml, presetClass) {
  const inner = findInnerCTn(xml);
  if (!inner) {
    throw new Error('ERROR: the source template carries no inner <p:cTn>');
  }
  const tag = inner.tag.replace(/presetClass="[^"]*"/, `presetClass="${presetClass}"`);
  return xml.slice(0, inner.start) + tag + xml.slice(inner.end);
}

/**
 * 从样本模板池派生路径模板池。
 *
 * 路径模板的骨架就是样本里那条 `p:animMotion`：路径载荷逐字节保留，
 * 只把内层 `<p:cTn>` 的 presetClass 换成 path（D-04：路径类不再是例外）。
 * `fill="hold"` 保留 —— 路径默认保持终态（D-23）。
 *
 * @param {Object<string,Object>} extracted 源模板池（presetKey → 模板）
 * @returns {Object<string,Object>} 路径模板池（presetKey → 模板）
 */
function derivePathTemplates(extracted) {
  const source = extracted ? extracted[PATH_SOURCE] : null;
  if (!source) {
    throw new Error(`ERROR: the path template has no source template "${PATH_SOURCE}"`);
  }

  const presetKey = 'path:52:0';
  const xml = rewriteInnerCTnClass(source.xml, 'path');
  assertTemplate(xml, { key: presetKey, hasGrpId: source.hasGrpId });

  const templates = Object.create(null);
  templates[presetKey] = {
    presetKey,
    presetClass: 'path',
    presetId: 52,
    presetSubtype: 0,
    hasGrpId: source.hasGrpId,
    xml,
    source: 'derived',
    sourcePresetKey: PATH_SOURCE,
    defaultDuration: FX_DURATION,
    hasFormula: xml.indexOf('fmla="') !== -1,
  };

  const count = Object.keys(templates).length;
  if (count !== EXPECTED_PATH_COUNT) {
    throw new Error(`ERROR: derived ${count} path templates (expected ${EXPECTED_PATH_COUNT})`);
  }

  return templates;
}

module.exports = {
  deriveExitTemplates,
  deriveExitXml,
  deriveDirectionVariants,
  derivePathTemplates,
  assignPresetKeys,
  placeholderizeFragment,
  EXIT_VARIANTS,
  DIRECTION_VARIANTS,
  TERMINAL_HIDE_FRAGMENT,
  EXPECTED_EXIT_COUNT,
  EXPECTED_DIRECTION_COUNT,
  EXPECTED_DERIVED_DIRECTION_COUNT,
  EXPECTED_PATH_COUNT,
};
