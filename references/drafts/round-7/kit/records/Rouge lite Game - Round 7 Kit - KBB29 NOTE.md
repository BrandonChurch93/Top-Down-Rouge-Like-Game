# Rouge lite Game: KBB29 (Blind Corner Packet N; colour on fresh controls)

knight_builder_b, Mon Nov 30 2026, about 15:59 MST by the clock. Nothing pushed; game/ and references/approved/ untouched. A count is not an approval, and only Brandon approves a look.

## 1. Blind Corner Packet N
- There are 8 cards, each one seam on lays L30 (cosmetic.2) or L45 (cosmetic.5), on the top and bottom rails only. MEASURED.
- The cards are: the 2 ties; 2 must-pass seams, each reading under 0.25 px on both E_P and E_T; 2 plants of 1.0 px; and 2 plants of 2.0 px. MEASURED.
- A plant is the run strip beside the seam moved inward, as in the KBB28 shift2 control. STATED.
- Every card uses the same crop box: 48 × 48 px at 1:1, the seam on the middle column, and the band's outer line 10 px in. Each card is also given at 4x nearest-neighbour, with white ticks in grey margins only. STATED.
- The cards are named only 01–08, in an order shuffled by a seed. The seed is in the ROOT ONLY key and nowhere else. STATED.
- The key also holds each card's code reading. The plants read E_P 1.05 and 1.28 px (1.0 px plants) and 1.95 and 2.13 px (2.0 px plants). MEASURED.
- The reader folder holds only QUESTION.txt, ANSWER-FORM.txt and cards/. Nothing in it names a plant or a reading, and the PNGs carry no text metadata. MEASURED.
- The runner README gives your closing rule word for word. STATED.
- No red heart vial in any card. STATED.

## 2. Colour on controls the measure had not seen
Set: L36 (cosmetic.3, sideways phone, 250 × 300 pt, laid fresh by compose.py 97004efc, plus its under-layer). The colour plant is +6, +12 and +24 of 255, in R only and in all three channels, on the top-left seam's run side. E_C is unchanged; the code's sha256 is checked at start (c6680051). MEASURED.

The reading, as asked (from the lay record as written):
- Plants read as planted: each planted channel's step rose by exactly the planted amount (R: base 2.5, then 8.3, 14.0, 25.6). MEASURED.
- Bins: 6 → tie, 12 → fault, 24 → fault, the same in one channel and in all three. MEASURED.
- Must-pass seams did not all read under 6: 4 of 8 tool-lay seams read over 6, all on the side rails (left-top 10.7, left-bottom 31.5, right-top 12.9, right-bottom 33.8). MEASURED.

Why, a finding and not a retune:
- L36's frame sits 1 px lower in its picture than its lay record says. Matching the drawn corner over the under-layer is best at dy +1, dx 0, with a mean difference of 0.28–0.41 of 255, against 36.7 at the record's place. MEASURED.
- The record's frame box is round(box_pt × 3) = 122 px; the tool drew at 123 px. Its y is 40.667 pt, a fractional pt. MEASURED.
- Why the tool lands 1 px lower is UNKNOWN.
- On the side rails that 1 px is along the rail, so it moves the seam itself. With the record as written, the geometry readings also go wrong on L36's side seams: false faults at left-top and right-top (E_P 8.1 px, E_T 8.8 and 9.1 px) and a tie at left-bottom (0.60 and 0.70 px). MEASURED.
- With the record moved 1 px down, the same check on the same pictures gives: every must-pass seam on all 7 pictures under 6 (at most 4.11); plants 6 → 8.2 or 8.8 (tie); 12 → 13.7 or 14.6 (fault); 24 → 24.9 or 25.9 (fault). MEASURED. This is a finding only; the TSV marks it "finding only".
- The same alignment test on the 38 other lay pictures I hold (KBB26 lay_a 18 and lay_m 12, KBB27 lay_m2 8; all upright phone, whole-pt boxes) gives dy 0, dx 0. So the KBB27 and KBB28 readings are not touched. MEASURED.
- Other lays with fractional-pt boxes (the sideways-phone lays and others) may have the same 1 px offset in their records (UNKNOWN). That includes the made-join places used in earlier step checks.
- My proposal for Planner, not applied: before any reading, the check proves each lay's record by this corner-alignment test, and does not judge a lay that fails it. STATED.
- E_C stays "not proved" until Project Planner rules. STATED.

## L09 top-left step, measured on the part before any lay
Part: card.frame.default, corner 48 px. Windows are 1.45–5.82 source px either side of the seam; colour is the alpha-weighted mean RGB over source rows 0–48. MEASURED.
- The painting carries almost no step across the cut: at source x = 48 it steps −2.1, −1.8, −3.7 (max 3.7 of 255). The painted run's own ordinary 4 px steps have q75 5.7 and q95 8.1. MEASURED.
- The step comes from the centre crop. The tool's run has L 625 px, needs 1479.27 px, and uses 3 copies centre-cropped from a = 197.86. So the px beside the corner come from source x = 245.9 (copy 0, not mirrored), not from x = 48. MEASURED.
- Those px differ from the px painted beside the corner by −20.0, −19.5, −16.0 (max 20.0 of 255) in the part. The lay reads 16.4 after resampling and compositing. MEASURED.
- The painted run is far from its corner-side colour almost anywhere along it (median 12.4, q95 23.4 of 255). So any centre-crop place is likely to show some step there. MEASURED.

## Files and disk
- The code tar holds 6 scripts plus 2 reading JSONs.
- The 7 colour control pictures and the L36 lays stay on my desk (about 9 MB in all; not sent, not asked).
- New files total under 12,000,000 B. Free disk is about 162 MB, against the 150 MB line.
