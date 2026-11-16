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
 */

const DEFAULT_DURATION = 1000;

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
 * 手写模板池：presetKey → 原始 `<p:par>` 文本。
 */
const HANDWRITTEN_TEMPLATES = {
  // 翻转（§4.1）：flipInX 绕 X 轴 ⇒ 纵向（ppt_h）压扁；flipInY 绕 Y 轴 ⇒ 横向（ppt_w）压扁。
  'entr:30:5': buildRawTemplate({
    idBase: 900,
    presetId: 30,
    presetClass: 'entr',
    presetSubtype: 5,
    grpId: 58,
    withVisibility: true,
    behaviours: (alloc) => flipBehaviours(alloc, '-90', 'ppt_h'),
  }),
  'entr:30:6': buildRawTemplate({
    idBase: 920,
    presetId: 30,
    presetClass: 'entr',
    presetSubtype: 6,
    grpId: 59,
    withVisibility: true,
    behaviours: (alloc) => flipBehaviours(alloc, '90', 'ppt_w'),
  }),
};

/**
 * 手写模板的元信息（默认时长按 D-23：animate.css 家族 1000ms、fx* 家族 700ms）。
 */
const HANDWRITTEN_META = {
  'entr:30:5': { defaultDuration: DEFAULT_DURATION },
  'entr:30:6': { defaultDuration: DEFAULT_DURATION },
};

module.exports = {
  HANDWRITTEN_TEMPLATES,
  HANDWRITTEN_META,
};
