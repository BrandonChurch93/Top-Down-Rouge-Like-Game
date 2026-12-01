# HBA-E3-check: the other hand's check of the grouped Bolt tool (P8-E3)

horse_builder_a (hba). Started at 18:06 and handed in at about 18:40 (hba clock, TZ=America/Boise). Every number here comes from my own code on my own cases, plus the maker's fixtures counted by my own code. The maker's verdict code was not used.

Tools, sha-checked on load (e3c_lib.load):
- B = mark_paint7_bd7.py 364a16e5…
- E = mark_paint7_e3.py 27db28c6…
- W = mark_paint7_w5.py 0884a3e6…

Bins, one per line: passed / fault / not judged. A "not judged" is never added to the passes or to the faults. Which reading is right on any fault of wording is Planner's to rule.

| line | bin | key count (MEASURED) |
|---|---|---|
| 1 | fault | T9: 18,758 px outside the crossings. AT122-1: 8 px outside. Nine pure ties: 0. |
| 2 | passed | 0 dark on lit in every grouped case, on both rows |
| 3 | passed | planted lines of 1, 32 and 1,133 px are all refused; the clean control is accepted |
| 4 | passed | one frame apart: 0 groups and 0 px, in 6 cases |
| 5 | passed | 3,776 of my cases and 282 of the maker's fixtures read 0 px; the E1 bucket is split out |
| 6 | fault | 9 motion marks, plus all 12 through the card-array path, keep a 3-px cone surround where 0.031 L rules 2 |
| 7 | fault | wall-cut footprint path: 34/34 face lit px dark (on the rows: 277/277 and 564/564) |
| 8 | passed | 0.4954 / 0.6514 single; 0.500 / 0.6504 stacked |
| 9 | passed on replay, lit and footprints | lit darkened 1,903→0 and 10,181→0 (exact rim); 0 px outside the footprints. The 8 px fail line 1's words. |
| 10 | passed on lines 1–4, 6–9 (197 calls, 0 differ) | line 5 under W was still running at hand-in (see below) |
| 11 | none found | 23 row ids read; Bolt lit only on 7, all among the 11 |

## How "the crossing" is drawn (line 1)

The crossing is drawn by count. It is every px that lies inside the footprints of 2 or more tracks of the same tied group. I also keep C dilated 5×5 to read "near the crossing", and I report both.

- Pure ties T1–T7 are my hand-built tracks at 90° and 30°, parallel at 0.22 L, a 3-star, and 4 tracks at 40 px/L with wash 1.0, plus neutral and the tool-built FX8-5 and FX6-1. They read 0 px outside the crossing. Their inside counts are in E3C-lines1-4.tsv.
- T9 is a tied pair at start orders 0 and 2, with FX6-5 on the same frame at start order 1. It reads 18,758 px changed outside the crossing, all inside FX6-5's footprint. The group is drawn at its max start_order (the maker states this in its docstring), so it lands on top of FX6-5, which the per-mark paint put above track 0. By the words "0 px changed outside the crossings" this is a fault. Planner rules.
- AT122-1 re-laid reads 8 px outside the crossing (see line 9).

## Line 7: two wall paths

Path A is the maker's proof path: footprint through the wall, crop after painting. It reads 0 cap, 34 pale face px, the sides reaching the wall and 0 wall px changed.

Path R is the footprint cut by the wall when it is built. This is the tool's own build_honest_layers(wall_mask=) and grow_footprint(wall_mask=) path, and the path both re-laid rows use. Here the lit stretch runs into the 6-px outline at the wall. The colours from the face inward read RRRRRRPPP, and all 34/34 face lit px are dark. E is identical to the base on this path.

The same holds on the real rows: 277/277 lit px (AT122-1) and 564/564 (AT168-2) within 3 px of the wall are rim colour, unchanged from the take before. By P8-E4's words ("no surround round a tip that a wall cuts off") the dark here is the outline, not the surround. Whether that meets the ruling is Planner's to rule; by "0 dark cap px at the wall face" I bin it a fault.

The control that puts the cap there is the lit cut back 4 px before painting, with crop after. It gives 12 cap px.

## Line 9: the two re-laid rows

My replay uses wash 1.0, which makes the paint opaque across the whole union footprint. I paint per-mark with B and grouped with E on the take before (BD7_t1), from the recipes. Footprints: AT168-2 is grown 0.47 L at 80 px/L and cut by the wall (equal to the tool's grow_footprint). AT122-1 is grow-then-squash (squash 0.55) on my own floor canvas 1100×1500.

On AT122-1, 82 footprint px differ from the maker's 1200/600 canvas. The replay counts are identical on both canvases. Why the footprint depends on the canvas is UNKNOWN.

| reading | AT122-1 | AT168-2 |
|---|---|---|
| tracks / frame / ppl | 6 / 54 / 60 | 10 / 72 / 80 |
| art over the marks, not replayed by me (owl / sprite not on my disk) | 3,321 px (+2 / 18 soft edge) | 1,172 px (+1 / 4 soft edge) |
| my replay vs takes, other px | 0 | 0 |
| changed new vs before | 3,120 | 20,509 |
| changed outside the union footprint | 0 | 0 |
| changed outside the crossing | 8 | 0 |
| lit px exactly rim, before → after | 1,903 → 0 | 10,181 → 0 |
| lit px not exactly pale, before → after | 2,538 → 17 | 17,860 → 4 |

The 17 and 4 "not pale" px after are the art's soft edge. Each is within 2 px of the art and 1–3 levels off pale, the same px my replay misses. Taking them out gives 2,520 and 17,856, the maker's numbers exactly.

The maker's 8 px on AT122-1 are at (113,210), (114,210), (985,210), (986,210), (113,395), (114,395), (985,395) and (986,395).
- They are NOT at a crossing. They lie 238–244 px from the nearest crossing px, each inside the core of one track only (tracks 6, 1, 4 and 3), at the track's far end by the wall.
- Before they were wash E63962; now they are rim 240812.
- The cause is E4's change: the surround is now dilated from the raw lit. On these rows the raw lit runs past the core into the outline (135–145 px per track, all within 9 px of the wall). So 2 more core px per track become surround where the side surround reaches the core edge.
- The same 8 px appear when each track is painted alone (E with BD9 set back vs B; tracks 2 and 5 read 0). So they are not a grouping effect. I found no "2-px surround notch" by a crossing.
- Does line 1 hold there by the ruling's words? No: 8 px changed outside the crossings. They are an E4 effect, so whether E4's words allow them is Planner's to rule.

## Line 6: the cone cause

The MarkLayers( constructions at mark_paint7_e3.py lines 767, 811, 855, 880, 949, 1029 and 1077 build without ppl=. So FX6-2, 6-3, 6-4, 6-5, 6-8, 6-9, FX9-6, FX9-6 attack entry and FX10-3 carry ppl 96.4 at every scale and paint a 3-px cone surround at 80, 60 and 40. Through the caller card-array path, all 12 motion marks carry 96.4. FX6-6, 6-7, FX8-1 and FX8-2..4 on the honest path are right.

## Line 10

Every paint call my lines 1–4 (36), 6–8 (159) and 9 (2) make into E was repeated in W with mark_state='live', on the same arrays and numbers: 0 calls differ.

Must-fail: W with mark_state='preview' differs by 49,661 px, and W live by 0. The first full run was killed partway through line 5, with no traceback; the host shows an OOM kill. Line 5 was rerun alone under W, and its result is sent by message when it ends.

## Line 11

I read every mark recipe and report on my disk (476 json with their npz; 23 row ids).
- Bolt lit is on 7 rows only, all among the 11 native rows: AT122-1, AT160-2, AT162-2, AT164-2, AT166-2, AT168-2 and AT180-4. The other 16 ids carry no Bolt lit.
- Beyond the 11, none was found. This is MEASURED for the 23 ids. For Round 6 rows whose recipes I do not hold, it rests on the job-3 list in CANNOT-PLACE.tsv (STATED) and is UNKNOWN by measurement.
- Inside the 11, there are tied crossing groups on 5 rows not re-laid: AT160-2 (10 tracks, frame 0), AT162-2 (4 at frame 0 and 6 at frame 12), AT164-2 (10, frame 0), AT166-2 (10, frame 0) and AT180-4 (2, frame 49).
- On those 5 rows the lit lies on 0 px of another tied track's footprint, and job 5 read 0 lit darkened on them. E would still group them if they were re-laid. Whether that moves px (as in T9) is UNKNOWN; I have not re-laid them.

## Faults of mine (logged, takes kept)

- 18:12–18:20: I ran line 9 while line 5 was still running, breaking "one renderer at a time". The sandbox came back.
- About 18:20: the root disk filled (0 B). Line 5's .json and .tsv were written late (about 18:25) from its log, because the readings were complete but the writes failed. With your leave I deleted 16 received mail tars after checking every member; the list is in ATTACHMENTS-DELETED.tsv.
- I stamped two mails 18:24 and 18:26 without reading the clock; they went out at about 18:20–18:22.
- The first line-10 run was killed (OOM) partway through line 5.
- Bugs in my own code found and fixed before any reading was used: the connectedComponents return order; my line-8 reader using the default palette's pale; the cone gate redefined as read radius = floor(max distance); a TSV write needing map(str).

## Files

All files are in r6/e3chk/out/ and r6/e3chk/code/. The sums are in the hand-in mail.
- Readings: E3C-lines1-4.{tsv,json,log}, E3C-line5.{tsv,json,log}, E3C-line5-maker.tsv, E3C-lines6-8.{tsv,json,log}, E3C-line9.{json,log}, E3C-line9-single.log, E3C-line10*.{json,log}, E3C-line11-wide.json.
- Code: e3c_lib.py, e3c_lines1to5.py, e3c_line5.py, e3c_line5_maker.py, e3c_lines6to8.py, e3c_line9.py, e3c_line9_probe.py, e3c_line9_single.py, e3c_line10.py, e3c_line11.py, e3c_line11b.py, verify_att.py.
