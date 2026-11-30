# Q8 proof 1 - mirrored floor, blind read (runner's notes; not shown to readers)

Status (03:18 AM MT, Nov 30): BUILT. `reader/` holds 5 floors, and `reader-packet.tar` is the same folder as one tar.
The key is at r6/state/keys/Q8_floor_key.json and the config, which rebuilds the names, at r6/state/keys/Q8_floor_config.json. Neither is in this folder.
This README does not say which name is which.

## What readers get
`reader/` only: `floor XXXX.png` files (random four-letter names, random order),
`QUESTION.txt`, `ANSWER-FORM.txt`. Each floor is shown at 1:1 with only floor pixels inside,
frame and HUD cropped away, and a dark pixel ruler outside it on the top and left edges
(a tick every 50 px, a label every 100 px, counted from the floor's top-left corner). The question
asks for any line, seam or repeated patch. It never says "mirror" and never says a dummy is present.

## The set (built)
All five floors come from knight_builder_b's dry run, from the rev 3 panel proofs in r6/inbox/kbb-R7-compose-dryrun.tar (proofs_rev3/). These are the tool's lossy WebP q92 output, as it writes it.
Each floor box is the panel's inner edge, inset 44 px, so the frame and its inner shadow are gone. Only floor shows.

- iPad floor, 1292x1134. Mirror at source row 1180.
- Computer floor, 983x783. Mirror at source row 818.
- Upright phone floor, 906x2096. Mirror at source row 1749.
- Control: the left half of the sideways phone floor, 1000x894.
- Dummy: the right half of the sideways phone floor, so it shares no pixels with the control. It has one row seam at 41% of its height. Past the seam the floor skips 120 px down and moves 37 px across, and its tone is x1.22 (a mismatched tile edge). Size 987x774.

MEASURED before building, with a 24-row mirror search at a mean difference of about 3.2 for no mirror:
- iPad mirror at row 1180: 1.14.
- Computer mirror at row 818: 1.73.
- Upright phone mirror at row 1749: 1.18.
- Sideways phone, no mirror: best 3.26 for rows and 3.10 for columns.
- No column mirror on any floor: best 3.1 to 4.1.

MEASURED, by eye at 1:1: the dummy seam shows as one hard straight line, with mean grey 32.8 above it and 39.7 below.
With tone x1.0 or x1.12 and no tone step, it could not be seen. That is why the tone is x1.22.
On this dark iron floor, the real mirror lines are faint at 1:1. That is the question being asked.

## Build
```
python3 build_q8.py CONFIG.json OUTDIR KEYFILE
```
The config looks like this:
```
{"seed": <int>, "tolerance_px": 24, "floors": [
 {"id": "ipad", "src": "...png", "floor_box": [x0,y0,x1,y1], "kind": "mirrored", "mirror_rows": [1180], "mirror_cols": []},
 {"id": "phone-side", "src": "...", "floor_box": [...], "kind": "control"},
 {"id": "dummy", "src": "...", "floor_box": [...], "kind": "dummy", "seam": {"axis": "row", "at": 0.41, "shift_px": 37, "jump_px": 120, "tone": 1.22}}]}
```
The builder stops unless the set has at least one control and one dummy, and every mirror row falls inside its box.
The KEYFILE (JSON) holds each name, its kind, true lines in floor px, its source, box and sha256.
Keep the KEYFILE out of `reader/`. It is at r6/state/keys/Q8_floor_key.json.

## Score
```
python3 score_q8.py KEYFILE reply1.txt reply2.txt reply3.txt
```
Replies use the answer form's lines (`floor XXXX.png: row N, column M` or `none`).
A mark counts as a hit when it is on the same axis and within 24 px of a true line. Anything else is listed as a false mark.

The rule from Planner (Q8): three blind readers. Every reader must find the dummy's seam, or the reading does not count. Planner rules on the outcome for the mirrored floors (a mirror line found or not). The scorer only reports what was found.

## Stand-in test (MEASURED, 03:15 AM MT)
The test used a synthetic floor (a patch from a Round 5 clean picture, read only, plus its own vertical flip), a control and a dummy, all in /tmp.
The key matched the true lines: mirror at row 200 and dummy seam at column 371.
The dummy seam was checked by eye at 1:1: one clean hard line, no second line, no black fill.
The scorer was tried on two fake replies. One that finds both lines gave "counts". On the real key, a fake reply also scored as expected. One that misses the dummy gave "does NOT count", and its false mark on the control was listed. The test output has been deleted.

## Seating
As far as my records show, knight_builder_b made these floors. painter_ab (me) has not seen them, but I build this packet and so cannot read it. Who else has seen them is UNKNOWN.
