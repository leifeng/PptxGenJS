# Deferred Items

本阶段执行中发现的**超出本计划范围**的问题：只登记，不修。

- `.git/gsd-plan-head-before-03-02` / `-03-04` 等提交计数账本是 2026-11-17 那一轮（已归档重规划）留下的陈旧文件
  status: open
  **What:** 账本文件按「阶段-计划」命名，退役那一轮的同名文件没有被清掉。账本的值是那一轮的起点，
  落在本次重新规划的执行起点之前两百多个提交，于是
  `git rev-list --count $(cat .git/gsd-plan-head-before-03-02)..HEAD` 会把退役轮与其它阶段的提交
  一并算进来（03-01 实测：账本值 `c20c5c8e` → 测出 224；真实起点 `5bc6bd8e` → 测出 2）。
  **为什么没修：** 03-01 只重置了**自己**的账本（`.git/gsd-plan-head-before-03-01`），
  其它计划的账本由那些计划各自起手时重置 —— 在本计划里改别人的测量基线属于越界。
  **注意：** 03-02 起手第一步请先 `git rev-parse HEAD > .git/gsd-plan-head-before-03-02`
  （以**本计划提交前**的真实 HEAD 为基线），再量提交数写进 SUMMARY 的 `actuals.commits`；
  否则 SUMMARY 的提交数会与 `/gsd-verify-work` 的同仪器测量对不上，被判成 BLOCKER。
  同理适用于 03-03 / 03-04 / 03-05 / 03-06。
