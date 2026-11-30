# Review of K19/ORDER.md by painter_ef

MEASURED read at 2026-11-30 07:30 MST (`TZ=America/Boise date`), checked against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt` (all 10 items), the three K30 take 1 points, Project Planner's vial rule, `game/references/kit/kit_parts.json` (J:258–268), `game/references/kit/KIT-PARTS.md` rev 3.2 (M:109,111,174,326–335,341,349–362,442–443), `r6/kit/NEXT-BATCH.md` (N:31,85), `game/references/drafts/round-6/LANDED.json`, and on-disk files/inodes/SHA-256 hashes in `r6/kit/orders/K19/`.

Verdict: **PASS (0 faults).**

## Checklist and K30 take 1 summary

1. Pieces (MEASURED): PASS. Both IDs, asked sizes, centre ways, and runs match J:258–268 and M:109,111,174,442–443 (`ribbon.red:ribbon` 1576x202 W1 1301 px; `banner.danger:banner` 1576x255 W1 1305 px).
2. Words sent to the generator (MEASURED): PASS. Lines 22–28 contain no state words, no UI control or device names, no letters/numerals/words/symbols, and forbid a vial.
3. Pass-ins (MEASURED): PASS. All three hard-linked files (`UI17-1`, `UI62-1`, `UI57-1_m6`) exist on disk, share inodes with their source files, match stated SHA-256 hashes, are `shown: true, pass` for Round 6, and contain no vial.
4. Key and layout (MEASURED): PASS. Flat `#00FF00` with distinctness reason for red pieces, `1672 x 941 px`, arithmetic verified (`1576+96=1672`; height `202+255+144=601 <= 941`; origins `(48,48), (48,298)`, `388 px` below).
5. Piece order (STATED): PASS. Top to bottom stated (lines 11–16); look-dev told to report order as painted; cutter uses order not size.
6. Run pieces (STATED): PASS. Take 1 even plain middles; Take 2 bounded search (M:359) then single-piece edit naming `[top red cloth ribbon / bottom red plate]`; no third take (M:361); way 1 central mirror test (M:357) kept distinct from cap/run joins (M:359).
7. Fixed pieces (STATED): PASS (not applicable; both pieces are way 1 runs, noted on line 16).
8. Look-dev report (STATED): PASS. Line 53 requests all 9 checklist fields.
9. Attribution and working picks (STATED): PASS. Working picks clearly marked; spec rules cite file and line; UI62-1 silhouette gap flagged for Project Planner without silently resolving it (line 45).
10. Unknowns (STATED): PASS. Lines 44–47 list 4 UNKNOWNs with working picks.
11. K30 take 1 points (MEASURED): PASS. (a) Standalone on `#00FF00` with nothing behind/around and key up to each outline (line 22); (b) end shapes described by geometry (inward V cut between two pointed tips; two straight diagonal edges meeting at a shallow inward point; lines 24–26); (c) `48 px` canvas-edge margin and `48 px` vertical gap between the two pieces stated explicitly (line 22).
