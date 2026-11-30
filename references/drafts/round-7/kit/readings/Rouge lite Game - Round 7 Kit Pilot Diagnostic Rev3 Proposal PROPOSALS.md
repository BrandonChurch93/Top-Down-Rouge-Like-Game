# Round 7 painted finder: proposals, not changed gates

2:41 AM MT. MEASURED under kitcut7-r3 unless marked PROPOSAL. These are diagnostics, not official cuts, approvals, new art, or a retake order. The current cut results and every threshold are in diagnostic_readings.md. The finder folders show exactly the current accepted strip, the actual flipped regions and their overlay, and which boxes the current text reader called letters. The current finder treats a zero run as two half-plates when scoring mirror; that score does not measure the actual caps. The section 6 words, reading, line, tolerance and verdict are in each raw take's table.

## Check 4, low change along its length

PROPOSAL: Keep the ordered length divided by the ordered height or rail depth. Detect sustained deviations after Gaussian pooling along the run (horizontal sigma 0.14 times piece height; cross-axis sigma 0.025), rather than voting against the center at every grain peak. Compare the middle 70% of depth with the center band, median across the profile. Proposed local line is 9 Lab units or 2.5% alpha-profile change for at least three consecutive columns. Independently stop at a compact high-contrast end ornament: within the outer 8.5% of each end, at least 12 L* high-pass contrast, both axes at least 4.5% of height and area at least 0.2% of height squared. Those values separate the iron's fine hammered texture from a rim, end rivet, cap or sustained field drift in this pilot, not a general tolerance for all art. Remeasure before adoption on both tabs and the frame.

MEASURED candidate results:

| Source piece | Candidate plain px / solid height px | Ordered line | Candidate indication |
|---|---:|---:|---|
| K13b t2 iron, must-pass run control | 1827/180 = 10.150 | 1475/180 = 8.194 | Pass |
| K13a t1 gold | 1660/202 = 8.218 | 1465/185 = 7.919 | Pass length; detected cap ends suspect |
| K13a t2 gold | 1678/257 = 6.529 | 1465/185 = 7.919 | Fail, even at this cleaner run |
| K13 t1 gold half, must-fail shape control | 1461/478 = 3.056; entire piece only 2548/478 = 5.331 | 7.919 | Fail, independent of finder details |
| K13 t1 iron half, must-fail shape control | 2121/472 = 4.494; entire piece only 2526/472 = 5.352 | 8.194 | Fail, independent of finder details |
| K15 t1 unselected / selected | 1328/192 = 6.917; 1031/192 = 5.370 | 1369/294 = 4.656 | Both pass this length line; selected cap boundaries uncertain |
| K15 t2 unselected / selected | 1345/165 = 8.152; 819/165 = 4.964 | 4.656 | Length can pass; 166 px extracted short side still fails the separate 180 px line |
| K01 t2 top / bottom / left / right | 973/48, 1204/48, 481/49, 719/48 | 1224/108 horizontal, 712/108 vertical | Candidate finds usable paths; rough dark patches can be mistaken for ends; require exact native check before acceptance |

No recommendation to widen the ordered ratio. The independent enlarged clean synthetic still fails: 2735/489 = 5.593 against 7.919 although the old absolute-px line would pass. K15 selected t2 and K01 need tighter fixtures for the cap and edge endpoint uncertainty, not relabelled approvals.

## Check 5, match when one is flipped

PROPOSAL: Compare equal-depth crops of actual caps or actual corners, after flip; do not score a fabricated half-plate or corner if Check 4 did not locate it. First score alpha-shape mismatch at p50 opacity, proposed 5% for caps (same as now), then normalized cap-width difference, proposed 0.15 times piece height. Finally compare the 90th percentile Lab distance after removing subgrain variation with Gaussian sigma 4.5% of piece height over the actual overlap (exclude the very outer antialias). Proposed colour line 10 Lab units retained from the current cut, but measured on actual low-pass caps instead of half-plates. These numbers detect different shape, placement or material, not each hammered fleck. A boundary pinned by an apparent face shadow rather than a physical cap should read UNKNOWN and go to a native look.

MEASURED must-pass real control K13b t2: actual candidate caps 79/79 px, 0.296% silhouette mismatch, and 7.488 low-pass p90 Lab. Real must-fail comparator K13 t2 fragment 03: the left contains the coin ornament and the right a painted number, not a matched cap pair. Candidate inferred depths 153/42 px, difference 0.645 times height, so the width line rejects it even though its shared shallow colour crop reads 8.791. This fragment also fails its own picture count and letter checks; it is a cap comparator, not a would-be kit part. K13a t1's face shifts at the right and gives 132/230 px despite similar-looking rivets (0.480 times height, colour 7.332). That is an unresolved endpoint problem, not proof of physically unmatched caps. K15 t1 unselected reads 43/43 px, 0.967% mismatch, and 8.339 Lab; K15 t1 selected has uneven field tone and its detected endpoints cannot establish symmetric caps yet. For K01 use four true corner samples and a known bad real corner comparator before resetting the four-corner line; the current full-half comparison is not evidence.

## Check 6, a reader finds no letters or numbers

PROPOSAL: Whole-picture OCR is a suspect finder, not a count of readable letters on grain. Accept a confirmed hit when the same token recurs in two different probes at substantially the same box (65% of smaller box, at least one confidence 55), or when a compact high-contrast connected glyph in the opaque face is read in an isolated single-glyph pass at confidence 55. For that second route the proposal uses local residual 37 grayscale levels, vertical extent 12–66% of piece height (min 14 px), aspect 0.25–1.35, bounding-box coverage 13–72%, and ignores the outer framed zones for this narrow probe only. Any unresolved isolated whole-image reading outside these ranges is evidence for review, not a fail and not proof of no writing. An unavailable reader remains UNKNOWN. Do not remove the whole-image suspect list. Planned wording: zero confirmed characters, and review any legible suspect despite classifier confidence.

MEASURED ground truth: the untouched K13b t2 iron face has no visible lettering. Whole-image OCR calls its top-left bevel A at 43.8 confidence and a tiny edge texture Se at 37.2; both fail confirmation. Candidate compact probe finds zero inside. Real must-fail K13 t2 fragment 03 plainly carries 1,284, and the proposed check detects 1, 2, 8 and 4 at 89–97 confidence. The non-kit K13b t1 also visibly carries lettering. On a separate code diagnostic with a deliberately imposed A over the real K13b t2 iron grain, whole-image OCR misses the placed letter but the proposed compact probe reads the actual A at 96.77. The A diagnostic is an evidence overlay, not kit art. Other held clean single-source pieces considered in this sample yielded no compact confirmed OCR token. The original synthetic A remains a must-fail control too; the narrow size/contrast probe is not a proof against all tiny or low-contrast lettering.

## Floors and references

The numeric floor lines 4 L*, 5 delta E, 1.2 delta E per px, 0.5% area, 4 delta E and 28% grain spread are cutter PROPOSALS. Each reason is printed in the per-take reading. Under root's separate 1.0 L* / 16 px criterion K04's entire 1536×1024 passes the crop evenness test. K05 raw top reads −2.606 L*, 64 px top inset −0.742, and its globally largest native edge-safe crop is [6,55,1536,1024), 1530×969. Its four boundary readings are −0.975, −0.921, −0.975 and −0.570 L*. The raw remains whole. Its raw floor tone and grain metrics all pass proposed lines; current OCR is a separate failure.

K01 t1's own alpha is not cleaner as delivered: nonzero-alpha extraction has 304 connected components of at least nine px, only one main frame, against one connected K01 t2 keyed frame. Check 1 fails by design. This is a comparison of two delivered takes, not a claim about an alternative key cut on identical K01 t1 pixels.

The order specifies UI17-1 boxes for the frame, the two floors and the two full-size button plates. It specifies separate pilot parts.json boxes for the tabs and pips, not UI17-1 matching parts. Those comparisons are UNKNOWN against UI17-1; no mismatched proxy was substituted. The look records are not gates.
