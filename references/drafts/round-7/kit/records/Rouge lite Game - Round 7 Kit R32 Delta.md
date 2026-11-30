# Round 7 Kit Pilot: Revision 3.2 Delta and Rev 4 Readings

Written by painter_ef, 5:42 AM MT, Mon Nov 30, 2026 (`TZ=America/Boise`).
Read-only sources: `game/references/kit/` (`KIT-PARTS.md`, `kit_parts.json`, `CHANGES.md`), `r6/kit/KIT-PILOT-BRIEF.md`, `r6/kit/inbox/rev4/` (`ALL-READINGS.md`, `README.md`), and the pilot take logs under `r6/kit/inbox/`. Nothing under `game/` was edited and nothing was deleted.

Labels: MEASURED = read directly from files on disk; STATED = repeated from a brief, ruling, or log; PROPOSAL = proposed limit not yet ruled by Brandon; UNKNOWN = not measured or not established.

---

## (a) Pilot Parts: Revision 3.2 vs Pilot Brief

### Shared rules across all five pilot pictures
- Margins and canvas (MEASURED in `KIT-PARTS.md` sec 5-6 and `KIT-PILOT-BRIEF.md`): both rev 3.2 and the pilot brief require at least 48 px of flat key colour on every side and between pieces on keyed pictures, no piece touching another or the canvas edge, and UI17-1 (`Rouge lite Game - Round 4 UI17-1 - Clean - 1671x941.png`) handed in as look reference with light from the upper left.
- Forbidden elements (MEASURED): both forbid letters, numbers, symbols, heraldry, writing-like scratches, icons, pressed/disabled/locked/focused states, glow, light rays, sparkles, dust, cast shadows or floor outside a piece, tilt, curve, perspective, depth of field, and any red heart vial (STATED G21; PA4 vial withdrawn, replaced by Roast Haunch on its own icon picture).
- Numbered cutter checks (MEASURED): the pilot brief named checks 1 to 7 from earlier section 6 (background, cut count, fringe, plain run, mirror, OCR, slices). Revision 3.2 names 14 numbered checks (adding 8 delivery per way, 9 way 1 mirror join, 10 way 3 row/cap check, 11 cap/run join at phone size <= 2 CIE76 dE across 3 bands within +/-2 pt [PROPOSAL, L16(b)], 12 selected tab no rivet/stud and plain inner face > 68 px from edges + same cut corners as unselected [PROPOSAL, L15], 13 two-tries-same-way LR229 cap, 14 icon sheet cut fringe) plus two extra pilot code proofs (way 2 on `button.iron` from `floor.iron`; way 4 on `panel.frame` over `floor.iron` at largest iPad and computer use).
- Labels (MEASURED): the pilot brief used working labels (`LR-K1`, `LR-K2`, `G21`, `G22`). Revision 3.2 replaces all `LR-Kn`/`LR-Un` labels with final numbers (`LR238` to `LR246`, `LR301`, `LR308`, `LR312`, `LR314`).

### K13: `button.gold` normal and `button.iron` normal
- Revision 3.2 (MEASURED in `kit_parts.json` and `KIT-PARTS.md`):
  - Canvas: 1672 x 941, key colour magenta `#FF00FF`, >= 48 px margin around and between pieces.
  - `button.gold:normal`: paint size 1576 x 185 px, plain run 1465 px, end caps ~55 px each, way 0 (own run), `run_over_widest_use` 1.103 (3.3 px/pt). Drawn: upright 120-361 x 56 pt, sideways 120-272 x 52 pt, iPad >=120 x 56 pt, computer >=168 x 78 px. Rivets at ends.
  - `button.iron:normal`: paint size 1576 x 180 px, plain run 1475 px, end caps ~50 px each, way 0 (own run), `run_over_widest_use` 1.065 (3.5 px/pt), `spare_percent` 6.5% (single one-decimal figure; was 6%/7% in v3). Drawn: upright 120-361 x 52 pt, sideways 120-272 x 52 pt, iPad >=120 x 52 pt, computer >=168 x 73 px.
  - Seams/checks: checks 1-8, 11 (cap/run join <= 2 CIE76 dE at narrowest and widest phone use, 3 px/pt), 13 (LR229). Plus extra pilot code proof 1: `button.iron` rebuilt from `floor.iron` (way 2) beside its own run at 272x52 pt (816x156 px) and 560x73 px.
- Pilot brief (MEASURED in `KIT-PILOT-BRIEF.md`): identical canvas (1672 x 941), key colour (magenta `#FF00FF`), paint sizes (1576 x 185 and 1576 x 180), plain runs (1465 and 1475), and cap widths (~55 and ~50). Explicitly allowed splitting K13 into two pictures (K13a and K13b) as a method change.
- Differences: no canvas, size, key colour, or run change. Revision 3.2 adds check 11 (phone-size cap/run join <= 2 dE), check 8 (delivery slices), and standardizes `button.iron` spare_percent to 6.5%.

### K01: `panel.frame`
- Revision 3.2 (MEASURED):
  - Canvas: 1536 x 1024, key colour magenta `#FF00FF`, >= 48 px margin.
  - `panel.frame:frame`: 1440 x 928 px, hollow border, iron band (~25 pt), thin gold inner line, one rivet at each corner, corners ~108 px, all four corners the same; plain top/bottom edges 1224 px, plain side edges 712 px; hollow middle is flat magenta `#FF00FF`. Way 4 (edge mirrored and repeated up to 2.2x top/bottom, 4.0x sides; falls back to way 3 if repeat is visible).
  - Drawn: upright up to 361 x 758 pt, sideways up to 734 x 357 pt, iPad up to 720 x 640 pt, computer up to 1100 x 900 px.
  - Seams/checks: checks 1-8, 11 (cap/run join <= 2 dE on rails at phone size), 13 (LR229). Plus extra pilot code proof 2: `panel.frame` over `floor.iron` at largest iPad and computer use (PROPOSAL longest edges 734 pt top, 758 pt side).
- Pilot brief (MEASURED): identical canvas (1536 x 1024), key colour (magenta), paint size (1440 x 928), corners (~108 px), plain edge lengths (1224 top/bottom, 712 sides), hollow magenta middle.
- Differences: no canvas, size, key colour, or geometry change. Revision 3.2 adds check 11 (corner-to-rail join <= 2 dE at phone size) and check 8 (4 corners + 4 straight edges delivery).

### K04: `floor.iron`
- Revision 3.2 (MEASURED):
  - Canvas: 1536 x 1024, no key colour (painted edge to edge).
  - `floor.iron:floor`: 1536 x 1024 px, way 0 (cropped by code, never stretched or tiled), dark iron and leather field, even light, no darker edges/corners, no seams, objects, frame, or rivets.
  - Checks: checks 2 (whole floor stays whole), 4 (even light, no objects), 6 (OCR 0), 7 (slices/source crop), 13. (Note: wide-floor sizing beyond 1536 x 1024 is NOT changed in rev 3.2; `kit_parts.json` still asks 1536 x 1024.)
- Pilot brief (MEASURED): identical canvas (1536 x 1024), no key colour, plain dark iron and leather rules.
- Differences: none for `K04` in rev 3.2.

### K05: `floor.parchment`
- Revision 3.2 (MEASURED):
  - Canvas: 1536 x 1024, no key colour (painted edge to edge).
  - `floor.parchment:floor`: 1536 x 1024 px, way 0 (cropped by code, never stretched or tiled), plain parchment field, even light, no darker edges/corners, no seams, objects, frame, or rivets.
  - Checks: same floor checks as K04.
- Pilot brief (MEASURED): identical canvas (1536 x 1024), no key colour, plain parchment rules.
- Differences: none for `K05` in rev 3.2.

### K15: `tab` (unselected, selected) and `pips` (`square_filled`, `square_empty`)
- Revision 3.2 (MEASURED):
  - Canvas: 1536 x 1024, key colour magenta `#FF00FF`, >= 48 px margin around and between pieces.
  - `tab:unselected` (dark iron) and `tab:selected` (gold-faced): 1440 x 294 px each, plain run 1369 px, end caps ~35 px each, way 0 (own run, 5.6 px/pt, `run_over_widest_use` 1.101). Drawn: upright/sideways/iPad >=88 x 52 pt (Store 115 x 52 pt, widest upright PROPOSAL 180 pt), computer >=123 x 73 px.
  - NEW IN 3.2 (L15): neither tab plate carries a rivet, stud, or gem anywhere; both end in the same cut corners; the selected plate differs from unselected only in its face and line; label stands >= 16 pt from left/right edges in both states; selecting never changes width or moves label.
  - NEW IN 3.2 (Check 12, PROPOSAL for L15): on `tab:selected`, inside the face more than 68 px from any edge of the 1440 x 294 px piece (12 pt at 52 pt high), the plate is plain run only (check 4 holds over the whole inner area), no rivet or stud anywhere, and same cut corners as unselected.
  - NEW IN 3.2 (Check 11, PROPOSAL for L16(b)): cap/run join <= 2 CIE76 dE at narrowest and widest phone use (3 px/pt) for both tabs.
  - `pips:square_filled` and `pips:square_empty`: 180 x 180 px each, fixed (scaled whole), checks 1-3, 6, 7.
- Pilot brief (MEASURED): identical canvas (1536 x 1024), key colour (magenta), paint sizes (tabs 1440 x 294, run 1369, caps ~35; pips 180 x 180). Did NOT forbid rivets/studs on `tab:selected`, did NOT require matching cut corners from unselected, and did NOT have checks 11 or 12.
- Differences: rev 3.2 adds the L15 no-rivet/no-stud + matching-cut-corners rule, check 12 (selected tab inner-face plain run + no studs + corner match), and check 11 (cap/run join <= 2 dE).

---

## (b) Existing Takes Against Revision 3.2 (with Rev 4 Readings)

All rev 4 readings below are MEASURED from `r6/kit/inbox/rev4/ALL-READINGS.md`. Takes not replayed by rev 4 (`K13_t1`, `K13_t2`, `K04W_t1` to `K04W_t4`) are marked with their earlier measured logs and noted as not replayed by rev 4.

### K01 (`panel.frame`)
- **K01 take 1** (`r6/kit/inbox/x_K01_t1`, 1536 x 1024 raw, 1386 x 902 candidate): **NO** (FAIL).
  - Rev 4 readings vs 3.2 limits: Check 1 key FAIL (transparent generator alpha instead of magenta `(255,0,255)`); Check 2 cut FAIL (304 connected pieces vs line 1); Check 3 N/A; Check 4 hollow key coverage 99.58% >= 99.00% PASS, plain runs top 19.07 / bottom 19.38 (line 11.33) and left 11.69 / right 11.89 (line 6.59) PASS, rail marks 0 PASS; Check 5 mirror UNKNOWN (p90 42.91 dE, alpha 2.61%, depth delta 0.053; comparator/lead look owed); Check 6 OCR 0 PASS; Check 7 slices PASS, short side 902 >= 180 PASS; Check 8 delivery UNKNOWN; Check 11 phone join **FAIL** (max 13.16 CIE76 dE vs line <= 2.00).
- **K01 take 2** (`r6/kit/inbox/x_K01_t2`, 1440 x 918 extracted): **NO** (FAIL).
  - Rev 4 readings vs 3.2 limits: Check 1 background PASS (corner spread 3.00 <= 4.00, 16 px frame p99 9.00 <= 12.00, key rgb(251,4,251) in hue band); Check 2 cut PASS (1 piece, 48 px margin); Check 3 fringe PASS (0 key-hue px, 2465->0 dark contour recovered); Check 4 hollow key 99.66% >= 99.00% PASS, runs top 20.35 / bottom 25.08 (>= 11.33) and left 9.82 / right 14.98 (>= 6.59) PASS, 0 rail marks PASS; Check 5 mirror **UNKNOWN** (p90 48.88 dE, alpha 2.74%, depth delta 0.396; comparator/lead look owed); Check 6 OCR 0 PASS; Check 7 slices PASS, short side 918 >= 180 PASS; Check 8 delivery PASS (8 slices); Check 11 phone join **FAIL** (max 13.27 CIE76 dE vs line <= 2.00; every rail join 4.48 to 13.27 dE).

### K04 (`floor.iron`) and K04 Wide Trials
- **K04 take 1** (`r6/kit/inbox/K04_t1`, 1536 x 1024): **YES** (PASS against rev 3.2 as written, which asks 1536 x 1024).
  - Rev 4 readings vs limits: Check 2 whole floor 1 PASS; Check 4 cell-tone 8x6 0.37 <= 5.00 PASS, edge/corner darkening 0.24 <= 4.00 L* PASS, broad seam 0.19 <= 1.20 PASS, salient region 0.00% <= 0.50% PASS; Check 5 far-apart tone 0.22 <= 4.00 PASS, far-apart grain 7.54% <= 28.00% PASS; Check 6 OCR 0 PASS; Check 7 slices PASS.
  - Note: meets 3.2 as written (`1536 x 1024`), though layouts ask up to 2202-2274 px wide (addressed separately by floor trial (b)).
- **K04W take 1** (`r6/kit/inbox/x_K04W_t1`, 2752 x 1536): **NO** (FAIL; not replayed in rev 4 `ALL-READINGS.md`, earlier proved-pack cutter FAIL).
  - Earlier cutter readings: cell-tone 5.746 > 5.000 FAIL, edge darkening 5.621 > 4.000 FAIL, seam 0.205 PASS, salient 0.113% PASS, far-apart tone 2.020 PASS, grain 1.526% PASS, OCR 1 token (tie).
- **K04W take 2** (`r6/kit/inbox/x_K04W_t2`, 2752 x 1536): **NO** (FAIL; not replayed in rev 4, earlier proved-pack cutter FAIL).
  - Earlier cutter readings: cell-tone 16.278 > 5.000 FAIL, edge darkening 4.926 > 4.000 FAIL, salient 9.456% > 0.500% FAIL, far-apart tone 13.987 > 4.000 FAIL, grain 39.024% > 28.000% FAIL, OCR 1 token ("Bak") FAIL, seam 0.331 PASS.
- **K04W take 3** (`r6/kit/inbox/x_K04W_t3`, 1672 x 941): **UNKNOWN under rev 4** (not replayed in rev 4 `ALL-READINGS.md`); earlier proved-pack cutter PASS on all floor lines (cell-tone 0.385, edge darkening 0.214, seam 0.203, salient 0.000%, far-apart tone 0.136, grain 5.139%, OCR 0), but returned 1672 x 941 (narrower than the wide target and shorter than 3.2's 1024 px height).
- **K04W take 4** (`r6/kit/inbox/x_K04W_t4`, 2752 x 1536): **NO** (FAIL; not replayed in rev 4, earlier proved-pack cutter FAIL).
  - Earlier cutter readings: cell-tone 10.021 > 5.000 FAIL, edge darkening 7.117 > 4.000 FAIL, salient 2.227% > 0.500% FAIL, seam 0.603 PASS, far-apart tone 0.338 PASS, grain 0.586% PASS, OCR UNKNOWN (12 s timeout).

### K05 (`floor.parchment`)
- **K05 take 1** (`r6/kit/inbox/x_K05_t1`, 1530 x 969): **YES** (PASS in rev 4).
  - Rev 4 readings vs limits: Check 2 whole floor 1 PASS; Check 4 cell-tone 8x6 2.19 <= 5.00 PASS, edge/corner darkening 1.53 <= 4.00 L* PASS, broad seam 0.46 <= 1.20 PASS, salient region 0.00% <= 0.50% PASS; Check 5 far-apart tone 0.72 <= 4.00 PASS, far-apart grain 1.71% <= 28.00% PASS; Check 6 OCR 0 PASS; Check 7 slices PASS.

### K13 (`button.gold` + `button.iron` together) and split K13a / K13b
- **K13 take 1** (`r6/kit/inbox/x_K13_t1`, 2752 x 1536 raw, 2 pieces): **NO** (not replayed in rev 4; earlier quick readings show proportions 5.30:1 and 5.33:1, far below 3.2's required plain-run-to-height ratios 7.92 and 8.19).
- **K13 take 2** (`r6/kit/inbox/x_K13_t2`, 2752 x 1536 raw): **NO** (not replayed in rev 4; earlier quick readings FAIL check 2 piece count 3-4 vs 2, FAIL check 3 fringe 40,602 shadow px, FAIL check 6 OCR with UI17-1 text bleed).
- **K13a take 1** (`r6/kit/inbox/x_K13a_t1`, `button.gold`, 2022 x 204): **UNKNOWN** (rev 4 result UNKNOWN).
  - Rev 4 readings vs 3.2 limits: Check 1 PASS (corner 2.00 <= 4.00, frame p99 9.00 <= 12.00); Check 2 PASS (1 piece, 75 px margin); Check 3 PASS (0 key-hue px, 4199->0 dark contour recovered); Check 4 PASS (run/height 8.22 >= 7.92, raw 1660/202, 0 interior marks); Check 5 **UNKNOWN** (true cap endpoints not established: inferred 132/230 px, support window 200.4 px); Check 6 OCR 0 PASS; Check 7 PASS (short side 204 >= 180); Check 8 **UNKNOWN**; Check 11 **UNKNOWN** (cannot score join without true cap endpoints).
- **K13a take 2** (`r6/kit/inbox/x_K13a_t2`, `button.gold`, 2024 x 258): **NO** (FAIL).
  - Rev 4 readings vs 3.2 limits: Check 1 PASS (corner 4.00 <= 4.00, frame p99 10.00 <= 12.00); Check 2 PASS (1 piece, 74 px margin); Check 3 PASS (0 key-hue px, 5386->0 dark contour recovered); Check 4 **FAIL** (run/height 6.53 < 7.92, raw 1678/257); Check 5 PASS (mirror p90 8.48 <= 10.00 dE, alpha 0.13% <= 5.00%, cap width delta 0.13 <= 0.15); Check 6 OCR 0 PASS; Check 7 PASS (short side 258 >= 180); Check 8 PASS (3 slices); Check 11 **FAIL** (max 19.75 CIE76 dE vs line <= 2.00 across all phone sizes 120x52 to 361x56 pt).
- **K13b take 1** (`r6/kit/inbox/x_K13b_t1`, `button.iron`, 2752 x 1536 raw): **NO** (FAIL).
  - Rev 4 readings vs 3.2 limits: Check 1 **FAIL** (corner spread 230 > 4.00, frame p99 230 > 12.00); Check 2 **FAIL** (7 pieces vs 1, 216 tiny islands, 0 px margin); Check 3 **FAIL** (67,570 key-hue px); Check 4 **FAIL** (run/height 0.00 < 8.19); Check 5 UNKNOWN; Check 6 **FAIL** (9 OCR hits); Check 8 UNKNOWN; Check 11 UNKNOWN.
- **K13b take 2** (`r6/kit/inbox/x_K13b_t2`, `button.iron`, 1985 x 180): **NO** (FAIL).
  - Rev 4 readings vs 3.2 limits: Check 1 PASS (corner 3.00 <= 4.00, frame p99 10.00 <= 12.00); Check 2 PASS (1 piece, 93 px margin); Check 3 PASS (0 key-hue px, 238->0 dark contour recovered); Check 4 PASS (run/height 10.15 >= 8.19, raw 1827/180, 0 interior marks); Check 5 PASS (mirror p90 7.59 <= 10.00 dE, alpha 0.30% <= 5.00%, cap width delta 0.00 <= 0.15); Check 6 OCR 0 PASS; Check 7 PASS (short side 180 >= 180); Check 8 PASS (3 slices); Check 11 **FAIL** (max 14.87 CIE76 dE vs line <= 2.00 across 120x52, 272x52, 361x52 pt; middle band 14.54-14.87 dE).

### K15 (`tab:unselected`, `tab:selected`, `pips:square_filled`, `pips:square_empty`)
- **K15 take 1** (`r6/kit/inbox/x_K15_t1`, 1536 x 1024 raw):
  - `pips.square_filled` (238 x 239) and `pips.square_empty` (238 x 239): **YES** (PASS on all applicable checks 1-3, 5 pair, 6, 7).
  - `tab.unselected` (1414 x 193): **NO** (FAIL). Passes checks 1-8 (run/height 6.92 >= 4.66, mirror p90 8.28 <= 10.00, short side 193 >= 180), but **FAILS Check 11** phone join (max 7.96 CIE76 dE vs line <= 2.00 across 88x52 to 180x52 pt).
  - `tab.selected` (1414 x 193): **NO** (FAIL). Passes checks 1-4 (run/height 5.37 >= 4.66), 6, 7; Check 5 mirror **UNKNOWN** (inferred caps 113/270 px, support 147.2 px); Check 8 UNKNOWN; Check 11 UNKNOWN; **FAILS Check 12** selected tab whole inner face plain (778 px vs line 1324 px; passes 0 studs and 1.46% <= 5% cut-corner match).
- **K15 take 2** (`r6/kit/inbox/x_K15_t2`, 1670 x 941 raw):
  - `pips.square_filled` (247 x 247) and `pips.square_empty` (247 x 247): **YES** (PASS on all applicable checks).
  - `tab.unselected` (1568 x 166): **NO** (FAIL). Passes checks 1-6 (run/height 8.15 >= 4.66, mirror p90 7.51 <= 10.00), but **FAILS Check 7 size floor** (166 < 180 px), Check 8 UNKNOWN, and **FAILS Check 11** phone join (max 3.20 CIE76 dE vs line <= 2.00; 115x52 pt right join bottom band 3.20 dE, 88x52 pt right join bottom band 3.00 dE).
  - `tab.selected` (1568 x 166): **NO** (FAIL). **FAILS Check 7 size floor** (166 < 180 px); Check 5 mirror UNKNOWN (inferred caps 455/294 px); Check 8/11 UNKNOWN; **FAILS Check 12** whole inner face plain (791 px vs line 1490 px) AND **FAILS Check 12** no rivet/stud (2 stud candidates at `30/63/23/20` and `1514/62/23/22`; cut corners 0.66% <= 5% PASS).

---

## (c) Revision 3.2 Checks vs Cutter Revision 4

| 3.2 Check | Does rev 4 measure it? | Same limit? | Notes (MEASURED in `KIT-PARTS.md` sec 6 and `rev4/README.md`, `ALL-READINGS.md`) |
|---|---|---|---|
| 1. Background: 4 corners one colour, asked key | Yes | Extended | 3.2 states qualitative rule. Rev 4 quantifies: corner medians spread <= 4.00 RGB, 16 px frame p99 <= 12.00 RGB, measured key in asked hue band. |
| 2. Cut: remove key, piece count equals asked | Yes | Extended | Rev 4 checks connected piece count == asked, plus tiny non-key islands == 0 and canvas margin > 0 px (does not enforce 3.2's 48 px painter margin as a hard cutter fail). |
| 3. Fringe: no pixel of piece in key hue band | Yes | Extended (PROPOSAL) | Rev 4 keeps bright key-hue gate (0 px) and adds a dark-contour key gate (within 4 px of silhouette/holes, S>=0.55, max channel 8..76) with RGB-only neighbor recovery (donor >=4 px inside, <=8 px away). |
| 4. Plain run (or floor even light, no objects) | Yes | Extended | Plates/borders: ratio `run / height` >= ordered `run / height`, plus 0 confirmed interior/rail marks, plus hollow-middle key coverage >= 99.00%. Floors: 8x6 cell-tone <= 5.00 dE, edge darkening <= 4.00 L*, broad seam <= 1.20 dE/px, salient region <= 0.50%. |
| 5. Mirror: plate end caps match; 4 border corners match | Partial | Extended | Plates: low-pass p90 <= 10.00 dE, alpha <= 5.00%, cap width delta <= 0.15 height; prints UNKNOWN if cap endpoints lack support. Borders: rev 4 prints **UNKNOWN** for painted corner acceptance (comparator + lead 1:1 look owed). Also adds tab-pair size/silhouette match (<= 5 px, <= 3% alpha) and floor far-apart crop tone (<= 4.00 dE) and grain (<= 28%). |
| 6. Reading check (OCR: no letters/numbers) | Yes | Same (0 hits) | 0 confirmed OCR hits via Tesseract. |
| 7. Slices: measured in extracted piece | Yes | Extended | Exports native half-open px boundaries, plus adds keyed short-side size floor >= 180.00 px (from 3.2 sec 8). |
| 8. Deliver what sec 8 names per way | Partial (diagnostic) | N/A | Rev 4 exports diagnostic slice files (3 for plates, 8 for hollow borders) when bounds/size permit; explicitly marked diagnostic, not acceptance. |
| 9. Way 1: mirrored-at-middle join <= neighbouring column change | No (N/A on pilot) | Not run | Pilot parts are ways 0 and 4 only; rev 4 marks Check 9 N/A for the pilot. |
| 10. Way 3: row stability + cap join | No (N/A on pilot) | Not run | Pilot parts are ways 0 and 4 only; rev 4 marks Check 10 N/A for the pilot. |
| 11. Join of cap and run at phone size (L16(b)) | Yes | Same (<= 2.00 CIE76 dE) | Same 3-band middle-half, 1-column-to-next, +/-2 pt (+/-6 px at 3 px/pt), <= 2.00 dE limit. Rev 4 adds 80% opaque row requirement per band and does NOT auto-retry by moving the slice line further into the plain run (which 3.2 check 11 says to try first before repainting). |
| 12. Selected tab (L15): no rivet/stud, plain inner face > 68 px from edges, same cut corners | Yes | Same + scaled | Crops `ceil(68 * h / 294)` on all 4 sides, runs Check 4 over full inner width, runs whole-plate stud detector (0 candidates), and checks 4 cut corners vs unselected (<= 5% alpha mismatch PROPOSAL). |
| 13. Two tries same way at most (LR229) | Stated only | N/A | Not a pixel test; `ALL-READINGS.md` records it as STATED. |
| 14. Icons cut from passed sheets: fringe test | No (N/A on pilot) | N/A | Marked N/A in pilot packet (no icons cut from approved sheets). |
| Extra pilot proof 1: way 2 `button.iron` from `floor.iron` side-by-side | No | Not in rev 4 | 3.2 sec 6 asks for this code proof; not part of `kitcut7.py` rev 4. |
| Extra pilot proof 2: way 4 `panel.frame` over `floor.iron` at iPad/computer | No | Not in rev 4 | 3.2 sec 6 asks for this code proof; not part of `kitcut7.py` rev 4. |

### Summary of mismatches
- **Checks 3.2 names that rev 4 lacks or cannot pass yet**:
  1. Check 5 painted-corner acceptance on hollow borders (`panel.frame` stays `UNKNOWN` pending known-bad comparator + lead 1:1 look).
  2. Check 11's automatic first remediation ("first cut again with the slice line moved further into the plain run, so that the cap ends in plain metal") before failing for repaint.
  3. Checks 9 (way 1), 10 (way 3), and 14 (icon sheet cuts) — marked N/A in the pilot bundle.
  4. The two extra pilot code proofs in 3.2 section 6 (way 2 `button.iron` comparison and way 4 `panel.frame` composition).
- **Checks rev 4 measures that 3.2 does not explicitly name as cutter lines**:
  1. Check 1 numeric thresholds (corner spread <= 4.00 RGB, 16 px frame p99 <= 12.00 RGB).
  2. Check 2 tiny non-key islands (== 0) and canvas-touch margin (> 0 px).
  3. Check 3 dark-contour key-hue gate and automated RGB-only neighbor recovery.
  4. Check 4 hollow-middle key coverage (>= 99.00%), interior/rail mark counts, and the six numeric floor uniformity thresholds (8x6 cell-tone <= 5.00 dE, edge darkening <= 4.00 L*, broad seam <= 1.20 dE/px, salient region <= 0.50%, far-apart tone <= 4.00 dE, far-apart grain <= 28.00%).
  5. Check 5 tab-pair width/height delta (<= 5.00 px) and aligned silhouette mismatch (<= 3.00% alpha), plus cap-endpoint support gate.
  6. Check 7 keyed short-side size floor (>= 180.00 px) as a cutter gate (3.2 states 180 px as a painting floor in sec 8, not in check 7).

---

## (d) Quoted Changes from `CHANGES.md` (Pilot Revision to 3.2)

The pilot brief (`r6/kit/KIT-PILOT-BRIEF.md`, 1:59 AM MT) used version 3 (it cites `KIT-RULINGS.md` LR-K1/LR-K2 and `RULINGS-3.md` G21/G22; `CHANGES.md` notes under Version 2 to version 3: "K01, K04, K05, K13 and K15 are as version 2 sent them (checked by script: same pieces, same paint sizes)").

### Quoted from `game/references/kit/CHANGES.md` — Version 3 to 3.1
> "Labels and words only. No picture, K number, paint size or piece name changed (checked by script against `kit_parts_v3.json`). Counts are those of version 3."
> - "1 | `node`: drawn 52 to 56 pt on the phones (was 48 to 56)."
> - "2 | `ribbon.caption`: at least 36 pt high; it grows to keep 8 pt above and below its words (was 36 to 64 and the like, by eye)."
> - "3 | `scroll`: widths now carry their units and cite I11 (6 pt phones, 8 pt iPad, 12 px computer; 12 is on purpose, not 1.40 times)."
> - "4 | `button.danger` (by code): the test is now the mean of the face within CIE76 dE 2 of `#CC2C16` (was dE 5)."
> - "5 | Icons on buttons: a worded button in a menu carries no icon; in a run the six repeated choice tools (Skip, Reroll, Hold, Banish, Redraw, Retry) carry their icon before the word, the same drawing as the stat's icon on Pause."
> - "6 | The spare of a run is now one figure, worked out once by the script and written to one decimal in every place (`spare_percent` in `kit_parts.json`); `run over widest use` is written to three decimals. ... `button.iron` normal 6% and 7%, now 6.5% ... No run, paint size or way changed."

### Quoted from `game/references/kit/CHANGES.md` — Version 3.1 to 3.2
> "Labels, words and tests only. No picture, K number, key colour, canvas, piece name, paint size, way, run, spare, state, count or icon differs from 3.1: checked by script against `kit_parts_v31.json`, its labels swapped first."
> - "1 | Labels: every working label in every line the script writes is now its final ruling number (LR238 to LR246, LR301, LR308, LR312, LR314)."
> - "2 | `tab`, selected plate: painted with no rivet or stud; its ends are the same cut corners as the unselected plate (one look for one control; the main button keeps its rivets). Paint size, run and picture are as they were: 1440 x 294 px, run 1369 px, K15."
> - "3 | `tab`, both states: the label stands 16 pt or more from the plate's left and right edges; selecting never changes a tab's width or moves its label; a row that cannot give that becomes a grid of fewer columns with equal cells."
> - "4 | `badge`: its word grows with Text size (12, 15, 18 pt) and the plate with it: 20, 25, 30 pt high on the phones at 100, 125, 150%; 24, 30, 36 pt on the iPad; the computer in proportion. Paint size unchanged (1340 x 180 px, run 1196 px, K30)."
> - "5 | Section 6, the painter: the line for a pair gains the words for the tab pair (no rivet, stud or gem on either plate; the same plain cut corners; the gold plate differs only in its face and its line)."
> - "6 | Section 6, the cutter, new check 11 (the two last checks are now 13 and 14): where a cap meets the plain run there is no edge the eye finds at phone size, for every piece with a run. The measure is a PROPOSAL: one column against the next, in three bands of rows, within 2 pt of the join, CIE76 dE 2 or less."
> - "7 | Section 6, the cutter, new check 12: the selected tab plate has no rivet or stud (PROPOSAL for the test: inside the face, more than 68 px from any edge of the 1440 x 294 px piece, 12 pt at 52 pt high, the plate is plain run only). K15's look is UNKNOWN to me, so both cases are written: K15 stands if its selected plate passes; if not, the selected plate is painted again at the same size on the same picture."
> - "8 | Section 7: one new settled line (tabs, badge, join). Three new open lines at the end: K15's selected plate; the badge's px per pt at Text size 150%; the join measure is tried on one pair only."

---

## (e) What Has to Be Drawn Again and Method History (LR229)

LR229 rule (STATED): two tries the same way is the limit; if the second fails, the method must change. Check 11 also states: "A piece that fails is first cut again with the slice line moved further into the plain run, so that the cap ends in plain metal; if it still fails it is painted again (two tries, LR229)."

1. **K04 (`floor.iron`) — NO REPAINT NEEDED for rev 3.2 as written.**
   - Earlier takes: `K04_t1` (default model, 4:3, UI17-1 whole sheet) -> PASSES rev 4 on every line at 1536 x 1024.
   - Wide trials: `K04W_t1` & `K04W_t2` (2 tries: `nano_banana_pro`, 16:9, whole UI17-1 -> both FAIL); `K04W_t3` (method changed: default model, 16:9, 68x280 bare-iron crop -> PASSES floor lines at 1672 x 941, not wide enough); `K04W_t4` (method changed: `nano_banana_pro`, 16:9, 68x280 crop -> FAIL). Next step for wide floor is already built in floor trial (b) (`r6/kit/proofs/floor-b/`): code enlargement vs 2x model enlargement cropped by code, both PASSING `kitcut7` at 2274 x 1422, awaiting Planner look.

2. **K05 (`floor.parchment`) — NO REPAINT NEEDED.**
   - Earlier take: `K05_t1` (default model, 4:3, UI17-1) -> PASSES rev 4 on every line.

3. **K15 pips (`pips.square_filled`, `pips.square_empty`) — NO REPAINT NEEDED.**
   - Both `K15_t1` (238 x 239) and `K15_t2` (247 x 247) PASS every applicable rev 4 check.

4. **K01 (`panel.frame`) — TRY SLICE-LINE SHIFT / WAY 3 FIRST; DO NOT PAINT A 3RD TIME THE SAME WAY.**
   - Method history:
     - `K01_t1`: default model, 4:3, `background=auto` (unset), UI17-1 -> FAIL (transparent alpha, 304 pieces, join 13.16 dE).
     - `K01_t2`: default model, 4:3, `background=opaque`, UI17-1 -> PASSES checks 1-4, 6-8; Check 5 mirror UNKNOWN (comparator/lead look owed); FAILS Check 11 phone join (max 13.27 dE).
   - LR229 reading: two full-frame generation tries on default model with UI17-1 are used. Before any repaint: (1) check 11 says move the slice line further into the plain run first; (2) resolve Check 5 corner comparator/lead look on `K01_t2`; (3) if join still fails after moving slice lines, 3.2 check 13 specifies changing method — keep `K01_t2`'s corners and make the four straight edges by way 3 (cross-section + `floor.iron` grain) or change painting method/model.

5. **K13b (`button.iron`) — TRY SLICE-LINE SHIFT ON `K13b_t2` FIRST; IF IT STILL FAILS, MOVE TO WAY 2 (DO NOT REPAINT THE SAME WAY).**
   - Method history:
     - `K13_t1` & `K13_t2`: 2 tries together (`nano_banana_pro`, 16:9, UI17-1) -> both FAIL -> method changed to split (`K13a` / `K13b`).
     - `K13b_t1`: split alone, `nano_banana_pro`, 16:9, UI17-1 -> FAIL (background, count, fringe, run, OCR).
     - `K13b_t2`: split alone, default model, 16:9, `background=opaque`, UI17-1 -> PASSES checks 1-8 (run/height 10.15 >= 8.19, mirror 7.59 dE, 180 px height); FAILS ONLY Check 11 phone join (14.87 dE).
   - LR229 reading: `K13b_t2` has 1827 px of plain run (wide spare). First test moving the slice line further into the plain run per check 11. If it still fails check 11, check 13 directs keeping `K13b_t2`'s passing caps and rebuilding its face by way 2 (cropped from `floor.iron` matched to tone) — which also serves extra pilot code proof 1.

6. **K13a (`button.gold`) — NEEDS METHOD CHANGE (SLICE-LINE SHIFT ON `K13a_t1` OR WAY 2 / NEW METHOD; TWO SPLIT TRIES ALREADY USED).**
   - Method history:
     - `K13_t1` & `K13_t2`: 2 tries together (`nano_banana_pro`) -> both FAIL -> split.
     - `K13a_t1`: split alone, default model, 16:9, `background=opaque`, UI17-1 -> PASSES checks 1-4 (run/height 8.22 >= 7.92), 6, 7; Check 5 mirror UNKNOWN (cap endpoints not established), Check 11 UNKNOWN.
     - `K13a_t2`: split alone, default model, 16:9, `background=opaque`, UI17-1 (wording edited, no "hammered") -> FAILS Check 4 (run/height 6.53 < 7.92) and Check 11 (join 19.75 dE).
   - LR229 reading: two tries on `K13a` alone with the default model + UI17-1 are used. Do NOT paint a third `K13a` the same way. Either inspect/re-slice `K13a_t1` (which passed run/height 8.22) or change method (way 2 face from `fill.goldleaf` / different reference or edit of `K13a_t1`).

7. **K15 tabs (`tab.unselected` and `tab.selected`) — MUST BE DRAWN AGAIN BY A CHANGED METHOD (L15 + CHECK 11/12).**
   - Method history:
     - `K15_t1`: all 4 pieces on one picture, default model, 4:3, `background=opaque`, UI17-1 -> `tab.unselected` FAILS Check 11 (7.96 dE); `tab.selected` FAILS Check 12 inner-face plain run (778 < 1324 px) and Check 5/11 UNKNOWN.
     - `K15_t2`: all 4 pieces on one picture, default model, 4:3, `background=opaque`, UI17-1 (no "hammered") -> both tabs FAIL Check 7 size floor (166 < 180 px), `tab.unselected` FAILS Check 11 (3.20 dE), `tab.selected` FAILS Check 12 (inner run 791 < 1490 px AND 2 stud candidates).
   - LR229 reading: two tries of all 4 pieces together on default model + UI17-1 are used (both painted before L15's no-rivet/cut-corner rule). Pips already PASS. Next try MUST change method:
     - Split tabs apart from pips (only the 2 tabs on one picture, giving room well above 180 px height — or edit `K15_t1` per 3.2 check 12's PROPOSAL: hand in `K15_t1` to repaint `tab.selected` without rivets/studs and with plain inner face and matching cut corners, while re-slicing `K15_t1`'s `tab.unselected` further into its plain run to see if Check 11 drops <= 2 dE).
