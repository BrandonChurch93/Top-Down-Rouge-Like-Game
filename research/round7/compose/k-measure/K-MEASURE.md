# The K measure table: how large each piece of the nine K pictures is drawn

Made by `research/round7/compose/k-measure/k_measure.py` (look DIFF collator) at 2:01 AM MT, Wed Dec 2, 2026 (clock read). It is owed to the reference chat by Project Planner (his Mail 20, 5:50 PM MT, Dec 1, point 7; the order is `research/round7/lead/mail/p192/TO-look_diff_collator-k-measure.md`, and his mail of 7:21 PM MT, Dec 1 with the cutter's list of what a K table carries). It rebuilds from the files below, renders nothing for the numbers and decides nothing.

- Commit: none yet; the snapshot instead: round 3, epoch 1796198952 (1:09:12 AM MT, Wed Dec 2, 2026); `compose.py` md5 4502097299c00e9373bf95fb7da7092b; `parts/parts.json` md5 c16bba823d4435c44a3fb046298f8582; `lay.py` md5 a0ad6bbcd0649731ca8005f604d6944c (STATED in `research/round7/lead/farm/r3/SNAPSHOT.txt`).
- The tree as this run read it (MEASURED here at 2:01 AM MT, Wed Dec 2, 2026): `compose.py` md5 `4502097299c00e9373bf95fb7da7092b`, written 11:41 PM MT, Dec 1; `parts/parts.json` md5 `c16bba823d4435c44a3fb046298f8582`, written 11:41 PM MT, Dec 1.
- The composed picture is lossy (WebP at quality 92, MEASURED in `compose.py`: its save call), and no exact reading of a seam rests on it. The exact reading rests on the piece as the tool lays it before ink and glow: the lay that `lay.py` writes, lossless, bound here (see the section on the lays). A field reads `not emitted yet` only where no file of the tool was read for its call.
- Coordinates. On a laid raster x counts the columns from 0 at its left edge and y the rows from 0 at its top. A boundary at x n lies between column n minus 1 and column n. Every interval is half-open: `[a, b)` holds a and does not hold b. A px of the composed picture is the origin px of the element plus the px of the raster, where the origin and the box are on whole px and nothing in the column of what stands between says otherwise.
- The positions of seams, joins, folds and repeats in this record are arithmetic: they are worked out from the size of each case with the steps of `plate()` and `frame()` in `compose.py` (and `unit_run()` for a plate with a `unit`). They are not read from a picture. They are set beside the lays of the tool, which are lossless (the sections on the seams and on the lays); the three proofs on composed pictures of the first record are not made here.
- `k_measure.tsv`: 1404 lines. One line is one real case: a piece, a shape, a Text size and one bound (least width, greatest width, least height, greatest height), with the one draw that holds it. 396 cells (piece id, shape, Text size); 336 draw their piece (1344 cases); 60 do not (one line each).
- `k_ties.tsv`: 53773 lines. Every draw that ties at a bound, the named one marked.
- `cuts/`: 85 cuts of a least or a greatest draw.
- `k_seams.tsv`: 6193 lines for 896 lays. One line per seam, join, fold or place where none is laid, of every lay a case of `k_measure.tsv` names by its lay key, and of every lay of a draw that ties at a bound or holds a longest rail (`k_ties.tsv` names it; see `K-ANSWERS-KBA55.md`).
- `laid_larger.tsv`: 70 lines. Every piece that a layout lays larger than it is painted.
- `K-ANSWERS-KBA55.md`: the answers to the questions the cutter put on the first record (his check KBA-REDRAW-55), asked for by Project Planner (his mail of 11:07 PM MT, Dec 1, 2026); `k_holders.tsv` goes with it.
- `k_lays.tsv`: 896 lines, one per lay, copied from the files of `lay.py`. `k_lay_seams.tsv`: 9604 lines, every seam of every lay as the tool gives it. `lays/`: the lays kept whole.
- `sizes_panel.gold.tsv`: 195 lines. Every draw of `panel.gold`, the largest first, with the darkest word laid on it.
- `rasters.tsv`: 76 lines. The composed picture of each case that has a cut, with its bytes, SHA-256 and md5; each is kept here byte for byte under `rasters/` (37.1 MB). The pictures of the draws that tie are not kept here; they stand by layout in `k_ties.tsv`.
- SHA-256 stands in `k_measure.tsv` for the kit picture, the composed picture, the layout file, the measures file and the cut of each case. Composed pictures are named by hash, never compared byte for byte between two runs: MEASURED by Project Planner (his mail of 7:19 PM MT, Dec 1, 2026), the tool gives two different pictures from one layout file run after run.

## What it holds

- For each kit piece of K02, K03, K06, K07, K17, K20, K21, K29 and K30, on each of the four shapes at Text size 100%, 125% and 150%: the draw with the least width, the draw with the greatest width, the draw with the least height and the draw with the greatest height. Each is one draw of one element in one layout, with its own width and height together. No width of one draw stands beside the height of another.
- Per case: the row key; the shape by its word and by its name in the tool, its size in pt and px and its device scale; the Text size; the drawn width and height in pt; the raster width and height in px as `compose.py` rounds a draw (pt times the device scale, rounded, at least 1); the origin of the element's box from the top left of the screen, in pt and px; the module, the moment, the screen as the measures file words it, the layout file and the measures file; the element's name; how many draws tie at that bound and in how many layouts.
- How the tool draws the piece, from `dk_compose/parts/parts.json`, in the kit picture's own px: kind, slice or caps, run, `slice_pt`, band, well and every other key; the kit picture's repo path, size and md5. The kit picture is the 1 to 1 asset; it is named, not copied.
- Where the seams, folds and repeats of the case fall (column `case: laid`). These are worked out by this tool from the size of the case with the arithmetic of `plate()` and `frame()` in `compose.py` (read at 11:41 PM MT, Dec 1; `plate_run_from` is `ends`). They are not read from a picture. Positions are px of the raster from the left or the top of the element. Beside it stand the tool's own notes for that part in the measures file (MEASURED by `compose.py`), with double quotation marks written as single ones.
- A cut of the composed picture at the least and at the greatest draw of each piece over all its cells, taken by the pixels drawn: the picture's own pixels, no resampling, 12 px of ground around the element's box, saved without loss in `cuts/`; the picture it is cut from is named with its md5.

## How it is made

- The id of a kit piece in the tool is read from the `made` line of `parts.json` (`kit piece <part>/<piece> (...)`). Where no `made` line names the piece, the ids alike in name are measured instead and the row says so (see What does not fit).
- The sizes. MEASURED by `compose.py`, STATED in each measures file's `parts` list: how often a part is drawn in that layout, its narrowest draw and its widest (the least and the greatest of the pairs width, height; each is one draw). That list is the truth for what was drawn, and it names two draws only. The boxes of every draw, with the element's name and origin, come from the layout: the layout file on disk where it is for the same Text size (`make.py` keeps one file per moment and shape, written again for each size), else the layout built again in memory from today's screen module. Boxes are taken only where they give the tool's own narrowest and widest for every one of these parts in that layout.
- Share. The universe is the set of the round as received, each layout at the sizes it is drawn in (PROPOSAL of Project Planner, his mail of 11:30 PM MT, Dec 1, 2026; counted in `K-ANSWERS-KBA55.md`, answer 1): 3841 layout files under the size folders of the round. Measures files read: 3841. Of these, 3841 also have boxes that agree with the tool (3841 from the layout file). A further 0 layout files have no measures file at their own Text size: their boxes stand alone (a line's source then reads `boxes alone`), so the sizes come from 3841 layouts at a Text size. The live `layouts/` folder of the tool (1301 files at 2:01 AM MT, Wed Dec 2, 2026) is not the universe, and the number of the order (3,774) is not used.
- Not whole: 0 measures files have no layout file at their Text size, and 0 have one that does not give the tool's sizes (the module changed since the picture). For those the tool's two draws stand; a draw between them is not seen, so a least or greatest height may lie in a draw that is not named, and the line says so under `bounds whole`. No layout was built again.
- Layout files that could not be read: 0.
- The shapes, from the measures files: upright phone (`upright_phone`) 393 by 852 pt, 1179 by 2556 px, device scale 3 px per pt; sideways phone (`sideways_phone`) 852 by 393 pt, 2556 by 1179 px, device scale 3 px per pt; iPad (`ipad`) 1024 by 768 pt, 2048 by 1536 px, device scale 2 px per pt; computer (`computer`) 1920 by 1080 pt, 1920 by 1080 px, device scale 1 px per pt.
- Where several draws tie at a bound, one is named (one whose element is known and whose picture is on disk, then by name); all of them stand in `k_ties.tsv`.
- Paths of layout files, measures files and pictures are given from the top of `dk_compose`; a file in Project Planner's folder is named by its repo path, `research/round7/lead/...`.
- The round: `research/round7/lead/farm/r3`. A picture is of the round where the round's `farm_pic` holds its mark (`receive.py` sets it when it writes a picture from the farm) or where its set is read from the round's `held` folder: 3841 of the 3841 measures files read; 0 sets are read from `held` in place of the local ones of the same name, and 0 from the copies of the 100% run that the round keeps aside (its `extra_` folders), where the name in `out/` is not of the round. Cases whose picture is not of the round: 0 of 1344. Text sizes the round has sent whole (as this run was told): 100%, 125%, 150%. At those sizes a set whose picture is not of the round is not read: 4 (level_up / look_heaviest_hand 4). MEASURED here: 0 sets that carry the mark of the round were written again in `out/` after the last receipt of the round (1:42 AM MT, Dec 2 by its `RECEIVED.tsv`, and 60 seconds): their files are no longer the ones the farm sent, so they are not of the round and are not read; the layout file of each is the one the round sent, so its boxes stand alone (a line then reads `boxes alone` and has no picture and no cut). MEASURED here in `research/round7/lead/farm/receive.py`: it sets no file time, so the time of a file of the round is the time it was unpacked here, not the time it was drawn.
- Layout files kept per Text size are read first, from `research/round7/lead/farm/r3/layouts/t100` and its `t125` and `t150`: 3841 files.

## Three positions proved on pixels

The piece is laid again in memory with the steps of `plate()` and `frame()` at the size of the case and set against the composed picture at the element's box. Only a case the table names is used, where the picture can be read pixel for pixel: a plain plate or frame (not `way` 1 or 3, no `unit`, no `face_from`, no tint, no stand-in made by code), its element known, its origin and size on whole px, not turned, flipped or clipped, no dim layer, drawn after the piece now in `parts.json` was loaded; the cases with nothing laid over them first. The composed picture is WebP at quality 92, which is lossy, so a difference is never 0; a position is called PROVED where the picture fits the arithmetic at its place and fits worse beside it. x counts the columns of the raster from 0 at the element's left edge; a position x n lies between column n minus 1 and column n. Differences are in luma, of 255.

- Not made: in this run the lays of the tool are read (`lay.py`, lossless), so a seam, a join or a fold is read there and no figure is taken from a composed picture, which is lossy; see the sections on the seams and on the lays.

## The seams of each lay

`k_seams.tsv` holds, for each lay (a piece at one raster size; the key stands on every case in `k_measure.tsv`), one line per boundary: its axis; its kind (cap seam, corner seam, a laid join of a cap to a generated run, cross-fade, fade of `unit_run()`, fold, or `none laid`); whether it is a join or a mirror, which is left out of every baseline; its position; the boundary pixel pair for a hard seam, or the interval of columns of a fade; the rows or columns it runs across; the reference intervals of the same run with every join, every mirror and the reach of the resample at a fold taken out; and the reach itself. All of it is arithmetic. The pixel pair as the tool lays it and the valid spans as laid are copied from the tool (see the next section).

## The lays as the tool emits them

Read from the files `lay.py` writes (the tool builder's entry point, his mail of 9:04 PM MT, Dec 1, 2026): one call per lay, the call written on each line of `k_lays.tsv`. Nothing in this section is worked out here; a field is copied, and the words of the file stand in code marks where it had quotation marks. The tool behind the lays, as each file states it (STATED by `lay.py`): `compose.py` SHA-256 `d91391075fb0e7af448162075c2cac7c66f105f4ffa47cd15c83ac4315d65a32`, `lay.py` SHA-256 `bfdf5d92681807a61113b0073259a519a7a281e3c411cba357682f94023b2d2e`, `parts.json` SHA-256 `1539cd88994de7f817f213fd5507c3e29a73e9607099f68d50f0014d87b6798c`, Pillow 13.0.0, numpy 2.5.5 (896 lays). No call was made in this run: every file was already in the folder, written by the `lay.py` and the `compose.py` that lie there now. Lays of the table: 896. a lay 782; no lay (not available) 114; read 896; the same to the pixel 782. Of the first record (round 2): all 415 plate and frame lays of its cases were the same pixel for pixel from the `compose.py` and `parts.json` of its snapshot and from those of release 5 (MEASURED by the look DIFF collator at 9:07 PM MT, Dec 1, 2026, outside that record; set here on the word of Project Planner, his mail of 9:31 PM MT, Dec 1, 2026).

- The lay is the raster the tool saves for the page before any ink, glow, shadow, grey filter, flip or floor; a lossless WebP, RGBA, 1 px for 1 device px (STATED by `lay.py`). Its SHA-256 (the file, and its RGBA bytes), its pixel format and its size in px stand on every line of `k_lays.tsv` and on every case of `k_measure.tsv`. No figure of this section is taken from a composed picture.
- `the same to the pixel` (MEASURED by `lay.py`): it lays the piece a second time from the numbers of its own map and finds the raster of the tool, px for px; only then is the map written.
- Kept here whole, in `lays/`, byte for byte: the lay, its `.lay.json` and, for a run laid the third way, the control (the row field: the same call with the grain left out), the run alone and the grain, of: the lays of the cases that have a cut (89 lays, 6.3 MB; 20 of them are of kind `piece`: no lay exists, the piece is drawn whole, and only the `.lay.json` that says so is kept) and, by the PROPOSAL of Project Planner (his mail of 11:30 PM MT, Dec 1, 2026), the lays of the draws that tie at a bound of such a case and whose RGBA bytes have the SHA-256 of no lay kept (54 lays, 3.5 MB; 0 more have the px of a lay kept and 8 have no lay, being of kind `piece` or not read). A tie is read here as a draw on the lines of `k_ties.tsv` under the row key and bound of the case that has the cut. The other lays are named by SHA-256 and made again by their call. The `.lay.json` is the tool builder's file and is not edited: it names the kit picture by `repo_path` alone.
- The matched case of a lay is the first case of `k_measure.tsv` that names it (row key and bound), on its line of `k_lays.tsv`. The run id of a lay (ruled by Project Planner, his mail of 9:34 PM MT, Dec 1, 2026): the row key of its first case, the stem of the tool's files (`<id>__<W>x<H>pt__k<k>`) and the round's snapshot epoch (1796198952), which together name the run; the files of `lay.py` carry no run id of their own.
- The convention of the tool, in its own words: px (x, y) of the laid raster: x counts columns from its left edge, y rows from its top, both from 0; a span [a, b] in this file is half-open: it holds px a up to b - 1; a seam `at` a lies on the line between px a - 1 and px a, which are its `between_px`; source px are counted the same way on the picture as the tool reads it; `spans_with_no_seam` of a run: the x spans, on every row of the raster, that hold no fade, fold or turn of that run (its two seams with the caps are its ends); `reads_past_the_cut_px`: MEASURED here at 8-bit depth with a white line one px wide on black, laid j px beyond the cut: the count of j for which a px of the resampled piece is not black.
- Not available, in the words of the tool: 114 lays of kind `piece`: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's.
- `k_lay_seams.tsv`: 9604 lines, every seam of every lay as the tool gives it (what, axis, place, the px pair, the span, where both px are solid, MEASURED by `lay.py` on its raster).
- Set beside the arithmetic of `k_seams.tsv` (MEASURED here): 5600 of its 5600 lines of a join or a mirror, in lays that have a map, have a seam of the tool on the same axis at the same place (within 0.006 px); the two fields that waited on the tool are copied from it there. Of those, 6 are the fold of a run laid the first way (`way` 1): the arithmetic names the middle of the column the mirror turns on, the tool names the join half a px on, where the mirror image begins; each such line says what the lay itself shows. 16 are fades of `unit_run()`, which the tool gives in px of its strip and not in laid px; the laid place beside it is worked out from the tool's own scale. Every seam the tool names has a line of the arithmetic.

## The greatest laid width of each piece, and its folds

For the look of Project Planner's Mail 23, point 1 (f). Per piece: the draw of greatest width over all its cells, its cut, and whether that lay holds a fold. For a plate a fold lies in its middle, between the caps: the run that `compose.py` calls its plain run, which is the plate's face. For a frame a fold lies in an edge run; the frame's face is its floor, another part, or its own middle resampled whole, or nothing. Whether a face is plain to the eye is not judged here.

| piece | K row | greatest laid width, pt (px) | layout, Text size | a fold inside the face | folds, where | cut | the lay before ink and glow | mirror joins the tool names in it | cut of the first, on the lay |
|---|---|---|---|---|---|---|---|---|---|
| `header.plate` | K02 `header.plate.plate` | 500 by 76 (1000 by 152) | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_pick_banish_ipad.json`, 100% | yes, 1 | at x 500.00 | `cuts/K02_header.plate.plate_greatest_w__hand_pick_banish_ipad.webp` | `lays/header.plate__500x76pt__k2.lay.webp`, SHA-256 `0cc3a080e809b963` (whole in `k_lays.tsv`) | 1: the run x 500 | `cuts/fold_on_the_lay__K02_header.plate.plate__header.plate__500x76pt__k2.webp`, px 476 to 525 by 0 to 152 of the lay |
| `divider` | K02 `divider.divider` | 628 by 20 (1256 by 40) | `research/round7/lead/farm/r3/layouts/t100/campaign_ending/ending_ipad.json`, 100% | no | none: scaled whole | `cuts/K02_divider.divider_greatest_w__ending_ipad.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `tooltip.pointer` | K02 `tooltip.pointer` | 16 by 8 (48 by 24) | `research/round7/lead/farm/r3/layouts/t100/settings/save_export_done_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K02_tooltip.pointer_greatest_w+greatest_h__save_export_done_upright_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `tooltip` | K02 `tooltip.plate` | 329 by 56 (987 by 168) | `research/round7/lead/farm/r3/layouts/t100/settings/save_from_pause_reason_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 292.80, x 694.20; the face: not drawn by the frame | `cuts/K02_tooltip.plate_greatest_w__save_from_pause_reason_sideways_phone.webp` | `lays/tooltip__329x56pt__k3.lay.webp`, SHA-256 `6130bfc4355f4c0e` (whole in `k_lays.tsv`) | 4: rail top x 292.8; rail top x 694.2; rail bottom x 292.8; rail bottom x 694.2 | `cuts/fold_on_the_lay__K02_tooltip.plate__tooltip__329x56pt__k3.webp`, px 268 to 317 by 0 to 26 of the lay |
| `section.strip.iron` | K03 `section.strip.iron` | 395.5 by 43 (1186 by 129) | `research/round7/lead/farm/r3/layouts/t150/chest/chest_peak_one_sideways_phone.json`, 150% | no | none | `cuts/K03_section.strip.iron_greatest_w__chest_peak_one_sideways_phone_t150.webp` | `lays/section.strip.iron__395.5x43pt__k3.lay.webp`, SHA-256 `a1cf45327c950b35` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `section.strip.gold` | K03 `section.strip.gold` | 323 by 36 (969 by 108) | `research/round7/lead/farm/r3/layouts/t100/victory/victory_first_clear_upright_phone.json`, 100% | yes, 1 | at x 484.5 (the middle of column 484) | `cuts/K03_section.strip.gold_greatest_w__victory_first_clear_upright_phone.webp` | `lays/section.strip.gold__323x36pt__k3.lay.webp`, SHA-256 `76bd3b6b89e74372` (whole in `k_lays.tsv`) | 1: the run x 485 | `cuts/fold_on_the_lay__K03_section.strip.gold__section.strip.gold__323x36pt__k3.webp`, px 461 to 509 by 0 to 108 of the lay |
| `node.badge` | K03 `node.badge.badge` | 44 by 44 (88 by 88) | `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_ipad.json`, 100% | no | none: scaled whole | `cuts/K03_node.badge.badge_greatest_w+greatest_h__featured_event_others_ipad.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `bar.boss.notch` | K03 `bar.boss.notch.notch` | 4 by 22 (12 by 66) | `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_lord_ring_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K03_bar.boss.notch.notch_greatest_w+greatest_h__defeat_lord_ring_upright_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `timer.flourish` | K03 `timer.flourish.flourish` | 58.5 by 29 (176 by 87) | `research/round7/lead/farm/r3/layouts/t150/teach_captions/teach_ride_upright_phone.json`, 150% | no | none: scaled whole | `cuts/K03_timer.flourish.flourish_greatest_w+greatest_h__teach_ride_upright_phone_t150.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `card.frame.default` | K06 `card.frame.default.frame` | 566 by 100 (1698 by 300) | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_fallback_only_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 851.50; the face: the floor `floor.parchment`, another part | `cuts/K06_card.frame.default.frame_greatest_w__hand_fallback_only_sideways_phone.webp` | `lays/card.frame.default__566x100pt__k3__band12.794.lay.webp`, SHA-256 `261c5961b13d49dd` (whole in `k_lays.tsv`) | 2: rail top x 851.5; rail bottom x 851.5 | `cuts/fold_on_the_lay__K06_card.frame.default.frame__card.frame.default__566x100pt__k3__band12.794.webp`, px 827 to 876 by 0 to 38 of the lay |
| `panel.parchment.frame` | K06 `panel.parchment.frame.frame` | 323 by 300.5 (969 by 902) | `research/round7/lead/farm/r3/layouts/t100/upgrades/first_defeat_buy_upright_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 254.07, x 715.93; left and right edges at y 452.00; the face: the floor `floor.parchment`, another part | `cuts/K06_panel.parchment.frame.frame_greatest_w__first_defeat_buy_upright_phone.webp` | `lays/panel.parchment.frame__323x300.5pt__k3.lay.webp`, SHA-256 `c8ef983976c8d22a` (whole in `k_lays.tsv`) | 6: rail top x 254.07; rail top x 715.93; rail bottom x 254.07; rail bottom x 715.93; rail left y 452; rail right y 452 | `cuts/fold_on_the_lay__K06_panel.parchment.frame.frame__panel.parchment.frame__323x300.5pt__k3.webp`, px 230 to 279 by 0 to 30 of the lay |
| `card.frame.dark` | K07 `card.frame.dark.frame` | 710 by 107.5 (2130 by 322) | `research/round7/lead/farm/r3/layouts/t100/packs/focus_first_card_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 510.60, x 1064.50, x 1618.40; left and right edges at y 161.00; the face: the floor `floor.iron`, another part | `cuts/K07_card.frame.dark.frame_greatest_w__focus_first_card_sideways_phone.webp` | `lays/card.frame.dark__710x107.5pt__k3.lay.webp`, SHA-256 `f8f13fe417e8bc5a` (whole in `k_lays.tsv`) | 8: rail top x 510.604; rail top x 1064.5; rail top x 1618.4; rail bottom x 510.604; rail bottom x 1064.5; rail bottom x 1618.4; rail left y 161; rail right y 161 | `cuts/fold_on_the_lay__K07_card.frame.dark.frame__card.frame.dark__710x107.5pt__k3.webp`, px 486 to 535 by 0 to 15 of the lay |
| `card.frame.gold` | K07 `card.frame.gold.frame` | 566 by 171.5 (1698 by 514) | `research/round7/lead/farm/r3/layouts/t100/evolve_fuse_choice/choice_closes_lines_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 453.59, x 1244.41; left and right edges at y 257.50; the face: the floor `floor.iron`, another part | `cuts/K07_card.frame.gold.frame_greatest_w__choice_closes_lines_sideways_phone.webp` | `lays/card.frame.gold__566x171.5pt__k3.lay.webp`, SHA-256 `dede43be039c31f6` (whole in `k_lays.tsv`) | 6: rail top x 453.592; rail top x 1244.41; rail bottom x 453.592; rail bottom x 1244.41; rail left y 257.5; rail right y 257.5 | `cuts/fold_on_the_lay__K07_card.frame.gold.frame__card.frame.gold__566x171.5pt__k3.webp`, px 429 to 478 by 0 to 27 of the lay |
| `bar.escape.track` | K17 `bar.escape.track.track` | 274 by 22 (822 by 66) | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_sideways_phone.json`, 100% | no | none | `cuts/K17_bar.escape.track.track_greatest_w__bar_runner_escaping_sideways_phone.webp` | `lays/bar.escape.track__274x22pt__k3.lay.webp`, SHA-256 `665a7a37aaffe3f4` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `plate.row.row` | K17 `plate.row.row` | none: no layout read draws it | | | | |
| `plate.row` | K17 `plate.row.row` | 696 by 64 (2088 by 192) | `research/round7/lead/farm/r3/layouts/t125/victory/victory_lord_unlocks_sideways_phone.json`, 125% | no: a frame folds in its edge runs only | top and bottom edges at x 450.00, x 1044.00, x 1638.00; left and right edges at y 96.00; the face: its own middle, resampled whole | `cuts/K17_plate.row.row_greatest_w__victory_lord_unlocks_sideways_phone_t125.webp` | `lays/plate.row__696x64pt__k3.lay.webp`, SHA-256 `3c2283dddd23e6a8` (whole in `k_lays.tsv`) | 8: rail top x 450; rail top x 1044; rail top x 1638; rail bottom x 450; rail bottom x 1044; rail bottom x 1638; rail left y 96; rail right y 96 | `cuts/fold_on_the_lay__K17_plate.row.row__plate.row__696x64pt__k3.webp`, px 426 to 474 by 0 to 33 of the lay |
| `bar.boss.dread` | K17 `bar.boss.dread.band` | 296 by 36 (888 by 108) | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_sideways_phone.json`, 100% | no | none | `cuts/K17_bar.boss.dread.band_greatest_w__bar_dread_sideways_phone.webp` | `lays/bar.boss.dread__296x36pt__k3.lay.webp`, SHA-256 `be476e8afe15c609` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `bar.boss.twin` | K17 `bar.boss.twin.divider` | 5 by 24 (15 by 72) | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_twin_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K17_bar.boss.twin.divider_greatest_w+greatest_h__bar_twin_upright_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `key.wide` | K17 `key.wide.cap` | 151 by 36.5 (302 by 73) | `research/round7/lead/farm/r3/layouts/t150/remap_keys/key_caps_ipad.json`, 150% | no | none | `cuts/K17_key.wide.cap_greatest_w__key_caps_ipad_t150.webp` | `lays/key.wide__151x36.5pt__k2.lay.webp`, SHA-256 `756eaf172db608ec` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `card.frame.evolved` | K20 `card.frame.evolved.frame` | 734 by 154.5 (2202 by 464) | `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json`, 100% | no: a frame folds in its edge runs only | top and bottom edges at x 666.66, x 1535.34; left and right edges at y 183.35, y 215.78, y 248.22, y 280.65; the face: the floor `floor.iron`, another part | `cuts/K20_card.frame.evolved.frame_greatest_w__evolution_frame_loop_sideways_phone.webp` | `lays/card.frame.evolved__734x154.5pt__k3.lay.webp`, SHA-256 `53f6b91ba53d48f7` (whole in `k_lays.tsv`) | 12: rail top x 666.659; rail top x 1535.34; rail bottom x 666.659; rail bottom x 1535.34; rail left y 183.354; rail left y 215.785; rail left y 248.215; rail left y 280.646; rail right y 183.354; rail right y 215.785; rail right y 248.215; rail right y 280.646 | `cuts/fold_on_the_lay__K20_card.frame.evolved.frame__card.frame.evolved__734x154.5pt__k3.webp`, px 642 to 691 by 0 to 158 of the lay |
| `card.frame.evolved.frame.t6` | K20 `card.frame.evolved.frame` | none: no layout read draws it | | | | |
| `seal` | K20 `seal.seal` | 57 by 57 (171 by 171) | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json`, 100% | no | none: scaled whole | `cuts/K20_seal.seal_greatest_w+greatest_h__abandon_and_ride_upright_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `card.frame.cosmetic.1` | K21 `card.frame.cosmetic.frame_1` | none: no layout read draws it | | | | |
| `card.frame.cosmetic.2` | K21 `card.frame.cosmetic.frame_2` | none: no layout read draws it | | | | |
| `bar.groove.track` | K29 `bar.groove.track.track` | 300 by 12 (900 by 36) | `research/round7/lead/farm/r3/layouts/t150/codex_achievements/one_done_sideways_phone.json`, 150% | no | none | `cuts/K29_bar.groove.track.track_greatest_w__one_done_sideways_phone_t150.webp` | `lays/bar.groove.track__300x12pt__k3.lay.webp`, SHA-256 `94be50a6067a52b0` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `plate.pointed` | K29 `plate.pointed.plate` | none: no layout read draws it | | | | |
| `plaque.land` | K29 `plaque.land.plaque` | 354 by 45 (1062 by 135) | `research/round7/lead/farm/r3/layouts/t150/world_map/fully_open_sideways_phone.json`, 150% | no | none; the face: its own middle, resampled whole | `cuts/K29_plaque.land.plaque_greatest_w__fully_open_sideways_phone_t150.webp` | `lays/plaque.land__354x45pt__k3__band9.lay.webp`, SHA-256 `f0638d34171b18ec` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `bar.health.track` | K29 `bar.health.track.track` | 582 by 52 (582 by 52) | `research/round7/lead/farm/r3/layouts/t100/kit_swatch/swatch_computer.json`, 100% | yes, 1 | at x 291 | `cuts/K29_bar.health.track.track_greatest_w+least_h__swatch_computer.webp` | `lays/bar.health.track__582x52pt__k1.lay.webp`, SHA-256 `f556510646f47fb0` (whole in `k_lays.tsv`) | 1: the run x 291 | `cuts/fold_on_the_lay__K29_bar.health.track.track__bar.health.track__582x52pt__k1.webp`, px 267 to 315 by 0 to 52 of the lay |
| `badge.iron` | K30 `badge.iron` | 31 by 20 (93 by 60) | `research/round7/lead/farm/r3/layouts/t100/loadout/focus_ride_out_upright_phone.json`, 100% | no | none | `cuts/K30_badge.iron_greatest_w+greatest_h__focus_ride_out_upright_phone.webp` | `lays/badge.iron__31x20pt__k3.lay.webp`, SHA-256 `94f3044635c8d2bb` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `badge.gold` | K30 `badge.gold` | 232 by 30 (696 by 90) | `research/round7/lead/farm/r3/layouts/t150/fusion/fusion_m4_upright_phone.json`, 150% | no | none | `cuts/K30_badge.gold_greatest_w__fusion_m4_upright_phone_t150.webp` | `lays/badge.gold__232x30pt__k3.lay.webp`, SHA-256 `9f76bdb63dd57429` (whole in `k_lays.tsv`) | 0: none | none: the tool names no mirror join in this lay |
| `pips.diamond.filled` | K30 `pips.diamond_filled` | 14.5 by 14.5 (44 by 44) | `research/round7/lead/farm/r3/layouts/t100/resume_panel/boss_note_sideways_phone.json`, 100% | no | none: scaled whole | `cuts/K30_pips.diamond_filled_greatest_w+greatest_h__boss_note_sideways_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `pips.diamond.empty` | K30 `pips.diamond_empty` | 14.5 by 14.5 (44 by 44) | `research/round7/lead/farm/r3/layouts/t100/resume_panel/boss_note_sideways_phone.json`, 100% | no | none: scaled whole | `cuts/K30_pips.diamond_empty_greatest_w+greatest_h__boss_note_sideways_phone.webp` | none: a part of kind `piece`: the tool makes no lay of it. Chromium scales the picture whole in the page (CSS object-fit: contain, centred in the box): there is no cap, cut, fold or join, and the scaled px are Chromium's, not the tool's | | |
| `pill.dark` | K30 `pill.dark.pill` | 185 by 33 (555 by 99) | `research/round7/lead/farm/r3/layouts/t150/codex_bestiary/focus_cell_upright_phone.json`, 150% | yes, 1 | at x 277.00 | `cuts/K30_pill.dark.pill_greatest_w__focus_cell_upright_phone_t150.webp` | `lays/pill.dark__185x33pt__k3.lay.webp`, SHA-256 `ca6d2702f5da3d9b` (whole in `k_lays.tsv`) | 1: the run x 277 | `cuts/fold_on_the_lay__K30_pill.dark.pill__pill.dark__185x33pt__k3.webp`, px 253 to 301 by 0 to 99 of the lay |

## Pieces laid larger than they are painted

MEASURED by `compose.py` (its job D, the list `stretched` of each measures file), copied here: for each part of a page the tool keeps the draw with the largest factor, laid px over painted px along the axis it scales the piece by (a plate by its height, a frame by its band, a floor by its tile, any other piece by the whole picture fitted in its box, read on its width). Read at 2:01 AM MT, Wed Dec 2, 2026: 3841 measures files of the 49 screen modules. The folders of examples and proofs under `out/` are not read. A factor over 1.00 as the tool rounds it counts. 70 lines, one per piece and axis, the largest factor first; `laid_larger.tsv` holds the same with the measures file, the draw in pt and the counts by Text size and shape.

| piece | K row | scaled by | painted px | largest laid px | factor | layout | shape | Text size | element | layouts over 1 | of them at the largest |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `strip.parchment` |  | height | 93 | 261 | 2.806 | `research/round7/lead/farm/r3/layouts/t150/evolution/evolution_frame_loop_upright_phone.json` | upright phone | 150% | what it used | 48 | 2 |
| `pill.dark.plain.h160` |  | height | 160 | 432 | 2.700 | `research/round7/lead/farm/r3/layouts/t150/fusion/fusion_m4_upright_phone.json` | upright phone | 150% | mount cue pill | 10 | 1 |
| `plate.note` |  | height | 150 | 394.5 | 2.630 | `research/round7/lead/farm/r3/layouts/t150/import_save/focus_cancel_upright_phone.json` | upright phone | 150% | replace warning | 28 | 3 |
| `icon.coin` |  | height | 42 | 105 | 2.500 | `research/round7/lead/farm/r3/layouts/t100/land_view/focus_seal_sideways_phone.json` | sideways phone | 100% | first clear coins | 1880 | 46 |
| `bar.groove.track` | K29 bar.groove.track.track | height | 30 | 73 | 2.433 | `research/round7/lead/farm/r3/layouts/t125/codex_achievements/list_save_a_ipad.json` | iPad | 125% | Dawnbringer bar | 39 | 3 |
| `icon.crown` |  | height | 23 | 50 | 2.174 | `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | seal 10 crown | 142 | 12 |
| `icon.hits_taken` |  | height | 36 | 73.5 | 2.042 | `research/round7/lead/farm/r3/layouts/t150/controller_lost/ctrl_lost_over_overlay_sideways_phone.json` | sideways phone | 150% | stat Hits taken value | 104 | 21 |
| `icon.warning` |  | height | 86 | 174 | 2.023 | `research/round7/lead/farm/r3/layouts/t150/resume_panel/boss_note_sideways_phone.json` | sideways phone | 150% | boss note lead | 26 | 5 |
| `icon.castle` |  | height | 39 | 78 | 2.000 | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 100% | LEVEL SELECT word | 246 | 84 |
| `plate.stat` |  | height | 229 | 451.5 | 1.972 | `research/round7/lead/farm/r3/layouts/t150/controller_lost/ctrl_lost_over_overlay_upright_phone.json` | upright phone | 150% | run so far | 91 | 11 |
| `icon.crossed_swords` |  | height | 42 | 78 | 1.857 | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 100% | UPGRADES | 246 | 84 |
| `bar.escape.track` | K17 bar.escape.track.track | height | 44 | 80 | 1.818 | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | gate clock strip (run out) | 51 | 6 |
| `pill.pale` |  | height | 54 | 90 | 1.667 | `research/round7/lead/farm/r3/layouts/t150/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 150% | Greatsword kind | 164 | 43 |
| `well.art` |  | whole picture, fitted in its box | 564 | 930 | 1.649 | `research/round7/lead/farm/r3/layouts/t100/codex_bestiary/elite_entry_sideways_phone.json` | sideways phone | 100% | tile Ironclad Captain picture | 10 | 9 |
| `banner.danger` |  | height | 153 | 247.5 | 1.618 | `research/round7/lead/farm/r3/layouts/t100/boss_warning/warning_longest_name_sideways_phone.json` | sideways phone | 100% | boss warning banner | 57 | 6 |
| `icon.stat.area` |  | height | 33 | 51 | 1.545 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | AREA icon | 39 | 26 |
| `icon.stat.health` |  | height | 33 | 51 | 1.545 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | HEALTH icon | 39 | 26 |
| `header.bar` |  | height | 216 | 327 | 1.514 | `research/round7/lead/farm/r3/layouts/t125/land_view/featured_event_others_ambush_upright_phone.json` | upright phone | 125% | header plate | 43 | 33 |
| `floor.parchment` |  | tile | 1530 | 2304.2 | 1.506 | `research/round7/lead/farm/r3/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | card Greatsword | 254 | 254 |
| `floor.iron` |  | tile | 1536 | 2304 | 1.500 | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_and_ride_sideways_phone.json` | sideways phone | 100% | backdrop | 1386 | 1386 |
| `icon.single.winged_heart` |  | height | 34 | 51 | 1.500 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | REVIVE icon | 26 | 26 |
| `icon.stat.attack_speed` |  | height | 34 | 51 | 1.500 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | ATTACK SPEED icon | 39 | 26 |
| `base.knight` |  | whole picture, fitted in its box | 123 | 178.5 | 1.451 | `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_sideways_phone.json` | sideways phone | 100% | knight base | 142 | 30 |
| `icon.laurel_padlock` |  | height | 77 | 111 | 1.442 | `research/round7/lead/farm/r3/layouts/t100/codex_achievements/list_save_a_sideways_phone.json` | sideways phone | 100% | chosen prize locked | 9 | 9 |
| `icon.stat.armour` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | ARMOUR icon | 39 | 26 |
| `icon.stat.damage` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | MIGHT icon | 39 | 26 |
| `icon.stat.gold` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | GOLD GAIN icon | 39 | 26 |
| `icon.stat.healing` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | HEALING icon | 39 | 26 |
| `icon.stat.mount_speed` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | SPEED icon | 39 | 26 |
| `icon.stat.pickup` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | PICKUP RANGE icon | 39 | 26 |
| `icon.stat.xp` |  | height | 36 | 51 | 1.417 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | EXPERIENCE icon | 39 | 26 |
| `pill.dark.plain` |  | height | 72 | 102 | 1.417 | `research/round7/lead/farm/r3/layouts/t150/world_map/focus_land_sideways_phone.json` | sideways phone | 150% | ground of the key legend | 132 | 2 |
| `icon.single.chest` |  | height | 37 | 51 | 1.378 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | CHEST REDRAW icon | 26 | 26 |
| `banner.save` |  | height | 285 | 384 | 1.347 | `research/round7/lead/farm/r3/layouts/t150/leave_prompt/leave_save_failed_upright_phone.json` | upright phone | 150% | banner cannot_save | 19 | 10 |
| `icon.stat.level` |  | height | 102 | 136.5 | 1.338 | `research/round7/lead/farm/r3/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat LEVEL icon | 5 | 5 |
| `ring.medallion` |  | whole picture, fitted in its box | 411 | 547 | 1.331 | `research/round7/lead/farm/r3/layouts/t100/pack_page/long_pack_ipad.json` | iPad | 100% | preview ring | 23 | 2 |
| `medallion.element` |  | whole picture, fitted in its box | 118 | 153.4 | 1.300 | `research/round7/lead/farm/r3/layouts/t125/stable/earned_mount_sideways_phone.json` | sideways phone | 125% | line fire icon | 72 | 36 |
| `icon.reroll.light` |  | height | 65 | 84 | 1.292 | `research/round7/lead/farm/r3/layouts/t100/chest/chest_summary_one_upright_phone.json` | upright phone | 100% | Redraw (1) | 72 | 12 |
| `card.frame.default` | K06 card.frame.default.frame | band | 30 | 38 | 1.267 | `research/round7/lead/farm/r3/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | card Greatsword | 177 | 102 |
| `icon.skip` |  | height | 62 | 78 | 1.258 | `research/round7/lead/farm/r3/layouts/t100/chest/chest_burst_sideways_phone.json` | sideways phone | 100% | Skip | 216 | 84 |
| `icon.skull.large` |  | height | 109 | 136.5 | 1.252 | `research/round7/lead/farm/r3/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat KILLS icon | 5 | 5 |
| `badge.gold` | K30 badge.gold | height | 72 | 90 | 1.250 | `research/round7/lead/farm/r3/layouts/t150/codex_achievements/one_done_sideways_phone.json` | sideways phone | 150% | chosen done | 32 | 16 |
| `plate.level` |  | height | 58 | 72 | 1.241 | `research/round7/lead/farm/r3/layouts/t100/banish_confirm/banish_carried_ipad.json` | iPad | 100% | level plate | 880 | 330 |
| `icon.land_badge.flame` |  | height | 72 | 88 | 1.222 | `research/round7/lead/farm/r3/layouts/t100/land_view/focus_seal_ipad.json` | iPad | 100% | seal 5 badge | 58 | 18 |
| `icon.land_badge.tower` |  | height | 72 | 88 | 1.222 | `research/round7/lead/farm/r3/layouts/t100/land_view/focus_seal_ipad.json` | iPad | 100% | seal 8 badge | 58 | 18 |
| `icon.gate` |  | whole picture, fitted in its box | 66 | 80 | 1.212 | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | gate tile (the portcullis in its tile) | 30 | 15 |
| `icon.tick` |  | height | 66 | 80 | 1.212 | `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | cleared | 62 | 9 |
| `icon.stat.hourglass` |  | height | 113 | 136.5 | 1.208 | `research/round7/lead/farm/r3/layouts/t150/defeat/defeat_focus_retry_sideways_phone.json` | sideways phone | 150% | stat TIME icon | 5 | 5 |
| `icon.reroll` |  | height | 65 | 78 | 1.200 | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool reroll | 54 | 54 |
| `slider.track` |  | height | 20 | 24 | 1.200 | `research/round7/lead/farm/r3/layouts/t100/save_notices/cannot_save_banner_sideways_phone.json` | sideways phone | 100% | Effect brightness slider | 76 | 76 |
| `icon.chevrons` |  | height | 44 | 52 | 1.182 | `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_ipad.json` | iPad | 100% | chevrons before Escaping | 18 | 6 |
| `well.art.locked` |  | whole picture, fitted in its box | 564 | 653.3 | 1.158 | `research/round7/lead/farm/r3/layouts/t150/codex_bestiary/land_filter_selected_sideways_phone.json` | sideways phone | 150% | tile unmet enemy_la1_warhorn_herald | 1 | 1 |
| `path.dash.travelled` |  | whole picture, fitted in its box | 27 | 31 | 1.148 | `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_ipad.json` | iPad | 100% | way 1 to 2 | 50 | 30 |
| `slot.hud.final` |  | whole picture, fitted in its box | 220 | 250.5 | 1.139 | `research/round7/lead/farm/r3/layouts/t150/pause/pause_final_scrolled_sideways_phone.json` | sideways phone | 150% | slot Sunderlance | 4 | 4 |
| `icon.single.card_pair` |  | height | 45 | 51 | 1.133 | `research/round7/lead/farm/r3/layouts/t125/buy_confirm/single_purchase_computer.json` | computer | 125% | EXTRA REROLL icon | 26 | 26 |
| `section.strip.gold` | K03 section.strip.gold | height | 108 | 120 | 1.111 | `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_boss_ring_ipad.json` | iPad | 100% | strip GOLD | 36 | 36 |
| `pill.dark` | K30 pill.dark.pill | height | 90 | 99 | 1.100 | `research/round7/lead/farm/r3/layouts/t150/codex_achievements/list_save_a_sideways_phone.json` | sideways phone | 150% | count | 34 | 34 |
| `section.strip.iron` | K03 section.strip.iron | height | 214 | 234 | 1.093 | `research/round7/lead/farm/r3/layouts/t150/chest/chest_peak_one_upright_phone.json` | upright phone | 150% | Greatsword ribbon | 1 | 1 |
| `icon.banish` |  | height | 72 | 78 | 1.083 | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool banish | 54 | 54 |
| `icon.banish.light` |  | height | 72 | 78 | 1.083 | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_fallback_only_sideways_phone.json` | sideways phone | 100% | tool banish | 18 | 18 |
| `button.iron` |  | height | 156 | 168 | 1.077 | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_upright_phone.json` | upright phone | 100% | ABANDON | 178 | 103 |
| `button.warn` |  | height | 156 | 168 | 1.077 | `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json` | upright phone | 100% | ABANDON | 30 | 12 |
| `seal.collar` |  | whole picture, fitted in its box | 216 | 231.8 | 1.073 | `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json` | sideways phone | 100% | card seal collar | 27 | 15 |
| `icon.horseshoe` |  | height | 51 | 54 | 1.059 | `research/round7/lead/farm/r3/layouts/t150/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 150% | badge Mutation | 28 | 28 |
| `icon.hold` |  | height | 75 | 78 | 1.040 | `research/round7/lead/farm/r3/layouts/t100/level_up/hand_found_loan_sideways_phone.json` | sideways phone | 100% | tool hold | 42 | 42 |
| `icon.hold.light` |  | height | 75 | 78 | 1.040 | `research/round7/lead/farm/r3/layouts/t100/banish_confirm/banish_carried_sideways_phone.json` | sideways phone | 100% | tool hold | 42 | 42 |
| `tag.new` |  | height | 87 | 90 | 1.034 | `research/round7/lead/farm/r3/layouts/t150/abandon_confirm/abandon_sideways_phone.json` | sideways phone | 150% | NEW badge | 34 | 34 |
| `button.disabled` |  | height | 210 | 216 | 1.029 | `research/round7/lead/farm/r3/layouts/t100/main_menu/packs_second_tab_upright_phone.json` | upright phone | 100% | LEVEL SELECT | 9 | 9 |
| `pill.dark.riveted` |  | height | 156 | 159 | 1.019 | `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_boss_ring_upright_phone.json` | upright phone | 100% | total gold plate | 1 | 1 |
| `plate.name.mount` |  | height | 154 | 156 | 1.013 | `research/round7/lead/farm/r3/layouts/t100/mount_won/giant_boar_ipad.json` | iPad | 100% | mount name plate | 12 | 12 |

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
| 306 by 155 | 918 by 465 | sideways phone | 150% | 16 | 16: `abandon_confirm/abandon_sideways_phone` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 6 of the 16) |
| 796 by 530.5 | 796 by 530 | computer | 150% | 1 | 1: `title/returning_resume_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` |
| 456 by 225.5 | 912 by 451 | iPad | 125% | 14 | 14: `abandon_confirm/abandon_ipad` | `ink_name` | none stated, `#b9b1a1` | `ink` `#070100` | `#070100`, `#b9b1a1` (not measured on 5 of the 14) |
| 796 by 503.5 | 796 by 504 | computer | 125% | 12 | 12: `abandon_confirm/abandon_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 12) |
| 796 by 476.5 | 796 by 476 | computer | 100% | 12 | 12: `abandon_confirm/abandon_computer` | `ink_name` | none stated | `ink` `#070100` | `#070100` (not measured on 5 of the 12) |
| 456 by 206.5 | 912 by 413 | iPad | 150% | 3 | 3: `main_menu/packs_second_tab_ipad` | `ink_name` | `#b9b1a1` | `ink` `#070100` | `#b9b1a1` |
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
| upright phone | 100% | 184 by 56 (552 by 168) | 331.5 by 80 (994 by 240) | 184 by 56 (552 by 168) | 281 by 80 (843 by 240) | 40, 40 |
| upright phone | 125% | 218 by 80 (654 by 240) | 331.5 by 80 (994 by 240) | 281 by 80 (843 by 240) | 281 by 80 (843 by 240) | 31, 31 |
| upright phone | 150% | 218 by 80 (654 by 240) | 331.5 by 80 (994 by 240) | 281 by 80 (843 by 240) | 281 by 80 (843 by 240) | 31, 31 |
| sideways phone | 100% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 33, 33 |
| sideways phone | 125% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 25, 25 |
| sideways phone | 150% | 185.5 by 64 (556 by 192) | 258.5 by 64 (776 by 192) | 239 by 56 (717 by 168) | 239 by 64 (717 by 192) | 25, 25 |
| iPad | 100% | 280 by 78.5 (560 by 157) | 500 by 76 (1000 by 152) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 59, 59 |
| iPad | 125% | 280 by 78.5 (560 by 157) | 469 by 108 (938 by 216) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 60, 60 |
| iPad | 150% | 280 by 78.5 (560 by 157) | 469 by 108 (938 by 216) | 321.5 by 76 (643 by 152) | 400 by 108 (800 by 216) | 61, 61 |
| computer | 100% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 59, 59 |
| computer | 125% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 60, 60 |
| computer | 150% | 364 by 104.5 (364 by 104) | 746.5 by 104.5 (746 by 104) | 415 by 96 (415 by 96) | 550 by 149.5 (550 by 150) | 61, 61 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 364 by 104.5 pt (364 by 104 px) at level_up / hand_fallback_only / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/level_up/hand_fallback_only_computer.json`, element `title banner plate`, origin x 699, y 150.5 pt. Laid: raster 364 by 104 px; the picture scaled by 0.4333 (its height to the height of the draw); caps x 0 to 52 and x 312 to 364; seams at x 52 and x 312; the middle (260 px, 600.0 px of the run's 1150) is the run's two ends, cross-faded from x 169 to x 195; no repeat. Cut: `cuts/K02_header.plate.plate_least_w__hand_fallback_only_computer.webp` (388 by 129 px from x 687, y 138 of `out/level_up/hand_fallback_only_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `db98adedbd59219ccd11fe7b5f49af92`); 4 later elements of the layout, not its own children, lie over its box.
- greatest width: 500 by 76 pt (1000 by 152 px) at level_up / hand_pick_banish / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/level_up/hand_pick_banish_ipad.json`, element `title banner plate`, origin x 262, y 122.5 pt. Laid: raster 1000 by 152 px; the picture scaled by 0.6333 (its height to the height of the draw); caps x 0 to 76 and x 924 to 1000; seams at x 76 and x 924; the middle (848 px) needs 1338.9 px of a run of 1150 px: the run is mirrored and repeated, 2 lengths, folds at x 500.0. Cut: `cuts/K02_header.plate.plate_greatest_w__hand_pick_banish_ipad.webp` (1024 by 176 px from x 512, y 233 of `out/level_up/hand_pick_banish_ipad.webp`, drawn 1:20 AM MT, Dec 2, md5 `212f460e8b34ffdee5997391abc08eb0`); 4 later elements of the layout, not its own children, lie over its box.
- least height: 415 by 96 pt (415 by 96 px) at outfitter / focus_tab_grid / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/outfitter/focus_tab_grid_computer.json`, element `screen title plate`, origin x 752.5, y 64 pt. Laid: raster 415 by 96 px; the picture scaled by 0.4000 (its height to the height of the draw); caps x 0 to 48 and x 367 to 415; seams at x 48 and x 367; the middle (319 px, 797.5 px of the run's 1150) is the run's two ends, cross-faded from x 196 to x 220; no repeat. Cut: `cuts/K02_header.plate.plate_least_h__focus_tab_grid_computer.webp` (440 by 120 px from x 740, y 52 of `out/outfitter/focus_tab_grid_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `bc54805dc16b5c59b7f29ea04c7f22d5`).
- greatest height: 281 by 80 pt (843 by 240 px) at chest / chest_burst / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/chest/chest_burst_upright_phone.json`, element `title banner plate`, origin x 56, y 123.5 pt. Laid: raster 843 by 240 px; the picture scaled by 1.0000 (its height to the height of the draw); caps x 0 to 120 and x 723 to 843; seams at x 120 and x 723; the middle (603 px, 603.0 px of the run's 1150) is the run's two ends, cross-faded from x 392 to x 452; no repeat. Cut: `cuts/K02_header.plate.plate_greatest_h__chest_burst_upright_phone.webp` (867 by 265 px from x 156, y 358 of `out/chest/chest_burst_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `ad2ed1c6fe3a5ccd306df95fd1b34312`); 4 later elements of the layout, not its own children, lie over its box.

#### `divider.divider`, in the tool `divider` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/divider.divider.webp`, 1393 by 211 px, md5 `c02472f2b73451ce18e4c620e6c9dece`. Its `made` line: `kit piece divider/divider (divider.divider.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 158.5 by 17.5 (476 by 52) | 335 by 18 (1005 by 54) | 158.5 by 8 (476 by 24) | 335 by 18 (1005 by 54) | 59, 72 |
| upright phone | 125% | 191.5 by 18 (574 by 54) | 345 by 18 (1035 by 54) | 333 by 8 (999 by 24) | 335 by 18 (1005 by 54) | 59, 72 |
| upright phone | 150% | 191.5 by 18 (574 by 54) | 345 by 8 (1035 by 24) | 333 by 8 (999 by 24) | 335 by 18 (1005 by 54) | 58, 71 |
| sideways phone | 100% | 160 by 18 (480 by 54) | 304 by 18 (912 by 54) | 275 by 8 (825 by 24) | 304 by 18 (912 by 54) | 53, 66 |
| sideways phone | 125% | 160 by 18 (480 by 54) | 326.5 by 12.5 (980 by 38) | 326.5 by 12.5 (980 by 38) | 304 by 18 (912 by 54) | 26, 26 |
| sideways phone | 150% | 160 by 18 (480 by 54) | 379.5 by 8 (1138 by 24) | 379.5 by 8 (1138 by 24) | 304 by 18 (912 by 54) | 25, 25 |
| iPad | 100% | 149.5 by 20 (299 by 40) | 628 by 20 (1256 by 40) | 201 by 8 (402 by 16) | 628 by 20 (1256 by 40) | 57, 74 |
| iPad | 125% | 168.5 by 8 (337 by 16) | 628 by 20 (1256 by 40) | 247 by 8 (494 by 16) | 628 by 20 (1256 by 40) | 65, 82 |
| iPad | 150% | 278.5 by 8 (557 by 16) | 628 by 20 (1256 by 40) | 293 by 8 (586 by 16) | 628 by 20 (1256 by 40) | 57, 74 |
| computer | 100% | 302 by 24 (302 by 24) | 718 by 24 (718 by 24) | 383 by 11 (383 by 11) | 718 by 24 (718 by 24) | 56, 73 |
| computer | 125% | 302 by 11 (302 by 11) | 718 by 24 (718 by 24) | 452 by 11 (452 by 11) | 718 by 24 (718 by 24) | 56, 73 |
| computer | 150% | 395 by 24 (395 by 24) | 718 by 24 (718 by 24) | 521 by 11 (521 by 11) | 718 by 24 (718 by 24) | 67, 84 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 149.5 by 20 pt (299 by 40 px) at chest / chest_war_chest / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/chest/chest_war_chest_ipad.json`, element `Gilded Spurs rule`, origin x 639, y 432 pt. Laid: scaled whole by 0.1896 to 264.1 by 40.0 px and centred in its box of 299 by 40 px (17.5 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_least_w__chest_war_chest_ipad.webp` (323 by 64 px from x 1266, y 852 of `out/chest/chest_war_chest_ipad.webp`, drawn 1:21 AM MT, Dec 2, md5 `96042978202fe769ef08816c38c24cf4`).
- greatest width: 628 by 20 pt (1256 by 40 px) at campaign_ending / ending / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/campaign_ending/ending_ipad.json`, element `lettering divider`, origin x 198, y 236 pt. Laid: scaled whole by 0.1896 to 264.1 by 40.0 px and centred in its box of 1256 by 40 px (496.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_greatest_w__ending_ipad.webp` (1280 by 64 px from x 384, y 460 of `out/campaign_ending/ending_ipad.webp`, drawn 1:20 AM MT, Dec 2, md5 `524deeba241cc05a88a435eb49052f5c`).
- least height: 383 by 11 pt (383 by 11 px) at chest / chest_focus_collect / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/chest/chest_focus_collect_computer.json`, element `Gilded Spurs rule`, origin x 1222.5, y 531 pt. Laid: scaled whole by 0.0521 to 72.6 by 11.0 px and centred in its box of 383 by 11 px (155.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_least_h__chest_focus_collect_computer.webp` (408 by 35 px from x 1210, y 519 of `out/chest/chest_focus_collect_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `b9edc8a49c699dd752c70e38620b0418`).
- greatest height: 335 by 18 pt (1005 by 54 px) at campaign_ending / ending / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/campaign_ending/ending_upright_phone.json`, element `lettering divider`, origin x 29, y 195 pt. Laid: scaled whole by 0.2559 to 356.5 by 54.0 px and centred in its box of 1005 by 54 px (324.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_divider.divider_greatest_h__ending_upright_phone.webp` (1029 by 78 px from x 75, y 573 of `out/campaign_ending/ending_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `a2ac6e9f4915f4a2e74777156fa48bc5`).

#### `tooltip.pointer`, in the tool `tooltip.pointer` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/tooltip.pointer.webp`, 239 by 217 px, md5 `493cffa98514f00ecaf3449e86dbd3b9`. Its `made` line: `kit piece tooltip/pointer (tooltip.pointer.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 1, 1 |
| upright phone | 125% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 1, 1 |
| upright phone | 150% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 1, 1 |
| sideways phone | 100% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 7, 7 |
| sideways phone | 125% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 7, 7 |
| sideways phone | 150% | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 16 by 8 (48 by 24) | 7, 7 |
| iPad | 100% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 5, 5 |
| iPad | 125% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 5, 5 |
| iPad | 150% | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 16 by 8 (32 by 16) | 5, 5 |
| computer | 100% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 5, 5 |
| computer | 125% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 5, 5 |
| computer | 150% | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 22.5 by 11 (22 by 11) | 5, 5 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 22.5 by 11 pt (22 by 11 px) at main_menu / locked_row_tooltip_codex / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/main_menu/locked_row_tooltip_codex_computer.json`, element `tooltip pointer`, origin x 704, y 640.5 pt. Laid: scaled whole by 0.0507 to 12.1 by 11.0 px and centred in its box of 22.5 by 11 px (5.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_tooltip.pointer_least_w+least_h__locked_row_tooltip_codex_computer.webp` (47 by 36 px from x 692, y 628 of `out/main_menu/locked_row_tooltip_codex_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `49f2939a00785b34467b5c3b17d0e634`); the element is turned, the cut is its unturned box.
- greatest width, greatest height: 16 by 8 pt (48 by 24 px) at settings / save_export_done / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/settings/save_export_done_upright_phone.json`, element `tip over export pointer`, origin x 182.5, y 395.5 pt. Laid: scaled whole by 0.1106 to 26.4 by 24.0 px and centred in its box of 48 by 24 px (10.8 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K02_tooltip.pointer_greatest_w+greatest_h__save_export_done_upright_phone.webp` (73 by 49 px from x 535, y 1174 of `out/settings/save_export_done_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `381b6f547135eaaf5acb629383cab118`).

#### `tooltip.plate`, in the tool `tooltip` (by its `made` line)

- How drawn: kind frame; slice left 45, top 44, right 45, bottom 46 px; run 669 by 224 px; `slice_pt` 8.8; `band` 16; `effect` plate_shadow; `floor_fill` #16120d; `floor_inset_pt` 3.2; `inner_shadow_pt` 7.2; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/tooltip.plate.webp`, 759 by 314 px, md5 `e356f02a09c2acd3e5e022477b395ba1`. Its `made` line: `kit piece tooltip/plate (tooltip.plate.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 140 by 44 (420 by 132) | 140 by 44 (420 by 132) | 140 by 44 (420 by 132) | 140 by 44 (420 by 132) | 1, 1 |
| upright phone | 125% | 168 by 44 (504 by 132) | 168 by 44 (504 by 132) | 168 by 44 (504 by 132) | 168 by 44 (504 by 132) | 1, 1 |
| upright phone | 150% | 196 by 47.5 (588 by 142) | 196 by 47.5 (588 by 142) | 196 by 47.5 (588 by 142) | 196 by 47.5 (588 by 142) | 1, 1 |
| sideways phone | 100% | 101 by 44 (303 by 132) | 329 by 56 (987 by 168) | 164 by 44 (492 by 132) | 329 by 56 (987 by 168) | 7, 7 |
| sideways phone | 125% | 120 by 44 (360 by 132) | 329 by 64 (987 by 192) | 199 by 44 (597 by 132) | 329 by 64 (987 by 192) | 7, 7 |
| sideways phone | 150% | 139 by 47.5 (417 by 142) | 329 by 72.5 (987 by 218) | 234 by 47.5 (702 by 142) | 329 by 72.5 (987 by 218) | 7, 7 |
| iPad | 100% | 176 by 44 (352 by 88) | 259 by 44 (518 by 88) | 210 by 44 (420 by 88) | 210 by 44 (420 by 88) | 5, 5 |
| iPad | 125% | 212 by 49 (424 by 98) | 317 by 49 (634 by 98) | 255 by 49 (510 by 98) | 255 by 49 (510 by 98) | 5, 5 |
| iPad | 150% | 249 by 54.5 (498 by 109) | 360 by 87 (720 by 174) | 300 by 54.5 (600 by 109) | 360 by 87 (720 by 174) | 5, 5 |
| computer | 100% | 253 by 55.5 (253 by 56) | 373 by 55.5 (373 by 56) | 302 by 55.5 (302 by 56) | 302 by 55.5 (302 by 56) | 5, 5 |
| computer | 125% | 305 by 63 (305 by 63) | 420 by 102 (420 by 102) | 366 by 63 (366 by 63) | 420 by 102 (420 by 102) | 5, 5 |
| computer | 150% | 358 by 71 (358 by 71) | 420 by 118 (420 by 118) | 358 by 71 (358 by 71) | 420 by 118 (420 by 118) | 5, 5 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 253 by 55.5 pt (253 by 56 px) at settings / save_export_done / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/settings/save_export_done_computer.json`, element `tip over export words`, origin x 996, y 291.5 pt. Laid: raster 253 by 56 px; the picture scaled by 0.2000; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 244, y 9 and y 47; the top and bottom edges (235 px) need 1175.0 px of a run of 669 px: the run is mirrored and repeated, 2 lengths, folds at x 126.5; the left and right edges (38 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_least_w__save_export_done_computer.webp` (277 by 80 px from x 984, y 279 of `out/settings/save_export_done_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `81f4a4af5c9ae8afe628ed3623d4e2dc`); 1 later element of the layout, not its own children, lie over its box.
- greatest width: 329 by 56 pt (987 by 168 px) at settings / save_from_pause_reason / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/settings/save_from_pause_reason_sideways_phone.json`, element `tip over import words`, origin x 421.5, y 167.5 pt. Laid: raster 987 by 168 px; the picture scaled by 0.6000; band 8.67 pt (26 px); corners: left 27, right 27, top 26, bottom 28 px; seams at x 27 and x 960, y 26 and y 140; the top and bottom edges (933 px) need 1555.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 292.8, 694.2; the left and right edges (114 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_greatest_w__save_from_pause_reason_sideways_phone.webp` (1012 by 193 px from x 1252, y 490 of `out/settings/save_from_pause_reason_sideways_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `50c4ad478243ffa4897783eafd927250`); 1 later element of the layout, not its own children, lie over its box.
- least height: 302 by 55.5 pt (302 by 56 px) at main_menu / locked_row_tooltip_codex / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/main_menu/locked_row_tooltip_codex_computer.json`, element `tooltip words`, origin x 564, y 650.5 pt. Laid: raster 302 by 56 px; the picture scaled by 0.2000; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 293, y 9 and y 47; the top and bottom edges (284 px) need 1420.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 84.1, 217.9; the left and right edges (38 px) are cut from the centre of the run, the picture's y 61.0 to 251.0; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_least_h__locked_row_tooltip_codex_computer.webp` (326 by 80 px from x 552, y 638 of `out/main_menu/locked_row_tooltip_codex_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `49f2939a00785b34467b5c3b17d0e634`); 1 later element of the layout, not its own children, lie over its box.
- greatest height: 329 by 72.5 pt (987 by 218 px) at settings / save_from_pause_reason / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/settings/save_from_pause_reason_sideways_phone.json`, element `tip over import words`, origin x 421.5, y 200 pt. Laid: raster 987 by 218 px; the picture scaled by 0.6000; band 8.67 pt (26 px); corners: left 27, right 27, top 26, bottom 28 px; seams at x 27 and x 960, y 26 and y 190; the top and bottom edges (933 px) need 1555.0 px of a run of 669 px: the run is mirrored and repeated, 3 lengths, folds at x 292.8, 694.2; the left and right edges (164 px) need 273.3 px of a run of 224 px: the run is mirrored and repeated, 2 lengths, folds at y 108.0; the middle of the picture is not drawn. Cut: `cuts/K02_tooltip.plate_greatest_h__save_from_pause_reason_sideways_phone_t150.webp` (1012 by 242 px from x 1252, y 588 of `out/settings/save_from_pause_reason_sideways_phone_t150.webp`, drawn 1:39 AM MT, Dec 2, md5 `70cb614b8e6d15d33b3522dee93fbaeb`); 1 later element of the layout, not its own children, lie over its box.

### K03

#### `section.strip.iron`, in the tool `section.strip.iron` (by its `made` line)

- How drawn: kind plate; caps 165 and 165 px; run 1748 px; `clear_from` 108, 107; `way` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/section.strip.iron.webp`, 2078 by 214 px, md5 `4d0492b3a3dfb87fbbcba5e9df5ee6a7`. Its `made` line: `kit piece section.strip/iron (section.strip.iron.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 166 by 27.5 (498 by 82) | 291 by 33.5 (873 by 100) | 166 by 27.5 (498 by 82) | 174.5 by 46.5 (524 by 140) | 11, 30 |
| upright phone | 125% | 278.5 by 32 (836 by 96) | 361 by 32 (1083 by 96) | 349 by 32 (1047 by 96) | 342.5 by 38 (1028 by 114) | 10, 25 |
| upright phone | 150% | 330.5 by 37 (992 by 111) | 361 by 37 (1083 by 111) | 349 by 37 (1047 by 111) | 361 by 78 (1083 by 234) | 10, 25 |
| sideways phone | 100% | 166 by 27.5 (498 by 82) | 291 by 33.5 (873 by 100) | 227 by 27.5 (681 by 82) | 291 by 33.5 (873 by 100) | 10, 25 |
| sideways phone | 125% | 202.5 by 32 (608 by 96) | 342.5 by 38 (1028 by 114) | 202.5 by 32 (608 by 96) | 342.5 by 38 (1028 by 114) | 2, 4 |
| sideways phone | 150% | 239 by 66 (717 by 198) | 395.5 by 43 (1186 by 129) | 395.5 by 43 (1186 by 129) | 239 by 66 (717 by 198) | 2, 4 |
| iPad | 100% | 221 by 34.5 (442 by 69) | 294.5 by 44 (589 by 88) | 221 by 34.5 (442 by 69) | 294.5 by 44 (589 by 88) | 11, 30 |
| iPad | 125% | 267 by 40.5 (534 by 81) | 340.5 by 50 (681 by 100) | 267 by 40.5 (534 by 81) | 340.5 by 50 (681 by 100) | 11, 30 |
| iPad | 150% | 313 by 46.5 (626 by 93) | 386.5 by 56 (773 by 112) | 313 by 46.5 (626 by 93) | 386.5 by 56 (773 by 112) | 11, 30 |
| computer | 100% | 280 by 42.5 (280 by 42) | 411 by 61.5 (411 by 62) | 280 by 42.5 (280 by 42) | 411 by 61.5 (411 by 62) | 11, 30 |
| computer | 125% | 318.5 by 50 (318 by 50) | 480 by 70.5 (480 by 70) | 318.5 by 50 (318 by 50) | 480 by 70.5 (480 by 70) | 11, 30 |
| computer | 150% | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 549 by 79.5 (549 by 80) | 10, 25 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 280 by 42.5 pt (280 by 42 px) at chest / chest_peak_five / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/chest/chest_peak_five_computer.json`, element `Gilded Spurs ribbon`, origin x 1111, y 610.5 pt. Laid: raster 280 by 42 px; the picture scaled by 0.1963 (its height to the height of the draw); caps x 0 to 32 and x 248 to 280; seams at x 32 and x 248; the middle (216 px, 1100.6 px of the run's 1748) is the run's two ends, cross-faded from x 135 to x 145; no repeat. Cut: `cuts/K03_section.strip.iron_least_w+least_h__chest_peak_five_computer.webp` (304 by 67 px from x 1099, y 598 of `out/chest/chest_peak_five_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `4063e08813863cab6b9dbe377e539584`); the element is turned, the cut is its unturned box.
- greatest width: 395.5 by 43 pt (1186 by 129 px) at chest / chest_peak_one / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/chest/chest_peak_one_sideways_phone.json`, element `Greatsword ribbon`, origin x 228, y 175.5 pt. Laid: raster 1186 by 129 px; the picture scaled by 0.6028 (its height to the height of the draw); caps x 0 to 99 and x 1087 to 1186; seams at x 99 and x 1087; the middle (988 px, 1639.0 px of the run's 1748) is the run's two ends, cross-faded from x 577 to x 609; no repeat. Cut: `cuts/K03_section.strip.iron_greatest_w__chest_peak_one_sideways_phone_t150.webp` (1211 by 154 px from x 672, y 514 of `out/chest/chest_peak_one_sideways_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `ede1c1dd7b883c9865131ad7dfc09bfd`).
- greatest height: 361 by 78 pt (1083 by 234 px) at chest / chest_peak_one / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/chest/chest_peak_one_upright_phone.json`, element `Greatsword ribbon`, origin x 16, y 338.5 pt. Laid: raster 1083 by 234 px; the picture scaled by 1.0935 (its height to the height of the draw); caps x 0 to 180 and x 903 to 1083; seams at x 180 and x 903; the middle (723 px, 661.2 px of the run's 1748) is the run's two ends, cross-faded from x 513 to x 571; no repeat. Cut: `cuts/K03_section.strip.iron_greatest_h__chest_peak_one_upright_phone_t150.webp` (1107 by 259 px from x 36, y 1003 of `out/chest/chest_peak_one_upright_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `4fe7b570e6d69783087d8caa5f5fb09f`).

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
| computer | 100% | 355.5 by 82 (356 by 82) | 504.5 by 82 (504 by 82) | 391 by 82 (391 by 82) | 391 by 82 (391 by 82) | 12, 12 |
| computer | 125% | 406 by 82 (406 by 82) | 514 by 82 (514 by 82) | 446.5 by 82 (446 by 82) | 446.5 by 82 (446 by 82) | 12, 12 |
| computer | 150% | 348.5 by 82 (348 by 82) | 524.5 by 82 (524 by 82) | 446.5 by 82 (446 by 82) | 446.5 by 82 (446 by 82) | 12, 12 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 348.5 by 82 pt (348 by 82 px) at defeat / defeat_standard / computer / 150%, `research/round7/lead/farm/r3/layouts/t150/defeat/defeat_standard_computer.json`, element `strip GOLD`, origin x 452, y 355 pt. Laid: raster 348 by 82 px; the picture scaled by 0.7593 (its height to the height of the draw); caps x 0 to 82 and x 266 to 348; seams at x 82 and x 266; the middle (184 px, 242.3 px of the run's 648) is the run's two ends, cross-faded from x 164 to x 184; no repeat. Cut: `cuts/K03_section.strip.gold_least_w__defeat_standard_computer_t150.webp` (373 by 106 px from x 440, y 343 of `out/defeat/defeat_standard_computer_t150.webp`, drawn 1:39 AM MT, Dec 2, md5 `bf7176db1e19efb5a054951dad814f4b`).
- greatest width: 323 by 36 pt (969 by 108 px) at victory / victory_first_clear / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/victory/victory_first_clear_upright_phone.json`, element `strip GOLD`, origin x 35, y 282.5 pt. Laid: raster 969 by 108 px; the picture scaled by 1.0000 (its height to the height of the draw); caps x 0 to 108 and x 861 to 969; seams at x 108 and x 861; the middle (753 px) is the run and its mirror image (`way` 1), folded at x 485. Cut: `cuts/K03_section.strip.gold_greatest_w__victory_first_clear_upright_phone.webp` (993 by 133 px from x 93, y 835 of `out/victory/victory_first_clear_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `045a1f61e486f4a118d67bed8b920ec2`).
- least height: 391 by 82 pt (391 by 82 px) at defeat / defeat_boss_ring / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_boss_ring_computer.json`, element `strip GOLD`, origin x 651, y 464.5 pt. Laid: raster 391 by 82 px; the picture scaled by 0.7593 (its height to the height of the draw); caps x 0 to 82 and x 309 to 391; seams at x 82 and x 309; the middle (227 px, 299.0 px of the run's 648) is the run's two ends, cross-faded from x 186 to x 206; no repeat. Cut: `cuts/K03_section.strip.gold_least_h__defeat_boss_ring_computer.webp` (415 by 107 px from x 639, y 452 of `out/defeat/defeat_boss_ring_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `839401f5c7a64a99cda2beb6214a60ea`).
- greatest height: 246 by 60 pt (492 by 120 px) at defeat / defeat_boss_ring / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_boss_ring_ipad.json`, element `strip GOLD`, origin x 273, y 325.5 pt. Laid: raster 492 by 120 px; the picture scaled by 1.1111 (its height to the height of the draw); caps x 0 to 120 and x 372 to 492; seams at x 120 and x 372; the middle (252 px, 226.8 px of the run's 648) is the run's two ends, cross-faded from x 231 to x 261; no repeat. Cut: `cuts/K03_section.strip.gold_greatest_h__defeat_boss_ring_ipad.webp` (516 by 144 px from x 534, y 639 of `out/defeat/defeat_boss_ring_ipad.webp`, drawn 1:20 AM MT, Dec 2, md5 `a81341cc42d38f421723ee51ae4bd569`).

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

- least width, least height: 35.5 by 35.5 pt (36 by 36 px) at level_up / hand_pick_banish / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/level_up/hand_pick_banish_computer.json`, element `banish mark`, origin x 345, y 542.5 pt. Laid: scaled whole by 0.1392 to 34.9 by 35.5 px and centred in its box of 35.5 by 35.5 px (0.3 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_node.badge.badge_least_w+least_h__hand_pick_banish_computer.webp` (60 by 60 px from x 333, y 530 of `out/level_up/hand_pick_banish_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `41dafe9b0b44db692aebd2169659c57e`).
- greatest width, greatest height: 44 by 44 pt (88 by 88 px) at land_view / featured_event_others / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/land_view/featured_event_others_ipad.json`, element `seal 3 badge`, origin x 405, y 631 pt. Laid: scaled whole by 0.3451 to 86.6 by 88.0 px and centred in its box of 88 by 88 px (0.7 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_node.badge.badge_greatest_w+greatest_h__featured_event_others_ipad.webp` (112 by 112 px from x 798, y 1250 of `out/land_view/featured_event_others_ipad.webp`, drawn 1:21 AM MT, Dec 2, md5 `1c912c3d45f813fd0e9414f0c76327ab`).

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

- least width, least height: 7.5 by 41 pt (8 by 41 px) at land_view / lord_level_best_bar / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/land_view/lord_level_best_bar_computer.json`, element `phase notch at 0.33`, origin x 1450, y 657 pt. Laid: scaled whole by 0.0389 to 7.5 by 41.0 px and centred in its box of 7.5 by 41 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_bar.boss.notch.notch_least_w+least_h__lord_level_best_bar_computer.webp` (32 by 65 px from x 1438, y 645 of `out/land_view/lord_level_best_bar_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `698449ea2dbb1ab4414525071453e424`).
- greatest width, greatest height: 4 by 22 pt (12 by 66 px) at defeat / defeat_lord_ring / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/defeat/defeat_lord_ring_upright_phone.json`, element `phase notch at 0.33`, origin x 143, y 314.5 pt. Laid: scaled whole by 0.0625 to 12.0 by 65.9 px and centred in its box of 12 by 66 px (0.0 px in from the left, 0.1 from the top); no seam, no repeat. Cut: `cuts/K03_bar.boss.notch.notch_greatest_w+greatest_h__defeat_lord_ring_upright_phone.webp` (36 by 91 px from x 417, y 931 of `out/defeat/defeat_lord_ring_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `f8ead7b460ac1dd5dd02a059fb563fac`).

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
| computer | 100% | 55.5 by 27.5 (56 by 28) | 111 by 55 (111 by 55) | 55.5 by 27.5 (56 by 28) | 111 by 55 (111 by 55) | 101, 206 |
| computer | 125% | 55.5 by 27.5 (56 by 28) | 126.5 by 62.5 (126 by 62) | 55.5 by 27.5 (56 by 28) | 126.5 by 62.5 (126 by 62) | 102, 208 |
| computer | 150% | 55.5 by 27.5 (56 by 28) | 141.5 by 70 (142 by 70) | 55.5 by 27.5 (56 by 28) | 141.5 by 70 (142 by 70) | 103, 210 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 55.5 by 27.5 pt (56 by 28 px) at boss_bar / bar_dread / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_computer.json`, element `clock flourish left`, origin x 820.5, y 65 pt. Laid: scaled whole by 0.2775 to 55.5 by 27.5 px and centred in its box of 55.5 by 27.5 px (-0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K03_timer.flourish.flourish_least_w+least_h__bar_dread_computer.webp` (80 by 52 px from x 808, y 53 of `out/boss_bar/bar_dread_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `d74aba9c15c4b0b8e671af1e0b2362d2`).
- greatest width, greatest height: 58.5 by 29 pt (176 by 87 px) at teach_captions / teach_ride / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/teach_captions/teach_ride_upright_phone.json`, element `lesson run.teach.ride trail`, origin x 276, y 265 pt. Laid: scaled whole by 0.8775 to 175.5 by 86.9 px and centred in its box of 175.5 by 87 px (0.0 px in from the left, 0.1 from the top); no seam, no repeat. Cut: `cuts/K03_timer.flourish.flourish_greatest_w+greatest_h__teach_ride_upright_phone_t150.webp` (200 by 111 px from x 816, y 783 of `out/teach_captions/teach_ride_upright_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `febd42a28db2d47788777a95c6dd457f`).

### K06

#### `card.frame.default.frame`, in the tool `card.frame.default` (by its `made` line)

- How drawn: kind frame; slice left 43, top 30, right 39, bottom 33 px; run 993 by 311 px; `slice_pt` 11; `effect` plate_shadow; `floor` floor.parchment; `floor_inset_pt` 3.3; `inner_shadow_pt` 9.9; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.default.frame.png`, 1075 by 374 px, md5 `023ab7edeb52556416273c7936f3508b`. Its `made` line: `kit piece card.frame.default/frame (redraw/card.frame.default.frame.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 148 by 147.5 (444 by 442) | 323 by 112 (969 by 336) | 323 by 80 (969 by 240) | 323 by 157.5 (969 by 472) | 20, 57 |
| upright phone | 125% | 148 by 176 (444 by 528) | 323 by 112 (969 by 336) | 323 by 78 (969 by 234) | 323 by 212.5 (969 by 638) | 21, 60 |
| upright phone | 150% | 148 by 186 (444 by 558) | 323 by 88 (969 by 264) | 323 by 64 (969 by 192) | 323 by 257.5 (969 by 772) | 22, 63 |
| sideways phone | 100% | 154 by 159.5 (462 by 478) | 566 by 100 (1698 by 300) | 566 by 72 (1698 by 216) | 154 by 159.5 (462 by 478) | 20, 57 |
| sideways phone | 125% | 154 by 188 (462 by 564) | 330 by 100 (990 by 300) | 330 by 72 (990 by 216) | 228 by 306.5 (684 by 920) | 21, 110 |
| sideways phone | 150% | 154 by 194 (462 by 582) | 320 by 100 (960 by 300) | 320 by 72 (960 by 216) | 238 by 340 (714 by 1020) | 22, 116 |
| iPad | 100% | 227 by 240.5 (454 by 481) | 481 by 185 (962 by 370) | 481 by 185 (962 by 370) | 316 by 285 (632 by 570) | 20, 57 |
| iPad | 125% | 227 by 246.5 (454 by 493) | 481 by 191 (962 by 382) | 481 by 191 (962 by 382) | 316 by 355 (632 by 710) | 21, 60 |
| iPad | 150% | 227 by 291 (454 by 582) | 481 by 152 (962 by 304) | 481 by 108 (962 by 216) | 481 by 401.5 (962 by 803) | 22, 116 |
| computer | 100% | 361 by 349.5 (361 by 350) | 695.5 by 234 (696 by 234) | 695.5 by 234 (696 by 234) | 457 by 421 (457 by 421) | 21, 58 |
| computer | 125% | 361 by 396.5 (361 by 396) | 872 by 243 (872 by 243) | 872 by 243 (872 by 243) | 574.5 by 500.5 (574 by 500) | 22, 61 |
| computer | 150% | 361 by 530 (361 by 530) | 902 by 252 (902 by 252) | 902 by 252 (902 by 252) | 594.5 by 651.5 (594 by 652) | 23, 64 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 361 by 349.5 pt (361 by 350 px) at kit_swatch / swatch / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/kit_swatch/swatch_computer.json`, element `card Greatsword`, origin x 1020, y 481 pt. Laid: raster 361 by 350 px; the picture scaled by 0.8529; band 26 pt (26 px); the whole frame at 2.326 of its own band; the element asks `slice_pt` 25.588; corners: left 37, right 33, top 26, bottom 28 px; seams at x 37 and x 328, y 26 and y 322; the top and bottom edges (291 px) are cut from the centre of the run, the picture's x 368.9 to 710.1; no fold, no repeat; the left and right edges (296 px) need 347.0 px of a run of 311 px: the run is mirrored and repeated, 2 lengths, folds at y 174.0; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_least_w__swatch_computer.webp` (385 by 374 px from x 1008, y 469 of `out/kit_swatch/swatch_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `75a7229e7854f1bc17ca6d3d2c0e6980`).
- greatest width: 566 by 100 pt (1698 by 300 px) at level_up / hand_fallback_only / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/level_up/hand_fallback_only_sideways_phone.json`, element `card Gold`, origin x 59, y 198 pt. Laid: raster 1698 by 300 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 1648, y 38 and y 258; the top and bottom edges (1593 px) need 1245.1 px of a run of 993 px: the run is mirrored and repeated, 2 lengths, folds at x 851.5; the left and right edges (220 px) are cut from the centre of the run, the picture's y 99.5 to 271.5; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_greatest_w__hand_fallback_only_sideways_phone.webp` (1722 by 324 px from x 165, y 582 of `out/level_up/hand_fallback_only_sideways_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `9437d7ecc49fe4a09dbac0ce33a8e85f`).
- least height: 323 by 64 pt (969 by 192 px) at level_up / hand_reroll_dim_with_items / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/level_up/hand_reroll_dim_with_items_upright_phone.json`, element `card Gold`, origin x 35, y 583.5 pt. Laid: raster 969 by 192 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 919, y 38 and y 150; the top and bottom edges (864 px) are cut from the centre of the run, the picture's x 201.8 to 877.2; no fold, no repeat; the left and right edges (112 px) are cut from the centre of the run, the picture's y 141.7 to 229.3; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_least_h__hand_reroll_dim_with_items_upright_phone_t150.webp` (993 by 217 px from x 93, y 1738 of `out/level_up/hand_reroll_dim_with_items_upright_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `27ceb75ee74d36d666d6575a6ff7aff4`).
- greatest height: 238 by 340 pt (714 by 1020 px) at level_up / hand_risen_heal / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/level_up/hand_risen_heal_sideways_phone.json`, element `card pane`, origin x 387, y 29 pt. Laid: raster 714 by 1020 px; the picture scaled by 1.2794; band 12.67 pt (38 px); the whole frame at 1.163 of its own band; the element asks `slice_pt` 12.794; corners: left 55, right 50, top 38, bottom 42 px; seams at x 55 and x 664, y 38 and y 978; the top and bottom edges (609 px) are cut from the centre of the run, the picture's x 301.5 to 777.5; no fold, no repeat; the left and right edges (940 px) need 734.7 px of a run of 311 px: the run is mirrored and repeated, 3 lengths, folds at y 309.1, 706.9; the middle of the picture is not drawn. Cut: `cuts/K06_card.frame.default.frame_greatest_h__hand_risen_heal_sideways_phone_t150.webp` (738 by 1044 px from x 1149, y 75 of `out/level_up/hand_risen_heal_sideways_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `db7abac67c37b6728e1f0ea851250b12`).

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
| computer | 100% | 532 by 450.5 (532 by 450) | 532 by 450.5 (532 by 450) | 532 by 450.5 (532 by 450) | 532 by 450.5 (532 by 450) | 13, 13 |
| computer | 125% | 445.5 by 712 (446 by 712) | 445.5 by 712 (446 by 712) | 445.5 by 712 (446 by 712) | 445.5 by 712 (446 by 712) | 13, 13 |
| computer | 150% | 475 by 705 (475 by 705) | 475 by 705 (475 by 705) | 475 by 705 (475 by 705) | 475 by 705 (475 by 705) | 13, 13 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 445.5 by 712 pt (446 by 712 px) at upgrades / first_defeat_buy / computer / 125%, `research/round7/lead/farm/r3/layouts/t125/upgrades/first_defeat_buy_computer.json`, element `selected purchase`, origin x 1047, y 292 pt. Laid: raster 446 by 712 px; the picture scaled by 0.2326; band 10 pt (10 px); corners: left 7, right 7, top 10, bottom 9 px; seams at x 7 and x 439, y 10 and y 703; the top and bottom edges (432 px) need 1857.6 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 146.0, 300.0; the left and right edges (693 px) need 2979.9 px of a run of 637 px: the run is mirrored and repeated, 5 lengths, folds at y 134.3, 282.4, 430.6, 578.7; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_least_w__first_defeat_buy_computer_t125.webp` (470 by 736 px from x 1035, y 280 of `out/upgrades/first_defeat_buy_computer_t125.webp`, drawn 1:32 AM MT, Dec 2, md5 `1204ce572f47303193efceb2eabf121f`); 5 later elements of the layout, not its own children, lie over its box.
- greatest width: 323 by 300.5 pt (969 by 902 px) at upgrades / first_defeat_buy / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/upgrades/first_defeat_buy_upright_phone.json`, element `selected purchase`, origin x 35, y 498.5 pt. Laid: raster 969 by 902 px; the picture scaled by 0.6977; band 10 pt (30 px); corners: left 21, right 20, top 30, bottom 28 px; seams at x 21 and x 949, y 30 and y 874; the top and bottom edges (928 px) need 1330.1 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 254.1, 715.9; the left and right edges (844 px) need 1209.7 px of a run of 637 px: the run is mirrored and repeated, 2 lengths, folds at y 452.0; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_greatest_w__first_defeat_buy_upright_phone.webp` (993 by 926 px from x 93, y 1483 of `out/upgrades/first_defeat_buy_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `f096247f0da525fe93f30ef6d438ad51`); 35 later elements of the layout, not its own children, lie over its box.
- least height: 532 by 450.5 pt (532 by 450 px) at upgrades / first_defeat_buy / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/upgrades/first_defeat_buy_computer.json`, element `selected purchase`, origin x 997.5, y 281 pt. Laid: raster 532 by 450 px; the picture scaled by 0.2326; band 10 pt (10 px); corners: left 7, right 7, top 10, bottom 9 px; seams at x 7 and x 525, y 10 and y 441; the top and bottom edges (518 px) need 2227.4 px of a run of 662 px: the run is mirrored and repeated, 4 lengths, folds at x 112.0, 266.0, 420.0; the left and right edges (431 px) need 1853.3 px of a run of 637 px: the run is mirrored and repeated, 3 lengths, folds at y 151.4, 299.6; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_least_h__first_defeat_buy_computer.webp` (557 by 475 px from x 985, y 269 of `out/upgrades/first_defeat_buy_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `fadbb57adea230b52c7b8cf760e981a6`); 4 later elements of the layout, not its own children, lie over its box.
- greatest height: 323 by 403 pt (969 by 1209 px) at upgrades / first_defeat_buy / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/upgrades/first_defeat_buy_upright_phone.json`, element `selected purchase`, origin x 35, y 396 pt. Laid: raster 969 by 1209 px; the picture scaled by 0.6977; band 10 pt (30 px); corners: left 21, right 20, top 30, bottom 28 px; seams at x 21 and x 949, y 30 and y 1181; the top and bottom edges (928 px) need 1330.1 px of a run of 662 px: the run is mirrored and repeated, 3 lengths, folds at x 254.1, 715.9; the left and right edges (1151 px) need 1649.8 px of a run of 637 px: the run is mirrored and repeated, 3 lengths, folds at y 383.3, 827.7; the middle of the picture is not drawn. Cut: `cuts/K06_panel.parchment.frame.frame_greatest_h__first_defeat_buy_upright_phone_t150.webp` (993 by 1233 px from x 93, y 1176 of `out/upgrades/first_defeat_buy_upright_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `d53155cbb195ee825db5546cfb55f146`); 40 later elements of the layout, not its own children, lie over its box.

### K07

#### `card.frame.dark.frame`, in the tool `card.frame.dark` (by its `made` line)

- How drawn: kind frame; slice left 30, top 30, right 31, bottom 30 px; run 1099 by 387 px; `slice_pt` 5.04; `floor` floor.iron; `floor_inset_pt` 2.5; `inner_shadow_pt` 4.5; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.dark.frame.png`, 1160 by 447 px, md5 `706700e5cd56f432475285d5ac4dd8a1`. Its `made` line: `kit piece card.frame.dark/frame (redraw/card.frame.dark.frame.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 166 by 117 (498 by 351) | 361 by 315.5 (1083 by 946) | 345 by 41.5 (1035 by 124) | 361 by 315.5 (1083 by 946) | 65, 139 |
| upright phone | 125% | 170 by 140.5 (510 by 422) | 361 by 194 (1083 by 582) | 333 by 76 (999 by 228) | 361 by 445.5 (1083 by 1336) | 66, 141 |
| upright phone | 150% | 175 by 146 (525 by 438) | 361 by 182 (1083 by 546) | 333 by 86 (999 by 258) | 361 by 441 (1083 by 1323) | 66, 141 |
| sideways phone | 100% | 138 by 118 (414 by 354) | 710 by 107.5 (2130 by 322) | 305 by 41.5 (915 by 124) | 502.5 by 300 (1508 by 900) | 64, 137 |
| sideways phone | 125% | 140 by 150.5 (420 by 452) | 710 by 107.5 (2130 by 322) | 299 by 46 (897 by 138) | 502.5 by 357 (1508 by 1071) | 64, 124 |
| sideways phone | 150% | 140 by 157 (420 by 471) | 710 by 107.5 (2130 by 322) | 290 by 51 (870 by 153) | 502.5 by 357 (1508 by 1071) | 64, 124 |
| iPad | 100% | 169.5 by 390 (339 by 780) | 534 by 579 (1068 by 1158) | 391.5 by 56 (783 by 112) | 534 by 579 (1068 by 1158) | 64, 141 |
| iPad | 125% | 188.5 by 396 (377 by 792) | 534 by 62 (1068 by 124) | 534 by 62 (1068 by 124) | 534 by 579 (1068 by 1158) | 64, 141 |
| iPad | 150% | 298.5 by 390.5 (597 by 781) | 534 by 579 (1068 by 1158) | 518 by 116 (1036 by 232) | 534 by 579 (1068 by 1158) | 64, 141 |
| computer | 100% | 280 by 276.5 (280 by 276) | 1002 by 798.5 (1002 by 798) | 751.5 by 78.5 (752 by 78) | 1002 by 798.5 (1002 by 798) | 65, 142 |
| computer | 125% | 318.5 by 291 (318 by 291) | 1002 by 87.5 (1002 by 88) | 978 by 87.5 (978 by 88) | 1002 by 791 (1002 by 791) | 65, 142 |
| computer | 150% | 319 by 306 (319 by 306) | 1002 by 96.5 (1002 by 96) | 978 by 96.5 (978 by 96) | 1002 by 783 (1002 by 783) | 65, 142 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 280 by 276.5 pt (280 by 276 px) at chest / chest_peak_five / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/chest/chest_peak_five_computer.json`, element `Gilded Spurs card`, origin x 1111, y 430.5 pt. Laid: raster 280 by 276 px; the picture scaled by 0.1680; band 5 pt (5 px); corners: left 5, right 5, top 5, bottom 5 px; seams at x 5 and x 275, y 5 and y 271; the top and bottom edges (270 px) need 1607.1 px of a run of 1099 px: the run is mirrored and repeated, 2 lengths, folds at x 140.0; the left and right edges (266 px) need 1583.3 px of a run of 387 px: the run is mirrored and repeated, 5 lengths, folds at y 40.5, 105.5, 170.5, 235.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_least_w__chest_peak_five_computer.webp` (304 by 301 px from x 1099, y 418 of `out/chest/chest_peak_five_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `4063e08813863cab6b9dbe377e539584`); the element is turned, the cut is its unturned box.
- greatest width: 710 by 107.5 pt (2130 by 322 px) at packs / focus_first_card / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/packs/focus_first_card_sideways_phone.json`, element `card pack a`, origin x 66, y 79 pt. Laid: raster 2130 by 322 px; the picture scaled by 0.5040; band 5 pt (15 px); corners: left 15, right 16, top 15, bottom 15 px; seams at x 15 and x 2114, y 15 and y 307; the top and bottom edges (2099 px) need 4164.7 px of a run of 1099 px: the run is mirrored and repeated, 4 lengths, folds at x 510.6, 1064.5, 1618.4; the left and right edges (292 px) need 579.4 px of a run of 387 px: the run is mirrored and repeated, 2 lengths, folds at y 161.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_greatest_w__focus_first_card_sideways_phone.webp` (2154 by 347 px from x 186, y 225 of `out/packs/focus_first_card_sideways_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `476ea2a0c998e7e5062bbc085b94b241`); it lies under the dim layer `sample band a` and what is laid over that.
- least height: 751.5 by 78.5 pt (752 by 78 px) at outfitter / focus_tab_grid / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/outfitter/focus_tab_grid_computer.json`, element `card nameplate`, origin x 62, y 747 pt. Laid: raster 752 by 78 px; the picture scaled by 0.1680; band 5 pt (5 px); corners: left 5, right 5, top 5, bottom 5 px; seams at x 5 and x 747, y 5 and y 73; the top and bottom edges (742 px) need 4416.7 px of a run of 1099 px: the run is mirrored and repeated, 5 lengths, folds at x 99.1, 283.7, 468.3, 652.9; the left and right edges (68 px) need 404.8 px of a run of 387 px: the run is mirrored and repeated, 2 lengths, folds at y 39.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_least_h__focus_tab_grid_computer.webp` (776 by 103 px from x 50, y 735 of `out/outfitter/focus_tab_grid_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `bc54805dc16b5c59b7f29ea04c7f22d5`).
- greatest height: 361 by 445.5 pt (1083 by 1336 px) at chest / chest_war_chest / upright phone / 125%, `research/round7/lead/farm/r3/layouts/t125/chest/chest_war_chest_upright_phone.json`, element `the rewards`, origin x 16, y 211.5 pt. Laid: raster 1083 by 1336 px; the picture scaled by 0.5040; band 5 pt (15 px); corners: left 15, right 16, top 15, bottom 15 px; seams at x 15 and x 1067, y 15 and y 1321; the top and bottom edges (1052 px) need 2087.3 px of a run of 1099 px: the run is mirrored and repeated, 2 lengths, folds at x 541.0; the left and right edges (1306 px) need 2591.3 px of a run of 387 px: the run is mirrored and repeated, 7 lengths, folds at y 180.4, 375.4, 570.5, 765.5, 960.6, 1155.6; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.dark.frame_greatest_h__chest_war_chest_upright_phone_t125.webp` (1107 by 1361 px from x 36, y 622 of `out/chest/chest_war_chest_upright_phone_t125.webp`, drawn 1:32 AM MT, Dec 2, md5 `03dba2e151e1f5dfce1e7e5cb7cd6f54`); 19 later elements of the layout, not its own children, lie over its box.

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

- least width: 583 by 599.5 pt (583 by 600 px) at evolve_fuse_choice / choice_many_scrolling / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/evolve_fuse_choice/choice_many_scrolling_computer.json`, element `card Aegis of the Last Keep`, origin x 1262.5, y 320.5 pt. Laid: raster 583 by 600 px; the picture scaled by 0.2368; band 9 pt (9 px); corners: left 9, right 9, top 9, bottom 9 px; seams at x 9 and x 574, y 9 and y 591; the top and bottom edges (565 px) need 2385.6 px of a run of 1113 px: the run is mirrored and repeated, 3 lengths, folds at x 159.7, 423.3; the left and right edges (582 px) need 2457.3 px of a run of 456 px: the run is mirrored and repeated, 6 lengths, folds at y 84.0, 192.0, 300.0, 408.0, 516.0; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_least_w__choice_many_scrolling_computer.webp` (608 by 624 px from x 1250, y 308 of `out/evolve_fuse_choice/choice_many_scrolling_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `0ede5cde214438cc269fc7f6bf6d1f68`).
- greatest width: 566 by 171.5 pt (1698 by 514 px) at evolve_fuse_choice / choice_closes_lines / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/evolve_fuse_choice/choice_closes_lines_sideways_phone.json`, element `card Aegis of the Last Keep`, origin x 59, y 14 pt. Laid: raster 1698 by 514 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1670, y 27 and y 488; the top and bottom edges (1642 px) need 2311.0 px of a run of 1113 px: the run is mirrored and repeated, 3 lengths, folds at x 453.6, 1244.4; the left and right edges (461 px) need 648.8 px of a run of 456 px: the run is mirrored and repeated, 2 lengths, folds at y 257.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_greatest_w__choice_closes_lines_sideways_phone.webp` (1722 by 539 px from x 165, y 30 of `out/evolve_fuse_choice/choice_closes_lines_sideways_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `8300424932ed84eac67301fd96e06603`).
- least height: 361 by 72 pt (1083 by 216 px) at evolve_fuse_choice / choice_many_scrolling / upright phone / 125%, `research/round7/lead/farm/r3/layouts/t125/evolve_fuse_choice/choice_many_scrolling_upright_phone.json`, element `card Aegis of the Last Keep`, origin x 16, y 584 pt. Laid: raster 1083 by 216 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1055, y 27 and y 190; the top and bottom edges (1027 px) need 1445.4 px of a run of 1113 px: the run is mirrored and repeated, 2 lengths, folds at x 541.5; the left and right edges (163 px) are cut from the centre of the run, the picture's y 151.3 to 380.7; no fold, no repeat; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_least_h__choice_many_scrolling_upright_phone_t125.webp` (1107 by 240 px from x 36, y 1740 of `out/evolve_fuse_choice/choice_many_scrolling_upright_phone_t125.webp`, drawn 1:29 AM MT, Dec 2, md5 `f52daad126b615528a745a7474884e40`).
- greatest height: 361 by 487.5 pt (1083 by 1462 px) at evolve_fuse_choice / choice_one_fusion / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/evolve_fuse_choice/choice_one_fusion_upright_phone.json`, element `card Unbroken Charge`, origin x 16, y 221 pt. Laid: raster 1083 by 1462 px; the picture scaled by 0.7105; band 9 pt (27 px); corners: left 28, right 28, top 27, bottom 26 px; seams at x 28 and x 1055, y 27 and y 1436; the top and bottom edges (1027 px) need 1445.4 px of a run of 1113 px: the run is mirrored and repeated, 2 lengths, folds at x 541.5; the left and right edges (1409 px) need 1983.0 px of a run of 456 px: the run is mirrored and repeated, 5 lengths, folds at y 245.5, 569.5, 893.5, 1217.5; the middle of the picture is not drawn. Cut: `cuts/K07_card.frame.gold.frame_greatest_h__choice_one_fusion_upright_phone_t150.webp` (1107 by 1487 px from x 36, y 651 of `out/evolve_fuse_choice/choice_one_fusion_upright_phone_t150.webp`, drawn 1:39 AM MT, Dec 2, md5 `a261073356a1438fb6fdd7e149645eac`).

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

- least width: 151 by 16 pt (453 by 48 px) at boss_bar / bar_runner_paused / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_paused_upright_phone.json`, element `gate clock (paused)`, origin x 226, y 180 pt. Laid: raster 453 by 48 px; the picture scaled by 1.0909 (its height to the height of the draw); caps x 0 to 65 and x 388 to 453; seams at x 65 and x 388; the middle (323 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 65 and x 388, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_least_w__bar_runner_paused_upright_phone.webp` (477 by 72 px from x 666, y 528 of `out/boss_bar/bar_runner_paused_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `d51978382804c86b1d1d5f2be92a4a6b`); 2 later elements of the layout, not its own children, lie over its box.
- greatest width: 274 by 22 pt (822 by 66 px) at boss_bar / bar_runner_escaping / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_sideways_phone.json`, element `gate clock strip (run out)`, origin x 300, y 98.5 pt. Laid: raster 822 by 66 px; the picture scaled by 1.5000 (its height to the height of the draw); caps x 0 to 90 and x 732 to 822; seams at x 90 and x 732; the middle (642 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 90 and x 732, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_greatest_w__bar_runner_escaping_sideways_phone.webp` (846 by 91 px from x 888, y 283 of `out/boss_bar/bar_runner_escaping_sideways_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `76f4680a5409fbab417ea891ab025b6c`).
- least height: 578 by 38 pt (578 by 38 px) at boss_bar / bar_runner_longest_running / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_longest_running_computer.json`, element `gate clock`, origin x 694.5, y 264.5 pt. Laid: raster 578 by 38 px; the picture scaled by 0.8636 (its height to the height of the draw); caps x 0 to 52 and x 526 to 578; seams at x 52 and x 526; the middle (474 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 52 and x 526, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_least_h__bar_runner_longest_running_computer.webp` (603 by 63 px from x 682, y 252 of `out/boss_bar/bar_runner_longest_running_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `7f4d7f665f45a4578456d9aa70290e1c`).
- greatest height: 360 by 40 pt (720 by 80 px) at boss_bar / bar_runner_escaping / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_runner_escaping_ipad.json`, element `gate clock strip (run out)`, origin x 352, y 162 pt. Laid: raster 720 by 80 px; the picture scaled by 1.8182 (its height to the height of the draw); caps x 0 to 109 and x 611 to 720; seams at x 109 and x 611; the middle (502 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `fill.goldleaf` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 109 and x 611, are laid joins, hard, with no fade. Cut: `cuts/K17_bar.escape.track.track_greatest_h__bar_runner_escaping_ipad.webp` (744 by 104 px from x 692, y 312 of `out/boss_bar/bar_runner_escaping_ipad.webp`, drawn 1:21 AM MT, Dec 2, md5 `47918f0154f2dd16ca01979ef7618d2f`).

#### `plate.row.row`, in the tool `plate.row.row` (by its `made` line)

- How drawn: kind frame; slice left 507, top 64, right 99, bottom 61 px; run 546 by 69 px; `slice_pt` 21.33; `middle` own; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/plate.row.row.png`, 1152 by 194 px, md5 `6454d7d2ea1be55daa514ef1de1017d0`. Its `made` line: `kit piece plate.row/row (redraw/plate.row.row.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `plate.row.row` (MEASURED over 3841 layouts at a Text size).

#### `plate.row.row`, in the tool `plate.row` (the part's own id, made from another piece)

- The id `plate.row` bears the kit part's name and is made from another piece: its `made` line reads `kit piece plate.row/normal_t3 (redraw/plate.row.normal_t3.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind frame; slice left 111, top 101, right 111, bottom 101 px; run 1818 by 276 px; `slice_pt` 11; `band_pt` 1.44; `middle` own; status in `parts.json`: fault.
- Kit picture: `references/kit/parts/redraw/plate.row.normal_t3.webp`, 2040 by 478 px, md5 `efbc387ddf4cd70cab44dcb3c8ba33ae`. Its `made` line: `kit piece plate.row/normal_t3 (redraw/plate.row.normal_t3.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 151.5 by 54.5 (454 by 164) | 361 by 72 (1083 by 216) | 323 by 35.5 (969 by 106) | 311 by 190 (933 by 570) | 91, 503 |
| upright phone | 125% | 297 by 88 (891 by 264) | 361 by 82 (1083 by 246) | 323 by 40 (969 by 120) | 311 by 190.5 (933 by 572) | 92, 514 |
| upright phone | 150% | 297 by 103 (891 by 309) | 361 by 121 (1083 by 363) | 323 by 45 (969 by 135) | 311 by 301.5 (933 by 904) | 93, 518 |
| sideways phone | 100% | 178 by 54.5 (534 by 164) | 680 by 55 (2040 by 165) | 676 by 35.5 (2028 by 106) | 216 by 124.5 (648 by 374) | 78, 374 |
| sideways phone | 125% | 178 by 64 (534 by 192) | 696 by 64 (2088 by 192) | 676 by 40 (2028 by 120) | 308 by 147.5 (924 by 442) | 78, 374 |
| sideways phone | 150% | 277 by 121 (831 by 363) | 696 by 45 (2088 by 135) | 676 by 45 (2028 by 135) | 277 by 222 (831 by 666) | 79, 378 |
| iPad | 100% | 286 by 62 (572 by 124) | 924 by 62 (1848 by 124) | 286 by 42.5 (572 by 85) | 453 by 190.5 (906 by 381) | 80, 375 |
| iPad | 125% | 286 by 76 (572 by 152) | 936 by 48.5 (1872 by 97) | 730 by 48.5 (1460 by 97) | 453 by 245.5 (906 by 491) | 80, 375 |
| iPad | 150% | 286 by 88 (572 by 176) | 936 by 54.5 (1872 by 109) | 646 by 54 (1292 by 108) | 453 by 313.5 (906 by 627) | 80, 375 |
| computer | 100% | 292 by 94 (292 by 94) | 1701.5 by 72.5 (1702 by 72) | 521 by 52 (521 by 52) | 438 by 247 (438 by 247) | 81, 339 |
| computer | 125% | 575 by 117 (575 by 117) | 1733 by 81.5 (1733 by 82) | 999.5 by 69 (1000 by 69) | 862 by 309.5 (862 by 310) | 81, 376 |
| computer | 150% | 472.5 by 148 (472 by 148) | 1768 by 90.5 (1768 by 90) | 999.5 by 67 (1000 by 67) | 638.5 by 406 (638 by 406) | 81, 376 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 292 by 94 pt (292 by 94 px) at codex_bestiary / elite_entry / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/codex_bestiary/elite_entry_computer.json`, element `attack Heavy Cleave`, origin x 1528, y 1223 pt. Laid: raster 292 by 94 px; the picture scaled by 0.1089; band 11 pt (11 px); corners: left 12, right 12, top 11, bottom 11 px; seams at x 12 and x 280, y 11 and y 83; the top and bottom edges (268 px) need 2460.7 px of a run of 1818 px: the run is mirrored and repeated, 2 lengths, folds at x 146.0; the left and right edges (72 px) need 661.1 px of a run of 276 px: the run is mirrored and repeated, 3 lengths, folds at y 32.0, 62.0; the middle is the picture's own, resampled whole between its rails. Cut: none, the element lies outside the picture.
- greatest width: 696 by 64 pt (2088 by 192 px) at victory / victory_lord_unlocks / sideways phone / 125%, `research/round7/lead/farm/r3/layouts/t125/victory/victory_lord_unlocks_sideways_phone.json`, element `things won`, origin x 78, y 130 pt. Laid: raster 2088 by 192 px; the picture scaled by 0.3267; band 11 pt (33 px); corners: left 36, right 36, top 33, bottom 33 px; seams at x 36 and x 2052, y 33 and y 159; the top and bottom edges (2016 px) need 6170.2 px of a run of 1818 px: the run is mirrored and repeated, 4 lengths, folds at x 450.0, 1044.0, 1638.0; the left and right edges (126 px) need 385.6 px of a run of 276 px: the run is mirrored and repeated, 2 lengths, folds at y 96.0; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K17_plate.row.row_greatest_w__victory_lord_unlocks_sideways_phone_t125.webp` (2112 by 216 px from x 222, y 378 of `out/victory/victory_lord_unlocks_sideways_phone_t125.webp`, drawn 1:29 AM MT, Dec 2, md5 `e21539006d08635a65ef71391a142f07`).
- least height: 521 by 52 pt (521 by 52 px) at upgrades / single_selected / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/upgrades/single_selected_computer.json`, element `row REVIVE`, origin x 1003, y 815 pt. Laid: raster 521 by 52 px; the picture scaled by 0.1089; band 11 pt (11 px); corners: left 12, right 12, top 11, bottom 11 px; seams at x 12 and x 509, y 11 and y 41; the top and bottom edges (497 px) need 4563.4 px of a run of 1818 px: the run is mirrored and repeated, 3 lengths, folds at x 161.5, 359.5; the left and right edges (30 px) are cut from the centre of the run, the picture's y 101.3 to 376.7; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K17_plate.row.row_least_h__single_selected_computer.webp` (545 by 76 px from x 991, y 803 of `out/upgrades/single_selected_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `f53cad87ef922e46504bb8782e0d4940`).
- greatest height: 311 by 301.5 pt (933 by 904 px) at codex_achievements / list_save_a / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_achievements/list_save_a_upright_phone.json`, element `row Keeper of the Bestiary`, origin x 35, y 2327.5 pt. Laid: raster 933 by 904 px; the picture scaled by 0.3267; band 11 pt (33 px); corners: left 36, right 36, top 33, bottom 33 px; seams at x 36 and x 897, y 33 and y 871; the top and bottom edges (861 px) need 2635.2 px of a run of 1818 px: the run is mirrored and repeated, 2 lengths, folds at x 466.5; the left and right edges (838 px) need 2564.8 px of a run of 276 px: the run is mirrored and repeated, 10 lengths, folds at y 91.3, 181.5, 271.6, 361.8, 452.0, 542.2, 632.4, 722.5, 812.7; the middle is the picture's own, resampled whole between its rails. Cut: none, the element lies outside the picture.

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

- least width, greatest height: 199 by 36 pt (597 by 108 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `boss health bar`, origin x 178, y 175.5 pt. Laid: raster 597 by 108 px; the picture scaled by 0.7105 (its height to the height of the draw); caps x 0 to 120 and x 476 to 597; seams at x 120 and x 476; the middle (356 px, 501 px of the picture) is laid by `unit_run()` (`unit` 256 px): 2 whole studs on each rail, the middle of each at x 208.8, 387.2; the pieces of rail are joined by fades of 16 px of the picture, from x 120.0 to x 131.4; x 292.0 to x 303.3; x 464.6 to x 476.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.7106. Cut: `cuts/K17_bar.boss.dread.band_least_w+greatest_h__bar_dread_upright_phone.webp` (621 by 133 px from x 522, y 514 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`).
- greatest width: 296 by 36 pt (888 by 108 px) at boss_bar / bar_dread / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_sideways_phone.json`, element `boss health bar`, origin x 278, y 78.5 pt. Laid: raster 888 by 108 px; the picture scaled by 0.7105 (its height to the height of the draw); caps x 0 to 120 and x 767 to 888; seams at x 120 and x 767; the middle (647 px, 911 px of the picture) is laid by `unit_run()` (`unit` 256 px): 4 whole studs on each rail, the middle of each at x 201.0, 362.9, 524.1, 686.0; the pieces of rail are joined by fades of 16 px of the picture, from x 120.0 to x 131.4; x 276.2 to x 287.6; x 438.2 to x 449.5; x 599.4 to x 610.8; x 755.6 to x 767.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.7102. Cut: `cuts/K17_bar.boss.dread.band_greatest_w__bar_dread_sideways_phone.webp` (912 by 133 px from x 822, y 223 of `out/boss_bar/bar_dread_sideways_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `138793aeb5afa3aedba187d4ee99c5b8`).
- least height: 625 by 85 pt (625 by 85 px) at boss_bar / bar_dread / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_computer.json`, element `boss health bar`, origin x 647.5, y 169.5 pt. Laid: raster 625 by 85 px; the picture scaled by 0.5592 (its height to the height of the draw); caps x 0 to 95 and x 530 to 625; seams at x 95 and x 530; the middle (435 px, 778 px of the picture) is laid by `unit_run()` (`unit` 256 px): 3 whole studs on each rail, the middle of each at x 167.7, 312.5, 457.3; the pieces of rail are joined by fades of 16 px of the picture, from x 95.0 to x 103.9; x 235.3 to x 244.3; x 380.7 to x 389.7; x 521.1 to x 530.0; nothing mirrored, no fold; the middle is laid at the picture's own px and then scaled as one piece by 0.5591. Cut: `cuts/K17_bar.boss.dread.band_least_h__bar_dread_computer.webp` (650 by 110 px from x 635, y 157 of `out/boss_bar/bar_dread_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `d74aba9c15c4b0b8e671af1e0b2362d2`).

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

- least width, least height: 10 by 49 pt (10 by 49 px) at boss_bar / bar_twin / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_twin_computer.json`, element `Twin pin (two diamonds on the bar's rims)`, origin x 955, y 164 pt. Laid: scaled whole by 0.4537 to 10.0 by 49.0 px and centred in its box of 10 by 49 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K17_bar.boss.twin.divider_least_w+least_h__bar_twin_computer.webp` (34 by 73 px from x 943, y 152 of `out/boss_bar/bar_twin_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `400890e6ff4801c221ce66da5fbd0d0f`); 1 later element of the layout, not its own children, lie over its box.
- greatest width, greatest height: 5 by 24 pt (15 by 72 px) at boss_bar / bar_twin / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_twin_upright_phone.json`, element `Twin pin (two diamonds on the bar's rims)`, origin x 275, y 152 pt. Laid: scaled whole by 0.6667 to 14.7 by 72.0 px and centred in its box of 15 by 72 px (0.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K17_bar.boss.twin.divider_greatest_w+greatest_h__bar_twin_upright_phone.webp` (39 by 96 px from x 813, y 444 of `out/boss_bar/bar_twin_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `75553ecb59415724ad2167184f138641`); 1 later element of the layout, not its own children, lie over its box.

#### `key.wide.cap`, in the tool `key.wide` (by its `made` line)

- How drawn: kind plate; caps 66 and 66 px; run 792 px; `clear_from` 21, 20; status in `parts.json`: passed.
- Kit picture: `references/kit/parts/key.wide.cap.webp`, 924 by 211 px, md5 `050d8c90fec6bac7a8f70ae7a1be8215`. Its `made` line: `kit piece key.wide/cap (key.wide.cap.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 38.5 by 24 (116 by 72) | 48 by 24 (144 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| upright phone | 125% | 38.5 by 24 (116 by 72) | 56 by 24 (168 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| upright phone | 150% | 42 by 26 (126 by 78) | 64 by 26 (192 by 78) | 42 by 26 (126 by 78) | 42 by 26 (126 by 78) | 10, 19 |
| sideways phone | 100% | 38.5 by 24 (116 by 72) | 48 by 24 (144 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| sideways phone | 125% | 38.5 by 24 (116 by 72) | 56 by 24 (168 by 72) | 38.5 by 24 (116 by 72) | 38.5 by 24 (116 by 72) | 9, 17 |
| sideways phone | 150% | 42 by 26 (126 by 78) | 64 by 26 (192 by 78) | 42 by 26 (126 by 78) | 42 by 26 (126 by 78) | 7, 13 |
| iPad | 100% | 45 by 28 (90 by 56) | 106 by 29 (212 by 58) | 45 by 28 (90 by 56) | 46.5 by 29 (93 by 58) | 18, 43 |
| iPad | 125% | 45 by 28 (90 by 56) | 129 by 31 (258 by 62) | 45 by 28 (90 by 56) | 51 by 31 (102 by 62) | 18, 43 |
| iPad | 150% | 53 by 33 (106 by 66) | 151 by 36.5 (302 by 73) | 53 by 33 (106 by 66) | 58.5 by 36.5 (117 by 73) | 18, 43 |
| computer | 100% | 57 by 35.5 (57 by 36) | 152 by 43 (152 by 43) | 91 by 35.5 (91 by 36) | 69 by 43 (69 by 43) | 123, 171 |
| computer | 125% | 69 by 43 (69 by 43) | 184 by 43 (184 by 43) | 108 by 43 (108 by 43) | 108 by 43 (108 by 43) | 124, 172 |
| computer | 150% | 82 by 51 (82 by 51) | 217 by 51 (217 by 51) | 125 by 51 (125 by 51) | 125 by 51 (125 by 51) | 124, 172 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 57 by 35.5 pt (57 by 36 px) at loadout / focus_ride_out / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/loadout/focus_ride_out_computer.json`, element `turn cap LT`, origin x 57.5, y 802.5 pt. Laid: raster 57 by 36 px; the picture scaled by 0.1706 (its height to the height of the draw); caps x 0 to 11 and x 46 to 57; seams at x 11 and x 46; the middle (35 px, 205.1 px of the run's 792) is the run's two ends, cross-faded from x 24 to x 33; no repeat. Cut: `cuts/K17_key.wide.cap_least_w__focus_ride_out_computer.webp` (82 by 60 px from x 45, y 790 of `out/loadout/focus_ride_out_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `944d7095e2689bc195835ffb66c418a8`).
- greatest width: 151 by 36.5 pt (302 by 73 px) at remap_keys / key_caps / iPad / 150%, `research/round7/lead/farm/r3/layouts/t150/remap_keys/key_caps_ipad.json`, element `Next Tab slot 2 cap PageDown`, origin x 771.5, y 376 pt. Laid: raster 302 by 73 px; the picture scaled by 0.3460 (its height to the height of the draw); caps x 0 to 23 and x 279 to 302; seams at x 23 and x 279; the middle (256 px, 739.9 px of the run's 792) is the run's two ends, cross-faded from x 142 to x 160; no repeat. Cut: `cuts/K17_key.wide.cap_greatest_w__key_caps_ipad_t150.webp` (326 by 97 px from x 1531, y 740 of `out/remap_keys/key_caps_ipad_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `ee9fd096937286ce14ed2c98e4ba3214`).
- least height: 91 by 35.5 pt (91 by 36 px) at campaign_ending / ending / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/campaign_ending/ending_computer.json`, element `cap Enter`, origin x 59, y 991 pt. Laid: raster 91 by 36 px; the picture scaled by 0.1706 (its height to the height of the draw); caps x 0 to 11 and x 80 to 91; seams at x 11 and x 80; the middle (69 px, 404.4 px of the run's 792) is the run's two ends, cross-faded from x 41 to x 50; no repeat. Cut: `cuts/K17_key.wide.cap_least_h__ending_computer.webp` (115 by 60 px from x 47, y 979 of `out/campaign_ending/ending_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `7e18166c240df90e3de5c825432fb71c`).
- greatest height: 42 by 26 pt (126 by 78 px) at loadout / focus_ride_out / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/loadout/focus_ride_out_upright_phone.json`, element `turn cap LT`, origin x 21, y 285.5 pt. Laid: raster 126 by 78 px; the picture scaled by 0.3697 (its height to the height of the draw); caps x 0 to 24 and x 102 to 126; seams at x 24 and x 102; the middle (78 px, 211.0 px of the run's 792) is the run's two ends, cross-faded from x 53 to x 73; no repeat. Cut: `cuts/K17_key.wide.cap_greatest_h__focus_ride_out_upright_phone_t150.webp` (150 by 103 px from x 51, y 844 of `out/loadout/focus_ride_out_upright_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `b5cda6dd18ed802a95d21a8706b5a513`).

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
| sideways phone | 125% | 383 by 175 (1149 by 525) | 734 by 151.5 (2202 by 454) | 734 by 151.5 (2202 by 454) | 383 by 185.5 (1149 by 556) | 5, 5 |
| sideways phone | 150% | 383 by 179 (1149 by 537) | 734 by 165 (2202 by 495) | 734 by 137.5 (2202 by 412) | 383 by 197.5 (1149 by 592) | 5, 5 |
| iPad | 100% | 370 by 370 (740 by 740) | 715 by 338.5 (1430 by 677) | 715 by 338.5 (1430 by 677) | 370 by 391.5 (740 by 783) | 5, 5 |
| iPad | 125% | 370 by 402 (740 by 804) | 976 by 311 (1952 by 622) | 976 by 311 (1952 by 622) | 370 by 402 (740 by 804) | 5, 5 |
| iPad | 150% | 370 by 413 (740 by 826) | 887.5 by 347 (1775 by 694) | 887.5 by 347 (1775 by 694) | 370 by 445.5 (740 by 891) | 5, 5 |
| computer | 100% | 600 by 514.5 (600 by 514) | 891 by 474 (891 by 474) | 891 by 474 (891 by 474) | 600 by 545.5 (600 by 546) | 5, 5 |
| computer | 125% | 600 by 561 (600 by 561) | 1082.5 by 525.5 (1082 by 526) | 1082.5 by 525.5 (1082 by 526) | 600 by 561 (600 by 561) | 5, 5 |
| computer | 150% | 600 by 577 (600 by 577) | 1657 by 510.5 (1657 by 510) | 1657 by 510.5 (1657 by 510) | 600 by 577 (600 by 577) | 5, 5 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 600 by 514.5 pt (600 by 514 px) at evolution / evolution_m3 / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_m3_computer.json`, element `card new card`, origin x 660, y 438 pt. Laid: raster 600 by 514 px; the picture scaled by 0.1930; band 53 pt (53 px); corners: left 53, right 53, top 53, bottom 53 px; seams at x 53 and x 547, y 53 and y 461; the top and bottom edges (494 px) need 2559.1 px of a run of 1500 px: the run is mirrored and repeated, 2 lengths, folds at x 300.0; the left and right edges (408 px) need 2113.5 px of a run of 56 px: the run is mirrored and repeated, 38 lengths, folds at y 62.4, 73.2, 84.0, 94.8, 105.7, 116.5, 127.3, 138.1, 148.9, 159.7, 170.5, 181.3, 192.1, 202.9, 213.8, 224.6, 235.4, 246.2, 257.0, 267.8, 278.6, 289.4, 300.2, 311.1, 321.9, 332.7, 343.5, 354.3, 365.1, 375.9, 386.7, 397.5, 408.3, 419.2, 430.0, 440.8, 451.6; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_least_w__evolution_m3_computer.webp` (624 by 539 px from x 648, y 426 of `out/evolution/evolution_m3_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `23f5ace62f410f955071b4c1fd27cbe8`); the element is turned, the cut is its unturned box; 3 later elements of the layout, not its own children, lie over its box.
- greatest width: 734 by 154.5 pt (2202 by 464 px) at evolution / evolution_frame_loop / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_frame_loop_sideways_phone.json`, element `card resting card`, origin x 59, y 147 pt. Laid: raster 2202 by 464 px; the picture scaled by 0.5791; band 52.67 pt (158 px); corners: left 158, right 158, top 158, bottom 158 px; seams at x 158 and x 2044, y 158 and y 306; the top and bottom edges (1886 px) need 3256.7 px of a run of 1500 px: the run is mirrored and repeated, 3 lengths, folds at x 666.7, 1535.3; the left and right edges (148 px) need 255.6 px of a run of 56 px: the run is mirrored and repeated, 5 lengths, folds at y 183.4, 215.8, 248.2, 280.6; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_greatest_w__evolution_frame_loop_sideways_phone.webp` (2226 by 488 px from x 165, y 429 of `out/evolution/evolution_frame_loop_sideways_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `7584c113284639b04c79815f467e17c0`); 6 later elements of the layout, not its own children, lie over its box.
- least height: 734 by 137.5 pt (2202 by 412 px) at fusion / fusion_m4 / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/fusion/fusion_m4_sideways_phone.json`, element `card resting card`, origin x 59, y 156 pt. Laid: raster 2202 by 412 px; the picture scaled by 0.5791; band 52.67 pt (158 px); corners: left 158, right 158, top 158, bottom 158 px; seams at x 158 and x 2044, y 158 and y 254; the top and bottom edges (1886 px) need 3256.7 px of a run of 1500 px: the run is mirrored and repeated, 3 lengths, folds at x 666.7, 1535.3; the left and right edges (96 px) need 165.8 px of a run of 56 px: the run is mirrored and repeated, 3 lengths, folds at y 189.8, 222.2; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_least_h__fusion_m4_sideways_phone_t150.webp` (2226 by 437 px from x 165, y 456 of `out/fusion/fusion_m4_sideways_phone_t150.webp`, drawn 1:39 AM MT, Dec 2, md5 `10cd30d045961eb9a59d2de8c26b7e1f`); 3 later elements of the layout, not its own children, lie over its box.
- greatest height: 311 by 425 pt (933 by 1275 px) at evolution / evolution_frame_loop / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_frame_loop_upright_phone.json`, element `card resting card`, origin x 41, y 309 pt. Laid: raster 933 by 1275 px; the picture scaled by 0.5791; band 52.67 pt (158 px); corners: left 158, right 158, top 158, bottom 158 px; seams at x 158 and x 775, y 158 and y 1117; the top and bottom edges (617 px) are cut from the centre of the run, the picture's x 490.3 to 1555.7; no fold, no repeat; the left and right edges (959 px) need 1656.0 px of a run of 56 px: the run is mirrored and repeated, 30 lengths, folds at y 183.5, 215.9, 248.3, 280.8, 313.2, 345.6, 378.1, 410.5, 442.9, 475.3, 507.8, 540.2, 572.6, 605.1, 637.5, 669.9, 702.4, 734.8, 767.2, 799.7, 832.1, 864.5, 896.9, 929.4, 961.8, 994.2, 1026.7, 1059.1, 1091.5; the middle of the picture is not drawn. Cut: `cuts/K20_card.frame.evolved.frame_greatest_h__evolution_frame_loop_upright_phone.webp` (957 by 1299 px from x 111, y 915 of `out/evolution/evolution_frame_loop_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `028ebdcbe45b8244ef8b4132287ec4bd`); 6 later elements of the layout, not its own children, lie over its box.

#### `card.frame.evolved.frame`, in the tool `card.frame.evolved.frame.t6` (by a name alike, not by a `made` line)

- No `made` line names `card.frame.evolved.frame`; the id `card.frame.evolved.frame.t6` is alike in name and its `made` line reads `kit piece card.frame.evolved/frame_t6 (redraw/card.frame.evolved.frame_t6.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: fault.
- Kit picture: `references/kit/parts/redraw/card.frame.evolved.frame_t6.webp`, 2044 by 601 px, md5 `ce0169957d946fbd436a5fc2059d0af6`. Its `made` line: `kit piece card.frame.evolved/frame_t6 (redraw/card.frame.evolved.frame_t6.webp), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.evolved.frame.t6` (MEASURED over 3841 layouts at a Text size).

#### `seal.seal`, in the tool `seal` (by its `made` line)

- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/seal.seal.png`, 240 by 240 px, md5 `f968db2a7b5c1e5a18c2868b48451b6b`. Its `made` line: `kit piece seal/seal (redraw/seal.seal.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 298, 437 |
| upright phone | 125% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 302, 444 |
| upright phone | 150% | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 20 by 20 (60 by 60) | 57 by 57 (171 by 171) | 303, 434 |
| sideways phone | 100% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 281, 366 |
| sideways phone | 125% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 266, 337 |
| sideways phone | 150% | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 21 by 21 (63 by 63) | 43 by 43 (129 by 129) | 267, 338 |
| iPad | 100% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 299, 436 |
| iPad | 125% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 304, 447 |
| iPad | 150% | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 28 by 28 (56 by 56) | 80 by 80 (160 by 160) | 302, 441 |
| computer | 100% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 300, 440 |
| computer | 125% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 302, 443 |
| computer | 150% | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 39 by 39 (39 by 39) | 112 by 112 (112 by 112) | 309, 445 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 39 by 39 pt (39 by 39 px) at evolution / evolution_m1 / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/evolution/evolution_m1_computer.json`, element `part seal 1`, origin x 561.5, y 457.5 pt. Laid: scaled whole by 0.1625 to 39.0 by 39.0 px and centred in its box of 39 by 39 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K20_seal.seal_least_w+least_h__evolution_m1_computer.webp` (64 by 64 px from x 549, y 445 of `out/evolution/evolution_m1_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `fecb7b1b7401f632db921eb51acfa860`); the element is turned, the cut is its unturned box.
- greatest width, greatest height: 57 by 57 pt (171 by 171 px) at abandon_confirm / abandon_and_ride / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/abandon_confirm/abandon_and_ride_upright_phone.json`, element `prompt head crest seal`, origin x 168, y 322 pt. Laid: scaled whole by 0.7125 to 171.0 by 171.0 px and centred in its box of 171 by 171 px (0.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K20_seal.seal_greatest_w+greatest_h__abandon_and_ride_upright_phone.webp` (195 by 195 px from x 492, y 954 of `out/abandon_confirm/abandon_and_ride_upright_phone.webp`, drawn 1:20 AM MT, Dec 2, md5 `5ee19684535dafb9db2fd8dab68731f0`).

### K21

#### `card.frame.cosmetic.frame_1`, in the tool `card.frame.cosmetic.1` (by its `made` line)

- How drawn: kind frame; slice left 25, top 25, right 23, bottom 24 px; run 155 by 153 px; `slice_pt` 9; `band` 18; `floor` floor.parchment; `floor_inset_pt` 3.6; `inner_shadow_pt` 8.1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.cosmetic.frame_1.png`, 203 by 202 px, md5 `6abbf7f44562bffb4193808e9b0f4c70`. Its `made` line: `kit piece card.frame.cosmetic/frame_1 (redraw/card.frame.cosmetic.frame_1.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.cosmetic.1` (MEASURED over 3841 layouts at a Text size).

#### `card.frame.cosmetic.frame_2`, in the tool `card.frame.cosmetic.2` (by its `made` line)

- How drawn: kind frame; slice left 26, top 27, right 26, bottom 27 px; run 152 by 148 px; `slice_pt` 9; `band` 18; `floor` floor.parchment; `floor_inset_pt` 3.6; `inner_shadow_pt` 8.1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/card.frame.cosmetic.frame_2.png`, 204 by 202 px, md5 `2b5f103ab3385d10a37a9bd078876d3e`. Its `made` line: `kit piece card.frame.cosmetic/frame_2 (redraw/card.frame.cosmetic.frame_2.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- No layout read draws `card.frame.cosmetic.2` (MEASURED over 3841 layouts at a Text size).

### K29

#### `bar.groove.track.track`, in the tool `bar.groove.track` (by its `made` line)

- How drawn: kind plate; caps 30 and 30 px; run 455 px; well 10, 6, 10, 7; `clear_from` 11, 11; `grain_from` floor.iron; `way` 3; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.groove.track.track.png`, 515 by 30 px, md5 `df21098aff400fb3ad9f407019fc5883`. Its `made` line: `kit piece bar.groove.track/track (redraw/bar.groove.track.track.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 117 by 12 (351 by 36) | 4, 36 |
| upright phone | 125% | 201 by 12 (603 by 36) | 201 by 12 (603 by 36) | 201 by 12 (603 by 36) | 201 by 12 (603 by 36) | 4, 36 |
| upright phone | 150% | 188 by 12 (564 by 36) | 188 by 12 (564 by 36) | 188 by 12 (564 by 36) | 188 by 12 (564 by 36) | 4, 36 |
| sideways phone | 100% | 132 by 12 (396 by 36) | 182 by 12 (546 by 36) | 132 by 12 (396 by 36) | 132 by 12 (396 by 36) | 4, 40 |
| sideways phone | 125% | 132 by 12 (396 by 36) | 170 by 12 (510 by 36) | 132 by 12 (396 by 36) | 132 by 12 (396 by 36) | 4, 40 |
| sideways phone | 150% | 240 by 12 (720 by 36) | 300 by 12 (900 by 36) | 240 by 12 (720 by 36) | 240 by 12 (720 by 36) | 4, 40 |
| iPad | 100% | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 319 by 30.5 (638 by 61) | 3, 27 |
| iPad | 125% | 318 by 36.5 (636 by 73) | 318 by 36.5 (636 by 73) | 318 by 36.5 (636 by 73) | 318 by 36.5 (636 by 73) | 3, 27 |
| iPad | 150% | 303 by 14 (606 by 28) | 303 by 14 (606 by 28) | 303 by 14 (606 by 28) | 303 by 14 (606 by 28) | 3, 27 |
| computer | 100% | 408 by 46.5 (408 by 46) | 408 by 46.5 (408 by 46) | 408 by 46.5 (408 by 46) | 408 by 46.5 (408 by 46) | 3, 27 |
| computer | 125% | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 450 by 55.5 (450 by 56) | 3, 27 |
| computer | 150% | 631 by 64.5 (631 by 64) | 631 by 64.5 (631 by 64) | 631 by 64.5 (631 by 64) | 631 by 64.5 (631 by 64) | 3, 27 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 117 by 12 pt (351 by 36 px) at codex_achievements / list_save_a / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/codex_achievements/list_save_a_upright_phone.json`, element `All Six Ablaze bar`, origin x 119, y 1333 pt. Laid: raster 351 by 36 px; the picture scaled by 1.2000 (its height to the height of the draw); caps x 0 to 36 and x 315 to 351; seams at x 36 and x 315; the middle (279 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 36 and x 315, are laid joins, hard, with no fade. Cut: none, the element lies outside the picture.
- greatest width: 300 by 12 pt (900 by 36 px) at codex_achievements / one_done / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_achievements/one_done_sideways_phone.json`, element `chosen bar`, origin x 474, y 308 pt. Laid: raster 900 by 36 px; the picture scaled by 1.2000 (its height to the height of the draw); caps x 0 to 36 and x 864 to 900; seams at x 36 and x 864; the middle (828 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 36 and x 864, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_greatest_w__one_done_sideways_phone_t150.webp` (924 by 60 px from x 1410, y 912 of `out/codex_achievements/one_done_sideways_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `c0259cc8d782eae42fa1b592d66f4cb9`).
- least height: 303 by 14 pt (606 by 28 px) at codex_achievements / list_save_a / iPad / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_achievements/list_save_a_ipad.json`, element `All Six Ablaze bar`, origin x 647, y 670 pt. Laid: raster 606 by 28 px; the picture scaled by 0.9333 (its height to the height of the draw); caps x 0 to 28 and x 578 to 606; seams at x 28 and x 578; the middle (550 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 28 and x 578, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_least_h__list_save_a_ipad_t150.webp` (630 by 52 px from x 1282, y 1328 of `out/codex_achievements/list_save_a_ipad_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `9b57eea57b3363b67636ddf98d3bfe4f`).
- greatest height: 318 by 36.5 pt (636 by 73 px) at codex_achievements / list_save_a / iPad / 125%, `research/round7/lead/farm/r3/layouts/t125/codex_achievements/list_save_a_ipad.json`, element `All Six Ablaze bar`, origin x 632, y 559.5 pt. Laid: raster 636 by 73 px; the picture scaled by 2.4333 (its height to the height of the draw); caps x 0 to 73 and x 563 to 636; seams at x 73 and x 563; the middle (490 px) is a generated run (`way` 3): each row the median colour of that row of the painted run, with the grain of `floor.iron` multiplied in at 0.35; inside it: none laid (no join, no fold, no repeat); its two meetings with the caps, at x 73 and x 563, are laid joins, hard, with no fade. Cut: `cuts/K29_bar.groove.track.track_greatest_h__list_save_a_ipad_t125.webp` (660 by 97 px from x 1252, y 1107 of `out/codex_achievements/list_save_a_ipad_t125.webp`, drawn 1:29 AM MT, Dec 2, md5 `069f76c4665f92e83a71a9331a98ec96`).

#### `plate.pointed.plate`, in the tool `plate.pointed` (by its `made` line)

- How drawn: kind plate; caps 100 and 100 px; run 591 px; `clear_from` 37, 38; `face_from` floor.iron; status in `parts.json`: passed.
- Kit picture: `references/kit/parts/plate.pointed.plate.webp`, 791 by 205 px, md5 `4338a2ab4567c98cf94f51169da4ec70`. Its `made` line: `kit piece plate.pointed/plate (plate.pointed.plate.webp), loaded by load_kit.py on Nov 30, 2026, 11:34 PM MT`.
- No layout read draws `plate.pointed` (MEASURED over 3841 layouts at a Text size).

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

- least width: 254 by 135 pt (254 by 135 px) at world_map / fully_open / computer / 150%, `research/round7/lead/farm/r3/layouts/t150/world_map/fully_open_computer.json`, element `plaque LA6`, origin x 1061, y 537.5 pt. Laid: raster 254 by 135 px; the picture scaled by 0.5938; band 21 pt (21 px); the whole frame at 2.375 of its own band; the element asks `slice_pt` 21.375; corners: left 21, right 21, top 21, bottom 21 px; seams at x 21 and x 233, y 21 and y 114; the top and bottom edges (212 px) are cut from the centre of the run, the picture's x 785.0 to 1142.0; no fold, no repeat; the left and right edges (93 px) are cut from the centre of the run, the picture's y 262.2 to 418.8; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_least_w__fully_open_computer_t150.webp` (278 by 160 px from x 1049, y 525 of `out/world_map/fully_open_computer_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `315160aebde6f6a73bccd0c0c901990f`); 1 later element of the layout, not its own children, lie over its box.
- greatest width: 354 by 45 pt (1062 by 135 px) at world_map / fully_open / sideways phone / 150%, `research/round7/lead/farm/r3/layouts/t150/world_map/fully_open_sideways_phone.json`, element `picked halo of plaque LA8`, origin x 214.5, y 78.5 pt. Laid: raster 1062 by 135 px; the picture scaled by 0.7500; band 9 pt (27 px); the element asks `slice_pt` 9; corners: left 27, right 27, top 27, bottom 27 px; seams at x 27 and x 1035, y 27 and y 108; the top and bottom edges (1008 px) are cut from the centre of the run, the picture's x 291.5 to 1635.5; no fold, no repeat; the left and right edges (81 px) are cut from the centre of the run, the picture's y 286.5 to 394.5; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_greatest_w__fully_open_sideways_phone_t150.webp` (1087 by 160 px from x 631, y 223 of `out/world_map/fully_open_sideways_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `c3b5c5b2cd4f4365cd373cec065b41ae`); 4 later elements of the layout, not its own children, lie over its box.
- least height: 366 by 73 pt (366 by 73 px) at world_map / focus_land / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/world_map/focus_land_computer.json`, element `plaque LA1`, origin x 93, y 207 pt. Laid: raster 366 by 73 px; the picture scaled by 0.5938; band 21 pt (21 px); the whole frame at 2.375 of its own band; the element asks `slice_pt` 21.375; corners: left 21, right 21, top 21, bottom 21 px; seams at x 21 and x 345, y 21 and y 52; the top and bottom edges (324 px) are cut from the centre of the run, the picture's x 690.7 to 1236.3; no fold, no repeat; the left and right edges (31 px) are cut from the centre of the run, the picture's y 314.4 to 366.6; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_least_h__focus_land_computer.webp` (390 by 97 px from x 81, y 195 of `out/world_map/focus_land_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `6764535c1bd672c5cb912b87788d957a`); 1 later element of the layout, not its own children, lie over its box.
- greatest height: 259 by 152 pt (518 by 304 px) at world_map / focus_land / iPad / 150%, `research/round7/lead/farm/r3/layouts/t150/world_map/focus_land_ipad.json`, element `picked halo of plaque LA5`, origin x 722.5, y 248.5 pt. Laid: raster 518 by 304 px; the picture scaled by 0.6250; band 11 pt (22 px); the whole frame at 1.250 of its own band; the element asks `slice_pt` 11.25; corners: left 22, right 22, top 22, bottom 22 px; seams at x 22 and x 496, y 22 and y 282; the top and bottom edges (474 px) are cut from the centre of the run, the picture's x 584.3 to 1342.7; no fold, no repeat; the left and right edges (260 px) are cut from the centre of the run, the picture's y 132.5 to 548.5; no fold, no repeat; the middle is the picture's own, resampled whole between its rails. Cut: `cuts/K29_plaque.land.plaque_greatest_h__focus_land_ipad_t150.webp` (542 by 328 px from x 1433, y 485 of `out/world_map/focus_land_ipad_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `645ae2d919e3574f60b9e873d910fbcb`); 8 later elements of the layout, not its own children, lie over its box.

#### `bar.health.track.track`, in the tool `bar.health.track` (by its `made` line)

- How drawn: kind plate; caps 83 and 83 px; run 777 px; well 26, 18, 27, 19; `clear_from` 36, 56; `way` 1; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/bar.health.track.track.png`, 943 by 130 px, md5 `eda79e14165029b3c4731a4f40a95b60`. Its `made` line: `kit piece bar.health.track/track (redraw/bar.health.track.track.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 112, 112 |
| upright phone | 125% | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 91 by 21 (273 by 63) | 113, 113 |
| upright phone | 150% | 91 by 21 (273 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 105, 105 |
| sideways phone | 100% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 108, 108 |
| sideways phone | 125% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 101, 101 |
| sideways phone | 150% | 108 by 21 (324 by 63) | 125.5 by 21 (376 by 63) | 108 by 21 (324 by 63) | 108 by 21 (324 by 63) | 103, 103 |
| iPad | 100% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 109, 109 |
| iPad | 125% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 110, 110 |
| iPad | 150% | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 200 by 36 (400 by 72) | 111, 111 |
| computer | 100% | 303 by 52 (303 by 52) | 582 by 52 (582 by 52) | 582 by 52 (582 by 52) | 582 by 52 (582 by 52) | 111, 111 |
| computer | 125% | 303 by 52 (303 by 52) | 552 by 52 (552 by 52) | 552 by 52 (552 by 52) | 552 by 52 (552 by 52) | 112, 112 |
| computer | 150% | 303 by 52 (303 by 52) | 517 by 52 (517 by 52) | 517 by 52 (517 by 52) | 517 by 52 (517 by 52) | 113, 113 |

The least and the greatest over all cells, by px, with their cuts:

- least width: 91 by 21 pt (273 by 63 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `health bar`, origin x 91, y 82 pt. Laid: raster 273 by 63 px; the picture scaled by 0.4846 (its height to the height of the draw); caps x 0 to 40 and x 233 to 273; seams at x 40 and x 233; the middle (193 px, 398.3 px of the run's 777) is the run's two ends, cross-faded from x 129 to x 145; no repeat. Cut: `cuts/K29_bar.health.track.track_least_w__bar_dread_upright_phone.webp` (297 by 87 px from x 261, y 234 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`); 1 later element of the layout, not its own children, lie over its box.
- greatest width, least height: 582 by 52 pt (582 by 52 px) at kit_swatch / swatch / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/kit_swatch/swatch_computer.json`, element `health bar`, origin x 1318, y 75 pt. Laid: raster 582 by 52 px; the picture scaled by 0.4000 (its height to the height of the draw); caps x 0 to 33 and x 549 to 582; seams at x 33 and x 549; the middle (516 px) is the run and its mirror image (`way` 1), folded at x 291. Cut: `cuts/K29_bar.health.track.track_greatest_w+least_h__swatch_computer.webp` (606 by 76 px from x 1306, y 63 of `out/kit_swatch/swatch_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `75a7229e7854f1bc17ca6d3d2c0e6980`).
- greatest height: 200 by 36 pt (400 by 72 px) at boss_bar / bar_dread / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_ipad.json`, element `health bar`, origin x 124, y 53 pt. Laid: raster 400 by 72 px; the picture scaled by 0.5538 (its height to the height of the draw); caps x 0 to 46 and x 354 to 400; seams at x 46 and x 354; the middle (308 px, 556.1 px of the run's 777) is the run's two ends, cross-faded from x 191 to x 209; no repeat. Cut: `cuts/K29_bar.health.track.track_greatest_h__bar_dread_ipad.webp` (424 by 96 px from x 236, y 94 of `out/boss_bar/bar_dread_ipad.webp`, drawn 1:21 AM MT, Dec 2, md5 `76b8d97de5df759fad96ff746d2d398d`); 1 later element of the layout, not its own children, lie over its box.

### K30

#### `badge.iron`, in the tool `badge.iron` (by its `made` line)

- How drawn: kind plate; caps 50 and 50 px; run 483 px; `clear_from` 32, 31; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/badge.iron.png`, 583 by 72 px, md5 `b07c5a87962304075446b56c930acf12`. Its `made` line: `kit piece badge/iron (redraw/badge.iron.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 18, 18 |
| upright phone | 125% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 18, 18 |
| upright phone | 150% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 18, 18 |
| sideways phone | 100% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 25, 25 |
| sideways phone | 125% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 25, 25 |
| sideways phone | 150% | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 31 by 20 (93 by 60) | 25, 25 |
| iPad | 100% | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 16, 16 |
| iPad | 125% | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 16, 16 |
| iPad | 150% | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 37 by 24 (74 by 48) | 16, 16 |
| computer | 100% | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 16, 16 |
| computer | 125% | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 16, 16 |
| computer | 150% | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 56 by 36 (56 by 36) | 16, 16 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 56 by 36 pt (56 by 36 px) at loadout / focus_ride_out / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/loadout/focus_ride_out_computer.json`, element `worn tick badge`, origin x 925.5, y 384.5 pt. Laid: raster 56 by 36 px; the picture scaled by 0.5000 (its height to the height of the draw); caps x 0 to 25 and x 31 to 56; seams at x 25 and x 31; the middle (6 px, 12.0 px of the run's 483) is the run's two ends, cross-faded from x 27 to x 30; no repeat. Cut: `cuts/K30_badge.iron_least_w+least_h__focus_ride_out_computer.webp` (81 by 61 px from x 913, y 372 of `out/loadout/focus_ride_out_computer.webp`, drawn 1:21 AM MT, Dec 2, md5 `944d7095e2689bc195835ffb66c418a8`).
- greatest width, greatest height: 31 by 20 pt (93 by 60 px) at loadout / focus_ride_out / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/loadout/focus_ride_out_upright_phone.json`, element `worn tick badge`, origin x 51.5, y 428 pt. Laid: raster 93 by 60 px; the picture scaled by 0.8333 (its height to the height of the draw); caps x 0 to 42 and x 51 to 93; seams at x 42 and x 51; the middle (9 px, 10.8 px of the run's 483) is the run's two ends, cross-faded from x 45 to x 49; no repeat. Cut: `cuts/K30_badge.iron_greatest_w+greatest_h__focus_ride_out_upright_phone.webp` (118 by 84 px from x 142, y 1272 of `out/loadout/focus_ride_out_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `ad70f80b3c47b8734e4fbb86b582de73`).

#### `badge.gold`, in the tool `badge.gold` (by its `made` line)

- How drawn: kind plate; caps 44 and 86 px; run 522 px; `clear_from` 29, 29; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/badge.gold.png`, 652 by 72 px, md5 `9e434c7e15b47f1bd4c7bbfcdcf8c5d8`. Its `made` line: `kit piece badge/gold (redraw/badge.gold.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 61 by 20 (183 by 60) | 158 by 20 (474 by 60) | 61 by 20 (183 by 60) | 61 by 20 (183 by 60) | 8, 12 |
| upright phone | 125% | 74 by 25 (222 by 75) | 195 by 25 (585 by 75) | 74 by 25 (222 by 75) | 74 by 25 (222 by 75) | 8, 12 |
| upright phone | 150% | 87 by 30 (261 by 90) | 232 by 30 (696 by 90) | 87 by 30 (261 by 90) | 87 by 30 (261 by 90) | 8, 12 |
| sideways phone | 100% | 61 by 20 (183 by 60) | 158 by 20 (474 by 60) | 61 by 20 (183 by 60) | 61 by 20 (183 by 60) | 8, 12 |
| sideways phone | 125% | 74 by 25 (222 by 75) | 195 by 25 (585 by 75) | 74 by 25 (222 by 75) | 74 by 25 (222 by 75) | 8, 12 |
| sideways phone | 150% | 87 by 30 (261 by 90) | 232 by 30 (696 by 90) | 87 by 30 (261 by 90) | 87 by 30 (261 by 90) | 8, 12 |
| iPad | 100% | 76 by 24 (152 by 48) | 205 by 24 (410 by 48) | 76 by 24 (152 by 48) | 76 by 24 (152 by 48) | 9, 13 |
| iPad | 125% | 93 by 30 (186 by 60) | 255 by 30 (510 by 60) | 93 by 30 (186 by 60) | 93 by 30 (186 by 60) | 9, 13 |
| iPad | 150% | 108 by 36 (216 by 72) | 303 by 36 (606 by 72) | 108 by 36 (216 by 72) | 108 by 36 (216 by 72) | 9, 16 |
| computer | 100% | 117 by 36 (117 by 36) | 328 by 36 (328 by 36) | 117 by 36 (117 by 36) | 117 by 36 (117 by 36) | 9, 13 |
| computer | 125% | 144 by 45 (144 by 45) | 408 by 45 (408 by 45) | 144 by 45 (144 by 45) | 144 by 45 (144 by 45) | 9, 13 |
| computer | 150% | 171 by 54 (171 by 54) | 486 by 54 (486 by 54) | 171 by 54 (171 by 54) | 171 by 54 (171 by 54) | 9, 13 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 117 by 36 pt (117 by 36 px) at codex_achievements / one_done / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/codex_achievements/one_done_computer.json`, element `Unscathed done`, origin x 1495, y 343 pt. Laid: raster 117 by 36 px; the picture scaled by 0.5000 (its height to the height of the draw); caps x 0 to 22 and x 74 to 117; seams at x 22 and x 74; the middle (52 px, 104.0 px of the run's 522) is the run's two ends, cross-faded from x 44 to x 53; no repeat. Cut: `cuts/K30_badge.gold_least_w+least_h__one_done_computer.webp` (141 by 60 px from x 1483, y 331 of `out/codex_achievements/one_done_computer.webp`, drawn 1:20 AM MT, Dec 2, md5 `83975b1275e7ea9cf10292640ea5dfb3`).
- greatest width: 232 by 30 pt (696 by 90 px) at fusion / fusion_m4 / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/fusion/fusion_m4_upright_phone.json`, element `slot freed`, origin x 80.5, y 654 pt. Laid: raster 696 by 90 px; the picture scaled by 1.2500 (its height to the height of the draw); caps x 0 to 55 and x 588 to 696; seams at x 55 and x 588; the middle (533 px, 426.4 px of the run's 522) is the run's two ends, cross-faded from x 311 to x 333; no repeat. Cut: `cuts/K30_badge.gold_greatest_w__fusion_m4_upright_phone_t150.webp` (721 by 114 px from x 229, y 1950 of `out/fusion/fusion_m4_upright_phone_t150.webp`, drawn 1:39 AM MT, Dec 2, md5 `5a88ba1d320ca550fe281accc48e1847`).
- greatest height: 87 by 30 pt (261 by 90 px) at codex_achievements / one_done / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_achievements/one_done_upright_phone.json`, element `Unscathed done`, origin x 47, y 699 pt. Laid: raster 261 by 90 px; the picture scaled by 1.2500 (its height to the height of the draw); caps x 0 to 55 and x 153 to 261; seams at x 55 and x 153; the middle (98 px, 78.4 px of the run's 522) is the run's two ends, cross-faded from x 93 to x 115; no repeat. Cut: `cuts/K30_badge.gold_greatest_h__one_done_upright_phone_t150.webp` (285 by 114 px from x 129, y 2085 of `out/codex_achievements/one_done_upright_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `083dd287429096969d2a9abb03797b16`).

#### `pips.diamond_filled`, in the tool `pips.diamond.filled` (by a name alike, not by a `made` line)

- No `made` line names `pips.diamond_filled`; the id `pips.diamond.filled` is alike in name and its `made` line reads `kit piece pips.diamond/filled (redraw/pips.diamond.filled.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/pips.diamond.filled.png`, 60 by 63 px, md5 `8884dcfa8ca22bd020913e8cbce55529`. Its `made` line: `kit piece pips.diamond/filled (redraw/pips.diamond.filled.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 5.5 by 5.5 (16 by 16) | 14 by 14 (42 by 42) | 5.5 by 5.5 (16 by 16) | 14 by 14 (42 by 42) | 265, 1839 |
| upright phone | 125% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 269, 1687 |
| upright phone | 150% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 267, 1565 |
| sideways phone | 100% | 5.5 by 5.5 (16 by 16) | 14.5 by 14.5 (44 by 44) | 5.5 by 5.5 (16 by 16) | 14.5 by 14.5 (44 by 44) | 205, 1695 |
| sideways phone | 125% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 185, 1520 |
| sideways phone | 150% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 180, 1313 |
| iPad | 100% | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 254, 1941 |
| iPad | 125% | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 5.5 by 5.5 (11 by 11) | 21 by 21 (42 by 42) | 237, 1619 |
| iPad | 150% | 10 by 10 (20 by 20) | 21 by 21 (42 by 42) | 10 by 10 (20 by 20) | 21 by 21 (42 by 42) | 236, 1681 |
| computer | 100% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 257, 1895 |
| computer | 125% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 250, 1902 |
| computer | 150% | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 7.5 by 7.5 (8 by 8) | 30 by 30 (30 by 30) | 249, 1637 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 7.5 by 7.5 pt (8 by 8 px) at buy_confirm / look / computer / 100%, `research/round7/lead/farm/r3/layouts/t100/buy_confirm/look_computer.json`, element `Crown of Swords rule diamond`, origin x 298, y 1595.5 pt. Laid: scaled whole by 0.1190 to 7.1 by 7.5 px and centred in its box of 7.5 by 7.5 px (0.2 px in from the left, 0.0 from the top); no seam, no repeat. Cut: none, the element lies outside the picture.
- greatest width, greatest height: 14.5 by 14.5 pt (44 by 44 px) at resume_panel / boss_note / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/resume_panel/boss_note_sideways_phone.json`, element `relics tile 1 rank pip 1`, origin x 308.5, y 219 pt. Laid: scaled whole by 0.6905 to 41.4 by 43.5 px and centred in its box of 43.5 by 43.5 px (1.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_filled_greatest_w+greatest_h__boss_note_sideways_phone.webp` (68 by 68 px from x 913, y 645 of `out/resume_panel/boss_note_sideways_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `3a94bde9bd4f7571eff89680797cc3b0`); 1 later element of the layout, not its own children, lie over its box.

#### `pips.diamond_empty`, in the tool `pips.diamond.empty` (by a name alike, not by a `made` line)

- No `made` line names `pips.diamond_empty`; the id `pips.diamond.empty` is alike in name and its `made` line reads `kit piece pips.diamond/empty (redraw/pips.diamond.empty.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.
- How drawn: kind piece (scaled whole and centred in its box, so a size below is the box; the piece itself is in the column `case: laid`); status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/pips.diamond.empty.png`, 60 by 63 px, md5 `625e605527ec9a70a109b2e2a2cfda27`. Its `made` line: `kit piece pips.diamond/empty (redraw/pips.diamond.empty.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 101, 1353 |
| upright phone | 125% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 102, 1366 |
| upright phone | 150% | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 6 by 6 (18 by 18) | 14 by 14 (42 by 42) | 101, 1204 |
| sideways phone | 100% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 107, 1399 |
| sideways phone | 125% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 107, 1383 |
| sideways phone | 150% | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 7 by 7 (21 by 21) | 14.5 by 14.5 (44 by 44) | 101, 972 |
| iPad | 100% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 119, 1494 |
| iPad | 125% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 114, 1144 |
| iPad | 150% | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 11 by 11 (22 by 22) | 21 by 21 (42 by 42) | 114, 1168 |
| computer | 100% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 120, 1488 |
| computer | 125% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 121, 1501 |
| computer | 150% | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 18 by 18 (18 by 18) | 30 by 30 (30 by 30) | 115, 1130 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 6 by 6 pt (18 by 18 px) at boss_bar / bar_dread / upright phone / 100%, `research/round7/lead/farm/r3/layouts/t100/boss_bar/bar_dread_upright_phone.json`, element `weapon slot 1 rank pip 5`, origin x 33, y 134 pt. Laid: scaled whole by 0.2857 to 17.1 by 18.0 px and centred in its box of 18 by 18 px (0.4 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_empty_least_w+least_h__bar_dread_upright_phone.webp` (42 by 42 px from x 87, y 390 of `out/boss_bar/bar_dread_upright_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `ab4f7b989f3c3f11daa2fbe720eefa93`).
- greatest width, greatest height: 14.5 by 14.5 pt (44 by 44 px) at resume_panel / boss_note / sideways phone / 100%, `research/round7/lead/farm/r3/layouts/t100/resume_panel/boss_note_sideways_phone.json`, element `relics tile 1 rank pip 5`, origin x 350, y 219 pt. Laid: scaled whole by 0.6905 to 41.4 by 43.5 px and centred in its box of 43.5 by 43.5 px (1.0 px in from the left, 0.0 from the top); no seam, no repeat. Cut: `cuts/K30_pips.diamond_empty_greatest_w+greatest_h__boss_note_sideways_phone.webp` (68 by 68 px from x 1038, y 645 of `out/resume_panel/boss_note_sideways_phone.webp`, drawn 1:21 AM MT, Dec 2, md5 `3a94bde9bd4f7571eff89680797cc3b0`).

#### `pill.dark.pill`, in the tool `pill.dark` (by its `made` line)

- Added to the pieces of K30 on the order of Project Planner (his mail of 11:07 PM MT, Dec 1, 2026), for the fifth question of the cutter's check KBA-REDRAW-55; the first record does not hold it.
- How drawn: kind plate; caps 40 and 41 px; run 221 px; `clear_from` 36, 37; status in `parts.json`: not judged.
- Kit picture: `references/kit/parts/redraw/pill.dark.pill.png`, 302 by 90 px, md5 `2c4d45d1eecee9c91b620edaee481346`. Its `made` line: `kit piece pill.dark/pill (redraw/pill.dark.pill.png), loaded by load_kit.py on Dec 1, 2026, 7:14 PM MT`.

| shape | Text size | the draw of least width | of greatest width | of least height | of greatest height | layouts, draws |
|---|---|---|---|---|---|---|
| upright phone | 100% | 65 by 28 (195 by 84) | 132 by 28 (396 by 84) | 68 by 24 (204 by 72) | 72 by 28 (216 by 84) | 26, 75 |
| upright phone | 125% | 73 by 28 (219 by 84) | 159 by 28 (477 by 84) | 78 by 24 (234 by 72) | 82 by 28 (246 by 84) | 27, 76 |
| upright phone | 150% | 85 by 33 (255 by 99) | 185 by 33 (555 by 99) | 92 by 29 (276 by 87) | 96 by 33 (288 by 99) | 28, 77 |
| sideways phone | 100% | 65 by 28 (195 by 84) | 128 by 28 (384 by 84) | 68 by 24 (204 by 72) | 72 by 28 (216 by 84) | 26, 75 |
| sideways phone | 125% | 73 by 28 (219 by 84) | 155 by 28 (465 by 84) | 78 by 24 (234 by 72) | 82 by 28 (246 by 84) | 27, 76 |
| sideways phone | 150% | 85 by 33 (255 by 99) | 181 by 33 (543 by 99) | 92 by 29 (276 by 87) | 96 by 33 (288 by 99) | 28, 77 |
| iPad | 100% | 49 by 15 (98 by 30) | 176 by 36 (352 by 72) | 49 by 15 (98 by 30) | 95 by 38 (190 by 76) | 22, 38 |
| iPad | 125% | 106 by 36.5 (212 by 73) | 209 by 36.5 (418 by 73) | 106 by 36.5 (212 by 73) | 107 by 38 (214 by 76) | 23, 23 |
| iPad | 150% | 119 by 38.5 (238 by 77) | 243 by 42.5 (486 by 85) | 119 by 38.5 (238 by 77) | 122 by 42.5 (244 by 85) | 24, 24 |
| computer | 100% | 124 by 52 (124 by 52) | 413 by 88 (413 by 88) | 138 by 52 (138 by 52) | 352 by 88 (352 by 88) | 65, 107 |
| computer | 125% | 141 by 54 (141 by 54) | 413 by 88 (413 by 88) | 159 by 54 (159 by 54) | 352 by 88 (352 by 88) | 66, 108 |
| computer | 150% | 163 by 63 (163 by 63) | 413 by 88 (413 by 88) | 181 by 59 (181 by 59) | 352 by 88 (352 by 88) | 67, 109 |

The least and the greatest over all cells, by px, with their cuts:

- least width, least height: 49 by 15 pt (98 by 30 px) at level_up / hand_fallback_only / iPad / 100%, `research/round7/lead/farm/r3/layouts/t100/level_up/hand_fallback_only_ipad.json`, element `build strip slot 1 ready plate`, origin x 186, y 221 pt. Laid: raster 98 by 30 px; the picture scaled by 0.3333 (its height to the height of the draw); caps x 0 to 13 and x 84 to 98; seams at x 13 and x 84; the middle (71 px, 213.0 px of the run's 221) is the run's two ends, cross-faded from x 45 to x 53; no repeat. Cut: `cuts/K30_pill.dark.pill_least_w+least_h__hand_fallback_only_ipad.webp` (122 by 54 px from x 360, y 430 of `out/level_up/hand_fallback_only_ipad.webp`, drawn 1:20 AM MT, Dec 2, md5 `e56daa80abb82326262d0221919cb36a`).
- greatest width: 185 by 33 pt (555 by 99 px) at codex_bestiary / focus_cell / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_bestiary/focus_cell_upright_phone.json`, element `count`, origin x 173, y 328 pt. Laid: raster 555 by 99 px; the picture scaled by 1.1000 (its height to the height of the draw); caps x 0 to 44 and x 510 to 555; seams at x 44 and x 510; the middle (466 px) needs 423.6 px of a run of 221 px: the run is mirrored and repeated, 2 lengths, folds at x 277.0. Cut: `cuts/K30_pill.dark.pill_greatest_w__focus_cell_upright_phone_t150.webp` (579 by 123 px from x 507, y 972 of `out/codex_bestiary/focus_cell_upright_phone_t150.webp`, drawn 1:42 AM MT, Dec 2, md5 `16bfe260d63e128dead4e83e6f5ae8d4`).
- greatest height: 96 by 33 pt (288 by 99 px) at codex_achievements / list_save_a / upright phone / 150%, `research/round7/lead/farm/r3/layouts/t150/codex_achievements/list_save_a_upright_phone.json`, element `count`, origin x 262, y 272 pt. Laid: raster 288 by 99 px; the picture scaled by 1.1000 (its height to the height of the draw); caps x 0 to 44 and x 243 to 288; seams at x 44 and x 243; the middle (199 px, 180.9 px of the run's 221) is the run's two ends, cross-faded from x 131 to x 156; no repeat. Cut: `cuts/K30_pill.dark.pill_greatest_h__list_save_a_upright_phone_t150.webp` (312 by 123 px from x 774, y 804 of `out/codex_achievements/list_save_a_upright_phone_t150.webp`, drawn 1:37 AM MT, Dec 2, md5 `f4a3cb84999b1c42488347ac3dfafdb1`).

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
- Cases drawn before the piece now in `parts.json` was loaded (the measures file is older than the time in the `made` line; marked OLDER PIECE in the column `case: laid`): 0 of 1344. A piece of the newest load counts as loaded when `parts.json` was written (11:41 PM MT, Dec 1). UNKNOWN: whether a picture unpacked here from another machine was drawn from an older tree than its file time says; such a case is not marked.
- Cases whose element and origin are UNKNOWN (no boxes agree with the tool for the layout that holds them): 0 of 1344.
- Cells whose bounds are not whole: 0 of 336 cells that draw their piece.
- UNKNOWN: the positions of seams, joins, folds and repeats as a composed picture shows them; none is read there. The column `case: laid` is arithmetic; the lay of the tool, lossless, is where it is checked, and the cuts are there for the eye.
- Cuts made: 85. Cuts not made: 4 (4 the element lies outside the picture). Renders that the missing pictures would take: 0; none is made by this tool.

