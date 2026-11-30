# Lords from behind: Round 6 size and phone plate check

PROPOSAL: Set EN42's missing passing line to ±5% of the paired front's body height on a registered canvas, or 10.604 px at the upright-phone reference size of 212.08 px. MEASURED: On the existing drafts, 17 of 24 fall inside that line after matching their projected body lengths; eight classifications can flip under the specified landmark stress test. UNKNOWN: No registered scale was established from these clean draft cut-outs. The size screen does not change the Round 5 artwork dispositions or reopen rear attack production.

## What was measured

- MEASURED, source and extraction: Read the clean images at Git HEAD; no checkout or JPEG conversion. Find alpha ≥128 components, keep the phase figure and its equipment, then crop to the retained alpha box with up to 4 px of source edge for rendering. EN6 take 2 supplies phases left to right; EN22 to 26 Phase I comes from each sheet's lower-right figure, with EN26 from take 2. The crosswalk in ENEMIES-lords.md records all 24 pairings and explicitly selects LB7-2 take 2.
- MEASURED, endpoints: Mark attached crown/helm or bare head at top, planted sole/funnel/grounded hem at bottom. Exclude overhanging equipment, separate effects, lifted arms, halos, wing tips and trailing roots. On LB7-2 take 2 use the visible boot rather than the lower train. Mark waist and the traced leg's knee, or waist and central funnel for Pharaoh of Dust; the Queen's cloak uses crown, waist and ground, with no invented knee.
- MEASURED, common-length screen: On each view, sum the two-dimensional Euclidean segments between these landmarks; call this projected body length. Divide vertical span by this length. Scale to equal projected length, then use a common conversion so that the front's vertical span is 212.08 px. The rear result is `212.08 × (rear span / rear centreline) ÷ (front span / front centreline)`. This compares vertical projection at matched length without forcing equal heights. Unscaled spans, both lengths and all Git paths are in `repo/research/round6/backs/height-results.csv`; landmark coordinates in `height-landmarks.csv` are thousandths of each retained alpha-box axis.
- MEASURED, uncertainty: Move each marked x and y by −1%, 0%, +1% of its alpha-box dimension, clipped to the box. Recompute span and centreline together for every combination; combine front and back extremes. The range tests point placement, not hidden joints, different yaw, camera tilt or pose. Pass means the central estimate is within ±5%; `sensitive` means the range crosses either boundary. `Outside` calls for a registered comparison, not an automatic artwork retake.
- MEASURED, threshold anchor: LB5-2, LB5-3, LB6-2 and LB8-1/2/3 share native dimensions with their fronts and have raw body changes from −0.71% to +3.52%. LB6-3 also shares dimensions with EN63-2 but spans 990 vs 895 px (10.61% taller). PROPOSAL: 5% gives about 1.5 percentage points above the biggest of the six close pairs while still flagging that outlier. Same dimensions suggest a useful calibration check, not authored scale.

## Every paired draft

MEASURED, equal projected length, front = 212.08 px in every row. The native raw comparison is shown only where both source canvases have exactly the same dimensions; a dash means that specific check is not available.

| Front → rear | Rear px | Delta | Range with point shifts | Screen | Native same-dimension delta |
|---|---:|---:|---:|---|---:|
| EN6-1 → LB1-1 | 206.04 | −2.85% | −4.09 to −1.68% | Pass |, |
| EN6-2 → LB1-2 | 213.55 | +0.69% | −3.32 to +4.98% | Pass |, |
| EN6-3 → LB1-3 | 222.96 | +5.13% | +1.81 to +9.01% | Outside, sensitive |, |
| EN22-4 → LB2-1 | 260.88 | +23.01% | +19.04 to +27.70% | Outside |, |
| EN59-1 → LB2-2 | 234.51 | +10.58% | +6.94 to +14.71% | Outside |, |
| EN59-2 → LB2-3 | 271.83 | +28.17% | +23.49 to +33.71% | Outside |, |
| EN23-4 → LB3-1 | 218.62 | +3.09% | −1.59 to +8.20% | Pass, sensitive |, |
| EN60-1 → LB3-2 | 248.42 | +17.14% | +13.89 to +20.73% | Outside |, |
| EN60-2 → LB3-3 | 220.48 | +3.96% | +1.68 to +6.43% | Pass, sensitive |, |
| EN24-4 → LB4-1 | 213.64 | +0.74% | −0.45 to +2.02% | Pass |, |
| EN61-1 → LB4-2 | 215.53 | +1.62% | +0.52 to +2.75% | Pass |, |
| EN61-2 → LB4-3 | 212.06 | −0.01% | −1.40 to +1.27% | Pass |, |
| EN25-4 → LB5-1 | 215.71 | +1.71% | −1.56 to +5.15% | Pass, sensitive |, |
| EN62-1 → LB5-2 | 232.67 | +9.71% | +7.13 to +12.65% | Outside | +1.39% |
| EN62-2 → LB5-3 | 218.41 | +2.99% | −0.79 to +6.92% | Pass, sensitive | +2.61% |
| EN26-4 → LB6-1 | 229.09 | +8.02% | +2.15 to +14.12% | Outside, sensitive |, |
| EN63-1 → LB6-2 | 220.36 | +3.90% | +0.38 to +7.90% | Pass, sensitive | +3.52% |
| EN63-2 → LB6-3 | 211.78 | −0.14% | −3.78 to +3.81% | Pass | +10.61% |
| EN35-1 → LB7-1 | 211.92 | −0.08% | −0.17 to +0.01% | Pass |, |
| EN35-2 → LB7-2 take 2 | 211.12 | −0.45% | −1.12 to +0.22% | Pass |, |
| EN35-3 → LB7-3 | 212.27 | +0.09% | −0.26 to +0.47% | Pass |, |
| EN41-1 → LB8-1 | 214.32 | +1.06% | +0.04 to +2.14% | Pass | −0.71% |
| EN41-2 → LB8-2 | 212.24 | +0.07% | −2.18 to +2.40% | Pass | +1.57% |
| EN41-3 → LB8-3 | 221.87 | +4.62% | −3.45 to +12.53% | Pass, sensitive | +0.00% |

## Phone plates, art and the pilot

- MEASURED: Ten lossless greyscale plates are in `repo/research/round6/backs/`: EN42-1/-2, LB1-3, LB2-2, LB3-1, LB4-1, LB5-2, LB6-3, LB7-2 take 2 and LB8-1. Each uses a rear body fitted to 212 native px (2.20 L × 96.4 px/L, rounded) and KN1-1 at 165 by 91 px, on the corresponding LA floor. They are native-pixel crops, not full phone screens. The PNG metadata gives both body rows, rider size and scale mode.
- MEASURED by visual check: On LA1, EN42-1's halberd rises beside the mantle and EN42-2's shaft and head run up-right. There is no V2 lane on the plate. STATED, Round 5 README, `EN42`: the lane was not drawn in the isolated wind-up. STATED, Round 5 decision report, `Lords from behind`: EN42-1 swaps hands. PROPOSAL: Put the lane on the ground in motion; a reviewer who has not seen the caption calls the painted axis, and checks parts and actual handedness separately.
- STATED, Round 5 decision report, `Lords from behind`: keep the rears as body references; send LB1 III, LB2 II/III, LB6 III and LB8 I back for the named fixes. Keep LB3, LB4 and LB7, using the second take in LB7 II; hold LB5's staff fix until the playable test. The newly measured height screens do not add to that send-back list.

## Research, limits and reproduction

- STATED: [BINUS University's character-turnaround guidance](https://binus.ac.id/bandung/dkv/2025/11/04/character-turnarounds-understanding-form-in-2d-space/) aligns head/feet and other guides across views without specifying a tolerance. [Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) calls for a non-colour signifier when colour communicates critical information. A [Halls of Torment developer](https://steamcommunity.com/app/2218750/discussions/0/3803901984159893279/) says its 2D sprites are rendered from Blender assets. UNKNOWN: a numerical facing tolerance used by Halls of Torment, Vampire Survivors or Survivor.io; 5% is this project's proposal, not an industry standard.
- PROPOSAL, case against: A legitimate turn can shift a cloak, knee or projected antler without the body changing size. LB6-3 shows the opposite failure: equal-length fitting can hide the taller draft; LB5-2 shows a projected pose difference despite only +1.39% raw height. A preliminary head-only ruler was worse: it read LB8-3 as about +48% although both exact-dimension canvases carry a 754 px body, because the rear rigid helm ends behind the torso. Require matching pose and a shared ground/scale reference for a production verdict; do not enlarge a face or trim a cape to chase the draft screen.
- UNKNOWN: True camera tilt, body scale and pivot for the cropped draft assets, the original pilot's incomplete checklist, and the real play-facing and lane read under moving effects. The static plates were inspected by the measurer, not tested with blinded players.
- Reproduce from the finished repo root: `python3 -B research/round6/tools/back_plate.py rounds --git-repo . --out research/round6/backs`. Use `files --help` for loose retakes, and `--source-scale` for an already registered front-derived scale.
- Reproduce the CSV: `python3 -B research/round6/tools/height_audit.py --git-repo . --data research/round6/backs/height-landmarks.csv`. Replace the data flag with `--probes tmp/lord-height-marks --overlay research/round6/backs/height-landmarks.csv` to draw the marked traces.
- MEASURED, delivery QA: Opened all 24 marked trace pairs and the ten plates. All plate PNGs are 8-bit greyscale with a 212-pixel ruler and 165 by 91 px rider in metadata; the loose-file shared-scale smoke test kept a 181 px input ruler at 204 screen px after scaled endpoints were rounded. The plan patch passes git's apply check. No text keys, settings or catalogue rows changed.
