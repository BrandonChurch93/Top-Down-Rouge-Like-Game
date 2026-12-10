# The clear middles of the kit's pictures, measured

Written by `python3 assets-src/ui-kit/strips/clear_middle.py`; never by hand. A WORKING TABLE (KIT 126): nothing is cut by it, nothing packed, no word of register.json. Each row is a picture of the built pack whose centre is fully clear: the largest rectangle of fully clear px that holds the centre, what the picture is loaded at now (width times height times four) and what it would be loaded at as four strips round that rectangle. PROVED for each row by the tool: the rectangle holds no px that is not fully clear, and the four strips laid back where they stood are the picture px for px. `hold` is the register's (`run` the base, `over` and `menus` let go at a land's load).

| picture | rows | kind | hold | size | clear middle (x0, y0, x1, y1) | loaded now, B | as four strips, B | won, B | won, MB |
|---|---|---|---|---|---|---|---|---|---|
| kit/frame.page.corners.t2.webp | frame.page.corners.t2 | piece | over | 1500 x 800 | 61, 28, 1439, 771 | 4800000 | 704584 | 4095416 | 3.91 |
| kit/frame.page.rails.t1.webp | frame.page.rails.t1 | piece | over | 1499 x 800 | 55, 32, 1443, 767 | 4796800 | 716080 | 4080720 | 3.89 |
| kit/panel.parchment.frame.webp | panel.parchment.frame | frame | over | 721 x 720 | 30, 29, 692, 690 | 2076480 | 326152 | 1750328 | 1.67 |
| kit/panel.frame.png | panel.frame | frame | run | 752 x 701 | 72, 48, 682, 652 | 2108608 | 634848 | 1473760 | 1.41 |
| kit/tooltip.webp | tooltip | frame | over | 759 x 314 | 45, 45, 713, 268 | 953304 | 357448 | 595856 | 0.57 |
| kit/bar.boss.dread.png | bar.boss.dread | plate | run | 1875 x 152 | 114, 45, 1761, 108 | 1140000 | 724956 | 415044 | 0.40 |
| kit/card.frame.evolved.webp | card.frame.evolved | frame | run | 410 x 382 | 54, 56, 356, 326 | 626480 | 300320 | 326160 | 0.31 |
| kit/ring.medallion.webp | ring.medallion | piece | over | 411 x 375 | 92, 76, 316, 300 | 616500 | 415796 | 200704 | 0.19 |
| kit/panel.parchment.ornament.webp | panel.parchment.ornament | piece | over | 216 x 162 | 67, 56, 216, 162 | 139968 | 76792 | 63176 | 0.06 |
| kit/frame.ready.webp | frame.ready | piece | run | 168 x 166 | 16, 28, 141, 150 | 111552 | 50552 | 61000 | 0.06 |
| kit/card.frame.default.png | card.frame.default | frame | run | 146 x 127 | 31, 20, 115, 107 | 74168 | 44936 | 29232 | 0.03 |
| kit/card.frame.gold.png | card.frame.gold | frame | run | 126 x 124 | 26, 25, 101, 99 | 62496 | 40296 | 22200 | 0.02 |
| kit/card.frame.dark.png | card.frame.dark | frame | run | 99 x 98 | 14, 13, 84, 85 | 38808 | 18648 | 20160 | 0.02 |
| kit/seal.collar.png | seal.collar | piece | run | 216 x 137 | 84, 61, 132, 112 | 118368 | 108576 | 9792 | 0.01 |
| kit/icon.resume.png | icon.resume | piece | run | 93 x 108 | 11, 31, 47, 77 | 40176 | 33552 | 6624 | 0.01 |
| kit/icon.restart.png | icon.restart | piece | run | 85 x 92 | 21, 36, 64, 65 | 31280 | 26292 | 4988 | 0.00 |
| kit/icon.hold.png | icon.hold, icon.hold.light | piece | run | 61 x 75 | 11, 10, 50, 41 | 18300 | 13464 | 4836 | 0.00 |
| kit/icon.reroll.png | icon.reroll, icon.reroll.light | piece | run | 69 x 65 | 23, 12, 45, 53 | 17940 | 14332 | 3608 | 0.00 |
| kit/icon.turn_left.webp | icon.turn_left | piece | menus | 76 x 90 | 14, 43, 54, 65 | 27360 | 23840 | 3520 | 0.00 |
| kit/icon.pause.png | icon.pause | piece | run | 75 x 78 | 30, 9, 44, 70 | 23400 | 19984 | 3416 | 0.00 |
| kit/icon.gear.png | icon.gear | piece | run | 91 x 92 | 34, 35, 56, 56 | 33488 | 31640 | 1848 | 0.00 |
| kit/icon.horseshoe.png | icon.horseshoe, icon.horseshoe.ink | piece | run | 49 x 51 | 19, 6, 30, 36 | 9996 | 8676 | 1320 | 0.00 |
| kit/icon.stat.mount_speed.webp | icon.stat.mount_speed | piece | over | 36 x 36 | 13, 11, 24, 22 | 5184 | 4700 | 484 | 0.00 |
| kit/icon.stat.area.webp | icon.stat.area | piece | over | 36 x 33 | 13, 15, 23, 18 | 4752 | 4632 | 120 | 0.00 |
| kit/icon.stat.pickup.webp | icon.stat.pickup | piece | over | 35 x 36 | 14, 17, 18, 21 | 5040 | 4976 | 64 | 0.00 |

- hold `menus`: 1 pictures, 27360 B loaded now, 23840 B as strips, 3520 B won (0.00 MB)
- hold `over`: 9 pictures, 13398028 B loaded now, 2611160 B as strips, 10786868 B won (10.29 MB)
- hold `run`: 15 pictures, 4455060 B loaded now, 2071072 B as strips, 2383988 B won (2.27 MB)
- in sum: 25 pictures, 13174376 B won (12.56 MB)
