# 103 键 ↔ 104 实例 对照表

> 生成物，勿手改：`node scripts/compare-wps-corpus.cjs` 依据语料与规格文档重建。

## 统计

| 项 | 值 |
|---|---|
| 实例页数 | 104 |
| 唯一动画键 | 103（第 64/65 页共用 `emphasis_grow_shrink_grow_vertical`） |
| 唯一 preset 三元组 | 85 |
| 唯一模板体（占位符化后） | 103 |
| 按 presetClass | entr 56 / emph 23 / exit 24 / path 1 |
| 生成器模板数 | 103（MANIFEST.json，与语料一一对应） |
| 规格文档行数 | 104 |

## 逐条

| 页码 | 动画键 | 三元组 | 时长 | 延时 | 行为节点 | XML |
|---|---|---|---|---|---|---|
| 1 | `entrance_appear` | `entr:1:0` | 不支持(瞬时显现) | 支持(当前 0) | set | `slide001_entrance_appear.xml` |
| 2 | `entrance_fade` | `entr:10:0` | 支持(1/500 ms) | 支持(当前 0) | set + animEffect | `slide002_entrance_fade.xml` |
| 3 | `entrance_fly_bottom` | `entr:2:4` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide003_entrance_fly_bottom.xml` |
| 4 | `entrance_fly_left` | `entr:2:8` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide004_entrance_fly_left.xml` |
| 5 | `entrance_fly_right` | `entr:2:2` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide005_entrance_fly_right.xml` |
| 6 | `entrance_fly_top` | `entr:2:1` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide006_entrance_fly_top.xml` |
| 7 | `entrance_fly_down_left` | `entr:2:12` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide007_entrance_fly_down_left.xml` |
| 8 | `entrance_fly_down_right` | `entr:2:6` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide008_entrance_fly_down_right.xml` |
| 9 | `entrance_fly_up_left` | `entr:2:9` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide009_entrance_fly_up_left.xml` |
| 10 | `entrance_fly_up_right` | `entr:2:3` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide010_entrance_fly_up_right.xml` |
| 11 | `entrance_wipe_bottom` | `entr:22:4` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide011_entrance_wipe_bottom.xml` |
| 12 | `entrance_wipe_left` | `entr:22:8` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide012_entrance_wipe_left.xml` |
| 13 | `entrance_wipe_right` | `entr:22:2` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide013_entrance_wipe_right.xml` |
| 14 | `entrance_wipe_top` | `entr:22:1` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide014_entrance_wipe_top.xml` |
| 15 | `entrance_zoom_in` | `entr:23:16` | 支持(700 ms) | 支持(当前 0) | set + anim + anim | `slide015_entrance_zoom_in.xml` |
| 16 | `entrance_zoom_in_center` | `entr:23:528` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide016_entrance_zoom_in_center.xml` |
| 17 | `entrance_zoom_in_slightly` | `entr:23:272` | 支持(700 ms) | 支持(当前 0) | set + anim + anim | `slide017_entrance_zoom_in_slightly.xml` |
| 18 | `entrance_zoom_out` | `entr:23:32` | 支持(700 ms) | 支持(当前 0) | set + anim + anim | `slide018_entrance_zoom_out.xml` |
| 19 | `entrance_zoom_out_bottom` | `entr:23:36` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide019_entrance_zoom_out_bottom.xml` |
| 20 | `entrance_zoom_out_slightly` | `entr:23:288` | 支持(700 ms) | 支持(当前 0) | set + anim + anim | `slide020_entrance_zoom_out_slightly.xml` |
| 21 | `exit_zoom_out_bottom` | `exit:23:20` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + anim + set | `slide021_exit_zoom_out_bottom.xml` |
| 22 | `exit_zoom_in` | `exit:23:16` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide022_exit_zoom_in.xml` |
| 23 | `exit_zoom_in_slightly` | `exit:23:272` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide023_exit_zoom_in_slightly.xml` |
| 24 | `exit_zoom_out` | `exit:23:32` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide024_exit_zoom_out.xml` |
| 25 | `exit_zoom_out_center` | `exit:23:544` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + anim + anim + set | `slide025_exit_zoom_out_center.xml` |
| 26 | `exit_zoom_out_slightly` | `exit:23:288` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide026_exit_zoom_out_slightly.xml` |
| 27 | `entrance_blinds_horizontal` | `entr:3:10` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide027_entrance_blinds_horizontal.xml` |
| 28 | `entrance_blinds_vertical` | `entr:3:5` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide028_entrance_blinds_vertical.xml` |
| 29 | `entrance_random_bars_horizontal` | `entr:14:10` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide029_entrance_random_bars_horizontal.xml` |
| 30 | `entrance_random_bars_vertical` | `entr:14:5` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide030_entrance_random_bars_vertical.xml` |
| 31 | `entrance_split_horizontal_in` | `entr:16:21` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide031_entrance_split_horizontal_in.xml` |
| 32 | `entrance_split_horizontal_out` | `entr:16:37` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide032_entrance_split_horizontal_out.xml` |
| 33 | `entrance_split_vertical_out` | `entr:16:42` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide033_entrance_split_vertical_out.xml` |
| 34 | `entrance_split_vertical_in` | `entr:16:26` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide034_entrance_split_vertical_in.xml` |
| 35 | `entrance_box_in` | `entr:4:16` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide035_entrance_box_in.xml` |
| 36 | `entrance_box_out` | `entr:4:32` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide036_entrance_box_out.xml` |
| 37 | `entrance_checkerboard_across` | `entr:5:10` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide037_entrance_checkerboard_across.xml` |
| 38 | `entrance_checkerboard_down` | `entr:5:5` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide038_entrance_checkerboard_down.xml` |
| 39 | `entrance_dissolve` | `entr:9:0` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide039_entrance_dissolve.xml` |
| 40 | `entrance_wheel_1` | `entr:21:1` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide040_entrance_wheel_1.xml` |
| 41 | `entrance_wheel_2` | `entr:21:2` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide041_entrance_wheel_2.xml` |
| 42 | `entrance_wheel_3` | `entr:21:3` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide042_entrance_wheel_3.xml` |
| 43 | `entrance_wheel_4` | `entr:21:4` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide043_entrance_wheel_4.xml` |
| 44 | `entrance_wheel_8` | `entr:21:8` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide044_entrance_wheel_8.xml` |
| 45 | `exit_wheel_1` | `exit:21:1` | 支持(1/700 ms) | 支持(当前 0) | animEffect + set | `slide045_exit_wheel_1.xml` |
| 46 | `exit_wheel_2` | `exit:21:2` | 支持(1/700 ms) | 支持(当前 0) | animEffect + set | `slide046_exit_wheel_2.xml` |
| 47 | `exit_wheel_3` | `exit:21:3` | 支持(1/700 ms) | 支持(当前 0) | animEffect + set | `slide047_exit_wheel_3.xml` |
| 48 | `exit_wheel_4` | `exit:21:4` | 支持(1/700 ms) | 支持(当前 0) | animEffect + set | `slide048_exit_wheel_4.xml` |
| 49 | `exit_wheel_8` | `exit:21:8` | 支持(1/700 ms) | 支持(当前 0) | animEffect + set | `slide049_exit_wheel_8.xml` |
| 50 | `exit_fly_bottom` | `exit:2:4` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide050_exit_fly_bottom.xml` |
| 51 | `exit_fly_left` | `exit:2:8` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide051_exit_fly_left.xml` |
| 52 | `exit_fly_right` | `exit:2:2` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide052_exit_fly_right.xml` |
| 53 | `exit_fly_top` | `exit:2:1` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide053_exit_fly_top.xml` |
| 54 | `exit_fly_down_left` | `exit:2:12` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide054_exit_fly_down_left.xml` |
| 55 | `exit_fly_down_right` | `exit:2:6` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide055_exit_fly_down_right.xml` |
| 56 | `exit_fly_up_left` | `exit:2:9` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide056_exit_fly_up_left.xml` |
| 57 | `exit_fly_up_right` | `exit:2:3` | 支持(1/700 ms) | 支持(当前 0) | anim + anim + set | `slide057_exit_fly_up_right.xml` |
| 58 | `exit_wipe_bottom` | `exit:22:4` | 支持(1/500 ms) | 支持(当前 0) | animEffect + set | `slide058_exit_wipe_bottom.xml` |
| 59 | `exit_wipe_left` | `exit:22:8` | 支持(1/500 ms) | 支持(当前 0) | animEffect + set | `slide059_exit_wipe_left.xml` |
| 60 | `exit_wipe_right` | `exit:22:2` | 支持(1/500 ms) | 支持(当前 0) | animEffect + set | `slide060_exit_wipe_right.xml` |
| 61 | `exit_wipe_top` | `exit:22:1` | 支持(1/500 ms) | 支持(当前 0) | animEffect + set | `slide061_exit_wipe_top.xml` |
| 62 | `exit_fade` | `exit:10:0` | 支持(1/500 ms) | 支持(当前 0) | animEffect + set | `slide062_exit_fade.xml` |
| 63 | `path_right` | `path:63:0` | 支持(700 ms) | 支持(当前 0) | animMotion | `slide063_path_right.xml` |
| 64 | `emphasis_grow_shrink_grow_vertical` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide064_emphasis_grow_shrink_grow_vertical.xml` |
| 65 | `emphasis_grow_shrink_grow_vertical` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide065_emphasis_grow_shrink_grow_vertical.xml` |
| 66 | `emphasis_grow_shrink_grow_both` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide066_emphasis_grow_shrink_grow_both.xml` |
| 67 | `emphasis_grow_shrink_grow_horizontal` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide067_emphasis_grow_shrink_grow_horizontal.xml` |
| 68 | `emphasis_grow_shrink_shrink_vertical` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide068_emphasis_grow_shrink_shrink_vertical.xml` |
| 69 | `emphasis_grow_shrink_shrink_both` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide069_emphasis_grow_shrink_shrink_both.xml` |
| 70 | `emphasis_grow_shrink_shrink_horizontal` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide070_emphasis_grow_shrink_shrink_horizontal.xml` |
| 71 | `emphasis_grow_shrink_tiny_vertical` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide071_emphasis_grow_shrink_tiny_vertical.xml` |
| 72 | `emphasis_grow_shrink_tiny_both` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide072_emphasis_grow_shrink_tiny_both.xml` |
| 73 | `emphasis_grow_shrink_tiny_horizontal` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide073_emphasis_grow_shrink_tiny_horizontal.xml` |
| 74 | `emphasis_grow_shrink_huge_vertical` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide074_emphasis_grow_shrink_huge_vertical.xml` |
| 75 | `emphasis_grow_shrink_huge_both` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide075_emphasis_grow_shrink_huge_both.xml` |
| 76 | `emphasis_grow_shrink_huge_horizontal` | `emph:6:0` | 支持(700 ms) | 支持(当前 0) | animScale | `slide076_emphasis_grow_shrink_huge_horizontal.xml` |
| 77 | `emphasis_teeter` | `emph:32:0` | 支持(70/140 ms) | 支持(当前 0) | animRot + animRot + animRot + animRot + animRot | `slide077_emphasis_teeter.xml` |
| 78 | `emphasis_blink` | `emph:35:0` | 支持(1000 ms) | 支持(当前 0) | anim | `slide078_emphasis_blink.xml` |
| 79 | `entrance_bounce` | `entr:26:0` | 支持(1/26/164/166/332/580/664/1822 ms) | 支持(当前 0) | set + animEffect + anim + anim + anim + anim + anim + animScale + animScale + animScale + animScale + animScale + animScale + animScale + animScale | `slide079_entrance_bounce.xml` |
| 80 | `entrance_stretch_across` | `entr:17:10` | 支持(1/700 ms) | 支持(当前 0) | set + anim + anim | `slide080_entrance_stretch_across.xml` |
| 81 | `entrance_stretch_bottom` | `entr:17:4` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide081_entrance_stretch_bottom.xml` |
| 82 | `entrance_stretch_left` | `entr:17:8` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide082_entrance_stretch_left.xml` |
| 83 | `entrance_stretch_right` | `entr:17:2` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide083_entrance_stretch_right.xml` |
| 84 | `entrance_stretch_top` | `entr:17:1` | 支持(700 ms) | 支持(当前 0) | set + anim + anim + anim + anim | `slide084_entrance_stretch_top.xml` |
| 85 | `entrance_peek_in_bottom` | `entr:12:4` | 支持(1/700 ms) | 支持(当前 0) | set + anim + animEffect | `slide085_entrance_peek_in_bottom.xml` |
| 86 | `entrance_peek_in_right` | `entr:12:2` | 支持(1/700 ms) | 支持(当前 0) | set + anim + animEffect | `slide086_entrance_peek_in_right.xml` |
| 87 | `entrance_peek_in_left` | `entr:12:8` | 支持(1/700 ms) | 支持(当前 0) | set + anim + animEffect | `slide087_entrance_peek_in_left.xml` |
| 88 | `entrance_peek_in_top` | `entr:12:1` | 支持(1/700 ms) | 支持(当前 0) | set + anim + animEffect | `slide088_entrance_peek_in_top.xml` |
| 89 | `entrance_strips_down_left` | `entr:18:12` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide089_entrance_strips_down_left.xml` |
| 90 | `entrance_strips_down_right` | `entr:18:6` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide090_entrance_strips_down_right.xml` |
| 91 | `entrance_strips_up_left` | `entr:18:9` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide091_entrance_strips_up_left.xml` |
| 92 | `entrance_strips_up_right` | `entr:18:3` | 支持(1/700 ms) | 支持(当前 0) | set + animEffect | `slide092_entrance_strips_up_right.xml` |
| 93 | `entrance_spinner` | `entr:49:0` | 支持(1/500 ms) | 支持(当前 0) | set + anim + anim + anim + animEffect | `slide093_entrance_spinner.xml` |
| 94 | `entrance_spin_full_cw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide094_entrance_spin_full_cw.xml` |
| 95 | `entrance_spin_full_ccw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide095_entrance_spin_full_ccw.xml` |
| 96 | `entrance_spin_quarter_cw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide096_entrance_spin_quarter_cw.xml` |
| 97 | `entrance_spin_quarter_ccw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide097_entrance_spin_quarter_ccw.xml` |
| 98 | `entrance_spin_half_cw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide098_entrance_spin_half_cw.xml` |
| 99 | `entrance_spin_half_ccw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide099_entrance_spin_half_ccw.xml` |
| 100 | `entrance_spin_two_turns_cw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide100_entrance_spin_two_turns_cw.xml` |
| 101 | `entrance_spin_two_turns_ccw` | `emph:8:0` | 支持(2000 ms) | 支持(当前 0) | animRot | `slide101_entrance_spin_two_turns_ccw.xml` |
| 102 | `entrance_ascend` | `entr:42:0` | 支持(1/1000 ms) | 支持(当前 0) | set + animEffect + anim + anim | `slide102_entrance_ascend.xml` |
| 103 | `entrance_descend` | `entr:47:0` | 支持(1/1000 ms) | 支持(当前 0) | set + animEffect + anim + anim | `slide103_entrance_descend.xml` |
| 104 | `entrance_fadedswivel` | `entr:45:0` | 支持(1/2000 ms) | 支持(当前 0) | set + animEffect + anim + anim | `slide104_entrance_fadedswivel.xml` |
