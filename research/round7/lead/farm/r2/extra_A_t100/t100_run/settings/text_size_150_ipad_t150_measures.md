# text_size_150_ipad_t150: PASS

Screen `Settings, text_size_150`, shape `ipad`: 1024 x 768 pt at 2 px per pt; picture `text_size_150_ipad_t150.webp` 2048 x 1536 px. Design box: x 10 to 1014, y 32 to 743. Text scale 1.5. Touch rectangles checked: yes. Drawn in 5.74 s.

## Notes (not misses)

| note | element | what |
|---|---|---|
| run mirrored and repeated | element "Settings panel" | panel.frame: an edge run (345 pt across, 209 pt down at this band) is shorter than this use (892 by 602 pt); it is mirrored and repeated |
| run mirrored and repeated | element "Settings panel" | floor.iron: the floor covers 768 by 512 pt at its scale and this field is 943 by 638 pt; it is mirrored and repeated |
| run mirrored and repeated | element "Back" | button.iconbox: an edge run (33 pt across, 33 pt down at this band) is shorter than this use (36 by 36 pt); it is mirrored and repeated |
| note of the layout | Settings panel head crest | bleed: the head's crest laps the panel's top edge (13a point 18) and goes with its block, the panel (P2C-170 (b) (2)); it lies inside the design box, and Settings is one block with no pin |
| note of the layout | tab Sound | tabs laid by RULINGS-G2 G2R-13 point 13, correction 13 and its point 18: step (a): a rail of 6 tabs one under the other, 230 wide; every label 26 pt on one line; 24.4 pt or more beside every label |
| run mirrored and repeated | element "tab Sound" | tab.unselected: its plain run is 181 pt long at this height and this use needs 187 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Display" | tab.selected: its plain run is 184 pt long at this height and this use needs 188 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Danger Marks" | tab.unselected: its plain run is 181 pt long at this height and this use needs 187 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Controls" | tab.unselected: its plain run is 181 pt long at this height and this use needs 187 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Gameplay" | tab.unselected: its plain run is 181 pt long at this height and this use needs 187 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "tab Save" | tab.unselected: its plain run is 181 pt long at this height and this use needs 187 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "Effect brightness slider" | slider.track: its plain run is 86 pt long at this height and this use needs 222 pt; the run is mirrored and repeated |
| run mirrored and repeated | element "Screen shake slider" | slider.track: its plain run is 86 pt long at this height and this use needs 222 pt; the run is mirrored and repeated |
| faint icon | Flashing stepper | icon.step_left stands 2.19 to 1 against the ground under it (the icon's opaque pixels as drawn: median #705417; the ground under them: #272521); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| faint icon | Reduce motion stepper | icon.step_left stands 2.19 to 1 against the ground under it (the icon's opaque pixels as drawn: median #705417; the ground under them: #272521); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| faint icon | Text size stepper | icon.step_right stands 2.08 to 1 against the ground under it (the icon's opaque pixels as drawn: median #6f5016; the ground under them: #262420); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| faint icon | Graphics quality stepper | icon.step_right stands 2.08 to 1 against the ground under it (the icon's opaque pixels as drawn: median #6f5016; the ground under them: #262420); under 3 to 1 (rules.json "icon_contrast_min"; P2C-147 (i)) |
| control cut by a clip | row Health bar under mount | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | Health bar under mount toggle | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | row Blood | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | Blood toggle | 100% of it is cut off by its list; it is not measured |
| control cut by a clip | Effect brightness slider | 100% of it is cut off by its list; it is not measured |
| control not at the standard size | Flashing stepper | stepper drawn wide 234 (standard 150 to 220) |
| control not at the standard size | Reduce motion stepper | stepper drawn wide 234 (standard 150 to 220) |
| control not at the standard size | Damage numbers stepper | stepper drawn wide 234 (standard 150 to 220) |
| control not at the standard size | Guide arrows toggle | toggle drawn track wide 79 (standard 64) |
| control not at the standard size | Text size stepper | stepper drawn wide 234 (standard 150 to 220) |
| control not at the standard size | Graphics quality stepper | stepper drawn wide 234 (standard 150 to 220) |
| control cut by a clip | Frame cap stepper | 100% of it is cut off by its list; it is not measured |
| parts not passed | screen | 17 kit parts used, 15 not passed: fault: panel.frame (The joins failed the phone-size test.); not judged: bar.fill.gold, button.iconbox, icon.back, icon.step_left, icon.step_right, knob.round, panel.crest, pips.diamond.filled, seal, seal.star.wax, slider.track, tab.selected, tab.unselected, toggle.track.on |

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

17 kit parts used, 15 not passed: fault: panel.frame (The joins failed the phone-size test.); not judged: bar.fill.gold, button.iconbox, icon.back, icon.step_left, icon.step_right, knob.round, panel.crest, pips.diamond.filled, seal, seal.star.wax, slider.track, tab.selected, tab.unselected, toggle.track.on. No screen is called final while it uses a part that is not passed.

| part | status | fault | times drawn | narrowest w x h (pt) | widest w x h (pt) |
|---|---|---|---|---|---|
| bar.fill.gold | not judged |  | 2 | 226 x 6 | 226 x 6 |
| button.iconbox | not judged |  | 1 | 56 x 56 | 56 x 56 |
| floor.iron | passed |  |  |  |  |
| icon.back | not judged |  |  |  |  |
| icon.step_left | not judged |  |  |  |  |
| icon.step_right | not judged |  |  |  |  |
| knob.round | not judged |  | 5 | 28 x 28 | 28 x 28 |
| panel.crest | not judged |  | 2 | 125.5 x 35 | 125.5 x 35 |
| panel.frame | fault | The joins failed the phone-size test. | 1 | 964 x 659 | 964 x 659 |
| pips.diamond.filled | not judged |  | 1 | 10 x 10 | 10 x 10 |
| seal | not judged |  | 1 | 80 x 80 | 80 x 80 |
| seal.star.wax | not judged |  | 1 | 38.5 x 40 | 38.5 x 40 |
| slider.track | not judged |  | 2 | 240 x 8 | 240 x 8 |
| stepper.plate | passed |  | 6 | 234 x 44 | 234 x 44 |
| tab.selected | not judged |  | 1 | 230 x 64 | 230 x 64 |
| tab.unselected | not judged |  | 5 | 230 x 64 | 230 x 64 |
| toggle.track.on | not judged |  | 3 | 79 x 34 | 79 x 34 |

## Controls

| control | role | layout box x, y, w, h | drawn w x h (pt), measured on | asked | touch rectangle(s) x, y, w, h | cut by its list |
|---|---|---|---|---|---|---|
| Back | iconbox | 50, 113.5, 56, 56 | 56.00 x 56.00, pixels of the metal render | wide 56 or more, high 56 or more | 50, 113.5, 56, 56 | 0% |
| tab Sound | tab | 50, 182, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 182, 230, 64 | 0% |
| tab Display | tab | 50, 254, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 254, 230, 64 | 0% |
| tab Danger Marks | tab | 50, 326, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 326, 230, 64 | 0% |
| tab Controls | tab | 50, 398, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 398, 230, 64 | 0% |
| tab Gameplay | tab | 50, 470, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 470, 230, 64 | 0% |
| tab Save | tab | 50, 542, 230, 64 | 230.00 x 64.00, pixels of the metal render | high 64 or more, wide 88 or more | 50, 542, 230, 64 | 0% |
| row Health bar under mount | row | 298, -26, 656, 54 | not measured | | | 100% |
| Health bar under mount toggle | toggle | 861, -16, 79, 34 | not measured | | | 100% |
| row Blood | row | 298, 36, 656, 54 | not measured | | | 100% |
| Blood toggle | toggle | 861, 46, 79, 34 | not measured | | | 100% |
| Effect brightness slider | slider | 603, 118, 240, 48 | not measured | | | 100% |
| Screen shake slider | slider | 603, 197, 240, 48 | 240.00 x 8.00, pixels of the metal render | groove high 8 or more, knob 28 or more | 603, 197, 240, 48 | 0% |
| Flashing stepper | stepper | 706, 261, 234, 44 | 234.00 x 44.00, pixels of the metal render | high 44 or more, wide 150 or more | 704, 259, 48, 48; 894, 259, 48, 48 | 0% |
| Reduce motion stepper | stepper | 706, 323, 234, 44 | 234.00 x 44.00, pixels of the metal render | high 44 or more, wide 150 or more | 704, 321, 48, 48; 894, 321, 48, 48 | 0% |
| Damage numbers stepper | stepper | 706, 385, 234, 44 | 234.00 x 44.00, pixels of the metal render | high 44 or more, wide 150 or more | 704, 383, 48, 48; 894, 383, 48, 48 | 0% |
| row Guide arrows | row | 298, 442, 656, 54 | 656.00 x 54.00, layout box (no plate to measure) | high 52 or more | 298, 442, 656, 54 | 0% |
| Guide arrows toggle | toggle | 861, 452, 79, 34 | 79.00 x 34.00, pixels of the metal render | track wide 64 or more, track high 34 or more, knob 28 or more | the row it sits in | 0% |
| Text size stepper | stepper | 706, 584, 234, 44 | 234.00 x 44.00, pixels of the metal render | high 44 or more, wide 150 or more | 704, 582, 48, 48; 894, 582, 48, 48 | 0% |
| Graphics quality stepper | stepper | 706, 646, 234, 44 | 234.00 x 44.00, pixels of the metal render | high 44 or more, wide 150 or more | 704, 644, 48, 48; 894, 644, 48, 48 | 0% |
| Frame cap stepper | stepper | 706, 708, 234, 44 | not measured | | | 100% |

## Text

| element | words | key | style | size (pt) | capital height | typeface file, weight | width used / room | lines | overflow | contrast (asked) |
|---|---|---|---|---|---|---|---|---|---|---|
| Settings panel head word | SETTINGS | menu.settings.title | title | 60 | 40.56 | Vollkorn-wght.ttf, 700 | 294.11 / 297 | 1 of 1 | 0 | 9.9 to 1, #fbc240 on #24201c (3.0) |
| tab Sound | Sound | menu.settings.group_sound | tab_unselected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 80.41 / 187 | 1 of 1 | 0 | 5.19 to 1, #b5afa3 on #42392e (3.0) |
| tab Display | Display | menu.settings.group_display | tab_selected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 96.8 / 187 | 1 of 1 | 0 | 9.67 to 1, #1c1105 on #ffa91e (3.0) |
| tab Danger Marks | Danger Marks | menu.settings.group_danger | tab_unselected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 181.23 / 187 | 1 of 1 | 0 | 5.11 to 1, #b3aea1 on #43392e (3.0) |
| tab Controls | Controls | menu.settings.group_controls | tab_unselected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 110.28 / 187 | 1 of 1 | 0 | 5.19 to 1, #b5afa2 on #42392e (3.0) |
| tab Gameplay | Gameplay | menu.settings.group_gameplay | tab_unselected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 128.08 / 187 | 1 of 1 | 0 | 5.07 to 1, #b3ada1 on #42392e (3.0) |
| tab Save | Save | menu.settings.group_save | tab_unselected | 26 | 17.58 | Vollkorn-wght.ttf, 700 | 57.39 / 187 | 1 of 1 | 0 | 5.23 to 1, #b5b0a3 on #42392e (3.0) |
| Health bar under mount label | Health bar under mount | menu.settings.show_mount_health_bar.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 471 / 471 | 1 of 2 | 0 | not in view |
| Health bar under mount word | On | menu.settings.choice.on | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 56 / 56 | 1 of 2 | 0 | not in view |
| Blood label | Blood | menu.settings.blood_effects.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 471 / 471 | 1 of 2 | 0 | not in view |
| Blood word | On | menu.settings.choice.on | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 56 / 56 | 1 of 2 | 0 | not in view |
| Effect brightness label | Effect brightness | menu.settings.vfx_brightness_pct.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 277 / 277 | 2 of 3 | 0 | not in view |
| Effect brightness value | 100% | menu.settings.choice.text_100 | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 83 / 83 | 1 of 2 | 0 | not in view |
| Screen shake label | Screen shake | menu.settings.screen_shake_pct.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 277 / 277 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Screen shake value | 100% | menu.settings.choice.text_100 | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 83 / 83 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Flashing label | Flashing | menu.settings.flashing.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Flashing stepper | On | menu.settings.choice.on | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | 13.15 to 1, #f4ecd8 on #262420 (3.0) |
| Reduce motion label | Reduce motion | menu.settings.reduce_motion.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Reduce motion stepper | Auto | menu.settings.choice.auto | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Damage numbers label | Damage numbers | menu.settings.damage_numbers.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Damage numbers stepper | Big hits | menu.settings.choice.big_hits | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Guide arrows label | Guide arrows | menu.settings.offscreen_arrows.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 471 / 471 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Guide arrows word | On | menu.settings.choice.on | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 56 / 56 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| line offscreen_arrows_help | Arrows at the screen edge to chests and elites. Danger warnings always show. | menu.settings.offscreen_arrows.help | small_bold | 27 | 18.25 | Vollkorn-wght.ttf, 700 | 628 / 628 | 2 of 4 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Text size label | Text size | menu.settings.text_size_pct.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | 15.73 to 1, #f4ecd8 on #16130f (3.0) |
| Text size stepper | 150% | menu.settings.choice.text_150 | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | 13.16 to 1, #f4ecd8 on #262420 (3.0) |
| Graphics quality label | Graphics quality | menu.settings.graphics_quality.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | 15.69 to 1, #f4ecd8 on #17130f (3.0) |
| Graphics quality stepper | High | menu.settings.choice.high | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | 13.19 to 1, #f4ecd8 on #262420 (3.0) |
| Frame cap label | Frame cap | menu.settings.frame_cap.label | label | 36 | 24.34 | Vollkorn-wght.ttf, 700 | 380 / 380 | 1 of 2 | 0 | not in view |
| Frame cap stepper | 60 | menu.settings.choice.fps_60 | number | 32 | 21.63 | Vollkorn-wght.ttf, 700 | 146 / 146 | 1 of 2 | 0 | not in view |

## Scroll bars (drawn by rule)

| list | bar width | track | thumb length | thumb from top | content height | scrolled |
|---|---|---|---|---|---|---|
| display rows | 8 | 515 | 335.3 | 140.63 | 791 | 216 |

## All checks

| check | element | measured | asked | ok |
|---|---|---|---|---|
| picture size, px | screen | [2048, 1536] | [2048, 1536] | yes |
| tab word clear of its rivets, pt | tab Sound | left 53.8, right 54.8 (content 80.4 wide; 189.0 between the ends' art, which stops 21.0 and 20.0 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, pt | tab Display | left 46.6, right 45.3 (content 96.8 wide; 188.7 between the ends' art, which stops 20.0 and 21.3 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, pt | tab Danger Marks | left 3.4, right 4.4 (content 181.2 wide; 189.0 between the ends' art, which stops 21.0 and 20.0 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, pt | tab Controls | left 38.9, right 39.9 (content 110.3 wide; 189.0 between the ends' art, which stops 21.0 and 20.0 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, pt | tab Gameplay | left 30.0, right 31.0 (content 128.1 wide; 189.0 between the ends' art, which stops 21.0 and 20.0 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| tab word clear of its rivets, pt | tab Save | left 65.3, right 66.3 (content 57.4 wide; 189.0 between the ends' art, which stops 21.0 and 20.0 in) | >= 0.50 each side (1 px of the picture): the word stands between the rivets of the tab's ends (P2C-135 (a)) | yes |
| smallest text | tab Sound | 26 pt, capitals 17.58 pt (Vollkorn-wght.ttf) | >= 11 pt and capitals >= 7.5 pt | yes |
| lowest contrast against its floor | tab Gameplay | 5.07 to 1 | >= 3.0 to 1 | yes |
| typeface loaded | F_display | loaded | loaded | yes |
| everything inside the design box | screen | 0 element(s) outside | x 10 to 1014, y 32 to 743 pt; art and decoration may bleed | yes |
| drawn size, pt | Back | 56.00 x 56.00 | iconbox: wide 56 or more, high 56 or more | yes |
| drawn size, pt | tab Sound | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | tab Display | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | tab Danger Marks | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | tab Controls | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | tab Gameplay | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | tab Save | 230.00 x 64.00 | tab: high 64 or more, wide 88 or more | yes |
| drawn size, pt | Screen shake slider | 240.00 x 8.00, knob 28 | slider: groove high 8 or more, knob 28 or more | yes |
| drawn size, pt | Flashing stepper | 234.00 x 44.00 | stepper: high 44 or more, wide 150 or more | yes |
| drawn size, pt | Reduce motion stepper | 234.00 x 44.00 | stepper: high 44 or more, wide 150 or more | yes |
| drawn size, pt | Damage numbers stepper | 234.00 x 44.00 | stepper: high 44 or more, wide 150 or more | yes |
| drawn size, pt | row Guide arrows | 656.00 x 54.00 (layout box, no plate) | row: high 52 or more | yes |
| drawn size, pt | Guide arrows toggle | 79.00 x 34.00, knob 28 | toggle: track wide 64 or more, track high 34 or more, knob 28 or more | yes |
| toggle sits in a row that is tapped | Guide arrows toggle | row "row Guide arrows", 54 high | a "row" 52 or more high (LR-K3 (1)) | yes |
| drawn size, pt | Text size stepper | 234.00 x 44.00 | stepper: high 44 or more, wide 150 or more | yes |
| drawn size, pt | Graphics quality stepper | 234.00 x 44.00 | stepper: high 44 or more, wide 150 or more | yes |
| touch rectangle, pt | Back | 56.00 x 56.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Sound | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Display | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Danger Marks | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Controls | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Gameplay | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | tab Save | 230.00 x 64.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Screen shake slider | 240.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Flashing stepper, left arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Flashing stepper, right arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Reduce motion stepper, left arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Reduce motion stepper, right arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Damage numbers stepper, left arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Damage numbers stepper, right arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | row Guide arrows | 656.00 x 54.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Text size stepper, left arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Text size stepper, right arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Graphics quality stepper, left arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| touch rectangle, pt | Graphics quality stepper, right arrow | 48.00 x 48.00 | >= 48 x 48 | yes |
| smallest gap between touch rectangles, pt | screen | 8 | >= 8 | yes |
| tab label stands clear of its plate ends | tab Sound | left 74.8, right 74.8 pt (plate 230 wide, label 80.4) | >= 8 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Display | left 66.6, right 66.6 pt (plate 230 wide, label 96.8) | >= 8 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Danger Marks | left 24.4, right 24.4 pt (plate 230 wide, label 181.2) | >= 8 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Controls | left 59.9, right 59.9 pt (plate 230 wide, label 110.3) | >= 8 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Gameplay | left 51.0, right 51.0 pt (plate 230 wide, label 128.1) | >= 8 each side (G2R-13 point 17) | yes |
| tab label stands clear of its plate ends | tab Save | left 86.3, right 86.3 pt (plate 230 wide, label 57.4) | >= 8 each side (G2R-13 point 17) | yes |
| tab label size in one set | tabs | rows at 26, 26, 26, 26, 26, 26 pt | one size for every row of the set (G2R-13 corrections, point 13) | yes |
