# 动画 XML 配置目录

《1123WPS与Office动画映射.pptx》每一页恰好写入一个动画。每个文件是那一页 ppt/slides/slideN.xml 中 p:timing 节点的完整片段（未改写），文件头附参数注释。

命名规则：slideNNN_<后端动画键>.xml（NNN = 页码，与 ppt/slides/slideNNN.xml 一致；动画键为项目实例键，方向已含在键名里，如 entrance_fly_bottom）。

| 文件 | 页码 | 动画键 | WPS 名称 | Office 名称 | 方向/变体 | preset 三元组 | 延时 | 时长 |
|---|---|---|---|---|---|---|---|---|
| `slide001_entrance_appear.xml` | 1 | entrance_appear | 出现 | Appear | 无 | 1 / entr / 0 | 0 ms | 1 |
| `slide002_entrance_fade.xml` | 2 | entrance_fade | 淡入 | Fade In | 无 | 10 / entr / 0 | 0 ms | 1 / 500 |
| `slide003_entrance_fly_bottom.xml` | 3 | entrance_fly_bottom | 飞入 | Fly In | 自底部 | 2 / entr / 4 | 0 ms | 1 / 700 |
| `slide004_entrance_fly_left.xml` | 4 | entrance_fly_left | 飞入 | Fly In | 自左侧 | 2 / entr / 8 | 0 ms | 1 / 700 |
| `slide005_entrance_fly_right.xml` | 5 | entrance_fly_right | 飞入 | Fly In | 自右侧 | 2 / entr / 2 | 0 ms | 1 / 700 |
| `slide006_entrance_fly_top.xml` | 6 | entrance_fly_top | 飞入 | Fly In | 自顶部 | 2 / entr / 1 | 0 ms | 1 / 700 |
| `slide007_entrance_fly_down_left.xml` | 7 | entrance_fly_down_left | 飞入 | Fly In | 自左下部 | 2 / entr / 12 | 0 ms | 1 / 700 |
| `slide008_entrance_fly_down_right.xml` | 8 | entrance_fly_down_right | 飞入 | Fly In | 自右下部 | 2 / entr / 6 | 0 ms | 1 / 700 |
| `slide009_entrance_fly_up_left.xml` | 9 | entrance_fly_up_left | 飞入 | Fly In | 自左上部 | 2 / entr / 9 | 0 ms | 1 / 700 |
| `slide010_entrance_fly_up_right.xml` | 10 | entrance_fly_up_right | 飞入 | Fly In | 自右上部 | 2 / entr / 3 | 0 ms | 1 / 700 |
| `slide011_entrance_wipe_bottom.xml` | 11 | entrance_wipe_bottom | 擦除（入场） | Wipe (Entrance) | 自底部 | 22 / entr / 4 | 0 ms | 1 / 700 |
| `slide012_entrance_wipe_left.xml` | 12 | entrance_wipe_left | 擦除（入场） | Wipe (Entrance) | 自左侧 | 22 / entr / 8 | 0 ms | 1 / 700 |
| `slide013_entrance_wipe_right.xml` | 13 | entrance_wipe_right | 擦除（入场） | Wipe (Entrance) | 自右侧 | 22 / entr / 2 | 0 ms | 1 / 700 |
| `slide014_entrance_wipe_top.xml` | 14 | entrance_wipe_top | 擦除（入场） | Wipe (Entrance) | 自顶部 | 22 / entr / 1 | 0 ms | 1 / 700 |
| `slide015_entrance_zoom_in.xml` | 15 | entrance_zoom_in | 缩放 | Zoom | 内 | 23 / entr / 16 | 0 ms | 700 |
| `slide016_entrance_zoom_in_center.xml` | 16 | entrance_zoom_in_center | 缩放 | Zoom | 从屏幕中心放大 | 23 / entr / 528 | 0 ms | 700 |
| `slide017_entrance_zoom_in_slightly.xml` | 17 | entrance_zoom_in_slightly | 缩放 | Zoom | 轻微放大 | 23 / entr / 272 | 0 ms | 700 |
| `slide018_entrance_zoom_out.xml` | 18 | entrance_zoom_out | 缩放 | Zoom | 外 | 23 / entr / 32 | 0 ms | 700 |
| `slide019_entrance_zoom_out_bottom.xml` | 19 | entrance_zoom_out_bottom | 缩放 | Zoom | 从屏幕底部缩小 | 23 / entr / 36 | 0 ms | 700 |
| `slide020_entrance_zoom_out_slightly.xml` | 20 | entrance_zoom_out_slightly | 缩放 | Zoom | 轻微缩小 | 23 / entr / 288 | 0 ms | 700 |
| `slide021_exit_zoom_out_bottom.xml` | 21 | exit_zoom_out_bottom | 缩放 | Zoom | 放大到屏幕底部 | 23 / exit / 20 | 0 ms | 1 / 700 |
| `slide022_exit_zoom_in.xml` | 22 | exit_zoom_in | 缩放 | Zoom | 内 | 23 / exit / 16 | 0 ms | 1 / 700 |
| `slide023_exit_zoom_in_slightly.xml` | 23 | exit_zoom_in_slightly | 缩放 | Zoom | 轻微放大 | 23 / exit / 272 | 0 ms | 1 / 700 |
| `slide024_exit_zoom_out.xml` | 24 | exit_zoom_out | 缩放 | Zoom | 外 | 23 / exit / 32 | 0 ms | 1 / 700 |
| `slide025_exit_zoom_out_center.xml` | 25 | exit_zoom_out_center | 缩放 | Zoom | 缩小到屏幕中心 | 23 / exit / 544 | 0 ms | 1 / 700 |
| `slide026_exit_zoom_out_slightly.xml` | 26 | exit_zoom_out_slightly | 缩放 | Zoom | 轻微缩小 | 23 / exit / 288 | 0 ms | 1 / 700 |
| `slide027_entrance_blinds_horizontal.xml` | 27 | entrance_blinds_horizontal | 百叶窗：水平 | Blinds (Horizontal) | 水平 | 3 / entr / 10 | 0 ms | 1 / 700 |
| `slide028_entrance_blinds_vertical.xml` | 28 | entrance_blinds_vertical | 百叶窗：垂直 | Blinds (Vertical) | 垂直 | 3 / entr / 5 | 0 ms | 1 / 700 |
| `slide029_entrance_random_bars_horizontal.xml` | 29 | entrance_random_bars_horizontal | 随机线条：水平 | Random Bars (Horizontal) | 水平 | 14 / entr / 10 | 0 ms | 1 / 700 |
| `slide030_entrance_random_bars_vertical.xml` | 30 | entrance_random_bars_vertical | 随机线条：垂直 | Random Bars (Vertical) | 垂直 | 14 / entr / 5 | 0 ms | 1 / 700 |
| `slide031_entrance_split_horizontal_in.xml` | 31 | entrance_split_horizontal_in | 劈裂 | Split | 左右向中央收缩 | 16 / entr / 21 | 0 ms | 1 / 700 |
| `slide032_entrance_split_horizontal_out.xml` | 32 | entrance_split_horizontal_out | 劈裂 | Split | 中央向左右展开 | 16 / entr / 37 | 0 ms | 1 / 700 |
| `slide033_entrance_split_vertical_out.xml` | 33 | entrance_split_vertical_out | 劈裂 | Split | 中央向上下展开 | 16 / entr / 42 | 0 ms | 1 / 700 |
| `slide034_entrance_split_vertical_in.xml` | 34 | entrance_split_vertical_in | 劈裂 | Split | 上下向中央收缩 | 16 / entr / 26 | 0 ms | 1 / 700 |
| `slide035_entrance_box_in.xml` | 35 | entrance_box_in | 盒状 | Box | 内 | 4 / entr / 16 | 0 ms | 1 / 700 |
| `slide036_entrance_box_out.xml` | 36 | entrance_box_out | 盒状 | Box | 外 | 4 / entr / 32 | 0 ms | 1 / 700 |
| `slide037_entrance_checkerboard_across.xml` | 37 | entrance_checkerboard_across | 棋盘 | Checkerboard | 跨越 | 5 / entr / 10 | 0 ms | 1 / 700 |
| `slide038_entrance_checkerboard_down.xml` | 38 | entrance_checkerboard_down | 棋盘 | Checkerboard | 下 | 5 / entr / 5 | 0 ms | 1 / 700 |
| `slide039_entrance_dissolve.xml` | 39 | entrance_dissolve | 向内溶解 | Dissolve | 无 | 9 / entr / 0 | 0 ms | 1 / 700 |
| `slide040_entrance_wheel_1.xml` | 40 | entrance_wheel_1 | 轮子 | Wheel | 1轮 | 21 / entr / 1 | 0 ms | 1 / 700 |
| `slide041_entrance_wheel_2.xml` | 41 | entrance_wheel_2 | 轮子 | Wheel | 2轮 | 21 / entr / 2 | 0 ms | 1 / 700 |
| `slide042_entrance_wheel_3.xml` | 42 | entrance_wheel_3 | 轮子 | Wheel | 3轮 | 21 / entr / 3 | 0 ms | 1 / 700 |
| `slide043_entrance_wheel_4.xml` | 43 | entrance_wheel_4 | 轮子 | Wheel | 4轮 | 21 / entr / 4 | 0 ms | 1 / 700 |
| `slide044_entrance_wheel_8.xml` | 44 | entrance_wheel_8 | 轮子 | Wheel | 8轮 | 21 / entr / 8 | 0 ms | 1 / 700 |
| `slide045_exit_wheel_1.xml` | 45 | exit_wheel_1 | 轮子 | Wheel | 1轮 | 21 / exit / 1 | 0 ms | 1 / 700 |
| `slide046_exit_wheel_2.xml` | 46 | exit_wheel_2 | 轮子 | Wheel | 2轮 | 21 / exit / 2 | 0 ms | 1 / 700 |
| `slide047_exit_wheel_3.xml` | 47 | exit_wheel_3 | 轮子 | Wheel | 3轮 | 21 / exit / 3 | 0 ms | 1 / 700 |
| `slide048_exit_wheel_4.xml` | 48 | exit_wheel_4 | 轮子 | Wheel | 4轮 | 21 / exit / 4 | 0 ms | 1 / 700 |
| `slide049_exit_wheel_8.xml` | 49 | exit_wheel_8 | 轮子 | Wheel | 8轮 | 21 / exit / 8 | 0 ms | 1 / 700 |
| `slide050_exit_fly_bottom.xml` | 50 | exit_fly_bottom | 飞出 | Fly Out | 到底部 | 2 / exit / 4 | 0 ms | 1 / 700 |
| `slide051_exit_fly_left.xml` | 51 | exit_fly_left | 飞出 | Fly Out | 到左侧 | 2 / exit / 8 | 0 ms | 1 / 700 |
| `slide052_exit_fly_right.xml` | 52 | exit_fly_right | 飞出 | Fly Out | 到右侧 | 2 / exit / 2 | 0 ms | 1 / 700 |
| `slide053_exit_fly_top.xml` | 53 | exit_fly_top | 飞出 | Fly Out | 到顶部 | 2 / exit / 1 | 0 ms | 1 / 700 |
| `slide054_exit_fly_down_left.xml` | 54 | exit_fly_down_left | 飞出 | Fly Out | 到左下部 | 2 / exit / 12 | 0 ms | 1 / 700 |
| `slide055_exit_fly_down_right.xml` | 55 | exit_fly_down_right | 飞出 | Fly Out | 到右下部 | 2 / exit / 6 | 0 ms | 1 / 700 |
| `slide056_exit_fly_up_left.xml` | 56 | exit_fly_up_left | 飞出 | Fly Out | 到左上部 | 2 / exit / 9 | 0 ms | 1 / 700 |
| `slide057_exit_fly_up_right.xml` | 57 | exit_fly_up_right | 飞出 | Fly Out | 到右上部 | 2 / exit / 3 | 0 ms | 1 / 700 |
| `slide058_exit_wipe_bottom.xml` | 58 | exit_wipe_bottom | 擦除 | Wipe (Exit) | 自底部 | 22 / exit / 4 | 0 ms | 1 / 500 |
| `slide059_exit_wipe_left.xml` | 59 | exit_wipe_left | 擦除 | Wipe (Exit) | 自左侧 | 22 / exit / 8 | 0 ms | 1 / 500 |
| `slide060_exit_wipe_right.xml` | 60 | exit_wipe_right | 擦除 | Wipe (Exit) | 自右侧 | 22 / exit / 2 | 0 ms | 1 / 500 |
| `slide061_exit_wipe_top.xml` | 61 | exit_wipe_top | 擦除 | Wipe (Exit) | 自顶部 | 22 / exit / 1 | 0 ms | 1 / 500 |
| `slide062_exit_fade.xml` | 62 | exit_fade | 淡出 | Fade out | 无 | 10 / exit / 0 | 0 ms | 1 / 500 |
| `slide063_path_right.xml` | 63 | path_right | 按轨迹移动：直线 | Motion Path: Line | 无 | 63 / path / 0 | 0 ms | 700 |
| `slide064_emphasis_grow_shrink_grow_vertical.xml` | 64 | emphasis_grow_shrink_grow_vertical | 放大缩小 | Grow/Shrink | 较大垂直 | 6 / emph / 0 | 0 ms | 700 |
| `slide065_emphasis_grow_shrink_grow_vertical.xml` | 65 | emphasis_grow_shrink_grow_vertical | 放大缩小 | Grow/Shrink | 较大垂直 | 6 / emph / 0 | 0 ms | 700 |
| `slide066_emphasis_grow_shrink_grow_both.xml` | 66 | emphasis_grow_shrink_grow_both | 放大缩小 | Grow/Shrink | 较大两者 | 6 / emph / 0 | 0 ms | 700 |
| `slide067_emphasis_grow_shrink_grow_horizontal.xml` | 67 | emphasis_grow_shrink_grow_horizontal | 放大缩小 | Grow/Shrink | 较大水平 | 6 / emph / 0 | 0 ms | 700 |
| `slide068_emphasis_grow_shrink_shrink_vertical.xml` | 68 | emphasis_grow_shrink_shrink_vertical | 放大缩小 | Grow/Shrink | 较小垂直 | 6 / emph / 0 | 0 ms | 700 |
| `slide069_emphasis_grow_shrink_shrink_both.xml` | 69 | emphasis_grow_shrink_shrink_both | 放大缩小 | Grow/Shrink | 较小两者 | 6 / emph / 0 | 0 ms | 700 |
| `slide070_emphasis_grow_shrink_shrink_horizontal.xml` | 70 | emphasis_grow_shrink_shrink_horizontal | 放大缩小 | Grow/Shrink | 较小水平 | 6 / emph / 0 | 0 ms | 700 |
| `slide071_emphasis_grow_shrink_tiny_vertical.xml` | 71 | emphasis_grow_shrink_tiny_vertical | 放大缩小 | Grow/Shrink | 微小垂直 | 6 / emph / 0 | 0 ms | 700 |
| `slide072_emphasis_grow_shrink_tiny_both.xml` | 72 | emphasis_grow_shrink_tiny_both | 放大缩小 | Grow/Shrink | 微小两者 | 6 / emph / 0 | 0 ms | 700 |
| `slide073_emphasis_grow_shrink_tiny_horizontal.xml` | 73 | emphasis_grow_shrink_tiny_horizontal | 放大缩小 | Grow/Shrink | 微小水平 | 6 / emph / 0 | 0 ms | 700 |
| `slide074_emphasis_grow_shrink_huge_vertical.xml` | 74 | emphasis_grow_shrink_huge_vertical | 放大缩小 | Grow/Shrink | 巨大垂直 | 6 / emph / 0 | 0 ms | 700 |
| `slide075_emphasis_grow_shrink_huge_both.xml` | 75 | emphasis_grow_shrink_huge_both | 放大缩小 | Grow/Shrink | 巨大两者 | 6 / emph / 0 | 0 ms | 700 |
| `slide076_emphasis_grow_shrink_huge_horizontal.xml` | 76 | emphasis_grow_shrink_huge_horizontal | 放大缩小 | Grow/Shrink | 巨大水平 | 6 / emph / 0 | 0 ms | 700 |
| `slide077_emphasis_teeter.xml` | 77 | emphasis_teeter | 跷跷板 | Teeter | 无 | 32 / emph / 0 | 0 ms | 70 / 140 |
| `slide078_emphasis_blink.xml` | 78 | emphasis_blink | 闪烁 | Blink | 无 | 35 / emph / 0 | 0 ms | 1000 |
| `slide079_entrance_bounce.xml` | 79 | entrance_bounce | 弹跳 | Bounce | 无 | 26 / entr / 0 | 0 ms | 1 / 26 / 164 / 166 / 332 / 580 / 664 / 1822 |
| `slide080_entrance_stretch_across.xml` | 80 | entrance_stretch_across | 伸展 | Stretch | 跨越 | 17 / entr / 10 | 0 ms | 1 / 700 |
| `slide081_entrance_stretch_bottom.xml` | 81 | entrance_stretch_bottom | 伸展 | Stretch | 自底部 | 17 / entr / 4 | 0 ms | 700 |
| `slide082_entrance_stretch_left.xml` | 82 | entrance_stretch_left | 伸展 | Stretch | 自左侧 | 17 / entr / 8 | 0 ms | 700 |
| `slide083_entrance_stretch_right.xml` | 83 | entrance_stretch_right | 伸展 | Stretch | 自右侧 | 17 / entr / 2 | 0 ms | 700 |
| `slide084_entrance_stretch_top.xml` | 84 | entrance_stretch_top | 伸展 | Stretch | 自顶部 | 17 / entr / 1 | 0 ms | 700 |
| `slide085_entrance_peek_in_bottom.xml` | 85 | entrance_peek_in_bottom | 切入 | Peek | 自底部 | 12 / entr / 4 | 0 ms | 1 / 700 |
| `slide086_entrance_peek_in_right.xml` | 86 | entrance_peek_in_right | 切入 | Peek | 自右侧 | 12 / entr / 2 | 0 ms | 1 / 700 |
| `slide087_entrance_peek_in_left.xml` | 87 | entrance_peek_in_left | 切入（自左侧） | Peek | 自左侧 | 12 / entr / 8 | 0 ms | 1 / 700 |
| `slide088_entrance_peek_in_top.xml` | 88 | entrance_peek_in_top | 切入 | Peek | 自顶部 | 12 / entr / 1 | 0 ms | 1 / 700 |
| `slide089_entrance_strips_down_left.xml` | 89 | entrance_strips_down_left | 阶梯 | Strips | 左下 | 18 / entr / 12 | 0 ms | 1 / 700 |
| `slide090_entrance_strips_down_right.xml` | 90 | entrance_strips_down_right | 阶梯 | Strips | 右下 | 18 / entr / 6 | 0 ms | 1 / 700 |
| `slide091_entrance_strips_up_left.xml` | 91 | entrance_strips_up_left | 阶梯 | Strips | 左上 | 18 / entr / 9 | 0 ms | 1 / 700 |
| `slide092_entrance_strips_up_right.xml` | 92 | entrance_strips_up_right | 阶梯 | Strips | 右上 | 18 / entr / 3 | 0 ms | 1 / 700 |
| `slide093_entrance_spinner.xml` | 93 | entrance_spinner | 回旋 | Spinner | 无 | 49 / entr / 0 | 0 ms | 1 / 500 |
| `slide094_entrance_spin_full_cw.xml` | 94 | entrance_spin_full_cw | 陀螺旋 | Spin | 完全旋转 顺时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide095_entrance_spin_full_ccw.xml` | 95 | entrance_spin_full_ccw | 陀螺旋 | Spin | 完全旋转 逆时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide096_entrance_spin_quarter_cw.xml` | 96 | entrance_spin_quarter_cw | 陀螺旋 | Spin | 四分之一旋转 顺时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide097_entrance_spin_quarter_ccw.xml` | 97 | entrance_spin_quarter_ccw | 陀螺旋 | Spin | 四分之一旋转 逆时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide098_entrance_spin_half_cw.xml` | 98 | entrance_spin_half_cw | 陀螺旋 | Spin | 半旋转旋转 顺时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide099_entrance_spin_half_ccw.xml` | 99 | entrance_spin_half_ccw | 陀螺旋 | Spin | 半旋转 逆时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide100_entrance_spin_two_turns_cw.xml` | 100 | entrance_spin_two_turns_cw | 陀螺旋 | Spin | 旋转两周 顺时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide101_entrance_spin_two_turns_ccw.xml` | 101 | entrance_spin_two_turns_ccw | 陀螺旋 | Spin | 旋转两周 逆时针 | 8 / emph / 0 | 0 ms | 2000 |
| `slide102_entrance_ascend.xml` | 102 | entrance_ascend | 上升 | Ascend | 无 | 42 / entr / 0 | 0 ms | 1 / 1000 |
| `slide103_entrance_descend.xml` | 103 | entrance_descend | 下降 | Descend | 无 | 47 / entr / 0 | 0 ms | 1 / 1000 |
| `slide104_entrance_fadedswivel.xml` | 104 | entrance_fadedswivel | 渐变式回旋 | FadedSwivel | 无 | 45 / entr / 0 | 0 ms | 1 / 2000 |

> 完整说明见 ../WPS与Office动画映射说明.md；可筛选总表见 ../WPS与Office动画参数总表.xlsx。
