# KBB31: E_C re-planted off the lines, the 32 records laid again, earlier readings (Rouge lite Game)

knight_builder_b, Mon Nov 30 2026, clock America/Boise (MT). Labels: MEASURED, STATED, UNKNOWN. Bins are passed / fault / not judged. A count is not an approval, and only Brandon approves a look. Nothing in `game/`, `references/approved/`, compose or r6/tools was changed.

Disk: free space was 394,604,544 B at 16:39 before the work and 351,289,344 B at 16:45 after it (line 250 MB). New files in /tmp/p31 come to 42,953,777 B (MEASURED).

## a. Plants written down first

Order of events, by the clock (MEASURED):

| Clock | Event |
|---|---|
| 16:39:07 | One question to root: the two-sided assert fits no seam. My pick (a) was uniform plants only where they fit. |
| 16:39:27 | `kbb31-plant-spec.md` written: sizes, lines, the 12 px plant region, the flat rule (base step ≤ 1.0 of 255) and the fixed seam order. |
| 16:40:10 | First placement under that text. Superseded; nothing was planted or read from it (kept as placement_v1_before_root_1641.json). |
| 16:40:31 | Root's −d addition written into the spec, before any plant was made. Root's message is stamped 4:41 PM on root's clock; mine read 16:40:31 when I wrote it. |
| 16:40:43 | `placement.json` made from the bases alone. |
| after 16:40:43 | Plants made and read; the read finished 16:42:12. |

The spec file's sha256 is e2edc8a6…, it is read-only, and the read asserts it.

- E_C is not signed (max over R, G, B of |run − corner|), so the bins are the same for −d. The rise line is signed on both sides, so no line was mirrored (STATED in the spec before reading).
- Root's L09 right-bottom concern: its base step is −3.2, so that seam is not flat and was not planted there. This was decided by the written flat rule, before reading.

Placement (MEASURED, `kbb31-a-placement.tsv`, `kbb31-a-base-seams.tsv`):

| Base | Planted | Cannot plant without clipping | Why |
|---|---|---|---|
| L44 | 12 of 12 (all +d; the 2 +36 top-left plants moved to left-top) | 0 | All 8 seams are flat (base E_C ≤ 0.16). R room up in the 12 px region is 22–43. |
| L36 | 8 of 12 (+3 and +18; top-left moved to left-top, right-bottom +18 moved to left-bottom) | 4 (R and RGB +36, both positions) | R room up is at most 23 on any seam, and room down at most 27. |
| L09 | 1 of 12 (R −3 on top-left, "planted as −d") | 11 | Only top-left is flat. The gold band is R 255 there (room up 0) and room down is 8. Every other L09 seam has a base step of 1.39–3.18 (not flat). |

Clipped px: 0 on every plant (asserted: plant − base = ±d exactly on every planted px and channel). The step measured in each reading window is exactly ±d (MEASURED).

## b. E_C with these plants

Lines held: 192 of 192 written (MEASURED, `kbb31-b-colour.tsv`). 15 rows are on file as "cannot plant without clipping" and are not lines.

- Must-pass: 171 of 171 pass (24 fixed-base seams and 147 unplanted seams of plant pictures), max E_C 3.18 (L09 right-bottom base).
- +3 (9 plants, including the L09 −3): all pass, E_C 2.92–3.10.
- +18 (8 plants): all fault, E_C 18.06–18.15.
- +36 (4 plants, L44 only): all fault, E_C 36.04–36.06.
- Rise line: every plant's rise over its base equals the measured planted step within 0.0 of 255 (max |difference| 0.0; tolerance ±1.0).

Is E_C proved as written with these plants? Yes: every line written held. The proof has these limits (STATED):

- +36 is proved on L44 only.
- L09 is tested by one −3 plant and its 24 must-pass rows. No fault-size plant fits a flat L09 seam without clipping, so on L09 the fault side is not tested.
- L36's +36 rows are untested.

This is not an approval of any piece.

## c. The 32 records laid again with the fixed lay script

The diff was applied to my own /tmp/p25/kbb22_lay.py (sha256 cbe4cb2d… → 04969f2b…), with whole-pt boxes and an assert. It uses the same tool (compose 97004efc) and the same parts (/tmp/p27/parts_meas2). It laid all 32 and missed none. Every new record equals the drawn place the KBB30 rule predicted: 30 by +1 px in y, and L14 and L20 by +1 px in x.

Corner alignment (the KBB30 aligner, proved on 984 controls; tolerance best ≤ 3.0 and separation ≥ 4.0 of 255, all 4 corners the same): 32 of 32 read (0,0). Worst best is 0.0 and least separation 6.011 (L51) (MEASURED, `kbb31-c-relay32.tsv`). I could lay all 32 from my desk, so none is listed as cannot lay.

Finding (MEASURED): the fractional box changed more than the corner place.

- The old L36 picture (p29, box y 40.667 pt) and the new one (box y 41 pt) match exactly on the ground once the crop is moved 1 px (max diff 0), and on the corners' opaque px.
- They differ in the runs and the middle. On the top rail run the max diff is 27 of 255 (mean 2.62; 30% of px differ). In the middle the max is 31 (mean 4.80).
- So at a fractional box the browser snaps the box's place but draws the stretched parts differently. Moving the record by the offset fixes the place, not the paint.
- The KBB30 L36 fixed base was laid at the fractional box. Its 8 must-pass rows held, but its run px are as drawn at 40.667 pt (STATED).
- Why the browser does this is UNKNOWN.
- The fixed script now lays whole-pt boxes only, so new lays do not carry this.

## d. KBB23 and KBB25 readings on records the rule predicts off

MEASURED and STATED as labelled, `kbb31-d-earlier-readings.tsv`:

- KBB23 (step-check proof and lesson; 35 readings in 6 groups): none used a record the rule predicts off. Those pictures came from an earlier card builder, with the frame at whole px 90, 90 in its own picture, not placed by the design-box centring (STATED). Their alignment is UNKNOWN (not read). No bin moves.
- KBB25, smoke lay card.frame.dark 96 × 96 upright (the L14 box): the rule predicts its record off by +1 px in x. It had no bin (a smoke test). Its picture was deleted in KBB25 with root's word, so it cannot be read again. Its join places were worked from the tool's code, which the box does not enter (STATED). L14 is now laid again and proved (0,0).
- KBB25 lay-box TSV: 32 of its 78 rows are the off records. They are records, not readings; no reading used them. The corrected records are in `kbb31-c-relay32.tsv`.
- Bins that move: none (KBB23: rule does not apply; KBB25: no bins).

## e. KG14 and the cutter's sheets

No: to my record I have never opened KG14 reading forms or scores, or the kit cutter's verdict sheets (STATED from my state file and session notes; no such file is in them). Today at 16:35, while checking this, a file-name search listed names of kit cutter readings files under game/references/drafts/round-7/kit/readings; I opened none of them.

## Files

- `kbb31-note.md`, `kbb31-plant-spec.md` (stamped 16:39:27, addition 16:40:31)
- `kbb31-a-placement.tsv`, `kbb31-a-base-seams.tsv`, `kbb31-b-colour.tsv`, `kbb31-c-relay32.tsv`, `kbb31-d-earlier-readings.tsv`
- `kbb31-code.tar.xz` holds kbb31_colour.py, kbb31_relay.py, kbb31_tsv.py, the fixed kbb22_lay.py, both placements and the JSON readings. No pictures are in it. The pictures are kept in /tmp/p31 (colour 16.2 MB, lay32 26.6 MB) and /tmp/p30 until root says they are delivered.
