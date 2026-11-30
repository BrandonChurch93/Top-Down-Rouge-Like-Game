# Decision 7 | Measure the danger marks and harmless cues

Keep the six danger shapes, not their painted strokes unchanged. Lock the hit boundaries and the meaning of the three keys, then rebuild their high-contrast layers to survive at the chosen phone scale. The walls, gem scatter and hollow HUD source markers have distinct jobs; the neutral floor rings and reset hatch need the closest attention when colour is unavailable.

## Verdict

- PROPOSAL, FX8-1 Cone: Change the rim, not the fan. Make an unbroken dark border and a separate light crescent, with the same fixed fan at all three keys.
- PROPOSAL, FX8-2 Clamp box: Change the thin edge. Make the two closing seams separately visible on all three keys; they should meet only at release. Keep the box.
- PROPOSAL, FX8-3 Fissure strip: Change the ground seam. Put a visible, travelling white-pink leading notch on the fixed dark-edged lane; keep the underlying crack as terrain art, not as the warning edge.
- PROPOSAL, FX8-4 striped lingering patch: Change the near-expiry key. Retain high-contrast stripes and the fixed rim through the last harmful frame; let a separate rim arc drain. Remove the patch at cutoff, not while damage is still active.
- PROPOSAL, FX8-5 and FX8-6 Bolt lines: Change both. Give the straight line a visible travel head and the curved one the same head and polarity, both on a fixed-width light/dark lane. Keep the curve's bend, dark continuous side rails, and planned hit widths. Keep the rider over the tell; avoid unexplained breaks away from bodies.
- PROPOSAL, FX9-1 Arena ring: Keep the low wall, material, ticks and untouched centre. Apply contrast to the physical band, not a flaring or filling danger look, especially on LA4/LA8.
- PROPOSAL, FX9-2 dashed entry and FX9-3 broken bracket: Keep the distinct dashes and four open corners; remove the tiny second target ring from the entry cue unless gameplay needs it, and use a graphite keyline on pale land. Keep the bracket interior empty and broken.
- PROPOSAL, FX9-4 broken spawn circle and FX9-5 aura: Change both. Give spawn three visibly separated, broad graphite-edged arcs and a hollow arrival notch; give aura short, regularly spaced neutral segments plus on-body ally pennants. No disk fill or thin near-continuous halo.
- PROPOSAL, FX9-6 and FX10-3 edge markers: Keep the hollow directional arrow and the two distinct bat/helm silhouettes. Build at the HUD-safe edge on a small neutral backplate, never as ground telegraphs or the filled danger entry chevrons.
- PROPOSAL, FX10-1 wall breaking into XP: Keep the physical wall, break stage and cyan gem scatter. Use the picked intact first frame, not the failed pre-splintered take, and place the scatter after the active marks vanish.
- PROPOSAL, FX10-2 reset hatch: Change it. Replace the fine diagonal hatch band with several broad, separated inward-facing neutral bracket ticks outside an empty sector. That is easier to tell from damaging stripes while retaining the meaning of a rim reset.

## Evidence

### What was tested

- STATED: `tdr/game-plan/ENEMIES-behaviours.md`, `Marks, sound and reserved attacks` and `What the warning tells the rider`: full fixed danger shape from the first tell, one magenta-crimson family, dark rim, transparent 25 to 35% fill, separate internal motion; harmless cues are desaturated, broken and unfilled. `tdr/game-plan/ENEMIES-bosses.md`, section 1: the arena band has a dark border and inward ticks, becomes a wall and never damages; `tdr/game-plan/ENEMIES-lords.md`, `What is to be drawn`: test ground layers at actual phone game size with no colour, dark/high-contrast ground and player effects. `tdr/references/SHEETS-PLAN.md`, `Group 3`, requires FX8 readable on LA1 and LA8, FX9 unconfusable with danger and FX10 distinct from all FX6 and FX8 in phone grayscale.
- STATED: `tdr/game-plan/BALANCE-feel.md`, `Camera zoom by mode and device` and `danger_border_min_pt`: 80.0 desktop device px/L; 96.4 portrait device px/L; 1179×2556 @3x, 393×852 pt, 32.1 pt/L, 5.33 mm/L; 2.0 pt minimum dark danger border, equivalent to 6 device px here. `tdr/game-plan/GAME-PLAN-settings.md`, `Visual accessibility`: optional Highlight enemy attacks further widens the border by 1 pt, raises wash opacity by ten percentage points and dims non-danger ground by 20%; default marks should read without it.
- MEASURED: Opened the tiles and their three clean moments from tracked Git `HEAD` blobs where they were absent from the working tree. Clean filenames follow `Rouge lite Game - Round 5 CODE_mN - Clean - 1672x941.webp` (some 1671×941); FX10-1 m1 uses the picked `FX10-1_m1 take 2`. Round 4 FX6 equivalents use PNG. The eight floor files are `Rouge lite Game - Round 3 LA[1 to 6] - Clean - 1672x941.png` and `Rouge lite Game - Round 4 LA[7 to 8] - Clean - 1672x941.png`; all were opened.
- MEASURED: Working raster 836×470 (normalized report geometry 418×235). FX8: lightly register each clean mark-free base, restrict to the painted area, select chromatic difference against original grass, and mask unchanged enemies/rider and foreground. FX9/10: use registered grass where possible, manual geometric guides around strokes rather than whole rectangles, and FX9-4's near-faded third key for its different camera. Estimate the mark layer by uncompositing against the base; preserve the 25 to 35% danger-wash starting assumption, allow stronger opacity on strokes, and clamp to plausible gamut. This is a raster lift, not an exact paint or engine layer. For very faint fades, residue in the base and imperfect registration may under- or over-estimate the part that survives.
- MEASURED: Move the lift over three centre-floor sample crops on each land. Compare the same pixel before and after marking by relative sRGB luminance contrast ratio and CIEDE2000 in Lab. In the grid and report, numbers are median per marked pixel; `floors.csv` preserves all three moments, p10/p50/p90, share ≥3:1, and share where contrast <1.5:1 and ΔE00 <10. That last joint screen is a test heuristic, not a pass/fail standard.
- MEASURED: Applied authors' [Machado, Oliveira and Fernandes 2009 matrices](https://www.inf.ufrgs.br/~oliveira/pubs_files/CVD_Simulation/CVD_Simulation.html) in linear sRGB at severity 1.0 for protan, deutan and tritan simulations, clamped before encoding. Grayscale uses relative luminance, not simple RGB averaging. The phone plate is 393 pixels per portrait-width strip at 32.13 logical px/L; underlying planned display is 3×. The pair CSV independently compares moment to moment using median foreground ΔE00 and cosine similarity of centered, aspect-preserving shapes made from visible contrast. This screen reduces anchors and scale to find possible collisions; it is not a human recognition score. Grid thumbnails are resized to fit, not at phone scale.

### Palette and the three flagged attack tiles

- STATED: `tdr/references/drafts/round-5/README.md` names reserved crimson `#CD2449`. MEASURED: RGB-to-HSL puts it at approximately H 346.9°, S 70.1%, L 47.3%. In clean FX6-1 through FX6-9 painted samples, the 5th-95th percentile HSL ranges are **342.2 to 357.9°, 43.5 to 95.4%, 34.9 to 82.4%**. In FX8-1 through FX8-6 after removing unchanged grass, they are **341.8° through 0° to 26.6°, 43.4 to 78.7%, 33.7 to 72.9%**. The shift across red into orange is visible in washed pixels; FX8's deep rims and light inner motion are not one flat swatch. These are approximate 90% chromatic-paint envelopes, not all possible antialias/white-glint values.
- MEASURED: A literal independent HSL box from the outer ends of the two envelopes catches **429 extracted cue pixels**, chiefly warm wooden/stone/shadow areas of FX9-1 (209) and FX10-1 (199), with small counts on FX9-3 (16), FX9-4 (3) and FX10-2 (2). None are close to reserved crimson: the nearest of those box matches is ΔE00 23.3 from `#CD2449`, and **zero painted cue-mask pixels** in any of the 27 FX9/FX10 frames meet ΔE00 <10. Four isolated near-target pixels in the full frames fall outside the cue masks. Do not substitute a broad HSL box for a reserved-colour test.

- MEASURED: Opened `Rouge lite Game - Round 5 AT1-3 - 1964x879.jpg` and its eight clean frames. The 525 m1 hits are on the legitimate Cone's bright pink rim; the one m2 pixel (532, 203 in the analysis raster) is on the tip-side of the same Cone. There are zero matches in m3-m8; the separate branched amber root circle is not part of the red rim.
- MEASURED: Opened `Rouge lite Game - Round 5 AT21-1 - 1786x703.jpg` and three clean frames. The two hit clusters, 2,594 pixels in m1 and 907 in m2 at analysis resolution, follow the Thorn Archer's actual Bolt shaft/tip, not the small broken amber circle beyond the line. In m3 the unfilled amber circle remains and there are zero hits.
- MEASURED: Opened `Rouge lite Game - Round 5 AT21-2 - 1786x703.jpg` and three clean frames. The substantial clusters (841, 557 in m1/m2) are on Bramble Pod's Clamp rim and inner seams, not the branching amber root ring. The single m3 hit (253, 209) is an orange-red highlight on the Bramble Pod's shell, not a coloured ring segment. There is no evidence in the flagged clusters to repaint the root cue; `harmless` here means it does not deal damage, not that its gameplay effects disappear.

### All eight floors

MEASURED: Midway/held except FX9-1 m1 (neutral arena band) and FX10-1 m3 (experience gems). Each cell is median luminance ratio / median ΔE00. These are after the lift is recomposited on central playable floor patches, not samples from walls, rim decorations or direct lifts pasted with their old grass attached.

| Mark | LA1 Keep | LA2 Weald | LA3 Mire | LA4 Wastes | LA5 Pass | LA6 Citadel | LA7 Glade | LA8 Terrace |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| FX8-1 | 1.30 / 25.2 | 1.11 / 22.3 | 1.10 / 25.0 | 1.40 / 19.1 | 1.47 / 23.1 | 1.09 / 17.3 | 1.23 / 36.3 | 1.47 / 23.4 |
| FX8-2 | 1.81 / 37.7 | 1.28 / 26.2 | 1.29 / 29.0 | 2.16 / 30.5 | 2.24 / 33.6 | 1.29 / 20.3 | 1.56 / 47.9 | 2.28 / 33.8 |
| FX8-3 | 1.49 / 30.5 | 1.16 / 25.2 | 1.16 / 26.7 | 1.62 / 22.8 | 1.71 / 28.0 | 1.14 / 18.9 | 1.36 / 42.8 | 1.74 / 27.9 |
| FX8-4 | 1.35 / 28.6 | 1.16 / 23.2 | 1.15 / 24.0 | 1.52 / 22.0 | 1.55 / 26.7 | 1.14 / 18.5 | 1.24 / 40.8 | 1.63 / 26.9 |
| FX8-5 | 1.40 / 38.2 | 1.29 / 26.1 | 1.27 / 31.7 | 1.45 / 28.5 | 1.50 / 26.8 | 1.24 / 21.8 | 1.34 / 46.8 | 1.50 / 26.7 |
| FX8-6 | 1.42 / 35.0 | 1.25 / 27.0 | 1.24 / 29.4 | 1.51 / 25.7 | 1.58 / 27.5 | 1.20 / 21.2 | 1.32 / 46.5 | 1.56 / 27.0 |
| FX9-1 | 1.41 / 17.2 | 1.94 / 25.6 | 1.85 / 21.1 | 1.42 / 18.5 | 1.49 / 24.2 | 1.80 / 22.2 | 1.65 / 25.4 | 1.40 / 21.8 |
| FX9-2 | 1.68 / 21.3 | 2.13 / 27.1 | 2.09 / 23.7 | 1.47 / 20.2 | 1.47 / 22.1 | 2.01 / 25.0 | 1.93 / 24.3 | 1.45 / 19.9 |
| FX9-3 | 1.86 / 19.5 | 2.24 / 27.6 | 2.14 / 23.3 | 1.51 / 14.9 | 1.57 / 24.8 | 2.12 / 24.6 | 2.02 / 25.4 | 1.53 / 22.4 |
| FX9-4 | 1.93 / 19.2 | 3.66 / 36.9 | 3.22 / 32.2 | 1.44 / 12.5 | 1.45 / 18.3 | 3.20 / 32.4 | 2.69 / 30.8 | 1.48 / 16.3 |
| FX9-5 | 3.14 / 29.9 | 7.64 / 56.2 | 6.42 / 48.8 | 2.11 / 24.6 | 1.95 / 31.9 | 6.22 / 49.7 | 4.83 / 43.8 | 2.12 / 28.9 |
| FX9-6 | 2.45 / 26.6 | 1.69 / 20.9 | 1.84 / 17.4 | 2.76 / 32.3 | 2.79 / 37.7 | 1.75 / 21.2 | 1.98 / 23.2 | 2.69 / 36.3 |
| FX10-1 | 1.86 / 45.5 | 2.52 / 35.3 | 2.37 / 41.4 | 1.85 / 44.2 | 1.89 / 23.4 | 2.24 / 36.9 | 2.01 / 36.1 | 1.86 / 24.7 |
| FX10-2 | 1.52 / 18.0 | 2.65 / 28.9 | 2.33 / 25.9 | 1.18 / 12.5 | 1.19 / 16.4 | 2.44 / 25.2 | 2.02 / 27.7 | 1.18 / 15.4 |
| FX10-3 | 2.35 / 27.1 | 1.65 / 18.9 | 1.69 / 16.8 | 2.93 / 33.5 | 2.79 / 35.5 | 1.69 / 19.6 | 1.93 / 23.2 | 2.89 / 35.0 |

- MEASURED, **LA6 Ashen Citadel**: Red marks retain hue in ordinary colour but sink in value. At m2 all six FX8 warnings are 1.09 to 1.29:1, the Cone worst. LA2 and LA3 are close behind; the FX8-1/-3/-4 washes are 1.10 to 1.16:1 at m2 on those floors. No FX8 moment on any floor reaches 3:1 at the median marked pixel, a wash-inclusive measurement that does not by itself measure border compliance.
- MEASURED, **LA4 Scorched Wastes**: Not an across-the-board red-on-red collapse. The Clamp kept 2.16:1 / ΔE00 30.5, and red is usually more distinct in value than on LA6. Lingering-patch expiry is the exception to prioritize: m3 reaches 1.28:1 / ΔE00 12.6, with 22% of its sampled pixels below both weak-pixel thresholds even in ordinary colour.
- MEASURED, **LA8 Dawnreach Terrace**: The Cone and the nominal FX8-5 lane are at or below about 1.50:1 at m2; reserve the dark rim even though the pink is distinct in colour. Pale cues fare worse in tone: FX10-2 at 1.18:1, FX9-1 band at 1.40:1, FX9-2 at 1.45:1 and FX9-4 at 1.48:1. FX10-2 also sinks on LA4/LA5 (1.18/1.19); FX9-4's pale arcs there are 1.44/1.45. LA4/LA5/LA8 floor-matched tone, not a new hue family, is the cue problem.
- MEASURED: FX9-5's remaining isolated pale trace can be far from dark LA6 pixel-for-pixel while still being too thin and easy to confuse with a ring. FX10-1's cyan has strong colour separation and acceptable spread, but individual gems in grayscale are not sufficiently clear to classify at a glance solely from this static lift. FX9-6/FX10-3 are intentionally HUD-edge cues; overlaying on the floors is a worst-context sample, not where the glyphs should ship.

### Per-picture geometry, progression and minimum stroke

MEASURED: Below, the filename is `Rouge lite Game - Round 5 CODE - DIMENSIONS.jpg`, all 1786×579 except FX8-4 (1786×468), with clean source moments listed above. The width is the narrow stable 15th-percentile full width at half local prominence, minimum across the several line scans and the three moments. It excludes isolated antialias pixels and intentional tapered ends. These are the thinnest identifiable outline/accents, not whole hit widths or measurements of a separately supplied dark rim.

| Tile in the strip | Desktop / portrait device px; portrait physical width | What was seen in the art |
|---|---:|---|
| FX8-1 Cone | 0.51 / 0.62; 0.03 mm (m2) | Stable fan, crescent travels; do not let the faint first rim carry the fan alone. |
| FX8-2 Clamp | 0.99 / 1.19; 0.07 mm (m3) | Box persists; near edge is cut by the carrier intentionally; two seams appear, closer in m3. |
| FX8-3 Fissure | 1.30 / 1.56; 0.09 mm (m3) | Bright jagged thread lengthens; box is sharper than the adjacent dirt trace, but its thread is still fine. |
| FX8-4 lingering patch | 1.34 / 1.61; 0.09 mm (m3) | Stripes/rim contrast already low on dark red floors and visibly weaker in m3; patches' spikes are not a substitute for the area indicator. |
| FX8-5 straight Bolt | 1.42 / 1.71; 0.09 mm (m2) | Thin border/axis, one small moving light; the rider hides part of the shaft. |
| FX8-6 curved Bolt | 1.15 / 1.39; 0.08 mm (m3) | Distinct bow, two tightly drawn sides; the small head is easiest to see at the endpoint. |
| FX9-1 Arena ring | 1.79 / 2.15; 0.12 mm | Border estimate for the ground band, not whole wall width; cement/wood mass plainly survives. |
| FX9-2 Entry dashes | 1.84 / 2.21; 0.12 mm (m1) | Eight separate dashes in m1/m2 and four stronger ones in m3, plus a little outlined circle near the right. |
| FX9-3 Broken bracket | 1.71 / 2.06; 0.11 mm (m2) | Four elbows, wide open interior; plausible under colour loss if the graphite perimeter survives. |
| FX9-4 Spawn circle | 0.27 / 0.32; 0.02 mm (m2) | Three arcs, clearly open at poster scale; at the actual 0.7 L circle the narrow edge is subpixel. The third key is almost gone in the lift. |
| FX9-5 Aura ring | 1.74 / 2.09; 0.12 mm (m2) | Nearly continuous thin ellipse; tiny interruptions and paired dot ends are visible only nearby. |
| FX9-6 Edge marker | 1.54 / 1.85; 0.10 mm | Thin pale brackets and separate hollow arrow; black bat/body silhouette is larger. |
| FX10-1 Arena shatter | 2.79 / 3.37; 0.19 mm (m2) | Upright stakes, breaking spikes and dispersed gems; width is fine detail at the standing wall edge, not the diamond size. |
| FX10-2 Reset marker | 2.56 / 3.08; 0.17 mm (m3) | Shallow arc and five small diagonal strokes; fades into pale floor before their rhythm reads. |
| FX10-3 Source marker | 1.23 / 1.48; 0.08 mm (m3) | Distinct helmet in the intact hollow-arrow frame; fine brackets are weaker than the overall symbol. |

- MEASURED/STATED: Width estimates scale by the relevant horizontal mark span in L from the cards where present: Cone 0.75, Clamp 0.80, Fissure 1.90, Runner's active patch 1.20 diameter, Bolt lines approximately 5, boss Arena 12, lord wall 16, neutral spawn 0.70 and common Aura 6. Source anchors: `Round 5 README` FX8, `ENEMIES-bosses.md` sections `The arena ring` and `Card R1: Caltrop Spill`, `ENEMIES-lords.md` and `ENEMIES-elites.md` shared cue cards. Proxy scales are borrowed from the rim-stage camera for entry/bracket/reset and portrait-width screen placement for HUD cues. Varying perspective/rotation changes the apparent stroke. No stable trace was measurable in the chosen scan for FX9-4/FX9-5 m3 or the replaced wall in FX10-1 m3; none is counted as a zero-width stroke. **The six danger minima are 0.62 to 1.71 phone pixels (0.21 to 0.57 pt), and even the widest of the 18 measured moment minima is 3.72 device px, below the planned 6-pixel/2-point independent border.**

MEASURED: M1→M2→M3, fixed-union mean CIE L* (0 to 100), painted pixel count, and share of the painted mask where normalized pink response exceeds .18. Thresholded area is a relative measure within each tile, not a new damage footprint.

| Danger mark | Painted pixels | Mean L* in fixed union | Strong pink % | What can tell time |
|---|---|---|---|---|
| FX8-1 | 14,644 → 14,481 → 14,393 | 47.75 → 49.48 → 45.09 | 67 → 76 → 95% | Crescents are spatially ordered and the body deepens; brightness is not monotonic. |
| FX8-2 | 5,193 → 5,379 → 5,415 | 47.94 → 44.65 → 44.32 | 54 → 84 → 87% | Strong first step; m2 to m3 is mostly the closing seam, not overall colour or value. |
| FX8-3 | 5,429 → 5,352 → 5,230 | 46.68 → 48.33 → 47.19 | 78 → 79 → 86% | The jagged interior trace visibly lengthens; the first step barely changes in strong-area terms. |
| FX8-4 | 26,218 → 26,053 → 10,538 | 49.55 → 49.57 → 56.00 | 57 → 57 → 22% | First two washes are alike; m3 drops about 60% of painted area. Timer arc, not broad area, carries m1→m2. |
| FX8-5 | 4,265 → 4,268 → 4,538 | 49.51 → 52.09 → 50.51 | 69 → 68 → 78% | The small bright head moves to the end; first two areas are virtually identical. |
| FX8-6 | 7,587 → 7,586 → 8,203 | 47.01 → 48.90 → 47.76 | 80 → 78 → 86% | The head follows the bend; first two areas are identical at this precision. |

- MEASURED: The median x-coordinate of high-luminance pink accents advances 162.75 → 178.5 → 201.0 in the Cone and 155.75 → 182.0 → 197.25 in the straight Bolt (418-pixel normalized frame, not a measured timer). The curved Bolt has several bright components; the single median does not follow its bend monotonically. Small mask-count or lightness differences by themselves are not proof of discriminable steps.
- PROPOSAL: The strongly painted fraction grows in Cone and Clamp; painted area alone barely moves because the footprint is deliberately fixed. In Fissure and both Bolt lines, judge the travel of a distinct tip, not a brighter total rectangle. In the lingering patch, retain the fixed damage footprint through expiry; the loss of most interior fill should happen on cutoff, unless the last key explicitly shows post-damage art. A second layer for movement also gives reduced-motion mode an alternative such as one, two and three stable notches.

### CVD and the upright grayscale separation check

MEASURED: The danger-floor screening threshold below means both median contrast <1.5:1 and median ΔE00 <10. Denominator is **144** (six FX8 warnings × eight floors × three moments). This is deliberately a weak-separation flag, not an accessibility minimum; passing it does not mean the border reads.

| Display | Weak mark/floor moments | Where the difference falls away |
|---|---:|---|
| Normal RGB | 0 / 144 | Ordinarily the sampled hue still separates the warnings; m3 lingering on LA4 is closest at 1.28:1 / ΔE00 12.6, already poor in value. |
| Machado protan, 1.0 | 30 / 144 | Cone, Fissure and lingering on LA2; Cone, Clamp, Fissure and lingering at some times on LA6. Lingering m3 is flagged on every land. |
| Machado deutan, 1.0 | 64 / 144 | LA3, LA6 and LA7 carry the most failures. On ordinary LA1 and pale LA8 the mid-Cone and expired lingering already weaken. Worst is Cone m2 on LA6: 1.10:1 / ΔE00 3.8. |
| Machado tritan, 1.0 | 1 / 144 | Lingering m3 on LA4 at 1.28:1 / ΔE00 6.9. Other warnings did not hit both weak thresholds in these sampled patches. |
| Linear grayscale | 89 / 144 | Every moment of all six warnings on LA2, LA3 and LA6 flagged. LA6 m2's six medians are just 1.09 to 1.29:1 / ΔE00 1.9 to 5.7; hue had been doing nearly all the work. |

- MEASURED: The pair screen covered all 48,600 combinations across eight floors, five display modes, and all three moments of the nine cues and 15 danger marks. A joint flag means shape cosine ≥0.55 after size-normalization, median-foreground ΔE00 <10, and each footprint has >5 logical pixels above 18% estimated alpha. Among 6,120 eligible focused ground-cue pairs per mode (FX9-1 to -5 and FX10-2), flags are **0 normal, 13 protan, 94 deutan, 0 tritan and 58 grayscale**. These are repeated moment/floor comparisons, not unique mark pairs or observed confusion rates. The method strips context and can miss a cue that disappears at phone scale.
- MEASURED: Highest-priority ground pairs to test live: FX9-2 dashed entry vs FX6-8/-9 shockwave (LA8 gray, m1 vs FX6-8 m3: cosine 0.638 / ΔE00 5.5); FX9-3 four corners vs cropped FX6-4 or FX6-8 (LA6 gray, both m3 with FX6-8: 0.618 / 0.87); FX10-2 reset band vs FX6-1/-2/-3 and FX8-5 lanes (LA8 gray, m2 vs FX6-1 m2: 0.788 / 9.0; deutan, m2 vs FX6-3 m1: 0.814 / 9.8). PROPOSAL: Preserve entry's true gaps and the bracket's four right angles; replace reset stripes, which also borrow visual language from FX8-4 even though the two did not flag as close.
- MEASURED: On the upright LA8 plate, FX9-4 and FX9-5 lose much of the geometry that makes them distinct. The plate's bare tile already has a pale engraved circle, which adds a competing contour. Neither cue flagged as a close pair; that is not a pass. After thickening them, check both against FX6-6/-7 and FX6-8, especially the early low-fill frames. The large Arena band's material/ticks and later wall separate it from small landing and shockwave marks; a cropped neutral arc without those anchors is more ambiguous.
- MEASURED: When also including FX9-6/FX10-3 and FX10-1, the flags become 0 / 477 / 997 / 4 / 955 in the same mode order, out of 9,360 eligible pairs per mode. Examples are edge glyphs vs FX6-7 or FX8-2 and a small part of the wall vs FX8-3; the four tritan flags are all FX10-1's break frame vs FX6-1 or FX6-7. The mock phone view keeps hollow arrows off the ground with bat or helm silhouettes, and an intact or collapsing textured wall has real height. PROPOSAL: Keep those anchors and let the gem scatter appear after the danger shapes clear; the small individual gems still need pickup recognition testing.
- PROPOSAL: Do not greenlight this by colour matching or illustration alone. Prototype all six at the contract-size with the 2-pt danger border and a clearly readable progress/timer layer; test sound off, normal and reduced motion on LA1/LA8 and additionally LA6 in grayscale, first with average weapons and then under crowded high-effect play. Show old plus new danger marks beside neutral cues in random order without labels and verify players can say danger/non-damaging and tell early/mid/late before testing reaction time.
- PROPOSAL: Test `#211925` as the dark danger keyline and pale pink `#F5D9E5` as its high-contrast timed accent, around the existing reserved crimson wash. Test neutral graphite `#30343C` with off-white `#DEDFDD` for the broken quiet cues. MEASURED: For those ideal opaque swatches against each principal floor crop, the worst 10th-percentile ratios across all floors and modes, taking the better member of each pair per pixel, are approximately 3.72:1 and 3.12:1 respectively. That is a palette starting point, not an achieved line-weight or live-contrast result.

### Comparison files

- MEASURED: `planning-workspace/danger_marks_measurer/marks-on-all-eight-floors.jpg`: side-by-side colour composites for all 15 marks on all eight floors at equal-cell presentation scale. `planning-workspace/danger_marks_measurer/upright-phone-grey-LA8.jpg`: 393-pt cropped portrait strips, with all six new and nine original danger marks beside the nine harmless cues. `planning-workspace/danger_marks_measurer/attack-palette-hits.jpg`: main flagged AT clusters boxed.
- MEASURED: Reproducible data and code are next to those JPEGs: `measure.py`, `palette.json`, `lines-fills.json`, `line-weights-all-moments.json`, `floors.csv`, `phone-pairs.csv`, `swatch-contrast.json`. No repository edits.

## Competitors and guidelines

- STATED: [Xbox Accessibility Guideline 102: Contrast](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/102) recommends ≥4.5:1 for important standard-sized visual elements and ≥3:1 for large ones; it also gives the lowest-contrast region as the reference for text over changing backgrounds. A translucent wash is not a substitute for an independently visible boundary. Use the 3:1 figure as a screening landmark, not a claim the draft passes an accessibility audit.
- STATED: [Xbox Accessibility Guideline 103: Additional channels](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/103) says colour should never carry information alone and recommends an additional visual signifier such as a shape, pattern, icon or label.
- STATED: [Gamepressure's Death Must Die boss guide](https://www.gamepressure.com/newsroom/death-must-die-bosses/z2665a) documents a red ground line as a pre-attack warning. Whether it meets a line thickness or colour-vision target is UNKNOWN.
- STATED: [PocketGamer.biz's Survivor.io interview](https://www.pocketgamer.biz/how-innovation-and-iteration-has-transformed-survivorio/) describes a stationary arena boundary that players cannot leave during a boss fight. Whether that boundary damages players or is colour-coded is UNKNOWN.

## Against my own verdict

- PROPOSAL: FX8-1, -2, -3: heavier double rims may obscure floor detail and make tiny footprints appear wider than their damage. Put the dark/light visual treatment on the inside of the boundary and preserve the hit mask; do not enlarge the hazard to match an illustration. The original dynamic guides may already suffice in live motion, but that has not been demonstrated.
- PROPOSAL: FX8-4, -5, -6: an obvious stripe finish can hide caltrops, and broader leading heads can suggest a wider hit or a moving damage region. Leave the full shape visible, use the head as a timer only, and keep short fade after actual cutoff; test against a masked in-motion silhouette. Use glow, audio and heading as secondary aids, not replacements.
- PROPOSAL: FX9-1 and FX10-1: large physical walls and bright XP gems are already separate in time and shape. A more forceful band puts unnecessary emphasis on a non-damaging limit. The outline should therefore be quiet, clearly attached to wall materials, and absent during normal wave play.
- PROPOSAL: FX9-2, -3, -4, -5 and FX10-2: thick broken marks can draw attention away from danger. Additional repeated icons can flood a crowded field. Keep negative space, show the extra notch or ally glyph only where it carries the state, and use a single test comparison under max player effects before spending on new drawings.
- PROPOSAL: FX9-6 and FX10-3: a HUD plate costs edge space and in a crowded moment may hide a true threat or pickup. Anchor on the safe HUD margin, share a neutral template, and reserve filled pulsating chevrons for actual off-screen attacks.

## Unknown

- UNKNOWN: Live damage timing, alpha layers, scaling/antialiasing, actual gameplay coverage of rider/pickups and ambient illumination. The retail viewer's response time and ability to sort the marks under motion, reduced motion, glare or crowding need a hands-on portrait review, including players with colour-vision deficiency. Neither a numeric colour distance nor a clean mockup proves accessibility.
- UNKNOWN: Exact shipped display sizes of neutral entry/bracket/HUD glyphs and reset hatches; stage- or footprint-based calibrations used here are estimates. FX6 image transforms use approximate reference scale, not card-by-card deployment sizes. Round art is not an engine raster. Test widths on physical hardware without screenshot-viewer rescaling.
