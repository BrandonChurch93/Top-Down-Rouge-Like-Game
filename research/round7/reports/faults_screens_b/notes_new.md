# Screens B, new faults at the eleventh landing (19 pictures)

Written Nov 30, 2026, 12:45 AM Mountain Time (clock read 12:45:27). Helper `faults_screens_b`.
One line per picture is in `faults_new.jsonl`. Montages I looked at: `n1.jpg` to `n8.jpg` in this folder.

Labels: MEASURED (I ran it or looked), STATED (a file says so, named), UNKNOWN.

## Counts by class (MEASURED, counted from faults_new.jsonl)

- C, made the wrong way: 13 (UI61-3_m1, UI63-3_m1, UI64-1_m3, UI70-3, UI71-3 m1 to m4, UI73-2_m2, UI73-3_m2, UI73-4_m2, UI74-3 m1 and m2)
- D, the entry fights itself or the plan: 4 (UI73-3_m1, UI74-4 m1 and m2, UI76-3_m1_c)
- B, a hair: 1 (UI70-4, BACK 46.2 pt, 3.8% short. STATED, LANDED_11)
- A, test wrong: 1 (UI71-4_m3)
- F: 0

## Faults the records missed (MEASURED by eye, all takes opened)

1. UI61-3_m1 take 2 (shown) has three buttons RESUME, SETTINGS, ABANDON RUN. The plan has four: RESUME, SETTINGS, RESTART, LEAVE (STATED, SCREENS-run.md line 83). It also lost the Time, Gold, Kills header and the frozen run behind. Take 1 (hidden) has all of these. The record faults only the shape.
2. UI64-1_m3 take 2 (shown) names the wrong boss: CASTELLAN VANE over APPROACHES, clock 04:00. The entry asks Giant Boar Raider with GIANT at 05:00. Take 1 (hidden) is right. APPROACHES is not a plan kind word (STATED, SCREENS-run.md Screen 17: BOSS, GIANT, DREAD BOSS, RUNNER, LORD).
3. UI73-3_m2 take 2: the dimmed mounts read Wolf, Bull, Leopard, White Bear, Wyvern. Catalogue names are War Wolf, Aurochs, Sabre Cat, War Bear, Wingless Drake (STATED, GAME-PLAN-catalogue.md). Its parent layout also differs from moment 1.
4. UI73-3_m1 take 2: two pickers open at once. The plan says one at a time (STATED, SCREENS-menus.md line 500).
5. UI74-3_m2 and UI74-4_m2: the grid starts at the eighth look (Fae Court) in column one. No scroll of a three or six column grid gives that.

In two cases (1 and 2) the shown take is the worse take, because only shape and size were scored.

## Entry and test errors (so the composed screens are not built on them)

- UI61-3: three Test lines need a build, not a picture (toggle controller focus; compare anchors before and after a tab switch; 96.4 px per L of a field hidden behind the panel). "Keep the header blank for uncaptured Hits taken" is unclear; none of the 14 rows is Hits taken.
- UI63-3: the entry says the MIGHT hint gets "its own space"; SCREENS-run.md line 1300 says UPGRADES is "accompanied by" it. Neither says inside or outside the button. The picture put it inside.
- UI64-1: Test lines "capture a 3.0 s warning", "compare coin and gem IDs", "05:00 from a captured run" need a build.
- UI70: SPINE.md calls LA8 Dawnreach Terrace (working name); GAME-PLAN-text.md line 64 says HIGHDAWN TERRACE. A land plaque is tapped, yet LR223 gives it no drawn size.
- UI71-3: the Test measures the drawn seal at 48 pt. LR223 (1) makes 48 pt the touch rectangle. Seals sit about 66 to 90 pt apart (MEASURED by eye, not by script), so rectangles fit. LR223 names no drawn size for a map seal. For m4, whether the 34% figure is printed is UNKNOWN; I could not read it.
- UI71-4_m3: the fog box holds the selected seal's own gold glow, so the Change (select seal 5) fails the fog test. Mask seals, glows and badges. Also the Change says "dark found-weapon badges"; every UI71 picture shows cream badges, and seal 5 carries a flame on UI71-3 but a ring on UI71-4.
- UI73 (all Buy proofs): "check the undimmed underlying Loadout layer" cannot be read under a dimmed box. A composed screen can print both layers.
- UI73-3_m1: Change says one picker at a time; Keep and Test want nine mounts, four starters and the found line read in one picture. Needs two moments.
- UI74: the 16 pt look name and 14 pt task sizes scored in the README are not in the entry Test (11 pt, 12 pt on tabs). A cell is about 70 to 80 pt wide (by eye); Dragonslayer at 16 pt needs about 105 pt (estimate from the plan text model, not measured in a typeface). Five lines of achievement text do not fit a cell at 14 pt. The UI74 Change wording reads as one look with both a Store line and an achievement task; LR127 and SCREENS-menus.md line 486 mean two cards.
- UI76: UI76-3 sets no mutation row size; UI76-4 asks 144 px rows. SCREENS-menus.md line 482 calls the rows a preview; line 502 says "mutation controls" on computer. Whether a row is tapped is not ruled. LR223 (3) decides the size either way once it is.

## What the composed versions need beyond standard parts

- Painted art behind: Defeat fallen rider (LR75); Pause frozen run; realm map (tall strip upright, wide strip sideways, it scrolls); one route painting per land; Loadout hall with rider on plinth; Outfitter plinth; Stable stall.
- Layers over art: fog as its own layer (UI70, UI71); dim layer under a box (UI73).
- Special parts: numbered wax seal in four states; lord flags; land plaque with lock; count pill; dashed route line; found-weapon badge; rider marker; lord-fight bar with phase notches; danger-red boss banner with kind line; two-line button; stage pips; collapsed picker row; pan bar.
- Art sets: nine mount portraits; 19 look portraits and a rider per look (or a layered rig); weapon icons; six element icons; stat icons.
- Moving effects: boss ring, danger marks, edge vignette pulse, ash fade (UI64); mutation fire and lightning on the mount (UI76).
- UI64 is a play view, not a panel screen. It needs the floor (LR230 open) and sprites, so it cannot be composed from kit parts alone.

## Other

- UI74-3 cannot be cropped to shape: content spans 845 and 834 of 902 px; a 0.461 crop keeps 804 (MEASURED, script).
- Worded BACK is under 48 pt on Land view, Loadout upright and Settings: one part, fix once.
- Aside from my first slice: UI78-3_m1 and UI78-4_m1 show land chips "Sunken Marshes" and "Ashen Waste"; zero hits in game-plan/ (MEASURED, rg).
