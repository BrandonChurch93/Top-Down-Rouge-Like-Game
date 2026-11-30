# White Hart and mounted-rider readability

STATED: The Nov 29 Round 5 decisions report, `Ninth mount,` recommends MO15-1 with one second take and a rider edge and shadow for whichever mount is used. Approval was for that report as a whole. The measurable clearances and rendering values in this handoff are new proposals.

## Hart: one targeted edit, no mutation

- MEASURED: In `references/drafts/round-5/Rouge lite Game - Round 5 MO15-1 - 1230x901.jpg`, the low inner antler branches cross the lance around x=880 to 950, y=225 to 285. In the space under that crossing, the forehead runs right into the roots, while the muzzle and forward breath lane remain visible.
- PROPOSAL: Lift/spread only the low inner tines to open a distinct Frost brow pocket under the unchanged lance. Put Holy above the leading shoulder, on the rider side of the neck and separate from Frost. A small tack edge or strip of nape hair is the only other permitted art change. Keep the white coat, both thin outside antler forks, angle, pose, tack design and KN1 rider.
- PROPOSAL: On a separate 91 px mask, measure six zones against the horizontal rump-to-muzzle span B, excluding horns, tail and kit. Round minimum sizes up. Fire: 0.12B each for two near distal limbs and 0.35B rear ground. Storm: 0.16B × 0.05B nape/back ridge plus 0.06B tail. Steel: 0.15B × 0.09B breast and high rump each. Blight: 0.20B × 0.12B exposed lower flank. Frost: 0.12B muzzle, 0.14B × 0.10B clear brow, 0.25B forward breath. Holy: 0.12B × 0.10B shoulder socket and 0.18B × 0.10B open halo air. Use the gryphon's own wings for Holy, never a second pair.
- MEASURED / PROPOSAL: With a 50%-alpha mask centred at equal full rig height, the original's nearest 1−IoU is 0.417 at 91 px and 0.411 at 76 px (both against War Wolf). The retake must reach 0.400 and 0.035 mean bidirectional contour distance/height against each pick at both heights, with IoU to the original Hart ≥0.88. The two forks and six clear places are separate pass/fail checks; the silhouette metric by itself can miss a lost tine.
- COUNTERARGUMENT (PROPOSAL): The antlers make the Hart easier to recognize; clearing a gap could cost exactly that. In-place Frost on the existing branches is the strongest no-edit alternative, but it provides no guaranteed distinct crown or clean Holy air. Preserve both outer forks and hold the original if the one edit fails. UNKNOWN: no new Hart cut-out exists to check.

## Other eight, by eye only

MEASURED (visual): Compare the picked unmutated base references below, using the individual cut-outs composited at full and 91 px height. MU9 is additional evidence about how the stacks landed, not a measured ruler-pass and not permission to redraw a base. Round 3 base files below are named `Rouge lite Game - Round 3 <sheet> - 1672x941.jpg` in `references/drafts/round-3/`.

| Pick and picture location | Eye verdict |
|---|---|
| Destrier MO1-1, MO1 top left; MU8-4 compressed head/shoulder | Fail as stacked: Storm and Frost converge above the brow and Holy reaches across the cape/lance line. Base shows two visible foot ends, free tail and patches for flank and breast. |
| Giant Boar MO7-1, MO7 second row left, bristles just beneath lance; MU9-4 GOLD near spear and plate over belly | Fail as stacked: far Holy wing crosses the lance line and heavy plate leaves Blight mostly at upper legs. Feet and ground trail still read. |
| War Wolf MO4-1, MO4 second row left, ruff and ear tips under lance | At risk: little room between the ears, near ruff, lance and rider knee; Frost brow and Holy shoulder need explicit masks. No stacked proof. |
| Aurochs MO2-2, MO2 top middle, brow inside horn curve below lance | Fail for the literal empty brow on the unadapted base pose by eye: horn occupies its forward edge. Adapt Frost to the existing horn line with a distinct crown pocket, not a new horn pair; test the adaptation before a mutation picture. |
| Sabre Cat MO9-3, MO9 second row right, narrow belly under rider's boot | At risk: a good free tail, but an exposed lower-flank rectangle is tight between leg and hem. No obvious brow blockage and no stacked proof. |
| Ivory War Bear MO5-3, MO5 second row right, open muzzle to right and short neck below shoulder; MU9-1 | No clear blocking fault by eye: MU9-1 shows separate paws/trail, collar, coat, head and halo cues, though the shoulder is tight. Numeric zone fit UNKNOWN. |
| Ember Wingless Drake MO14-2, Round 4 `Rouge lite Game - Round 4 MO14-2 - 1421x1070.jpg`, head spines directly under spear | At risk: spines and lance crowd the brow, and the rider's boot crowds the upper shoulder. MU9-2 is the older green MO1-6 drake, not this red one; it cannot pass this pick. |
| Pale Grey Gryphon MO12-3, MO12 second row right, natural folded near wing through the upper flank; MU9-3 | Fail as stacked: plate and wing cover much of the exposed coat window, and the far golden wing overlaps the rider's cape line. Animate its own wings for Holy, not an added pair. |

- STATED and MEASURED (visual): MU5, MU6, MU7, MU8 and MU10 use the Destrier. Round 4 README `MU9` and the four finished JPGs show other mounts at full stack: `MU9-1 - 1500x927.jpg` Ivory War Bear, `MU9-2 - 1500x835.jpg` older green MO1-6 Drake, `MU9-3 - 1500x1038.jpg` pale Gryphon and `MU9-4 - 1500x962.jpg` Giant Boar. The bright effect over the green drake's head nears its lance, and its ice and Storm converge at the head.
- PROPOSAL: For those eight mounts log only these risks/failures; no new pictures in this package. A stacked pass requires a separately measured mask and then room for the full effect art, not just affirmative base-art inspection.

## Dark edge and neutral contact shadow

- PROPOSAL: `BALANCE-feel.md`, `Mounted rider edge and contact shadow,` owns the 2 px / 0.0207 L charcoal edge, ≤1 px / 0.0104 L outside and 1 px / 0.0104 L inside, with original narrow outline gaps protected. On a mixed/dark preset, add a 1 px neutral inner light; at thin tips only it may use the existing outer strip, retaining the dark inner edge. The shadow is 72 × 23 px / 0.75 × 0.24 L, 35% peak, with a 5 px / 0.052 L short-axis feather. It is under the mounted pair, with no effect on danger colours or collision.
- MEASURED method: Use clean alpha art, 91 px rig height, 96.4 px/L, and a 24 L floor width. Sample nine 176 × 124 px patches per mount and floor centred at x=34/50/66% and y=38/52/66%. Compare actual ink within 2 px of each original contour pixel to its nearest uncovered floor after the contact shadow. Report the worst patch's 10th-percentile linear-sRGB luminance ratio, gate ≥3.0:1. Pre-ink measurements look for the best nearby original visible art on the bare floor. The code asserts that no ink fills a protected gap. Plates show the centre position in colour and grey; the CSV lists all 1,296 samples across the two methods.
- MEASURED: The proposed per-floor modes pass 648/648 sampled patches. Worst p10 by LA1 to 8: 3.99, 4.41, 4.45, 5.16, 4.35, 4.10, 4.08 and 5.40. Dark-only would fail the p10 gate on LA1, LA2, LA3, LA6 and LA7, so use the light companion there. All values are ratios to 1.

| MEASURED, worst of nine after dark stroke + shadow | LA4 sand | LA5 snow | LA8 pale stone |
|---|---:|---:|---:|
| White Hart MO15-1 | 6.03 | 5.47 | 5.84 |
| Ivory War Bear MO5-3 | 5.69 | 4.72 | 5.47 |
| Pale Grey Gryphon MO12-3 | 5.39 | 4.35 | 5.40 |

- PROPOSAL: Regenerate the plates with `mount_proof.py --repo /path/to/clone board --out /path/to/plates --hart retake.png` when the picked clean retake arrives, with its original unmutated outlines. The proof uses the original today.
- COUNTERARGUMENT (PROPOSAL): The dark stroke can look coarse on the Hart's thinnest branches even at 1 px outside. Stronger contrast can make the rider look like a danger cue if styled as glow; this outline stays neutral, non-emissive and steady. Test actual play against crowds, telegraphs, other mounts' mutations, different zooms, orientations, lighting and motion; adjust floor or accessible contrast before enlarging the outline. The proof shadow uses by-eye foot anchors, not shipping body pivots.

## Research and unknowns

- STATED: [Xbox Accessibility Guideline 102](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/102) recommends character outlines and contrast on actual backgrounds. Its 3:1 large-element starting point supports a recognition screen; important standard elements use 4.5:1. This is not a claim of accessibility conformance.
- STATED: [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/ensure-no-essential-information-is-conveyed-by-a-colour-alone/) calls for essential information not to rely on colour alone. This supports the silhouette and grey checks; it does not specify our six places or geometric thresholds.
- STATED: [Vampire Survivors](https://poncle.games/vampire-survivors) describes a minimal time-survival game; [Survivor.io](https://www.habby.com/game/detail/survivor) advertises fighting 1,000+ monsters simultaneously. UNKNOWN from these pages: comparable mounted mutation clearances, outline widths, shadow sizes and contrast gates. Our numbers are tests for this art, not competitor measurements.
- UNKNOWN: final Hart cut-out, numeric zones on the other eight mounts, accessibility across the live lighting pipeline, and the in-engine ground pivot under movement. No text keys, catalogue rows or build settings changed. The lead owns `check_feel.py` on the full clone.

## Gap 52: Dawn Archon on the marble

- STATED: `ENEMIES-lords.md`, `Dawnreach Terrace: The Dawn Archon,` calls for dark-veined white marble and pale wings. `ENEMIES-rosters.md`, Land 8 `Ground read check,` disallows white-on-white silhouettes. The Terrace review reports 2.2 to 2.8:1, without establishing it used this same nine-patch contour metric; do not compare the absolute results as if it did.
- MEASURED: Originals from Round 5 clean alpha, including detached halo pieces. Longest alpha side equals drawn length × 96.4 px/L, rounded: 2.20 L for EN41, 1.85 L for EN76-1 and EN54-1, 0.70 L for EN91-5. Repeat the rider method with original LA5/8 floors at a 24 L width and the same nine normalized coordinates in 278 × 254 px patches. No light companion needed for these floors in this test. Values below are each body's independent nine-patch minima; paired plates show the patch with the lowest treated value.

| MEASURED body | Floor | Bare p10 | Dark edge + shadow p10 |
|---|---|---:|---:|
| EN41-1 Dawn Archon I | LA8 | 3.42:1 | 5.81:1 |
| EN41-2 Dawn Archon II | LA8 | 4.28:1 | 5.86:1 |
| EN41-3 Dawn Archon III | LA8 | 2.79:1 | 5.55:1 |
| EN76-1 Colossus of the Gate, stronger; pale club heads | LA8 | 3.50:1 | 5.83:1 |
| EN91-5 Winged Sentinel, tougher; bone-white feather tips | LA8 | 1.74:1 | 5.02:1 |
| EN54-1 Crag Wyvern Matriarch; pale wing membranes and ice | LA5 | 2.42:1 | 3.94:1 |

- MEASURED: All 54 treated patches pass; the stronger Colossus also passes bare. PROPOSAL: The Archon keeps its pale material and all three phases use the same code treatment, since III fails as painted. Check enemies, bosses and lords individually on their own floor and treat only when the bare art fails; no generator calls and no repaint for this contrast fix alone.
- COUNTERARGUMENT (PROPOSAL): Dark ink can flatten the thinnest halo and wing details or make massed enemies visually noisy. Limit it to necessary bodies and protect 1 to 2 px gaps, while keeping a stable treatment across phases. UNKNOWN: actual ground pivot for airborne actors, motion, lighting and separation from overlapping tells in game. See `research/round6/enemy_edge/` for both plates and the CSV.
