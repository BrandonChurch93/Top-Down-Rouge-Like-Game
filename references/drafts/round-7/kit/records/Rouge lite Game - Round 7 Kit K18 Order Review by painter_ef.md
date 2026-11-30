# Review of K18/ORDER.md by painter_ef

MEASURED read at 2026-11-30 07:30 MST (`TZ=America/Boise date`), checked against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (all 10 items), the three K30 take 1 points, Project Planner's vial rule, `game/references/kit/kit_parts.json` (J:241–255), `game/references/kit/KIT-PARTS.md` rev 3.2 (M:87–89,110,140,173,326–336,341,349–362,385,458,496–499,515), `r6/kit/NEXT-BATCH.md` (N:30,84), `game/references/drafts/round-6/LANDED.json`, and on-disk files/inodes/SHA-256 hashes in `r6/kit/orders/K18/`.

Verdict: **PASS (0 faults).**

## Checklist and K30 take 1 summary

1. Pieces (MEASURED): PASS. All 6 IDs, asked sizes, centre ways, and runs match J:241–255 and M:87–89,110,140,173,458,496–499,515 (`stepper.plate:plate` 1576x236 own 1434 px; `ribbon.caption:ribbon` 1300x300 W4 1180/180 px; `knob.round:knob` 180x180 fixed; `toggle.track:off` and `:on` 390x204 fixed; `path.dash:travelled` 240x180 fixed).
2. Words sent to the generator (MEASURED): PASS. Lines 26–32 contain no state words, no UI control or device names, no letters/numerals/words/symbols, and forbid a vial.
3. Pass-ins (MEASURED): PASS. All four hard-linked files (`UI17-1`, `UI69-2_m6 take 2`, `UI86-3_m2 take 2`, `UI71-1_m2`) exist on disk, share inodes with their source files, match stated SHA-256 hashes, are `shown: true` for Round 6 (with the two touch-floor faults noted), and contain no vial.
4. Key and layout (MEASURED): PASS. Flat `#FF00FF` with distinctness reason, `1672 x 941 px`, arithmetic verified (`1576+96=1672`; `1300+96=1396`; `180+390+390+240+240=1440`; height `236+300+204+192=932 <= 941`; origins `(48,48), (48,332), (48,680), (276,680), (714,680), (1152,680)`).
5. Piece order (STATED): PASS. Top to bottom, left to right stated (lines 11–20); look-dev told to report order as painted; cutter uses order not size.
6. Run pieces (STATED): PASS. Take 1 even plain spans; Take 2 bounded search (M:359) then single-span edit (`the plain middle of the top piece` or single rail of the middle-row piece); no third take (M:361).
7. Fixed pieces (STATED): PASS. Exact ratios `1:1`, `65:34`, `65:34`, `4:3` stated in both inventory and Take 1.
8. Look-dev report (STATED): PASS. Line 58 requests all 9 checklist fields.
9. Attribution and working picks (STATED): PASS. Working picks clearly marked; spec rules cite file and line.
10. Unknowns (STATED): PASS. Lines 49–52 list 4 UNKNOWNs with working picks.
11. K30 take 1 points (MEASURED): PASS. (a) Standalone on `#FF00FF` with nothing behind/around and key up to each outline (lines 26, 30); (b) end/corner shapes described by geometry (straight tip + diagonal cuts, clipped diagonals, circular outline, half-circle/semicircular ends; lines 28–30); (c) `48 px` gaps explicitly named for every row pair and every bottom-row neighbour pair (line 26).
