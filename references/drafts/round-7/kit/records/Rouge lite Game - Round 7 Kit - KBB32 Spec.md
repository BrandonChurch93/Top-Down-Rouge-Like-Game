# KBB32 spec: corner joins read again on corrected lays (Rouge lite Game)

knight_builder_b. Written at Mon Nov 30 2026 17:20:18 MST (clock, America/Boise), before any seam of these lays is read. This file is not changed after any reading; its sha256 is asserted by the reading code.

## Lays
- Set (working pick (c) of my 17:18 question to root): every lay the kit gives, L01–L74, from /tmp/p27/parts_meas2 (parts.json sha256 4f4c4694…). L03 … L72 (the 32) are in /tmp/p31/lay32; the other 42 are in /tmp/p32/lay42.
- Laid with the fixed whole-pt lay script /tmp/p25/kbb22_lay.py (sha256 04969f2b…), tool compose 97004efc, rules and styles of the tool, ground floor.iron, margin 30 pt.
- Under-layers: the same script, tool and lays, with every part made clear (/tmp/p28/parts_under, same parts.json). The tool's own inner fill is kept.
- The 8 KBB27 lays are compared with their KBB28 bins: L09, L10, L29, L30, L34, L35, L44, L45.

## Gate: every record is proved before it is read
- Corner alignment with /tmp/p30/kbb30_align.py (sha256 58e7d3d5…, proved on 984 controls in KBB30). Search ±4 px. A corner reads when its best match is ≤ 3.0 of 255 and its second best is at least 4.0 of 255 worse. A lay is aligned only if all 4 corners read the same offset and that offset is (0, 0).
- A lay that fails (no match, a tie, corners that disagree, or an offset other than (0, 0)) is "not judged (record not proved)" and is not read.

## Reading (no retune)
- Check: /tmp/p28/kbb28_cornercheck.py, sha256 c6680051…, unchanged (asserted). Windows W 3 px, gap G 1 px. 8 seams per lay.
- Readings: E_P edge-line step and E_T thickness step (px, A = 1.0), and E_C colour step (of 255, A = 12).
- Tolerance per reading, from the same rail of the same lay: q75 and q95 of the step at ordinary places (every 2 px, more than 30 px from any made join and from the run's ends).
- Per reading: pass if E ≤ q75 or E < A/2; fault if E > q95 and E ≥ A; otherwise a tie. The tie band, between those two lines, is the line's own spread. A tie stays not judged and goes to three blind readers.
- E_C is used as proved in KBB31: the same lines, within its limits (+36 proved on L44 only; L09's fault side untested; L36's +36 untested). Those limits are carried in the note.
- The check's own not-judged rules stand: a made run join within W + G + 8 px of the seam on the run side; fewer than 30 ordinary places; a painting's own profile range under 10 L*.

## Bins (KP42: passed / fault / not judged)
- Seam: fault if any of E_P, E_T, E_C faults; passed if all three pass; otherwise not judged (tie, with the reading named), or not judged for the check's own reason.
- The seam's geometry-only bin (E_P and E_T, as in KBB28) is also given, so it can be set beside the KBB28 bins of the 8 KBB27 lays.
- Lay: fault if any seam faults; passed if all 8 seams passed; otherwise not judged.
- The old ties of L30 top-right and L45 bottom-right (0.54 px) are reported as they read now.
- A count is not an approval.
