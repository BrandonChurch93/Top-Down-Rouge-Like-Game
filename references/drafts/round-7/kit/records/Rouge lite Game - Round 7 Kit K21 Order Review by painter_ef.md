# Review of K21/ORDER.md by painter_ef

MEASURED read at 2026-11-30 07:30 MST (`TZ=America/Boise date`), checked against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (all 10 items), the three K30 take 1 points, Project Planner's vial rule, `game/references/kit/kit_parts.json` (J:284–294), `game/references/kit/KIT-PARTS.md` rev 3.2 (M:132,176,326–335,341,349–362,385,463–464), `r6/kit/NEXT-BATCH.md` (N:33,87), and on-disk files/inodes/SHA-256 hashes in `r6/kit/orders/K21/`.

Verdict: **PASS (0 faults).**

## Checklist and K30 take 1 summary

1. Pieces (MEASURED): PASS. Both IDs, asked sizes, centre ways, and runs match J:284–294 and M:132,176,463–464 (`card.frame.cosmetic:frame_1` 720x720 W4 592 px; `card.frame.cosmetic:frame_2` 720x720 W4 592 px).
2. Words sent to the generator (MEASURED): PASS. Lines 22–26 contain no state words, no UI control or device names, no letters/numerals/words/symbols, and forbid a vial.
3. Pass-ins (MEASURED): PASS. Both hard-linked files (`UI17-1`, Round 3 `CO7` clean) exist on disk, share inodes with their source files, match stated SHA-256 hashes, and contain no vial.
4. Key and layout (MEASURED): PASS. Flat `#FF00FF` with distinctness reason, `1672 x 941 px`, arithmetic verified (`720+720+144=1584 <= 1672`; `720+96=816 <= 941`; origins `(92,110), (860,110)` leaving `92 px` left/right, `48 px` between, `110 px` top, `111 px` bottom).
5. Piece order (STATED): PASS. Left to right stated (lines 11–16); look-dev told to report order as painted; cutter uses order not size.
6. Run pieces (STATED): PASS. Take 1 even plain 592 px edges; Take 2 bounded search (M:359) then single-rail edit naming `[top / bottom / left / right] span` and `[left dark iron / right dark oak] border`; no third take (M:361).
7. Fixed pieces (STATED): PASS (not applicable; both pieces are way 4 hollow borders, noted on line 16).
8. Look-dev report (STATED): PASS. Line 50 requests all 9 checklist fields.
9. Attribution and working picks (STATED): PASS. Working picks clearly marked; spec rules cite file and line; `CO7_t1.txt` used only as historical identification evidence.
10. Unknowns (STATED): PASS. Lines 41–44 list 4 UNKNOWNs with working picks, keeping the 1:1 largest-use way 4 repeat check (M:385) distinct from phone joins and material-specific fallback grain.
11. K30 take 1 points (MEASURED): PASS. (a) Standalone on `#FF00FF` with nothing behind/around and key up to every outline (line 22); (b) corner geometry described explicitly (two straight outside edges meeting at a right angle; diagonal inner edge on the oak corner straps; line 24); (c) `48 px` canvas-edge margin and `48 px` horizontal gap between the two borders stated explicitly (line 22).
