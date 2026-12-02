# The K measure table: how large each piece of the nine K pictures is drawn

Made by `research/round7/compose/k-measure/k_measure.py` (look DIFF collator) at 8:58 PM MT, Tue Dec 1, 2026 (clock read). It is owed to the reference chat by Project Planner (his Mail 20, 5:50 PM MT, Dec 1, point 7; the order is `research/round7/lead/mail/p192/TO-look_diff_collator-k-measure.md`, and his mail of 7:21 PM MT, Dec 1 with the cutter's list of what a K table carries). It rebuilds from the files below, renders nothing for the numbers and decides nothing.

- Commit: none yet; the snapshot instead: round 2, epoch 1796181000 (8:10:00 PM MT, Dec 1, 2026); `compose.py` md5 49ac4d01ed32acf64c3f671e9a49bcfd; `parts/parts.json` md5 f8e2d7fc438f54402874336df9826149 (MEASURED by Project Planner, his mail of 8:10 PM MT).
- The tree as this run read it (MEASURED here at 8:58 PM MT, Tue Dec 1, 2026): `compose.py` md5 `49ac4d01ed32acf64c3f671e9a49bcfd`, written 7:26 PM MT, Dec 1; `parts/parts.json` md5 `f8e2d7fc438f54402874336df9826149`, written 7:26 PM MT, Dec 1.
- The composed picture is lossy (WebP at quality 92, MEASURED in `compose.py`: its save call), and no exact reading of a seam rests on it. The exact reading rests on the piece as the tool lays it before ink and glow, which the tool does not emit yet: every field that needs it reads `not emitted yet`.
- Coordinates. On a laid raster x counts the columns from 0 at its left edge and y the rows from 0 at its top. A boundary at x n lies between column n minus 1 and column n. Every interval is half-open: `[a, b)` holds a and does not hold b. A px of the composed picture is the origin px of the element plus the px of the raster, where the origin and the box are on whole px and nothing in the column of what stands between says otherwise.
- The positions of seams, joins, folds and repeats in this record are arithmetic: they are worked out from the size of each case with the steps of `plate()` and `frame()` in `compose.py` (and `unit_run()` for a plate with a `unit`). They are not read from a picture. Three of them are proved on pixels below (one fold, one join, one cap), each with a cut.
- `k_measure.tsv`: 1356 lines. One line is one real case: a piece, a shape, a Text size and one bound (least width, greatest width, least height, greatest height), with the one draw that holds it. 384 cells (piece id, shape, Text size); 324 draw their piece (1296 cases); 60 do not (one line each).
- `k_ties.tsv`: 52502 lines. Every draw that ties at a bound, the named one marked.
- `cuts/`: 83 cuts of a least or a greatest draw, and 3 cuts for the three proofs.
- `k_seams.tsv`: 3457 lines for 495 lays. One line per seam, join, fold or place where none is laid, of every lay a case of `k_measure.tsv` names by its lay key.
- `laid_larger.tsv`: 72 lines. Every piece that a layout lays larger than it is painted.
- `sizes_panel.gold.tsv`: 195 lines. Every draw of `panel.gold`, the largest first, with the darkest word laid on it.
- `rasters.tsv`: 76 lines. The composed picture of each case that has a cut and of the three proofs, with its bytes, SHA-256 and md5; each is kept here byte for byte under `rasters/` (37.2 MB). The pictures of the draws that tie are not kept here; they stand by layout in `k_ties.tsv`.
- SHA-256 stands in `k_measure.tsv` for the kit picture, the composed picture, the layout file, the measures file and the cut of each case. Composed pictures are named by hash, never compared byte for byte between two runs: MEASURED by Project Planner (his mail of 7:19 PM MT, Dec 1, 2026), the tool gives two different pictures from one layout file run after run.

## What it holds

- For each kit piece of K02, K03, K06, K07, K17, K20, K21, K29 and K30, on each of the four shapes at Text size 100%, 125% and 150%: the draw with the least width, the draw with the greatest width, the draw with the least height and the draw with the greatest height. Each is one draw of one element in one layout, with its own width and height together. No width of one draw stands beside the height of another.
- Per case: the row key; the shape by its word and by its name in the tool, its size in pt and px and its device scale; the Text size; the drawn width and height in pt; the raster width and height in px as `compose.py` rounds a draw (pt times the device scale, rounded, at least 1); the origin of the element's box from the top left of the screen, in pt and px; the module, the moment, the screen as the measures file words it, the layout file and the measures file; the element's name; how many draws tie at that bound and in how many layouts.
- How the tool draws the piece, from `dk_compose/parts/parts.json`, in the kit picture's own px: kind, slice or caps, run, `slice_pt`, band, well and every other key; the kit picture's repo path, size and md5. The kit picture is the 1 to 1 asset; it is named, not copied.
- Where the seams, folds and repeats of the case fall (column `case: laid`). These are worked out by this tool from the size of the case with the arithmetic of `plate()` and `frame()` in `compose.py` (read at 7:26 PM MT, Dec 1; `plate_run_from` is `ends`). They are not read from a picture. Positions are px of the raster from the left or the top of the element. Beside it stand the tool's own notes for that part in the measures file (MEASURED by `compose.py`), with double quotation marks written as single ones.
- A cut of the composed picture at the least and at the greatest draw of each piece over all its cells, taken by the pixels drawn: the picture's own pixels, no resampling, 12 px of ground around the element's box, saved without loss in `cuts/`; the picture it is cut from is named with its md5.

## How it is made

- The id of a kit piece in the tool is read from the `made` line of `parts.json` (`kit piece <part>/<piece> (...)`). Where no `made` line names the piece, the ids alike in name are measured instead and the row says so (see What does not fit).
- The sizes. MEASURED by `compose.py`, STATED in each measures file's `parts` list: how often a part is drawn in that layout, its narrowest draw and its widest (the least and the greatest of the pairs width, height; each is one draw). That list is the truth for what was drawn, and it names two draws only. The boxes of every draw, with the element's name and origin, come from the layout: the layout file on disk where it is for the same Text size (`make.py` keeps one file per moment and shape, written again for each size), else the layout built again in memory from today's screen module. Boxes are taken only where they give the tool's own narrowest and widest for every one of these parts in that layout.
- Share. Project Planner counts 3,774 layouts. MEASURED here at 8:58 PM MT, Tue Dec 1, 2026: 1295 layout files of 49 screen modules, which at three Text sizes is 3,885 (the difference from 3,774 is UNKNOWN to me). Measures files read: 3818, which is 101% of 3,774. Of these, 3818 also have boxes that agree with the tool (3818 from the layout file). A further 6 layout files have no measures file at their own Text size: their boxes stand alone (a line's source then reads `boxes alone`), so the sizes come from 3824 layouts at a Text size, 101% of 3,774.
- Not whole: 0 measures files have no layout file at their Text size, and 0 have one that does not give the tool's sizes (the module changed since the picture). For those the tool's two draws stand; a draw between them is not seen, so a least or greatest height may lie in a draw that is not named, and the line says so under `bounds whole`. No layout was built again.
- Layout files that could not be read: 0.
- The shapes, from the measures files: upright phone (`upright_phone`) 393 by 852 pt, 1179 by 2556 px, device scale 3 px per pt; sideways phone (`sideways_phone`) 852 by 393 pt, 2556 by 1179 px, device scale 3 px per pt; iPad (`ipad`) 1024 by 768 pt, 2048 by 1536 px, device scale 2 px per pt; computer (`computer`) 1920 by 1080 pt, 1920 by 1080 px, device scale 1 px per pt.
- Where several draws tie at a bound, one is named (one whose element is known and whose picture is on disk, then by name); all of them stand in `k_ties.tsv`.
- Paths of layout files, measures files and pictures are given from the top of `dk_compose`; a file in Project Planner's folder is named by its repo path, `research/round7/lead/...`.
- The round: `research/round7/lead/farm/r2`. A picture is of the round where the round's `farm_pic` holds its mark (`receive.py` sets it when it writes a picture from the farm) or where its set is read from the round's `held` folder: 3818 of the 3818 measures files read; 8 sets are read from `held` in place of the local ones of the same name, and 0 from the copies of the 100% run that the round keeps aside (its `extra_` folders), where the name in `out/` is not of the round. Cases whose picture is not of the round: 1 of 1296. Text sizes the round has sent whole (as this run was told): 100%, 125%, 150%. At those sizes a set whose picture is not of the round is not read: 10 (boss_bar / bar_runner_paused 1; boss_warning / warning_longest_name 1; hud / hud_ready_mark 2; land_view / level_after_abandon 1; level_up / look_heaviest_hand 4; upgrades / single_selected 1). MEASURED here: 6 sets that carry the mark of the round were written again in `out/` after the last receipt of the round (8:44 PM MT, Dec 1 by its `RECEIVED.tsv`, and 60 seconds): their files are no longer the ones the farm sent, so they are not of the round and are not read; the layout file of each is the one the round sent, so its boxes stand alone (a line then reads `boxes alone` and has no picture and no cut) (`boss_bar/bar_runner_paused_upright_phone` at 8:53 PM MT, Dec 1, `boss_warning/warning_longest_name_computer` at 8:48 PM MT, Dec 1, `hud/hud_ready_mark_computer` at 8:47 PM MT, Dec 1, `hud/hud_ready_mark_upright_phone` at 8:52 PM MT, Dec 1, `land_view/level_after_abandon_upright_phone` at 8:57 PM MT, Dec 1, `upgrades/single_selected_upright_phone_t150` at 8:55 PM MT, Dec 1). MEASURED here in `research/round7/lead/farm/receive.py`: it sets no file time, so the time of a file of the round is the time it was unpacked here, not the time it was drawn.
- Moments that state their own Text size: 23 layouts, found by the `text_scale` in the layout file where it is not the size of the run that wrote the file. The tool tags the picture of such a moment by the run where the run is not 100%, so a name tagged with another size holds the lay of the size the moment states (STATED by Project Planner, his mail of 8:36 PM MT, Dec 1, 2026). Each of these moments is bound once, under the tag of its own size, by the `text_scale` in its layout file; the other names are left out: 2 (`store/text_size_125_upright_phone_t150`, `store/text_size_150_upright_phone_t125`). MEASURED here: for 1 of the names left out the layout file of that run states the size of the run and the measures file states it too (`store/text_size_125_upright_phone` at 150%): such a name is a lay at that size in its own right, not a second copy. It is left out here by the same order; whether it is bound is for Project Planner.
- Layout files kept per Text size are read first, from `research/round7/lead/farm/r2/layouts/t100` and its `t125` and `t150`: 3834 files.

## Three positions proved on pixels

The piece is laid again in memory with the steps of `plate()` and `frame()` at the size of the case and set against the composed picture at the element's box. Only a case the table names is used, where the picture can be read pixel for pixel: a plain plate or frame (not `way` 1 or 3, no `unit`, no `face_from`, no tint, no stand-in made by code), its element known, its origin and size on whole px, not turned, flipped or clipped, no dim layer, drawn after the piece now in `parts.json` was loaded; the cases with nothing laid over them first. The composed picture is WebP at quality 92, which is lossy, so a difference is never 0; a position is called PROVED where the picture fits the arithmetic at its place and fits worse beside it. x counts the columns of the raster from 0 at the element's left edge; a position x n lies between column n minus 1 and column n. Differences are in luma, of 255.

- A fold: PROVED on `card.frame.dark` (K07 `card.frame.dark.frame`), row key `K07/card.frame.dark.frame/card.frame.dark/upright_phone/125`, the draw of greatest width: 361 by 158 pt, raster 1083 by 474 px, origin x 48, y 1191 px, element `Gilded Spurs card`, `research/round7/lead/farm/r2/layouts/t125/chest/chest_overflow_upright_phone.json`, picture `out/chest/chest_overflow_upright_phone_t125.webp` (md5 `d3cbb08be098d8d206919d264e64babd`). The arithmetic puts a fold at x 541.0. Read on the picture, the bottom edge (6 rows), 24 px to each side: the columns left of a line set against the columns right of it in mirror order, for every line from x 531 to x 551 in half px. The least difference is at x 541: 1.77 of 255 in luma; at x 541 it is 1.77; the median over all the lines is 10.27. The whole piece laid again differs from the picture by a median of 1.41 of 255 over its opaque pixels. Cut: `cuts/proof_fold__card.frame.dark.frame__chest_overflow_upright_phone_t125.webp` (72 by 39 px from x 553, y 1638 of the picture; the fold lies at x 36.0 of the cut). Cases tried for this: 2.
- A join: PROVED on `section.strip.gold` (K03 `section.strip.gold`), row key `K03/section.strip.gold/section.strip.gold/sideways_phone/100`, the draw of greatest width: 201 by 36 pt, raster 603 by 108 px, origin x 459, y 369 px, element `strip GOLD`, `research/round7/lead/farm/r2/layouts/t100/victory/victory_first_clear_sideways_phone.json`, picture `out/victory/victory_first_clear_sideways_phone.webp` (md5 `1cf481333e7a50803ec457025c4ddefa`). The arithmetic joins the two ends with a cross-fade from x 288 to x 315 (the run's two ends). Read on the picture, per column, the median difference in luma over the opaque rows from the piece laid from its left end and from the piece laid from its right end. Left of the fade (x 108 to 288): 5.56 from the left end, 11.81 from the right end. Right of it (x 315 to 495): 6.89 from the left end, 1.18 from the right end. Column by column across the fade (x: left, right): 284: 1.5, 7.4; 285: 1.8, 7.1; 286: 1.6, 6.1; 287: 53.6, 42.9; 288: 53.5, 48.8; 289: 56.3, 45.7; 290: 55.2, 42.9; 291: 53.2, 44.4; 292: 54.6, 42.5; 293: 54.9, 45.3; 294: 56.7, 52.5; 295: 56.4, 54.2; 296: 58.0, 52.1; 297: 50.2, 51.6; 298: 3.5, 4.6; 299: 3.9, 3.9; 300: 4.4, 4.0; 301: 4.8, 4.4; 302: 4.8, 4.1; 303: 4.8, 3.5; 304: 4.9, 3.3; 305: 5.6, 3.0; 306: 5.5, 3.0; 307: 6.0, 2.4; 308: 6.3, 2.5; 309: 5.9, 2.4; 310: 6.2, 2.4; 311: 6.8, 2.3; 312: 7.7, 1.8; 313: 8.4, 2.2; 314: 6.4, 1.8; 315: 6.8, 1.8; 316: 7.6, 2.9; 317: 10.3, 3.2; 318: 12.7, 3.6. The whole piece laid again differs from the picture by a median of 1.23 of 255 over its opaque pixels. Cut: `cuts/proof_join__section.strip.gold__victory_first_clear_sideways_phone.webp` (107 by 132 px from x 707, y 357 of the picture; the cross-fade runs from x 40 to x 67 of the cut). Cases tried for this: 55.
- A cap: PROVED on `badge.gold` (K30 `badge.gold`), row key `K30/badge.gold/badge.gold/computer/100`, the draw of least width: 99 by 36 pt, raster 99 by 36 px, origin x 1508, y 343 px, element `Unscathed done`, `research/round7/lead/farm/r2/layouts/t100/codex_achievements/one_done_computer.json`, picture `out/codex_achievements/one_done_computer.webp` (md5 `946188e8bdaf392bdefeaf71063d0ede`). The arithmetic lays the left cap from x 0 to x 22. Read on the picture: the cap laid again at that size, set on the picture at its place and moved up to 4 px left and right; the mean over its columns of the median difference in luma over the opaque rows: -4 px: 39.78; -3 px: 33.15; -2 px: 29.24; -1 px: 18.40; 0 px: 1.76; +1 px: 14.97; +2 px: 20.68; +3 px: 16.30; +4 px: 21.67. The whole piece laid again differs from the picture by a median of 1.59 of 255 over its opaque pixels. Cut: `cuts/proof_cap__badge.gold__one_done_computer.webp` (58 by 60 px from x 1496, y 331 of the picture; the element's left edge is at x 12 of the cut and the cap's seam at x 34). Cases tried for this: 1.

## The seams of each lay

`k_seams.tsv` holds, for each lay (a piece at one raster size; the key stands on every case in `k_measure.tsv`), one line per boundary: its axis; its kind (cap seam, corner seam, a laid join of a cap to a generated run, cross-fade, fade of `unit_run()`, fold, or `none laid`); whether it is a join or a mirror, which is left out of every baseline; its position; the boundary pixel pair for a hard seam, or the interval of columns of a fade; the rows or columns it runs across; the reference intervals of the same run with every join, every mirror and the reach of the resample at a fold taken out; and the reach itself. All of it is arithmetic. The valid row spans as laid and the pixel pair as the tool lays it read `not emitted yet`.

## The greatest laid width of each piece, and its folds

For the look of Project Planner's Mail 23, point 1 (f). Per piece: the draw of greatest width over all its cells, its cut, and whether that lay holds a fold. For a plate a fold lies in its middle, between the caps: the run that `compose.py` calls its plain run, which is the plate's face. For a frame a fold lies in an edge run; the frame's face is its floor, another part, or its own middle resampled whole, or nothing. Whether a face is plain to the eye is not judged here.

| piece | K row | greatest laid width, pt (px) | layout, Text size | a fold inside the face | folds, where | cut |
|---|---|---|---|---|---|---|
| `header.plate` | K02 `header.plate.plate` | 500 by 76 (1000 by 152) | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_pick_banish_ipad.json`, 100% | yes, 1 | at x 500.00 | `cuts/K02_header.plate.plate_greatest_w__hand_pick_banish_ipad.webp` |
| `divider` | K02 `divider.divider` | 628 by 20 (1256 by 40) | `research/round7/lead/farm/r2/layouts/t100/campaign_ending/ending_ipad.json`, 100% | no | none: scaled whole | `cuts/K02_divider.divider_greatest_w__ending_ipad.webp` |
| `tooltip.pointer` | K02 `tooltip.pointer` | 16 by 8 (48 by 24) | `research/round7/lead/farm/r2/layouts/t100/settings/packs_restore_answer_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K02_tooltip.pointer_greatest_w+greatest_h__packs_restore_answer_upright_phone.webp` |
| `tooltip` | K02 `tooltip.plate` | 329 by 56 (987 by 168) | `research/round7/lead/farm/r2/layouts/t100/settings/packs_from_pause_reason_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 292.80, x 694.20; the face: not drawn by the frame | `cuts/K02_tooltip.plate_greatest_w__packs_from_pause_reason_sideways_phone.webp` |
| `section.strip.iron` | K03 `section.strip.iron` | 395.5 by 43 (1186 by 129) | `research/round7/lead/farm/r2/layouts/t150/chest/chest_peak_one_sideways_phone.json`, 150% | no | none | `cuts/K03_section.strip.iron_greatest_w__chest_peak_one_sideways_phone_t150.webp` |
| `section.strip.gold` | K03 `section.strip.gold` | 323 by 36 (969 by 108) | `research/round7/lead/farm/r2/layouts/t100/victory/victory_first_clear_upright_phone.json`, 100% | yes, 1 | at x 484.5 (the middle of column 484) | `cuts/K03_section.strip.gold_greatest_w__victory_first_clear_upright_phone.webp` |
| `node.badge` | K03 `node.badge.badge` | 44 by 44 (88 by 88) | `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_ipad.json`, 100% | no | none: scaled whole | `cuts/K03_node.badge.badge_greatest_w+greatest_h__featured_event_others_ipad.webp` |
| `bar.boss.notch` | K03 `bar.boss.notch.notch` | 4 by 22 (12 by 66) | `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_lord_ring_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K03_bar.boss.notch.notch_greatest_w+greatest_h__defeat_lord_ring_upright_phone.webp` |
| `timer.flourish` | K03 `timer.flourish.flourish` | 58.5 by 29 (176 by 87) | `research/round7/lead/farm/r2/layouts/t150/teach_captions/teach_ride_upright_phone.json`, 150% | no | none: scaled whole | `cuts/K03_timer.flourish.flourish_greatest_w+greatest_h__teach_ride_upright_phone_t150.webp` |
| `card.frame.default` | K06 `card.frame.default.frame` | 566 by 100 (1698 by 300) | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_fallback_only_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 851.50; the face: the floor `floor.parchment`, another part | `cuts/K06_card.frame.default.frame_greatest_w__hand_fallback_only_sideways_phone.webp` |
| `panel.parchment.frame` | K06 `panel.parchment.frame.frame` | 323 by 300.5 (969 by 902) | `research/round7/lead/farm/r2/layouts/t100/upgrades/first_defeat_buy_upright_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 254.07, x 715.93; left and right edges at y 452.00; the face: the floor `floor.parchment`, another part | `cuts/K06_panel.parchment.frame.frame_greatest_w__first_defeat_buy_upright_phone.webp` |
| `card.frame.dark` | K07 `card.frame.dark.frame` | 710 by 107.5 (2130 by 322) | `research/round7/lead/farm/r2/layouts/t100/packs/focus_first_card_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 510.60, x 1064.50, x 1618.40; left and right edges at y 161.00; the face: the floor `floor.iron`, another part | `cuts/K07_card.frame.dark.frame_greatest_w__focus_first_card_sideways_phone.webp` |
| `card.frame.gold` | K07 `card.frame.gold.frame` | 566 by 171.5 (1698 by 514) | `research/round7/lead/farm/r2/layouts/t100/evolve_fuse_choice/choice_closes_lines_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 453.59, x 1244.41; left and right edges at y 257.50; the face: the floor `floor.iron`, another part | `cuts/K07_card.frame.gold.frame_greatest_w__choice_closes_lines_sideways_phone.webp` |
| `bar.escape.track` | K17 `bar.escape.track.track` | 274 by 22 (822 by 66) | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_sideways_phone.json`, 100% | no | none | `cuts/K17_bar.escape.track.track_greatest_w__bar_runner_escaping_sideways_phone.webp` |
| `plate.row.row` | K17 `plate.row.row` | none: no layout read draws it | | | | |
| `plate.row` | K17 `plate.row.row` | 696 by 64 (2088 by 192) | `research/round7/lead/farm/r2/layouts/t125/victory/victory_lord_unlocks_sideways_phone.json`, 125% | no: a frame folds in its edge runs only | top and bottom edges at x 450.00, x 1044.00, x 1638.00; left and right edges at y 96.00; the face: its own middle, resampled whole | `cuts/K17_plate.row.row_greatest_w__victory_lord_unlocks_sideways_phone_t125.webp` |
| `bar.boss.dread` | K17 `bar.boss.dread.band` | 296 by 36 (888 by 108) | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_sideways_phone.json`, 100% | no | none | `cuts/K17_bar.boss.dread.band_greatest_w__bar_dread_sideways_phone.webp` |
| `bar.boss.twin` | K17 `bar.boss.twin.divider` | 5 by 24 (15 by 72) | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_twin_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K17_bar.boss.twin.divider_greatest_w+greatest_h__bar_twin_upright_phone.webp` |
| `key.wide` | K17 `key.wide.cap` | 151 by 36.5 (302 by 73) | `research/round7/lead/farm/r2/layouts/t150/remap_keys/key_caps_ipad.json`, 150% | no | none | `cuts/K17_key.wide.cap_greatest_w__key_caps_ipad_t150.webp` |
| `card.frame.evolved` | K20 `card.frame.evolved.frame` | 734 by 154.5 (2202 by 464) | `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 666.66, x 1535.34; left and right edges at y 183.35, y 215.78, y 248.22, y 280.65; the face: the floor `floor.iron`, another part | `cuts/K20_card.frame.evolved.frame_greatest_w+least_h__evolution_frame_loop_sideways_phone.webp` |
| `card.frame.evolved.frame.t6` | K20 `card.frame.evolved.frame` | none: no layout read draws it | | | | |
| `seal` | K20 `seal.seal` | 57 by 57 (171 by 171) | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K20_seal.seal_greatest_w+greatest_h__abandon_and_ride_upright_phone.webp` |
| `card.frame.cosmetic.1` | K21 `card.frame.cosmetic.frame_1` | none: no layout read draws it | | | | |
| `card.frame.cosmetic.2` | K21 `card.frame.cosmetic.frame_2` | none: no layout read draws it | | | | |
| `bar.groove.track` | K29 `bar.groove.track.track` | 300 by 12 (900 by 36) | `research/round7/lead/farm/r2/layouts/t150/codex_achievements/one_done_sideways_phone.json`, 150% | no | none | `cuts/K29_bar.groove.track.track_greatest_w__one_done_sideways_phone_t150.webp` |
| `plate.pointed` | K29 `plate.pointed.plate` | none: no layout read draws it | | | | |
| `plaque.land` | K29 `plaque.land.plaque` | 354 by 45 (1062 by 135) | `research/round7/lead/farm/r2/layouts/t150/world_map/fully_open_sideways_phone.json`, 150% | no | none; the face: its own middle, resampled whole | `cuts/K29_plaque.land.plaque_greatest_w__fully_open_sideways_phone_t150.webp` |
| `bar.health.track` | K29 `bar.health.track.track` | 582 by 52 (582 by 52) | `research/round7/lead/farm/r2/layouts/t100/kit_swatch/swatch_computer.json`, 100% | yes, 1 | at x 291 | `cuts/K29_bar.health.track.track_greatest_w+least_h__swatch_computer.webp` |
| `badge.iron` | K30 `badge.iron` | 166 by 36 (332 by 72) | `research/round7/lead/farm/r2/layouts/t150/level_up/hand_focus_first_card_ipad.json`, 150% | no | none | `cuts/K30_badge.iron_greatest_w+greatest_h__hand_focus_first_card_ipad_t150.webp` |
| `badge.gold` | K30 `badge.gold` | 215 by 30 (645 by 90) | `research/round7/lead/farm/r2/layouts/t150/fusion/fusion_m4_upright_phone.json`, 150% | no | none | `cuts/K30_badge.gold_greatest_w__fusion_m4_upright_phone_t150.webp` |
| `pips.diamond.filled` | K30 `pips.diamond_filled` | 14.5 by 14.5 (44 by 44) | `research/round7/lead/farm/r2/layouts/t100/resume_panel/boss_note_sideways_phone.json`, 100% | no | none: scaled whole | `cuts/K30_pips.diamond_filled_greatest_w+greatest_h__boss_note_sideways_phone.webp` |
| `pips.diamond.empty` | K30 `pips.diamond_empty` | 14.5 by 14.5 (44 by 44) | `research/round7/lead/farm/r2/layouts/t100/resume_panel/boss_note_sideways_phone.json`, 100% | no | none: scaled whole | `cuts/K30_pips.diamond_empty_greatest_w+greatest_h__boss_note_sideways_phone.webp` |

## Pieces laid larger than they are painted

MEASURED by `compose.py` (its job D, the list `stretched` of each measures file), copied here: for each part of a page the tool keeps the draw with the largest factor, laid px over painted px along the axis it scales the piece by (a plate by its height, a frame by its band, a floor by its tile, any other piece by the whole picture fitted in its box, read on its width). Read at 8:58 PM MT, Tue Dec 1, 2026: 3818 measures files of the 49 screen modules. The folders of examples and proofs under `out/` are not read. A factor over 1.00 as the tool rounds it counts. 72 lines, one per piece and axis, the largest factor first; `laid_larger.tsv` holds the same with the measures file, the draw in pt and the counts by Text size and shape.

| piece | K row | scaled by | painted px | largest laid px | factor | layout | shape | Text size | element | layouts over 1 | of them at the largest |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `strip.parchment` |  | height | 93 | 255 | 2.742 | `research/round7/lead/farm/r2/layouts/t150/evolution/evolution_frame_loop_upright_phone.json` | upright phone | 150% | what it used | 45 | 2 |
| `pill.dark.plain.h160` |  | height | 160 | 432 | 2.700 | `research/round7/lead/farm/r2/layouts/t150/fusion/fusion_m4_upright_phone.json` | upright phone | 150% | mount cue pill | 9 | 1 |
| `plate.note` |  | height | 150 | 394.5 | 2.630 | `research/round7/lead/farm/r2/layouts/t150/import_save/focus_cancel_upright_phone.json` | upright phone | 150% | replace warning | 28 | 3 |
| `icon.coin` |  | height | 42 | 105 | 2.500 | `research/round7/lead/farm/r2/layouts/t100/land_view/focus_seal_sideways_phone.json` | sideways phone | 100% | first clear coins | 1864 | 45 |
| `bar.groove.track` | K29 bar.groove.track.track | height | 30 | 73 | 2.433 | `research/round7/lead/farm/r2/layouts/t125/codex_achievements/list_save_a_ipad.json` | iPad | 125% | Dawnbringer bar | 39 | 3 |
| `icon.crown` |  | height | 23 | 50 | 2.174 | `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | seal 10 crown | 141 | 12 |
| `icon.hits_taken` |  | height | 36 | 73.5 | 2.042 | `research/round7/lead/farm/r2/layouts/t150/controller_lost/ctrl_lost_over_overlay_sideways_phone.json` | sideways phone | 150% | stat Hits taken value | 102 | 19 |
| `icon.warning` |  | height | 86 | 174 | 2.023 | `research/round7/lead/farm/r2/layouts/t150/resume_panel/boss_note_sideways_phone.json` | sideways phone | 150% | boss note lead | 26 | 5 |
| `icon.castle` |  | height | 39 | 78 | 2.000 | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 100% | LEVEL SELECT word | 240 | 78 |
| `plate.stat` |  | height | 229 | 447 | 1.952 | `research/round7/lead/farm/r2/layouts/t150/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | upright phone | 150% | run so far | 98 | 10 |
| `icon.crossed_swords` |  | height | 42 | 78 | 1.857 | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 100% | UPGRADES | 240 | 78 |
| `bar.escape.track` | K17 bar.escape.track.track | height | 44 | 80 | 1.818 | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | gate clock strip (run out) | 50 | 6 |
| `pill.pale` |  | height | 54 | 90 | 1.667 | `research/round7/lead/farm/r2/layouts/t150/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 150% | Greatsword kind | 164 | 43 |
| `well.art` |  | whole picture, fitted in its box | 564 | 930 | 1.649 | `research/round7/lead/farm/r2/layouts/t100/codex_bestiary/elite_entry_sideways_phone.json` | sideways phone | 100% | tile Ironclad Captain picture | 10 | 9 |
| `icon.stat.area` |  | height | 33 | 51 | 1.545 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | AREA icon | 39 | 26 |
| `icon.stat.health` |  | height | 33 | 51 | 1.545 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | HEALTH icon | 39 | 26 |
| `banner.danger` |  | height | 153 | 234 | 1.529 | `research/round7/lead/farm/r2/layouts/t100/boss_warning/warning_longest_name_sideways_phone.json` | sideways phone | 100% | boss warning banner | 56 | 6 |
| `header.bar` |  | height | 216 | 327 | 1.514 | `research/round7/lead/farm/r2/layouts/t125/land_view/featured_event_others_ambush_upright_phone.json` | upright phone | 125% | header plate | 43 | 33 |
| `floor.parchment` |  | tile | 1530 | 2304.2 | 1.506 | `research/round7/lead/farm/r2/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | card Greatsword | 249 | 249 |
| `floor.iron` |  | tile | 1536 | 2304 | 1.500 | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_and_ride_sideways_phone.json` | sideways phone | 100% | backdrop | 1373 | 1373 |
| `icon.single.winged_heart` |  | height | 34 | 51 | 1.500 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | REVIVE icon | 26 | 26 |
| `icon.stat.attack_speed` |  | height | 34 | 51 | 1.500 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | ATTACK SPEED icon | 39 | 26 |
| `base.knight` |  | whole picture, fitted in its box | 123 | 178.5 | 1.451 | `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_sideways_phone.json` | sideways phone | 100% | knight base | 141 | 30 |
| `icon.laurel_padlock` |  | height | 77 | 111 | 1.442 | `research/round7/lead/farm/r2/layouts/t100/codex_achievements/list_save_a_sideways_phone.json` | sideways phone | 100% | chosen prize locked | 9 | 9 |
| `icon.stat.armour` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | ARMOUR icon | 39 | 26 |
| `icon.stat.damage` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | MIGHT icon | 39 | 26 |
| `icon.stat.gold` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | GOLD GAIN icon | 39 | 26 |
| `icon.stat.healing` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | HEALING icon | 39 | 26 |
| `icon.stat.mount_speed` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | SPEED icon | 39 | 26 |
| `icon.stat.pickup` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | PICKUP RANGE icon | 39 | 26 |
| `icon.stat.xp` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | EXPERIENCE icon | 39 | 26 |
| `pill.dark.plain` |  | height | 72 | 102 | 1.417 | `research/round7/lead/farm/r2/layouts/t150/world_map/focus_land_sideways_phone.json` | sideways phone | 150% | ground of the key legend | 132 | 2 |
| `icon.single.chest` |  | height | 37 | 51 | 1.378 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | CHEST REDRAW icon | 26 | 26 |
| `banner.save` |  | height | 285 | 384 | 1.347 | `research/round7/lead/farm/r2/layouts/t150/leave_prompt/leave_save_failed_upright_phone.json` | upright phone | 150% | banner cannot_save | 19 | 10 |
| `icon.stat.level` |  | height | 102 | 136.5 | 1.338 | `research/round7/lead/farm/r2/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat LEVEL icon | 5 | 5 |
| `ring.medallion` |  | whole picture, fitted in its box | 411 | 547 | 1.331 | `research/round7/lead/farm/r2/layouts/t100/pack_page/long_pack_ipad.json` | iPad | 100% | preview ring | 23 | 2 |
| `medallion.element` |  | whole picture, fitted in its box | 118 | 153.4 | 1.300 | `research/round7/lead/farm/r2/layouts/t125/stable/earned_mount_sideways_phone.json` | sideways phone | 125% | line fire icon | 72 | 36 |
| `icon.reroll.light` |  | height | 65 | 84 | 1.292 | `research/round7/lead/farm/r2/layouts/t100/chest/chest_summary_redraw_0_upright_phone.json` | upright phone | 100% | Redraw (0) | 63 | 9 |
| `button.gold` |  | height | 300 | 387 | 1.290 | `research/round7/lead/farm/r2/layouts/t150/main_menu/after_abandon_sideways_phone.json` | sideways phone | 150% | LEVEL SELECT | 2 | 1 |
| `card.frame.default` | K06 card.frame.default.frame | band | 30 | 38 | 1.267 | `research/round7/lead/farm/r2/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | card Greatsword | 177 | 102 |
| `icon.skip` |  | height | 62 | 78 | 1.258 | `research/round7/lead/farm/r2/layouts/t100/chest/chest_burst_sideways_phone.json` | sideways phone | 100% | Skip | 216 | 84 |
| `icon.skull.large` |  | height | 109 | 136.5 | 1.252 | `research/round7/lead/farm/r2/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat KILLS icon | 5 | 5 |
| `badge.gold` | K30 badge.gold | height | 72 | 90 | 1.250 | `research/round7/lead/farm/r2/layouts/t150/codex_achievements/one_done_sideways_phone.json` | sideways phone | 150% | chosen done | 32 | 16 |
| `plate.level` |  | height | 58 | 72 | 1.241 | `research/round7/lead/farm/r2/layouts/t100/banish_confirm/banish_carried_ipad.json` | iPad | 100% | level plate | 880 | 327 |
| `icon.land_badge.flame` |  | height | 72 | 88 | 1.222 | `research/round7/lead/farm/r2/layouts/t100/land_view/focus_seal_ipad.json` | iPad | 100% | seal 5 badge | 57 | 18 |
| `icon.land_badge.tower` |  | height | 72 | 88 | 1.222 | `research/round7/lead/farm/r2/layouts/t100/land_view/focus_seal_ipad.json` | iPad | 100% | seal 8 badge | 57 | 18 |
| `button.disabled` |  | height | 210 | 256.5 | 1.221 | `research/round7/lead/farm/r2/layouts/t150/main_menu/packs_second_tab_sideways_phone.json` | sideways phone | 150% | LEVEL SELECT | 15 | 6 |
| `icon.gate` |  | whole picture, fitted in its box | 66 | 80 | 1.212 | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | gate tile (the portcullis in its tile) | 29 | 15 |
| `icon.tick` |  | height | 66 | 80 | 1.212 | `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | cleared | 62 | 9 |
| `icon.stat.hourglass` |  | height | 113 | 136.5 | 1.208 | `research/round7/lead/farm/r2/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat TIME icon | 5 | 5 |
| `icon.reroll` |  | height | 65 | 78 | 1.200 | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool reroll | 54 | 54 |
| `slider.track` |  | height | 20 | 24 | 1.200 | `research/round7/lead/farm/r2/layouts/t100/save_notices/cannot_save_banner_sideways_phone.json` | sideways phone | 100% | Effect brightness slider | 76 | 76 |
| `icon.chevrons` |  | height | 44 | 52 | 1.182 | `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | chevrons before Escaping | 18 | 6 |
| `well.art.locked` |  | whole picture, fitted in its box | 564 | 653.3 | 1.158 | `research/round7/lead/farm/r2/layouts/t150/codex_bestiary/land_filter_selected_sideways_phone.json` | sideways phone | 150% | tile unmet enemy_la1_warhorn_herald | 1 | 1 |
| `button.second2` |  | height | 222 | 256.5 | 1.155 | `research/round7/lead/farm/r2/layouts/t150/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 150% | LEVEL SELECT | 35 | 22 |
| `path.dash.travelled` |  | whole picture, fitted in its box | 27 | 31 | 1.148 | `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | way 1 to 2 | 50 | 30 |
| `slot.hud.final` |  | whole picture, fitted in its box | 220 | 250.5 | 1.139 | `research/round7/lead/farm/r2/layouts/t150/pause/pause_key_caps_sideways_phone.json` | sideways phone | 150% | slot Sunderlance | 2 | 2 |
| `icon.single.card_pair` |  | height | 45 | 51 | 1.133 | `research/round7/lead/farm/r2/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | EXTRA REROLL icon | 26 | 26 |
| `section.strip.gold` | K03 section.strip.gold | height | 108 | 120 | 1.111 | `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_boss_ring_ipad.json` | iPad | 100% | strip GOLD | 36 | 36 |
| `pill.dark` |  | height | 90 | 99 | 1.100 | `research/round7/lead/farm/r2/layouts/t150/codex_achievements/list_save_a_sideways_phone.json` | sideways phone | 150% | count | 34 | 34 |
| `section.strip.iron` | K03 section.strip.iron | height | 214 | 234 | 1.093 | `research/round7/lead/farm/r2/layouts/t150/chest/chest_peak_one_upright_phone.json` | upright phone | 150% | Greatsword ribbon | 1 | 1 |
| `icon.banish` |  | height | 72 | 78 | 1.083 | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool banish | 54 | 54 |
| `icon.banish.light` |  | height | 72 | 78 | 1.083 | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_fallback_only_sideways_phone.json` | sideways phone | 100% | tool banish | 18 | 18 |
| `button.iron` |  | height | 156 | 168 | 1.077 | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_upright_phone.json` | upright phone | 100% | ABANDON | 177 | 102 |
| `button.warn` |  | height | 156 | 168 | 1.077 | `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json` | upright phone | 100% | ABANDON | 30 | 12 |
| `seal.collar` |  | whole picture, fitted in its box | 216 | 231.8 | 1.073 | `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json` | sideways phone | 100% | card seal collar | 27 | 15 |
| `icon.horseshoe` |  | height | 51 | 54 | 1.059 | `research/round7/lead/farm/r2/layouts/t150/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 150% | badge Mutation | 28 | 28 |
| `icon.hold` |  | height | 75 | 78 | 1.040 | `research/round7/lead/farm/r2/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool hold | 42 | 42 |
| `icon.hold.light` |  | height | 75 | 78 | 1.040 | `research/round7/lead/farm/r2/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | tool hold | 42 | 42 |
| `pill.dark.riveted` |  | height | 156 | 162 | 1.038 | `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_boss_ring_upright_phone.json` | upright phone | 100% | total gold plate | 1 | 1 |
| `tag.new` |  | height | 87 | 90 | 1.034 | `research/round7/lead/farm/r2/layouts/t150/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 150% | NEW badge | 34 | 34 |
| `plate.name.mount` |  | height | 154 | 156 | 1.013 | `research/round7/lead/farm/r2/layouts/t100/mount_won/giant_boar_ipad.json` | iPad | 100% | mount name plate | 12 | 12 |

## Every laid size of `panel.gold`, and the darkest word on it

Asked by the reference chat at 8:40 PM MT, Dec 1, 2026 (STATED by Project Planner, his mail of 8:45 PM MT). `panel.gold` is not one of the nine K pictures; it is a frame, painted 549 by 717 px (`references/kit/parts/redraw/panel.gold.panel.png`). Every draw is read from the layout file of its Text size, where that file gives the tool's own count, narrowest and widest for the piece (MEASURED by `compose.py`, the measures file's `parts` list): 195 draws in 177 layouts; no layout that draws it is left unread. The largest first, by the px the draw covers (width times height of the raster). A word is laid on the panel where the panel is the last thing painted under the middle of the box of the word, up to the word itself, in the order the layout lists its elements (a part, a fill or a picture paints); so a word on a button or a tile that lies on the panel is not counted, and neither `layer` nor a clip is read. Per word: the style name and the `color` as the layout states them; the colour `styles.json` gives that style by its treatment (STATED there); and the colour of the letters in the measures file (MEASURED by `compose.py`, its `contrast` entry). The darkest is the least relative luminance of the letters as measured; where a word has no measured colour, of the colour the layout states, else of the treatment. One line per size, shape and Text size; every draw stands in `sizes_panel.gold.tsv`.

| width by height, pt | px | shape | Text size | draws | layouts (the first by name) | darkest word: style | `color` in the layout | treatment and colour in `styles.json` | letters in the measures file |
|---|---|---|---|---|---|---|---|---|---|
| 343 by 340.5 | 1029 by 1022 | upright phone | 150% | 10 | 10: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 6 of the 10) |
| 343 by 287.5 | 1029 by 862 | upright phone | 125% | 13 | 13: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 6 of the 13) |
| 456 by 437.5 | 912 by 875 | iPad | 150% | 1 | 1: `title/returning_resume_ipad` | `ink_name` | none stated | `ink` `#070100` | `#070100` |
| 343 by 243.5 | 1029 by 730 | upright phone | 100% | 13 | 13: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 6 of the 13) |
| 343 by 231.5 | 1029 by 694 | upright phone | 150% | 3 | 3: `main_menu/packs_second_tab_upright_phone` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 456 by 370.5 | 912 by 741 | iPad | 125% | 1 | 1: `title/returning_resume_ipad` | `ink_name` | none stated | `ink` `#070100` | `#070100` |
| 456 by 315.5 | 912 by 631 | iPad | 100% | 12 | 12: `abandon_confirm/abandon_ipad` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 12) |
| 306 by 203 | 918 by 609 | sideways phone | 125% | 12 | 12: `abandon_confirm/abandon_sideways_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 6 of the 12) |
| 456 by 292.5 | 912 by 585 | iPad | 150% | 11 | 11: `abandon_confirm/abandon_ipad` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 11) |
| 306 by 191 | 918 by 573 | sideways phone | 100% | 13 | 13: `abandon_confirm/abandon_sideways_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 6 of the 13) |
| 311 by 169 | 933 by 507 | upright phone | 150% | 6 | 6: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 2 of the 6) |
| 306 by 155 | 918 by 465 | sideways phone | 150% | 13 | 13: `abandon_confirm/abandon_sideways_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 6 of the 13) |
| 796 by 530.5 | 796 by 530 | computer | 150% | 1 | 1: `title/returning_resume_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` |
| 456 by 225.5 | 912 by 451 | iPad | 125% | 14 | 14: `abandon_confirm/abandon_ipad` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 5 of the 14) |
| 796 by 503.5 | 796 by 504 | computer | 125% | 12 | 12: `abandon_confirm/abandon_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 12) |
| 796 by 476.5 | 796 by 476 | computer | 100% | 12 | 12: `abandon_confirm/abandon_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 12) |
| 456 by 206.5 | 912 by 413 | iPad | 150% | 3 | 3: `main_menu/packs_second_tab_ipad` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 306 by 128.5 | 918 by 386 | sideways phone | 150% | 3 | 3: `main_menu/packs_second_tab_sideways_phone` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 323 by 121 | 969 by 363 | upright phone | 100% | 5 | 5: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 2 of the 5) |
| 311 by 121 | 933 by 363 | upright phone | 100% | 1 | 1: `resume_panel/boss_note_upright_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` |
| 311 by 121 | 933 by 363 | upright phone | 125% | 6 | 6: `abandon_confirm/abandon_upright_phone` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 2 of the 6) |
| 306 by 115 | 918 by 345 | sideways phone | 125% | 4 | 4: `main_menu/packs_second_tab_sideways_phone` | `ink_name` | `#b9b1a1`, none stated | `ink` `#070100` | `#b9b1a1`, `#070100` |
| 456 by 170.5 | 912 by 341 | iPad | 100% | 3 | 3: `main_menu/packs_second_tab_ipad` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 306 by 103 | 918 by 309 | sideways phone | 100% | 3 | 3: `main_menu/packs_second_tab_sideways_phone` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 796 by 275.5 | 796 by 276 | computer | 150% | 14 | 14: `abandon_confirm/abandon_computer` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 5 of the 14) |
| 796 by 248.5 | 796 by 248 | computer | 125% | 3 | 3: `main_menu/packs_second_tab_computer` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
| 796 by 221.5 | 796 by 222 | computer | 100% | 3 | 3: `main_menu/packs_second_tab_computer` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |

## The table, by K

Each cell of a table is one draw, width by height in pt, with its raster in px in brackets. `none` means no layout read draws the piece there. A star marks a cell whose bounds are not whole (see How it is made). The layout, element and origin of each draw are in `k_measure.tsv` under the row key.

### K02

#### `header.plate.plate`, in the tool `header.plate` (by its `made` line)

- How drawn: kind plate; caps 120 and 120 px; run 1150 px; `clear_from` 41, 41; `effect_shadow` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/header.plate.plate.png`, 1390 by 240 px, md5 `ec56391e474f79aae579269361ef8333`. Its `made` line: `kit piece header.plate/plate (redraw/header.plate.plate.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 184 by 56 (552 by 168) | 331.5 by 80 (994 by 240) | 184 by 56 (552 by 168) | 281 by 80 (843 by 240) | 39, 39 |
| upright phone | 125% | 218 by 80 (654 by 240) | 331.5 by 80 (994 by 240) | 281 by 80 (843 by 240) | 281 by 80 (843 by 240) | 30, 30 |
| upright phone | 150% | 218 by 80 (654 by 240) | 331.5 by 80 (994 by 240) | 281 by 80 (843 by 240) | 281 by 80 (843 by 240) | 30, 30 |
| sideways phone | 100% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 32, 32 |
| sideways phone | 125% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 25, 25 |
| sideways phone | 150% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 25, 25 |
| iPad | 100% | 280 by 78.5 (560 by 157) | 500 by 76 (1000 by 152) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 58, 58 |
| iPad | 125% | 280 by 78.5 (560 by 157) | 469 by 108 (938 by 216) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 59, 59 |
| iPad | 150% | 280 by 78.5 (560 by 157) | 469 by 108 (938 by 216) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 60, 60 |
| computer | 100% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 58, 58 |
| computer | 125% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 59, 59 |
| computer | 150% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 60, 60 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 364 by 104.5 pt (364 by 104 px) at level_up / hand_fallback_only / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/level_up/hand_fallback_only_computer.json`, element `title banner plate`, origin x 707, y 150.5 pt. Laid: raster 364 by 104 px; the picture scaled by 0.4333 (its height to the height of the draw); caps x 0 to 52 and x 312 to 364; seams at x 52 and x 312; the middle (260 px, 600.0 px of the run's 1150) is the run's two ends, cross-faded from x 169 to x 195; no repeat. Cut: `cuts/K02_header.plate.plate_least_w__hand_fallback_only_computer.webp` (388 by 129 px from x 695, y 138 of `out/level_up/hand_fallback_only_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `eb71a903eebf33231fe415d5ff7f5857`); 4 later elements of the layout, not its own children, lie over its box.
- greatest width: 500 by 76 pt (1000 by 152 px) at level_up / hand_pick_banish / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/level_up/hand_pick_banish_ipad.json`, element `title banner plate`, origin x 262, y 122.5 pt. Laid: raster 1000 by 152 px; the picture scaled by 0.6333 (its height to the height of the draw); caps x 0 to 76 and x 924 to 1000; seams at x 76 and x 924; the middle (848 px) needs 1338.9 px of a run of 1150 px: the run is mirrored and repeated, 2 lengths, folds at x 500.0. Cut: `cuts/K02_header.plate.plate_greatest_w__hand_pick_banish_ipad.webp` (1024 by 176 px from x 512, y 233 of `out/level_up/hand_pick_banish_ipad.webp`, drawn 8:24 PM MT, Dec 1, md5 `07b75085ec329ddad89737f43391f0b7`); 4 later elements of the layout, not its own children, lie over its box.
- least height: 415 by 96 pt (415 by 96 px) at outfitter / focus_tab_grid / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/outfitter/focus_tab_grid_computer.json`, element `screen title plate`, origin x 752.5, y 64 pt. Laid: raster 415 by 96 px; the picture scaled by 0.4000 (its height to the height of the draw); caps x 0 to 48 and x 367 to 415; seams at x 48 and x 367; the middle (319 px, 797.5 px of the run's 1150) is the run's two ends, cross-faded from x 196 to x 220; no repeat. Cut: `cuts/K02_header.plate.plate_least_h__focus_tab_grid_computer.webp` (440 by 120 px from x 740, y 52 of `out/outfitter/focus_tab_grid_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `32832adec01a09bbf6ba86d367b665ff`).
- greatest height: 281 by 80 pt (843 by 240 px) at chest / chest_burst / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/chest/chest_burst_upright_phone.json`, element `title banner plate`, origin x 56, y 123.5 pt. Laid: raster 843 by 240 px; the picture scaled by 1.0000 (its height to the height of the draw); caps x 0 to 120 and x 723 to 843; seams at x 120 and x 723; the middle (603 px, 603.0 px of the run's 1150) is the run's two ends, cross-faded from x 392 to x 452; no repeat. Cut: `cuts/K02_header.plate.plate_greatest_h__chest_burst_upright_phone.webp` (867 by 265 px from x 156, y 358 of `out/chest/chest_burst_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `5b3f4ed84713ab1ce5bcb00c5642e96d`); 4 later elements of the layout, not its own children, lie over its box.

#### `divider.divider`, in the tool `divider` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/divider.divider.webp`, 1393 by 211 px, md5 `c02472f2b73451ce18e4c620e6c9dece`. Its `made` line: `kit piece divider/divider (divider.divider.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 158.5 by 8 (476 by 24) | 335 by 18 (1005 by 54) | 158.5 by 8 (476 by 24) | 335 by 18 (1005 by 54) | 58, 71 |
| upright phone | 125% | 191.5 by 18 (574 by 54) | 345 by 8 (1035 by 24) | 333 by 8 (999 by 24) | 335 by 18 (1005 by 54) | 58, 71 |
| upright phone | 150% | 191.5 by 18 (574 by 54) | 345 by 8 (1035 by 24) | 333 by 8 (999 by 24) | 335 by 18 (1005 by 54) | 56, 69 |
| sideways phone | 100% | 160 by 18 (480 by 54) | 304 by 18 (912 by 54) | 275 by 8 (825 by 24) | 304 by 18 (912 by 54) | 51, 64 |
| sideways phone | 125% | 160 by 18 (480 by 54) | 326.5 by 8 (980 by 24) | 326.5 by 8 (980 by 24) | 304 by 18 (912 by 54) | 25, 25 |
| sideways phone | 150% | 160 by 18 (480 by 54) | 379.5 by 8 (1138 by 24) | 379.5 by 8 (1138 by 24) | 304 by 18 (912 by 54) | 24, 24 |
| iPad | 100% | 149.5 by 8 (299 by 16) | 628 by 20 (1256 by 40) | 201 by 8 (402 by 16) | 628 by 20 (1256 by 40) | 56, 73 |
| iPad | 125% | 168.5 by 8 (337 by 16) | 628 by 20 (1256 by 40) | 247 by 8 (494 by 16) | 628 by 20 (1256 by 40) | 64, 81 |
| iPad | 150% | 278.5 by 8 (557 by 16) | 628 by 20 (1256 by 40) | 293 by 8 (586 by 16) | 628 by 20 (1256 by 40) | 53, 70 |
| computer | 100% | 302 by 24 (302 by 24) | 718 by 24 (718 by 24) | 383 by 11 (383 by 11) | 718 by 24 (718 by 24) | 55, 72 |
| computer | 125% | 302 by 11 (302 by 11) | 718 by 24 (718 by 24) | 452 by 11 (452 by 11) | 718 by 24 (718 by 24) | 55, 72 |
| computer | 150% | 395 by 24 (395 by 24) | 718 by 24 (718 by 24) | 521 by 11 (521 by 11) | 718 by 24 (718 by 24) | 66, 83 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 149.5 by 8 pt (299 by 16 px) at chest / chest_war_chest / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/chest/chest_war_chest_ipad.json`, element `Gilded Spurs rule`, origin x 639, y 366.5 pt. Laid: scaled whole by 0.0758 to 105.6 by 16.0 px and centred in its box of 299 by 16 px (96.7 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_least_w__chest_war_chest_ipad.webp` (323 by 40 px from x 1266, y 721 of `out/chest/chest_war_chest_ipad.webp`, drawn 8:22 PM MT, Dec 1, md5 `1c09d6b58f916e8be1bf87f310405223`).
- greatest width: 628 by 20 pt (1256 by 40 px) at campaign_ending / ending / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/campaign_ending/ending_ipad.json`, element `lettering divider`, origin x 198, y 236 pt. Laid: scaled whole by 0.1896 to 264.1 by 40.0 px and centred in its box of 1256 by 40 px (496.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_greatest_w__ending_ipad.webp` (1280 by 64 px from x 384, y 460 of `out/campaign_ending/ending_ipad.webp`, drawn 8:22 PM MT, Dec 1, md5 `cd1789cc79db8ed463e78abd8e62c68f`).
- least height: 383 by 11 pt (383 by 11 px) at chest / chest_focus_collect / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/chest/chest_focus_collect_computer.json`, element `Gilded Spurs rule`, origin x 1222.5, y 531 pt. Laid: scaled whole by 0.0521 to 72.6 by 11.0 px and centred in its box of 383 by 11 px (155.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_least_h__chest_focus_collect_computer.webp` (408 by 35 px from x 1210, y 519 of `out/chest/chest_focus_collect_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `0645682437efa47b933a7d1f5176f684`).
- greatest height: 335 by 18 pt (1005 by 54 px) at campaign_ending / ending / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/campaign_ending/ending_upright_phone.json`, element `lettering divider`, origin x 29, y 195 pt. Laid: scaled whole by 0.2559 to 356.5 by 54.0 px and centred in its box of 1005 by 54 px (324.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_greatest_h__ending_upright_phone.webp` (1029 by 78 px from x 75, y 573 of `out/campaign_ending/ending_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `a2ac6e9f4915f4a2e74777156fa48bc5`).

#### `tooltip.pointer`, in the tool `tooltip.pointer` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/tooltip.pointer.webp`, 239 by 217 px, md5 `493cffa98514f00ecaf3449e86dbd3b9`. Its `made` line: `kit piece tooltip/pointer (tooltip.pointer.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 2, 2 |
| upright phone | 125% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 2, 2 |
| upright phone | 150% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 2, 2 |
| sideways phone | 100% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 9, 9 |
| sideways phone | 125% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 9, 9 |
| sideways phone | 150% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 9, 9 |
| iPad | 100% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 6, 6 |
| iPad | 125% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 6, 6 |
| iPad | 150% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 6, 6 |
| computer | 100% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 6, 6 |
| computer | 125% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 6, 6 |
| computer | 150% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 6, 6 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 22.5 by 11 pt (22 by 11 px) at main_menu / locked_row_tooltip_codex / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/main_menu/locked_row_tooltip_codex_computer.json`, element `tooltip pointer`, origin x 704, y 640.5 pt. Laid: scaled whole by 0.0507 to 12.1 by 11.0 px and centred in its box of 22.5 by 11 px (5.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_tooltip.pointer_least_w+least_h__locked_row_tooltip_codex_computer.webp` (47 by 36 px from x 692, y 628 of `out/main_menu/locked_row_tooltip_codex_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `49f2939a00785b34467b5c3b17d0e634`); the element is turned, the cut is its unturned box.
- greatest width, greatest height: 16 by 8 pt (48 by 24 px) at settings / packs_restore_answer / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/settings/packs_restore_answer_upright_phone.json`, element `tip over restore pointer`, origin x 182.5, y 571.5 pt. Laid: scaled whole by 0.1106 to 26.4 by 24.0 px and centred in its box of 48 by 24 px (10.8 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_tooltip.pointer_greatest_w+greatest_h__packs_restore_answer_upright_phone.webp` (73 by 49 px from x 535, y 1702 of `out/settings/packs_restore_answer_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `beff505c5b5053ccdfcb890f8863905f`).

#### `tooltip.plate`, in the tool `tooltip` (by its `made` line)

- How drawn: kind frame; slice left 45, top 44, right 45, bottom 46 px; run 669 by 224 px; `slice_pt` 8.8; `band` 16; `effect` plate_shadow; `floor_fill` #16120d; `floor_inset_pt` 3.2; `inner_shadow_pt` 7.2; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/tooltip.plate.webp`, 759 by 314 px, md5 `e356f02a09c2acd3e5e022477b395ba1`. Its `made` line: `kit piece tooltip/plate (tooltip.plate.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 140 by 44 (420 by 132) | 213 by 44 (639 by 132) | 213 by 44 (639 by 132) | 213 by 44 (639 by 132) | 2, 2 |
| upright phone | 125% | 168 by 44 (504 by 132) | 260 by 44 (780 by 132) | 260 by 44 (780 by 132) | 260 by 44 (780 by 132) | 2, 2 |
| upright phone | 150% | 196 by 47.5 (588 by 142) | 307 by 47.5 (921 by 142) | 307 by 47.5 (921 by 142) | 307 by 47.5 (921 by 142) | 2, 2 |
| sideways phone | 100% | 101 by 44 (303 by 132) | 329 by 56 (987 by 168) | 164 by 44 (492 by 132) | 329 by 56 (987 by 168) | 9, 9 |
| sideways phone | 125% | 120 by 44 (360 by 132) | 329 by 64 (987 by 192) | 199 by 44 (597 by 132) | 329 by 64 (987 by 192) | 9, 9 |
| sideways phone | 150% | 139 by 47.5 (417 by 142) | 329 by 72.5 (987 by 218) | 234 by 47.5 (702 by 142) | 329 by 72.5 (987 by 218) | 9, 9 |
| iPad | 100% | 176 by 44 (352 by 88) | 271 by 44 (542 by 88) | 210 by 44 (420 by 88) | 210 by 44 (420 by 88) | 6, 6 |
| iPad | 125% | 212 by 49 (424 by 98) | 331 by 49 (662 by 98) | 255 by 49 (510 by 98) | 255 by 49 (510 by 98) | 6, 6 |
| iPad | 150% | 249 by 54.5 (498 by 109) | 360 by 87 (720 by 174) | 300 by 54.5 (600 by 109) | 360 by 87 (720 by 174) | 6, 6 |
| computer | 100% | 253 by 55.5 (253 by 56) | 389 by 55.5 (389 by 56) | 302 by 55.5 (302 by 56) | 302 by 55.5 (302 by 56) | 6, 6 |
| computer | 125% | 305 by 63 (305 by 63) | 420 by 102 (420 by 102) | 366 by 63 (366 by 63) | 420 by 102 (420 by 102) | 6, 6 |
| computer | 150% | 358 by 71 (358 by 71) | 420 by 118 (420 by 118) | 358 by 71 (358 by 71) | 420 by 118 (420 by 118) | 6, 6 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 253 by 55.5 pt (253 by 56 px) at settings / save_export_done / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/settings/save_export_done_computer.json`, element `tip over export words`, origin x 996, y 286 pt. Laid: raster 253 by 56 px; the picture scaled by 0.2000; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 244, y 9 and y 47; the top and bottom edges (235 px) need 1175.0 px of a run of 669 px: the run is mirrored and repeated, 2 lengths, folds at x 126.5; the left and right edges (38 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_least_w__save_export_done_computer.webp` (277 by 80 px from x 984, y 274 of `out/settings/save_export_done_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `3ee931cf76e5bc5584ad06826d685cde`); 1 later element of the layout, not its own children, lie over its box.
- greatest width: 329 by 56 pt (987 by 168 px) at settings / packs_from_pause_reason / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/settings/packs_from_pause_reason_sideways_phone.json`, element `tip over restore words`, origin x 421.5, y 226 pt. Laid: raster 987 by 168 px; the picture scaled by 0.6000; band 8.67 pt (26 px); corners: left 27, right 27, top 26, bottom 28 px; seams at x 27 and x 960, y 26 and y 140; the top and bottom edges (933 px) need 1555.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 292.8, 694.2; the left and right edges (114 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_greatest_w__packs_from_pause_reason_sideways_phone.webp` (1012 by 192 px from x 1252, y 666 of `out/settings/packs_from_pause_reason_sideways_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `109f01ba16921a76985ebb97fd5008df`); 1 later element of the layout, not its own children, lie over its box.
- least height: 302 by 55.5 pt (302 by 56 px) at main_menu / locked_row_tooltip_codex / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/main_menu/locked_row_tooltip_codex_computer.json`, element `tooltip words`, origin x 564, y 650.5 pt. Laid: raster 302 by 56 px; the picture scaled by 0.2000; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 293, y 9 and y 47; the top and bottom edges (284 px) need 1420.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 84.1, 217.9; the left and right edges (38 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_least_h__locked_row_tooltip_codex_computer.webp` (326 by 80 px from x 552, y 638 of `out/main_menu/locked_row_tooltip_codex_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `49f2939a00785b34467b5c3b17d0e634`); 1 later element of the layout, not its own children, lie over its box.
- greatest height: 329 by 72.5 pt (987 by 218 px) at settings / packs_from_pause_reason / sideways phone / 150%, `research/round7/lead/farm/r2/layouts/t150/settings/packs_from_pause_reason_sideways_phone.json`, element `tip over restore words`, origin x 421.5, y 155.5 pt. Laid: raster 987 by 218 px; the picture scaled by 0.6000; band 8.67 pt (26 px); corners: left 27, right 27, top 26, bottom 28 px; seams at x 27 and x 960, y 26 and y 190; the top and bottom edges (933 px) need 1555.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 292.8, 694.2; the left and right edges (164 px) need 273.3 px of a run of 224 px: the run is mirrored and repeated, 2 lengths, folds at y 108.0; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_greatest_h__packs_from_pause_reason_sideways_phone_t150.webp` (1012 by 242 px from x 1252, y 454 of `research/round7/lead/farm/r2/held/settings/packs_from_pause_reason_sideways_phone_t150.webp`, drawn 8:38 PM MT, Dec 1, md5 `5922a4bc98e191d82b5cc2cd347664a8`); 1 later element of the layout, not its own children, lie over its box.

### K03

#### `section.strip.iron`, in the tool `section.strip.iron` (by its `made` line)

- How drawn: kind plate; caps 165 and 165 px; run 1748 px; `clear_from` 108, 107; `way` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/section.strip.iron.webp`, 2078 by 214 px, md5 `4d0492b3a3dfb87fbbcba5e9df5ee6a7`. Its `made` line: `kit piece section.strip/iron (section.strip.iron.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 166 by 27.5 (498 by 82) | 291 by 33.5 (873 by 100) | 166 by 27.5 (498 by 82) | 174.5 by 46.5 (524 by 140) | 10, 29 |
| upright phone | 125% | 342.5 by 38 (1028 by 114) | 361 by 32 (1083 by 96) | 349 by 32 (1047 by 96) | 342.5 by 38 (1028 by 114) | 9, 24 |
| upright phone | 150% | 349 by 37 (1047 by 111) | 361 by 37 (1083 by 111) | 349 by 37 (1047 by 111) | 361 by 78 (1083 by 234) | 9, 24 |
| sideways phone | 100% | 166 by 27.5 (498 by 82) | 291 by 33.5 (873 by 100) | 227 by 27.5 (681 by 82) | 291 by 33.5 (873 by 100) | 9, 24 |
| sideways phone | 125% | 202.5 by 32 (608 by 96) | 342.5 by 38 (1028 by 114) | 202.5 by 32 (608 by 96) | 342.5 by 38 (1028 by 114) | 2, 4 |
| sideways phone | 150% | 239 by 66 (717 by 198) | 395.5 by 43 (1186 by 129) | 395.5 by 43 (1186 by 129) | 239 by 66 (717 by 198) | 2, 4 |
| iPad | 100% | 221 by 34.5 (442 by 69) | 294.5 by 44 (589 by 88) | 221 by 34.5 (442 by 69) | 294.5 by 44 (589 by 88) | 10, 29 |
| iPad | 125% | 267 by 40.5 (534 by 81) | 340.5 by 50 (681 by 100) | 267 by 40.5 (534 by 81) | 340.5 by 50 (681 by 100) | 10, 29 |
| iPad | 150% | 313 by 46.5 (626 by 93) | 386.5 by 56 (773 by 112) | 313 by 46.5 (626 by 93) | 386.5 by 56 (773 by 112) | 10, 29 |
| computer | 100% | 280 by 42.5 (280 by 42) | 411 by 61.5 (411 by 62) | 280 by 42.5 (280 by 42) | 411 by 61.5 (411 by 62) | 10, 29 |
| computer | 125% | 318.5 by 50 (318 by 50) | 480 by 70.5 (480 by 70) | 318.5 by 50 (318 by 50) | 480 by 70.5 (480 by 70) | 10, 29 |
| computer | 150% | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 9, 24 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 280 by 42.5 pt (280 by 42 px) at chest / chest_peak_five / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/chest/chest_peak_five_computer.json`, element `Gilded Spurs ribbon`, origin x 1111, y 610.5 pt. Laid: raster 280 by 42 px; the picture scaled by 0.1963 (its height to the height of the draw); caps x 0 to 32 and x 248 to 280; seams at x 32 and x 248; the middle (216 px, 1100.6 px of the run's 1748) is the run's two ends, cross-faded from x 135 to x 145; no repeat. Cut: `cuts/K03_section.strip.iron_least_w+least_h__chest_peak_five_computer.webp` (304 by 67 px from x 1099, y 598 of `out/chest/chest_peak_five_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `07c8516f1694d243c10a57e3cfc60199`); the element is turned, the cut is its unturned box.
- greatest width: 395.5 by 43 pt (1186 by 129 px) at chest / chest_peak_one / sideways phone / 150%, `research/round7/lead/farm/r2/layouts/t150/chest/chest_peak_one_sideways_phone.json`, element `Greatsword ribbon`, origin x 228, y 175.5 pt. Laid: raster 1186 by 129 px; the picture scaled by 0.6028 (its height to the height of the draw); caps x 0 to 99 and x 1087 to 1186; seams at x 99 and x 1087; the middle (988 px, 1639.0 px of the run's 1748) is the run's two ends, cross-faded from x 577 to x 609; no repeat. Cut: `cuts/K03_section.strip.iron_greatest_w__chest_peak_one_sideways_phone_t150.webp` (1211 by 154 px from x 672, y 514 of `out/chest/chest_peak_one_sideways_phone_t150.webp`, drawn 8:37 PM MT, Dec 1, md5 `28fbe74add673d2b352574114cf7ebd2`).
- greatest height: 361 by 78 pt (1083 by 234 px) at chest / chest_peak_one / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/chest/chest_peak_one_upright_phone.json`, element `Greatsword ribbon`, origin x 16, y 338.5 pt. Laid: raster 1083 by 234 px; the picture scaled by 1.0935 (its height to the height of the draw); caps x 0 to 180 and x 903 to 1083; seams at x 180 and x 903; the middle (723 px, 661.2 px of the run's 1748) is the run's two ends, cross-faded from x 513 to x 571; no repeat. Cut: `cuts/K03_section.strip.iron_greatest_h__chest_peak_one_upright_phone_t150.webp` (1107 by 259 px from x 36, y 1003 of `out/chest/chest_peak_one_upright_phone_t150.webp`, drawn 8:37 PM MT, Dec 1, md5 `519ef50510971bed7497bb16710d6808`).

#### `section.strip.gold`, in the tool `section.strip.gold` (by a name alike, not by a `made` line)

- No `made` line names `section.strip.gold`; the id `section.strip.gold` is alike in name and its `made` line reads `kit piece section.strip.gold/strip (redraw/section.strip.gold.strip.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind plate; caps 108 and 108 px; run 648 px; `clear_from` 88, 102; `way` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/section.strip.gold.strip.png`, 864 by 108 px, md5 `72268c18ed6154ff14a0fc2695125222`. Its `made` line: `kit piece section.strip.gold/strip (redraw/section.strip.gold.strip.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 311 by 36 (933 by 108) | 323 by 36 (969 by 108) | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 11, 11 |
| upright phone | 125% | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 11, 11 |
| upright phone | 150% | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 311 by 36 (933 by 108) | 11, 11 |
| sideways phone | 100% | 155 by 36 (465 by 108) | 201 by 36 (603 by 108) | 170 by 36 (510 by 108) | 170 by 36 (510 by 108) | 12, 12 |
| sideways phone | 125% | 155 by 36 (465 by 108) | 210.5 by 36 (632 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 12, 12 |
| sideways phone | 150% | 161.5 by 36 (484 by 108) | 178 by 36 (534 by 108) | 170 by 36 (510 by 108) | 170 by 36 (510 by 108) | 12, 12 |
| iPad | 100% | 246 by 60 (492 by 120) | 266 by 60 (532 by 120) | 246 by 60 (492 by 120) | 246 by 60 (492 by 120) | 12, 12 |
| iPad | 125% | 246 by 60 (492 by 120) | 280 by 60 (560 by 120) | 251 by 60 (502 by 120) | 251 by 60 (502 by 120) | 12, 12 |
| iPad | 150% | 246 by 60 (492 by 120) | 254.5 by 60 (509 by 120) | 246 by 60 (492 by 120) | 246 by 60 (492 by 120) | 12, 12 |
| computer | 100% | 339 by 82 (339 by 82) | 504.5 by 82 (504 by 82) | 374.5 by 82 (374 by 82) | 374.5 by 82 (374 by 82) | 12, 12 |
| computer | 125% | 406 by 82 (406 by 82) | 514 by 82 (514 by 82) | 446.5 by 82 (446 by 82) | 446.5 by 82 (446 by 82) | 12, 12 |
| computer | 150% | 348.5 by 82 (348 by 82) | 524.5 by 82 (524 by 82) | 446.5 by 82 (446 by 82) | 446.5 by 82 (446 by 82) | 12, 12 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 339 by 82 pt (339 by 82 px) at defeat / defeat_focus_retry / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_focus_retry_computer.json`, element `strip GOLD`, origin x 688.5, y 345.5 pt. Laid: raster 339 by 82 px; the picture scaled by 0.7593 (its height to the height of the draw); caps x 0 to 82 and x 257 to 339; seams at x 82 and x 257; the middle (175 px, 230.5 px of the run's 648) is the run's two ends, cross-faded from x 160 to x 180; no repeat. Cut: `cuts/K03_section.strip.gold_least_w__defeat_focus_retry_computer.webp` (364 by 107 px from x 676, y 333 of `out/defeat/defeat_focus_retry_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `97f04080fa0271ff4cbe9ba11c50ed25`).
- greatest width: 323 by 36 pt (969 by 108 px) at victory / victory_first_clear / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/victory/victory_first_clear_upright_phone.json`, element `strip GOLD`, origin x 35, y 278.5 pt. Laid: raster 969 by 108 px; the picture scaled by 1.0000 (its height to the height of the draw); caps x 0 to 108 and x 861 to 969; seams at x 108 and x 861; the middle (753 px) is the run and its mirror image (`way` 1), folded at x 485. Cut: `cuts/K03_section.strip.gold_greatest_w__victory_first_clear_upright_phone.webp` (993 by 133 px from x 93, y 823 of `out/victory/victory_first_clear_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `141279436f449453fb9ba07857ced8ba`).
- least height: 374.5 by 82 pt (374 by 82 px) at defeat / defeat_boss_ring / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_boss_ring_computer.json`, element `strip GOLD`, origin x 700.5, y 459 pt. Laid: raster 374 by 82 px; the picture scaled by 0.7593 (its height to the height of the draw); caps x 0 to 82 and x 292 to 374; seams at x 82 and x 292; the middle (210 px, 276.6 px of the run's 648) is the run's two ends, cross-faded from x 177 to x 197; no repeat. Cut: `cuts/K03_section.strip.gold_least_h__defeat_boss_ring_computer.webp` (399 by 106 px from x 688, y 447 of `out/defeat/defeat_boss_ring_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `73a5adb72972e7a4b223cc67ce82bfcf`).
- greatest height: 246 by 60 pt (492 by 120 px) at defeat / defeat_boss_ring / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_boss_ring_ipad.json`, element `strip GOLD`, origin x 273, y 321.5 pt. Laid: raster 492 by 120 px; the picture scaled by 1.1111 (its height to the height of the draw); caps x 0 to 120 and x 372 to 492; seams at x 120 and x 372; the middle (252 px, 226.8 px of the run's 648) is the run's two ends, cross-faded from x 231 to x 261; no repeat. Cut: `cuts/K03_section.strip.gold_greatest_h__defeat_boss_ring_ipad.webp` (516 by 144 px from x 534, y 631 of `out/defeat/defeat_boss_ring_ipad.webp`, drawn 8:22 PM MT, Dec 1, md5 `47d49fcb7e6cf005492ad968b32f8b88`).

#### `node.badge.badge`, in the tool `node.badge` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: passed.
- Kit picture: `references/kit/parts/node.badge.badge.webp`, 251 by 255 px, md5 `e9676b5a2c12ece64b30e9d435cf6b08`. Its `made` line: `kit piece node.badge/badge (node.badge.badge.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 24 by 24 (72 by 72) | 25 by 25 (75 by 75) | 24 by 24 (72 by 72) | 25 by 25 (75 by 75) | 13, 30 |
| upright phone | 125% | 24 by 24 (72 by 72) | 25 by 25 (75 by 75) | 24 by 24 (72 by 72) | 25 by 25 (75 by 75) | 13, 30 |
| upright phone | 150% | 25 by 25 (75 by 75) | 26 by 26 (78 by 78) | 25 by 25 (75 by 75) | 26 by 26 (78 by 78) | 13, 30 |
| sideways phone | 100% | 24 by 24 (72 by 72) | 27 by 27 (81 by 81) | 24 by 24 (72 by 72) | 27 by 27 (81 by 81) | 8, 19 |
| sideways phone | 125% | 24 by 24 (72 by 72) | 27 by 27 (81 by 81) | 24 by 24 (72 by 72) | 27 by 27 (81 by 81) | 8, 19 |
| sideways phone | 150% | 25 by 25 (75 by 75) | 26 by 26 (78 by 78) | 25 by 25 (75 by 75) | 26 by 26 (78 by 78) | 8, 19 |
| iPad | 100% | 28 by 28 (56 by 56) | 44 by 44 (88 by 88) | 28 by 28 (56 by 56) | 44 by 44 (88 by 88) | 8, 19 |
| iPad | 125% | 28 by 28 (56 by 56) | 44 by 44 (88 by 88) | 28 by 28 (56 by 56) | 44 by 44 (88 by 88) | 8, 19 |
| iPad | 150% | 33 by 33 (66 by 66) | 44 by 44 (88 by 88) | 33 by 33 (66 by 66) | 44 by 44 (88 by 88) | 8, 19 |
| computer | 100% | 35.5 by 35.5 (36 by 36) | 61.5 by 61.5 (62 by 62) | 35.5 by 35.5 (36 by 36) | 61.5 by 61.5 (62 by 62) | 8, 19 |
| computer | 125% | 43 by 43 (43 by 43) | 61.5 by 61.5 (62 by 62) | 43 by 43 (43 by 43) | 61.5 by 61.5 (62 by 62) | 8, 19 |
| computer | 150% | 51 by 51 (51 by 51) | 61.5 by 61.5 (62 by 62) | 51 by 51 (51 by 51) | 61.5 by 61.5 (62 by 62) | 8, 19 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 35.5 by 35.5 pt (36 by 36 px) at level_up / hand_pick_banish / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/level_up/hand_pick_banish_computer.json`, element `banish mark`, origin x 345, y 542.5 pt. Laid: scaled whole by 0.1392 to 34.9 by 35.5 px and centred in its box of 35.5 by 35.5 px (0.3 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_node.badge.badge_least_w+least_h__hand_pick_banish_computer.webp` (60 by 60 px from x 333, y 530 of `out/level_up/hand_pick_banish_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `0d4651db2c10f14a04c4b8c3c006956a`).
- greatest width, greatest height: 44 by 44 pt (88 by 88 px) at land_view / featured_event_others / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/land_view/featured_event_others_ipad.json`, element `seal 3 badge`, origin x 405, y 631 pt. Laid: scaled whole by 0.3451 to 86.6 by 88.0 px and centred in its box of 88 by 88 px (0.7 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_node.badge.badge_greatest_w+greatest_h__featured_event_others_ipad.webp` (112 by 112 px from x 798, y 1250 of `out/land_view/featured_event_others_ipad.webp`, drawn 8:24 PM MT, Dec 1, md5 `158b13d76938a525c32390a7988135cf`).

#### `bar.boss.notch.notch`, in the tool `bar.boss.notch` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: passed.
- Kit picture: `references/kit/parts/bar.boss.notch.notch.webp`, 192 by 1054 px, md5 `26677bda9e0a2b642f300d271a61be47`. Its `made` line: `kit piece bar.boss.notch/notch (bar.boss.notch.notch.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| upright phone | 125% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| upright phone | 150% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| sideways phone | 100% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| sideways phone | 125% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| sideways phone | 150% | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 4 by 22 (12 by 66) | 12, 24 |
| iPad | 100% | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 12, 24 |
| iPad | 125% | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 12, 24 |
| iPad | 150% | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 5 by 28 (10 by 56) | 6 by 33 (12 by 66) | 12, 24 |
| computer | 100% | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 12, 24 |
| computer | 125% | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 12, 24 |
| computer | 150% | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 7.5 by 41 (8 by 41) | 9.5 by 52 (10 by 52) | 12, 24 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 7.5 by 41 pt (8 by 41 px) at land_view / lord_level_best_bar / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/land_view/lord_level_best_bar_computer.json`, element `phase notch at 0.33`, origin x 1450, y 655 pt. Laid: scaled whole by 0.0389 to 7.5 by 41.0 px and centred in its box of 7.5 by 41 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_bar.boss.notch.notch_least_w+least_h__lord_level_best_bar_computer.webp` (32 by 65 px from x 1438, y 643 of `out/land_view/lord_level_best_bar_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `c5b7838c7b7f3d5b945ba03f70e219bd`).
- greatest width, greatest height: 4 by 22 pt (12 by 66 px) at defeat / defeat_lord_ring / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/defeat/defeat_lord_ring_upright_phone.json`, element `phase notch at 0.33`, origin x 143, y 310.5 pt. Laid: scaled whole by 0.0625 to 12.0 by 65.9 px and centred in its box of 12 by 66 px (0.0 px in from the left, 0.1 from the top); no seam, no repeat. Cut: `cuts/K03_bar.boss.notch.notch_greatest_w+greatest_h__defeat_lord_ring_upright_phone.webp` (36 by 91 px from x 417, y 919 of `out/defeat/defeat_lord_ring_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `4e998d92d39c2ad1be5ea9b1899176cf`).

#### `timer.flourish.flourish`, in the tool `timer.flourish` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/timer.flourish.flourish.png`, 200 by 99 px, md5 `d3e9405e153067ac96c5f4d647922a01`. Its `made` line: `kit piece timer.flourish/flourish (redraw/timer.flourish.flourish.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 42.5 by 21 (128 by 63) | 42.5 by 21 (128 by 63) | 42.5 by 21 (128 by 63) | 42.5 by 21 (128 by 63) | 1, 1 |
| upright phone | 125% | 50.5 by 25 (152 by 75) | 50.5 by 25 (152 by 75) | 50.5 by 25 (152 by 75) | 50.5 by 25 (152 by 75) | 1, 1 |
| upright phone | 150% | 58.5 by 29 (176 by 87) | 58.5 by 29 (176 by 87) | 58.5 by 29 (176 by 87) | 58.5 by 29 (176 by 87) | 1, 1 |
| sideways phone | 100% | 24 by 12 (72 by 36) | 42.5 by 21 (128 by 63) | 24 by 12 (72 by 36) | 42.5 by 21 (128 by 63) | 54, 110 |
| sideways phone | 125% | 24 by 12 (72 by 36) | 50.5 by 25 (152 by 75) | 24 by 12 (72 by 36) | 50.5 by 25 (152 by 75) | 54, 110 |
| sideways phone | 150% | 24 by 12 (72 by 36) | 58.5 by 29 (176 by 87) | 24 by 12 (72 by 36) | 58.5 by 29 (176 by 87) | 54, 110 |
| iPad | 100% | 40.5 by 20 (81 by 40) | 60.5 by 30 (121 by 60) | 40.5 by 20 (81 by 40) | 60.5 by 30 (121 by 60) | 83, 167 |
| iPad | 125% | 40.5 by 20 (81 by 40) | 70.5 by 35 (141 by 70) | 40.5 by 20 (81 by 40) | 70.5 by 35 (141 by 70) | 84, 169 |
| iPad | 150% | 40.5 by 20 (81 by 40) | 81 by 40 (162 by 80) | 40.5 by 20 (81 by 40) | 81 by 40 (162 by 80) | 85, 171 |
| computer | 100% | 55.5 by 27.5 (56 by 28) | 111 by 55 (111 by 55) | 55.5 by 27.5 (56 by 28) | 111 by 55 (111 by 55) | 100, 204 |
| computer | 125% | 55.5 by 27.5 (56 by 28) | 126.5 by 62.5 (126 by 62) | 55.5 by 27.5 (56 by 28) | 126.5 by 62.5 (126 by 62) | 101, 206 |
| computer | 150% | 55.5 by 27.5 (56 by 28) | 141.5 by 70 (142 by 70) | 55.5 by 27.5 (56 by 28) | 141.5 by 70 (142 by 70) | 102, 208 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 55.5 by 27.5 pt (56 by 28 px) at boss_bar / bar_dread / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_computer.json`, element `clock flourish left`, origin x 820.5, y 65 pt. Laid: scaled whole by 0.2775 to 55.5 by 27.5 px and centred in its box of 55.5 by 27.5 px (-0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_timer.flourish.flourish_least_w+least_h__bar_dread_computer.webp` (80 by 52 px from x 808, y 53 of `out/boss_bar/bar_dread_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `d74aba9c15c4b0b8e671af1e0b2362d2`).
- greatest width, greatest height: 58.5 by 29 pt (176 by 87 px) at teach_captions / teach_ride / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/teach_captions/teach_ride_upright_phone.json`, element `lesson run.teach.ride trail`, origin x 276, y 265 pt. Laid: scaled whole by 0.8775 to 175.5 by 86.9 px and centred in its box of 175.5 by 87 px (0.0 px in from the left, 0.1 from the top); no seam, no repeat. Cut: `cuts/K03_timer.flourish.flourish_greatest_w+greatest_h__teach_ride_upright_phone_t150.webp` (200 by 111 px from x 816, y 783 of `out/teach_captions/teach_ride_upright_phone_t150.webp`, drawn 8:37 PM MT, Dec 1, md5 `febd42a28db2d47788777a95c6dd457f`).

### K06

#### `card.frame.default.frame`, in the tool `card.frame.default` (by its `made` line)

- How drawn: kind frame; slice left 43, top 30, right 39, bottom 33 px; run 993 by 311 px; `slice_pt` 11; `effect` plate_shadow; `floor` floor.parchment; `floor_inset_pt` 3.3; `inner_shadow_pt` 9.9; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.default.frame.png`, 1075 by 374 px, md5 `023ab7edeb52556416273c7936f3508b`. Its `made` line: `kit piece card.frame.default/frame (redraw/card.frame.default.frame.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 148 by 147.5 (444 by 442) | 323 by 112 (969 by 336) | 323 by 80 (969 by 240) | 323 by 160 (969 by 480) | 20, 57 |
| upright phone | 125% | 148 by 176 (444 by 528) | 323 by 112 (969 by 336) | 323 by 80 (969 by 240) | 323 by 208 (969 by 624) | 21, 60 |
| upright phone | 150% | 148 by 186 (444 by 558) | 323 by 88 (969 by 264) | 323 by 64 (969 by 192) | 323 by 251.5 (969 by 754) | 22, 63 |
| sideways phone | 100% | 154 by 159.5 (462 by 478) | 566 by 100 (1698 by 300) | 566 by 72 (1698 by 216) | 154 by 159.5 (462 by 478) | 20, 57 |
| sideways phone | 125% | 154 by 188 (462 by 564) | 330 by 100 (990 by 300) | 330 by 72 (990 by 216) | 228 by 306.5 (684 by 920) | 21, 110 |
| sideways phone | 150% | 154 by 194 (462 by 582) | 320 by 100 (960 by 300) | 320 by 72 (960 by 216) | 238 by 340 (714 by 1020) | 22, 116 |
| iPad | 100% | 227 by 240.5 (454 by 481) | 481 by 185 (962 by 370) | 481 by 185 (962 by 370) | 316 by 289.5 (632 by 579) | 20, 57 |
| iPad | 125% | 227 by 246.5 (454 by 493) | 481 by 191 (962 by 382) | 481 by 191 (962 by 382) | 316 by 354 (632 by 708) | 21, 60 |
| iPad | 150% | 227 by 291 (454 by 582) | 481 by 152 (962 by 304) | 481 by 108 (962 by 216) | 481 by 401 (962 by 802) | 22, 116 |
| computer | 100% | 361 by 346.5 (361 by 346) | 695.5 by 234 (696 by 234) | 695.5 by 234 (696 by 234) | 457 by 421 (457 by 421) | 21, 58 |
| computer | 125% | 361 by 389 (361 by 389) | 872 by 243 (872 by 243) | 872 by 243 (872 by 243) | 574.5 by 500.5 (574 by 500) | 22, 61 |
| computer | 150% | 361 by 518 (361 by 518) | 902 by 252 (902 by 252) | 902 by 252 (902 by 252) | 594.5 by 650.5 (594 by 650) | 23, 64 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 361 by 346.5 pt (361 by 346 px) at kit_swatch / swatch / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/kit_swatch/swatch_computer.json`, element `card Greatsword`, origin x 1020, y 481 pt. Laid: raster 361 by 346 px; the picture scaled by 0.8529; band 26 pt (26 px); the whole frame at 2.326 of its own band; the element asks `slice_pt` 25.588; corners: left 37, right 33, top 26, bottom 28 px; seams at x 37 and x 328, y 26 and y 318; the top and bottom edges (291 px) are cut from the centre of the run, the picture's x 368.9 to 710.1; no fold, no repeat; the left and right edges (292 px) need 342.3 px of a run of 311 px: the run is mirrored and repeated, 2 lengths, folds at y 172.0; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_least_w__swatch_computer.webp` (385 by 371 px from x 1008, y 469 of `out/kit_swatch/swatch_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `0f148382ae57ea1608ed95fec470ad12`).
- greatest width: 566 by 100 pt (1698 by 300 px) at level_up / hand_fallback_only / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/level_up/hand_fallback_only_sideways_phone.json`, element `card Gold`, origin x 59, y 198 pt. Laid: raster 1698 by 300 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 1648, y 38 and y 258; the top and bottom edges (1593 px) need 1245.1 px of a run of 993 px: the run is mirrored and repeated, 2 lengths, folds at x 851.5; the left and right edges (220 px) are cut from the centre of the run, the picture's y 99.5 to 271.5; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_greatest_w__hand_fallback_only_sideways_phone.webp` (1722 by 324 px from x 165, y 582 of `out/level_up/hand_fallback_only_sideways_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `ab8f4c81586444ec389e19ba049acf57`).
- least height: 323 by 64 pt (969 by 192 px) at level_up / hand_reroll_dim_with_items / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/level_up/hand_reroll_dim_with_items_upright_phone.json`, element `card Gold`, origin x 35, y 576.5 pt. Laid: raster 969 by 192 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 919, y 38 and y 150; the top and bottom edges (864 px) are cut from the centre of the run, the picture's x 201.8 to 877.2; no fold, no repeat; the left and right edges (112 px) are cut from the centre of the run, the picture's y 141.7 to 229.3; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_least_h__hand_reroll_dim_with_items_upright_phone_t150.webp` (993 by 217 px from x 93, y 1717 of `out/level_up/hand_reroll_dim_with_items_upright_phone_t150.webp`, drawn 8:44 PM MT, Dec 1, md5 `021f9ad16cf26de7ba4903ab842d2d7c`).
- greatest height: 238 by 340 pt (714 by 1020 px) at level_up / hand_risen_heal / sideways phone / 150%, `research/round7/lead/farm/r2/layouts/t150/level_up/hand_risen_heal_sideways_phone.json`, element `card pane`, origin x 387, y 29 pt. Laid: raster 714 by 1020 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 664, y 38 and y 978; the top and bottom edges (609 px) are cut from the centre of the run, the picture's x 301.5 to 777.5; no fold, no repeat; the left and right edges (940 px) need 734.7 px of a run of 311 px: the run is mirrored and repeated, 3 lengths, folds at y 309.1, 706.9; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_greatest_h__hand_risen_heal_sideways_phone_t150.webp` (738 by 1044 px from x 1149, y 75 of `out/level_up/hand_risen_heal_sideways_phone_t150.webp`, drawn 8:44 PM MT, Dec 1, md5 `b71a8557c05d92199982cc7659add9ea`).

#### `panel.parchment.frame.frame`, in the tool `panel.parchment.frame` (by its `made` line)

- How drawn: kind frame; slice left 30, top 43, right 29, bottom 40 px; run 662 by 637 px; `slice_pt` 10; `effect` plate_shadow; `floor` floor.parchment; `floor_inset_pt` 3.3; `inner_shadow_pt` 9.9; status in `parts.json`: fault.
- Kit picture: `references/kit/parts/panel.parchment.frame.frame.webp`, 721 by 720 px, md5 `0cac38108bfec79d32afd3e6af26bfa2`. Its `made` line: `kit piece panel.parchment.frame/frame (panel.parchment.frame.frame.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 323 by 300.5 (969 by 902) | 323 by 300.5 (969 by 902) | 323 by 300.5 (969 by 902) | 323 by 300.5 (969 by 902) | 13, 13 |
| upright phone | 125% | 323 by 369 (969 by 1107) | 323 by 369 (969 by 1107) | 323 by 369 (969 by 1107) | 323 by 369 (969 by 1107) | 13, 13 |
| upright phone | 150% | 323 by 403 (969 by 1209) | 323 by 403 (969 by 1209) | 323 by 403 (969 by 1209) | 323 by 403 (969 by 1209) | 13, 13 |
| sideways phone | 100% | 315.5 by 252 (946 by 756) | 315.5 by 252 (946 by 756) | 315.5 by 252 (946 by 756) | 315.5 by 252 (946 by 756) | 13, 13 |
| sideways phone | 125% | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 13, 13 |
| sideways phone | 150% | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 315.5 by 259 (946 by 777) | 13, 13 |
| iPad | 100% | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 13, 13 |
| iPad | 125% | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 13, 13 |
| iPad | 150% | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 424 by 532 (848 by 1064) | 13, 13 |
| computer | 100% | 532 by 456 (532 by 456) | 532 by 456 (532 by 456) | 532 by 456 (532 by 456) | 532 by 456 (532 by 456) | 13, 13 |
| computer | 125% | 445.5 by 719 (446 by 719) | 445.5 by 719 (446 by 719) | 445.5 by 719 (446 by 719) | 445.5 by 719 (446 by 719) | 13, 13 |
| computer | 150% | 475 by 715 (475 by 715) | 475 by 715 (475 by 715) | 475 by 715 (475 by 715) | 475 by 715 (475 by 715) | 13, 13 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 445.5 by 719 pt (446 by 719 px) at upgrades / first_defeat_buy / computer / 125%, `research/round7/lead/farm/r2/layouts/t125/upgrades/first_defeat_buy_computer.json`, element `selected purchase`, origin x 1047, y 285 pt. Laid: raster 446 by 719 px; the picture scaled by 0.2326; band 10 pt (10 px); corners: left 7, right 7, top 10, bottom 9 px; seams at x 7 and x 439, y 10 and y 710; the top and bottom edges (432 px) need 1857.6 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 146.0, 300.0; the left and right edges (700 px) need 3010.0 px of a run of 637 px: the run is mirrored and repeated, 5 lengths, folds at y 137.8, 285.9, 434.1, 582.2; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_least_w__first_defeat_buy_computer_t125.webp` (470 by 743 px from x 1035, y 273 of `out/upgrades/first_defeat_buy_computer_t125.webp`, drawn 8:32 PM MT, Dec 1, md5 `62eb287c33d7da7d84232d0cf71a1d3f`); 5 later elements of the layout, not its own children, lie over its box.
- greatest width: 323 by 300.5 pt (969 by 902 px) at upgrades / first_defeat_buy / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/upgrades/first_defeat_buy_upright_phone.json`, element `selected purchase`, origin x 35, y 498.5 pt. Laid: raster 969 by 902 px; the picture scaled by 0.6977; band 10 pt (30 px); corners: left 21, right 20, top 30, bottom 28 px; seams at x 21 and x 949, y 30 and y 874; the top and bottom edges (928 px) need 1330.1 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 254.1, 715.9; the left and right edges (844 px) need 1209.7 px of a run of 637 px: the run is mirrored and repeated, 2 lengths, folds at y 452.0; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_greatest_w__first_defeat_buy_upright_phone.webp` (993 by 926 px from x 93, y 1483 of `out/upgrades/first_defeat_buy_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `13dac5579c872a42bf84c7c4c47e9042`); 35 later elements of the layout, not its own children, lie over its box.
- least height: 532 by 456 pt (532 by 456 px) at upgrades / first_defeat_buy / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/upgrades/first_defeat_buy_computer.json`, element `selected purchase`, origin x 997.5, y 275.5 pt. Laid: raster 532 by 456 px; the picture scaled by 0.2326; band 10 pt (10 px); corners: left 7, right 7, top 10, bottom 9 px; seams at x 7 and x 525, y 10 and y 447; the top and bottom edges (518 px) need 2227.4 px of a run of 662 px: the run is mirrored and repeated, 4 lengths, folds at x 112.0, 266.0, 420.0; the left and right edges (437 px) need 1879.1 px of a run of 637 px: the run is mirrored and repeated, 3 lengths, folds at y 154.4, 302.6; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_least_h__first_defeat_buy_computer.webp` (557 by 481 px from x 985, y 263 of `out/upgrades/first_defeat_buy_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `69cbcf5d1795d8bd2e0aecff5dba0889`); 4 later elements of the layout, not its own children, lie over its box.
- greatest height: 323 by 403 pt (969 by 1209 px) at upgrades / first_defeat_buy / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/upgrades/first_defeat_buy_upright_phone.json`, element `selected purchase`, origin x 35, y 396 pt. Laid: raster 969 by 1209 px; the picture scaled by 0.6977; band 10 pt (30 px); corners: left 21, right 20, top 30, bottom 28 px; seams at x 21 and x 949, y 30 and y 1181; the top and bottom edges (928 px) need 1330.1 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 254.1, 715.9; the left and right edges (1151 px) need 1649.8 px of a run of 637 px: the run is mirrored and repeated, 3 lengths, folds at y 383.3, 827.7; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_greatest_h__first_defeat_buy_upright_phone_t150.webp` (993 by 1233 px from x 93, y 1176 of `out/upgrades/first_defeat_buy_upright_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `d8dbf6fb66424f7d38199815608027b9`); 40 later elements of the layout, not its own children, lie over its box.

### K07

#### `card.frame.dark.frame`, in the tool `card.frame.dark` (by its `made` line)

- How drawn: kind frame; slice left 30, top 30, right 31, bottom 30 px; run 1099 by 387 px; `slice_pt` 5.04; `floor` floor.iron; `floor_inset_pt` 2.5; `inner_shadow_pt` 4.5; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.dark.frame.png`, 1160 by 447 px, md5 `706700e5cd56f432475285d5ac4dd8a1`. Its `made` line: `kit piece card.frame.dark/frame (redraw/card.frame.dark.frame.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 166 by 118.5 (498 by 356) | 361 by 315.5 (1083 by 946) | 345 by 41.5 (1035 by 124) | 361 by 315.5 (1083 by 946) | 64, 138 |
| upright phone | 125% | 170 by 124.5 (510 by 374) | 361 by 158 (1083 by 474) | 333 by 76 (999 by 228) | 361 by 445.5 (1083 by 1336) | 65, 140 |
| upright phone | 150% | 175 by 146 (525 by 438) | 361 by 182 (1083 by 546) | 333 by 86 (999 by 258) | 361 by 441 (1083 by 1323) | 65, 140 |
| sideways phone | 100% | 138 by 118 (414 by 354) | 710 by 107.5 (2130 by 322) | 305 by 41.5 (915 by 124) | 537.5 by 300 (1612 by 900) | 63, 136 |
| sideways phone | 125% | 140 by 150.5 (420 by 452) | 710 by 107.5 (2130 by 322) | 299 by 46 (897 by 138) | 537.5 by 357 (1612 by 1071) | 63, 123 |
| sideways phone | 150% | 140 by 157 (420 by 471) | 710 by 107.5 (2130 by 322) | 290 by 51 (870 by 153) | 509 by 357 (1527 by 1071) | 63, 123 |
| iPad | 100% | 169.5 by 323.5 (339 by 647) | 534 by 579 (1068 by 1158) | 391.5 by 56 (783 by 112) | 534 by 579 (1068 by 1158) | 63, 140 |
| iPad | 125% | 188.5 by 396 (377 by 792) | 534 by 62 (1068 by 124) | 534 by 62 (1068 by 124) | 534 by 579 (1068 by 1158) | 63, 140 |
| iPad | 150% | 298.5 by 390.5 (597 by 781) | 534 by 579 (1068 by 1158) | 518 by 116 (1036 by 232) | 534 by 579 (1068 by 1158) | 63, 140 |
| computer | 100% | 280 by 276.5 (280 by 276) | 1002 by 798.5 (1002 by 798) | 751.5 by 78.5 (752 by 78) | 1002 by 798.5 (1002 by 798) | 64, 141 |
| computer | 125% | 318.5 by 291 (318 by 291) | 1002 by 87.5 (1002 by 88) | 978 by 87.5 (978 by 88) | 1002 by 791 (1002 by 791) | 64, 141 |
| computer | 150% | 319 by 306 (319 by 306) | 1002 by 96.5 (1002 by 96) | 978 by 96.5 (978 by 96) | 1002 by 783 (1002 by 783) | 64, 141 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 280 by 276.5 pt (280 by 276 px) at chest / chest_peak_five / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/chest/chest_peak_five_computer.json`, element `Gilded Spurs card`, origin x 1111, y 430.5 pt. Laid: raster 280 by 276 px; the picture scaled by 0.1680; band 5 pt (5 px); corners: left 5, right 5, top 5, bottom 5 px; seams at x 5 and x 275, y 5 and y 271; the top and bottom edges (270 px) need 1607.1 px of a run of 1099 px: the run is mirrored and repeated, 2 lengths, folds at x 140.0; the left and right edges (266 px) need 1583.3 px of a run of 387 px: the run is mirrored and repeated, 5 lengths, folds at y 40.5, 105.5, 170.5, 235.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_least_w__chest_peak_five_computer.webp` (304 by 301 px from x 1099, y 418 of `out/chest/chest_peak_five_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `07c8516f1694d243c10a57e3cfc60199`); the element is turned, the cut is its unturned box.
- greatest width: 710 by 107.5 pt (2130 by 322 px) at packs / focus_first_card / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/packs/focus_first_card_sideways_phone.json`, element `card pack a`, origin x 66, y 79 pt. Laid: raster 2130 by 322 px; the picture scaled by 0.5040; band 5 pt (15 px); corners: left 15, right 16, top 15, bottom 15 px; seams at x 15 and x 2114, y 15 and y 307; the top and bottom edges (2099 px) need 4164.7 px of a run of 1099 px: the run is mirrored and repeated, 4 lengths, folds at x 510.6, 1064.5, 1618.4; the left and right edges (292 px) need 579.4 px of a run of 387 px: the run is mirrored and repeated, 2 lengths, folds at y 161.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_greatest_w__focus_first_card_sideways_phone.webp` (2154 by 347 px from x 186, y 225 of `out/packs/focus_first_card_sideways_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `476ea2a0c998e7e5062bbc085b94b241`); it lies under the dim layer `sample band a` and what is laid over that.
- least height: 751.5 by 78.5 pt (752 by 78 px) at outfitter / focus_tab_grid / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/outfitter/focus_tab_grid_computer.json`, element `card nameplate`, origin x 62, y 747 pt. Laid: raster 752 by 78 px; the picture scaled by 0.1680; band 5 pt (5 px); corners: left 5, right 5, top 5, bottom 5 px; seams at x 5 and x 747, y 5 and y 73; the top and bottom edges (742 px) need 4416.7 px of a run of 1099 px: the run is mirrored and repeated, 5 lengths, folds at x 99.1, 283.7, 468.3, 652.9; the left and right edges (68 px) need 404.8 px of a run of 387 px: the run is mirrored and repeated, 2 lengths, folds at y 39.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_least_h__focus_tab_grid_computer.webp` (776 by 103 px from x 50, y 735 of `out/outfitter/focus_tab_grid_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `32832adec01a09bbf6ba86d367b665ff`).
- greatest height: 361 by 445.5 pt (1083 by 1336 px) at chest / chest_war_chest / upright phone / 125%, `research/round7/lead/farm/r2/layouts/t125/chest/chest_war_chest_upright_phone.json`, element `the rewards`, origin x 16, y 211.5 pt. Laid: raster 1083 by 1336 px; the picture scaled by 0.5040; band 5 pt (15 px); corners: left 15, right 16, top 15, bottom 15 px; seams at x 15 and x 1067, y 15 and y 1321; the top and bottom edges (1052 px) need 2087.3 px of a run of 1099 px: the run is mirrored and repeated, 2 lengths, folds at x 541.0; the left and right edges (1306 px) need 2591.3 px of a run of 387 px: the run is mirrored and repeated, 7 lengths, folds at y 180.4, 375.4, 570.5, 765.5, 960.6, 1155.6; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_greatest_h__chest_war_chest_upright_phone_t125.webp` (1107 by 1361 px from x 36, y 622 of `out/chest/chest_war_chest_upright_phone_t125.webp`, drawn 8:28 PM MT, Dec 1, md5 `b8ae6ae0b2d47a597d2114a35e7db516`); 19 later elements of the layout, not its own children, lie over its box.

#### `card.frame.gold.frame`, in the tool `card.frame.gold` (by its `made` line)

- How drawn: kind frame; slice left 39, top 38, right 39, bottom 37 px; run 1113 by 456 px; `slice_pt` 9; `band` 18; `effect` glow_gold_soft; `floor` floor.iron; `floor_inset_pt` 3.6; `inner_shadow_pt` 8.1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.gold.frame.png`, 1191 by 531 px, md5 `fb6389b72cf1c9997d0c4fad63b067df`. Its `made` line: `kit piece card.frame.gold/frame (redraw/card.frame.gold.frame.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 337 by 282 (1011 by 846) | 361 by 234 (1083 by 702) | 361 by 234 (1083 by 702) | 361 by 331 (1083 by 993) | 5, 9 |
| upright phone | 125% | 361 by 267 (1083 by 801) | 361 by 267 (1083 by 801) | 361 by 72 (1083 by 216) | 361 by 396 (1083 by 1188) | 5, 12 |
| upright phone | 150% | 337 by 343 (1011 by 1029) | 361 by 328.5 (1083 by 986) | 337 by 77 (1011 by 231) | 361 by 487.5 (1083 by 1462) | 5, 12 |
| sideways phone | 100% | 542 by 200 (1626 by 600) | 566 by 171.5 (1698 by 514) | 566 by 164 (1698 by 492) | 566 by 293 (1698 by 879) | 5, 9 |
| sideways phone | 125% | 214 by 103 (642 by 309) | 566 by 271 (1698 by 813) | 214 by 74 (642 by 222) | 566 by 335 (1698 by 1005) | 5, 18 |
| sideways phone | 150% | 214 by 108 (642 by 324) | 566 by 310.5 (1698 by 932) | 214 by 79 (642 by 237) | 342 by 354.5 (1026 by 1064) | 5, 18 |
| iPad | 100% | 385 by 325 (770 by 650) | 484 by 399.5 (968 by 799) | 385 by 325 (770 by 650) | 484 by 399.5 (968 by 799) | 5, 9 |
| iPad | 125% | 479 by 399 (958 by 798) | 513 by 339 (1026 by 678) | 513 by 339 (1026 by 678) | 479 by 399 (958 by 798) | 5, 9 |
| iPad | 150% | 312.5 by 156 (625 by 312) | 619.5 by 327.5 (1239 by 655) | 316.5 by 108 (633 by 216) | 619.5 by 396 (1239 by 792) | 5, 18 |
| computer | 100% | 583 by 599.5 (583 by 600) | 643 by 579.5 (643 by 580) | 643 by 505.5 (643 by 506) | 583 by 599.5 (583 by 600) | 5, 9 |
| computer | 125% | 673 by 525 (673 by 525) | 723.5 by 600 (724 by 600) | 673 by 525 (673 by 525) | 723.5 by 600 (724 by 600) | 5, 9 |
| computer | 150% | 864.5 by 600 (864 by 600) | 1190 by 505 (1190 by 505) | 1190 by 505 (1190 by 505) | 864.5 by 600 (864 by 600) | 5, 9 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 583 by 599.5 pt (583 by 600 px) at evolve_fuse_choice / choice_many_scrolling / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/evolve_fuse_choice/choice_many_scrolling_computer.json`, element `card Aegis of the Last Keep`, origin x 1262.5, y 320.5 pt. Laid: raster 583 by 600 px; the picture scaled by 0.2368; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 574, y 9 and y 591; the top and bottom edges (565 px) need 2385.6 px of a run of 1113 px: the run is mirrored and repeated, 3 lengths, folds at x 159.7, 423.3; the left and right edges (582 px) need 2457.3 px of a run of 456 px: the run is mirrored and repeated, 6 lengths, folds at y 84.0, 192.0, 300.0, 408.0, 516.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_least_w__choice_many_scrolling_computer.webp` (608 by 624 px from x 1250, y 308 of `out/evolve_fuse_choice/choice_many_scrolling_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `138f8ad3d28a1cabf6ed6527f04e320f`).
- greatest width: 566 by 171.5 pt (1698 by 514 px) at evolve_fuse_choice / choice_closes_lines / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/evolve_fuse_choice/choice_closes_lines_sideways_phone.json`, element `card Aegis of the Last Keep`, origin x 59, y 14 pt. Laid: raster 1698 by 514 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1670, y 27 and y 488; the top and bottom edges (1642 px) need 2311.0 px of a run of 1113 px: the run is mirrored and repeated, 3 lengths, folds at x 453.6, 1244.4; the left and right edges (461 px) need 648.8 px of a run of 456 px: the run is mirrored and repeated, 2 lengths, folds at y 257.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_greatest_w__choice_closes_lines_sideways_phone.webp` (1722 by 539 px from x 165, y 30 of `out/evolve_fuse_choice/choice_closes_lines_sideways_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `77a6e8bc79f472cb0371d772d21ca6a7`).
- least height: 361 by 72 pt (1083 by 216 px) at evolve_fuse_choice / choice_many_scrolling / upright phone / 125%, `research/round7/lead/farm/r2/layouts/t125/evolve_fuse_choice/choice_many_scrolling_upright_phone.json`, element `card Aegis of the Last Keep`, origin x 16, y 584 pt. Laid: raster 1083 by 216 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1055, y 27 and y 190; the top and bottom edges (1027 px) need 1445.4 px of a run of 1113 px: the run is mirrored and repeated, 2 lengths, folds at x 541.5; the left and right edges (163 px) are cut from the centre of the run, the picture's y 151.3 to 380.7; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_least_h__choice_many_scrolling_upright_phone_t125.webp` (1107 by 240 px from x 36, y 1740 of `out/evolve_fuse_choice/choice_many_scrolling_upright_phone_t125.webp`, drawn 8:32 PM MT, Dec 1, md5 `4bbc902d5406bc9b333bd02cb2046e93`).
- greatest height: 361 by 487.5 pt (1083 by 1462 px) at evolve_fuse_choice / choice_one_fusion / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/evolve_fuse_choice/choice_one_fusion_upright_phone.json`, element `card Unbroken Charge`, origin x 16, y 221 pt. Laid: raster 1083 by 1462 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1055, y 27 and y 1436; the top and bottom edges (1027 px) need 1445.4 px of a run of 1113 px: the run is mirrored and repeated, 2 lengths, folds at x 541.5; the left and right edges (1409 px) need 1983.0 px of a run of 456 px: the run is mirrored and repeated, 5 lengths, folds at y 245.5, 569.5, 893.5, 1217.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_greatest_h__choice_one_fusion_upright_phone_t150.webp` (1107 by 1487 px from x 36, y 651 of `out/evolve_fuse_choice/choice_one_fusion_upright_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `a8d5c542836278dcbe4a7a46f820787d`).

### K17

#### `bar.escape.track.track`, in the tool `bar.escape.track` (by its `made` line)

- How drawn: kind plate; caps 60 and 60 px; run 578 px; well 13, 7, 13, 7; `clear_from` 16, 16; `grain_from` fill.goldleaf; `way` 3; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.escape.track.track.png`, 698 by 44 px, md5 `f5e76016dc4a6b17e7aca77c7123584f`. Its `made` line: `kit piece bar.escape.track/track (redraw/bar.escape.track.track.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 151 by 16 (453 by 48) | 175 by 24 (525 by 72) | 175 by 16 (525 by 48) | 175 by 24 (525 by 72) | 5, 5 |
| upright phone | 125% | 151 by 16 (453 by 48) | 175 by 24 (525 by 72) | 175 by 16 (525 by 48) | 175 by 24 (525 by 72) | 5, 5 |
| upright phone | 150% | 151 by 16 (453 by 48) | 175 by 24 (525 by 72) | 175 by 16 (525 by 48) | 175 by 24 (525 by 72) | 5, 5 |
| sideways phone | 100% | 252 by 16 (756 by 48) | 274 by 22 (822 by 66) | 274 by 16 (822 by 48) | 274 by 22 (822 by 66) | 5, 5 |
| sideways phone | 125% | 252 by 16 (756 by 48) | 274 by 22 (822 by 66) | 274 by 16 (822 by 48) | 274 by 22 (822 by 66) | 5, 5 |
| sideways phone | 150% | 252 by 16 (756 by 48) | 274 by 22 (822 by 66) | 274 by 16 (822 by 48) | 274 by 22 (822 by 66) | 5, 5 |
| iPad | 100% | 320 by 24 (640 by 48) | 360 by 40 (720 by 80) | 360 by 24 (720 by 48) | 360 by 40 (720 by 80) | 5, 5 |
| iPad | 125% | 320 by 24 (640 by 48) | 360 by 40 (720 by 80) | 360 by 24 (720 by 48) | 360 by 40 (720 by 80) | 5, 5 |
| iPad | 150% | 320 by 24 (640 by 48) | 360 by 40 (720 by 80) | 360 by 24 (720 by 48) | 360 by 40 (720 by 80) | 5, 5 |
| computer | 100% | 531 by 38 (531 by 38) | 578 by 47 (578 by 47) | 578 by 38 (578 by 38) | 578 by 47 (578 by 47) | 5, 5 |
| computer | 125% | 531 by 38 (531 by 38) | 578 by 47 (578 by 47) | 578 by 38 (578 by 38) | 578 by 47 (578 by 47) | 5, 5 |
| computer | 150% | 531 by 38 (531 by 38) | 578 by 47 (578 by 47) | 578 by 38 (578 by 38) | 578 by 47 (578 by 47) | 5, 5 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 151 by 16 pt (453 by 48 px) at boss_bar / bar_runner_paused / upright phone / 125%, `research/round7/lead/farm/r2/layouts/t125/boss_bar/bar_runner_paused_upright_phone.json`, element `gate clock (paused)`, origin x 226, y 180 pt. Laid: raster 453 by 48 px; the picture scaled by 1.0909 (its height to the height of the draw); caps x 0 to 65 and x 388 to 453; seams at x 65 and x 388; the middle (323 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 65 and x 388, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_least_w__bar_runner_paused_upright_phone_t125.webp` (477 by 72 px from x 666, y 528 of `out/boss_bar/bar_runner_paused_upright_phone_t125.webp`, drawn 8:34 PM MT, Dec 1, md5 `943b0b10d0286adda615d6ddc1fd0ec1`); 2 later elements of the layout, not its own children, lie over its box.
- greatest width: 274 by 22 pt (822 by 66 px) at boss_bar / bar_runner_escaping / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_sideways_phone.json`, element `gate clock strip (run out)`, origin x 300, y 98.5 pt. Laid: raster 822 by 66 px; the picture scaled by 1.5000 (its height to the height of the draw); caps x 0 to 90 and x 732 to 822; seams at x 90 and x 732; the middle (642 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 90 and x 732, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_greatest_w__bar_runner_escaping_sideways_phone.webp` (846 by 91 px from x 888, y 283 of `out/boss_bar/bar_runner_escaping_sideways_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `76f4680a5409fbab417ea891ab025b6c`).
- least height: 578 by 38 pt (578 by 38 px) at boss_bar / bar_runner_longest_running / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_longest_running_computer.json`, element `gate clock`, origin x 694.5, y 264.5 pt. Laid: raster 578 by 38 px; the picture scaled by 0.8636 (its height to the height of the draw); caps x 0 to 52 and x 526 to 578; seams at x 52 and x 526; the middle (474 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 52 and x 526, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_least_h__bar_runner_longest_running_computer.webp` (603 by 63 px from x 682, y 252 of `out/boss_bar/bar_runner_longest_running_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `677e32a93a20510947fae8910fc15447`).
- greatest height: 360 by 40 pt (720 by 80 px) at boss_bar / bar_runner_escaping / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_runner_escaping_ipad.json`, element `gate clock strip (run out)`, origin x 352, y 162 pt. Laid: raster 720 by 80 px; the picture scaled by 1.8182 (its height to the height of the draw); caps x 0 to 109 and x 611 to 720; seams at x 109 and x 611; the middle (502 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 109 and x 611, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_greatest_h__bar_runner_escaping_ipad.webp` (744 by 104 px from x 692, y 312 of `out/boss_bar/bar_runner_escaping_ipad.webp`, drawn 8:24 PM MT, Dec 1, md5 `47918f0154f2dd16ca01979ef7618d2f`).

#### `plate.row.row`, in the tool `plate.row.row` (by its `made` line)

- How drawn: kind frame; slice left 507, top 64, right 99, bottom 61 px; run 546 by 69 px; `slice_pt` 21.33; `middle` own; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/plate.row.row.png`, 1152 by 194 px, md5 `6454d7d2ea1be55daa514ef1de1017d0`. Its `made` line: `kit piece plate.row/row (redraw/plate.row.row.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `plate.row.row` (MEASURED over 3824 layouts at a Text size).

#### `plate.row.row`, in the tool `plate.row` (the part's own id, made from another piece)

- The id `plate.row` bears the kit part's name and is made from another piece: its `made` line reads `kit piece plate.row/normal_t3 (redraw/plate.row.normal_t3.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind frame; slice left 111, top 101, right 111, bottom 101 px; run 1818 by 276 px; `slice_pt` 11; `band_pt` 1.44; `middle` own; status in `parts.json`: fault.
- Kit picture: `references/kit/parts/redraw/plate.row.normal_t3.webp`, 2040 by 478 px, md5 `efbc387ddf4cd70cab44dcb3c8ba33ae`. Its `made` line: `kit piece plate.row/normal_t3 (redraw/plate.row.normal_t3.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 151.5 by 54.5 (454 by 164) | 361 by 72 (1083 by 216) | 323 by 35.5 (969 by 106) | 311 by 190 (933 by 570) | 91, 503 |
| upright phone | 125% | 297 by 88 (891 by 264) | 361 by 82 (1083 by 246) | 323 by 40 (969 by 120) | 311 by 190.5 (933 by 572) | 92, 514 |
| upright phone | 150% | 297 by 103 (891 by 309) | 361 by 121 (1083 by 363) | 323 by 45 (969 by 135) | 311 by 301.5 (933 by 904) | 92, 513 |
| sideways phone | 100% | 178 by 54.5 (534 by 164) | 680 by 55 (2040 by 165) | 676 by 35.5 (2028 by 106) | 216 by 124.5 (648 by 374) | 77, 373 |
| sideways phone | 125% | 178 by 64 (534 by 192) | 696 by 64 (2088 by 192) | 676 by 40 (2028 by 120) | 336 by 172 (1008 by 516) | 77, 373 |
| sideways phone | 150% | 277 by 124.5 (831 by 374) | 696 by 45 (2088 by 135) | 676 by 45 (2028 by 135) | 277 by 230 (831 by 690) | 77, 373 |
| iPad | 100% | 286 by 62 (572 by 124) | 924 by 62 (1848 by 124) | 286 by 42.5 (572 by 85) | 453 by 190.5 (906 by 381) | 80, 375 |
| iPad | 125% | 286 by 76 (572 by 152) | 936 by 48.5 (1872 by 97) | 730 by 48.5 (1460 by 97) | 453 by 245.5 (906 by 491) | 80, 375 |
| iPad | 150% | 286 by 88 (572 by 176) | 936 by 54.5 (1872 by 109) | 646 by 54 (1292 by 108) | 453 by 275 (906 by 550) | 80, 375 |
| computer | 100% | 292 by 94 (292 by 94) | 1701.5 by 72.5 (1702 by 72) | 521 by 52 (521 by 52) | 438 by 247 (438 by 247) | 81, 339 |
| computer | 125% | 575 by 117 (575 by 117) | 1733 by 81.5 (1733 by 82) | 999.5 by 69 (1000 by 69) | 862 by 309.5 (862 by 310) | 81, 376 |
| computer | 150% | 472.5 by 148 (472 by 148) | 1768 by 90.5 (1768 by 90) | 999.5 by 69 (1000 by 69) | 638.5 by 406 (638 by 406) | 81, 376 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 292 by 94 pt (292 by 94 px) at codex_bestiary / elite_entry / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/codex_bestiary/elite_entry_computer.json`, element `attack Heavy Cleave`, origin x 1528, y 1227.5 pt. Laid: raster 292 by 94 px; the picture scaled by 0.1089; band 11 pt (11 px); corners: left 12, right 12, top 11, bottom 11 px; seams at x 12 and x 280, y 11 and y 83; the top and bottom edges (268 px) need 2460.7 px of a run of 1818 px: the run is mirrored and repeated, 2 lengths, folds at x 146.0; the left and right edges (72 px) need 661.1 px of a run of 276 px: the run is mirrored and repeated, 3 lengths, folds at y 32.0, 62.0; the middle is the picture's own, resampled whole between its rails. Cut: none, the element lies outside the picture.
- greatest width: 696 by 64 pt (2088 by 192 px) at victory / victory_lord_unlocks / sideways phone / 125%, `research/round7/lead/farm/r2/layouts/t125/victory/victory_lord_unlocks_sideways_phone.json`, element `things won`, origin x 78, y 124.5 pt. Laid: raster 2088 by 192 px; the picture scaled by 0.3267; band 11 pt (33 px); corners: left 36, right 36, top 33, bottom 33 px; seams at x 36 and x 2052, y 33 and y 159; the top and bottom edges (2016 px) need 6170.2 px of a run of 1818 px: the run is mirrored and repeated, 4 lengths, folds at x 450.0, 1044.0, 1638.0; the left and right edges (126 px) need 385.6 px of a run of 276 px: the run is mirrored and repeated, 2 lengths, folds at y 96.0; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K17_plate.row.row_greatest_w__victory_lord_unlocks_sideways_phone_t125.webp` (2112 by 217 px from x 222, y 361 of `out/victory/victory_lord_unlocks_sideways_phone_t125.webp`, drawn 8:29 PM MT, Dec 1, md5 `6cbe525309bfa9a3dad8639d8a179949`).
- least height: 521 by 52 pt (521 by 52 px) at upgrades / single_selected / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/upgrades/single_selected_computer.json`, element `row REVIVE`, origin x 1003, y 815 pt. Laid: raster 521 by 52 px; the picture scaled by 0.1089; band 11 pt (11 px); corners: left 12, right 12, top 11, bottom 11 px; seams at x 12 and x 509, y 11 and y 41; the top and bottom edges (497 px) need 4563.4 px of a run of 1818 px: the run is mirrored and repeated, 3 lengths, folds at x 161.5, 359.5; the left and right edges (30 px) are cut from the centre of the run, the picture's y 101.3 to 376.7; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K17_plate.row.row_least_h__single_selected_computer.webp` (545 by 76 px from x 991, y 803 of `out/upgrades/single_selected_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `c61a30a14a27cb3af4e9bac0526b873c`).
- greatest height: 311 by 301.5 pt (933 by 904 px) at codex_achievements / list_save_a / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/codex_achievements/list_save_a_upright_phone.json`, element `row Rider of Every Beast`, origin x 35, y 542 pt. Laid: raster 933 by 904 px; the picture scaled by 0.3267; band 11 pt (33 px); corners: left 36, right 36, top 33, bottom 33 px; seams at x 36 and x 897, y 33 and y 871; the top and bottom edges (861 px) need 2635.2 px of a run of 1818 px: the run is mirrored and repeated, 2 lengths, folds at x 466.5; the left and right edges (838 px) need 2564.8 px of a run of 276 px: the run is mirrored and repeated, 10 lengths, folds at y 91.3, 181.5, 271.6, 361.8, 452.0, 542.2, 632.4, 722.5, 812.7; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K17_plate.row.row_greatest_h__list_save_a_upright_phone_t150.webp` (957 by 929 px from x 93, y 1614 of `out/codex_achievements/list_save_a_upright_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `1c1bae714a3492e0816776fea07bb6da`); part of the element lies outside its scrolling window, so the picture shows less of it.

#### `bar.boss.dread.band`, in the tool `bar.boss.dread` (by a name alike, not by a `made` line)

- No `made` line names `bar.boss.dread.band`; the id `bar.boss.dread` is alike in name and its `made` line reads `kit piece bar.boss/dread (redraw/bar.boss.dread.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind plate; caps 169 and 170 px; run 1536 px; well 88, 42, 88, 42; `clear_from` 169, 170; `stud` 115, 140; `unit` 256; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.boss.dread.png`, 1875 by 152 px, md5 `ef9d4b3e5f4a50f4b6ece30e3d568eb4`. Its `made` line: `kit piece bar.boss/dread (redraw/bar.boss.dread.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 4, 4 |
| upright phone | 125% | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 4, 4 |
| upright phone | 150% | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 199 by 36 (597 by 108) | 4, 4 |
| sideways phone | 100% | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 4, 4 |
| sideways phone | 125% | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 4, 4 |
| sideways phone | 150% | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 296 by 36 (888 by 108) | 4, 4 |
| iPad | 100% | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 4, 4 |
| iPad | 125% | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 4, 4 |
| iPad | 150% | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 400 by 53.5 (800 by 107) | 4, 4 |
| computer | 100% | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 4, 4 |
| computer | 125% | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 4, 4 |
| computer | 150% | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 625 by 85 (625 by 85) | 4, 4 |

The least and the greatest over all cells, by px, with their cuts:

- least width, greatest height: 199 by 36 pt (597 by 108 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `boss health bar`, origin x 178, y 175.5 pt. Laid: raster 597 by 108 px; the picture scaled by 0.7105 (its height to the height of the draw); caps x 0 to 120 and x 476 to 597; seams at x 120 and x 476; the middle (356 px, 501 px of the picture) is laid by `unit_run()` (`unit` 256 px): 2 whole studs on each rail, the middle of each at x 208.8, 387.2; the pieces of rail are joined by fades of 16 px of the picture, from x 120.0 to x 131.4; x 292.0 to x 303.3; x 464.6 to x 476.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.7106. Cut: `cuts/K17_bar.boss.dread.band_least_w+greatest_h__bar_dread_upright_phone.webp` (621 by 133 px from x 522, y 514 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`).
- greatest width: 296 by 36 pt (888 by 108 px) at boss_bar / bar_dread / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_sideways_phone.json`, element `boss health bar`, origin x 278, y 78.5 pt. Laid: raster 888 by 108 px; the picture scaled by 0.7105 (its height to the height of the draw); caps x 0 to 120 and x 767 to 888; seams at x 120 and x 767; the middle (647 px, 911 px of the picture) is laid by `unit_run()` (`unit` 256 px): 4 whole studs on each rail, the middle of each at x 201.0, 362.9, 524.1, 686.0; the pieces of rail are joined by fades of 16 px of the picture, from x 120.0 to x 131.4; x 276.2 to x 287.6; x 438.2 to x 449.5; x 599.4 to x 610.8; x 755.6 to x 767.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.7102. Cut: `cuts/K17_bar.boss.dread.band_greatest_w__bar_dread_sideways_phone.webp` (912 by 133 px from x 822, y 223 of `out/boss_bar/bar_dread_sideways_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `138793aeb5afa3aedba187d4ee99c5b8`).
- least height: 625 by 85 pt (625 by 85 px) at boss_bar / bar_dread / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_computer.json`, element `boss health bar`, origin x 647.5, y 169.5 pt. Laid: raster 625 by 85 px; the picture scaled by 0.5592 (its height to the height of the draw); caps x 0 to 95 and x 530 to 625; seams at x 95 and x 530; the middle (435 px, 778 px of the picture) is laid by `unit_run()` (`unit` 256 px): 3 whole studs on each rail, the middle of each at x 167.7, 312.5, 457.3; the pieces of rail are joined by fades of 16 px of the picture, from x 95.0 to x 103.9; x 235.3 to x 244.3; x 380.7 to x 389.7; x 521.1 to x 530.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.5591. Cut: `cuts/K17_bar.boss.dread.band_least_h__bar_dread_computer.webp` (650 by 110 px from x 635, y 157 of `out/boss_bar/bar_dread_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `d74aba9c15c4b0b8e671af1e0b2362d2`).

#### `bar.boss.twin.divider`, in the tool `bar.boss.twin` (by a name alike, not by a `made` line)

- No `made` line names `bar.boss.twin.divider`; the id `bar.boss.twin` is alike in name and its `made` line reads `kit piece bar.boss.twin/pin (redraw/bar.boss.twin.pin.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.boss.twin.pin.png`, 22 by 108 px, md5 `b2a496d6ec8c8077c25f089410c58af5`. Its `made` line: `kit piece bar.boss.twin/pin (redraw/bar.boss.twin.pin.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| upright phone | 125% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| upright phone | 150% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| sideways phone | 100% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| sideways phone | 125% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| sideways phone | 150% | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 5 by 24 (15 by 72) | 1, 1 |
| iPad | 100% | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 1, 1 |
| iPad | 125% | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 1, 1 |
| iPad | 150% | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 6.5 by 32 (13 by 64) | 1, 1 |
| computer | 100% | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 1, 1 |
| computer | 125% | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 1, 1 |
| computer | 150% | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 10 by 49 (10 by 49) | 1, 1 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 10 by 49 pt (10 by 49 px) at boss_bar / bar_twin / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_twin_computer.json`, element `Twin pin (two diamonds on the bar's rims)`, origin x 955, y 164 pt. Laid: scaled whole by 0.4537 to 10.0 by 49.0 px and centred in its box of 10 by 49 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K17_bar.boss.twin.divider_least_w+least_h__bar_twin_computer.webp` (34 by 73 px from x 943, y 152 of `out/boss_bar/bar_twin_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `400890e6ff4801c221ce66da5fbd0d0f`); 1 later element of the layout, not its own children, lie over its box.
- greatest width, greatest height: 5 by 24 pt (15 by 72 px) at boss_bar / bar_twin / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_twin_upright_phone.json`, element `Twin pin (two diamonds on the bar's rims)`, origin x 275, y 152 pt. Laid: scaled whole by 0.6667 to 14.7 by 72.0 px and centred in its box of 15 by 72 px (0.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K17_bar.boss.twin.divider_greatest_w+greatest_h__bar_twin_upright_phone.webp` (39 by 96 px from x 813, y 444 of `out/boss_bar/bar_twin_upright_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `4f2cc89776c2847de4ef7067b0848154`); 1 later element of the layout, not its own children, lie over its box.

#### `key.wide.cap`, in the tool `key.wide` (by its `made` line)

- How drawn: kind plate; caps 66 and 66 px; run 792 px; `clear_from` 21, 20; status in `parts.json`: passed.
- Kit picture: `references/kit/parts/key.wide.cap.webp`, 924 by 211 px, md5 `050d8c90fec6bac7a8f70ae7a1be8215`. Its `made` line: `kit piece key.wide/cap (key.wide.cap.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 38.5 by 24 (116 by 72) | 48 by 24 (144 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 10 |
| upright phone | 125% | 38.5 by 24 (116 by 72) | 56 by 24 (168 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| upright phone | 150% | 42 by 26 (126 by 78) | 64 by 26 (192 by 78) | 42 by 26 (126 by 78) | 42 by 26 (126 by 78) | 9, 17 |
| sideways phone | 100% | 38.5 by 24 (116 by 72) | 48 by 24 (144 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 10 |
| sideways phone | 125% | 38.5 by 24 (116 by 72) | 56 by 24 (168 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| sideways phone | 150% | 42 by 26 (126 by 78) | 64 by 26 (192 by 78) | 42 by 26 (126 by 78) | 42 by 26 (126 by 78) | 6, 11 |
| iPad | 100% | 45 by 28 (90 by 56) | 106 by 29 (212 by 58) | 45 by 28 (90 by 56) | 46.5 by 29 (93 by 58) | 18, 43 |
| iPad | 125% | 45 by 28 (90 by 56) | 129 by 31 (258 by 62) | 45 by 28 (90 by 56) | 51 by 31 (102 by 62) | 18, 43 |
| iPad | 150% | 53 by 33 (106 by 66) | 151 by 36.5 (302 by 73) | 53 by 33 (106 by 66) | 58.5 by 36.5 (117 by 73) | 18, 43 |
| computer | 100% | 57 by 35.5 (57 by 36) | 152 by 43 (152 by 43) | 91 by 35.5 (91 by 36) | 69 by 43 (69 by 43) | 123, 171 |
| computer | 125% | 69 by 43 (69 by 43) | 184 by 43 (184 by 43) | 108 by 43 (108 by 43) | 108 by 43 (108 by 43) | 124, 172 |
| computer | 150% | 82 by 51 (82 by 51) | 217 by 51 (217 by 51) | 125 by 51 (125 by 51) | 125 by 51 (125 by 51) | 124, 172 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 57 by 35.5 pt (57 by 36 px) at loadout / focus_ride_out / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/loadout/focus_ride_out_computer.json`, element `turn cap LT`, origin x 57.5, y 802.5 pt. Laid: raster 57 by 36 px; the picture scaled by 0.1706 (its height to the height of the draw); caps x 0 to 11 and x 46 to 57; seams at x 11 and x 46; the middle (35 px, 205.1 px of the run's 792) is the run's two ends, cross-faded from x 24 to x 33; no repeat. Cut: `cuts/K17_key.wide.cap_least_w__focus_ride_out_computer.webp` (82 by 60 px from x 45, y 790 of `out/loadout/focus_ride_out_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `9d81684eacfa0aee6c2e2d757b982d79`).
- greatest width: 151 by 36.5 pt (302 by 73 px) at remap_keys / key_caps / iPad / 150%, `research/round7/lead/farm/r2/layouts/t150/remap_keys/key_caps_ipad.json`, element `Next Tab slot 2 cap PageDown`, origin x 771.5, y 375.5 pt. Laid: raster 302 by 73 px; the picture scaled by 0.3460 (its height to the height of the draw); caps x 0 to 23 and x 279 to 302; seams at x 23 and x 279; the middle (256 px, 739.9 px of the run's 792) is the run's two ends, cross-faded from x 142 to x 160; no repeat. Cut: `cuts/K17_key.wide.cap_greatest_w__key_caps_ipad_t150.webp` (326 by 97 px from x 1531, y 739 of `out/remap_keys/key_caps_ipad_t150.webp`, drawn 8:37 PM MT, Dec 1, md5 `e1bd22d8262293e88287678224646514`).
- least height: 91 by 35.5 pt (91 by 36 px) at campaign_ending / ending / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/campaign_ending/ending_computer.json`, element `cap Enter`, origin x 59, y 991 pt. Laid: raster 91 by 36 px; the picture scaled by 0.1706 (its height to the height of the draw); caps x 0 to 11 and x 80 to 91; seams at x 11 and x 80; the middle (69 px, 404.4 px of the run's 792) is the run's two ends, cross-faded from x 41 to x 50; no repeat. Cut: `cuts/K17_key.wide.cap_least_h__ending_computer.webp` (115 by 60 px from x 47, y 979 of `out/campaign_ending/ending_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `d1802ecf1154202d90417b712ff22775`).
- greatest height: 42 by 26 pt (126 by 78 px) at loadout / focus_ride_out / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/loadout/focus_ride_out_upright_phone.json`, element `turn cap LT`, origin x 21, y 285.5 pt. Laid: raster 126 by 78 px; the picture scaled by 0.3697 (its height to the height of the draw); caps x 0 to 24 and x 102 to 126; seams at x 24 and x 102; the middle (78 px, 211.0 px of the run's 792) is the run's two ends, cross-faded from x 53 to x 73; no repeat. Cut: `cuts/K17_key.wide.cap_greatest_h__focus_ride_out_upright_phone_t150.webp` (150 by 103 px from x 51, y 844 of `out/loadout/focus_ride_out_upright_phone_t150.webp`, drawn 8:38 PM MT, Dec 1, md5 `4d69e6c8dc31a2d110abff22d01dbfcd`).

### K20

#### `card.frame.evolved.frame`, in the tool `card.frame.evolved` (by a name alike, not by a `made` line)

- No `made` line names `card.frame.evolved.frame`; the id `card.frame.evolved` is alike in name and its `made` line reads `kit piece card.frame.evolved/frame_t5 (redraw/card.frame.evolved.frame_t5.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind frame; slice left 273, top 273, right 273, bottom 273 px; run 1500 by 56 px; `slice_pt` 52.7; `band` 22; `effect` glow_gold; `floor` floor.iron; `floor_inset_pt` 4.4; `inner_shadow_pt` 9.9; status in `parts.json`: fault.
- Kit picture: `references/kit/parts/redraw/card.frame.evolved.frame_t5.webp`, 2046 by 602 px, md5 `38d371e5c274dd5dc98ede1fcb2378d3`. Its `made` line: `kit piece card.frame.evolved/frame_t5 (redraw/card.frame.evolved.frame_t5.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 298 by 334 (894 by 1002) | 311 by 425 (933 by 1275) | 298 by 334 (894 by 1002) | 311 by 425 (933 by 1275) | 5, 5 |
| upright phone | 125% | 298 by 359 (894 by 1077) | 311 by 425 (933 by 1275) | 298 by 359 (894 by 1077) | 311 by 425 (933 by 1275) | 5, 5 |
| upright phone | 150% | 298 by 367.5 (894 by 1102) | 311 by 425 (933 by 1275) | 298 by 367.5 (894 by 1102) | 311 by 425 (933 by 1275) | 5, 5 |
| sideways phone | 100% | 383 by 174 (1149 by 522) | 734 by 154.5 (2202 by 464) | 734 by 154.5 (2202 by 464) | 383 by 174 (1149 by 522) | 5, 5 |
| sideways phone | 125% | 383 by 175 (1149 by 525) | 734 by 165 (2202 by 495) | 734 by 165 (2202 by 495) | 383 by 185.5 (1149 by 556) | 5, 5 |
| sideways phone | 150% | 383 by 179 (1149 by 537) | 734 by 165 (2202 by 495) | 734 by 165 (2202 by 495) | 383 by 197.5 (1149 by 592) | 5, 5 |
| iPad | 100% | 370 by 370 (740 by 740) | 715 by 338.5 (1430 by 677) | 715 by 338.5 (1430 by 677) | 370 by 391.5 (740 by 783) | 5, 5 |
| iPad | 125% | 370 by 402 (740 by 804) | 976 by 311 (1952 by 622) | 976 by 311 (1952 by 622) | 370 by 402 (740 by 804) | 5, 5 |
| iPad | 150% | 370 by 413 (740 by 826) | 887.5 by 347 (1775 by 694) | 887.5 by 347 (1775 by 694) | 370 by 445.5 (740 by 891) | 5, 5 |
| computer | 100% | 600 by 514.5 (600 by 514) | 891 by 474 (891 by 474) | 891 by 474 (891 by 474) | 600 by 545.5 (600 by 546) | 5, 5 |
| computer | 125% | 600 by 522 (600 by 522) | 1082.5 by 525.5 (1082 by 526) | 600 by 522 (600 by 522) | 600 by 561 (600 by 561) | 5, 5 |
| computer | 150% | 600 by 577 (600 by 577) | 1657 by 510.5 (1657 by 510) | 1657 by 510.5 (1657 by 510) | 600 by 577 (600 by 577) | 5, 5 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 600 by 514.5 pt (600 by 514 px) at evolution / evolution_m3 / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_m3_computer.json`, element `card new card`, origin x 660, y 438 pt. Laid: raster 600 by 514 px; the picture scaled by 0.1930; band 53 pt (53 px); corners: left 53, right 53, top 53, bottom 53 px; seams at x 53 and x 547, y 53 and y 461; the top and bottom edges (494 px) need 2559.1 px of a run of 1500 px: the run is mirrored and repeated, 2 lengths, folds at x 300.0; the left and right edges (408 px) need 2113.5 px of a run of 56 px: the run is mirrored and repeated, 38 lengths, folds at y 62.4, 73.2, 84.0, 94.8, 105.7, 116.5, 127.3, 138.1, 148.9, 159.7, 170.5, 181.3, 192.1, 202.9, 213.8, 224.6, 235.4, 246.2, 257.0, 267.8, 278.6, 289.4, 300.2, 311.1, 321.9, 332.7, 343.5, 354.3, 365.1, 375.9, 386.7, 397.5, 408.3, 419.2, 430.0, 440.8, 451.6; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_least_w__evolution_m3_computer.webp` (624 by 539 px from x 648, y 426 of `out/evolution/evolution_m3_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `9df40004d91c867bca376d052f10ebf5`); the element is turned, the cut is its unturned box; 3 later elements of the layout, not its own children, lie over its box.
- greatest width, least height: 734 by 154.5 pt (2202 by 464 px) at evolution / evolution_frame_loop / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json`, element `card resting card`, origin x 59, y 147 pt. Laid: raster 2202 by 464 px; the picture scaled by 0.5791; band 52.67 pt (158 px); corners: left 158, right 158, top 158, bottom 158 px; seams at x 158 and x 2044, y 158 and y 306; the top and bottom edges (1886 px) need 3256.7 px of a run of 1500 px: the run is mirrored and repeated, 3 lengths, folds at x 666.7, 1535.3; the left and right edges (148 px) need 255.6 px of a run of 56 px: the run is mirrored and repeated, 5 lengths, folds at y 183.4, 215.8, 248.2, 280.6; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_greatest_w+least_h__evolution_frame_loop_sideways_phone.webp` (2226 by 488 px from x 165, y 429 of `out/evolution/evolution_frame_loop_sideways_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `7e90a737da1ba261139b438f92ded9d4`); 6 later elements of the layout, not its own children, lie over its box.
- greatest height: 311 by 425 pt (933 by 1275 px) at evolution / evolution_frame_loop / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_frame_loop_upright_phone.json`, element `card resting card`, origin x 41, y 309 pt. Laid: raster 933 by 1275 px; the picture scaled by 0.5791; band 52.67 pt (158 px); corners: left 158, right 158, top 158, bottom 158 px; seams at x 158 and x 775, y 158 and y 1117; the top and bottom edges (617 px) are cut from the centre of the run, the picture's x 490.3 to 1555.7; no fold, no repeat; the left and right edges (959 px) need 1656.0 px of a run of 56 px: the run is mirrored and repeated, 30 lengths, folds at y 183.5, 215.9, 248.3, 280.8, 313.2, 345.6, 378.1, 410.5, 442.9, 475.3, 507.8, 540.2, 572.6, 605.1, 637.5, 669.9, 702.4, 734.8, 767.2, 799.7, 832.1, 864.5, 896.9, 929.4, 961.8, 994.2, 1026.7, 1059.1, 1091.5; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_greatest_h__evolution_frame_loop_upright_phone.webp` (957 by 1299 px from x 111, y 915 of `out/evolution/evolution_frame_loop_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `9feb63d5c153be92f00172b66db911b5`); 6 later elements of the layout, not its own children, lie over its box.

#### `card.frame.evolved.frame`, in the tool `card.frame.evolved.frame.t6` (by a name alike, not by a `made` line)

- No `made` line names `card.frame.evolved.frame`; the id `card.frame.evolved.frame.t6` is alike in name and its `made` line reads `kit piece card.frame.evolved/frame_t6 (redraw/card.frame.evolved.frame_t6.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/redraw/card.frame.evolved.frame_t6.webp`, 2044 by 601 px, md5 `ce0169957d946fbd436a5fc2059d0af6`. Its `made` line: `kit piece card.frame.evolved/frame_t6 (redraw/card.frame.evolved.frame_t6.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.evolved.frame.t6` (MEASURED over 3824 layouts at a Text size).

#### `seal.seal`, in the tool `seal` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/seal.seal.png`, 240 by 240 px, md5 `f968db2a7b5c1e5a18c2868b48451b6b`. Its `made` line: `kit piece seal/seal (redraw/seal.seal.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 297, 435 |
| upright phone | 125% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 301, 442 |
| upright phone | 150% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 300, 439 |
| sideways phone | 100% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 278, 362 |
| sideways phone | 125% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 256, 327 |
| sideways phone | 150% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 255, 326 |
| iPad | 100% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 298, 434 |
| iPad | 125% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 303, 445 |
| iPad | 150% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 298, 436 |
| computer | 100% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 299, 438 |
| computer | 125% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 301, 441 |
| computer | 150% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 308, 443 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 39 by 39 pt (39 by 39 px) at evolution / evolution_m1 / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/evolution/evolution_m1_computer.json`, element `part seal 1`, origin x 561.5, y 457.5 pt. Laid: scaled whole by 0.1625 to 39.0 by 39.0 px and centred in its box of 39 by 39 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K20_seal.seal_least_w+least_h__evolution_m1_computer.webp` (64 by 64 px from x 549, y 445 of `out/evolution/evolution_m1_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `5acbe17d8ab7414739fbbf361234fe7f`); the element is turned, the cut is its unturned box.
- greatest width, greatest height: 57 by 57 pt (171 by 171 px) at abandon_confirm / abandon_and_ride / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json`, element `prompt head crest seal`, origin x 168, y 324 pt. Laid: scaled whole by 0.7125 to 171.0 by 171.0 px and centred in its box of 171 by 171 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K20_seal.seal_greatest_w+greatest_h__abandon_and_ride_upright_phone.webp` (195 by 195 px from x 492, y 960 of `out/abandon_confirm/abandon_and_ride_upright_phone.webp`, drawn 8:22 PM MT, Dec 1, md5 `87def71c941ab6826688b2c7b98cd3b4`).

### K21

#### `card.frame.cosmetic.frame_1`, in the tool `card.frame.cosmetic.1` (by its `made` line)

- How drawn: kind frame; slice left 25, top 25, right 23, bottom 24 px; run 155 by 153 px; `slice_pt` 9; `band` 18; `floor` floor.parchment; `floor_inset_pt` 3.6; `inner_shadow_pt` 8.1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.cosmetic.frame_1.png`, 203 by 202 px, md5 `6abbf7f44562bffb4193808e9b0f4c70`. Its `made` line: `kit piece card.frame.cosmetic/frame_1 (redraw/card.frame.cosmetic.frame_1.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.cosmetic.1` (MEASURED over 3824 layouts at a Text size).

#### `card.frame.cosmetic.frame_2`, in the tool `card.frame.cosmetic.2` (by its `made` line)

- How drawn: kind frame; slice left 26, top 27, right 26, bottom 27 px; run 152 by 148 px; `slice_pt` 9; `band` 18; `floor` floor.parchment; `floor_inset_pt` 3.6; `inner_shadow_pt` 8.1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.cosmetic.frame_2.png`, 204 by 202 px, md5 `2b5f103ab3385d10a37a9bd078876d3e`. Its `made` line: `kit piece card.frame.cosmetic/frame_2 (redraw/card.frame.cosmetic.frame_2.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.cosmetic.2` (MEASURED over 3824 layouts at a Text size).

### K29

#### `bar.groove.track.track`, in the tool `bar.groove.track` (by its `made` line)

- How drawn: kind plate; caps 30 and 30 px; run 455 px; well 10, 6, 10, 7; `clear_from` 11, 11; `grain_from` floor.iron; `way` 3; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.groove.track.track.png`, 515 by 30 px, md5 `df21098aff400fb3ad9f407019fc5883`. Its `made` line: `kit piece bar.groove.track/track (redraw/bar.groove.track.track.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 4, 36 |
| upright phone | 125% | 208 by 12 (624 by 36) | 208 by 12 (624 by 36) | 208 by 12 (624 by 36) | 208 by 12 (624 by 36) | 4, 36 |
| upright phone | 150% | 205 by 12 (615 by 36) | 205 by 12 (615 by 36) | 205 by 12 (615 by 36) | 205 by 12 (615 by 36) | 4, 36 |
| sideways phone | 100% | 132 by 12 (396 by 36) | 182 by 12 (546 by 36) | 132 by 12 (396 by 36) | 132 by 12 (396 by 36) | 4, 40 |
| sideways phone | 125% | 132 by 12 (396 by 36) | 170 by 12 (510 by 36) | 132 by 12 (396 by 36) | 132 by 12 (396 by 36) | 4, 40 |
| sideways phone | 150% | 240 by 12 (720 by 36) | 300 by 12 (900 by 36) | 240 by 12 (720 by 36) | 240 by 12 (720 by 36) | 4, 40 |
| iPad | 100% | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 3, 27 |
| iPad | 125% | 319 by 36.5 (638 by 73) | 319 by 36.5 (638 by 73) | 319 by 36.5 (638 by 73) | 319 by 36.5 (638 by 73) | 3, 27 |
| iPad | 150% | 319 by 14 (638 by 28) | 319 by 14 (638 by 28) | 319 by 14 (638 by 28) | 319 by 14 (638 by 28) | 3, 27 |
| computer | 100% | 416.5 by 46.5 (416 by 46) | 416.5 by 46.5 (416 by 46) | 416.5 by 46.5 (416 by 46) | 416.5 by 46.5 (416 by 46) | 3, 27 |
| computer | 125% | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 3, 27 |
| computer | 150% | 664 by 64.5 (664 by 64) | 664 by 64.5 (664 by 64) | 664 by 64.5 (664 by 64) | 664 by 64.5 (664 by 64) | 3, 27 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 117 by 12 pt (351 by 36 px) at codex_achievements / list_save_a / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/codex_achievements/list_save_a_upright_phone.json`, element `All Six Ablaze bar`, origin x 119, y 1333 pt. Laid: raster 351 by 36 px; the picture scaled by 1.2000 (its height to the height of the draw); caps x 0 to 36 and x 315 to 351; seams at x 36 and x 315; the middle (279 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 36 and x 315, are laid joins, hard, with no fade. Cut: none, the element lies outside the picture.
- greatest width: 300 by 12 pt (900 by 36 px) at codex_achievements / one_done / sideways phone / 150%, `research/round7/lead/farm/r2/layouts/t150/codex_achievements/one_done_sideways_phone.json`, element `chosen bar`, origin x 474, y 308 pt. Laid: raster 900 by 36 px; the picture scaled by 1.2000 (its height to the height of the draw); caps x 0 to 36 and x 864 to 900; seams at x 36 and x 864; the middle (828 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 36 and x 864, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_greatest_w__one_done_sideways_phone_t150.webp` (924 by 60 px from x 1410, y 912 of `out/codex_achievements/one_done_sideways_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `dc92492d35058d7f7e157566a00d94e7`).
- least height: 319 by 14 pt (638 by 28 px) at codex_achievements / list_save_a / iPad / 150%, `research/round7/lead/farm/r2/layouts/t150/codex_achievements/list_save_a_ipad.json`, element `All Six Ablaze bar`, origin x 631, y 631.5 pt. Laid: raster 638 by 28 px; the picture scaled by 0.9333 (its height to the height of the draw); caps x 0 to 28 and x 610 to 638; seams at x 28 and x 610; the middle (582 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 28 and x 610, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_least_h__list_save_a_ipad_t150.webp` (662 by 52 px from x 1250, y 1251 of `out/codex_achievements/list_save_a_ipad_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `26a2d6e6462951523e06537d15ce4bb1`).
- greatest height: 319 by 36.5 pt (638 by 73 px) at codex_achievements / list_save_a / iPad / 125%, `research/round7/lead/farm/r2/layouts/t125/codex_achievements/list_save_a_ipad.json`, element `All Six Ablaze bar`, origin x 631, y 559.5 pt. Laid: raster 638 by 73 px; the picture scaled by 2.4333 (its height to the height of the draw); caps x 0 to 73 and x 565 to 638; seams at x 73 and x 565; the middle (492 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 73 and x 565, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_greatest_h__list_save_a_ipad_t125.webp` (662 by 97 px from x 1250, y 1107 of `out/codex_achievements/list_save_a_ipad_t125.webp`, drawn 8:32 PM MT, Dec 1, md5 `ee15f7bbfaf24246d821bd2bc1083442`).

#### `plate.pointed.plate`, in the tool `plate.pointed` (by its `made` line)

- How drawn: kind plate; caps 100 and 100 px; run 591 px; `clear_from` 37, 38; `face_from` floor.iron; status in `parts.json`: passed.
- Kit picture: `references/kit/parts/plate.pointed.plate.webp`, 791 by 205 px, md5 `4338a2ab4567c98cf94f51169da4ec70`. Its `made` line: `kit piece plate.pointed/plate (plate.pointed.plate.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.
- No layout read draws `plate.pointed` (MEASURED over 3824 layouts at a Text size).

#### `plaque.land.plaque`, in the tool `plaque.land` (by its `made` line)

- How drawn: kind frame; slice left 36, top 36, right 36, bottom 36 px; run 1855 by 609 px; `slice_pt` 9; `band_pt` 4; `effect_shadow` 1; `middle` own; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/plaque.land.plaque.png`, 1927 by 681 px, md5 `fab11ea7d9a8b62f393653df04def817`. Its `made` line: `kit piece plaque.land/plaque (redraw/plaque.land.plaque.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 261 by 32 (783 by 96) | 264 by 35 (792 by 105) | 261 by 32 (783 by 96) | 264 by 35 (792 by 105) | 7, 70 |
| upright phone | 125% | 306 by 37 (918 by 111) | 309 by 40 (927 by 120) | 306 by 37 (918 by 111) | 309 by 40 (927 by 120) | 7, 70 |
| upright phone | 150% | 333 by 75.5 (999 by 226) | 336 by 78.5 (1008 by 236) | 333 by 75.5 (999 by 226) | 336 by 78.5 (1008 by 236) | 7, 70 |
| sideways phone | 100% | 209 by 32 (627 by 96) | 264 by 35 (792 by 105) | 220 by 32 (660 by 96) | 224 by 35 (672 by 105) | 7, 70 |
| sideways phone | 125% | 243 by 37 (729 by 111) | 309 by 40 (927 by 120) | 259 by 37 (777 by 111) | 261 by 40 (783 by 120) | 7, 70 |
| sideways phone | 150% | 278 by 42 (834 by 126) | 354 by 45 (1062 by 135) | 298 by 42 (894 by 126) | 298 by 45 (894 by 135) | 7, 70 |
| iPad | 100% | 232 by 113 (464 by 226) | 235 by 116 (470 by 232) | 232 by 113 (464 by 226) | 235 by 116 (470 by 232) | 6, 60 |
| iPad | 125% | 221 by 133 (442 by 266) | 224 by 136 (448 by 272) | 221 by 133 (442 by 266) | 224 by 136 (448 by 272) | 6, 60 |
| iPad | 150% | 256 by 149 (512 by 298) | 259 by 152 (518 by 304) | 256 by 149 (512 by 298) | 259 by 152 (518 by 304) | 6, 60 |
| computer | 100% | 305 by 73 (305 by 73) | 444 by 73 (444 by 73) | 366 by 73 (366 by 73) | 384 by 77 (384 by 77) | 6, 60 |
| computer | 125% | 268 by 117 (268 by 117) | 448 by 121 (448 by 121) | 328 by 117 (328 by 117) | 448 by 121 (448 by 121) | 6, 60 |
| computer | 150% | 254 by 135 (254 by 135) | 419 by 139 (419 by 139) | 380 by 135 (380 by 135) | 389 by 139 (389 by 139) | 6, 60 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 254 by 135 pt (254 by 135 px) at world_map / fully_open / computer / 150%, `research/round7/lead/farm/r2/layouts/t150/world_map/fully_open_computer.json`, element `plaque LA6`, origin x 1061, y 537.5 pt. Laid: raster 254 by 135 px; the picture scaled by 0.5938; band 21 pt (21 px); the whole frame at 2.375 of its own band; the element asks `slice_pt` 21.375; corners: left 21, right 21, top 21, bottom 21 px; seams at x 21 and x 233, y 21 and y 114; the top and bottom edges (212 px) are cut from the centre of the run, the picture's x 785.0 to 1142.0; no fold, no repeat; the left and right edges (93 px) are cut from the centre of the run, the picture's y 262.2 to 418.8; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_least_w__fully_open_computer_t150.webp` (278 by 160 px from x 1049, y 525 of `out/world_map/fully_open_computer_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `ea39836d3f4feb77ed0d9ab99fa1c4f3`); 1 later element of the layout, not its own children, lie over its box.
- greatest width: 354 by 45 pt (1062 by 135 px) at world_map / fully_open / sideways phone / 150%, `research/round7/lead/farm/r2/layouts/t150/world_map/fully_open_sideways_phone.json`, element `picked halo of plaque LA8`, origin x 214.5, y 78.5 pt. Laid: raster 1062 by 135 px; the picture scaled by 0.7500; band 9 pt (27 px); the element asks `slice_pt` 9; corners: left 27, right 27, top 27, bottom 27 px; seams at x 27 and x 1035, y 27 and y 108; the top and bottom edges (1008 px) are cut from the centre of the run, the picture's x 291.5 to 1635.5; no fold, no repeat; the left and right edges (81 px) are cut from the centre of the run, the picture's y 286.5 to 394.5; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_greatest_w__fully_open_sideways_phone_t150.webp` (1087 by 160 px from x 631, y 223 of `out/world_map/fully_open_sideways_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `7767f90e9cae592f838ee06a8d91fcf0`); 4 later elements of the layout, not its own children, lie over its box.
- least height: 366 by 73 pt (366 by 73 px) at world_map / focus_land / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/world_map/focus_land_computer.json`, element `plaque LA1`, origin x 93, y 207 pt. Laid: raster 366 by 73 px; the picture scaled by 0.5938; band 21 pt (21 px); the whole frame at 2.375 of its own band; the element asks `slice_pt` 21.375; corners: left 21, right 21, top 21, bottom 21 px; seams at x 21 and x 345, y 21 and y 52; the top and bottom edges (324 px) are cut from the centre of the run, the picture's x 690.7 to 1236.3; no fold, no repeat; the left and right edges (31 px) are cut from the centre of the run, the picture's y 314.4 to 366.6; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_least_h__focus_land_computer.webp` (390 by 97 px from x 81, y 195 of `out/world_map/focus_land_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `3e834b4dc7b75a9e5a80e1dddcdf2051`); 1 later element of the layout, not its own children, lie over its box.
- greatest height: 259 by 152 pt (518 by 304 px) at world_map / focus_land / iPad / 150%, `research/round7/lead/farm/r2/layouts/t150/world_map/focus_land_ipad.json`, element `picked halo of plaque LA5`, origin x 722.5, y 248.5 pt. Laid: raster 518 by 304 px; the picture scaled by 0.6250; band 11 pt (22 px); the whole frame at 1.250 of its own band; the element asks `slice_pt` 11.25; corners: left 22, right 22, top 22, bottom 22 px; seams at x 22 and x 496, y 22 and y 282; the top and bottom edges (474 px) are cut from the centre of the run, the picture's x 584.3 to 1342.7; no fold, no repeat; the left and right edges (260 px) are cut from the centre of the run, the picture's y 132.5 to 548.5; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_greatest_h__focus_land_ipad_t150.webp` (542 by 328 px from x 1433, y 485 of `out/world_map/focus_land_ipad_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `645ae2d919e3574f60b9e873d910fbcb`); 8 later elements of the layout, not its own children, lie over its box.

#### `bar.health.track.track`, in the tool `bar.health.track` (by its `made` line)

- How drawn: kind plate; caps 83 and 83 px; run 777 px; well 26, 18, 27, 19; `clear_from` 36, 56; `way` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.health.track.track.png`, 943 by 130 px, md5 `eda79e14165029b3c4731a4f40a95b60`. Its `made` line: `kit piece bar.health.track/track (redraw/bar.health.track.track.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 111, 111 |
| upright phone | 125% | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 112, 112 |
| upright phone | 150% | 91 by 21 (273 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 113, 113 |
| sideways phone | 100% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 103, 103 |
| sideways phone | 125% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 97, 97 |
| sideways phone | 150% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 98, 98 |
| iPad | 100% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 108, 108 |
| iPad | 125% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 109, 109 |
| iPad | 150% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 110, 110 |
| computer | 100% | 303 by 52 (303 by 52) | 582 by 52 (582 by 52) | 582 by 52 (582 by 52) | 582 by 52 (582 by 52) | 110, 110 |
| computer | 125% | 303 by 52 (303 by 52) | 552 by 52 (552 by 52) | 552 by 52 (552 by 52) | 552 by 52 (552 by 52) | 111, 111 |
| computer | 150% | 303 by 52 (303 by 52) | 517 by 52 (517 by 52) | 517 by 52 (517 by 52) | 517 by 52 (517 by 52) | 112, 112 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 91 by 21 pt (273 by 63 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `health bar`, origin x 91, y 82 pt. Laid: raster 273 by 63 px; the picture scaled by 0.4846 (its height to the height of the draw); caps x 0 to 40 and x 233 to 273; seams at x 40 and x 233; the middle (193 px, 398.3 px of the run's 777) is the run's two ends, cross-faded from x 129 to x 145; no repeat. Cut: `cuts/K29_bar.health.track.track_least_w__bar_dread_upright_phone.webp` (297 by 87 px from x 261, y 234 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`); 1 later element of the layout, not its own children, lie over its box.
- greatest width, least height: 582 by 52 pt (582 by 52 px) at kit_swatch / swatch / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/kit_swatch/swatch_computer.json`, element `health bar`, origin x 1318, y 75 pt. Laid: raster 582 by 52 px; the picture scaled by 0.4000 (its height to the height of the draw); caps x 0 to 33 and x 549 to 582; seams at x 33 and x 549; the middle (516 px) is the run and its mirror image (`way` 1), folded at x 291. Cut: `cuts/K29_bar.health.track.track_greatest_w+least_h__swatch_computer.webp` (606 by 76 px from x 1306, y 63 of `out/kit_swatch/swatch_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `0f148382ae57ea1608ed95fec470ad12`).
- greatest height: 200 by 36 pt (400 by 72 px) at boss_bar / bar_dread / iPad / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_ipad.json`, element `health bar`, origin x 124, y 53 pt. Laid: raster 400 by 72 px; the picture scaled by 0.5538 (its height to the height of the draw); caps x 0 to 46 and x 354 to 400; seams at x 46 and x 354; the middle (308 px, 556.1 px of the run's 777) is the run's two ends, cross-faded from x 191 to x 209; no repeat. Cut: `cuts/K29_bar.health.track.track_greatest_h__bar_dread_ipad.webp` (424 by 96 px from x 236, y 94 of `out/boss_bar/bar_dread_ipad.webp`, drawn 8:24 PM MT, Dec 1, md5 `76b8d97de5df759fad96ff746d2d398d`); 1 later element of the layout, not its own children, lie over its box.

### K30

#### `badge.iron`, in the tool `badge.iron` (by its `made` line)

- How drawn: kind plate; caps 50 and 50 px; run 483 px; `clear_from` 32, 31; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/badge.iron.png`, 583 by 72 px, md5 `b07c5a87962304075446b56c930acf12`. Its `made` line: `kit piece badge/iron (redraw/badge.iron.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 18, 18 |
| upright phone | 125% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 18, 18 |
| upright phone | 150% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 18, 18 |
| sideways phone | 100% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 25, 25 |
| sideways phone | 125% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 25, 25 |
| sideways phone | 150% | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 20 by 20 (60 by 60) | 25, 25 |
| iPad | 100% | 24 by 24 (48 by 48) | 116 by 24 (232 by 48) | 116 by 24 (232 by 48) | 116 by 24 (232 by 48) | 31, 58 |
| iPad | 125% | 24 by 24 (48 by 48) | 141 by 30 (282 by 60) | 64 by 24 (128 by 48) | 141 by 30 (282 by 60) | 32, 61 |
| iPad | 150% | 24 by 24 (48 by 48) | 166 by 36 (332 by 72) | 24 by 24 (48 by 48) | 166 by 36 (332 by 72) | 33, 82 |
| computer | 100% | 36 by 36 (36 by 36) | 185 by 36 (185 by 36) | 185 by 36 (185 by 36) | 185 by 36 (185 by 36) | 31, 58 |
| computer | 125% | 36 by 36 (36 by 36) | 225 by 45 (225 by 45) | 36 by 36 (36 by 36) | 225 by 45 (225 by 45) | 32, 61 |
| computer | 150% | 36 by 36 (36 by 36) | 266 by 54 (266 by 54) | 36 by 36 (36 by 36) | 266 by 54 (266 by 54) | 33, 62 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 36 by 36 pt (36 by 36 px) at loadout / focus_ride_out / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/loadout/focus_ride_out_computer.json`, element `worn tick badge`, origin x 945.5, y 384.5 pt. Laid: raster 36 by 36 px; the picture scaled by 0.5000 (its height to the height of the draw); shorter than its two caps (25 and 25 px at this height): the two ends are laid inward from their own outer pixels and joined, cross-faded from x 14 to x 23; no run. Cut: `cuts/K30_badge.iron_least_w__focus_ride_out_computer.webp` (61 by 61 px from x 933, y 372 of `out/loadout/focus_ride_out_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `9d81684eacfa0aee6c2e2d757b982d79`).
- greatest width, greatest height: 166 by 36 pt (332 by 72 px) at level_up / hand_focus_first_card / iPad / 150%, `research/round7/lead/farm/r2/layouts/t150/level_up/hand_focus_first_card_ipad.json`, element `badge Evolve Ready`, origin x 237.5, y 368.5 pt. Laid: raster 332 by 72 px; the picture scaled by 1.0000 (its height to the height of the draw); caps x 0 to 50 and x 282 to 332; seams at x 50 and x 282; the middle (232 px, 232.0 px of the run's 483) is the run's two ends, cross-faded from x 157 to x 175; no repeat. Cut: `cuts/K30_badge.iron_greatest_w+greatest_h__hand_focus_first_card_ipad_t150.webp` (356 by 96 px from x 463, y 725 of `out/level_up/hand_focus_first_card_ipad_t150.webp`, drawn 8:44 PM MT, Dec 1, md5 `d0b76dc71141f804f63bd08a95d7e68a`).
- least height: 185 by 36 pt (185 by 36 px) at level_up / hand_focus_first_card / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/level_up/hand_focus_first_card_computer.json`, element `badge Evolve Ready`, origin x 931.5, y 410.5 pt. Laid: raster 185 by 36 px; the picture scaled by 0.5000 (its height to the height of the draw); caps x 0 to 25 and x 160 to 185; seams at x 25 and x 160; the middle (135 px, 270.0 px of the run's 483) is the run's two ends, cross-faded from x 88 to x 97; no repeat. Cut: `cuts/K30_badge.iron_least_h__hand_focus_first_card_computer.webp` (210 by 61 px from x 919, y 398 of `out/level_up/hand_focus_first_card_computer.webp`, drawn 8:24 PM MT, Dec 1, md5 `f6f3d18fb34959301eed64ef66c1bdae`).

#### `badge.gold`, in the tool `badge.gold` (by its `made` line)

- How drawn: kind plate; caps 44 and 86 px; run 522 px; `clear_from` 29, 29; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/badge.gold.png`, 652 by 72 px, md5 `9e434c7e15b47f1bd4c7bbfcdcf8c5d8`. Its `made` line: `kit piece badge/gold (redraw/badge.gold.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 52 by 20 (156 by 60) | 149 by 20 (447 by 60) | 52 by 20 (156 by 60) | 52 by 20 (156 by 60) | 8, 12 |
| upright phone | 125% | 61 by 25 (183 by 75) | 182 by 25 (546 by 75) | 61 by 25 (183 by 75) | 61 by 25 (183 by 75) | 8, 12 |
| upright phone | 150% | 70 by 30 (210 by 90) | 215 by 30 (645 by 90) | 70 by 30 (210 by 90) | 70 by 30 (210 by 90) | 8, 12 |
| sideways phone | 100% | 52 by 20 (156 by 60) | 149 by 20 (447 by 60) | 52 by 20 (156 by 60) | 52 by 20 (156 by 60) | 8, 12 |
| sideways phone | 125% | 61 by 25 (183 by 75) | 182 by 25 (546 by 75) | 61 by 25 (183 by 75) | 61 by 25 (183 by 75) | 8, 12 |
| sideways phone | 150% | 70 by 30 (210 by 90) | 215 by 30 (645 by 90) | 70 by 30 (210 by 90) | 70 by 30 (210 by 90) | 8, 12 |
| iPad | 100% | 64 by 24 (128 by 48) | 193 by 24 (386 by 48) | 64 by 24 (128 by 48) | 64 by 24 (128 by 48) | 9, 13 |
| iPad | 125% | 76 by 30 (152 by 60) | 238 by 30 (476 by 60) | 76 by 30 (152 by 60) | 76 by 30 (152 by 60) | 9, 13 |
| iPad | 150% | 87 by 36 (174 by 72) | 282 by 36 (564 by 72) | 87 by 36 (174 by 72) | 87 by 36 (174 by 72) | 9, 16 |
| computer | 100% | 99 by 36 (99 by 36) | 310 by 36 (310 by 36) | 99 by 36 (99 by 36) | 99 by 36 (99 by 36) | 9, 13 |
| computer | 125% | 118 by 45 (118 by 45) | 382 by 45 (382 by 45) | 118 by 45 (118 by 45) | 118 by 45 (118 by 45) | 9, 13 |
| computer | 150% | 138 by 54 (138 by 54) | 453 by 54 (453 by 54) | 138 by 54 (138 by 54) | 138 by 54 (138 by 54) | 9, 13 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 99 by 36 pt (99 by 36 px) at codex_achievements / one_done / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/codex_achievements/one_done_computer.json`, element `Unscathed done`, origin x 1508, y 343 pt. Laid: raster 99 by 36 px; the picture scaled by 0.5000 (its height to the height of the draw); caps x 0 to 22 and x 56 to 99; seams at x 22 and x 56; the middle (34 px, 68.0 px of the run's 522) is the run's two ends, cross-faded from x 35 to x 44; no repeat. Cut: `cuts/K30_badge.gold_least_w+least_h__one_done_computer.webp` (123 by 60 px from x 1496, y 331 of `out/codex_achievements/one_done_computer.webp`, drawn 8:22 PM MT, Dec 1, md5 `946188e8bdaf392bdefeaf71063d0ede`).
- greatest width: 215 by 30 pt (645 by 90 px) at fusion / fusion_m4 / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/fusion/fusion_m4_upright_phone.json`, element `slot freed`, origin x 89, y 654 pt. Laid: raster 645 by 90 px; the picture scaled by 1.2500 (its height to the height of the draw); caps x 0 to 55 and x 537 to 645; seams at x 55 and x 537; the middle (482 px, 385.6 px of the run's 522) is the run's two ends, cross-faded from x 285 to x 307; no repeat. Cut: `cuts/K30_badge.gold_greatest_w__fusion_m4_upright_phone_t150.webp` (669 by 114 px from x 255, y 1950 of `out/fusion/fusion_m4_upright_phone_t150.webp`, drawn 8:44 PM MT, Dec 1, md5 `857783bb31517bbdaa30c20c78b4c790`).
- greatest height: 70 by 30 pt (210 by 90 px) at codex_achievements / one_done / upright phone / 150%, `research/round7/lead/farm/r2/layouts/t150/codex_achievements/one_done_upright_phone.json`, element `Unscathed done`, origin x 47, y 448 pt. Laid: raster 210 by 90 px; the picture scaled by 1.2500 (its height to the height of the draw); caps x 0 to 55 and x 102 to 210; seams at x 55 and x 102; the middle (47 px, 37.6 px of the run's 522) is the run's two ends, cross-faded from x 68 to x 90; no repeat. Cut: `cuts/K30_badge.gold_greatest_h__one_done_upright_phone_t150.webp` (234 by 114 px from x 129, y 1332 of `out/codex_achievements/one_done_upright_phone_t150.webp`, drawn 8:42 PM MT, Dec 1, md5 `cef360f85e525981f4aae00a32c7d390`).

#### `pips.diamond_filled`, in the tool `pips.diamond.filled` (by a name alike, not by a `made` line)

- No `made` line names `pips.diamond_filled`; the id `pips.diamond.filled` is alike in name and its `made` line reads `kit piece pips.diamond/filled (redraw/pips.diamond.filled.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/pips.diamond.filled.png`, 60 by 63 px, md5 `8884dcfa8ca22bd020913e8cbce55529`. Its `made` line: `kit piece pips.diamond/filled (redraw/pips.diamond.filled.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 5.5 by 5.5 (16 by 16) | 14 by 14 (42 by 42) | 5.5 by 5.5 (16 by 16) | 14 by 14 (42 by 42) | 265, 1839 |
| upright phone | 125% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 269, 1687 |
| upright phone | 150% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 266, 1560 |
| sideways phone | 100% | 5.5 by 5.5 (16 by 16) | 14.5 by 14.5 (44 by 44) | 5.5 by 5.5 (16 by 16) | 14.5 by 14.5 (44 by 44) | 203, 1678 |
| sideways phone | 125% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 186, 1506 |
| sideways phone | 150% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 179, 1307 |
| iPad | 100% | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 253, 1932 |
| iPad | 125% | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 236, 1610 |
| iPad | 150% | 10 by 10 (20 by 20) | 21 by 21 (42 by 42) | 10 by 10 (20 by 20) | 21 by 21 (42 by 42) | 236, 1681 |
| computer | 100% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 256, 1886 |
| computer | 125% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 249, 1893 |
| computer | 150% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 248, 1628 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 7.5 by 7.5 pt (8 by 8 px) at buy_confirm / look / computer / 100%, `research/round7/lead/farm/r2/layouts/t100/buy_confirm/look_computer.json`, element `Crown of Swords rule diamond`, origin x 298, y 1595.5 pt. Laid: scaled whole by 0.1190 to 7.1 by 7.5 px and centred in its box of 7.5 by 7.5 px (0.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: none, the element lies outside the picture.
- greatest width, greatest height: 14.5 by 14.5 pt (44 by 44 px) at resume_panel / boss_note / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/resume_panel/boss_note_sideways_phone.json`, element `relics tile 1 rank pip 1`, origin x 308.5, y 217 pt. Laid: scaled whole by 0.6905 to 41.4 by 43.5 px and centred in its box of 43.5 by 43.5 px (1.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_filled_greatest_w+greatest_h__boss_note_sideways_phone.webp` (68 by 68 px from x 913, y 639 of `out/resume_panel/boss_note_sideways_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `df5f0b54ff1afde49a4f7b5e5b3c2138`); 1 later element of the layout, not its own children, lie over its box.

#### `pips.diamond_empty`, in the tool `pips.diamond.empty` (by a name alike, not by a `made` line)

- No `made` line names `pips.diamond_empty`; the id `pips.diamond.empty` is alike in name and its `made` line reads `kit piece pips.diamond/empty (redraw/pips.diamond.empty.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/pips.diamond.empty.png`, 60 by 63 px, md5 `625e605527ec9a70a109b2e2a2cfda27`. Its `made` line: `kit piece pips.diamond/empty (redraw/pips.diamond.empty.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 101, 1353 |
| upright phone | 125% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 102, 1366 |
| upright phone | 150% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 100, 1195 |
| sideways phone | 100% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 106, 1388 |
| sideways phone | 125% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 106, 1372 |
| sideways phone | 150% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 100, 963 |
| iPad | 100% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 118, 1483 |
| iPad | 125% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 113, 1133 |
| iPad | 150% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 113, 1157 |
| computer | 100% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 119, 1477 |
| computer | 125% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 120, 1490 |
| computer | 150% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 114, 1119 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 6 by 6 pt (18 by 18 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r2/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `weapon slot 1 rank pip 5`, origin x 33, y 134 pt. Laid: scaled whole by 0.2857 to 17.1 by 18.0 px and centred in its box of 18 by 18 px (0.4 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_empty_least_w+least_h__bar_dread_upright_phone.webp` (42 by 42 px from x 87, y 390 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`).
- greatest width, greatest height: 14.5 by 14.5 pt (44 by 44 px) at resume_panel / boss_note / sideways phone / 100%, `research/round7/lead/farm/r2/layouts/t100/resume_panel/boss_note_sideways_phone.json`, element `relics tile 1 rank pip 5`, origin x 350, y 217 pt. Laid: scaled whole by 0.6905 to 41.4 by 43.5 px and centred in its box of 43.5 by 43.5 px (1.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_empty_greatest_w+greatest_h__boss_note_sideways_phone.webp` (68 by 68 px from x 1038, y 639 of `out/resume_panel/boss_note_sideways_phone.webp`, drawn 8:24 PM MT, Dec 1, md5 `df5f0b54ff1afde49a4f7b5e5b3c2138`).

## What does not fit

- Kit names with no `made` line in `parts.json`: 6.
  - K03 `section.strip.gold`: no `made` line names `section.strip.gold`; the id `section.strip.gold` is alike in name and its `made` line reads `kit piece section.strip.gold/strip (redraw/section.strip.gold.strip.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K17 `bar.boss.dread.band`: no `made` line names `bar.boss.dread.band`; the id `bar.boss.dread` is alike in name and its `made` line reads `kit piece bar.boss/dread (redraw/bar.boss.dread.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K17 `bar.boss.twin.divider`: no `made` line names `bar.boss.twin.divider`; the id `bar.boss.twin` is alike in name and its `made` line reads `kit piece bar.boss.twin/pin (redraw/bar.boss.twin.pin.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K20 `card.frame.evolved.frame`: no `made` line names `card.frame.evolved.frame`; the id `card.frame.evolved` is alike in name and its `made` line reads `kit piece card.frame.evolved/frame_t5 (redraw/card.frame.evolved.frame_t5.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K20 `card.frame.evolved.frame`: no `made` line names `card.frame.evolved.frame`; the id `card.frame.evolved.frame.t6` is alike in name and its `made` line reads `kit piece card.frame.evolved/frame_t6 (redraw/card.frame.evolved.frame_t6.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K30 `pips.diamond_filled`: no `made` line names `pips.diamond_filled`; the id `pips.diamond.filled` is alike in name and its `made` line reads `kit piece pips.diamond/filled (redraw/pips.diamond.filled.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
  - K30 `pips.diamond_empty`: no `made` line names `pips.diamond_empty`; the id `pips.diamond.empty` is alike in name and its `made` line reads `kit piece pips.diamond/empty (redraw/pips.diamond.empty.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- Ids that bear a kit part's name and are made from another piece of it (measured too, as lines of their own): K17 `plate.row.row`: the id `plate.row` bears the kit part's name and is made from another piece: its `made` line reads `kit piece plate.row/normal_t3 (redraw/plate.row.normal_t3.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- Pieces no layout read draws: 5: K17 `plate.row.row` (id `plate.row.row`), K20 `card.frame.evolved.frame` (id `card.frame.evolved.frame.t6`), K21 `card.frame.cosmetic.frame_1` (id `card.frame.cosmetic.1`), K21 `card.frame.cosmetic.frame_2` (id `card.frame.cosmetic.2`), K29 `plate.pointed.plate` (id `plate.pointed`).
- Kit names with more than one id: `plate.row.row` (2), `card.frame.evolved.frame` (2).
- Cases drawn before the piece now in `parts.json` was loaded (the measures file is older than the time in the `made` line; marked OLDER PIECE in the column `case: laid`): 0 of 1296. A piece of the newest load counts as loaded when `parts.json` was written (7:26 PM MT, Dec 1). UNKNOWN: whether a picture unpacked here from another machine was drawn from an older tree than its file time says; such a case is not marked.
- Cases whose element and origin are UNKNOWN (no boxes agree with the tool for the layout that holds them): 0 of 1296.
- Cells whose bounds are not whole: 0 of 324 cells that draw their piece.
- UNKNOWN in every line but the three proved above: the positions of seams, joins, folds and repeats as a picture shows them. The column `case: laid` is arithmetic, not a reading of pixels; the cuts are there to check it by eye.
- Cuts made: 83. Cuts not made: 3 (3 the element lies outside the picture). Renders that the missing pictures would take: 0; none is made by this tool.

