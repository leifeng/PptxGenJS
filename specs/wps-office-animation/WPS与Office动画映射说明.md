# WPS 与 Office 动画映射说明

> 源文件：《1123WPS与Office动画映射.pptx》（解压产物 1123WPS与Office动画映射/）  
> 覆盖范围：104 页 / 104 个动画实例 / 30 个动画效果组  
> 配套产物：动画XML配置/（每页一个 XML）、WPS与Office动画参数总表.xlsx（可筛选总表）

---

## 1. 结论摘要

| 结论 | 说明 |
|---|---|
| 每个动画的 XML 已单独导出 | 动画XML配置/slideNNN_<动画键>_<方向>.xml，共 104 个，均为该页 p:timing 原样搬运并附参数注释头 |
| **延时：104/104 全部支持** | 延时写在效果节点 p:cTn 内的 p:cond delay；本文件全部 104 页效果级延时 = 0 ms（点击后立即播放）。上一级 p:par 的 delay=indefinite 表示「等一次点击」 |
| **时长：103/104 支持** | 行为节点 p:cTn dur；只有第 1 页「出现」是瞬时显现（仅 set dur=1），没有可调时长 |
| 加速/减速：可加，仅 1 页已写入 | accel / decel 是效果 p:cTn 的属性；本文件只有第 63 页「按轨迹移动」写了 accel=50000 / decel=50000（50%） |
| 方向：24 页无方向，其余 80 页有方向或参数 | 方向不是独立字段，而由 presetSubtype + 行为节点公式共同决定（详见第 4 节） |
| 方向共分 15 类 | 进入 / 擦除 / 飞出 / 伸展 / 切入 / 阶梯 / 条带 / 分裂 / 展开 / 推进 / 缩放 共 11 类真方向；轮数、路径、旋转 3 类为「参数型方向」；另有 24 页完全无方向 |
| 触发方式统一 | 104 页全部 nodeType=clickEffect（单击播放），grpId=0，目标形状 spid=10 |
| 源文件问题已修正 14 处 | 逐字节重复页、presetSubtype 写错、WPS 名称文案错误、轮数文案错误、缺失的「动画：xxx」键名等，已直接改回 1123WPS与Office动画映射/ppt/slides/*.xml（解压目录内的源 XML），详见第 7 节 |

## 2. 动画 XML 在 PPT 里的位置与结构

每个动画都写在对应幻灯片的 ppt/slides/slideN.xml 的 p:timing 节点里，结构固定：

```
p:timing
|- p:tnLst
|  |- p:par -> p:cTn(id=1, dur=indefinite, nodeType=tmRoot)
|     |- p:seq -> p:cTn(id=2, nodeType=mainSeq)
|        |- p:par -> p:cTn(id=3)  p:cond delay=indefinite   <- 等一次点击
|           |- p:par -> p:cTn(id=4)  p:cond delay=0            <- 延时（可调）
|              |- p:par -> p:cTn(id=5, presetID/presetClass/presetSubtype, nodeType=clickEffect)
|                 |                                            <- 效果本体：延时 / 时长 / 加速都在这一层
|                 |- p:stCondLst -> p:cond delay=0
|                 |- p:childTnLst -> 行为节点
|                    |- p:set        可见性切换（进场 visible / 退场 hidden）
|                    |- p:anim       数值插值（ppt_x / ppt_y / ppt_w / ppt_h / style.visibility）
|                    |- p:animEffect 滤镜（filter=..., transition=in|out）
|                    |- p:animMotion 轨迹（path=...）
|                    |- p:animScale  缩放（by x/y）
|                    |- p:animRot    旋转（by，60000 = 1 度）
|                    |- p:animClr / p:cmd
```

动画XML配置/ 下每个文件就是上面 p:timing 的完整片段，文件头注释写明了该页的动画键、名称、方向、preset 三元组、延时、时长与行为节点清单。

## 3. 动态参数怎么改（延时 / 时长 / 加速 / 效果特有参数）

| 动态参数 | 写在哪里 | 单位 | 本文件取值情况 |
|---|---|---|---|
| **延时** | 效果 p:cTn（id=5）内的 p:stCondLst / p:cond delay | ms | 全部 104 页 = 0（点击后立即播放）；indefinite 只出现在上一级「等点击」节点上 |
| **时长** | 各行为节点内 p:cTn dur | ms | 出现 1；淡入 / 淡出 / 擦除退场 / 回旋 500；多数效果 700；上升 / 下降 1000；闪烁 1000；陀螺旋 / 渐变式回旋 2000；跷跷板 70 / 140；弹跳 580 / 1822 / 664 / 332 / 164 / 26 / 166 |
| **加速 / 减速** | 效果 p:cTn 的 accel / decel 属性 | 1/1000 百分比 | 仅第 63 页写了 accel=50000 / decel=50000；其余 103 页未写，可自行补 |
| **可见性切换** | p:set 的 p:to / p:strVal val=visible|hidden | - | 进场为 visible，退场为 hidden |
| **位移 / 缩放比例** | p:anim 的 p:tavLst（tm=0 -> tm=100000） | 相对 0~1 | 见第 5 节各行「方向实现」 |
| **旋转角度** | p:animRot by | 60000 = 1 度 | 跷跷板 ±2 度 / ±4 度；陀螺旋 ±90 / ±180 / ±360 / ±720 度 |
| **轨迹路径** | p:animMotion path | SVG path | 第 63 页 M 0 0 L 0.25 0 E（向右移动 25%） |
| **滤镜 / 形态** | p:animEffect filter + transition | 字符串 | 与 presetSubtype 成对修改 |

## 4. 方向是怎么编码的

本文件里**没有**独立的「方向」字段。方向由两部分共同决定，缺一不可：

1. presetSubtype（同一效果下的方向编码），写在效果 p:cTn 上；
2. 行为节点里的具体实现：滤镜类写 p:animEffect/@filter，位移 / 缩放类写 p:anim 的 tavLst 公式，旋转类写 p:animRot/@by，轮数 / 条数写进 filter（如 wheel(3)）。

因此「换方向」= 同时改 presetSubtype 与对应行为节点（filter 或公式）。

### 4.1 方向类型分布（104 页）

| 方向类型 | 页数 | 页码 |
|---|---|---|
| 无方向 | 24 | 1、2、39、62、64、65、66、67、68、69、70、71、72、73、74、75、76、77、78、79、93、102、103、104 |
| 缩放方向 | 12 | 15、16、17、18、19、20、21、22、23、24、25、26 |
| 无方向（轮数参数） | 10 | 40、41、42、43、44、45、46、47、48、49 |
| 进入方向 | 8 | 3、4、5、6、7、8、9、10 |
| 擦除方向 | 8 | 11、12、13、14、58、59、60、61 |
| 飞出方向 | 8 | 50、51、52、53、54、55、56、57 |
| 旋转方向 | 8 | 94、95、96、97、98、99、100、101 |
| 伸展方向 | 5 | 80、81、82、83、84 |
| 条带方向 | 4 | 27、28、29、30 |
| 分裂方向 | 4 | 31、32、33、34 |
| 切入方向 | 4 | 85、86、87、88 |
| 阶梯方向 | 4 | 89、90、91、92 |
| 展开方向 | 2 | 35、36 |
| 推进方向 | 2 | 37、38 |
| 路径方向 | 1 | 63 |

### 4.2 无方向的 24 页

这些动画在 Office / WPS 里就是单一形态，没有方向可选项：

| 动画键 | 名称 | 页码 | 实现 |
|---|---|---|---|
| entrance_appear | 出现 | 1 | 可见性 set(style.visibility) |
| entrance_fade | 淡入 | 2 | 可见性 set(style.visibility) ／ filter=fade(in) |
| entrance_dissolve | 向内溶解 | 39 | 可见性 set(style.visibility) ／ filter=dissolve(in) |
| exit_fade | 淡出 | 62 | filter=fade(out) ／ 可见性 set(style.visibility) |
| emphasis_grow_shrink_grow_vertical | 放大缩小 | 64 | animScale by x=100000 y=150000 |
| emphasis_grow_shrink_grow_vertical | 放大缩小 | 65 | animScale by x=100000 y=150000 |
| emphasis_grow_shrink_grow_both | 放大缩小 | 66 | animScale by x=150000 y=150000 |
| emphasis_grow_shrink_grow_horizontal | 放大缩小 | 67 | animScale by x=150000 y=100000 |
| emphasis_grow_shrink_shrink_vertical | 放大缩小 | 68 | animScale by x=100000 y=50000 |
| emphasis_grow_shrink_shrink_both | 放大缩小 | 69 | animScale by x=50000 y=50000 |
| emphasis_grow_shrink_shrink_horizontal | 放大缩小 | 70 | animScale by x=50000 y=100000 |
| emphasis_grow_shrink_tiny_vertical | 放大缩小 | 71 | animScale by x=100000 y=25000 |
| emphasis_grow_shrink_tiny_both | 放大缩小 | 72 | animScale by x=25000 y=25000 |
| emphasis_grow_shrink_tiny_horizontal | 放大缩小 | 73 | animScale by x=25000 y=100000 |
| emphasis_grow_shrink_huge_vertical | 放大缩小 | 74 | animScale by x=100000 y=400000 |
| emphasis_grow_shrink_huge_both | 放大缩小 | 75 | animScale by x=400000 y=400000 |
| emphasis_grow_shrink_huge_horizontal | 放大缩小 | 76 | animScale by x=400000 y=100000 |
| emphasis_teeter | 跷跷板 | 77 | animRot by=120000 (2.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=240000 (4.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=120000 (2.0°) |
| emphasis_blink | 闪烁 | 78 | style.visibility → tm=0 strVal=hidden; tm=50000 strVal=visible |
| entrance_bounce | 弹跳 | 79 | 可见性 set(style.visibility) ／ filter=wipe(down)(in) ／ ppt_x → tm=0 strVal=#ppt_x-0.25; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 fltVal=0.5; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ animScale by x=100000 y=60000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=80000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=90000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=95000 ／ animScale by x=100000 y=100000 |
| entrance_spinner | 回旋 | 93 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h ／ style.rotation → tm=0 fltVal=360; tm=100000 fltVal=0 ／ filter=fade(in) |
| entrance_ascend | 上升 | 102 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y+.1; tm=100000 strVal=#ppt_y |
| entrance_descend | 下降 | 103 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y-.1; tm=100000 strVal=#ppt_y |
| entrance_fadedswivel | 渐变式回旋 | 104 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_w → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h |

## 5. 全部 104 个动画逐条说明

「延时」「时长」两列回答是否支持动态参数；「方向」列给出方向值或「无方向」；「方向实现」给出该方向在 XML 里的具体编码；「动画键」为项目实例键（与 src/configs/animation.ts 一致，方向已含在键名中）；「XML 文件」指向动画XML配置/ 下的对应文件；「状态」列中「已修复」表示该页的源文件问题已在本次改回（见第 7 节），「已实测可用」表示逐字节核对无问题。

| 页码 | 动画键 | WPS 名称 | Office 名称 | 方向/参数 | 方向类型 | 延时 | 时长 | preset 三元组 | 方向实现 | XML 文件 | 状态 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | entrance_appear | 出现 | Appear | 无 | 无方向 | 是（当前 0 ms ms） | 否（瞬时显现，仅 set dur=1） | 1 / entr / 0 | 可见性 set(style.visibility) | `slide001_entrance_appear.xml` | 已实测可用 |
| 2 | entrance_fade | 淡入 | Fade In | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 10 / entr / 0 | 可见性 set(style.visibility) ／ filter=fade(in) | `slide002_entrance_fade.xml` | 已修复 |
| 3 | entrance_fly_bottom | 飞入 | Fly In | 自底部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 4 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y | `slide003_entrance_fly_bottom.xml` | 已实测可用 |
| 4 | entrance_fly_left | 飞入 | Fly In | 自左侧 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y | `slide004_entrance_fly_left.xml` | 已实测可用 |
| 5 | entrance_fly_right | 飞入 | Fly In | 自右侧 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y | `slide005_entrance_fly_right.xml` | 已实测可用 |
| 6 | entrance_fly_top | 飞入 | Fly In | 自顶部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 1 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y | `slide006_entrance_fly_top.xml` | 已实测可用 |
| 7 | entrance_fly_down_left | 飞入 | Fly In | 自左下部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 12 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y | `slide007_entrance_fly_down_left.xml` | 已实测可用 |
| 8 | entrance_fly_down_right | 飞入 | Fly In | 自右下部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 6 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y | `slide008_entrance_fly_down_right.xml` | 已实测可用 |
| 9 | entrance_fly_up_left | 飞入 | Fly In | 自左上部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 9 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y | `slide009_entrance_fly_up_left.xml` | 已实测可用 |
| 10 | entrance_fly_up_right | 飞入 | Fly In | 自右上部 | 进入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / entr / 3 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y | `slide010_entrance_fly_up_right.xml` | 已实测可用 |
| 11 | entrance_wipe_bottom | 擦除（入场） | Wipe (Entrance) | 自底部 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 22 / entr / 4 | 可见性 set(style.visibility) ／ filter=wipe(down)(in) | `slide011_entrance_wipe_bottom.xml` | 已实测可用 |
| 12 | entrance_wipe_left | 擦除（入场） | Wipe (Entrance) | 自左侧 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 22 / entr / 8 | 可见性 set(style.visibility) ／ filter=wipe(left)(in) | `slide012_entrance_wipe_left.xml` | 已实测可用 |
| 13 | entrance_wipe_right | 擦除（入场） | Wipe (Entrance) | 自右侧 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 22 / entr / 2 | 可见性 set(style.visibility) ／ filter=wipe(right)(in) | `slide013_entrance_wipe_right.xml` | 已实测可用 |
| 14 | entrance_wipe_top | 擦除（入场） | Wipe (Entrance) | 自顶部 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 22 / entr / 1 | 可见性 set(style.visibility) ／ filter=wipe(up)(in) | `slide014_entrance_wipe_top.xml` | 已实测可用 |
| 15 | entrance_zoom_in | 缩放 | Zoom | 内 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 16 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h | `slide015_entrance_zoom_in.xml` | 已实测可用 |
| 16 | entrance_zoom_in_center | 缩放 | Zoom | 从屏幕中心放大 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 528 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h ／ ppt_x → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_y | `slide016_entrance_zoom_in_center.xml` | 已实测可用 |
| 17 | entrance_zoom_in_slightly | 缩放 | Zoom | 轻微放大 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 272 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=2/3*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=2/3*#ppt_h; tm=100000 strVal=#ppt_h | `slide017_entrance_zoom_in_slightly.xml` | 已实测可用 |
| 18 | entrance_zoom_out | 缩放 | Zoom | 外 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 32 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=4*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=4*#ppt_h; tm=100000 strVal=#ppt_h | `slide018_entrance_zoom_out.xml` | 已实测可用 |
| 19 | entrance_zoom_out_bottom | 缩放 | Zoom | 从屏幕底部缩小 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 36 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h; tm=100000 strVal=#ppt_h ／ ppt_x → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h/2; tm=100000 strVal=#ppt_y | `slide019_entrance_zoom_out_bottom.xml` | 已实测可用 |
| 20 | entrance_zoom_out_slightly | 缩放 | Zoom | 轻微缩小 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 23 / entr / 288 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=4/3*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=4/3*#ppt_h; tm=100000 strVal=#ppt_h | `slide020_entrance_zoom_out_slightly.xml` | 已实测可用 |
| 21 | exit_zoom_out_bottom | 缩放 | Zoom | 放大到屏幕底部 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 20 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h/2 ／ 可见性 set(style.visibility) | `slide021_exit_zoom_out_bottom.xml` | 已实测可用 |
| 22 | exit_zoom_in | 缩放 | Zoom | 内 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 16 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=4*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=4*ppt_h ／ 可见性 set(style.visibility) | `slide022_exit_zoom_in.xml` | 已实测可用 |
| 23 | exit_zoom_in_slightly | 缩放 | Zoom | 轻微放大 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 272 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=4/3*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=4/3*ppt_h ／ 可见性 set(style.visibility) | `slide023_exit_zoom_in_slightly.xml` | 已实测可用 |
| 24 | exit_zoom_out | 缩放 | Zoom | 外 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 32 | ppt_w → tm=0 strVal=ppt_w; tm=100000 fltVal=0.000000 ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 fltVal=0.000000 ／ 可见性 set(style.visibility) | `slide024_exit_zoom_out.xml` | 已实测可用 |
| 25 | exit_zoom_out_center | 缩放 | Zoom | 缩小到屏幕中心 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 544 | ppt_w → tm=0 strVal=ppt_w; tm=100000 fltVal=0.000000 ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 fltVal=0.000000 ／ ppt_x → tm=0 strVal=ppt_x; tm=100000 fltVal=0.500000 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 fltVal=0.500000 ／ 可见性 set(style.visibility) | `slide025_exit_zoom_out_center.xml` | 已实测可用 |
| 26 | exit_zoom_out_slightly | 缩放 | Zoom | 轻微缩小 | 缩放方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 23 / exit / 288 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=2/3*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=2/3*ppt_h ／ 可见性 set(style.visibility) | `slide026_exit_zoom_out_slightly.xml` | 已实测可用 |
| 27 | entrance_blinds_horizontal | 百叶窗：水平 | Blinds (Horizontal) | 水平 | 条带方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 3 / entr / 10 | 可见性 set(style.visibility) ／ filter=blinds(horizontal)(in) | `slide027_entrance_blinds_horizontal.xml` | 已实测可用 |
| 28 | entrance_blinds_vertical | 百叶窗：垂直 | Blinds (Vertical) | 垂直 | 条带方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 3 / entr / 5 | 可见性 set(style.visibility) ／ filter=blinds(vertical)(in) | `slide028_entrance_blinds_vertical.xml` | 已实测可用 |
| 29 | entrance_random_bars_horizontal | 随机线条：水平 | Random Bars (Horizontal) | 水平 | 条带方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 14 / entr / 10 | 可见性 set(style.visibility) ／ filter=randombar(horizontal)(in) | `slide029_entrance_random_bars_horizontal.xml` | 已实测可用 |
| 30 | entrance_random_bars_vertical | 随机线条：垂直 | Random Bars (Vertical) | 垂直 | 条带方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 14 / entr / 5 | 可见性 set(style.visibility) ／ filter=randombar(vertical)(in) | `slide030_entrance_random_bars_vertical.xml` | 已实测可用 |
| 31 | entrance_split_horizontal_in | 劈裂 | Split | 左右向中央收缩 | 分裂方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 16 / entr / 21 | 可见性 set(style.visibility) ／ filter=barn(inVertical)(in) | `slide031_entrance_split_horizontal_in.xml` | 已实测可用 |
| 32 | entrance_split_horizontal_out | 劈裂 | Split | 中央向左右展开 | 分裂方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 16 / entr / 37 | 可见性 set(style.visibility) ／ filter=barn(outVertical)(in) | `slide032_entrance_split_horizontal_out.xml` | 已实测可用 |
| 33 | entrance_split_vertical_out | 劈裂 | Split | 中央向上下展开 | 分裂方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 16 / entr / 42 | 可见性 set(style.visibility) ／ filter=barn(outHorizontal)(in) | `slide033_entrance_split_vertical_out.xml` | 已实测可用 |
| 34 | entrance_split_vertical_in | 劈裂 | Split | 上下向中央收缩 | 分裂方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 16 / entr / 26 | 可见性 set(style.visibility) ／ filter=barn(inHorizontal)(in) | `slide034_entrance_split_vertical_in.xml` | 已实测可用 |
| 35 | entrance_box_in | 盒状 | Box | 内 | 展开方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 4 / entr / 16 | 可见性 set(style.visibility) ／ filter=box(in)(in) | `slide035_entrance_box_in.xml` | 已实测可用 |
| 36 | entrance_box_out | 盒状 | Box | 外 | 展开方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 4 / entr / 32 | 可见性 set(style.visibility) ／ filter=box(out)(in) | `slide036_entrance_box_out.xml` | 已实测可用 |
| 37 | entrance_checkerboard_across | 棋盘 | Checkerboard | 跨越 | 推进方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 5 / entr / 10 | 可见性 set(style.visibility) ／ filter=checkerboard(across)(in) | `slide037_entrance_checkerboard_across.xml` | 已实测可用 |
| 38 | entrance_checkerboard_down | 棋盘 | Checkerboard | 下 | 推进方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 5 / entr / 5 | 可见性 set(style.visibility) ／ filter=checkerboard(down)(in) | `slide038_entrance_checkerboard_down.xml` | 已实测可用 |
| 39 | entrance_dissolve | 向内溶解 | Dissolve | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 9 / entr / 0 | 可见性 set(style.visibility) ／ filter=dissolve(in) | `slide039_entrance_dissolve.xml` | 已实测可用 |
| 40 | entrance_wheel_1 | 轮子 | Wheel | 1轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / entr / 1 | 可见性 set(style.visibility) ／ filter=wheel(1)(in) | `slide040_entrance_wheel_1.xml` | 已修复 |
| 41 | entrance_wheel_2 | 轮子 | Wheel | 2轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / entr / 2 | 可见性 set(style.visibility) ／ filter=wheel(2)(in) | `slide041_entrance_wheel_2.xml` | 已修复 |
| 42 | entrance_wheel_3 | 轮子 | Wheel | 3轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / entr / 3 | 可见性 set(style.visibility) ／ filter=wheel(3)(in) | `slide042_entrance_wheel_3.xml` | 已修复 |
| 43 | entrance_wheel_4 | 轮子 | Wheel | 4轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / entr / 4 | 可见性 set(style.visibility) ／ filter=wheel(4)(in) | `slide043_entrance_wheel_4.xml` | 已修复 |
| 44 | entrance_wheel_8 | 轮子 | Wheel | 8轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / entr / 8 | 可见性 set(style.visibility) ／ filter=wheel(8)(in) | `slide044_entrance_wheel_8.xml` | 已修复 |
| 45 | exit_wheel_1 | 轮子 | Wheel | 1轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / exit / 1 | filter=wheel(1)(out) ／ 可见性 set(style.visibility) | `slide045_exit_wheel_1.xml` | 已修复 |
| 46 | exit_wheel_2 | 轮子 | Wheel | 2轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / exit / 2 | filter=wheel(2)(out) ／ 可见性 set(style.visibility) | `slide046_exit_wheel_2.xml` | 已修复 |
| 47 | exit_wheel_3 | 轮子 | Wheel | 3轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / exit / 3 | filter=wheel(3)(out) ／ 可见性 set(style.visibility) | `slide047_exit_wheel_3.xml` | 已修复 |
| 48 | exit_wheel_4 | 轮子 | Wheel | 4轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / exit / 4 | filter=wheel(4)(out) ／ 可见性 set(style.visibility) | `slide048_exit_wheel_4.xml` | 已修复 |
| 49 | exit_wheel_8 | 轮子 | Wheel | 8轮 | 无方向（轮数参数） | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 21 / exit / 8 | filter=wheel(8)(out) ／ 可见性 set(style.visibility) | `slide049_exit_wheel_8.xml` | 已修复 |
| 50 | exit_fly_bottom | 飞出 | Fly Out | 到底部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 4 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=ppt_x ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) | `slide050_exit_fly_bottom.xml` | 已实测可用 |
| 51 | exit_fly_left | 飞出 | Fly Out | 到左侧 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 8 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=ppt_y ／ 可见性 set(style.visibility) | `slide051_exit_fly_left.xml` | 已实测可用 |
| 52 | exit_fly_right | 飞出 | Fly Out | 到右侧 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 2 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=ppt_y ／ 可见性 set(style.visibility) | `slide052_exit_fly_right.xml` | 已实测可用 |
| 53 | exit_fly_top | 飞出 | Fly Out | 到顶部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 1 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=ppt_x ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) | `slide053_exit_fly_top.xml` | 已实测可用 |
| 54 | exit_fly_down_left | 飞出 | Fly Out | 到左下部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 12 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) | `slide054_exit_fly_down_left.xml` | 已实测可用 |
| 55 | exit_fly_down_right | 飞出 | Fly Out | 到右下部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 6 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) | `slide055_exit_fly_down_right.xml` | 已实测可用 |
| 56 | exit_fly_up_left | 飞出 | Fly Out | 到左上部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 9 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) | `slide056_exit_fly_up_left.xml` | 已实测可用 |
| 57 | exit_fly_up_right | 飞出 | Fly Out | 到右上部 | 飞出方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 2 / exit / 3 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) | `slide057_exit_fly_up_right.xml` | 已实测可用 |
| 58 | exit_wipe_bottom | 擦除 | Wipe (Exit) | 自底部 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 22 / exit / 4 | filter=wipe(down)(out) ／ 可见性 set(style.visibility) | `slide058_exit_wipe_bottom.xml` | 已实测可用 |
| 59 | exit_wipe_left | 擦除 | Wipe (Exit) | 自左侧 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 22 / exit / 8 | filter=wipe(left)(out) ／ 可见性 set(style.visibility) | `slide059_exit_wipe_left.xml` | 已实测可用 |
| 60 | exit_wipe_right | 擦除 | Wipe (Exit) | 自右侧 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 22 / exit / 2 | filter=wipe(right)(out) ／ 可见性 set(style.visibility) | `slide060_exit_wipe_right.xml` | 已实测可用 |
| 61 | exit_wipe_top | 擦除 | Wipe (Exit) | 自顶部 | 擦除方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 22 / exit / 1 | filter=wipe(up)(out) ／ 可见性 set(style.visibility) | `slide061_exit_wipe_top.xml` | 已实测可用 |
| 62 | exit_fade | 淡出 | Fade out | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 10 / exit / 0 | filter=fade(out) ／ 可见性 set(style.visibility) | `slide062_exit_fade.xml` | 已实测可用 |
| 63 | path_right | 按轨迹移动：直线 | Motion Path: Line | 无 | 路径方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 63 / path / 0 | path=M 0 0 L 0.25 0 E | `slide063_path_right.xml` | 已实测可用 |
| 64 | emphasis_grow_shrink_grow_vertical | 放大缩小 | Grow/Shrink | 较大垂直 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=100000 y=150000 | `slide064_emphasis_grow_shrink_grow_vertical.xml` | 已修复 |
| 65 | emphasis_grow_shrink_grow_vertical | 放大缩小 | Grow/Shrink | 较大垂直 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=100000 y=150000 | `slide065_emphasis_grow_shrink_grow_vertical.xml` | 已实测可用 |
| 66 | emphasis_grow_shrink_grow_both | 放大缩小 | Grow/Shrink | 较大两者 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=150000 y=150000 | `slide066_emphasis_grow_shrink_grow_both.xml` | 已实测可用 |
| 67 | emphasis_grow_shrink_grow_horizontal | 放大缩小 | Grow/Shrink | 较大水平 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=150000 y=100000 | `slide067_emphasis_grow_shrink_grow_horizontal.xml` | 已实测可用 |
| 68 | emphasis_grow_shrink_shrink_vertical | 放大缩小 | Grow/Shrink | 较小垂直 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=100000 y=50000 | `slide068_emphasis_grow_shrink_shrink_vertical.xml` | 已实测可用 |
| 69 | emphasis_grow_shrink_shrink_both | 放大缩小 | Grow/Shrink | 较小两者 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=50000 y=50000 | `slide069_emphasis_grow_shrink_shrink_both.xml` | 已实测可用 |
| 70 | emphasis_grow_shrink_shrink_horizontal | 放大缩小 | Grow/Shrink | 较小水平 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=50000 y=100000 | `slide070_emphasis_grow_shrink_shrink_horizontal.xml` | 已实测可用 |
| 71 | emphasis_grow_shrink_tiny_vertical | 放大缩小 | Grow/Shrink | 微小垂直 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=100000 y=25000 | `slide071_emphasis_grow_shrink_tiny_vertical.xml` | 已实测可用 |
| 72 | emphasis_grow_shrink_tiny_both | 放大缩小 | Grow/Shrink | 微小两者 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=25000 y=25000 | `slide072_emphasis_grow_shrink_tiny_both.xml` | 已实测可用 |
| 73 | emphasis_grow_shrink_tiny_horizontal | 放大缩小 | Grow/Shrink | 微小水平 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=25000 y=100000 | `slide073_emphasis_grow_shrink_tiny_horizontal.xml` | 已实测可用 |
| 74 | emphasis_grow_shrink_huge_vertical | 放大缩小 | Grow/Shrink | 巨大垂直 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=100000 y=400000 | `slide074_emphasis_grow_shrink_huge_vertical.xml` | 已实测可用 |
| 75 | emphasis_grow_shrink_huge_both | 放大缩小 | Grow/Shrink | 巨大两者 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=400000 y=400000 | `slide075_emphasis_grow_shrink_huge_both.xml` | 已实测可用 |
| 76 | emphasis_grow_shrink_huge_horizontal | 放大缩小 | Grow/Shrink | 巨大水平 | 无方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 6 / emph / 0 | animScale by x=400000 y=100000 | `slide076_emphasis_grow_shrink_huge_horizontal.xml` | 已实测可用 |
| 77 | emphasis_teeter | 跷跷板 | Teeter | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 70 / 140 ms） | 32 / emph / 0 | animRot by=120000 (2.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=240000 (4.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=120000 (2.0°) | `slide077_emphasis_teeter.xml` | 已实测可用 |
| 78 | emphasis_blink | 闪烁 | Blink | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1000 ms） | 35 / emph / 0 | style.visibility → tm=0 strVal=hidden; tm=50000 strVal=visible | `slide078_emphasis_blink.xml` | 已实测可用 |
| 79 | entrance_bounce | 弹跳 | Bounce | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 26 / 164 / 166 / 332 / 580 / 664 / 1822 ms） | 26 / entr / 0 | 可见性 set(style.visibility) ／ filter=wipe(down)(in) ／ ppt_x → tm=0 strVal=#ppt_x-0.25; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 fltVal=0.5; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ animScale by x=100000 y=60000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=80000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=90000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=95000 ／ animScale by x=100000 y=100000 | `slide079_entrance_bounce.xml` | 已实测可用 |
| 80 | entrance_stretch_across | 伸展 | Stretch | 跨越 | 伸展方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 17 / entr / 10 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h | `slide080_entrance_stretch_across.xml` | 已实测可用 |
| 81 | entrance_stretch_bottom | 伸展 | Stretch | 自底部 | 伸展方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 17 / entr / 4 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y+#ppt_h/2; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 strVal=#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_h | `slide081_entrance_stretch_bottom.xml` | 已实测可用 |
| 82 | entrance_stretch_left | 伸展 | Stretch | 自左侧 | 伸展方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 17 / entr / 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h | `slide082_entrance_stretch_left.xml` | 已实测可用 |
| 83 | entrance_stretch_right | 伸展 | Stretch | 自右侧 | 伸展方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 17 / entr / 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h | `slide083_entrance_stretch_right.xml` | 已实测可用 |
| 84 | entrance_stretch_top | 伸展 | Stretch | 自顶部 | 伸展方向 | 是（当前 0 ms ms） | 是（当前 700 ms） | 17 / entr / 1 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y-#ppt_h/2; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 strVal=#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_h | `slide084_entrance_stretch_top.xml` | 已实测可用 |
| 85 | entrance_peek_in_bottom | 切入 | Peek | 自底部 | 切入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 12 / entr / 4 | 可见性 set(style.visibility) ／ ppt_y → tm=0 strVal=#ppt_y+#ppt_h*1.125000; tm=100000 strVal=#ppt_y ／ filter=wipe(up)(in) | `slide085_entrance_peek_in_bottom.xml` | 已实测可用 |
| 86 | entrance_peek_in_right | 切入 | Peek | 自右侧 | 切入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 12 / entr / 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x+#ppt_w*1.125000; tm=100000 strVal=#ppt_x ／ filter=wipe(left)(in) | `slide086_entrance_peek_in_right.xml` | 已实测可用 |
| 87 | entrance_peek_in_left | 切入（自左侧） | Peek | 自左侧 | 切入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 12 / entr / 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x-#ppt_w*1.125000; tm=100000 strVal=#ppt_x ／ filter=wipe(right)(in) | `slide087_entrance_peek_in_left.xml` | 已修复 |
| 88 | entrance_peek_in_top | 切入 | Peek | 自顶部 | 切入方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 12 / entr / 1 | 可见性 set(style.visibility) ／ ppt_y → tm=0 strVal=#ppt_y-#ppt_h*1.125000; tm=100000 strVal=#ppt_y ／ filter=wipe(down)(in) | `slide088_entrance_peek_in_top.xml` | 已实测可用 |
| 89 | entrance_strips_down_left | 阶梯 | Strips | 左下 | 阶梯方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 18 / entr / 12 | 可见性 set(style.visibility) ／ filter=strips(downLeft)(in) | `slide089_entrance_strips_down_left.xml` | 已实测可用 |
| 90 | entrance_strips_down_right | 阶梯 | Strips | 右下 | 阶梯方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 18 / entr / 6 | 可见性 set(style.visibility) ／ filter=strips(downRight)(in) | `slide090_entrance_strips_down_right.xml` | 已实测可用 |
| 91 | entrance_strips_up_left | 阶梯 | Strips | 左上 | 阶梯方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 18 / entr / 9 | 可见性 set(style.visibility) ／ filter=strips(upLeft)(in) | `slide091_entrance_strips_up_left.xml` | 已实测可用 |
| 92 | entrance_strips_up_right | 阶梯 | Strips | 右上 | 阶梯方向 | 是（当前 0 ms ms） | 是（当前 1 / 700 ms） | 18 / entr / 3 | 可见性 set(style.visibility) ／ filter=strips(upRight)(in) | `slide092_entrance_strips_up_right.xml` | 已实测可用 |
| 93 | entrance_spinner | 回旋 | Spinner | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 500 ms） | 49 / entr / 0 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h ／ style.rotation → tm=0 fltVal=360; tm=100000 fltVal=0 ／ filter=fade(in) | `slide093_entrance_spinner.xml` | 已实测可用 |
| 94 | entrance_spin_full_cw | 陀螺旋 | Spin | 完全旋转 顺时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=21600000 (360.0°) | `slide094_entrance_spin_full_cw.xml` | 已实测可用 |
| 95 | entrance_spin_full_ccw | 陀螺旋 | Spin | 完全旋转 逆时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=-21600000 (-360.0°) | `slide095_entrance_spin_full_ccw.xml` | 已实测可用 |
| 96 | entrance_spin_quarter_cw | 陀螺旋 | Spin | 四分之一旋转 顺时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=5400000 (90.0°) | `slide096_entrance_spin_quarter_cw.xml` | 已实测可用 |
| 97 | entrance_spin_quarter_ccw | 陀螺旋 | Spin | 四分之一旋转 逆时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=-5400000 (-90.0°) | `slide097_entrance_spin_quarter_ccw.xml` | 已实测可用 |
| 98 | entrance_spin_half_cw | 陀螺旋 | Spin | 半旋转旋转 顺时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=10800000 (180.0°) | `slide098_entrance_spin_half_cw.xml` | 已实测可用 |
| 99 | entrance_spin_half_ccw | 陀螺旋 | Spin | 半旋转 逆时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=-10800000 (-180.0°) | `slide099_entrance_spin_half_ccw.xml` | 已实测可用 |
| 100 | entrance_spin_two_turns_cw | 陀螺旋 | Spin | 旋转两周 顺时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=43200000 (720.0°) | `slide100_entrance_spin_two_turns_cw.xml` | 已实测可用 |
| 101 | entrance_spin_two_turns_ccw | 陀螺旋 | Spin | 旋转两周 逆时针 | 旋转方向 | 是（当前 0 ms ms） | 是（当前 2000 ms） | 8 / emph / 0 | animRot by=-43200000 (-720.0°) | `slide101_entrance_spin_two_turns_ccw.xml` | 已修复 |
| 102 | entrance_ascend | 上升 | Ascend | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 1000 ms） | 42 / entr / 0 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y+.1; tm=100000 strVal=#ppt_y | `slide102_entrance_ascend.xml` | 已实测可用 |
| 103 | entrance_descend | 下降 | Descend | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 1000 ms） | 47 / entr / 0 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y-.1; tm=100000 strVal=#ppt_y | `slide103_entrance_descend.xml` | 已实测可用 |
| 104 | entrance_fadedswivel | 渐变式回旋 | FadedSwivel | 无 | 无方向 | 是（当前 0 ms ms） | 是（当前 1 / 2000 ms） | 45 / entr / 0 | 可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_w → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h | `slide104_entrance_fadedswivel.xml` | 已实测可用 |

## 6. 按效果组详解（30 组）

### entrance_appear —— 出现 / Appear

- **类别**：入场　**方向类型**：无方向　**页码**：1
- **动画键**：entrance_appear
- **延时**：支持　**时长**：1　**加速/减速**：可加
- **其他可调参数**：-
- **preset 三元组**：1 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility)

### entrance_fade —— 淡入 / Fade In

- **类别**：入场　**方向类型**：无方向　**页码**：2
- **动画键**：entrance_fade
- **延时**：支持　**时长**：1 / 500　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：10 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=fade(in)

- 本次修正 / 实现要点：
  - 第 2 页（本次修复）：note 未写「动画：xxx」键名（此前只能按 presetID 兜底推定）→ 已补写「动画：entrance_fade」。

### entrance_fly —— 飞入 / Fly In

- **类别**：入场　**方向类型**：进入方向　**页码**：3-10
- **动画键**：entrance_fly_bottom … entrance_fly_up_right（共 8 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)
- **preset 三元组**：2 / entr / 4（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 自底部 | 4 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y |
| 自左侧 | 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y |
| 自右侧 | 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y |
| 自顶部 | 1 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y |
| 自左下部 | 12 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y |
| 自右下部 | 6 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+#ppt_h/2; tm=100000 strVal=#ppt_y |
| 自左上部 | 9 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=0-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y |
| 自右上部 | 3 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=1+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=0-#ppt_h/2; tm=100000 strVal=#ppt_y |

### entrance_wipe —— 擦除（入场） / Wipe (Entrance)

- **类别**：入场　**方向类型**：擦除方向　**页码**：11-14
- **动画键**：entrance_wipe_bottom、entrance_wipe_left、entrance_wipe_right、entrance_wipe_top
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：22 / entr / 4（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 自底部 | 4 | 可见性 set(style.visibility) ／ filter=wipe(down)(in) |
| 自左侧 | 8 | 可见性 set(style.visibility) ／ filter=wipe(left)(in) |
| 自右侧 | 2 | 可见性 set(style.visibility) ／ filter=wipe(right)(in) |
| 自顶部 | 1 | 可见性 set(style.visibility) ／ filter=wipe(up)(in) |

### entrance_zoom —— 缩放 / Zoom

- **类别**：入场　**方向类型**：缩放方向　**页码**：15-20
- **动画键**：entrance_zoom_in … entrance_zoom_out_slightly（共 6 个实例键）
- **延时**：支持　**时长**：700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、尺寸比例(公式 #ppt_w/#ppt_h)
- **preset 三元组**：23 / entr / 16（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 内 | 16 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h |
| 从屏幕中心放大 | 528 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h ／ ppt_x → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_y |
| 轻微放大 | 272 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=2/3*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=2/3*#ppt_h; tm=100000 strVal=#ppt_h |
| 外 | 32 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=4*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=4*#ppt_h; tm=100000 strVal=#ppt_h |
| 从屏幕底部缩小 | 36 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h; tm=100000 strVal=#ppt_h ／ ppt_x → tm=0 fltVal=0.5; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=1+(6*min(max(#ppt_w*#ppt_h,.3),1)-7.4)/-.7*#ppt_h/2; tm=100000 strVal=#ppt_y |
| 轻微缩小 | 288 | 可见性 set(style.visibility) ／ ppt_w → tm=0 strVal=4/3*#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=4/3*#ppt_h; tm=100000 strVal=#ppt_h |

### exit_zoom —— 缩放 / Zoom

- **类别**：退场　**方向类型**：缩放方向　**页码**：21-26
- **动画键**：exit_zoom_out_bottom … exit_zoom_out_slightly（共 6 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、尺寸比例(公式 #ppt_w/#ppt_h)
- **preset 三元组**：23 / exit / 20（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 放大到屏幕底部 | 20 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+(6*min(max(ppt_w*ppt_h,.3),1)-7.4)/-.7*ppt_h/2 ／ 可见性 set(style.visibility) |
| 内 | 16 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=4*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=4*ppt_h ／ 可见性 set(style.visibility) |
| 轻微放大 | 272 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=4/3*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=4/3*ppt_h ／ 可见性 set(style.visibility) |
| 外 | 32 | ppt_w → tm=0 strVal=ppt_w; tm=100000 fltVal=0.000000 ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 fltVal=0.000000 ／ 可见性 set(style.visibility) |
| 缩小到屏幕中心 | 544 | ppt_w → tm=0 strVal=ppt_w; tm=100000 fltVal=0.000000 ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 fltVal=0.000000 ／ ppt_x → tm=0 strVal=ppt_x; tm=100000 fltVal=0.500000 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 fltVal=0.500000 ／ 可见性 set(style.visibility) |
| 轻微缩小 | 288 | ppt_w → tm=0 strVal=ppt_w; tm=100000 strVal=2/3*ppt_w ／ ppt_h → tm=0 strVal=ppt_h; tm=100000 strVal=2/3*ppt_h ／ 可见性 set(style.visibility) |

- **组级要点**：6 个退场缩放变体共用 presetID=23 / presetClass=exit，只靠 presetSubtype（16/20/32/272/288/544）区分；方向 = presetSubtype + ppt_w/ppt_h 公式，改方向要两处同改。

### entrance_blinds —— 百叶窗：水平 / Blinds (Horizontal)

- **类别**：入场　**方向类型**：条带方向　**页码**：27-28
- **动画键**：entrance_blinds_horizontal、entrance_blinds_vertical
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：3 / entr / 10（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 水平 | 10 | 可见性 set(style.visibility) ／ filter=blinds(horizontal)(in) |
| 垂直 | 5 | 可见性 set(style.visibility) ／ filter=blinds(vertical)(in) |

### entrance_random_bars —— 随机线条：水平 / Random Bars (Horizontal)

- **类别**：入场　**方向类型**：条带方向　**页码**：29-30
- **动画键**：entrance_random_bars_horizontal、entrance_random_bars_vertical
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：14 / entr / 10（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 水平 | 10 | 可见性 set(style.visibility) ／ filter=randombar(horizontal)(in) |
| 垂直 | 5 | 可见性 set(style.visibility) ／ filter=randombar(vertical)(in) |

### entrance_split —— 劈裂 / Split

- **类别**：入场　**方向类型**：分裂方向　**页码**：31-34
- **动画键**：entrance_split_horizontal_in、entrance_split_horizontal_out、entrance_split_vertical_out、entrance_split_vertical_in
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：16 / entr / 21（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 左右向中央收缩 | 21 | 可见性 set(style.visibility) ／ filter=barn(inVertical)(in) |
| 中央向左右展开 | 37 | 可见性 set(style.visibility) ／ filter=barn(outVertical)(in) |
| 中央向上下展开 | 42 | 可见性 set(style.visibility) ／ filter=barn(outHorizontal)(in) |
| 上下向中央收缩 | 26 | 可见性 set(style.visibility) ／ filter=barn(inHorizontal)(in) |

### entrance_box —— 盒状 / Box

- **类别**：入场　**方向类型**：展开方向　**页码**：35-36
- **动画键**：entrance_box_in、entrance_box_out
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：4 / entr / 16（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 内 | 16 | 可见性 set(style.visibility) ／ filter=box(in)(in) |
| 外 | 32 | 可见性 set(style.visibility) ／ filter=box(out)(in) |

### entrance_checkerboard —— 棋盘 / Checkerboard

- **类别**：入场　**方向类型**：推进方向　**页码**：37-38
- **动画键**：entrance_checkerboard_across、entrance_checkerboard_down
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：5 / entr / 10（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 跨越 | 10 | 可见性 set(style.visibility) ／ filter=checkerboard(across)(in) |
| 下 | 5 | 可见性 set(style.visibility) ／ filter=checkerboard(down)(in) |

### entrance_dissolve —— 向内溶解 / Dissolve

- **类别**：入场　**方向类型**：无方向　**页码**：39
- **动画键**：entrance_dissolve
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：9 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=dissolve(in)

### entrance_wheel —— 轮子 / Wheel

- **类别**：入场　**方向类型**：无方向（轮数参数）　**页码**：40-44
- **动画键**：entrance_wheel_1 … entrance_wheel_8（共 5 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：21 / entr / 1（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 1轮 | 1 | 可见性 set(style.visibility) ／ filter=wheel(1)(in) |
| 2轮 | 2 | 可见性 set(style.visibility) ／ filter=wheel(2)(in) |
| 3轮 | 3 | 可见性 set(style.visibility) ／ filter=wheel(3)(in) |
| 4轮 | 4 | 可见性 set(style.visibility) ／ filter=wheel(4)(in) |
| 8轮 | 8 | 可见性 set(style.visibility) ／ filter=wheel(8)(in) |

- 本次修正 / 实现要点：
  - 第 40 页（本次修复）：note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。
  - 第 41 页（本次修复）：note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。
  - 第 42 页（本次修复）：note 文案写「Office：Wheel · 2轮」，XML 实为 3 轮（presetSubtype=3 / filter=wheel(3)）→ 文案改为「3轮」；并补写「动画：entrance_wheel」。
  - 第 43 页（本次修复）：note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。
  - 第 44 页（本次修复）：note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。

### exit_wheel —— 轮子 / Wheel

- **类别**：退场　**方向类型**：无方向（轮数参数）　**页码**：45-49
- **动画键**：exit_wheel_1 … exit_wheel_8（共 5 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：21 / exit / 1（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 1轮 | 1 | filter=wheel(1)(out) ／ 可见性 set(style.visibility) |
| 2轮 | 2 | filter=wheel(2)(out) ／ 可见性 set(style.visibility) |
| 3轮 | 3 | filter=wheel(3)(out) ／ 可见性 set(style.visibility) |
| 4轮 | 4 | filter=wheel(4)(out) ／ 可见性 set(style.visibility) |
| 8轮 | 8 | filter=wheel(8)(out) ／ 可见性 set(style.visibility) |

- 本次修正 / 实现要点：
  - 第 45 页（本次修复）：note 未写「动画：xxx」键名 → 已补写「动画：exit_wheel」。
  - 第 46 页（本次修复）：标题组号误写「13-2/27」（与进场组号混淆）→ 改为「14-2/27」；并补写「动画：exit_wheel」。
  - 第 47 页（本次修复）：与第 46 页逐字节相同的「2 轮」→ 改为真正的 3 轮：presetSubtype 2→3、filter wheel(2)→wheel(3)；note 文案「2轮」→「3轮」；标题组号「13-3/27」→「14-3/27」；并补写「动画：exit_wheel」。
  - 第 48 页（本次修复）：标题组号误写「13-4/27」→ 改为「14-4/27」；并补写「动画：exit_wheel」。
  - 第 49 页（本次修复）：标题组号误写「13-5/27」→ 改为「14-5/27」；并补写「动画：exit_wheel」。

### exit_fly —— 飞出 / Fly Out

- **类别**：退场　**方向类型**：飞出方向　**页码**：50-57
- **动画键**：exit_fly_bottom … exit_fly_up_right（共 8 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)
- **preset 三元组**：2 / exit / 4（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 到底部 | 4 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=ppt_x ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) |
| 到左侧 | 8 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=ppt_y ／ 可见性 set(style.visibility) |
| 到右侧 | 2 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=ppt_y ／ 可见性 set(style.visibility) |
| 到顶部 | 1 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=ppt_x ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) |
| 到左下部 | 12 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) |
| 到右下部 | 6 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=1+ppt_h/2 ／ 可见性 set(style.visibility) |
| 到左上部 | 9 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=0-ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) |
| 到右上部 | 3 | ppt_x → tm=0 strVal=ppt_x; tm=100000 strVal=1+ppt_w/2 ／ ppt_y → tm=0 strVal=ppt_y; tm=100000 strVal=0-ppt_h/2 ／ 可见性 set(style.visibility) |

### exit_wipe —— 擦除 / Wipe (Exit)

- **类别**：退场　**方向类型**：擦除方向　**页码**：58-61
- **动画键**：exit_wipe_bottom、exit_wipe_left、exit_wipe_right、exit_wipe_top
- **延时**：支持　**时长**：1 / 500　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：22 / exit / 4（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 自底部 | 4 | filter=wipe(down)(out) ／ 可见性 set(style.visibility) |
| 自左侧 | 8 | filter=wipe(left)(out) ／ 可见性 set(style.visibility) |
| 自右侧 | 2 | filter=wipe(right)(out) ／ 可见性 set(style.visibility) |
| 自顶部 | 1 | filter=wipe(up)(out) ／ 可见性 set(style.visibility) |

### exit_fade —— 淡出 / Fade out

- **类别**：退场　**方向类型**：无方向　**页码**：62
- **动画键**：exit_fade
- **延时**：支持　**时长**：1 / 500　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：10 / exit / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：filter=fade(out) ／ 可见性 set(style.visibility)

### path_right —— 按轨迹移动：直线 / Motion Path: Line

- **类别**：路径　**方向类型**：路径方向　**页码**：63
- **动画键**：path_right
- **延时**：支持　**时长**：700　**加速/减速**：可加
- **其他可调参数**：运动路径(p:animMotion path)
- **preset 三元组**：63 / path / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：path=M 0 0 L 0.25 0 E

### emphasis_grow_shrink —— 放大缩小 / Grow/Shrink

- **类别**：强调　**方向类型**：无方向　**页码**：64-76
- **动画键**：emphasis_grow_shrink_grow_vertical … emphasis_grow_shrink_huge_horizontal（共 13 个实例键）
- **延时**：支持　**时长**：700　**加速/减速**：可加
- **其他可调参数**：缩放比例(p:animScale by x/y)
- **preset 三元组**：6 / emph / 0（各方向共用同一三元组）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 较大垂直 | 0 | animScale by x=100000 y=150000 |
| 较大垂直 | 0 | animScale by x=100000 y=150000 |
| 较大两者 | 0 | animScale by x=150000 y=150000 |
| 较大水平 | 0 | animScale by x=150000 y=100000 |
| 较小垂直 | 0 | animScale by x=100000 y=50000 |
| 较小两者 | 0 | animScale by x=50000 y=50000 |
| 较小水平 | 0 | animScale by x=50000 y=100000 |
| 微小垂直 | 0 | animScale by x=100000 y=25000 |
| 微小两者 | 0 | animScale by x=25000 y=25000 |
| 微小水平 | 0 | animScale by x=25000 y=100000 |
| 巨大垂直 | 0 | animScale by x=100000 y=400000 |
| 巨大两者 | 0 | animScale by x=400000 y=400000 |
| 巨大水平 | 0 | animScale by x=400000 y=100000 |

- 本次修正 / 实现要点：
  - 第 64 页（本次修复）：标题加注「（默认基准）」，明确它是放大缩小 12 变体的基准页；与第 65 页（18-1）同源属有意重复，p:timing 未改动。

### emphasis_teeter —— 跷跷板 / Teeter

- **类别**：强调　**方向类型**：无方向　**页码**：77
- **动画键**：emphasis_teeter
- **延时**：支持　**时长**：70 / 140　**加速/减速**：可加
- **其他可调参数**：旋转角度(p:animRot by)
- **preset 三元组**：32 / emph / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：animRot by=120000 (2.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=240000 (4.0°) ／ animRot by=-240000 (-4.0°) ／ animRot by=120000 (2.0°)

### emphasis_blink —— 闪烁 / Blink

- **类别**：强调　**方向类型**：无方向　**页码**：78
- **动画键**：emphasis_blink
- **延时**：支持　**时长**：1000　**加速/减速**：可加
- **其他可调参数**：可见性切换(style.visibility)
- **preset 三元组**：35 / emph / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：style.visibility → tm=0 strVal=hidden; tm=50000 strVal=visible

- 本次修正 / 实现要点：
  - 第 78 页（实现要点）：闪烁用 p:anim calcmode=discrete 切 style.visibility（hidden→visible，dur=1000）实现，不是 Office 原生 Blink 写法。

- **组级要点**：用 calcmode=discrete 的 style.visibility 做明灭切换（hidden→visible），与 Office 原生 Blink 写法不同。

### entrance_bounce —— 弹跳 / Bounce

- **类别**：入场　**方向类型**：无方向　**页码**：79
- **动画键**：entrance_bounce
- **延时**：支持　**时长**：1 / 26 / 164 / 166 / 332 / 580 / 664 / 1822　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、缩放比例(p:animScale by x/y)、转场滤镜(p:animEffect filter)
- **preset 三元组**：26 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=wipe(down)(in) ／ ppt_x → tm=0 strVal=#ppt_x-0.25; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 fltVal=0.5; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_y → tm=0 fltVal=0; tm=100000 fltVal=1 ／ animScale by x=100000 y=60000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=80000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=90000 ／ animScale by x=100000 y=100000 ／ animScale by x=100000 y=95000 ／ animScale by x=100000 y=100000

### entrance_stretch —— 伸展 / Stretch

- **类别**：入场　**方向类型**：伸展方向　**页码**：80-84
- **动画键**：entrance_stretch_across … entrance_stretch_top（共 5 个实例键）
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、尺寸比例(公式 #ppt_w/#ppt_h)
- **preset 三元组**：17 / entr / 10（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 跨越 | 10 | 可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h |
| 自底部 | 4 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y+#ppt_h/2; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 strVal=#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_h |
| 自左侧 | 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x-#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h |
| 自右侧 | 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x+#ppt_w/2; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h |
| 自顶部 | 1 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y-#ppt_h/2; tm=100000 strVal=#ppt_y ／ ppt_w → tm=0 strVal=#ppt_w; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0.000000; tm=100000 strVal=#ppt_h |

### entrance_peek —— 切入 / Peek

- **类别**：入场　**方向类型**：切入方向　**页码**：85-88
- **动画键**：entrance_peek_in_bottom、entrance_peek_in_right、entrance_peek_in_left、entrance_peek_in_top
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、转场滤镜(p:animEffect filter)
- **preset 三元组**：12 / entr / 4（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 自底部 | 4 | 可见性 set(style.visibility) ／ ppt_y → tm=0 strVal=#ppt_y+#ppt_h*1.125000; tm=100000 strVal=#ppt_y ／ filter=wipe(up)(in) |
| 自右侧 | 2 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x+#ppt_w*1.125000; tm=100000 strVal=#ppt_x ／ filter=wipe(left)(in) |
| 自左侧 | 8 | 可见性 set(style.visibility) ／ ppt_x → tm=0 strVal=#ppt_x-#ppt_w*1.125000; tm=100000 strVal=#ppt_x ／ filter=wipe(right)(in) |
| 自顶部 | 1 | 可见性 set(style.visibility) ／ ppt_y → tm=0 strVal=#ppt_y-#ppt_h*1.125000; tm=100000 strVal=#ppt_y ／ filter=wipe(down)(in) |

- 本次修正 / 实现要点：
  - 第 85 页（实现要点）：切入由 p:anim 位移（#ppt_x±#ppt_w*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。
  - 第 86 页（实现要点）：切入由 p:anim 位移（#ppt_x±#ppt_w*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。
  - 第 87 页（本次修复）：WPS 名称误写「切入（自右侧）」→ 改为「切入（自左侧）」（与标题、presetSubtype=8、filter=wipe(right) 一致）。
  - 第 88 页（实现要点）：切入由 p:anim 位移（#ppt_y±#ppt_h*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。

- **组级要点**：切入 = p:anim 位移（±1.125 倍尺寸）+ p:animEffect wipe，两段组合，位移方向与 filter 方向成对。

### entrance_strips —— 阶梯 / Strips

- **类别**：入场　**方向类型**：阶梯方向　**页码**：89-92
- **动画键**：entrance_strips_down_left、entrance_strips_down_right、entrance_strips_up_left、entrance_strips_up_right
- **延时**：支持　**时长**：1 / 700　**加速/减速**：可加
- **其他可调参数**：转场滤镜(p:animEffect filter)
- **preset 三元组**：18 / entr / 12（各方向 presetSubtype 不同）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 左下 | 12 | 可见性 set(style.visibility) ／ filter=strips(downLeft)(in) |
| 右下 | 6 | 可见性 set(style.visibility) ／ filter=strips(downRight)(in) |
| 左上 | 9 | 可见性 set(style.visibility) ／ filter=strips(upLeft)(in) |
| 右上 | 3 | 可见性 set(style.visibility) ／ filter=strips(upRight)(in) |

- 本次修正 / 实现要点：
  - 第 89 页（实现要点）：阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。
  - 第 90 页（实现要点）：阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。
  - 第 91 页（实现要点）：阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。
  - 第 92 页（实现要点）：阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。

- **组级要点**：阶梯 filter（strips）与 presetSubtype（12/6/9/3）强绑定，必须成对修改。

### entrance_spinner —— 回旋 / Spinner

- **类别**：入场　**方向类型**：无方向　**页码**：93
- **动画键**：entrance_spinner
- **延时**：支持　**时长**：1 / 500　**加速/减速**：可加
- **其他可调参数**：尺寸比例(公式 #ppt_w/#ppt_h)、转场滤镜(p:animEffect filter)
- **preset 三元组**：49 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ ppt_w → tm=0 fltVal=0; tm=100000 strVal=#ppt_w ／ ppt_h → tm=0 fltVal=0; tm=100000 strVal=#ppt_h ／ style.rotation → tm=0 fltVal=360; tm=100000 fltVal=0 ／ filter=fade(in)

- 本次修正 / 实现要点：
  - 第 93 页（实现要点）：回旋由 fade 滤镜 + 尺寸恢复 + rotation 归零三条 p:anim 组合实现。

- **组级要点**：回旋 = fade 滤镜 + 尺寸恢复 + rotation 归零三条 anim 组合。

### entrance_spin —— 陀螺旋 / Spin

- **类别**：入场　**方向类型**：旋转方向　**页码**：94-101
- **动画键**：entrance_spin_full_cw … entrance_spin_two_turns_ccw（共 8 个实例键）
- **延时**：支持　**时长**：2000　**加速/减速**：可加
- **其他可调参数**：旋转角度(p:animRot by)
- **preset 三元组**：8 / emph / 0（各方向共用同一三元组）

| 方向/参数 | presetSubtype | 方向实现（XML 编码） |
|---|---|---|
| 完全旋转 顺时针 | 0 | animRot by=21600000 (360.0°) |
| 完全旋转 逆时针 | 0 | animRot by=-21600000 (-360.0°) |
| 四分之一旋转 顺时针 | 0 | animRot by=5400000 (90.0°) |
| 四分之一旋转 逆时针 | 0 | animRot by=-5400000 (-90.0°) |
| 半旋转旋转 顺时针 | 0 | animRot by=10800000 (180.0°) |
| 半旋转 逆时针 | 0 | animRot by=-10800000 (-180.0°) |
| 旋转两周 顺时针 | 0 | animRot by=43200000 (720.0°) |
| 旋转两周 逆时针 | 0 | animRot by=-43200000 (-720.0°) |

- 本次修正 / 实现要点：
  - 第 94 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 95 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 96 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 97 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 98 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 100 页（实现要点）：陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。
  - 第 101 页（本次修复）：陀螺旋「旋转两周 逆时针」的 p:animRot by=-10800000（-180°）→ 改为 -43200000（-720°）；标题组号「24-7/27」→「24-8/27」。

- **组级要点**：陀螺旋 8 变体共用 presetID=8 / emph / 0，差异仅在 p:animRot@by（60000=1°，取值 ±5400000/±10800000/±21600000/±43200000）。

### entrance_ascend —— 上升 / Ascend

- **类别**：入场　**方向类型**：无方向　**页码**：102
- **动画键**：entrance_ascend
- **延时**：支持　**时长**：1 / 1000　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、转场滤镜(p:animEffect filter)
- **preset 三元组**：42 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y+.1; tm=100000 strVal=#ppt_y

### entrance_descend —— 下降 / Descend

- **类别**：入场　**方向类型**：无方向　**页码**：103
- **动画键**：entrance_descend
- **延时**：支持　**时长**：1 / 1000　**加速/减速**：可加
- **其他可调参数**：位移距离(公式 #ppt_x/#ppt_y)、转场滤镜(p:animEffect filter)
- **preset 三元组**：47 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_x → tm=0 strVal=#ppt_x; tm=100000 strVal=#ppt_x ／ ppt_y → tm=0 strVal=#ppt_y-.1; tm=100000 strVal=#ppt_y

### entrance_fadedswivel —— 渐变式回旋 / FadedSwivel

- **类别**：入场　**方向类型**：无方向　**页码**：104
- **动画键**：entrance_fadedswivel
- **延时**：支持　**时长**：1 / 2000　**加速/减速**：可加
- **其他可调参数**：尺寸比例(公式 #ppt_w/#ppt_h)、转场滤镜(p:animEffect filter)
- **preset 三元组**：45 / entr / 0（各方向共用同一三元组）

- **方向**：无方向（单一形态）。
- **实现**：可见性 set(style.visibility) ／ filter=fade(in) ／ ppt_w → tm=0 fltVal=0; tm=100000 fltVal=1 ／ ppt_h → tm=0 strVal=#ppt_h; tm=100000 strVal=#ppt_h

## 7. 本次修复记录与实现要点

### 7.1 已修正的源文件问题（14 页）

以下问题由逐字节比对 104 页 p:timing 得出，已直接改回 `1123WPS与Office动画映射/ppt/slides/slideN.xml`（解压目录内的源 XML），改完重新解析全部 104 页复核通过。

| 页码 | 动画键 / 效果 | 修正内容 |
|---|---|---|
| 2 | entrance_fade / 淡入 | note 未写「动画：xxx」键名（此前只能按 presetID 兜底推定）→ 已补写「动画：entrance_fade」。 |
| 40 | entrance_wheel_1 / 轮子（进场） | note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。 |
| 41 | entrance_wheel_2 / 轮子（进场） | note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。 |
| 42 | entrance_wheel_3 / 轮子（进场） | note 文案写「Office：Wheel · 2轮」，XML 实为 3 轮（presetSubtype=3 / filter=wheel(3)）→ 文案改为「3轮」；并补写「动画：entrance_wheel」。 |
| 43 | entrance_wheel_4 / 轮子（进场） | note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。 |
| 44 | entrance_wheel_8 / 轮子（进场） | note 未写「动画：xxx」键名 → 已补写「动画：entrance_wheel」。 |
| 45 | exit_wheel_1 / 轮子（退场） | note 未写「动画：xxx」键名 → 已补写「动画：exit_wheel」。 |
| 46 | exit_wheel_2 / 轮子（退场） | 标题组号误写「13-2/27」（与进场组号混淆）→ 改为「14-2/27」；并补写「动画：exit_wheel」。 |
| 47 | exit_wheel_3 / 轮子（退场） | 与第 46 页逐字节相同的「2 轮」→ 改为真正的 3 轮：presetSubtype 2→3、filter wheel(2)→wheel(3)；note 文案「2轮」→「3轮」；标题组号「13-3/27」→「14-3/27」；并补写「动画：exit_wheel」。 |
| 48 | exit_wheel_4 / 轮子（退场） | 标题组号误写「13-4/27」→ 改为「14-4/27」；并补写「动画：exit_wheel」。 |
| 49 | exit_wheel_8 / 轮子（退场） | 标题组号误写「13-5/27」→ 改为「14-5/27」；并补写「动画：exit_wheel」。 |
| 64 | emphasis_grow_shrink_grow_vertical / 放大缩小 | 标题加注「（默认基准）」，明确它是放大缩小 12 变体的基准页；与第 65 页（18-1）同源属有意重复，p:timing 未改动。 |
| 87 | entrance_peek_in_left / 切入 | WPS 名称误写「切入（自右侧）」→ 改为「切入（自左侧）」（与标题、presetSubtype=8、filter=wipe(right) 一致）。 |
| 101 | entrance_spin_two_turns_ccw / 陀螺旋 | 陀螺旋「旋转两周 逆时针」的 p:animRot by=-10800000（-180°）→ 改为 -43200000（-720°）；标题组号「24-7/27」→「24-8/27」。 |

### 7.2 实现要点（后端按 XML 对齐时需注意）

| 页码 | 动画键 / 效果 | 要点 |
|---|---|---|
| 78 | emphasis_blink / 闪烁 | 闪烁用 p:anim calcmode=discrete 切 style.visibility（hidden→visible，dur=1000）实现，不是 Office 原生 Blink 写法。 |
| 85 | entrance_peek_in_bottom / 切入 | 切入由 p:anim 位移（#ppt_x±#ppt_w*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。 |
| 86 | entrance_peek_in_right / 切入 | 切入由 p:anim 位移（#ppt_x±#ppt_w*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。 |
| 88 | entrance_peek_in_top / 切入 | 切入由 p:anim 位移（#ppt_y±#ppt_h*1.125）+ p:animEffect wipe 两段组合实现；位移方向与 filter 方向必须成对修改。 |
| 89 | entrance_strips_down_left / 阶梯 | 阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。 |
| 90 | entrance_strips_down_right / 阶梯 | 阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。 |
| 91 | entrance_strips_up_left / 阶梯 | 阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。 |
| 92 | entrance_strips_up_right / 阶梯 | 阶梯的 filter 与 presetSubtype 强绑定：strips(downLeft|downRight|upLeft|upRight) ↔ presetSubtype 12|6|9|3。 |
| 93 | entrance_spinner / 回旋 | 回旋由 fade 滤镜 + 尺寸恢复 + rotation 归零三条 p:anim 组合实现。 |
| 94 | entrance_spin_full_cw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |
| 95 | entrance_spin_full_ccw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |
| 96 | entrance_spin_quarter_cw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |
| 97 | entrance_spin_quarter_ccw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |
| 98 | entrance_spin_half_cw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |
| 100 | entrance_spin_two_turns_cw / 陀螺旋 | 陀螺旋 8 个变体共用 presetID=8 / presetClass=emph（键名 entrance_ 前缀但类别是 emph），差异只在 p:animRot 的 by 值（60000 = 1°）。 |

### 7.3 组级实现要点

| 动画键 | 要点 |
|---|---|
| exit_zoom | 6 个退场缩放变体共用 presetID=23 / presetClass=exit，只靠 presetSubtype（16/20/32/272/288/544）区分；方向 = presetSubtype + ppt_w/ppt_h 公式，改方向要两处同改。 |
| emphasis_blink | 用 calcmode=discrete 的 style.visibility 做明灭切换（hidden→visible），与 Office 原生 Blink 写法不同。 |
| entrance_peek | 切入 = p:anim 位移（±1.125 倍尺寸）+ p:animEffect wipe，两段组合，位移方向与 filter 方向成对。 |
| entrance_strips | 阶梯 filter（strips）与 presetSubtype（12/6/9/3）强绑定，必须成对修改。 |
| entrance_spinner | 回旋 = fade 滤镜 + 尺寸恢复 + rotation 归零三条 anim 组合。 |
| entrance_spin | 陀螺旋 8 变体共用 presetID=8 / emph / 0，差异仅在 p:animRot@by（60000=1°，取值 ±5400000/±10800000/±21600000/±43200000）。 |

### 7.4 仍保留的同源页

修正后 104 页中仅剩第 64 与 65 页共用同一份 p:timing（放大缩小 · 较大垂直）：第 64 页是默认基准页，第 65 页是带变体号的 18-1，按需求保留为有意重复，动画参数未改动；原先重复的第 46 / 47 页与第 99 / 101 页已随 7.1 的修正消除。

> 源文件 note 中给后端同事看的「映射待研发确认」字样属源文件自身标注，不作为本次分析的问题项列出。

## 8. 产出物清单

| 文件 | 内容 |
|---|---|
| 动画XML配置/slideNNN_<动画键>_<方向>.xml | 104 个，每页动画的 p:timing 完整片段，文件头注释标注动画键 / 名称 / 方向 / preset 三元组 / 延时 / 时长 |
| 动画XML配置/README.md | 上面 104 个文件的索引表 |
| WPS与Office动画映射说明.md | 本文档 |
| WPS与Office动画参数总表.xlsx | 使用说明 / 动画参数总表（104 行）/ 方向矩阵（30 组）/ 通用参数 / 修复与实现要点 |
| WPS与Office动画映射说明.docx | 本文档的 Word 版 |
