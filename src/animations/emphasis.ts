/**
 * 强调类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 每条模板来自三个来源，但都走同一条占位符化 + 断言路径：
 *   source: sample      —— `动画示例.xml` 里一个顶层 `<p:par>` 容器的原文；
 *   source: derived     —— 同族模板的确定性改写（scripts/derive-templates.cjs）；
 *   source: handwritten —— 手写模板的原始形态（scripts/handwritten-templates.cjs）；
 * 属性顺序、实体写法、自闭合形式都与样本逐字节一致，只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId（源切片没有 grpId 的模板不带这个占位符；
 *                emph:1:2 / emph:7:2 由生成器按 D-35 补齐）
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      行为节点（p:anim / p:animEffect / p:animScale / p:animRot /
 *                p:animClr / p:animMotion）的时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *
 * 唯一一处偏离「与样本逐字节一致」的地方：D-35 要求给本模块的
 * emph:1:2 / emph:7:2 补 grpId 占位符 —— 属性位置与样本一致，只多这一个属性。
 *
 * `defaultDuration`：抽取件取样本自身的时长；派生件与手写件取自效果目录
 * （D-23：animate.css 家族 1000ms，fx* 家族 700ms）。
 * `sourcePresetKey` 记着派生件的来源模板（Phase 5 的 COM 校验按它回溯）。
 */

import type { AnimationTemplate } from './registry';

export const emphasisTemplates: Record<string, AnimationTemplate> = {
  'emph:1:2': {
    presetKey: 'emph:1:2',
    presetClass: 'emph',
    presetId: 1,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="1" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="2000" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="2000" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:2:0': {
    presetKey: 'emph:2:0',
    presetClass: 'emph',
    presetId: 2,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="emph" presetSubtype="0" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="381"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmAbs val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontFamily</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="黑体"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 0,
    hasFormula: false,
  },
  'emph:3:2': {
    presetKey: 'emph:3:2',
    presetClass: 'emph',
    presetId: 3,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="3" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="385"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:4:2': {
    presetKey: 'emph:4:2',
    presetClass: 'emph',
    presetId: 4,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="4" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="389"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim to="1.5" calcmode="lin" valueType="num"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontSize</p:attrName></p:attrNameLst></p:cBhvr></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:5:1': {
    presetKey: 'emph:5:1',
    presetClass: 'emph',
    presetId: 5,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="5" presetClass="emph" presetSubtype="1" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="393"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmAbs val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontStyle</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="normal"/></p:to></p:set><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontWeight</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="bold"/></p:to></p:set><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.textDecorationUnderline</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="false"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 0,
    hasFormula: false,
  },
  'emph:6:0': {
    presetKey: 'emph:6:0',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="150000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:6:1': {
    presetKey: 'emph:6:1',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="100000"/><p:to x="100000" y="115000"/></p:animScale><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y-0.08"/></p:val></p:tav></p:tavLst></p:anim><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="200"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="115000"/><p:to x="105000" y="95000"/></p:animScale><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="200"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y-0.08"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:6:2': {
    presetKey: 'emph:6:2',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_w*1.3"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="350"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_w*1.3"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:7:2': {
    presetKey: 'emph:7:2',
    presetClass: 'emph',
    presetId: 7,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="7" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="2000" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:8:0': {
    presetKey: 'emph:8:0',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animRot by="21600000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:9:0': {
    presetKey: 'emph:9:0',
    presetClass: 'emph',
    presetId: 9,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="9" presetClass="emph" presetSubtype="0" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmAbs val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr rctx="PPT"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.opacity</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="0.5"/></p:to></p:set><p:animEffect filter="image" prLst="opacity: 0.5"><p:cBhvr rctx="IE"><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 0,
    hasFormula: false,
  },
  'emph:10:0': {
    presetKey: 'emph:10:0',
    presetClass: 'emph',
    presetId: 10,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="417"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim calcmode="discrete" valueType="str"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontWeight</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="normal"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="bold"/></p:val></p:tav><p:tav tm="60000"><p:val><p:strVal val="normal"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="normal"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 2000,
    hasFormula: false,
  },
  'emph:10:1': {
    presetKey: 'emph:10:1',
    presetClass: 'emph',
    presetId: 10,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="emph" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim calcmode="discrete" valueType="num"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.opacity</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="1"/></p:val></p:tav><p:tav tm="25000"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="50000"><p:val><p:fltVal val="1"/></p:val></p:tav><p:tav tm="75000"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:14:0': {
    presetKey: 'emph:14:0',
    presetClass: 'emph',
    presetId: 14,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="100"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="100"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillColor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="1900" fill="hold"><p:stCondLst><p:cond delay="100"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="1900" fill="hold"><p:stCondLst><p:cond delay="100"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="100000"/><p:to x="100000" y="5000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="200"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="5000"/><p:to x="120000" y="150000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="1400"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="120000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 1900,
    hasFormula: false,
  },
  'emph:14:1': {
    presetKey: 'emph:14:1',
    presetClass: 'emph',
    presetId: 14,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="emph" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="100000"/><p:to x="125000" y="75000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="250"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="125000" y="75000"/><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="500"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="100000"/><p:to x="75000" y="125000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="750"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="75000" y="125000"/><p:to x="100000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:15:0': {
    presetKey: 'emph:15:0',
    presetClass: 'emph',
    presetId: 15,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="15" presetClass="emph" presetSubtype="0" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="431"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmAbs val="25"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="indefinite"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontWeight</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="bold"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 0,
    hasFormula: false,
  },
  'emph:16:0': {
    presetKey: 'emph:16:0',
    presetClass: 'emph',
    presetId: 16,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="4000"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:clrVal><a:schemeClr val="accent2"/></p:clrVal></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:clrVal><a:schemeClr val="accent2"/></p:clrVal></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:18:0': {
    presetKey: 'emph:18:0',
    presetClass: 'emph',
    presetId: 18,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="441"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmPct val="4000"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.textDecorationUnderline</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:19:0': {
    presetKey: 'emph:19:0',
    presetClass: 'emph',
    presetId: 19,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="19" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:20:0': {
    presetKey: 'emph:20:0',
    presetClass: 'emph',
    presetId: 20,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="20" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="10000"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="500" autoRev="1" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:clrVal><a:schemeClr val="accent2"/></p:clrVal></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" autoRev="1" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:clrVal><a:schemeClr val="accent2"/></p:clrVal></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" autoRev="1" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:21:0': {
    presetKey: 'emph:21:0',
    presetClass: 'emph',
    presetId: 21,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="7200000" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="7200000" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="7200000" s="0" l="0"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:22:0': {
    presetKey: 'emph:22:0',
    presetClass: 'emph',
    presetId: 22,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="-7200000" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="-7200000" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="-7200000" s="0" l="0"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:23:0': {
    presetKey: 'emph:23:0',
    presetClass: 'emph',
    presetId: 23,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="10842353" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="10842353" s="0" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="10842353" s="0" l="0"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:24:0': {
    presetKey: 'emph:24:0',
    presetClass: 'emph',
    presetId: 24,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="24" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-12549" l="-25098"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-12549" l="-25098"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-12549" l="-25098"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:25:0': {
    presetKey: 'emph:25:0',
    presetClass: 'emph',
    presetId: 25,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="25" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-70588" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-70588" l="0"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="-70588" l="0"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:26:0': {
    presetKey: 'emph:26:0',
    presetClass: 'emph',
    presetId: 26,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="26" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animEffect transition="out" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" tmFilter="0, 0; .2, .5; .8, .5; 1, 0"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="105000" y="105000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:27:0': {
    presetKey: 'emph:27:0',
    presetClass: 'emph',
    presetId: 27,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="27" presetClass="emph" presetSubtype="0" fill="remove" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="remove"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="bg1"/></p:to></p:animClr><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="remove"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="bg1"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="250" autoRev="1" fill="remove"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="250" autoRev="1" fill="remove"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 250,
    hasFormula: false,
  },
  'emph:28:0': {
    presetKey: 'emph:28:0',
    presetClass: 'emph',
    presetId: 28,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="28" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="505"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmPct val="10000"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:anim to="1.5" calcmode="lin" valueType="num"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontSize</p:attrName></p:attrNameLst></p:cBhvr></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:30:0': {
    presetKey: 'emph:30:0',
    presetClass: 'emph',
    presetId: 30,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="30" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="12549" l="25098"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="12549" l="25098"/></p:by></p:animClr><p:animClr clrSpc="hsl" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>stroke.color</p:attrName></p:attrNameLst></p:cBhvr><p:by><p:hsl h="0" s="12549" l="25098"/></p:by></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:31:0': {
    presetKey: 'emph:31:0',
    presetClass: 'emph',
    presetId: 31,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="31" presetClass="emph" presetSubtype="0" grpId="__GRPID__" nodeType="__NODETYPE__" nodePh="1"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:endCondLst><p:cond evt="begin" delay="0"><p:tn val="519"/></p:cond></p:endCondLst><p:iterate type="lt"><p:tmAbs val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:clrVal><a:schemeClr val="accent2"/></p:clrVal></p:to></p:set><p:set><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontStyle</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="italic"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.fontWeight</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="bold"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="500" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.textDecorationUnderline</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 500,
    hasFormula: false,
  },
  'emph:32:0': {
    presetKey: 'emph:32:0',
    presetClass: 'emph',
    presetId: 32,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="32" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="200"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="400"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="600"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="800"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 100,
    hasFormula: false,
  },
  'emph:32:1': {
    presetKey: 'emph:32:1',
    presetClass: 'emph',
    presetId: 32,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="32" presetClass="emph" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="10000"><p:val><p:strVal val="#ppt_x-0.01"/></p:val></p:tav><p:tav tm="20000"><p:val><p:strVal val="#ppt_x+0.01"/></p:val></p:tav><p:tav tm="30000"><p:val><p:strVal val="#ppt_x-0.01"/></p:val></p:tav><p:tav tm="40000"><p:val><p:strVal val="#ppt_x+0.01"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_x-0.01"/></p:val></p:tav><p:tav tm="60000"><p:val><p:strVal val="#ppt_x+0.01"/></p:val></p:tav><p:tav tm="70000"><p:val><p:strVal val="#ppt_x-0.01"/></p:val></p:tav><p:tav tm="80000"><p:val><p:strVal val="#ppt_x+0.01"/></p:val></p:tav><p:tav tm="90000"><p:val><p:strVal val="#ppt_x-0.01"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:32:2': {
    presetKey: 'emph:32:2',
    presetClass: 'emph',
    presetId: 32,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="32" presetClass="emph" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="10000"><p:val><p:strVal val="#ppt_y-0.01"/></p:val></p:tav><p:tav tm="20000"><p:val><p:strVal val="#ppt_y+0.01"/></p:val></p:tav><p:tav tm="30000"><p:val><p:strVal val="#ppt_y-0.01"/></p:val></p:tav><p:tav tm="40000"><p:val><p:strVal val="#ppt_y+0.01"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_y-0.01"/></p:val></p:tav><p:tav tm="60000"><p:val><p:strVal val="#ppt_y+0.01"/></p:val></p:tav><p:tav tm="70000"><p:val><p:strVal val="#ppt_y-0.01"/></p:val></p:tav><p:tav tm="80000"><p:val><p:strVal val="#ppt_y+0.01"/></p:val></p:tav><p:tav tm="90000"><p:val><p:strVal val="#ppt_y-0.01"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
  'emph:33:0': {
    presetKey: 'emph:33:0',
    presetClass: 'emph',
    presetId: 33,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="33" presetClass="emph" presetSubtype="0" fill="remove" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr override="childStyle"><p:cTn id="__ID__" dur="__DUR__" accel="50000" autoRev="1" fill="hold" tmFilter="0, 0; .33333, 1; 1, 1"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.color</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:animClr clrSpc="rgb" dir="cw"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" accel="50000" autoRev="1" fill="hold" tmFilter="0, 0; .33333, 1; 1, 1"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fillcolor</p:attrName></p:attrNameLst></p:cBhvr><p:to><a:schemeClr val="accent2"/></p:to></p:animClr><p:set><p:cBhvr><p:cTn id="__ID__" dur="3000" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.type</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="solid"/></p:to></p:set><p:set><p:cBhvr><p:cTn id="__ID__" dur="3000" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>fill.on</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="true"/></p:to></p:set><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" accel="50000" autoRev="1" fill="hold" tmFilter="0, 0; .33333, 1; 1, 1"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="100000" y="100000"/><p:to x="100000" y="140000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 1500,
    hasFormula: false,
  },
  'emph:34:0': {
    presetKey: 'emph:34:0',
    presetClass: 'emph',
    presetId: 34,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="34" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="10000"/></p:iterate><p:childTnLst><p:animMotion origin="layout" path="M 0.0 0.0 L 0.0 -0.07213" pathEditMode="relative" ptsTypes=""><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" accel="50000" decel="50000" autoRev="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion><p:animRot by="1500000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-1500000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="125"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-1500000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="250"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="1500000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="375"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 250,
    hasFormula: false,
  },
  'emph:36:0': {
    presetKey: 'emph:36:0',
    presetClass: 'emph',
    presetId: 36,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="36" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="10000"/></p:iterate><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="80000" y="100000"/></p:animScale><p:anim by="(#ppt_w*0.10)" calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr></p:anim><p:anim by="(-#ppt_w*0.10)" calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:anim><p:animRot by="-480000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" autoRev="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'sample',
    defaultDuration: 250,
    hasFormula: false,
  },
  'emph:36:1': {
    presetKey: 'emph:36:1',
    presetClass: 'emph',
    presetId: 36,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="36" presetClass="emph" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_w*0.85"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_h*1.15"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="#ppt_x-0.05"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'handwritten',
    defaultDuration: 1000,
    hasFormula: false,
  },
};
