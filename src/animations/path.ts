/**
 * 路径类动画模板 —— 由 scripts/gen-animation-templates.cjs 自动生成，请勿手改。
 *
 * 每条模板都由样本里那条带 `p:animMotion` 的入场模板派生（scripts/derive-templates.cjs）：
 * 路径载荷逐字节保留，只把内层 `<p:cTn>` 的 presetClass 换成 path；
 * 属性顺序、实体写法、自闭合形式仍与样本逐字节一致，只有下列取值被换成占位符：
 *   __ID__       每个 `<p:cTn>` 的 id
 *   __SPID__     每个 `<p:spTgt>` 的 spid
 *   __GRPID__    内层 `<p:cTn>` 的 grpId（源切片没有 grpId 的模板不带这个占位符；
 *                emph:1:2 / emph:7:2 由生成器按 D-35 补齐）
 *   __NODETYPE__ 内层 `<p:cTn>` 的 nodeType
 *   __DUR__      行为节点（p:anim / p:animEffect / p:animScale / p:animRot /
 *                p:animClr / p:animMotion）的时长
 *   __DELAY__    中层与内层的 `<p:cond delay="0"/>`
 *
 * `defaultDuration` 取自效果目录（D-23）：路径类属 fx* 家族，700ms。
 * `sourcePresetKey` 记着这条路径模板的来源入场模板（Phase 5 的 COM 校验按它回溯）。
 */

import type { AnimationTemplate } from './registry';

export const pathTemplates: Record<string, AnimationTemplate> = {
  'path:52:0': {
    presetKey: 'path:52:0',
    presetClass: 'path',
    presetId: 52,
    presetSubtype: 0,
    xml:
      '<p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="indefinite"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" fill="hold"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:childTnLst><p:par><p:cTn id="__ID__" presetID="52" presetClass="path" presetSubtype="0" fill="hold" grpId="__GRPID__" nodeType="__NODETYPE__"><p:stCondLst><p:cond delay="__DELAY__"/></p:stCondLst><p:iterate type="lt"><p:tmPct val="0"/></p:iterate><p:childTnLst><p:set><p:cBhvr><p:cTn id="__ID__" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set><p:animScale><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" decel="50000" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr><p:from x="250000" y="250000"/><p:to x="100000" y="100000"/></p:animScale><p:animMotion origin="layout" path="M -0.46736 0.92887  C -0.37517 0.88508  -0.02552 0.75279  0.0908 0.66613  C  0.20747 0.57948  0.21649 0.50394  0.23177 0.40825  C 0.24705 0.31256  0.22118 0.15964   0.18264 0.09152  C 0.1441 0.02341  0.03802 0.0  0.0 0.0  " pathEditMode="relative" ptsTypes=""><p:cBhvr><p:cTn id="__ID__" dur="__DUR__" decel="50000" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl><p:attrNameLst><p:attrName>ppt_x</p:attrName><p:attrName>ppt_y</p:attrName></p:attrNameLst></p:cBhvr></p:animMotion><p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="__ID__" dur="__DUR__"/><p:tgtEl><p:spTgt spid="__SPID__"/></p:tgtEl></p:cBhvr></p:animEffect></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par>',
    source: 'derived',
    sourcePresetKey: 'entr:52:0',
    defaultDuration: 700,
    hasFormula: false,
  },
};
