/**
 * scripts/assert-animation-templates.cjs —— 模板产物的共享断言 harness。
 *
 * 生成器与测试共同引用这一个文件：生成器在发射前逐条断言，测试在回归时
 * 逐条断言。断言以「抛异常」的方式表达（而不是只 `process.exit`），
 * 这样调用方既能捕获异常、也能自己决定退出码。
 *
 * 断言集合 = D-03 的 ①–⑤ + ⑤-b + 两条附加断言：
 *
 *   ① 每个 `<p:spTgt>` 的 spid 都是 `__SPID__`，模板里不残留 `spid="4"`；
 *   ② `nodeType=` 只出现一次，且值为 `__NODETYPE__`；
 *   ③ 模板里没有 `xmlns:`，元素名只用 `p:` / `a:` 前缀，没有
 *      `p14:` / `mc:` / `AlternateContent`；
 *   ④ 三层骨架：`<p:par>` 开头 `</p:par>` 结尾、恰好三层嵌套、恰好一处
 *      `<p:cond delay="indefinite"/>`、内层 `<p:cond delay="__DELAY__"/>`、
 *      内层 `<p:cTn>` 保留字面量的 presetID / presetClass / presetSubtype、
 *      `__ID__` 的个数等于 `<p:cTn>` 的个数；
 *      `grpId="__GRPID__"` 按 `meta.hasGrpId` 条件生效 —— 为真时必须有，
 *      为假时模板里不许出现任何 `grpId=`（绝不凭空造一个）；
 *   ⑤ 每个元素名的开标签与闭标签数量配平，内层行为树里至少有一个
 *      p:set / p:anim / p:animEffect / p:animScale / p:animRot / p:animClr /
 *      p:animMotion；
 *   ⑤-b 每一条 `<p:anim>` 都必须指名至少一个可动画属性（`<p:attrNameLst>`
 *      里至少有一个带非空文本的 `<p:attrName>`）——「`<p:attrName/>` 为空」
 *      意味着这条 `<p:anim>` 不指名任何属性、不产生任何效果；
 *   附加一：带 ppt_x / ppt_y / ppt_w / ppt_h 的 `fmla` 取值必须带 `#` 前缀；
 *   附加二：行为节点的 `<p:cBhvr><p:cTn … dur>` 必须是 `__DUR__`，
 *      而 `<p:set>` 节点的 `dur` 必须保持字面值（OQ-08 的两半都要守住）。
 */

'use strict';

/** 允许出现在模板里的元素名前缀。 */
const ALLOWED_PREFIXES = ['p:', 'a:'];

/** 内层行为树里必须至少出现一个的行为节点。 */
const BEHAVIOUR_ELEMENTS = [
  'p:set',
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/** 会带时长占位符的行为节点（`<p:set>` 不在其中）。 */
const DURATION_ELEMENTS = [
  'p:anim',
  'p:animEffect',
  'p:animScale',
  'p:animRot',
  'p:animClr',
  'p:animMotion',
];

/**
 * 统计匹配数。
 *
 * @param {string} s 待统计的文本
 * @param {RegExp} re 匹配用的正则（需要带 g 标志）
 * @returns {number} 匹配次数
 */
const countOf = (s, re) => (s.match(re) || []).length;

/**
 * 扫描一段文本里的所有标签（对属性值里的引号敏感）。
 *
 * @param {string} frag 文本
 * @returns {Array<{name:string,closing:boolean,selfClosing:boolean,start:number,end:number}>} 标签列表
 */
function scanTags(frag) {
  const tags = [];
  let i = 0;

  while (i < frag.length) {
    const lt = frag.indexOf('<', i);
    if (lt === -1) {
      break;
    }

    if (frag.slice(lt, lt + 2) === '</') {
      const gt = frag.indexOf('>', lt);
      if (gt === -1) {
        break;
      }
      tags.push({
        name: frag.slice(lt + 2, gt).trim(),
        closing: true,
        selfClosing: false,
        start: lt,
        end: gt + 1,
      });
      i = gt + 1;
      continue;
    }

    let j = lt + 1;
    let quote = null;
    while (j < frag.length) {
      const ch = frag[j];
      if (quote) {
        if (ch === quote) {
          quote = null;
        }
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
      j++;
    }

    const inner = frag.slice(lt + 1, j);
    const selfClosing = inner.endsWith('/');
    const name = (inner.match(/^[A-Za-z_][\w:.-]*/) || [''])[0];
    tags.push({ name, closing: false, selfClosing, start: lt, end: j + 1 });
    i = j + 1;
  }

  return tags;
}

/**
 * 解析一个标签文本上的全部属性。
 *
 * @param {string} tag 标签文本（不含 `<` `>`）
 * @returns {Object<string,string>} 属性表
 */
function parseAttributes(tag) {
  const attrs = {};
  const re = /([A-Za-z_:][\w:.-]*)="([^"]*)"/g;
  let match = re.exec(tag);
  while (match !== null) {
    attrs[match[1]] = match[2];
    match = re.exec(tag);
  }
  return attrs;
}

/**
 * 取第 n 个 `<p:cTn>` 标签的文本。
 *
 * @param {string} frag 模板正文
 * @param {number} index 序号（0 起算）
 * @returns {string} 标签文本（含尖括号）
 */
function nthCTn(frag, index) {
  const re = /<p:cTn\b[^>]*>/g;
  let found = 0;
  let match = re.exec(frag);
  while (match !== null) {
    if (found === index) {
      return match[0];
    }
    found++;
    match = re.exec(frag);
  }
  return '';
}

/**
 * 断言一条模板满足全部不变量。
 *
 * @param {string} frag 模板正文
 * @param {{key:string, hasGrpId:boolean}} meta 模板元数据
 * @throws {Error} 任何一条不变量被违反时抛错
 */
function assertTemplate(frag, meta) {
  const key = meta && meta.key ? meta.key : '<unknown>';
  const fail = (message, code) => {
    const error = new Error(`Template ${key}: ${message}`);
    if (code) {
      error.code = code;
    }
    throw error;
  };

  if (typeof frag !== 'string' || !frag.length) {
    fail('the template body is empty');
    return;
  }

  const tags = scanTags(frag);

  // ① spTgt 的 spid 必须全是 __SPID__，模板里不许残留样本的 spid="4"。
  if (frag.indexOf('spid="4"') !== -1) {
    fail('a literal spid="4" leaked into the template');
  }
  for (const tag of tags) {
    if (tag.name !== 'p:spTgt' || tag.closing) {
      continue;
    }
    const attrs = parseAttributes(frag.slice(tag.start, tag.end).replace(/^<|>$/g, ''));
    if (attrs.spid !== '__SPID__') {
      fail(`<p:spTgt> carries spid="${attrs.spid}" (expected __SPID__)`);
    }
  }

  // ② nodeType 只许出现一次，且值必须是 __NODETYPE__。
  const nodeTypeCount = countOf(frag, /nodeType="/g);
  if (nodeTypeCount !== 1) {
    fail(`nodeType= appears ${nodeTypeCount} times (expected exactly 1)`);
  }
  if (frag.indexOf('nodeType="__NODETYPE__"') === -1) {
    fail('nodeType is not the __NODETYPE__ placeholder');
  }

  // ③ 不许带 xmlns，不许出现 p: / a: 之外的元素名，不许有 AlternateContent。
  if (/xmlns[:=]/.test(frag)) {
    fail('the template declares an xmlns: attribute');
  }
  if (frag.indexOf('AlternateContent') !== -1) {
    fail('the template contains an AlternateContent block');
  }
  for (const tag of tags) {
    if (!tag.name) {
      continue;
    }
    const allowed = ALLOWED_PREFIXES.some((prefix) => tag.name.indexOf(prefix) === 0);
    if (!allowed) {
      fail(`element <${tag.name}> uses a prefix other than p: / a:`);
    }
  }

  // ④ 三层骨架。
  if (frag.slice(0, '<p:par>'.length) !== '<p:par>') {
    fail('the template does not start with <p:par>');
  }
  if (frag.slice(-'</p:par>'.length) !== '</p:par>') {
    fail('the template does not end with </p:par>');
  }
  if (countOf(frag, /<p:par(?:\s|>)/g) !== 3) {
    fail(`the template has ${countOf(frag, /<p:par(?:\s|>)/g)} <p:par> layers (expected 3)`);
  }
  if (countOf(frag, /<\/p:par>/g) !== 3) {
    fail(`the template has ${countOf(frag, /<\/p:par>/g)} </p:par> closers (expected 3)`);
  }
  const indefiniteCount = countOf(frag, /<p:cond delay="indefinite"\/>/g);
  if (indefiniteCount !== 1) {
    fail(`the template has ${indefiniteCount} <p:cond delay="indefinite"/> (expected exactly 1)`);
  }
  if (countOf(frag, /<p:cond delay="__DELAY__"\/>/g) < 1) {
    fail('the inner layer has no <p:cond delay="__DELAY__"/>');
  }
  const innerCTn = nthCTn(frag, 2);
  if (!innerCTn) {
    fail('the template has no inner <p:cTn>');
  }
  const innerAttrs = parseAttributes(innerCTn.replace(/^<|>$/g, ''));
  if (!/^\d+$/.test(innerAttrs.presetID || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetID ("${innerAttrs.presetID}")`);
  }
  if (!/^[a-z]+$/.test(innerAttrs.presetClass || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetClass ("${innerAttrs.presetClass}")`);
  }
  if (!/^\d+$/.test(innerAttrs.presetSubtype || '')) {
    fail(`the inner <p:cTn> keeps a non-literal presetSubtype ("${innerAttrs.presetSubtype}")`);
  }
  const cTnCount = countOf(frag, /<p:cTn\b/g);
  const idCount = countOf(frag, /__ID__/g);
  if (idCount !== cTnCount) {
    fail(`__ID__ appears ${idCount} times but the template has ${cTnCount} <p:cTn> elements`);
  }

  const hasGrpId = !!(meta && meta.hasGrpId);
  if (hasGrpId) {
    if (frag.indexOf('grpId="__GRPID__"') === -1) {
      fail('grpId="__GRPID__" is missing although the source slice carries a grpId');
    }
  } else if (frag.indexOf('grpId=') !== -1) {
    fail('the template carries a grpId attribute although the source slice has none');
  }

  // ⑤ 标签配平 + 内层行为树。
  // 自闭合标签（<p:cond …/>）自成一体：它既不需要闭标签，也不该有闭标签，
  // 所以配平只比较「成对开标签」与「闭标签」两类。
  const opens = Object.create(null);
  const closes = Object.create(null);
  const selfClosed = Object.create(null);
  for (const tag of tags) {
    if (tag.closing) {
      closes[tag.name] = (closes[tag.name] || 0) + 1;
    } else if (tag.selfClosing) {
      selfClosed[tag.name] = (selfClosed[tag.name] || 0) + 1;
    } else {
      opens[tag.name] = (opens[tag.name] || 0) + 1;
    }
  }
  const names = Object.keys(opens).concat(Object.keys(closes), Object.keys(selfClosed));
  for (const name of names.filter((value, index) => names.indexOf(value) === index)) {
    const opened = opens[name] || 0;
    const closed = closes[name] || 0;
    if (opened !== closed) {
      fail(`<${name}> opens ${opened} times but closes ${closed} times`);
    }
  }

  const innerTree = frag.slice(frag.lastIndexOf('<p:childTnLst>'));
  const behaviour = BEHAVIOUR_ELEMENTS.filter((name) => innerTree.indexOf(`<${name}`) !== -1);
  if (!behaviour.length) {
    fail('the inner behaviour tree carries no behaviour element');
  }

  // ⑤-b 每一条 <p:anim> 都必须指名至少一个可动画属性。
  const animRe = /<p:anim\b[^>]*>([\s\S]*?)<\/p:anim>/g;
  let anim = animRe.exec(frag);
  while (anim !== null) {
    const list = /<p:attrNameLst>([\s\S]*?)<\/p:attrNameLst>/.exec(anim[1]);
    const named = /<p:attrName>([^<]+)<\/p:attrName>/.exec(list ? list[1] : '');
    if (!named) {
      fail('a <p:anim> names no animatable property (empty <p:attrName/>)', 'E-ANIM-005B');
    }
    anim = animRe.exec(frag);
  }

  // 附加一：fmla 里引用 ppt_x / ppt_y / ppt_w / ppt_h 时必须带 # 前缀。
  const fmlaRe = /fmla="([^"]*)"/g;
  let fmla = fmlaRe.exec(frag);
  while (fmla !== null) {
    const value = fmla[1];
    if (/ppt_[xywh]/.test(value) && /ppt_[xywh]/.test(value.replace(/#ppt_[xywh]/g, ''))) {
      fail(`a fmla value references a shape property without the # prefix ("${value}")`);
    }
    fmla = fmlaRe.exec(frag);
  }

  // 附加二：行为节点的时长是 __DUR__，<p:set> 的时长保持字面值。
  const behaviourRe = /<p:(set|animEffect|animScale|animMotion|animClr|animRot|anim)\b[^>]*>([\s\S]*?)<\/p:\1>/g;
  let behaviourNode = behaviourRe.exec(frag);
  while (behaviourNode !== null) {
    const tag = `p:${behaviourNode[1]}`;
    const durMatch = /<p:cBhvr\b[^>]*>\s*<p:cTn\b[^>]*?\sdur="([^"]*)"/.exec(behaviourNode[2]);
    if (durMatch) {
      if (DURATION_ELEMENTS.indexOf(tag) !== -1 && durMatch[1] !== '__DUR__') {
        fail(`<${tag}> keeps a literal duration ("${durMatch[1]}") instead of __DUR__`);
      }
      if (tag === 'p:set' && durMatch[1] === '__DUR__') {
        fail('<p:set> carries the __DUR__ placeholder (its duration must stay literal)');
      }
    }
    behaviourNode = behaviourRe.exec(frag);
  }
}

module.exports = { assertTemplate, countOf };
