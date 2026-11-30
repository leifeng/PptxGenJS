/**
 * 触发表 —— 触发方式的词表、`nodeType` 映射、触发树规划与 par 三层切分工具。
 *
 * 边界（锁定决策）：
 *
 *   - D3-10：触发语义只靠内层行为节点上的 `<p:cTn nodeType>` 区分 ——
 *     `clickEffect` / `withEffect` / `afterEffect`；`stCondLst` 沿用模板的
 *     `<p:cond delay="…"/>`，库不自己发明 `evt` 引用条件。
 *   - D3-11：「前一个效果」= 配置数组里的前一个。`meantime` / `auto` 挂在
 *     **最近的 click 组拥有者**下（链式向上找），不挂在别的效果下；组拥有者
 *     与它的嵌套子效果在最终 XML 里**平级**（同一个中层 par 的 childTnLst）。
 *   - D3-12：页内第一个效果是 `meantime` 时按 `click` 渲染（它自己成一个 click
 *     组拥有者）；页内第一个效果是 `auto` 时直接抛错 —— 这一页还没有可依附的
 *     前一个触发源。
 *   - D3-09：嵌套效果只保留**含 `presetID=` 的最内层行为 par**；外层
 *     `cond delay="indefinite"` 与中层 `cond delay="0"` 一并丢弃。
 *   - D3-19 / D3-23 已退役：一个实例键恒定命中**一条**模板（语料里没有
 *     「一个效果名对应多张模板」的效果）—— 触发层不规划兄弟段，也不给
 *     同组内的多段效果预留位置。
 *   - D3-35：`grpId` 按**效果段**递增（从 0 起，页内唯一），不按点击组、
 *     不按目标形状归并 —— 归组口径与 `grpId` 口径互不相干，本文件只管前者。
 *   - D3-33 / D3-34：`<p:bldLst>` **默认不输出**，`<p:bldP>` 也就没有 ——
 *     段落构建表由引擎侧的内部布尔开关控制，触发层不产出它。
 *
 * 本文件只做**结构判断**：谁是组拥有者、模板的三层 par 怎么切、childTnLst 的
 * 内容往哪儿插。它不碰 token 替换（那是 `engine.ts` 的活），也不建索引、不加
 * 缓存。查表逻辑一律留在 `registry.ts`。
 */

/** 触发方式。 */
export type AnimationTrigger = 'click' | 'meantime' | 'auto';

/** 触发方式 ⇒ 内层行为节点上的 `nodeType`（D3-10）。 */
export const NODE_TYPE_BY_TRIGGER: Record<AnimationTrigger, string> = {
  click: 'clickEffect',
  meantime: 'withEffect',
  auto: 'afterEffect',
};

/**
 * 触发树的一个节点。
 *
 * 顶层节点 = **click 组拥有者**（一个组 = 一条「点一下触发」的时序）；
 * 它的 `children` = 挂在这个组下面的嵌套效果（D3-11）。
 */
export interface TriggerNode {
  /** 触发方式（页内首个 `meantime` 已归一成 `click`，D3-12）。 */
  kind: AnimationTrigger;
  /** 该效果在配置数组里的下标（0 起）。 */
  index: number;
  /** 挂在这个节点下面的嵌套效果（按配置顺序）。 */
  children: TriggerNode[];
}

/**
 * 结构性错误的形状。
 *
 * 与 `engine.ts` 的 `engineError` 同形（契约 `ERROR: <api>() error: <原因>`，
 * D3-04）。这里自己拼一份而不从 `engine.ts` 导入 —— `engine.ts` 依赖本文件，
 * 反向 import 会成环。
 *
 * `api` 是**调用方的 API 名**：旧入口 `genXmlAnimation` 保持原样，整页入口
 * `addAnimation` 用自己的名字（原因文本不变，只换前缀）。
 *
 * @param {string} reason 原因
 * @param {string} [api] 调用方的 API 名（默认 `genXmlAnimation`）
 * @returns {Error} 带统一前缀的错误
 */
function triggerError(reason: string, api: string = 'genXmlAnimation'): Error {
  return new Error(`ERROR: ${api}() error: ${reason}`);
}

/**
 * 规划触发树 —— 决定「哪个效果是组拥有者、谁挂在谁下面」。
 *
 * 规则（口径固定在这里，引擎不再自己判断归属，T-03-13）：
 *
 *   - 第 1 个效果：`meantime` 归一成 `click`（D3-12）；`auto` 直接抛错 ——
 *     页面上还没有可依附的前一个触发源。
 *   - 第 2 个及以后：`click` 自成一个新组拥有者；`meantime` / `auto` 挂到
 *     **最近的 click 组拥有者**下（链式向上找，D3-11）。
 *
 * @param {AnimationTrigger[]} kinds 配置数组里各效果的触发方式（顺序 = 配置顺序）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {TriggerNode[]} 触发树（顶层节点 = 组拥有者，顺序 = 配置顺序）
 */
export function planTriggerTree(kinds: AnimationTrigger[], api: string = 'genXmlAnimation'): TriggerNode[] {
  if (!Array.isArray(kinds) || kinds.length === 0) {
    throw triggerError('动画配置为空（至少要给一个效果）。', api);
  }

  const tree: TriggerNode[] = [];
  let owner: TriggerNode | null = null;

  for (let index = 0; index < kinds.length; index++) {
    const kind = kinds[index];
    if (!Object.prototype.hasOwnProperty.call(NODE_TYPE_BY_TRIGGER, kind)) {
      throw triggerError(`trigger 只能是 click / meantime / auto，收到 "${String(kind)}"。`, api);
    }
    if (index === 0 && kind === 'auto') {
      throw triggerError(
        "第一个效果不能是 afterEffect（trigger: 'auto'）：本页没有可依附的前一个触发源。",
        api
      );
    }
    if (kind === 'click' || index === 0) {
      // 新的组拥有者：`click` 直接成组；页内首个 `meantime` 归一成 `click`（D3-12）。
      owner = { kind: 'click', index, children: [] };
      tree.push(owner);
      continue;
    }
    // `meantime` / `auto`：挂到最近的 click 组拥有者下（D3-11）。
    if (!owner) {
      throw triggerError(`第 ${index + 1} 个效果没有可依附的 click 组拥有者。`, api);
    }
    owner.children.push({ kind, index, children: [] });
  }

  return tree;
}

/** 一段 `<p:par>` 在原文里的下标范围。 */
export interface ParLayerRange {
  /** 起始下标（含）。 */
  start: number;
  /** 结束下标（不含）。 */
  end: number;
}

/**
 * par 三层切分的结果。
 *
 * 三段都是**原文切片**（还没做任何 token 替换）；`ranges` 给出它们在原文里的
 * 下标范围，引擎据此切出互不重叠的「自有片段」。
 */
export interface ParLayers {
  /** 外层 par 的完整原文（含中层与内层）。 */
  outer: string;
  /** 中层 par 的完整原文（含内层）。 */
  middle: string;
  /** 最内层行为 par 的完整原文（含 `presetID=`）。 */
  inner: string;
  /** 三段在原文里的下标范围。 */
  ranges: { outer: ParLayerRange; middle: ParLayerRange; inner: ParLayerRange };
}

/** 一段配对完整的 `<p:par>`。 */
interface ParSegment {
  /** 起始下标（含）。 */
  start: number;
  /** 结束下标（不含）。 */
  end: number;
}

/**
 * 判断一个配对 token 是不是**闭合**标签。
 *
 * token 形如 `<p:par>` / `</p:par>` —— 闭合标签的斜杠在**第 2 个字符**
 * （第 1 个字符是 `<`）。
 *
 * @param {string} token 配对 token
 * @returns {boolean} 是不是闭合标签
 */
function isClosingTag(token: string): boolean {
  return typeof token === 'string' && token.charAt(1) === '/';
}

/**
 * 扫出原文里所有配对完整的 `<p:par>` 段。
 *
 * 栈式配对 —— **不**用「碰到的第一个 `</p:par>` 就是本层的」那种猜法。
 *
 * @param {string} text 原文
 * @returns {ParSegment[]} 配对完整的段
 */
function scanParSegments(text: string): ParSegment[] {
  const segments: ParSegment[] = [];
  const stack: number[] = [];
  const tokenRe = /<p:par\b[^>]*>|<\/p:par>/g;
  let token = tokenRe.exec(text);
  while (token !== null) {
    if (isClosingTag(token[0])) {
      const start = stack.pop();
      if (typeof start === 'number') {
        segments.push({ start, end: token.index + token[0].length });
      }
    } else {
      stack.push(token.index);
    }
    token = tokenRe.exec(text);
  }
  return segments;
}

/**
 * 找包住目标段的那一段（体积最小的那段 = 层级最内的那层）。
 *
 * @param {ParSegment[]} segments 全部段
 * @param {ParSegment} target 目标段
 * @returns {ParSegment|null} 包住它的最小段（没有则 null）
 */
function enclosingSegment(segments: ParSegment[], target: ParSegment): ParSegment | null {
  let best: ParSegment | null = null;
  for (const segment of segments) {
    if (segment.start >= target.start || segment.end <= target.end) continue;
    if (!best || segment.end - segment.start < best.end - best.start) best = segment;
  }
  return best;
}

/**
 * 把一段模板 XML 切成「外层 / 中层 / 最内层行为 par」三段。
 *
 * 判据：含 `presetID=` 的那段是**最内层行为 par**（D3-09）；包住它的那段是中层；
 * 再包一层的是外层。三段都是**原文切片**，一个字符都没动过。
 *
 * @param {string} parXml 模板正文（一段完整的 par）
 * @param {string} [presetKey] 模板键（只进错误消息，便于定位）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {ParLayers} 三段原文 + 它们在原文里的下标范围
 */
export function splitParLayers(parXml: string, presetKey?: string, api: string = 'genXmlAnimation'): ParLayers {
  const text = typeof parXml === 'string' ? parXml : '';
  const label = presetKey ? `模板 ${presetKey} ` : '模板 ';
  const segments = scanParSegments(text);

  // 最内层 = 含 presetID 的那一段里最小的那个（D3-09）。
  let inner: ParSegment | null = null;
  for (const segment of segments) {
    if (text.slice(segment.start, segment.end).indexOf('presetID=') === -1) continue;
    if (!inner || segment.end - segment.start < inner.end - inner.start) inner = segment;
  }
  if (!inner) {
    throw triggerError(`${label}的 par 骨架异常：找不到带 presetID 的最内层 par。`, api);
  }

  const middle = enclosingSegment(segments, inner);
  if (!middle) {
    throw triggerError(`${label}的 par 骨架异常：找不到包住最内层 par 的中层 par。`, api);
  }
  const outer = enclosingSegment(segments, middle);
  if (!outer) {
    throw triggerError(`${label}的 par 骨架异常：找不到包住中层 par 的外层 par。`, api);
  }

  return {
    outer: text.slice(outer.start, outer.end),
    middle: text.slice(middle.start, middle.end),
    inner: text.slice(inner.start, inner.end),
    ranges: {
      outer: { start: outer.start, end: outer.end },
      middle: { start: middle.start, end: middle.end },
      inner: { start: inner.start, end: inner.end },
    },
  };
}

/**
 * 把某个 par **自己那层**的 `<p:childTnLst>` 内容整段换成给定子片段。
 *
 * 「自己那层」= 深度 0 的那一个 `<p:childTnLst>`：嵌套在里面的 childTnLst
 * （如最内层行为 par 自己的那个）不算数 —— 定位靠**配对扫描**，不靠
 * 「第一个闭合标签就是本层的」这种猜法。
 *
 * @param {string} parXml 一段 par 的原文
 * @param {string[]} children 新的子片段（按顺序拼进 childTnLst）
 * @param {string} [api] 调用方的 API 名（错误前缀，默认 `genXmlAnimation`）
 * @returns {string} 换过内容的 par 原文
 */
export function replaceChildTnLstContent(parXml: string, children: string[], api: string = 'genXmlAnimation'): string {
  const text = typeof parXml === 'string' ? parXml : '';
  const tokenRe = /<p:childTnLst\b[^>]*>|<\/p:childTnLst>/g;
  let depth = 0;
  let openEnd = -1;
  let closeStart = -1;
  let token = tokenRe.exec(text);
  while (token !== null) {
    if (isClosingTag(token[0])) {
      depth -= 1;
      if (depth === 0 && openEnd !== -1) {
        closeStart = token.index;
        break;
      }
    } else {
      if (depth === 0) openEnd = token.index + token[0].length;
      depth += 1;
    }
    token = tokenRe.exec(text);
  }
  if (openEnd === -1 || closeStart === -1) {
    throw triggerError('par 骨架异常：找不到 <p:childTnLst> 内容段。', api);
  }

  const body = (Array.isArray(children) ? children : [])
    .map((one) => (typeof one === 'string' ? one : ''))
    .join('');
  return text.slice(0, openEnd) + body + text.slice(closeStart);
}
