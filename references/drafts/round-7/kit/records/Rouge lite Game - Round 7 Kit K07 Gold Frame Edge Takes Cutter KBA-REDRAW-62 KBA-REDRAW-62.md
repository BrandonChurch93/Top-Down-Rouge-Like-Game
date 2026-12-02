# KBA-REDRAW-62 · ROOT ONLY

MEASURED: The attached gold-frame PNG faults at the top edge only under the proved edge test. Its top nine-slice run has 236 ink pixels in 78 runs. The whole row has 265 ink pixels in 85 runs. Both takes clear the edge fault. The older cut verdict stands; the resized fringe flags are separate and neither take clears them.

## Proved before reading the attachment

PROPOSAL: An ink pixel is any pixel with alpha greater than zero, regardless of RGB; a run is a contiguous interval on one line. The line faults if it has at least three ink runs and fewer than 60% as many ink pixels as the next inward line in the same span. A deliberately clear line with underlying support passes this narrow test. Without inward support it is not judged. Count the whole edge and the straight nine-slice span separately. This does not test joins, pixels off the line, or where the ink came from.

MEASURED: Before opening the target, must-pass continuous ink counted 11 pixels in one run against 11 inward, and must-pass clear counted 0 in 0 against 11 inward. The must-fail counted 5 in 3 against 11 inward, including one alpha-1 pixel and excluding a planted pixel outside the run span. Half-open fixture runs were [2,4), [5,7), [9,10). The placed failure was also recovered on each of the other three orientations. Exactly 60% and two runs are pass boundaries; absent inward support is not judged. A planted one-code change in a retained RGB or alpha channel was detected by the respective cut proof.

## Attachment and takes

MEASURED: In this table, each pair is ink pixels / ink runs. The top rail is x in [39,1152) on all three. Whole means the full outside row or column; rail means the straight part between the stated corner slices.

| File | Top whole / rail | Bottom whole / rail | Left whole / rail | Right whole / rail |
|---|---|---|---|---|
| Attached | 265/85 and 236/78, fault | 1171/3 and 1113/1, passed | 511/3 and 456/1, passed | 511/3 and 456/1, passed |
| A · clear top row | 0/0 and 0/0, passed | 1171/3 and 1113/1, passed | 511/3 and 456/1, passed | 511/3 and 456/1, passed |
| B · cut top row | 1173/3 and 1113/1, passed | 1171/3 and 1113/1, passed | 511/3 and 456/1, passed | 511/3 and 456/1, passed |

MEASURED: This confirms his 78 and root’s figures. The attached whole top has first and last ink at x=9 and x=1181 inclusive. Its rows 1–4 read 1173/3, 1175/3, 1178/2, 1180/2. The attached top has only 265/1173 of the inward support across the whole line and 236/1113 across the rail. B moves former row 1 to row 0; its inward line holds 1175 whole and 1113 within the rail.

MEASURED: A is 1191×531 with all 1191 row-0 samples exactly (0,0,0,0). Exactly 266 RGBA tuples change, all on row 0: 265 ink pixels and the alpha-zero sample at x=10 that had RGB (0,0,1). All 631,230 other pixels keep all four channels. B is 1191×530; each of its 631,230 RGBA tuples equals the attached pixel at (x,y+1). Both comparisons used the two PNG files read back from disk, including all transparent RGB. The attachment stayed byte-for-byte unchanged. An independent run using consecutive groups rather than differences recovered the same edge counts and retained-pixel equality.

STATED: The plan has picture-pixel L/T/R/B 39/38/39/37 and a 9 pt edge. A keeps that and has one clear row inside its 38 px top slice. B would use 39/37/39/37 with the same 9 pt edge; shift the old horizontal slice lines up one row. Both have a 1113×456 inner source rectangle. The plan reads here are source-grid geometry, not verification of rendered edges at 9 pt.

MEASURED: The bound landing-2 paint had 1171 ink pixels in row 0. Between it and the attachment, 906 row-0 pixels became zero RGBA and the 265 survivors kept their RGBA. No other row differs. Medians were (51,1,29,255) for survivors, (53,1,33,255) for those removed, and (94,45,4,255) immediately under survivors. Two survivors, x=9 and x=1181, sit over alpha zero. UNKNOWN: Those colors do not prove the ink’s origin.

## Cut checks

MEASURED: The TSV gives one line per check per PNG, separate fixture rows, and separately bound original cut rows. On the paint grid, the P5 actual-run T4 thirds and 24 px end/middle comparisons all pass at 3.0 dE: largest 2.8061 for thirds and 2.9318 for the windows on each PNG. The top thirds are 1.0635 on the attachment, 0.5317 on A, and 0.5317 on B. The median thickest band stays 21 px. LONG width/height is 56.7143/25.2857 bands on the attachment and A, 56.7143/25.2381 on B, against 52.5/23.5. Both previously named 1083×288 and 1083×480 boxes have one-run room on each PNG; no new compositor was run. On all three, the plan slices have eight supported border cells, the alpha ≥128 body is connected, and the exact-clear enclosed well has 558,287 pixels. Frozen OCR finds zero confirmed hits on each, not proof of no letters or permission for an eye verdict.

MEASURED: At the original keyed/locked stage the bound stock report recorded zero visible and zero dark fringe. On the already resized paint grid, applying the corresponding formulas as diagnostics flags the same 280 visible candidates, 483 dark contour candidates, and 470 after the separate KG22 C* ≥8 floor in the attachment, A, and B. These are diagnostic faults against zero on the resize, not new locked-stage verdicts. The retained masks agree exactly, even after shifting B back; none of those candidates was on the attached row 0. The earlier resized landing-2 paint measured 280 / 515 / 502 before the partial clearing. The code creates no fringe recovery.

MEASURED: On the bound original keyed source, the old T2 ground check had zero qualifying patches beyond 6 px, T6 margins were 68/48/68/49 px against 40, and native paint-height reading was 759/480. The old native LONG was 56.7333/25.3, the largest original T4 thirds value was 2.7522 and largest 24 px value 2.7197. The original Stock Size floor was 759 against 180. None of the three scaled PNGs re-judges original raw background, raw extraction, native source floor, locked fringe, or the ≥25 px matched screen T2. UNKNOWN: Separate later true sizes, actual screen/ground T2, paint-corner look, and cap joins. The stock wrapper was fixed-input; no new eight-slice file export, Way 1/3, mirror, or selected-tab check applies. I previously saw the R1.3c frame. This job was by code only and adds no eye or blind verdict.

PROPOSAL: Prefer A for this edge mend, and keep B as its separate take. Both remove the 78-run fault and leave all 631,230 retained pixels exact, neither improves the shared resized fringe diagnostic, and A alone keeps the stated picture size and top slice. Do not treat A as an all-checks pass or clear the shared diagnostics by comparison. A pick is not an approval.

## Mail 31 point 6

STATED: These are changes to the rounded page-edge model in my earlier hand-ins. Near and far edges are rounded separately in whole pt, halves up, then multiplied by the device scale. The scratch rasters, pre-page seam readings and hashes do not change; the change is not a browser reading.

- STATED: REDRAW-59 line 203, Dread upright floor 157.5×16 pt: [597,557]–[1070,605] becomes [597,558]–[1071,606]; modeled extent 473×48 becomes 474×48, scratch 472×48.
- STATED: REDRAW-59 line 237, Turn Knight iPad LT 46.5×29 pt: [1694,2111]–[1787,2169] becomes [1694,2112]–[1788,2170]; modeled extent 93×58 becomes 94×58, scratch 93×58.
- STATED: REDRAW-59 line 249, Turn Knight iPad RT 46.5×29 pt: [1694,2249]–[1787,2307] becomes [1694,2250]–[1788,2308]; modeled extent 93×58 becomes 94×58, scratch 93×58.
- STATED: REDRAW-59 line 294 and REDRAW-60 A line 43, Abandon upright saved-run panel 323×121 pt: [105,548]–[1074,911] becomes [105,549]–[1074,912]; modeled extent and scratch both stay 969×363.
- STATED: REDRAW-59 line 300 and REDRAW-60 A line 68, Abandon upright Resume-card panel 343×340.5 pt: [75,687]–[1104,1709] becomes [75,687]–[1104,1710]; modeled extent 1029×1022 becomes 1029×1023, scratch stays 1029×1022.
- STATED: REDRAW-59 line 336, Pause upright Sunderlance slot 83.5×83.5 pt: [147,1460]–[398,1710] becomes [147,1461]–[399,1710]; modeled extent 251×250 becomes 252×249, scratch stays 250×250.

STATED: The old matching-extent readings for the two iPad trigger rows no longer hold under the corrected model. The shifted 323×121 pt panel still matches the scratch extent; the other five modeled extents differ from their scratch rasters. UNKNOWN: Live resampling, actual browser placement, and rendered clip. The authored no-window/no-amount-clip readings for the panels are unchanged; REDRAW-60 B is a separate record.

STATED: The two pips pictures are used edge to edge. Neither was opened or cut. The twelve later composed reads did not start.

## Package

STATED: The six files are the two separately named PNGs, this note, the TSV, `kba_redraw62.py`, and `SHA256SUMS`. The bound attached PNG is 96,229 B, A 95,471 B, and B 95,464 B. The command `PYTHONDONTWRITEBYTECODE=1 python kba_redraw62.py --prove` runs the controls without opening the art. The production runner takes `--input`, `--prior-paint`, and `--out`; it reads the bound P5 receipt beside the prior paint, with optional paths for the two prior scratch reports. A repeat verifies an existing take and never replaces it. No generator, paint, Git, or game-path write was used.
