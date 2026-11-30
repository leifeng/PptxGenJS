/**
 * 路径类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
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

export const pathTemplates: Record<string, AnimationTemplate> = {
  'path_right': {
    presetKey: 'path_right',
    presetClass: 'path',
    presetId: 63,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="63" presetClass="path" presetSubtype="0" accel="50000" decel="50000" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:animMotion origin="layout" path="M 0 0 L 0.25 0 E" pathEditMode="relative" ptsTypes=""><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" fill="hold"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'corpus',
    defaultDuration: 700,
    chainLength: 700,
    segments: [
      { dur: 700, delay: 0, scales: true },
    ],
    hasFormula: false,
  },
};
