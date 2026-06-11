# PptxGenJS 动画支持 - 需求文档

**文档日期:** 2026-06-10
**状态:** 草稿

## 1. 概述

### 1.1 项目背景

PptxGenJS 是一个纯 JavaScript 的 PowerPoint 生成库，用户可以通过编程方式创建 PPT 文件。当前库支持添加形状、文本、图片、图表、表格等元素，但不支持动画功能。用户需要在生成 PPT 时能够添加动画效果。

### 1.2 目标

为 PptxGenJS 添加 PowerPoint 动画支持，允许用户：
- 为幻灯片上的形状添加入场、退场和强调动画
- 通过简洁的 JavaScript API 配置动画效果
- 生成符合 OpenXML 标准的动画 XML

## 2. 功能需求

### 2.1 动画类型

| 类型 | 说明 | 示例效果 |
|------|------|----------|
| **Entrance** (入场) | 元素出现在幻灯片上的动画 | fadeIn, flyIn, popIn, zoomIn, wipeIn |
| **Exit** (退场) | 元素从幻灯片消失的动画 | fadeOut, flyOut, popOut, zoomOut, wipeOut |
| **Emphasis** (强调) | 元素在幻灯片上的动态效果 | pulse, teeter, spin, growAndTurn |

### 2.2 目标元素

| 元素类型 | 支持状态 | 说明 |
|----------|----------|------|
| Shapes (形状) | ✅ 计划支持 | 矩形、圆形、线条等基本形状 |
| Text (文本) | 🔜 后续支持 | 文本框中的文字动画 |
| Images (图片) | 🔜 后续支持 | 图片的动画效果 |
| Charts (图表) | ❌ 暂不支持 | 图表动画复杂度高 |
| Tables (表格) | ❌ 暂不支持 | 表格动画复杂度高 |

### 2.3 API 设计

#### 2.3.1 独立动画 API (选用方案)

```typescript
// 为形状添加入场动画
slide.addShape(SHAPE_TYPE.rect, { x: 1, y: 1, w: 2, h: 2 });
slide.addAnimation(0, {
  type: 'entrance',
  effect: 'fadeIn',
  trigger: 'afterPrevious',
  timing: { duration: 0.5, delay: 0 }
});
```

#### 2.3.2 API 方法签名

```typescript
/**
 * 为幻灯片元素添加动画
 * @param targetIndex - 目标元素的索引（0-based），对应 addXxx 方法的调用顺序
 * @param animation - 动画配置对象
 */
slide.addAnimation(targetIndex: number, animation: AnimationProps): void;
```

### 2.4 动画效果列表

#### 入场动画 (Entrance Effects)

| 效果名称 | 说明 | presetID |
|----------|------|----------|
| fadeIn | 淡入 | 1 |
| flyIn | 飞入 | 2 |
| popIn | 弹出 | 3 |
| rollIn | 滚动 | 4 |
| zoomIn | 缩放进入 | 5 |
| wipeIn | 擦除进入 | 6 |
| growAndTurnIn | 放大并旋转进入 | 7 |

#### 退场动画 (Exit Effects)

| 效果名称 | 说明 | presetID |
|----------|------|----------|
| fadeOut | 淡出 | 1 |
| flyOut | 飞出 | 2 |
| popOut | 弹出消失 | 3 |
| rollOut | 滚动消失 | 4 |
| zoomOut | 缩小消失 | 5 |
| wipeOut | 擦除消失 | 6 |
| growAndTurnOut | 缩小并旋转消失 | 7 |

#### 强调动画 (Emphasis Effects)

| 效果名称 | 说明 | presetID |
|----------|------|----------|
| pulse | 脉冲 | 1 |
| teeter | 摇摆 | 2 |
| spin | 旋转 | 3 |
| growAndTurn | 放大并旋转 | 4 |
| flash | 闪烁 | 5 |

### 2.5 触发方式

| 触发类型 | 说明 | XML 属性 |
|----------|------|----------|
| afterPrevious | 前一个动画完成后自动播放 | `p:cond delay="indefinite"` |
| beforePrevious | 与前一个动画同时播放 | `p:cond delay="0"` |
| onClick | 点击触发 | `p:cond delay="0"` + 点击事件 |

### 2.6 计时参数

| 参数 | 类型 | 默认值 | 说明 |
|------|------|--------|------|
| duration | number | 0.5 | 动画持续时间（秒） |
| delay | number | 0 | 动画延迟开始时间（秒） |
| speed | number | 1 | 速度倍数（0.5=半速，2=双倍速） |

## 3. 非功能需求

### 3.1 兼容性

- 生成符合 ECMA-376 Part 1 Section 19.7.2 标准的动画 XML
- 兼容 Microsoft PowerPoint 2016+ 及 PowerPoint for Mac
- 向后兼容现有 PptxGenJS API

### 3.2 性能

- 动画 XML 生成不应显著影响大型演示文稿的生成速度
- 内存占用合理

### 3.3 代码质量

- TypeScript 类型完整
- JSDoc 文档完整
- 遵循现有代码风格

## 4. OpenXML 结构

动画 XML 存储在幻灯片的 `<p:timing>` 元素中：

```xml
<p:timing>
  <p:tnLst>
    <p:par>
      <p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot">
        <p:childTnLst>
          <p:seq concurrent="1" nextAc="seek">
            <p:cTn id="2" dur="indefinite" nodeType="mainSeq">
              <p:childTnLst>
                <!-- 动画节点 -->
              </p:childTnLst>
            </p:cTn>
          </p:seq>
        </p:childTnLst>
      </p:cTn>
    </p:par>
  </p:tnLst>
</p:timing>
```

## 5. 文件结构

```
src/
├── slide.ts           # 添加 addAnimation() 方法
├── gen-xml.ts         # 添加动画 XML 生成逻辑
├── gen-objects.ts     # 添加动画定义存储
└── core-interfaces.ts # 添加 AnimationProps 等接口

types/
└── index.d.ts        # 导出动画类型
```

## 6. 里程碑

### Phase 1: 基础框架
- [ ] 定义 AnimationProps 接口
- [ ] 在 Slide 类中添加 addAnimation() 方法
- [ ] 在 gen-objects.ts 中添加动画存储
- [ ] 实现基本的 XML 生成

### Phase 2: 动画效果
- [ ] 实现入场动画 (Entrance)
- [ ] 实现退场动画 (Exit)
- [ ] 实现强调动画 (Emphasis)

### Phase 3: 高级功能
- [ ] 添加触发方式支持
- [ ] 添加计时控制
- [ ] 测试和文档

## 7. 已知限制

- 初始版本仅支持形状的动画
- 不支持动画路径（Motion Path）
- 不支持多元素同时动画（序列动画）
- 不支持与音频/视频同步的动画