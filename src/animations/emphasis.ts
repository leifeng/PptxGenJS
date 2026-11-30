/**
 * 强调类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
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

export const emphasisTemplates: Record<string, AnimationTemplate> = {
  'emphasis_grow_shrink_grow_both': {
    presetKey: 'emphasis_grow_shrink_grow_both',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="150000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_grow_horizontal': {
    presetKey: 'emphasis_grow_shrink_grow_horizontal',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="150000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_grow_vertical': {
    presetKey: 'emphasis_grow_shrink_grow_vertical',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="150000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_huge_both': {
    presetKey: 'emphasis_grow_shrink_huge_both',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="400000" y="400000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_huge_horizontal': {
    presetKey: 'emphasis_grow_shrink_huge_horizontal',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="400000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_huge_vertical': {
    presetKey: 'emphasis_grow_shrink_huge_vertical',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="400000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_shrink_both': {
    presetKey: 'emphasis_grow_shrink_shrink_both',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="50000" y="50000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_shrink_horizontal': {
    presetKey: 'emphasis_grow_shrink_shrink_horizontal',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="50000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_shrink_vertical': {
    presetKey: 'emphasis_grow_shrink_shrink_vertical',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="50000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_tiny_both': {
    presetKey: 'emphasis_grow_shrink_tiny_both',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="25000" y="25000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_tiny_horizontal': {
    presetKey: 'emphasis_grow_shrink_tiny_horizontal',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="25000" y="100000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_grow_shrink_tiny_vertical': {
    presetKey: 'emphasis_grow_shrink_tiny_vertical',
    presetClass: 'emph',
    presetId: 6,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="6" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:by x="100000" y="25000"/></p:animScale></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_full_ccw': {
    presetKey: 'entrance_spin_full_ccw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-21600000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_full_cw': {
    presetKey: 'entrance_spin_full_cw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="21600000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_half_ccw': {
    presetKey: 'entrance_spin_half_ccw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-10800000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_half_cw': {
    presetKey: 'entrance_spin_half_cw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="10800000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_quarter_ccw': {
    presetKey: 'entrance_spin_quarter_ccw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-5400000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_quarter_cw': {
    presetKey: 'entrance_spin_quarter_cw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="5400000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_two_turns_ccw': {
    presetKey: 'entrance_spin_two_turns_ccw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="-43200000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'entrance_spin_two_turns_cw': {
    presetKey: 'entrance_spin_two_turns_cw',
    presetClass: 'emph',
    presetId: 8,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="8" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="43200000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 2000,
    chainLength: 2000,
    segments: [
      { dur: 2000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_teeter': {
    presetKey: 'emphasis_teeter',
    presetClass: 'emph',
    presetId: 32,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="32" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_0__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_0__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_1__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_1__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_2__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_2__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="-240000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_3__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_3__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot><p:animRot by="120000"><p:cBhvr><p:cTn id="__ID__" dur="__DUR_4__" fill="hold"><p:stCondLst><p:cond delay="__DELAY_4__"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>r</p:attrName></p:attrNameLst></p:cBhvr></p:animRot></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 560,
    chainLength: 700,
    segments: [
      { dur: 70, delay: 0, scales: true },
      { dur: 140, delay: 140, scales: true },
      { dur: 140, delay: 280, scales: true },
      { dur: 140, delay: 420, scales: true },
      { dur: 140, delay: 560, scales: true },
    ],
    hasFormula: false,
  },
  'emphasis_blink': {
    presetKey: 'emphasis_blink',
    presetClass: 'emph',
    presetId: 35,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="35" presetClass="emph" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:anim calcmode="discrete" valueType="str"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:tavLst><p:tav tm="0"><p:val><p:strVal val="hidden"/></p:val></p:tav><p:tav tm="50000"><p:val><p:strVal val="visible"/></p:val></p:tav></p:tavLst></p:anim></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 1000,
    chainLength: 1000,
    segments: [
      { dur: 1000, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
};
