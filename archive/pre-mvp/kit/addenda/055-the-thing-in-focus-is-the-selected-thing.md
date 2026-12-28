# Addendum 055: the thing in focus is the selected thing

Dec 12, 2026, 9:20 PM MT. Written in words alone by the sample mapper on the lead's order (kp102 of Dec 12, 2026, 8:54 PM MT, 7 (ii)). The lead read its first draft and filled the five places it left open (his sm102 of Dec 12, 2026, 9:09 PM MT): rules 5 to 9 are those picks, in his words.

One topic: what a screen with a detail area shows while a player moves the focus over it with keys or a controller. The plan says where the focus starts, how it moves and where it comes back to; it says of the Pause that the focus stands on the selected tab; it does not say that the thing the focus stands on is the thing the detail area tells. The lead ruled it on Dec 11, 2026, 7:44 PM MT, on a question of floor reader 7. That mail is in no file of the repo: its words are kept by the head of floor reader 7's failing test. This addendum writes the ruling down in the kit, so that the rows of the screens are measured by a line of it. It lays no rule of its own, no setting, no number and no word of the game. Nothing under `game-plan/` or `research/` changes.

## The fact

- The plan on where focus goes, "On tabbed screens (Settings, Store, Outfitter, Codex, Pause), focus starts on the active tab or category rail, moves right/down into the content list or grid, then into the primary action bar (Buy/Equip/Confirm), and finally Back." (`game-plan/GAME-PLAN-settings.md`, l.314).
- The plan on the Pause, LR150, "In Pause put controller focus on the selected tab." (`game-plan/LEAD-RULINGS.md`, l.207).
- The plan on a lock line, "A lock line in a detail area (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the World Map's land tip, the Land view's level panel) opens nothing, so focus stays on the thing" (`game-plan/SCREENS-menus.md`, l.587).
- The plan on the Land view, "Start opens Loadout for the chosen unlocked level." (`game-plan/SCREENS-menus.md`, l.581).
- The lead's ruling fr7r7 of Dec 11, 2026, 7:44 PM MT, on floor reader 7's question Q1, as his test's head keeps it (`tests/app/land-level-panel-follows-the-focus.test.ts`, READ on the cut `70f9d3264fa46b34023b39523bdfcc3f21f10be6`, and its line numbers here are of that tree; the file is not on `main` at `02dfdff035c829feb1a1b9021385ca3a125d15e6`; STATED by that file, not read in the mail). The plan's lines here are numbered as on `main`. The file marks with three dots what it leaves out; the lead says in sm102 what they stand for (rule 7).
- The ground the lead named for it, as the same file keeps it: "His ground: game-plan/SCREENS-menus.md l.499, l.506, l.582 and l.545; game-plan/GAME-PLAN-settings.md l.292, l.314 and l.315; LR243 (2)." (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.10 to l.11).
- His mark, as the same file keeps it: "a new player with keys or a controller passes both before his first ride" (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.3 to l.4).
- The lead's picks of sm102 (his mail of Dec 12, 2026, 9:09 PM MT; in no file of the repo; quoted from the mail as the sample mapper received it): "Each line is MY PICK, logged".
- The rows it serves, of `work/OWED.md`: O3007, O3099, O3261, O3264, O3268, and their kin of the World Map.
- No test and no ride was run for this addendum.

## The rules

1. The rule. The lead's fr7r7 of Dec 11, 2026, 7:44 PM MT: "ONE RULE ON EVERY SCREEN WITH A DETAIL AREA (the Store, the Upgrades, the World Map, the Land view and any other of that kind): with keys or a controller the thing in focus IS the selected thing and the detail area shows it, open or locked. As built is A FAULT." (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.6 to l.8).
2. Confirm. The same ruling: "Confirm on the thing in focus does its deed ...; on a locked thing it opens nothing" (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.8 to l.9).
3. Where the focus stands on no thing. The same ruling: "On a tab, on the action or on Back the detail keeps the thing last in focus." (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.9 to l.10).
4. Touch and the mouse's press. The same ruling: "Tap and click pick as today." (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.10).

The lead's picks of Dec 12, 2026:

5. The mouse's hover takes no rule here. The ruling as kept: "Hover is not ruled" (`tests/app/land-level-panel-follows-the-focus.test.ts`, l.28). The lead's sm102 of Dec 12, 2026, 9:09 PM MT, (a): "HOVER takes no rule of this addendum: the rule speaks of keys and a controller alone; what a hover does today stays as built; no row."
6. The kind. The lead's sm102 of Dec 12, 2026, 9:09 PM MT, (b): "THE KIND is named by the plan itself: the eight detail areas of SCREENS-menus.md l.587 (Store, Outfitter, Loadout, Stable, Codex, Upgrades, the World Maps land tip, the Land views level panel). The Pause is not of the kind: it goes by LR150 and GAME-PLAN-settings.md l.314, and my fr7r7 Q2 holds its tabs." The plan's line and LR150 are quoted under The fact.
7. The deed of Confirm. The lead's sm102 of Dec 12, 2026, 9:09 PM MT, (c): "the three dots of the kept file stand for my own words of fr7r7 (Dec 11, 7:44 PM MT; the stored mail read by me now): Confirm on the thing in focus does its deed (SCREENS-menus.md l.580, l.581, l.584, l.585); on a locked thing it opens nothing (l.587). So the deed on each screen is what those plan lines say and no new list is made". The four lines of `game-plan/SCREENS-menus.md` as they stand on `main`:
   - l.580: "| World Map | Main; Back returns to Main. | Open a land; a locked land shows its lock line in the land tip, in place of the land's action, and opens nothing (LR243); after a first lord win also used for the fog-opening handoff. |"
   - l.581: "| Land view and level panel | World Map; Back returns to World Map with the same land focused. | Start opens Loadout for the chosen unlocked level. A locked level shows `Win the level before` in the level panel, in place of `START` (LR243). |"
   - l.584: "| Store and Stable | Main normally; a returnable shortcut goes back to the calling view. | Store opens Buy; a locked item shows its lock line in the detail area, in place of the price (LR243). Stable opens previews and equips (LR441): an owned mount that is not equipped shows `EQUIP` in the detail area's action place (`menu.stable.equip`); the equipped one shows `Equipped`; a locked mount shows its lord lock line in the detail area, in place of the action (LR243). The horse cloth row is a stepper among the cloths owned, and shows its value with no arrows while one is owned. A change applies from the next ride started (LR441); mounts are not sold. |"
   - l.585: "| Upgrades | Main, Victory or Defeat; Back restores the exact opener. | Open Buy or Refund and return to Upgrades after Cancel. |"
8. Where the focus first lands. The lead's sm102 of Dec 12, 2026, 9:09 PM MT, (d): "as a screen of the kind opens, the detail tells the thing the screen holds as chosen, from its first step. On a screen without tabs the focus lands on that thing: for the Land view my pick of Dec 11, 12:06 AM MT on row O3007 stands (the focus opens on the seal of the chosen level, on entry and on Back from the Loadout); for the Loadout the plans own words (l.582: the mount in focus, or the worn mount when no other has focus). On a tabbed screen the focus starts on the active tab or category rail (GAME-PLAN-settings.md l.314) and the detail tells the chosen thing until the focus stands on a thing; from there rule 3 holds." The plan's words for the Loadout: "the mount in focus, or the worn mount when no other has focus" (`game-plan/SCREENS-menus.md`, l.582).
9. A pressed locked thing keeps the focus (row O3099). The lead's sm102 of Dec 12, 2026, 9:09 PM MT, (e): "THE PLAN ANSWERS IT: l.587, a lock line in a detail area opens nothing, so focus stays on the thing. The focus STAYS on the pressed locked seal. As built (thrown to the first seal, seen by floor reader 6 on main by keys in the four windows) is A FAULT; the cure is the apps builders, a failing test first". The cure is no part of this addendum.

## NOT RULED

No place stands open at this hour. The five places the first draft left open are rules 5 to 9.

## What is UNKNOWN

- Whether `main` at `02dfdff0` holds the rules on any screen: no test and no ride was run for this addendum. Of rule 9 the lead says as built is a fault, seen by floor reader 6 (STATED by his mail).
- The whole words of fr7r7 beyond what the keeping file and sm102 give of them: the mail is in no file of the repo.
- Whether Brandon wants it so: his hand at the play copy with keys and a controller says.
