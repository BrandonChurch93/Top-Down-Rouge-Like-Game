# Dusk Knight - Round 6 entries: danger marks and harmless cues

Made by code for Project Planner at about 8:22 PM MT, Nov 29, 2026, from the Round 6 list. This file sets out the danger marks and harmless cues: the sheets `FX6`, `FX8`, `FX9` and `FX10`, and the two cues split from `FX9-3` and `FX9-6`: 5 sheets, 26 tiles, 26 entries, 0 pictures to draw (MEASURED by code from the list).

The makers of Round 6 are closed. From Dec 1, 2026 this file is edited by hand (LR514).

How to read it:

- The rules of the round, the codes, the words used and the order are in `references/SHEETS-PLAN.md`, section 11. Read that first.
- The same entries as data are in `references/ROUND6-ENTRIES.json`; `python3 research/round6/tools/entry.py <code>` prints the entries of one code, old or new.
- Every entry is a PROPOSAL of Project Planner, written by a helper who looked at the Round 5 picture and the plan. Brandon approved the nine recommendations as a whole on Nov 29, 2026; he chose no entry. MEASURED in an entry is its writer's measurement.
- `Pass in` lists what the picture call is given, in order. `Keep` is what must not change. `Test` is how the new picture is passed or failed. `Source` is the plan line the entry rests on.
- `picked` or `the pick` in an entry means the take that passed the reference chat's check, never a choice of Brandon's.
- Read with LR333 and LR465 of Nov 30, 2026: the footprint these entries test is the card's shape; the paint is that shape grown outward by `mark_paint_outset_L` = 0.47 L on every side, and the marks of `FX11` and `FX12` are laid again by code under LR465 (5). `FX6` and `FX8` are records for the look of marks (LR466). No entry below is edited by hand.

## `FX11`, follows `FX6`: Enemy danger marks, each as a strip of three moments (9 tiles, 0 pictures to draw)

### `FX11-1`, follows `FX6-1`: Released Bolt

Follows `FX6-1`. Way: by code, no picture to draw.

- Pass in: (1) FX6-1 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Trace and double-edge the released shot and its visible tail, no new tell. Move the released shot along the card's path; remove the tail behind it.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. At each selected flight state the 0.22 L disk is centered on the authored flight trajectory, never off the locked path.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-1 has a narrow line rising from the attacker; in the first-pass LA8 grey plate it is near-invisible at the center. Only the released shot is shown in this tile.

### `FX11-2`, follows `FX6-2`: Charge lane, Way A

Follows `FX6-2`. Way: by code, no picture to draw.

- Pass in: (1) FX6-2 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Keep the lane but add a 6 px inward dark edge and a 3 px pale inner edge. Keep directional travelling chevrons light and independent of the edge.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count two visible chevrons inside the lane and verify progression toward its fixed stop.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-2 paint shows bright arrows inside the long center lane; LA8 greyscale weakens their difference from the bar.

### `FX11-3`, follows `FX6-3`: Charge lane, Way B

Follows `FX6-3`. Way: by code, no picture to draw.

- Pass in: (1) FX6-3 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the fixed lane paired edges and put a pale head on the sweeping band. Use the advancing band, not an extra set of arrows.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure the pale head from the starting side in three fixed-outline frames; head position must advance.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-3 bar moves left-to-right inside the lane; its border is dimmer than its local fill on the LA8 first-pass plate.

### `FX11-4`, follows `FX6-4`: Stampede lane, Way A

Follows `FX6-4`. Way: by code, no picture to draw.

- Pass in: (1) FX6-4 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the lane paired edges and step its existing chevrons toward release. Retain attack entry and no extra moving collision shape.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure the exact card width, lane ends and chevron travel; source and target sides do not exchange.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-4 forward arrow-shape is long and primarily an outline in LA8 grey; at a crop its elbows can resemble open neutral corners.

### `FX11-5`, follows `FX6-5`: Stampede lane, Way B

Follows `FX6-5`. Way: by code, no picture to draw.

- Pass in: (1) FX6-5 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the lane paired edges and a pale leading front on the sweeping band. The full boundary holds while the band advances from the card's entry end.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure head distance at all three states; the end stops at the already locked rim.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-5 has a narrow middle bar in the lane; on the first-pass phone plate the bar is easier to see than the full warning bounds.

### `FX11-6`, follows `FX6-6`: Airdrop ring, Way A

Follows `FX6-6`. Way: by code, no picture to draw.

- Pass in: (1) FX6-6 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the disk paired edges and a pale fixed reference notch. Keep the orbiting ticks; they return to the notch at release.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Compare the angles of visible ticks relative to the fixed notch at 0%, 50%, 90%; radius holds.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-6 landing disk keeps full area but its ticks are weak in LA8 greyscale.

### `FX11-7`, follows `FX6-7`: Airdrop ring, Way B

Follows `FX6-7`. Way: by code, no picture to draw.

- Pass in: (1) FX6-7 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the disk paired edges and a pale front on the advancing interior. Keep the empty space outside the disk untouched.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Check locked radius and one monotonic inner front; do not resize the hit disk with the fill.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-7 concentric bands remain round but are dark in the LA8 greyscale plate.

### `FX11-8`, follows `FX6-8`: Shockwave path, Way A

Follows `FX6-8`. Way: by code, no picture to draw.

- Pass in: (1) FX6-8 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the full path paired edges including the cut-out sides of any safe wedge. Make the inward or outward ticks pale; lock the direction from the card.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Check inner/outer limits and wedge angle against the card; no filled wedge or damage-paint overflow.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-8 clipped arcs resemble FX9-2 m1/m2 on LA8 greyscale in normalized comparison; this is a candidate collision, not a player error.

### `FX11-9`, follows `FX6-9`: Shockwave path, Way B

Follows `FX6-9`. Way: by code, no picture to draw.

- Pass in: (1) FX6-9 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Give the full path paired edges and a pale leading radial sweep. Never fill the card's fixed safe wedge.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Check the wedge is clear on all three keys and the sweep travels along the printed radial path.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 4 FX6-9 interrupted ring shares sparse contours with the FX9-2 dashed entry on dark greyscale floors.

## `FX12`, follows `FX8`: New danger marks, each a strip of three fills in the form of `FX6` (6 tiles, 0 pictures to draw)

### `FX12-1`, follows `FX8-1`: Cone

Follows `FX8-1`. Way: by code, no picture to draw.

- Pass in: (1) FX8-1 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Keep the fan, add the inward dual edge and a clearly pale outward-moving crescent. Use the 0.75 L, 55-degree Hook example.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure 0.75 L from feet to rim, 55 degrees at the apex and three ordered crescent radii.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 5 FX8-1 frozen fan has a narrow edge ~0.62 device px at the weakest key and the pale crescent shifts outward.

### `FX12-2`, follows `FX8-2`: Clamp box

Follows `FX8-2`. Way: by code, no picture to draw.

- Pass in: (1) FX8-2 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Fit the fixed short box to 0.80 L along the attack and 0.62 L across before projection. Add the dual edge and two separately visible closing seams.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. In the underlying ground mask measure 77 × 60 device px (±1 px) at 96.4 px/L; two seams close only at release.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: FX8-2 - 1786x579.jpg, front of the Pod, only about 0.21 L appeared deep in the first review; seams emerge in m2.

### `FX12-3`, follows `FX8-3`: Fissure strip

Follows `FX8-3`. Way: by code, no picture to draw.

- Pass in: (1) FX8-3 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Set the fixed lane to 1.90 L long by 0.65 L across before projection. Keep a pale advancing tip above the separate soil trace.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure 183 × 63 device px (±1 px) in the world-plane mask; verify the same lane and a non-overflowing head on every key.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: FX8-3 - 1786x579.jpg, under the mouth and rider side, the lane is undersized and the m1-m3 change is mostly the lengthwise thread.

### `FX12-4`, follows `FX8-4`: Striped lingering patch

Follows `FX8-4`. Way: by code, no picture to draw.

- Pass in: (1) FX8-4 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Keep the same stripes and fixed edge on all still-harmful keys. Drain a separate pale rim arc; cut the active mark at damage cutoff, not before.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Compare binary fixed stripe masks: m1 through last live key identical; arc length decreases. First safe key has no active rim or stripes.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: FX8-4 - 1786x468.jpg, last active disk has far fewer red stripes; first-pass lift loses about 60% of painted pixels before the end.

### `FX12-5`, follows `FX8-5`: Narrow pre-release Bolt line

Follows `FX8-5`. Way: by code, no picture to draw.

- Pass in: (1) FX8-5 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Keep the 5.00 L sample path and 0.22 L hit width. Make the travelling pale head independent of the dark/pale rails.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Verify 5 L path between disk centers and 21 device px nominal track width before projection; compare the head position in three states.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 5 FX8-5 telegraph has a very small moving light and 1.71 px minimum outer detail; the rider hides part of the shaft.

### `FX12-6`, follows `FX8-6`: Curved Bolt line

Follows `FX8-6`. Way: by code, no picture to draw.

- Pass in: (1) FX8-6 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Apply the same pale travelling head and dark/pale rails along the locked bend. Retain the intended 1.00 L bend from the chord and 0.22 L width.
- Keep: Keep the authored hit outline fixed from first tell through release, exact lock position and card timings; keep safe gaps unpainted.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Check normal width, maximum offset from chord and that the head follows the same fixed path at all keys.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks.
- Cause and evidence: plan change. MEASURED: Round 5 FX8-6 midline bends, with thin sides at endpoints; curve's weakest line about 1.39 portrait device px in the original.

## `FX13`, follows `FX9`: New harmless cues, each a strip of three in the form of `FX6` (6 tiles, 0 pictures to draw)

### `FX13-1`, follows `FX9-1`: Arena ring, band to rising wall

Follows `FX9-1`. Way: by code, no picture to draw.

- Pass in: (1) FX9-1 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Apply paired edges to the physical band only. Keep quieter band shading within the 0.40 L annulus and the original rise to a standing wall.
- Keep: Keep LA1 stake mass, torn blue banners, intact centre and lock/rise beats; no inner danger wash.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Check 12.00 L playable diameter and 12.80 L outer before phone crop, empty center and zero added danger-colour pixels.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-bosses.md, The arena ring.
- Cause and evidence: plan change. MEASURED: Round 5 FX9-1 light band is 1.40:1 at LA8 m1; intact wall and physical stakes are distinct from a flat ground tell.

### `FX13-2`, follows `FX9-2`: Dashed grey entry mark

Follows `FX9-2`. Way: by code, no picture to draw.

- Pass in: (1) FX9-2 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Use true pairs of separated straight dashes with neutral dual edges. Remove the small secondary circle unless the card gives it a job.
- Keep: Keep entry placement, no filled center, no moving strike front.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count the authored entry pairs, and check a ≥12 px clear gap between each pair of separate strokes; blind-sort against FX6-8/-9.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour.
- Cause and evidence: plan change. MEASURED: Round 5 FX9-2 has a second outlined target in the right part of the motif; its dashes visually approach FX6-8 in the LA8 phone plate.

### `FX13-3`, follows `FX9-3`: Sand Ridges open corner bracket

Follows `FX9-3`. Way: by code, no picture to draw.

- Pass in: (1) FX9-3 clean brackets; (2) LA4 clean floor; (3) LA1 clean floor; (4) LA8 clean floor; (5) LA2 clean floor.
- Change: Keep the original four open corners for LA4 Sand Ridges only. Show local sand grain movement inside the locked bounds; that is not a release timer.
- Keep: Keep the exact neutral 1.50 × 0.45 L ridge bounds and empty center; no arrows or health damage.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count four disconnected elbows and check the center is empty; repeat on LA4 sand, with no amber root circle.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger.
- Cause and evidence: plan change. MEASURED: FX9-3 - 1786x579.jpg has four corner strokes on LA1 grass, nearly the same in all three frames; SHEETS-PLAN AT1-3 also misuses the code for Briar Snags.

### `FX13-4`, follows `FX9-4`: Neutral broken spawn circle

Follows `FX9-4`. Way: by code, no picture to draw.

- Pass in: (1) FX9-4 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Draw exactly three broad neutral arcs and cut a hollow arrival notch into one lip. Hold the arcs through active spawn placement; use local internal arrival motion only.
- Keep: Keep 0.70 L diameter, gaps and hollow centre; no danger wash, full rim or approach-to-hit timer.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count exactly three connected arcs, verify three clear gaps of ≥12 px in the projected prototype and no center fill. Blind-sort against FX9-2 and FX6-6/-7.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour.
- Cause and evidence: plan change. MEASURED: FX9-4 - 1786x579.jpg, the thin three arc segments nearly vanish in m3 and on the first-pass LA8 portrait grey plate the cue is hard to find.

### `FX13-5`, follows `FX9-5`: Neutral aura ring

Follows `FX9-5`. Way: by code, no picture to draw.

- Pass in: (1) FX9-5 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Break the weak thin halo into short separated dual-edge segments. Add the neutral ally pennant on affected bodies.
- Keep: Keep the aura's authored bounds (3 L radius example) and all buff timings; no centre fill or strike progress.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count clear gaps ≥12 px between adopted segments; flag/pennant is visible and stays at ally anchor; neutral in all palettes.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour.
- Cause and evidence: plan change. MEASURED: Round 5 FX9-5 has very fine gaps and a pale halo nearly invisible when lifted onto LA8 at phone scale.

### `FX13-6`, follows `FX9-6`: Neutral boss, lord or Runner source marker

Follows `FX9-6`. Way: by code, no picture to draw.

- Pass in: (1) FX9-6 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Keep the wing/source silhouette and hollow arrow on the small dark neutral backplate. Enable this as the neutral source-location state only.
- Keep: Keep the HUD-safe direction anchoring; no flash, no damage wash, no progress front, and no rule that hides the always-on source with Guide arrows.
- Test: On a 1179 x 2556 portrait frame, measure 72 × 54 device px plate, 18 px clear safe-edge inset and glyph contrast ≥4.5:1 against plate; compare silhouettes in a blind grey sort. Both states persist with Guide arrows off.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/LEAD-RULINGS.md, LR83.
- Cause and evidence: plan change. MEASURED: FX9-6 - 1786x579.jpg, small bat and hollow triangle at right edge have little separation from turf; the same old tile was used on the off-screen Crow Sweep.

## `FX14`, follows `FX10`: Lords' shared harmless art, in the form of `FX6` (3 tiles, 0 pictures to draw)

### `FX14-1`, follows `FX10-1`: Wall breaking into experience gems

Follows `FX10-1`. Way: by code, no picture to draw.

- Pass in: (1) FX10-1 m1 take 2 intact wall; (2) FX10-1 m2 wall crack only; (3) FX10-1 m3 gem scatter only; (4) FX9-1 physical band; (5) LA1 clean floor; (6) LA8 clean floor; (7) LA2 clean floor.
- Change: Double-edge the existing wall and its break stage using neutral paint. Keep the gem reveal separate from the time at which marks become harmless.
- Keep: Keep the selected m1 take 2 intact wall, followed by break and unfilled cyan pickup scatter; no new attack or recoloured gems.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Measure 16.00 L playable and 16.80 L outer ring width before crop; compare m1 intact, m2 visibly split, m3 gems only after clear, and no added danger-colour pixels.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-lords.md, What is to be drawn.
- Cause and evidence: plan change. STATED: Round 5 README FX10 rejected m1 take 1 for already showing splinters and gems; the picked intact sequence stays.

### `FX14-2`, follows `FX10-2`: Harmless reset brackets

Follows `FX10-2`. Way: by code, no picture to draw.

- Pass in: (1) FX10-2 clean mark only; (2) LA1 clean floor; (3) LA8 clean floor; (4) LA2 clean floor.
- Change: Replace the fine hatch rows with five broad neutral inward brackets confined to the short rim sector. Do not add a continuous backing line.
- Keep: Keep the card's reset timing and short curved sector, with an empty interior and no damage.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Count five separate inward glyphs, with a clear gap ≥12 px; no hatch stripes or changed pixels in the arena centre. Blind-sort against FX8-4 stripes and narrow Bolt lanes.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-lords.md, What is to be drawn.
- Cause and evidence: plan change. MEASURED: FX10-2 - 1786x579.jpg, slim diagonal strokes on the shallow upper arc are nearly unchanged across the three frames; original mid-cue contrast LA8 is 1.18:1.

### `FX14-3`, follows `FX10-3`: Distant lord source edge marker

Follows `FX10-3`. Way: by code, no picture to draw.

- Pass in: (1) FX10-3 clean helm silhouette and hollow arrow; (2) FX9-6 clean source marker shape; (3) LA1 clean floor; (4) LA8 clean floor; (5) LA2 clean floor.
- Change: Place the closed-helm source silhouette and hollow direction arrow on the same neutral backplate as FX9-6's source state.
- Keep: Keep lord identity, direction and HUD-safe anchoring; no danger timing progress.
- Test: On a 1179 x 2556 portrait frame, measure 72 × 54 device px plate, 18 px clear safe-edge inset and glyph contrast ≥4.5:1 against plate; compare silhouettes in a blind grey sort. Both states persist with Guide arrows off.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-lords.md, What is to be drawn; game-plan/LEAD-RULINGS.md, LR83.
- Cause and evidence: plan change. MEASURED: FX10-3 - 1786x579.jpg, right edge helmet was dark over patterned floor; original brackets are as narrow as ~1.48 device px in portrait.

## `FX15`, new in Round 6: Two cues split from `FX9-3` and `FX9-6`, new in Round 6 (2 tiles, 0 pictures to draw)

### `FX15-1`, new: Briar Snags: the broken amber root circle (split from FX9-3)

Follows nothing drawn before (new in Round 6). Way: by code, no picture to draw.

- Pass in: (1) AT1-3 clean broken roots after Cone; (2) AT21-1 m3 root circle only; (3) LA2 clean floor; (4) LA1 clean floor; (5) LA8 clean floor.
- Change: Use a separate neutral irregular root-circle overlay, with desaturated amber fibers and broken dark/light contour. Stage it after the parent danger mark, not as a timed hit.
- Keep: Keep the card's 0.90 L diameter, floor clipping, local strands, and slow-only meaning.
- Test: At 96.4 device px/L in color and luminance grey, p10 paired-edge contrast ≥3:1 and ≥95% dark-edge samples paired within 12 px. Zero painted pixels outside the authored footprint. Mask has an open/broken rim and no wash; no painted cue pixel within a CIEDE2000 distance of 10 of the active danger core `#CD2449` (the dE00 of `research/round6/tools/stag_coat.py`); measure 0.90 L diameter before floor clipping.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Briar Snags, LA2 Swarmer, Skirmisher and Splitter.
- Cause and evidence: plan change. MEASURED: After the Cone in AT1-3 and Bolt in AT21-1, the broken amber root art is distinct from all observed reserved-crimson clusters; this is not the four-corner FX9-3 shape.

### `FX15-2`, new: Attack-entry danger chevron (split from FX9-6)

Follows nothing drawn before (new in Round 6). Way: by code, no picture to draw.

- Pass in: (1) FX9-6 right-edge placement only; (2) AT2-2 Crow Sweep attack entry direction; (3) FX6-4 direction motif; (4) LA1 clean floor; (5) LA8 clean floor; (6) LA2 clean floor.
- Change: Split a filled directional danger chevron from the neutral source glyph. Use a pale internal progress accent on the matched neutral backplate; keep it directional and present through the announced off-screen tell.
- Keep: No wing/helm glyph and no hollow body. Respect existing off-screen attack permissions; never introduce a new off-screen regular attack.
- Test: On a 1179 x 2556 portrait frame, measure 72 × 54 device px plate, 18 px clear safe-edge inset and glyph contrast ≥4.5:1 against plate; compare silhouettes in a blind grey sort. Both states persist with Guide arrows off. Check the base shape has no hollow opening; pale state progresses to the same release as the announced attack.
- Source: game-plan/GAME-PLAN-settings.md, section 3 Danger marks in colour; game-plan/ENEMIES-behaviours.md, Marks, sound and reserved attacks; game-plan/LEAD-RULINGS.md, LR83.
- Cause and evidence: plan change. STATED: LR83 names attack-start chevrons separately from the location marker; SHEETS-PLAN AT2-2 referenced the FX9-6 neutral marker as the former.
