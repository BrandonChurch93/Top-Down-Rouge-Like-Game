# text_size_125_computer_t125: PASS

Screen `Settings, text_size_125`, shape `computer`: 1920 x 1080 pt at 1 px per pt; picture `text_size_125_computer_t125.webp` 1920 x 1080 px. Design box: x 0 to 1920, y 0 to 1080. Text scale 1.25. Touch rectangles checked: no (not a touch shape). Drawn in 4.09 s.

## Notes (not misses)

| note | element | what |
|---|---|---|
| run mirrored and repeated | element "Settings panel" | panel.frame: an edge run (345 pt across, 209 pt down at this band) is shorter than this use (1368 by 883 pt); it is mirrored and repeated |
| run mirrored and repeated | element "Settings panel" | floor.iron: the floor covers 1075 by 717 pt at its scale and this field is 1419 by 919 pt; it is mirrored and repeated |
| run mirrored and repeated | element "Back" | button.iconbox: an edge run (33 pt across, 33 pt down at this band) is shorter than this use (56 by 56 pt); it is mirrored and repeated |
| note of the layout | Settings panel head crest | bleed: the head's crest laps the panel's top edge (13a point 18) and goes with its block, the panel (P2C-170 (b) (2)); it lies inside the design box, and Settings is one block with no pin |
| note of the layout | tab Sound | tabs laid by RULINGS-G2 G2R-13 point 13, correction 13 and its point 18: step (a): a rail of 6 tabs one under the other, 322 wide; every label 38 px on one line; 28.6 px or more beside every label |
| run mirrored and repeated | element "tab Sound" | tab.unselected: its plain run is 212 pt long at this height and this use needs 272 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Display" | tab.selected: its plain run is 216 pt long at this height and this use needs 274 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Danger Marks" | tab.unselected: its plain run is 212 pt long at this height and this use needs 272 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Controls" | tab.unselected: its plain run is 212 pt long at this height and this use needs 272 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Gameplay" | tab.unselected: its plain run is 212 pt long at this height and this use needs 272 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Save" | tab.unselected: its plain run is 212 pt long at this height and this use needs 272 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "Effect brightness slider" | slider.track: its plain run is 119 pt long at this height and this use needs 310 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "Screen shake slider" | slider.track: its plain run is 119 pt long at this height and this use needs 310 pt; the run is mirrored and repeated |
| faint icon | Flashing stepper | icon.step_left stands 2.16 to 1 against the ground under it (the icon's opaque pixels as drawn: median #705417; the ground under them: #272521); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| faint icon | Reduce motion stepper | icon.step_left stands 2.16 to 1 against the ground under it (the icon's opaque pixels as drawn: median #705417; the ground under them: #272521); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| faint icon | Graphics quality stepper | icon.step_right stands 2.34 to 1 against the ground under it (the icon's opaque pixels as drawn: median #705a17; the ground under them: #262421); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| control cut by a clip | row Health bar under mount | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | Health bar under mount toggle | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | row Blood | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | Blood toggle | 100% of it is cut off by its list; it is not measured |
| control not at the standard size | Guide arrows toggle | toggle drawn track wide 105 (standard 84) |
| control cut by a clip | Graphics quality stepper | 44% of it is cut off by its list; it is measured whole and its touch rectangle is the part in view |
| control cut by a clip | Frame cap stepper | 100% of it is cut off by its list; it is not measured |
| parts not passed | screen | 19 kit parts used, 15 not passed: fault: panel.frame (The joins failed the phone-size test.); not judged: bar.fill.gold, button.iconbox, icon.back, icon.step_left, icon.step_right, knob.round, panel.crest, pips.diamond.filled, seal, seal.star.wax, slider.track, tab.selected, tab.unselected, toggle.track.on |

## Proposals of the layout writer

- The key legend stands inside the panel, at the foot of its room at the left. Why: the panel of settings 1 reaches the design box's foot on the sideways phone and the iPad and leaves 22 px under it on the computer, so a legend at the page's foot would lie on the panel's frame; Part 2 names no place for it.
- On the wide shapes a button of the list (Export, Import, Delete, Credits, Remap keys) stands inside its row's sides. Why: painted so on UI69-1_m8 (the buttons narrower than the lines between them); no number of its own.
- Where the save's version and its scope notice hold on one line they share it, the version at the left. Why: on the sideways phone the Save group then needs one line less of a window about 190 pt high.
- At Text size 125% and 150% each row is as high as its own words need; at 100% the rows of a list share one height. Why: at 150% on the upright phone one label on three lines would make all eleven Display rows 142 pt high.
- In the read-only second tab the three dimmed buttons carry no reason line of their own. Why: the banner and the Save status directly above them already say Dusk Knight is open in another tab; a third copy adds nothing.
- Screen shake is dimmed while Reduce Motion holds it at 0. Why: its value says the reason (0 (Reduce Motion)) and a live-looking slider that does nothing misleads.
- The legend names the group keys with the Remap view's action names: Previous Tab, Next Tab, and BACK. Why: they are the words the player meets when remapping; the plan gives the legend no words of its own.
- The room for a focus ring round the rows is kept only when keys or a controller were used last; on touch the rows start at the top of their window. Why: no ring is drawn on touch.

## Kit parts (KP42)

19 kit parts used, 15 not passed: fault: panel.frame (The joins failed the phone-size test.); not judged: bar.fill.gold, button.iconbox, icon.back, icon.step_left, icon.step_right, knob.round, panel.crest, pips.diamond.filled, seal, seal.star.wax, slider.track, tab.selected, tab.unselected, toggle.track.on. No screen is called final while it uses a part that is not passed.

| part | status | fault | times drawn | narrowest w x h (px) | widest w x h (px) |
|---|---|---|---|---|---|
| bar.fill.gold | not judged |  | 2 | 316.5 x 9 | 316.5 x 9 |
| button.iconbox | not judged |  | 1 | 76 x 76 | 76 x 76 |
| floor.iron | passed |  |  |  |  |
| icon.back | not judged |  |  |  |  |
| icon.step_left | not judged |  |  |  |  |
| icon.step_right | not judged |  |  |  |  |
| key.square | passed |  | 2 | 43 x 43 | 43 x 43 |
| key.wide | passed |  | 1 | 73 x 43 | 73 x 43 |
| knob.round | not judged |  | 5 | 39 x 39 | 39 x 39 |
| panel.crest | not judged |  | 2 | 175.5 x 48.5 | 175.5 x 48.5 |
| panel.frame | fault | The joins failed the phone-size test. | 1 | 1440 x 940 | 1440 x 940 |
| pips.diamond.filled | not judged |  | 1 | 12 x 12 | 12 x 12 |
| seal | not judged |  | 1 | 112 x 112 | 112 x 112 |
| seal.star.wax | not judged |  | 1 | 53.5 x 56 | 53.5 x 56 |
| slider.track | not judged |  | 2 | 336 x 11 | 336 x 11 |
| stepper.plate | passed |  | 6 | 308 x 56 | 308 x 56 |
| tab.selected | not judged |  | 1 | 322 x 75 | 322 x 75 |
| tab.unselected | not judged |  | 5 | 322 x 75 | 322 x 75 |
| toggle.track.on | not judged |  | 3 | 105 x 45 | 105 x 45 |

## Controls

| control | role | layout box x, y, w, h | drawn w x h (px), measured on | asked | touch rectangle(s) x, y, w, h | cut by its list |
|---|---|---|---|---|---|---|
| Back | iconbox | 268, 136.5, 76, 76 | 76.00 x 76.00, pixels of the metal render | wide 76 or more, high 76 or more | not checked | 0% |
| tab Sound | tab | 268, 229, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| tab Display | tab | 268, 315, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| tab Danger Marks | tab | 268, 401, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| tab Controls | tab | 268, 487, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| tab Gameplay | tab | 268, 573, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| tab Save | tab | 268, 659, 322, 75 | 322.00 x 75.00, pixels of the metal render | high 75 or more, wide 123 or more | not checked | 0% |
| row Health bar under mount | row | 622.5, 39, 999.5, 81 | not measured | | | 100% |
| Health bar under mount toggle | toggle | 1497, 57, 105, 45 | not measured | | | 100% |
| row Blood | row | 622.5, 131, 999.5, 81 | not measured | | | 100% |
| Blood toggle | toggle | 1497, 149, 105, 45 | not measured | | | 100% |
| Effect brightness slider | slider | 1139, 237.5, 336, 39 | 336.00 x 11.00, pixels of the metal render | groove high 11 or more, knob 39 or more | not checked | 0% |
| Screen shake slider | slider | 1139, 317.5, 336, 39 | 336.00 x 11.00, pixels of the metal render | groove high 11 or more, knob 39 or more | not checked | 0% |
| Flashing stepper | stepper | 1294, 389.5, 308, 56 | 308.00 x 56.00, pixels of the metal render | high 56 or more, wide 210 or more | not checked | 0% |
| Reduce motion stepper | stepper | 1294, 469.5, 308, 56 | 308.00 x 56.00, pixels of the metal render | high 56 or more, wide 210 or more | not checked | 0% |
| Damage numbers stepper | stepper | 1294, 549.5, 308, 56 | 308.00 x 56.00, pixels of the metal render | high 56 or more, wide 210 or more | not checked | 0% |
| row Guide arrows | row | 622.5, 623, 999.5, 79 | 999.50 x 79.00, layout box (no plate to measure) | high 73 or more | not checked | 0% |
| Guide arrows toggle | toggle | 1497, 640, 105, 45 | 105.00 x 45.00, pixels of the metal render | track wide 84 or more, track high 45 or more, knob 39 or more | not checked | 0% |
| Text size stepper | stepper | 1294, 809.5, 308, 56 | 308.00 x 56.00, pixels of the metal render | high 56 or more, wide 210 or more | not checked | 0% |
| Graphics quality stepper | stepper | 1294, 889.5, 308, 56 | 308.00 x 56.00, pixels of the metal render | high 56 or more, wide 210 or more | not checked | 44% |
| Frame cap stepper | stepper | 1294, 969.5, 308, 56 | not measured | | | 100% |

## Text

| element | words | key | style | size (px) | capital height | typeface file, weight | width used / room | lines | overflow | contrast (asked) |
|---|---|---|---|---|---|---|---|---|---|---|
| Settings panel head word | SETTINGS | menu.settings.title | title | 82 | 55.43 | Vollkorn-wght.ttf, 700 | 401.95 / 404 | 1 of 1 | 0 | 9.89 to 1, #fbc13f on #24201b (3.0) |
| cap Q | Q | free | small_bold | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 43 / 43 | 1 of 2 | 0 | 13.58 to 1, #f4ecd8 on #242120 (3.0) |
| legend Previous Tab | Previous Tab | menu.remap.previous_tab | small | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 200 / 200 | 1 of 2 | 0 | 14.02 to 1, #f4ecd8 on #231e1b (3.0) |
| cap E | E | free | small_bold | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 43 / 43 | 1 of 2 | 0 | 13.46 to 1, #f4ecd8 on #252220 (3.0) |
| legend Next Tab | Next Tab | menu.remap.next_tab | small | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 136 / 136 | 1 of 2 | 0 | 13.94 to 1, #f4ecd8 on #231f1b (3.0) |
| cap Esc | Esc | free | small_bold | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 73 / 73 | 1 of 2 | 0 | 11.69 to 1, #f4ecd8 on #2e2d2b (3.0) |
| legend BACK | BACK | menu.common.back | small | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 90 / 90 | 1 of 2 | 0 | 13.89 to 1, #f4ecd8 on #231f1b (3.0) |
| tab Sound | Sound | menu.settings.group_sound | tab_unselected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 117.52 / 272 | 1 of 1 | 0 | 5.18 to 1, #b5afa2 on #42392e (3.0) |
| tab Display | Display | menu.settings.group_display | tab_selected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 141.47 / 272 | 1 of 1 | 0 | 9.59 to 1, #1d1205 on #ffa91d (3.0) |
| tab Danger Marks | Danger Marks | menu.settings.group_danger | tab_unselected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 264.88 / 272 | 1 of 1 | 0 | 5.18 to 1, #b5afa2 on #43392e (3.0) |
| tab Controls | Controls | menu.settings.group_controls | tab_unselected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 161.17 / 272 | 1 of 1 | 0 | 5.18 to 1, #b5afa3 on #42392e (3.0) |
| tab Gameplay | Gameplay | menu.settings.group_gameplay | tab_unselected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 187.17 / 272 | 1 of 1 | 0 | 5.05 to 1, #b2ada0 on #42392e (3.0) |
| tab Save | Save | menu.settings.group_save | tab_unselected | 38 | 25.69 | Vollkorn-wght.ttf, 700 | 83.86 / 272 | 1 of 1 | 0 | 5.3 to 1, #b7b1a4 on #42392e (3.0) |
| Health bar under mount label | Health bar under mount | menu.settings.show_mount_health_bar.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 762.5 / 762.5 | 1 of 2 | 0 | not in view |
| Health bar under mount word | On | menu.settings.choice.on | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 61 / 61 | 1 of 2 | 0 | not in view |
| Blood label | Blood | menu.settings.blood_effects.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 762.5 / 762.5 | 1 of 2 | 0 | not in view |
| Blood word | On | menu.settings.choice.on | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 61 / 61 | 1 of 2 | 0 | not in view |
| Effect brightness label | Effect brightness | menu.settings.vfx_brightness_pct.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 476.5 / 476.5 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Effect brightness value | 100% | menu.settings.choice.text_100 | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 107 / 107 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Screen shake label | Screen shake | menu.settings.screen_shake_pct.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 476.5 / 476.5 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Screen shake value | 100% | menu.settings.choice.text_100 | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 107 / 107 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Flashing label | Flashing | menu.settings.flashing.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130e (3.0) |
| Flashing stepper | On | menu.settings.choice.on | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Reduce motion label | Reduce motion | menu.settings.reduce_motion.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Reduce motion stepper | Auto | menu.settings.choice.auto | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | 13.15 to 1, #f4ecd8 on #262420 (3.0) |
| Damage numbers label | Damage numbers | menu.settings.damage_numbers.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Damage numbers stepper | Big hits | menu.settings.choice.big_hits | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Guide arrows label | Guide arrows | menu.settings.offscreen_arrows.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 762.5 / 762.5 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Guide arrows word | On | menu.settings.choice.on | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 61 / 61 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| line offscreen_arrows_help | Arrows at the screen edge to chests and elites. Danger warnings always show. | menu.settings.offscreen_arrows.help | small_bold | 32.5 | 21.97 | Vollkorn-wght.ttf, 700 | 959.5 / 959.5 | 2 of 4 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Text size label | Text size | menu.settings.text_size_pct.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | 15.83 to 1, #f4ecd8 on #16120e (3.0) |
| Text size stepper | 125% | menu.settings.choice.text_125 | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Graphics quality label | Graphics quality | menu.settings.graphics_quality.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Graphics quality stepper | High | menu.settings.choice.high | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | 13.11 to 1, #f4ecd8 on #262421 (3.0) |
| Frame cap label | Frame cap | menu.settings.frame_cap.label | label | 39.5 | 26.7 | Vollkorn-wght.ttf, 700 | 631.5 / 631.5 | 1 of 2 | 0 | not in view |
| Frame cap stepper | 60 | menu.settings.choice.fps_60 | number | 41.5 | 28.05 | Vollkorn-wght.ttf, 700 | 196 / 196 | 1 of 2 | 0 | not in view |

## Scroll bars (drawn by rule)

| list | bar width | track | thumb length | thumb from top | content height | scrolled |
|---|---|---|---|---|---|---|
| display rows | 12 | 686.5 | 460.91 | 139.65 | 1022.5 | 208 |

## All checks

| check | element | measured | asked | ok |
|---|---|---|---|---|
| picture size, px | screen | [1920, 1080] | [1920, 1080] | yes |
| tab word clear of its rivets, px | tab Sound | left 77.6, right 78.8 (content 117.5 wide; 274.0 between the ends' art, which stops 24.6 and 23.4 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, px | tab Display | left 66.8, right 65.3 (content 141.5 wide; 273.6 between the ends' art, which stops 23.4 and 25.0 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, px | tab Danger Marks | left 4.0, right 5.1 (content 264.9 wide; 274.0 between the ends' art, which stops 24.6 and 23.4 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, px | tab Controls | left 55.8, right 57.0 (content 161.2 wide; 274.0 between the ends' art, which stops 24.6 and 23.4 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, px | tab Gameplay | left 42.8, right 44.0 (content 187.2 wide; 274.0 between the ends' art, which stops 24.6 and 23.4 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, px | tab Save | left 94.5, right 95.6 (content 83.9 wide; 274.0 between the ends' art, which stops 24.6 and 23.4 in) | >= 1.00 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| smallest text | cap Q | 32.5 px, capitals 21.97 px (Vollkorn-wght.ttf) | >= 26 px and capitals >= 10.5 px | yes |
| lowest contrast against its floor | tab Gameplay | 5.05 to 1 | >= 3.0 to 1 | yes |
| typeface loaded | F_display | loaded | loaded | yes |
| everything inside the design box | screen | 0 element(s) outside | x 0 to 1920, y 0 to 1080 px; art and decoration may bleed | yes |
| drawn size, px | Back | 76.00 x 76.00 | iconbox: wide 76 or more, high 76 or more | yes |
| drawn size, px | tab Sound | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | tab Display | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | tab Danger Marks | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | tab Controls | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | tab Gameplay | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | tab Save | 322.00 x 75.00 | tab: high 75 or more, wide 123 or more | yes |
| drawn size, px | Effect brightness slider | 336.00 x 11.00, knob 39 | slider: groove high 11 or more, knob 39 or more | yes |
| drawn size, px | Screen shake slider | 336.00 x 11.00, knob 39 | slider: groove high 11 or more, knob 39 or more | yes |
| drawn size, px | Flashing stepper | 308.00 x 56.00 | stepper: high 56 or more, wide 210 or more | yes |
| drawn size, px | Reduce motion stepper | 308.00 x 56.00 | stepper: high 56 or more, wide 210 or more | yes |
| drawn size, px | Damage numbers stepper | 308.00 x 56.00 | stepper: high 56 or more, wide 210 or more | yes |
| drawn size, px | row Guide arrows | 999.50 x 79.00 (layout box, no plate) | row: high 73 or more | yes |
| drawn size, px | Guide arrows toggle | 105.00 x 45.00, knob 39 | toggle: track wide 84 or more, track high 45 or more, knob 39 or more | yes |
| toggle sits in a row that is tapped | Guide arrows toggle | row "row Guide arrows", 79 high | a "row" 73 or more high (LR-K3 (1)) | yes |
| drawn size, px | Text size stepper | 308.00 x 56.00 | stepper: high 56 or more, wide 210 or more | yes |
| drawn size, px | Graphics quality stepper | 308.00 x 56.00 | stepper: high 56 or more, wide 210 or more | yes |
| smallest gap between controls, px | screen | 11 | >= 11 | yes |
| tab label stands clear of its plate ends | tab Sound | left 102.2, right 102.2 px (plate 322 wide, label 117.5) | >= 11 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Display | left 90.3, right 90.3 px (plate 322 wide, label 141.5) | >= 11 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Danger Marks | left 28.6, right 28.6 px (plate 322 wide, label 264.9) | >= 11 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Controls | left 80.4, right 80.4 px (plate 322 wide, label 161.2) | >= 11 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Gameplay | left 67.4, right 67.4 px (plate 322 wide, label 187.2) | >= 11 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Save | left 119.1, right 119.1 px (plate 322 wide, label 83.9) | >= 11 each side (G2R-13 point 17) | yes |
| tab label size in one set | tabs | rows at 38, 38, 38, 38, 38, 38 px | one size for every row of the set (G2R-13 corrections, point 13) | yes |
