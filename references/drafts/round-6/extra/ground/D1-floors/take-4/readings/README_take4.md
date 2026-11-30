# Round 6 Ground Flat Floor - take 4 readings (look_developer_a, 1:27 AM MT)

Make-up: Nano Banana Pro repaint of take 1 (inputs: take 1 final, LA1 style; prompt_t4.txt), 1536x2752 -> rolled by half -> one NBP seam edit (prompt_t4_seam.txt; registered to 0.03 px) -> mask join +-78 px, 12 px ramp (maskjoin.py) -> rolled back. 40 px: native scale, no resampling. 26 px: x0.65 by code (wrap-safe), then repeated by code with wrap to 1179x2556.
Board window: x 768, y 86 of the repeat unit (the window is free, root pick (a)).

| reading (tolerance) | 40 px unit 1536x2752 | 40 px view (board) | 26 px unit 998x1789 | take 1 40 px view |
|---|---|---|---|---|
| T1 slab w/h (3%) | 1.009 pass (105 slabs) | 0.996 pass (63) | 1.013 pass (79) | 1.013 pass (69) |
| T2 angle (90+-2) | 88.99 pass | 88.93 pass | 87.99: TIE (0.01 outside; proved spread 0.36) -> blind readers | 88.07 pass |
| T2 size top/bottom (3%), judged on the unit | 0.971 pass; regression 0.954 +-0.157: TIE -> blind readers | 0.989 (window, record only) | 0.982 pass | 0.975 (window) |
| T3 seam vs joints (x1.10) | V 1.99/3.39, H 2.19/3.21 pass; join edges 2.23 vs 1.99, 2.56 vs 2.31 | - | V 2.11/3.45, H 2.28/3.55 pass | unit pass |
| T4 dE00 (6) | 4.08 pass | 4.24 pass | 4.07 pass | 3.98 pass |
| stone median Lab (reading for Project Planner, not repainted) | [66.4, 12.0, 30.0] | [66.5, 11.9, 30.5] | [66.0, 12.0, 29.9] | [64.9, 9.0, 28.8] |
| T5 sharpness S / LA1 (>= 0.85) | 1.264 pass | 1.258 pass | - | 0.808 FAIL |
LA1 paving median Lab [66.47, 8.95, 21.41]: take 4's stone is yellower (b* 30 vs 21) and a little redder (a* 12 vs 9); dE00 4.1.

T5 sharpness (sharptest.py): S = rms(L* - Gx(1 px)) / rms(Gx(1 px) - Gx(4 px)), blurs along x only, at the same slab scale (40 px side; LA1's horizontal scale is not squashed). Pass when S >= 0.85 x S_LA1. S_LA1 = 0.488 (4 ground boxes 0.477-0.496).
Proof (proof_sharp.json): LA1 boxes, each against the other three: all pass (0.477-0.496 vs floor about 0.41). LA1 blurred sigma 1 px: 0.271 fail. LA1 down/up x1.54 (take 1's path): 0.369 fail. Code dummy: sharp 0.697 passes against itself; blurred sigma 1 px 0.347 fails.
Take 4 reads sharper than take 1: 0.614 vs 0.394. The half-to-half spread is 0.016 and 0.002. Take 4 also reads sharper than LA1 (1.26x), so the test does not show it as too sharp; there is no upper bound in the test.

Test fault, window (MEASURED): T2's top/bottom size line depends on the window: 20 windows of take 4 read 0.81 to 0.99, 16 windows of take 1 read 0.75 to 0.98, and the sign flips (top larger in some, smaller in others). The angle holds at 88-89 deg in every window. This is slab size varying by patch, not convergence. Root pick (a): judge it on the whole unit.
Test fault, proof (MEASURED): on hard-edged (aliased) code joints the T2 angle line is pulled to 45/135 deg (an 82 deg dummy read 89.0). With antialiased joints it reads 85.19 for 86 and 81.13 for 82. Painted takes have soft joints; the earlier proof dummies were not tested at small angle errors.
Faults by eye: one slab group where the seams cross is cut into half shapes (unit centre after wrap, near the corner of the repeat); the seam band grass is slightly softer than around it.
Takes kept: t1, t2 (fail by eye), t3 (seam edit, edges fail), t4 (this). All in d1/takes/.
