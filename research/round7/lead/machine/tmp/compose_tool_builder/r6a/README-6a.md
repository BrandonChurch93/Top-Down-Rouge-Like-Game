### Release 6a: a run laid the third way, every term in the record (written in scratch at 6:03 AM MT, Dec 2, 2026; a PROPOSAL of Project Planner of 5:53 AM MT)

One file changes: `lay.py` (cd95ce620a126574a1780d1ecc5bc826 to 9af7567b502671e82ca07fb3445b0358). `compose.py`, `rules.json`, the parts and `SCHEMA.md` are not touched: no page, no
picture and no result of a layout changes, and no command line. `lay.py` writes records only. It is the cutter's point 4 (KBA-REDRAW-57): he builds a run laid the third way again from the
painted run's row medians and the grain-only control, and asked for every term.

What a record (`.lay.json`) of a part with `"way": 3` holds more, under `map.segments[]`, the segment with `"generated": true`, in `recipe`:

| key | what it gives |
|---|---|
| `medians_taken_over` | the source box the row medians are taken over, its columns and rows, which px count |
| `row_field_scale` | source rows, laid rows, laid px a source px, the call |
| `alpha_terms` | the five alpha terms in one list |
| `arithmetic_in_order` | the ten steps in the order the code does them |
| `texture.tile_the_tool_reads.how`, `.is_a_jpeg` | how the tile the grain is read from is made |

The grain is read from a JPEG. STATED, `compose.py` lines 740 to 747 (`Kit.floor_tile`): the donor is read as RGB, laid with its three mirror pictures in one picture, saved as a JPEG of
quality 93 and read back; the grain is the grey of that JPEG, not of the donor's own px. Release 6's record gave the SHA-256 of the JPEG as read back and did not say it was one. The record says
so now. Another JPEG library may give other px (UNKNOWN: not tried on another machine), so the term to build with is the grain-only control, the file `<stem>.grain.npy` (`files.grain`), and the
record names it so.

No other record changes: a record of a part that is not laid the third way is the same as release 6's but for the tool's own hash of `lay.py` (`tool`, and a run's id, which is made from it).

MEASURED by the compose tool builder before the load, 5:56 to 6:02 AM MT, Dec 2, 2026, no browser, on a tree of copies of the live tool of that minute with `lay.py` alone changed
(464 files, 1 not as live), beside `compose.py` 81d9ebdc95243f123d00176288e94449, `rules.json` f63baa0174641fa36d22ab18be06c710, `parts/parts.json` 8ada74b6805562dc0dee50dc68a34da3
(scripts of the tool builder's scratch `r6a/`, the whole of it in `r6a/pre_r6a.log`):

| proof | result |
|---|---|
| the ten single lays laid again (`lay_guard.py`) | 10 lays, 0 with another RGBA SHA-256 |
| the 84 calls of `proof/check_lay.py --quick`, release 6's `lay.py` beside this one (`cmp_lay.py`): every file but the record byte for byte, the record as JSON less the keys above | 84 cases, 84 the same |
| the same with the keys above compared too | 78 the same; 6 differ, all in the record alone, all of `bar.escape.track` and `bar.groove.track` (laid the third way) |
| `proof/check_lay.py --quick` on the tree | 84 calls, 0 not as they should be |
| the eight records of the scratch `r6/lays4/` made again (`remake_lays4.py`, `cmp_lays4.py`) | 26 files: 22 the same byte for byte, 4 records the same as JSON less `path_from_the_tool_folder` |
| a run built from the record alone, nothing of `compose.py` or `lay.py` called (`replay_way3.py` of `lays4/`), on the two third-way records made again | RESULT PASS: 0 px differ |

Not done: no page was drawn for this release (nothing that draws a page changed). The head of `lay.py` does not list the added keys: a changed line would give `lay.py` another SHA-256 than the
one the records of `lays4/` carry; this block is the place they are listed.
