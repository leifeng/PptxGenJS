# PPT 动画支持项目

**创建日期:** 2026-06-10
**项目状态:** 调研中
**团队:** 个人开发

## 项目概述

**目标:** 为 PptxGenJS 添加 PowerPoint 动画支持，允许用户通过 JavaScript API 为幻灯片元素添加动画效果。

**用户需求摘要:**
- 基本动画类型：入场（Entrance）、退场（Exit）、强调（Emphasis）
- 目标元素：形状（Shapes）
- API 风格：独立 API (`slide.addAnimation()`)
- 触发方式：基本触发（点击/自动）

## 技术背景

PptxGenJS 是一个纯 JavaScript 的 PowerPoint 生成库，当前版本不支持动画功能。需要添加对 OpenXML 动画标准的支持。

## 调研计划

- [ ] 研究 OpenXML 动画 XML 结构
- [ ] 分析现有代码架构（slide.ts, gen-xml.ts）
- [ ] 了解动画效果与 presetID 的映射关系
- [ ] 研究 timing 和 trigger 的 XML 表示

## 相关资源

- [ECMA-376 Part 1 Section 19.7.2](https://www.ecma-international.org/publications-and-standards/standards/ecma-376/) - Animation Timing
- 现有设计文档：`.planning/codebase/ANIMATION-SPEC.md`