/**
 * 手写动画模板池（计划 02-03）。
 *
 * 规则（写在这里，生成器只认这一份）：
 *   1. 每条模板都是「样本原始形态」的 `<p:par>`：三层骨架（外层 delay=indefinite
 *      › 中层 delay=0 › 内层带 preset 信息 + iterate + 行为树）＋ 属性顺序、
 *      自闭合形式都跟样本一致。
 *   2. 手写件里**不写任何占位符**（`__ID__` / `__SPID__` / `__GRPID__` /
 *      `__NODETYPE__` / `__DUR__` / `__DELAY__`）—— 占位符化由生成器统一做，
 *      与样本抽取件走同一条路径（scripts/gen-animation-templates.cjs 的
 *      placeholderize），再过同一道 assertTemplate 闸门（D-03）。
 *   3. 手写件必须能被还原成「样本里也有的那种行为节点组合」；凡是自己发明的
 *      视觉近似，都要在注册表条目里标 match='approx'（需要时再标 degraded）
 *      并写清视觉依据（文档 animation-format.md 的哪一节）。
 *   4. 行为节点的时长写成字面值即可 —— 生成器会把它换成 `__DUR__`。
 *
 * 视觉依据（D-18：animation-format.md 是效果名的唯一权威源）：
 *   - flipInX / flipInY —— §4.1「翻转」：绕 X / Y 轴翻转 90°（带 400px 透视）。
 *     库内不生成 `p:scene3d` / `p:sp3d`，用「旋转 + 单轴压扁」近似 ⇒ 降级标注。
 *   - fxBlindsV / fxRandomBarsV / fxCheckerboardDown / fxWheelIn2/4/8 —— §4.1
 *     「百叶窗 / 随机线条 / 棋盘格 / 车轮」：滤镜串换成竖向或换扇区数。
 *   - fxPeek —— §4.1「窥视」：从一侧平移切入的同时裁剪窗口逐步打开。
 *     库内没有裁剪原语，用「平移 + 缩放开窗」近似 ⇒ 标注为近似实现。
 *   - shakeX / shakeY —— §4.3「晃动」：沿水平 / 垂直方向快速抖动 5 次（±10px）。
 *   - jello —— §4.3「晃动」：左右与上下的斜切形变，幅度逐渐衰减。
 *   - rubberBand —— §4.3「其他」：横向拉伸 125%、纵向压扁 75%，再交替回弹。
 *   - heartBeat —— §4.3「其他」：快速放大到 130% 两次再恢复。
 *   - bounce —— §4.3「其他」：原地上下弹跳两次（腾空拉长、落地压扁）。
 *   - flash —— §4.3「其他」：透明度在 0 与 1 之间快速切换两次。
 */

const DEFAULT_DURATION = 1000;
const FX_DURATION = 700;

/**
 * 拼一条三层骨架的手写模板。
 *
 * 骨架与样本逐字同构；`behaviours` 回调拿到一个分配 id 的函数，
 * 自己拼行为节点（属性顺序照样本）。
 *
 * @param {Object} options 选项
 * @param {number} options.idBase 起始 id
 * @param {number} options.presetId presetID
 * @param {string} options.presetClass presetClass
 * @param {number} options.presetSubtype presetSubtype
 * @param {number} options.grpId grpId
 * @param {boolean} options.withVisibility 是否带「显示出来」的 `<p:set>`
 * @param {Function} options.behaviours 行为节点拼接回调
 * @returns {string} 原始 `<p:par>` 文本
 */
function buildRawTemplate(options) {
  let nextId = options.idBase;
  const alloc = () => {
    nextId += 1;
    return String(nextId);
  };

  const outerId = alloc();
  const middleId = alloc();
  const innerId = alloc();

  const visibility = options.withVisibility
    ? `<p:set><p:cBhvr><p:cTn id="${alloc()}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>`
    : '';

  const behaviours = options.behaviours(alloc);

  return [
    '<p:par>',
    `<p:cTn id="${outerId}" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst>`,
    '<p:par>',
    `<p:cTn id="${middleId}" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst><p:childTnLst>`,
    '<p:par>',
    `<p:cTn id="${innerId}" presetID="${options.presetId}" presetClass="${options.presetClass}" presetSubtype="${options.presetSubtype}" fill="hold" grpId="${options.grpId}" nodeType="clickEffect">`,
    '<p:stCondLst><p:cond delay="0"/></p:stCondLst>',
    '<p:iterate type="lt"><p:tmPct val="0"/></p:iterate>',
    `<p:childTnLst>${visibility}${behaviours}</p:childTnLst>`,
    '</p:cTn></p:par>',
    '</p:childTnLst></p:cTn></p:par>',
    '</p:childTnLst></p:cTn></p:par>',
  ].join('');
}

/**
 * 拼一个属性动画（`<p:anim>`）节点。
 *
 * @param {Function} alloc id 分配函数
 * @param {Object} options 选项
 * @param {string} options.attrName 目标属性
 * @param {Array<{tm:number,value:string}>} options.table 关键帧表
 * @param {number} options.dur 时长
 * @param {number} [options.delay] 延迟
 * @param {string} [options.calcMode] 计算模式
 * @returns {string} 行为节点文本
 */
function animTav(alloc, options) {
  const delay = options.delay ? `<p:stCondLst><p:cond delay="${options.delay}"/></p:stCondLst>` : '';
  const tavs = options.table
    .map(
      (entry) =>
        `<p:tav tm="${entry.tm}"><p:val><p:strVal val="${entry.value}"/></p:val></p:tav>`
    )
    .join('');
  const calcMode = options.calcMode ? ` calcmode="${options.calcMode}"` : '';
  // 没有延迟条件时，`<p:cTn>` 是自闭合的 —— 与样本里的写法一致。
  const cTn = options.delay
    ? `<p:cTn id="${alloc()}" dur="${options.dur}" fill="hold">${delay}</p:cTn>`
    : `<p:cTn id="${alloc()}" dur="${options.dur}" fill="hold"/>`;
  return (
    `<p:anim${calcMode} valueType="num"><p:cBhvr>${cTn}` +
    `<p:tgtEl><p:spTgt spid="4"/></p:tgtEl>` +
    `<p:attrNameLst><p:attrName>${options.attrName}</p:attrName></p:attrNameLst></p:cBhvr>` +
    `<p:tavLst>${tavs}</p:tavLst></p:anim>`
  );
}

/**
 * 拼一个缩放动画（`<p:animScale>`）节点。
 *
 * @param {Function} alloc id 分配函数
 * @param {Object} options 选项
 * @param {number} options.fromX 起始宽度比例（100000 = 100%）
 * @param {number} options.fromY 起始高度比例
 * @param {number} options.toX 结束宽度比例
 * @param {number} options.toY 结束高度比例
 * @param {number} options.dur 时长
 * @param {number} [options.delay] 延迟
 * @returns {string} 行为节点文本
 */
function animScale(alloc, options) {
  const delay = options.delay ? `<p:stCondLst><p:cond delay="${options.delay}"/></p:stCondLst>` : '';
  // 没有延迟条件时，`<p:cTn>` 是自闭合的 —— 与样本里的写法一致。
  const cTn = options.delay
    ? `<p:cTn id="${alloc()}" dur="${options.dur}" fill="hold">${delay}</p:cTn>`
    : `<p:cTn id="${alloc()}" dur="${options.dur}" fill="hold"/>`;
  return (
    `<p:animScale><p:cBhvr>${cTn}` +
    `<p:tgtEl><p:spTgt spid="4"/></p:tgtEl></p:cBhvr>` +
    `<p:from x="${options.fromX}" y="${options.fromY}"/><p:to x="${options.toX}" y="${options.toY}"/></p:animScale>`
  );
}

/**
 * 旋转 + 单轴压扁（3D 翻转的二维近似）。
 *
 * @param {Function} alloc id 分配函数
 * @param {string} rotation 起始角度（度）
 * @param {string} axis 被压扁的轴（ppt_h / ppt_w）
 * @returns {string} 行为节点文本
 */
function flipBehaviours(alloc, rotation, axis) {
  const fade = `<p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="${alloc()}" dur="800"/><p:tgtEl><p:spTgt spid="4"/></p:tgtEl></p:cBhvr></p:animEffect>`;
  const spin = `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${alloc()}" dur="800" fill="hold"/><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>style.rotation</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="${rotation}"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0"/></p:val></p:tav></p:tavLst></p:anim>`;
  const squash = `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${alloc()}" dur="800" fill="hold"/><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>${axis}</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#${axis}*0.02"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#${axis}"/></p:val></p:tav></p:tavLst></p:anim>`;
  return fade + spin + squash;
}

/**
 * fx 家族的滤镜行为（`p:set` 由骨架负责，这里只给 `<p:animEffect>`）。
 *
 * @param {Function} alloc id 分配函数
 * @param {string} filter 滤镜串
 * @returns {string} 行为节点文本
 */
function fxFilterBehaviours(alloc, filter) {
  return (
    `<p:animEffect transition="in" filter="${filter}"><p:cBhvr><p:cTn id="${alloc()}" dur="${FX_DURATION}"/>` +
    `<p:tgtEl><p:spTgt spid="4"/></p:tgtEl></p:cBhvr></p:animEffect>`
  );
}

/**
 * 窥视：平移切入 + 裁剪窗口逐步打开。
 *
 * 库内没有裁剪原语，用「平移 + 缩放开窗」近似（§4.1「窥视」）。
 * 方向不进模板，走 §5.3 的 --ppt-peek-* 参数变量。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function peekBehaviours(alloc) {
  const travel = animTav(alloc, {
    attrName: 'ppt_x',
    dur: FX_DURATION,
    table: [
      { tm: 0, value: '#ppt_x-0.4' },
      { tm: 100000, value: '#ppt_x' },
    ],
  });
  const open = animScale(alloc, {
    fromX: 50000,
    fromY: 100000,
    toX: 100000,
    toY: 100000,
    dur: FX_DURATION,
  });
  return travel + open;
}

/**
 * 抖动：沿一个轴快速往返 5 次（±10px ≈ 1% 版面宽）。
 *
 * @param {Function} alloc id 分配函数
 * @param {string} attrName 目标轴（ppt_x / ppt_y）
 * @returns {string} 行为节点文本
 */
function shakeBehaviours(alloc, attrName) {
  const table = [{ tm: 0, value: `#${attrName}` }];
  const steps = 10;
  for (let i = 1; i < steps; i += 1) {
    const sign = i % 2 === 1 ? '-' : '+';
    table.push({ tm: i * 10000, value: `#${attrName}${sign}0.01` });
  }
  table.push({ tm: 100000, value: `#${attrName}` });
  return animTav(alloc, { attrName, dur: DEFAULT_DURATION, table });
}

/**
 * 果冻：非对称缩放 + 轻微旋转交替，幅度逐渐衰减。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function jelloBehaviours(alloc) {
  const scale = animTav(alloc, {
    attrName: 'ppt_w',
    dur: 250,
    table: [
      { tm: 0, value: '#ppt_w' },
      { tm: 50000, value: '#ppt_w*0.85' },
      { tm: 100000, value: '#ppt_w' },
    ],
  });
  const height = animTav(alloc, {
    attrName: 'ppt_h',
    dur: 250,
    table: [
      { tm: 0, value: '#ppt_h' },
      { tm: 50000, value: '#ppt_h*1.15' },
      { tm: 100000, value: '#ppt_h' },
    ],
  });
  const lean = `<p:animRot by="-240000"><p:cBhvr><p:cTn id="${alloc()}" dur="250" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot>`;
  const drift = `<p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="${alloc()}" dur="250" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="4"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_x-0.05"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim>`;
  return scale + height + lean + drift;
}

/**
 * 橡皮筋：横向拉伸 125% / 纵向压扁 75%，再交替回弹。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function rubberBandBehaviours(alloc) {
  const wide = animScale(alloc, {
    fromX: 100000,
    fromY: 100000,
    toX: 125000,
    toY: 75000,
    dur: 250,
  });
  const wideBack = animScale(alloc, {
    fromX: 125000,
    fromY: 75000,
    toX: 100000,
    toY: 100000,
    dur: 250,
    delay: 250,
  });
  const tall = animScale(alloc, {
    fromX: 100000,
    fromY: 100000,
    toX: 75000,
    toY: 125000,
    dur: 250,
    delay: 500,
  });
  const tallBack = animScale(alloc, {
    fromX: 75000,
    fromY: 125000,
    toX: 100000,
    toY: 100000,
    dur: 250,
    delay: 750,
  });
  return wide + wideBack + tall + tallBack;
}

/**
 * 心跳：快速放大到 130% 两次再恢复。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function heartBeatBehaviours(alloc) {
  const first = animTav(alloc, {
    attrName: 'ppt_w',
    dur: 250,
    table: [
      { tm: 0, value: '#ppt_w' },
      { tm: 50000, value: '#ppt_w*1.3' },
      { tm: 100000, value: '#ppt_w' },
    ],
  });
  const second = animTav(alloc, {
    attrName: 'ppt_w',
    dur: 250,
    delay: 350,
    table: [
      { tm: 0, value: '#ppt_w' },
      { tm: 50000, value: '#ppt_w*1.3' },
      { tm: 100000, value: '#ppt_w' },
    ],
  });
  return first + second;
}

/**
 * 弹跳：原地上下弹跳两次（腾空纵向拉长、落地纵向压扁）。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function bounceBehaviours(alloc) {
  const stretch = animScale(alloc, {
    fromX: 100000,
    fromY: 100000,
    toX: 100000,
    toY: 115000,
    dur: 200,
  });
  const hop = animTav(alloc, {
    attrName: 'ppt_y',
    dur: 200,
    table: [
      { tm: 0, value: '#ppt_y' },
      { tm: 100000, value: '#ppt_y-0.08' },
    ],
  });
  const squash = animScale(alloc, {
    fromX: 100000,
    fromY: 115000,
    toX: 105000,
    toY: 95000,
    dur: 200,
    delay: 200,
  });
  const back = animTav(alloc, {
    attrName: 'ppt_y',
    dur: 200,
    delay: 200,
    table: [
      { tm: 0, value: '#ppt_y-0.08' },
      { tm: 100000, value: '#ppt_y' },
    ],
  });
  return stretch + hop + squash + back;
}

/**
 * 闪光：透明度在 0 与 1 之间快速切换两次（离散插值）。
 *
 * @param {Function} alloc id 分配函数
 * @returns {string} 行为节点文本
 */
function flashBehaviours(alloc) {
  const tavs = [
    [0, 1],
    [25000, 0],
    [50000, 1],
    [75000, 0],
    [100000, 1],
  ]
    .map(
      (entry) =>
        `<p:tav tm="${entry[0]}"><p:val><p:fltVal val="${entry[1]}"/></p:val></p:tav>`
    )
    .join('');
  return (
    '<p:anim calcmode="discrete" valueType="num"><p:cBhvr override="childStyle">' +
    `<p:cTn id="${alloc()}" dur="${DEFAULT_DURATION}" fill="hold"/><p:tgtEl><p:spTgt spid="4"/></p:tgtEl>` +
    '<p:attrNameLst><p:attrName>style.opacity</p:attrName></p:attrNameLst></p:cBhvr>' +
    `<p:tavLst>${tavs}</p:tavLst></p:anim>`
  );
}

/**
 * 手写模板池：presetKey → 原始 `<p:par>` 文本。
 */
const HANDWRITTEN_TEMPLATES = {
  // ── 翻转（§4.1）：flipInX 绕 X 轴 ⇒ 纵向（ppt_h）压扁；flipInY 绕 Y 轴 ⇒ 横向（ppt_w）压扁。
  'entr:30:5': buildRawTemplate({
    idBase: 900,
    presetId: 30,
    presetClass: 'entr',
    presetSubtype: 5,
    grpId: 100,
    withVisibility: true,
    behaviours: (alloc) => flipBehaviours(alloc, '-90', 'ppt_h'),
  }),
  'entr:30:6': buildRawTemplate({
    idBase: 920,
    presetId: 30,
    presetClass: 'entr',
    presetSubtype: 6,
    grpId: 101,
    withVisibility: true,
    behaviours: (alloc) => flipBehaviours(alloc, '90', 'ppt_w'),
  }),

  // ── fx 家族（§4.1）：滤镜串换向 / 换扇区数。方向与角度只走 §5.3 的参数变量，
  //    不另开模板（OQ-13 / D-20）。
  'entr:3:11': buildRawTemplate({
    idBase: 940,
    presetId: 3,
    presetClass: 'entr',
    presetSubtype: 11,
    grpId: 102,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'blinds(vertical)'),
  }),
  'entr:14:11': buildRawTemplate({
    idBase: 960,
    presetId: 14,
    presetClass: 'entr',
    presetSubtype: 11,
    grpId: 103,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'randombar(vertical)'),
  }),
  'entr:5:11': buildRawTemplate({
    idBase: 980,
    presetId: 5,
    presetClass: 'entr',
    presetSubtype: 11,
    grpId: 104,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'checkerboard(down)'),
  }),
  'entr:21:2': buildRawTemplate({
    idBase: 1000,
    presetId: 21,
    presetClass: 'entr',
    presetSubtype: 2,
    grpId: 105,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'wheel(2)'),
  }),
  'entr:21:3': buildRawTemplate({
    idBase: 1020,
    presetId: 21,
    presetClass: 'entr',
    presetSubtype: 3,
    grpId: 106,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'wheel(4)'),
  }),
  'entr:21:4': buildRawTemplate({
    idBase: 1040,
    presetId: 21,
    presetClass: 'entr',
    presetSubtype: 4,
    grpId: 107,
    withVisibility: true,
    behaviours: (alloc) => fxFilterBehaviours(alloc, 'wheel(8)'),
  }),
  'entr:60:0': buildRawTemplate({
    idBase: 1060,
    presetId: 60,
    presetClass: 'entr',
    presetSubtype: 0,
    grpId: 108,
    withVisibility: true,
    behaviours: (alloc) => peekBehaviours(alloc),
  }),

  // ── 强调家族（§4.3）：强调不改位置，动完回到原处。
  'emph:32:1': buildRawTemplate({
    idBase: 1100,
    presetId: 32,
    presetClass: 'emph',
    presetSubtype: 1,
    grpId: 109,
    withVisibility: false,
    behaviours: (alloc) => shakeBehaviours(alloc, 'ppt_x'),
  }),
  'emph:32:2': buildRawTemplate({
    idBase: 1120,
    presetId: 32,
    presetClass: 'emph',
    presetSubtype: 2,
    grpId: 110,
    withVisibility: false,
    behaviours: (alloc) => shakeBehaviours(alloc, 'ppt_y'),
  }),
  'emph:36:1': buildRawTemplate({
    idBase: 1140,
    presetId: 36,
    presetClass: 'emph',
    presetSubtype: 1,
    grpId: 111,
    withVisibility: false,
    behaviours: (alloc) => jelloBehaviours(alloc),
  }),
  'emph:14:1': buildRawTemplate({
    idBase: 1160,
    presetId: 14,
    presetClass: 'emph',
    presetSubtype: 1,
    grpId: 112,
    withVisibility: false,
    behaviours: (alloc) => rubberBandBehaviours(alloc),
  }),
  'emph:6:1': buildRawTemplate({
    idBase: 1180,
    presetId: 6,
    presetClass: 'emph',
    presetSubtype: 1,
    grpId: 113,
    withVisibility: false,
    behaviours: (alloc) => bounceBehaviours(alloc),
  }),
  'emph:6:2': buildRawTemplate({
    idBase: 1200,
    presetId: 6,
    presetClass: 'emph',
    presetSubtype: 2,
    grpId: 114,
    withVisibility: false,
    behaviours: (alloc) => heartBeatBehaviours(alloc),
  }),
  'emph:10:1': buildRawTemplate({
    idBase: 1220,
    presetId: 10,
    presetClass: 'emph',
    presetSubtype: 1,
    grpId: 115,
    withVisibility: false,
    behaviours: (alloc) => flashBehaviours(alloc),
  }),
};

/**
 * 手写模板的元信息（默认时长按 D-23：animate.css 家族 1000ms、fx* 家族 700ms）。
 */
const HANDWRITTEN_META = {
  'entr:30:5': { defaultDuration: DEFAULT_DURATION },
  'entr:30:6': { defaultDuration: DEFAULT_DURATION },
  'entr:3:11': { defaultDuration: FX_DURATION },
  'entr:14:11': { defaultDuration: FX_DURATION },
  'entr:5:11': { defaultDuration: FX_DURATION },
  'entr:21:2': { defaultDuration: FX_DURATION },
  'entr:21:3': { defaultDuration: FX_DURATION },
  'entr:21:4': { defaultDuration: FX_DURATION },
  'entr:60:0': { defaultDuration: FX_DURATION },
  'emph:32:1': { defaultDuration: DEFAULT_DURATION },
  'emph:32:2': { defaultDuration: DEFAULT_DURATION },
  'emph:36:1': { defaultDuration: DEFAULT_DURATION },
  'emph:14:1': { defaultDuration: DEFAULT_DURATION },
  'emph:6:1': { defaultDuration: DEFAULT_DURATION },
  'emph:6:2': { defaultDuration: DEFAULT_DURATION },
  'emph:10:1': { defaultDuration: DEFAULT_DURATION },
};

module.exports = {
  HANDWRITTEN_TEMPLATES,
  HANDWRITTEN_META,
};
