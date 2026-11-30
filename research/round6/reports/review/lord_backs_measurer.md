The rear poses are worth keeping as a system, not as a blanket approval of all 24 drafts (PROPOSAL). Redraw the Winter Sovereign’s backs first, then fix the Queen’s rear cue and Pharaoh’s aim; most of the other sets need only a phase-specific correction. The plan does not give a numeric height tolerance (STATED/UNKNOWN); independent crops cannot prove physical stature.

## Verdict

- **LB1 Castellan Vane**: PROPOSAL, change. Keep I and II as pose bases, agree on the rear yaw, align I’s blue values with EN6, and make III’s snapped haft and two-handed low thrust unmistakable.
- **LB2 The Horned Warden**: PROPOSAL, change. Keep I; clear the axe head from II’s rooted cloak, and lower and lever the skull/crown in III instead of reusing a tall running read.
- **LB3 The Drowned Baron**: PROPOSAL, keep. Best complete set for continuity between angles: distinctive collar, cape and anchor; add a modest value edge to the flukes if the motion test on the mire needs it.
- **LB4 Pharaoh of Dust**: PROPOSAL, change. Keep the three pillar configurations; give crown and shoulders a clearer asymmetric rear pose, reduce II’s gold/cream spread, and aim separable pillar caps in the same direction as the floor lines.
- **LB5 The Winter Sovereign**: PROPOSAL, draw again. All three need a true rear head/shoulder angle and a clearer staff channel, while retaining the icy material palette and phase-specific diamonds.
- **LB6 The Ashen Monarch**: PROPOSAL, change. Keep I and II; redraw only the III pose so the lance and censer are low and the body stays in the crouched front’s scale.
- **LB7 The Gloaming Queen**: PROPOSAL, change. Use II take 2, not the rejected default file; keep its prop sides on all three, and add a clear dorsal crown/veil shape, most urgently in III.
- **LB8 The Dawn Archon**: PROPOSAL, change. Keep II and III; fix I’s cropped halo margin and light wing/trim drift, and make the folded wing roots a definitive back cue.

## Evidence

### Sources and method

- **STATED, facing test**: `tdr/references/SHEETS-PLAN.md`, §10 EN42 row (line 687) and detailed pilot (1366 to 1376), asks that rear parts match EN6, that height be within a `set share,` and that halberd direction be nameable in upright-phone greyscale beside KN1. No percentage is given there or in `tdr/game-plan/LEAD-RULINGS.md` LR39; the `tdr/references/drafts/round-5/README.md` `Lords from behind,` LB6 and LB8 explicitly notes the missing number. The README says EN42 passed, not that these 24 rear tiles passed independently. The plan’s alternate is a mirrored front with the weapon/effect layer turning independently (`tdr/game-plan/ENEMIES-lords.md`, `Card settings and key poses`).
- **STATED, scale**: `tdr/game-plan/SCREENS-run.md`, `Size check (Screen 25),` and `tdr/game-plan/BALANCE-feel.md`, Recommended view, give 176 px computer / 212 px upright phone for a lord’s 2.20 L and 137×76 / 165×91 px for KN1. Upright phone remains 96.4 px/L in the lord ring; the planned computer lord ring eases to 64 px/L (141 px lord), so the requested 176 px desktop plate is the baseline rather than the eased fight camera. Round 5 README `UI49` takes Vane’s 2.20 L as head to feet, letting the halberd rise above him; EN42’s published `Game Size` JPEGs instead set roughly the full-cutout height to 176 px on computer, in colour, without KN1.
- **MEASURED, inputs and masks**: Opened each clean source individually through read-only `git show HEAD:<path>` when not present in the sparse worktree. The front code supplies the phase. EN6 phases are the left/middle/right connected subjects on Round 3 `EN6 take 2`; EN22/23/24/25 and EN26 take 2 use the lower-right subject plus detached owner parts where appropriate (e.g. ice diamonds and pillars); KN1 is the leftmost mounted lance view of Round 3 KN1. Other phases use the corresponding individual Round 5 originals. Full repository-relative filenames for every pair, with dimensions, are in `metrics.json` (listed below). The clean source for `LB7-2 take 2` is distinct from the ordinary `LB7-2` image; both were opened and measured.
- **MEASURED, segmentation**: Pillow/NumPy/OpenCV masks use alpha ≥128, retain foreground components ≥24 px or ≥0.015% of the largest subject (larger of the two), with explicit ownership on multi-body sheets and a 4 px original-soft-alpha fringe for composites. The masks include equipment, relevant detached parts and connected cloth, but no scenery. Manual visible top-to-bottom landmarks separate the body from obvious overhangs (e.g. Vane’s raised halberd, Baron’s raised anchor, Archon’s floating halo; Pharaoh is crown to vortex). Landmarks are approximate, not physical rig points.
- **MEASURED, what the sizes mean**: Scale the front and back isotropically to the same 176 / 212 px landmark height, then record the full mask’s W×H. This compares weapon/cloth/wing overhang and breadth without pretending that setting both bodies to 212 proves they already match. Use native, equal-dimension frames as a separate source-height proxy, marked† in the table; this is useful but not measured world scale. Canvas-relative occupancy for every file, raw pixel boxes and landmarks are in `metrics.json`; do not rank differently cropped old sheets by raw pixels or by percentage of canvas. PROPOSAL, use ±5% for registered body stature within one phase and check feet/hover origin at the same screen anchor; do not apply the tolerance to projected width, moving weapons or deliberately changing phase posture.
- **MEASURED, shape and colour**: Rasterize each alpha mask at the same body anchor with area filtering and recut at 50%; centre each on its bounding-box centre. For silhouette difference, divide the intersection by the union and subtract that fraction from one. Report direct and horizontally mirrored front as a control because the plan uses mirroring. Cluster up to 15,000 opaque foreground samples (alpha ≥192) per tile into six CIELAB centroids with fixed-seed OpenCV k-means; compare weighted minimum transport at CIEDE2000 costs, with cluster weights equal to pixel share. The palette contact lists the six sRGB swatch hexes for each side; JSON also provides each swatch fraction. Palette distance includes lightness, exposed materials and area balance: it is not a pass/fail by itself.
- **MEASURED, floor plates**: Cut a common central crop per land from clean LA1 to LA6 (Round 3) and LA7 to LA8 (Round 4). Paste each rear once in colour and once entirely in greyscale for each device at its stated body scale, with the same floor patch and the existing KN1 art set to the requested W×H. The mounted KN1 art was resized to the exact bounding dimensions for this test; UI49’s note says its painted proportions with lance and tail are taller if scaled by horse core. A 1/3-size inset is a rough 3× phone-point preview, not a device or animation test.

### Numbers by phase

MEASURED. Width first. Computer and phone columns are front → rear full mask bounds at the project’s game scale. Same-frame Δ is raw rear vs front W/H, shown only where the source frames match exactly. A blank means the raw physical height check is UNKNOWN, not `failed.` Silhouette values are phone Δ direct / with front mirrored; smaller means the rear adds less outline information. Full exact sizes and both device’s silhouette values are in `metrics.json`.

| Pair (front → rear) | Computer W×H, px | Phone W×H, px | Same-frame† W/H Δ | Palette ΔE00 | Silhouette Δ % direct/mirror |
|---|---:|---:|---:|---:|---:|
| EN6-1 → LB1-1 | 88×202 → 92×207 | 106×244 → 111×249 | n/a | 8.1 | 41.3 / 26.2 |
| EN6-2 → LB1-2 | 178×182 → 205×180 | 214×220 → 248×217 | n/a | 5.3 | 83.8 / 45.5 |
| EN6-3 → LB1-3 | 177×176 → 174×176 | 213×212 → 210×212 | n/a | 6.6 | 46.3 / 57.2 |
| EN22-4 → LB2-1 | 240×176 → 169×176 | 289×212 → 203×212 | n/a | 3.6 | 49.3 / 61.2 |
| EN59-1 → LB2-2 | 256×176 → 193×197 | 308×212 → 233×238 | n/a | 3.9 | 51.0 / 62.5 |
| EN59-2 → LB2-3 | 257×176 → 183×176 | 310×212 → 221×212 | n/a | 4.6 | 57.1 / 64.1 |
| EN23-4 → LB3-1 | 269×187 → 184×208 | 324×226 → 221×251 | n/a | 4.4 | 52.3 / 45.1 |
| EN60-1 → LB3-2 | 275×177 → 190×188 | 331×214 → 229×227 | n/a | 4.3 | 63.4 / 57.4 |
| EN60-2 → LB3-3 | 190×176 → 155×179 | 229×212 → 187×215 | n/a | 4.7 | 42.1 / 37.9 |
| EN24-4 → LB4-1 | 157×176 → 141×176 | 189×212 → 170×212 | n/a | 5.1 | 26.0 / 42.9 |
| EN61-1 → LB4-2 | 155×176 → 177×176 | 187×212 → 214×212 | n/a | 7.3 | 34.0 / 46.6 |
| EN61-2 → LB4-3 | 150×176 → 174×176 | 180×212 → 209×212 | n/a | 4.4 | 28.8 / 43.1 |
| EN25-4 → LB5-1 | 212×176 → 209×176 | 256×212 → 251×212 | n/a | 7.8 | 14.6 / 43.9 |
| EN62-1 → LB5-2 | 212×176 → 208×176 | 255×212 → 250×212 | −0.4% / +1.4% | 5.5 | 19.5 / 29.0 |
| EN62-2 → LB5-3 | 219×176 → 206×176 | 264×212 → 248×212 | −3.6% / +2.6% | 3.8 | 23.0 / 36.5 |
| EN26-4 → LB6-1 | 341×176 → 298×176 | 410×212 → 359×212 | n/a, see below | 4.0 | 44.4 / 55.4 |
| EN63-1 → LB6-2 | 287×200 → 264×194 | 345×241 → 318×234 | −4.8% / +0.4% | 4.6 | 66.3 / 32.3 |
| EN63-2 → LB6-3 | 267×176 → 229×177 | 322×212 → 276×213 | −5.2% / +11.2% | 2.8 | 51.6 / 44.7 |
| EN35-1 → LB7-1 | 113×176 → 85×176 | 136×212 → 103×212 | n/a | 2.9 | 35.5 / 35.6 |
| EN35-2 → LB7-2 take 2 | 159×176 → 146×176 | 192×212 → 175×212 | n/a | 6.4 | 26.1 / 62.7 |
| EN35-3 → LB7-3 | 197×176 → 188×176 | 237×212 → 227×212 | n/a | 2.3 | 15.7 / 51.4 |
| EN41-1 → LB8-1 | 120×204 → 115×205 | 145×246 → 138×247 | −4.9% / −0.5% | 8.4 | 27.8 / 36.1 |
| EN41-2 → LB8-2 | 194×196 → 195×198 | 234×236 → 235×238 | +2.0% / +2.7% | 3.1 | 36.6 / 38.0 |
| EN41-3 → LB8-3 | 354×233 → 353×232 | 426×281 → 425×279 | −0.1% / −0.7% | 3.6 | 38.1 / 44.8 |

- **MEASURED, height gate**: Six of the seven exact-canvas pairs fall within the proposed ±5% height proxy. LB6-3 is +11.2% full box and approximately +10.6% body landmark height vs EN63-2; both are genuinely worth checking, given the pose change. LB6-1 has additional context: the README gives the original cropped EN26-4 canvas as 962×497. Rescaling LB6-1’s near-identical-aspect 1744×901 canvas to 497 px tall gives rear box ~820×484 vs measured front 960×496, width −14.6% and height −2.4%, still only a crop proxy.
- **MEASURED, weakest silhouettes**: LB5 is the only set with all three direct differences below 25%; even the mirrored alternative adds no lower value. LB7-3 is 15.7%; LB4 average is 29.6%. At the other extreme, flipping the front already accounts for much of the high direct difference in LB1-2 (83.8 → 45.5) and LB6-2 (66.3 → 32.3). High difference can also mean the pose or weapon drifted away from the front, not that the drawing is better.
- **MEASURED, palette**: Largest paired distances are LB8-1 (8.4), LB1-1 (8.1), LB5-1 (7.8), LB4-2 (7.3). LB8-1’s pale wing occupies more of the back than front and the warm edge areas spread; LB1-1 has a larger saturated blue mantle mass. These are exposure and palette review flags, not four different characters. LB7-3 is the most faithful pairing by colour (2.3), while its very low silhouette change still warrants a rear cue.

### Do the three rear tiles agree?

MEASURED. H-share is the full alpha height divided by its own native canvas height, I / II / III. It is strongest when the three source canvases are identical. ΔE00 compares the three rear palettes with each other in the order I-II / II-III / I-III, with their front baseline shown separately.

| Set | Rear H-share | Rear ΔE00 | Front ΔE00 | Interpretation |
|---|---:|---:|---:|---|
| LB1 | 95 / 98 / 99% | 8.0 / 6.6 / 9.6 | 5.2 / 7.3 / 7.0 | MEASURED: mixed output dimensions, not a common scale. PROPOSAL: retain deliberate mantle loss, match blue and brass values per phase. |
| LB2 | 94 / 97 / 91% | 4.0 / 2.8 / 4.3 | 3.0 / 2.1 / 3.7 | MEASURED: identical canvas and tight palette; II’s 97% full height includes trailing roots, so the projected body is only ~86% of its canvas. |
| LB3 | 99 / 98 / 98% | 6.8 / 4.7 / 5.3 | 7.6 / 4.0 / 7.6 | MEASURED: same canvas and almost identical full height; body landmarks ~83 / 91 / 96% because the raised anchor overhangs I. Rear colour stays closer than the fronts across I-II and I-III. |
| LB4 | 98 / 98 / 99% | 9.4 / 6.8 / 7.0 | 6.7 / 2.7 / 7.7 | MEASURED: stable height; II expands the bright wraps and blue-to-gold panels enough to make a larger colour jump than intended phase fronts. |
| LB5 | 100 / 96 / 96% | 6.0 / 4.6 / 6.7 | 8.0 / 2.5 / 9.1 | MEASURED: same canvas with small vertical drift; rear phase-to-phase colour reasonably steady despite I’s front-to-rear shift. Not an identity redraw for colour alone. |
| LB6 | 97 / 98 / 97% | 5.2 / 3.8 / 6.7 | 5.1 / 5.9 / 7.8 | MEASURED: II and III share frames; II’s raised chain hides a body-height increase in III. Colour progression agrees at least as well as the fronts overall. |
| LB7 | 96 / 92 / 89% | 5.3 / 2.2 / 4.5 | 4.7 / 4.1 / 4.5 | MEASURED: same canvas; as skirts broaden the rear loses ~6.4 height percentage points. PROPOSAL: preserve spreading train but register the upright crown and anchor. |
| LB8 | 99 / 96 / 97% | 8.9 / 7.7 / 7.0 | 4.2 / 4.4 / 5.4 | MEASURED: similar framing on different canvases, but I’s palette is an outlier and rear palette shifts exceed the matching fronts for every pair. |

### What I can read in upright-phone greyscale

These are PROPOSAL observations and judgments from the corresponding labelled clean phase tiles and game-size plate. An on-screen weapon direction is not an assumed gameplay hit heading; the latter needs a moving layer and floor mark. At the approximately 1/3-size inset, thin weapon edges are consistently less certain.

- **LB1-1**: Back reads from the mantle and closed plume; the halberd axis is upright at screen-left, no ground heading in this guard. The blade outline sits just outside the body. Phase I’s same parts survive, although the pilot portrait EN42-1 holds the pole on the other screen side.
- **LB1-2**: Clear rear wide stance and screen-right blade; the diagonal banner pole is visibly separate from the horizontal weapon. Front-to-back horizontal thrust width changes (214 → 248 px). Fix the turning key so it doesn’t look as though he jumps sides.
- **LB1-3**: Rear lunge reads up-right, hooked head reads right; the grip and shaft read less clearly at point size. The card needs a battle-broken short haft and a low two-hand thrust; the asset set should settle that length and carry it in both directions, not necessarily repaint the silhouette.
- **LB2-1**: Away/right from head and back mantle; the axe projects right. The cutout is noticeably narrower than the front once scaled by body anchor (289 → 203 px), plausibly a turn rather than a different body.
- **LB2-2**: Away/right; the blade points up-left behind the cloak while a haft end emerges down-right. At point size I cannot reliably tell head from haft end. Clear a wedge of negative space around the true blade. Root train preserves this phase.
- **LB2-3**: Away/right with an axe head screen-right; easy to see against the body, less distinct against the blue-grey stones. EN59-2 and the lord card use a lower antler/lever pose; the back’s upward crown and long stride read more like pursuit. Keep the torn shoulder as a strong part cue.
- **LB3-1**: Rear cape and reaching arm read; exact up-left vs straight-away body angle is uncertain. Raised anchor is visible overhead on screen-right, though its two flukes blend on the grey crop.
- **LB3-2**: Rear stride with anchor trailing low right. The closest tip and rusted flukes are distinguishable at the 212 px render, much less at point size; I can’t infer actual strike direction from a drag pose.
- **LB3-3**: Rear cape and bone collar read well, almost straight away. Anchor hangs down at screen-right like a weight; it has no clear horizontal direction. Purposeful guard, not an aimed attack.
- **LB4-1**: The two stones read upright; torso and crown read side-on or nearly rear, but I cannot reliably separate the orientation from the similarly layered front. Cannot name a pillar shot direction.
- **LB4-2**: Two canted pillars are clear, but the near-symmetric cape and crown are weak rear cues. I can name the axes’ opposing tilt, not which cap fires along the intended parallel paths.
- **LB4-3**: The two horizontal pillars are clear on colour and retain their bars in grey. Tips appear to glow outward in opposing directions; no shared up-screen bearing is evident. Sand vortex blends with sand, unlike the dark fabric.
- **LB5-1**: Cloak-and-staff profile is close to front; I can infer rightward from the arm, but I cannot reliably identify front vs rear from the hood/crown silhouette. Staff head tilts up-right; the thinner diamonds partly merge with snow in grey.
- **LB5-2**: Again profile or back ambiguous; staff angles down-right, but the tip is hard to follow into the silver folds and light floor. Level diamonds read horizontally, regardless of staff direction.
- **LB5-3**: Same broad cloak footprint; arm and upright jagged staff emerge up-right. At point size the staff head can be confused with a nearby diamond; whether the player sees rear or side is uncertain.
- **LB6-1**: Strong back and right shoulder, right/up-right lance and low left censer. Both ends are separated even in grey and remain distinct across much of the phone inset.
- **LB6-2**: Strong cape-back read, lance down-right, censer raised to upper-left. The weapon and chain movement are distinct and cannot be mistaken for one another in the full-size grey plate.
- **LB6-3**: Strong back and up-right lance with low left censer, but visibly upright rather than the low Phase III silhouette. The leg and weapon pose is the defect, not readability or palette.
- **LB7-1**: Narrow upright hood and long train read as the Queen; I cannot tell front/rear confidently without the prop ordering. The wand is upright at screen-right, mirror screen-left; neither reads as an aimed attack in this pose.
- **LB7-2 take 2**: Rear equipment is fixed (mirror left, wand right) and the drape turns, but on dark ground the two small held items still blend and exact yaw is uncertain. The rejected `LB7-2` has wand left/mirror right and 20.9% direct difference from EN35-2, vs 26.1% for take 2. Do not ship the rejected base filename by accident.
- **LB7-3**: Strong broad train but weak turn cue; the same front silhouette largely remains and I cannot confidently name a rear heading from the crown/veil. Right-hand side wand rises slightly right; I cannot confidently read an attack bearing or the mirror face.
- **LB8-1**: Wing roots suggest back, but the upright small armoured centre is nearly symmetric; the spear is upright on screen-right and the bearing is not expressed. MEASURED: 10 opaque-threshold halo pixels touch the native top edge (x=572 to 581, y=0); how much is lost above the edge is unknown. PROPOSAL: restore halo clearance and use a darker wing-root/back-plate break rather than darkening the whole marble design.
- **LB8-2**: Dark wings and visible back form read rear; clean spear point upper-right, shaft briefly disappears behind the wings. Ends remain separable in the greyscale crop.
- **LB8-3**: Crouched back and wing overlap mark a rear turn; large spear edge reads screen-right with slight down tilt. Pale wings share the floor value but hold by their dark outer edges. Rotation and collision hitbox are not inferred from the wing span.

### EN42 pilot

- **STATED**: `tdr/references/drafts/round-5/README.md`, `EN42,` calls all three tiles Phase I and records EN42-2/3 as V2’s held wind-up, with no lane in either clean sprite. The clean filenames are `Rouge lite Game - Round 5 EN42-1 - Clean - 1024x1536.webp`, `EN42-2 - Clean - 1159x1358.webp`, and `EN42-3 - Clean - 1024x1536.webp` (same full prefix for all), plus the three stamped `EN42-[1 to 3] Game Size - 1050x674.jpg` plates. The EN42-1 and -2 prompts ask for both gauntlets, both legs/boots, helm, plume, mantle, tabard, and whole blade/spike/shaft/pennant.
- **PROPOSAL, independent read**: EN42-1 reads as rear/right guard with vertical halberd. EN42-2 makes the clearest turn and away-up-right weapon axis; I can name it in phone greyscale. EN42-3 reads as front/side-left with an upright, slightly tilted weapon; its projected picture direction is up, but I cannot separate a lane-directed low thrust from a high guard unless the weapon is actually animated down the lane. Keep -2 as the reference for the movement; -1 is good as a guard, -3 weaker as a static fallback.
- **MEASURED by eye, parts**: Plume, closed helm, mantle, both boot shapes and curved head/spike/pennant survive the first two. In the rear silhouettes the front tabard and the far grip are partly occluded, especially in -2; I cannot independently tick `all parts visible.` The guard -1 has near-to-front colour and silhouette differences of 5.6 ΔE00 and 33.0% direct. -2 is 4.1 and 56.6%, with much of that due to pose; -3 is 3.1 and 49.9%.
- **MEASURED / UNKNOWN, height**: Full mask phone W×H against EN6-1’s 106×244 px at a 212 px body anchor: -1 120×255; -2 183×212; -3 124×262. Full mask share of native canvas height is 91.2% for the EN6 sheet’s front I, then 94.1%, 96.7%, and 97.2% for -1/2/3. Relative shares are +3.2%, +6.0%, +6.6%, respectively, but different crop and weapon position make those unsuitable for an official pass/fail. For -2 the point shift relative to the body, not the cropped height, is the useful result.

### Picture and data paths

All are in `planning-workspace/lord_backs_measurer/`.

- **Cut-out QA**: `contact-all-cutouts.jpg`, 48 cut-outs in front/back phase order. `contact-silhouettes.jpg`, aligned overlays showing front-only/rear-only/shared pixels. `contact-palettes.jpg`, six weighted swatches per asset, with all hexes.
- **Game size on each own floor**: `game-LB1.jpg`, `game-LB2.jpg`, `game-LB3.jpg`, `game-LB4.jpg`, `game-LB5.jpg`, `game-LB6.jpg`, `game-LB7.jpg`, `game-LB8.jpg`, and `game-EN42.jpg`. Each has colour and greyscale on phone and desktop at source-pixel scale, and the phone inset.
- **Reproduction**: `metrics.json`, exact source filenames and raw/normalized per-phase measurements, including all five Round 3 predecessor-sheet extracts, excluded Queen take, both silhouettes, and cross-phase colours. `measure.py` reproduces masks, plates and metrics without writing to the repo.

## Competitors and guidelines

- **STATED, Microsoft Xbox Accessibility Guideline 103**: Critical information expressed through colour also needs another signifier, including shape, pattern or iconography; critical visual cues should have a nonvisual channel as well ([Xbox Accessibility Guideline 103](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103)). PROPOSAL: the phone-grade test should use a readable blade/cap/shaft or crown feature plus a separate floor shape, not a more saturated hue alone. Consider the planned distinctive sound alongside the floor tell in the motion build.
- **UNKNOWN, competitor practice**: The independent eye/competitor reviewer has that workstream. This measurement report does not claim that either named competitor draws rear four-way lord poses or validates a numerical silhouette cutoff.

## Against my own verdict

Each item below is a PROPOSAL counterargument based on the paired art and named card.

- **LB1**: A scripted gate and shrinking weapon layer might supply the missing broken-haft transition without repainting, and exposing more blue on a cloak is expected when it turns. Confirm actual shaft length and attached flag before touching the paint.
- **LB2**: A folded axe behind the body reads intentionally as a wound-up sweep and the rooted cape gives excellent phase identity. A strip might make the blade’s path clearer than over-opening the still. Test all nearby wind-up/recovery keys before dropping the silhouette.
- **LB3**: Keeping it may be too easy: on actual dim/bright floor patches, a rusty hook that is identifiable in this central crop may disappear and the missing exact yaw can matter for an angled lane.
- **LB4**: Pillar poses already communicate phase well, and an opaque hood does not need a precise read during an area warning if parallel floor lines and cap motion teach the bearing. Avoid adding asymmetric ornament just for the turnaround.
- **LB5**: While the main cloak silhouette changes little, the missing beard and opposite shoulder may be obvious in motion. If blind front/rear tests succeed when the full staff is animated on snow, a surgical shoulder/staff retake beats redrawing all three.
- **LB6**: PIII’s high lance could serve as a specific wind-up pose, and the changed silhouette measures as distinct. The issue is calling it the default rear base for a low settled phase; keep it in a wind-up slot only if the card supports it.
- **LB7**: The mirrored prop arrangement is already a real signal and back symmetry is appropriate for a masked court character. A new dorsal ornament risks changing her design; try silhouette contrast with different veil/shoulder rotation before inventing metalwork.
- **LB8**: More light stone is a physically natural consequence of seeing more of the folded wings, and the older front’s halo also sits near the edge. If a pad-only change keeps the complete halo and a target phone test reads it against the actual arena floor, no palette repaint may be needed.

## Unknown

- **UNKNOWN, acceptance percentage**: A numeric EN42 height tolerance and the original independent pilot check’s measurements were not found in the referenced plan, rules, clean prompts or README. The proposed ±5% is a new QA rule, not Brandon’s decision.
- **UNKNOWN, scale and anchors**: Same physical stature on a shared registered canvas for mismatched source frames; exact model pivot, attachment points, actor depth, diagonal-angle preservation, wing scale and faint effect edge tolerances. Bounding boxes and cropped alpha do not answer those.
- **UNKNOWN, perception in motion**: A real upright phone at 393 pt across under effects, varying floor patches, actual danger telegraphs, mirrored directions, sound, and the planned zoom in/out. Test with a fresh player before lock and report their named facing, active weapon/prop side, and attack axis separately.
