# Pause (UI61): reference against composed, Text size 100%

Written 9:30 PM MT, brought up to the new pictures 10:08 PM MT, Mon Nov 30, 2026, by the pause layout writer. Sheets in this folder (11), all opened.
Composed pictures: all 17 from the render of 9:56 PM MT (make exit 0, lint 0 misses on 17 layouts); the 11 sheets were made again from them at 10:07 PM MT and the differences below checked against them. `pause_key_caps` has no reference on any shape.
Measures are MEASURED on the sheets (sheet px divided by the sheet's px per pt) and are rough, within about 2 pt.

References: computer `UI61-1_m1b` (Build), `UI61-1_m1a` (Stats), `UI66-1_m3_c` (focus on a tab); iPad `UI61-2_m1b`, `UI61-2_m1a`, `UI66-2_m3_c`; upright `UI26-3 m1` (Round 5, Build), `UI61-3_m1a take 2` (Stats; 934 by 1684, not the phone's aspect, so its sizes read about 1.2 times too large on the sheet); sideways `UI26-4 m1` (Round 5, Build), `UI61-4_m1a take 2` (Stats), `UI66-3_m3_c`.
No reference: `pause_upright_scrolled`, `pause_key_caps` (all shapes), `pause_focus_tab` upright. Each carries over the Build reference of its shape; the scrolled moment is the same panel with the list moved.

Letters: R a ruling says so; F a floor cannot be held otherwise; C the plan corrects the painting's content; K the kit lacks the piece; B to be rebuilt to the reference.

## Arrangement

1. B. Title. Reference, all four shapes: the crest straddles the panel's top edge, PAUSED is centred over the whole panel, a divider with a diamond stands under it. Composed: no divider on any shape; on the sideways phone no crest, and the title heads the left column (my proposal of 7:17 PM).
   Rebuild: the title banner over the whole panel on every shape, the sideways phone too. Need: the library's title banner as one part (crest, title, divider) and its height per shape.
2. C. Numbers plate. Reference: three cells (Time, Gold so far, Kills). Composed: four, with Hits taken (`run.pause.stat_hits`; RULINGS-6 R29). The plate's look still stands.
3. B. Build row, rank. Reference: marks and `Rank N` on one line at the left under the name (iPad `UI61-2`: marks under the art inside the tile, `Rank N` under the name). Composed: marks over `Rank N` at the row's right end.
   Rebuild: one left column beside the tile: name, then marks and rank on one line, then the partner line. Need: nothing new, or the shared card part if G2R-13 gives one.
4. C. Build row, weapons. Composed adds a `Damage dealt` line (`run.pause.stat_damage`; SCREENS-run.md 1294: `live damage dealt this run for weapons`). Reference has none.
5. B. Build rows in view, upright phone, iPad, computer. Reference: four rows in view, none cut, rows about 62 pt on the upright phone. Composed: rows 79.5 pt (weapons) and 103 pt (relics, upright); the upright phone shows three and scrolls (389 pt of rows in a 316 pt window).
   Rebuild: with the rank inline (line 3) the row is art beside three lines; the damage line goes to the right end where the rank stood. Need: the row plate's inset and the line sizes from G2R-13.
6. F. Build rows, sideways phone. Reference rows are about 47 pt high with the partner line at about 9 pt; `text_min` is 11 pt and the `fine` role is larger. Composed rows 79.5 and 86.5 pt, three in view (356 pt in a 259 pt window; R30 lets it scroll).
7. R. Actions, upright phone. Reference (Round 5): two rows of two with icons. Composed: two rows of two, words only (G2R-5 point 4 (b); its measure: with icons 117.4, 117.6, 112.2, 80.5 pt against a 96.2 pt run). I would take the icons back if G2R-13 changes the button kinds or the icon's step.
8. C. Actions, upright Stats reference (`UI61-3 take 2`): three stacked full-width buttons, the third `ABANDON RUN`, no numbers plate, no HUD. Composed keeps the plan's four actions and the plate (SCREENS-run.md Screen 12; R33).
9. F. Actions, sideways phone. Reference: four stacked with icons, each about 35 pt high; `touch_min` is 48 pt and the button heights are 52 pt. Four at 52 with three gaps of 8 are 232 pt; with the numbers plate (52), the title and the panel's inset that is over the 357 pt design box. Composed: RESUME, SETTINGS, then RESTART beside LEAVE, all with icons.
10. F. Panel, sideways phone. Reference panel is smaller than the screen (about 535 by 325 pt) with the HUD seen around it. Composed takes the design box whole (734 by 357 pt): the rows and buttons of lines 6 and 9 do not stand in less.
11. B. Panel, computer and iPad. Reference: about 1180 by 820 px on the computer and about 77% of the iPad's width, filled to its foot. Composed: about 1000 by 760 px, and narrower on the iPad, with empty room between the numbers plate and RESUME.
    Rebuild: the panel at the painted share; the four actions at the painted height (about 72 pt on the iPad against 53) and spread over the column, so no void. Need: button heights per shape from G2R-13.
12. R. Caps and legend. Composed shows the tab caps (Q and E, LB and RB) and a legend at the foot when keys or a controller were used last (RULINGS-6 M25). Reference shows none.
13. B. Stats rows. Reference: label at the left, value at the right, no icons, about 13 pt pitch on the sideways phone. Composed: an icon before each label. On the sideways phone the pitch is F (label_min 15 pt), the rest B.
    Rebuild: label and value only, at the painted sizes. Need: the lead's word that the icons go (they came from KIT-GAP G5, the family `icon.stat.*`).
14. B. HUD under the panel. Reference: dimmed and sharp. Composed: dimmed and blurred (`styles.json` `dim_layer.blur` 3).
    Rebuild: not mine. Need: the library's dim layer without the blur, or a ruling that keeps it.

## Size and weight

15. B. Button words. Reference about twice the composed size on the iPad and the computer (iPad RESUME capitals about 26 pt against 13; button about 72 pt high against 53). Close on the upright phone.
    Rebuild: sizes from G2R-13; no change of mine beyond the heights.
16. B. Title. Reference 1.2 to 1.6 times the composed size, by shape.
    Rebuild: comes with the title banner (line 1).
17. B. Tab words. Reference about 1.8 times (upright BUILD capitals 22 px against 12 on the sheet), dark on the selected plate.
    Rebuild: the tab label size from G2R-13 (`tab_label_sizes_pt`).
18. B. Item names. Reference about 1.5 times on the computer and the iPad; close on the phones.
    Rebuild: the name role's size per shape from G2R-13.
19. B. Stats words. Reference: labels in the serif, heavy; values in the serif, gold; both larger. Composed: labels in the sans, values in the number face.
    Rebuild: label and value roles as painted. Need: the roles named in G2R-13.
20. B. Partner line and rank. Reference: about the same size as each other, both light. Composed: the rank is heavier and stands apart. Goes with line 3.

## Trim

21. K. Crest. The kit's leaves are fatter and paler than the painted sprigs and the seal has no star (KG7; `panel.crest`).
22. B. Divider with a diamond under the title: missing on every shape.
    Rebuild: with line 1. Need: the divider in the banner part.
23. K. Selected tab. Reference: a hammered gold plate with rivets and a large dark word. Composed: a gold pill inside an iron frame (the kit's tab piece).
24. K. Row plate. Reference: one thin gold line. Composed: `plate.row`, a heavy double frame, which also costs the row about 8 pt of height.
25. K. Gold and iron buttons. The kit's faces are flatter with a thinner rim (LOOK.md, `kit_vs_ref_h.png`).
26. B. Art tile. Reference: a thin upright rule between the tile and the words. Composed: none.
    Rebuild: a rule at the tile's right. Need: an upright rule in the row part, or leave to draw one.
27. K. Placeholders in view: `icon.hits_taken`, ten `icon.stat.*` (seven not drawn).
28. R. Scroll bar on the upright and sideways phones (R30). Reference has none since nothing scrolls there; it goes on the upright phone if line 5 holds four rows.
29. K. Rank marks. Reference: four-point stars, only the ranks held are drawn. Composed: the kit's diamonds, filled and empty (`pips.diamond.*`), which also tell the top rank.
30. B. Relic rows on the upright phone keep room for a partner line of two lines (103 pt), so a short partner leaves a void under it (Gilded Spurs).
    Rebuild: goes with line 5; each row as tall as its own words where the reference's four rows then stand. Need: nothing new.

## After G2R-13 Part 1 (added 10:23 PM MT)

Sizes are the table's named values (points 7 and 13), read from the library after its stamp, never typed in. Figures in brackets are upright phone, sideways phone, iPad, computer. Heights worked out here are PROPOSAL arithmetic from the table, not measures.

Each B line, the part and the size:
- 1, 16, 22. Head of the first form (point 20): the seal on the panel's top edge lapping 0.35 of its height, PAUSED under it in gold `display` by fit (46, 34, 64, 77; point 8), the rule with a diamond under it. Seal 57, 43, 80, 97 (point 21). On every shape; the sideways phone is OPEN 1.
- 3, 20. Rank in the left column under the name: pips 14, 14, 21, 26 at a pitch of 19, 19, 28, 36 (point 31) and `Rank N` in `small` Bold on the same line; the partner line in `small` Bold (helper line; point 6). Name in `name` (18, 18, 26, 42).
- 5, 30. Row: `plate.row` with point 39's insets; three single lines at 1.1 times their size (point 10): 18 + 14 + 14 gives about 51 pt of words on the phones, about 62 pt with the insets, the painted height. Upright phone: head about 95, plate 52, tabs 52, actions 116, so about 350 pt for the list: four rows (272 pt) stand. Each row as tall as its own words; the partner on one line at `small`. Where the weapon's damage goes is OPEN 3.
- 11. Buttons: RESUME `main` (56/32, 52/28, 80/38, 102/56), the others `second` (52/28, 48/24, 68/30, 96/45), point 13; the words by the plate's ladder (point 14), one step for the group (point 16). iPad column: 80 + 3 x 68 + gaps, about 320 pt; computer 102 + 3 x 96 + gaps, about 440 px: the void closes. The panel's width is OPEN 4.
- 13, 19. Stats rows: label in `label` (20, 18, 26, 32), value in `value` gold (16, 16, 22, 34), both Vollkorn Bold (point 6), no icons. Whether the label may be smaller on the upright phone is OPEN 5.
- 14. The dim layer without blur, lighter over live play (working 45%; point 34); the HUD's readouts above the dim at full strength, the Pause box under it (point 35). Library part; my module passes nothing.
- 15. Button words: point 13 and 14, as line 11. On the upright phone two rows of two stand with words only, about step 0.72 (K, point 15: the kit's rivets), line 7 stays R.
- 17. Tab words: `tab` (52/18, 48/18, 60/26, 72/35), point 13; side room by point 17.
- 18. Names: `name`, point 7.
- 26. Picture tile with one thin rim and no second frame (point 29); the upright rule beside it as a hairline. K until the kit's well has the thin rim.

My proposals in `pause.py` (12):
- Fall (point 2): 3 in part (the icons on the Stats rows; one column stays, it is painted); 5 (no crest on the sideways phone); 6 (rank beside the name at the right, damage under the name); 9 (PAUSED heading the left column on the sideways phone).
- Stand as R: 4 (caps and legend, M25); 7 for the upright phone (G2R-5 point 4 (b) with points 14 to 16).
- Stand as F: 7 for the sideways phone (RESTART beside LEAVE) and 8 (the panel takes the design box whole), both in OPEN 2.
- Match the painting or have no painting: 1 (no X), 2 (no stat tags), 10 (focus on a tab on the upright phone), 11 (the scrolled moment's twelve items), 12 (Time without an icon).

Questions left: `OPEN.md` in this folder.
