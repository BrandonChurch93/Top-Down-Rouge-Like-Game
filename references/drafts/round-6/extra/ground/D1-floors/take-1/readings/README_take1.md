# Round 6 Ground Flat Floor - take 1 (look_developer_a, 1:18 AM MT)

Pictures (in r6/ground/in/, not in this tar, to keep it small):
- take 1 - 40 px slab - 1179x2556.png : the phone view, 1:1 crop of the 40 px repeat unit, big paved patch at centre
- take 1 - 40 px slab repeat unit - 1448x2577.png : opposite edges join; tile this for the endless floor
- take 1 - 26 px slab - 1179x2556.png : phone view made by code by repeating the 26 px unit with wrap (the unit is smaller than the phone)
- take 1 - 26 px slab repeat unit - 940x1673.png

Make-up (MEASURED): one default-model generator picture (940x1673; inputs: layout guide = LA1 de-tilted x1/0.44, style ref = LA1; prompt_t1.txt)
-> rolled by half -> one default-model edit of the seam band (prompt_t1_seam.txt) -> mask join (maskjoin.py, wrapped picture pixel for pixel outside +-48 px of the seams, edit inside, 12 px ramp) -> rolled back.
40 px file: scaled by code x1.540 (wrap-safe Lanczos: tile 3x3, resize, crop centre). 26 px file: the picture as drawn (large-slab side 26.0 px).

Slab scale (MEASURED by ruler on the raw take): large slabs' horizontal diagonal 36.75 px (mean of 4) -> side 26.0 px. 40 px target = 56.6 px diagonal (LA1 large slabs, mean of 8). The take also has small slabs (diagonal about 25 px raw, 0.69 of a large one); LA1's small slabs are about 0.48 of its large ones. Code slab medians (eroded, read low): 54.3 x 53.5 px at 40 px scale, 32.9 x 32.5 at 26 px.

Readings (floortest.py --masked; tolerances T1 3%, T2 90+-2 deg and top/bottom 3%, T3 seam <= joints x1.10, T4 6 dE00):
| file | slabs | T1 w/h | T2 angle | T2 top/bottom | T3 seam vs joints (fine) | T4 dE00 |
|---|---|---|---|---|---|---|
| 40 px unit 1448x2577 | 82 | 1.012 pass | 89.1 pass | 0.995 pass | V 2.17 vs 3.16, H 2.20 vs 2.97 pass | 4.00 pass |
| 40 px view 1179x2556 | 69 | 1.013 pass | 88.07 pass | 0.975 pass (0.5% inside tol: near-tie) | n/a (crop) | 3.98 pass |
| 26 px unit 940x1673 | 70 | 1.014 pass | 88.04 pass | 0.986 pass | V 3.17 vs 4.54, H 3.26 vs 4.43 pass | 3.92 pass |
Stone median Lab [65.2, 9.0, 29.0] vs LA1 paving [66.47, 8.95, 21.41]: the stone is yellower (b* +7.6), inside 6.
Proofs (proof.json, proof_masked.json): LA1 fails T1/T2 (tilt), LA1 2x2 fails T3, off-colour dummy fails T4, flat and patchy code dummies pass all. Shift/filter spread on dummy: sides <=0.0002, angle <=0.36 deg, dE 0.57-3.1.

By eye (MEASURED, my eye only, no blind readers): top-down, no horizon, no bodies/props/marks; paving on the diagonal as squares on corners, patches and short runs on grass and worn earth, flowers. Fault: the 40 px file is upscaled x1.54 and reads soft at 1:1 against LA1. A sharper take 2K (take 4) is in hand.
