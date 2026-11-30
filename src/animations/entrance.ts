/**
 * 入场类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 唯一来源：`specs/wps-office-animation/动画XML配置/` 里 104 页真实 `p:timing` 片段
 * （WPS/Office 动画映射说明 · 阶段 02 语料重建）。每条模板是其中一页的顶层
 * `<p:par>` 容器的占位符化原文：属性顺序、实体写法、自闭合形式都与语料一致，
 * 只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      单段模板（只有一段参与缩放）的段时长
 *   __DUR_n__    多段模板第 n 段（0 起）的段时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *   __DELAY_n__  多段模板第 n 段（0 起）的段起始延时
 *   __HIDEDELAY__ 把形状置为 hidden 的那一条 `<p:set>` 的延时
 *
 * 段占位符的编号按文档顺序从 0 起，只给**参与缩放**的段编号；
 * `<p:set dur="1">` 的显隐节点恒为 1ms，不参与缩放，也没有段占位符。
 *
 * 模板主键是实例键（`entrance_fade` / `exit_zoom_out_bottom` …），不是 preset 三元组；
 * 三元组仍然作为 presetId / presetClass / presetSubtype 属性保留在每条模板上。
 * 分表依据是 `presetClass`，不是键名前缀 —— 8 条 `entrance_spin_*` 的 presetClass 是
 * `emph`，所以它们在本文件里（文档 §7.2）。
 * `defaultDuration` 取整条链的总长（D3-26）；`chainLength` 是链的**跨度**
 * （参与缩放的各段里 max(该段 delay + 该段 dur)），两者并存、互不覆盖。
 * `segments` 记每一段的原始 dur 与原始起始延时 —— 引擎按它缩放整条链，
 * 不在运行期解析模板 XML（D3-27）。
 */

import type { AnimationTemplate } from './registry';

export const entranceTemplates: Record<string, AnimationTemplate> = {
  'entrance_appear': {
    presetKey: 'entrance_appear',
    presetClass: 'entr',
    presetId: 1,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="1" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 1,
    chainLength: 0,
    segments: [
      { dur: 1, delay: 0, scales: false },
    ],
    hasFormula: false,
  },
  'entrance_fly_top': {
    presetKey: 'entrance_fly_top',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_right': {
    presetKey: 'entrance_fly_right',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_up_right': {
    presetKey: 'entrance_fly_up_right',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 3,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_bottom': {
    presetKey: 'entrance_fly_bottom',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_down_right': {
    presetKey: 'entrance_fly_down_right',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 6,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_left': {
    presetKey: 'entrance_fly_left',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_up_left': {
    presetKey: 'entrance_fly_up_left',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 9,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fly_down_left': {
    presetKey: 'entrance_fly_down_left',
    presetClass: 'entr',
    presetId: 2,
    presetSubtype: 12,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="entr" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="0-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_blinds_vertical': {
    presetKey: 'entrance_blinds_vertical',
    presetClass: 'entr',
    presetId: 3,
    presetSubtype: 5,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="3" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="blinds(vertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_blinds_horizontal': {
    presetKey: 'entrance_blinds_horizontal',
    presetClass: 'entr',
    presetId: 3,
    presetSubtype: 10,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="3" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="blinds(horizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_box_in': {
    presetKey: 'entrance_box_in',
    presetClass: 'entr',
    presetId: 4,
    presetSubtype: 16,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="4" presetClass="entr" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="box(in)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_box_out': {
    presetKey: 'entrance_box_out',
    presetClass: 'entr',
    presetId: 4,
    presetSubtype: 32,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="4" presetClass="entr" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="box(out)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_checkerboard_down': {
    presetKey: 'entrance_checkerboard_down',
    presetClass: 'entr',
    presetId: 5,
    presetSubtype: 5,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="5" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="checkerboard(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_checkerboard_across': {
    presetKey: 'entrance_checkerboard_across',
    presetClass: 'entr',
    presetId: 5,
    presetSubtype: 10,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="5" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="checkerboard(across)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_dissolve': {
    presetKey: 'entrance_dissolve',
    presetClass: 'entr',
    presetId: 9,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="9" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="dissolve"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fade': {
    presetKey: 'entrance_fade',
    presetClass: 'entr',
    presetId: 10,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 500, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_peek_in_top': {
    presetKey: 'entrance_peek_in_top',
    presetClass: 'entr',
    presetId: 12,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y-#ppt_h*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_peek_in_right': {
    presetKey: 'entrance_peek_in_right',
    presetClass: 'entr',
    presetId: 12,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x+#ppt_w*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_peek_in_bottom': {
    presetKey: 'entrance_peek_in_bottom',
    presetClass: 'entr',
    presetId: 12,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y+#ppt_h*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_peek_in_left': {
    presetKey: 'entrance_peek_in_left',
    presetClass: 'entr',
    presetId: 12,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="12" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x-#ppt_w*1.125000"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_random_bars_vertical': {
    presetKey: 'entrance_random_bars_vertical',
    presetClass: 'entr',
    presetId: 14,
    presetSubtype: 5,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="entr" presetSubtype="5" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="randombar(vertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_random_bars_horizontal': {
    presetKey: 'entrance_random_bars_horizontal',
    presetClass: 'entr',
    presetId: 14,
    presetSubtype: 10,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="14" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="randombar(horizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_split_horizontal_in': {
    presetKey: 'entrance_split_horizontal_in',
    presetClass: 'entr',
    presetId: 16,
    presetSubtype: 21,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="21" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(inVertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_split_vertical_in': {
    presetKey: 'entrance_split_vertical_in',
    presetClass: 'entr',
    presetId: 16,
    presetSubtype: 26,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="26" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(inHorizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_split_horizontal_out': {
    presetKey: 'entrance_split_horizontal_out',
    presetClass: 'entr',
    presetId: 16,
    presetSubtype: 37,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="37" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(outVertical)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_split_vertical_out': {
    presetKey: 'entrance_split_vertical_out',
    presetClass: 'entr',
    presetId: 16,
    presetSubtype: 42,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="16" presetClass="entr" presetSubtype="42" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="barn(outHorizontal)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_stretch_top': {
    presetKey: 'entrance_stretch_top',
    presetClass: 'entr',
    presetId: 17,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y-#ppt_h/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_stretch_right': {
    presetKey: 'entrance_stretch_right',
    presetClass: 'entr',
    presetId: 17,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x+#ppt_w/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_stretch_bottom': {
    presetKey: 'entrance_stretch_bottom',
    presetClass: 'entr',
    presetId: 17,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y+#ppt_h/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_stretch_left': {
    presetKey: 'entrance_stretch_left',
    presetClass: 'entr',
    presetId: 17,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_x-#ppt_w/2"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_stretch_across': {
    presetKey: 'entrance_stretch_across',
    presetClass: 'entr',
    presetId: 17,
    presetSubtype: 10,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="17" presetClass="entr" presetSubtype="10" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_strips_up_right': {
    presetKey: 'entrance_strips_up_right',
    presetClass: 'entr',
    presetId: 18,
    presetSubtype: 3,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(upRight)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_strips_down_right': {
    presetKey: 'entrance_strips_down_right',
    presetClass: 'entr',
    presetId: 18,
    presetSubtype: 6,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(downRight)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_strips_up_left': {
    presetKey: 'entrance_strips_up_left',
    presetClass: 'entr',
    presetId: 18,
    presetSubtype: 9,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(upLeft)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_strips_down_left': {
    presetKey: 'entrance_strips_down_left',
    presetClass: 'entr',
    presetId: 18,
    presetSubtype: 12,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="18" presetClass="entr" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="strips(downLeft)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wheel_1': {
    presetKey: 'entrance_wheel_1',
    presetClass: 'entr',
    presetId: 21,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(1)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wheel_2': {
    presetKey: 'entrance_wheel_2',
    presetClass: 'entr',
    presetId: 21,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(2)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wheel_3': {
    presetKey: 'entrance_wheel_3',
    presetClass: 'entr',
    presetId: 21,
    presetSubtype: 3,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(3)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wheel_4': {
    presetKey: 'entrance_wheel_4',
    presetClass: 'entr',
    presetId: 21,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(4)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wheel_8': {
    presetKey: 'entrance_wheel_8',
    presetClass: 'entr',
    presetId: 21,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wheel(8)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wipe_top': {
    presetKey: 'entrance_wipe_top',
    presetClass: 'entr',
    presetId: 22,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wipe_right': {
    presetKey: 'entrance_wipe_right',
    presetClass: 'entr',
    presetId: 22,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wipe_bottom': {
    presetKey: 'entrance_wipe_bottom',
    presetClass: 'entr',
    presetId: 22,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_wipe_left': {
    presetKey: 'entrance_wipe_left',
    presetClass: 'entr',
    presetId: 22,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="entr" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_in': {
    presetKey: 'entrance_zoom_in',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 16,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_out': {
    presetKey: 'entrance_zoom_out',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 32,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_out_bottom': {
    presetKey: 'entrance_zoom_out_bottom',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 36,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="36" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="1+(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h/2"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_in_slightly': {
    presetKey: 'entrance_zoom_in_slightly',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 272,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="272" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="2/3*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="2/3*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_out_slightly': {
    presetKey: 'entrance_zoom_out_slightly',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 288,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="288" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4/3*#ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="4/3*#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_zoom_in_center': {
    presetKey: 'entrance_zoom_in_center',
    presetClass: 'entr',
    presetId: 23,
    presetSubtype: 528,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="entr" presetSubtype="528" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_bounce': {
    presetKey: 'entrance_bounce',
    presetClass: 'entr',
    presetId: 26,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="26" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" tmFilter="0,0; 0.14,0.36; 0.43,0.73; 0.71,0.91; 1.0,1.0"><p:stCondLst><p:cond delay="__DELAY_1__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x-0.25"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" tmFilter="0.0,0.0; 0.25,0.07; 0.50,0.2; 0.75,0.467; 1.0,1.0"><p:stCondLst><p:cond delay="__DELAY_2__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/3"><p:val><p:fltVal val="0.5"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_3__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/9"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_4__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/27"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_5__" tmFilter="0, 0; 0.125,0.2665; 0.25,0.4; 0.375,0.465; 0.5,0.5;  0.625,0.535; 0.75,0.6; 0.875,0.7335; 1,1"><p:stCondLst><p:cond delay="__DELAY_5__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_y-sin(pi*$)/81"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_6__"><p:stCondLst><p:cond delay="__DELAY_6__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="60000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_7__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_7__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_8__"><p:stCondLst><p:cond delay="__DELAY_8__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="80000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_9__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_9__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_10__"><p:stCondLst><p:cond delay="__DELAY_10__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="90000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_11__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_11__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_12__"><p:stCondLst><p:cond delay="__DELAY_12__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="95000"/></p:animScale><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR_13__" decel="50000"><p:stCondLst><p:cond delay="__DELAY_13__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:to x="100000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 1822,
    chainLength: 2000,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 580, delay: 0, scales: true },
      { dur: 1822, delay: 0, scales: true },
      { dur: 664, delay: 0, scales: true },
      { dur: 664, delay: 664, scales: true },
      { dur: 332, delay: 1324, scales: true },
      { dur: 164, delay: 1656, scales: true },
      { dur: 26, delay: 650, scales: true },
      { dur: 166, delay: 676, scales: true },
      { dur: 26, delay: 1312, scales: true },
      { dur: 166, delay: 1338, scales: true },
      { dur: 26, delay: 1642, scales: true },
      { dur: 166, delay: 1668, scales: true },
      { dur: 26, delay: 1808, scales: true },
      { dur: 166, delay: 1834, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_ascend': {
    presetKey: 'entrance_ascend',
    presetClass: 'entr',
    presetId: 42,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="42" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y+.1"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 1000,
    chainLength: 1000,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 1000, delay: 0, scales: true },
      { dur: 1000, delay: 0, scales: true },
      { dur: 1000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_fadedswivel': {
    presetKey: 'entrance_fadedswivel',
    presetClass: 'entr',
    presetId: 45,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="45" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla="#ppt_w*sin(2.5*pi*$)"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="1"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 2000, delay: 0, scales: true },
      { dur: 2000, delay: 0, scales: true },
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: true,
  },
  'entrance_descend': {
    presetKey: 'entrance_descend',
    presetClass: 'entr',
    presetId: 47,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="47" presetClass="entr" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="#ppt_y-.1"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_y"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 1000,
    chainLength: 1000,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 1000, delay: 0, scales: true },
      { dur: 1000, delay: 0, scales: true },
      { dur: 1000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spinner': {
    presetKey: 'entrance_spinner',
    presetClass: 'entr',
    presetId: 49,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="49" presetClass="entr" presetSubtype="0" decel="100000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="0"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="#ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.rotation</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:fltVal val="360"/></p:val></p:tav><p:tav tm="100000"><p:val><p:fltVal val="0"/></p:val></p:tav></p:tavLst></p:anim><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 1, delay: 0, scales: false },
      { dur: 500, delay: 0, scales: true },
      { dur: 500, delay: 0, scales: true },
      { dur: 500, delay: 0, scales: true },
      { dur: 500, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
};
