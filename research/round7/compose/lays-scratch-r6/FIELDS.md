# The cutter's fields, piece by piece (KBA-REDRAW-57), against the lay records

Written by the compose tool builder at 1:41 AM MT, Dec 2, 2026 (clock read). Scratch of release 6: nothing here is live, nothing is in round 3.

His words are quoted from `lead/mail/in/REF-CHAT-mail33-part1-dec2-received-100am.txt` and `REF-CHAT-mail33-part2-dec2-received-100am.txt`.
`Held` is a key of the ten records of the first commit (`research/round7/compose/lays-scratch-r6/`, 7c40ba59). `Added` is a key of the ten records
of this folder, made by the scratch `lay.py` again; MEASURED by me (`lays2.py`): each raster is the same file and the same RGBA bytes as in the
first commit, and every key the old record held, but `tool` and `run`, holds the same value. `The page's` is what no lay can hold: it comes
from a layout of round 4.

Three things are not as he asked, and are said here first:
- `encoded PNG SHA-256`: there is no PNG. The lay is lossless WebP; `lay.sha256` is the SHA-256 of that file (Project Planner, 1:07 AM MT).
- `laid origin before and after rounding` is worked out by `lay.py` from the element's box, not read from a drawn picture: each edge to the
  nearest whole device px, a half up. The key `rounding_is` says so in every case.
- The ten were laid from sizes, not from cases (`made_from.what`). The cases in `cases` are the draws of that part at that size that building
  the named layout's page makes (no browser). For the trigger cap and the floor that layout is a scratch copy with the part swapped in
  (`made_from.the_layout_is` says what differs, file against file), since no layout of a round draws those two ids.

## For all four

| His field | Held, key | Added now, key | The page's |
|---|---|---|---|
| `the case key (module, layout, element/state, Text size)` | none | `cases[].module`, `.layout`, `.layout_file`, `.element`, `.element_id`, `.states`, `.state_of_the_layout`, `.text_size`; `made_from.first_k_record` (the first line of the first K record with that box, or `why_none`) | |
| `actual pt box` | `asked.w_pt`, `asked.h_pt` (the size alone) | `cases[].box_pt` [x, y, w, h] on the screen | |
| `px per pt` | `asked.device_px_per_pt` | `cases[].device_px_per_pt` | |
| `laid origin before and after rounding` | none | `cases[].origin_px`, `.far_edge_px`, `.size_px`, `.on_whole_px` (worked out, see above) | the origin as Chromium drew it |
| `encoded PNG SHA-256 in addition to the RGBA SHA-256` | `lay.sha256` (the WebP file), `lay.sha256_of_the_rgba_bytes`, `lay.pixel_format`, `lay.size_px` | | |
| `any clipped ... spans` | none | `cases[].clipped_by_a_window` (columns and rows of the lay a window cuts away), `cases[].clipped_by_amount`, `cases[].opacity_in_the_page` | what lies over the part |
| `translucent or unsupported spans` | `map.seams[].spans_where_both_px_are_solid` (at a seam only) | `support`: px counts, `box_of_opaque_px`, `columns` and `rows` (`all_opaque`, `hold_translucent_px`, `no_opaque_px`, `all_clear`), `by_segment[]` | |

## `panel.gold` Take C

| His field | Held, key | Added now, key | The page's |
|---|---|---|---|
| `source and laid nine-cell bounds` | `map.segments[]` (nine): `source_box`, `x`, `y`; `map.slice_source_px`, `map.corners_laid_px`, `map.middle_laid_px` | | |
| `rail axis/filter` | rails: `runs_along`, `laid_px_per_source_px_along_the_run`, `laid_px_per_source_px_across`, `stretched_along_the_run_by`, `repeated`, `folds`, `reads_past_the_cut_px`; `sampler` (one for every segment) | `support.by_segment[].laid_px_per_source_px` for each of the nine | |
| `clip/support` | `map.seams[]` (twelve): `between_px`, `across`, `spans_where_both_px_are_solid` | `support.by_segment[]` (px, `columns_all_opaque`, `rows_all_opaque`); `cases[].clipped_by_a_window` | |
| `the actual word and slot extents` | | | yes |
| `four rivet footprints, including shadows` | none: `parts.json` holds no measure of the rivets of this piece | none; the four corner cells that hold them are `map.segments[0..3]` | their footprints and any shadow as drawn |

## `cap.trigger.wide`

| His field | Held, key | Added now, key | The page's |
|---|---|---|---|
| `half-open source and laid cap/run boxes` | `map.segments[]` (left cap, run, right cap): `source_box`, `x`, `y`; the run's `left_piece` and `right_piece` (`x`, `run_source_x`), `need_source_px`, `fade_px`; `map.caps_source_px`, `map.run_source_px`, `map.caps_at_this_height_px` | | |
| `both crossing pixel pairs` | `map.seams[]`: `left cap to run` and `run to right cap`, each with `at`, `between_px`, `spans_where_both_px_are_solid` | | |
| `run reference spans with excluded boundaries` | the run's `spans_with_no_seam`; `map.seams[].exclude_from_baseline`; the fade's `span` | | |
| `sampler and scale by segment` | `sampler`; `segments[].sampled`; `map.scale_laid_px_per_source_px` (one number) | `support.by_segment[].laid_px_per_source_px` (caps), `.pieces[].laid_px_per_source_px` (the run's two pieces) | |
| `supported face depths` | `map.seams[].spans_where_both_px_are_solid` | `support.by_segment[].rows_all_opaque`, `.columns_all_opaque`. If he means another measure, which one is UNKNOWN to me | |
| `the actual prompt and ground` | | | yes |

## `bar.boss.dread.floor`

| His field | Held, key | Added now, key | The page's |
|---|---|---|---|
| `the floor transform/filter` | `map.way`, `map.laid_px_per_source_px`, `map.segments[0]` (`source_box`, `x`, `y`, `sampled`), `sampler` | | |
| `isolated floor and frame bindings` | the floor alone: the lay itself. The frame: only in a walked layout, where `<layout>.run.json` lists the floor's lay and the frame's (`bar.boss.dread`) under one `run.id` | a walked lay holds `cases` too, so each of the two lays carries its own box and origin | |
| `underlap and exposed well/collar bounds or masks` | none | not as one field. Its terms: the floor's `cases[].box_pt`; in a walk, the frame's `cases[].box_pt` and the frame's `support` (its clear columns and rows; they are not the Dread well: the cutter's reading, taken by Project Planner at 3:05 AM MT, Dec 2, 2026) | the underlap as drawn |
| `per-layer origin` | none | `cases[].origin_px` of each lay | |
| `alpha/composite order` | `lay.pixel_format` (alpha is straight) | `cases[].element_id` (the element's place in the layout's tree). The order the page paints in is not written in the record | yes: the order as painted, the frame and the ground |

## `slot.hud.final` Take 2

| His field | Held, key | Added now, key | The page's |
|---|---|---|---|
| `source-to-laid fit and filter` | `fitted` (`box_pt`, `laid_pt`, `source_px`), `map.laid_px_per_source_px`, `map.segments[0]`, `sampler` | `cases[].box_of_the_part_pt` and `box_pt` (the box the piece is centred in) | |
| `alpha premultiplication convention` | `sampler` (premultiplied to resample, turned back), `lay.pixel_format` (straight alpha, the colour of clear px kept) | | |
| `any slot mask/occluder` | `lay.what`: the tool lays no mask on it | `cases[].clipped_by_a_window`, `cases[].opacity_in_the_page` | what is drawn over the slot (the icon, a badge) |
| `the actual ground identity for applied fringe` | | | yes |

## What was not done here

- His point 2 (more lays) and point 4 (every term of a run laid the third way) wait until release 6 is live (Project Planner, 1:29 AM MT).
- One case is cut away whole: `cap.trigger.wide` 46.5 by 29 pt at 2 px a pt. Its two draws in the scratch copy of `remap_keys`
  `controller_caps_ipad` lie below the list's window (`rows_of_the_lay_cut_away` [[0, 58]]): MEASURED from the layout's boxes, the row stands
  at 692 pt in a window 281 pt high. The first K record's first line with that box is a key cap, not a trigger (`k_ties.tsv` line 11072).
- The floor and the slot have no line in the first K record (`why_none` in each record).
- The four layouts of round 2 that the `panel.gold` cases are read from are named by the path the first K record gives them; `lay.py` read
  them from the lead's folder on this machine and did not check them against the repo. Their SHA-256 is in `run.layout.sha256`.
