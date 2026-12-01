# Rouge lite Game — KBB33 (knight_builder_b)

A proposal only. Nothing in game/references/kit/kit_parts.json is edited; every trial uses my own copy of the parts file. Pictures only. A count is not an approval, and only Brandon approves a look. Clock (America/Boise, MT): trials laid and read 18:12–18:30, note 18:32, Mon 30 Nov 2026. Reader: kbb32r1_read.py (the kbb32 spec 5ad19ff6… plus the must-fail guard from KBB32-r1). Every trial lay has its own true under-layer (the same lay with the frame part clear).

## (a) card.frame.cosmetic.1, .4 and .6 — the 29 px slice

### How far the corner art reaches (MEASURED, kbb33_reach.py, kbb33-a-reach.tsv)
Along each edge, the reach is the last px from the corner where the corner art differs from the plain run by more than the seam tolerance. The plain run is the run median; the difference is the mean |RGBA| difference over the painted band; the tolerance is 12 of 255 (A_C).

| part | painted band | reach per edge end (px) | max | median | slice now |
|---|---|---|---|---|---|
| cosmetic.1 | 57–60 px | 207, 85, 84, 84, 197, 208, 86, 84 | 208 | 86 | 29 |
| cosmetic.4 | 63–65 px | 116, 87, 126, 148, 171, 86, 115, 135 | 171 | 121 | 29 |
| cosmetic.6 | 64–66 px | 107, 107, 143, 105, 109, 112, 110, 112 | 143 | 110 | 29 |

- For comparison (MEASURED): cosmetic.2 max 89 against its slice of 90, cosmetic.3 87 against 89, and cosmetic.5 96 against 97.
- The count is noisy (MEASURED): the run's own q95 spread is 9–11 of 255, close to the 12 tolerance, so single ends such as 207/208 may be paint texture rather than corner art. The median is the steadier number.
- MEASURED: the painted band itself (57–66 px) is about twice the 29 px slice, so the 29 px slice cuts through the band and through the corner art.
- STATED: KIT-PARTS.md line 132/463 says the corners are "about 64 px", with 592 px plain edges at 720.

### Trials (MEASURED, kbb33-a-trials.tsv; 15 lays: L24–L28, L39–L43, L49–L53)
| trial | slice (px) | slice_pt | drawn scale | lays fault | seams passed / fault / tie / not judged (of 120) |
|---|---|---|---|---|---|
| r1, as filed | 29 | 9 | 0.31–0.93 | 15 | 0 / 120 / 0 / 0 |
| T1, max reach | 208 / 171 / 143 | 9 | 0.04–0.19 | 0 | 17 / 0 / 3 / 100 (0–1 ordinary places; L28 fails the gate) |
| T2, median reach | 86 / 121 / 110 | 9 | 0.07–0.31 | 0 | 76 / 0 / 20 / 24 (computer lays L28, L43, L53: 0 ordinary places) |
| T3, median reach, scale kept | 86 / 121 / 110 | 26.69 / 37.55 / 34.14 | 0.31–0.93 | 11 | 55 / 23 / 38 / 4 |

- T2: the faults go, 0 of 120 seams. Only L42, L51 and L52 pass every seam; the rest are ties or not judged.
- T2 changes how the frame is drawn (MEASURED from the trial numbers). slice_pt stays 9 while the slice is 3–4 times wider, so the drawn scale falls to about a third. The whole painted band (about 18 px on a phone) now sits inside the 27 px corner box, where at 29 px only the outer half of the band showed. That is a look change for Brandon.
- T3 asks whether the slice alone removes the faults at the scale the cards draw at now (MEASURED). Keeping r1's drawn scale (slice_pt = 9 × slice / 29) takes the faults from 120 seams to 23.
- What is left in T3 sits just past the lines (MEASURED). On cosmetic.1 it is E_C 12.0–13.4 against A 12; on cosmetic.4 and .6 it is E_P and E_T 1.1–2.4 px against A 1.0. In T2 these do not fault, but T2 also draws everything at about a third of the size, which shrinks every step in px. T2 alone cannot tell the slice apart from the scale.

### Conclusion and proposal
- MEASURED: the 29 px slice cuts through the painted band and corner art, and widening it to the median reach removes most of the faults at the same drawn scale (T3: 120 → 23 fault seams).
- Proposal (a working pick, not an approval): slices of 86 / 121 / 110 px for cosmetic.1 / .4 / .6.
- The slice_pt goes with it, and that is a look choice for Brandon. With 9 (T2), the band is drawn at about a third and no seam faults. With 26.69 / 37.55 / 34.14 (T3), the drawn scale stays, the band is drawn whole, and 23 near-line faults remain.
- UNKNOWN: the cause of the 23 T3 faults. Ruled out: the ground (true under-layers, and the guard refused none), the gate (all 15 aligned at (0, 0)), and the slice as far as the median reach (T3).
- Not tried: the plan's "about 64 px" corner as the slice. It is below every median reach, so it is not a third try of the same thing; it is open for a ruling.

## (b) Cause on the fault lays (KBB32-r1 readings; kbb33_cause.py, kbb33-b-causes.tsv)

compose.py run_piece cuts the run piece from the middle of the run (a = (L − need) / 2, mirrored and repeated when the use is longer than the run). So the paint laid next to a corner is the run at offset a, while the painting has the run at offset 0 there.

- D is the mean |RGBA| between those two painted places over the band, in a window of ceil(6 / s) source px.
- S is the run's own spread: the median D from the laid place to the run's middle places.
- The rule, set before reading: D ≤ 6 → the lay (the composer), since the same paint is laid as painted and the step is in the drawing.
- D > 12 with D − S > 6 and reach > slice → the slice.
- D > 12 otherwise → the part (painted), since the run is not the same along its length.
- 6 < D ≤ 12 → UNKNOWN.

| lay | part, shape, size (pt) | seam | reading against tolerance | D (S) | cause |
|---|---|---|---|---|---|
| L01 | panel.frame, upright_phone, 361 x 758 | bottom-left | E_P 1.2 px > q95 0.915, ≥ 1; E_T 2.1 > 1.522 | 4.63 (2.58) | lay (the composer) |
| L02 | panel.frame, sideways_phone, 734 x 357 | top-right | E_P 1.84 > 1.735; E_T 2.73 > 2.625 | 3.18 (1.96) | lay (the composer) |
| L09 | card.frame.default, upright_phone, 361 x 112 | top-left | E_C 16.36 > q95 7.19, ≥ 12 | 14.95 (9.22) | part (painted) |
| L10 | card.frame.default, upright_phone, 361 x 140 | top-left | E_C 16.82 > 7.04 | 14.95 (9.22) | part (painted) |
| L10 | | left-top | E_C 12.61 > 8.42 | 8.59 (7.73) | UNKNOWN |
| L12 | card.frame.default, ipad, 300 x 480 | top-left | E_C 18.41 > 8.53 | 10.37 (8.51) | UNKNOWN |
| L12 | | top-right | E_C 17.48 > 8.53 | 10.39 (8.51) | UNKNOWN |
| L12 | | right-bottom | E_C 12.11 > 7.92 | 5.93 (5.23) | lay (the composer) |
| L13 | card.frame.default, computer, 340 x 520 | all 7 faults: top-left, top-right, bottom-right, left-top, left-bottom, right-top, right-bottom | E_P 2.28–7.75 px against q95 0.14–0.27; E_T 2.24–4.33 against 0.19–0.36; E_C 16.64 (top-right) and 12.3 (right-top) | 3.45–5.82 | lay (the composer) |
| L21 | card.frame.evolved, sideways_phone, 240 x 280 | top-left, top-right | E_C 12.42 and 16.83 > q95 6.23 | 4.51, 5.31 | lay (the composer) |
| L21 | | left-bottom | E_P 4.34 > 0.14; E_T 5.08 > 0.165 | 1.8 (2.81) | lay (the composer) |

- "Lay (the composer)" means the paint is the same (MEASURED). Which drawing step makes the step (scale rounding, the size of the corner box, resampling) is UNKNOWN.
- Near the line: L12 right-bottom and L13's top-left, top-right and right-top have D 5.8–5.93, just inside 6.
- L09/L10 top-left: the run of card.frame.default is not even along its length (MEASURED: D from place to place along the run is 7–15). Its counted reach (49) is only 1 px past its slice (48), so it is not called the slice.

## (c) Five frame parts with no lay yet (kbb33_lay.py, lays_c.json, kbb33-c-lays.tsv, kbb33-c-seams.tsv)

Sizes come from the KIT-PARTS.md size cells, one lay per size and shape, 36 lays in all (square where the plan says square).

| part | plan line | sizes laid (pt) | lays | gate proved | lay bins | seams |
|---|---|---|---|---|---|---|
| button.iconbox | 64 | 48, 40 (upright, sideways, iPad); 67, 56 (computer) | 8 | 0 | all not judged (no corner with 20 opaque px) | — |
| bar.boss.dread | 76 | 241x28, 316x28, 440x34, 790x44 | 4 | 0 | all not judged (no corner with 20 opaque px) | — |
| frame.ready | 102 | 24/64, 24/64, 28/72, 36/80 | 8 | 0 | all not judged (top corners under 20 opaque px; on N19 and N20 no corner has 20) | — |
| slot | 122 | 24/64, 24/56, 28/72, 36/80 | 8 | 6 | N22, N24, N26 fault; N21, N23, N25 not judged (0 ordinary places); N27, N28 not proved (no corner with 20 opaque px) | 23 fault, 1 tie, 24 not judged |
| well.art | 123 | 48/96, 48/96, 64/140, 64/160 | 8 | 8 | N34 fault; 7 not judged | 12 passed, 2 fault, 10 tie, 40 not judged |

- MEASURED: the slot faults are E_P 1.3–4.3 px and E_T 1.6–5.6 px against q95 0.18–0.46 and A 1.0, plus some E_C 12.5–18.8. The well.art N34 faults are left-bottom and right-bottom, E_P 3.1–3.2 and E_T 3.1–3.5.
- STATED conflict: the plan calls button.iconbox, frame.ready, slot and well.art a "fixed piece, scaled whole", and bar.boss.dread "G22 way 3". parts.json gives all five kind 'frame', so compose 9-slices them, and these lays follow the parts file. If the plan holds, these frame-seam reads do not apply to them; that needs a ruling.
- UNKNOWN: the seams of the 22 lays the gate did not prove. The code invents no floor.

## Disk and deletions (STATED, with root's leave)
- Free space at 18:31 MT was 243,990,528 B, below the 250 MB line. I deleted two mail attachments that were already unpacked (every member matched by sha256 at r6/tmp/a14): assign14-knight_builder_b-images1.tar (45,004,800 B) and -images2.tar (36,096,000 B). The list is in kbb33-attachments-deleted.tsv. Free space after: 325,091,328 B.
- /tmp/p31/lay32 and /tmp/p32/ground4 were deleted at 18:23 (see the KBB32-r1 note). No take, record or report was deleted.
- Every trial is kept with its faults: /tmp/p33/a/layT1, layT2 and layT3 with their under-layers and readings, and /tmp/p33/c/layC and underC.

## Files
KBB33.tsv (one line per item), kbb33-a-reach.tsv, kbb33-a-trials.tsv, kbb33-b-causes.tsv, kbb33-c-lays.tsv, kbb33-c-seams.tsv, kbb33-attachments-deleted.tsv. The code and inputs are in the code tar, with no pictures.
