# faults_bodies_c: 15 terminal pictures of Group 2 (bodies)

Written Nov 30, 2026, about 12:20 AM MT. Per-picture rows: `faults.jsonl` (same folder). All 15 done; MO16-1 one line only.

## Counts by class
A 10 (EN144-2, EN144-3, EN145-1, EN145-2, EN145-3, EN145-4, EN145-5, EN146-1, EN146-3, LB10-2), C 2 (EN136-2, EN140-4), D 2 (EN142-1, EN146-4), B 1 (MO16-1). Seven of the A veterans also carry a C cause (body redrawn).

## Main causes

### 1. The veteran outline test fails a perfect picture (9 of 15, plus EN146-4)
`research/round6/tools/veteran_check.py` (read in full, MEASURED):
- It scales each cut-out to its OWN long side (130 px). A part that lengthens the figure (shards above a head, a rear horn, a star on a staff top, chain loops at the sides) makes the body smaller in the test. That shows as `lost`, and `added >= lost` fails.
- `part` is the largest SINGLE connected piece outside the plain mask. Four spikes, five shards, two chimneys, two forks, two loops are counted as one of them.
- A head that replaces a head (EN145-2, EN145-4, EN146-3) lies mostly inside the plain outline and is not seen.

Proof by dummy, MEASURED (`synth.py`: the untouched Round 5 veteran cut-out plus by-code triangles of the entry's stated size, run through the unchanged tool):
- Jarl, five shards 0.25 L above the head: part 0.020, added 0.118, lost 0.268, FAIL. At 0.40 L: part 0.030, lost 0.372, FAIL.
- Wolf, four spikes 0.15 L: part 0.009, added 0.090, lost 0.006, FAIL (each spike its own piece). Passes only at 0.30 L with touching roots (part 0.076).
- Champion, two chimneys 0.25 L: part 0.026, FAIL.
So the entries' sizes and the test's line contradict each other; no wording could have passed these.

The four veteran entries that passed (EN144-1, EN144-4, EN145-6, EN146-2; LANDED.json, take 2 each, MEASURED by reading it) each add one connected piece. That fits.

### 2. Asked for a bigger part, the generator redrew the body (7 of the 10 veterans)
MEASURED (`vet.py`, numbers in `vet_measures.json`), new take against the passed-in Round 5 veteran on the same canvas, scaled so the old body is 130 px:
- Take 1 (plain words): body kept (IoU in place 0.84 to 0.96 for 8 of 10) but the part is tiny (0.000 to 0.019).
- Take 2 (words "must stand OUT ... big enough"): part reads, but body IoU in place falls to 0.52 to 0.84 (best shift 0.63 to 0.85), 7% to 34% of the old body lost, and the figure's long side shrinks to 0.88 to 0.98 in 8 of 10. Exceptions: EN146-1 (body kept, lost 0.022) and EN146-4 (IoU 0.964).
- Likely reason (inferred, not measured): the passed-in canvas has no free room and the cut-out rule asks a margin of a twentieth on every side, so the model shrinks the figure to fit the part.
- My re-run of the tool reproduces the README within 0.003 on 9 of 10 (EN144-2 0.008/0.148/0.132 against 0.007/0.146/0.133). EN145-4 does not: my automatic pick of the plain box in the Round 3 sheet was wrong, so its plain numbers are STATED from the README.

### 3. An entry that rests on another entry that failed, or contradicts itself (EN142-1, EN140-4, EN146-4)
- EN142-1: Keep says outline as EN90-4; Test says IoU >= 0.90 against the new plain EN101-1. MEASURED: untouched EN90-4 against EN101-1 take 2 is 0.672; old plain EN36-4 against EN101-1 take 2 is 0.675. EN101-1 is itself terminal (README 378).
- EN140-4: the plain form EN96-1 is terminal at 20 px against 23 (README 373, STATED); the tougher form sits at 19 px in both takes.
- EN146-4: wings and robe leave no open air where the bell is asked to hang.

## The one change of method
Before an entry is sent, run its test on a by-code dummy of the stated change (the passed-in picture plus a plain shape of the stated size). If the dummy fails, the test or the size is wrong. That check takes seconds and would have caught 9 or 10 of these 15.
With it, for any "add one part, repaint nothing" job: do it by code. Keep the old cut-out pixel for pixel on a widened canvas, paste the part (cut from a generator take, or drawn alone), and measure with the old picture's frame held.

## Proposed change to veteran_check.py (text only; nothing edited)
- New argument `--frame OLD.png`: scale = 130 / long side of OLD's alpha box; NEW is scaled and placed by OLD's box on the shared canvas.
- `part` = sum of connected pieces more than 2 px outside the plain mask, each at least 0.005 of the plain area. Line stays 0.035.
- Replace `added >= lost` with `lost against OLD <= 0.02` (nothing removed or redrawn).
- For a head that replaces a head, count new pieces against OLD's outline.
- This is a proposal: I did not write or run the changed tool. Touches all 14 veteran entries (EN144-1..4, EN145-1..6, EN146-1..4); the 4 that passed should be re-run to confirm they still pass.

## Odd things
- Colour repaints against Keep. The prompt template's COLOUR RULE ("no magenta, pink, rose or crimson-pink anywhere") overrode "no danger colour except where the plain card has it". Seen by eye on the sheets: EN144-3 wand orbs crimson to orange (both takes); EN145-4 hail shards crimson to blue (both takes). The outline test cannot see this.
- EN145-2: take 2 (shown) has navy robes and banner; Round 5 and take 1 are black and gold. Take 1 looks the better take. Seen at 330 px high only; not measured.
- EN140-4 take 2 has a pale mound and shadow under the caps; the run was right to show take 1.
- EN136-2: the Round 5 tile already passed grey (38.5%, STATED in the entry); the generator edit lowered it to 27.5% then 33.7%. A by-code tip recolour cannot do that.
- LB10-2: I compared against LB2-2 by mistake on my sheet; LB2-3 was not opened. Class A there is from the test's wording and the README numbers only.

## Not done
- tougher_check, the toadstool support measure and the LB10-2 marks were not re-run (STATED from README).
- No competitor or guideline reading: every fault here is a tool, entry or method error, not a design choice. EN146-4's bell place is the one design point.
- MO16-1 not opened.

## Files
- `faults.jsonl`, `vet_measures.json`, `entries.txt` (the entries as printed by entry.py)
- `vet.py` (re-runs veteran_check and compares takes with the Round 5 veteran), `synth.py` (the dummy proof), `boxes.py` (body boxes in Round 3 sheets), `sheet.py`
- `sheet1.jpg`, `sheet2.jpg`, `sheet3.jpg`: Round 5 | take 1 | take 2, each with a 130 px copy. Row LB10-2 shows LB2-2, the wrong Round 5 tile.
- `r5/`: Round 5 clean originals from git (5 MB).
Run the scripts from `/home/user/workspace/tdr_r6`.

## Follow-up, Nov 30
The fix was built and proved: see `veteran_v2.md` and `veteran_check_v2.py` in this folder.
