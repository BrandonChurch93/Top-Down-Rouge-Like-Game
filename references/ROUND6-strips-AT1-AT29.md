# Dusk Knight - Round 6 entries: attack strips, part one

Made by code for Project Planner at about 8:22 PM MT, Nov 29, 2026, from the Round 6 list. This file sets out the attack strips that follow the Round 5 sheets `AT1` to `AT29`: 28 sheets, 98 tiles, 141 entries, 95 pictures to draw (MEASURED by code from the list).

How to read it:

- The rules of the round, the codes, the words used and the order are in `references/SHEETS-PLAN.md`, section 11. Read that first.
- The same entries as data are in `references/ROUND6-ENTRIES.json`; `python3 research/round6/tools/entry.py <code>` prints the entries of one code, old or new.
- Every entry is a PROPOSAL of Project Planner, written by a helper who looked at the Round 5 picture and the plan. Brandon approved the nine recommendations as a whole on Nov 29, 2026; he chose no entry. MEASURED in an entry is its writer's measurement.
- `Pass in` lists what the picture call is given, in order. `Keep` is what must not change. `Test` is how the new picture is passed or failed. `Source` is the plan line the entry rests on.
- `picked` or `the pick` in an entry means the take that passed the reference chat's check, never a choice of Brandon's.
- In the entries of `AT93` a letter at the head of a test names its kind, from the brief the strip checkers worked to (`research/round6/briefs/PACKAGES-update.md`, `Strip checkers`): A one body, B one view, C the mark, D the poses, E the frame.

## `AT93`, follows `AT1`: The pilot (4 tiles, 12 pictures to draw)

### `AT93-1`, follows `AT1-1`: Boar Raider (`EN1-1`), Hook

Follows `AT1-1`, m6: AT1-1 Hook S3 follow-through. Way: draw again, 1 picture to draw.

- Pass in: (1) AT1-1 m5 clean original; (2) EN1-1 body cut-out.
- Change: Fault: in S3 the cleaver is raised overhead again, which reads as a second wind-up. Right state: cleaver carried low across the body past the near shoulder, feet planted where m5 has them, faint cone.
- Keep: floor, camera, feet, colours, cone footprint.
- Test: D: the cleaver head sits below the Boar Raider's shoulder line in m6 (MEASURED by pixel row of the blade against the shoulder row); A: same parts and colours as m5 side by side.
- Source: game-plan/ENEMIES-behaviours.md #### Hook, Swarmer (S3 crosses beyond the near shoulder)
- Cause and evidence: picture fault. MEASURED by eye on the clean m6 at 1100x619: blade above head.

### `AT93-2`, follows `AT1-2`: Siege-Breaker Ogre (`EN4-1`), B1 Breaker Charge

Follows `AT1-2`, m1-m5: AT1-2 Breaker Charge lane footprint. Way: by code, no picture to draw.

- Pass in: AT1-2 m1-m5 clean originals.
- Change: Fault: the lane is drawn 994 x 68 px, a 14.6:1 ratio, against the card's 1.6 L by 8 L (5:1). Lay the lane over again by code from the card numbers at the strip's scale, same start point and heading.
- Keep: body, floor, dust, run timing.
- Test: C: lane width over length is 0.20 within 5% and width equals the body width 1.6 L within a third (MEASURED by the danger-colour mask bbox)
- Source: game-plan/ENEMIES-bosses.md Card B1.
- Cause and evidence: shape or size. MEASURED by HSV danger mask on m4: bbox 994 x 68 px.

### `AT93-3`, follows `AT1-3`: Briar Thrall (`EN12-1`), Briar Snags on Hook

2 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT1-3`, m5-m8: AT1-3 Briar Thrall after the Hook. Way: draw again, 4 pictures to draw.

- Pass in: (1) AT1-3 m4 clean original; (2) EN12-1 body cut-out.
- Change: Fault: in m5 to m8 the Thrall crouches with claws forward in lunging poses while no Cone shows, which reads as a new Hook wind-up. Right state: the Thrall at rest or walking, claws lowered by the hips, shoulders up, as in m4.
- Keep: floor, camera, root ring (laid by code), colours.
- Test: D: in each of m5-m8 the claw tips are below the hip line and the torso tilt is within 10 degrees of m4 (MEASURED against m4 on a grid overlay)
- Source: game-plan/ENEMIES-behaviours.md #### Briar Snags, LA2 Swarmer, Skirmisher and Splitter.
- Cause and evidence: picture fault. MEASURED by eye on clean m5-m8 at 1100x619.

Change 2 of 2. Follows `AT1-3`, m5-m8: AT1-3 harmless root ring position. Way: by code, no picture to draw.

- Pass in: AT1-3 m5 clean original.
- Change: Fault: the harmless root ring shifts right about 110 full px (about 0.3 L) from m5 to m6 and moves again through m8. Lay the ring over by code at its m5 place in m5 to m8, amber, not the danger colour.
- Keep: the Thrall, floor.
- Test: C: ring centre within 5 px of m5 in m6-m8 (MEASURED by ring mask centroid); its colour is outside the danger hue range.
- Source: game-plan/ENEMIES-behaviours.md #### Briar Snags, LA2 Swarmer, Skirmisher and Splitter.
- Cause and evidence: picture fault. MEASURED by ring centroid, about 40 px at contact scale.

### `AT93-4`, follows `AT1-4`: Castellan Vane, Phase I (`EN6` take 2), V2 Gate Thrust, then the first gate phase change

4 changes, 7 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `AT1-4`, m1-m5: AT1-4 V2 lane footprint. Way: by code, no picture to draw.

- Pass in: AT1-4 m1-m5 clean originals.
- Change: Fault: the lane is 543 x 66 px where Vane's 2.20 L height (about 247 px) gives about 112 px per L, so the card's 1.0 by 3.5 L is about 112 x 393 px: length +38%, width -41%. Lay it over by code at 1.0 by 3.5 L from the hand.
- Keep: body, floor.
- Test: C: lane length and width each within a third of 3.5 L and 1.0 L at the strip's px per L (MEASURED by danger mask bbox)
- Source: game-plan/ENEMIES-lords.md ### V2. Gate Thrust, Castellan Vane.
- Cause and evidence: shape or size. MEASURED by HSV danger mask on m4: 543 x 66 px.

Change 2 of 4. Follows `AT1-4`, after m5: AT1-4 V2 strike keys. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT1-4 m4 clean original (W4 hold); (2) AT1-4 m5 clean original; (3) EN6-1 body cut-out.
- Change: Fault: the strike shows one key (m5) where the card names four phrases. Add three moments, 0.075 s each: heel pushes (before m5), top hand slides (before m5), tip hangs low (after m5); m5 stays as tip extends, the full-reach key. Damage is live from the first strike key at 0.00 s (heel pushes, the moving steel head), as the card says; no key is a delayed impact. Where the new moments sit, in the card's order: two after m4 (first `heel pushes`, then `top hand slides`), then m5 (`tip extends`), which keeps its number, then one after m5 (`tip hangs low`).
- Keep: floor, camera, lane, mantle and pennant.
- Test: D: four strike moments in the card's order, each labelled with its phrase, times summing to 0.30 s (MEASURED from the captions)
- Source: game-plan/ENEMIES-lords.md ### V2. Gate Thrust, Castellan Vane (Strike; Keys patched)
- Cause and evidence: plan gap. STATED: Strike line lists four phrases; strip has one strike moment.

Change 3 of 4. Follows `AT1-4`, m7: AT1-4 R2 heel lifts. Way: draw again, 1 picture to draw.

- Pass in: (1) AT1-4 m6 clean original; (2) AT1-4 m8 clean original; (3) EN6-1 body cut-out.
- Change: Fault: R2 is a crouch with the halberd angled forward, the same silhouette as m2's wind-up. Right state: upright, heel lifting behind a near-upright shaft, as the card's R2.
- Keep: floor, camera, colours.
- Test: D: shaft angle within 20 degrees of upright and hip height within 10% of m6 (MEASURED on a grid overlay)
- Source: game-plan/ENEMIES-lords.md ### V2. Gate Thrust, Castellan Vane (Recovery)
- Cause and evidence: picture fault. MEASURED by eye: m7 and m2 side by side.

Change 4 of 4. Follows `AT1-4`, m10-m12: AT1-4 first gate facing. Way: edit, 3 pictures to draw.

- Pass in: (1) AT1-4 m10-m12 clean originals; (2) AT1-4 m9 clean original; (3) EN6-2 body cut-out, mirrored by code.
- Change: Fault: Vane faces right in m1 to m9 and left in m10 to m12 with no turn on the card. Right state: the same poses facing right, as in m9.
- Keep: floor, camera, poses, colours.
- Test: A and B: in m10-m12 the halberd head is on the lane side of the body, as in m9 (MEASURED by head x against body centre x)
- Source: game-plan/ENEMIES-lords.md ### V2. Gate Thrust, Castellan Vane.
- Cause and evidence: picture fault. MEASURED by eye on clean m9-m12.

## `AT94`, follows `AT2`: Swarmer, Pack Flanker and Plunderer cards, full (4 tiles, 5 pictures to draw)

### `AT94-1`, follows `AT2-1`: Boar Raider, elite (`EN27-1`), Raking Pair

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT2-1`, m1,m2,m3,m4,m5,m6,m7,m8,m12,m13: Raking Pair. Way: by code, no picture to draw. Made after `FX12-1` has passed.

- Pass in: (1) AT2-1 m1 and m5 clean body and first fan origin; (2) AT2-1 m12 clean body and second fan origin; (3) EN27-1 cut-out; (4) LA1 floor; (5) FX8-1 Cone (the Round 6 mark `FX12-1`).
- Change: Plate: Use LA1 at 96.4 px/L, elite Boar Raider at 1.35 L and each 0.75 L, 55-degree FX8-1 fan at its locked feet. Hold the fan throughout the 0.10 s strike; show the second bearing 35 degrees from the first, fixed from tell through strike. Caption affected originals 'mark not to scale, see plate'.
- Keep: Existing timing and reuse of the pose cycle; no fan after each strike's actual damage window.
- Test: Log locked origin and bearings and compare the polygon for S1 through S4 in each strike. The polygon is fixed within each cut and the bearings differ by 35 degrees, with a visible fill throughout the active keys.
- Source: game-plan/ENEMIES-behaviours.md, Raking Pair, elite Swarmer and Hook, Swarmer.
- Cause and evidence: picture fault. MEASURED on the 1100 px clean m1 by eye-picked points: clear horizontal fan reach x≈480 to 742, about 262 px, versus about 240 px crest-to-feet; the Round 5 intended reach is 0.75/1.35 (0.56) of height, or about 133 px at this body's drawn scale. It stays oversized in m2-m5 and m12-m13, and fades prematurely in m6-m8. In m12-m13 the second fan's upper spoke rotates towards horizontal against fixed paving.

Change 2 of 2. Follows `AT2-1`, m7: Raking Pair. Way: draw again, 1 picture to draw.

- Pass in: (1) AT2-1 m1 clean, intact Boar Raider; (2) AT2-1 m6 clean, cleaver through centre; (3) AT2-1 m8 clean, low extension; (4) EN27-1 cut-out.
- Change: Draw S3 with the cleaver already past the near shoulder and the torso following through. Do not raise the cleaver back behind the head in a fresh loading silhouette.
- Keep: Same cleaver and buckler in the same hands, fixed feet anchor, elite rim, framing and body parts.
- Test: Lay S2, S3 and S4 side by side without marks. Tick the blade through centre at S2, past the near shoulder at S3, and out low at S4; the first occurrence of a raised load between these is a fail.
- Source: game-plan/ENEMIES-behaviours.md, Raking Pair, elite Swarmer and Hook, Swarmer.
- Cause and evidence: picture fault. MEASURED by eye, clean m7: over the body's screen-left shoulder the cleaver points up and back toward the top of the image, like the setup; m6 and m8 show the hand and blade thrust forward or low.

### `AT94-2`, follows `AT2-2`: Carrion Crow-Swarm (`EN2-4`), Crow Sweep

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT2-2`, m1,m2,m3,m4,m5,m6,m7,m8: Crow Sweep. Way: by code, no picture to draw. Made after `FX11-4` and `FX15-2` have passed.

- Pass in: (1) AT2-2 m1 clean and m6 clean; (2) EN2-4 flock cut-out; (3) LA1 floor; (4) FX6-4 Stampede lane (the Round 6 mark `FX11-4`); (5) the filled danger attack-entry chevron (the Round 6 mark sheet split from FX9-6; FX9-6 is the neutral source marker only) (the Round 6 mark `FX15-2`).
- Change: Plate: Show the actual 1.40 L lane and 0.45 L live front on LA1 at 96.4 px/L (upright-phone wave view, game-plan/SCREENS-run.md). Use the EN2-4 formation, with Fodder crows at 0.55 L each where separable; show only the complete entry cue during W1-W5, then move the live front with no lingering entry cue. Caption the original poses 'mark not to scale, see plate'.
- Keep: Chevrons during the tell, one straight crossing, the card's travel rate and painted pose loop.
- Test: At each wind-up sample count one complete danger attack-entry chevron and no on-screen flock; at each strike sample measure a 0.45 L front inside the lane and no damage ahead of or behind it.
- Source: game-plan/ENEMIES-behaviours.md, Crow Sweep, Carrion Crow-Swarm event only; What the warning tells the rider.
- Cause and evidence: picture fault. MEASURED by eye: clean m1-m5 show the flock already in the viewport. In m6-m8 the entry icon remains behind the flock and the prominent arrow/chevrons remain well ahead of the live front. The painted lane physically touches both frame edges.

Change 2 of 2. Follows `AT2-2`, m9,m10,m11: Crow Sweep. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT2-2 m1 clean, first intact flock; (2) AT2-2 m8 clean, last complete strike flock; (3) EN2-4 flock cut-out.
- Change: Draw the opening, banking and dispersing flock as whole harmless R1-R3 pose references with room around the wings. Use the game camera, not a cropped painting, to hide the whole recovery outside the far edge.
- Keep: Glossy blue-black flock, same wing structure, open-bank-disperse order, 0.40 s harmless recovery, no separate bird hits.
- Test: For each clean pose, tick full wing and body silhouettes with empty space to the image edge. In the viewport overlay check the recovery starts only once the crossing boundary is passed, and deals no damage.
- Source: game-plan/ENEMIES-behaviours.md, Crow Sweep, Carrion Crow-Swarm event only.
- Cause and evidence: picture fault. MEASURED by eye: clean m9 cuts several birds at the right edge; m10 cuts bodies and wings at the top/right corner; m11 cuts the leading bird at the right edge. The positions illustrate exit but omit painted parts.

### `AT94-3`, follows `AT2-4`: Gargoyle Hound, elite (`EN27-2`), Crossing Pair

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT2-4`, m1,m2,m3,m4,m12,m13: Crossing Pair. Way: by code, no picture to draw. Made after `FX11-2` has passed.

- Pass in: (1) AT2-4 m12 clean lock and redrawn m13 body; (2) EN27-2 cut-out; (3) LA1 floor; (4) FX6-2 Charge lane (the Round 6 mark `FX11-2`).
- Change: Plate: Draw both locked 1.50 L by 0.52 L rectangles on the LA1 floor at 96.4 px/L and size the EN27-2 body to 1.35 L, using the redrawn m13 pose for the return sample. Keep the second far endpoint from W4 into S2 and move only the 0.52 L leading box. Caption the affected source moments 'mark not to scale, see plate'.
- Keep: The intact hound poses apart from the separate m13 redraw, first recovery before the second tell, and the lower-right bearing on the return.
- Test: Read geometry back in world units: both rectangles must be 1.50 by 0.52 L on unobstructed ground, the second endpoint stays fixed across the switch to strike, and the 0.52 L deep live leading box stays inside it.
- Source: game-plan/ENEMIES-behaviours.md, Crossing Pair, elite Pack Flanker.
- Cause and evidence: picture fault. MEASURED by eye and pixel endpoints: clean m1-m4 preserve a lane about 560 px long. Even the fully extended m4 nose-to-tail silhouette is only about 400 px, and without the articulated tail the body is much shorter; the card's 1.50 L lane compared with the 1.35 L class body is 1.11 body lengths. In clean m12 and m13, the return lane's length and bearing shift against the same paving.

Change 2 of 2. Follows `AT2-4`, m13: Crossing Pair. Way: draw again, 1 picture to draw.

- Pass in: (1) AT2-4 m1 clean intact hound; (2) AT2-4 m12 clean locked return crouch; (3) AT2-4 m6 clean driving silhouette; (4) EN27-2 cut-out.
- Change: Draw S2 already farther down-right along the second lane from m12's locked feet. Keep the forelegs spread and torso long; do not shift the Hound back up the lane at release.
- Keep: Lower-right facing, fixed floor and camera, wings and tail, and 0.26 s total strike.
- Test: Register m12 and m13 by the floor stones, then project the hound's ground anchor onto the vector of the locked second lane. The S2 anchor must be forward of W4, not behind it.
- Source: game-plan/ENEMIES-behaviours.md, Crossing Pair, elite Pack Flanker.
- Cause and evidence: picture fault. MEASURED by eye and approximate clean-image coordinates at 1100 px width: the near forepaw shifts from x≈850 to x≈795 and the nose from x≈925 to x≈865 against the fixed stones. The hound faces down-right in both but shifts back along its intended path at S2.

### `AT94-4`, follows `AT2-5`: Camp Looter (`EN2-5`), Back Kick

Follows `AT2-5`, m5,m6: Back Kick. Way: by code, no picture to draw. Made after `FX12-1` has passed.

- Pass in: (1) AT2-5 m4 clean pose and rear Cone origin; (2) FX8-1 Cone (the Round 6 mark `FX12-1`).
- Change: Overlay: Replace the rear fan at its original feet bearing with the fixed 0.75 L, 60-degree Cone through S3, then clear it for Recovery. Do not slide the Cone with the rear foot or chest.
- Keep: Fox, chest, kick and exit poses, one Graze maximum in 0.12 s.
- Test: Compare S1-S3 with the footprint rendered: the same three landmarks (origin and two rim corners) coincide and transparent danger wash is present until Recovery starts.
- Source: game-plan/ENEMIES-behaviours.md, Back Kick, Plunderer.
- Cause and evidence: picture fault. MEASURED by eye in clean m5 and m6: the sector to the left of the Looter fades, then is effectively reduced to a ground ghost, before the last Strike key ends.

## `AT95`, follows `AT3`: Heavy Shieldbearer and Telegraphed Charger cards, full (4 tiles, 0 pictures to draw)

### `AT95-1`, follows `AT3-1`: Ogre-Knight (`EN1-3`), Shield Shove

Follows `AT3-1`, m5,m6: Shield Shove. Way: by code, no picture to draw. Made after `FX12-1` has passed.

- Pass in: (1) AT3-1 m4 clean pose and Cone origin; (2) FX8-1 Cone (the Round 6 mark `FX12-1`).
- Change: Overlay: Hold the stationary 0.90 L, 70-degree danger fan through S3 of the 0.14 s Strike. Remove it at Recovery, not while the shield is still leaning through the active pose.
- Keep: A single impact accent, locked feet, unchanged shield and weapon hands.
- Test: Tick one unchanged filled fan on each of S1-S3. Check no damage fan appears on R1.
- Source: game-plan/ENEMIES-behaviours.md, Shield Shove, Heavy Shieldbearer.
- Cause and evidence: picture fault. MEASURED by eye in clean m5 and m6: the fan ahead of the shield at screen-right weakens and then nearly disappears while the shield is still thrust out in S3.

### `AT95-2`, follows `AT3-2`: Ogre-Knight, elite (`EN11-1`), Braced Shove

Follows `AT3-2`, m6,m7,m8: Braced Shove. Way: by code, no picture to draw. Made after `FX12-1` has passed.

- Pass in: (1) AT3-2 m5 clean pose and Cone origin; (2) FX8-1 Cone (the Round 6 mark `FX12-1`).
- Change: Overlay: Hold the whole 1.25 L, 90-degree stationary danger fan through S4 of the 0.14 s Strike. Put no active fan in Recovery.
- Keep: The one hit window and the four painted shove poses, including the lowered shield corner on S4.
- Test: Verify the fixed fan polygon and visible fill at all four strike keys. Check no damage fan appears on R1.
- Source: game-plan/ENEMIES-behaviours.md, Braced Shove, elite Heavy Shieldbearer.
- Cause and evidence: picture fault. MEASURED by eye in clean m6-m8: the sector ahead of the shield fades at the punch, then disappears at the lean and dropped corner.

### `AT95-3`, follows `AT3-3`: Battering Rammer (`EN2-2`), Ram

Follows `AT3-3`, m4,m5,m6: Ram. Way: by code, no picture to draw. Made after `FX11-3` has passed.

- Pass in: (1) AT3-3 m4 clean drive pose; (2) AT3-3 m6 clean brake pose; (3) FX6-3 Charge lane (the Round 6 mark `FX11-3`).
- Change: Overlay: Restore the fixed floor under the baked lane; show the active accent on the 0.75 L leading box during the 0.55 s drive. Fade the spent path without bringing the full red lane back during the brake or leading the body with the tell's bright timer.
- Keep: Straight travel, existing start and brake poses, dust as its own layer, no second impact.
- Test: At S1-S3 check that the only active geometry is the leading box, with its front following the body and its rear clipped at the start. The wake behind it has no renewed full danger wash.
- Source: game-plan/ENEMIES-behaviours.md, Ram, Telegraphed Charger; What the warning tells the rider.
- Cause and evidence: picture fault. MEASURED by eye in clean m4-m6: the full rectangle shows at launch, the mid-strike band sits ahead of the travelling body, and the full red wash returns behind the body at the far end in m6.

### `AT95-4`, follows `AT3-4`: Battering Rammer, elite (`EN11-4`), Turnback Ram

Follows `AT3-4`, m5,m6,m7,m13: Turnback Ram. Way: by code, no picture to draw. Made after `FX11-3` has passed.

- Pass in: (1) AT3-4 m1 clean outward anchor; (2) AT3-4 m12 clean return anchor; (3) AT3-4 m13 clean body; (4) FX6-3 Charge lane (the Round 6 mark `FX11-3`).
- Change: Overlay: Restore the fixed floor under the baked lanes; protect the separately locked 3.50 L outward and 2.40 L return paths, both 0.95 L wide. At release switch from the swept timing band to the 0.95 L leading box and fade spent path.
- Keep: Separate locks, original card timing, and full recovery before the return tell.
- Test: On both legs inspect the world-space vertices and live front against the body at each S key. The far endpoint is fixed per leg and only the 0.95 L front is active.
- Source: game-plan/ENEMIES-behaviours.md, Turnback Ram, elite Telegraphed Charger.
- Cause and evidence: picture fault. MEASURED by eye in clean m5-m7 and m13: the overt danger stays ahead of the moving body, with a whole red lane on outward release and a brilliant far tip on the return while the body is still at mid-lane.

## `AT96`, follows `AT4`: Skirmisher and Sapper cards, full (5 tiles, 2 pictures to draw)

### `AT96-1`, follows `AT4-1`: Brigand Crossbowman (`EN1-4`), Single Bolt

Follows `AT4-1`, m5,m6,m8: Single Bolt. Way: by code, no picture to draw. Made after `FX11-1` and `FX12-5` have passed.

- Pass in: (1) AT4-1 m4 clean release pose; (2) FX8-5 pre-release visual (the Round 6 mark `FX12-5`); (3) FX6-1 bolt body (the Round 6 mark `FX11-1`).
- Change: Overlay: Restore the floor under the old line; show one released 0.22 L collision disk and its projectile, with the spent line fading behind it. Remove the pre-release tip and do not bring the section behind the bolt back on reload.
- Keep: The existing body poses, one release, locked aim, up to 5.00 L and 0.65 s flight.
- Test: Step past S1 and count one projectile, zero travelling tell tips, and no strong line from the weapon to a projectile already far away. The live hit disc follows only the ground shadow.
- Source: game-plan/ENEMIES-behaviours.md, Single Bolt, Skirmisher.
- Cause and evidence: picture fault. MEASURED by eye in clean m5, m6 and m8: m5 shows a bright tip at the far end in addition to the fired bolt; m6 still shows the painted flight row through the region behind it; in m8 the beam from the crossbow to the distant bolt returns after having cleared in m7.

### `AT96-2`, follows `AT4-2`: Brigand Crossbowman, elite (`EN11-2`), Fan Shot

Follows `AT4-2`, m9: Fan Shot. Way: by code, no picture to draw. Made after `FX11-1` has passed.

- Pass in: (1) AT4-2 m5 clean release pose; (2) AT4-2 m9 clean body; (3) FX6-1 bolt body (the Round 6 mark `FX11-1`).
- Change: Overlay: Remove the three baked origin-to-endpoint warning rays on the fixed floor in R1. Keep three fired bolts on the locked paths with short fading tails, each independently stopped by a wall.
- Keep: The lowered crossbow recovery, three existing bearings, one Hit at most from the fan, no new tell.
- Test: In R1 count three flying bolts on the 0 and plus/minus 18 degree routes, no new ray fan growing from the source, and no hurt area behind a shot.
- Source: game-plan/ENEMIES-behaviours.md, Fan Shot, elite Skirmisher and Single Bolt, Skirmisher.
- Cause and evidence: picture fault. MEASURED by eye in clean m9: three red lines still span from a point by the lowered shooter to the far points, with the three fired bolts already well away from the origin.

### `AT96-3`, follows `AT4-3`: Venom Toad (`EN14-4`), Acid Glob and Puddle

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT4-3`, m4,m9,m10,m12: Acid Glob and Puddle. Way: by code, no picture to draw. Made after `FX11-7`, `FX12-4` and `FX12-5` have passed.

- Pass in: (1) AT4-3 m4 clean release; (2) AT4-3 m9 clean endpoint and m10 clean splash; (3) AT4-3 m11 clean live-pool frame; (4) FX8-5 Bolt line (the Round 6 mark `FX12-5`); (5) FX6-7 Landing ring family (the Round 6 mark `FX11-7`); (6) FX8-4 patch (the Round 6 mark `FX12-4`).
- Change: Overlay: End the moving Bolt tell tip at release and follow the detached glob. On accepted termination, lock the whole 1.00 L rim at impact; drive the bright fill inward for 0.60 s, then keep the rim for 2.50 s live. A rejected splash or spent residue is neutral, not a dim red striped threat.
- Keep: Separate glob and pool damage windows, unchanged Toad poses apart from the separate redraws, and the three pool art references.
- Test: Scrub release, termination, mid-tell, live and spent. No tell tip after firing; the accepted rim is present at lock and its bright fill grows from rim to centre; rejected and spent frames have neither solid danger rim nor danger fill.
- Source: game-plan/ENEMIES-behaviours.md, Acid Glob and Puddle, LA3 Venom Toad and Lingering Bile.
- Cause and evidence: picture fault. MEASURED by eye in clean pictures: m4 shows a new tell tip with a glob already ejected; m9 shows red impact spatter without a rim; m10's bright inner disc reads centre-out; m12 retains a pink striped disc in the spent state.

Change 2 of 2. Follows `AT4-3`, m7,m8: Acid Glob and Puddle. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT4-3 m1 clean low pose; (2) AT4-3 m6 clean closed-mouth pose; (3) AT4-3 m9 clean settled pose; (4) EN14-4 cut-out.
- Change: Keep the throat deflated after release: show R1 with a slack sac and no renewed open-mouth cue, then R2 as a brief hop with that same slack throat. Leave the already-fired glob on its own layer.
- Keep: Same four feet, skin colours and body anchor, the short in-place recoil hop, and the separate pool tell.
- Test: Compare the throat outline and jaw of m6-m9 to the inflated W3 silhouette. In R1 the sac shrinks, R2 does not refill it or show a firing gape, and neither key spawns a new glob.
- Source: game-plan/ENEMIES-behaviours.md, Acid Glob and Puddle, LA3 Venom Toad.
- Cause and evidence: picture fault. MEASURED by eye in clean m7 and m8: the jaw opens again in R1, then the airborne R2 opens wide with a newly rounded pale throat that reads like the wind-up.

### `AT96-4`, follows `AT4-4`: Siege Sapper (`EN1-5` take 2), Lit Fuse

Follows `AT4-4`, m4: Lit Fuse. Way: by code, no picture to draw. Made after `FX11-7` has passed.

- Pass in: (1) AT4-4 m3 clean completed tell; (2) AT4-4 m4 clean blast and debris; (3) FX6-7 Landing ring (the Round 6 mark `FX11-7`).
- Change: Overlay: Do not restart the small timer ring on S1. Keep the one locked full radius 1.35 L disk during the 0.12 s hit and give it the release accent only.
- Keep: The small hot core as blast art, the initial body disappearance, and one damage zone only.
- Test: Step from W3 to S1: count one danger-radius outline, no running tell bead or new inner warning circle, and a centred blast accent without the body.
- Source: game-plan/ENEMIES-behaviours.md, Lit Fuse, Sapper and Lock and resolve.
- Cause and evidence: picture fault. MEASURED by eye in clean m4: a fresh inner pink ring wraps the hot core and the bright bead appears again on the lower-right part of the large rim, after the tell had reached the rim in m3.

### `AT96-5`, follows `AT4-5`: Siege Sapper, elite (`EN11-3`), Deep Fuse

Follows `AT4-5`, m7,m8: Deep Fuse. Way: by code, no picture to draw. Made after `FX11-7` has passed.

- Pass in: (1) AT4-5 m5 clean shared release; (2) AT4-5 m7 and m8 clean debris; (3) FX6-7 Landing ring (the Round 6 mark `FX11-7`).
- Change: Overlay: Let the ring wash decay without re-lighting the inner danger outline during the harmless debris and collapse keys. Preserve the fixed 1.80 L outer and 0.75 L core outlines before and on the one release.
- Keep: The first blast and simultaneous core/outer damage, no second hit and no body after S1.
- Test: Read ring intensity across S2-S4. It must not rise again when the small puff appears, and no second hit is scheduled on S3 or S4.
- Source: game-plan/ENEMIES-behaviours.md, Deep Fuse, elite Sapper.
- Cause and evidence: picture fault. MEASURED by eye in clean m7 and m8: after the outlines dim in m7, the centre circle becomes a distinct bright pink rim again around the harmless collapse in m8.

## `AT97`, follows `AT5`: Splitter cards, full (4 tiles, 7 pictures to draw)

### `AT97-1`, follows `AT5-1`: Bramble Pod (`EN13-1`), Shell Snap

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT5-1`, m1,m2,m3,m4,m5,m6: Bramble Pod, Shell Snap. Way: by code, no picture to draw. Made after `FX12-2` has passed.

- Pass in: (1) AT5-1 m1; (2) AT5-1 m2; (3) AT5-1 m3; (4) AT5-1 m4; (5) AT5-1 m5; (6) AT5-1 m6; (7) FX8-2 cut-out (the Round 6 mark `FX12-2`).
- Change: Overlay. Lay FX8-2 Clamp box by code over clean AT5-1 m1..m6 at the card's 0.80 L length by 0.62 L width (279 x 126 px at 348.7 px per L and 0.581 ground foreshortening, covering the 250 x 63 px drawn box). Pinch the two bright longitudinal seams inward across the 0.75 s tell (m1..m3), meet at the centreline on S1..S2 (m4..m5), and hold the closed stressed seam on S3 (m6) before clearing on m7.
- Keep: Clean body poses, LA2 floor, and moments m7..m9 without any ground mark.
- Test: Measured by pixel bounding box against EN13-1 width 272 px = 0.78 L (348.7 px/L): overlaid box is 279 px long (0.80 L, within 5%) by 126 px tall (0.62 L at 0.581 foreshortening, within 5%), covers x=411..661 and y=344..407 completely, stays uncut inside 1100x619, and shows bright centre seam through m4..m6.
- Source: game-plan/ENEMIES-behaviours.md, #### Shell Snap, Splitter.
- Cause and evidence: shape or size. MEASURED on AT5-1 m1..m6 against STATED Medium 0.78 L = 272 px: drawn FX8-2 box is 250 x 63 px (0.72 x 0.31 L vs 0.80 x 0.62 L card, width -49.8%), loses fill and seams in m5, and reopens seams in m6.

Change 2 of 2. Follows `AT5-1`, m4: Bramble Pod, Shell Snap. Way: draw again, 1 picture to draw.

- Pass in: (1) AT5-1 m3; (2) EN13-1 cut-out.
- Change: Redraw moment 4 (0.12 s strike, S1 drives both body edges forward into the short box) on the camera and LA2 floor of AT5-1 m3. Keep EN13-1's round spiny chestnut shell, top leaf tuft, and all four root legs anchored in place while both shell halves snap forward toward the front seam.
- Keep: Exact camera, zoom, LA2 forest floor, body position, and moments m1..m3 and m5..m9 of AT5-1.
- Test: Floor drift MAD <= 9/255 against AT5-1 m3 outside the body and mark mask; 0 non-floor body pixels on frame edges x=0, x=1099, y=0, y=618; reviewer ticks 4 visible root legs and a round spiny chestnut shell matching EN13-1.
- Source: game-plan/ENEMIES-behaviours.md, #### Shell Snap, Splitter.
- Cause and evidence: picture fault. MEASURED on AT5-1 m4.jpg: the round spiny shell flattens into a pointed horizontal cone and drops the front-right root leg (3 legs vs 4 in EN13-1 and m1..m3).

### `AT97-2`, follows `AT5-2`: Bramble Pod, elite (EN43-1), Elite Shell Snap

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT5-2`, m1,m2,m3,m4,m5,m6,m7,m8: Bramble Pod, elite, Elite Shell Snap. Way: by code, no picture to draw. Made after `FX12-2` has passed.

- Pass in: (1) EN43-1 cut-out; (2) FX8-2 cut-out (the Round 6 mark `FX12-2`); (3) LA2 floor.
- Change: Plate. Keep AT5-2 moments as pose references, add 'mark not to scale, see plate' to the strip caption, and build a by-code plate beside AT5-2 at 96.4 px per L on the LA2 floor showing EN43-1 at 1.35 L (130 px) with the card's 1.00 L long by 0.80 L wide FX8-2 Clamp box and two longitudinal seams pinching to the centreline across the 0.90 s tell and 0.12 s strike.
- Keep: AT5-2 moments as pose references and moments m9..m11 without a ground mark.
- Test: Measured by script on the plate at 96.4 px per L: EN43-1 body width is 130 px (1.35 L within 2 px), FX8-2 Clamp box is 96 px long (1.00 L) by 45 px tall (0.80 L at 0.581 foreshortening, within 2 px), and strip caption contains 'mark not to scale, see plate'.
- Source: game-plan/ENEMIES-behaviours.md, #### Elite Shell Snap, elite Splitter.
- Cause and evidence: shape or size. MEASURED on AT5-2 m1..m8 against STATED Elite 1.35 L = 277 px (205.2 px/L): drawn FX8-2 box is 333 px long (1.62 L vs 1.00 L card, +62.3%, so a 205 px overlay cannot cover it), turns seams crosswise in m3, drops one seam in m4, empties in m6, and reopens in m7..m8.

Change 2 of 2. Follows `AT5-2`, m3,m4,m5: Bramble Pod, elite, Elite Shell Snap. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT5-2 m2; (2) EN43-1 cut-out.
- Change: Redraw moments 3, 4, and 5 on the camera and LA2 floor of AT5-2 m2 using EN43-1 with its thin steady gold LR70 elite rim and four anchored root legs. In m3 (0.90 s tell, W3) hold both spiny shell halves loaded back with normal-height top leaves; in m4 (W4) quiver the shell edges once with no floating yellow vibration lines; in m5 (0.12 s strike, S1) drive both spiny shell edges forward without turning the shell into a pointed cone.
- Keep: Exact camera, zoom, LA2 floor, thin steady gold LR70 elite rim, and moments m1..m2 and m6..m11 of AT5-2.
- Test: Floor drift MAD <= 9/255 against AT5-2 m2 outside the subject mask; top leaf tuft height in m3 within 20% of m2 leaf tuft height in px; 0 bright yellow detached arc pixels outside the gold elite rim in m4; 4 visible root legs and round spiny shell in m5; 0 body pixels touching frame edges.
- Source: game-plan/ENEMIES-behaviours.md, #### Elite Shell Snap, elite Splitter.
- Cause and evidence: picture fault. MEASURED on AT5-2 m3.jpg, m4.jpg, m5.jpg: m3 balloons the leaf tuft to 2.5x height, m4 paints floating yellow comic shake arcs outside the shell, and m5 morphs the shell into a pointed horizontal snout with 3 legs.

### `AT97-3`, follows `AT5-3`: Bramble Pod (`EN13-1`), Split

Follows `AT5-3`, m4: Bramble Pod, Split. Way: draw again, 1 picture to draw.

- Pass in: (1) AT5-3 m3; (2) EN13-1 cut-out.
- Change: Redraw moment 4 (0.20 s strike, S1 eyes or tips of three Briarlings rise from low shadow at radius 0.85 L) on the camera and LA2 floor of AT5-3 m3. Keep EN13-1's collapsing chestnut husk with all four root legs still attached as in m3 and m5 while the three small Briarling tips break from shadow.
- Keep: Exact camera, zoom, LA2 floor, three child spawn positions at 0.85 L, and moments m1..m3 and m5..m9 of AT5-3.
- Test: Floor drift MAD <= 9/255 against AT5-3 m3 outside the subject mask; 0 body or child pixels on frame edges; reviewer ticks 4 visible root legs on the parent husk matching m3 and m5 plus 3 rising child tips.
- Source: game-plan/ENEMIES-behaviours.md, #### Split, Splitter on death.
- Cause and evidence: picture fault. MEASURED on AT5-3 m4.jpg: all four thick root legs of EN13-1 vanish completely, leaving a legless round pod before all four root legs reappear in m5 and m6.

### `AT97-4`, follows `AT5-4`: Bramble Pod, elite (EN43-1), Backlog Brood

Follows `AT5-4`, m4,m12: Bramble Pod, elite, Backlog Brood. Way: draw again, 2 pictures to draw. Drawn after `FX13-4` has passed.

- Pass in: (1) AT5-4 m3; (2) AT5-4 m11; (3) EN43-1 cut-out; (4) FX9-4 cut-out (the Round 6 mark `FX13-4`).
- Change: Redraw m4 from AT5-4 m3 and EN43-1 cut-out (0.60 s tell, W4 husk twitches once with three low child shadows on FX9-4 circles and no floating white comic shake curves). Redraw m12 from AT5-4 m11 and FX9-4 cut-out (0.75 s second tell at the upper-centre spot showing only the neutral broken FX9-4 circle with low dust and quivering shadow while the three first-brood children stand, with no standing fourth child yet).
- Keep: Exact camera, zoom, LA2 floor, gold LR70 elite rim on m4, three standing first-brood children in m12, and moments m1..m3, m5..m11, and m13.
- Test: Floor drift MAD <= 9/255 against m3 and m11 outside the subject mask; 0 detached white arc pixels outside the parent husk in m4; in m12 reviewer ticks 3 standing Briarlings plus 1 empty FX9-4 circle with flat dust shadow (fourth standing Briarling count = 0 in m12 vs 1 in m13).
- Source: game-plan/ENEMIES-behaviours.md, #### Backlog Brood, elite Splitter on death.
- Cause and evidence: picture fault. MEASURED on AT5-4 m4.jpg and m12_t2.jpg: m4 paints three pairs of floating white comic vibration arcs around the husk, and m12 draws a full-grown standing fourth Briarling on the new spawn circle during the wind-up before it shrinks halfway underground on m13's strike.

## `AT98`, follows `AT6`: Summoner cards, full (3 tiles, 4 pictures to draw)

### `AT98-1`, follows `AT6-2`: Coven Hexer, elite (EN43-2), Rank Raise

Follows `AT6-2`, m3,m8: Coven Hexer, elite, Rank Raise. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT6-2 m2; (2) AT6-2 m7; (3) EN43-2 cut-out; (4) EN12-1 cut-out.
- Change: Redraw m3 from AT6-2 m2 and EN43-2 cut-out (1.20 s tell, W3 peaked hold with three FX9-4 circles, keeping the raised wooden staff ring fully inside the top frame with clear margin). Redraw m8 from AT6-2 m7, EN43-2 cut-out, and EN12-1 cut-out (0.18 s strike, S4 keeping the ring-staff in the Hexer's front left hand as in m7 while the rear right arm holds and the third Briar Thrall stands unfolded).
- Keep: Exact camera, zoom, LA2 floor, gold LR70 elite rim, three spawn positions, and moments m1..m2, m4..m7, and m9..m11.
- Test: Floor drift MAD <= 9/255 against m2 and m7 outside the subject mask; 0 staff or body pixels within 12 px of top edge y=0 in m3; in m8 staff shaft x-centroid stays on the Hexer's front-right screen side matching m7 (within 40 px) with 3 standing EN12-1 Briar Thralls.
- Source: game-plan/ENEMIES-behaviours.md, #### Rank Raise, elite Summoner.
- Cause and evidence: picture fault. MEASURED on AT6-2 m3.jpg and m8.jpg: m3 clips 22 px of the raised staff ring flat against top edge y = 0, and m8 swaps the staff from the front left hand into the rear right hand behind the Hexer's back before returning in m9.

### `AT98-2`, follows `AT6-3`: Ring-Weaver (EN31-2), Fairy-ring Raise

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT6-3`, m1,m2,m3,m4,m5: Ring-Weaver, Fairy-ring Raise. Way: by code, no picture to draw. Made after `FX11-7` and `FX13-4` have passed.

- Pass in: (1) AT6-3 m1; (2) AT6-3 m2; (3) AT6-3 m3; (4) AT6-3 m4; (5) AT6-3 m5; (6) FX6-7 cut-out (the Round 6 mark `FX11-7`); (7) FX9-4 cut-out (the Round 6 mark `FX13-4`).
- Change: Overlay. Lay FX6-7 Landing ring at 1.20 L radius (plus two neutral FX9-4 broken child circles) by code over clean AT6-3 m1..m5, growing one inner fill ring outward from the centre to the fixed crimson rim across the 1.15 s tell (m1..m4) and peaking cleanly at S1 (m5) with no second inner bullseye ring before clearing on m6.
- Keep: Clean caster poses, LA7 floor, and moments m6..m10 without the danger ring.
- Test: Measured by radial crimson-intensity profile across the overlaid FX6-7 ellipse in m1..m5: outer crimson rim diameter stays fixed within 2 px across m1..m5, covers the 494 x 288 px drawn ring inside 1100x619, and has at most 1 inner ring peak between centre and outer rim (0 secondary centre bullseye peaks in m3..m5).
- Source: game-plan/ENEMIES-behaviours.md, #### Fairy-ring Raise, LA7 Ring-Weaver.
- Cause and evidence: picture fault. MEASURED on AT6-3 m3.jpg, m4_t2.jpg, m5.jpg against STATED FX6-7 recipe: m3..m5 leave a stray second small crimson bullseye circle at the centre after the inner fill ring has expanded outward.

Change 2 of 2. Follows `AT6-3`, m3,m4: Ring-Weaver, Fairy-ring Raise. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT6-3 m2; (2) EN31-2 cut-out.
- Change: Redraw m3 and m4 on the camera and LA7 floor of AT6-3 m2 using EN31-2 cut-out. In m3 (1.15 s tell, W3) align the three tan willow hoops aloft with clear margin below y = 0 and golden threads pulling toward the floor ring; in m4 (W4) hold those three willow hoops aloft with taut golden threads and trembling fingertips, with no floating white comic shake lines.
- Keep: Exact camera, zoom, LA7 glade floor, EN31-2 mask and tan willow hoops, and moments m1..m2 and m5..m10.
- Test: Floor drift MAD <= 9/255 against AT6-3 m2 outside the subject mask; 0 hoop pixels within 12 px of top edge y=0 in m3 and m4; in m4 all 3 willow hoops remain above shoulder height with golden floor threads present and 0 detached white shake-line pixels outside the hands.
- Source: game-plan/ENEMIES-behaviours.md, #### Fairy-ring Raise, LA7 Ring-Weaver.
- Cause and evidence: picture fault. MEASURED on AT6-3 m3.jpg and m4_t2.jpg: m3 clips 12 px of the top willow hoop at y = 0, and m4 drops all three hoops back around her waist, loses the taut floor threads, and paints white comic shake lines outside her hands.

### `AT98-3`, follows `AT6-4`: Ring-Weaver, elite (EN43-4), Fairy-ring Rank Raise

Follows `AT6-4`, m1,m2,m3,m4,m5: Ring-Weaver, elite, Fairy-ring Rank Raise. Way: by code, no picture to draw. Made after `FX11-7` and `FX13-4` have passed.

- Pass in: (1) AT6-4 m1; (2) AT6-4 m2; (3) AT6-4 m3; (4) AT6-4 m4; (5) AT6-4 m5; (6) FX6-7 cut-out (the Round 6 mark `FX11-7`); (7) FX9-4 cut-out (the Round 6 mark `FX13-4`).
- Change: Overlay. Lay FX6-7 Landing ring at 1.40 L radius (672 px wide at 240.0 px per L across EN43-4's 324 px = 1.35 L silhouette, covering the 499 px drawn ring inside 1100x619) plus three neutral FX9-4 broken child circles over clean AT6-4 m1..m5, growing one inner fill ring outward across the 1.20 s tell and peaking at S1 (m5) with no stray centre bullseye.
- Keep: Clean caster poses, LA7 floor, and moments m6..m11 without the danger ring.
- Test: Measured by radial crimson-intensity profile across the overlaid FX6-7 ellipse in m1..m5: outer crimson rim spans 672 x 390 px (within 4 px, uncut inside 1100x619 and covering x=416..916, y=190..479), with at most 1 inner ring peak between centre and rim and 3 neutral FX9-4 circles.
- Source: game-plan/ENEMIES-behaviours.md, #### Fairy-ring Rank Raise, LA7 elite Summoner.
- Cause and evidence: picture fault. MEASURED on AT6-4 m4_t2.jpg and m5.jpg against STATED FX6-7 recipe: m4..m5 leave a stray second small crimson bullseye ring at the centre after the inner FX6-7 fill ring has expanded to the outer rim.

## `AT99`, follows `AT7`: War Banner, Flier and Burrower cards, full (4 tiles, 8 pictures to draw)

### `AT99-1`, follows `AT7-1`: Warhorn Herald (`EN2-1`), Rally

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT7-1`, m1,m2,m3,m4,m5,m6,m7,m8,m9: Warhorn Herald, Rally. Way: by code, no picture to draw. Made after `FX13-5` has passed.

- Pass in: (1) EN2-1 cut-out; (2) FX9-5 cut-out (the Round 6 mark `FX13-5`); (3) LA1 floor.
- Change: Plate. Keep AT7-1 moments as pose references, add 'mark not to scale, see plate' to the strip caption, and render a by-code plate beside AT7-1 at 96.4 px per L on the LA1 floor showing EN2-1 at 0.78 L (75 px) centred inside the card's 2.40 L radius (4.80 L diameter, 463 px wide) FX9-5 neutral broken bone aura ring with 0 danger-crimson pixels.
- Keep: AT7-1 moments as pose references.
- Test: Measured by script on the plate at 96.4 px per L: EN2-1 width is 75 px (0.78 L within 2 px), FX9-5 broken bone ring spans 463 x 269 px (4.80 L diameter at 0.581 foreshortening, within 3 px) with 0 danger-crimson pixels, and strip caption contains 'mark not to scale, see plate'.
- Source: game-plan/ENEMIES-behaviours.md, #### Rally, War Banner.
- Cause and evidence: shape or size. MEASURED on AT7-1 m3 against STATED Medium 0.78 L = 206 px (264.1 px/L): drawn FX9-5 ring is 818 px wide (3.10 L vs 4.80 L card, -35.5%), and a true 1268 px ring exceeds the 1100 px frame width.

Change 2 of 2. Follows `AT7-1`, m8: Warhorn Herald, Rally. Way: draw again, 1 picture to draw.

- Pass in: (1) AT7-1 m7; (2) EN2-1 cut-out.
- Change: Redraw moment 8 (0.55 s recovery, R2 heel comes loose) on the camera and LA1 floor of AT7-1 m7 using EN2-1 cut-out. Keep the warhorn lowered near the waist and banner drooping from m7 while the rear heel lifts off the stones to step into m9.
- Keep: Exact camera, zoom, LA1 courtyard floor, EN2-1 colours and banner, and moments m1..m7 and m9.
- Test: Floor drift MAD <= 9/255 against AT7-1 m7 outside the subject mask; 0 body or banner pixels on frame edges; warhorn mouthpiece y-position stays below shoulder height (matching m7 within 35 px, not raised to the mouth).
- Source: game-plan/ENEMIES-behaviours.md, #### Rally, War Banner.
- Cause and evidence: picture fault. MEASURED on AT7-1 m8.jpg: after m7 lowers the horn to knee height in R1, m8 raises the warhorn back to the Herald's lips in a full wind-up blowing pose during recovery.

### `AT99-2`, follows `AT7-2`: Warhorn Herald, elite (`EN27-3`), Marching Rally

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT7-2`, m1,m2,m3,m4,m5,m6,m7,m8,m9,m10,m11: Warhorn Herald, elite, Marching Rally. Way: by code, no picture to draw. Made after `FX13-5` has passed.

- Pass in: (1) EN27-3 cut-out; (2) FX9-5 cut-out (the Round 6 mark `FX13-5`); (3) LA1 floor.
- Change: Plate. Keep AT7-2 moments as pose references, add 'mark not to scale, see plate' to the strip caption, and render a by-code plate beside AT7-2 at 96.4 px per L on the LA1 floor showing EN27-3 at 1.35 L (130 px) centred inside the card's 3.00 L radius (6.00 L diameter, 578 px wide) FX9-5 neutral broken bone aura unfolding outward across the 0.92 s tell.
- Keep: AT7-2 moments as pose references.
- Test: Measured by script on the plate at 96.4 px per L: EN27-3 width is 130 px (1.35 L within 2 px), FX9-5 broken bone ring spans 578 x 336 px (6.00 L diameter at 0.581 foreshortening, within 3 px) with 0 danger-crimson pixels, and strip caption contains 'mark not to scale, see plate'.
- Source: game-plan/ENEMIES-behaviours.md, #### Marching Rally, elite War Banner.
- Cause and evidence: picture fault. MEASURED on AT7-2 m1..m11: the FX9-5 bone ring shrinks inward from 1073 px in m1 to 711 px in m3 (-33.7%, backwards from STATED unfolding outward from the bearer's feet) and a true ring cannot cover the 1073 px drawn ring.

Change 2 of 2. Follows `AT7-2`, m8,m10: Warhorn Herald, elite, Marching Rally. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT7-2 m7; (2) AT7-2 m9; (3) EN27-3 cut-out.
- Change: Redraw m8 from AT7-2 m7 and EN27-3 cut-out (0.18 s strike, S4 keeping the warhorn lowered from m7 while sweeping the free hand outward for the cut-off). Redraw m10 from AT7-2 m9 and EN27-3 cut-out (0.55 s recovery, R2 keeping the warhorn lowered and banner drooping while the rear heel loosens).
- Keep: Exact camera, zoom, LA1 courtyard floor, banner colours, and moments m1..m7, m9, and m11.
- Test: Floor drift MAD <= 9/255 against m7 and m9 outside the subject mask; 0 body or banner pixels on frame edges; in both m8 and m10 warhorn mouthpiece stays below shoulder height (not at the lips) while m8 extends the free hand outward.
- Source: game-plan/ENEMIES-behaviours.md, #### Marching Rally, elite War Banner.
- Cause and evidence: picture fault. MEASURED on AT7-2 m8.jpg and m10.jpg: m8 puts the horn back to the lips during S4 after m7 lowered it, and m10 raises the horn back to the lips in m1's wind-up pose during recovery R2.

### `AT99-3`, follows `AT7-5`: Root Creeper (`EN13-4`), Erupt

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT7-5`, m4,m5,m6,m7,m8,m9: Root Creeper, Erupt. Way: by code, no picture to draw. Made after `FX12-3` has passed.

- Pass in: (1) EN13-4 cut-out; (2) FX8-3 cut-out (the Round 6 mark `FX12-3`); (3) LA2 floor.
- Change: Plate. Keep AT7-5 moments as pose references, add 'mark not to scale, see plate' to the strip caption, and render a by-code plate beside AT7-5 at 96.4 px per L on the LA2 floor showing EN13-4 at 0.78 L (75 px) with the card's 1.90 L long by 0.65 L wide FX8-3 Fissure strip starting 0.35 L behind the seam and carrying its outward-travelling fault crack across the 0.95 s tell and 0.18 s strike.
- Keep: AT7-5 moments as pose references and moments m1..m3 and m10..m12 without a ground mark.
- Test: Measured by script on the plate at 96.4 px per L: EN13-4 width is 75 px (0.78 L within 2 px), FX8-3 Fissure strip is 183 px long (1.90 L) by 36 px tall (0.65 L at 0.581 foreshortening, within 2 px) starting 34 px (0.35 L) behind the seam, and strip caption contains 'mark not to scale, see plate'.
- Source: game-plan/ENEMIES-behaviours.md, #### Erupt, Burrower.
- Cause and evidence: shape or size. MEASURED on AT7-5 m6..m9 against STATED Medium 0.78 L = 383 px (491.0 px/L): drawn 449 x 38 px FX8-3 strip is 0.91 L long (-51.9%) by 0.13 L wide (-79.5% vs 0.65 L card), loses its crack in m8..m9, and a true 933 px strip exceeds the 1100 px frame.

Change 2 of 2. Follows `AT7-5`, m5: Root Creeper, Erupt. Way: draw again, 1 picture to draw.

- Pass in: (1) AT7-5 m4; (2) AT7-5 m6; (3) EN13-4 cut-out.
- Change: Redraw moment 5 (0.95 s tell, W2 ridge fattens and a blunt snout or claw tips break through) on the camera and LA2 floor of AT7-5 m4. Show only a fattened soil mound with EN13-4's blunt snout tip and front claw tips poking through the dirt, lower and smaller than m6's curved head and back.
- Keep: Exact camera, zoom, LA2 forest floor, emergence seam position, and moments m1..m4 and m6..m12.
- Test: Floor drift MAD <= 9/255 against AT7-5 m4 outside the subject mask; exposed creature pixel area above the dirt mound in m5 is <= 75% of m6's exposed creature area and <= 35% of m1's full standing body area, with segmented upper forearms still buried.
- Source: game-plan/ENEMIES-behaviours.md, #### Erupt, Burrower.
- Cause and evidence: picture fault. MEASURED on AT7-5 m5.jpg: W2 leaves the entire above-ground m1 body and both full segmented forearms sitting on top of the dirt before the creature sinks back underground in m6 and erupts in m7.

### `AT99-4`, follows `AT7-6`: Root Creeper, elite (EN43-3), Double Break

2 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT7-6`, m4,m5,m6,m7,m8,m9,m10,m11,m15,m16: Root Creeper, elite, Double Break. Way: by code, no picture to draw. Made after `FX12-3` and `EN105-1` have passed.

- Pass in: (1) EN43-3 cut-out (LR104: the Round 6 take, tile `EN105-1`, once it has passed); (2) FX8-3 cut-out (the Round 6 mark `FX12-3`); (3) LA2 floor.
- Change: Plate. Keep AT7-6 moments as pose references, add 'mark not to scale, see plate' to the strip caption, and render a by-code plate beside AT7-6 at 96.4 px per L on the LA2 floor showing EN43-3 at 1.35 L (130 px) with both FX8-3 Fissure strips: the first 2.40 L long by 0.80 L wide (1.10 s tell, 0.18 s strike) and the second rotated 90 degrees clockwise at 1.90 L long by 0.65 L wide (0.90 s tell, 0.18 s strike).
- Keep: AT7-6 moments as pose references and moments m1..m3 and m12..m14 without a ground mark.
- Test: Measured by script on the plate at 96.4 px per L: EN43-3 width is 130 px (1.35 L within 2 px), strip 1 is 231 x 45 px (2.40 x 0.80 L foreshortened), strip 2 rotated 90 deg CW is 63 px wide by 106 px tall (0.65 x 1.90 L foreshortened, within 2 px), and strip caption contains 'mark not to scale, see plate'.
- Source: game-plan/ENEMIES-behaviours.md, #### Double Break, elite Burrower.
- Cause and evidence: shape or size. MEASURED on AT7-6 m6..m11 and m15 against STATED Elite 1.35 L = 410 px (303.7 px/L): first FX8-3 strip is 0.23 L wide vs 0.80 L card (-70.9%) and vanishes in m10..m11, second strip is 1.18 x 0.38 L vs 1.90 x 0.65 L card, and both true lengths exceed the 1100x619 frame.

Change 2 of 2. Follows `AT7-6`, m5,m7,m11,m13: Root Creeper, elite, Double Break. Way: draw again, 4 pictures to draw. Drawn after `EN105-1` has passed.

- Pass in: (1) AT7-6 m4; (2) AT7-6 m6; (3) AT7-6 m10; (4) AT7-6 m12; (5) EN43-3 cut-out (LR104: the Round 6 take, tile `EN105-1`, once it has passed).
- Change: Redraw four moments on the LA2 floor using EN43-3 with its gold LR70 elite rim: m5 (1.10 s tell, W2) shows only a fattened soil ridge with blunt snout and claw tips; m7 (W4) holds m6's curved back and head with brow slightly higher and arms buried; m11 (0.18 s strike, S4) keeps m10's low caught-feet crouch while the last ridge collapses; m13 (0.68 s recovery, R2) pulls the hind root body clear onto all fours from m12 without rearing up or raising a claw.
- Keep: Exact camera, zoom, LA2 floor, thin steady gold LR70 elite rim, and moments m1..m4, m6, m8..m10, m12, and m14..m16.
- Test: Floor drift MAD <= 9/255 against neighbouring moments outside the subject mask; exposed creature pixel area in m5 and m7 is <= 40% of m1's full standing body area with forearms buried; in m11 and m13 head y-top stays at or below m10/m12 crouched height (within 30 px) with all claws grounded.
- Source: game-plan/ENEMIES-behaviours.md, #### Double Break, elite Burrower.
- Cause and evidence: picture fault. MEASURED on AT7-6 m5.jpg, m7.jpg, m11.jpg, m13.jpg: m5 and m7 show the full above-ground m1 body and segmented forearms before m8's S1 break-out, m11 rears high roaring like a second S1 eruption, and m13 rears upright with left claw raised like a new wind-up in recovery.

## `AT100`, follows `AT8`: Keep giants, part one (4 tiles, 3 pictures to draw)

### `AT100-1`, follows `AT8-1`: Giant Boar Raider (`EN3-3`), Giant Hook

Follows `AT8-1`, m5,m8: Giant Boar Raider, Giant Hook. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT8-1 m4 clean; (2) AT8-1 m6 clean; (3) AT8-1 m9 clean; (4) EN3-3 cut-out.
- Change: m5 (strike S2) shows the cleaver lifted back behind the head, the same pose as the wind-up m2, while the cone is lit. Draw S2 as the card has it: the cleaver past the far (shield-side) shoulder, the arm across the body, between the low cut of m4 and the settle of m6. m8 (recovery 2, step forward) shows the cleaver raised high behind the head again; draw the step forward with the cleaver low, as in m7 and m9.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip.
- Test: A reviewer ticks: in m5 and m8 the cleaver blade is below the top of the head and is not behind the head; m5 has the cleaver on the shield side of the body; laid side by side, neither m5 nor m8 can be swapped with m1, m2 or m3 (blind sort of the five body crops by three people: all place m5 and m8 after m4).
- Source: game-plan/ENEMIES-behaviours.md, #### Giant Hook, inherited giant Swarmer move (Strike S2, Recovery); game-plan/boss-cards/LA1-borderland-keep.md, ## Giant Boar Raider (Attacks inherited)
- Cause and evidence: picture fault. MEASURED by looking at the clean moments AT8-1/m5_t2.jpg and m8.jpg beside m2.jpg: cleaver raised behind the head in all three; m4 and m6 have it low in front.

### `AT100-2`, follows `AT8-2`: Giant Boar Raider (`EN3-3`), G1 Warcry Rally

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT8-2`, m1-m7: Giant Boar Raider, G1 Warcry Rally. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The six grey entry marks and the six Boar Raiders of m5 to m7 sit on the band's 2.5 L rim; the card puts the marks at six points of the ring wall, where the regulars enter. Moments stay as pose references, captions gain `mark not to scale, see plate`, and a by-code plate shows the giant at 1.85 L, the 2.5 L band and the six entry marks on the ring wall of the arena. Scale and arena size as the arena plate rules of LR164; say the px per L on the plate.
- Keep: All seven moments as drawn.
- Test: By code on the plate: band outer radius 2.5 L within 3%; six entry marks on the wall line; no entry mark inside the band.
- Source: game-plan/ENEMIES-bosses.md, `**Card G1: Warcry Rally**` (Tell, Strike)
- Cause and evidence: picture fault. MEASURED on the clean sheet: all six dashed marks lie on the outer outline of the band in m1 to m4, and the six raiders stand on those spots in m5 to m7. STATED: card G1, `entry marks (dashed grey) at six points of the ring wall`.

Change 2 of 2. Follows `AT8-2`, m3: Giant Boar Raider, G1 Warcry Rally. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Overlay. On m3 (the held end of the tell) lay the Shockwave ring fill again by code at its full state: way B fill out to the 2.5 L rim, same outer outline as m1 and m2. The drawn m3 has its inner fill ring back at the size of m1.
- Keep: The body and floor of m3 take 2; the six grey entry marks.
- Test: By code: the bright fill edge in m3 lies within 10 px of the outer outline all round; fill radius m1 < m2 < m3.
- Source: game-plan/ENEMIES-bosses.md, `**Card G1: Warcry Rally**` (Tell)
- Cause and evidence: picture fault. MEASURED on the clean sheet: inner bright ring about 110 px wide in m1, about 245 px in m2, about 110 px again in m3 take 2 (frame 460 px wide). STATED: README line 969 asked for the fill at the outer rim.

### `AT100-3`, follows `AT8-3`: Giant Gargoyle Hound (`EN3-4`), Giant Cut-in

Follows `AT8-3`, m1-m5: Giant Gargoyle Hound, Giant Cut-in. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The lane is drawn about 0.2 to 0.3 L wide on the picture (0.34 to 0.56 L if the floor's 0.57 squash is allowed for) against the card's 1.30 L, and 2.98 L long against 2.25 L; the hound lands at the drawn far end, so a shorter lane laid over would not cover it. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the hound at 1.85 L with a lane 2.25 by 1.30 L, FX6-2 chevrons, at the three tell fills.
- Keep: All moments as drawn.
- Test: By code on the plate: lane length 2.25 L and width 1.30 L within 3% at the stated px per L.
- Source: game-plan/ENEMIES-behaviours.md, #### Giant Cut-in, inherited giant Pack Flanker move (Strike)
- Cause and evidence: picture fault. MEASURED by colour mask on AT8-3/m4.jpg (1100 px wide): lane 635 px long, 42 to 69 px across; hound nose to rump about 395 px read from the sheet (1.85 L, so about 213 px per L).

### `AT100-4`, follows `AT8-4`: Giant Gargoyle Hound (`EN3-4`), G2 Pounce Chain

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT8-4`, m1-m8: Giant Gargoyle Hound, G2 Pounce Chain. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The three lanes are drawn about 3.8 L long on the picture and about 0.44 L wide against the card's 2.25 by 1.30 L each, laid as a zigzag that fills the frame; the landings sit at the drawn ends. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the hound at 1.85 L and three lanes of 2.25 by 1.30 L, each from the end of the last, at the times of the card's timeline.
- Keep: All moments as drawn (m8 after its redraw).
- Test: By code on the plate: each lane 2.25 by 1.30 L within 3%; lane 2 starts at lane 1's end, lane 3 at lane 2's end.
- Source: game-plan/ENEMIES-bosses.md, `**Card G2: Pounce Chain**` (Tell, Timeline)
- Cause and evidence: picture fault. MEASURED by colour mask on m1 (1100 px wide): lane 1 box 451 by 381 px, about 590 px along; across about 69 px; hound about 289 px read from the sheet (about 156 px per L).

Change 2 of 2. Follows `AT8-4`, m8: Giant Gargoyle Hound, G2 Pounce Chain. Way: draw again, 1 picture to draw.

- Pass in: (1) AT8-4 m7 take 2 clean; (2) AT8-4 m9 clean; (3) EN3-4 cut-out.
- Change: m8 (third lunge, travel) take 1, the take on the page, shows the hound stretched level and to the left of the upright third lane, not on it; take 2 turned the lane instead. Draw the hound in the travel pose on the third lane as m7 shows that lane (upright, from the bottom join), about halfway between its m7 landing and its m9 arrival.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The third lane stays where m7 shows it.
- Test: Measured by code: the centre of the hound's body box lies inside the third lane's outline, between the m7 body centre and the m9 body centre along the lane (within 15% of the halfway point); the lane outline of m8 matches m7's within 10 px at 1100 px width.
- Source: game-plan/ENEMIES-bosses.md, `**Card G2: Pounce Chain**` (Strike, Timeline); game-plan/boss-cards/LA1-borderland-keep.md, ## Giant Gargoyle Hound (Giant-only move)
- Cause and evidence: picture fault. MEASURED by looking at AT8-4/m8.jpg (take 1) and m8_t2.jpg: take 1 hound is left of the upright lane and level; take 2 lane is a long diagonal. STATED: round-5 README line 975 says take 1 is shown and the hound remains off axis.

## `AT101`, follows `AT9`: Keep giant, part two, and the first Heavy giant, full (3 tiles, 1 picture to draw)

### `AT101-1`, follows `AT9-1`: Giant Battering Rammer (`EN3-5`), Giant Ram

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT9-1`, m1-m5: Giant Battering Rammer, Giant Ram. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Overlay. The lane is the right length (741 px, 4.78 L) and less than half the card's width. Lay the FX6-3 lane again by code on the same centre line and ends, 1.90 L wide at 155 px per L (squashed by the floor's 0.57 as the rings of this round are), with the sweep band at each moment's fill.
- Keep: Bodies and floor of m1 to m5; lane length and ends.
- Test: By code: lane width 1.90 L within 5% at 155 px per L; the laid lane covers every danger-colour pixel of the drawn lane.
- Source: game-plan/ENEMIES-behaviours.md, #### Giant Ram, inherited giant Telegraphed Charger move (Strike)
- Cause and evidence: picture fault. MEASURED by colour mask on m1: lane x 299 to 1040, 71 px across (0.46 L on the picture, 0.80 L with the 0.57 squash); body without ram about 287 px read from the sheet.

Change 2 of 2. Follows `AT9-1`, m3: Giant Battering Rammer, Giant Ram. Way: draw again, 1 picture to draw.

- Pass in: (1) AT9-1 m1 clean; (2) AT9-1 m4 clean; (3) EN3-5 cut-out.
- Change: m3 (the held tell pose, foot scrape) shows the log ram slung on the back and shoulder; in m1, m2 and m4 it is under the arm with the iron cap forward. Draw m3 with the ram levelled under the arm, head lowered, the back foot scraping.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The lane as m3 has it.
- Test: A reviewer ticks: in m3 the iron cap of the ram is in front of the chest and points down the lane, as in m1 and m4; the ram is in the same arm as in m1.
- Source: game-plan/ENEMIES-behaviours.md, #### Giant Ram, inherited giant Telegraphed Charger move (Wind-up); game-plan/boss-cards/LA1-borderland-keep.md, Giant Battering Rammer (Attacks inherited, Tell 3)
- Cause and evidence: picture fault. MEASURED by looking at AT9-1/m3.jpg beside m1.jpg: the ram bundle sits on the back in m3, no iron cap in front; cap forward under the arm in m1.

### `AT101-2`, follows `AT9-2`: Giant Battering Rammer (`EN3-5`), G3 Wall Breaker

Follows `AT9-2`, m1-m6: Giant Battering Rammer, G3 Wall Breaker. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The lane is about 0.86 L wide against 1.9 L and the end ring about 2.05 L across against 4 L (radius 2 L); a true ring at the lane's end runs past the picture edge. In m4, the held end of the tell, the ring's inner fill is back at its m1 size. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Rammer at 1.85 L, the lane 4.8 by 1.9 L, the end ring of radius 2 L, lane and ring filling together at four tell times.
- Keep: All moments as drawn.
- Test: By code on the plate: lane 4.8 by 1.9 L, ring radius 2 L, each within 3%; ring fill and lane sweep at the same share of the tell in each state.
- Source: game-plan/ENEMIES-bosses.md, `**Card G3: Wall Breaker**` (Tell)
- Cause and evidence: picture fault. MEASURED: lane 73 px across by colour mask on m1; ring about 306 px across and body about 275 px, read from the sheet (about 149 px per L); inner fill circle about 30 px wide in m1, 50 in m2, 95 in m3, 30 in m4 on the 460 px frame.

### `AT101-3`, follows `AT9-4`: Giant Barkskin Treant (EN46-3), G4 Bulwark Slam

Follows `AT9-4`, m1-m6: Giant Barkskin Treant, G4 Bulwark Slam. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The band's outer radius is drawn about 2.6 L against 4 L (a true band is wider than the picture), and the fill does not grow in order: m1 is filled edge to edge like m4, m2 is filled in its outer part only, m3 in its inner part. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Treant at 1.85 L, the band from 1 to 4 L with its 90 degree gap behind the giant, way B fill growing from 1 L at four tell times, then the 0.6 L live band at impact and halfway out.
- Keep: All moments as drawn.
- Test: By code on the plate: inner radius 1 L, outer 4 L, gap 90 degrees, live band 0.6 L, each within 3%; fill radius grows from state to state.
- Source: game-plan/ENEMIES-bosses.md, `**Card G4: Bulwark Slam**` (Tell, Strike)
- Cause and evidence: picture fault. MEASURED by colour mask on m1: outer ellipse 819 px wide (radius 410 px); Treant about 294 px read from the sheet (about 159 px per L, so 2.6 L). Fill states read from the clean moments m1, m2, m3, m4 take 2.

## `AT102`, follows `AT10`: Siege-Breaker Ogre kit, full (3 tiles, 3 pictures to draw)

### `AT102-1`, follows `AT10-1`: Siege-Breaker Ogre (`EN4-1`), B2 Overhead Smash

Follows `AT10-1`, m1-m4: Siege-Breaker Ogre, B2 Overhead Smash: the ring fills. Way: by code, no picture to draw. Made after `FX11-7` has passed.

- Pass in: (1) AT10-1 m1 to m4 clean; (2) `FX6-7` Landing ring, way B (the Round 6 mark `FX11-7`).
- Change: Overlay. The painted ring carries way A ticks; the card says the fill closes from the edge toward the centre. Lay the ring again by code over the painted one, at its drawn place and size: a fixed rim wide enough to cover the painted ticks, and the fill closing inward at 0, 0.5 and 1.0 of the 1.0 s tell in m1, m2 and m3; in m4 the whole ring is live.
- Keep: The Ogre, the club, the dust and the floor as drawn. m5 to m7 untouched.
- Test: By code: the laid ring's box is within 3 px of the painted ring's; no white tick pixel shows outside the laid rim; the filled share of the ring rises from m1 to m3 and is whole in m4.
- Source: game-plan/ENEMIES-bosses.md, Card B2: Overhead Smash, Tell; game-plan/ENEMIES-behaviours.md, the table under `The shape says where; the motion inside says when`
- Cause and evidence: plan gap. STATED: card B2 named `FX6-6` (ticks) and described a closing fill; the code is corrected to `FX6-7`. MEASURED by eye on the clean sheet, Project Planner, Nov 29, 2026: m1 to m4 show two white ticks on the rim.

### `AT102-2`, follows `AT10-2`: Siege-Breaker Ogre (`EN4-1`), B3 Quake Stomp

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT10-2`, m1-m4: Siege-Breaker Ogre, B3 Quake Stomp. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The safe disc round the Ogre is drawn about 2.25 L in radius against the card's 1 L, and the band ends at about 4.8 L against 6 L; the round's note that the Ogre is drawn at a fifth of the height does not hold (it is the size it has in AT10-1). Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Ogre at 1.85 L, the band from 1 L to 6 L with its 70 degree gap, way A ticks at three tell times, and the 0.6 L live band at 1 L and halfway out.
- Keep: All moments as drawn (m4 after its redraw).
- Test: By code on the plate: inner radius 1 L, outer 6 L, gap 70 degrees, live band 0.6 L, each within 3%.
- Source: game-plan/ENEMIES-bosses.md, `**Card B3: Quake Stomp**` (Tell, Strike)
- Cause and evidence: plan gap. MEASURED on the clean sheet (460 px frame, times 2.39): inner ellipse 200 px wide, outer 425 px, Ogre body 82 px; so about 106 px per L at 1100 px, inner radius 2.25 L, outer 4.8 L.

Change 2 of 2. Follows `AT10-2`, m4: Siege-Breaker Ogre, B3 Quake Stomp. Way: draw again, 1 picture to draw.

- Pass in: (1) AT10-2 m3 clean; (2) AT10-2 m5 clean; (3) EN4-1 cut-out.
- Change: m4 (the strike) take 2 still shows the right foot lifted, as in the wind-up m3. Draw the strike with the right foot planted flat on the ground, the knee bent over it and dust bursting from under that foot.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The narrow live band at the inner rim and the faint outer guide of take 2.
- Test: A reviewer ticks: both boots touch the ground in m4; measured by code, the lowest point of the right boot is within 6 px (at 1100 px width) of the lowest point of the left boot.
- Source: game-plan/ENEMIES-bosses.md, `**Card B3: Quake Stomp**` (Strike); game-plan/boss-cards/LA1-borderland-keep.md, Siege-Breaker Ogre attack table, row Quake Stomp.
- Cause and evidence: picture fault. MEASURED by looking at AT10-2/m4_t2.jpg beside m3.jpg: right foot off the ground, knee raised, in both. STATED: round-5 README line 1016 records the same fault on take 2.

### `AT102-3`, follows `AT10-5`: Siege-Breaker Ogre, stronger (`EN9-1`), B4 Twin Charge

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT10-5`, m1-m11: Siege-Breaker Ogre (stronger form), B4 Twin Charge. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. Both lanes are drawn about 0.5 L wide on the picture (0.87 L with the 0.57 squash) against the card's 1.6 L, the body's own width; a lane of the card's 8 L runs past the picture edge. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Ogre at 1.85 L, the first lane 8 by 1.6 L, and the second lane from the first run's end, with the sweep band and chevrons at the tell fills and the leading 1 L live slice in the run.
- Keep: All moments as drawn (m3, m4 after their redraw).
- Test: By code on the plate: each lane 8 by 1.6 L within 3%; the live slice 1 L deep at the Ogre's front edge.
- Source: game-plan/ENEMIES-bosses.md, `**Card B1: Breaker Charge**` (Tell, Strike) and `**Card B4: Twin Charge**`.
- Cause and evidence: picture fault. MEASURED by colour mask on m1 and m9: lane 64 and 57 px across at 1100 px; Ogre body about 238 px read from the sheet (about 129 px per L).

Change 2 of 2. Follows `AT10-5`, m3,m4: Siege-Breaker Ogre (stronger form), B4 Twin Charge. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT10-5 m2 clean; (2) AT10-5 m5 clean; (3) EN9-1 cut-out.
- Change: After m2 levels the maul forward like a ram, m3 lifts it back to the shoulder (the pose of m1) and m4 carries it across the shoulders beside the head. Draw m3 and m4 with the maul kept levelled forward at waist height as in m2: m3 with the back boot scraping and dust, m4 with the second scrape and the body coiled low.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The lane and its sweep marker as m3 and m4 have them.
- Test: A reviewer ticks: in m3 and m4 both maul heads are below the Ogre's chin and the front head points down the lane, as in m2 and m5; a blind sort of the four tell crops puts m1 first by three people.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, Siege-Breaker Ogre attack table, rows Breaker Charge and Twin Charge (Tell); game-plan/ENEMIES-bosses.md, `**Card B4: Twin Charge**`.
- Cause and evidence: picture fault. MEASURED by looking at AT10-5/m1.jpg to m4.jpg: maul raised in m1, low and forward in m2, raised again in m3, across the shoulders in m4.

## `AT103`, follows `AT11`: Brigand Quarrelmaster kit, full (2 tiles, 3 pictures to draw)

### `AT103-1`, follows `AT11-2`: Brigand Quarrelmaster (`EN4-2`), M2 Tracking Burst

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT11-2`, m1-m8: Brigand Quarrelmaster, M2 Tracking Burst. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The Bolt lines are drawn as wedges that widen away from the bow (about 24 px across at mid picture, 0.38 L with the squash, and wider at the edge) against the card's 0.25 L with parallel sides; a true line laid over cannot cover them. Moments stay as pose references with `mark not to scale, see plate`; the plate shows three lines 0.25 L wide, each from the bow's mouth where the bow was when the line appeared, at the card's times (0, 0.5, 1.0 s; each fired 0.9 s after it appears).
- Keep: All moments as drawn (m4, m6, m8 after their redraw).
- Test: By code on the plate: each line 0.25 L wide within 5% along its whole length.
- Source: game-plan/ENEMIES-bosses.md, `**Card M2: Tracking Burst**` (Tell, Strike)
- Cause and evidence: picture fault. MEASURED by colour mask on m2: the line is 24 px across at x 540 and widens toward the right edge; body about 206 px read from the sheet (about 111 px per L).

Change 2 of 2. Follows `AT11-2`, m4,m6,m8: Brigand Quarrelmaster, M2 Tracking Burst. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT11-2 m2 clean; (2) AT11-1 m4 clean; (3) EN4-2 cut-out.
- Change: The three release moments read the card's `small release kick` as a kick of the leg: the right leg is thrown forward off the ground. The kick is the bow's recoil. Draw each release with both feet planted and the bow jumping up a little as its one bolt leaves, as AT11-1 m4 shows the recoil. Draw each Bolt line with parallel sides, 0.25 L wide.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The aim of each line (m4 the first line, m6 the second, m8 the third) and the bolt on it.
- Test: A reviewer ticks: both boots on the ground in m4, m6 and m8; measured by code, the two boots' lowest points are within 6 px of each other at 1100 px width.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, Brigand Quarrelmaster attack table, row Tracking Burst (Strike); game-plan/ENEMIES-bosses.md, `**Card M2: Tracking Burst**`.
- Cause and evidence: picture fault. MEASURED by looking at AT11-2/m4.jpg, m6.jpg, m8.jpg: right leg raised and extended forward in all three; AT11-1 m4 has both feet down.

### `AT103-2`, follows `AT11-3`: Brigand Quarrelmaster (`EN4-2`), M3 Fall Back

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT11-3`, m1-m3: Brigand Quarrelmaster, M3 Fall Back: the four rings fill. Way: by code, no picture to draw. Made after `FX11-7` has passed.

- Pass in: (1) AT11-3 m1 to m3 clean; (2) `FX6-7` Landing ring, way B (the Round 6 mark `FX11-7`).
- Change: Overlay. The four painted rings carry way A ticks; the card says they fill in 0.9 s. Lay the four rings again by code over the painted ones, at their drawn places and sizes: fixed rims wide enough to cover the painted ticks, and the fills closing inward at 0, 0.5 and 1.0 of the tell in m1, m2 and m3. The plate of this strip (entry for m4 to m7) draws its rings the same way.
- Keep: The Quarrelmaster, the caltrop bag and the floor as drawn.
- Test: By code: each laid ring's box is within 3 px of its painted ring's; no white tick pixel shows outside a laid rim; the filled share rises from m1 to m3.
- Source: game-plan/ENEMIES-bosses.md, Card M3: Fall Back, Tell; game-plan/ENEMIES-behaviours.md, the table under `The shape says where; the motion inside says when`
- Cause and evidence: plan gap. STATED: card M3 named `FX6-6` (ticks) and said `filling in 0.9 s`; the code is corrected to `FX6-7`. MEASURED by eye on the clean sheet, Project Planner, Nov 29, 2026: m1 to m3 show white ticks on all four rims.

Change 2 of 2. Follows `AT11-3`, m4-m7: Brigand Quarrelmaster, M3 Fall Back. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. After the leap the Quarrelmaster is drawn back on the first caltrop patch, where he started; the card lands him 3 L straight away from the rider. The first ring sits at the left edge of the picture, so there is no room for the landing in the frame and the patches cannot be laid elsewhere over the drawn ones. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the four rings of radius 0.7 L, 1.4 L apart, the striped patches, and the body's landing spot 3 L from the first ring's centre on the side away from the rider.
- Keep: All moments as drawn.
- Test: By code on the plate: ring radius 0.7 L, spacing 1.4 L, landing spot 3 L from ring 1, each within 3%; the landed body box does not overlap a patch.
- Source: game-plan/ENEMIES-bosses.md, `**Card M3: Fall Back**` (Tell, Strike)
- Cause and evidence: picture fault. MEASURED on the clean sheet: body box x 35 to 140 in m5 against ring 1 at x 59 to 144 (460 px frame); the same in m6 and m7; in m1 he stands at x 60 to 140.

## `AT104`, follows `AT12`: Powder-Badger kit, full (3 tiles, 4 pictures to draw)

### `AT104-1`, follows `AT12-1`: Powder-Badger (`EN4-3`), Bo1 Keg Lob

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT12-1`, m3-m8: Powder-Badger, Bo1 Keg Lob. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The three Landing rings share one radius on the card (1.4 L, 2.8 L across) and are drawn at three sizes: about 0.78 L, 3.87 L and 2.62 L across. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Badger at 1.85 L and three rings of radius 1.4 L, each with its fill closing inward at three tell times and the burst.
- Keep: All moments as drawn (m5, m6, m8 after their redraw).
- Test: By code on the plate: the three ring radii are equal and 1.4 L within 3%.
- Source: game-plan/ENEMIES-bosses.md, `**Card Bo1: Keg Lob**` (Tell)
- Cause and evidence: picture fault. MEASURED by colour mask (1100 px wide): ring 1 105 px wide in m4, ring 2 518 px in m5, ring 3 351 px in m7; Badger about 248 px read from the sheet (about 134 px per L).

Change 2 of 2. Follows `AT12-1`, m5,m6,m8: Powder-Badger, Bo1 Keg Lob. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT12-1 m4 clean; (2) AT12-1 m7 clean; (3) AT12-1 m9 clean; (4) EN4-3 cut-out.
- Change: The kegs on the back frame do not count down. The frame holds three; one leaves with each throw. Draw m5 (second keg lit and cocked) with one keg left on the frame, m6 (second burst) with one keg on the frame, m8 (third burst) with the frame empty as in m7 and m9. Only the frame changes.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip. The pose, the keg in the paw, the match and the ring of each moment.
- Test: A reviewer counts kegs on the frame plus kegs in the paw: m1 3, m2 3, m3 3, m4 2, m5 2, m6 1, m7 1, m8 0, m9 to m11 0.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Powder-Badger (Bombardier), attack table row Keg Lob and Picture line (three kegs on the frame); ruling LR106.
- Cause and evidence: picture fault. MEASURED by counting in body crops of the clean moments (x 80-410 of 1100): frame plus paw shows 3 in m5, 2 in m6, 2 in m8 (after m7 shows the frame empty), 0 in m9 to m11.

### `AT104-2`, follows `AT12-2`: Powder-Badger (`EN4-3`), Bo2 Fuse Roll

Follows `AT12-2`, m1-m5: Powder-Badger, Bo2 Fuse Roll. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Plate. The lane is drawn 4.7 L long and about 0.47 L wide against 7 by 1.0 L, and the end ring about 0.49 L across against 4 L (radius 2 L); m1 and m2, which are inside the 1.0 s tell, show no mark. Moments stay as pose references with `mark not to scale, see plate`; the plate shows the Badger at 1.85 L, the lane 7 by 1.0 L filling along its length, the end ring of radius 2 L, the keg on the lane and the burst in the ring.
- Keep: All moments as drawn.
- Test: By code on the plate: lane 7 by 1.0 L, ring radius 2 L, each within 3%.
- Source: game-plan/ENEMIES-bosses.md, `**Card Bo2: Fuse Roll**` (Tell, Strike)
- Cause and evidence: picture fault. MEASURED by colour mask on m3: mark x 445 to 1020 (575 px), 33 px across; end ring about 60 px across and Badger about 227 px, read from the sheet (about 123 px per L); no danger-colour pixels in m1 and m2.

### `AT104-3`, follows `AT12-3`: Powder-Badger (`EN4-3`), Bo3 Powder Ring

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT12-3`, m1-m7: Powder-Badger, Bo3 Powder Ring. Way: by code, no picture to draw.

- Pass in: nothing.
- Change: Overlay. The four rings are drawn about 1.6 L across against the card's 3.0 L (radius 1.5 L), and they come one by one with the kegs (none in m1 and m3, three in m4) where the card shows all four through the whole 2.0 s tell. Lay the four rings again by code on m1 to m7 (m2 after its redraw), radius 1.5 L at 126 px per L, centred 2.5 L ahead, behind, left and right of the Badger, with the spinning rim fill at each moment's share of the tell and the burst state on m7.
- Keep: Bodies, kegs and floor of every moment.
- Test: By code: four rings in each of m1 to m7, radius 1.5 L and centre distance 2.5 L within 5% at 126 px per L; each laid ring covers the drawn ring under it; no ring is cut by the picture edge.
- Source: game-plan/ENEMIES-bosses.md, `**Card Bo3: Powder Ring**` (Tell)
- Cause and evidence: picture fault. MEASURED on the clean sheet (400 px frame, times 2.75): left ring 73 px across, Badger 85 px, ring centre 115 px from the Badger's centre (2.5 L); rings present: m1 none, m2 one small disc, m3 none, m4 three, m5 to m7 four.

Change 2 of 2. Follows `AT12-3`, m2: Powder-Badger, Bo3 Powder Ring. Way: draw again, 1 picture to draw.

- Pass in: (1) AT12-3 m3 clean; (2) AT12-3 m1 clean; (3) EN4-3 cut-out.
- Change: m2 (drops the first keg to the left) shows that keg lying on its side with a lit fuse inside a small red disc; from m3 on the same keg stands upright and unlit, and the red disc is not a mark of the card. Draw m2 with the left keg standing upright on the grass as in m3, no disc under it, the Badger in its m2 pose.
- Keep: The body, its gear, the floor, the camera and the zoom of the passed-in moment; every other moment of the strip.
- Test: A reviewer ticks: the left keg in m2 stands on its end at the place m3 shows it; by code, no danger-colour pixels in m2 before the overlay (mask count under 200 at 1100 px width).
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Powder-Badger (Bombardier), attack table row Powder Ring (Tell 6)
- Cause and evidence: picture fault. MEASURED by looking at AT12-3/m2.jpg beside m3.jpg: keg on its side, fuse lit, red filled disc under it in m2; upright, unlit, no disc in m3.

## `AT105`, follows `AT13`: Battlement Gargoyle kit, full (4 tiles, 5 pictures to draw)

### `AT105-1`, follows `AT13-1`: Battlement Gargoyle (`EN5-1`), S1 Swoop

Follows `AT13-1`, m1-m6: Battlement Gargoyle, S1 Swoop. Way: by code, no picture to draw.

- Pass in: AT13-1 clean moments.
- Change: Plate. The lane is absent in tell moments 1 and 2 and is drawn about 1 L wide where the card has 1.8 L. The moments stay as pose references with `mark not to scale, see plate`; the plate shows the Stampede lane 1.8 L wide, wall to wall across the 6 L ring, at its four tell fills and with the dive's leading 1.8 L.
- Keep: All nine moments.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card S1: Swoop.
- Cause and evidence: picture fault. MEASURED: danger-colour mask (R>135, R-G>60) on the 1100 px clean moments: m1 175 px and m2 103 px (none), m3 93,588 px; lane about 180 px across on the ground against a perched body about 380 px long (1.85 L), so about 0.9 to 1.2 L.

### `AT105-2`, follows `AT13-2`: Battlement Gargoyle (`EN5-1`), S2 Block Drop

Follows `AT13-2`, m1: Battlement Gargoyle, S2 Block Drop. Way: by code, no picture to draw.

- Pass in: AT13-2 clean moments.
- Change: Overlay. Tell moment 1 has no Landing ring. Lay the 1.6 L ring at its first fill where moments 2 to 4 have it.
- Keep: The gargoyle and floor of moment 1.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card S2: Block Drop.
- Cause and evidence: picture fault. MEASURED: mask count m1 40 px, m2 19,969 px; ring 367 px wide in m2 and m4, 412 px in m3 (12% wider, noted).

### `AT105-3`, follows `AT13-3`: Battlement Gargoyle (`EN5-1`), S3 Rookery Call

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT13-3`, m1-m5: Battlement Gargoyle, S3 Rookery Call. Way: by code, no picture to draw.

- Pass in: AT13-3 clean moments.
- Change: Plate. Moment 1 has no band; the band at the strike reaches about 1.6 to 2.1 L where the card has 3 L; in moment 5 the grey entry dashes close in to hug the body. Plate: the Shockwave band 0 to 3 L from the body at its tell fills and at the strike, and the grey dashed entry marks at the ring edge where the three Fliers enter.
- Keep: All seven moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card S3: Rookery Call.
- Cause and evidence: picture fault. MEASURED: mask bbox m4 take 2 x 215 to 872 (outer radius 328 px) against a body about 380 px (1.85 L); m5 six grey dashes on an oval about 525 px across round the body, against about 1,040 px in m3 and m4.

Change 2 of 2. Follows `AT13-3`, m6,m7: Battlement Gargoyle, S3 Rookery Call. Way: edit, 2 pictures to draw.

- Pass in: (1) AT13-3 m6 clean; (2) AT13-3 m7 clean; (3) AT13-3 m5 clean (the block); (4) EN5-1 cut-out.
- Change: The masonry block that lies under its hind claws in moments 1 to 5 is missing. Put the same block back: in moment 6 under the hind claws as in moment 5, in moment 7 gripped in the hind claws as the body lifts off.
- Keep: The gargoyle, its pose, wings, shadow and the floor in both moments.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: one block, same size in px (within 15%) and same stone as moment 5.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Battlement Gargoyle (Skylord), S3 row and the Picture line (block carried in its hind claws)
- Cause and evidence: picture fault. MEASURED by eye on the clean moments at 1100 px: block present under the claws in m1 to m5 (m5 about x 290 to 380, y 370 to 440 of the crop), absent in m6 and m7; the card names no drop in S3.

### `AT105-4`, follows `AT13-4`: Battlement Gargoyle (`EN5-1`), Stone on Stone (signature)

Follows `AT13-4`, m2,m3,m4: Battlement Gargoyle, Stone on Stone. Way: edit, 3 pictures to draw.

- Pass in: (1) AT13-4 m2 clean; (2) AT13-4 m3 clean; (3) AT13-4 m4 clean; (4) AT13-4 m1 clean (the block's stone); (5) EN5-1 cut-out.
- Change: The fallen block stays a whole cube in moments 2, 3 and 4. The card says it shatters at the impact. Replace the cube with a low spread of broken chunks and dust of the same stone, lying where the cube stands; in moment 2 the gargoyle tumbles over that rubble.
- Keep: The gargoyle and its three poses (tumbling, on its back, pushing up), the floor, the camera.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: no piece of the block is taller than a third of the cube in moment 1 (px height of the largest chunk against the cube in m1).
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Battlement Gargoyle (Skylord), Stone on Stone key poses.
- Cause and evidence: picture fault. MEASURED by eye on the clean moments: m2, m3 and m4 each show one whole cracked cube about as tall as in m1; STATED card: `the block shatters`, `tumbling over the rubble`.

## `AT106`, follows `AT14`: Skull-Banner Warchief kit, full (4 tiles, 1 picture to draw)

### `AT106-1`, follows `AT14-1`: Skull-Banner Warchief (`EN5-2`), W1 Call to Arms

Follows `AT14-1`, m1-m4: Skull-Banner Warchief, W1 Call to Arms. Way: by code, no picture to draw.

- Pass in: AT14-1 clean moments.
- Change: Plate. The entry marks are drawn as four or five arcs of one ring round the Warchief, and the guard steps in where no mark was. Plate: four dashed grey entry circles (form of FX9-2) at four points of the ring wall, each at least 2 L from the rider, a guard stepping in at one.
- Keep: All seven moments as pose references.
- Test: Tick list: four separate closed dashed circles; none centred on the Warchief; all grey (no pixel in the danger-colour mask); the guard of moment 4 stands inside one.
- Source: game-plan/ENEMIES-bosses.md, Card W1: Call to Arms.
- Cause and evidence: picture fault. MEASURED by eye: m1 five arcs, m2 four, m3 five, all on one oval about 645 px across (1100 px frame) centred on him; guard in m4 stands right of the oval; danger mask 11 to 191 px (none).

### `AT106-2`, follows `AT14-2`: Skull-Banner Warchief (`EN5-2`), W2 Rallying Roar

Follows `AT14-2`, m3-m5: Skull-Banner Warchief, W2 Rallying Roar. Way: by code, no picture to draw.

- Pass in: AT14-2 clean moments.
- Change: Plate. The ring is a solid bright gold line in moment 4 and a small gold ring at his feet in moment 5; the card has a pale ring with a broken rim (form of FX9-5) that grows from the banner to 6 L and does not come back. Plate: that ring at tell and strike, with the pale gold rim glow on a guard it has passed.
- Keep: All seven moments as pose references.
- Test: Tick list: rim broken (at least 8 gaps); no pixel in the danger-colour mask; radius 6 L within 5% at the plate's px per L; no ring in the recovery moments.
- Source: game-plan/ENEMIES-bosses.md, Card W2: Rallying Roar.
- Cause and evidence: picture fault. MEASURED by eye: m4 unbroken gold oval about 800 px wide (1100 px frame), m5 gold oval about 380 px wide at his feet; mask 30 to 219 px (no danger colour).

### `AT106-3`, follows `AT14-3`: Skull-Banner Warchief (`EN5-2`), W3 Scimitar Reave

Follows `AT14-3`, m1-m4: Skull-Banner Warchief, W3 Scimitar Reave. Way: by code, no picture to draw.

- Pass in: AT14-3 clean moments.
- Change: Plate. The cone opens about 72 degrees on the ground where the card has 130, and it is at full fill in all three tell moments. Plate: the 130 degree, 2.5 L cone from his front foot at three fills and at the strike.
- Keep: All seven moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). Opening 130 degrees within 5.
- Source: game-plan/ENEMIES-bosses.md, Card W3: Scimitar Reave.
- Cause and evidence: picture fault. MEASURED: edges at -31.5 and +11 degrees on screen from the point (m1 take 2); with the floor squash 0.49 (AT13-2 ring 412 by 202 px) that is 72 degrees; mask count 41,810, 64,531, 39,328 px in m1 to m3, no growth.

### `AT106-4`, follows `AT14-4`: Skull-Banner Warchief (`EN5-2`), Strike the Standard (signature)

Follows `AT14-4`, m2: Skull-Banner Warchief, Strike the Standard: the scimitar. Way: edit, 1 picture to draw.

- Pass in: (1) AT14-4 m2 clean (the picture to edit); (2) AT14-4 m3 clean (the scimitar at the right hip); (3) EN5-2 cut-out.
- Change: The scimitar lies on the ground. Take it off the ground and show it thrust through his belt at the right hip, as moment 3 has it. Nothing lies on the ground.
- Keep: His turn and lunge for the pole, both arms, the standard, cloak, floor and camera.
- Test: A reviewer ticks on the new moment beside m3: (1) one scimitar, at the right hip, none on the ground; (2) every other part, prop and colour matches the old m2; (3) floor, camera and zoom match.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Skull-Banner Warchief (Warlord), Strike the Standard; game-plan/LEAD-RULINGS.md, LR107.
- Cause and evidence: plan gap. MEASURED by eye by a strip checker and by Project Planner, Nov 29, 2026: the scimitar is on the ground in m2, at the hip in m3 and in the hand in m4, with no moment where it is taken up.

## `AT107`, follows `AT15`: Fox Plunder-Rider kit, full (3 tiles, 3 pictures to draw)

### `AT107-1`, follows `AT15-1`: Fox Plunder-Rider (`EN5-3`), R1 Caltrop Spill

Follows `AT15-1`, m1-m3: Fox Plunder-Rider, R1 Caltrop Spill. Way: by code, no picture to draw.

- Pass in: AT15-1 clean moments.
- Change: Plate. Tell moments 1 and 2 have no rings, and the five rings of moment 3 are about 0.17 L in radius where the card has 0.6 L. Plate: five Landing rings of 0.6 L in a line behind the boar at three fills, then the striped patch.
- Keep: All seven moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card R1: Caltrop Spill.
- Cause and evidence: picture fault. MEASURED: mask m1 466 px and m2 376 px (the fox's own reds, no ring), m3 3,943 px; each ring about 72 px wide against a body about 395 px long (1.85 L).

### `AT107-2`, follows `AT15-2`: Fox Plunder-Rider (`EN5-3`), R2 Knife Flick

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT15-2`, m1-m4: Fox Plunder-Rider, R2 Knife Flick. Way: by code, no picture to draw.

- Pass in: AT15-2 clean moments.
- Change: Overlay. Tell moments 1 and 2 have no Bolt lines. Lay three Bolt lines in a 30 degree fan backward from the fox's hand on moment 1 and on the three moments drawn again, at the fill of each.
- Keep: Moment 1; the redrawn moments.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card R2: Knife Flick.
- Cause and evidence: picture fault. MEASURED: mask m1 404 px, m2 384 px (no line), m3 take 2 2,710 px.

Change 2 of 2. Follows `AT15-2`, m2,m3,m4: Fox Plunder-Rider, R2 Knife Flick. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT15-2 m1 clean; (2) EN5-3 cut-out.
- Change: In the tell and the strike the fox faces forward (screen right) and holds the knives up ahead of it, while the throw goes backward. Draw the fox twisted round in the saddle to face behind the boar (screen left): moment 2 three knives fanned between its fingers, moment 3 arm cocked back, moment 4 the arm thrown out behind as the knives leave the hand.
- Keep: The boar and its run pose, the chest and its heap, the cloak colours, the floor and camera of moment 1. No marks painted; the Bolt lines are laid by code.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the fox's muzzle points to the screen-left half in m2, m3 and m4; three knives in the hand in m2 and m3, none in m4.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Fox Plunder-Rider (Runner), R2 row.
- Cause and evidence: picture fault. MEASURED by eye on m2 and m3 take 2 at 1100 px: muzzle and raised knife hand point screen right, the three lines leave toward screen left; STATED card: `the fox twists round in the saddle`.

### `AT107-3`, follows `AT15-3`: Fox Plunder-Rider (`EN5-3`), R3 Wheel and Gore

Follows `AT15-3`, m1-m5: Fox Plunder-Rider, R3 Wheel and Gore. Way: by code, no picture to draw.

- Pass in: AT15-3 clean moments.
- Change: Plate. No lane in tell moments 1 and 2; the lane of moment 3 is about 2 L long where the card has 5 L; in moment 4 it is bent and a second arm runs behind the boar. Plate: one straight Charge lane 1.4 L by 5 L from the boar toward the rider at three fills, the charge, and the tusks at its leading edge.
- Keep: All eight moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). One straight lane: the mask's outline has four corners.
- Source: game-plan/ENEMIES-bosses.md, Card R3: Wheel and Gore.
- Cause and evidence: picture fault. MEASURED: mask m1 768 px, m2 741 px (no lane), m3 take 2 bbox x 105 to 771; m4 take 2 bbox x 100 to 879 with a kink under the hind feet of the boar and an arm running on to the right of the boar.

## `AT108`, follows `AT16`: Keep stronger-form cards, full (4 tiles, 10 pictures to draw)

### `AT108-1`, follows `AT16-1`: Brigand Quarrelmaster, stronger (`EN9-2`), M4 Bolt Wall

Follows `AT16-1`, m1-m5: Brigand Quarrelmaster, stronger, M4 Bolt Wall. Way: by code, no picture to draw.

- Pass in: AT16-1 clean moments.
- Change: Plate. Moment 1 has no lines; the ten lines span about 54 degrees on the ground where the card has a 120 degree fan of 12 slots with two empty. Plate: the ten lines in their slots from the bow's mouth to the ring wall, both gaps marked, at the tell fills.
- Keep: All eight moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). Fan 120 degrees within 5; 10 lines and 2 empty slots counted.
- Source: game-plan/ENEMIES-bosses.md, Card M4: Bolt Wall.
- Cause and evidence: picture fault. MEASURED: outer lines at -12.5 and +16 degrees on screen from the mouth (m2 take 2), 54 degrees at squash 0.49; mask m1 133 px.

### `AT108-2`, follows `AT16-2`: Powder-Badger, stronger (`EN9-3`), Bo4 Great Barrel

3 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `AT16-2`, m3-m8: Powder-Badger, stronger, Bo4 Great Barrel. Way: by code, no picture to draw.

- Pass in: AT16-2 clean moments.
- Change: Plate. The ring grows from a small ring in moment 3 to its largest in moment 5 and has no fuse marks on its rim. The card has one ring of 3.5 L from the first moment, with three fuse marks on the rim burning down in turn, 0.8 s each. Plate: that ring at the three fuse states and at the burst.
- Keep: All eleven moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). Three rim fuse marks counted in the first state, two in the second, one in the third.
- Source: game-plan/ENEMIES-bosses.md, Card Bo4: Great Barrel.
- Cause and evidence: picture fault. MEASURED: mask bbox width m3 245 px, m4 take 2 373 px, m5 take 2 520 px, m7 482 px; no mark on the rim in any moment (by eye).

Change 2 of 3. Follows `AT16-2`, m10,m11: Powder-Badger, stronger, Bo4 Great Barrel. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT16-2 m9 clean; (2) EN9-3 cut-out.
- Change: The great barrel that was set down and burst in moment 8 is on its back again in moments 10 and 11, fuses lit. Draw both recovery moments with the back bare: moment 10, it sits on a new great barrel with three unlit fuses, which stands on the ground under it, and mops its brow with the apron; moment 11, on the same seat, it lights a new match from the old. No barrel and no keg is on its back in either.
- Keep: The badger as in moment 9 (cap, apron, belt, size, place on the floor), floor and camera.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: no barrel and no lit fuse on the body in m10 and m11.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Powder-Badger (Bombardier), Bo4 row and Opening pose; game-plan/LEAD-RULINGS.md, LR106.
- Cause and evidence: picture fault. MEASURED by eye: m9 no barrel; m10 and m11 a barrel with three lit fuses on its back; the card gives no moment where a new barrel is taken up. Where it sits is settled by LR106: on a new great barrel, as the change says (the card's opening pose sits `on a keg`, and this form carries none).

Change 3 of 3. Follows `AT16-2`, new after m11: Powder-Badger, stronger, Bo4 Great Barrel: the barrel is shouldered. Way: add moment, 1 picture to draw.

- Pass in: (1) AT16-2 m11 as drawn again in Round 6 (floor, camera, size, the seat barrel); (2) EN9-3 cut-out (the barrel on its back).
- Change: One moment after m11, the end of the opening: standing, it touches the new match to the three fuses and heaves the great barrel onto its back, half way up, so that the next loop starts with the body as `EN9-3` has it.
- Keep: The badger as in m9 to m11 (cap, apron, belt, size, place on the floor), floor and camera. One barrel only, the one it sat on.
- Test: A reviewer ticks on the clean moment: one great barrel, against its back or shoulder and off the ground; three fuses, lit; a match in the paw; no second barrel or keg anywhere; the body matches m11 in every other part.
- Source: game-plan/LEAD-RULINGS.md, LR106; game-plan/boss-cards/LA1-borderland-keep.md, ## Powder-Badger (Bombardier), Opening pose.
- Cause and evidence: plan gap. STATED: no file said when a burst great barrel is carried again; LR106 adds this one key pose. MEASURED by eye by a strip checker and by Project Planner, Nov 29, 2026: AT16-2 puts the barrel back two moments after it burst.

### `AT108-3`, follows `AT16-3`: Battlement Gargoyle, stronger (`EN10-1`), S4 Cross Swoop

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT16-3`, m1-m11: Battlement Gargoyle, stronger, S4 Cross Swoop. Way: by code, no picture to draw.

- Pass in: AT16-3 clean moments.
- Change: Plate. Moment 8 (the second tell) has no second lane; in moments 1 to 6 the second lane is one thin grey line, not an outline 1.8 L wide; neither lane shows a fill stage. Plate: both lanes 1.8 L wide crossing at 90 degrees, both outlined from the first moment, the first filling in moments 1 to 4, the second in moments 8 and 9.
- Keep: All fourteen moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-bosses.md, Card S4: Cross Swoop.
- Cause and evidence: picture fault. MEASURED: mask m8 46 px against 42,529 px in m7 take 2 and 55,719 px in m9 take 2; m1 to m6 mask 47,345 to 60,929 px with no growth.

Change 2 of 2. Follows `AT16-3`, m5,m10: Battlement Gargoyle, stronger, S4 Cross Swoop. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT16-3 m1 clean; (2) AT13-1 m5 clean (the dive pose); (3) EN10-1 cut-out.
- Change: Both travel moments show the gargoyle standing or running on the lane with wings raised, the same as the perch. Draw the dive as the card has it: body level and stretched along the lane, both pairs of wings swept back, talons forward, shadow under it; moment 5 along the first lane, moment 10 along the second.
- Keep: Both pairs of wings, horns, moss, tail of the stronger form; the floor and camera. No lane painted; the lanes are laid by code.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the upper wing tips lie behind the shoulders (to the tail side) and no foot touches the ground; a reviewer shown m5, m10 and m12 without captions sorts the two dives from the perch.
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Battlement Gargoyle (Skylord), S1 and S4 rows.
- Cause and evidence: picture fault. MEASURED by eye on m5 and m10 take 2: wings raised above the back, feet on the lane, pose as m12 (perch); AT13-1 m5 shows the dive with wings swept back.

### `AT108-4`, follows `AT16-4`: Skull-Banner Warchief, stronger (`EN10-2`), W4 Muster Line

2 changes, 5 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT16-4`, m1-m5: Skull-Banner Warchief, stronger: W4 Muster Line, painted lane taken out. Way: edit, 5 pictures to draw.

- Pass in: AT16-4 clean moments named in the change, each as the picture to edit.
- Change: In m1 to m5 take out the painted lane (both arrow pieces and the white chevrons at his feet) and, in m5, the six pale guards standing in file on it; paint the grass back where they were. Nothing else changes.
- Keep: The warchief's pose, every carried thing, the shadow, the floor, the camera and the picture size, pixel for pixel outside the places painted back.
- Test: By code against the old clean moment: outside a mask of the removed lane and guards the mean absolute difference is at most 6 of 255; inside it no pixel is in the danger-colour mask (`research/round6/tools/danger_check.py`) and no pale see-through figure remains (a reviewer ticks).
- Source: game-plan/ENEMIES-bosses.md, Card W4: Muster Line; game-plan/LEAD-RULINGS.md, LR105; game-plan/boss-cards/LA1-borderland-keep.md, ## Skull-Banner Warchief (Warlord), W4 row.
- Cause and evidence: plan gap. MEASURED by eye by Project Planner on the clean sheet, Nov 29, 2026: m1 to m5 show a lane of two arrow pieces running lengthwise from the Warchief's feet, with white chevrons at his feet; in m5 six small pale guards stand in single file on the second piece; m6 to m8 have no mark. The card's row stands abreast and sweeps the ring broadside (LR105), so the painted lane and file mislead.

Change 2 of 2. Follows `AT16-4`, plate: Skull-Banner Warchief, stronger: W4 Muster Line, the row and its mark. Way: by code, no picture to draw. Made after `FX13-1` has passed.

- Pass in: (1) EN10-2 cut-out (as drawn; Round 6 does not draw it again); (2) `KN1-1` mounted knight cut-out; (3) the guards' cut-outs: two Boar Raiders (`EN1-1`), two Gargoyle Hounds (`EN1-2`) and two Ogre-Knights (`EN1-3`); (4) LA1 clean floor; (5) `FX9-1` ring wall (the Round 6 mark `FX13-1`).
- Change: Plate. One plate by code beside the strip at 96.4 px per L on the LA1 floor: the boss ring 12 L across (1157 px) with its wall, an upright-phone box 1179 px wide at the same scale, the Warchief at 1.85 L by the start wall and the mounted knight at 1 L. Four states. One, the tell starts: the whole path of the row is marked, from the start wall to the far wall, on both sides of one clear aisle 2 L wide on the knight's line; way B, the fill starting at the start wall; edge markers at the start wall; the six guards forming at the wall behind the Warchief. Two, 1.2 s: the fill is complete and the row leaves the wall. Three, mid-march: the row stands abreast across the middle of the ring, 1.2 L deep, wall to wall, and the mark is cleared behind it. Four: the row fades at the far wall and no danger colour is left. The six guards are pale see-through copies, by code, of two Boar Raiders (`EN1-1`), two Gargoyle Hounds (`EN1-2`) and two Ogre-Knights (`EN1-3`), each at its roster size, evenly spaced outside the aisle and joined by a pale band so that the aisle is the only opening. By code the captions of the strip's tell and strike moments gain `Mark and row: see plate`.
- Keep: Every moment of the strip as a pose reference; the plate adds no body pose.
- Test: By code on the plate: the ring is 1157 px across within 2; the row is 1.2 L deep (116 px) and the aisle 2 L wide (193 px), each within 3%; six guards are counted in state three and none stands in the aisle; both ends of the row touch the wall in every state; no danger-colour pixel lies behind the row in state three or anywhere in state four; no guard carries the danger colour or an elite rim.
- Source: game-plan/ENEMIES-bosses.md, Card W4: Muster Line; game-plan/LEAD-RULINGS.md, LR105; game-plan/boss-cards/LA1-borderland-keep.md, ## Skull-Banner Warchief (Warlord), W4 row.
- Cause and evidence: plan gap. MEASURED by eye by Project Planner on the clean sheet, Nov 29, 2026: m1 to m5 show a lane of two arrow pieces running lengthwise from the Warchief's feet, with white chevrons at his feet; in m5 six small pale guards stand in single file on the second piece; m6 to m8 have no mark. The card's row stands abreast and sweeps the ring broadside (LR105), so the painted lane and file mislead.

## `AT109`, follows `AT17`: Keep Runner (2 tiles, 1 picture to draw)

### `AT109-1`, follows `AT17-1`: Fox Plunder-Rider, stronger (`EN10-3` take 2), R4 Cart Fishtail

Follows `AT17-1`, m1-m4: Fox Plunder-Rider, stronger, R4 Cart Fishtail. Way: by code, no picture to draw.

- Pass in: AT17-1 clean moments.
- Change: Plate. Moment 1 has no cone; the cone grows in size from moment 2 to moment 3 and reaches about 1 L where the card has 3 L. Plate: the 120 degree, 3 L cone behind the cart at three fills and at the swing.
- Keep: All seven moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). Opening 120 degrees within 5.
- Source: game-plan/ENEMIES-bosses.md, Card R4: Cart Fishtail.
- Cause and evidence: picture fault. MEASURED: mask m1 841 px (the fox's reds), m2 3,181 px, m3 16,362 px; cone about 215 px deep in m3 against a boar about 290 px long.

### `AT109-2`, follows `AT17-2`: Fox Plunder-Rider (`EN5-3`), Escape (LR32)

Follows `AT17-2`, m3: Fox Plunder-Rider, Escape. Way: draw again, 1 picture to draw.

- Pass in: (1) AT17-2 m2 clean; (2) EN5-3 cut-out.
- Change: The fox and boar are drawn at about half the size of moments 1 and 2, touch the top edge of the picture, and the fox points instead of waving its tail. Draw them at the size of moment 2, whole inside the frame, passing through the gate, the fox turned back and waving its tail.
- Keep: Body, chest and colours of moment 2; floor and camera of moment 2.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: body length in px within 10% of moment 2; at least 20 px of floor between the body and every picture edge (1100 px frame).
- Source: game-plan/boss-cards/LA1-borderland-keep.md, ## Fox Plunder-Rider (Runner), Escape (LR32) key poses.
- Cause and evidence: picture fault. MEASURED by eye: in m3 the rider sits in the top right corner, the chest top at the top edge, about half the length it has in m2; the arm points ahead.

## `AT110`, follows `AT18`: Castellan Vane, part one, full (4 tiles, 5 pictures to draw)

### `AT110-1`, follows `AT18-1`: Castellan Vane (`EN6` take 2, phase as the card), V1 Gate Sweep

3 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `AT18-1`, m1-m6: Castellan Vane, V1 Gate Sweep. Way: by code, no picture to draw.

- Pass in: AT18-1 clean moments.
- Change: Plate (the 16 L arena plate). The cone is at full fill in all five wind-up moments and reaches about 1.5 L where the card has 2.6 L; the bright sweeping edge shows only in moment 4. Opening about 105 degrees on the ground, inside a third of 115.
- Keep: All nine moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-lords.md, ### V1. Gate Sweep, Castellan Vane.
- Cause and evidence: picture fault. MEASURED: mask count 27,697, 27,319, 27,925 px in m1 to m3; cone 204 px deep against a standing body about 300 to 345 px tall (2.20 L if the height is the length; PROPOSAL of scale).

Change 2 of 3. Follows `AT18-1`, m3: Castellan Vane, V1 Gate Sweep. Way: edit, 1 picture to draw.

- Pass in: (1) AT18-1 m3 clean; (2) AT18-1 m2 clean (pennant at the head); (3) EN6 take 2 Phase I cut-out.
- Change: The small tower pennant hangs at his belt, half-way along the shaft, in moment 3; in every other moment it hangs just under the halberd head. Move it to just under the head, which is behind his back hip here.
- Keep: The pose (blade dropped behind the back hip), helm, plume, cloak, floor.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the pennant's top edge is within 40 px of the halberd head (1100 px frame).
- Source: game-plan/ENEMIES-lords.md, ### V1. Gate Sweep, Castellan Vane.
- Cause and evidence: picture fault. MEASURED by eye: m1, m2, m4 to m9 pennant directly under the head; m3 pennant at the belt in front of the hips, the head low at the far left.

Change 3 of 3. Follows `AT18-1`, m4: Castellan Vane, V1 Gate Sweep. Way: draw again, 1 picture to draw.

- Pass in: (1) AT18-1 m3 clean; (2) EN6 take 2 Phase I cut-out.
- Change: Moment 4 is the fourth wind-up key but shows the blade already swung forward and down inside the cone, almost the same as the strike in moment 6. Draw it with the blade still behind the back hip as in moment 3 and the near gauntlet turned toward the fan.
- Keep: Body of moment 3; floor and camera. No cone painted; the cone is laid by code.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the halberd head lies on the side of the body away from the cone; a reviewer shown m4 and m6 without captions names m6 as the strike.
- Source: game-plan/ENEMIES-lords.md, ### V1. Gate Sweep, Castellan Vane, Wind-up.
- Cause and evidence: picture fault. MEASURED by eye: in m4 the head and pennant lie inside the cone with a bright arc drawn through the fill; m6 (strike) has the head in the same place.

### `AT110-2`, follows `AT18-2`: Castellan Vane (`EN6` take 2, phase as the card), V3 Pike Wall

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT18-2`, m1-m5: Castellan Vane, V3 Pike Wall. Way: by code, no picture to draw.

- Pass in: AT18-2 clean moments.
- Change: Plate (the 16 L arena plate). The two segments are bars about 0.25 L wide where the card has 0.8 L, with no fill sliding outward, and both are cut by the picture edges. Plate: the broken diameter with its 2.0 L gap, the fill sliding from the gap to the rim with the iron teeth.
- Keep: All eight moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-lords.md, ### V3. Pike Wall, Castellan Vane.
- Cause and evidence: picture fault. MEASURED: mask bbox y 321 to 337 (16 px on screen, 33 px on the ground at squash 0.49), x 16 to 1082 (to both edges); body about 300 px tall.

Change 2 of 2. Follows `AT18-2`, m8: Castellan Vane, V3 Pike Wall. Way: draw again, 1 picture to draw.

- Pass in: (1) AT18-2 m7 take 2 clean; (2) EN6 take 2 Phase II cut-out.
- Change: The last recovery moment repeats the first wind-up (pole raised across his crest, as moment 1), so it reads as a new wind-up. Draw it as the card ends: the butt lifted a hand off the ground, halberd upright at his side in guard, the pikes gone.
- Keep: Phase II body (half helm, short crest, banner on his back); floor and camera.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the halberd head is not above the helm crest; a reviewer shown m1 and m8 without captions tells them apart as wind-up and guard.
- Source: game-plan/ENEMIES-lords.md, ### V3. Pike Wall, Castellan Vane, Recovery.
- Cause and evidence: picture fault. MEASURED by eye: m8 and m1 show the same pose, halberd overhead on a diagonal with the head upper right.

### `AT110-3`, follows `AT18-3`: Castellan Vane (`EN6` take 2, phase as the card), V4 Last Gate

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT18-3`, m1-m6: Castellan Vane, V4 Last Gate. Way: by code, no picture to draw.

- Pass in: AT18-3 clean moments.
- Change: Plate (the 16 L arena plate). The lane is about 0.9 L wide where the card has 1.5 L, and the two chevrons show in moments 2 and 5 only. Plate: the 1.5 L by 5 L Charge lane with two chevrons at five fills, and the stop.
- Keep: All nine moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%).
- Source: game-plan/ENEMIES-lords.md, ### V4. Last Gate, Castellan Vane.
- Cause and evidence: picture fault. MEASURED: mask bbox y 331 to 394 (63 px on screen, about 128 px on the ground), x 217 to 1027 (810 px); width to length 0.16 against the card's 0.30.

Change 2 of 2. Follows `AT18-3`, m4: Castellan Vane, V4 Last Gate. Way: draw again, 1 picture to draw.

- Pass in: (1) AT18-3 m3 clean; (2) EN6 take 2 Phase III cut-out.
- Change: Moment 4 lifts the short halberd up behind his head like an overhead chop; the card keeps it low for a two-handed thrust. Draw it low at the hip with the short hook turned side-on to the viewer.
- Keep: Phase III body (bare grey head, mail, torn cloth, short halberd); crouch and place of moment 3; floor. No lane painted.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the halberd head is below shoulder height and ahead of the front knee.
- Source: game-plan/ENEMIES-lords.md, ### V4. Last Gate, Castellan Vane, Wind-up.
- Cause and evidence: picture fault. MEASURED by eye: m4 halberd head above and behind the head, upper left of the body; m1 to m3 and m5 hold it low and forward.

### `AT110-4`, follows `AT18-4`: Castellan Vane (`EN6` take 2, phase as the card), V5 Banner Reversal

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT18-4`, m1-m5: Castellan Vane, V5 Banner Reversal. Way: by code, no picture to draw.

- Pass in: AT18-4 clean moments.
- Change: Plate (the 16 L arena plate). The cone opens about 86 degrees on the ground where the card has 145, is at full fill in all four wind-up moments, has no pale stripe, and is larger in moment 3 than in the others. Plate: the 145 degree, 2.5 L cone on the side he strikes with the pale stripe sweeping, at four fills.
- Keep: All eight moments as pose references.
- Test: Measured by code on the plate or overlay: the mark's size in px divided by the stated px per L is within 5% of the card's number; its colour is the danger colour for a danger mark and grey or pale for a harmless cue; each tell moment shows the fill for its time (first tell moment not above 25%, last tell moment 100%). Opening 145 degrees within 5.
- Source: game-plan/ENEMIES-lords.md, ### V5. Banner Reversal, Castellan Vane.
- Cause and evidence: picture fault. MEASURED: edges at -30.4 and +20.4 degrees on screen (m1), 86 degrees at squash 0.49; mask bbox width 425 px in m1, m2, m4, m5 and 499 px in m3.

Change 2 of 2. Follows `AT18-4`, m5: Castellan Vane, V5 Banner Reversal. Way: draw again, 1 picture to draw.

- Pass in: (1) AT18-4 m4 clean; (2) EN6 take 2 Phase III cut-out.
- Change: The strike moment shows the hook at the end of the swing, out behind him on the side away from the cone. The card's strike key is the low hook entry. Draw the hook entering the fan low at its near edge, rear heel pulling.
- Keep: Phase III body; his place and the floor of moment 4. No cone painted.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the hook lies inside the cone as laid by code, below knee height.
- Source: game-plan/ENEMIES-lords.md, ### V5. Banner Reversal, Castellan Vane, Strike and Keys (`At 0.00 s: low hook entry`)
- Cause and evidence: picture fault. MEASURED by eye: in m5 the hook is at the far left of the body, about 300 px (1100 px frame) from the cone's point, the cone lies to the right.

## `AT111`, follows `AT19`: Castellan Vane, part two, full (2 tiles, 4 pictures to draw)

### `AT111-1`, follows `AT19-1`: Castellan Vane (`EN6` take 2, Phase II), V6 To the Gate

Follows `AT19-1`, m4,m5: Castellan Vane, V6 To the Gate. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT19-1 m3 take 2 clean; (2) EN6 take 2 Phase II cut-out.
- Change: Moments 4 and 5 lift the halberd over his head in both hands and leave the banner at his hip; the card lifts the banner. Moment 4 (last wind-up): the banner thrust above his head in the free hand, halberd butt on the ground in the other, both entry rings still empty. Moment 5 (strike): he holds it up and twists the cloth to face the yard as the two Rammers step out inside their rings.
- Keep: Phase II body; the gate ruin, floor and camera; the two ring places.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: the tower banner is the highest thing in the picture after the gate; the halberd head is below the helm crest; m4 has no helper, m5 has two.
- Source: game-plan/ENEMIES-lords.md, ### V6. To the Gate, Castellan Vane, Wind-up and Strike.
- Cause and evidence: picture fault. MEASURED by eye: m4 and m5 halberd held level above the helm with both hands, banner hanging by the left hip; m4 already has both helpers inside the rings.

### `AT111-2`, follows `AT19-2`: Castellan Vane (`EN6` take 2, Phase II to III), Second gate phase change

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT19-2`, m3: Castellan Vane, second gate phase change. Way: draw again, 1 picture to draw.

- Pass in: (1) AT19-2 m2 clean; (2) EN6 take 2 Phase III cut-out.
- Change: Moment 3 should show the haft butt being snapped; it shows the long halberd whole, and the helm and banner dropped in moment 2 are gone from the ground. Draw him snapping the butt end off the haft across his knee, the helm and banner lying where moment 2 has them.
- Keep: Bare grey head, mail and torn cloth as moment 2; floor and camera.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: two pieces of haft visible; helm and banner on the ground within 60 px of their place in m2.
- Source: game-plan/ENEMIES-lords.md, ## Borderland Keep: Castellan Vane, Fight order (`drops helm and banner and snaps the haft butt`)
- Cause and evidence: picture fault. MEASURED by eye: m3 halberd as long as in m2, no broken end; ground right of him empty where m2 has the helm and banner.

Change 2 of 2. Follows `AT19-2`, m4: Castellan Vane, second gate phase change. Way: edit, 1 picture to draw.

- Pass in: (1) AT19-2 m4 clean; (2) AT19-2 m2 clean (helm and banner on the ground).
- Change: The dropped helm and banner lie to his left in moment 4; moment 2 dropped them to his right. Move them to where moment 2 has them.
- Keep: His Phase III body and low stance with the short halberd; floor.
- Test: Tick list by a reviewer on the new moment beside the passed-in good moment: (1) the named part is as the change says; (2) every other part, prop and colour matches the passed-in moment; (3) floor, camera and zoom match (the body's height in px within 10% of the passed-in moment, measured on the cut-out mask); (4) nothing is cut by the picture edge. Named part: helm and banner within 60 px of their place in m2 (1100 px frame).
- Source: game-plan/ENEMIES-lords.md, ## Borderland Keep: Castellan Vane, Fight order.
- Cause and evidence: picture fault. MEASURED by eye: m2 helm and banner at the right of his feet; m4 at his left.

## `AT112`, follows `AT20`: Borderland Keep named elites, full (4 tiles, 5 pictures to draw)

### `AT112-1`, follows `AT20-1`: Ironclad Captain (`EN3-1`), Shield-Wall Rally

Follows `AT20-1`, m3,m4,m5,m6,m7,m8,m9,m10,m11: Ironclad Captain, Shield-Wall Rally. Way: by code, no picture to draw.

- Pass in: (1) EN3-1 cut-out; (2) the regular's cut-out used on the strip; (3) LA1 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA1 floor: the Captain's cut-out at 1.35 L, the broken bone-gold circle at radius 3.00 L (578 px across) locked at that size, one regular inside it with a pennant above its shoulders and one outside it with none. Moments 3 to 11 stay as pose references and each: its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The bone-gold ring is 3.00 L in radius and stays locked from moment 3 to the end. One pennant sits above the shoulders of each linked regular from moment 7. The small ring at his feet and the pennants standing on the ground are not in the card.'.
- Keep: The paintings as they are.
- Test: On the plate the ring is 578 px across (within 6 px) and the Captain 130 px tall (within 4 px); the regular with the pennant is inside the ring and the other outside; the captions of m3 to m11 carry the words.
- Source: game-plan/ENEMIES-elites.md, #### Shield-Wall Rally, Ironclad Captain (Tell, Strike S2 and S3)
- Cause and evidence: picture fault. MEASURED on the clean moments (1100 by 619 px, 100 px grid laid over them): at m3 the ring is about 530 px across and the Captain about 230 px tall, taken as 1.35 L (170 px per L), so the radius is about 1.6 L against 3.00 L. The true ring would be about 1020 px across around a body that stands at x 345: it leaves the frame on the left. At m4, m5, m7, m8 the ring is a circle at his feet; at m9 there is none. A pennant stands on bare ground in m7, m8, m10 and m11. The regular who gets the link stands outside the ring in m2 and m3.

### `AT112-2`, follows `AT20-2`: Ironclad Captain (`EN3-1`), Heavy Cleave

2 changes, 3 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT20-2`, m2,m3: Ironclad Captain, Heavy Cleave. Way: by code, no picture to draw.

- Pass in: AT20-2 m2 and m3 clean originals.
- Change: Overlay: the Cone is laid again by code over the clean m2 and m3 at the card's numbers (radius 2.50 L, 110 degrees, about 390 px at the Captain's drawn scale of 156 px per L), its tip on the tip of the painted cone and on the same bearing. The bright crescent is laid as a band that crosses the cone from the edge on his falchion side toward the other edge: 40% across in m2 and 60% in m3 (PROPOSAL, even steps up to the card's 80% at W4; the card gives no share for W2 and W3). If any part of the painted mark still shows outside or through the laid one on the 1100 px result, the entry becomes a Plate. Added caption under the strip: 'The bright crescent sweeps across the cone from his falchion side to the far left edge and is 80% across at moment 4.'.
- Keep: The Captain and the floor of m2 and m3 as painted.
- Test: On the result the cone is 390 px from tip to rim (within 10 px) and lies whole inside the frame; the crescent's band sits at 40% (m2) and 60% (m3) of the cone's angle, within 5 degrees; no painted arc shows.
- Source: game-plan/ENEMIES-elites.md, #### Heavy Cleave, Ironclad Captain (Tell, Wind-up W4)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 100 px grid: the Captain is about 210 px tall (1.35 L, so 156 px per L); the cone's tip is at about (376, 390) and its rim at x 660, so the painted cone is about 2.0 to 2.1 L and a 2.50 L cone ends at x 766, inside the 1100 px frame, and holds the painted one. The painted crescent is a small arc at the tip in m1, an arc at the rim in m2 and one at about 60% of the radius in m3: it moves out and back, which is not a sweep under either reading of the card's sentence.

Change 2 of 2. Follows `AT20-2`, m6,m8,m9: Ironclad Captain, Heavy Cleave. Way: draw again, 3 pictures to draw.

- Pass in: (1) AT20-2 m5 clean original; (2) AT20-2 m7 clean original; (3) AT20-2 m10 clean original; (4) EN3-1 cut-out; (5) LA1 floor.
- Change: m6 (S2): the falchion is mid-arc across the front of the body, between its place in m5 and its place in m7, with the thin edge trail inside the cone; it is not pulled back across the chest. m8 (S4) and m9 (R1): the falchion stays low on the front side past the forward left knee, where m7 put it, with the shield swung open; it does not trail behind the rear leg.
- Keep: The Captain's armour, black plume, red cloak, falchion in the right hand, kite shield on the left arm, the floor and the view of m5. Feet planted where they are in m5.
- Test: A reviewer ticks three boxes on the clean moments: in m6 the blade lies inside the cone's outline; in m8 and m9 the blade tip is on the cone side of the body's centre line; in none of m6, m8, m9 is the blade raised above the belt. Blade tip and body centre are read as pixel columns on the 1100 px moment.
- Source: game-plan/ENEMIES-elites.md, #### Heavy Cleave, Ironclad Captain (Strike S2 to S4, Recovery R1)
- Cause and evidence: picture fault. MEASURED by eye on the clean moments: m6 shows the falchion held across the chest in front of the shield with no trail; m8 and m9 show it stretched back behind the rear leg on the side away from the cone, while m7 and m10 have it low in front. m8 and m9 read as the wind-up of a backhand.

### `AT112-3`, follows `AT20-3`: Houndmaster (`EN3-2`), Kennel Call

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT20-3`, m3: Houndmaster, Kennel Call. Way: by code, no picture to draw.

- Pass in: AT20-3 m3 clean original.
- Change: Overlay: the three neutral broken spawn circles are laid again by code over the clean m3, each 0.35 L in radius (0.70 L across, about 106 px at the Houndmaster's drawn scale of 152 px per L), centred on the three painted circles. If any part of the painted mark still shows outside or through the laid one on the 1100 px result, the entry becomes a Plate. Added caption under the strip: 'Each spawn circle is 0.35 L in radius and keeps that size through the whole tell.'.
- Keep: The Houndmaster and the floor of m3 as painted; m1, m2 and m4 untouched.
- Test: On the result each circle is 106 px across (within 6 px), the same as in m1, m2 and m4 within 15 px, and none is cut by the frame.
- Source: game-plan/ENEMIES-elites.md, #### Kennel Call, Houndmaster (Tell)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 50 px grid: in m1 and m4 the circles are 114 to 120 px across and the Houndmaster about 205 px tall (1.35 L, 152 px per L), so about 0.77 L across against 0.70 L: inside a third, no fault. In m3 they are about 55 px across, 0.36 L, about half the card's size. A first figure for m1, m2 and m4 (1.16 L) was a wrong reading and is withdrawn.

Change 2 of 2. Follows `AT20-3`, m11: Houndmaster, Kennel Call. Way: draw again, 1 picture to draw.

- Pass in: (1) AT20-3 m10 clean original; (2) EN3-2 cut-out; (3) EN1-2 cut-out; (4) LA1 floor.
- Change: m11 (R3) is the Houndmaster shifting his weight into his Run stance with the chains low at his waist. The chain fist is not raised and no spawn circle is on the ground.
- Keep: The Houndmaster's wolf pelt, whistle on its cord, rod in the right hand, chains in the left; the three hounds where they stand in m10; the floor and view of m10.
- Test: A reviewer ticks: the chain fist is below the shoulder line; zero spawn circles in the picture; three hounds, standing. Checked on the 1100 px moment.
- Source: game-plan/ENEMIES-elites.md, #### Kennel Call, Houndmaster (Recovery R3)
- Cause and evidence: picture fault. MEASURED by eye on the clean moment: m11 raises the chain fist above the head as in m2 (W2), the three broken circles are back under the hounds and the hounds lie down. It reads as a second call.

### `AT112-4`, follows `AT20-4`: Houndmaster (`EN3-2`), Chain-Collar Lash

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT20-4`, m1,m2,m3,m4,m5,m6: Houndmaster, Chain-Collar Lash. Way: by code, no picture to draw.

- Pass in: (1) EN3-2 cut-out; (2) LA1 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA1 floor: the Houndmaster's cut-out at 1.35 L and the Charge lane 3.20 L long by 0.55 L wide (308 by 53 px) anchored at his boots, with the chain layer stretched to the lane's end. Moments 1 to 6 stay as pose references and each: its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The lane is 3.20 L long by 0.55 L wide, 2.4 times his height. The chain is a layer the build stretches to the lane.'.
- Keep: The paintings as they are.
- Test: On the plate the lane is 308 px long and 53 px wide (within 4 px) and starts at his boots; the Houndmaster is 130 px tall (within 4 px); the captions of m1 to m6 carry the words.
- Source: game-plan/ENEMIES-elites.md, #### Chain-Collar Lash, Houndmaster (Tell, Frames to draw)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 100 px grid: in m1 the lane runs from x 170 to x 966 (796 px) and the Houndmaster is about 180 px tall (1.35 L, 133 px per L), so the lane is about 6.0 L against 3.20 L; m4 and m6 give 792 to 818 px. The true lane (about 426 px) is shorter than the painted one, so laying it over cannot cover it. STATED: the card's Frames to draw give the chain as a separate layer 'stretched along locked lane', so its painted length is not copied.

Change 2 of 2. Follows `AT20-4`, m7: Houndmaster, Chain-Collar Lash. Way: draw again, 1 picture to draw.

- Pass in: (1) AT20-4 m6 clean original; (2) AT20-4 m8 clean original; (3) EN3-2 cut-out; (4) LA1 floor.
- Change: m7 (S3) shows the spiked collars at the far end of the lane, starting to whip back toward him, chains slack in the far half of the lane. The collars are not behind his body.
- Keep: The Houndmaster as in m6: feet rooted in the same place, rod in the right hand, chains from the left gauntlet; the floor and view of m6.
- Test: A reviewer ticks: every collar is on the lane side of the body and beyond half the lane's length from his boots, read as pixel columns on the 1100 px moment; his feet are within 20 px of their place in m6.
- Source: game-plan/ENEMIES-elites.md, #### Chain-Collar Lash, Houndmaster (Strike S3)
- Cause and evidence: picture fault. MEASURED by eye on the clean moment: m7 has the three collars swung behind him on the side away from the lane, the same pose as the wind-up m4 (W4). Between m6 (collars at the far tip) and m8 (chains back in the fist) it reads as a new wind-up.

## `AT113`, follows `AT21`: Land rules by difference (3 tiles, 0 pictures to draw)

### `AT113-1`, follows `AT21-1`: Thorn Archer (`EN12-4`), Briar Snags

Follows `AT21-1`, m3: Thorn Archer, Briar Snags. Way: by code, no picture to draw.

- Pass in: AT21-1 m3 clean original.
- Change: Overlay: the broken amber root circle is laid again by code over the clean m3 at 0.90 L across (about 270 px at the archer's drawn scale of 300 px per L), centred on the painted circle. If any part of the painted mark still shows outside or through the laid one on the 1100 px result, the entry becomes a Plate. Added caption under the strip: 'The root circle is 0.90 L across, 1.3 times the archer's height.'.
- Keep: The archer and the floor of m3 as painted.
- Test: On the result the circle is 270 px across (within 10 px), whole inside the frame, and in the neutral amber of the card with no danger colour.
- Source: game-plan/ENEMIES-behaviours.md, #### Briar Snags, LA2 Swarmer, Skirmisher and Splitter (Tell)
- Cause and evidence: picture fault. MEASURED on the clean moment with a 100 px grid: the painted circle is about 140 px across and the archer about 210 px tall (0.70 L, Light, 300 px per L), so about 0.47 L against 0.90 L. Its centre is at about x 892, so a 270 px circle ends at x 1027, inside the frame, and holds the painted one.

### `AT113-2`, follows `AT21-3`: Marsh Leech (`EN14-2`), Lingering Bile

Follows `AT21-3`, m3: Marsh Leech, Lingering Bile. Way: by code, no picture to draw.

- Pass in: (1) EN14-2 cut-out; (2) LA3 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA3 floor: the Marsh Leech's cut-out at 0.70 L (67 px) and the Lingering Bile patch 1.00 L across (96 px) at the point where its Cut-in lands, olive-green liquid inside the danger rim. Moment 3 stays as a pose reference and its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The bile patch is 1.00 L across, wider than the leech is long.'.
- Keep: The paintings as they are.
- Test: On the plate the patch is 96 px across (within 3 px) and the leech 67 px long (within 3 px); the caption of m3 carries the words.
- Source: game-plan/ENEMIES-behaviours.md, #### Lingering Bile, LA3 Flanker, Skirmisher and Sapper (Tell)
- Cause and evidence: picture fault. MEASURED on the clean moments (m3 take 2, the one on the page) with a 100 px grid: the patch is about 190 to 200 px across and the leech in m2 about 520 px long (0.70 L, Light, 743 px per L), so about 0.26 L against 1.00 L. At that scale the true patch is 743 px across around x 836 and leaves the frame on the right.

### `AT113-3`, follows `AT21-4`: Venom Toad (`EN14-4`), Lingering Bile

Follows `AT21-4`, m3: Venom Toad, Lingering Bile. Way: by code, no picture to draw.

- Pass in: AT21-4 m3 clean original.
- Change: Overlay: the Lingering Bile patch is laid again by code over the clean m3 at 1.00 L across (about 300 px at the toad's drawn scale of 301 px per L), centred on the painted patch, olive-green liquid inside the danger rim. If any part of the painted mark still shows outside or through the laid one on the 1100 px result, the entry becomes a Plate. Added caption under the strip: 'The bile patch is 1.00 L across, 1.4 times the toad's height.'.
- Keep: The toad and the floor of m3 as painted.
- Test: On the result the patch is 300 px across (within 10 px) and whole inside the frame; the liquid inside holds no pixel in the reserved danger range.
- Source: game-plan/ENEMIES-behaviours.md, #### Lingering Bile, LA3 Flanker, Skirmisher and Sapper (Tell)
- Cause and evidence: picture fault. MEASURED on the clean moment with a 100 px grid: the patch is about 147 px across and the toad about 211 px tall (0.70 L, 301 px per L), so about 0.49 L against 1.00 L. Its centre is at about x 900, so a 300 px patch ends at x 1050, inside the frame, and holds the painted one.

## `AT114`, follows `AT22`: Land rules by difference (3 tiles, 2 pictures to draw)

### `AT114-1`, follows `AT22-3`: Dune Scorpion (`EN17-1`), Sand Ridges

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT22-3`, m3: Dune Scorpion, Sand Ridges: the body at its stop. Way: draw again, 1 picture to draw.

- Pass in: (1) AT22-3 m2 clean original; (2) EN17-1 cut-out; (3) LA4 floor.
- Change: m3 shows the scorpion back near the place it started from in m1, about 1.7 L behind the place where its Ram stopped in m2. Right state: the scorpion at the stop of m2, claws where m2 has them, dust settled, standing in the parent's recovery. No bracket is painted: at the true stop the bracket does not fit the frame and comes by the Plate entry of this strip.
- Keep: The scorpion's plates, claws and raised tail of m2; the floor and view of m2 (arches at the top left, fallen column at the bottom right).
- Test: The foremost claw tip in m3 is within 40 px of its place in m2 on the 1100 px moments (read as pixel positions; the arches and the column stand in the same place in both).
- Source: game-plan/ENEMIES-behaviours.md, #### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger (When: 'Anchor at the actual stopped feet'; Wind-up: 'No extra source body poses or movement lock')
- Cause and evidence: picture fault. MEASURED on the clean moments (m3 take 2, the one on the page) with a 100 px grid: the scorpion's body lies from x 40 to 290 in m1, from x 696 to 986 in m2 and from x 130 to 430 in m3, on a floor whose arches and column do not move. In m3 it stands about 100 px from where it started and about 570 px from where it stopped. The round's README and the first pass (`research/round6/reports/review/strips_auditor_a.md`) list the same fault.

Change 2 of 2. Follows `AT22-3`, m3: Dune Scorpion, Sand Ridges. Way: by code, no picture to draw.

- Pass in: (1) EN17-1 cut-out; (2) LA4 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA4 floor: the Dune Scorpion's cut-out at 1.05 L where its Ram stopped and the neutral broken tan bracket, 1.50 L across the bearing by 0.45 L along it (145 by 43 px), its near face one body radius plus 0.05 L ahead of the stopped feet. Moment 3 (drawn again, see the entry 'AT22-3 m3', draw again) carries no bracket and its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The bracket stands just ahead of the place where the Ram stopped in moment 2.'.
- Keep: m1 and m2 as painted.
- Test: On the plate the bracket is 145 px across the bearing and 43 px along it (within 4 px); its near face is 5 px (0.05 L) beyond the edge of the scorpion's body circle; the caption of m3 carries the words.
- Source: game-plan/ENEMIES-behaviours.md, #### Sand Ridges, LA4 Flanker, Heavy Shieldbearer and Charger (When: anchor at the actual stopped feet)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 100 px grid: in m2 the scorpion's body lies from x 696 to x 986; at 1.05 L for a body about 290 to 359 px long (276 to 342 px per L) the bracket's far face would lie at about x 1120 to 1180, outside the 1100 px frame. The painted bracket of m3 is about 70 px along the bearing, about half of 0.45 L.

### `AT114-2`, follows `AT22-4`: Snow Stalker (`EN18-2`), Shatter Shards

Follows `AT22-4`, m3: Snow Stalker, Shatter Shards. Way: by code, no picture to draw.

- Pass in: (1) EN18-2 cut-out; (2) LA5 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA5 floor: the Snow Stalker's cut-out at 0.70 L where its Cut-in stopped and three Bolt lines of 2.30 L (222 px) from that point, one on the bearing and one 35 degrees to each side. Moment 3 stays as a pose reference and its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'Three lines, each 2.30 L long (more than three wolf lengths), from the place the wolf stopped in moment 2.'.
- Keep: The paintings as they are.
- Test: On the plate each line is 222 px long (within 4 px), the side lines stand 35 degrees (within 2) from the centre line, and none is cut by the plate's edge; the caption of m3 carries the words.
- Source: game-plan/ENEMIES-behaviours.md, #### Shatter Shards, LA5 Flanker, Skirmisher and Sapper (Tell, Strike)
- Cause and evidence: picture fault. MEASURED on the clean moment (take 2, the one on the page) with a 100 px grid: the three lines leave the muzzle at about x 800 and run into the right edge after about 300 px; the wolf is about 290 px long (0.70 L, 414 px per L), so about 0.7 L of each line shows against 2.30 L, and a whole line would need about 950 px. The lines do start at the muzzle of the body as drawn, so the mark's place against the body is right.

### `AT114-3`, follows `AT22-5`: Rime Javelineer (`EN18-4`), Shatter Shards

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT22-5`, m3: Rime Javelineer, Shatter Shards: the body while the shards fan out. Way: draw again, 1 picture to draw.

- Pass in: (1) AT22-5 m2 clean original; (2) EN18-4 cut-out; (3) LA5 floor.
- Change: m3 shows the Javelineer with a fresh javelin in his hand, cocked back over the shoulder as in m1, while the shards of the last throw fan out. That reads as a new wind-up. Right state: the body of m2 (throwing arm forward, hands empty), in the parent's recovery, with no javelin in hand, and the ice burst at the point where the javelin stopped in m2. No Bolt line is painted in m3: the three lines do not fit the frame from that point and come by the Plate entry of this strip.
- Keep: The Javelineer's furs, headband and stance of m2, the floor and view of m2, the spent javelin lying at its stop.
- Test: In m3 no javelin is in either hand and the throwing arm is not behind the shoulder line (looked at on the clean moment); the ice burst is within 40 px of the javelin tip of m2 on the 1100 px moments; no pixel in the reserved danger range is in m3.
- Source: game-plan/ENEMIES-behaviours.md, #### Shatter Shards, LA5 Flanker, Skirmisher and Sapper (Wind-up: 'no new body aim'; Recovery: 'Source uses parent recovery'; Frames to draw: 'no extra body sheet for the parent')
- Cause and evidence: picture fault. MEASURED by looking at the clean moments m1, m2 and m3 (take 2, the one on the page) side by side: m1 has the javelin raised, m2 has both hands empty after the throw, m3 has a javelin in the right hand again, raised behind the shoulder.

Change 2 of 2. Follows `AT22-5`, m3: Rime Javelineer, Shatter Shards. Way: by code, no picture to draw.

- Pass in: (1) EN18-4 cut-out; (2) LA5 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA5 floor: the Rime Javelineer's cut-out at 0.70 L at the start of the parent's Bolt line, the javelin's stop at its end, and three Bolt lines of 2.30 L (222 px) from that stop, one on the bearing and one 35 degrees to each side. Moment 3 (drawn again, see the entry 'AT22-5 m3', draw again) carries no line and its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'Three lines, each 2.30 L long, from the point where the javelin stopped in moment 2.'.
- Keep: m1 and m2 as painted.
- Test: On the plate each line is 222 px long (within 4 px) and starts within 3 px of the javelin's stop; the side lines stand 35 degrees (within 2) from the centre line; the caption of m3 carries the words.
- Source: game-plan/ENEMIES-behaviours.md, #### Shatter Shards, LA5 Flanker, Skirmisher and Sapper (When, Tell)
- Cause and evidence: picture fault. MEASURED on the clean moments (m3 take 2, the one on the page): the centre line is about 390 px long with the Javelineer about 203 px tall (0.70 L, 290 px per L), so about 1.3 L against 2.30 L; the fan's base is about 120 px left of the javelin tip of m2 (x 787). A whole line from that tip would need about 667 px and the frame has 313 px left.

## `AT115`, follows `AT23`: Land rules by difference (2 tiles, 2 pictures to draw)

### `AT115-1`, follows `AT23-5`: Will-o'-Wisp (EN30-4), Fae Glamour: the copy and the step to its place (LR55)

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT23-5`, m3,m4: Will-o'-Wisp, Fae Glamour: the copy and the step to its place. Way: by code, no picture to draw.

- Pass in: (1) EN30-4 cut-out; (2) LA7 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA7 floor: the Will-o'-Wisp's cut-out at 0.70 L at the copy's place and one straight Bolt line from the lantern, 0.22 L wide (21 px), as long as the parent card's Single Bolt travels (up to 5.00 L, 482 px). Moments 3 and 4 stay as pose references and each: its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The Bolt line is straight from the lantern to its end point (Single Bolt). The curve in moments 3 and 4 is not in the card, and neither are the gold streaks beside the lantern in moment 1.'.
- Keep: The paintings as they are.
- Test: On the plate the line's middle lies within 2 px of the straight segment between its two ends along its whole length; the captions of m3 and m4 carry the words.
- Source: game-plan/ENEMIES-behaviours.md, #### Single Bolt, Skirmisher (Tell: a narrow beam; W3 holds the straight aiming silhouette)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 100 px grid: the crimson line of m3 runs level from about (300, 226) to about (616, 245) and then bends down to (886, 332). The straight segment between its ends passes about 38 px below the painted line at x 616; a Bolt line 0.22 L wide is about 63 px at the wisp's drawn scale (lantern and tatters about 200 px, 0.70 L), 31 px to each side, so a straight line cannot cover the painted curve. In m1 a spray of gold streaks leaves the lantern to the right, which no card line asks for; it is in a harmless colour and gets the caption only.

Change 2 of 2. Follows `AT23-5`, m5: Will-o'-Wisp, Fae Glamour: the copy and the step to its place. Way: draw again, 1 picture to draw.

- Pass in: (1) AT23-5 m4 clean original; (2) EN30-4 cut-out; (3) LA7 floor.
- Change: m5 (recovery) keeps the wisp at the copy's place, where it is in m3 and m4. It does not return to the place it stepped from.
- Keep: The lantern cage, the indigo tatters, the pale-gold core, the floor and view of m4. No mark and no outline in m5.
- Test: The centre of the lantern in m5 is within 40 px of its centre in m4 on the 1100 px moments (read as pixel coordinates; the floor is the same in both).
- Source: game-plan/ENEMIES-behaviours.md, #### Fae Glamour, LA7 Flanker, Skirmisher and Splitter (Wind-up, P3: lands in the copy's footing)
- Cause and evidence: picture fault. MEASURED on the clean moments (1100 px wide): the lantern's centre is about 130 px lower in m5 than in m4, which puts it back at the place it held in m1 before the step. The standing stones at the top right do not move, so the view held and the body moved.

### `AT115-2`, follows `AT23-6`: Glamour Changeling (EN31-1), Fae Glamour: the copy and the step to its place (LR55)

Follows `AT23-6`, m5: Glamour Changeling, Fae Glamour: the copy and the step to its place. Way: draw again, 1 picture to draw.

- Pass in: (1) AT23-6 m4 clean original; (2) AT23-6 m3 clean original; (3) EN31-1 cut-out; (4) LA7 floor.
- Change: m5 (recovery) keeps the Changeling at the copy's place, upright behind where the Clamp box was in m3 and m4. It does not return to the place it stepped from.
- Keep: The Changeling's tatters, the bronze mirror in the same hand as m3, the floor and view of m3. No mark and no outline in m5.
- Test: The Changeling's feet in m5 are within 40 px of their place in m3 on the 1100 px moments (read as pixel coordinates; the floor is the same in both).
- Source: game-plan/ENEMIES-behaviours.md, #### Fae Glamour, LA7 Flanker, Skirmisher and Splitter (Wind-up, P3: lands in the copy's footing)
- Cause and evidence: picture fault. MEASURED on the clean sheet: in m3 and m4 the body is at the top left where the copy stood; in m5 it stands low in the middle of the picture, at the place it held in m1 before the step. The tree roots and stones hold still.

## `AT116`, follows `AT25`: Named elite cards by difference (4 tiles, 3 pictures to draw)

### `AT116-1`, follows `AT25-1`: Alpha Dire Wolf (`EN22-1`), Triple Briar Lunge

Follows `AT25-1`, m2,m3: Alpha Dire Wolf, Triple Briar Lunge. Way: draw again, 2 pictures to draw.

- Pass in: (1) AT25-1 m1 clean original; (2) EN22-1 cut-out; (3) LA2 floor.
- Change: m2 (strike): the wolf brakes with his forepaws at the far tip of the lane drawn in m1, facing along that lane; the faded lane under him is m1's lane. m3 (recovery): the same place and facing, paws splayed, with the amber root patch 0.90 L across (two thirds of his body length) on the ground at that stop.
- Keep: The wolf's briar coils, yellow blossom, broken chain on the hind leg; the floor and view of m1.
- Test: The long edge of the faded lane in m2 is within 10 degrees of the long edge of m1's lane (two points read on each edge of the 1100 px moments); the wolf's forepaws in m2 and m3 are within 60 px of m1's far lane tip; the root patch is 0.60 to 1.20 L across, taking the wolf's nose-to-rump length as 1.35 L.
- Source: game-plan/ENEMIES-elites.md, #### Triple Briar Lunge, Alpha Dire Wolf (Wind-up: never pivots after W1 lock; Strike)
- Cause and evidence: picture fault. MEASURED by eye on the clean moments: m1's lane runs up and to the right from the wolf at the lower left; m2's faded lane starts at the upper left and runs down and to the right, and the wolf brakes facing down-right, off m1's lane. The tree roots and the flowers hold still, so the view held. In m3 the root arcs are about 0.45 L across and sit under his hind feet.

### `AT116-2`, follows `AT25-2`: Alpha Dire Wolf (`EN22-1`), Pack Snarl

Follows `AT25-2`, m1,m2: Alpha Dire Wolf, Pack Snarl. Way: by code, no picture to draw.

- Pass in: (1) EN22-1 cut-out; (2) the pack wolf's cut-out used on the strip; (3) LA2 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA2 floor: the Alpha Dire Wolf's cut-out at 1.35 L and the broken warm-ivory howl ring at radius 3.20 L (617 px across), with the two pack wolves inside it. Moments 1 and 2 stay as pose references and each: its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The howl ring is 3.20 L in radius, 2.4 wolf lengths from his feet.'.
- Keep: The paintings as they are.
- Test: On the plate the ring is 617 px across (within 6 px) and the Alpha 130 px long (within 4 px); the captions of m1 and m2 carry the words.
- Source: game-plan/ENEMIES-elites.md, #### Pack Snarl, Alpha Dire Wolf (Tell)
- Cause and evidence: picture fault. MEASURED on the clean moments (take 2, the ones on the page): the ring is about 2.7 wolf lengths across; with the wolf's nose-to-tail length as 1.35 L its radius is about 1.8 L against 3.20 L. The true ring would be about 4.7 wolf lengths across, wider than the 1100 px frame at this body size.

### `AT116-3`, follows `AT25-3`: Elder Briar Witch (`EN22-2`), Crossed Hex-Wands

Follows `AT25-3`, m1: Elder Briar Witch, Crossed Hex-Wands. Way: draw again, 1 picture to draw.

- Pass in: (1) AT25-3 m2 clean original; (2) EN22-2 cut-out; (3) LA2 floor.
- Change: m1 has her two wands spread along the line of fire, one stone behind her and one ahead; the upper Bolt line leaves the stone ahead and the lower line starts on bare ground below her skirt, while the stone behind her has no line. Right state: both wands spread to full shoulder span across her facing, one stone to her left and one to her right (0.70 L from her torso each), each Bolt line leaving its own stone, both lines crossing at the point where the bolts cross in m2.
- Keep: Her branch crown, pale hair, bramble skirt and the two crimson wand stones; the floor and view of m2; the two lines' crossing point and their length as painted.
- Test: Each line's start is within 20 px of a wand stone on the 1100 px moment, and the two stones lie on opposite sides of the straight line from her torso to the crossing point (read as pixel positions).
- Source: game-plan/ENEMIES-elites.md, #### Crossed Hex-Wands, Elder Briar Witch (Tell: 'originating 0.70 L left and 0.70 L right of her torso from her outstretched twin wands'; Wind-up W1)
- Cause and evidence: picture fault. MEASURED on the clean moment (take 1, the one on the page) with a 100 px grid: the wand stones are at about (100, 158) and (350, 178); the upper line starts at the stone at x 350; the lower line starts at about (300, 334), about 160 px below the nearest stone; she faces right, so both stones lie on the bearing and not to her left and right. Lines laid by code from the stones as drawn would pass through her body, so the wand arms have to change. The round's README and the first pass list the same fault.

### `AT116-4`, follows `AT25-5`: Bile-Belly Troll (`EN23-1`), Acid Stampede

Follows `AT25-5`, m2,m3: Bile-Belly Troll, Acid Stampede. Way: by code, no picture to draw.

- Pass in: (1) EN23-1 cut-out; (2) LA3 floor.
- Change: Plate: one by-code plate beside the strip at 96.4 px per L (the upright-phone game scale; STATED: game-plan/BALANCE-feel.md, device table), on the LA3 floor: the Bile-Belly Troll's cut-out at 1.35 L at his final stop, the Charge lane 3.60 L long by 0.95 L wide (347 by 92 px) behind him and the Troll Bile Pool 1.00 L across (96 px) at the stop, olive-green liquid inside the double danger rim. Moments 2 and 3 stay as pose references and each: its caption gains 'mark not to scale, see plate'. Added caption under the strip: 'The Troll Bile Pool is 1.00 L across, three quarters of his height.'.
- Keep: The paintings as they are.
- Test: On the plate the pool is 96 px across (within 3 px), the lane 347 by 92 px (within 4 px) and the Troll 130 px tall (within 4 px); the captions of m2 and m3 carry the words.
- Source: game-plan/ENEMIES-elites.md, #### Acid Stampede, Bile-Belly Troll (Strike: each legal pool locks a fixed 1.00 L diameter ring)
- Cause and evidence: picture fault. MEASURED on the clean moments with a 100 px grid: the pool is about 260 to 275 px across in m2 and 294 to 318 px in m3; the Troll stands about 270 px tall on AT25-6 m1 (1.35 L, 200 px per L) and is drawn about a tenth smaller here, so the pool is 1.3 to 1.6 L against 1.00 L. The true pool is smaller than the painted one, so laying it over cannot cover it.

## `AT117`, follows `AT26`: Named elite cards by difference (5 tiles, 0 pictures to draw)

### `AT117-1`, follows `AT26-1`: Coven Mire-Witch (`EN23-2`), Drowned Toll

Follows `AT26-1`, m1,m2: Coven Mire-Witch, Drowned Toll. Way: by code, no picture to draw.

- Pass in: AT26-1 clean originals of the named moments.
- Change: By code (line under the strip). The three spawn circles and the Bog Drowned stand about 2.1 L from the raft (aura radius used as the ruler); the card puts them at 1.05 L. Write under the strip: 'Spawn spots sit 1.05 L from the raft (here drawn about 2 L).' The bodies are not moved.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Line present under the strip (reviewer ticks).
- Source: game-plan/ENEMIES-elites.md, #### Drowned Toll, Coven Mire-Witch.
- Cause and evidence: picture fault. MEASURED on the joined strip: aura half-width 167 px = 3.00 L, circle centres about 120 px from the Witch, 2.15 L, out by about 100 percent.

### `AT117-2`, follows `AT26-2`: Coven Mire-Witch (`EN23-2`), Mire Grasp

Follows `AT26-2`, m1,m2: Coven Mire-Witch, Mire Grasp. Way: by code, no picture to draw.

- Pass in: AT26-2 clean originals of the named moments.
- Change: By code (overlay). The two Landing rings are drawn apart (centres 2.1 radii apart); the card locks both at W1, centres 0.40 L and 1.60 L ahead on the rider's bearing, 1.20 L apart, each 1.35 L radius, so they overlap (confirmed by Project Planner, Nov 29, 2026). Lay both rings again by code from those numbers along the same bearing, ring 2 drawn over ring 1, and the erupting hands overlay inside ring 2 only in m2. Strikes repeat.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Centre distance over radius 0.89, within a third (MEASURED by code on the overlay).
- Source: game-plan/ENEMIES-elites.md, #### Mire Grasp, Coven Mire-Witch.
- Cause and evidence: picture fault. MEASURED on the joined strip: ring centres 230 and 412 px, radius about 85 px, ratio 2.14 against 0.89.

### `AT117-3`, follows `AT26-3`: Obsidian Scarab-Guard (`EN24-1`), Obsidian Lance-Charge

Follows `AT26-3`, m1,m2: Obsidian Scarab-Guard, Obsidian Lance-Charge. Way: by code, no picture to draw.

- Pass in: AT26-3 clean originals of the named moments.
- Change: By code (overlay). The charge lane is too narrow for its length. Lay the FX6-3 lane again by code at 3.80 by 0.90 L from the horn tip.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Lane length over width 4.22, within a third (MEASURED by mask and minimum-area rectangle).
- Source: game-plan/ENEMIES-elites.md, #### Obsidian Lance-Charge, Obsidian Scarab-Guard.
- Cause and evidence: picture fault. MEASURED by code on clean m1: lane 660 by 88 px, ratio 7.50 against 4.22.

### `AT117-4`, follows `AT26-4`: Obsidian Scarab-Guard (`EN24-1`), Horn-Toss Fissure

Follows `AT26-4`, m1,m2: Obsidian Scarab-Guard, Horn-Toss Fissure. Way: by code, no picture to draw.

- Pass in: AT26-4 clean originals of the named moments.
- Change: By code (overlay). The fissure strip is drawn as a thin line. Lay it again by code at 2.60 by 0.85 L from the buried horn tip; keep the sand plume of m2 inside it.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Strip length over width 3.06, within a third (MEASURED by mask).
- Source: game-plan/ENEMIES-elites.md, #### Horn-Toss Fissure, Obsidian Scarab-Guard.
- Cause and evidence: picture fault. MEASURED by code on clean m1: 652 by 37 px, ratio 17.6 against 3.06.

### `AT117-5`, follows `AT26-6`: Sun-Priestess (`EN24-2`), Sunburst Split-Orb

Follows `AT26-6`, m3: Sun-Priestess, Sunburst Split-Orb. Way: by code, no picture to draw.

- Pass in: AT26-6 clean originals of the named moments.
- Change: By code (overlay). The two Stage 2 split lines are short: each arm is about 0.41 of the Stage 1 line; the card gives 2.20 L against 3.00 L (0.73). Lay both perpendicular lines again by code at 2.20 L each from the stopped orb.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Split arm over Stage 1 length 0.73, within a third (MEASURED by code).
- Source: game-plan/ENEMIES-elites.md, #### Sunburst Split-Orb, Sun-Priestess.
- Cause and evidence: picture fault. MEASURED on the joined strip: Stage 1 line 158 px, each split arm about 65 px.

## `AT118`, follows `AT27`: Named elite cards by difference (5 tiles, 1 picture to draw)

### `AT118-1`, follows `AT27-1`: Frost Giant Jarl (`EN25-1`), Glacial Cleave

Follows `AT27-1`, m3: Frost Giant Jarl, Glacial Cleave. Way: by code, no picture to draw.

- Pass in: AT27-1 clean originals of the named moments.
- Change: By code (overlay). The three Frost-Splinter lines are longer than the 3.00 L Shockwave radius; the card gives 2.30 L. Lay them again by code at 2.30 L, forward and 35 degrees left and right of the buried blade.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Line length over the m1 ring radius 0.77, within a third (MEASURED by code).
- Source: game-plan/ENEMIES-elites.md, #### Glacial Cleave, Frost Giant Jarl.
- Cause and evidence: picture fault. MEASURED on the joined strip: ring outer radius 175 px in m1, splinter lines about 215 px, ratio 1.23 against 0.77.

### `AT118-2`, follows `AT27-2`: Frost Giant Jarl (`EN25-1`), Frost-Wake Drag

Follows `AT27-2`, m3: Frost Giant Jarl, Frost-Wake Drag. Way: draw again, 1 picture to draw.

- Pass in: (1) AT27-2 m1 clean original; (2) EN25-1 cut-out.
- Change: The recovery shows the battleaxe raised high over the right shoulder in both hands, which reads as a new overhead wind-up. Draw R1 as the card has it: axe weight pulls the right shoulder low, head of the axe at or below hip height, rear boot catching the stagger.
- Keep: Camera, floor, banner and Jarl's place as in m1 and m2; no danger mark in the recovery.
- Test: Pass if the axe head sits below the Jarl's belt line (MEASURED by a reviewer marking axe head y and belt y on the picture) and a blind sort of m3 against AT27-1 m1 and AT27-2 m1 does not put it with the wind-ups.
- Source: game-plan/ENEMIES-elites.md, #### Frost-Wake Drag, Frost Giant Jarl (Recovery R1)
- Cause and evidence: picture fault. MEASURED by eye on /tmp clean m3 of AT27-2: axe head above the crown at top right of the body, both hands on the haft overhead; card R1 says shoulder pulled low.

### `AT118-3`, follows `AT27-3`: Blizzard Caller (`EN25-2`), Crystal Hail Fan

Follows `AT27-3`, m1: Blizzard Caller, Crystal Hail Fan. Way: by code, no picture to draw.

- Pass in: (1) EN25-2 cut-out; (2) LA5 floor.
- Change: By code: a mark plate beside the strip; the strip keeps its close view. Plate: LA5 floor, the Blizzard Caller cut-out scaled to its plan length 1.35 L, and the whole Crystal Hail Fan at the card's numbers: five crimson Bolt lines (FX6-1) at 0, 30 and 60 degrees each side of the aim, each 5.20 L long from the casting hand, with a 0.18 L shard disk at 3.00 L on each. Scale 60 px per L on a 1100 by 619 plate (the fan spans 9.0 by 5.2 L, 540 by 312 px). Write the scale on the plate.
- Keep: The strip's three moments as drawn; the plate is added beside them.
- Test: On the plate: ray bearings within 3 degrees of 0, +-30, +-60 and lengths within 5 percent of 312 px (MEASURED by code from the mask); the Caller's length 81 px within 5 percent; no ray cut by the plate edge.
- Source: game-plan/ENEMIES-elites.md, #### Crystal Hail Fan, Blizzard Caller.
- Cause and evidence: picture fault. MEASURED by code (angle histogram of the crimson mask from the hand) on clean m1 take 2: ray bearings -23, -11, -1, 9, 19 degrees.

### `AT118-4`, follows `AT27-5`: Dread Champion (`EN26-1`), Twin-Blade Rush

Follows `AT27-5`, m1,m2: Dread Champion, Twin-Blade Rush. Way: by code, no picture to draw.

- Pass in: AT27-5 clean originals of the named moments.
- Change: By code (overlay). The charge lane is too narrow. Lay the FX6-3 lane again by code at 3.50 by 0.95 L from the crossed boots.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Lane length over width 3.68, within a third (MEASURED by mask).
- Source: game-plan/ENEMIES-elites.md, #### Twin-Blade Rush, Dread Champion.
- Cause and evidence: picture fault. MEASURED by code on clean m1: 897 by 103 px, ratio 8.69 against 3.68.

### `AT118-5`, follows `AT27-6`: Dread Champion (`EN26-1`), X-Cleave Finish

Follows `AT27-6`, m2: Dread Champion, X-Cleave Finish. Way: by code, no picture to draw.

- Pass in: AT27-6 clean originals of the named moments.
- Change: By code (overlay). The magma arcs rise above the rims of both Cones beside the swords, so fire shows where the card says no damage falls. Clip the arc overlay by code to the two Cone outlines; the swords and the body stay.
- Keep: The painted body, floor and every other mark as drawn.
- Test: No fire-coloured pixel outside the two Cone masks except on the sword blades (MEASURED by mask).
- Source: game-plan/ENEMIES-elites.md, #### X-Cleave Finish, Dread Champion.
- Cause and evidence: picture fault. MEASURED by eye on clean m2: flame arcs reach above the cones' upper edges at both sides of the body.

## `AT119`, follows `AT28`: Named elite cards by difference (3 tiles, 0 pictures to draw)

### `AT119-1`, follows `AT28-3`: Huntsman of the Glade (EN32-1), Glamour Spear-Vault

Follows `AT28-3`, m1,m2: Huntsman of the Glade, Glamour Spear-Vault. Way: by code, no picture to draw.

- Pass in: AT28-3 clean originals of the named moments.
- Change: By code (overlay). The lane is too narrow. Lay the FX6-2 lane again by code at 4.20 by 0.60 L from the real boots.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Lane length over width 7.0, within a third (MEASURED by mask).
- Source: game-plan/ENEMIES-elites.md, #### Glamour Spear-Vault, Huntsman of the Glade.
- Cause and evidence: picture fault. MEASURED by code on clean m1: 921 by 52 px, ratio 17.7 against 7.0.

### `AT119-2`, follows `AT28-5`: Huntsman of the Glade (EN32-1), Fae Glamour step, its own three body keys (LR55): P1 the real lead foot planted, turned to the copy; P2 shoulders crossing the ribbons; P3 landed in the copy's footing

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `AT28-5`, m1-m3: AT28-5 step times under the strip. Way: by code, no picture to draw.

- Pass in: AT28-5 joined strip.
- Change: Fault: captions put P2 at 0.07 s and P3 at 0.15 s; the card puts P2 at 0.11 s and P3 at 0.22 s. Write the card's times under the strip by code.
- Keep: pictures.
- Test: E: each caption time equals the card's key time (MEASURED by reading both)
- Source: game-plan/ENEMIES-behaviours.md #### Fae Glamour, LA7 Flanker, Skirmisher and Splitter (Wind-up)
- Cause and evidence: plan gap. MEASURED: joined strip captions against the card of AT28-5.

Change 2 of 2. Follows `AT28-5`, m3: Huntsman of the Glade, Fae Glamour step. Way: by code, no picture to draw.

- Pass in: AT28-5 clean originals of the named moments.
- Change: By code (overlay). The lane runs left from the landed Huntsman but its chevron points right, back at him (known fault kept by the round's README). Lay the lane again by code at 4.20 by 0.60 L with the chevron pointing away from his feet along the spear.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Chevron points away from the body (reviewer ticks); ratio 7.0 within a third (mask).
- Source: game-plan/ENEMIES-behaviours.md, #### Fae Glamour, LA7 Flanker, Skirmisher and Splitter; game-plan/ENEMIES-elites.md, #### Glamour Spear-Vault.
- Cause and evidence: picture fault. STATED: Round 5 README, AT28-5_m3 take 2 fault; seen in the joined strip, chevron at the right end pointing right.

### `AT119-3`, follows `AT28-7`: Armillary Countess (EN32-2), Armillary Ring-Volley

Follows `AT28-7`, m1,m2: Armillary Countess, Armillary Ring-Volley. Way: by code, no picture to draw.

- Pass in: AT28-7 clean originals of the named moments.
- Change: By code (overlay). The four Bolt lines leave the hoop at about 5 to 16 degrees and curve; the card gives straight lines at 18 and 30 degrees each side with a 36 degree arch. Lay the four lines and four bolts again by code from the card's bearings, 5.00 L each.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Each line within 6 degrees of 18 or 30 (MEASURED by code).
- Source: game-plan/ENEMIES-elites.md, #### Armillary Ring-Volley, Armillary Countess.
- Cause and evidence: picture fault. MEASURED on the joined strip and by angle histogram on clean m1 take 2: outer lines at about 11 to 19 degrees, inner at about 5 to 10.

## `AT120`, follows `AT29`: Named elite cards by difference (3 tiles, 1 picture to draw)

### `AT120-1`, follows `AT29-1`: Judicator of the Gate (EN38-1), Cardinal Bastion March

Follows `AT29-1`, m1,m2: Judicator of the Gate, Cardinal Bastion March. Way: by code, no picture to draw.

- Pass in: AT29-1 clean originals of the named moments.
- Change: By code (overlay). The charge lane is too narrow for the shield. Lay the FX6-3 lane again by code at 3.40 by 1.15 L.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Lane length over width 2.96, within a third (MEASURED by mask).
- Source: game-plan/ENEMIES-elites.md, #### Cardinal Bastion March, Judicator of the Gate.
- Cause and evidence: picture fault. MEASURED by code on clean m1: 690 by 93 px, ratio 7.43 against 2.96.

### `AT120-2`, follows `AT29-2`: Judicator of the Gate (EN38-1), Judgment Halberd-Cross

Follows `AT29-2`, m3: Judicator of the Gate, Judgment Halberd-Cross. Way: draw again, 1 picture to draw.

- Pass in: (1) AT29-2 m2 clean original; (2) EN38-1 cut-out.
- Change: The long open stance shows the halberd lifted high in one hand above the helm, which reads as a new wind-up and hides the earned opening. Draw R1: both gauntlets grip the halberd shaft with the twin prongs still wedged in the cracked marble, shield dropped low at the left hip, chest open.
- Keep: Camera, terrace floor and the Judicator's foot place as in m1 and m2; no cross mark in the recovery.
- Test: Pass if the prong tips touch the floor at the Judicator's feet (reviewer ticks yes or no) and the shield's top edge is below the belt (MEASURED by marking both y values).
- Source: game-plan/ENEMIES-elites.md, #### Judgment Halberd-Cross, Judicator of the Gate (Recovery R1, GuardArc off)
- Cause and evidence: picture fault. MEASURED by eye on clean m3 of AT29-2: halberd head above the helm at upper left of the body, prongs not in the floor; card Recovery: prongs wedged in stone, shield low at left hip.

### `AT120-3`, follows `AT29-3`: Chime Caller (EN38-2), Resonant Chime-Staff (LR221)

Follows `AT29-3`, m1,m2: Chime Caller, Resonant Chime-Staff. Way: by code, no picture to draw.

- Pass in: AT29-3 clean originals of the named moments.
- Change: By code (overlay). The open wedge of the Bell-Arc is about 48 degrees; the card gives a 240 degree arc with a 120 degree open entrance. Lay the arc again by code centred on the planted staff, 2.60 L radius, 120 degree wedge toward the same bearing.
- Keep: The painted body, floor and every other mark as drawn.
- Test: Open wedge 120 degrees within a third (MEASURED by code).
- Source: game-plan/ENEMIES-elites.md, #### Resonant Chime-Staff, Chime Caller.
- Cause and evidence: picture fault. MEASURED by angle histogram from the staff foot on clean m1: wedge edges at +23 and -25 degrees.
