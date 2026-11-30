# screen_compose_pilot: can a screen be composed by code from painted kit parts? (Pause, two phone shapes)

Written Nov 30, 2026, about 12:25 AM MT. Labels: MEASURED (I ran it or looked), STATED (a file or person says so), UNKNOWN.
Folder: /home/user/workspace/dk_decisions/round7/screen_compose_pilot/

## Answer in short
Yes, the method holds the painted look on this screen (MEASURED by eye on the boards below), and every size is right by construction (MEASURED by code). It is a pilot: the rough edges are listed under "What looks worse".

## What to open
- out/board_sideways.jpg (5202 x 1269): painted Round 5 UI26-4 m1 left, composed right, same height.
- out/board_upright.jpg (2448 x 2646): painted Round 5 UI26-3 m1 left, composed right.
- out/crop_buttons_sideways.png, out/crop_buttons_upright.png: the buttons, 1 px = 1 phone px (painted picture scaled from 1846 or 852 px wide to the phone's 2556 or 1179 px).
- out/pause_sideways.png (2556 x 1179), out/pause_upright.png (1179 x 2556): the composed screens alone.
- parts/_sheet.png: every cut part stretched to a test size. parts/*.png and parts/parts.json: the parts and their slice margins.
- pause_sideways.html, pause_upright.html: the composed pages (HTML and CSS; open in any browser from this folder).

## Commands (all run from this folder unless said)
- Painted sources: `python3 research/round6/tools/clean_copy.py UI26-3 <folder>/src/UI26-3 --width 0` and the same for UI26-4 (from /home/user/workspace/tdr_r6); kit sheet `git -C /home/user/workspace/tdr_r6 show "origin/main:references/drafts/round-4/clean/Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png" > src/UI17-1_clean.png` (`clean_copy.py UI17-1` says "no clean original in git": it reads Round 5 only); undimmed HUD for the Pause box: Round 6 `UI64-1_m2 - Clean - 852x1846.webp` by `git show`.
- `python3 grid.py <picture> x0 y0 x1 y1 zoom out.jpg [step]`: a zoomed crop with a px grid, used to read each part's box by eye.
- `python3 cut_parts.py`: cuts 23 parts, writes parts/parts.json and parts/_sheet.png.
- `python3 compose.py`: writes the two HTML pages, draws them with headless Chromium at 3 px per pt, writes out/pause_*.png, out/measure_*.json and a metal-only render out/_metal_*.png.
- `python3 measure.py`: prints the table below (also out/measures.md). `python3 boards.py`: the boards and crop pairs.
- Tool: `pip install playwright` took under a minute; Chromium 1255 was already in ~/.cache/ms-playwright, so `playwright install` was not needed (MEASURED). The stretching is plain CSS `border-image` (slice, width, `round stretch`), which is what a browser game would ship.
- Typeface: Alegreya variable (weights 600 to 900), SIL Open Font License, from /home/user/workspace/dk_decisions/round7/typeface_judge/fonts/Alegreya-wght.ttf (STATED by /root/typeface_judge as a first candidate, not a final pick), with lining fixed-width digits ('lnum','tnum'). Cinzel, Lora, Crimson Pro that I fetched from github.com/google/fonts sit unused in fonts/.
- Not used: any picture generator. Nothing pushed, nothing edited under tdr_r6, tdr or r6_drafts.

## Step 1. The screen
- Plan text: game-plan/SCREENS-run.md lines 24, 25 (Pause; "landscape two-area on iPad and sideways phone; single-column scroll with sticky bottom action bar on upright phone"), line 83 (four buttons RESUME, SETTINGS, RESTART, LEAVE; no Save button), Screen 12 from line 699. STATED.
- Entries: `entry.py UI61` gives two entries per shape (Stats selected, by edit; Build selected focus, by code), each with "Pass in: UI26 clean Pause panel and tab/action facings; UI17-1 clean dark iron and gold kit swatches". STATED.
- I composed the Build tab state (the Round 5 picture), not Stats, and left the detached focus ring out. Not done: Stats rows, focus ring.

## Step 2. Parts cut (MEASURED; boxes are px in the source picture; "up" = Round 5 UI26-3 m1 852 x 1846, "kit" = UI17-1 clean 1671 x 941, "hud" = Round 6 UI64-1 m2)
| part | size px | slice margins px | source and box | clean or patched |
|---|---|---|---|---|
| panel_frame.png | 220 x 552 | L76 T76 R76 B76 | up (48, 276, 803, 1796) | mostly clean: corners and a 30 px band of each edge from letter-free spots; centre is a mirrored tile of a 55 x 85 px blank spot left of the title; PATCH: the inner part of the two bottom corners (button corners) floored over |
| btn_gold.png | 210 x 107 | L40 T16 R40 B16 | kit (157, 361, 650, 468) | clean: both end caps with rivets, centre from the 65 px strip between the left rivet and the B of Begin Run |
| btn_iron.png | 138 x 106 | L32 T16 R32 B16 | up (436, 1651, 776, 1757) | clean: end caps, centre from the 37 px strip between the door icon and the L of LEAVE |
| tab_selected.png | 166 x 77 | L30 T12 R36 B12 | up (106, 660, 426, 737) | clean: end caps with rivets, centre from the strip between the rivet and the B of BUILD; painted glow not kept |
| tab_unselected.png | 160 x 79 | L20 T12 R20 B12 | up (440, 658, 756, 737) | clean: centre from the strip left of STATS |
| stat_plate.png | 132 x 115 | L34 T14 R34 B14 | up (88, 513, 766, 628) | clean: end caps with rivets, centre from the strip left of Time |
| row_plate.png | 188 x 228 | L14 T14 R14 B14 | up (90, 764, 733, 936) | clean: centre from the blank right end of the Greatsword row |
| slot.png | 178 x 168 | L14 T14 R14 B14 | up (115, 783, 259, 919) | patched: the sword sits inside the slot, so only a 9 px band of each edge is paint and the middle is the row texture |
| pause_box.png | 112 x 96 | L22 T22 R22 B22 | hud (731, 50, 841, 156) | patched: glyph removed by taking the centre from a blank corner of the box; source is small (110 px) and soft |
| pause_glyph.png | 54 x 58 | fixed piece | hud (762, 76, 816, 134) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_gear.png | 67 x 70 | fixed piece | up (470, 1545, 537, 1615) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_restart.png | 62 x 62 | fixed piece | up (125, 1673, 187, 1735) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_door.png | 51 x 74 | fixed piece | up (489, 1666, 540, 1740) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_coin.png | 57 x 49 | fixed piece | up (358, 563, 415, 612) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_skull.png | 42 x 49 | fixed piece | up (578, 563, 620, 612) | cut-out by brightness (dark plate keyed out); edges rough |
| pip.png | 29 x 30 | fixed piece | up (304, 838, 333, 868) | cut-out by brightness (dark plate keyed out); edges rough |
| divider.png | 534 x 40 | fixed piece | up (160, 462, 694, 502) | cut-out by brightness (dark plate keyed out); edges rough |
| icon_play.png | 71 x 71 | fixed piece | up (122, 1545, 193, 1616) | cut-out with a circle mask; a little gold plate shows at the rim |
| icon_weapon1.png | 128 x 119 | fixed piece | up (123, 791, 251, 910) | opaque crop with its dark backing |
| icon_weapon2.png | 128 x 118 | fixed piece | up (123, 976, 251, 1094) | opaque crop with its dark backing |
| icon_weapon3.png | 128 x 111 | fixed piece | up (123, 1160, 251, 1271) | opaque crop with its dark backing |
| icon_weapon4.png | 128 x 114 | fixed piece | up (123, 1337, 251, 1451) | opaque crop with its dark backing |
| crest.png | 552 x 146 | fixed piece | up (150, 226, 702, 372) | patched: above the frame the seal is keyed by its red; below it the frame band and panel floor stay under the laurels and fade out at the sides |

How hard the cutting was (MEASURED, my own time):
- Nine stretchable parts took about 12 of the 20 minutes: each box read by eye off a grid crop, then a second pass because my first boxes were 3 to 8 px off and a first slicing rule doubled the rivets. Nothing in the pictures says where a part starts; a painted glow hides the edge of the gold parts.
- Every plate in the painted pictures carries lettering or an icon. I never removed lettering; I took each plate's two end caps and one letter-free strip between a rivet and the first letter. Those strips are narrow: 33 px (iron), 50 px (selected tab), 60 px (unselected tab), 65 px (gold), 32 px (stat plate), 34 px (frame top edge, the laurels cover the rest). The centre of each part is that strip mirrored, then tiled.
- Clean (6): gold plate, iron plate, both tabs, stat plate, row plate. Mostly clean with a small patch (1): panel frame (inner part of the two bottom corners floored over; floor tiled from a 55 x 85 px blank spot). Patched (3): slot (cut from a filled slot; the kit sheet has ten empty slots that would cut clean, not done), Pause box (glyph removed; source only 110 px and soft), crest (keyed by colour; frame band kept under it).
- The plates are small: 77 to 107 px tall in the source and drawn 156 to 168 px tall (1.5 to 2 times larger), so they are a little soft at true size.
- Reading: yes, the generator should paint blank parts first. Cutting from finished screens works but gives narrow, soft, repeating centres and costs minutes of hand marking per part.

## Step 3. Layout (MEASURED: written in pt in compose.py, function page())
- Upright 393 x 852 pt: Pause box 48 x 48 at x 333, y 59 (top inset). Panel x 12 to 381, y 118 to 818 (bottom inset 34). Title, divider, stat plate 56, tabs 52, four rows 72 with 8 between, a rule, then RESUME 56 beside SETTINGS 52 and RESTART 52 beside LEAVE 52 as the sticky action bar.
- Sideways 852 x 393 pt, made for 393 pt of height (not the upright or computer panel shrunk): Pause box at x 745 to 793 (right inset 59), y 8. Panel x 100 to 737, y 20 to 372 (bottom inset 21). Left column 252 pt: stat plate 56, RESUME 52 full width, SETTINGS 52 full width, RESTART and LEAVE 52 side by side. Right column: tabs 52, four rows 46 with one line of small text each. The painted sideways panel used 4 stacked buttons 43 to 46 pt apart (STATED, kept_controls_judge/notes.md); here the same four buttons take three rows of 52 pt.
- Behind the panel: the painted picture itself, already dimmed, scaled to the phone's px. Leftovers of the painted panel and the old Pause box were covered with copied field (three small patches, listed in compose.py background()). The dimmed HUD behind is still the painted one.

## Step 4. Measures (MEASURED, `python3 measure.py`; "drawn metal" is the box of non-background pixels of each plate in a second render with flat magenta behind, glow and words off)

## sideways phone: 852 x 393 pt; picture 2556 x 1179 px = 3.000 px per pt; width/height 2.1679
safe area: x 59 to 793, y 0 to 372 pt
| control | layout box x, y, w, h (pt) | drawn metal on the pixels w x h (pt) | asked height | nearest control, gap (pt) | in safe area | ok |
|---|---|---|---|---|---|---|
| Pause box | 745, 8, 48, 48 | 48.00 x 48.00 | 48 | tab STATS, 36 | yes | yes |
| stat plate (read only) | 116, 92, 252, 56 | 252.00 x 56.00 | none (not a control) | - | yes | yes |
| RESUME (primary) | 116, 160, 252, 52 | 252.00 x 52.00 | 52 | SETTINGS, 10 | yes | yes |
| SETTINGS | 116, 222, 252, 52 | 252.00 x 52.00 | 52 | RESUME (primary), 10 | yes | yes |
| RESTART | 116, 284, 122, 52 | 122.00 x 52.00 | 52 | LEAVE, 8 | yes | yes |
| LEAVE | 246, 284, 122, 52 | 122.00 x 52.00 | 52 | RESTART, 8 | yes | yes |
| tab BUILD | 382, 92, 165.5, 52 | 166.00 x 52.00 | 52 | tab STATS, 8.0 | yes | yes |
| tab STATS | 555.5, 92, 165.5, 52 | 165.00 x 52.00 | 52 | tab BUILD, 8.0 | yes | yes |
| row 1 (read only) | 382, 152, 339, 46 | 339.00 x 46.00 | none (not a control) | - | yes | yes |
| row 2 (read only) | 382, 204, 339, 46 | 339.00 x 46.00 | none (not a control) | - | yes | yes |
| row 3 (read only) | 382, 256, 339, 46 | 339.00 x 46.00 | none (not a control) | - | yes | yes |
| row 4 (read only) | 382, 308, 339, 46 | 339.00 x 46.00 | none (not a control) | - | yes | yes |

| text | size (pt) | typeface |
|---|---|---|
| title | 32 | DK (Alegreya) |
| stat Time label | 12 | DK (Alegreya) |
| stat Time value | 17 | DK (Alegreya) |
| stat Gold so far label | 12 | DK (Alegreya) |
| stat Gold so far value | 17 | DK (Alegreya) |
| stat Kills label | 12 | DK (Alegreya) |
| stat Kills value | 17 | DK (Alegreya) |
| RESUME (primary) label | 18 | DK (Alegreya) |
| SETTINGS label | 17 | DK (Alegreya) |
| RESTART label | 16 | DK (Alegreya) |
| LEAVE label | 16 | DK (Alegreya) |
| tab BUILD label | 18 | DK (Alegreya) |
| tab STATS label | 18 | DK (Alegreya) |
| rows 1 to 4 name | 15 | DK (Alegreya) |
| rows 1 to 4 line | 12 | DK (Alegreya) |

smallest text 12 pt (asked 11 or more): yes; smallest button or tab label 16 pt (asked 15 or more): yes; all controls ok: yes

## upright phone: 393 x 852 pt; picture 1179 x 2556 px = 3.000 px per pt; width/height 0.4613
safe area: x 0 to 393, y 59 to 818 pt
| control | layout box x, y, w, h (pt) | drawn metal on the pixels w x h (pt) | asked height | nearest control, gap (pt) | in safe area | ok |
|---|---|---|---|---|---|---|
| Pause box | 333, 59, 48, 48 | 48.00 x 48.00 | 48 | tab BUILD, 189 | yes | yes |
| stat plate (read only) | 30, 230, 333, 56 | 333.00 x 56.00 | none (not a control) | - | yes | yes |
| tab BUILD | 30, 296, 162.5, 52 | 163.00 x 52.00 | 52 | tab STATS, 8.0 | yes | yes |
| tab STATS | 200.5, 296, 162.5, 52 | 162.00 x 52.00 | 52 | tab BUILD, 8.0 | yes | yes |
| row 1 (read only) | 30, 356, 333, 72 | 333.00 x 72.00 | none (not a control) | - | yes | yes |
| row 2 (read only) | 30, 436, 333, 72 | 333.00 x 72.00 | none (not a control) | - | yes | yes |
| row 3 (read only) | 30, 516, 333, 72 | 333.00 x 72.00 | none (not a control) | - | yes | yes |
| row 4 (read only) | 30, 596, 333, 72 | 333.00 x 72.00 | none (not a control) | - | yes | yes |
| RESUME (primary) | 30, 686, 162.5, 56 | 163.00 x 56.00 | 56 | SETTINGS, 8.0 | yes | yes |
| SETTINGS | 200.5, 688, 162.5, 52 | 162.00 x 52.00 | 52 | RESUME (primary), 8.0 | yes | yes |
| RESTART | 30, 750, 162.5, 52 | 163.00 x 52.00 | 52 | RESUME (primary), 8 | yes | yes |
| LEAVE | 200.5, 750, 162.5, 52 | 162.00 x 52.00 | 52 | RESUME (primary), 8.0 | yes | yes |

| text | size (pt) | typeface |
|---|---|---|
| title | 50 | DK (Alegreya) |
| stat Time label | 13 | DK (Alegreya) |
| stat Time value | 19 | DK (Alegreya) |
| stat Gold so far label | 13 | DK (Alegreya) |
| stat Gold so far value | 19 | DK (Alegreya) |
| stat Kills label | 13 | DK (Alegreya) |
| stat Kills value | 19 | DK (Alegreya) |
| tab BUILD label | 19 | DK (Alegreya) |
| tab STATS label | 19 | DK (Alegreya) |
| rows 1 to 4 name | 18 | DK (Alegreya) |
| rows 1 to 4 rank | 13 | DK (Alegreya) |
| rows 1 to 4 evolves | 13 | DK (Alegreya) |
| RESUME (primary) label | 19 | DK (Alegreya) |
| SETTINGS label | 17 | DK (Alegreya) |
| RESTART label | 17 | DK (Alegreya) |
| LEAVE label | 17 | DK (Alegreya) |

smallest text 13 pt (asked 11 or more): yes; smallest button or tab label 17 pt (asked 15 or more): yes; all controls ok: yes

All asked numbers are met on both shapes. Notes on reading the table:
- Tab widths of 165.5 and 162.5 pt land on whole px, so the metal reads 166 and 165, 163 and 162.
- Text size is the type size (em). Alegreya's capital height is 0.637 em (MEASURED from the font file), so 11 pt gives capitals 21 px tall at 3 px per pt and 12 pt gives 22.9 px. The Round 6 entries' test says "11 pt (33 px @3x, about 23 px cap height)" (STATED, entry.py UI61). If the test stays on capital height, the smallest Alegreya text must be 12 pt. My smallest is 12 pt (sideways row line).
- Rows and the stat plate are read only, so no touch size is asked of them.
- The Pause box sits inside the top inset on the upright phone as my task asked (y 59 to 107 pt). LR147 and SCREENS-run.md line 257 place it at y 61 to 176 audit px, about 26 to 75 pt, which is inside the 59 pt top inset (STATED there; my arithmetic). One of the two must give.

## Step 5. What I saw (MEASURED by eye: I opened both boards, both crop pairs, both composed pictures and the parts sheet)
Does it hold the look? Yes. On both boards the composed screen reads as the same game: the same iron frame with corner rivets, the seal and laurels, bevelled gold and iron plates with rivets, the glowing gold primary, gold names and cream lines. On the upright board the two are hard to tell apart at a glance.
What looks worse:
- Gold plate centre: the 65 px letter-free strip, mirrored and tiled, makes a repeating damask-like pattern across RESUME and the BUILD tab; when stretched instead of tiled it smears into streaks (first try). The painted plate has one unbroken hammered face.
- Softness: plates are 1.5 to 2 times larger than their source; edges of the bevel are softer than a native paint would be. The Pause box is the softest part.
- Lettering: the code type is sharp but flatter. A colour ramp, a dark edge and a drop shadow stand in for the painted bevel and chipped gold of PAUSED. Alegreya at its heaviest weight is rounder and more hand-drawn than the painted bracketed serif, most visible in RESUME and PAUSED.
- Glow: an even halo from two CSS shadows; the painted glow is hotter at the rim and lights the plate face.
- Panel floor: faint horizontal banding from the small tiled patch. Frame top edge comes from a 34 px strip. Two bottom corners are patched.
- Icons cut by brightness have slightly rough edges; weapon pictures carry their own dark backing.
- The dimmed HUD behind is the painted one, soft and partly inside the top inset.
What looks better:
- Sizes: every button, tab and the Pause box at the asked size on both shapes, 8 to 10 pt between controls, where the painted sideways buttons were 31 to 38 pt (STATED, kept_controls_judge).
- Sharpness of every word at any size; digits line up; the same words can be swapped for another language or a larger text setting without a new picture.
- Even spacing and alignment; the same nine parts drew both shapes with one script.
- The sideways screen is a real layout for 393 pt of height and still has room.
To close the gap:
- Blank painted parts from the generator: each plate with no words or icons, on a flat colour, at twice the drawn size (a 56 pt button drawn 168 px tall wants a part about 340 px tall) and with a wide blank centre (600 px or more), so nothing is tiled from a strip. Same for the panel floor (one large blank tile) and the Pause box.
- Text effects: two or three stacked layers (dark base, colour ramp, thin light top edge) for the title and gold names; cheap in CSS, not tried beyond one pass.
- Typeface: try a bracketed serif with flatter, more formal capitals for buttons and the title (typeface_judge also holds Vollkorn and Cinzel; not tried here).
- Glow as a painted part of its own (a blank glow plate under the gold plate) or a tuned CSS glow.

## Step 6. What the whole game needs (rough classes)
Counts (MEASURED from references/ROUND6-ENTRIES.json, group "screens" plus the one UI entry outside it): 279 screen entries, 259 pictures, 32 sheets UI55 to UI86; by shape 76 upright phone, 73 sideways phone, 65 iPad, 64 computer; by action 114 draw again, 106 edit, 59 by code. Words in the entries' name, change, keep, test and pass-in fields (a rough sweep by word, so an upper bound): panel or frame 203 entries on 23 sheets; button 151 on 20; card 103 on 15; row or list 97 on 18; focus or outline 72 on 10; tab 62 on 10; ribbon or banner 60 on 7; seal or crest 57 on 10; plate 57 on 12; bar 54 on 13; prompt or confirm 50 on 7; slot 33 on 10; pill or badge 32 on 10; joystick or steering zone 31 on 4; icon 30 on 6; scroll 28 on 9; controller or key glyph 27 on 3; select 21 on 2; map or node 17 on 3; toggle 11 on 2; slider 0 in the entries but 4 mentions in game-plan/GAME-PLAN-settings.md (toggle: 9).
Kit part classes, about 20, and where each stands:
- Exist as painted parts that cut clean enough now (10): panel or modal frame; gold primary plate; iron secondary plate; tab selected; tab unselected; stat or name plate; row plate; empty slot (kit sheet); divider flourish; seal and laurel crest (patched cut-out).
- Exist but only with words, numbers or fill painted on, so the generator should paint them blank (6): health and experience bar tracks with separate fills; boss bar and its variants (UI57); currency pills (gold, gems, kills); level-up card and the wide phone card row, with the Card Frame styles; badges (New, Evolve Ready, Weapon, Relic and the like); ribbons and banners (found weapon, victory, defeat).
- Do not exist as parts at all (4): toggle (track, knob, on and off); slider (track, knob, fill); scroll bar thumb and track at a usable size; touch steering ring and knob. Prompts and confirms need no new part (frame plus buttons).
- By code, no paint: focus ring (already by code in UI66), dim layer, rules.
- Icons: weapon, relic, currency, button and controller pictures exist in the rounds on dark backings; the composer needs them with clear backgrounds (cut by code from flat backings is easy; from textured plates it is rough, as here).
- Stays painted as art, not kit: the field behind, the world map and land views (UI70, UI71, UI81), portraits and card art, the app icon (UI55), evolution and fusion effects (UI59, UI60, UI84).
UNKNOWN: an exact part list per sheet; I did not open the other 31 sheets.

## Case against the method
- It moves the work, it does not remove it: someone must write a layout in pt for each screen and shape (two layouts here took about 60 lines), and a blank kit must be painted and cut first.
- The composed screens will look more uniform than the painted ones. That is what a shipped game looks like, but small painted touches (chips in the gold letters, a hot glow) are lost unless they are made parts or effects.
- Screens that are mostly art (map, evolution, title) gain little; only their controls and words would be composed over the art.
- One pilot on the simplest kind of screen. Cards with art, the map, and Settings with toggles are untested.
- The typeface is not ruled yet; a change of face changes every width.

## Not done
- Stats tab state, focus ring, iPad and computer shapes, the HUD behind recomposed, a second typeface, blank-part repaint (no generator allowed), exact per-sheet part list.

---

# Job 1: typeface comparison (started 12:39 AM MT, finished 12:49 AM MT, 30 Nov 2026)

Asked by /root: same Pause screen, both phone shapes, four faces, same lettering treatment, boards and a crop sheet, then a pick.

## What I ran (MEASURED = I ran it and read the output)

- `python3 compose_faces.py A B C D E` writes `out/faces/pause_{sideways,upright}_{A..E}.png` (2556x1179 and 1179x2556 px), the metal-only renders and `out/faces/measure_{shape}_{key}.json`.
- `python3 boards_faces.py` writes `out/faces_board_upright.jpg`, `out/faces_board_sideways.jpg`, `out/faces_crops_upright.png`, `out/faces_crops_sideways.png` (1 px = 1 phone px).
- Font files: `/home/user/workspace/dk_decisions/round7/typeface_judge/fonts/` (all SIL Open Font License, licence text beside each file. STATED by typeface_judge, I saw the OFL files).

## The faces

| Key | Title, buttons, tabs, names, numbers | Small text | Weights |
|---|---|---|---|
| A | Alegreya | Alegreya | title and labels 900, names 800, numbers 700, small 500 |
| B | Vollkorn | Noto Sans | 700 / small 400 |
| C | Noto Serif | Noto Sans | 700 / small 400 |
| D | Gelasio (my choice) | Noto Sans | 700 / small 400 |
| E (extra, crop sheet only) | Vollkorn | Vollkorn | 700 / small 500 |

Why Gelasio for D: on my candidate sheet `out/face_candidates.png` it looked nearest to the painted capitals (wide, bracketed). Cinzel was looked at and dropped: it has no lower case (small capitals instead), so it could only do the title, and its strokes are lighter than the painted PAUSED.
Why E: the painted small text is a serif. E shows what the pick looks like if the small text stays in the serif family.

Same pt sizes in every face. Sideways: title 32, RESUME 18, SETTINGS 17, RESTART and LEAVE 16, tabs 18, names 15, small 12, stat label 12, stat value 17. Upright: title 50, RESUME 19, other buttons 17, tabs 19, names 18, small 13, stat label 13, stat value 19. `lnum` and `tnum` are on for the whole page.

## The lettering treatment (improved first, same in every face)

Each string is drawn three times, stacked: a dark base (stroked, moved down a little, with a soft drop shadow), a thin light top edge (moved up a hair), and the colour ramp on top. Gold labels on plates are near-black with a light lower lip, so they read as cut into the metal. Gold plates have a three-layer glow (tight pale line, mid amber, wide orange) and a soft light patch in the middle.

Two faults I made and fixed, MEASURED by opening the crop sheet each time:
1. The ramp layer was drawn under the other two (flat cream title). Fixed with explicit stacking order.
2. Old rules from the pilot were still in the page and put a pale shadow over the button labels (washed brown labels). Removed. Labels are now near-black, as painted.

## What I saw (MEASURED: I opened both boards and both crop sheets)

- Title. Painted PAUSED is a bold, medium-width serif with wedge serifs. A (Alegreya 900) is much too heavy and has a cut-paper look; it is the furthest. B and C are both close. D is clearly wider than painted. B has the painted wedge serifs and slight slant of stress; C is more regular and its capitals are taller.
- Button and tab labels. All four read cleanly on the gold plate. Painted labels are a little heavier than B, C and D and lighter than A.
- Row names (mixed case, gold). B, C, D all close to painted. A is heavier.
- Stat numbers. All are lining and fixed-width. B's and D's are closest in shape to painted; C's are larger.
- Small text. Painted small text is a serif. A and E keep that. B, C and D use Noto Sans, which is plainly a different voice from the painted pictures but is the easiest to read: bigger lower-case letters, open shapes.

## Numbers (MEASURED)

Title ink, measured on the pictures by counting gold pixels (threshold-sensitive, so read it as rough):

| | Painted | A | B | C | D |
|---|---|---|---|---|---|
| Share of the title box that is ink (weight) | 0.40 | 0.67 | 0.43 | 0.42 | 0.38 |
| Width of PAUSED at 50 pt, pt | 198.8 (cap height 32.8) | 186.2 | 195.7 | 206.4 | 227.9 |
| Width divided by the face's capital height | about 6.1 | 5.84 | 5.79 | 5.78 | 6.58 |

Capital height and lower-case height from the font files (OS/2 table), times size, times 3 px per pt:

| Small text face | Cap height ratio | Lower-case height ratio | Cap px at 11 pt | at 12 pt (sideways smallest) | at 13 pt (upright smallest) | Lower-case px at 12 pt |
|---|---|---|---|---|---|---|
| A Alegreya 500 | 0.637 | 0.452 | 21.0 | 22.9 | 24.8 | 16.3 |
| B, C, D Noto Sans 400 | 0.714 | 0.536 | 23.6 | 25.7 | 27.8 | 19.3 |
| E Vollkorn 500 | 0.676 | 0.458 | 22.3 | 24.3 | 26.4 | 16.5 |
| (Noto Serif) | 0.714 | 0.536 | 23.6 | 25.7 | 27.8 | 19.3 |
| (Gelasio) | 0.693 | 0.481 | 22.9 | 24.9 | 27.0 | 17.3 |

The smallest text on my Pause screen is 12 pt sideways and 13 pt upright, not 11 pt. LR125 asks for about 23 px capitals at 11 pt (STATED in typeface_judge notes): only Noto Sans and Noto Serif reach that at 11 pt.

Overflow (text against its box; for a button the box is the plate less 8 pt each side):

| | A | B | C | D | E |
|---|---|---|---|---|---|
| Upright | none | none | none | none | none |
| Sideways | none | none | RESTART label 0.05 pt past the 8 pt margin | RESTART label 3.84 pt past the margin | none |

No text leaves its plate in any face. B has 2.4 pt to spare on the sideways RESTART button (122 pt wide, icon, 16 pt label, 73.6 pt of text). So a half-width sideways button with an icon holds about 7 capitals in Vollkorn Bold at 16 pt. This holds for the whole game: longer words need the full-width button, no icon, or 15 pt.

Widths of the same strings, sideways, pt: RESUME 18 pt: A 72.3, B 77.1, C 79.5, D 87.6. SETTINGS 17 pt: 82.1, 84.7, 89.0, 95.9. "Knight's Lance" 15 pt: 93.5, 104.8, 110.7, 114.4. Small line "Rank 1 Evolves Greatsword or Spiked Flail" 12 pt: A 226.4, Noto Sans 253.1.

## Answers

- Closest to the painted lettering: B, Vollkorn Bold (weight 0.43 against painted 0.40, wedge serifs, same kind of lower case). C is close in weight and width but more regular. D too wide. A too heavy.
- Reads best at the smallest size at arm's length: Noto Sans (B, C, D): lower-case letters 19.3 px at 12 pt against 16.3 px (Alegreya) and 16.5 px (Vollkorn).
- My pick: B, Vollkorn Bold with Noto Sans for small text.
- The case against B: (1) Noto Sans is not what the painted pictures show; small lines in a sans change the voice of the game a little. E keeps the voice but its lower-case letters are 14% smaller, and at 11 pt its capitals are 22.3 px, under the 23 px LR125 asks. (2) Vollkorn's capitals are lower than Noto Serif's, so at the same pt size its labels look a size smaller; to match the painted title height (32.8 pt capitals upright) the title wants 48 or 49 pt, not 50. (3) Its digits are old-style and not fixed-width unless `lnum` and `tnum` are switched on everywhere, including in Unity. (4) The comparison is one screen with short English strings; long words and other languages are UNKNOWN.
- A middle road /root may want: Vollkorn Medium for small text at 13 pt and above, Noto Sans only below 13 pt. Not tested beyond the E row.

## Job 2: the tool (finished 1:07 AM Mountain Time, Nov 30, 2026)

Folder: `/home/user/workspace/dk_decisions/round7/compose_tool/` (to be committed by Project Planner as `research/round7/compose/`). Nothing pushed, nothing committed, no file under `tdr_r6`, `tdr` or `r6_drafts` changed. No picture generator used.

What is in it:

- `compose.py` (349 lines): layout file in, picture + metal-only render + measures out; checks itself; exit 0 pass, 1 miss, 2 input could not be read.
- `rules.json`: the four shapes and the LR223 / LR125 numbers. `styles.json`: typeface files, named text styles, lettering treatments, effects, states made by code.
- `parts/`: 24 part pictures and `parts.json` (slice margins). `fonts/`: Vollkorn and Noto Sans with their OFL texts. `art/`: proof art.
- `layouts/`: five proof layouts. `proof/`: `make_art.py`, `make_layouts.py`, `check_metal.py`, `bad_example_upright_phone.json`.
- `out/`: the proof pictures, metal renders, touch pictures and measures (38 MB).
- `README.md`: install lines, how to run, every key of the layout file, parts.json, styles.json, the checks and where each number comes from.

Commands run (in the tool folder) and what they printed (MEASURED):

```
python3 proof/make_art.py
python3 proof/make_layouts.py
python3 compose.py layouts/*.json --touch                    -> exit 0
  PASS  levelup_upright_phone  1179x2556 px  7 controls, 24 texts, 20 checks
  PASS  pause_computer  1920x1080 px  7 controls, 25 texts, 13 checks
  PASS  pause_ipad  2048x1536 px  7 controls, 25 texts, 20 checks
  PASS  pause_sideways_phone  2556x1179 px  7 controls, 25 texts, 20 checks
  PASS  pause_upright_phone  1179x2556 px  7 controls, 25 texts, 20 checks
python3 compose.py proof/bad_example_upright_phone.json --touch   -> exit 1, 17 MISS lines
python3 compose.py layouts/nothing.json                      -> exit 2 ("cannot read ...")
python3 proof/check_metal.py out/<each proof>                -> 7 blocks of metal found for 7 controls on each of the five proofs
```

The run also works from another folder (run from `/tmp` with full paths: exit 0).

The first run found a real miss by itself (MEASURED): on the level-up screen "Evolves Greatsword or Spiked Flail" at 12 pt was 212.02 pt wide in 209 pt of room, over by 3.02 pt. I widened the text column by 5 pt (text x 127, room 214 pt) and it passed. A second test layout with three lines of words in a two-line box gave "over by 12.66 pt down (3 lines, 2 allowed)", and a text box ending at y 830 gave a safe-area miss (exit 1).

The 17 misses the tool reports on the layout that is wrong on purpose (MEASURED): label wider than its button (195.89 pt in 84 pt of room), button label 14 pt, text 10 pt, capital height 7.14 pt, a second overflow, Pause box 40 by 40 and outside the safe area (y 26), primary 100 by 50, tab 80 by 44, touch rectangles under 48, gap of 4 pt between two buttons, two icon controls whose 48 by 48 touch rectangles overlap by 18 pt.

Drawn sizes, read from the pixels of each metal-only render by the tool and again by `proof/check_metal.py` with scipy (MEASURED, both agree to the pixel; pt):

| shape | Pause box | RESUME (primary) | SETTINGS | RESTART / LEAVE | tabs | smallest gap | smallest text, capital height |
|---|---|---|---|---|---|---|---|
| upright phone | 48 x 48 at 333, 59 | 163 x 56 | 162 x 52 | 163 x 52 / 162 x 52 | 163 x 52, 162 x 52 | 8.0 | 13 pt, 27.8 px |
| sideways phone | 48 x 48 at 745, 8 | 252 x 52 | 252 x 52 | 122 x 52 each | 166 x 52, 165 x 52 | 8 | 12 pt, 25.7 px |
| iPad | 48 x 48 at 966, 37 | 270 x 56 | 270 x 52 | 270 x 52 each | 161 x 52 each | 8 | 13 pt, 18.6 px (2 px per pt) |
| computer (1 px per pt) | 64 x 64 at 1836, 46 | 378 x 78 | 378 x 73 | 378 x 73 each | 226 x 73, 225 x 73 | 11.22 (drawn boxes) | 18.2 pt, 13.0 px |
| level-up, upright phone | none | none (see flag b) | four iron buttons 173 x 52 and 172 x 52 | | three tapped cards 353 x 128 | 8 | 11 pt, 23.6 px (Noto Sans) |

A width such as 162.5 pt is drawn as 163 and 162 pt because the plates land on whole pixels; the tool allows 1 px.

What I saw when I opened the pictures (all opened at 590 px wide for the phones and 1400 px wide for the wide shapes, plus crops at full size):

- `out/pause_upright_phone.png`: same screen as the pilot. Gold PAUSED under the red seal and laurel, stat plate, gold BUILD tab with a focus ring, grey STATS tab, four rows with weapon pictures, gold RESUME with a glow, three iron buttons. Nothing clipped.
- `out/pause_sideways_phone.png`: two columns inside one frame. Left: stat plate, wide gold RESUME, SETTINGS, then RESTART and LEAVE side by side. Right: two tabs and four one-line rows. The Pause box sits top right, dimmed.
- `out/pause_ipad.png` and `out/pause_computer.png`: a centred two-column panel. Left: stat plate, RESUME, SETTINGS, a thin gold rule, then RESTART and LEAVE at the bottom, apart from the first two. Right: tabs and four rows. The painted HUD of UI19 shows dimmed round the panel. On the first try RESTART and LEAVE followed SETTINGS directly and left an empty block at the lower left; I moved them down to line up with the last row.
- `out/levelup_upright_phone.png`: a dark header plate with seal, laurel and gold LEVEL UP; a build strip with 6 + 6 slots; three parchment cards, each with its painted picture tile on the left (ring of fire, sword, whetstone), a small kind line, the name in dark Vollkorn, rank, words, and the evolves line; four iron buttons two by two with a two-line caption under each. First try: the title sat on the laurel, and the parchment showed vertical light and dark bands and a brown square at each inner corner (my card cut tiled a patch whose tone drifted). I moved the title down, took the slow tone drift out of the parchment tile, feathered the painted corners into it and set the card to repeat instead of stretch. Second look: even parchment, no bands, no squares.
- The metal renders: only plates on magenta, no glow, no labels. The touch pictures: one cyan outline on every control, none touching another.
- `out/bad_example_upright_phone.png`: the label "RESUME THE RUN NOW" runs out of both ends of a short gold button; the touch picture shows the two small icon rectangles overlapping.

Flags for Project Planner:

- (a) Where the Pause box goes. LR147 gives the sideways Pause box 2261 to 2405 px wide, which is x 753.7 to 801.7 pt at 3 px per pt (my arithmetic). With a right inset of 59 pt the safe area ends at x 793, so that box reaches 8.7 pt into the inset. On the upright phone the painted Pause box of UI19-3 sits at about y 25 to 56 pt (MEASURED on the picture scaled to 1179 x 2556), inside the 59 pt top inset. The tool's proofs place it inside the safe area (upright 333, 59; sideways 745, 8). A ruling on which wins is needed.
- (b) LR223 makes a gold button a primary: 120 pt wide or more. Reroll, Hold, Banish and Skip cannot stand in one row as four gold buttons on the upright phone: 4 x 120 + 3 x 8 = 504 pt against 353 pt of room. The proof draws them as iron (secondary) buttons two by two. Whether the level-up tools are primary or secondary is a design question, not settled here.
- (c) Not in the plan (my search of `game-plan/`): the iPad safe area (I use top 24, bottom 20 pt) and a pt scale for the computer (I use 1 px per pt, no touch rectangles, the iPad numbers for drawn sizes). The phone safe areas (upright top 59, bottom 34; sideways left and right 59, bottom 21) are the pilot's values; I did not find them in `game-plan/` either. All are single lines in `rules.json`.
- (d) The capital-height floor of 7.5 pt (22.5 px at 3 px per pt) is MY READING of LR125's "about 23 px". At 11 pt Noto Sans gives 7.85 pt (23.6 px) and passes; Vollkorn gives 7.44 pt (22.3 px) and misses. So with this floor, 11 pt text must be Noto Sans, and Vollkorn starts at 12 pt (8.11 pt).
- (e) States made by code (disabled, pressed, dimmed as filters; the focus ring) are MY PROPOSAL. No plan line gives them. Painted state parts can replace them through `states` in parts.json.
- (f) The proof art is borrowed: UI19 fight fields (a lord-ring scene with its painted HUD), and picture tiles and a parchment card cut from UI21-3 m3. The card cut is a proof, not the LR143 card face as a kit part.
- (g) Sizes are checked as "N or more" (LR223: "Where a plan table gives a larger size, the plan's size stands"). If a height must be exact, that is a one-line change; UNKNOWN which is wanted.

The case against (what this tool does not prove):

- It checks sizes, gaps, safe area and overflow. It does not check contrast (LR143 asks 4.5 to 1 on the card), colour, or whether the screen reads well. A person still opens each picture.
- It is proved on two screens (Pause on four shapes, level-up on one). Screens with scrolling lists, long translated strings, portraits or a map are not tried.
- Chromium places the letters. Unity will place them a fraction of a pt differently, so the overflow numbers are a guide for the build, not a guarantee.
- The kit parts are cuts from painted pictures, with middles that repeat or stretch (the wide gold RESUME plate on the iPad and sideways phone shows its texture repeating). Blank parts painted for nine-slice use will look better; the tool only needs them dropped into `parts/` with their margins.
- The computer shape passes easily because 1 px per pt on 1920 px is a guess; with another scale the same layout could miss.
