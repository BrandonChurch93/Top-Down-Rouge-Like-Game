# READING: run_screens_integrator

Written 6:32 PM MT, Mon Nov 30, 2026 (clock read); brought up to date at 6:48 PM MT (clock read) after the lead's answer A17 of 6:40 PM MT (`lead/integrate2/LEAD-ANSWERS.md`, read whole, and N5 and N6 of `lead/integrate2/NEW-SMALL-RULINGS.md`). One file edited: `game-plan/SCREENS-run.md`. 73 edits: 66 of kind A, 1 of kind B (two lines), 1 of kind C (the section), 5 of kind D. Lines 1360 before, 1416 after; no line added by the second pass. `apply.py` run twice on a fresh copy of the lead's file: first `73 edits applied`, second `nothing to do`, exit 0 both times, the file the same to the byte. Base line numbers are used below unless a line says `now`.

What the second pass did, in short: the first 61 edits stand; B01 and A24 carry the lead's changed words; twelve edits are new, A55 to A66, all inside lines, all in the lead's words letter for letter. A02 and A37 were cut differently so the new edits could stand beside them; they put the same words on the page as before. The whole account is the last block of (a). `answer A17` is the lead's answer; `A17` alone is my edit of line 781.

## (a) Every instruction, and what became of it

The words looked for under each ruling, with the base lines that hold them, are in `searched.txt` (made by `searched.py`, 59 blocks; the last eight are for the lead's answer A17). Below: what became of each ruling, and the words searched in short.

- LR334: applied, A06 and A07 (lines 250 and 320, one sentence added to each `Read with` line). Line 1252 already says the HUD boxes are superseded by LR302. Searched: `LR-U5`, `LR302`, `px table`, `superseded`.
- LR335: not applied, no line speaks of the waiting count. Searched: `levelups_waiting`, `+{n}`, `run.card.queue`, `{from} of {to}`, `waiting`, `queued`, `pending` (the hits speak of cards and chests still open at the end of a level).
- LR336: not applied, no line owes a HUD picture at 125% or 150%. Searched: `125%`, `150%` (line 83 only, the Text size rule).
- LR337: not applied, no line draws a cap on the HUD or hides the Pause button on a device. Searched: `key cap`, `controller cap`, `glyph`, `keycap`, `key hint`, `Pause button` (20 lines, all draw it).
- LR338: not applied, no line gives the touch stick's default or place. Searched: `floating`, `fixed`, `touch stick`, `joystick`, `virtual stick`, `thumb`, `103 pt`, `ring appears`.
- LR339: applied, A45 (1163), A52 (1333), A53 (1335), and by answer A17 point 10, A64 (34) and A65 (1321). Left: lines 1170, 1176 and 1326 only describe Option B on the sheet and stand. Searched: `324 L^2`, `225 L^2`, `View choice`, `zoom pick`, `Recommended`, `Option B`.
- LR340: applied, A01 (12) and A25 (856), and by answer A17 point 2, A66 (856, the head: four moments, five captions). Already true: lines 861, 867 and 1312 (two keys, LR313). Searched: `first_chest`, `first-chest`, `three sentences`.
- LR341: applied, A24 (856), with the mouse's part of N6 added by answer A17 point 2. Already true in short: lines 12 and 1312 (`active-device icon`). Line 872: A55, by answer A17 point 3 (N6, LR90). Searched: `Hold to ride`, `run.teach.ride`, `active input`, `active-device`, `mouse`.
- LR342: not applied, no line gives the HUD's values on the first boss warning. Searched: `05:00` (line 922, the list of parked clocks), `first boss warning`, `trace`, `Layout fixture`.
- LR343: already true, line 984 (each `UI54` tile carries the LR102 label over the Borderland Keep sample). Searched: `land-rule`, `land rule`, `Borderland Keep`.
- LR344: not applied, no line says five pictures or one layout. Searched: `five kinds`, `longest name`, `longest boss name`, `one layout`, `boss kinds`.
- LR345: applied, A26 and A27 (911), A51 (1313). Searched: `banner.danger`, `kind word`, `kind label`, `shortened`, `LORD`.
- LR346: applied, A28 (936); rule PN is B01. Line 950 (the list of keys) stands. Searched: `got away`, `run.boss.escaped`, `escaped`.
- LR347: applied, A29 (941), one sentence for the five places (19, 941, 958, 1215, 1315), see (c) 2. Searched: `no extra tile`, `Guarded`, `Level clear`, `LR231`.
- LR348: not applied, no line sets a picture of a plain level boss against a Giant's. Searched: `Giant`, `plain level boss`.
- LR349: point (4) applied, A05 (84) and A08 (400). Points (1), (2), (3), (5), (6): no line (the file has no pick step, no `pick_hold`, no `pick_banish`, and `Held` with a capital stands nowhere). Searched: `pick_hold`, `pick_banish`, `pick step`, `Held`, `Back cancels`, `Back does nothing`.
- LR350: applied, A32 (1006); rule DR is B01. The other helper lines (14, 399, 406, 416, 866) have no hover word. Searched: `on focus/hover`, `hover`, `helper`.
- LR351: not applied, no line. Searched: `key cap`, `trailing end`.
- LR352: already true, line 860 (`+1 XP`, LR234). Searched: `+1 XP`, `LR234`.
- LR353: already true, line 83 (the Text size rule, LR321); A04 adds LR360's exception there. Searched: `48 pt`, `8 pt`, `does not scroll`, `never scroll`.
- LR354: applied, A33 (1007), and by answer A17 point 5, A58 (1016, with the stacked order of N5). Searched: `Banish confirm`, `Cancel` in backticks, `default focus`, `focus on`.
- LR355: applied, A09 (451) and A47 (1280); rule DR is B01. Left: lines 20, 82, 461 and 1356 say the button dims and say nothing against a reason line. Searched: `Redraw (0)`, `Redraw (1)`, `redraw_dim`, `Used this run`, `Redraw`.
- LR356: applied, A11 (571). Left: lines 82, 448, 466 and 1277 give the gold amounts, which stand. Searched: `run.chest.gold`, `run.chest.overflow`, `war chest`, `war_chest`, `overflow`.
- LR357: not applied, no line on Quick Chests. Searched: `Quick Chests`, `Quick`, `skipped reveal`.
- LR358: applied, A10 (453). Left: lines 612 and 654 (Back does nothing, a deliberate Skip) and 627 (the Skip plate) stay true. Searched: `Skip` (48 lines), `tap anywhere`, `LR144`, `card_input_delay_s`.
- LR359: applied, A36 (1034). Searched: `card_input_delay_s`, `0.35`, `first card in focus`, `Not now`.
- LR360: applied, A04 (83), A34 (1023), A35 (1029), A37 (1041), A38 (1043), and by answer A17 point 4, A56 (1042) and A57 (1044). Left by the same point: line 1218 (two and three are the pictures LR360 owes). Searched: `2 to 3`, `two or three`, `ready change`, `no cap`, `Not now`, `Barding`.
- LR361: not applied, no line names the key; lines 600, 612, 643, 654 and 684 show `Continue` on both screens and none says they differ. Searched: `run.evolve.continue`, `Continue` in backticks.
- LR362: applied, A12 (737) and A14 (739). Searched: `Hits taken`, `20015`, `07:42`.
- LR363: applied, A13 (738). Left: lines 25, 1221 and 1297, see (c) 7. Searched: `LR223`, `Build`, `Stats`, `scroll`.
- LR364: not applied, no line gives a notice after a return or a rotation. Searched: `background` (35 lines, all the pictures' backgrounds), `rotation`, `rotat`, `interrupt`.
- LR365: already true, lines 84 and 1052 (the run stays frozen and the banner shows); no line dims `Save and leave`. Searched: `Save and leave`, `Progress cannot be saved`, `Retry save`, `Storage`.
- LR366: applied, A40 (1063) and A41 (1065). Searched: `End the run`, `Restart`, `returns to Leave`, `returns to Pause`.
- LR367: applied, A39 (1053); rule PN is B01. Line 1058 (the words and the key) stands. Searched: `Kept {amount} gold`, `restart_kept`, `Found banner`, `last run`.
- LR368: already true for the rise, lines 1081 and 1316 (`75 / 150`). The prompt's `0 / 150` and the dashes: no line, not applied. Searched: `75 / 150`, `0 / 150` (its seven hits are `150 / 150`), `Revive`.
- LR369: applied, A42 (1080), A43 (1095), A44 (1125, last sentence). Searched: `vignette`, `local dim`, `LR153`, `FALLEN`, `crimson`, `fog`, `tint`.
- LR370: applied, A44 (1125), and by answer A17 point 6, A59 (1120) and A60 (1121). Searched: `CONTROLLER LOST`, `fresh press`, `RESUME`.
- LR371: applied, A20 (793), A22 (798), A49 (1302), and by answer A17 point 7, A61 (830, the strip on Defeat). Searched: `Mount won`, `is open.`, `Weapon revealed`, `Look won`, `look_won`.
- LR372: applied, A20 (793). Searched: `{achievement}`, `achievement`, `of {count}`.
- LR373: applied, A18 (792). The `1,250` of lines 779, 798, 1198 and 1302 is checked sample A and stands. Searched: `Unopened chests`, `1,310`, `1,250`.
- LR374: applied, A02 (28), A03 (82), A15 and A16 (776), A17 (781), A19 (793), A21 (794), A22 and A23 (798), A46 (1198), A48 (1302), A50 (1305), A54 (1359). Beside it, by answer A17 points 8 and 9: A62 (28, `LR26` beside the four buttons becomes `LR151`) and A63 (781, the head and `the four buttons are LR151's`). Left: line 741 (`Next Level` as a focus example, true on levels 1 to 9). Searched: `NEXT LEVEL`, `CONTINUE`, `run.victory.next`, `run.victory.continue`.
- LR375: already true, line 840. Searched: `Giant Boar Raider`, `boss ring`.
- LR376: already true, lines 825 and 1336. Searched: `age-rating`, `age rating`.
- LR377: not applied, no line says how Defeat scrolls on the upright phone. Searched: `scroll frame`, `sample D`, `six damage rows`, `scroll`.
- Rules PN and DR (task B): applied, B01, two new lines after line 87.
- Task C: applied, C01, 44 rows built by `build_table.py` from the draft (its table is lines 9 to 54, not 9 to 52). Two questions are not letter for letter, see (c) 10.
- LR333 (10): applied, D01, one new line after line 86. LR333 (3) and (8): D03 (1154), D04 (1180), D05 (1323), the three lines that give a mark's size. The lines that test a mark whole on screen or clear of the HUD and give no size stand: 875, 893, 899, 918, 954, 986, 1094. Line 1157 stands (it says the `0.60 L` is a diameter). Searched: `mark_paint_outset_L`, `0.47 L`, `0.60 L`, `footprint`, `dodge`.
- LR467: applied, D02 (977), and through LR474 (1), A30 and A31 (976). Thirty-three lines speak of a mark, a lane, a bolt or one of the eight moves (found by pattern; the pattern is not kept as a file); these two were the only ones that put a ground mark under a regular's close strike or shot. The others stand: danger marks or ground marks in general, naming no move (11, 12, 34, 63, 776, 856, 875, 893, 899, 918, 954, 986, 1081, 1094, 1147, 1163, 1210, 1246, 1312, 1324, 1351); a land's own effect (973, 974); the shot in flight as a disk and the Landing circle (1154, 1157, 1323); the captions (868, 981; LR467 (10)); no mark at all (961 a steering lane, 965 a heading); 1180 is D04. Line 63 names a `5.0 L` Bolt lane in the reasons for the view size and names no regular. Searched: `Cantor`, `bolt`, `ground mark`, `telegraph`, `Ram lane`, `projectile`, `LA8`.
- LR472 (1), (2): nothing in the file says otherwise. Searched: `widest`, `grows with` (line 263, the boss nameplate, not a prompt), `locked`, `padlock`, `placeholder`.
- LR473: no line shows a moving preview of a regular or a family reference. Searched: `preview`, `wind-up`, `family`.
- LR474 (1): applied, A30 and A31 (976). Points (2) to (8) name no line of this file.

The lead's answer A17, point by point (second pass). Every string the answer gives in double quotes was checked by script against the edited file: each new string stands once, each old string is gone. The words searched for each point are the last eight blocks of `searched.txt`.

- answer A17 point 1: applied in B01. `(Screen 16, `How long it stays`)` stands for the line pointer in rule PN, and `(`run.card.tool_dim_reroll` and `run.card.tool_dim_used` in `GAME-PLAN-text.md`)` for the two in rule DR. The three kit bullets stay three lines.
- answer A17 point 2: applied. The head of line 856 is A66, its own edit, because A24's `old` does not reach the head; the lead counts it with A24. The mouse's part is inside A24.
- answer A17 point 3: applied, A55 (872).
- answer A17 point 4: applied, A56 (1042) and A57 (1044). A37 now opens at the head of line 1041, since its words and A56's would else stand twice and the second run could not tell them apart; the page reads as before.
- answer A17 point 5: applied, A58 (1016).
- answer A17 point 6: applied, A59 (1120) and A60 (1121).
- answer A17 point 7: applied, A61 (830).
- answer A17 point 8: applied, A62 (28). A02 now stops before `RETRY`, so that the two edits do not overlap; the page reads as the lead asked.
- answer A17 point 9: applied, A63 (781), the head and the added words in one edit.
- answer A17 point 10: applied, A64 (34) and A65 (1321).
- answer A17 points 11 to 16: ruled, no edit; nothing done. Point 16 is for the rows writers.

## (b) Every sentence I worded myself, in full

The lead's words of answer A17, letter for letter, and not listed below: A55 to A66 whole (twelve edits), the two named places in B01 and the mouse's part of A24. Not one word of the second pass is mine.

Letter for letter from the ruling and not listed: A03, A19, A48 (the word `CONTINUE` for `NEXT LEVEL`); A06 and A07 (LR334's sentence, with `LR302` for `LR-U5`, confirmed in `LEAD-ANSWERS.md` A8 point 2); A30 and A31 (LR474 (1)'s words, with `LR467 (1) point 3` for `MW1.3` and the citations added). All the others follow. Where the words are the ruling's, joined or shortened by me, the line says `ruling's words`.

- A01 (LR340, base line 12): Skip caption on the reveal and Collect caption on the summary (LR340)
- A02 (LR374, base line 28): or, on a lord's level, `CONTINUE` per LR374;
- A04 (LR360, base line 83): LR360 amends this for the chest's Evolve or Fuse choice (Screen 21) alone: there three or more ready changes scroll where they do not fit after these give-ups.
- A05 (LR349 (4), base line 84): , except that inside the pick step of Hold or Banish on the Level-up cards it does what the step's `Cancel` does and nothing else (LR349 (4))
- D01 (LR333 (10), LR333 (3), base line 86): - Hit and dodge moments in pictures (LR333 (10), PROPOSAL of Project Planner): In any picture, preview or lesson: a hit moment shows the pivot at least 0.15 L inside the painted footprint; a dodge moment shows it at least 0.40 L outside. The painted footprint is the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side (LR333 (3)).
- D01, note: the head and the last sentence are mine; the middle sentence is LR333 (10) whole; the last is built from LR333 (3).
- B01 (PN, DR (LR346, LR367, LR350, LR355), base line 87): - Passing notices, rule PN (LR346, LR367; PROPOSAL of Project Planner): A notice that passes on its own is drawn in `ribbon.caption`, one at a time. It stays `found_weapon_banner_s` (4.0 s) and fades over 0.4 s (Screen 16, `How long it stays`). It never takes focus and never stops the clock. Two that arise together are shown in the order they arose. A boss warning or a boss bar that needs the place takes it at once and the notice is not brought back. The rows that use it: LR346 (`{boss} got away.`, Screen 18) and LR367 (`Kept {amount} gold from the last run.`, Screen 22). / - A dimmed control says why, rule DR (LR350, LR355; PROPOSAL of Project Planner): Any dimmed button that the player could expect to work carries one reason line under it, as the hand's tools already do (`run.card.tool_dim_reroll` and `run.card.tool_dim_used` in `GAME-PLAN-text.md`). The rows that use it: LR350 (the hand's dimmed tools, Screens 4 and 20) and LR355 (the chest's dimmed Redraw, Screen 5).
- B01, note: both bodies are the ruling's words, with the two named places of answer A17 point 1 (the lead's words) where the ruling had file-and-line pointers. Mine: the two heads and the two sentences that begin `The rows that use it`.
- A08 (LR349 (4), base line 400): , except that inside the pick step of Hold or Banish Back does what the step's `Cancel` does and nothing else and never closes the hand (LR349 (4))
- A09 (LR355, base line 451): with the reason line `Used this run` (`run.chest.redraw_dim_used`) under it; if unspent but no other legal rank distribution exists, it dims at `Redraw (1)` with `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) under it (rule DR, LR355)
- A10 (LR358, base line 453): the plated Skip button is drawn on every reveal and holds focus (`LR144` stands), and a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`; on a choice and on the summary only the buttons act, and a tap elsewhere does nothing (LR358);
- A11 (LR356, base line 571): The summary's gold is one number, `+{amount}` (`run.chest.gold`), the sum of every source. Each extra is told once, where it arises: an overflow by its item, in the place of that item's rank line (`run.chest.overflow`); a war chest by one line under the number, `War chest: +{amount}` (`run.chest.war_gold`). A plain chest shows the number alone (LR356).
- A09, A10, A11, note: ruling's words; `The summary's gold` for `The chest summary's gold`, and the new keys named without their rooms.
- A12 (LR362, base line 737): live damage per weapon unfilled in its picture and show Hits taken as a dash (LR362)
- A13 (LR363, base line 738): only where they miss at LR223 sizes, in whole rows with one cut row; rows and text never shrink (LR363)
- A14 (LR362, base line 739): Hits taken shows a dash with the `Layout fixture: values not modelled` label (`LR102`) until the hits of seed 20015 at 07:42 are read from its trace (LR362)
- A15 (LR374, base line 776): on every lord's level the main button reads `CONTINUE` (`run.victory.continue`), where it never opens a level (LR374): on the first defeat of a lord in Lands 1 to 7, `CONTINUE` opens the `Mount won` screen (`game-plan/SCREENS-menus.md`) and then the World Map with fog lifting on the next land; on the first defeat of the Dawn Archon (Land 8 level 10), `CONTINUE
- A16 (LR374, base line 776): ; a replay goes straight to the World Map
- A17 (LR374, base line 781): on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374
- A18 (LR373, base line 792): One fixture shows the line: sample A with one unopened one-item chest, `Unopened chests 60`, total 1,310, the tile labelled by `LR102` because the sum is not a checked sample (LR373).
- A20 (LR371, LR372, base line 793): `Mount won: {mount}`, `{land} is open.`, `Weapon revealed: {weapon}` with its price line, and `Look won: {look}` stand in one strip directly under the title and the header's values: above the gold lines on the upright phone, at the head of the left column on the two-column shapes. They are never in the scrolling rows. Each is one line in `name` (18 pt, gold); the price line is in `small`. No cap on their number (LR371). `{achievement}: {done} of {count}` lines are detail: all of them, no cap, in `small`, after the gold lines, in the rows that scroll; a look that an achievement pays is a thing won and stands in the strip (LR372).
- A20, note: ruling's words of LR371 and LR372, joined; the Why sentences left out.
- A21 (LR374, base line 794): on levels 1 to 9 or `CONTINUE` on every lord's level (primary gold, LR374
- A22 (LR371, LR374, base line 798): show the things won (`Mount won: Giant Boar` and `Blackwood Weald is open.`, noting `CONTINUE` leads into `Mount won` per `LR26` revised and LR374) or `Weapon revealed: Pyre Nova` (`LR23`) in one strip at the head of the left column, directly under the title and the header's values (LR371),
- A23 (LR374, base line 798): (or `CONTINUE` on a lord's level, LR374)
- A24 (LR341, base line 856): icon of the device last used (touch, the ring and knob; keyboard, the `W` `A` `S` `D` caps; controller, the left stick in the glyph family the Settings row names; a mouse press counts as the keyboard's, so the caps show and no mouse icon is drawn; it changes at once when the player changes device; LR341; the mouse's part is a PROPOSAL of Project Planner, Nov 30, 2026
- A24, note: from `a mouse press` to `is drawn;` and from `; the mouse's part` on are the lead's words (answer A17 point 2, N6); the rest is mine from LR341.
- A25 (LR340, base line 856): two captions, each where its control is: `run.teach.first_chest` on the reveal beside Skip and `run.teach.first_chest_collect` on the summary before Collect (LR340)
- A26 (LR345, base line 911): word
- A27 (LR345, base line 911): , on its own row above the name. The warning is the kit part `banner.danger`; the name is never shortened and never under its size; the room grows, then wraps to a second line (LR345).
- A28 (LR346, base line 936): stands where the boss's name stood on its bar, in `ribbon.caption`, as the bar empties, and follows rule PN (LR346);
- A29 (LR347, base line 941): Read with LR347 of Nov 30, 2026: Guarded and Level clear get a composed computer picture, as every screen does (LR231); the words `no extra tile` here, in the redraw list, in this screen's computer layout line, in the coverage table and in brief G speak of generated tiles only.
- D02 (LR467 (1), LR467 (2), base line 977): the Cantor's cardinal bolts and parallel staggered Ram lanes; a regular Cantor's bolt has no ground mark before release (LR467 (1) point 4) and its wind-up is the warning (LR467 (2)), and the Ram lane stays (LR467 (1) point 2); LR467 follows Brandon's words of Nov 30, 2026
- A32 (LR350, base line 1006): the four tool helper lines are always visible, on every device, and a dimmed tool shows its reason in the helper's place, so Reroll shows `No choices to redraw` (`run.card.tool_dim_reroll`) there (rule DR, LR350)
- A33 (LR354, base line 1007): the confirm opens with `Cancel` in focus, cancel left and confirm right (LR354);
- A34 (LR360, base line 1023): The choice shows every ready change and `Not now`, with no cap (`game-plan/GAME-PLAN-exact-rules.md` D3). One or two ready changes are shown whole without scrolling at every text size on every shape; a miss there is a layout fault. Three or more are shown whole wherever they fit after the give-ups of LR321 (3); where they do not, the cards scroll along their own run (down where they are stacked, across where they stand side by side), whole cards with one cut card to show there is more, and `Not now` with its helper stays fixed outside the scroll (LR360).
- A34, note: ruling's words, with `LR321 (3)` for `RULINGS-3 T1 point 3` (confirmed in `LEAD-ANSWERS.md` A8 point 2) and the file's path for `exact rules D3`.
- A35 (LR360, base line 1029): The fixture for three ready changes is this sample build with Barding carried, which adds a third card and needs no new number (LR360).
- A36 (LR359, base line 1034): The choice opens with the first card in focus, as the hand does. On this choice only, a press that lands inside `card_input_delay_s` is ignored and starts the delay again, so the choice arms only after 0.35 s without a press (`build check`, LR359).
- A37 (LR360, base line 1041): every ready change as a vertical card, side by side (three or more scroll across only where they do not fit, LR360
- A38 (LR360, base line 1043): three or more scroll down only where they do not fit, LR360
- A39 (LR367, base line 1053): `Kept {amount} gold from the last run.` (`run.pause.restart_kept`) is a passing notice (rule PN) at the place of the Found banner, as the restarted level opens at `0:00`; where the level also has a Found banner the kept line goes first (LR367)
- A40 (LR366, base line 1063): : on the Leave prompt and the Restart confirm it returns to Pause, and on the End the run confirm it returns to Leave (LR366;
- A41 (LR366, base line 1065): The End the run confirm takes the Leave prompt's place over the dimmed Pause, and the Restart confirm stands over the dimmed Pause (LR366).
- A42 (LR369, base line 1080): vignette at the screen's edges only: nothing is tinted within 4 L of the rider's ground pivot and, at its strongest, at the edge, the ground still shows (LR369; its strength is a `build check`);
- A43 (LR369, base line 1095): (the edge vignette of LR369 is not a fog; the panel stands where `LR153` puts it, with its own local dim)
- A44 (LR370, LR369, base line 1125): Over a hand, a chest or Pause it is the same prompt in the same place as over live play (`LR153`): what is under it keeps its choices, its focus and its layout and is drawn dimmed as a whole, as any screen under a prompt; over live play the dim stays local (LR370). CONTROLLER LOST has no vignette (LR369).
- D03 (LR333 (3), LR333 (8), base line 1154): on its card, painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side; what the player sees is tested on that painted footprint, LR333 (3) and (8))
- A45 (LR339, base line 1163): The pick is made: Option B, `324 L^2` (LR339); the sheet stands as the record of what he chose from.
- D04 (LR333 (3), base line 1180): in `UI50` as it stands (no foreshortening; top-down view); LR333 (3) paints every floor mark that can hurt the rider as the card's shape grown outward by `mark_paint_outset_L` (0.47 L) on every side.
- A46 (LR374, base line 1198): `CONTINUE` in place of `NEXT LEVEL` on a lord's level (LR374),
- A47 (LR355, base line 1280): , with its reason line `Used this run` under it (LR355),
- A49 (LR371, base line 1302): , in one strip at the head of this column, directly under the title and the header's values (LR371),
- A50 (LR374, base line 1305): on levels 1 to 9 (routes to next level Loadout) or `CONTINUE` (`run.victory.continue`) on every lord's level (`Mount won` -> World Map on first defeat of lords 1 to 7, `Gryphon` -> ending and credits -> open World Map on Dawn Archon per `LR26` revised, or straight to the World Map on a replay; LR374
- A51 (LR345, base line 1313): `LORD` on its own row above `Castellan Vane`, LR345;
- D05 (LR333 (3), base line 1323): (the card's size; painted grown outward by `mark_paint_outset_L`, 0.47 L, on every side, LR333 (3)),
- A52 (LR339, base line 1333): Of the two forward-looking sign-off items below, the first is settled (LR339) and the second remains
- A53 (LR339, base line 1335): picked. Brandon, about 12:24 PM MT, Nov 29, 2026: "Pick the Recommended view size for the Round 5 run screens" (STATED, `PLAN.md`). That is Option B (`324 L^2`, recommended baseline) of the three shown on computer (`1920x1080`) and upright phone (`1179x2556`), beside A (`225 L^2`) and C (`400 L^2`); LR339 is the record of the pick
- A54 (LR374, base line 1359): the main one reads `NEXT LEVEL` on levels 1 to 9 and, by LR374, a PROPOSAL of Project Planner, `CONTINUE` on a lord's level, where it
- C01: the head and the two sentences are the task's, in `section_c.md`; the questions are the draft's.

## (c) What does not fit

Second pass. Items 1 to 15 are the first pass's, each with what the lead's answer A17 made of it. Nothing of them is open. Items 16 to 18 are new and small.

1. The lines move: three new lines in the kit list (D01 after line 86, B01's two after line 87) push base lines 88 to 1339 down by 3, and section C pushes 1340 to 1360 down by 56. Ruled, answer A17 point 1: the three kit bullets stay three lines, the lead makes a line map for every file, and no plan file holds a file-and-line pointer, so B01's two pointers are named places now. The rulings' own pointers (`:892`, `:936`, `:1080`, line 1095) are in the rulings, not in the plan; LEAD-RULINGS rows keep the numbers of the plan before the edits (point 16).
2. A29 reads the five `no extra tile` places as speaking of generated tiles only. Ruled, point 11: the reading is the lead's now; A29 stands.
3. The mouse on `Hold to ride`. Ruled, N6 and points 2 and 3: a mouse press shows the keyboard's caps (in A24), and line 872 lets the mouse steer only where `mouse_control_mode` is `steer` (A55).
4. Lines 1042 and 1044 said `2 to 3` cards. Ruled, point 4: they take A37's words (A56, A57). Line 1218 stands.
5. Line 1016, the stacked `Banish` and `Cancel`. Ruled, N5 and point 5: side by side with cancel left; where stacked, `Banish` above `Cancel` (A58).
6. Lines 34 and 1321, the sheet's purpose. Ruled, point 10: each gains the pick (A64, A65).
7. Lines 25, 1221 and 1297, `single-column scroll`. Ruled, point 12: they stand.
8. Lines 1120 and 1121, `RESUME`. Ruled, point 6: any fresh click or tap (A59, A60).
9. Line 830, `Weapon revealed` on Defeat. Ruled, point 7: the strip stands on Defeat too (A61).
10. Table C, the two scripted changes to the draft's questions and the separator row. Ruled, point 13: stands as built.
11. Line 28 cited `LR26` for the four buttons. Ruled, point 8: `LR151` (A62).
12. Line 781's head and line 856's `Four ... captions`. Ruled, points 9 and 2 (A63, A66).
13. D02 quotes nothing of Brandon. Ruled, point 14: stands; the lead runs `verify_quotes.py` on the merged copy.
14. Rule DR's pointers into the text file. Gone, point 1: the two keys are named and no line number is written.
15. `check_text.py` rewrites `game-plan/model/check_text_output.txt` in my copies. Ruled, point 15: the lead makes the `model/*_output.txt` files again on the merged copy.
16. The count. The lead's answer speaks of two changed edits and eight new ones; my script has twelve new edits, 73 in all. The difference is only how they are cut: one edit a line (points 4, 6 and 10 are two lines each), and the head of line 856 as its own edit (A66) beside A24. The lines changed are the lead's and no others: a diff of the file after the first pass against the file now shows lines 28, 34, 89, 90, 784, 833, 859, 875, 1019, 1045, 1047, 1123, 1124 and 1324 (now), which are base lines 28, 34, B01's two, 781, 830, 856, 872, 1016, 1042, 1044, 1120, 1121 and 1321.
17. A02 and A37 are not the edits the lead ran. A02 stops before `RETRY` and A37 opens at the head of its line. Each puts the same words on the page as before; the diff of item 16 shows no other line. They changed because the script refuses two edits that overlap, and refuses a `new` that stands twice.
18. Line 872 (A55) names `game-plan/GAME-PLAN-settings.md` and cites no LR number, as the lead's words have it. `NEW-SMALL-RULINGS.md` says a plan line under a small ruling cites the row it hangs from and says `PROPOSAL of Project Planner, Nov 30, 2026`; for N6 that is done in line 856 (A24), not in 872. MEASURED by me in the copy's settings file: `mouse_control_mode` stands there with `off` as shipped and the values `off`, `steer`, `face` (line 49), and the mouse-alone route cites LR90 (line 205).

## (d) Every UNKNOWN an edit leans on

- A12, A14: the hits of seed 20015 at 07:42 are not read from a trace; the dash stands until they are (LR362).
- A18: the sum 1,310 is the drafter's, not a checked sample (LR373).
- A20: the rooms of the result lines in the text file are not measured; owed to the layout (LR371).
- A34, A35, A37, A38: whether three ready changes fit on each shape after the give-ups is not measured (LR360).
- A36: 0.35 s without a press is a `build check` (LR359).
- A42: the vignette's strength is a `build check` (LR369).

## Numbers that `numbers_check.py` leaves over (10, in 5 edits)

The twelve new edits and the changed words of B01 and A24 are checked against the point of answer A17 they come from (and N5 or N6); none of them leaves a number over.

- A04, `21`: Screen 21, this file's own heading.
- B01, `18`, `22`, `4`, `20`, `5`: the numbers of the screens that use the two rules, from this file's headings. (`:895` is gone with the pointer; `16` of `Screen 16` is in answer A17 point 1.)
- A29, `30` and `2026`: the date of the ruling, in COMMON's `Read with LR<n> of Nov 30, 2026` form.
- A45, `324 L^2`: the file's way of writing the ruling's `324 square L` (lines 34, 1170, 1335).
- A53, `2026`: the year of Nov 29, from the heading of `PLAN.md` line 513.

## Lines that moved (made by `moved_lines.py` from `changes.diff`; whole list in `moved_lines.txt`)

60 base lines changed in place (51 after the first pass; the second pass changed nine more, base lines 34, 830, 872, 1016, 1042, 1044, 1120, 1121 and 1321, and changed 28, 781 and 856 again) and kept their number or moved with their run. The second pass added no line, so the list is the same as before. New lines with no base line, by their new numbers: 87, 89 to 90, 1343 to 1395. Base lines 1 to 86 did not move.

- 87 -> 88
- 88 to 1339 -> 91 to 1342 (each line plus 3)
- 1340 to 1360 -> 1396 to 1416 (each line plus 56)

## Checks (base, then the copy after the script; all with `nice`)

Run again after the second pass, on a new copy of the lead's files (no pictures):

- `apply.py` on a fresh copy of the lead's `game-plan/SCREENS-run.md`: `73 edits applied; lines 1360 before, 1416 after`, exit 0; second run `nothing to do, all 73 edits are already in place`, exit 0, the file the same to the byte; `--check-only` on that copy says the same and exits 0. `edits.json` and `EDITS.md` came out the same from both first runs.
- The lead's quoted strings of answer A17, by script: every new string stands once in the edited file, every old string it replaces is gone.
- `check_build.py`: exit 0 before and after, same output, last line `PASS: arithmetic and source-row checks only.` It does not read this file.
- `check_text.py`: exit 1 before and after, same output (`ERRORS: 1`, `menu.codex.tab_bestiary`). Not mine. It is the only one of the six that reads this file.
- `style_check.py`: exit 0; 1417 lines, 280398 bytes. `verify_quotes.py`: exit 0; 5 quoted strings, 0 not found.
- `numbers_check.py`: 153 numbers looked at, 161 citations set aside, 10 left over, listed above.

Not run again in the second pass, since none of them reads this file; as the first pass found them:

- `check_catalogue.py`, `check_weapons.py`: exit 0 before and after, same output.
- `check_feel.py`: exit 1 before and after, same output (5 art files missing in the copy, which holds no pictures). Not mine.
- `check_settings.py`: exit 1 before and after, same output (it calls `git show`, and the copy is no repo). Not mine.
