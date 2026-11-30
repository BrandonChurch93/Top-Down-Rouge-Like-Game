# Review of K08/ORDER.md by painter_ef

MEASURED read at 2026-11-30 07:19 MST (`TZ=America/Boise date`), checked against `r6/kit/briefs/ORDER-REVIEW-CHECKLIST.txt`, `game/references/kit/kit_parts.json` (J:150–164), `game/references/kit/KIT-PARTS.md` rev 3.2 (M:73–74,90,122–123,167,326–337,341,349–362,447–448,452–453,506–507), `r6/kit/NEXT-BATCH.md` (N:26,80), `game/references/drafts/round-6/LANDED.json`, and the files on disk in `r6/kit/orders/K08/` and `game/references/`.

Verdict: 2 faults found (both fixable in place). All 6 piece IDs, asked sizes, centre ways, grain sources, plain runs, canvas/fill/key, layout arithmetic (`400+580+180+180+5*48 = 1580 <= 1672`; `600+650+3*48 = 1394 <= 1672`; `580+180+3*48 = 904 <= 941`), piece order, fixed 1:1 aspect statements, look-dev return fields, working-pick attributions, UNKNOWNs, and all 3 hard-linked pass-in files (existence, hard-link inode match, SHA-256) are verified MEASURED PASS.

## Faults

| Order line | Checklist item | What is wrong | Words to put instead |
|---|---|---|---|
| 32 | 2 (Words sent to the generator) and 6 (Piece with a run) | The Take 2 edit quotation sends `"Even only the failing plain middle, all the way to both ends of its span..."`. `"failing"` is a test-verdict word rather than a visual instruction, and K08 has four separate run pieces on one sheet (`scroll:track`, `scroll:thumb`, `bar.boss.track:track`, `bar.xp.track:track`), so `"the failing plain middle"` does not tell the generator which piece to edit. | Replace the quoted Take 2 words on line 32 with: `"Even only the plain middle of the [top-row third dark upright strip / top-row fourth gold upright strip / bottom-row first heavy horizontal frame / bottom-row second thin horizontal channel], all the way to both ends of its span, so tone and rim lines stay even and nothing in it can be found twice. Change nothing else."` (fill in the single position that failed). |
| 44 | 3 (Pass-ins) | Line 44 lists `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI58-3_m1 - Clean - 852x1846.webp` inside the Clean references table (marked `Pass in? No`). In `game/references/drafts/round-6/LANDED.json` (MEASURED), `UI58-3_m1` take 1 has `shown: false` and `verdict: "fault"` (replaced by `UI58-3_m1 take 2` with `shown: true`, and `UI58-3_m4` has `shown: true, verdict: "pass"`). Keeping `Pass in? No` rows inside the pass-in table also mixes non-pass-in corroboration with the three hard-linked pass-ins. | Remove the two `Pass in? No` rows (lines 43–44) from the pass-in table and place them in a short corroboration line below the table, replacing `UI58-3_m1` take 1 with `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI58-3_m1 take 2 - Clean - 852x1846.webp` (`shown: true`, SHA-256 `ebb12c616771f982b339b38e231bf3ecd819bf7f5144110257a9ead1d7e9f661`) or `game/references/drafts/round-6/clean/Rouge lite Game - Round 6 UI58-3_m4 - Clean - 852x1846.webp` (`shown: true, verdict: "pass"`). |

## Checklist summary

1. Pieces (MEASURED): PASS. All 6 IDs, asked sizes, ways, plain runs, and grain fields match J:150–164 and M:73–74,90,122–123,167,447–448,452–453,506–507.
2. Words sent to the generator (MEASURED): FAULT on line 32 (`"failing"` in Take 2). Take 1 (lines 28–30) is clean of state words, control/device names, letters, numerals, symbols, vials, and extra objects.
3. Pass-ins (MEASURED): FAULT on line 44 (`UI58-3_m1` take 1 is `shown: false, verdict: "fault"` in `LANDED.json` and sits inside the pass-in table). All three hard-linked pass-ins (`UI17-1`, `UI56-1 take 2`, `UI69-2_m6 take 2`) exist on disk, share inodes with their source files, match their stated SHA-256 hashes, and are `shown: true` (for R6). No clean UI kit cut-outs for K08 parts exist under `game/references/` (MEASURED).
4. Key and layout (MEASURED): PASS. Flat `#FF00FF` with distinctness reason, >= 48 px gaps/margins, canvas `1672 x 941 px`, arithmetic verified (`1580 <= 1672`, `1394 <= 1672`, `904 <= 941`).
5. Piece order (STATED): PASS. Left to right, top to bottom stated (lines 11–18, 20), look developer told to report order as painted, cutter takes identity by order not size.
6. Piece with a run (STATED): FAULT on line 32 (ambiguous target across four runs). Take 1 plain-middle instructions and no-third-take rule pass.
7. Fixed piece (STATED): PASS. Both `slot:slot` (`400 x 400 px`) and `well.art:well` (`580 x 580 px`) state 1:1 width to height and warn not to flatten either square.
8. Look-dev report (STATED): PASS. Line 56 asks for all 9 required checklist fields.
9. Attribution and working picks (STATED): PASS. Working picks marked `WORKING PICK` / `PROPOSAL`; spec rules cite file and line.
10. Unknowns (STATED): PASS. Lines 1 and 46–48 list all unknowns as UNKNOWN with a working pick each.
