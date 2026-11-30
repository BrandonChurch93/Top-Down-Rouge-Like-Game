# Review of K20/ORDER.md by painter_ef

MEASURED read at 2026-11-30 07:30 MST (`TZ=America/Boise date`), checked against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (all 10 items), the three K30 take 1 points, Project Planner's vial rule, `game/references/kit/kit_parts.json` (J:271–281), `game/references/kit/KIT-PARTS.md` rev 3.2 (M:54,121,175,326–335,341,349–362,385,462,473), `r6/kit/NEXT-BATCH.md` (N:32,86), `game/references/drafts/round-6/LANDED.json`, and on-disk files/inodes/SHA-256 hashes in `r6/kit/orders/K20/`.

Verdict: **PASS (0 faults).**

## Checklist and K30 take 1 summary

1. Pieces (MEASURED): PASS. Both IDs, asked sizes, centre ways, and runs match J:271–281 and M:54,121,175,462,473 (`card.frame.evolved:frame` 720x720 W4 528 px; `seal:seal` 320x320 fixed).
2. Words sent to the generator (MEASURED): PASS. Lines 22–26 contain no state words, no UI control or device names, no letters/numerals/words/symbols, and forbid a vial.
3. Pass-ins (MEASURED): PASS. Both hard-linked files (`UI17-1`, `UI59-1_m4`) exist on disk, share inodes with their source files, match stated SHA-256 hashes, `UI59-1_m4` is `shown: true, pass` in `LANDED.json`, and neither contains a vial.
4. Key and layout (MEASURED): PASS. Flat `#00FF00` with distinctness reason for crimson wax and red-and-gold rim, `1536 x 1024 px`, arithmetic verified (`720+320+144=1184 <= 1536`; `720+96=816 <= 1024`; origins `(48,48), (816,48)`).
5. Piece order (STATED): PASS. Left to right stated (lines 11–16); look-dev told to report order as painted; cutter uses order not size.
6. Run pieces (STATED): PASS. Take 1 even plain 528 px edges; Take 2 bounded search (M:359) then single-rail edit (`[top / bottom / left / right] span between the corners of the left hollow border`); no third take (M:361).
7. Fixed pieces (STATED): PASS. `seal:seal` states exact `320 x 320 px`, width to height `1:1`, scaled whole (lines 14, 26).
8. Look-dev report (STATED): PASS. Line 50 requests all 9 checklist fields.
9. Attribution and working picks (STATED): PASS. Working picks clearly marked; spec rules cite file and line; M:121 socket vs 528 px plain top rail flagged for Project Planner without inventing a notch (line 42).
10. Unknowns (STATED): PASS. Lines 41–44 list 4 UNKNOWNs with working picks, keeping the 1:1 largest-use way 4 repeat check (M:385) distinct from phone joins and fallback grain.
11. K30 take 1 points (MEASURED): PASS. (a) Standalone on `#00FF00` with nothing behind/around and key up to each outline, plus no square backing/mount on the wax piece (lines 22, 26); (b) corner and outer shapes described by geometry (inward-swept arc with thin gold bevel; overall circular outline with slight ripples; lines 24, 26); (c) `48 px` canvas-edge margin and `48 px` horizontal gap between left border and right piece stated explicitly (line 22).
