'use strict';

/**
 * tests/animation-validation.test.cjs —— 静态校验器（src/animations/validate.ts）的可执行自检。
 *
 * 结构（Phase 3 / OQ-09 修订）：
 *
 *   - **Phase-3 自检段（永远执行）**：全部在内存里的字符串副本上做，不碰仓内任何文件、
 *     不依赖任何外部语料 —— 正常页 / 坏 XML 的规则状态、`ok` 与 `skipped` 的组合、
 *     公开类型镜像的字段级一致、逐条非空洞注入（每条规则各一个必然违规的最小场景）。
 *     这段是 `npm test` 里对 validate.ts 的**唯一**行为证据。
 *   - **42 页真实语料段（无条件执行）**：42 页真实整页 XML + 42 份行为片段的
 *     逐份自检。按 D5-13（只依赖仓内夹具的断言一律进 `npm test` 常态），
 *     84 份夹具已在仓内 ⇒ 这一段默认就进断言计数；语料目录不在盘上时按 na 记。
 *
 * 覆盖四件事：
 *
 *   1. 正常页：七条规则全部 pass，报告的字段契约是固定的（D-07）；
 *   2. **逐条注入一个违反项**：那条规则 fail，其余规则仍然 pass ——
 *      这是 D-34 要求的「非空洞校验」，不是只跑一遍看个绿灯；
 *   3. 没有适用数据时是 **na**，不是 pass（D-27）；
 *   4. 坏 XML **不抛错**，落成 R1 的 fail（fail-closed，T-5-01）。
 *
 * 所有注入都在内存里的字符串副本上做，不碰仓库里的任何文件。
 *
 * Run with: `node tests/animation-validation.test.cjs`
 * （直接跑即覆盖含 42 页真实语料段在内的全部段落，不设任何环境变量。）
 */

const path = require('path');
const { loadTsModule } = require(path.join(__dirname, 'load-animation-module.cjs'));

const { validateAnimationTiming } = loadTsModule('src/animations/validate.ts');
const engine = loadTsModule('src/animations/engine.ts');

let failures = 0;
let checks = 0;

function check(label, actual, expected) {
  checks++;
  const ok = actual === expected;
  if (!ok) {
    failures++;
  }
  console.log(
    (ok ? 'PASS' : 'FAIL') +
      '  ' +
      label +
      (ok ? '' : '  —— 期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual))
  );
}

function checkTrue(label, condition, detail) {
  checks++;
  if (!condition) {
    failures++;
  }
  console.log((condition ? 'PASS' : 'FAIL') + '  ' + label + (condition ? '' : '  —— ' + (detail || '')));
}

/** 一页里带一个形状（spid = 2）。 */
const SLIDE_OPEN =
  '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
  '<p:cSld><p:spTree><p:sp><p:nvSpPr><p:cNvPr id="2" name="shape1"/></p:nvSpPr></p:sp></p:spTree></p:cSld>';
const SLIDE_CLOSE = '</p:sld>';

/**
 * 用引擎渲染出一页真实的动画时序（entrance_fade / 500ms / click）。
 *
 * 走的是生产路径：preparePageEffects → renderEffectSegments →
 * renderTimingEnvelope（「<p:bldP>」由测试自己拼 —— 引擎里那条
 * renderBuildParagraph 是私有的）。
 */
function buildSlideXml() {
  const host = { _slideObjects: [{ _type: 'shape', options: { id: 'shape1' } }] };
  const entries = [
    { elId: 'shape1', config: { effect: 'entrance_fade', duration: 500, trigger: 'click' } }
  ];
  const prepared = engine.preparePageEffects(host, entries);
  const segments = engine.renderEffectSegments(prepared, { next: 3 });
  const bldPs = prepared.map((effect) =>
    effect.segmentGrpIds
      .map((grpId) => '<p:bldP spid="' + effect.spid + '" grpId="' + grpId + '" animBg="1"/>')
      .join('')
  );
  // 第三段是 emitBuildList：打开才有 `<p:bldLst>` / `<p:bldP>`（D3-33 缺省不输出），
  // R2 只在 `<p:bldLst>` 存在时才有适用数据。
  return SLIDE_OPEN + engine.renderTimingEnvelope(segments, bldPs, true) + SLIDE_CLOSE;
}

const BASE_XML = buildSlideXml();

/** 一页里带两个形状（spid = 2 / 3）。 */
const SLIDE_OPEN_TWO =
  '<p:sld xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">' +
  '<p:cSld><p:spTree>' +
  '<p:sp><p:nvSpPr><p:cNvPr id="2" name="shape1"/></p:nvSpPr></p:sp>' +
  '<p:sp><p:nvSpPr><p:cNvPr id="3" name="shape2"/></p:nvSpPr></p:sp>' +
  '</p:spTree></p:cSld>';

/**
 * 用引擎渲染出一页带**两个**效果的动画时序（两个形状，各一个 entrance_fade）。
 *
 * 两个效果段各拿一个 grpId（0 / 1），是「页内唯一」的正常形态。
 */
function buildTwoEffectSlideXml() {
  const host = {
    _slideObjects: [
      { _type: 'shape', options: { id: 'shape1' } },
      { _type: 'shape', options: { id: 'shape2' } }
    ]
  };
  const entries = [
    { elId: 'shape1', config: { effect: 'entrance_fade', duration: 500, trigger: 'click' } },
    { elId: 'shape2', config: { effect: 'entrance_fade', duration: 500, trigger: 'click' } }
  ];
  const prepared = engine.preparePageEffects(host, entries);
  const segments = engine.renderEffectSegments(prepared, { next: 3 });
  const bldPs = prepared.map((effect) =>
    effect.segmentGrpIds
      .map((grpId) => '<p:bldP spid="' + effect.spid + '" grpId="' + grpId + '" animBg="1"/>')
      .join('')
  );
  return SLIDE_OPEN_TWO + engine.renderTimingEnvelope(segments, bldPs, true) + SLIDE_CLOSE;
}

/** 把第 index 个带 presetID 的行为节点的 grpId 改成指定值。 */
function setEffectGrpId(xml, index, grpId) {
  const re = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/g;
  let count = 0;
  let match = re.exec(xml);
  while (match !== null) {
    if (count === index) {
      const tag = match[0].replace(/\bgrpId="[^"]*"/, 'grpId="' + grpId + '"');
      return xml.slice(0, match.index) + tag + xml.slice(match.index + match[0].length);
    }
    count += 1;
    match = re.exec(xml);
  }
  return xml;
}

/** 把第 index 条 `<p:bldP>` 的 grpId 改成指定值。 */
function setBldPGrpId(xml, index, grpId) {
  const re = /<p:bldP\b[^>]*\/>/g;
  let count = 0;
  let match = re.exec(xml);
  while (match !== null) {
    if (count === index) {
      const tag = match[0].replace(/\bgrpId="[^"]*"/, 'grpId="' + grpId + '"');
      return xml.slice(0, match.index) + tag + xml.slice(match.index + match[0].length);
    }
    count += 1;
    match = re.exec(xml);
  }
  return xml;
}

/** 配置上下文：一条效果，模板库里查得到，段数也跟页面上对得上。 */
const GOOD_CTX = {
  pageNumber: 1,
  effects: [{ presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 }]
};

/** 取某一条规则的结果。 */
function ruleOf(report, rule) {
  return report.rules.find((item) => item.rule === rule);
}

/** 页面上所有 cTn 的 id（文档顺序）。 */
function cTnIds(xml) {
  const re = /<p:cTn\b[^>]*\bid="([^"]+)"/g;
  const ids = [];
  let match = re.exec(xml);
  while (match !== null) {
    ids.push(match[1]);
    match = re.exec(xml);
  }
  return ids;
}

/** 把第 n 个 cTn 的 id 改成别的值。 */
function setCTnId(xml, position, newId) {
  const re = /<p:cTn\b[^>]*\bid="[^"]+"[^>]*>/g;
  let count = 0;
  let match = re.exec(xml);
  while (match !== null) {
    count++;
    if (count === position) {
      const tag = match[0].replace(/\bid="[^"]+"/, 'id="' + newId + '"');
      return xml.slice(0, match.index) + tag + xml.slice(match.index + match[0].length);
    }
    match = re.exec(xml);
  }
  return xml;
}

/** 把带 presetID 的那个 cTn 的 nodeType 换掉。 */
function setBehaviorNodeType(xml, nodeType) {
  const re = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/g;
  const match = re.exec(xml);
  if (match === null) {
    return xml;
  }
  const tag = match[0].replace(/\bnodeType="[^"]*"/, 'nodeType="' + nodeType + '"');
  return xml.slice(0, match.index) + tag + xml.slice(match.index + match[0].length);
}

/** 把带 presetID 的那个 cTn 的 nodeType 属性整个去掉（模拟「效果节点漏写 nodeType」）。 */
function dropBehaviorNodeType(xml) {
  const re = /<p:cTn\b[^>]*\bpresetID="[^"]*"[^>]*>/g;
  const match = re.exec(xml);
  if (match === null) {
    return xml;
  }
  const tag = match[0].replace(/\s*\bnodeType="[^"]*"/, '');
  return xml.slice(0, match.index) + tag + xml.slice(match.index + match[0].length);
}

/** 让第一个 spTgt 指向一个页面上不存在的元素。 */
function pointSpTgtToNothing(xml) {
  return xml.replace(/<p:spTgt\b[^>]*\bspid="[^"]*"[^>]*>/, '<p:spTgt spid="9999"/>');
}

/**
 * 断言：只有目标规则 fail，其余规则仍然 pass。
 *
 * @param {string} label 用例名
 * @param {object} report 校验报告
 * @param {string} targetRule 目标规则号（R1..R7）
 */
function assertOnlyFails(label, report, targetRule) {
  const failed = report.rules.filter((item) => item.status === 'fail').map((item) => item.rule);
  checkTrue(
    label + '：只有 ' + targetRule + ' 判 fail',
    failed.length === 1 && failed[0] === targetRule,
    '实际 fail 集合：' + JSON.stringify(failed)
  );
  const others = report.rules.filter((item) => item.rule !== targetRule);
  const notPass = others
    .filter((item) => item.status !== 'pass')
    .map((item) => item.rule + '=' + item.status);
  checkTrue(
    label + '：其余规则仍然 pass',
    notPass.length === 0,
    '不是 pass 的规则：' + JSON.stringify(notPass)
  );
  const target = ruleOf(report, targetRule);
  checkTrue(
    label + '：' + targetRule + ' 列出了违反项',
    target.violations.length > 0,
    '违反项数量为 0'
  );
  const bare = target.violations.filter(
    (violation) =>
      typeof violation.message !== 'string' ||
      violation.message.length === 0 ||
      typeof violation.fixHint !== 'string' ||
      violation.fixHint.length === 0
  );
  checkTrue(
    label + '：每条违反项都带 message 与 fixHint',
    bare.length === 0,
    JSON.stringify(bare)
  );
  checkTrue(
    label + '：报告整体 ok === false',
    report.ok === false,
    '实际 ok=' + report.ok
  );
}

// ── 场景一：正常页 ───────────────────────────────────────────────
console.log('— 场景一：正常页，七条规则全部 pass —');
const good = validateAnimationTiming(BASE_XML, GOOD_CTX);
check('正常页 ok 为 true', good.ok, true);
check('正常页 skipped 为 false', good.skipped, false);
check('正常页 skipReason 为 null', good.skipReason, null);
check('正常页 pageNumber 取自上下文', good.pageNumber, 1);
check('规则条数是 7', good.rules.length, 7);
check(
  '规则顺序是 R1..R7',
  good.rules.map((item) => item.rule).join(','),
  'R1,R2,R3,R4,R5,R6,R7'
);
checkTrue(
  '七条规则全部 pass',
  good.rules.every((item) => item.status === 'pass'),
  JSON.stringify(good.rules.map((item) => item.rule + '=' + item.status))
);
check(
  '状态取值只有 pass/fail/na',
  good.rules.every((item) => ['pass', 'fail', 'na'].indexOf(item.status) !== -1),
  true
);
const slugs = [
  'cTn-id-unique',
  'grpId<->bldLst',
  'spid-exists',
  'nodeType-valid',
  'first-effect-not-afterEffect',
  'presetClass-aligned',
  'effect-count-matches'
];
slugs.forEach((slug, index) => {
  checkTrue(
    '规则 ' + good.rules[index].rule + ' 的标题含 slug「' + slug + '」',
    good.rules[index].title.indexOf(slug) !== -1,
    good.rules[index].title
  );
});

console.log('— 场景一之二：报告字段契约固定 —');
check(
  '报告的键就是 ok/pageNumber/skipped/skipReason/rules/effects/errors',
  Object.keys(good).sort().join(','),
  'effects,errors,ok,pageNumber,rules,skipReason,skipped'
);
check(
  '规则项的键就是 rule/title/status/violations',
  Object.keys(good.rules[0]).sort().join(','),
  'rule,status,title,violations'
);
check(
  '效果项的键就是 index/presetID/presetClass/trigger/expectedDuration/targetSpid',
  Object.keys(good.effects[0]).sort().join(','),
  'expectedDuration,index,presetClass,presetID,targetSpid,trigger'
);
check('效果清单有一条', good.effects.length, 1);
check('效果的 index 是 0', good.effects[0].index, 0);
check('效果的 presetID 是 10', good.effects[0].presetID, '10');
check('效果的 presetClass 是 entr', good.effects[0].presetClass, 'entr');
check('效果的 trigger 是 click', good.effects[0].trigger, 'click');
check('效果的 expectedDuration 是 500（毫秒）', good.effects[0].expectedDuration, 500);
check('效果的 targetSpid 是 2', good.effects[0].targetSpid, '2');

console.log('— 场景一之三：没有上下文的页面 —— R6/R7 是 na，不是 pass —');
const noCtx = validateAnimationTiming(BASE_XML);
check('没有上下文时 R6 是 na', ruleOf(noCtx, 'R6').status, 'na');
check('没有上下文时 R7 是 na', ruleOf(noCtx, 'R7').status, 'na');
check('没有上下文时其余规则仍然 pass', ruleOf(noCtx, 'R1').status, 'pass');

console.log('— 场景一之四：公开类型镜像的字段级一致 —');

/**
 * 从一份 TS 源码里取出一个 interface 的成员名（按大括号配对切出整块）。
 *
 * @param {string} source TS 源码
 * @param {string} name interface 名
 * @returns {Array<string>} 成员名（已去重、已排序）
 */
function interfaceFieldNames(source, name) {
  const text = String(source);
  const at = text.indexOf('interface ' + name + ' {');
  if (at === -1) return [];
  const open = text.indexOf('{', at);
  let depth = 0;
  for (let i = open; i < text.length; i++) {
    if (text[i] === '{') depth += 1;
    else if (text[i] === '}') {
      depth -= 1;
      if (depth === 0) {
        return text
          .slice(open + 1, i)
          .split('\n')
          .map((line) => line.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/, '').trim())
          .filter((line) => line.length > 0)
          .map((line) => {
            const m = line.match(/^([A-Za-z_$][A-Za-z0-9_$]*)\??\s*:/);
            return m ? m[1] : null;
          })
          .filter(Boolean)
          .sort();
      }
    }
  }
  return [];
}

const coreInterfacesSource = require('fs').readFileSync(
  path.join(__dirname, '..', 'src', 'core-interfaces.ts'),
  'utf8'
);
const publicDtsSource = require('fs').readFileSync(
  path.join(__dirname, '..', 'types', 'index.d.ts'),
  'utf8'
);
const internalValidateSource = require('fs').readFileSync(
  path.join(__dirname, '..', 'src', 'animations', 'validate.ts'),
  'utf8'
);

check(
  'src/core-interfaces.ts 与 types/index.d.ts 的 AnimationValidationRuleResult 字段集合一致',
  interfaceFieldNames(coreInterfacesSource, 'AnimationValidationRuleResult').join(','),
  interfaceFieldNames(publicDtsSource, 'AnimationValidationRuleResult').join(',')
);
check(
  'AnimationValidationRuleResult 的公开字段集合就是 rule/title/status/violations/note',
  interfaceFieldNames(coreInterfacesSource, 'AnimationValidationRuleResult').join(','),
  'note,rule,status,title,violations'
);
// 公开镜像是 src/animations/validate.ts 的 field-for-field 镜像：运行时声明了
// `note`，两份公开镜像就必须也有 —— 否则 TypeScript 消费者读不到 na 的理由。
check(
  '公开镜像的 AnimationValidationRuleResult 与运行时内部声明字段级一致',
  interfaceFieldNames(coreInterfacesSource, 'AnimationValidationRuleResult').join(','),
  interfaceFieldNames(internalValidateSource, 'AnimationValidationRuleResult').join(',')
);
check(
  'AnimationValidationReport 的公开字段集合固定',
  interfaceFieldNames(coreInterfacesSource, 'AnimationValidationReport').join(','),
  'effects,errors,ok,pageNumber,rules,skipReason,skipped'
);
check(
  '公开镜像的 AnimationValidationReport 与运行时内部声明字段级一致',
  interfaceFieldNames(coreInterfacesSource, 'AnimationValidationReport').join(','),
  interfaceFieldNames(internalValidateSource, 'AnimationValidationReport').join(',')
);
// 运行时真的会在 na 上给出 note（R2 缺 <p:bldLst> 时）。
const naRule = ruleOf(validateAnimationTiming(SLIDE_OPEN + SLIDE_CLOSE), 'R2');
check('R2 判 na 时运行时真的给出 note', typeof naRule.note, 'string');

// ── 场景二：逐条注入一个违反项 ───────────────────────────────────
console.log('— 场景二：逐条注入违反项 —');

const r1Xml = setCTnId(BASE_XML, cTnIds(BASE_XML).length, cTnIds(BASE_XML)[0]);
const r1Report = validateAnimationTiming(r1Xml, GOOD_CTX);
assertOnlyFails('R1 · cTn id 重复', r1Report, 'R1');
checkTrue(
  'R1 的违反项带节点定位（第几个 cTn）',
  ruleOf(r1Report, 'R1').violations[0].message.indexOf('第') !== -1,
  ruleOf(r1Report, 'R1').violations[0].message
);

const r2Xml = BASE_XML.replace(/<p:bldP\b[^>]*\/>/g, '');
const r2Report = validateAnimationTiming(r2Xml, GOOD_CTX);
assertOnlyFails('R2 · 有 bldLst 却没有 bldP', r2Report, 'R2');

const r2NaXml = BASE_XML.replace(/<p:bldLst>[\s\S]*?<\/p:bldLst>/, '');
const r2NaReport = validateAnimationTiming(r2NaXml, GOOD_CTX);
check('R2 · 完全没有 bldLst 时是 na', ruleOf(r2NaReport, 'R2').status, 'na');
check('R2 · 完全没有 bldLst 时其余规则不受影响', ruleOf(r2NaReport, 'R1').status, 'pass');

// ── 场景二之二：grpId 页内唯一（R2 的另一半） ───────────────────────────
// 规则标题写着「grpId 页内唯一」，实现就必须真的检查重复：两个行为节点
// 共用一个 grpId（PowerPoint 会把它们当成同一组）必须判 fail。
console.log('— 场景二之二：grpId 页内唯一 —— 重复的 grpId 必须 fail —');
const twoEffectXml = buildTwoEffectSlideXml();
const twoEffectCtx = {
  pageNumber: 1,
  effects: [
    { presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 },
    { presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 }
  ]
};
const normalTwoEffect = validateAnimationTiming(twoEffectXml, twoEffectCtx);
check('两个效果、grpId 互不相同时 R2 是 pass', ruleOf(normalTwoEffect, 'R2').status, 'pass');

const duplicateGrpIdXml = setBldPGrpId(setEffectGrpId(twoEffectXml, 1, '0'), 1, '0');
const duplicateGrpIdReport = validateAnimationTiming(duplicateGrpIdXml, twoEffectCtx);
check('R2 · 两个行为节点共用一个 grpId ⇒ R2 判 fail', ruleOf(duplicateGrpIdReport, 'R2').status, 'fail');
checkTrue(
  'R2 · grpId 重复的违反项点名「复用」',
  ruleOf(duplicateGrpIdReport, 'R2').violations.some((item) => item.message.indexOf('复用') !== -1),
  JSON.stringify(ruleOf(duplicateGrpIdReport, 'R2').violations.map((item) => item.message))
);
check('R2 · grpId 重复 ⇒ 报告整体 ok 为 false', duplicateGrpIdReport.ok, false);

const r3Report = validateAnimationTiming(pointSpTgtToNothing(BASE_XML), GOOD_CTX);
assertOnlyFails('R3 · spid 指向不存在的元素', r3Report, 'R3');

const r4Report = validateAnimationTiming(setBehaviorNodeType(BASE_XML, 'bogusNodeType'), GOOD_CTX);
assertOnlyFails('R4 · nodeType 取值非法', r4Report, 'R4');

// ── 场景二之三：效果节点漏写 nodeType（R4 的核心义务） ─────────────────
// 「整页一个 nodeType 都没有」不能把「效果节点缺 nodeType」吞成 na ——
// 那正是 R4 存在的理由。
console.log('— 场景二之三：效果节点漏写 nodeType 必须 fail —');
const noNodeTypeXml = dropBehaviorNodeType(BASE_XML);
const noNodeTypeReport = validateAnimationTiming(noNodeTypeXml, GOOD_CTX);
check('R4 · 效果节点缺 nodeType ⇒ R4 判 fail', ruleOf(noNodeTypeReport, 'R4').status, 'fail');
checkTrue(
  'R4 · 违反项点名「带 presetID 却没有 nodeType」',
  ruleOf(noNodeTypeReport, 'R4').violations.some(
    (item) => item.message.indexOf('带 presetID 却没有 nodeType') !== -1
  ),
  JSON.stringify(ruleOf(noNodeTypeReport, 'R4').violations.map((item) => item.message))
);
check('R4 · 效果节点缺 nodeType ⇒ 报告整体 ok 为 false', noNodeTypeReport.ok, false);

// 整页一个 nodeType 都没有、又没有效果节点 ⇒ 没有适用数据，仍是 na。
const noNodeTypeAtAllReport = validateAnimationTiming(SLIDE_OPEN + SLIDE_CLOSE, GOOD_CTX);
check(
  'R4 · 整页没有 nodeType 也没有效果节点时是 na',
  ruleOf(noNodeTypeAtAllReport, 'R4').status,
  'na'
);

// R3：整页有 <p:spTgt> 却没有一个 <p:cNvPr> ⇒ 引用存在、目标集合为空 ⇒ fail。
const noShapePageXml = BASE_XML.replace(/<p:cNvPr\b[^>]*\/>/g, '');
const noShapePageReport = validateAnimationTiming(noShapePageXml, GOOD_CTX);
check('R3 · 整页有 spTgt 却没有 cNvPr ⇒ R3 判 fail', ruleOf(noShapePageReport, 'R3').status, 'fail');

const r5Report = validateAnimationTiming(setBehaviorNodeType(BASE_XML, 'afterEffect'), GOOD_CTX);
assertOnlyFails('R5 · 第一个效果是 afterEffect', r5Report, 'R5');

const r6Ctx = {
  pageNumber: 1,
  effects: [{ presetClass: 'zzz', presetID: '999999', trigger: 'click', segmentCount: 1 }]
};
const r6Report = validateAnimationTiming(BASE_XML, r6Ctx);
assertOnlyFails('R6 · 配置里的 presetClass/presetID 库里没有', r6Report, 'R6');

const r7Ctx = {
  pageNumber: 1,
  effects: [
    { presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 },
    { presetClass: 'entr', presetID: '12', trigger: 'click', segmentCount: 1 }
  ]
};
const r7Report = validateAnimationTiming(BASE_XML, r7Ctx);
assertOnlyFails('R7 · 配置两个效果、页面上只渲染一个', r7Report, 'R7');

// ── 场景三：没有适用数据时是 na ───────────────────────────────────
console.log('— 场景三：没有适用数据时是 na，不是 pass —');
const bareSlide = SLIDE_OPEN + SLIDE_CLOSE;
const bareReport = validateAnimationTiming(bareSlide);
check(
  '没有 cTn 时七条规则全是 na',
  bareReport.rules.map((item) => item.status).join(','),
  'na,na,na,na,na,na,na'
);
checkTrue(
  '没有适用数据时没有一条被判 pass',
  bareReport.rules.every((item) => item.status !== 'pass'),
  JSON.stringify(bareReport.rules.map((item) => item.rule + '=' + item.status))
);
check('没有 p:timing 时 skipped 为 true', bareReport.skipped, true);
checkTrue(
  '没有 p:timing 时给出 skipReason',
  typeof bareReport.skipReason === 'string' && bareReport.skipReason.length > 0,
  String(bareReport.skipReason)
);
check('没有 p:timing 时 ok 仍为 true（没有 fail）', bareReport.ok, true);

// ── 场景三之二：配置了效果、页面上却没有时序 ─────────────────────────
// 「跳过」的语义是**没有可校验的数据**。配置了效果却没拼出时序，是明确的
// 失败（R7 对不上），不是「没数据」—— skipped 必须是 false，失败不能被吞掉。
console.log('— 场景三之二：配置了效果但页面没有 <p:timing> ⇒ 不是「跳过」，是失败 —');
const effectsButNoTiming = validateAnimationTiming(bareSlide, GOOD_CTX);
check('配置了效果但没有 p:timing 时 skipped 为 false', effectsButNoTiming.skipped, false);
check('配置了效果但没有 p:timing 时 skipReason 为 null', effectsButNoTiming.skipReason, null);
check('配置了效果但没有 p:timing 时 ok 为 false', effectsButNoTiming.ok, false);
check(
  '配置了效果但没有 p:timing 时 R7 判 fail（段数对不上）',
  ruleOf(effectsButNoTiming, 'R7').status,
  'fail'
);

// ── 场景四：坏 XML 不抛错 ─────────────────────────────────────────
console.log('— 场景四：坏 XML 不抛错，落成 R1 的 fail —');
const truncated = BASE_XML.slice(0, BASE_XML.indexOf('<p:timing>') + 60);
let broken = null;
try {
  broken = validateAnimationTiming(truncated, GOOD_CTX);
} catch (error) {
  broken = { threw: String(error) };
}
checkTrue('截断的 XML 没有抛错', broken && broken.threw === undefined, JSON.stringify(broken));
check('截断的 XML ok 为 false', broken.ok, false);
check('截断的 XML R1 是 fail', ruleOf(broken, 'R1').status, 'fail');
checkTrue(
  '截断的 XML 报出「XML 无法解析」',
  ruleOf(broken, 'R1').violations[0].message.indexOf('XML 无法解析') !== -1,
  ruleOf(broken, 'R1').violations[0].message
);
check(
  '截断的 XML 其余规则全是 na',
  broken.rules.slice(1).map((item) => item.status).join(','),
  'na,na,na,na,na,na'
);

// ── 场景五：行为片段（没有 p:timing 外壳）也能校验 ─────────────────
console.log('— 场景五：行为片段也能校验 —');
const fragment = BASE_XML.slice(
  BASE_XML.indexOf('<p:tnLst>'),
  BASE_XML.indexOf('</p:tnLst>') + '</p:tnLst>'.length
);
const fragmentReport = validateAnimationTiming(fragment);
checkTrue('行为片段没有抛错', fragmentReport !== undefined, 'undefined');
check('行为片段的 R1 会真的去查（不是 na）', ruleOf(fragmentReport, 'R1').status, 'pass');
check('行为片段的 R2 是 na（没有 bldLst）', ruleOf(fragmentReport, 'R2').status, 'na');

// ── 场景六：校验器依赖的注册表查询 ───────────────────────────────
console.log('— 场景六：注册表查询 getEffectByPreset —');
const registry = loadTsModule('src/animations/registry.ts');
const entr10 = registry.getEffectByPreset('entr', 10);
checkTrue('getEffectByPreset(entr, 10) 命中模板库', entr10.found === true, JSON.stringify(entr10));
checkTrue('getEffectByPreset(entr, 10) 模板数 >= 1', entr10.templateCount >= 1, JSON.stringify(entr10));
check('getEffectByPreset(entr, 10) isPath 为 false', entr10.isPath, false);
check('getEffectByPreset(entr, 10) 的 presetKey 是 entrance_fade', entr10.presetKeys[0], 'entrance_fade');
const missing = registry.getEffectByPreset('emph', 999999);
check('getEffectByPreset(emph, 999999) 没命中', missing.found, false);
check('getEffectByPreset(emph, 999999) 模板数是 0', missing.templateCount, 0);
check('getEffectByPreset(emph, 999999) presetKeys 是空的', missing.presetKeys.length, 0);
check('getEffectByPreset(path, 63) 命中路径模板', registry.getEffectByPreset('path', 63).found, true);
check('getEffectByPreset(path, 63) isPath 为 true', registry.getEffectByPreset('path', 63).isPath, true);
check('getEffectByPreset(path, 1) 没命中时 isPath 是 false', registry.getEffectByPreset('path', 1).isPath, false);
let registryThrew = false;
try {
  registry.getEffectByPreset('bogus', 'not-a-number');
} catch (error) {
  registryThrew = true;
}
check('getEffectByPreset 对垃圾输入不抛错', registryThrew, false);

// ── 收尾 ─────────────────────────────────────────────────────────
// ── 场景七：05-02 写盘闸门与公开入口 ─────────────────────────────
console.log('— 场景七：写盘闸门与公开入口（05-02）—');

const pptxModule = loadTsModule('src/pptxgen.ts');
const PptxGenJS = pptxModule.default || pptxModule;
const genXmlModule = loadTsModule('src/gen-xml.ts');
const JSZip = require('jszip');

/**
 * 造一页「动画目标不在页面上」的坏页。
 *
 * 往 _slideObjects 里塞一个 gen-objects 不会渲染的类型：它占掉一个 id 槽位，
 * 却不会产出 <p:cNvPr>；再给它挂动画，引擎算出的 spid 在页面上就找不到，
 * R3（spid-exists）因此报 fail。做法与 tests/animation-api.test.cjs 注入假对象一致。
 */
function buildViolatingDeck() {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();
  slide._slideObjects.push({ _type: 'ghost', options: { id: 'ghost1' } });
  slide.addText('正文', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
  slide.addAnimation('ghost1', { effect: 'entrance_fade', duration: 500 });
  return { pptx, slide };
}

/** 错误文案里每条违规占一行。 */
function violationLines(message) {
  return String(message)
    .split('\n')
    .filter((line) => line.indexOf('  - R') === 0);
}

async function runGateSection() {
  // --- 1. 默认开启：坏页在写盘闸门上抛错 ---
  {
    const { slide } = buildViolatingDeck();
    let thrown = null;
    try {
      genXmlModule.makeXmlSlide(slide);
    } catch (error) {
      thrown = error;
    }
    checkTrue('默认开启时坏页在 makeXmlSlide 阶段报错', thrown !== null, '没有抛错');
    checkTrue(
      '报错前缀是 ERROR: write() error: ',
      !!thrown && thrown.message.indexOf('ERROR: write() error: ') === 0,
      thrown ? thrown.message : ''
    );
    checkTrue('报错里带页码', !!thrown && thrown.message.indexOf('第 1 页') !== -1, thrown ? thrown.message : '');
    const lines = thrown ? violationLines(thrown.message) : [];
    checkTrue('报错列出全部违规项（>= 2 条）', lines.length >= 2, '违规行数 ' + lines.length);
    checkTrue(
      '每条违规都带规则号与修复建议',
      lines.length > 0 && lines.every((line) => /- R\d+ .+（修复建议：.+）/.test(line)),
      JSON.stringify(lines)
    );
  }

  // --- 2. 关掉开关：不再抛错，并且明确写「已跳过」 ---
  {
    const pptx = new PptxGenJS();
    pptx.options.validateAnimations = false;
    const slide = pptx.addSlide();
    slide._slideObjects.push({ _type: 'ghost', options: { id: 'ghost1' } });
    slide.addText('正文', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('ghost1', { effect: 'entrance_fade', duration: 500 });
    let thrown = null;
    let xml = '';
    try {
      xml = genXmlModule.makeXmlSlide(slide);
    } catch (error) {
      thrown = error;
    }
    check('关掉开关后不抛错', thrown, null);
    checkTrue('关掉开关后照样出 XML', xml.indexOf('<p:timing') !== -1, xml.slice(-120));
    const report = slide.validateAnimations();
    check('关掉开关时页级报告是 skipped', report.skipped, true);
    checkTrue(
      '关掉开关时报告写明「已跳过」',
      String(report.skipReason).indexOf('已跳过') !== -1,
      String(report.skipReason)
    );
    const warnings = slide.getAnimationWarnings();
    checkTrue(
      '关掉开关时警告写明「已跳过」',
      warnings.some((warning) => warning.indexOf('已跳过') !== -1),
      JSON.stringify(warnings)
    );
  }

  // --- 3. 页级与整篇入口 ---
  {
    const bad = buildViolatingDeck();
    const slideReport = bad.slide.validateAnimations();
    check('坏页的页级报告 ok 为 false', slideReport.ok, false);
    check('坏页的页级报告带页码', slideReport.pageNumber, 1);
    const failed = slideReport.rules.filter((rule) => rule.status === 'fail');
    check('坏页只有一条规则失败', failed.map((rule) => rule.rule).join(','), 'R3');
    checkTrue('坏页的页级报告列出违规明细', failed[0].violations.length >= 2, JSON.stringify(failed[0].violations));

    const deckReport = bad.pptx.validateAnimations();
    check('坏页的整篇报告 ok 为 false', deckReport.ok, false);
    check('坏页的整篇报告列出失败规则', deckReport.failedRules.join(','), 'R3');
    checkTrue('坏页的整篇报告有结论', deckReport.summary.indexOf('条规则未通过') !== -1, deckReport.summary);
  }

  // --- 4. 没有 p:timing 的页：闸门前后的字节完全一致 ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('没有动画的一页', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
    const gated = genXmlModule.makeXmlSlide(slide);
    const plain = genXmlModule.renderSlideXml(slide);
    check('没有 p:timing 的页，闸门前后的字节完全一致', gated === plain, true);
    checkTrue('没有 p:timing 的页不会多出 <p:timing>', gated.indexOf('<p:timing') === -1, gated.slice(-160));

    const buffer = await pptx.write({ outputType: 'nodebuffer' });
    const zip = await JSZip.loadAsync(buffer);
    const written = await zip.file('ppt/slides/slide1.xml').async('string');
    check('整篇写盘写出的页 XML 与渲染结果一致', written === plain, true);

    const deckReport = pptx.validateAnimations();
    check('没有动画的整篇报告 ok 为 true', deckReport.ok, true);
    check('没有动画的整篇报告逐页对应', deckReport.pages.length, 1);
    check('没有动画的整篇报告页码正确', deckReport.pages[0].pageNumber, 1);
  }

  // --- 5. 坏页走整篇写盘：写盘失败 ---
  {
    const bad = buildViolatingDeck();
    let writeError = null;
    try {
      await bad.pptx.write({ outputType: 'nodebuffer' });
    } catch (error) {
      writeError = error;
    }
    checkTrue(
      '坏页让整篇写盘失败，且错误前缀不变',
      !!writeError && writeError.message.indexOf('ERROR: write() error: ') !== -1,
      writeError ? writeError.message : '没有报错'
    );
  }
}

/** 真实语料自检（05-03 Task 2，D-30 / D-31 / D-32）。 */
function runRealCorpusChecks() {
  // 42 份真实整页 XML 与 42 份真实行为片段是**逐字节**入库的夹具（scripts/copy-real-samples.cjs），
  // 这里拿校验器一份一份地过。合格线（D-31）：规则 1/3/4/5 pass，规则 2/6/7 na（真实导出里没有
  // <p:bldLst>、也没有配置上下文），ok === true，每页恰好 1 个效果。片段没有 <p:cNvPr>，
  // 所以规则 3 自动 na，不该被误判失败（D-32）。
  console.log('— 场景八：42 页 + 42 片段真实语料自检 —');

  const nodeFs = require('fs');

  const REAL_SAMPLES_DIR = path.join(__dirname, 'fixtures', 'real-samples');
  const EXPECTED_SAMPLE_COUNT = 42;

  // 语料目录不在盘上 ⇒ 按 na 记（不算 pass，也不算失败）。
  if (!nodeFs.existsSync(REAL_SAMPLES_DIR)) {
    console.log('NA    真实语料自检：夹具目录不存在（' + REAL_SAMPLES_DIR + '），本机无适用数据。');
    return;
  }

  /** 文件名里第一段数字 —— 与 scripts/copy-real-samples.cjs 完全同一排序规则。 */
  function sampleOrder(name) {
    const match = name.match(/[0-9]+/);
    return match === null ? 0 : parseInt(match[0], 10);
  }

  /** 按前缀取夹具文件名，按「第一段数字升序」排序。 */
  function listSamples(prefix) {
    const pattern = new RegExp('^' + prefix + '[0-9]+[.]xml$');
    return nodeFs
      .readdirSync(REAL_SAMPLES_DIR)
      .filter((name) => pattern.test(name))
      .sort((left, right) => sampleOrder(left) - sampleOrder(right));
  }

  /**
   * 只在失败时打印的断言。42 份 × 每份十几条，逐条打印会把输出淹掉，
   * 所以静默通过、只在失败时喊一声 —— 仍然是逐份逐条断言，不是抽样。
   */
  function checkQuiet(label, actual, expected) {
    checks++;
    if (actual === expected) {
      return;
    }
    failures++;
    console.log('FAIL  ' + label + '  —— 期望 ' + JSON.stringify(expected) + '，实际 ' + JSON.stringify(actual));
  }

  const realSlides = listSamples('slide');
  const realFragments = listSamples('fragment');
  check('真实语料：整页 XML 是 42 份', realSlides.length, EXPECTED_SAMPLE_COUNT);
  check('真实语料：行为片段是 42 份', realFragments.length, EXPECTED_SAMPLE_COUNT);

  const slideRuleTally = {};
  const fragmentRuleTally = {};
  function bumpTally(tally, key) {
    tally[key] = (tally[key] || 0) + 1;
  }

  /** 42 份整页 XML：一条不漏地过校验。 */
  const failingSlides = [];
  for (const name of realSlides) {
    const xml = nodeFs.readFileSync(path.join(REAL_SAMPLES_DIR, name), 'utf8');
    let report = null;
    let thrown = null;
    try {
      report = validateAnimationTiming(xml);
    } catch (error) {
      thrown = String(error);
    }
    checkQuiet(name + '：解析不抛异常', thrown, null);
    if (thrown !== null) {
      failingSlides.push(name + ' 抛异常');
      continue;
    }
    checkQuiet(name + '：ok 为 true', report.ok, true);
    checkQuiet(
      name + '：没有任何规则判 fail',
      report.rules.filter((item) => item.status === 'fail').length,
      0
    );
    checkQuiet(name + '：R1 pass', ruleOf(report, 'R1').status, 'pass');
    checkQuiet(name + '：R2 是 na（真实导出没有 bldLst）', ruleOf(report, 'R2').status, 'na');
    checkQuiet(name + '：R3 pass', ruleOf(report, 'R3').status, 'pass');
    checkQuiet(name + '：R4 pass', ruleOf(report, 'R4').status, 'pass');
    checkQuiet(name + '：R5 pass', ruleOf(report, 'R5').status, 'pass');
    checkQuiet(name + '：R6 是 na（没有配置上下文）', ruleOf(report, 'R6').status, 'na');
    checkQuiet(name + '：R7 是 na（没有配置上下文）', ruleOf(report, 'R7').status, 'na');
    checkQuiet(name + '：效果数是 1', report.effects.length, 1);
    for (const rule of report.rules) {
      bumpTally(slideRuleTally, rule.rule + '=' + rule.status);
    }
    if (!report.ok) {
      failingSlides.push(name + ' ok=false');
    }
  }

  /** 42 份行为片段（没有 p:timing 外壳、没有 cNvPr）：不该被误判。 */
  const failingFragments = [];
  for (const name of realFragments) {
    const xml = nodeFs.readFileSync(path.join(REAL_SAMPLES_DIR, name), 'utf8');
    let report = null;
    let thrown = null;
    try {
      report = validateAnimationTiming(xml);
    } catch (error) {
      thrown = String(error);
    }
    checkQuiet(name + '：解析不抛异常', thrown, null);
    if (thrown !== null) {
      failingFragments.push(name + ' 抛异常');
      continue;
    }
    checkQuiet(name + '：片段没有 cNvPr，R3 自动 na', ruleOf(report, 'R3').status, 'na');
    checkQuiet(name + '：片段 ok 为 true', report.ok, true);
    for (const rule of report.rules) {
      bumpTally(fragmentRuleTally, rule.rule + '=' + rule.status);
    }
    if (!report.ok) {
      failingFragments.push(name + ' ok=false');
    }
  }

  check('42 份整页 XML 全部合格', failingSlides.join(', '), '');
  check('42 份行为片段全部合格', failingFragments.join(', '), '');

  console.log(
    '[real-samples] ' +
      realSlides.length +
      ' 页 + ' +
      realFragments.length +
      ' 片段：R1/R3/R4/R5 全 pass，R2/R6/R7 全 na，无 fail，每页 1 个效果；页面分布 ' +
      JSON.stringify(slideRuleTally) +
      '；片段分布 ' +
      JSON.stringify(fragmentRuleTally)
  );
}

/**
 * 零链模板按能力取时长（D5-12）。
 *
 * D5-10：零链模板（模板记录 `chainLength === 0`）只有一段 1ms 的显隐 set，
 * 没有任何可缩放的段落 ⇒ 引擎**只接受原生 1ms**，给别的时长就报错并点名该效果。
 * 那是引擎的**正确行为**，本段只钉住它，一个字都不改引擎（D5-10）。
 *
 * D5-12 要补的是「按模板能力取时长」这一层：判定**按模板记录的 chainLength === 0**，
 * 不写死效果名 —— 新增零链模板时这条断言照样成立。
 *
 * 期望值不抄：`chainLength` 从**模板记录**读（四张模板表），不读 MANIFEST.json
 * （它是审计快照，不是运行期数据源）。
 */
function runZeroChainDurationChecks() {
  console.log('— 场景九之二：零链模板按能力取时长（D5-12）—');

  /** 四张模板表合并后的全部模板记录（按实例键索引）。 */
  const templateRecords = {};
  const templateTables = [
    loadTsModule('src/animations/entrance.ts').entranceTemplates,
    loadTsModule('src/animations/emphasis.ts').emphasisTemplates,
    loadTsModule('src/animations/exit.ts').exitTemplates,
    loadTsModule('src/animations/path.ts').pathTemplates,
  ];
  for (const table of templateTables) {
    for (const key of Object.keys(table)) {
      templateRecords[key] = table[key];
    }
  }

  /** 零链模板：模板记录里 chainLength === 0 的那些（判定不写死效果名）。 */
  const zeroChainKeys = Object.keys(templateRecords)
    .filter((key) => templateRecords[key].chainLength === 0)
    .sort();

  checkTrue(
    '零链模板至少有一条（否则本段断言是空的，钉不住任何东西）',
    zeroChainKeys.length > 0,
    'count=' + zeroChainKeys.length
  );

  /** 用引擎渲染一页：抛出就返回错误，不抛就返回渲染结果。 */
  function renderZeroChainPage(effect, duration) {
    const host = { _slideObjects: [{ _type: 'shape', options: { id: 'shape1' } }] };
    const entries = [{ elId: 'shape1', config: { effect, duration, trigger: 'click' } }];
    try {
      const prepared = engine.preparePageEffects(host, entries);
      const segments = engine.renderEffectSegments(prepared, { next: 3 });
      return { error: null, xml: engine.renderTimingEnvelope(segments, [], true) };
    } catch (error) {
      return { error: error, xml: '' };
    }
  }

  for (const key of zeroChainKeys) {
    // (a) 非 1ms duration ⇒ 报错，且错误消息**点名该效果**。
    const scaled = renderZeroChainPage(key, 500);
    checkTrue(
      '零链模板用非 1ms duration 抛错并点名该效果：' + key,
      scaled.error !== null && scaled.error.message.indexOf(key) !== -1,
      scaled.error ? scaled.error.message : '没有抛错'
    );
    checkTrue(
      '零链模板用非 1ms duration 的错误文案说明「只接受原生 1ms」：' + key,
      scaled.error !== null && scaled.error.message.indexOf('只接受原生 1ms') !== -1,
      scaled.error ? scaled.error.message : '没有抛错'
    );

    // (b) 1ms duration ⇒ 通过（不抛错，且真的产出带 presetID 的行为节点）。
    const native = renderZeroChainPage(key, 1);
    checkTrue('零链模板用 1ms 通过：' + key, native.error === null, native.error ? native.error.message : '');
    checkTrue(
      '零链模板用 1ms 渲染出带 presetID 的行为节点：' + key,
      native.error === null && native.xml.indexOf('presetID=') !== -1,
      native.error ? native.error.message : '渲染结果里没有 presetID'
    );
  }
}

/** 逐规则非空洞注入（05-03 Task 3，D-34）：七条规则各一个必然违规的最小场景。 */
function runRuleInjectionChecks() {
  // D-34：每条规则各造一个**必然违规**的最小场景，断言该规则 fail、其余六条仍然 pass。
  // 所有注入都只作用在内存里的字符串副本或内存 ctx 对象上，不写盘、不改仓内任何文件。
  console.log('— 场景九：逐规则非空洞注入（R1–R7）—');

  const baseline = validateAnimationTiming(BASE_XML, GOOD_CTX);
  check(
    '注入前的基线：七条规则全 pass',
    baseline.rules.map((item) => item.rule + '=' + item.status).join(','),
    'R1=pass,R2=pass,R3=pass,R4=pass,R5=pass,R6=pass,R7=pass'
  );

  /**
   * 断言：目标规则 fail，其余六条仍然 pass，违反项齐全，报告 ok 为 false。
   *
   * @param {string} label 用例名
   * @param {object} report 校验报告
   * @param {string} targetRule 目标规则号（R1..R7）
   */
  function assertInjectedOnly(label, report, targetRule) {
    const target = ruleOf(report, targetRule);
    check(label + '：' + targetRule + ' 判 fail', target.status, 'fail');
    const notPass = report.rules
      .filter((item) => item.rule !== targetRule && item.status !== 'pass')
      .map((item) => item.rule + '=' + item.status);
    check(label + '：其余六条仍然 pass', notPass.join(','), '');
    checkTrue(label + '：' + targetRule + ' 列出了违反项', target.violations.length > 0, '违反项数量为 0');
    const bare = target.violations.filter(
      (violation) =>
        typeof violation.message !== 'string' ||
        violation.message.length === 0 ||
        typeof violation.fixHint !== 'string' ||
        violation.fixHint.length === 0
    );
    check(label + '：每条违反项都带 message 与 fixHint', bare.length, 0);
    check(label + '：报告整体 ok 为 false', report.ok, false);
  }

  // R1 —— 把最后一个 cTn 的 id 改成第一个 cTn 的 id：页内出现重复 id。
  const injectR1 = validateAnimationTiming(
    setCTnId(BASE_XML, cTnIds(BASE_XML).length, cTnIds(BASE_XML)[0]),
    GOOD_CTX
  );
  assertInjectedOnly('R1 注入：cTn id 重复', injectR1, 'R1');

  // R2 —— 保留 <p:bldLst> 外壳，但把里面的 <p:bldP> 全删掉：grpId 失去覆盖。
  const injectR2 = validateAnimationTiming(BASE_XML.replace(/<p:bldP\b[^>]*\/>/g, ''), GOOD_CTX);
  assertInjectedOnly('R2 注入：有 bldLst 却没有 bldP', injectR2, 'R2');

  // R3 —— 把 <p:spTgt> 的 spid 改成页面上不存在的 9999。
  const injectR3 = validateAnimationTiming(pointSpTgtToNothing(BASE_XML), GOOD_CTX);
  assertInjectedOnly('R3 注入：spid 指向不存在的元素', injectR3, 'R3');

  // R4 —— 把行为节点的 nodeType 写成 ST_TLTimeNodeType 里没有的字面量。
  const injectR4 = validateAnimationTiming(setBehaviorNodeType(BASE_XML, 'bogusNodeType'), GOOD_CTX);
  assertInjectedOnly('R4 注入：nodeType 取值非法', injectR4, 'R4');

  // R5 —— 首个带 presetID 的节点改成 afterEffect（合法字面量，但位置非法）。
  const injectR5 = validateAnimationTiming(setBehaviorNodeType(BASE_XML, 'afterEffect'), GOOD_CTX);
  assertInjectedOnly('R5 注入：第一个效果是 afterEffect', injectR5, 'R5');
  // 不串味：afterEffect 是**合法**字面量，R4（nodeType-valid）不该跟着红。
  check('R5 注入不串味：R4 仍然 pass', ruleOf(injectR5, 'R4').status, 'pass');

  // R6 —— 上下文里的 (presetClass, presetID) 在模板库里查不到；效果条数保持 1 条。
  const injectR6Ctx = {
    pageNumber: 1,
    effects: [{ presetClass: 'zzz', presetID: '999999', trigger: 'click', segmentCount: 1 }]
  };
  const injectR6 = validateAnimationTiming(BASE_XML, injectR6Ctx);
  assertInjectedOnly('R6 注入：配置里的 presetClass/presetID 库里没有', injectR6, 'R6');
  // 不串味：上下文里仍然只有 1 条效果，R7（effect-count-matches）不该跟着红。
  check('R6 注入不串味：R7 仍然 pass', ruleOf(injectR6, 'R7').status, 'pass');

  // R7 —— 配置里两条效果（两条都在库里查得到，所以 R6 仍是 pass），页面上只渲染出一段。
  const injectR7Ctx = {
    pageNumber: 1,
    effects: [
      { presetClass: 'entr', presetID: '10', trigger: 'click', segmentCount: 1 },
      { presetClass: 'entr', presetID: '12', trigger: 'click', segmentCount: 1 }
    ]
  };
  const injectR7 = validateAnimationTiming(BASE_XML, injectR7Ctx);
  assertInjectedOnly('R7 注入：配置两条效果、页面只渲染一段', injectR7, 'R7');

  // 注入用例一条都不许写盘：夹具目录的 84 份仍然是入库时的那 84 份。
  // 夹具目录不在盘上时按 na 记（本段不判红，也不算通过）。
  const fixtureDir = path.join(__dirname, 'fixtures', 'real-samples');
  if (!require('fs').existsSync(fixtureDir)) {
    console.log('NA    注入用例结束后夹具仍是 42 + 42 份：夹具目录不在盘上（本机无适用数据，按 na 记）');
  } else {
    check(
      '注入用例结束后夹具仍是 42 + 42 份',
      require('fs')
        .readdirSync(fixtureDir)
        .filter((name) => /^(slide|fragment)[0-9]+[.]xml$/.test(name)).length,
      84
    );
  }
}


// ── 场景八：错误契约（05-08 WR-01 / WR-02） ─────────────────────
console.log('— 场景八：公开入口不抛错 + 写盘前缀统一（05-08）—');

/** 一页「动画目标 ID 在页面上根本不存在」的页：渲染期一定会抛引擎异常。 */
function buildMissingTargetDeck() {
  const pptx = new PptxGenJS();
  const slide = pptx.addSlide();
  slide.addText('正文', { id: 'body1', x: 1, y: 1, w: 2, h: 1 });
  slide.addAnimation('ghost', { effect: 'entrance_fade', duration: 2000 });
  return { pptx, slide };
}

/** 写盘一次，返回抛出来的异常（没抛就是 null）。 */
async function captureWriteError(pptx) {
  try {
    await pptx.write({ outputType: 'nodebuffer' });
    return null;
  } catch (error) {
    return error;
  }
}

async function runErrorContractSection() {
  // --- 1. 页级公开入口：不抛错，原因落进 errors（WR-01） ---
  {
    const { slide } = buildMissingTargetDeck();
    let thrown = null;
    let report = null;
    try {
      report = slide.validateAnimations();
    } catch (error) {
      thrown = error;
    }
    checkTrue('slide.validateAnimations 不抛错', thrown === null, thrown && thrown.message);
    checkTrue('页级报告存在', report !== null, '没有报告');
    check('页级报告 ok 是 false', report.ok, false);
    check('页级报告 skipped 是 false', report.skipped, false);
    check('页级报告 errors 有 1 条', report.errors.length, 1);
    checkTrue(
      '页级 errors[0].message 带页码与原始原因',
      report.errors[0].message.indexOf('第 1 页') !== -1 &&
        report.errors[0].message.indexOf('页面上找不到自定义 ID "ghost"') !== -1,
      report.errors[0].message
    );
    checkTrue('页级 errors[0].fixHint 非空', report.errors[0].fixHint.length > 0, report.errors[0].fixHint);
    check('页级规则仍是 7 条', report.rules.length, 7);
    checkTrue(
      '渲染失败时 7 条规则一律 na（不编造违规）',
      report.rules.every((rule) => rule.status === 'na'),
      JSON.stringify(report.rules.map((rule) => rule.status))
    );
  }

  // --- 2. 文稿级公开入口：一页坏掉不中断整份报告（WR-01） ---
  {
    const pptx = new PptxGenJS();
    const bad = pptx.addSlide();
    bad.addText('坏页正文', { id: 'bad-body', x: 1, y: 1, w: 2, h: 1 });
    bad.addAnimation('ghost', { effect: 'entrance_fade', duration: 2000 });
    const good = pptx.addSlide();
    good.addText('好页正文', { id: 'good-body', x: 1, y: 1, w: 2, h: 1 });
    good.addAnimation('good-body', { effect: 'entrance_fade', duration: 500 });
    let thrown = null;
    let report = null;
    try {
      report = pptx.validateAnimations();
    } catch (error) {
      thrown = error;
    }
    checkTrue('pptx.validateAnimations 不抛错', thrown === null, thrown && thrown.message);
    check('文稿级报告仍有 2 页', report.pages.length, 2);
    check('坏页 pageNumber 是 1', report.pages[0].pageNumber, 1);
    check('坏页报告 ok 是 false', report.pages[0].report.ok, false);
    check('好页报告 ok 是 true', report.pages[1].report.ok, true);
    check('文稿级 ok 是 false', report.ok, false);
    check('failedRules 不因渲染失败被编造', report.failedRules.length, 0);
    check('文稿级 errors 汇总了坏页的错误', report.errors.length, report.pages[0].report.errors.length);
    checkTrue('summary 提到渲染错误', report.summary.indexOf('渲染错误') !== -1, report.summary);
  }

  // --- 3. 写盘路径前缀统一（WR-02） ---
  {
    const { pptx } = buildMissingTargetDeck();
    const thrown = await captureWriteError(pptx);
    const message = thrown ? thrown.message : '';
    checkTrue('写盘路径仍然抛错', thrown !== null, '没有抛错');
    checkTrue('写盘前缀是 ERROR: write() error: ', message.indexOf('ERROR: write() error: ') === 0, message);
    checkTrue('写盘错误带页码', message.indexOf('第 1 页') !== -1, message);
    checkTrue(
      '写盘错误带原始原因',
      message.indexOf('页面上找不到自定义 ID "ghost"') !== -1,
      message
    );
    checkTrue(
      '写盘错误里不再出现引擎内部前缀',
      message.indexOf('addAnimation() error:') === -1,
      message
    );
  }

  // --- 4. 闸门关闭时写盘前缀同样是 write()（WR-02 与开关无关） ---
  {
    const { pptx } = buildMissingTargetDeck();
    pptx.options.validateAnimations = false;
    const thrown = await captureWriteError(pptx);
    const message = thrown ? thrown.message : '';
    checkTrue('闸门关闭时写盘仍抛错', thrown !== null, '没有抛错');
    checkTrue('闸门关闭时前缀仍是 ERROR: write() error: ', message.indexOf('ERROR: write() error: ') === 0, message);
    checkTrue(
      '闸门关闭时也不出现引擎内部前缀',
      message.indexOf('addAnimation() error:') === -1,
      message
    );
  }

  // --- 5. 闸门关闭：册级汇总必须显式写「已跳过」（WR-03） ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('闸门关闭页', { id: 'gate-off-body', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('gate-off-body', { effect: 'entrance_fade', duration: 500 });
    pptx.options.validateAnimations = false;
    const report = pptx.validateAnimations();
    check('闸门关闭时册级 skipped 是 true', report.skipped, true);
    checkTrue(
      '闸门关闭时 skipReason 写「已跳过」并点明开关',
      report.skipReason.indexOf('已跳过') !== -1 &&
        report.skipReason.indexOf('validateAnimations = false') !== -1,
      report.skipReason
    );
    checkTrue(
      '闸门关闭时 summary 不读成「全部通过」',
      report.summary.indexOf('已跳过') !== -1 &&
        report.summary.indexOf('未执行任何规则') !== -1,
      report.summary
    );
    check('闸门关闭时逐页报告也标了跳过', report.pages[0].report.skipped, true);
    check('闸门关闭时逐页封面上是已跳过文案', report.pages[0].report.skipReason.indexOf('已跳过') !== -1, true);
  }

  // --- 6. 闸门开启：册级汇总不许出现跳过标记 ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('闸门开启页', { id: 'gate-on-body', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('gate-on-body', { effect: 'entrance_fade', duration: 500 });
    const report = pptx.validateAnimations();
    check('闸门开启时册级 skipped 是 false', report.skipped, false);
    check('闸门开启时 skipReason 是 null', report.skipReason, null);
    checkTrue('闸门开启时 summary 不含「已跳过」', report.summary.indexOf('已跳过') === -1, report.summary);
  }

  // --- 7. 闸门开启但整份文稿都没有 <p:timing>：也是跳过，不是「全部通过」 ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('没有动画', { x: 1, y: 1, w: 2, h: 1 });
    const report = pptx.validateAnimations();
    check('没有可校验时序时册级 skipped 是 true', report.skipped, true);
    checkTrue(
      '此时 skipReason 说明没有可校验的时序',
      report.skipReason.indexOf('<p:timing>') !== -1,
      report.skipReason
    );
    checkTrue(
      '此时 summary 仍标明已跳过且没执行规则',
      report.summary.indexOf('已跳过') !== -1 && report.summary.indexOf('未执行任何规则') !== -1,
      report.summary
    );
  }

  // --- 8. 非动画渲染失败：不被套上「动画时序渲染失败」（05-11 WR-01） ---
  // 一页带**非法超链接**（与动画无关）：写盘时必须原样冒泡 ——
  // 仍带写盘前缀与页码、仍含原始原因，但**不带**动画那半句。
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('body', { id: 'b1', x: 1, y: 1, w: 2, h: 1, hyperlink: 'not-an-object' });
    const thrown = await captureWriteError(pptx);
    const message = thrown ? thrown.message : '';
    checkTrue('非动画渲染失败时写盘仍抛错', thrown !== null, '没有抛错');
    checkTrue(
      '非动画渲染失败的消息不含「动画时序渲染失败」',
      message.indexOf('动画时序渲染失败') === -1,
      message
    );
    checkTrue(
      '非动画渲染失败仍以 ERROR: write() error: 开头',
      message.indexOf('ERROR: write() error: ') === 0,
      message
    );
    checkTrue('非动画渲染失败仍带页码', message.indexOf('第 1 页') !== -1, message);
    checkTrue(
      '非动画渲染失败仍含原始原因的关键片段（hyperlink）',
      message.indexOf('hyperlink') !== -1,
      message
    );
  }

  // --- 9. 动画渲染失败：四层全留（前缀 / 页码 / 动画文案 / 原始原因）（05-11 WR-01） ---
  // 这是第 8 条的**对照**：证明分流没有把动画失败也一起削掉。
  {
    const { pptx } = buildMissingTargetDeck();
    const thrown = await captureWriteError(pptx);
    const message = thrown ? thrown.message : '';
    checkTrue('动画渲染失败时写盘仍抛错', thrown !== null, '没有抛错');
    checkTrue(
      '动画渲染失败仍以 ERROR: write() error: 开头',
      message.indexOf('ERROR: write() error: ') === 0,
      message
    );
    checkTrue('动画渲染失败仍带页码', message.indexOf('第 1 页') !== -1, message);
    checkTrue(
      '动画渲染失败仍带「动画时序渲染失败」',
      message.indexOf('动画时序渲染失败') !== -1,
      message
    );
    checkTrue(
      '动画渲染失败仍含原始原因（页面上找不到自定义 ID）',
      message.indexOf('页面上找不到自定义 ID') !== -1,
      message
    );
  }

  // --- 10. 关闸门 + 渲染失败：页级 ok 恒为 false（05-11 WR-02） ---
  // `skipped`（没执行规则）与 `ok`（有没有渲染失败）是两个独立维度：
  // 关闸门 + 渲染失败 ⇒ ok=false + skipped=true + skipReason 有值 + errors 非空。
  {
    const { pptx, slide } = buildMissingTargetDeck();
    pptx.options.validateAnimations = false;
    const report = slide.validateAnimations();
    check('关闸门 + 渲染失败时页级 ok 是 false', report.ok, false);
    check('关闸门 + 渲染失败时页级 skipped 是 true', report.skipped, true);
    checkTrue(
      '关闸门 + 渲染失败时 skipReason 写「已跳过」',
      report.skipReason !== null && report.skipReason.indexOf('已跳过') !== -1,
      String(report.skipReason)
    );
    checkTrue(
      '关闸门 + 渲染失败时 errors 非空',
      report.errors.length >= 1,
      'errors.length=' + report.errors.length
    );
  }

  // --- 11. 关闸门 + 渲染成功：ok 仍是 true（不回归既有语义）（05-11 WR-02） ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('闸门关闭且渲染成功', { id: 'gate-off-ok-body', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('gate-off-ok-body', { effect: 'entrance_fade', duration: 500 });
    pptx.options.validateAnimations = false;
    const report = slide.validateAnimations();
    check('关闸门 + 渲染成功时页级 ok 是 true', report.ok, true);
    check('关闸门 + 渲染成功时页级 skipped 是 true', report.skipped, true);
    checkTrue(
      '关闸门 + 渲染成功时 skipReason 写「已跳过」',
      report.skipReason !== null && report.skipReason.indexOf('已跳过') !== -1,
      String(report.skipReason)
    );
  }

  // --- 12. 册级汇总在关闸门 + 渲染失败时报渲染错误计数（05-11 WR-02） ---
  {
    const { pptx } = buildMissingTargetDeck();
    pptx.options.validateAnimations = false;
    const report = pptx.validateAnimations();
    checkTrue(
      '关闸门 + 渲染失败时册级 summary 含「渲染错误」',
      report.summary.indexOf('渲染错误') !== -1,
      report.summary
    );
    checkTrue(
      '关闸门 + 渲染失败时册级 summary 带错误计数',
      report.summary.indexOf('项渲染错误') !== -1,
      report.summary
    );
    check('关闸门 + 渲染失败时册级 ok 是 false', report.ok, false);
    checkTrue(
      '关闸门 + 渲染失败时册级 errors 非空',
      report.errors.length >= 1,
      'errors.length=' + report.errors.length
    );
  }

  // --- 13. 册级汇总在无渲染错误时文案不漂移（05-11 WR-02） ---
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('闸门关闭且无渲染错误', { id: 'gate-off-clean-body', x: 1, y: 1, w: 2, h: 1 });
    slide.addAnimation('gate-off-clean-body', { effect: 'entrance_fade', duration: 500 });
    pptx.options.validateAnimations = false;
    const report = pptx.validateAnimations();
    checkTrue(
      '关闸门 + 无渲染错误时册级 summary 不含「渲染错误」',
      report.summary.indexOf('渲染错误') === -1,
      report.summary
    );
  }

  // --- 14. 方向面 / 参数面已退役（05-11 WR-03） ---
  // 三条断言走**两条不同的路径**，错误码的落点也不同 —— 不要混：
  //   A. addAnimation(direction) → 调用期抛错，消息点名「方向已折进动画键名」，
  //      **不挂 error.code**（引擎的 engineError() 只拼文案）；
  //   B. registry.resolveEffect(direction) → error.code 是 **E-ANIM-104**
  //      （这是 E-ANIM-104 唯一会出现的位置）；
  //   C. addAnimation(params) → 走**注册表**通道，error.code 是 **E-ANIM-105**。
  {
    const pptx = new PptxGenJS();
    const slide = pptx.addSlide();
    slide.addText('退役断言载体', { id: 'retired-body', x: 1, y: 1, w: 2, h: 1 });

    // A. addAnimation 路径（方向）：抛错 + 消息点名 + 不带 error.code
    let dirError = null;
    try {
      slide.addAnimation('retired-body', { effect: 'entrance_fade', duration: 500, direction: 'left' });
    } catch (error) {
      dirError = error;
    }
    checkTrue('addAnimation(direction) 在调用期抛错', dirError !== null, '没有抛错');
    checkTrue(
      'addAnimation(direction) 的消息点名「方向已折进动画键名」',
      dirError !== null &&
        String(dirError.message).indexOf('方向已折进动画键名') !== -1,
      dirError ? String(dirError.message) : '（没有抛错）'
    );
    checkTrue(
      'addAnimation(direction) 不带 error.code（引擎路径恒不带）',
      dirError !== null && dirError.code === undefined,
      dirError ? 'code=' + String(dirError.code) : '（没有抛错）'
    );

    // B. 注册表路径（方向）：E-ANIM-104 只在这里出现
    let regError = null;
    try {
      registry.resolveEffect('entrance_fade', { direction: 'left' });
    } catch (error) {
      regError = error;
    }
    checkTrue('registry.resolveEffect(direction) 抛错', regError !== null, '没有抛错');
    checkTrue(
      'registry.resolveEffect(direction) 的 error.code 是 E-ANIM-104',
      regError !== null && regError.code === 'E-ANIM-104',
      regError ? 'code=' + String(regError.code) : '（没有抛错）'
    );
    checkTrue(
      'registry.resolveEffect(direction) 的消息带 [E-ANIM-104] 标记',
      regError !== null && String(regError.message).indexOf('E-ANIM-104') !== -1,
      regError ? String(regError.message) : '（没有抛错）'
    );

    // C. addAnimation 路径（参数）：走注册表通道 ⇒ E-ANIM-105
    let parError = null;
    try {
      slide.addAnimation('retired-body', { effect: 'entrance_fade', duration: 500, params: { foo: 'bar' } });
    } catch (error) {
      parError = error;
    }
    checkTrue('addAnimation(params) 抛错', parError !== null, '没有抛错');
    checkTrue(
      'addAnimation(params) 的 error.code 是 E-ANIM-105',
      parError !== null && parError.code === 'E-ANIM-105',
      parError ? 'code=' + String(parError.code) : '（没有抛错）'
    );
    checkTrue(
      'addAnimation(params) 的消息带 E-ANIM-105',
      parError !== null && String(parError.message).indexOf('E-ANIM-105') !== -1,
      parError ? String(parError.message) : '（没有抛错）'
    );
  }
}
runGateSection()
  .catch((error) => {
    failures++;
    console.log('FAIL  场景七抛出异常：' + (error && error.message ? error.message : String(error)));
  })
  .then(() => runErrorContractSection())
  .catch((error) => {
    failures++;
    console.log('FAIL  场景八抛出异常：' + (error && error.message ? error.message : String(error)));
  })
  .then(() => {
    // 真实语料自检（05-03 Task 2）：84 份夹具已在仓内，按 D5-13 无条件执行。
    runRealCorpusChecks();
    runRuleInjectionChecks();
    runZeroChainDurationChecks();
    console.log('');
    console.log('合计 ' + checks + ' 项检查，失败 ' + failures + ' 项。');
    process.exit(failures === 0 ? 0 : 1);
  });