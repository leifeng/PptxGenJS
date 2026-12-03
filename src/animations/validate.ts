/**
 * src/animations/validate.ts —— 动画时序的**静态校验**（纯函数层）。
 *
 * 这是 Phase 5 的第一块砖：把「一页幻灯片的 `<p:timing>` 是不是合法的」
 * 变成一份**可枚举的检查清单**，而不是一个异常。
 *
 * ── 边界（锁定决策）────────────────────────────────────────────────
 *
 *   - D-01：纯函数层 —— 不碰任何全局状态，只读入参、只返回值。
 *   - D-03：依赖面只有 `registry.ts`（查模板库）与本文件自带的轻量 XML
 *     扫描器。**绝不 import 引擎模块**（那会形成循环依赖），
 *     也**不引入任何第三方 XML 库**。
 *   - D-04：本函数**从不抛错**。调用方拿到的是一份清单（每条规则一个
 *     pass / fail / na）；「抛错」是 05-02 那道闸门要做的事。
 *   - D-06：规则表是本文件里的常量，**不导出**规则表本身 ——
 *     规则集只在这里改一处。
 *   - D-38：报告只活在内存里，**从不写文件**。
 *
 * ── 七条规则（对应 05-CONTEXT.md 的 D-19..D-25）────────────────────
 *
 *   R1  cTn-id-unique            同一页里 `<p:cTn>` 的 id 不能重复（D-19）
 *   R2  grpId<->bldLst           grpId 页内唯一；`<p:bldLst>` 缺省不校验，
 *                                输出时与 `<p:bldP>` 双向覆盖（D-20 / D3-34）
 *   R3  spid-exists              spid 必须指向页内真实存在的元素（D-21）
 *   R4  nodeType-valid           nodeType 取值合法（D-22）
 *   R5  first-effect-not-afterEffect  首个效果不能是 afterEffect（D-23）
 *   R6  presetClass-aligned      presetClass/presetID 对齐模板库（D-24）
 *   R7  effect-count-matches     配置效果数 = 渲染行为段数（D-25）
 *
 * ── 为什么 R2 必须区分 na 与 fail ─────────────────────────────────
 *
 * 「整页没有 `<p:bldLst>` 元素」与「有 `<p:bldLst>` 但里面没有
 * `<p:bldP>` 子元素」是**两件完全不同的事**：
 *
 *   - 前者是**没有适用数据** —— 这一页本来就不是按段落渐显做的
 *     （42 页真实导出里 `<p:bldLst>` 一个都没有）；D3-33 之后引擎默认也
 *     **不输出** `<p:bldLst>`，缺省即不校验；
 *   - 后者是**有数据但数据自相矛盾** —— 声明了段落构建表却没填内容。
 *
 * D-27 规定规则只有 pass / fail 两档、没有 warn，所以「不适用」只能落在
 * na 上；硬塞进 fail 会让整片真实样本变红。同理，其余规则在没有适用
 * 数据时一律 na —— **绝不**把「没数据」报成 pass。
 *
 * ── 安全性（T-5-01 / T-5-02）──────────────────────────────────────
 *
 *   - 扫描器只做「标签名 + 属性」的抽取：**不解析外部实体、不认 DTD、
 *     不读文件、不发网络**。看到 `<!DOCTYPE` / `<!ENTITY` 一律当作
 *     解析失败（fail-closed）。
 *   - 任何写进 `message` 的属性值都先转义 `&` `<` `>`，
 *     校验器**从不改写 XML**。
 */

import { getEffectByPreset } from './registry';

/** 校验上下文里的一条效果配置（对应 05-CONTEXT.md D-24 / D-25）。 */
export interface AnimationValidationContextEffect {
  /** presetClass（`entr` / `emph` / `exit` / `path`）。 */
  presetClass: string;
  /** presetID（字符串形态；数字写法也接受）。 */
  presetID: string;
  /** 触发方式（库内口径：click / meantime / auto）。 */
  trigger: 'click' | 'meantime' | 'auto';
  /** 这条配置渲染出来占几个行为段（一个实例键恒定占 1 段）。 */
  segmentCount: number;
}

/** 校验上下文（可缺省：缺省时 R6 / R7 判为 na）。 */
export interface AnimationValidationContext {
  /** 页面上配置的效果清单。 */
  effects?: AnimationValidationContextEffect[];
  /** 页码（1 起）。 */
  pageNumber?: number;
}

/** 规则状态：只有三档，没有 warn（D-27）。 */
export type AnimationValidationStatus = 'pass' | 'fail' | 'na';

/** 一条违反。 */
export interface AnimationValidationViolation {
  /** 问题描述（带定位：第几个节点 + 属性取值）。 */
  message: string;
  /** 怎么修。 */
  fixHint: string;
}

/** 一条规则的检查结果。 */
export interface AnimationValidationRuleResult {
  /** 规则号（R1..R7）。 */
  rule: string;
  /** 规则标题。 */
  title: string;
  /** 状态。 */
  status: AnimationValidationStatus;
  /** 违反清单（没有违反就是空数组）。 */
  violations: AnimationValidationViolation[];
  /**
   * 「不适用」的理由文本（只在 `status === 'na'` 时给）。
   *
   * D-27 的规则只有 pass / fail 两档、没有 warn —— 「没有适用数据」只能落在
   * na 上。这个字段说清**为什么**不适用（例如 R2：`<p:bldLst>` 缺省即不输出，
   * 缺省即不校验），免得报告里一条 na 看起来像被跳过的检查。
   */
  note?: string;
}

/** 触发方式（库内口径，不是 COM 口径）。 */
export type AnimationValidationTrigger = 'click' | 'meantime' | 'auto';

/** 页面上渲染出来的一个效果。 */
export interface AnimationValidationEffect {
  /** 效果序号（文档顺序，0 起）。 */
  index: number;
  /** presetID（字符串形态）。 */
  presetID: string;
  /** presetClass。 */
  presetClass: string;
  /** 触发方式；nodeType 不在三种效果类型里时为 null（不猜）。 */
  trigger: AnimationValidationTrigger | null;
  /** 预期时长（毫秒）= 最内层 cTn 的 delay + dur；读不出来时为 null。 */
  expectedDuration: number | null;
  /** 目标形状的 spid；读不出来时为 null。 */
  targetSpid: string | null;
}

/** 校验报告（键集合固定，05-02 直接消费）。 */
export interface AnimationValidationReport {
  /** 七条规则都没有 fail 时为 true。 */
  ok: boolean;
  /** 页码（上下文没给就是 null）。 */
  pageNumber: number | null;
  /** 这一页是否「跳过校验」（没有 `<p:timing>` 可校验时为 true）。 */
  skipped: boolean;
  /** 跳过的原因（不跳过时为 null）。 */
  skipReason: string | null;
  /** 七条规则的检查结果（顺序固定）。 */
  rules: AnimationValidationRuleResult[];
  /** 页面上渲染出来的效果清单。 */
  effects: AnimationValidationEffect[];
  /** 渲染 / 配置侧的错误（**不抛错**，落在这里）。
   *
   * 校验本身只回答「页面渲染出来的时序合不合规」；渲染根本没跑起来时
   * （例如动画目标 ID 在页面上找不到），原因记在这里，`ok` 恒为 `false`。
   */
  errors: AnimationValidationViolation[];
}

/** 规则定义（文件内常量，不导出）。 */
interface ValidationRuleDefinition {
  /** 规则号。 */
  rule: string;
  /** 规则的机器名。 */
  slug: string;
  /** 规则的中文标题。 */
  title: string;
  /** 违反时的修复提示。 */
  fixHint: string;
}

/**
 * 七条规则的定义表（**顺序固定**：SC1 的六条 + 追加的效果数一条）。
 *
 * 这是全库唯一一处规则清单 —— D-06 明确「规则表写在代码里，不导出」。
 */
const VALIDATION_RULES: ValidationRuleDefinition[] = [
  {
    rule: 'R1',
    slug: 'cTn-id-unique',
    title: 'R1 · cTn-id-unique：同一页内 <p:cTn> 的 id 唯一',
    fixHint: '重新编号时序树，让同一个 <p:timing> 里每个 <p:cTn> 的 id 都不重复（编号只要求页内唯一，不要求连续）。',
  },
  {
    rule: 'R2',
    slug: 'grpId<->bldLst',
    title:
      'R2 · grpId<->bldLst：grpId 页内唯一；<p:bldLst> 缺省不校验，输出时与 <p:bldP> 双向覆盖',
    fixHint:
      'grpId 必须页内唯一；需要段落构建表时，每个 grpId 恰有一条同 grpId 的 <p:bldP>，每条 <p:bldP> 也有一个同 grpId 的行为节点。',
  },
  {
    rule: 'R3',
    slug: 'spid-exists',
    title: 'R3 · spid-exists：spid 指向页内真实存在的元素',
    fixHint: '把 <p:spTgt> / <p:bldP> 的 spid 改成页内某个 <p:cNvPr id="…"> 的 id。',
  },
  {
    rule: 'R4',
    slug: 'nodeType-valid',
    title: 'R4 · nodeType-valid：nodeType 取值合法',
    fixHint: 'nodeType 只能是 clickEffect / withEffect / afterEffect / mainSeq / interactiveSeq / clickPar / withGroup / afterGroup / tmRoot；带 presetID 的节点只能是前三个。',
  },
  {
    rule: 'R5',
    slug: 'first-effect-not-afterEffect',
    title: 'R5 · first-effect-not-afterEffect：首个效果不能是 afterEffect',
    fixHint: '把第一个效果改成 clickEffect（withEffect 也合法）；afterEffect 必须挂在前一个效果之后。',
  },
  {
    rule: 'R6',
    slug: 'presetClass-aligned',
    title: 'R6 · presetClass-aligned：presetClass/presetID 与模板库对齐',
    fixHint: '换成模板库里存在的 (presetClass, presetID) 组合，或把缺的模板补进模板库。',
  },
  {
    rule: 'R7',
    slug: 'effect-count-matches',
    title: 'R7 · effect-count-matches：配置效果数与渲染行为段数一致',
    fixHint: '让配置里的效果条数与页面上带 presetID 的行为节点数对上（一个实例键恒定渲染成 1 个行为段）。',
  },
];

/** 合法的 nodeType 取值（ECMA-376 ST_TLTimeNodeType，D-22）。 */
const ALLOWED_NODE_TYPES: string[] = [
  'clickEffect',
  'withEffect',
  'afterEffect',
  'mainSeq',
  'interactiveSeq',
  'clickPar',
  'withGroup',
  'afterGroup',
  'tmRoot',
];

/** 带 presetID 的节点只允许这三种 nodeType（D-22）。 */
const EFFECT_NODE_TYPES: string[] = ['clickEffect', 'withEffect', 'afterEffect'];

/** nodeType ⇒ 触发方式（库内口径，D-19..D-25 用的是这一套词）。 */
const TRIGGER_BY_NODE_TYPE: Record<string, AnimationValidationTrigger> = {
  clickEffect: 'click',
  withEffect: 'meantime',
  afterEffect: 'auto',
};

/** TRIGGER_BY_NODE_TYPE 的键集合（查表用，避免直接碰原型链）。 */
const TRIGGER_NODE_TYPES = new Set<string>(Object.keys(TRIGGER_BY_NODE_TYPE));

/** 扫描出来的 XML 节点。 */
interface XmlNode {
  /** 标签名（带前缀，例如 `p:cTn`）。 */
  name: string;
  /** 属性表。 */
  attrs: Record<string, string>;
  /** 子节点（文档顺序）。 */
  children: XmlNode[];
  /** 父节点。 */
  parent: XmlNode | null;
}

/** 扫描失败的原因。 */
interface ScanError {
  /** 原因描述。 */
  reason: string;
  /** 出错位置附近的片段（未转义，写进消息前要转义）。 */
  fragment: string;
}

/** 扫描结果。 */
interface ScanResult {
  /** 是否扫成功。 */
  ok: boolean;
  /** 根节点（失败时为 null）。 */
  root: XmlNode | null;
  /** 失败原因（成功时为 null）。 */
  error: ScanError | null;
}

/** 创建一个扫描节点。 */
function createNode(name: string, attrs: Record<string, string>, parent: XmlNode | null): XmlNode {
  return { name, attrs, children: [], parent };
}

/**
 * 找一个开始标签的 `>` 位置（跳过引号里的 `>`）。
 *
 * @param {string} xml 整段 XML
 * @param {number} start `<` 的位置
 * @returns {number} `>` 的位置；没找到返回 -1
 */
function findTagEnd(xml: string, start: number): number {
  let quote = '';
  for (let index = start + 1; index < xml.length; index++) {
    const char = xml[index];
    if (quote) {
      if (char === quote) {
        quote = '';
      }
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === '>') {
      return index;
    }
  }
  return -1;
}

/**
 * 解析开始标签里的属性表。
 *
 * @param {string} text 标签名之后、`>` 之前的文本
 * @returns {Record<string, string>} 属性表
 */
function parseAttributes(text: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const pattern = /([A-Za-z_][A-Za-z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let match = pattern.exec(text);
  while (match) {
    attrs[match[1]] = match[2] !== undefined ? match[2] : match[3];
    match = pattern.exec(text);
  }
  return attrs;
}

/**
 * 取出错位置附近的一小段文本（写进消息前要转义）。
 *
 * @param {string} xml 整段 XML
 * @param {number} position 出错位置
 * @returns {string} 片段
 */
function fragmentAround(xml: string, position: number): string {
  const start = Math.max(0, position - 30);
  const end = Math.min(xml.length, position + 60);
  return xml.slice(start, end);
}

/**
 * 轻量 XML 扫描器：只抽标签名与属性，顺便做**良构性**检查。
 *
 * 故意只做「够用」的那部分：
 *   - 注释、CDATA、处理指令直接跳过；
 *   - `<!DOCTYPE` / `<!ENTITY` 一律判失败（T-5-01：不做外部实体）；
 *   - 标签没有闭合、结束标签对不上、结束标签没闭合，都判失败
 *     （截断的 XML 必须变成一条 R1 失败，不能悄悄放过）。
 *
 * @param {string} xml 待扫描的 XML 文本
 * @returns {ScanResult} 扫描结果
 */
function scanXml(xml: string): ScanResult {
  const root = createNode('#document', {}, null);
  const stack: XmlNode[] = [root];
  let index = 0;

  const fail = (reason: string, position: number): ScanResult => ({ ok: false, root: null, error: { reason, fragment: fragmentAround(xml, position) } });

  while (index < xml.length) {
    const lt = xml.indexOf('<', index);
    if (lt === -1) {
      break;
    }
    if (xml.startsWith('<!--', lt)) {
      const end = xml.indexOf('-->', lt + 4);
      if (end === -1) {
        return fail('注释没有闭合', lt);
      }
      index = end + 3;
      continue;
    }
    if (xml.startsWith('<![CDATA[', lt)) {
      const end = xml.indexOf(']]>', lt + 9);
      if (end === -1) {
        return fail('CDATA 段没有闭合', lt);
      }
      index = end + 3;
      continue;
    }
    if (xml.startsWith('<!', lt)) {
      return fail('不认 DTD / 实体声明（安全起见一律判为无法解析）', lt);
    }
    if (xml.startsWith('<?', lt)) {
      const end = xml.indexOf('?>', lt + 2);
      if (end === -1) {
        return fail('处理指令没有闭合', lt);
      }
      index = end + 2;
      continue;
    }
    if (xml.startsWith('</', lt)) {
      const end = xml.indexOf('>', lt);
      if (end === -1) {
        return fail('结束标签没有闭合', lt);
      }
      const name = xml.slice(lt + 2, end).trim();
      const top = stack[stack.length - 1];
      if (top.name !== name) {
        return fail(`结束标签 </${  name  }> 与当前打开的 <${  top.name  }> 对不上`, lt);
      }
      stack.pop();
      index = end + 1;
      continue;
    }

    const end = findTagEnd(xml, lt);
    if (end === -1) {
      return fail('开始标签没有闭合（XML 被截断）', lt);
    }
    const raw = xml.slice(lt + 1, end);
    const selfClosing = raw.endsWith('/');
    const body = selfClosing ? raw.slice(0, -1) : raw;
    const nameMatch = /^[A-Za-z_][A-Za-z0-9_.:-]*/.exec(body);
    if (!nameMatch) {
      return fail('开始标签没有名字', lt);
    }
    const node = createNode(nameMatch[0], parseAttributes(body.slice(nameMatch[0].length)), stack[stack.length - 1]);
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) {
      stack.push(node);
    }
    index = end + 1;
  }

  if (stack.length > 1) {
    const top = stack[stack.length - 1];
    return { ok: false, root: null, error: { reason: `元素 <${  top.name  }> 没有闭合（XML 被截断）`, fragment: fragmentAround(xml, xml.length) } };
  }
  return { ok: true, root, error: null };
}

/**
 * 按文档顺序遍历（先序深度优先）。
 *
 * @param {XmlNode} node 起点
 * @param {(node: XmlNode) => void} visit 回调
 */
function walk(node: XmlNode, visit: (node: XmlNode) => void): void {
  visit(node);
  for (const child of node.children) {
    walk(child, visit);
  }
}

/**
 * 按标签名收集节点（文档顺序）。
 *
 * @param {XmlNode} root 起点
 * @param {string} name 标签名
 * @returns {XmlNode[]} 节点清单
 */
function collectByName(root: XmlNode, name: string): XmlNode[] {
  const found: XmlNode[] = [];
  walk(root, (node) => {
    if (node.name === name) {
      found.push(node);
    }
  });
  return found;
}

/**
 * 取属性值（空串当作没有）。
 *
 * @param {XmlNode} node 节点
 * @param {string} name 属性名
 * @returns {string|null} 属性值
 */
function attrOf(node: XmlNode, name: string): string | null {
  const value = node.attrs[name];
  return typeof value === 'string' && value.length > 0 ? value : null;
}

/**
 * 把属性值解析成整数（非整数一律 null）。
 *
 * @param {string|undefined} value 属性值
 * @returns {number|null} 整数
 */
function parseIntAttr(value: string | undefined): number | null {
  if (typeof value !== 'string') {
    return null;
  }
  const trimmed = value.trim();
  if (!/^[0-9]+$/.test(trimmed)) {
    return null;
  }
  return Number(trimmed);
}

/**
 * 把属性值转义后再写进消息（T-5-02：不让 XML 注入面跑到消息里）。
 *
 * @param {string} value 原始值
 * @returns {string} 转义后的值
 */
function escapeForMessage(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

/**
 * 节点定位串：第几个 + 什么标签。
 *
 * @param {XmlNode[]} nodes 同类节点清单
 * @param {XmlNode} node 目标节点
 * @param {string} kind 标签名
 * @returns {string} 定位串
 */
function locator(nodes: XmlNode[], node: XmlNode, kind: string): string {
  return `第 ${  nodes.indexOf(node) + 1  } 个 <${  kind  }>`;
}

/**
 * 时序范围内的 `<p:cTn>` 清单。
 *
 * 有 `<p:timing>` 时只看 `<p:timing>` 里的（页面里别处不该有 cTn）；
 * 没有 `<p:timing>`（行为片段）时就看整段。
 *
 * @param {XmlNode} root 根节点
 * @returns {XmlNode[]} cTn 清单
 */
function collectTimingCTns(root: XmlNode): XmlNode[] {
  const timings = collectByName(root, 'p:timing');
  if (timings.length === 0) {
    return collectByName(root, 'p:cTn');
  }
  const result: XmlNode[] = [];
  for (const timing of timings) {
    for (const node of collectByName(timing, 'p:cTn')) {
      if (!result.includes(node)) {
        result.push(node);
      }
    }
  }
  return result;
}

/**
 * 最深的 `<p:cTn>`（效果节点自己的子树里）。
 *
 * 可能**不止一个** —— 同一层里并列的行为节点（例如 `<p:set dur="1">` 与
 * `<p:animEffect dur="500">`）深度相同。效果时长取这些节点里
 * （delay + dur）的最大值 —— 这与引擎自己算「整组链终点」的口径一致。
 *
 * @param {XmlNode} node 效果节点
 * @returns {XmlNode[]} 最内层的 cTn 清单（文档顺序）
 */
function deepestCTns(node: XmlNode): XmlNode[] {
  let bestDepth = -1;
  const found: XmlNode[] = [];
  const visit = (current: XmlNode, depth: number): void => {
    if (current.name === 'p:cTn') {
      if (depth > bestDepth) {
        bestDepth = depth;
        found.length = 0;
        found.push(current);
      } else if (depth === bestDepth) {
        found.push(current);
      }
    }
    for (const child of current.children) {
      visit(child, depth + 1);
    }
  };
  visit(node, 0);
  return found;
}

/**
 * 取一个 `<p:cTn>` 的生效延迟。
 *
 * 优先用自己的 `delay` 属性，其次取第一个 `<p:cond delay="…">`，
 * 都没有就是 0。
 *
 * @param {XmlNode} node cTn 节点
 * @returns {number} 延迟（毫秒）
 */
function delayOf(node: XmlNode): number {
  const own = parseIntAttr(node.attrs.delay);
  if (own !== null) {
    return own;
  }
  for (const cond of collectByName(node, 'p:cond')) {
    const delay = parseIntAttr(cond.attrs.delay);
    if (delay !== null) {
      return delay;
    }
  }
  return 0;
}

/**
 * 取 nodeType 对应的触发方式。
 *
 * @param {string|undefined} nodeType nodeType 取值
 * @returns {AnimationValidationTrigger|null} 触发方式；认不出就是 null
 */
function triggerOf(nodeType: string | undefined): AnimationValidationTrigger | null {
  if (!nodeType) {
    return null;
  }
  if (!TRIGGER_NODE_TYPES.has(nodeType)) {
    return null;
  }
  return TRIGGER_BY_NODE_TYPE[nodeType];
}

/** R1：同一页内 `<p:cTn>` 的 id 不能重复（只看重复，不看连续性、不看正数）。 */
function evaluateR1(scopeCTns: XmlNode[]): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[0];
  if (scopeCTns.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  const byId = new Map<string, XmlNode[]>();
  for (const node of scopeCTns) {
    const id = attrOf(node, 'id');
    if (id === null) {
      continue;
    }
    const list = byId.get(id);
    if (list) {
      list.push(node);
    } else {
      byId.set(id, [node]);
    }
  }
  const violations: AnimationValidationViolation[] = [];
  for (const entry of byId.entries()) {
    const nodes = entry[1];
    if (nodes.length < 2) {
      continue;
    }
    for (let index = 1; index < nodes.length; index++) {
      violations.push({
        message:
          `${locator(scopeCTns, nodes[index], 'p:cTn') 
          } 的 id="${ 
          escapeForMessage(entry[0]) 
          }" 与 ${ 
          locator(scopeCTns, nodes[0], 'p:cTn') 
          } 重复（同一页内 cTn@id 必须唯一）。`,
        fixHint: definition.fixHint,
      });
    }
  }
  return {
    rule: definition.rule,
    title: definition.title,
    status: violations.length > 0 ? 'fail' : 'pass',
    violations,
  };
}

/**
 * R2：grpId 页内唯一；`<p:bldLst>` 缺省不校验，输出时与 `<p:bldP>` 双向覆盖。
 *
 * 四种口径必须分清：
 *   - **grpId 页内唯一**（行为节点之间、`<p:bldP>` 之间）—— 与 `<p:bldLst>`
 *     在不在**无关**：重复的 grpId 会被 PowerPoint 当成同一组，这是硬违规，
 *     任何时候都判 fail；
 *   - 没有 `<p:bldLst>` 元素 ⇒ 覆盖比较那一段是 **na**（没有适用数据；
 *     D3-33：段落构建表默认**不输出**，缺省即不校验，绝不判违规）；
 *   - 有 `<p:bldLst>` 但页面上一个 `<p:bldP>` 都没有 ⇒ **fail**；
 *   - 否则做双向覆盖比较（每个 grpId 恰一条 bldP、每条 bldP 的 grpId 都在
 *     页内 grpId 集合里）。
 *
 * 覆盖比较发生在「两边都带 grpId」的节点之间 —— 行为节点没带 grpId 时
 * 不参与比较（D-27 没有 warn 档，不能记成违反）。
 *
 * 扫描范围与 R3 / `buildEffects` 一致：**整页**所有 `<p:bldP>`（不是只看
 * `<p:bldLst>` 的直接子元素）—— 同一页出现多个 `<p:bldLst>` 时覆盖范围无法
 * 确定，记一条结构性违规。
 */
function evaluateR2(root: XmlNode, effectNodes: XmlNode[]): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[1];
  const bldLists = collectByName(root, 'p:bldLst');
  const bldPs = collectByName(root, 'p:bldP');

  const violations: AnimationValidationViolation[] = [];

  // ── grpId 页内唯一：行为节点之间 ─────────────────────────────────
  const behaviorGrpIds = new Set<string>();
  const firstBehaviorOf = new Map<string, XmlNode>();
  for (const node of effectNodes) {
    const grpId = attrOf(node, 'grpId');
    if (grpId === null) {
      continue;
    }
    behaviorGrpIds.add(grpId);
    const first = firstBehaviorOf.get(grpId);
    if (first === undefined) {
      firstBehaviorOf.set(grpId, node);
      continue;
    }
    violations.push({
      message:
        `grpId="${
        escapeForMessage(grpId)
        }" 被 ${locator(effectNodes, first, 'p:cTn')} 与 ${locator(effectNodes, node, 'p:cTn')} 两个行为节点复用（grpId 必须页内唯一）。`,
      fixHint: definition.fixHint,
    });
  }

  // ── grpId 页内唯一：`<p:bldP>` 之间 ─────────────────────────────
  const bldGrpIds = new Set<string>();
  const firstBldPOf = new Map<string, XmlNode>();
  for (const bldP of bldPs) {
    const grpId = attrOf(bldP, 'grpId');
    if (grpId === null) {
      continue;
    }
    bldGrpIds.add(grpId);
    const first = firstBldPOf.get(grpId);
    if (first === undefined) {
      firstBldPOf.set(grpId, bldP);
      continue;
    }
    violations.push({
      message:
        `grpId="${
        escapeForMessage(grpId)
        }" 被 ${locator(bldPs, first, 'p:bldP')} 与 ${locator(bldPs, bldP, 'p:bldP')} 两条 <p:bldP> 复用（每个 grpId 恰有一条同 grpId 的 <p:bldP>）。`,
      fixHint: definition.fixHint,
    });
  }

  // ── 多个 <p:bldLst>：覆盖范围无法确定 ⇒ 结构性违规 ──────────────
  if (bldLists.length > 1) {
    violations.push({
      message: `这一页有 ${  bldLists.length  } 个 <p:bldLst> 元素（段落构建表必须唯一，否则 grpId 的覆盖范围无法确定）。`,
      fixHint: definition.fixHint,
    });
  }

  if (violations.length > 0) {
    return {
      rule: definition.rule,
      title: definition.title,
      status: 'fail',
      violations,
    };
  }

  if (bldLists.length === 0) {
    return {
      rule: definition.rule,
      title: definition.title,
      status: 'na',
      violations: [],
      note:
        '这一页没有 <p:bldLst> 元素：段落构建表缺省即不输出（D3-33），没有可校验的覆盖数据 —— 缺省即不校验，判为不适用而不是违规。',
    };
  }
  if (bldPs.length === 0) {
    return {
      rule: definition.rule,
      title: definition.title,
      status: 'fail',
      violations: [
        {
          message:
            '这一页有 <p:bldLst> 元素，但整页一个 <p:bldP> 子元素都没有（段落构建表是空的）。',
          fixHint: definition.fixHint,
        },
      ],
    };
  }

  for (const bldP of bldPs) {
    if (attrOf(bldP, 'grpId') === null) {
      violations.push({
        message: `${locator(bldPs, bldP, 'p:bldP')  } 缺少 grpId 属性（它必须与某个行为节点的 grpId 对应）。`,
        fixHint: definition.fixHint,
      });
    }
  }
  for (const node of effectNodes) {
    const grpId = attrOf(node, 'grpId');
    if (grpId === null) {
      continue;
    }
    if (!bldGrpIds.has(grpId)) {
      violations.push({
        message:
          `${locator(effectNodes, node, 'p:cTn')
          } 的 grpId="${
          escapeForMessage(grpId)
          }" 在 <p:bldLst> 里没有对应的 <p:bldP>。`,
        fixHint: definition.fixHint,
      });
    }
  }
  for (const bldP of bldPs) {
    const grpId = attrOf(bldP, 'grpId');
    if (grpId === null) {
      continue;
    }
    if (!behaviorGrpIds.has(grpId)) {
      violations.push({
        message:
          `${locator(bldPs, bldP, 'p:bldP')
          } 的 grpId="${
          escapeForMessage(grpId)
          }" 在时序树里没有对应的行为节点。`,
        fixHint: definition.fixHint,
      });
    }
  }

  return {
    rule: definition.rule,
    title: definition.title,
    status: violations.length > 0 ? 'fail' : 'pass',
    violations,
  };
}

/** R3：`<p:spTgt>` / `<p:bldP>` 的 spid 必须落在页内 `<p:cNvPr id="…">` 集合里。 */
function evaluateR3(root: XmlNode): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[2];
  const shapeIds = new Set<string>();
  for (const node of collectByName(root, 'p:cNvPr')) {
    const id = attrOf(node, 'id');
    if (id !== null && /^[0-9]+$/.test(id.trim())) {
      shapeIds.add(id.trim());
    }
  }
  const spTgts = collectByName(root, 'p:spTgt');
  const bldPs = collectByName(root, 'p:bldP');
  if (spTgts.length === 0 && bldPs.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  // 行为片段（没有页内形状集合可比）⇒ 没有适用数据，判 na（D-32：片段不该被误判失败）；
  // **整页**有 `<p:spTgt>` 却没有一个 `<p:cNvPr>` ⇒ 引用存在、目标集合为空 ⇒ fail。
  const isFullPage = collectByName(root, 'p:spTree').length > 0;
  if (shapeIds.size === 0 && !isFullPage) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  const available = Array.from(shapeIds).sort().join('、');
  const violations: AnimationValidationViolation[] = [];
  for (const node of spTgts) {
    const spid = attrOf(node, 'spid');
    if (spid === null || !shapeIds.has(spid.trim())) {
      violations.push({
        message:
          `${locator(spTgts, node, 'p:spTgt')
          } 的 spid="${
          escapeForMessage(spid === null ? '' : spid)
          }" 在本页的 <p:cNvPr id="…"> 里找不到（${
          available.length > 0 ? '本页可用的 id：' + available : '本页一个 <p:cNvPr id="…"> 都没有'
          }）。`,
        fixHint: definition.fixHint,
      });
    }
  }
  for (const node of bldPs) {
    const spid = attrOf(node, 'spid');
    if (spid === null || !shapeIds.has(spid.trim())) {
      violations.push({
        message:
          `${locator(bldPs, node, 'p:bldP')
          } 的 spid="${
          escapeForMessage(spid === null ? '' : spid)
          }" 在本页的 <p:cNvPr id="…"> 里找不到。`,
        fixHint: definition.fixHint,
      });
    }
  }
  return {
    rule: definition.rule,
    title: definition.title,
    status: violations.length > 0 ? 'fail' : 'pass',
    violations,
  };
}

/**
 * R4：nodeType 取值合法；带 presetID 的节点只能是三种效果类型。
 *
 * 「效果节点漏写 nodeType」是 R4 的核心义务：**不能**因为整页一个 nodeType
 * 都没有就被 `na` 吞掉 —— 那正是 R4 存在的理由。所以先查效果节点的缺失，
 * 再用 `hasNodeType` 决定值域检查要不要执行。
 */
function evaluateR4(scopeCTns: XmlNode[], effectNodes: XmlNode[]): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[3];
  const violations: AnimationValidationViolation[] = [];

  // 效果节点的 nodeType 是 R4 的核心义务：带 presetID 却没写 nodeType 必须 fail。
  for (const node of effectNodes) {
    if (attrOf(node, 'nodeType') === null) {
      violations.push({
        message: `${locator(effectNodes, node, 'p:cTn')  } 带 presetID 却没有 nodeType（效果节点必须写明自己的类型）。`,
        fixHint: definition.fixHint,
      });
    }
  }

  let hasNodeType = false;
  for (const node of scopeCTns) {
    if (attrOf(node, 'nodeType') !== null) {
      hasNodeType = true;
      break;
    }
  }
  // 整页一个 nodeType 都没有**且**没有「效果节点缺 nodeType」⇒ 没有适用数据。
  if (!hasNodeType && violations.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  for (const node of scopeCTns) {
    const nodeType = attrOf(node, 'nodeType');
    if (nodeType === null) {
      continue;
    }
    if (!ALLOWED_NODE_TYPES.includes(nodeType)) {
      violations.push({
        message:
          `${locator(scopeCTns, node, 'p:cTn')
          } 的 nodeType="${
          escapeForMessage(nodeType)
          }" 不在合法取值里（合法取值：${
          ALLOWED_NODE_TYPES.join('、')
          }）。`,
        fixHint: definition.fixHint,
      });
    }
  }
  for (const node of effectNodes) {
    const nodeType = attrOf(node, 'nodeType');
    if (nodeType === null) {
      continue;
    }
    if (!EFFECT_NODE_TYPES.includes(nodeType)) {
      violations.push({
        message:
          `${locator(effectNodes, node, 'p:cTn')
          } 带 presetID，nodeType="${
          escapeForMessage(nodeType)
          }" 不是效果类型（带 presetID 的节点只能是 ${
          EFFECT_NODE_TYPES.join('、')
          }）。`,
        fixHint: definition.fixHint,
      });
    }
  }
  return {
    rule: definition.rule,
    title: definition.title,
    status: violations.length > 0 ? 'fail' : 'pass',
    violations,
  };
}

/** R5：文档顺序里的第一个效果节点不能是 afterEffect（withEffect 开头是合法的）。 */
function evaluateR5(effectNodes: XmlNode[]): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[4];
  if (effectNodes.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  const first = effectNodes[0];
  const nodeType = attrOf(first, 'nodeType');
  if (nodeType === 'afterEffect') {
    return {
      rule: definition.rule,
      title: definition.title,
      status: 'fail',
      violations: [
        {
          message:
            `${locator(effectNodes, first, 'p:cTn') 
            } 是这一页的第一个效果，nodeType 却是 "afterEffect"（afterEffect 必须依附在前一个效果之后）。`,
          fixHint: definition.fixHint,
        },
      ],
    };
  }
  return { rule: definition.rule, title: definition.title, status: 'pass', violations: [] };
}

/** R6：配置里的 (presetClass, presetID) 必须在模板库里查得到（只看这一对，不看 presetSubtype）。 */
function evaluateR6(ctx: AnimationValidationContext | undefined): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[5];
  const effects = ctx?.effects ?? [];
  if (effects.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  const violations: AnimationValidationViolation[] = [];
  for (let index = 0; index < effects.length; index++) {
    const entry = effects[index];
    const lookup = getEffectByPreset(entry.presetClass, entry.presetID);
    if (!lookup.found) {
      violations.push({
        message:
          `配置里的第 ${ 
          index + 1 
          } 个效果 (presetClass="${ 
          escapeForMessage(entry.presetClass) 
          }", presetID="${ 
          escapeForMessage(entry.presetID) 
          }") 在模板库里查不到对应的模板。`,
        fixHint: definition.fixHint,
      });
    }
  }
  return {
    rule: definition.rule,
    title: definition.title,
    status: violations.length > 0 ? 'fail' : 'pass',
    violations,
  };
}

/**
 * R7：配置里的效果段数必须等于页面上渲染出来的行为段数。
 *
 * 期望值 = 配置里各条 `segmentCount` 之和（缺省算 1）；
 * 实测值 = 页面上带 presetID 的行为节点个数（D-26：与 COM MainSequence
 * 的口径一致 —— 两侧数的是同一批行为段）。
 */
function evaluateR7(ctx: AnimationValidationContext | undefined, effectNodes: XmlNode[]): AnimationValidationRuleResult {
  const definition = VALIDATION_RULES[6];
  const effects = ctx?.effects ?? [];
  if (effects.length === 0) {
    return { rule: definition.rule, title: definition.title, status: 'na', violations: [] };
  }
  let expected = 0;
  for (const entry of effects) {
    const count = entry.segmentCount;
    expected += typeof count === 'number' && count > 0 ? count : 1;
  }
  const measured = effectNodes.length;
  if (expected === measured) {
    return { rule: definition.rule, title: definition.title, status: 'pass', violations: [] };
  }
  return {
    rule: definition.rule,
    title: definition.title,
    status: 'fail',
    violations: [
      {
        message:
          `配置里一共 ${ 
          expected 
          } 个效果段，页面上却渲染出 ${ 
          measured 
          } 个带 presetID 的行为节点（两个数必须相等）。`,
        fixHint: definition.fixHint,
      },
    ],
  };
}

/**
 * 组装效果清单：每个带 presetID 的行为节点一条。
 *
 * @param {XmlNode[]} effectNodes 效果节点清单（文档顺序）
 * @param {XmlNode[]} bldPs 全页的 `<p:bldP>` 清单
 * @returns {AnimationValidationEffect[]} 效果清单
 */
function buildEffects(effectNodes: XmlNode[], bldPs: XmlNode[]): AnimationValidationEffect[] {
  const effects: AnimationValidationEffect[] = [];
  for (let index = 0; index < effectNodes.length; index++) {
    const node = effectNodes[index];
    const innermost = deepestCTns(node);
    const durations: number[] = [];
    for (const cTn of innermost) {
      const dur = parseIntAttr(cTn.attrs.dur);
      if (dur === null) {
        continue;
      }
      durations.push(delayOf(cTn) + dur);
    }
    const expectedDuration = durations.length > 0 ? Math.max(...durations) : null;
    effects.push({
      index,
      presetID: attrOf(node, 'presetID') || '',
      presetClass: attrOf(node, 'presetClass') || '',
      trigger: triggerOf(attrOf(node, 'nodeType') || undefined),
      expectedDuration,
      targetSpid: findTargetSpid(node, innermost.length > 0 ? innermost[0] : null, bldPs),
    });
  }
  return effects;
}

/**
 * 找效果的目标 spid。
 *
 * 优先取最内层 `<p:cTn>` 里的 `<p:spTgt spid="…">`；找不到就在整个
 * 效果子树里找；再找不到就回退到同 grpId 的 `<p:bldP spid="…">`。
 *
 * @param {XmlNode} effectNode 效果节点
 * @param {XmlNode|null} innermost 最内层 cTn
 * @param {XmlNode[]} bldPs 全页的 `<p:bldP>` 清单
 * @returns {string|null} spid
 */
function findTargetSpid(effectNode: XmlNode, innermost: XmlNode | null, bldPs: XmlNode[]): string | null {
  const pick = (root: XmlNode | null): string | null => {
    if (!root) {
      return null;
    }
    for (const target of collectByName(root, 'p:spTgt')) {
      const spid = attrOf(target, 'spid');
      if (spid !== null) {
        return spid;
      }
    }
    return null;
  };
  const direct = pick(innermost);
  if (direct !== null) {
    return direct;
  }
  const inEffect = pick(effectNode);
  if (inEffect !== null) {
    return inEffect;
  }
  const grpId = attrOf(effectNode, 'grpId');
  if (grpId !== null) {
    for (const bldP of bldPs) {
      if (attrOf(bldP, 'grpId') === grpId) {
        const spid = attrOf(bldP, 'spid');
        if (spid !== null) {
          return spid;
        }
      }
    }
  }
  return null;
}

/**
 * 校验一页幻灯片的动画时序，返回一份**清单**（**从不抛错**）。
 *
 * 输入是**整页**的 XML（D-02）：既要有 `<p:timing>`，也要有页面上所有
 * `<p:cNvPr id="…">` —— R3 要靠后者判断 spid 指向的元素是否真的存在。
 *
 * 上下文 `ctx` 是可选的：带了 `effects` 才能判 R6 / R7；不带（或者
 * `effects` 是空数组）时这两条规则是 **na**，不是 pass。
 *
 * @param {string} slideXml 整页 XML
 * @param {AnimationValidationContext} [ctx] 校验上下文
 * @returns {AnimationValidationReport} 校验报告
 */
export function validateAnimationTiming(
  slideXml: string,
  ctx?: AnimationValidationContext
): AnimationValidationReport {
  const pageNumber = ctx && typeof ctx.pageNumber === 'number' ? ctx.pageNumber : null;
  const source = typeof slideXml === 'string' ? slideXml : '';
  const scanned = scanXml(source);

  if (!scanned.ok || !scanned.root) {
    // 解析失败 ⇒ fail-closed：R1 记一条失败（消息里带 offending 片段），
    // 其余规则一律 na —— 绝不悄悄放过一页解析不了的时序。
    const error = scanned.error;
    const reason = error ? error.reason : '未知原因';
    const fragment = error ? escapeForMessage(error.fragment) : '';
    const rules: AnimationValidationRuleResult[] = [];
    for (const definition of VALIDATION_RULES) {
      const isFirst = definition.rule === 'R1';
      rules.push({
        rule: definition.rule,
        title: definition.title,
        status: isFirst ? 'fail' : 'na',
        violations: isFirst
          ? [
              {
                message: `XML 无法解析：${  reason  }（片段：${  fragment  }）`,
                fixHint: definition.fixHint,
              },
            ]
          : [],
      });
    }
    return { ok: false, pageNumber, skipped: false, skipReason: null, rules, effects: [], errors: [] };
  }

  const root = scanned.root;
  const scopeCTns = collectTimingCTns(root);
  const effectNodes = scopeCTns.filter((node) => attrOf(node, 'presetID') !== null);
  const bldPs = collectByName(root, 'p:bldP');
  const hasTiming = collectByName(root, 'p:timing').length > 0;

  const rules: AnimationValidationRuleResult[] = [
    evaluateR1(scopeCTns),
    evaluateR2(root, effectNodes),
    evaluateR3(root),
    evaluateR4(scopeCTns, effectNodes),
    evaluateR5(effectNodes),
    evaluateR6(ctx),
    evaluateR7(ctx, effectNodes),
  ];

  const ok = rules.every((rule) => rule.status !== 'fail');
  // 「跳过」的语义是**没有可校验的数据**：既没有 <p:timing>，也没有配置效果。
  // 「配置了效果但页面上没有时序」不是「没数据」，而是明确的失败（R6/R7 会红），
  // 那时 skipped 必须是 false —— 否则写盘路径会把失败吞掉。
  const hasEffects = (ctx?.effects?.length ?? 0) > 0;
  const skipped = !hasTiming && !hasEffects;
  const skipReason = skipped
    ? '这一页没有 <p:timing> 元素，也没有配置任何动画效果：没有可校验的动画时序，各条规则按「无适用数据」处理。'
    : null;

  return {
    ok,
    pageNumber,
    skipped,
    skipReason,
    rules,
    effects: buildEffects(effectNodes, bldPs),
    errors: [],
  };
}
