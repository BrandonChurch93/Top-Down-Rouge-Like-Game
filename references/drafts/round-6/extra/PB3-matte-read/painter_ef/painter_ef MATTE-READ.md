# PB3 Matte Read (Second Hand: painter_ef)

## Method (3 lines, frozen 2026-11-30 07:07:41 PM MST before opening any maker file)
1. Register each parent to its witness on static borders and fit a clean meadow-grass Lab floor model plus local 9x9 luminance NCC to separate unchanged floor and translucent painted floor from opaque body pixels.
2. Seed OpenCV GrabCut (GMM + min-cut graph cut) with definite background (clean floor, translucent mark over witness floor, white swing arc on AT1-1_m4) and probable/definite foreground (non-floor body core).
3. Keep the main body component plus bright detached coins near the pack, fill interior non-grass holes, and freeze all 13 `own/<still>_body_matte_own.png` mattes with SHA-256 before opening any maker file.

## Counts (MEASURED at 200%, decisive rejection rule)
- Total stills read: 13
- Passed: 0
- Fault: 13 (7/7 AT1-1 and AT93-1; 6/6 AT2-5)
- Not judged: 0
- Confirmed decisive fault places opened at 200%: 34 (see `PLACES.tsv`); remaining 183 candidates filed unadjudicated in `CANDIDATES.tsv`.
- Systemic maker faults confirmed at 200%:
  - Hard bottom ROI cutoff on `paint_fp_v2` at `y = 734` on all 7 AT1-1/AT93-1 stills (181 to 549 px of bottom cone tip left outside `paint_fp_v2`) and at `y = 709` on all 6 AT2-5 stills (476 to 5,406 px of bottom cone corner left outside `paint_fp_v2`).
  - Hard body-box cutoffs (`x = 480` on AT1-1, `x = 1179` on AT2-5) and pink-to-crimson leaks putting head hair, bracers, cleaver hand, boots, red tunic (2,893 px on AT1-1_m4), and fox chest/cloak inside `paint_fp_v2`.
  - On AT1-1_m4, the right tip of the white swing arc staying cue (411 px) lies inside `paint_fp_v2`.

## UNKNOWN
- For the three 1671-wide native parents (`AT93-1_m6_t2`, `AT2-5_m3_t1`, `AT2-5_m5_t1`), comparison was performed on common native coordinates (`1671 x 941`); the single padded column (`x = 0` in the 1672-wide witness grid) is UNKNOWN.
- Unadjudicated candidate patches in `CANDIDATES.tsv` were not opened after decisive rejection per root's 7:11 PM update.
