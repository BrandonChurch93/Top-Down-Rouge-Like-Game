# Dusk Knight - Round 6 entries: the screens of a run

Made by code for Project Planner at about 8:22 PM MT, Nov 29, 2026, from the Round 6 list. This file sets out the run screens: the Round 5 sheets `UI19` to `UI31` and `UI51` to `UI54`: 15 sheets, 44 tiles, 157 entries, 99 pictures to draw (MEASURED by code from the list).

How to read it:

- The rules of the round, the codes, the words used and the order are in `references/SHEETS-PLAN.md`, section 11. Read that first.
- The same entries as data are in `references/ROUND6-ENTRIES.json`; `python3 research/round6/tools/entry.py <code>` prints the entries of one code, old or new.
- Every entry is a PROPOSAL of Project Planner, written by a helper who looked at the Round 5 picture and the plan. Brandon approved the nine recommendations as a whole on Nov 29, 2026; he chose no entry. MEASURED in an entry is its writer's measurement.
- `Pass in` lists what the picture call is given, in order. `Keep` is what must not change. `Test` is how the new picture is passed or failed. `Source` is the plan line the entry rests on.
- `picked` or `the pick` in an entry means the take that passed the reference chat's check, never a choice of Brandon's.

## `UI56`, follows `UI19`: Run HUD with the lord boss bar (parked `15:00`, phase notches, `Phase 1 of 3`), four device shapes (1 tile, 1 picture to draw)

### `UI56-1`, follows `UI19-3`: Run HUD with the lord boss bar (parked `15:00`, phase notches, `Phase 1 of 3`), four device shapes, upright phone

Follows `UI19-3`: Run HUD, lord fight, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI19-3 clean picture (the one upright frame)
- Change: Centre the Castellan Vane nameplate over the boss bar and move Phase 1 of 3 under the bar, right end on the bar's right end; enlarge Pause to 144x144 px, shift the Gold pill left to 789-1003 and right-align the kill pill under it; READY becomes a gold double frame with a corner star on the slot.
- Keep: Bar, notches, slots, seal, timer, gold and kill values, the whole fight and ring behind.
- Test: Nameplate centre x = 824 within 6 px and phase tag right end x = 1161 within 6 px on a 1179-wide picture, at least 8 px clear of Guarded and of the bar, measured by code on bounding boxes; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 3: HUD on an upright phone (UI18-2), exact zero-collision layout table.
- Cause and evidence: plan gap. MEASURED: round 5 nameplate centre 428 vs bar centre 484 on the 692 px tile; READY cap height 4 px = about 3 pt; Pause 76 audit px = 95 px = 32 pt in the plan table.

## `UI57`, follows `UI20`: Special boss bars, seven states (4 tiles, 25 pictures to draw)

### `UI57-1`, follows `UI20-1`: Special boss bars, seven states, computer

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI20-1`, m2: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m2 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Giant Battering Rammer (EN3-5) in its 6 L ring on Borderland Keep ground (LA1), at 74.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 137 px within 5%, ring inner diameter 6x2 L = 890 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 2 of 6. Follows `UI20-1`, m3: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m3 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Dread Hollow Sentinel (EN64-1) in its 6 L ring on Blackwood Weald ground (LA2), at 74.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 137 px within 5%, ring inner diameter 6x2 L = 890 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 3 of 6. Follows `UI20-1`, m4: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m4 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) running in its 9 L Runner ring on Borderland Keep ground (LA1), gate marks on (LR83), at 64.0 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 118 px within 5%, ring inner diameter 9x2 L = 1152 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 4 of 6. Follows `UI20-1`, m5: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m5 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) untargetable in its 9 L Runner ring, gate marks on, bar shows the paused state (LR63), at 64.0 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 118 px within 5%, ring inner diameter 9x2 L = 1152 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 5 of 6. Follows `UI20-1`, m6: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m6 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) at a gate in its 9 L Runner ring, bar shows Escaping, at 64.0 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 118 px within 5%, ring inner diameter 9x2 L = 1152 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 6 of 6. Follows `UI20-1`, m7: Boss bar variant, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI20-1 m7 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Twin Forge-Wardens (EN26-3), both bodies, in their 6 L ring on Ashen Citadel ground (LA6), at 74.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 137 px within 5%, ring inner diameter 6x2 L = 890 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

### `UI57-2`, follows `UI20-2`: Special boss bars, seven states, iPad

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI20-2`, m2: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m2 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Giant Battering Rammer (EN3-5) in its 6 L ring on Borderland Keep ground (LA1), at 98.5 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 182 px within 5%, ring inner diameter 6x2 L = 1182 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 2 of 6. Follows `UI20-2`, m3: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m3 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Dread Hollow Sentinel (EN64-1) in its 6 L ring on Blackwood Weald ground (LA2), at 98.5 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 182 px within 5%, ring inner diameter 6x2 L = 1182 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 3 of 6. Follows `UI20-2`, m4: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m4 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) running in its 9 L Runner ring on Borderland Keep ground (LA1), gate marks on (LR83), at 78.8 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 146 px within 5%, ring inner diameter 9x2 L = 1418 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 4 of 6. Follows `UI20-2`, m5: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m5 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) untargetable in its 9 L Runner ring, gate marks on, bar shows the paused state (LR63), at 78.8 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 146 px within 5%, ring inner diameter 9x2 L = 1418 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 5 of 6. Follows `UI20-2`, m6: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m6 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) at a gate in its 9 L Runner ring, bar shows Escaping, at 78.8 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 146 px within 5%, ring inner diameter 9x2 L = 1418 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 6 of 6. Follows `UI20-2`, m7: Boss bar variant, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI20-2 m7 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Twin Forge-Wardens (EN26-3), both bodies, in their 6 L ring on Ashen Citadel ground (LA6), at 98.5 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 182 px within 5%, ring inner diameter 6x2 L = 1182 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

### `UI57-3`, follows `UI20-3`: Special boss bars, seven states, upright phone

7 changes, 7 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 7. Follows `UI20-3`, m1: Lord bar, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: UI20-3 m1 clean.
- Change: Centre the Castellan Vane nameplate over the boss bar and move Phase 1 of 3 under the bar, right end on the bar's right end; enlarge Pause to 144x144 px, shift the Gold pill left to 789-1003 and right-align the kill pill under it; READY becomes a gold double frame with a corner star on the slot.
- Keep: Lord ring, Castellan Vane, bar, everything below the HUD.
- Test: Same layout checks as UI19-3 (name centre 824, phase end 1161, within 6 px); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 3: HUD on an upright phone (UI18-2), exact zero-collision layout table.
- Cause and evidence: plan gap. STATED: UI20 m1 edits UI19's lord ring (references/drafts/round-5/README.md UI20-3 by code); follow-on of UI19-3.

Change 2 of 7. Follows `UI20-3`, m2: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m2 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Giant Battering Rammer (EN3-5) in its 6 L ring on Borderland Keep ground (LA1), at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 6x2 L = 1157 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 3 of 7. Follows `UI20-3`, m3: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m3 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Dread Hollow Sentinel (EN64-1) in its 6 L ring on Blackwood Weald ground (LA2), at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 6x2 L = 1157 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 4 of 7. Follows `UI20-3`, m4: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m4 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) running in its 9 L Runner ring on Borderland Keep ground (LA1), gate marks on (LR83), at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 9x2 L = 1735 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 5 of 7. Follows `UI20-3`, m5: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m5 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) untargetable in its 9 L Runner ring, gate marks on, bar shows the paused state (LR63), at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 9x2 L = 1735 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 6 of 7. Follows `UI20-3`, m6: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m6 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) at a gate in its 9 L Runner ring, bar shows Escaping, at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 9x2 L = 1735 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars. UI20-3 m6 frame 0.407 (794x1981).

Change 7 of 7. Follows `UI20-3`, m7: Boss bar variant, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI20-3 m7 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Twin Forge-Wardens (EN26-3), both bodies, in their 6 L ring on Ashen Citadel ground (LA6), at 96.4 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay. Upright HUD follows the UI19-3 layout.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 178 px within 5%, ring inner diameter 6x2 L = 1157 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

### `UI57-4`, follows `UI20-4`: Special boss bars, seven states, sideways phone

6 changes, 6 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 6. Follows `UI20-4`, m2: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m2 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Giant Battering Rammer (EN3-5) in its 6 L ring on Borderland Keep ground (LA1), at 79.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 147 px within 5%, ring inner diameter 6x2 L = 950 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 2 of 6. Follows `UI20-4`, m3: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m3 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Dread Hollow Sentinel (EN64-1) in its 6 L ring on Blackwood Weald ground (LA2), at 79.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 147 px within 5%, ring inner diameter 6x2 L = 950 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 3 of 6. Follows `UI20-4`, m4: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m4 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) running in its 9 L Runner ring on Borderland Keep ground (LA1), gate marks on (LR83), at 77.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 143 px within 5%, ring inner diameter 9x2 L = 1390 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 4 of 6. Follows `UI20-4`, m5: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m5 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) untargetable in its 9 L Runner ring, gate marks on, bar shows the paused state (LR63), at 77.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 143 px within 5%, ring inner diameter 9x2 L = 1390 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 5 of 6. Follows `UI20-4`, m6: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m6 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Fox Plunder-Rider (EN5-3) at a gate in its 9 L Runner ring, bar shows Escaping, at 77.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 143 px within 5%, ring inner diameter 9x2 L = 1390 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

Change 6 of 6. Follows `UI20-4`, m7: Boss bar variant, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI20-4 m7 clean, boss bar crop only (bar, name, caption); (2) boss body cut-out by its code.
- Change: Paint behind the bar Twin Forge-Wardens (EN26-3), both bodies, in their 6 L ring on Ashen Citadel ground (LA6), at 79.2 px/L, replacing the Castellan Vane lord ring. Regulars cleared inside the ring, gems and coins stay.
- Keep: The boss bar, its name, notches, divider and captions exactly as drawn.
- Test: Boss body length 1.85 L = 147 px within 5%, ring inner diameter 6x2 L = 950 px within 5% where the ring is in view, measured by code on the returned picture; no Castellan Vane figure present (checked by eye against UI19); Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 18 (New): Boss bar variants and Live lord overlays (UI51), Round 6 correction bullet.
- Cause and evidence: picture fault. MEASURED in round 5 review: moments 2 to 7 show the lord ring behind other bosses' bars.

## `UI58`, follows `UI21`: Level-up cards (`LR9`) (4 tiles, 20 pictures to draw)

### `UI58-1`, follows `UI21-1`: Level-up cards (`LR9`), computer

5 changes, 5 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI21-1`, m1: Level-up cards, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-1 m1 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 2 of 5. Follows `UI21-1`, m2: Level-up cards, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-1 m2 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 3 of 5. Follows `UI21-1`, m3: Level-up cards, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-1 m3 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 4 of 5. Follows `UI21-1`, m4: Level-up cards, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-1 m4 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 5 of 5. Follows `UI21-1`, m5: Level-up cards, computer. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-1 m5 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

### `UI58-2`, follows `UI21-2`: Level-up cards (`LR9`), iPad

5 changes, 5 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI21-2`, m1: Level-up cards, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-2 m1 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 2 of 5. Follows `UI21-2`, m2: Level-up cards, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-2 m2 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 3 of 5. Follows `UI21-2`, m3: Level-up cards, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-2 m3 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 4 of 5. Follows `UI21-2`, m4: Level-up cards, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-2 m4 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 5 of 5. Follows `UI21-2`, m5: Level-up cards, iPad. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-2 m5 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

### `UI58-3`, follows `UI21-3`: Level-up cards (`LR9`), upright phone

5 changes, 5 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI21-3`, m1: Level-up cards, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-3 m1 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment. Three stacked cards (LR9).
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 2 of 5. Follows `UI21-3`, m2: Level-up cards, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-3 m2 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment. Three stacked cards (LR9).
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 3 of 5. Follows `UI21-3`, m3: Level-up cards, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-3 m3 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment. Three stacked cards (LR9).
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 4 of 5. Follows `UI21-3`, m4: Level-up cards, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-3 m4 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment. Three stacked cards (LR9).
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 5 of 5. Follows `UI21-3`, m5: Level-up cards, upright phone. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-3 m5 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment. Three stacked cards (LR9).
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

### `UI58-4`, follows `UI21-4`: Level-up cards (`LR9`), sideways phone

5 changes, 5 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI21-4`, m1: Level-up cards, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-4 m1 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 2 of 5. Follows `UI21-4`, m2: Level-up cards, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-4 m2 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 3 of 5. Follows `UI21-4`, m3: Level-up cards, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-4 m3 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 4 of 5. Follows `UI21-4`, m4: Level-up cards, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-4 m4 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

Change 5 of 5. Follows `UI21-4`, m5: Level-up cards, sideways phone. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI21-3 m3 clean, one card crop (the card design to copy); (2) UI21-4 m5 clean, build strip crop.
- Change: Redraw every card with the card face of UI21-3 moment 3 (picture tile on the left, dark ink item name on parchment), and keep this shape's arrangement of the three cards as LR9 and Screen 4 give it; one build strip (6+6, two rows) in every moment.
- Keep: Words per game-plan/GAME-PLAN-text.md, card count and order of the moment, the dimmed fight behind.
- Test: Item name fill against card ground at least 4.5:1 (WCAG 1.4.3), measured by code on mean colours of name strokes vs ground; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 4: Level-up cards (UI3-1), Round 6 correction for UI21.
- Cause and evidence: picture fault. MEASURED in round 5 review: UI21-1 m1 gold name fill vs parchment 1.05:1 (outline 4.9:1); only m3 uses the horizontal card.

## `UI59`, follows `UI24`: Evolution, four moments (4 tiles, 16 pictures to draw)

### `UI59-1`, follows `UI24-1`: Evolution, four moments, computer

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI24-1`, m1: Evolution, computer. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI24-1 m1 clean; (2) UI22-1 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 2 of 4. Follows `UI24-1`, m2: Evolution, computer. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI24-1 m2 clean; (2) UI22-1 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 3 of 4. Follows `UI24-1`, m3: Evolution, computer. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI24-1 m3 clean; (2) UI22-1 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 4 of 4. Follows `UI24-1`, m4: Evolution, computer. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI24-1 m4 clean; (2) UI22-1 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.778 (1920x1080) within 0.005, measured by code on the returned picture.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

### `UI59-2`, follows `UI24-2`: Evolution, four moments, iPad

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI24-2`, m1: Evolution, iPad. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI24-2 m1 clean; (2) UI22-2 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 2 of 4. Follows `UI24-2`, m2: Evolution, iPad. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI24-2 m2 clean; (2) UI22-2 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 3 of 4. Follows `UI24-2`, m3: Evolution, iPad. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI24-2 m3 clean; (2) UI22-2 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 4 of 4. Follows `UI24-2`, m4: Evolution, iPad. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI24-2 m4 clean; (2) UI22-2 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 1.333 (2048x1536) within 0.005, measured by code on the returned picture; every button and the Pause box at least 96x96 px by bounding box, measured by code; every word at least 22 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

### `UI59-3`, follows `UI24-3`: Evolution, four moments, upright phone

5 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI24-3`, m1: Evolution, upright phone, crop. Way: by code, no picture to draw. Device: upright phone.

- Pass in: UI24-3 m1 clean.
- Change: Crop. Cut the picture by code to y 0 to 1722 of 1981 (794 by 1722, 0.461): only the bottom 259 px are cut, which hold field and crowd. The top is not cut: the HUD (experience bar, level, health, timer, gold, Pause, kill count) lies in the top 150 px. Done before the edit below.
- Keep: Rows 0 to 1722, pixel for pixel: the whole HUD, the Skip mark, the banner, both cards and the joystick ring.
- Test: By code: width over height 0.461 within 0.005, and rows 0 to 1722 unchanged pixel for pixel. A reviewer ticks that the HUD is whole.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: shape or size. MEASURED by a second checker and by Project Planner on the full-size clean original, Nov 29, 2026: the frame is 794 by 1981 (0.401); the HUD (experience bar, level, health, timer, gold, Pause, kill count) lies in the top 150 px, so the even crop of the Round 5 README (y 130 to 1852) would cut it; the bottom 259 px hold field and crowd only. A first wording that cropped evenly is withdrawn.

Change 2 of 5. Follows `UI24-3`, m1: Evolution, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI24-3 m1 clean (after the crop); (2) UI22-3 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 3 of 5. Follows `UI24-3`, m2: Evolution, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI24-3 m2 clean; (2) UI22-3 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 4 of 5. Follows `UI24-3`, m3: Evolution, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI24-3 m3 clean; (2) UI22-3 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 5 of 5. Follows `UI24-3`, m4: Evolution, upright phone. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI24-3 m4 clean; (2) UI22-3 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 0.461 (1179x2556) within 0.005, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

### `UI59-4`, follows `UI24-4`: Evolution, four moments, sideways phone

4 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 4. Follows `UI24-4`, m1: Evolution, sideways phone. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI24-4 m1 clean; (2) UI22-4 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 2 of 4. Follows `UI24-4`, m2: Evolution, sideways phone. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI24-4 m2 clean; (2) UI22-4 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 3 of 4. Follows `UI24-4`, m3: Evolution, sideways phone. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI24-4 m3 clean; (2) UI22-4 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

Change 4 of 4. Follows `UI24-4`, m4: Evolution, sideways phone. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI24-4 m4 clean; (2) UI22-4 m1 clean, Skip button crop.
- Change: Write Sunderlance in this moment's caption line; replace the Skip mark with UI22's plated Skip button (dark iron, gold rim, fast-forward icon and the word Skip, bottom left).
- Keep: Spark, weapon art, panel and the fight behind.
- Test: The word Sunderlance is present (read by eye, yes or no) and the Skip button matches UI22's on the same shape within 10% of width; Frame width/height = 2.168 (2556x1179), passing between 2.146 and 2.193, measured by code on the returned picture; every button and the Pause box at least 144x144 px by bounding box, measured by code; every word at least 33 px type height (11 pt), measured by code on the cap height scaled to type size.
- Source: game-plan/SCREENS-run.md, ## Screen 9: Evolution as four moments (UI14-1), Round 6 correction for UI24.
- Cause and evidence: picture fault. MEASURED in round 5 review: Sunderlance not named in every moment; Skip drawn three ways across UI22 and UI24.

## `UI60`, follows `UI25`: Fusion, four moments (1 tile, 0 pictures to draw)

### `UI60-1`, follows `UI25-3`: Fusion, four moments, upright phone

Follows `UI25-3`, m1: Fusion, upright phone, crop. Way: by code, no picture to draw. Device: upright phone.

- Pass in: UI25-3 m1 clean.
- Change: Crop. Cut the picture by code to y 0 to 1722 of 1981 (794 by 1722, 0.461): only the bottom 259 px are cut, which hold field and crowd. The top is not cut: the HUD (experience bar, level, health, timer, gold, Pause, kill count) lies in the top 150 px.
- Keep: Rows 0 to 1722, pixel for pixel: the whole HUD, the Skip mark, the banner, both cards and the joystick ring.
- Test: By code: width over height 0.461 within 0.005, and rows 0 to 1722 unchanged pixel for pixel. A reviewer ticks that the HUD is whole.
- Source: game-plan/SCREENS-run.md, ## Screen 10: Fusion as four moments (UI14-2)
- Cause and evidence: shape or size. MEASURED by a second checker and by Project Planner on the full-size clean original, Nov 29, 2026: the frame is 794 by 1981 (0.401); the HUD (experience bar, level, health, timer, gold, Pause, kill count) lies in the top 150 px, so the even crop of the Round 5 README (y 130 to 1852) would cut it; the bottom 259 px hold field and crowd only. A first wording that cropped evenly is withdrawn.

## `UI61`, follows `UI26`: Pause with Resume, Settings, Restart and Leave (4 tiles, 4 pictures to draw)

### `UI61-1`, follows `UI26-1`: Pause with Resume, Settings, Restart and Leave, computer

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI26-1`, m1: Pause / Stats selected. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI26-1 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show STATS selected with its detached controller outline and fill the fourteen rows from the Screen 12 widget fixture. Keep the header blank for uncaptured Hits taken; label this as an illustrative widget fixture outside the art, not as a run trace.
- Keep: Same Pause shell and frozen field, hierarchy, active-tab position, time/gold/kills header, and four existing actions; no change to Leave or End confirmation.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Check 14 named rows and values from the fixture in the plan, all four actions usable; compare action and header anchors before/after tab switching. Toggle controller focus and check the highlight is on STATS (not RESUME), ≥2 logical px with a visible dark gap and ≥3:1 contrast on the same pixels with focus off.
- Source: game-plan/SCREENS-run.md Screen 12 (Round 6 proof); game-plan/GAME-PLAN-text.md section 8 `run.pause.stat_*`; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: plan gap. MEASURED: Round 5 UI26 m1 exposes only inactive STATS beside the selected BUILD tab. STATED: game-plan/GAME-PLAN-systems.md section 11 requires the omitted tab; old catalog did not define its rows.

Change 2 of 2. Follows `UI26-1`, m1: Pause / Build selected focus. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI26-1 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Put the default controller focus on BUILD, not RESUME; use the same detached focus outline as UI31. If the old outline is baked in, replace only its action facing with the clean kit facing.
- Keep: Same rows and header; Resume remains gold as a recommended action, not as a focus signal. Keep all four actions and the untouched battle frame.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Toggle focus off/on: verify exactly one extra detached ring; it tracks BUILD on open, tracks STATS when selected, and leaves RESUME's idle gold face pixel-identical. Show ≥2 logical px ring, at least one clear logical pixel of gap, and ≥3:1 against the idle pixels on at least one unit at each edge, grayscale.
- Source: game-plan/SCREENS-run.md Screen 12 (Controller proof); game-plan/GAME-PLAN-settings.md section 4 Focus order.
- Cause and evidence: picture fault. STATED: Round 5 README/UI31 gap #12 records Resume outlined in UI26, against active tab first in game-plan/GAME-PLAN-settings.md section 4.

### `UI61-2`, follows `UI26-2`: Pause with Resume, Settings, Restart and Leave, iPad

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI26-2`, m1: Pause / Stats selected. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI26-2 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show STATS selected with its detached controller outline and fill the fourteen rows from the Screen 12 widget fixture. Keep the header blank for uncaptured Hits taken; label this as an illustrative widget fixture outside the art, not as a run trace.
- Keep: Same Pause shell and frozen field, hierarchy, active-tab position, time/gold/kills header, and four existing actions; no change to Leave or End confirmation.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Check 14 named rows and values from the fixture in the plan, all four actions usable; compare action and header anchors before/after tab switching. Toggle controller focus and check the highlight is on STATS (not RESUME), ≥2 logical px with a visible dark gap and ≥3:1 contrast on the same pixels with focus off.
- Source: game-plan/SCREENS-run.md Screen 12 (Round 6 proof); game-plan/GAME-PLAN-text.md section 8 `run.pause.stat_*`; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: plan gap. MEASURED: Round 5 UI26 m1 exposes only inactive STATS beside the selected BUILD tab. STATED: game-plan/GAME-PLAN-systems.md section 11 requires the omitted tab; old catalog did not define its rows.

Change 2 of 2. Follows `UI26-2`, m1: Pause / Build selected focus. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI26-2 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Put the default controller focus on BUILD, not RESUME; use the same detached focus outline as UI31. If the old outline is baked in, replace only its action facing with the clean kit facing.
- Keep: Same rows and header; Resume remains gold as a recommended action, not as a focus signal. Keep all four actions and the untouched battle frame.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Toggle focus off/on: verify exactly one extra detached ring; it tracks BUILD on open, tracks STATS when selected, and leaves RESUME's idle gold face pixel-identical. Show ≥2 logical px ring, at least one clear logical pixel of gap, and ≥3:1 against the idle pixels on at least one unit at each edge, grayscale.
- Source: game-plan/SCREENS-run.md Screen 12 (Controller proof); game-plan/GAME-PLAN-settings.md section 4 Focus order.
- Cause and evidence: picture fault. STATED: Round 5 README/UI31 gap #12 records Resume outlined in UI26, against active tab first in game-plan/GAME-PLAN-settings.md section 4.

### `UI61-3`, follows `UI26-3`: Pause with Resume, Settings, Restart and Leave, upright phone

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI26-3`, m1: Pause / Stats selected. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI26-3 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show STATS selected with its detached controller outline and fill the fourteen rows from the Screen 12 widget fixture. Keep the header blank for uncaptured Hits taken; label this as an illustrative widget fixture outside the art, not as a run trace. Scroll the rows above the sticky two-row action footer.
- Keep: Same Pause shell and frozen field, hierarchy, active-tab position, time/gold/kills header, and four existing actions; no change to Leave or End confirmation.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Check 14 named rows and values from the fixture in the plan, all four actions usable; compare action and header anchors before/after tab switching. Toggle controller focus and check the highlight is on STATS (not RESUME), ≥2 logical px with a visible dark gap and ≥3:1 contrast on the same pixels with focus off.
- Source: game-plan/SCREENS-run.md Screen 12 (Round 6 proof); game-plan/GAME-PLAN-text.md section 8 `run.pause.stat_*`; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: plan gap. MEASURED: Round 5 UI26 m1 exposes only inactive STATS beside the selected BUILD tab. STATED: game-plan/GAME-PLAN-systems.md section 11 requires the omitted tab; old catalog did not define its rows.

Change 2 of 2. Follows `UI26-3`, m1: Pause / Build selected focus. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI26-3 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Put the default controller focus on BUILD, not RESUME; use the same detached focus outline as UI31. If the old outline is baked in, replace only its action facing with the clean kit facing.
- Keep: Same rows and header; Resume remains gold as a recommended action, not as a focus signal. Keep all four actions and the untouched battle frame.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Toggle focus off/on: verify exactly one extra detached ring; it tracks BUILD on open, tracks STATS when selected, and leaves RESUME's idle gold face pixel-identical. Show ≥2 logical px ring, at least one clear logical pixel of gap, and ≥3:1 against the idle pixels on at least one unit at each edge, grayscale.
- Source: game-plan/SCREENS-run.md Screen 12 (Controller proof); game-plan/GAME-PLAN-settings.md section 4 Focus order.
- Cause and evidence: picture fault. STATED: Round 5 README/UI31 gap #12 records Resume outlined in UI26, against active tab first in game-plan/GAME-PLAN-settings.md section 4.

### `UI61-4`, follows `UI26-4`: Pause with Resume, Settings, Restart and Leave, sideways phone

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI26-4`, m1: Pause / Stats selected. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI26-4 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show STATS selected with its detached controller outline and fill the fourteen rows from the Screen 12 widget fixture. Keep the header blank for uncaptured Hits taken; label this as an illustrative widget fixture outside the art, not as a run trace.
- Keep: Same Pause shell and frozen field, hierarchy, active-tab position, time/gold/kills header, and four existing actions; no change to Leave or End confirmation.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Check 14 named rows and values from the fixture in the plan, all four actions usable; compare action and header anchors before/after tab switching. Toggle controller focus and check the highlight is on STATS (not RESUME), ≥2 logical px with a visible dark gap and ≥3:1 contrast on the same pixels with focus off.
- Source: game-plan/SCREENS-run.md Screen 12 (Round 6 proof); game-plan/GAME-PLAN-text.md section 8 `run.pause.stat_*`; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: plan gap. MEASURED: Round 5 UI26 m1 exposes only inactive STATS beside the selected BUILD tab. STATED: game-plan/GAME-PLAN-systems.md section 11 requires the omitted tab; old catalog did not define its rows.

Change 2 of 2. Follows `UI26-4`, m1: Pause / Build selected focus. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI26-4 m1 clean Pause panel and tab/action facings; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Put the default controller focus on BUILD, not RESUME; use the same detached focus outline as UI31. If the old outline is baked in, replace only its action facing with the clean kit facing.
- Keep: Same rows and header; Resume remains gold as a recommended action, not as a focus signal. Keep all four actions and the untouched battle frame.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Toggle focus off/on: verify exactly one extra detached ring; it tracks BUILD on open, tracks STATS when selected, and leaves RESUME's idle gold face pixel-identical. Show ≥2 logical px ring, at least one clear logical pixel of gap, and ≥3:1 against the idle pixels on at least one unit at each edge, grayscale.
- Source: game-plan/SCREENS-run.md Screen 12 (Controller proof); game-plan/GAME-PLAN-settings.md section 4 Focus order.
- Cause and evidence: picture fault. STATED: Round 5 README/UI31 gap #12 records Resume outlined in UI26, against active tab first in game-plan/GAME-PLAN-settings.md section 4.

## `UI62`, follows `UI27`: Victory (1 tile, 1 picture to draw)

### `UI62-1`, follows `UI27-3`: Victory, upright phone

Follows `UI27-3`: Victory, upright phone: the four action rows at the touch floor. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI27-3 clean original, the take shown on the Round 5 tile (852 by 1846): the look and every word and number; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Draw the Victory screen again in the same frame (0.461), set out so that each of the four action rows, NEXT LEVEL, UPGRADES, RETRY and MAIN MENU, is drawn at least 144 px tall on the 1179 px wide picture, with clear space between them. The open field between `Already in your purse` and `Damage by weapon` gives up the height; if that is not enough, the damage rows sit in a results section that scrolls. No separate damage page is made. Drawn again, not laid by code: the rows cannot grow unless the layout is set out again, and no separate pictures of the buttons exist to lay by code; the Round 5 picture is passed in for its look and its words.
- Keep: The settled art; the heading, the three counters, the four gold rows and `Total gold 1,250` with `Already in your purse`; the six damage rows in their order with their numbers; NEXT LEVEL as the gold primary button above the other three, in the order NEXT LEVEL, UPGRADES, RETRY, MAIN MENU; sample A.
- Test: By code: width over height 0.461 within 0.005. A reviewer marks the drawn frame of each of the four buttons: each is at least 144 px tall and 144 px wide on the 1179 px wide picture, and no two frames touch. The smallest text has a cap height of at least 23 px there (`research/round6/tools/cap_height.py`). A reviewer reads every word and number against the Round 5 picture: none differs, 825 + 75 + 150 + 200 = 1,250, and no count of unopened chests is added.
- Source: game-plan/SCREENS-run.md Screen 13 and Redraw brief F; game-plan/GAME-PLAN-exact-rules.md F4/D9; LR125 (the screen floors)
- Cause and evidence: picture fault. MEASURED by Project Planner, Nov 29, 2026, with a pixel ruler on the clean original of the take shown (852 by 1846, ratio 0.4615): the frame of NEXT LEVEL is about 92 px tall (127 px, 42 pt, on a 1179 px wide picture) and those of UPGRADES, RETRY and MAIN MENU about 70 px each (97 px, 32 pt), at a pitch of about 87 px (120 px, 40 pt); all four are under the 144 px floor. The entry's writer measured the secondary faces at about 32 to 35 pt on the stamped tile. A first wording laid the rows again by code from separate pictures of the buttons; the Round 5 folder holds none, only two clean takes of the whole screen, so that wording is withdrawn.

## `UI63`, follows `UI28`: Defeat (4 tiles, 1 picture to draw)

### `UI63-1`, follows `UI28-1`: Defeat, computer

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI28-1`, m2 label: Defeat / inside a boss ring: the fixture label. Way: by code, no picture to draw. Device: computer.

- Pass in: UI28-1 moment 2 as Round 5 drew it (the clean original)
- Change: Label. Moment 2 stands as Round 5 drew it: a dash for every value no checked sample holds, the boss the plan names for Borderland Keep level 1 at 5:00, a part-filled bar with no percentage and no buy hint. By code, print `Layout fixture: values not modelled` under the tile. Nothing in the picture changes.
- Keep: The picture, pixel for pixel.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`; the moment is the Round 5 clean original, unchanged (same file hash).
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 14.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI28 moment 2: drawn with a dash for every value the plan does not sample and a part-filled bar with no percentage. `game-plan/BALANCE.md` section 10 holds no checked sample of a defeat inside a boss ring (gap 9 of `research/round6/GAPS.md`).

Change 2 of 2. Follows `UI28-1`, m3: Defeat / Castellan Vane ring snapshot. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI28-1 m3 clean panel, inner rail and LR75 field crop; (2) UI11-4 chosen background crop for LR75 comparison.
- Change: Overlay the health rail with the exact sample D snapshot: 62% red fill and both phase notches from one normalized rail, on all four shapes. This is a displayed readout, not a world ring overlay.
- Keep: LR75 art, Phase 2 of 3, three result actions, and the checked gold/score amounts unchanged. No ring bonus; do not reuse this bar for the Giant Boar Raider.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Measure offsets from the inner rail's left edge divided by its width, with ±1 raster px rounding: red ends at 0.62, two notches at 1/3 and 2/3. Check 15:55 / 7,021 / level 36 and 743 kept / 248 lost / 75 survival / 10 base / 828 banked.
- Source: game-plan/SCREENS-run.md Screen 14 (Round 6 UI28 proof); game-plan/BALANCE.md section 10 sample D seed 20072; LR68/LR75.
- Cause and evidence: picture fault. MEASURED: five-row median within the old rail gives about 60% in UI28-1 m3, varying across the four layouts.

### `UI63-2`, follows `UI28-2`: Defeat, iPad

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI28-2`, m2 label: Defeat / inside a boss ring: the fixture label. Way: by code, no picture to draw. Device: iPad.

- Pass in: UI28-2 moment 2 as Round 5 drew it (the clean original)
- Change: Label. Moment 2 stands as Round 5 drew it: a dash for every value no checked sample holds, the boss the plan names for Borderland Keep level 1 at 5:00, a part-filled bar with no percentage and no buy hint. By code, print `Layout fixture: values not modelled` under the tile. Nothing in the picture changes.
- Keep: The picture, pixel for pixel.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`; the moment is the Round 5 clean original, unchanged (same file hash).
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 14.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI28 moment 2: drawn with a dash for every value the plan does not sample and a part-filled bar with no percentage. `game-plan/BALANCE.md` section 10 holds no checked sample of a defeat inside a boss ring (gap 9 of `research/round6/GAPS.md`).

Change 2 of 2. Follows `UI28-2`, m3: Defeat / Castellan Vane ring snapshot. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI28-2 m3 clean panel, inner rail and LR75 field crop; (2) UI11-4 chosen background crop for LR75 comparison.
- Change: Overlay the health rail with the exact sample D snapshot: 62% red fill and both phase notches from one normalized rail, on all four shapes. This is a displayed readout, not a world ring overlay.
- Keep: LR75 art, Phase 2 of 3, three result actions, and the checked gold/score amounts unchanged. No ring bonus; do not reuse this bar for the Giant Boar Raider.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Measure offsets from the inner rail's left edge divided by its width, with ±1 raster px rounding: red ends at 0.62, two notches at 1/3 and 2/3. Check 15:55 / 7,021 / level 36 and 743 kept / 248 lost / 75 survival / 10 base / 828 banked.
- Source: game-plan/SCREENS-run.md Screen 14 (Round 6 UI28 proof); game-plan/BALANCE.md section 10 sample D seed 20072; LR68/LR75.
- Cause and evidence: picture fault. MEASURED: five-row median within the old rail gives about 67% in UI28-2 m3, varying across the four layouts.

### `UI63-3`, follows `UI28-3`: Defeat, upright phone

3 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 3. Follows `UI28-3`, m1: Defeat / standard upright. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI28-3 m1 clean results-panel crop only; (2) UI11-4 LR75 selected fallen rider and field, art crop only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Rebuild standard Defeat at the exact upright aspect from a phone-size plate, not a squeeze of the narrow image. Give the gold kept/lost lines and the MIGHT buy hint their own space, with touch-safe rows.
- Keep: Keep the LR75 fallen rider and field, primary RETRY and secondary UPGRADES and MAIN MENU; no fight ring. Show only verified sample B values.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare the LR75 art crop to the approved art, with no new ring or recolouring. Check 06:39, 2,014 kills, run level 19, 401 kept, 134 lost, 50 survival, 10 base, total 461, and `Your gold can buy MIGHT.`; measure at least 48 pt per action.
- Source: game-plan/SCREENS-run.md Screen 14 and Redraw brief F; game-plan/GAME-PLAN-text.md section 8 and menu.upgrades.up_damage; game-plan/BALANCE.md section 10 sample B; LR75.
- Cause and evidence: shape or size. MEASURED: the clean t2 frame is 794×1981 (0.4008); width-preserving crop removes 259 rows and cannot preserve top HUD and lower actions.

Change 2 of 3. Follows `UI28-3`, m2 label: Defeat / inside a boss ring: the fixture label. Way: by code, no picture to draw. Device: upright phone.

- Pass in: UI28-3 moment 2 as Round 5 drew it (the clean original)
- Change: Label. Moment 2 stands as Round 5 drew it: a dash for every value no checked sample holds, the boss the plan names for Borderland Keep level 1 at 5:00, a part-filled bar with no percentage and no buy hint. By code, print `Layout fixture: values not modelled` under the tile. Nothing in the picture changes.
- Keep: The picture, pixel for pixel.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`; the moment is the Round 5 clean original, unchanged (same file hash).
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 14.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI28 moment 2: drawn with a dash for every value the plan does not sample and a part-filled bar with no percentage. `game-plan/BALANCE.md` section 10 holds no checked sample of a defeat inside a boss ring (gap 9 of `research/round6/GAPS.md`).

Change 3 of 3. Follows `UI28-3`, m3: Defeat / Castellan Vane ring snapshot. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI28-3 m3 clean panel, inner rail and LR75 field crop; (2) UI11-4 chosen background crop for LR75 comparison.
- Change: Overlay the health rail with the exact sample D snapshot: 62% red fill and both phase notches from one normalized rail, on all four shapes. This is a displayed readout, not a world ring overlay.
- Keep: LR75 art, Phase 2 of 3, three result actions, and the checked gold/score amounts unchanged. No ring bonus; do not reuse this bar for the Giant Boar Raider.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Measure offsets from the inner rail's left edge divided by its width, with ±1 raster px rounding: red ends at 0.62, two notches at 1/3 and 2/3. Check 15:55 / 7,021 / level 36 and 743 kept / 248 lost / 75 survival / 10 base / 828 banked.
- Source: game-plan/SCREENS-run.md Screen 14 (Round 6 UI28 proof); game-plan/BALANCE.md section 10 sample D seed 20072; LR68/LR75.
- Cause and evidence: picture fault. MEASURED: five-row median within the old rail gives about 65% in UI28-3 m3, varying across the four layouts.

### `UI63-4`, follows `UI28-4`: Defeat, sideways phone

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI28-4`, m2 label: Defeat / inside a boss ring: the fixture label. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: UI28-4 moment 2 as Round 5 drew it (the clean original)
- Change: Label. Moment 2 stands as Round 5 drew it: a dash for every value no checked sample holds, the boss the plan names for Borderland Keep level 1 at 5:00, a part-filled bar with no percentage and no buy hint. By code, print `Layout fixture: values not modelled` under the tile. Nothing in the picture changes.
- Keep: The picture, pixel for pixel.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`; the moment is the Round 5 clean original, unchanged (same file hash).
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 14.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI28 moment 2: drawn with a dash for every value the plan does not sample and a part-filled bar with no percentage. `game-plan/BALANCE.md` section 10 holds no checked sample of a defeat inside a boss ring (gap 9 of `research/round6/GAPS.md`).

Change 2 of 2. Follows `UI28-4`, m3: Defeat / Castellan Vane ring snapshot. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI28-4 m3 clean panel, inner rail and LR75 field crop; (2) UI11-4 chosen background crop for LR75 comparison.
- Change: Overlay the health rail with the exact sample D snapshot: 62% red fill and both phase notches from one normalized rail, on all four shapes. This is a displayed readout, not a world ring overlay.
- Keep: LR75 art, Phase 2 of 3, three result actions, and the checked gold/score amounts unchanged. No ring bonus; do not reuse this bar for the Giant Boar Raider.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Measure offsets from the inner rail's left edge divided by its width, with ±1 raster px rounding: red ends at 0.62, two notches at 1/3 and 2/3. Check 15:55 / 7,021 / level 36 and 743 kept / 248 lost / 75 survival / 10 base / 828 banked.
- Source: game-plan/SCREENS-run.md Screen 14 (Round 6 UI28 proof); game-plan/BALANCE.md section 10 sample D seed 20072; LR68/LR75.
- Cause and evidence: picture fault. MEASURED: five-row median within the old rail gives about 63% in UI28-4 m3, varying across the four layouts.

## `UI64`, follows `UI29`: Run overlays, part one (1 tile, 1 picture to draw)

### `UI64-1`, follows `UI29-3`: Run overlays, part one, upright phone

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI29-3`, m2: Found-weapon banner / portrait. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI29-3 m2 clean HUD and Found ribbon crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Wrap the exact Found sentence after the colon into one two-line neutral banner, with Pyre Nova on its second line. Put the banner below slots and above the steering field, not on a button.
- Keep: The original 6+6 HUD and rider, unclaimed Pyre Nova and field art; the Greatsword rank-1 working starter; no seal or threat red on the ribbon.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Measure 12 pt/36 px or larger; bound it in upright audit y=286 to 372 (941 px audit width); compare mask to slots, Pause, rider, ground mark and lower 40% steering zone, requiring zero overlaps. Verify banner stays 4.0 s without capturing input and Pyre Nova not yet equipped.
- Source: game-plan/SCREENS-run.md Screen 16; game-plan/GAME-PLAN-text.md run.found.banner; exact rules E1/E2 and LR23.
- Cause and evidence: picture fault. MEASURED: UI29-3 m2 is already 0.461; old Found line is one cramped line with about six source-pixel ink height.

Change 2 of 2. Follows `UI29-3`, m3: Boss warning / Giant Boar Raider portrait. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI29-3 m3 clean warning panel, danger shapes and edge arrow crops; (2) UI18-2 clean portrait HUD region; (3) UI29-3 m2 clean Borderland Keep ground crop.
- Change: Rebuild the Giant Boar Raider warning on a correct portrait plate. Keep the ring tracking the rider during the warning, a single edge arrow pointing to the entry, and the loose gems/coins on the ground; do not copy late-run HUD as 05:00 telemetry.
- Keep: GIANT title, warning hierarchy, rider, held level/weapon/relic HUD positions and loot retention; no second top wax seal. Unverified counters are reference-only, not player output.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. For a ring use that fight's camera fit from references/SHEETS-PLAN.md section 10 / BALANCE-feel, not the wave zoom. Capture a 3.0 s warning to ring lock: at start and lock compare coin/gem IDs and positions, no kill increment from field clear, no intersection of banner and rider/arrow/Pause/drop masks. The actual 05:00 header must come from a captured run before sign-off, not from 07:42.
- Source: game-plan/SCREENS-run.md Screen 17 and Redraw brief G; exact rules F and LR29/LR33/LR62/LR83.
- Cause and evidence: shape or size. MEASURED: UI29-3 m3 clean t2 is 794×1981 (0.4008) with the top HUD and lower rider/tells in the frame; a 259-row loss is not approved.

## `UI65`, follows `UI30`: Run overlays, part two (4 tiles, 8 pictures to draw)

### `UI65-1`, follows `UI30-1`: Run overlays, part two, computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI30-1`, m1: Revive prompt / frozen field. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI30-1 m1 clean modal crop; (2) UI30-1 m1 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, fallen rider, rise/fall choice, 50% health/one-charge terms and same LR34 rules. Do not alter m2's gold aura or field.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Assert revival changes HP to 75/150 in sample and spends one charge, clears harmful marks/shots and grants exactly 2.0 s gold safety; Fall yields Defeat. No new cue on m2.
- Source: game-plan/SCREENS-run.md Screen 23; exact rules G1/G2; LR34.
- Cause and evidence: picture fault. MEASURED: UI30-1 m1 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

Change 2 of 2. Follows `UI30-1`, m3: Controller lost / frozen field. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI30-1 m3 clean modal crop; (2) UI30-1 m3 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, rider, nearby tell, freeze and one RESUME action; no extra Back or auto-resume.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Disconnect during a tell and an open reward, assert fresh consumed RESUME, same remaining tell time or same option/focus, with no selection leak.
- Source: game-plan/SCREENS-run.md Screen 24; exact rules I5; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI30-1 m3 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

### `UI65-2`, follows `UI30-2`: Run overlays, part two, iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI30-2`, m1: Revive prompt / frozen field. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI30-2 m1 clean modal crop; (2) UI30-2 m1 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, fallen rider, rise/fall choice, 50% health/one-charge terms and same LR34 rules. Do not alter m2's gold aura or field.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Assert revival changes HP to 75/150 in sample and spends one charge, clears harmful marks/shots and grants exactly 2.0 s gold safety; Fall yields Defeat. No new cue on m2.
- Source: game-plan/SCREENS-run.md Screen 23; exact rules G1/G2; LR34.
- Cause and evidence: picture fault. MEASURED: UI30-2 m1 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

Change 2 of 2. Follows `UI30-2`, m3: Controller lost / frozen field. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI30-2 m3 clean modal crop; (2) UI30-2 m3 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, rider, nearby tell, freeze and one RESUME action; no extra Back or auto-resume.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Disconnect during a tell and an open reward, assert fresh consumed RESUME, same remaining tell time or same option/focus, with no selection leak.
- Source: game-plan/SCREENS-run.md Screen 24; exact rules I5; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI30-2 m3 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

### `UI65-3`, follows `UI30-3`: Run overlays, part two, upright phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI30-3`, m1: Revive prompt / frozen field. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI30-3 m1 clean modal crop; (2) UI30-3 m1 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt below the fallen or frozen rider and above the bottom safe inset, with stacked touch actions where applicable. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, fallen rider, rise/fall choice, 50% health/one-charge terms and same LR34 rules. Do not alter m2's gold aura or field.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Assert revival changes HP to 75/150 in sample and spends one charge, clears harmful marks/shots and grants exactly 2.0 s gold safety; Fall yields Defeat. No new cue on m2.
- Source: game-plan/SCREENS-run.md Screen 23; exact rules G1/G2; LR34.
- Cause and evidence: picture fault. MEASURED: UI30-3 m1 plate covers the central rider area and ground context; its accepted take already has true portrait shape.

Change 2 of 2. Follows `UI30-3`, m3: Controller lost / frozen field. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI30-3 m3 clean modal crop; (2) UI30-3 m3 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt below the fallen or frozen rider and above the bottom safe inset, with stacked touch actions where applicable. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, rider, nearby tell, freeze and one RESUME action; no extra Back or auto-resume.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Disconnect during a tell and an open reward, assert fresh consumed RESUME, same remaining tell time or same option/focus, with no selection leak.
- Source: game-plan/SCREENS-run.md Screen 24; exact rules I5; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI30-3 m3 plate covers the central rider area and ground context; its accepted take already has true portrait shape.

### `UI65-4`, follows `UI30-4`: Run overlays, part two, sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI30-4`, m1: Revive prompt / frozen field. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI30-4 m1 clean modal crop; (2) UI30-4 m1 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, fallen rider, rise/fall choice, 50% health/one-charge terms and same LR34 rules. Do not alter m2's gold aura or field.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Assert revival changes HP to 75/150 in sample and spends one charge, clears harmful marks/shots and grants exactly 2.0 s gold safety; Fall yields Defeat. No new cue on m2.
- Source: game-plan/SCREENS-run.md Screen 23; exact rules G1/G2; LR34.
- Cause and evidence: picture fault. MEASURED: UI30-4 m1 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

Change 2 of 2. Follows `UI30-4`, m3: Controller lost / frozen field. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI30-4 m3 clean modal crop; (2) UI30-4 m3 underlying exact-size frozen gameplay crop before the modal was added (Round 5 by-code base); (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Move the iron prompt to the clear side of the frozen rider; choose the side with no mark intersection. Keep any darkening local to the panel, and leave the last field in place.
- Keep: Keep the HUD, rider, nearby tell, freeze and one RESUME action; no extra Back or auto-resume.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare same frame with and without modal: rider and nearest existing tell each have zero mask overlap with the plate and palette matches original outside local dim; clocks, attacks and positions freeze. Disconnect during a tell and an open reward, assert fresh consumed RESUME, same remaining tell time or same option/focus, with no selection leak.
- Source: game-plan/SCREENS-run.md Screen 24; exact rules I5; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI30-4 m3 plate covers the central rider area and ground context; Round 5 README identifies the pre-panel exact-size base.

## `UI66`, follows `UI31`: Controller focus ring across the run modals (3 tiles, 0 pictures to draw)

### `UI66-1`, follows `UI31-1`: Controller focus ring across the run modals, computer

5 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI31-1`, m1: Controller focus / first card. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI31-1 m1 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the first card focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus first card then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-1 m1, Round 5 focus-monochrome plate: first-card perimeter least ambiguous but varies by shape.

Change 2 of 5. Follows `UI31-1`, m2: Controller focus / Collect. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI31-1 m2 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the Collect focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus Collect then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-1 m2, Round 5 focus-monochrome plate: corner marks compete with chest glow.

Change 3 of 5. Follows `UI31-1`, m3: Controller focus / active BUILD tab. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI31-1 m3 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the active BUILD tab focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus active BUILD tab then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-1 m3, Round 5 focus-monochrome plate: BUILD competes with gold RESUME.

Change 4 of 5. Follows `UI31-1`, m4: Controller focus / NEXT LEVEL. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI31-1 m4 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the NEXT LEVEL focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus NEXT LEVEL then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-1 m4, Round 5 focus-monochrome plate: NEXT LEVEL resembles idle gold.

Change 5 of 5. Follows `UI31-1`, m5: Controller focus / RETRY. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI31-1 m5 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the RETRY focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus RETRY then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-1 m5, Round 5 focus-monochrome plate: RETRY resembles idle gold.

### `UI66-2`, follows `UI31-2`: Controller focus ring across the run modals, iPad

5 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI31-2`, m1: Controller focus / first card. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI31-2 m1 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the first card focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus first card then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-2 m1, Round 5 focus-monochrome plate: first-card perimeter least ambiguous but varies by shape.

Change 2 of 5. Follows `UI31-2`, m2: Controller focus / Collect. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI31-2 m2 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the Collect focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus Collect then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-2 m2, Round 5 focus-monochrome plate: corner marks compete with chest glow.

Change 3 of 5. Follows `UI31-2`, m3: Controller focus / active BUILD tab. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI31-2 m3 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the active BUILD tab focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus active BUILD tab then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-2 m3, Round 5 focus-monochrome plate: BUILD competes with gold RESUME.

Change 4 of 5. Follows `UI31-2`, m4: Controller focus / NEXT LEVEL. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI31-2 m4 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the NEXT LEVEL focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus NEXT LEVEL then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-2 m4, Round 5 focus-monochrome plate: NEXT LEVEL resembles idle gold.

Change 5 of 5. Follows `UI31-2`, m5: Controller focus / RETRY. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI31-2 m5 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the RETRY focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus RETRY then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-2 m5, Round 5 focus-monochrome plate: RETRY resembles idle gold.

### `UI66-3`, follows `UI31-3`: Controller focus ring across the run modals, sideways phone

5 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 5. Follows `UI31-3`, m1: Controller focus / first card. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI31-3 m1 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the first card focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus first card then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-3 m1, Round 5 focus-monochrome plate: first-card perimeter least ambiguous but varies by shape.

Change 2 of 5. Follows `UI31-3`, m2: Controller focus / Collect. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI31-3 m2 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the Collect focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus Collect then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-3 m2, Round 5 focus-monochrome plate: corner marks compete with chest glow.

Change 3 of 5. Follows `UI31-3`, m3: Controller focus / active BUILD tab. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI31-3 m3 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the active BUILD tab focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus active BUILD tab then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-3 m3, Round 5 focus-monochrome plate: BUILD competes with gold RESUME.

Change 4 of 5. Follows `UI31-3`, m4: Controller focus / NEXT LEVEL. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI31-3 m4 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the NEXT LEVEL focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus NEXT LEVEL then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-3 m4, Round 5 focus-monochrome plate: NEXT LEVEL resembles idle gold.

Change 5 of 5. Follows `UI31-3`, m5: Controller focus / RETRY. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI31-3 m5 clean control facings and area around focused control; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the RETRY focus edge with one detached warm-gold outline separated by a dark gap. Add the existing weight cue; preserve normal gold finish when the focus moves.
- Keep: Keep the approved modal/art/control order. Gold primary is not the focus signal; do not alter the item's rarity, attack palette or button hitbox.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Export off/on pairs at game size, grayscale: ≥2 logical px outline, ≥1 logical px gap, contrast ≥3:1 on at least one unit along each edge against the same idle pixels. Focus RETRY then move to an iron control (or another card); only one detached outline remains. Four directions then Back/confirm must select only as planned; repeat on upright Bluetooth in runtime without ordering a new tile.
- Source: game-plan/SCREENS-run.md Screen 12 Controller proof; game-plan/GAME-PLAN-settings.md section 4.
- Cause and evidence: picture fault. MEASURED: UI31-3 m5, Round 5 focus-monochrome plate: RETRY resembles idle gold.

## `UI83`, follows `UI51`: Live lord overlays (1 tile, 0 pictures to draw)

### `UI83-1`, follows `UI51-2`: Live lord overlays, upright phone

2 changes, 0 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI51-2`, m1: Live lord overlay / Phase break. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI51-2 m1 clean right-of-slots boss bar, status badge and underbar crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Set the phase badge and Guarded caption to at least 14 pt on the upright phone. Pad the flat neutral-light caption inside the existing boss-bar column; no secondary seal. The phase tag ends on the bar's right end (x = 1161 px on the 1179 px picture) and `Guarded` starts at the bar's left end (x = 487 px), at least 8 px apart (LR109).
- Keep: Keep the hatched held health, following phase tag and both notches. Keep the rider, HUD, Pause, slot pips and arena.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. For a ring use that fight's camera fit from references/SHEETS-PLAN.md section 10 / BALANCE-feel, not the wave zoom. Check 42 px nominal type or larger on 1179-wide and audit x=389 to 927/y=276 to 326 for the caption. Badge/caption masks have zero overlap with notches, Pause, rider, slots and other HUD. Play phase break: hatch steady and damage held for 2.0 s, then a full next tell. By code on bounding boxes: the phase tag's right end is at x = 1161 within 6 px, the left end of `Guarded` at x = 487 within 6 px, and at least 8 px lie between them.
- Source: game-plan/SCREENS-run.md Screen 18 and Redraw brief G; game-plan/GAME-PLAN-text.md run.boss.phase / phase_break / stage_clear; game-plan/ENEMIES-lords.md Live lord overlays; game-plan/LEAD-RULINGS.md, LR109.
- Cause and evidence: picture fault. MEASURED: UI51-2 caption ink is about 4 to 5 px in the stamped source and lacks priority; iPad and sideways stay.

Change 2 of 2. Follows `UI51-2`, m2: Live lord overlay / Level clear. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI51-2 m2 clean right-of-slots boss bar, status badge and underbar crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Set the Level clear caption to at least 14 pt on the upright phone. Pad the flat neutral-light caption inside the existing boss-bar column; no secondary seal. `Level clear` stands alone, centred under the bar (centre x = 824 px on the 1179 px picture); no phase tag shows beside it (LR109).
- Keep: Keep the empty rail, both notches, collapsed lord and no incoming danger marks. Keep the rider, HUD, Pause, slot pips and arena.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. For a ring use that fight's camera fit from references/SHEETS-PLAN.md section 10 / BALANCE-feel, not the wave zoom. Check 42 px nominal type or larger on 1179-wide and audit x=389 to 927/y=276 to 326 for the caption. Badge/caption masks have zero overlap with notches, Pause, rider, slots and other HUD. At the final hit zero danger marks; empty bar and Level clear stay for 3.0 s death + 1.2 s settle before Victory, including Reduce Motion. By code on bounding boxes: the caption is centred on x = 824 within 6 px and no phase tag is in the row.
- Source: game-plan/SCREENS-run.md Screen 18 and Redraw brief G; game-plan/GAME-PLAN-text.md run.boss.phase / phase_break / stage_clear; game-plan/ENEMIES-lords.md Live lord overlays; game-plan/LEAD-RULINGS.md, LR109.
- Cause and evidence: picture fault. MEASURED: UI51-2 caption ink is about 4 to 5 px in the stamped source and lacks priority; iPad and sideways stay.

## `UI84`, follows `UI52`: Evolve or Fuse choice in a chest (4 tiles, 4 pictures to draw)

### `UI84-1`, follows `UI52-1`: Evolve or Fuse choice in a chest, computer

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI52-1`, m1: Evolution ready / Sunderlance. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI52-1 m1 clean Sunderlance plate and footer crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Remove the false line that evolution locks Knight's Lance out of fusion. Preserve the existing evolution disclosures and separate Not now, with live keyed lines.
- Keep: Same Evolution Ready group, Sunderlance, spent Knight's Lance rank 5, retained Gilded Spurs, Radiant Glory and empty underlying state.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Assert text contains no evolution-caused fusion lockout. Use exact D3 fixture: after evolving Knight's Lance, max out eligible Iron Bulwark and verify the evolved parent still qualifies for Unbroken Charge; decline applies no transformation.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-exact-rules.md D3/D4; game-plan/GAME-PLAN-text.md section 7.
- Cause and evidence: plan gap. MEASURED: old Sunderlance disclosure in the clean choice plate says Knight’s Lance can no longer be fused; STATED: D3 says an evolved parent still counts.

Change 2 of 2. Follows `UI52-1`, m2: Evolve or Fuse / Unbroken Charge. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI52-1 m2 clean card and decline cluster; (2) MU6-6 take 2 Radiant Glory halo and wing cut-out only; (3) MU5-3 Ironclad crest and mail cut-out only; (4) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep the two existing choice cards and replace their consequence block. Pair Radiant Glory and Ironclad by name with their different cut-outs, and disclose both parents' evolution lockout at 14 pt or larger. Remove the false fusion lockout on Sunderlance; when both are ready use the still-possible D3 line.
- Keep: Keep move descriptions, both ingredient sets, separate Not now, unchanged paused field and no auto-pick.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Check both labels match the cut-outs in grayscale; verify 14 pt lockout (42 px @3x); no clipping or touch overlap even when wrapped. Simulate each branch: Fusion from two unevolved parents leaves one free slot and removes both parents' evolution routes; Evolution does not close its fusion; Not now commits no recipe.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-text.md run.chest.choice_mount_two / choice_closes_both / choice_keeps_fusion; exact rules D3/D4.
- Cause and evidence: plan gap. MEASURED: m2's consequence names only Radiant Glory and one lockout; the second stage has no distinct labeled picture.

### `UI84-2`, follows `UI52-2`: Evolve or Fuse choice in a chest, iPad

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI52-2`, m1: Evolution ready / Sunderlance. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI52-2 m1 clean Sunderlance plate and footer crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Remove the false line that evolution locks Knight's Lance out of fusion. Preserve the existing evolution disclosures and separate Not now, with live keyed lines.
- Keep: Same Evolution Ready group, Sunderlance, spent Knight's Lance rank 5, retained Gilded Spurs, Radiant Glory and empty underlying state.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Assert text contains no evolution-caused fusion lockout. Use exact D3 fixture: after evolving Knight's Lance, max out eligible Iron Bulwark and verify the evolved parent still qualifies for Unbroken Charge; decline applies no transformation.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-exact-rules.md D3/D4; game-plan/GAME-PLAN-text.md section 7.
- Cause and evidence: plan gap. MEASURED: old Sunderlance disclosure in the clean choice plate says Knight’s Lance can no longer be fused; STATED: D3 says an evolved parent still counts.

Change 2 of 2. Follows `UI52-2`, m2: Evolve or Fuse / Unbroken Charge. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI52-2 m2 clean card and decline cluster; (2) MU6-6 take 2 Radiant Glory halo and wing cut-out only; (3) MU5-3 Ironclad crest and mail cut-out only; (4) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep the two existing choice cards and replace their consequence block. Pair Radiant Glory and Ironclad by name with their different cut-outs, and disclose both parents' evolution lockout at 14 pt or larger. Remove the false fusion lockout on Sunderlance; when both are ready use the still-possible D3 line.
- Keep: Keep move descriptions, both ingredient sets, separate Not now, unchanged paused field and no auto-pick.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Check both labels match the cut-outs in grayscale; verify 14 pt lockout (42 px @3x); no clipping or touch overlap even when wrapped. Simulate each branch: Fusion from two unevolved parents leaves one free slot and removes both parents' evolution routes; Evolution does not close its fusion; Not now commits no recipe.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-text.md run.chest.choice_mount_two / choice_closes_both / choice_keeps_fusion; exact rules D3/D4.
- Cause and evidence: plan gap. MEASURED: m2's consequence names only Radiant Glory and one lockout; the second stage has no distinct labeled picture.

### `UI84-3`, follows `UI52-3`: Evolve or Fuse choice in a chest, upright phone

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI52-3`, m1: Evolution ready / Sunderlance. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI52-3 m1 clean Sunderlance plate and footer crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Remove the false line that evolution locks Knight's Lance out of fusion. Preserve the existing evolution disclosures and separate Not now, with live keyed lines.
- Keep: Same Evolution Ready group, Sunderlance, spent Knight's Lance rank 5, retained Gilded Spurs, Radiant Glory and empty underlying state.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Assert text contains no evolution-caused fusion lockout. Use exact D3 fixture: after evolving Knight's Lance, max out eligible Iron Bulwark and verify the evolved parent still qualifies for Unbroken Charge; decline applies no transformation.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-exact-rules.md D3/D4; game-plan/GAME-PLAN-text.md section 7.
- Cause and evidence: plan gap. MEASURED: old Sunderlance disclosure in the clean choice plate says Knight’s Lance can no longer be fused; STATED: D3 says an evolved parent still counts.

Change 2 of 2. Follows `UI52-3`, m2: Evolve or Fuse / Unbroken Charge. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI52-3 m2 clean card and decline cluster; (2) MU6-6 take 2 Radiant Glory halo and wing cut-out only; (3) MU5-3 Ironclad crest and mail cut-out only; (4) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Rebuild the card stack at the true portrait ratio above a sticky, separate Not now action. Pair Radiant Glory and Ironclad by name with their different cut-outs, and disclose both parents' evolution lockout at 14 pt or larger. Remove the false fusion lockout on Sunderlance; when both are ready use the still-possible D3 line.
- Keep: Keep move descriptions, both ingredient sets, separate Not now, unchanged paused field and no auto-pick.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Check both labels match the cut-outs in grayscale; verify 14 pt lockout (42 px @3x); no clipping or touch overlap even when wrapped. Simulate each branch: Fusion from two unevolved parents leaves one free slot and removes both parents' evolution routes; Evolution does not close its fusion; Not now commits no recipe.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-text.md run.chest.choice_mount_two / choice_closes_both / choice_keeps_fusion; exact rules D3/D4.
- Cause and evidence: shape or size. MEASURED: clean t2 returns 794×1981 (0.4008); m2 unnamed secondary stage and small lockout need wider room.

### `UI84-4`, follows `UI52-4`: Evolve or Fuse choice in a chest, sideways phone

2 changes, 1 picture to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI52-4`, m1: Evolution ready / Sunderlance. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI52-4 m1 clean Sunderlance plate and footer crop; (2) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Remove the false line that evolution locks Knight's Lance out of fusion. Preserve the existing evolution disclosures and separate Not now, with live keyed lines.
- Keep: Same Evolution Ready group, Sunderlance, spent Knight's Lance rank 5, retained Gilded Spurs, Radiant Glory and empty underlying state.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Assert text contains no evolution-caused fusion lockout. Use exact D3 fixture: after evolving Knight's Lance, max out eligible Iron Bulwark and verify the evolved parent still qualifies for Unbroken Charge; decline applies no transformation.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-exact-rules.md D3/D4; game-plan/GAME-PLAN-text.md section 7.
- Cause and evidence: plan gap. MEASURED: old Sunderlance disclosure in the clean choice plate says Knight’s Lance can no longer be fused; STATED: D3 says an evolved parent still counts.

Change 2 of 2. Follows `UI52-4`, m2: Evolve or Fuse / Unbroken Charge. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI52-4 m2 clean card and decline cluster; (2) MU6-6 take 2 Radiant Glory halo and wing cut-out only; (3) MU5-3 Ironclad crest and mail cut-out only; (4) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep the two existing choice cards and replace their consequence block. Pair Radiant Glory and Ironclad by name with their different cut-outs, and disclose both parents' evolution lockout at 14 pt or larger. Remove the false fusion lockout on Sunderlance; when both are ready use the still-possible D3 line.
- Keep: Keep move descriptions, both ingredient sets, separate Not now, unchanged paused field and no auto-pick.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Check both labels match the cut-outs in grayscale; verify 14 pt lockout (42 px @3x); no clipping or touch overlap even when wrapped. Simulate each branch: Fusion from two unevolved parents leaves one free slot and removes both parents' evolution routes; Evolution does not close its fusion; Not now commits no recipe.
- Source: game-plan/SCREENS-run.md Screen 21; game-plan/GAME-PLAN-text.md run.chest.choice_mount_two / choice_closes_both / choice_keeps_fusion; exact rules D3/D4.
- Cause and evidence: plan gap. MEASURED: m2's consequence names only Radiant Glory and one lockout; the second stage has no distinct labeled picture.

## `UI85`, follows `UI53`: First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`) (4 tiles, 8 pictures to draw)

### `UI85-1`, follows `UI53-1`: First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`), computer

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI53-1`, m1: First hand / first ride. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI53-1 m1 clean caption and widget-placement crop only; (2) UI21-1 m1 clean card/tool facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build a fresh Borderland Keep level 1 hand at 00:11, Level 2, 100/100 HP, Greatsword rank 1 on the Destrier with Steel stage 1, and no loan. Show Longbow New, Greatsword 1→2 and Whetstone New; show Reroll/Banish/Hold 1 and Skip with no number. Set the keyed teaching copy exactly; the tools line reads `Reroll, Banish and Hold use charges. Skip is free.` (key `run.teach.first_card_tools`).
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Count 1/6 carried weapon slots and 0/6 relic slots, three legal unpicked offers, three charged tools with 1 each, Skip unnumbered. Tick exact `Reroll, Banish and Hold use charges. Skip is free.` Test Skip leaves charges unchanged and closes a legal hand; all captions clear of the card/tool, rider and HUD masks.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-1 m1 shows an advanced 07:42 HUD instead of fresh play, with late loot and a false once-per-run Skip line.

Change 2 of 2. Follows `UI53-1`, m2: First chest / first ride. Way: draw again, 1 picture to draw. Device: computer.

- Pass in: (1) UI53-1 m2 clean caption and widget-placement crop only; (2) UI22-1 m5 clean chest summary and Collect facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build the legal 02:06 first chest from Screen 15: Greatsword, Longbow and Fireball carried rank 2, Whetstone and Barding rank 1. Preview those three weapons at rank 3 plus 150 baseline gold before Collect, without any rank or gold committed. Keep the keyed chest lesson during both reveal and summary.
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Count 3/6 weapons and 2/6 relics before Collect. Check two traces, full reveal then Collect and Skip then Collect, same rank steps/150 gold; a Skip alone commits nothing. Verify no Redraw for fresh profile or Skip on summary and the 12 pt chest line covers neither Collect nor HUD nor rider. HUD gold and kills must be captured or identified outside art as illustrative.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-1 m2 shows an advanced 07:42 HUD instead of fresh play.

### `UI85-2`, follows `UI53-2`: First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`), iPad

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI53-2`, m1: First hand / first ride. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI53-2 m1 clean caption and widget-placement crop only; (2) UI21-2 m1 clean card/tool facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build a fresh Borderland Keep level 1 hand at 00:11, Level 2, 100/100 HP, Greatsword rank 1 on the Destrier with Steel stage 1, and no loan. Show Longbow New, Greatsword 1→2 and Whetstone New; show Reroll/Banish/Hold 1 and Skip with no number. Set the keyed teaching copy exactly; the tools line reads `Reroll, Banish and Hold use charges. Skip is free.` (key `run.teach.first_card_tools`).
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Count 1/6 carried weapon slots and 0/6 relic slots, three legal unpicked offers, three charged tools with 1 each, Skip unnumbered. Tick exact `Reroll, Banish and Hold use charges. Skip is free.` Test Skip leaves charges unchanged and closes a legal hand; all captions clear of the card/tool, rider and HUD masks.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-2 m1 shows an advanced 07:42 HUD instead of fresh play, with late loot and a false once-per-run Skip line.

Change 2 of 2. Follows `UI53-2`, m2: First chest / first ride. Way: draw again, 1 picture to draw. Device: iPad.

- Pass in: (1) UI53-2 m2 clean caption and widget-placement crop only; (2) UI22-2 m5 clean chest summary and Collect facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build the legal 02:06 first chest from Screen 15: Greatsword, Longbow and Fireball carried rank 2, Whetstone and Barding rank 1. Preview those three weapons at rank 3 plus 150 baseline gold before Collect, without any rank or gold committed. Keep the keyed chest lesson during both reveal and summary.
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Count 3/6 weapons and 2/6 relics before Collect. Check two traces, full reveal then Collect and Skip then Collect, same rank steps/150 gold; a Skip alone commits nothing. Verify no Redraw for fresh profile or Skip on summary and the 12 pt chest line covers neither Collect nor HUD nor rider. HUD gold and kills must be captured or identified outside art as illustrative.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-2 m2 shows an advanced 07:42 HUD instead of fresh play.

### `UI85-3`, follows `UI53-3`: First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`), upright phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI53-3`, m1: First hand / first ride. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI53-3 m1 clean caption and widget-placement crop only; (2) UI21-3 m1 clean card/tool facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build a fresh Borderland Keep level 1 hand at 00:11, Level 2, 100/100 HP, Greatsword rank 1 on the Destrier with Steel stage 1, and no loan. Show Longbow New, Greatsword 1→2 and Whetstone New; show Reroll/Banish/Hold 1 and Skip with no number. Set the keyed teaching copy exactly; the tools line reads `Reroll, Banish and Hold use charges. Skip is free.` (key `run.teach.first_card_tools`).
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Count 1/6 carried weapon slots and 0/6 relic slots, three legal unpicked offers, three charged tools with 1 each, Skip unnumbered. Tick exact `Reroll, Banish and Hold use charges. Skip is free.` Test Skip leaves charges unchanged and closes a legal hand; all captions clear of the card/tool, rider and HUD masks.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-3 m1 shows an advanced 07:42 HUD instead of fresh play, with late loot and a false once-per-run Skip line.

Change 2 of 2. Follows `UI53-3`, m2: First chest / first ride. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI53-3 m2 clean caption and widget-placement crop only; (2) UI22-3 m5 clean chest summary and Collect facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build the legal 02:06 first chest from Screen 15: Greatsword, Longbow and Fireball carried rank 2, Whetstone and Barding rank 1. Preview those three weapons at rank 3 plus 150 baseline gold before Collect, without any rank or gold committed. Keep the keyed chest lesson during both reveal and summary.
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Count 3/6 weapons and 2/6 relics before Collect. Check two traces, full reveal then Collect and Skip then Collect, same rank steps/150 gold; a Skip alone commits nothing. Verify no Redraw for fresh profile or Skip on summary and the 12 pt chest line covers neither Collect nor HUD nor rider. HUD gold and kills must be captured or identified outside art as illustrative.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-3 m2 shows an advanced 07:42 HUD instead of fresh play.

### `UI85-4`, follows `UI53-4`: First-run teaching, the later three moments (`game-plan/SCREENS-run.md`, `## Screen 15 (New): First-run teaching captions`), sideways phone

2 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 2. Follows `UI53-4`, m1: First hand / first ride. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI53-4 m1 clean caption and widget-placement crop only; (2) UI21-4 m1 clean card/tool facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build a fresh Borderland Keep level 1 hand at 00:11, Level 2, 100/100 HP, Greatsword rank 1 on the Destrier with Steel stage 1, and no loan. Show Longbow New, Greatsword 1→2 and Whetstone New; show Reroll/Banish/Hold 1 and Skip with no number. Set the keyed teaching copy exactly; the tools line reads `Reroll, Banish and Hold use charges. Skip is free.` (key `run.teach.first_card_tools`).
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Count 1/6 carried weapon slots and 0/6 relic slots, three legal unpicked offers, three charged tools with 1 each, Skip unnumbered. Tick exact `Reroll, Banish and Hold use charges. Skip is free.` Test Skip leaves charges unchanged and closes a legal hand; all captions clear of the card/tool, rider and HUD masks.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-4 m1 shows an advanced 07:42 HUD instead of fresh play, with late loot and a false once-per-run Skip line.

Change 2 of 2. Follows `UI53-4`, m2: First chest / first ride. Way: draw again, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI53-4 m2 clean caption and widget-placement crop only; (2) UI22-4 m5 clean chest summary and Collect facings only, no run data; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Build the legal 02:06 first chest from Screen 15: Greatsword, Longbow and Fireball carried rank 2, Whetstone and Barding rank 1. Preview those three weapons at rank 3 plus 150 baseline gold before Collect, without any rank or gold committed. Keep the keyed chest lesson during both reveal and summary.
- Keep: Keep early Keep play-view scale, 6+6 slot positions, chest/card kit and non-blocking caption; no late HUD or advanced mutations. Keep UI53 m3 out of this send-back.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Count 3/6 weapons and 2/6 relics before Collect. Check two traces, full reveal then Collect and Skip then Collect, same rank steps/150 gold; a Skip alone commits nothing. Verify no Redraw for fresh profile or Skip on summary and the 12 pt chest line covers neither Collect nor HUD nor rider. HUD gold and kills must be captured or identified outside art as illustrative.
- Source: game-plan/SCREENS-run.md Screen 15 Round 6 first-ride proof; game-plan/GAME-PLAN-text.md run.teach.first_card / first_card_tools / first_chest; game-plan/GAME-PLAN-exact-rules.md B/C/D/E/I2.
- Cause and evidence: picture fault. MEASURED: UI53-4 m2 shows an advanced 07:42 HUD instead of fresh play.

## `UI86`, follows `UI54`: Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`) (4 tiles, 10 pictures to draw)

### `UI86-1`, follows `UI54-1`: Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`), computer

8 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 8. Follows `UI54-1`, m1: Land rule / Briar Snags. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI54-1 m1 clean land-floor, rider and single ribbon zone crop; (2) AT21-1 m3 broken amber root circle crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a 0.90 L broken amber circle; neutral mark, no damage colour. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la2; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Fit a 0.90 L circle from the ruler; replay confirms slowing without HP loss.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la2; game-plan/ENEMIES-behaviours.md Briar Snags.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 2 of 8. Follows `UI54-1`, m2: Land rule / Lingering Bile. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI54-1 m2 clean land-floor, rider and single ribbon zone crop; (2) AT21-3 m3 and AT21-4 m3, separate marked bile rim crops; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show two distinct live 1.00 L bile pools from separate legal carrier deposits in a level 4 wave; no overlap, with an open route. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la3; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count exactly two distinct damaging rim masks, each 1.00 L across; prove two valid sources in replay, cap one at levels 1 to 3 and never use a neutral splash as pool two.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la3; game-plan/ENEMIES-behaviours.md Lingering Bile.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; only one live rim reads.

Change 3 of 8. Follows `UI54-1`, m3: Land rule / Sand Ridges. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI54-1 m3 clean land-floor, rider and single ribbon zone crop; (2) AT22-1 m3 broken tan bracket crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the oversized tan bracket with a 1.50×0.45 L version aligned crosswise to the carrier's attack; no danger red. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la4; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Measure outer dimensions in mark-local axes using the play-view ruler (±1 px rounding), and replay the 0.70 s warn/2.00 s non-damaging solid.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la4; game-plan/ENEMIES-behaviours.md Sand Ridges.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; old Gap #48 bracket is an approximately 1.6 L mockup.

Change 4 of 8. Follows `UI54-1`, m4: Land rule / Shatter Shards. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI54-1 m4 clean land-floor, rider and single ribbon zone crop; (2) AT22-4 m3 three Bolt warning lines only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep its three shard rays and make the ribbon straight, not slanted. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la5; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count three rays from one origin; compare ±35° around the centre bearing with the plan; caption has zero overlap with marks.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la5; game-plan/ENEMIES-behaviours.md Shatter Shards.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 5 of 8. Follows `UI54-1`, m5: Land rule / Cinder Fall. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI54-1 m5 clean land-floor, rider and single ribbon zone crop; (2) AT23-1 m1-m2 fixed Cinder ring crops only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a fixed open ring and embers at an actual fallen carrier. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la6; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check ring centred at corpse, radius 0.70 L, telegraph 0.85 s and Graze pulse 0.12 s from runtime; no second pool or drifting ring.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la6; game-plan/ENEMIES-behaviours.md Cinder Fall.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 6 of 8. Follows `UI54-1`, m6: Land rule / Fae Glamour. Way: edit, 1 picture to draw. Device: computer.

- Pass in: (1) UI54-1 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: For the main frame, put the real Gloam Hound on the copy's old footing with a shadow, copy gone, and draw its full Cut-in tell from its new feet. Compare with the two earlier crops in order by code, not extra paintings. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la7; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la7; game-plan/ENEMIES-behaviours.md Fae Glamour.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; the still does not separate the copy from the true tell.

Change 7 of 8. Follows `UI54-1`, m7: Land rule / Geometric Formation. Way: by code, no picture to draw. Device: computer.

- Pass in: (1) UI54-1 m7 clean land-floor, rider and single ribbon zone crop; (2) AT24-1 m1 neutral ivory file-bracket crop; EN36-1 Marble Acolyte cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show only the Marble Acolyte's single open file and neutral ivory bracket, no Choir Cantor. Use the kept EN36-1 Acolyte; EN36-4 is the separate edit. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la8; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the computer (1920 by 1080): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144 px on phones, 96 px on iPad; a picture drawn at another size scales from the width of its own shape), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 80.0 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count up to three Acolytes in a single file at 0.80 L spacing with independent shadows, bracket centered on the floor axis for the 0.40 s arrival grace. No active lane or crimson mark in this open-file beat.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la8; game-plan/ENEMIES-behaviours.md Geometric Formation.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 8 of 8. Follows `UI54-1`, label: Land rule, lands 2 to 8: the fixture label. Way: by code, no picture to draw. Device: computer.

- Pass in: the seven moments of UI54-1 as Round 6 leaves them.
- Change: Label. By code, print `Layout fixture: values not modelled` under the tile. The HUD values and the crowd in the seven frames are the Borderland Keep sample the frame was drawn over; they are a fixture for the layout, not a record of a ride in lands 2 to 8.
- Keep: Every moment as its own entry leaves it.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`.
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 19.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI54: `game-plan/BALANCE.md` section 10 has checked samples only for Borderland Keep, so the HUD values and the crowd are kept for lands 2 to 8 (gap 47 of `research/round6/GAPS.md`).

### `UI86-2`, follows `UI54-2`: Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`), iPad

8 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 8. Follows `UI54-2`, m1: Land rule / Briar Snags. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m1 clean land-floor, rider and single ribbon zone crop; (2) AT21-1 m3 broken amber root circle crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a 0.90 L broken amber circle; neutral mark, no damage colour. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la2; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Fit a 0.90 L circle from the ruler; replay confirms slowing without HP loss.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la2; game-plan/ENEMIES-behaviours.md Briar Snags.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 2 of 8. Follows `UI54-2`, m2: Land rule / Lingering Bile. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m2 clean land-floor, rider and single ribbon zone crop; (2) AT21-3 m3 and AT21-4 m3, separate marked bile rim crops; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show two distinct live 1.00 L bile pools from separate legal carrier deposits in a level 4 wave; no overlap, with an open route. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la3; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count exactly two distinct damaging rim masks, each 1.00 L across; prove two valid sources in replay, cap one at levels 1 to 3 and never use a neutral splash as pool two.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la3; game-plan/ENEMIES-behaviours.md Lingering Bile.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; only one live rim reads.

Change 3 of 8. Follows `UI54-2`, m3: Land rule / Sand Ridges. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m3 clean land-floor, rider and single ribbon zone crop; (2) AT22-1 m3 broken tan bracket crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the oversized tan bracket with a 1.50×0.45 L version aligned crosswise to the carrier's attack; no danger red. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la4; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Measure outer dimensions in mark-local axes using the play-view ruler (±1 px rounding), and replay the 0.70 s warn/2.00 s non-damaging solid.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la4; game-plan/ENEMIES-behaviours.md Sand Ridges.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; old Gap #48 bracket is an approximately 1.6 L mockup.

Change 4 of 8. Follows `UI54-2`, m4: Land rule / Shatter Shards. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m4 clean land-floor, rider and single ribbon zone crop; (2) AT22-4 m3 three Bolt warning lines only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep its three shard rays and make the ribbon straight, not slanted. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la5; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count three rays from one origin; compare ±35° around the centre bearing with the plan; caption has zero overlap with marks.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la5; game-plan/ENEMIES-behaviours.md Shatter Shards.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 5 of 8. Follows `UI54-2`, m5: Land rule / Cinder Fall. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m5 clean land-floor, rider and single ribbon zone crop; (2) AT23-1 m1-m2 fixed Cinder ring crops only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a fixed open ring and embers at an actual fallen carrier. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la6; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check ring centred at corpse, radius 0.70 L, telegraph 0.85 s and Graze pulse 0.12 s from runtime; no second pool or drifting ring.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la6; game-plan/ENEMIES-behaviours.md Cinder Fall.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 6 of 8. Follows `UI54-2`, m6: Land rule / Fae Glamour. Way: edit, 1 picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: For the main frame, put the real Gloam Hound on the copy's old footing with a shadow, copy gone, and draw its full Cut-in tell from its new feet. Compare with the two earlier crops in order by code, not extra paintings. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la7; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la7; game-plan/ENEMIES-behaviours.md Fae Glamour.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; the still does not separate the copy from the true tell.

Change 7 of 8. Follows `UI54-2`, m7: Land rule / Geometric Formation. Way: by code, no picture to draw. Device: iPad.

- Pass in: (1) UI54-2 m7 clean land-floor, rider and single ribbon zone crop; (2) AT24-1 m1 neutral ivory file-bracket crop; EN36-1 Marble Acolyte cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show only the Marble Acolyte's single open file and neutral ivory bracket, no Choir Cantor. Use the kept EN36-1 Acolyte; EN36-4 is the separate edit. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la8; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: The picture stands for the iPad (2048 by 1536): the shape test of LR125 covers the two phone shapes only, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (96×96 px at 2048 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 98.5 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count up to three Acolytes in a single file at 0.80 L spacing with independent shadows, bracket centered on the floor axis for the 0.40 s arrival grace. No active lane or crimson mark in this open-file beat.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la8; game-plan/ENEMIES-behaviours.md Geometric Formation.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 8 of 8. Follows `UI54-2`, label: Land rule, lands 2 to 8: the fixture label. Way: by code, no picture to draw. Device: iPad.

- Pass in: the seven moments of UI54-2 as Round 6 leaves them.
- Change: Label. By code, print `Layout fixture: values not modelled` under the tile. The HUD values and the crowd in the seven frames are the Borderland Keep sample the frame was drawn over; they are a fixture for the layout, not a record of a ride in lands 2 to 8.
- Keep: Every moment as its own entry leaves it.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`.
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 19.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI54: `game-plan/BALANCE.md` section 10 has checked samples only for Borderland Keep, so the HUD values and the crowd are kept for lands 2 to 8 (gap 47 of `research/round6/GAPS.md`).

### `UI86-3`, follows `UI54-3`: Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`), upright phone

8 changes, 4 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 8. Follows `UI54-3`, m1: Land rule / Briar Snags. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m1 clean land-floor, rider and single ribbon zone crop; (2) AT21-1 m3 broken amber root circle crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a 0.90 L broken amber circle; neutral mark, no damage colour. Rebuild at true portrait width with the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la2; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Fit a 0.90 L circle from the ruler; replay confirms slowing without HP loss.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la2; game-plan/ENEMIES-behaviours.md Briar Snags.
- Cause and evidence: shape or size. MEASURED: clean t2 remains 794×1981 (0.4008); top HUD and lower lesson field cannot both fit an in-ratio crop.

Change 2 of 8. Follows `UI54-3`, m2: Land rule / Lingering Bile. Way: edit, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m2 clean land-floor, rider and single ribbon zone crop; (2) AT21-3 m3 and AT21-4 m3, separate marked bile rim crops; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show two distinct live 1.00 L bile pools from separate legal carrier deposits in a level 4 wave; no overlap, with an open route. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la3; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count exactly two distinct damaging rim masks, each 1.00 L across; prove two valid sources in replay, cap one at levels 1 to 3 and never use a neutral splash as pool two.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la3; game-plan/ENEMIES-behaviours.md Lingering Bile.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; only one live rim reads.

Change 3 of 8. Follows `UI54-3`, m3: Land rule / Sand Ridges. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m3 clean land-floor, rider and single ribbon zone crop; (2) AT22-1 m3 broken tan bracket crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the oversized tan bracket with a 1.50×0.45 L version aligned crosswise to the carrier's attack; no danger red. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la4; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Measure outer dimensions in mark-local axes using the play-view ruler (±1 px rounding), and replay the 0.70 s warn/2.00 s non-damaging solid.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la4; game-plan/ENEMIES-behaviours.md Sand Ridges.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; old Gap #48 bracket is an approximately 1.6 L mockup.

Change 4 of 8. Follows `UI54-3`, m4: Land rule / Shatter Shards. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m4 clean land-floor, rider and single ribbon zone crop; (2) AT22-4 m3 three Bolt warning lines only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep its three shard rays and make the ribbon straight, not slanted. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la5; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count three rays from one origin; compare ±35° around the centre bearing with the plan; caption has zero overlap with marks.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la5; game-plan/ENEMIES-behaviours.md Shatter Shards.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 5 of 8. Follows `UI54-3`, m5: Land rule / Cinder Fall. Way: by code, no picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m5 clean land-floor, rider and single ribbon zone crop; (2) AT23-1 m1-m2 fixed Cinder ring crops only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a fixed open ring and embers at an actual fallen carrier. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la6; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check ring centred at corpse, radius 0.70 L, telegraph 0.85 s and Graze pulse 0.12 s from runtime; no second pool or drifting ring.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la6; game-plan/ENEMIES-behaviours.md Cinder Fall.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 6 of 8. Follows `UI54-3`, m6: Land rule / Fae Glamour. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: For the main frame, put the real Gloam Hound on the copy's old footing with a shadow, copy gone, and draw its full Cut-in tell from its new feet. Compare with the two earlier crops in order by code, not extra paintings. Rebuild at true portrait width with the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la7; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la7; game-plan/ENEMIES-behaviours.md Fae Glamour.
- Cause and evidence: shape or size. MEASURED: clean t2 remains 794×1981 (0.4008); top HUD and lower lesson field cannot both fit an in-ratio crop.

Change 7 of 8. Follows `UI54-3`, m7: Land rule / Geometric Formation. Way: draw again, 1 picture to draw. Device: upright phone.

- Pass in: (1) UI54-3 m7 clean land-floor, rider and single ribbon zone crop; (2) AT24-1 m1 neutral ivory file-bracket crop; EN36-1 Marble Acolyte cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show only the Marble Acolyte's single open file and neutral ivory bracket, no Choir Cantor. Use the kept EN36-1 Acolyte; EN36-4 is the separate edit. Rebuild at true portrait width with the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la8; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the upright phone (1179 by 2556), so its width over height is 0.461 within 0.005, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 1179 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count up to three Acolytes in a single file at 0.80 L spacing with independent shadows, bracket centered on the floor axis for the 0.40 s arrival grace. No active lane or crimson mark in this open-file beat.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la8; game-plan/ENEMIES-behaviours.md Geometric Formation.
- Cause and evidence: shape or size. MEASURED: clean t2 remains 794×1981 (0.4008); top HUD and lower lesson field cannot both fit an in-ratio crop.

Change 8 of 8. Follows `UI54-3`, label: Land rule, lands 2 to 8: the fixture label. Way: by code, no picture to draw. Device: upright phone.

- Pass in: the seven moments of UI54-3 as Round 6 leaves them.
- Change: Label. By code, print `Layout fixture: values not modelled` under the tile. The HUD values and the crowd in the seven frames are the Borderland Keep sample the frame was drawn over; they are a fixture for the layout, not a record of a ride in lands 2 to 8.
- Keep: Every moment as its own entry leaves it.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`.
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 19.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI54: `game-plan/BALANCE.md` section 10 has checked samples only for Borderland Keep, so the HUD values and the crowd are kept for lands 2 to 8 (gap 47 of `research/round6/GAPS.md`).

### `UI86-4`, follows `UI54-4`: Each land's rule at its first meeting, lands 2 to 8 (`game-plan/SCREENS-run.md`, `## Screen 19 (New): Lands 2 to 8 land-rule ground marks and first-meeting captions`), sideways phone

8 changes, 2 pictures to draw; every moment not named below is kept as drawn and joined by code.

Change 1 of 8. Follows `UI54-4`, m1: Land rule / Briar Snags. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m1 clean land-floor, rider and single ribbon zone crop; (2) AT21-1 m3 broken amber root circle crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a 0.90 L broken amber circle; neutral mark, no damage colour. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la2; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Fit a 0.90 L circle from the ruler; replay confirms slowing without HP loss.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la2; game-plan/ENEMIES-behaviours.md Briar Snags.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 2 of 8. Follows `UI54-4`, m2: Land rule / Lingering Bile. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m2 clean land-floor, rider and single ribbon zone crop; (2) AT21-3 m3 and AT21-4 m3, separate marked bile rim crops; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show two distinct live 1.00 L bile pools from separate legal carrier deposits in a level 4 wave; no overlap, with an open route. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la3; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count exactly two distinct damaging rim masks, each 1.00 L across; prove two valid sources in replay, cap one at levels 1 to 3 and never use a neutral splash as pool two.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la3; game-plan/ENEMIES-behaviours.md Lingering Bile.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; only one live rim reads.

Change 3 of 8. Follows `UI54-4`, m3: Land rule / Sand Ridges. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m3 clean land-floor, rider and single ribbon zone crop; (2) AT22-1 m3 broken tan bracket crop; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Replace the oversized tan bracket with a 1.50×0.45 L version aligned crosswise to the carrier's attack; no danger red. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la4; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Measure outer dimensions in mark-local axes using the play-view ruler (±1 px rounding), and replay the 0.70 s warn/2.00 s non-damaging solid.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la4; game-plan/ENEMIES-behaviours.md Sand Ridges.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; old Gap #48 bracket is an approximately 1.6 L mockup.

Change 4 of 8. Follows `UI54-4`, m4: Land rule / Shatter Shards. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m4 clean land-floor, rider and single ribbon zone crop; (2) AT22-4 m3 three Bolt warning lines only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep its three shard rays and make the ribbon straight, not slanted. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la5; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count three rays from one origin; compare ±35° around the centre bearing with the plan; caption has zero overlap with marks.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la5; game-plan/ENEMIES-behaviours.md Shatter Shards.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 5 of 8. Follows `UI54-4`, m5: Land rule / Cinder Fall. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m5 clean land-floor, rider and single ribbon zone crop; (2) AT23-1 m1-m2 fixed Cinder ring crops only; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Keep a fixed open ring and embers at an actual fallen carrier. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la6; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check ring centred at corpse, radius 0.70 L, telegraph 0.85 s and Graze pulse 0.12 s from runtime; no second pool or drifting ring.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la6; game-plan/ENEMIES-behaviours.md Cinder Fall.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 6 of 8. Follows `UI54-4`, m6: Land rule / Fae Glamour. Way: edit, 1 picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m6 clean land-floor, rider and single ribbon zone crop; (2) AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: For the main frame, put the real Gloam Hound on the copy's old footing with a shadow, copy gone, and draw its full Cut-in tell from its new feet. Compare with the two earlier crops in order by code, not extra paintings. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la7; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Check three timed frames: copy without mark/shadow, physical step with moving real shadow and no mark, then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la7; game-plan/ENEMIES-behaviours.md Fae Glamour.
- Cause and evidence: plan gap. MEASURED: Round 5 UI54 ribbon art and padding vary across moments; the still does not separate the copy from the true tell.

Change 7 of 8. Follows `UI54-4`, m7: Land rule / Geometric Formation. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: (1) UI54-4 m7 clean land-floor, rider and single ribbon zone crop; (2) AT24-1 m1 neutral ivory file-bracket crop; EN36-1 Marble Acolyte cut-out; (3) UI17-1 clean dark iron and gold kit swatches, no labels.
- Change: Show only the Marble Acolyte's single open file and neutral ivory bracket, no Choir Cantor. Use the kept EN36-1 Acolyte; EN36-4 is the separate edit. Use the common level iron ribbon with light text, gold trim and consistent padding. Use run.hud.land_rule_la8; do not reuse late HUD numbers as reached telemetry.
- Keep: Keep ground/lighting, true-scale land identity, one top level seal, clear rider, safe route and all unobscured marks; keep danger colour reserved for harmful effects.
- Test: By code: the picture stands for the sideways phone (2556 by 1179), so its width over height is between 2.146 and 2.193, and the px sizes below are scaled from its own width; check every touch rectangle (if present) is ≥48×48 pt (144×144 px at 2556 wide), with no overlaps; check style values are ≥11 pt (33 px @3x, about 23 px cap height), or larger where called out. For visible wave field check 96.4 px/L from the flat reference ruler, not the image edge. Compare all seven ribbon masks for matching padding/trim and all baselines at 0°; type ≥12 pt, x-centred in the Screen 19 zone, no rider, HUD, Pause or ground hazard overlap. In runtime ribbon lasts 4.5 s with steering still live. Count up to three Acolytes in a single file at 0.80 L spacing with independent shadows, bracket centered on the floor axis for the 0.40 s arrival grace. No active lane or crimson mark in this open-file beat.
- Source: game-plan/SCREENS-run.md Screen 19; game-plan/GAME-PLAN-text.md run.hud.land_rule_la8; game-plan/ENEMIES-behaviours.md Geometric Formation.
- Cause and evidence: picture fault. MEASURED: Round 5 UI54 ribbon art and padding vary across moments.

Change 8 of 8. Follows `UI54-4`, label: Land rule, lands 2 to 8: the fixture label. Way: by code, no picture to draw. Device: sideways phone.

- Pass in: the seven moments of UI54-4 as Round 6 leaves them.
- Change: Label. By code, print `Layout fixture: values not modelled` under the tile. The HUD values and the crowd in the seven frames are the Borderland Keep sample the frame was drawn over; they are a fixture for the layout, not a record of a ride in lands 2 to 8.
- Keep: Every moment as its own entry leaves it.
- Test: By code: the label under the tile reads back `Layout fixture: values not modelled`.
- Source: game-plan/LEAD-RULINGS.md, LR102; game-plan/SCREENS-run.md, Screen 19.
- Cause and evidence: plan gap. STATED: `references/drafts/round-5/README.md`, UI54: `game-plan/BALANCE.md` section 10 has checked samples only for Borderland Keep, so the HUD values and the crowd are kept for lands 2 to 8 (gap 47 of `research/round6/GAPS.md`).
