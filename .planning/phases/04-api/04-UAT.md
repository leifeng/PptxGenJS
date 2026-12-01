---
status: testing
phase: 04-幻灯片动画 API、写盘注入与扩展参数
source: [04-VERIFICATION.md]
started: 2026-12-01T23:55:00+08:00
updated: 2026-12-01T23:55:00+08:00
---

## Current Test

number: 1
name: A1 公开类型注释 / JSDoc 不再声称「type 必须与家族一致，否则抛错」
expected: |
  两份类型镜像与 slide.ts / core-interfaces.ts 的 JSDoc 只陈述「type 被容忍、不生效、不抛错不告警」，旧措辞命中数为 0
awaiting: user response

## Tests

### 1. A1 公开类型注释 / JSDoc 不再声称「type 必须与家族一致，否则抛错」
expected: 两份类型镜像与 slide.ts / core-interfaces.ts 的 JSDoc 只陈述「type 被容忍、不生效、不抛错不告警」，旧措辞命中数为 0
result: [pending]

### 2. A2 direction / params 的拒绝行为没有被顺手放宽
expected: E-ANIM-104 / E-ANIM-105 仍在渲染前主动抛错，direction 先于 params 的守卫顺序保持不变，未被降级为 warning 或静默忽略
result: [pending]

### 3. A3 退役键的边界：顶层 direction 被调用期拒绝，extensions.effectOptions.direction 按未知扩展键静默忽略
expected: 顶层 direction 抛错；extensions.effectOptions.direction 不抛错也不影响渲染结果。若你要求嵌套 direction 也抛错，那是新契约，需另开计划
result: [pending]

### 4. A4 公开类型面没有被收窄
expected: type?: 四值联合与索引签名 [key: string]: unknown; 在两份镜像里都保留，ResolveOptions 未被削减
result: [pending]

### 5. A5 两份对外类型声明镜像没有被只改一侧
expected: src/core-interfaces.ts 与 types/index.d.ts 的对应段落逐字一致（去缩进差异后 identical）
result: [pending]

### 6. A6 测试没有剥掉上游的六个字段
expected: tests/animation-api.test.cjs 的上游 animations 数组逐字保留六个字段，断言直接比对 config.effect
result: [pending]

### 7. A7 回归断言不是空转
expected: 每条透传断言同时覆盖收集区条数与写盘结构 / 属性 / 族 / id，并带对照灵敏度断言
result: [pending]

### 8. A8 没有放宽阶段校验、没有改黄金样本
expected: 17 files / 0 failed、byte-equal=96，5 份黄金样本逐字节断言仍在场，tests/ 与 src/ 无未提交改动
result: [pending]

### 9. B1 repeatCount 在真实 PowerPoint 里的实际播放次数
expected: PPTX_TEST_COM_RUN=1 node tests/com-animation.test.cjs 通过，播放次数与 N 一致
result: [pending]

### 10. B2 autoReverse=1 的正放 / 倒放、accel / decel 的加减速观感
expected: 真机播放方向与速率变化符合预期
result: [pending]

### 11. B3 方向变体（entrance_fly_left vs entrance_fly_right）的视觉一致性
expected: 两个方向变体在真机播放时视觉方向正确且互相镜像
result: [pending]

## Summary

total: 11
passed: 0
issues: 0
pending: 11
skipped: 0
blocked: 0

## Gaps
