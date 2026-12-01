# LDA-B8 step 1: AT22-5 shots in flight, BD9, E1, E3 (look_developer_a)

Written 18:06 MT, with the T5c lines added 18:09 MT, Mon 30 Nov 2026. Root's T5c mail: 6:06 PM MT. Order LDA-B8 from root, 5:17 PM MT; root's answers 5:22 PM MT.
Labels: MEASURED (counted by a proof here), STATED (said by a ruling, a mail or a file), UNKNOWN, PROPOSAL (my pick, not approved).

Candidate: `r6/pv/b8/site`, a copy of `r6/pv/fam2b/site` (FAM-2b is untouched, and so are bd72, fam1 and fam2). Work dir: `r6/pv/b8_work`.
No generator call was made. Nothing was deployed and nothing was committed.

## Verdict by point

| Point | What it asks | Result |
|---|---|---|
| P8-B8 1 | shadow on the disk's centre | built at the start values (w share 1.0, h share 0.5, #101112, 0.45, feather 0.02 L) |
| P8-B8 2 | rims in px, never under 2 px, dark outside, bright inside, follow the palette, dark doubled with highlight | PASS (MEASURED) |
| P8-B8 3 | tail 0.45 L, 0.60 falling to 0, a third as wide at its end | built at the start values |
| P8-B8 4 | every disk point within 0.04 L of a drawn pixel; missile at most 0.50 L; tip lead at most 0.14 L | javelin FAILS the 0.04 L fit on every flight frame (MEASURED); length 0.50 L and lead 0.14 L pass; shards pass. This is a finding for Planner. Nothing is bent. |
| P8-B8 5 | height eased to 0.38 L within the first 0.50 L | PASS (MEASURED) |
| P8-B8 6 | the shot over bodies and effects, under the HUD, on a frame where it crosses a body | PASS (MEASURED) |
| P8-B8 7 | effects at 0.40 within 0.45 L | PASS (MEASURED) |
| P8-E3 | the tie as three passes: 0 surround px on lit; faint and lit pixel-equal to the track alone | PASS (MEASURED) |
| BD9 | ghost strength 0.50, LA5 0.65 | PASS (MEASURED, on LA5, the only floor with a Bolt in the preview) |
| P8-E1 | true width of the lit stretch's surround | PASS: 2.41 px each side (MEASURED) |

Every proof below has one case that must pass and one that must fail, and both came out as they should.

## The missile picks (working picks, not approvals; STATED by root at 5:22 PM)

- Bolt, pick (a): the javelin painted in flight in R5 `AT22-5_m2` clean, cut at its own black outline with the pink streak left out, and drawn 0.50 L long. The reason: point 4 caps a painted missile at 0.50 L. Picks (b) and (c) change the object's shape; (a) keeps it whole and only scales it.
- Shard, pick (a): the larger ice crystal painted in R5 `AT22-5_m3` clean, at body scale (drawn 0.107 × 0.038 L).
- The clip's dev line says it in plain words (main and tk): "it is painted 0.61 L long at body scale and is drawn at 0.50 L here (shot_body_max_len_L); the game's bolt body is its own painted picture (card: "Paint one bolt body and one glint; shadow and flight are moved by the game.")". It adds: "Working picks of the lead, not approvals."

### Painted length, by count (MEASURED)

- Javelin in flight (R5 m2 clean): 300.1 source px on all 12 of 12 cuts, at outline thresholds 50, 55, 60, 65, 70, 75 and 80, with and without a close (`len.json`).
- The spread is 0 px between cuts; I give it as ±1 source px for the pixel grid, which is ±0.002 L.
- At body scale (0.19559 game px per source px, from the key's height of 278 source px against the 280 px measured in m2 clean), that is **0.609 L (0.607 to 0.611 L)**.
- For comparison, the same javelin held in R5 m1 measures 376.9 px on 5 of 5 thresholds (0.765 L). The two pictures do not agree on the javelin's length; root carries the 0.61 against 0.50 to Planner as a plan gap.

### Danger colour inside the cut-outs (MEASURED)

The danger band is hue 320 to 360 deg, saturation at least 0.45 and value at least 0.25. It holds the default palette's rose fill (346 deg), pale (345) and rim (338); `danger.py`.

| Cut-out | Over grey 128 | Over black | Over white | Stored colour, alpha ≥128 | Stored colour, any alpha |
|---|---|---|---|---|---|
| Javelin (1,153 px) | 0 | 0 | 0 | 0 of 970 | 10 of 1,153 |
| Shard (240 px) | 0 | 0 | 0 | 0 of 231 | 0 of 240 |

- The javelin's 10 stored-colour pixels are edge pixels at alpha 20 to 114 of 255. Their stored colour, without the alpha applied, falls in the band, but none of them shows as danger colour once laid over any ground.
- Must-fail: the same crop with the streak left in gives 775 of 20,100. The raw cut before the edge peel gives 41 of 4,397.
- The peel removed 174 edge pixels tinted by the streak's glow.
- Cut methods: javelin, a flood fill from the crop border at dark < 65 inside box (890,405)-(1215,465), with an axis of -0.84 deg straightened. Shard, a hand-set polygon whose foot is cut along the javelin's top edge, turned -90 deg. Both are in `mkmissile.py` and `cut.py`.

## Point 4 by count, exactly as it reads (MEASURED, `fit` proof)

The test: on every flight frame, the shot's picture is drawn alone (missile, bright line and dark rim, with the tail off and then on). A drawn pixel is one at alpha ≥128. Each point of the lifted disk is sampled on a 0.5 px grid plus 720 points on its edge. Its distance to the nearest drawn pixel square is measured, and a point is out when that distance is over 0.04 L (3.856 px).

| Shot | Frames out / flight frames | Points out / points | Worst distance | At | Length | Tip lead |
|---|---|---|---|---|---|---|
| Main javelin | 39 / 39 (frames 75 to 113) | 7,412 / 82,992 | 0.0514 L | frame 75 (the same on every frame), at the disk's side, 0.11 L across the heading | 0.50 L (pass) | 0.14 L (pass, at the cap) |
| tk javelin | 39 / 39 (frames 75 to 113) | 4,267 / 82,992 | 0.0480 L | frame 94, at (-0.052, -0.097) L from the centre | 0.50 L | 0.14 L |
| Shards, main and tk | 0 / 90 | 0 / 149,580 | 0.024 L | n/a | 0.106 L | the missile is shorter than the disk, so its tip trails the disk's front edge by 0.037 L |

- The tail on changes nothing: its pixels lie behind the missile, and the points out lie at the disk's sides.
- With drawn = alpha ≥1, the result is still a fail: main 3,978 points out, worst 0.0441 L; tk 340 out, worst 0.0430 L.
- Why it fails: the shaft is about 2 px wide (0.02 L) and the two rims add 0.052 L each side. That puts the drawn edge about 0.059 L from the disk's centre line, against a disk radius of 0.11 L.

The smallest change that clears it, as numbers, none applied. Each was re-run on all 39 flight frames, with one step less shown to fail.

| Change | Main | tk | Both |
|---|---|---|---|
| Larger tolerance `shot_fit_tolerance_L` | 0.052 L (0.051: 741 out) | 0.049 L | **0.052 L** |
| Smaller disk, radius | 0.098 L (0.099: 819 out) | 0.101 L | **0.098 L** (from 0.11) |
| Wider dark rim `shot_rim_dark_L` | 0.044 L (0.043: 464 out) | 0.040 L | **0.044 L** (from 0.031, +1.25 px) |

- With highlight on, the dark rim doubles to 0.062 L and 0 points are out on all 39 frames.
- Must-pass and must-fail of the test itself: a disk-shaped missile over its own disk gives 0 of 2,128 points out. The same shape set 0.15 L to the side, past the rims and the tolerance, gives 677 of 2,128 out, worst 0.103 L.

## The other points by count (MEASURED)

### Point 2: rims

- Method: the drawing itself (`M1.shotBody`) is run with the missile's picture held back. The dark rim's width is the white coverage of "dark rim and everything inside it" minus "bright line and everything inside it". The bright line's width is the second minus the missile's outline filled alone. Both are read on three rows across the shaft, at main frame 95 with the javelin vertical.
- Start values: dark 2.97 to 3.02 px each side (setting 2.988); bright 2.02 to 2.23 px (setting 2.024; the 2.23 is on the head row).
- Highlight on: dark 5.97 to 6.02 px, bright unchanged.
- The 2 px floor: asking for 0.01 L (0.96 px) of bright line draws 2.00 to 2.20 px (must-pass). With the floor removed (planted), it draws 0.96 to 1.10 px (must-fail).
- Order on the row: dark outside, then bright, then the missile, then bright, then dark.
- Palette, by exact pixel colour on the row: default shows #240812 on 4 px and #ff9eb5 on 1 px; red_green #0a1633 on 4 and #a6e9ff on 1; blue_yellow #260904 on 4 and #ffd6c2 on 1. The other palettes' rim colours appear on 0 px in each.
- A trap I hit and fixed in the test, not in the build: Chrome draws a near-zero line width as a 1 px hairline. An early version of the test used one and read the bright line 0.2 px short. The fill-only reference reads it right (checked on a plain bar: 2.025 px).

### Point 5: height

- The javelin leaves at the throwing hand. On main frame 75 (key m2), the hand is at (523.65, 2034.34), the missile's middle is at (523.65, 2034.34), and the ground point is at (523.65, 2076.76).
- Height 0.440 L at s = 0, 0.388 L at 0.385 L, and 0.380 L from s = 0.513 L onward.
- 0 frames past 0.50 L are off 0.38 L (main and tk); the height falls without turning back.
- Shards start at height 0 and reach 0.38 L in 7 frames.
- Must-fail: settle at 0.80 L leaves 3 frames past 0.50 L off 0.38 L.
- The curve (smoothstep) is a PROPOSAL; the ruling gives only the end and the distance.

### Point 6: order of drawing

- Draw-call log, stress copy, all 254 frames: on 81 of 81 frames with a shot, the shot's layer comes after the last body and after the last effect, and before the HUD (the scale box).
- Must-fail: with the shot planted into the mark paint before the bodies, 0 of 81 frames are in order.
- A frame where the shot crosses a body: crowd copy, frame 105, where the javelin crosses crowd body 2. All 605 opaque pixels of the shot show the shot's own colour in the frame (0 differ). With the shot planted early, 401 of 605 differ, because the body covers it. See `p6_crop_x3.png`.

### Point 7: effects

- Stress copy, all frames: 40 of 40 effects within 0.45 L of a drawn missile are at 0.40; 770 of 770 others are at 1; 0 are wrong.
- Must-fail: with `effect_in_mark_alpha` planted at 1, 0 of the 40 are at 0.40 and 40 are wrong.

### P8-E3: the tie

The shard tell, main and tk, all 45 tie frames each. Test: the full paint against marks-only paint with every Bolt track taken out plus one track's three passes on top ("the track alone"). Pixels within 1.5 px of another member's stretches or surround are left out; the left-out counts are in the proof.

| Mode | Lit px | Lit differ | Faint px | Faint differ | Deep-lit px | Showing a surround |
|---|---|---|---|---|---|---|
| grouped, main | 118,854 | 0 | 143,705 | 0 | 103,994 | 0 |
| grouped, tk | 120,955 | 0 | 146,720 | 0 | 106,418 | 0 |
| perMark (must-fail), main, every 2nd frame | 60,860 | 13,549 | 73,362 | 5,036 | 53,187 | 2,078 |
| perMark (must-fail), tk, every 2nd frame | 61,942 | 13,851 | 74,899 | 5,167 | 54,428 | 2,121 |

- "Deep-lit" pixels have their centre at least 1 px inside any member's lit stretch. A deep-lit pixel shows a surround when it differs between paint with the surround (2.41 px) and paint with none.
- Found while testing: the shot shadow is a harmless mark that lies over the tracks, so the comparison is made on marks only. With it in, 2 faint pixels under a shard's shadow differed.
- The three shard lines leave on one frame (STATED by the clip: all three tracks start at T on frame 114).

### BD9 and P8-E1

- BD9: on LA5 (main and tk AT22-5), 135 of 135 faint-stretch fills are drawn at 0.65.
- Must-fail: the FAM-2b number 0.50 planted on LA5 gives 0.50 on all 135.
- The table: 0.50 on LA1 to LA4 and LA6 to LA8, LA5 0.65, default 0.50 (STATED in m1.js). No other land has a Bolt in the preview, so those values are not counted.
- E1: the surround beside the lit stretch, on a row across the vertical shard track at main frame 137, is 2.41 px left and 2.41 px right (setting 0.025 L × 96.4 = 2.41).
- Must-fail: the cone arc's 0.031 L planted gives 2.99 px each side.

### Checks of the whole candidate

- Stream against FAM-2b: only AT22-5 differs. Main: 2,508 of 3,048 frames; tk: 1,260 of 1,530. Every other clip: 0 frames differ.
- CSV against FAM-2b: 40,932 and 4,710 rows. Only AT22-5 rows differ, in two columns. The first is `aux`, which gains the 0.10 s fade counter `projFade`. The second is the body's place: main `body_x` moves 37.84 px (0.39 L) left; tk `body_y` moves 43.30 px (0.45 L) up the screen.
- Why the body moved: the javelin's ground point stays on the old path origin, with the hand above it at the hand's height. The path, T, land time, rider and hit columns are unchanged (0 differ).
- Flash against the hit rule: 0 rows break it (main 228 onsets, tk 18). Must-fail, with each flash one frame late: 456 and 36 rows break.
- No mark on a regular's attacks: 0 frames with a mark on every target clip, including AT22-5's Single Bolt: 0 of 3,048 main and 0 of 1,530 tk. Must-fail: the FAM-1 tree gives 540 of 3,048 on main AT22-5.
- Text sweep: 0 contradictions between texts and drawn marks.
- Attribution: 72 captions cite MW, and all say "Project Planner's ruling"; 18 sentences cite P8 or BD9 rulings, and all are attributed. 0 name Brandon.
- Stamps: `python3 tools/stamp.py` then `--check` gives "stale stamps: none". Must-fail: one byte planted in m1.js of a copy shows index.html and tk.html as stale.
- `vfx_brightness_pct` and `graphics_quality` do not exist in the preview (grep: 0 hits). The share for point 7 is applied as the ruling's 0.40 alone.

## Changes in this step

### FAM-2b line 8 fix (root, 5:22 PM)

These three sentences now read "the hit shape (Cone 0.75 L, 55 deg, not drawn (MW1.3)), tell, damage and frames are unchanged (MW3)":

1. `clips.js` line 12, main AT1-1 markNote.
2. `clips.js` line 30, main AT1-3 markNote.
3. `clips_tk.js` line 73, tk AT1-3 markNote.

### Settings (m1.js), under the ruling's names and start values

- **BD9:** `ghost` LA5 0.65, the rest 0.50; `ghostDefault` 0.50.
- **P8-E1:** `bolt_lit_surround_L` 0.025 (2.41 px).
- **Flag, not applied:** `cone_arc_surround_L` 0.031 is named, but the preview's cone arc is not changed in this step. Root's call.
- **P8-E3:** `bolt_tie_paint` `'grouped'`; `'perMark'` is kept for the must-fail.
- **P8-B8 points 1 to 7:** `shot_flight_height_L` 0.38, `shot_shadow_w_share` 1.0, `shot_shadow_h_share` 0.5, `shot_shadow_colour` #101112, `shot_shadow_alpha` 0.45, `shot_shadow_feather_L` 0.02, `shot_rim_dark_L` 0.031, `shot_rim_bright_L` 0.021, `highlight_enemy_attacks` false, `shot_tail_len_L` 0.45, `shot_tail_alpha` 0.60, `shot_fit_tolerance_L` 0.04, `shot_body_max_len_L` 0.50, `shot_settle_L` 0.50, `shot_clear_radius_L` 0.45, `effect_in_mark_alpha` 0.40.
- **Named here** (the ruling gives the number but no name): `shot_rim_min_px` 2, `shot_tail_end_share` 1/3, `shot_end_fade_s` 0.10.

### Engine, clips and pictures

- `engine.js` and `engine_tk.js`: draw order is bodies, then effects (at their share), then shots (`M1.paintLate`), then the overlay, then the HUD.
- `clips_family.js` (main AT22-5) and `clips_tk.js` (tk AT22-5): the javelin and the three shards are painted pictures with shadow, rims and tail. The code javelin head is removed from tk. The dev and times text are updated.
- New files: `shots.js`, `shot/AT22-5_javelin.webp` (145×14, drawn 48.2×4.65 px) and `shot/AT22-5_shard.webp` (31×11, drawn 10.3×3.7 px).

### T5c lines (root, 6:06 PM): text only

Three text changes in `clips_tk.js`. No timing and no key is changed. painter_cd's FAM-2b "not drawn" fix was already in (above).

1. tk AT1-3 (line 78): "S3 a question to Project Planner" now reads "S3 is shown with a fault: T5c, Nov 30: three of three blind readers place it after the next picture (R1). Project Planner rules whether it is drawn again, moved behind R1 or dropped."
2. tk AT22-5 (AT184-1): a new line, "T5c, Nov 30: passed, 3 of 3 blind readers name no picture out of place."
3. tk AT28-5 (AT185-1): the same new line.

The proofs are MEASURED:

- The tk texts were re-read: each of the 3 clips carries its exact words in 6 of 6 views, and the old "S3 a question" words appear in 0. Must-fail: the FAM-2b tk texts carry the words in 0 of 6 views on each clip, and the old words in 6 of 6 on AT1-3 (`proof/t5c_check.txt`).
- Text sweep after the change: 0 contradictions. Attribution: 72 MW captions, all attributed, 0 naming Brandon.
- The tk frame table (CSV) is byte-identical before and after (`cmp`), so the stream is unchanged.
- Stamps were re-run: none are stale.
- The before and after files are `clips_tk.before_t5c.js` and `clips_tk.after_t5c.js` in the proofs tgz, with the diff in `proof/t5c_clips_tk.diff`.
- Picture: `phone_tk_AT1-3_T5c.png`.

## Files in r6/marks/out/lda_b8_1/

- `lda_b8_1_vs_fam2b.patch`: text files, apply with `patch -p2 -d site`. The two .webp files are in `lda_b8_1_shot_files.tgz`; a text patch cannot carry them.
- `lda_b8_1_vs_live.patch`: the same file. Root said the live tree is FAM-2b from its deploy on.
- `r6/pv/bd7_base/site`, the last live copy on file, has not been updated to FAM-2b. For it, `lda_b8_1_vs_bd7_base_old_live.patch` is the cumulative patch.
- Both patches were applied with the tgz to copies, and `diff -r` against `r6/pv/b8/site` is empty.
- `lda_b8_1_sha256.txt`: every file of the candidate, img/ included.
- `proofs/lda_b8_1_proofs.tgz`: the proof code (`b8proof.js`, `b8h.js`, `pr.sh`, `mkh.sh`, `mkmissile.py`, `cut.py`, `danger.py`, `measure_len.py`), every proof JSON, the CSVs and the check outputs. The patches and the sha256 list were made again after the T5c lines.
- Pictures:
  - `phone_AT22-5_f95.png` (main) and `phone_tk_AT22-5_f95.png` (tk), at 3x;
  - `before_after_main_f95_x2.png`;
  - `frames_x2.png`: main f95, tk f95, main f140 (the grouped tie) and main f170 (the shards);
  - `p6_crop_x3.png`: the shot crossing crowd body 2 at frame 105;
  - `phone_tk_AT1-3_T5c.png`: the tk AT1-3 caption with the T5c line, at 3x;
  - `cutouts_x6.png`: the two cut-outs at 6x, over grey, black and white.

## Open

- **For Planner (via root):**
  - Point 4 fails for the javelin as built. The smallest clears are above; none is applied.
  - The painted length is 0.609 L against the 0.50 L cap.
- **UNKNOWN:** the R5 m1 javelin measures 0.765 L while m2's measures 0.609 L. Which is the game's length is not on file.
- **PROPOSAL:** the height curve (smoothstep) and the names "named here".
