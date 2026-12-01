# KBB31 plant sizes and lines, written before any plant is made or read (Rouge lite Game)

knight_builder_b. Written at Mon Nov 30 2026 16:39:27 MST (clock, America/Boise). This file is not changed after any reading; its sha256 is recorded in the readings.

Check: /tmp/p28/kbb28_cornercheck.py, sha256 c6680051522711c50ac707ba92244c97052013406a11670fb63f549664a02047, unchanged (asserted).
Bases: the 3 fixed bases of KBB30 (/tmp/p30/lay_fix: L09, L44, L36), records moved by the offset found on the fixed lay, plus the run-middle joins, as in KBB30.

## Plants
- Sizes d: +3, +18, +36 (of 255). Channels: R alone; R, G and B together. Positions: top-left and right-bottom. 3 bases x 2 positions x 2 channel sets x 3 sizes = 36 plant rows.
- A plant is uniform: d is added to every planted pixel in each planted channel, in the band's full depth, on the run side, from the seam out to 12 px from it (this covers the reading window, G 1 + W 3 px, and stays inside the 30 px the tolerance leaves at a run's end). One plant per picture.
- No clipping. Assert on every planted pixel and every planted channel: base + d <= 255, so that plant - base == d exactly. A + plant subtracts nothing, so no pixel can go below 0 (also asserted: result >= 0). The clipped-pixel count is reported and must be 0.
- Flat seam: the fixed base's own step there, max over R, G and B of |run - corner| (lay against the painting, as E_C reads it), is at most 1.0 of 255. A plant goes only on a flat seam. Root's L09 right-bottom concern is covered: its base step is -3.2, so it is not flat and is not planted.
- Seam order. A plant goes on its named seam if that seam is flat and the plant fits there without clipping. Otherwise it goes on the first seam in the order that is flat and fits:
  top-left: top-left, left-top, top-right, bottom-left, bottom-right, left-bottom, right-top, right-bottom;
  right-bottom: right-bottom, bottom-right, right-top, left-bottom, left-top, bottom-left, top-right, top-left.
  The seam must also not be the one that the other position took for the same base, channels and d. If no seam fits, the row stays on file as "cannot plant without clipping"; it is not dropped and it is not a line.
- The working pick (a) of the 16:39 question to root applies.

## Lines (each with its tolerance)
- Must-pass, as in KBB30: every seam of each fixed base, and every unplanted seam of each plant picture: C bin pass.
- +3 plant: C bin pass.
- +18 and +36 plants: C bin fault.
- C bins as the check gives them: pass if E_C <= q75 or E_C < 6; fault if E_C > q95 and E_C >= 12; otherwise a tie (to three blind readers). A tie on a fault line or a pass line is a break of that line.
- Rise line, on every plant: the step planted in the reading window is measured separately (plant picture minus base, mean over the check's run-side window). E_C's rise over the base, (run - corner) minus the same on the base, in each planted channel, must equal that measured step within +-1.0 of 255.
- E_C is "proved as written with these plants" only if every line written here holds; otherwise it is not. There is no retuning.

## Addition from root's 16:41 message, written at Mon Nov 30 2026 16:40:31 MST, before any plant is made or read
- The clip assert is one-sided by the plant's sign. A +d plant needs base + d <= 255 on every planted pixel and channel; a -d plant needs base - d >= 0. Either way, plant - base == +-d exactly, and 0 clipped px.
- Where +d fits no seam (flat, no clip, not taken by the other position) in the position's fixed order, plant -d (same size, opposite sign) in the same fixed order, with the same flat and taken rules, if it fits. The row is marked "planted as -d". Rows where neither sign fits stay on file as "cannot plant without clipping".
- E_C is not signed: it is max over R, G and B of |run - corner| (lay against the painting), so the bin lines are the same for -d. The rise line is signed on both sides, the rise over base against the planted step measured in the window (both negative for -d), within +-1.0, so it needs no mirror.
- A placement made at 16:40:10 under the first text, before this addition, is kept as placement_v1_before_root_1641.json. Nothing was planted or read from it; it is superseded.
- Nothing else changes.
