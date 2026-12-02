# The cutter's points 2 and 4 (KBA-REDRAW-57): lays beyond the ten, and the terms of a run laid the third way

Written 5:17 AM MT, Dec 2, 2026 (clock read) by the compose tool builder. Scratch: nothing here is live. Made by `lays4.py` and `lays4_finish.py` (scripts of the tool builder's scratch, as `p2_caps_scan.py`, `lay_guard.py` and `cmp_lay4.py` named below: not in this folder), no browser, with a scratch `lay.py`
(md5 9af7567b502671e82ca07fb3445b0358; the live one of release 6 is cd95ce620a126574a1780d1ecc5bc826) beside release 6's live `compose.py` (81d9ebdc95243f123d00176288e94449) and
`parts/parts.json` (8ada74b6805562dc0dee50dc68a34da3). Every number below is MEASURED by these scripts on the records of this folder unless a line says otherwise.
The edges of a case are read from the model, not from a drawn page: `lay.py` works them out from the box. No page was drawn by Chromium for these records.

## Point 2: the lays, each with its case

| record | module / layout | Text | element (the first case) | cases | box x, y, w, h (pt) | px a pt | near x, y (px) | far x, y (px) | on whole px | first K record |
|---|---|---|---|---|---|---|---|---|---|---|
| `bar.boss.dread.floor__254.5x16pt__k3.lay.json` | boss_bar / bar_dread_sideways_phone | 100% | "Dread bar floor (bar.boss.dread.floor, stretched once under the frame's clear well)" | 1 | 299, 88.5, 254.5, 16 | 3 | 897, 267 | 1662, 315 | no | none |
| `bar.boss.track__199x16pt__k3.lay.json` | boss_bar / bar_twin_upright_phone | 100% | "boss health bar" | 1 | 178, 156, 199, 16 | 3 | 534, 468 | 1131, 516 | yes | none |
| `bar.xp.track__932x17pt__k2.lay.json` | chest / chest_summary_redraw_0_ipad_t125 | 125% | "experience bar" | 1 | 10, 32, 932, 17 | 2 | 20, 64 | 1884, 98 | yes | none |
| `cap.trigger.wide__42x26pt__k3.lay.json` | loadout / focus_ride_out_sideways_phone_t150 | 150% | "turn cap LT" | 2 | 64, 309, 42, 26 | 3 | 192, 927 | 318, 1005 | yes | line 10812 of `k_ties.tsv` |
| `cap.trigger.wide__58.5x36.5pt__k2.lay.json` | remap_keys / controller_caps_ipad_t150 | 150% | "Turn Knight Left slot 1 cap LT" | 2 | 818, 1027, 58.5, 36.5 | 2 | 1636, 2054 | 1754, 2128 | yes | line 11155 of `k_ties.tsv` |
| `cap.trigger.wide__69x43pt__k1.lay.json` | remap_keys / capture_pad_computer | 100% | "Turn Knight Left slot 1 cap LT" | 2 | 1470, 1382.5, 69, 43 | 1 | 1470, 1383 | 1539, 1426 | no | line 11339 of `k_ties.tsv` |
| `panel.gold__456x437.5pt__k2.lay.json` | title / returning_resume_ipad_t150 | 150% | "Resume card" | 1 | 24, 212, 456, 437.5 | 2 | 48, 424 | 960, 1300 | yes | none |
| `panel.gold__796x530.5pt__k1.lay.json` | title / returning_resume_computer_t150 | 150% | "Resume card" | 1 | 48, 339, 796, 530.5 | 1 | 48, 339 | 844, 870 | no | line 113 of `sizes_panel.gold.tsv` |

- `panel.gold` at `title/returning_resume_computer` and `title/returning_resume_ipad`, Text 150%: read from round 3's files as the farm built them, nothing swapped. The boxes are the ones asked for.
- `cap.trigger.wide`: round 3's layouts draw the words LT and RT with `key.wide` (the stand-in) in 180 elements at 10 sizes (`p2_caps_scan.py`, 3,841 layouts read as JSON).
  `cap.trigger.wide` laid at each of the 10 sizes: the same way at every size, the same count of seams, the same joins:
  "shorter than the run (RULINGS-5 L16 (b)): the run's two ends, each beside its own cap, faded into each other at the middle; nothing mirrored"; 3 seams (cap to run, the fade at the middle, run to cap).
  The three lays here are scratch copies of round 3's files in which those caps draw `cap.trigger.wide` (under `layouts/`; each record says how many elements were swapped).
  `remap_keys/key_caps_ipad` at Text 150% holds no cap with LT or RT in round 3; the trigger prompts of `remap_keys` on iPad at 150% stand in `controller_caps_ipad` and `capture_pad_ipad`, at 58.5 by 36.5 pt.
- Which of the two first lays are the narrowest and the widest trigger uses: neither is both. By the size in pt the least is 38.5 by 24 pt at 3 px a pt (116 by 72 px) and the most 82 by 51 pt at 1 px a pt (82 by 51 px); by the raster the least is 57 by 35.5 pt at 1 px a pt (57 by 36 px) and the most 42 by 26 pt at 3 px a pt (126 by 78 px);
  by the run's share of the height the least is 69 by 43 pt at 1 px a pt (69 by 43 px) and the most 42 by 26 pt at 3 px a pt (126 by 78 px). Of the two first lays, 57 by 35.5 pt at 1 px a pt is the least raster; 46.5 by 29 pt at 2 px a pt is neither end. Laid here: the most raster and the most run by height (42 by 26 pt), the least run by height (69 by 43 pt) and the size of the prompt he named (58.5 by 36.5 pt). The least and the most by pt (38.5 by 24 pt, 82 by 51 pt) have no lay here; their way, caps, segments and seams, as those of all ten sizes, are in `trigger-cap-sizes.json`.
- Their tied joins do not differ in kind: one cross-fade of the run's two ends at the middle, no flip, at every size. The spans differ with the size:

| lay | raster px | caps px | run px | run / height | fade span x (px) | seams |
|---|---|---|---|---|---|---|
| `cap.trigger.wide__46.5x29pt__k2` (the first ten) | 93 by 58 | 29 and 29 | 35 | 0.603 | [40, 54] | 3 |
| `cap.trigger.wide__57x35.5pt__k1` (the first ten) | 57 by 36 | 18 and 18 | 21 | 0.583 | [24, 33] | 3 |
| `cap.trigger.wide__42x26pt__k3` (here) | 126 by 78 | 39 and 39 | 48 | 0.615 | [53, 73] | 3 |
| `cap.trigger.wide__58.5x36.5pt__k2` (here) | 117 by 73 | 37 and 37 | 43 | 0.589 | [50, 68] | 3 |
| `cap.trigger.wide__69x43pt__k1` (here) | 69 by 43 | 22 and 22 | 25 | 0.581 | [29, 40] | 3 |

- `bar.boss.dread.floor` in `boss_bar/bar_dread_sideways_phone`, Text 100%, 3 px a pt: laid here, 764 by 48 px. The way is the one of the scratch lay of the upright phone
  (472 by 48 px): the whole picture resampled once. Laid px a source px: 0.4002 along x here, 0.2472 there; 1.2632 along y in both.
  The layout is a scratch copy of round 3's file in which the floor element draws the part in place of its fill.
- `bar.boss.dread.floor` in `boss_bar/bar_twin_upright_phone`: no lay. Round 3's file holds no Dread floor and no `bar.boss.dread`: its bar is `bar.boss.track` (199 by 16 pt) with `bar.boss.twin` over it. That bar is laid here as `bar.boss.track__199x16pt__k3`, a run laid the third way (point 4).

## Point 4: every term of a run laid the third way

None of the first ten lays is laid the third way. The parts with `"way": 3` in release 6's parts: `bar.boss.track`, `bar.escape.track`, `bar.groove.track`, `bar.xp.track`, `scroll.thumb`, `scroll.track`.
Two are laid here with their cases: `bar.boss.track__199x16pt__k3` and `bar.xp.track__932x17pt__k2`. All keys below lie in the record under `map.segments[]`, the segment with `"generated": true`.

| the term he names | key in the record | held by release 6's `lay.py` | added by the scratch `lay.py` |
|---|---|---|---|
| the source span the medians are taken over | `source_box`; `recipe.medians_taken_over` (box, columns, rows, which px count) | the box, and the rule in words (`recipe.row_field`) | the same as numbers and short rules |
| the rows' sampler and scale | `sampler_of_the_row_field`, `recipe.row_field`; `recipe.row_field_scale` | the sampler in words | source rows, laid rows, laid px a source px, the call |
| the grain's donor with its SHA-256 | `recipe.texture.part`, `recipe.texture.source` (file and RGBA SHA-256), `recipe.texture.tile_the_tool_reads` | yes | `tile_the_tool_reads.how` and `is_a_jpeg`: see the ugly thing below |
| the grain's sampler | `recipe.field_light` | yes, in words | nothing |
| the grain's gain | `recipe.strength` | yes | nothing |
| the grain's origin | `recipe.crop` (origin, size, wrap, phase) | yes | nothing |
| the alpha terms | `recipe.row_field`, `recipe.blend`, `recipe.mask`; `recipe.alpha_terms` | in words, in three places | one list of five |
| the arithmetic in the order the code does it | `recipe.arithmetic_in_order` | spread over `row_field`, `field_light`, `blend`, `quantization` | one list of ten steps |
| the grain-only control | `files.grain` (float64, H by W, with its SHA-256), `files.row_field`, `files.run`, `files.check` | yes | nothing |
| the spans that hold no seam | `spans_with_no_seam` | yes | nothing |

The ugly thing, STATED from `compose.py` lines 740 to 747 (`Kit.floor_tile`): the grain is not taken from the donor's own px. The donor is read as RGB, laid with its three mirror pictures in one picture,
saved as a JPEG of quality 93 and read back; the grain is the grey of that JPEG. Release 6's record gave the SHA-256 of the JPEG as read back but did not say it was a JPEG. Another JPEG library may give other px,
so the term to build with is the grain-only control, as he planned.

The proof (`replay_way3.py` of this folder, run as `DK_REPO=<the repo's root> python3 replay_way3.py <record> ...`, which calls nothing of `compose.py` or `lay.py`: the source picture, the record and the control only):

```
bar.boss.track__199x16pt__k3.lay.json : run 517 by 48 px from source box [79, 0, 1995, 94]; strength 0.35; donor floor.iron
  row field built here against the file "row_field": 0 px differ, the largest difference 0
  run built here (medians times the control) against the file "run": 0 px differ, the largest difference 0
  run built here against the lay at x = 40 to 557: 0 px differ, the largest difference 0
  the grain built here from its donor (through a JPEG, quality 93, this machine's library) against the control: the largest difference 0.0
bar.xp.track__932x17pt__k2.lay.json : run 1770 by 34 px from source box [72, 0, 1984, 52]; strength 0.35; donor floor.iron
  row field built here against the file "row_field": 0 px differ, the largest difference 0
  run built here (medians times the control) against the file "run": 0 px differ, the largest difference 0
  run built here against the lay at x = 47 to 1817: 0 px differ, the largest difference 0
  the grain built here from its donor (through a JPEG, quality 93, this machine's library) against the control: the largest difference 0.0
RESULT PASS
```

## Not done, or not known

- `layouts/t100/boss_bar/bar_dread_sideways_phone.json` holds one path of this machine: round 3's file holds it, the copy did not add it.
- No lay of `bar.boss.dread.floor` for the twin bar: there is no such case in round 3 (above).
- Whether another machine's JPEG library gives the same grain from the donor: UNKNOWN. On this machine it does (the last line of each record's proof).
- The scratch `lay.py` is not live. Against release 6's it adds the keys of point 4 to a third-way recipe and nothing else (25 lines of `diff`). MEASURED with it beside release 6's live files, no browser:
  `lay_guard.py`: 10 lays, 0 with another RGBA SHA-256. `cmp_lay4.py` (the 84 calls of `proof/check_lay.py --quick`, the live `lay.py` against the scratch one, every file but the record byte for byte, the record as JSON less the keys
  `medians_taken_over`, `row_field_scale`, `alpha_terms`, `arithmetic_in_order`, `how`, `is_a_jpeg`): {'cases': 84, 'exit 0 / 0': 84, 'the same': 84}.
