# The kit's pictures a ride holds from its first step

Made by `node pipeline/art/ui_kit.base_table.mjs` from the kit as built and the carried layouts; never edited by hand. MEASURED on the files; the times a screen stands in a ride are PICKS of the script (its `WHEN`, with their places). A picture costs its width times its height times 4 bytes while it is loaded; MB is 1,000,000 bytes, as in the picture ledger.

THE BASE OF THE KIT: 112 files, 80,528,540 B (80.5 MB): every picture of the pack whose hold is `run`, and the pictures with no hold.

| When it is first needed in a ride | Files | Bytes loaded | MB |
|---|---:|---:|---:|
| LIVE: the ride goes on under it | 43 | 13,459,972 | 13.5 |
| OPENS OUT OF PLAY: in one step, the ride standing still under it | 62 | 63,837,272 | 63.8 |
| FROM AN OPEN PAUSE only | 1 | 1,753,088 | 1.8 |
| THE RIDE'S END only | 0 | 0 | 0.0 |
| OUTSIDE A RIDE ALONE: no moment of a ride names it | 6 | 1,478,208 | 1.5 |

OF WHAT OPENS OUT OF PLAY, named by the chest's three alone (evolve_fuse_choice, evolution, fusion), which open only from a chest that already stands: 5 files, 8,304,676 B (8.3 MB).

## The widest draw

MEASURED by the game's own composer and its own rule of laying a picture (`pipeline/art/ui_kit.base_draws.mjs`), on every carried layout in every window of its family:

| Window | Why | Family | px a unit of the layout |
|---|---|---|---:|
| 1920 x 1080 | one of the four judged windows (config/showcase.json) | computer | 1 |
| 2048 x 1536 | one of the four judged windows (config/showcase.json) | ipad | 2 |
| 1179 x 2556 | one of the four judged windows (config/showcase.json) | upright_phone | 3 |
| 2556 x 1179 | one of the four judged windows (config/showcase.json) | sideways_phone | 3 |
| 1290 x 2796 | a capture for the stores, a real run (game-plan/STORES.md section 9) | upright_phone | 3.2824 |
| 2752 x 2064 | a capture for the stores, a real run (game-plan/STORES.md section 9) | ipad | 2.6875 |
| 3840 x 2160 | the film's wide window, the computer's doubled (the lead, Dec 5, 2026, 1:53 AM MT) | computer | 2 |

The widest draw of a file is its own width times the largest scale it is drawn at (px of the screen for one px of the file). A whole picture: its drawn size over its own. A frame or a plate, whose middle is stretched by design: the scale of its corners and caps. A floor, laid at its own scale and cropped: that scale, and how much of the file is ever shown. `stand-in`: the page draws a stand-in still, and the picture is laid in the stand-in's box. `role`: the page draws no picture for the role yet, and the picture is laid by the record's rule. The px a file has over its widest draw is its width less that: under 0, the file is drawn larger than it is cut.

CUT WIDER THAN ANY USE: 51 files, 45,386,052 B loaded (45.4 MB). REASONED from the measure, nothing cut: each at its widest draw would load 21,768,104 B, 23,617,948 B less (23.6 MB). Beside them, cut wider than any use in the four judged windows and drawn at their own size or larger in a window of the stores or of the film: 10 files.

DRAWN LARGER THAN CUT in some window: 55 files; in a judged window: 41. AT ITS OWN SIZE: 0. NOT DRAWN by the page: 6.

The largest free trims, by the bytes a cut to the widest draw would give back:

| File | px | Widest draw | px over | Bytes loaded | At its widest draw | Given back |
|---|---|---:|---:|---:|---:|---:|
| `kit/plate.row.webp` | 2040 x 478 | 730 | 1310 | 3,900,480 | 499,320 | 3,401,160 |
| `kit/card.frame.evolved.webp` | 2046 x 602 | 1297 | 749 | 4,926,768 | 1,981,816 | 2,944,952 |
| `kit/chest.front.open.png` | 1098 x 906 | 653 | 445 | 3,979,152 | 1,405,256 | 2,573,896 |
| `kit/card.frame.dark.png` | 1160 x 447 | 640 | 520 | 2,074,080 | 632,320 | 1,441,760 |
| `kit/stepper.plate.webp` | 2048 x 236 | 1140 | 908 | 1,933,312 | 601,920 | 1,331,392 |
| `kit/chest.front.closed.png` | 1098 x 685 | 860 | 238 | 3,008,520 | 1,847,280 | 1,161,240 |
| `kit/divider.webp` | 1393 x 211 | 391 | 1002 | 1,175,692 | 93,840 | 1,081,852 |
| `kit/card.frame.gold.png` | 1191 x 531 | 926 | 265 | 2,529,684 | 1,529,752 | 999,932 |
| `kit/bar.boss.notch.webp` | 192 x 1054 | 19 | 173 | 809,472 | 7,904 | 801,568 |
| `kit/section.strip.iron.webp` | 2048 x 214 | 1522 | 526 | 1,753,088 | 967,992 | 785,096 |
| `kit/slot.hud.final.png` | 440 x 440 | 144 | 296 | 774,400 | 82,944 | 691,456 |
| `kit/key.wide.webp` | 924 x 211 | 447 | 477 | 779,856 | 182,376 | 597,480 |
| `kit/button.disabled.run970.webp` | 2048 x 214 | 1723 | 325 | 1,753,088 | 1,240,560 | 512,528 |
| `kit/divider.arm.png` | 961 x 155 | 367 | 594 | 595,820 | 88,080 | 507,740 |
| `kit/panel.frame.webp` | 1439 x 917 | 1370 | 69 | 5,278,252 | 4,784,040 | 494,212 |
| `kit/slot.webp` | 414 x 414 | 227 | 187 | 685,584 | 206,116 | 479,468 |
| `kit/frame.ready.webp` | 352 x 346 | 168 | 184 | 487,168 | 111,552 | 375,616 |
| `kit/key.square.webp` | 304 x 298 | 102 | 202 | 362,368 | 40,800 | 321,568 |
| `kit/cap.round.webp` | 297 x 304 | 100 | 197 | 361,152 | 40,800 | 320,352 |
| `kit/cap.bumper.webp` | 436 x 206 | 164 | 272 | 359,264 | 51,168 | 308,096 |

## Drawn larger than cut

The 55 files by the share each is drawn over its cut, the largest first (the lead's ask of Dec 5, 2026, 2:12 AM MT). MEASURED. The kept original is the file the kit's picture is made from (the register's `from`): it holds the px of the widest draw where it is as wide and as high as that draw; an original of the file's own size, or one the file is cut narrower from, holds no px more. REASONED, nothing made: every one cut at its widest draw would load 60,315,788 B more than now; each of the 41 that a judged window draws larger, cut at its widest draw in a judged window, 34,884,780 B more.

| File | px | Drawn at, times its cut (window; layout) | In a judged window, times its cut (window) | The kept original | Its px | Holds the px of the widest draw |
|---|---|---|---|---|---|---|
| `kit/bar.groove.track.png` | 515 x 30 | 4.30 (3840 x 2160; codex_achievements/list_save_a_computer_t150) | 2.43 (2048 x 1536) | `original/redraw/bar.groove.track.track.png` | 515 x 30 | no |
| `kit/bar.groove.track.well.png` | 515 x 30 | 4.30 (3840 x 2160; codex_achievements/list_save_a_computer_t150) | 2.43 (2048 x 1536) | `original/redraw/bar.groove.track.track.png` | 515 x 30 | no |
| `kit/strip.parchment.png` | 771 x 93 | 3.07 (1290 x 2796; evolution/evolution_m4_upright_phone_t150) | 2.81 (1179 x 2556) | `original/redraw/strip.parchment.strip.png` | 771 x 93 | no |
| `kit/icon.coin.png` | 58 x 42 | 2.90 (3840 x 2160; abandon_confirm/abandon_and_ride_computer_t150) | 2.18 (1179 x 2556) | `original/redraw/icon.coin_stack.png` | 58 x 42 | no |
| `kit/plate.note.png` | 1066 x 150 | 2.88 (1290 x 2796; import_save/focus_cancel_upright_phone_t150) | 2.63 (1179 x 2556) | `original/redraw/plate.note.plate.png` | 1066 x 150 | no |
| `kit/icon.hits_taken.png` | 33 x 36 | 2.81 (3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 2.04 (2556 x 1179) | `original/redraw/icon.stat.hits_taken.png` | 33 x 36 | no |
| `kit/box.block.webp` | 2048 x 229 | 2.61 (3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 1.97 (1179 x 2556) | `original/plate.stat.plate.webp` | 2078 x 229 | no |
| `kit/pill.dark.plain.png` | 381 x 72 | 2.54 (3840 x 2160; evolution/evolution_m4_computer) | 1.42 (2556 x 1179) | `original/redraw/pill.dark.plain.png` | 381 x 72 | no |
| `kit/bar.escape.track.png` | 698 x 44 | 2.44 (2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 1.82 (2048 x 1536) | `original/redraw/bar.escape.track.track.png` | 698 x 44 | no |
| `kit/icon.warning.png` | 99 x 86 | 2.18 (3840 x 2160; resume_panel/boss_note_computer_t150) | 1.76 (2556 x 1179) | `original/redraw/icon.warning.png` | 99 x 86 | no |
| `kit/bar.boss.dread.floor.png` | 1909 x 38 | 2.00 (3840 x 2160; boss_bar/bar_dread_computer) | 1.26 (2048 x 1536) | `original/drafts/Rouge lite Game - Round 7 Kit Bar Boss Dread Floor Cut From The Track Floor - 1909x38.png` | 1909 x 38 | no |
| `kit/pill.pale.png` | 206 x 54 | 2.00 (3840 x 2160; banish_confirm/banish_carried_computer_t150) | 1.67 (2556 x 1179) | `original/redraw/pill.pale.pill.png` | 206 x 54 | no |
| `kit/pill.dark.png` | 302 x 90 | 1.96 (3840 x 2160; buy_confirm/focus_trap_computer) | 1.10 (2556 x 1179) | `original/redraw/pill.dark.pill.png` | 302 x 90 | no |
| `kit/pill.dark.plain.h160.png` | 847 x 160 | 1.94 (1290 x 2796; fusion/fusion_m4_upright_phone_t125) | 1.77 (1179 x 2556) | `original/redraw/pill.dark.plain_h160.png` | 847 x 160 | no |
| `kit/well.art.png` | 564 x 540 | 1.83 (3840 x 2160; codex_bestiary/land_filter_selected_computer_t125) | 1.65 (2556 x 1179) | `original/redraw/well.art.normal.png` | 564 x 540 | no |
| `kit/plate.level.png` | 407 x 58 | 1.79 (3840 x 2160; banish_confirm/banish_carried_computer) | 1.24 (2048 x 1536) | `original/redraw/plate.level.plate.png` | 407 x 58 | no |
| `kit/bar.escape.track.well.png` | 698 x 44 | 1.73 (3840 x 2160; boss_bar/bar_runner_paused_computer) | 1.09 (2048 x 1536) | `original/redraw/bar.escape.track.track.png` | 698 x 44 | no |
| `kit/card.frame.default.png` | 1075 x 374 | 1.71 (3840 x 2160; banish_confirm/banish_carried_computer) | 1.28 (2556 x 1179) | `original/redraw/card.frame.default.frame.png` | 1075 x 374 | no |
| `kit/icon.reroll.png` | 69 x 65 | 1.65 (2752 x 2064; chest/chest_summary_one_ipad) | 1.29 (1179 x 2556) | `original/redraw/icon.reroll.png` | 69 x 65 | no |
| `kit/floor.parchment.webp` | 1530 x 969 | 1.65 (1290 x 2796; chest/chest_overflow_upright_phone) | 1.51 (2556 x 1179) | `original/floor.parchment.floor.webp` | 1530 x 969 | no |
| `kit/floor.iron.webp` | 1536 x 1024 | 1.64 (1290 x 2796; abandon_confirm/abandon_and_ride_upright_phone) | 1.50 (2556 x 1179) | `original/floor.iron.floor.webp` | 1536 x 1024 | no |
| `kit/icon.gate.png` | 66 x 66 | 1.63 (2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 1.21 (2048 x 1536) | `original/redraw/icon.portcullis.png` | 66 x 66 | no |
| `kit/banner.danger.png` | 715 x 153 | 1.62 (3840 x 2160; boss_warning/warning_boss_computer) | 1.04 (2556 x 1179) | `original/redraw/banner.danger.plate.png` | 715 x 153 | no |
| `kit/button.disabled.png` | 2048 x 210 | 1.54 (3840 x 2160; title/first_ride_other_tab_not_approved_computer) | 1.23 (1179 x 2556) | `original/redraw/button.disabled.plate.png` | 2083 x 210 | no |
| `kit/icon.horseshoe.png` | 49 x 51 | 1.53 (3840 x 2160; banish_confirm/banish_carried_computer_t150) | 1.06 (2556 x 1179) | `original/redraw/icon.horseshoe.png` | 49 x 51 | no |
| `kit/badge.gold.png` | 652 x 72 | 1.50 (3840 x 2160; codex_achievements/one_done_computer_t150) | 1.25 (2556 x 1179) | `original/redraw/badge.gold.png` | 652 x 72 | no |
| `kit/banner.save.png` | 1337 x 285 | 1.47 (1290 x 2796; main_menu/cannot_save_not_approved_upright_phone_t150) | 1.35 (1179 x 2556) | `original/redraw/banner.save.plate.png` | 1337 x 285 | no |
| `kit/icon.resume.png` | 64 x 75 | 1.43 (2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 1.07 (2048 x 1536) | `original/takes/icon_resume_t1.png` | 1254 x 1254 | YES |
| `kit/timer.flourish.png` | 200 x 99 | 1.41 (3840 x 2160; teach_captions/teach_ride_computer_t150) | 0.88 (1179 x 2556) | `original/redraw/timer.flourish.flourish.png` | 200 x 99 | no |
| `kit/icon.skip.png` | 75 x 62 | 1.39 (2752 x 2064; chest/chest_lands_ipad) | 1.26 (2556 x 1179) | `original/redraw/icon.skip.png` | 75 x 62 | no |
| `kit/button.iron.png` | 1500 x 156 | 1.38 (2752 x 2064; abandon_confirm/abandon_and_ride_ipad) | 1.08 (1179 x 2556) | `original/redraw/button.iron.normal.png` | 1500 x 156 | no |
| `kit/seal.collar.png` | 216 x 137 | 1.33 (3840 x 2160; evolution/evolution_m3_computer) | 1.07 (2556 x 1179) | `original/redraw/seal.collar.collar.png` | 216 x 137 | no |
| `kit/icon.boss_skull.png` | 99 x 109 | 1.25 (2556 x 1179; defeat/defeat_standard_sideways_phone_t150) | 1.25 (2556 x 1179) | `original/redraw/icon.skull.large.png` | 99 x 109 | no |
| `kit/header.plate.png` | 1390 x 240 | 1.25 (3840 x 2160; chest/chest_lands_computer) | 1.00 (1179 x 2556) | `original/redraw/header.plate.plate.png` | 1390 x 240 | no |
| `kit/marker.chest.png` | 156 x 90 | 1.24 (3840 x 2160; hud/hud_chest_arrow_computer) | 1.00 (1179 x 2556) | `original/redraw/marker.chest.plate.png` | 156 x 90 | no |
| `kit/icon.quit.png` | 74 x 75 | 1.22 (2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 1.04 (2556 x 1179) | `original/takes/icon_quit_t1.png` | 1254 x 1254 | YES |
| `kit/icon.restart.png` | 69 x 75 | 1.22 (2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 1.04 (2556 x 1179) | `original/takes/icon_restart_t1.png` | 1254 x 1254 | YES |
| `kit/icon.banish.png` | 72 x 72 | 1.19 (2752 x 2064; level_up/hand_fallback_only_ipad) | 1.08 (2556 x 1179) | `original/redraw/icon.banish.png` | 72 x 72 | no |
| `kit/pill.dark.riveted.png` | 821 x 156 | 1.19 (2752 x 2064; buy_confirm/focus_trap_ipad) | 1.02 (1179 x 2556) | `original/redraw/pill.dark.riveted.png` | 821 x 156 | no |
| `kit/icon.chevrons.png` | 60 x 44 | 1.16 (2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 0.87 (2048 x 1536) | `original/redraw/mark.chevron.mark.png` | 60 x 44 | no |
| `kit/icon.close.png` | 75 x 75 | 1.15 (2752 x 2064; banish_confirm/banish_carried_ipad) | 1.04 (2556 x 1179) | `original/takes/icon_close_t2.png` | 1254 x 1254 | YES |
| `kit/icon.hold.png` | 61 x 75 | 1.15 (2752 x 2064; banish_confirm/banish_carried_ipad) | 1.04 (2556 x 1179) | `original/redraw/icon.hold.png` | 61 x 75 | no |
| `kit/button.small.iron.png` | 1115 x 192 | 1.12 (2752 x 2064; chest/chest_summary_one_ipad) | 0.88 (1179 x 2556) | `original/redraw/button.small.iron.normal.png` | 1115 x 192 | no |
| `kit/bar.boss.dread.png` | 1875 x 152 | 1.12 (3840 x 2160; boss_bar/bar_dread_computer) | 0.71 (2556 x 1179) | `original/redraw/bar.boss.dread.png` | 1875 x 152 | no |
| `kit/bar.boss.dread.well.png` | 1875 x 152 | 1.12 (3840 x 2160; boss_bar/bar_dread_computer) | 0.71 (2556 x 1179) | `original/redraw/bar.boss.dread.png` | 1875 x 152 | no |
| `kit/icon.pause.png` | 75 x 78 | 1.10 (2752 x 2064; banish_confirm/banish_carried_ipad) | 0.92 (1179 x 2556) | `original/redraw/icon.pause.png` | 75 x 78 | no |
| `kit/plate.notice.png` | 1391 x 139 | 1.09 (1290 x 2796; boss_bar/bar_runner_got_away_upright_phone) | 1.00 (2556 x 1179) | `original/redraw/plate.notice.frame.png` | 1391 x 139 | no |
| `kit/plate.lesson.png` | 1189 x 133 | 1.09 (1290 x 2796; resume_panel/boss_note_upright_phone) | 1.00 (2556 x 1179) | `original/redraw/plate.lesson.frame.png` | 1189 x 133 | no |
| `kit/button.iconbox.pause.png` | 250 x 245 | 1.09 (1290 x 2796; banish_confirm/banish_carried_upright_phone) | 1.00 (1179 x 2556) | `original/redraw/button.iconbox.pause.png` | 250 x 245 | no |
| `kit/plate.lesson.stud.png` | 18 x 18 | 1.09 (1290 x 2796; resume_panel/boss_note_upright_phone) | 1.00 (2556 x 1179) | `original/redraw/plate.lesson.stud.png` | 18 x 18 | no |
| `kit/plate.notice.stud.png` | 9 x 9 | 1.09 (1290 x 2796; boss_bar/bar_runner_got_away_upright_phone) | 1.00 (2556 x 1179) | `original/redraw/plate.notice.stud.png` | 9 x 9 | no |
| `kit/button.gold.png` | 842 x 300 | 1.08 (3840 x 2160; kit_swatch/swatch_computer) | 0.86 (1179 x 2556) | `original/redraw/button.gold.normal.png` | 842 x 300 | no |
| `kit/section.pill.png` | 800 x 120 | 1.06 (2752 x 2064; abandon_confirm/abandon_and_ride_ipad_t150) | 0.82 (1179 x 2556) | `original/redraw/section.pill.pill.png` | 800 x 120 | no |
| `kit/bar.xp.track.webp` | 2048 x 52 | 1.04 (3840 x 2160; banish_confirm/banish_carried_computer) | 0.65 (2048 x 1536) | `original/redraw/bar.xp.track.track.webp` | 2056 x 52 | no |
| `kit/bar.xp.track.well.png` | 2048 x 52 | 1.04 (3840 x 2160; banish_confirm/banish_carried_computer) | 0.65 (2048 x 1536) | `original/redraw/bar.xp.track.track.webp` | 2056 x 52 | no |

## Every file

| File | px | Bytes loaded | Widest draw, px wide (scale; window; layout) | In the four judged windows alone | px the file has over its widest draw | Live | Opens out of play | From an open Pause | The ride's end | Why held, where no moment of a ride names it |
|---|---|---:|---|---:|---:|---|---|---|---|---|
| `kit/plate.boss_name.png` | 1809 x 159 | 1,150,524 | 1662 (0.919; 1290 x 2796; boss_bar/bar_dread_upright_phone) | 1519 | 147 | boss_bar, hud |  |  |  |  |
| `kit/bar.boss.dread.png` | 1875 x 152 | 1,140,000 | 2098 (1.118; 3840 x 2160; boss_bar/bar_dread_computer) | 1333 | -223 | boss_bar |  |  |  |  |
| `kit/bar.boss.dread.well.png` | 1875 x 152 | 1,140,000 | 2098 (1.118; 3840 x 2160; boss_bar/bar_dread_computer) | 1333 | -223 | boss_bar |  |  |  |  |
| `kit/bar.boss.notch.webp` | 192 x 1054 | 809,472 | 19 (0.099; 3840 x 2160; boss_bar/bar_level_clear_computer) | 12 | 173 | boss_bar, hud |  |  |  |  |
| `kit/plate.notice.png` | 1391 x 139 | 773,396 | 1524 (1.095; 1290 x 2796; boss_bar/bar_runner_got_away_upright_phone) | 1392 | -133 | boss_bar, found_banner, land_rules |  |  |  |  |
| `kit/bar.boss.track.png` | 2048 x 94 | 770,048 | 1656 (0.809; 3840 x 2160; boss_bar/bar_giant_computer) | 1046 | 392 | boss_bar, hud |  |  | defeat |  |
| `kit/bar.boss.track.well.png` | 2048 x 94 | 770,048 | 1656 (0.809; 3840 x 2160; boss_bar/bar_giant_computer) | 1046 | 392 | boss_bar, hud |  |  | defeat |  |
| `kit/plate.lesson.png` | 1189 x 133 | 632,548 | 1302 (1.095; 1290 x 2796; resume_panel/boss_note_upright_phone) | 1190 | -113 | teach_captions | teach_captions |  |  |  |
| `kit/divider.arm.png` | 961 x 155 | 595,820 | 367 (0.381; 1290 x 2796; chest/chest_overflow_upright_phone; stand-in) | 335 | 594 | boss_warning (awaited) | chest (awaited) |  |  |  |
| `kit/bar.health.track.png` | 943 x 130 | 490,360 | 755 (0.800; 3840 x 2160; banish_confirm/banish_carried_computer) | 523 | 188 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/bar.health.track.well.png` | 943 x 130 | 490,360 | 755 (0.800; 3840 x 2160; banish_confirm/banish_carried_computer) | 523 | 188 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/frame.ready.webp` | 352 x 346 | 487,168 | 168 (0.477; 3840 x 2160; boss_bar/bar_level_clear_computer) | 116 | 184 | boss_bar, hud, land_rules | chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up | credits, settings |  |  |
| `kit/banner.danger.png` | 715 x 153 | 437,580 | 1159 (1.621; 3840 x 2160; boss_warning/warning_boss_computer) | 744 | -444 | boss_warning, teach_captions |  |  |  |  |
| `kit/bar.xp.track.webp` | 2048 x 52 | 425,984 | 2127 (1.038; 3840 x 2160; banish_confirm/banish_carried_computer) | 1340 | -79 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/bar.xp.track.well.png` | 2048 x 52 | 425,984 | 2127 (1.038; 3840 x 2160; banish_confirm/banish_carried_computer) | 1340 | -79 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/section.pill.png` | 800 x 120 | 384,000 | 852 (1.064; 2752 x 2064; abandon_confirm/abandon_and_ride_ipad_t150) | 660 | -52 | boss_bar, hud |  |  | buy_confirm, defeat, refund_confirm, upgrades, victory |  |
| `kit/key.square.webp` | 304 x 298 | 362,368 | 102 (0.336; 3840 x 2160; abandon_confirm/abandon_and_ride_computer_t150) | 89 | 202 | teach_captions | banish_confirm, level_up, pause, save_notices, teach_captions | end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm |  |
| `kit/bar.boss.dread.floor.png` | 1909 x 38 | 290,168 | 3818 (2.000; 3840 x 2160; boss_bar/bar_dread_computer) | 2412 | -1909 | boss_bar |  |  |  |  |
| `kit/pips.star.filled.png` | 256 x 241 | 246,784 | 54 (0.211; 3840 x 2160; boss_bar/bar_level_clear_computer) | 39 | 202 | boss_bar, hud, land_rules | chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up | credits, settings |  |  |
| `kit/button.iconbox.pause.png` | 250 x 245 | 245,000 | 274 (1.094; 1290 x 2796; banish_confirm/banish_carried_upright_phone) | 251 | -24 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/seal.png` | 240 x 240 | 230,400 | 224 (0.933; 3840 x 2160; abandon_confirm/abandon_and_ride_computer) | 171 | 16 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/slot.hud.png` | 220 x 220 | 193,600 | 144 (0.655; 3840 x 2160; banish_confirm/banish_carried_computer_t125) | 88 | 76 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, revive_prompt, teach_captions | credits, settings |  |  |
| `kit/bar.escape.track.png` | 698 x 44 | 122,848 | 1706 (2.443; 2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 1270 | -1008 | boss_bar |  |  |  |  |
| `kit/bar.escape.track.well.png` | 698 x 44 | 122,848 | 1206 (1.727; 3840 x 2160; boss_bar/bar_runner_paused_computer) | 762 | -508 | boss_bar |  |  |  |  |
| `kit/pill.dark.plain.png` | 381 x 72 | 109,728 | 969 (2.542; 3840 x 2160; evolution/evolution_m4_computer) | 540 | -588 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/plate.level.png` | 407 x 58 | 94,424 | 730 (1.793; 3840 x 2160; banish_confirm/banish_carried_computer) | 506 | -323 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/divider.star.png` | 143 x 155 | 88,660 | 55 (0.381; 1290 x 2796; chest/chest_overflow_upright_phone; stand-in) | 50 | 88 | boss_warning (awaited) | chest (awaited) |  |  |  |
| `kit/timer.flourish.png` | 200 x 99 | 79,200 | 283 (1.414; 3840 x 2160; teach_captions/teach_ride_computer_t150) | 176 | -83 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, revive_prompt, teach_captions | credits, settings |  |  |
| `kit/marker.chest.png` | 156 x 90 | 56,160 | 194 (1.244; 3840 x 2160; hud/hud_chest_arrow_computer) | 156 | -38 | hud |  |  |  |  |
| `kit/seal.star.pale.png` | 115 x 120 | 55,200 | 69 (0.600; 3840 x 2160; boss_bar/bar_dread_computer) | 48 | 46 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | chest, controller_lost, evolution, evolve_fuse_choice, fusion, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/icon.boss_skull.png` | 99 x 109 | 43,164 | 124 (1.252; 2556 x 1179; defeat/defeat_standard_sideways_phone_t150) | 124 | -25 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings | defeat, victory |  |
| `kit/icon.lesson.mouse.png` | 78 x 114 | 35,568 | 70 (0.895; 3840 x 2160; teach_captions/teach_ride_mouse_point_computer_t150) | 35 | 8 | teach_captions |  |  |  |  |
| `kit/icon.lesson.mouse_hold.png` | 78 x 114 | 35,568 | 70 (0.895; 3840 x 2160; teach_captions/teach_ride_mouse_hold_computer_t150) | 35 | 8 | teach_captions |  |  |  |  |
| `kit/icon.pause.png` | 75 x 78 | 23,400 | 83 (1.103; 2752 x 2064; banish_confirm/banish_carried_ipad) | 70 | -8 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/icon.guide_arrow.png` | 75 x 75 | 22,500 | 39 (0.520; 3840 x 2160; boss_warning/warning_boss_computer) | 33 | 36 | boss_warning, hud, teach_captions |  |  |  |  |
| `kit/icon.gate.png` | 66 x 66 | 17,424 | 108 (1.629; 2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 80 | -42 | boss_bar |  |  |  |  |
| `kit/pips.diamond.empty.png` | 60 x 63 | 15,120 | 58 (0.952; 3840 x 2160; banish_confirm/banish_carried_computer) | 43 | 2 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings |  |  |
| `kit/pips.diamond.filled.png` | 60 x 63 | 15,120 | 58 (0.952; 3840 x 2160; banish_confirm/banish_carried_computer) | 43 | 2 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades |  |
| `kit/icon.chevrons.png` | 60 x 44 | 10,560 | 70 (1.165; 2752 x 2064; boss_bar/bar_runner_escaping_ipad) | 52 | -10 | boss_bar |  |  |  |  |
| `kit/icon.coin.png` | 58 x 42 | 9,744 | 169 (2.905; 3840 x 2160; abandon_confirm/abandon_and_ride_computer_t150) | 127 | -111 | boss_bar, boss_warning, found_banner, hud, land_rules, post_revive, teach_captions | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm, settings | buy_confirm, defeat, refund_confirm, upgrades, victory |  |
| `kit/bar.boss.twin.png` | 22 x 108 | 9,504 | 20 (0.907; 3840 x 2160; boss_bar/bar_twin_computer) | 15 | 2 | boss_bar |  |  |  |  |
| `kit/plate.lesson.stud.png` | 18 x 18 | 1,296 | 20 (1.094; 1290 x 2796; resume_panel/boss_note_upright_phone) | 18 | -2 | teach_captions | teach_captions |  |  |  |
| `kit/plate.notice.stud.png` | 9 x 9 | 324 | 10 (1.094; 1290 x 2796; boss_bar/bar_runner_got_away_upright_phone) | 9 | -1 | boss_bar, found_banner, land_rules |  |  |  |  |
| `kit/floor.iron.webp` | 1536 x 1024 | 6,291,456 | 2521 (1.641; 1290 x 2796; abandon_confirm/abandon_and_ride_upright_phone; shown of the file at most 1536 x 1024 px) | 2304 | -985 |  | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/floor.parchment.webp` | 1530 x 969 | 5,930,280 | 2522 (1.648; 1290 x 2796; chest/chest_overflow_upright_phone; shown of the file at most 1473 x 969 px) | 2305 | -992 |  | banish_confirm, chest, evolution, fusion, level_up, teach_captions |  | buy_confirm, refund_confirm, upgrades |  |
| `kit/panel.frame.webp` | 1439 x 917 | 5,278,252 | 1370 (0.952; 1290 x 2796; abandon_confirm/abandon_and_ride_upright_phone) | 1252 | 69 |  | banish_confirm, controller_lost, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/card.frame.evolved.webp` | 2046 x 602 | 4,926,768 | 1297 (0.634; 1290 x 2796; evolution/evolution_m3_upright_phone) | 1185 | 749 |  | evolution, fusion |  |  |  |
| `kit/chest.front.open.png` | 1098 x 906 | 3,979,152 | 653 (0.594; 3840 x 2160; chest/chest_summary_one_computer; stand-in) | 497 | 445 |  | chest (awaited) |  |  |  |
| `kit/plate.row.webp` | 2040 x 478 | 3,900,480 | 730 (0.357; 1290 x 2796; buy_confirm/single_purchase_upright_phone) | 667 | 1310 |  | controller_lost, pause, save_notices | end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, refund_confirm, upgrades, victory |  |
| `kit/chest.front.closed.png` | 1098 x 685 | 3,008,520 | 860 (0.783; 3840 x 2160; chest/chest_lands_computer; stand-in) | 524 | 238 |  | chest (awaited) |  |  |  |
| `kit/card.frame.gold.png` | 1191 x 531 | 2,529,684 | 926 (0.777; 1290 x 2796; evolve_fuse_choice/choice_one_evolution_upright_phone) | 847 | 265 |  | evolve_fuse_choice |  |  |  |
| `kit/card.frame.dark.png` | 1160 x 447 | 2,074,080 | 640 (0.551; 1290 x 2796; buy_confirm/focus_trap_upright_phone) | 585 | 520 |  | chest, teach_captions |  | buy_confirm |  |
| `kit/stepper.plate.webp` | 2048 x 236 | 1,933,312 | 1140 (0.556; 1290 x 2796; save_notices/controller_lost_menu_upright_phone) | 1042 | 908 |  | save_notices | settings |  |  |
| `kit/box.block.webp` | 2048 x 229 | 1,875,968 | 5340 (2.607; 3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 4038 | -3292 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm | defeat, victory |  |
| `kit/section.strip.iron.webp` | 2048 x 214 | 1,753,088 | 1522 (0.743; 3840 x 2160; chest/chest_overflow_computer_t150) | 1336 | 526 |  | chest, teach_captions |  |  |  |
| `kit/button.disabled.png` | 2048 x 210 | 1,720,320 | 3160 (1.543; 3840 x 2160; title/first_ride_other_tab_not_approved_computer) | 2517 | -1112 |  | banish_confirm, level_up | save_notices, settings | buy_confirm, upgrades |  |
| `kit/card.frame.default.png` | 1075 x 374 | 1,608,200 | 1834 (1.706; 3840 x 2160; banish_confirm/banish_carried_computer) | 1376 | -759 |  | banish_confirm, evolution, fusion, level_up, teach_captions |  |  |  |
| `kit/banner.save.png` | 1337 x 285 | 1,524,180 | 1972 (1.474; 1290 x 2796; main_menu/cannot_save_not_approved_upright_phone_t150) | 1802 | -635 |  | save_notices | save_notices, settings |  |  |
| `kit/header.plate.png` | 1390 x 240 | 1,334,400 | 1732 (1.246; 3840 x 2160; chest/chest_lands_computer) | 1390 | -342 |  | banish_confirm, chest, evolution, evolve_fuse_choice, fusion, level_up, teach_captions |  | mount_won |  |
| `kit/well.art.png` | 564 x 540 | 1,218,240 | 1030 (1.826; 3840 x 2160; codex_bestiary/land_filter_selected_computer_t125) | 930 | -466 |  | banish_confirm, chest (awaited), controller_lost, level_up, pause, teach_captions | end_run_confirm, leave_prompt, restart_confirm | buy_confirm |  |
| `kit/divider.webp` | 1393 x 211 | 1,175,692 | 391 (0.280; 1290 x 2796; buy_confirm/single_purchase_upright_phone) | 357 | 1002 |  | chest, evolution, fusion, teach_captions |  | buy_confirm, mount_won, refund_confirm, upgrades |  |
| `kit/button.gold.png` | 842 x 300 | 1,010,400 | 910 (1.080; 3840 x 2160; kit_swatch/swatch_computer) | 725 | -68 |  | banish_confirm, chest, controller_lost, evolution, fusion, pause, revive_prompt, teach_captions | credits, end_run_confirm, leave_prompt, restart_confirm | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/button.small.gold.png` | 1278 x 192 | 981,504 | 1145 (0.896; 2752 x 2064; banish_confirm/banish_carried_ipad) | 1039 | 133 |  | banish_confirm, level_up, teach_captions | save_notices, settings |  |  |
| `kit/button.iron.png` | 1500 x 156 | 936,000 | 2068 (1.378; 2752 x 2064; abandon_confirm/abandon_and_ride_ipad) | 1616 | -568 |  | banish_confirm, controller_lost, evolve_fuse_choice, pause, revive_prompt | end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, refund_confirm, upgrades, victory |  |
| `kit/button.small.iron.png` | 1115 x 192 | 856,320 | 1249 (1.120; 2752 x 2064; chest/chest_summary_one_ipad) | 976 | -134 |  | chest, evolution, fusion, level_up, save_notices, teach_captions | remap_keys, settings |  |  |
| `kit/key.wide.webp` | 924 x 211 | 779,856 | 447 (0.483; 3840 x 2160; abandon_confirm/abandon_and_ride_computer_t150) | 388 | 477 |  | pause, save_notices | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, mount_won |  |
| `kit/slot.hud.final.png` | 440 x 440 | 774,400 | 144 (0.327; 3840 x 2160; fusion/fusion_m4_computer) | 88 | 296 |  | fusion, level_up |  |  |  |
| `kit/slot.webp` | 414 x 414 | 685,584 | 227 (0.548; 3840 x 2160; abandon_confirm/abandon_computer) | 174 | 187 |  | banish_confirm, level_up, teach_captions |  |  |  |
| `kit/plate.note.png` | 1066 x 150 | 639,600 | 3068 (2.878; 1290 x 2796; import_save/focus_cancel_upright_phone_t150) | 2804 | -2002 |  | chest |  | refund_confirm |  |
| `kit/pill.dark.plain.h160.png` | 847 x 160 | 542,080 | 1645 (1.941; 1290 x 2796; fusion/fusion_m4_upright_phone_t125) | 1503 | -798 |  | evolution, fusion |  |  |  |
| `kit/tab.selected.png` | 677 x 192 | 519,936 | 607 (0.896; 2752 x 2064; buy_confirm/focus_trap_ipad) | 551 | 70 |  | controller_lost, pause, save_notices | end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm |  |
| `kit/tab.unselected.png` | 671 x 192 | 515,328 | 602 (0.896; 2752 x 2064; buy_confirm/focus_trap_ipad) | 546 | 69 |  | controller_lost, pause, save_notices | end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm |  |
| `kit/pill.dark.riveted.png` | 821 x 156 | 512,304 | 976 (1.189; 2752 x 2064; buy_confirm/focus_trap_ipad) | 837 | -155 |  | chest, teach_captions |  | buy_confirm, defeat, victory |  |
| `kit/cap.round.webp` | 297 x 304 | 361,152 | 100 (0.336; 3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 87 | 197 |  | controller_lost | remap_keys, settings | buy_confirm |  |
| `kit/cap.bumper.webp` | 436 x 206 | 359,264 | 164 (0.376; 3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 140 | 272 |  | controller_lost | remap_keys, settings | buy_confirm |  |
| `kit/strip.parchment.png` | 771 x 93 | 286,812 | 2368 (3.071; 1290 x 2796; evolution/evolution_m4_upright_phone_t150) | 2164 | -1597 |  | chest, evolution, fusion, teach_captions |  |  |  |
| `kit/node.badge.webp` | 251 x 255 | 256,020 | 101 (0.400; 3840 x 2160; banish_confirm/banish_carried_computer_t150) | 77 | 150 |  | banish_confirm, level_up |  |  |  |
| `kit/badge.gold.png` | 652 x 72 | 187,776 | 978 (1.500; 3840 x 2160; codex_achievements/one_done_computer_t150) | 815 | -326 |  | evolve_fuse_choice, fusion |  |  |  |
| `kit/panel.crest.png` | 407 x 113 | 183,964 | 350 (0.858; 3840 x 2160; abandon_confirm/abandon_and_ride_computer) | 269 | 57 |  | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/icon.controller_lost.png` | 253 x 165 | 166,980 | 132 (0.519; 1290 x 2796; controller_lost/ctrl_lost_live_upright_phone) | 120 | 121 |  | controller_lost |  |  |  |
| `kit/button.iconbox.png` | 192 x 192 | 147,456 | 176 (0.912; 1290 x 2796; abandon_confirm/abandon_and_ride_upright_phone) | 160 | 16 |  | save_notices | credits, remap_keys, save_notices, settings | buy_confirm, refund_confirm, upgrades |  |
| `kit/toggle.track.off.png` | 273 x 117 | 127,764 | 246 (0.898; 1290 x 2796; save_notices/cannot_save_banner_upright_phone; role) | 224 | 27 |  | save_notices | settings |  |  |
| `kit/toggle.track.on.png` | 273 x 117 | 127,764 | 246 (0.898; 1290 x 2796; save_notices/cannot_save_banner_upright_phone; role) | 224 | 27 |  | save_notices | settings |  |  |
| `kit/seal.collar.png` | 216 x 137 | 118,368 | 288 (1.333; 3840 x 2160; evolution/evolution_m3_computer) | 232 | -72 |  | evolution, fusion |  |  |  |
| `kit/pill.dark.png` | 302 x 90 | 108,720 | 591 (1.956; 3840 x 2160; buy_confirm/focus_trap_computer) | 333 | -289 |  | chest, level_up, teach_captions |  | buy_confirm, defeat, victory |  |
| `kit/bar.groove.track.png` | 515 x 30 | 61,800 | 2215 (4.300; 3840 x 2160; codex_achievements/list_save_a_computer_t150) | 1254 | -1700 |  | save_notices | settings |  |  |
| `kit/bar.groove.track.well.png` | 515 x 30 | 61,800 | 2215 (4.300; 3840 x 2160; codex_achievements/list_save_a_computer_t150) | 1254 | -1700 |  | save_notices | settings |  |  |
| `kit/seal.star.wax.png` | 115 x 120 | 55,200 | 107 (0.930; 3840 x 2160; abandon_confirm/abandon_and_ride_computer) | 82 | 8 |  | banish_confirm, chest, controller_lost, evolution, evolve_fuse_choice, fusion, level_up, pause, revive_prompt, save_notices, teach_captions | credits, end_run_confirm, leave_prompt, remap_keys, restart_confirm, save_notices, settings | buy_confirm, defeat, mount_won, refund_confirm, upgrades, victory |  |
| `kit/knob.round.png` | 111 x 111 | 49,284 | 92 (0.828; 1290 x 2796; save_notices/cannot_save_banner_upright_phone; role) | 84 | 19 |  | save_notices | settings |  |  |
| `kit/icon.gear.png` | 106 x 108 | 45,792 | 90 (0.846; 2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 77 | 16 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm |  |  |
| `kit/pill.pale.png` | 206 x 54 | 44,496 | 412 (2.000; 3840 x 2160; banish_confirm/banish_carried_computer_t150) | 344 | -206 |  | banish_confirm, level_up, teach_captions |  |  |  |
| `kit/icon.warning.png` | 99 x 86 | 34,056 | 216 (2.182; 3840 x 2160; resume_panel/boss_note_computer_t150) | 174 | -117 |  | save_notices | save_notices, settings |  |  |
| `kit/icon.back.png` | 107 x 72 | 30,816 | 79 (0.736; 1290 x 2796; abandon_confirm/abandon_and_ride_upright_phone) | 72 | 28 |  | save_notices | credits, remap_keys, save_notices, settings | buy_confirm, refund_confirm, upgrades |  |
| `kit/icon.close.png` | 75 x 75 | 22,500 | 86 (1.147; 2752 x 2064; banish_confirm/banish_carried_ipad) | 78 | -11 |  | banish_confirm, level_up |  |  |  |
| `kit/icon.quit.png` | 74 x 75 | 22,200 | 91 (1.218; 2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 77 | -17 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm |  |  |
| `kit/icon.banish.png` | 72 x 72 | 20,736 | 86 (1.194; 2752 x 2064; level_up/hand_fallback_only_ipad) | 78 | -14 |  | banish_confirm, level_up, teach_captions |  |  |  |
| `kit/icon.restart.png` | 69 x 75 | 20,700 | 85 (1.218; 2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 72 | -16 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm |  |  |
| `kit/icon.resume.png` | 64 x 75 | 19,200 | 92 (1.433; 2752 x 2064; controller_lost/ctrl_lost_over_overlay_ipad) | 69 | -28 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm |  |  |
| `kit/icon.skip.png` | 75 x 62 | 18,600 | 105 (1.387; 2752 x 2064; chest/chest_lands_ipad) | 95 | -30 |  | banish_confirm, chest, evolution, fusion, level_up, teach_captions |  |  |  |
| `kit/icon.hold.png` | 61 x 75 | 18,300 | 70 (1.147; 2752 x 2064; banish_confirm/banish_carried_ipad) | 64 | -9 |  | banish_confirm, level_up, teach_captions |  |  |  |
| `kit/icon.reroll.png` | 69 x 65 | 17,940 | 115 (1.654; 2752 x 2064; chest/chest_summary_one_ipad) | 90 | -46 |  | banish_confirm, chest, level_up, teach_captions |  |  |  |
| `kit/icon.step_left.png` | 55 x 72 | 15,840 | 51 (0.912; 1290 x 2796; save_notices/controller_lost_menu_upright_phone) | 46 | 4 |  | save_notices | settings |  |  |
| `kit/icon.step_right.png` | 55 x 72 | 15,840 | 51 (0.912; 1290 x 2796; save_notices/controller_lost_menu_upright_phone) | 46 | 4 |  | save_notices | settings |  |  |
| `kit/icon.horseshoe.png` | 49 x 51 | 9,996 | 75 (1.529; 3840 x 2160; banish_confirm/banish_carried_computer_t150) | 52 | -26 |  | banish_confirm, level_up, teach_captions |  |  |  |
| `kit/icon.hits_taken.png` | 33 x 36 | 4,752 | 93 (2.806; 3840 x 2160; controller_lost/ctrl_lost_over_overlay_computer_t150) | 68 | -60 |  | controller_lost, pause | end_run_confirm, leave_prompt, restart_confirm |  |  |
| `kit/button.disabled.run970.webp` | 2048 x 214 | 1,753,088 | 1723 (0.841; 3840 x 2160; save_notices/other_tab_computer) | 862 | 325 |  |  | save_notices, settings |  |  |
| `icon/icon-maskable-512.png` | 512 x 512 | 1,048,576 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
| `icon/icon-any-192.png` | 192 x 192 | 147,456 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
| `icon/icon-maskable-192.png` | 192 x 192 | 147,456 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
| `icon/apple-touch-icon.png` | 180 x 180 | 129,600 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
| `icon/favicon-32.png` | 32 x 32 | 4,096 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
| `icon/favicon-16.png` | 16 x 16 | 1,024 | not drawn by the page |  |  |  |  |  |  | no row of the register and no hold: an export of the app's icon, which the page does not draw |
