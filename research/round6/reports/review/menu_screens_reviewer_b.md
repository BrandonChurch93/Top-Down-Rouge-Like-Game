# menu_screens_reviewer_b: decision 4, screens UI41 to UI50

Nov 29, 2026, about 2:40 PM MT. Tiles opened from `tdr/references/drafts/round-5/` (stamped JPEGs; the `clean/` and `prompts/` folders the brief names are not on this machine, so every size below is measured on the stamped tile and converted). Phone assumption: upright phone 393 x 852 pt (the plan's own room unit, `game-plan/GAME-PLAN-text.md` line 12), picture width in the tile = 393 pt.

## Verdict

- UI41 Stable: change (PROPOSAL). Names are right; add the element word before each stage name (Fire, Storm, Steel, Frost, Holy, Blight), add one line that mounts change looks, not stats, and set the phone trigger text at the plan's 14 pt (measured about 11 pt).
- UI42 Armoury: keep on computer and iPad; change the phone (PROPOSAL): recipe and found-where lines measure about 8 to 9 pt, under Apple's 11 pt floor; give the detail pane the lower half of the screen.
- UI43 Bestiary: change (PROPOSAL). Add a count header (`x / 176`), a land filter or land rows, and on the phone more than 15 slots a page; 176 entries in 3 by 5 pages is about 12 screens of scrolling with no way to jump. Entries themselves keep.
- UI44 Achievements: keep the words (match the plan exactly); change the reward previews (PROPOSAL): seven of nine are the same red knight at thumbnail size, and the three dye rewards do not show the dye.
- UI45 Prompts: keep (PROPOSAL); words and amounts match the plan. Small change: the lock tip should name the thing locked (Giant Boar) above `Beat Castellan Vane`.
- UI46 Win and ending: keep the mount-won and map frames; draw again the ending and credits (m4, m5) once the plan has words: today they are a title and an empty scroll (plan gap, not a picture fault).
- UI47 Kit swatch: keep (MEASURED by eye against UI17-1: same iron, gold, seal, parchment). It drops the seal and leaves from the land plate and the weapon card; say so to Brandon rather than let him find it.
- UI48 Resume: change the phone (PROPOSAL): slot captions and the boss-restart line measure about 9 to 10 pt against the plan's 16 pt room for `menu.resume.boss_note`.
- UI49 Size check: keep (MEASURED by the README's code). Flag to Brandon that at his picked size the knight on the phone is about 15 percent of the screen width and reads smaller than the Heavy and the elite beside him.
- UI50 View choice: keep; already settled by his pick of Nov 29. The stamp does not carry `picked by Brandon, Nov 29` although the README says it does (MEASURED by eye).

## Evidence

UI41 (`UI41-1 - 1440x964.jpg`, `UI41-3 - 601x1686.jpg`). Six rows read Blazing Hooves (2 lit), Stormcrest (2 lit), Forged Plate, Frost Breath, Halo, Blight Veins (0 lit): every name is one of Project Planner's eighteen of Nov 28 (STATED: `tdr/PLAN.md` line 476, the list made after Brandon's words on line 424, "we gotta rename those mutations"). Correction to the task message: LR73 holds boss signatures, not the mutation names (STATED: `game-plan/LEAD-RULINGS.md` line 99). Lit stages match the stall picture: flame at the hooves, lightning in mane and tail (MEASURED by eye). Locked mounts show `Beat Castellan Vane / Borderland Keep • Level 10`, no price or coin anywhere (MEASURED by eye), so `earned, not sold` holds. The ninth slot is a dark rider shape labelled `The ninth mount`, the plan's word (`menu.stable.ninth`, GAME-PLAN-text.md line 475). The trigger lines are the plan's words (lines 478, 479, 486). Gaps against SCREENS-menus.md `### UI8-1: old Stable`: it asks to `Use line name Steel, then stage name` and for a `no-stats-difference promise`; neither is on the tile (MEASURED by eye). Phone text: the trigger lines have a cap height of about 13 tile px in a 601 px-wide, 1500 px-tall picture, so about 0.6 to 0.65 pt per px, about 8 pt cap, about 11 pt type (MEASURED by an enlarged crop with a ruler, `menu_screens_reviewer_b/crop_ui41_3_stage.png`), against the plan's room of 14 pt. On the phone the locked mounts are drawn in full colour with the knight up; only the ninth is a dark shape. That is the plan's rule (a lock is a padlock and a condition), and it shows the prize, as a collection should.

UI42 (`UI42-3 - 1188x722.jpg`). State 1: `Not yet found / Found on Borderland Keep • Level 5`; state 2: `Revealed. Buy it in the Store or Loadout.` Both are the plan's words (GAME-PLAN-text.md lines 505, 510, 511), and the two states read apart (a lock tile, then a lit Pyre Nova icon with a gold focus). The phone picture is about 198 tile px wide (2.0 pt per px); the recipe lines and the found-where line are about 2 to 3 px of x-height, so about 8 to 9 pt type (MEASURED, enlarged crop, plus or minus about 2 pt because the tile is downsampled about 6 times). The plan's room is 16 pt (line 510).

UI43 (`UI43-1 - 1786x1038.jpg`, `UI43-3 - 1786x1234.jpg`, crop `ui43-3_grid_x5.jpg`). Six states as the test asks; the lore is word for word from `ENEMIES-rosters.md` lines 53, 129, 157 and `ENEMIES-lords.md` line 48 (MEASURED by text search). No `SLAIN` line: the README names that gap (no checked kill count in Saves A or B). Grid: 15 visible slots on every shape, 5 x 3 on the computer, 3 x 5 on the phone (MEASURED by count), with a scroll bar and no count, no land grouping and no filter. 176 / 15 is 11.7 pages (MEASURED, arithmetic). SCREENS-menus.md `### UI15-1` itself proposes `land grouping`. Phone sizes: picture 204 px wide (1.93 pt per px); grid cells about 55 px = about 106 pt square, tappable well above Apple's 28 pt floor; the tab words are about 4 px cap, about 11 pt; the class words (HEALTH LIGHT) are about 7 to 8 pt (MEASURED with `texth.py` and crops). On the computer five slots a row leaves most of a 1920 screen to the entry pane; the grid could hold three times as many.

UI44 (`UI44-3 - 692x1814.jpg`). Nine tasks; every task line matches GAME-PLAN-text.md lines 905 to 913 word for word, rewards match SCREENS-menus.md's table (MEASURED by reading). Progress reads `3 of 80` (`menu.achievements.progress`), while `achievement.progress` (line 904) says `{done} / {count}`: a plan conflict, not a picture fault. Phone shape 692 x 1499 = 0.462 (MEASURED), true to the phone. Body text about 12 to 13 pt, readable. The reward column: seven thumbnails are the red knight on the bay horse with small helm changes; Obsidian Ember dye and Galaxy dye and Many-coloured dye are not shown as a dye swatch (MEASURED by eye).

UI45 (`UI45-3 - 1964x682.jpg`). `ABANDON THIS RUN?`, `You keep 266 gold. No survival or clear bonuses.`, Pyre Nova at 400 with `menu.store.found_note`, `REFUND UPGRADES?` with 2,260 and the saved-run line, lock tip `Beat Castellan Vane / Borderland Keep • Level 10` with BACK (MEASURED by reading; words per GAME-PLAN-text.md lines 310 to 312, 431 to 433, 457). Each prompt sits over its parent dimmed, so the parent and return are clear. Amounts come from the saves; `checked` is as the README states, not re-derived here (UNKNOWN).

UI46 (`UI46-1 - 1786x978.jpg`). MOUNT WON / GIANT BOAR / CONTINUE; map with fog over lands 3 to 8 and Blackwood Weald clearing; MOUNT WON / GRYPHON; ending frame `DUSK KNIGHT, CONTINUE`; credits with an empty scroll; map of eight lands at 10/10 with no fog (MEASURED by eye). Words match lines 338 to 343. The README states the ending prose and credit names are UNKNOWN in the plan. Brandon asked for a game that feels "really awesome"; an ending that is a title over a painting is the likeliest thing here to read as unfinished.

UI47 (`UI47-1 - 1440x869.jpg` against Round 4 `UI17-1 - 1671x1033.jpg`). Same riveted dark iron, gold rims, crimson wax seal, parchment weapon card, gold serif (MEASURED by eye, side by side). Second wallet (blue gem 36) removed, as the test asks. Changes he did not see on UI17-1: the land plate has lost its seal and leaves; the weapon card has lost its seal; the level badge has moved from the experience bar to a seal by the health bar (LR57, a working pick, not his).

UI48 (`UI48-3 - 1188x598.jpg`, crop `ui48_3_zoom.jpg`). Borderland Keep, Level 4, Saved time 04:30, six weapons and four relics with rank pips; state 2 adds `This fight restarts at its warning. The boss returns at full health.` in amber, the plan's words (line 303). The states read apart. Picture 172 px wide (2.28 pt per px); captions and the boss line are about 3 px cap height, so about 9 to 10 pt type (MEASURED, plus or minus 2 pt), against the plan's 16 pt room.

UI49 (`UI49-3 - 692x1622.jpg`). Labels read 96 px body, Fodder 53 px, Heavy 101 px, elite 130 px, boss 178 px, lord 212 px at 96.4 px per L (MEASURED by the README's code; consistent with the drawn labels). The README states the knight's full sprite is 175 x 120 px against the plan's 165 x 91. On the phone picture the mounted knight is about 80 of 692 tile px wide, about 12 to 15 percent of the screen width (MEASURED by eye on the tile).

UI50 (`UI50-1 - 1786x655.jpg`, `UI50-2 - 1786x733.jpg`). Same scene, crowd and moment in all three; labels name A Close 225, B Balanced 324 (Recommended), C Wide 400 with px per L and counts (MEASURED by reading). No `picked by Brandon` mark visible on either tile, though the README (line 16) says they carry it. The option is called `Balanced` on the label while Brandon's word was `Recommended`: harmless, but one name is better.

## Competitors and guidelines

- Vampire Survivors Bestiary: a scrollable numbered list; the header shows `the number of unique enemies ever defeated` and the maximum; each entry shows times defeated, looks and variants, description, HP, Power, Speed, resistances, skills, stages where it appears; unmet enemies show a number with the name dashed out ([Vampire Survivors Wiki, Bestiary](https://vampire.survivors.wiki/w/Bestiary)). UI43 does better on art and lore (painted portrait in its land, two sentences per entry), worse on the count header, the kill count and a way to find an entry.
- Vampire Survivors Collection: unused items show a question mark, with a slot background by item type, and the menu has a Filter such as `By Version`; 512 items in all ([Vampire Survivors Wiki, Collection](https://vampire.survivors.wiki/w/Collection)). Supports adding a filter by land to UI43 and a section filter (UI42 already has four).
- Vampire Survivors Unlocks: achievements, `displayed as Unlocks in-game`, unlock items, characters, stages; some stay hidden until a prerequisite is found ([Vampire Survivors Wiki, Achievements](https://vampire.survivors.wiki/w/Unlocks)). Whether the menu shows progress bars is not stated (UNKNOWN). UI44 shows the exact task, a bar and the reward on every row; on what that page states, it shows more than they do.
- Survivor.io pets: got from Pet Chests, three a day by ads or 300 and 2,680 gems ([One Chilled Gamer](https://onechilledgamer.com/survivor-io-pet-guide/)); each pet has its own ATK and HP ([mTurboGamer](https://mturbogamer.com/2023/04/survivor-io-pets-guide-how-to-get-level-up-evolve-revive/)); the pet list sorts by type ([Clashiverse](https://clashiverse.com/survivor-io-xeno-pets-tier-list/)). UI41 does better on fairness (earned from a lord, no price, no stats), which matches Brandon's rule; it lacks the sort, but nine mounts do not need one.
- Apple HIG: minimum control size 28 x 28 pt, default text 17 pt, minimum text 11 pt on iOS ([Apple, Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility)). UI42, UI43 class words and UI48 phone captions sit under 11 pt; every tap target I measured is well over 28 pt.
- Not opened in time: Vampire Survivors results screen, Survivor.io collection screen (UNKNOWN).

## Against my own verdict

- Text sizes are measured on stamped tiles shrunk about 6 to 7 times; plus or minus 1 tile px is plus or minus about 2 pt, so the 8 to 10 pt figures could be 11 to 12 pt in the originals. The pictures are drafts; the build sets type from the plan's rooms, not from the painting, so small painted type may not matter at all.
- A count header and land filter on UI43 are plan additions, not faults in the drawing; the sheet's test was only `sample data replaced by plan data`, which it passes.
- Same-looking reward thumbnails on UI44 may be right at thumbnail size: the looks really are close variants of one knight, and the Store and Outfitter show them big.
- The small knight on UI49 is the plan's number and his pick; raising it is reopening a choice he has made.

## Unknown

- Original resolution text sizes (clean WebP originals not on this machine).
- Whether UI45 amounts were checked against `BALANCE.md` section 10 (README says so; not re-derived).
- Competitor results screens and Survivor.io collection layout (pages not opened in the time).

## Files

- `planning-workspace/menu_screens_reviewer_b/crop_ui41_3_stage.png`, `ui43-3_grid_x5.jpg`, `ui48_3_zoom.jpg` (enlarged crops used to measure); `texth.py` (row measure).

## Five things Brandon is most likely to object to

1. UI43: 176 entries behind a 15-slot page with no count and no land filter; on a phone about 12 screens of scrolling.
2. UI46 m4 and m5: the ending and the credits are a title and an empty scroll.
3. UI44: reward previews that all look like the same knight; dye prizes that show no dye.
4. UI48, UI42 and UI43 on the phone: words painted at about 8 to 10 pt.
5. UI41: rows name the stage only, not the line (Fire, Storm and so on), and nothing says mounts give no stats.
