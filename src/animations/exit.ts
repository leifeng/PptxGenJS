/**
 * 退场类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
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

export const exitTemplates: Record<string, AnimationTemplate> = {
  'exit_fly_top': {
    presetKey: 'exit_fly_top',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_right': {
    presetKey: 'exit_fly_right',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_up_right': {
    presetKey: 'exit_fly_up_right',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 3,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_bottom': {
    presetKey: 'exit_fly_bottom',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_x"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_down_right': {
    presetKey: 'exit_fly_down_right',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 6,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="6" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_left': {
    presetKey: 'exit_fly_left',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="ppt_y"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_up_left': {
    presetKey: 'exit_fly_up_left',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 9,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="9" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fly_down_left': {
    presetKey: 'exit_fly_down_left',
    presetClass: 'exit',
    presetId: 2,
    presetSubtype: 12,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="2" presetClass="exit" presetSubtype="12" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="0-ppt_w/2"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_fade': {
    presetKey: 'exit_fade',
    presetClass: 'exit',
    presetId: 10,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="10" presetClass="exit" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 500, delay: 0, scales: true },
      { dur: 1, delay: 499, scales: false },
    ],
    hiddenDelay: 499,
    hasFormula: false,
  },
  'exit_wheel_1': {
    presetKey: 'exit_wheel_1',
    presetClass: 'exit',
    presetId: 21,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(1)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_wheel_2': {
    presetKey: 'exit_wheel_2',
    presetClass: 'exit',
    presetId: 21,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(2)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_wheel_3': {
    presetKey: 'exit_wheel_3',
    presetClass: 'exit',
    presetId: 21,
    presetSubtype: 3,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="3" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(3)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_wheel_4': {
    presetKey: 'exit_wheel_4',
    presetClass: 'exit',
    presetId: 21,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(4)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_wheel_8': {
    presetKey: 'exit_wheel_8',
    presetClass: 'exit',
    presetId: 21,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="21" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wheel(8)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_wipe_top': {
    presetKey: 'exit_wipe_top',
    presetClass: 'exit',
    presetId: 22,
    presetSubtype: 1,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="1" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(up)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 500, delay: 0, scales: true },
      { dur: 1, delay: 499, scales: false },
    ],
    hiddenDelay: 499,
    hasFormula: false,
  },
  'exit_wipe_right': {
    presetKey: 'exit_wipe_right',
    presetClass: 'exit',
    presetId: 22,
    presetSubtype: 2,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="2" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(right)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 500, delay: 0, scales: true },
      { dur: 1, delay: 499, scales: false },
    ],
    hiddenDelay: 499,
    hasFormula: false,
  },
  'exit_wipe_bottom': {
    presetKey: 'exit_wipe_bottom',
    presetClass: 'exit',
    presetId: 22,
    presetSubtype: 4,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="4" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(down)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 500, delay: 0, scales: true },
      { dur: 1, delay: 499, scales: false },
    ],
    hiddenDelay: 499,
    hasFormula: false,
  },
  'exit_wipe_left': {
    presetKey: 'exit_wipe_left',
    presetClass: 'exit',
    presetId: 22,
    presetSubtype: 8,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="22" presetClass="exit" presetSubtype="8" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animEffect transition="out" filter="wipe(left)"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 500,
    chainLength: 500,
    segments: [
      { dur: 500, delay: 0, scales: true },
      { dur: 1, delay: 499, scales: false },
    ],
    hiddenDelay: 499,
    hasFormula: false,
  },
  'exit_zoom_in': {
    presetKey: 'exit_zoom_in',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 16,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="16" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: true,
  },
  'exit_zoom_out_bottom': {
    presetKey: 'exit_zoom_out_bottom',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 20,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="20" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000"><p:val><p:strVal val="1+(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h/2"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: false,
  },
  'exit_zoom_out': {
    presetKey: 'exit_zoom_out',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 32,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="32" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: true,
  },
  'exit_zoom_in_slightly': {
    presetKey: 'exit_zoom_in_slightly',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 272,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="272" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4/3*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="4/3*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: true,
  },
  'exit_zoom_out_slightly': {
    presetKey: 'exit_zoom_out_slightly',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 288,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="288" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="2/3*ppt_w"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:strVal val="2/3*ppt_h"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: true,
  },
  'exit_zoom_out_center': {
    presetKey: 'exit_zoom_out_center',
    presetClass: 'exit',
    presetId: 23,
    presetSubtype: 544,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="23" presetClass="exit" presetSubtype="544" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_0__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_w</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_w"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_1__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_h</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_h"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.000000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_2__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_x"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.500000"/></p:val></p:tav></p:tavLst></p:anim><p:anim calcmode="lin" valueType="num"><p:cBhvr additive="base"><p:cTn id="__ID__" dur="__DUR_3__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0" fmla=""><p:val><p:strVal val="ppt_y"/></p:val></p:tav><p:tav tm="100000" fmla=""><p:val><p:fltVal val="0.500000"/></p:val></p:tav></p:tavLst></p:anim><p:set><p:cBhvr additive="base"><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="__HIDEDELAY__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="hidden"/></p:to></p:set></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 700, delay: 0, scales: true },
      { dur: 1, delay: 699, scales: false },
    ],
    hiddenDelay: 699,
    hasFormula: true,
  },
};
