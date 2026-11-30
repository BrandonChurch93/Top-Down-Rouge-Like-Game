#!/usr/bin/env python3
"""Builds rows_later.md: the sixth group, rulings of the lead made after the other five groups were numbered.

They stand after the screens rows so that no number already written into a script moves (the lead's ruling I6).
Every word comes from ../lead/RULINGS-3.md and ../lead/RULINGS-4.md. Nothing is researched here.
  LR-T1  text size 125% and 150% (T1 of RULINGS-3.md)
  LR-T2  R4-1 of RULINGS-4.md: the knight plate's blind question and its pass line (Q2)
  LR-T3  R4-2: one coded edge pair on every body and land (Q5)
  LR-T4  R4-3: G23, where the rider's hurt circle sits, an open gap with a working rule
  LR-T5  R4-4: LR229 point 5, the worked example of Q1
  LR-T6  R4-5: second-pass items (Q1, Q7, C1 take 2)
  LR-T7  R4-6: text fit, TF1 to TF7
  LR-T8  R4-7 is the strips drafter's row on the cue list; it comes from that drafter's folder, not from here.
  LR-T9  RULINGS-5.md Parts 1 and 7: the tell keys, TK1 to TK21
  LR-T10 RULINGS-5.md Part 2: the reference chat's second mail (Q8 to Q11, icons, AT93-1 moment 7)
  LR-T11 RULINGS-5.md Part 3: the text tools, TT1 to TT5
  LR-T12 RULINGS-5.md Parts 4 and 6: the compose tool and the layout library (CT1, CT2, L1 to L17)
  (Part 5 of RULINGS-5.md, CU1 to CU9, is in LR-T8.)
Run: python3 make_rows_later.py   (writes rows_later.md beside this file and checks its form)
"""
import os, re

L = 'research/round7/lead/'
R3 = '`' + L + 'RULINGS-3.md`'
R4 = '`' + L + 'RULINGS-4.md`'
R5 = '`' + L + 'RULINGS-5.md`'
MAIL = '`' + L + 'mail/REF-CHAT-0202.md`'
NOCOMP = 'Vampire Survivors and Survivor.io: UNKNOWN, not looked for.'
END = 'PROPOSAL of Project Planner.'
ROWS = []
def row(lr, topic, ruling, why):
    ROWS.append((lr, topic, ' '.join(ruling), ' '.join(why)))

row('LR-T1', 'Text size 125% and 150%: what scales, how a screen answers, how it is checked', [
 '(1) What scales: reading text, which is every word set in mixed case: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text. What does not: a label set in capitals on a control or a bar (buttons, tabs, header titles), the title lettering, and the HUD\'s numerals and name plate. A badge is not such a label: every badge grows, and its plate with it (LR-T12 (4)). The flag is carried by the layout role, not by the typeface style.',
 '(2) How a screen answers, in this order: a row or card grows in height; a pair of controls side by side stacks; a line wraps to a second line. Never: smaller type, an ellipsis, an overlap, a touch rectangle under 48 by 48.',
 '(3) A screen that offers a choice (level up, chest, a prompt) shows every choice without scrolling at every text size on every shape. To make room the layout gives up, in order, spare padding down to 8 pt, then the card picture down to 48 pt. If it still misses, the writer reports it; type is not shrunk.',
 '(4) The check: the compose tool runs every layout at 1.25 and 1.5 on all four shapes; a miss is a layout fault. Pictures at 150% are kept for the upright and the sideways phone of the level-up hand, the chest summary, Pause, one Settings group, the Store and one prompt, on one board for Brandon.',
 '(5) A trial when the layouts exist: the same six screens with button labels scaled too. If all pass on the four shapes, buttons scale and this ruling is amended.',
], [
 'STATED by Project Planner in the third file of rulings, Nov 30, 2026, 2:00 AM MT (' + R3 + ', T1).',
 'STATED, `game-plan/GAME-PLAN-settings.md` line 40: `Scales live UI body and card text while preserving 48 x 48 pt touch targets and screen reflow`; `game-plan/GAME-PLAN-text.md` line 30: `wrap or stack, not shrink`.',
 'MEASURED by Project Planner on the font files: capitals at 15 pt stand 10.1 pt tall (Vollkorn, 0.676 em); the small letters of body text at 16 pt stand 8.6 pt (Noto Sans, 0.536 em), 10.7 pt at 125% and 12.9 pt at 150%. So at 100% the capital labels are already the tallest letters on a screen and at 125% the body draws level.',
 'MEASURED by Project Planner with `dk.measure`: at 150% `WEAPONS` is 115.5 pt and `ACHIEVEMENTS` 183.9 pt wide, against 99 pt inside a Store tab, so scaled tabs could not keep LR-K7 (3) (every group in view).',
 'STATED, [Apple, Larger Text evaluation criteria](https://developer.apple.com/help/app-store-connect/manage-app-accessibility/larger-text-evaluation-criteria/): `some features, like Tab Bars, don\'t grow with dynamic text to avoid overlapping valuable screen estate`; STATED, [Apple, Get started with Dynamic Type](https://developer.apple.com/videos/play/wwdc2024/10074/): `apps should prioritize scaling essential content over decorative views`.',
 'Vampire Survivors: numeric text scaling UNKNOWN (STATED, `game-plan/GAME-PLAN-settings.md` line 287); Survivor.io: UNKNOWN.',
 'The case against: at 150% the body\'s small letters (12.9 pt) stand taller than a button\'s capitals (10.1 pt), and Apple scales buttons that sit in content; the same Apple source says `Scaling for Dynamic Type is always the preferred option`. Buttons are held back because the four level-up tools stand two by two in about 176 pt each and `SKIP +12 XP` at 22.5 pt would not fit (PROPOSAL arithmetic, not composed), which would push cards off the most used screen. Point (5) settles it by measuring.',
 END])

row('LR-T2', 'The knight plate: the blind question has two words, and the plate\'s pass line (changes LR222 (e))', [
 '(1) The question. The reader is asked one of two words per cell: `in danger` (the middle of his shadow is inside the mark or on its edge line) or `clear`. LR222 (e)\'s three-way wording (inside, on, outside) is replaced by this.',
 '(2) The pass line. (a) The measure reads 3.0 to 1 or more on every cell, ties by LR229 (2). (b) Every cell is read right by at least two of three readers. (c) The 45 outside cells and the deep-inside cells are the controls: a reader who gets one wrong is replaced by a fresh reader and the sheet is read again.',
 '(3) Take 2 lays every mark at the smallest size an attack card gives it (STATED on the card; the sample size of the FX sheet is used only where no card gives a size), and the cells that missed (2b), cells 51 and 86, are read again. If a mark at its card size still hides under the rider, the cell goes to the lead: that is a fault of the mark, not of the reader.',
 '(4) The light companion goes on for the rider on every land, not on LA8 alone (LR-T3: one treatment).',
 '(5) LR-T4 is open and may move the keys of this sheet; the keys are recomputed by code and no picture changes. The plate does not wait for it.',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:20 AM MT (' + R4 + ', Q2), on the reference chat\'s mail of 2:02 AM MT (' + MAIL + ').',
 'Why two words: the knight\'s hurt circle is 0.64 L across (STATED, `game-plan/BALANCE-feel.md` line 159), so a knight whose anchor is on the edge line is hit as surely as one inside; the three-way split asks for a difference the game does not have.',
 'MEASURED by Project Planner, scoring `references/drafts/round-6/extra/C1/score/C1_blind_scored.csv` again two ways: of 675 answers 5 are wrong, all five `on` said `outside`, all five on mark FX8-1 (Cone) at the north rim (cells 51 and 86 wrong by two readers, cell 126 by one). 222 of 225 cells are right by all three readers. No clear cell was called in danger and no deep cell was called clear.',
 'Cause of the two misses, viewed by Project Planner on page 5, cell 86: the Cone sample there is smaller than the rider, who stands over it and hides its edge; hence (3).',
 'For (4), MEASURED by the reference chat\'s diagnostic (`extra/C1/diagnostic/readings_all_lands_companion.json`, read by Project Planner): with the companion all 225 cells read 3.951 to 1 or more, none under 3.0, no ties; without it 14 LA8 cells fail, the rider\'s dark edge sitting against the mark\'s dark rim.',
 NOCOMP, END])

row('LR-T3', 'Outline at game size: one coded pair on every body and the rider, on every land (amends LR113)', [
 '(1) The measure stays the judge at 3.0 to 1. No body is repainted for outline.',
 '(2) Every enemy, giant, boss, lord and the rider wear the coded pair at run time on every land: the dark edge `#141516`, 0.0207 L wide (2 px at 96.4 px per L), and the ivory companion `#E7E6E1`, 0.0104 L (1 px), just inward. One treatment. This amends LR113 and `game-plan/BALANCE-feel.md` lines 199 and 206, which held a ladder: the edge, then the companion, then the floor\'s value.',
 '(3) An outline board is made by code for Brandon: for each land the same crowd bare and with the pair, at 1:1 and with a 300% inset.',
 '(4) The run floors (G3) are painted calm for play, and this test is run again on them.',
 '(5) The first build\'s moving crowd is the last judge.',
 '(6) Owed by the reference chat, kept: the pair on the three bare ties.',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:20 AM MT (' + R4 + ', Q5).',
 '58 of 58 pass with the pair and 4 of 62 with the dark edge alone (MEASURED by knight_builder_a, STATED in the reference chat\'s mail, ' + MAIL + ').',
 'One look in a crowd reads as one game; a ladder gives three looks. The floors measured are board floors; the run floors are not drawn yet.',
 'Viewed by Project Planner on the LA2 cut-out board: the small bodies (Briar Thrall at 58 x 53 px, Thorn Archer, Coven Hexer) nearly vanish into the painted floor when bare. Repainting them would not cure a floor that busy; the pair and a calmer run floor do.',
 'For the rider on every land: see LR-T2 (4) and its measure.',
 NOCOMP, END])

row('LR-T4', 'Where the rider\'s hurt circle sits on his body: an open gap and its working rule (G23)', [
 '(1) The gap. `game-plan/BALANCE-feel.md` line 186 sizes the circle by eye on the horse\'s torso, lines 188 and 189 give the radii 0.32 L and 0.36 L, and no line says where the circle\'s centre is against the ground pivot.',
 '(2) Working rule until it is settled: the centre is the ground pivot, the middle of the contact shadow, for marks, bolts and touch alike.',
 '(3) How it is settled. (a) A naive reading by three readers on the knight plate\'s twelve pages, asked only `would he be hurt here, yes or no`, with no rule given: it shows whether a person judges by the shadow or by the painted body. It is run by the lead\'s helpers on the pictures already made. (b) A read of what the two competitors and their peers do. (c) The first build draws the circle as an overlay and Brandon plays it.',
 '(4) The plan line is written after (3a) and (3b). Until then this is a working rule, not the plan\'s line.',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:20 AM MT (' + R4 + ', G23).',
 'STATED, `game-plan/BALANCE-feel.md` line 186: `sits tightly inside the horse\'s chest and rider\'s waist while forgiving hooves`.',
 'The knight plate (C1) took the middle of the shadow. The two readings differ by about 0.3 to 0.4 L up the screen (the rig is 91 px tall, STATED in `README-C1.txt`), which is as large as the plate\'s `out` distance (0.40 L).',
 'The ground pivot is what the knight plate\'s keys, the enemy circles (`around the feet`, `game-plan/ENEMIES-behaviours.md` line 25) and every plate use.',
 'Vampire Survivors and Survivor.io: UNKNOWN until the read of (3b).',
 END])

row('LR-T5', 'A worked example of LR229 (5): a body painted alone, its mark laid by code (adds to LR229)', [
 '(1) A moment whose join of body and mark has failed twice is made again a different way, not joined a third time (LR229 (4)).',
 '(2) The way: paint and numbers are split (LR229 (5)). The body in its pose is painted alone on the key colour; handed in are the Round 5 moment for the pose and the body\'s passed Round 6 cut-out for the look. It is cut by the kit\'s cutter rules, laid by code on the land\'s clean floor with its coded shadow and edge, and the mark is laid by code at the card\'s size.',
 '(3) The test and its proof are written in the second pass entry.',
 '(4) The first use is the seven tiles of LR-T6 (1).',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:20 AM MT (' + R4 + ', Q1 and R4-4).',
 'Why not a matte per pose: the body under the matte is the Round 5 body, and AT163\'s body changed in Round 6 (STATED in the reference chat\'s mail, ' + MAIL + ', under its question 7); whether the other three strips\' bodies changed is UNKNOWN until the count of LR-T6 (2).',
 'Why not the whole moment drawn again as one picture: the generator has not drawn a mark to scale in two tries.',
 NOCOMP, END])

row('LR-T6', 'Second-pass items from the reference chat\'s mail of 2:02 AM MT: the seven wider joins, strips that mix two bodies, the knight plate\'s take 2', [
 '(1) The seven wider joins: AT163-2 m1 and m2, AT165-2 m1 and m2, AT167-2 m1 and m2, AT169-2 m1. Now they keep the Round 5 moment with the words `mark not to scale, see plate`, and they are listed for the second pass. In the second pass they are made again by the way of LR-T5.',
 '(2) Strips that mix two bodies. They are counted by code and the list is sent to the lead. In the second pass each kept moment that shows the earlier body is drawn again as an edit with the Round 6 body handed in; pose and marks do not change, and the test compares the pose with the kept moment.',
 '(3) The knight plate\'s take 2 is made on the pass line of LR-T2.',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:20 AM MT (' + R4 + ', Q1, Q7 and R4-5).',
 'STATED in the reference chat\'s mail (' + MAIL + '): the seven joins by code were built and each failed the reviewer\'s look at twice game size; AT163-1 adds moment 1a showing the Round 6 body EN119-1 beside kept Round 5 moments 1 to 3 showing the earlier body; how many other strips mix two bodies is UNKNOWN until counted.',
 NOCOMP, END])

row('LR-T7', 'Text fit: what is HUD text, badges, the placeholder values, one-word rooms and the check of record (adds to LR-T1)', [
 '(1) HUD text is every key under `run.hud.` and `run.boss.` that is not a sentence. The sentences there (land rule lines, `run.boss.escaped`) are captions and grow.',
 '(2) Badges grow, whatever case the word is set in (LR-T12 (4)); a card widens a badge before it wraps it, where the card has room.',
 '(3) `{class}`: `Hit and Run` is not a class word; `game-plan/SPINE.md` lines 121 to 123 hold the fifteen. The table\'s value in `game-plan/GAME-PLAN-text.md` section 2 becomes the widest of the fifteen by the measure, `Crushing`.',
 '(4) The placeholder table follows the measure for `{element}` (`Storm`), `{item}` and `{look}` (both `Black and white dye, quartered`). `{upgrade}` stands inside a sentence (`run.defeat.first_buy_hint`) and is filled with the name in mixed case, as `{land}` stands beside `{land_caps}`.',
 '(5) `{rule}`, `{class}` and `{element}` have no table in the catalogue; that is not a gap. Their homes are the text file\'s own keys and `game-plan/SPINE.md`.',
 '(6) A room that holds one word is as wide as that word at 150%. The nine one-word misses are widths the layout writers must give. `card.weapon.knight_lance.rank3` (5 tag rows at 150% in a room of 3) goes to the level-up layout writer, who must show three whole cards at 150% (LR-T1).',
 '(7) The fit check of record is the real measure (`research/round7/compose/dk/measure.py`). The plan\'s `check_text.py` counts a capital as 0.66 of the size; a corrected copy with real widths is made as a new file (LR237 (3)), and until it lands the Codex tab rooms keep the screens drafter\'s working numbers (79, 89, 128), marked as such; the real rooms are 85, 81 and 129. Since then LR-T12 (12) has set the Codex tabs on the upright phone three in one row at 13 pt, each tab its label plus the same padding; LR-U14 carries that, and the six numbers of this point no longer stand.',
], [
 'STATED by Project Planner in the fourth file of rulings, Nov 30, 2026, 2:23 AM MT (' + R4 + ', Text fit, TF1 to TF7, numbered here (1) to (7)), on the text tools builder\'s report of 2:10 AM MT (`dk_compose/list/text_fit.md`).',
 'MEASURED by the text tools builder (HarfBuzz on the two real typefaces): 781 keys; 645 grow with Text size and 136 do not; misses at 100%, 125% and 150%: 0, 4 and 10.',
 'The words named in (3) and (4) are the text tools builder\'s, MEASURED in the same report (its table of placeholder values) and in its list of the five edits (`dk_compose/list/text_file_edits.md`, 2:32 AM MT), which the lines of section 2 follow: `Crushing` is the widest of the fifteen class words; `Storm` is wider than `Blight` in the real typeface (47.0 pt against 46.9 pt at 16 pt Vollkorn Bold); `Black and white dye, quartered` is wider than `Horn of the Long Winter` (232.6 pt against 184.5 pt), and `Crown of Swords Horse Cloth` is not one of the plan\'s look names. The value of `{upgrade}`, `Knight\'s Lance`, stands; only its description changes.',
 NOCOMP, END])

row('LR-T9', 'Tell keys for three short strips: AT183-1 (after AT1-3), AT184-1 (after AT22-5), AT185-1 (after AT28-3, for AT28-5)', [
 'The points keep the numbers TK1 to TK21 of the lead\'s file.',
 '(1) Spear-Vault S3 already exists as AT28-3 moment 2. Three strike keys are ordered (S1, S2, S4); the S3 row stays held in `rows_held.json` and is not ordered.',
 '(2) Every key is painted facing right; the left-facing set is the mirror, made by code.',
 '(3) All 9 found-here pictures are ordered, 20 pictures in all.',
 '(4) AT22-5 R1 to R3 are painted on bare snow: no spent javelin and no ice burst in the picture. The javelin\'s flight, its stop and what follows the stop are laid by code on the copies with marks, by the card\'s clock. AT114-3 moment 3 is not drawn again and no pixel of it changes: it stays as the still of the stop. Its caption gains, by code, `the body at this time is R2 or later by the clock`.',
 '(5) A registration measure, T1b, is added to the floor line (9 of 255, LR226 (6)): the shift of the floor outside the boxes, read by correlation against the pass-in. Its pass line is (19).',
 '(6) Every tolerance in the test lines T1 to T6 of the entries is a PROPOSAL. A test whose proof is owed judges nothing until its proof is run on an existing picture (LR229 (1)). T1 and T2 have proofs; T3 to T6 owe theirs.',
 '(7) Floor keys of a land rule (the roots on the floor in AT183-1) are timed by section 4 as body keys are: 0, 0.4 T, 0.8 T held to T. Briar Snags, T = 0.60 s: 0.00, 0.24, 0.48 held to 0.60.',
 '(8) Captions on the strips are printed again by code, never painted. AT22-5 captions follow the card\'s 0.75 s tell.',
 '(9) The entries are `references/ROUND6-tell-keys.md`, and the 11 rows stand in a file of their own, `references/ROUND6-tell-keys.json`, with the same fields as `references/ROUND6-ENTRIES.json`. They are not appended to that file. How the reference chat takes the new file into its run is the reference chat\'s to say. The rows are keyed by `new` plus `sheet` plus `follows`.',
 '(10) Two paths in `rows.json` that do not resolve on main at 4d950f2 (an elided Round 5 name for AT22-5, and an AT22-5 moment 2 clean picture named `1672x941` whose file is `1671x941`) are corrected by the helper in the rows of (9).',
 '(11) The Javelineer\'s next javelin. R2: the empty throwing hand goes down and back to the fur quiver at the rear hip. R3: the hand comes forward with a fresh javelin carried low, the whole shaft below the belt line, the head forward and down toward the snow, the rear foot stepped in, the body upright. In no recovery key does a hand rise above the shoulder line, and the javelin is never level or raised.',
 '(12) The javelin\'s head is the colour EN18-4 has it, crimson crystal. Every new key that shows the javelin (W1, W2, R3) paints it so. On the kept moments 1 (W3) and 2 (S2) the head is recoloured by code inside its own box (lightness kept, hue and chroma taken from EN18-4\'s head), as LR184 (b) remedies colour by code; both versions are kept and the side by side at 200% comes to the lead before it is final. If the recoloured head does not read as EN18-4\'s crystal, the head alone is painted again as an edit (LR229 (4)). The spent javelin of AT114-3 moment 3 is not recoloured. Test on every key that shows the javelin in hand or in flight: inside the head\'s box at least half as many danger-window pixels as EN18-4\'s head holds in its box at the same scale (the measure of LR199); T2 counts the rest of the frame with that box left out.',
 '(13) Pixels per L for the laid marks: Briar Thrall 0.55 L drawn length, Rime Javelineer 0.70 L, Huntsman of the Glade 1.35 L. The Javelineer is about 203 px tall on the moments, 290 px per L. The Thrall\'s and the Huntsman\'s px on their moments are measured by the reference chat when it lays the marks (LR-S14).',
 '(14) The Huntsman is mirrored as every body is: on a left-facing Huntsman the spear and the chains change hands on screen. AT28-5 P3 is not drawn again.',
 '(15) The tolerance of the line 7 tick is the reference chat\'s to state; it is asked.',
 '(16) Before a pose line with a tolerance judges a new key, two reviewers mark the pass-in. Their difference is the measured noise. A tolerance tighter than that noise is widened to it and the entry says so.',
 '(17) Not ordered now: if the floor is seen to shift or boil between the keys of a clip at full size, the reference chat reports it with the frames, and the remedy is by code (one floor for the clip, each key\'s body laid on it). Nothing is drawn again for it on words alone.',
 '(18) A gap for the round of undrawn bodies (G4), not settled here: a body whose passed cut-out stands in its own tell pose needs a Move pose that is not the tell (for the Javelineer: the javelin carried low, as R3). The same question is put for every ranged regular LR199 names (EN12-4, EN16-4, EN20-4 and their tougher forms).',
 '(19) T1b passes at a shift of at most 1.00 px at 1,100 px wide (in proportion at other widths) with a correlation peak of 0.5 or more; under 0.5 the test says `the floor is not the same floor` and gives no shift.',
 '(20) After release the javelin is its own piece on every moment and is laid by code where the clock puts it; the painted one at 2.4 L on AT22-5 moment 2 is left out when the body is cut. Its head is the danger colour (12).',
 '(21) One picture may give two layers, and each layer keeps its own clock. AT1-3 moments 2 to 4: the body\'s recovery keys stand at 0.80, 0.907 and 1.013 s; the root keys stand at 0.00, 0.24 and 0.48 s from the snag\'s lock, the last held to 0.60 s. Where the body and the roots overlap in a picture so that neither can be cut clean, the roots come from the ring laid by code (as AT93-3 lays it) and the picture gives the body only. The preview and the entry\'s captions give each layer\'s own time.',
], [
 'STATED by Project Planner in the fifth file of rulings, Nov 30, 2026, 2:40 AM MT and after (' + R5 + ', Parts 1 and 7), answering `faults_strips_a/tell_keys/ENTRIES.md`.',
 'For (1), MEASURED by Project Planner: looked at the picture; the knight is mid-vault inside the lane.',
 'For (2), STATED `game-plan/ENEMIES-behaviours.md`, `## The animation set`: `Mirror the body for left`.',
 'For (3): AT1-3 is one of the four pilot full strips, and a full strip is `every key pose the card lists` (STATED `references/SHEETS-PLAN.md` line 615); MEASURED by Project Planner from the Round 5 prompt files: AT1-1 and AT1-2 have nine moments, W1 to R3, and AT1-3 has moment 1 = S1 and no W key. AT22-5 and AT28-5 are two of the six family previews (LR213), judged by section 11 of `game-plan/ENEMIES-animation.md` as the pilot is; the other four carry every key, and a three-moment strip cannot pass line 1. The lead\'s LR213 pick overlooked that; it is corrected here. The ten clips Brandon judges are held to one standard. The case against (9 more pictures) loses: they are edits of the nearest moment with the body handed in, the cheapest kind.',
 'For (4), STATED `game-plan/ENEMIES-behaviours.md`, `#### Single Bolt, Skirmisher`: `The source pose takes 0.14 s, while the projectile can travel 5.00 L in up to 0.65 s`. Release is at 0.75 s, so the javelin can be in the air until 1.40 s; R1 stands at 0.89 s, before any javelin thrown from the fire band (2.50 to 4.80 L) has landed. A landed javelin painted into R1 says a thing the clock denies.',
 'For (5), MEASURED by the helper: the floor line passes a picture shifted 40 px.',
 'For (9), MEASURED by Project Planner: the reference chat\'s tools make their spec from `references/ROUND6-ENTRIES.json` (`research/round6/run-tools/mkspec6.py`) and its deploy check stops unless the listed entries are 842 and the tiles 536 (`research/round6/run-tools/predeploy6.py` line 26), so 11 more rows would stop its page.',
 'For (11), STATED `game-plan/ENEMIES-rosters.md` line 517: `Recovery draws a fresh shaft from his fur back-quiver while edging backward from approaching hooves.` MEASURED by Project Planner by eye on the EN18-4 cut-out at 200%: a fur bundle hangs at his rear hip. A javelin cocked back is the fault AT114-3 took out of moment 3; a thrower who walks off empty-handed and then has a javelin at the next W1 would show it appearing from nothing.',
 'For (12), MEASURED by Project Planner by eye on the clean pictures at 300%: EN18-4 has a crimson-crystal head; AT22-5 moments 1 and 2 paint the same crystal ice-blue. LR199: a cut-out that carries an active javelin head must keep the reserved `#CD2449` danger colour; EN18 is one of the bodies Brandon passed as drawn (EN1 to EN27, `PLAN.md`, Nov 28, 2026, about 12:50 PM MT); on the palest floor of the game an ice-blue head is the hardest colour to see and crimson the easiest.',
 'For (13), STATED `game-plan/ENEMIES-rosters.md` lines 155, 515 and 801 (Size 1x Fodder, Size 1x Light, Size 1.8x) with `game-plan/BALANCE-feel.md`, `### Enemy body and hurt circles per class`, and LR200; the 203 px and 290 px per L are STATED in the AT114-3 plate row of `references/ROUND6-ENTRIES.json`.',
 'For (14): that is the plan\'s rule for every body, and it is what the two baselines do: their bodies are one drawing flipped (STATED in the lead\'s file).',
 'For (19), MEASURED by faults_strips_a: unshifted 0.00; a 40 px shift reads 40.00 and fails; the passed moments read 0.08 to 0.21 px with peaks of 0.946 and more; another patch of the land and a copy 5% larger do not lock. 1.00 px is about five times the measured noise and a third of a pixel on the phone.',
 'For (20): AT22-5 moment 2 (0.797 s) paints the javelin about 2.4 L out; by the card\'s clock it is 0.36 L out.',
 NOCOMP, END])

row('LR-T10', 'The reference chat\'s second mail of 2:31 AM MT: floors smaller than their field, the kit cutter\'s readings, icons, AT93-1 moment 7', [
 '(1) Q8. A floor smaller than its field is mirrored and repeated, never stretched. A floor passes only if cell tone and far-apart tone are inside their lines. Proof 1: the mirrored floor at full size is read by three blind readers who mark any line or repeat they see; a dummy with a hard seam is in the set and every reader must find it, or the reading does not count. If the mirror line is found: one wide floor painted with only the crop handed in; then way (b) of the mail, which is reported to the lead before use.',
 '(2) Q9. The largest box whose 16 px edge strips read within 1.0 L* of the centre; the raw picture is kept; the box is printed as a proposal. Proof owed on a dummy with a darkened edge.',
 '(3) Q10. A record-only reading with side by sides. The lead looks at the pilot\'s side by sides before any gate is set. A part is read against the reference its order names.',
 '(4) Q11. Corners agree within measured noise; the colour sits in the key\'s hue band; the cutter keys on the measured colour, not on a nominal one.',
 '(5) Icons. The hue band applies to the rim only; purple inside the rim is paint. A future piece with purple or pink paint is keyed on green. The cleaned icon set is the kit\'s; the raw set is kept as evidence.',
 '(6) LR184\'s measure applies to icons shown in the play view (HUD slots). `knight_lance` (3.04% danger colour) and `quiver` (0.314%) are remedied by code with `--recolour`, as LR184 (b). Both versions are kept; the side by side comes to the lead before it is final. The icon must still match the weapon on the knight (LR184 (e)).',
 '(7) Working pick: the default model first with UI17-1 whole; after two fails only a crop is handed in. Ordered sizes are targets and the ratio is the test. The stop rule of build 14 and the naming of the knight plate\'s take 3 stand as the mail has them.',
 '(8) AT93-1 moment 7. The tie goes to three blind readers (LR229 (2)). A reader with a conflict is replaced by a new helper who has seen only the packet. The question put: is the figure winding up to strike again, or settling after a strike. Two of three decide. If `winding up` wins the lead writes an entry for moment 7. If the reference chat cannot spawn a reader, it lands the packet in the repo and the lead reads it with three helpers.',
], [
 'STATED by Project Planner in the fifth file of rulings, Nov 30, 2026, 2:40 AM MT (' + R5 + ', Part 2), on the reference chat\'s mail of 2:31 AM MT. The file gives the rulings and, for these points, no further reason; the measures 3.04% and 0.314% are STATED there as the mail\'s.',
 NOCOMP, END])

row('LR-T11', 'Text tools: the lint, relic stat lines, the chest\'s gold, the edits to the text file, blanks that fill in capitals, and the check of text fit (adds to LR-T7)', [
 '(1) TT1. The lint\'s default is LOOK without failing. For G2 a layout passes only when `python3 -m dk.measure --fit-layout --longest` exits 0 at 100%, 125% and 150%.',
 '(2) TT2. Relic stat lines are tags side by side that wrap, as weapon rank lines are, not one per line.',
 '(3) TT3. `run.chest.gold` is drawn in Vollkorn Bold (LR232 numerals).',
 '(4) TT4. The five edits of `dk_compose/list/text_file_edits.md` to `game-plan/GAME-PLAN-text.md` (lines 74, 70, 59, 58, 71) are accepted; they are the edits of LR-T7 (3) and (4).',
 '(5) TT5. `BUY {item}?` (`menu.upgrades.buy_title`) and `HEALTH {class}` stand in capitals titles, so their blanks fill in capitals, as `{land_caps}` and `{mount_caps}` do: the blanks are named `{item_caps}` and `{class_caps}`. The room is measured with the capitals. The plan\'s lines for it are edits 6 and 7 of the same list: a row for each new blank in section 2 of `game-plan/GAME-PLAN-text.md`, and the keys `menu.upgrades.buy_title`, `menu.codex.health`, `menu.codex.damage` and `menu.codex.speed`.',
 '(6) From Nov 30, 2026 the plan\'s check of text fit is `check_text_real.py` of the text tools (`dk_compose/dk/tests/check_text_real.py`, run as `python3 -m dk.tests.check_text_real`). It makes the same eight checks as `game-plan/model/check_text.py`, with every width measured in the real typefaces, and it must exit 0. The old file stays as the record and is still run. One refusal of the old file is taken: `menu.codex.tab_bestiary` at its true room 68/13/1 (LR-U14; LR-T12 (12c)). Any other error of the old file still fails.',
], [
 'STATED by Project Planner in the fifth file of rulings, Nov 30, 2026, 2:40 AM MT and after (' + R5 + ', Part 3 and `Part 3, completed`), answering the text tools builder\'s mail of 2:36 AM MT.',
 'For (2), STATED `game-plan/GAME-PLAN-text.md` line 658.',
 'For (3), MEASURED by the text tools builder: 99.3 pt in 100.',
 'For (6), STATED by Project Planner in a mail to the integrator, Nov 30, 2026, 3:18 AM MT (not in a file of the lead\'s when this row was written): the true number is ruled over a working 73; the old length model gives 8 capitals at 13 pt 7 characters a line, and the real face sets `BESTIARY` at 64.9 pt, which fits. The new tool replaces the old by I5 of the third file of rulings (a corrected tool is a new file that names the tool it replaces) and LR-U14.',
 'For (5), MEASURED by the text tools builder (`dk_compose/list/text_file_edits.md`, edits 6 and 7, Nov 30, 2026, 3:05 AM MT): `BUY BLACK AND WHITE DYE, QUARTERED?` takes the 2 lines of its room, and `HEALTH CRUSHING`, `DAMAGE CRUSHING` and `SPEED CRUSHING` are 136.6, 141.3 and 123.9 pt in a room of 150 pt on one line.',
 NOCOMP, END])

row('LR-T12', 'The compose tool and the layout library: tab rows, one type scale, what grows with Text size, margins, header, dock, prompt, nodes, the art cache, tabs', [
 '(1) CT1. In a row of tabs whose widths differ, each tab is its label plus the same padding, within 1 pt, and none is under 88 pt wide (LR223).',
 '(2) CT2. `The tab row fills its box` is tested only where the tabs sit in a plain group of their own. Tabs placed loose on a screen and a two-row tab grid are not tested for it; a reviewer looks at those.',
 '(3) L1. The type scale of the layout library\'s README section 4 is the game\'s one scale. The larger of two plan sizes stands for `name`, `small`, `fine`, `badge`.',
 '(4) L2. With Text size, `head`, `title`, `display`, `button`, `tab`, `mark`, `hud` stay; `chip`, `value`, `heading`, `count`, `number` and the section strip\'s `label` grow; `badge` grows, and its plate with it (12, 15, 18 pt). Every badge grows so, whatever case its word is set in; the word is set in the case its text key gives: the card badges in mixed case (`Weapon`, `Relic`, `New`, `Found`, `Evolve Ready`, `Mutation`, `Held`, `Supplies`, `Evolution`, `Fusion`) and the main menu\'s `NEW` in capitals. `mark` and `hud` are stand-ins until the land view\'s writer and the owner of `dk/hud.py` set them.',
 '(5) L3. Page margins: iPad 24 pt, computer 48 px.',
 '(6) L4. Header: a row as high as the Back box, the title left after Back, the bar from the screen\'s top.',
 '(7) L5. Dock: side by side when the words fit, else stacked with the main action on top; icons are left out only on a shape where the stack has no height, the words never; 16 pt under the dock on the upright phone.',
 '(8) L6. Prompt: cancel on the left, confirm on the right, on every shape, the computer too; in a stack the confirm is on top and cancel at the foot. Pause draws no X.',
 '(9) L7, L8, L9, L11, L12, L13 stand as the library builder proposed them: columns and stat plate; lock line; badges over the name; the ribbon\'s extra line; tooltip pointer and coded colours; file names.',
 '(10) L10. Nodes: dark ink number on the gold faces, cream on the dark; the mark inside the box at the upper right; iPad 52 to 64 pt, computer 73 to 90 px. The land view\'s writer looks at the number on the painted faces at phone size and reports.',
 '(11) L14. The art cache stands, with a guard. No picture is drawn above its own pixels where the source has them: a writer asks for more than 640 px where art is drawn larger than 213 pt on a phone, and the tool prints a LOOK line for any picture drawn at more than 1.0 times its cached pixels.',
 '(12) L15. Tabs: the label keeps its room. (a) On every tab the label stands at least 16 pt from the plate\'s left and right edges, in both states. (b) The selected tab\'s plate is drawn without rivets, on every screen. The kit takes a selected tab plate without rivets from the reference chat; until it lands the tool draws a stand-in and says so. (c) A row of tabs is laid by the first of these that gives every label its 16 pt: equal widths at 15 pt; then each tab its label plus the same padding at 15 pt, none under 88 pt, the row filling its box (1); then the same with every label of that row at 14 pt, then at 13 pt, never lower and never one tab alone; then a grid of fewer columns at 15 pt in which every row fills the width, so that no cell stands empty (five tabs are three over two). The Codex on the upright phone has three tabs, and by the third way they stand three in one row at 13 pt: label widths by proportion from the measured 15 pt widths are 67.9, 64.8 and 106.3 pt, the padding is 17.7 pt, and the tabs are 103.3, 100.2 and 141.6 pt wide. The text tools measure the 13 pt widths in the real face before this is final. (d) Selecting a tab never changes its width or moves its label.',
 '(13) L16. Two faults of the tool, for the compose tool builder. (a) The gold treatment\'s gradient runs once over the whole text block, so a name on two lines is pale on the first line and deep gold on the second; each line takes the whole gradient. (b) The selected tab\'s plate shows a lighter middle with a hard upright edge at each end where the caps meet the plain run; the caps and the run must meet with no edge the eye finds at phone size (a kit cut fault if the cut part has it; reported to the reference chat with the picture).',
 '(14) L17. Not ruled here, owed by the tool: an icon beside centred words on two lines is drawn as one centred group.',
], [
 'STATED by Project Planner in the fifth file of rulings, Nov 30, 2026 (' + R5 + ', Parts 4 and 6), answering the compose tool builder\'s mail of 2:43 AM MT and the layout library builder\'s mails of 2:50 and 2:51 AM MT. Seen by Project Planner at phone size, 100% and 150%: the Store, the Pause, and the test bed\'s Settings, Level up, land view, Resume panel and Codex tabs.',
 'For (3): [Apple\'s Typography page](https://developer.apple.com/design/human-interface-guidelines/typography) gives iOS a default of 17 pt and a minimum of 11 pt, with Title 1 at 28, Title 2 at 22, Callout at 16 and Caption 1 at 12 at the default setting; the scale\'s title 28, head 22, body 16 and fine 12 sit on those, and nothing is under 12. The computer\'s floor of 18 px is the one already taken from [Xbox Accessibility Guideline 101](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/101) (STATED by the library builder\'s table; the page was read for the third file of rulings).',
 'For (4): the badge is the smallest text on a card (`Weapon`, `Relic`, `New`), and a player who asks for larger text asks for it most where the text is smallest. A badge is information on a card or a row, not the label of a control, and that reason does not turn on its case (L2a, added 3:12 AM MT). The badges\' words: STATED `game-plan/GAME-PLAN-text.md` lines 125 to 139, 196, 197, and line 316 (MEASURED UI10-3), as the lines stood at 90f4974.',
 'For (8): so that a player who changes device finds each in the same place. [Apple\'s Alerts page](https://developer.apple.com/design/human-interface-guidelines/alerts) places `the button people are most likely to choose on the trailing side in a row of buttons or at the top in a stack` and Cancel `on the leading side of a row or at the bottom of a stack`. What Vampire Survivors and Survivor.io do in their prompts: UNKNOWN, not looked for.',
 'For (12), MEASURED by Project Planner on `parts/tab.selected.webp` (566 by 77 px, drawn 52 pt high): each rivet ends 17.6 pt from the plate\'s edge. MEASURED on the Store\'s picture: `ARMOUR` selected stands 4 pt from each rivet and looks jammed; `WEAPONS` (77.0 pt at 15 pt) in the same 115 pt cell would stand 1.4 pt from them. On the Codex picture `BESTIARY` (12 pt from the edge) lies on the rivets. With rivets a 15 pt label needs 26 pt at each side, which six tabs on the upright phone cannot give without a third row of tabs (172 pt of tabs, 60 pt taken from the stock); the tabs\' always-visible grid is the plan\'s (STATED `game-plan/SCREENS-menus.md` line 501). A second gain: the selected tab no longer looks like the main button, which keeps its rivets. For (12c), amended by the lead at 3:12 AM MT (the first form, two by two, is withdrawn): the Codex has three tabs, not four (STATED `game-plan/SCREENS-menus.md` lines 483 and 564: `ARMOURY`, `BESTIARY`, `ACHIEVEMENTS`; the Stable is a door of the main menu), so two by two would leave a hole. The padding is (361 - 16 - 239.0) / 6 = 17.7 pt. MEASURED by Project Planner on a look-only mock of the four ways at phone size (`research/round7/lead/proof/tabs_mock.png`): two tabs over one full-width tab reads as two tabs and a button, and two by two leaves a hole; both take 60 pt from the Bestiary\'s grid; three in a row at 15 pt leaves 11.5 pt and the word touches the gold rim. One row is also what Brandon was shown: MEASURED on Round 6 UI78-3 take 2 (852 px wide), the three tabs stand in one row and `ACHIEVEMENTS` is 190 px, 87.6 pt, wide, which is narrower than 13 pt Vollkorn Bold sets it. 13 pt is over the 11 pt floor of LR125 and is the size the platform\'s own segmented control sets its labels in. STATED, search excerpts read by Project Planner (the pages themselves not fetched): `The default font for a UISegmentedControl appears to be systemFont(ofSize: 13)` ([Stack Overflow](https://stackoverflow.com/questions/62688169/swiftui-custom-font-size-inside-picker-using-segmentedpickerstyle)), and a table row that reads `Tertiary text, Captions, Segmented buttons` at `13pt` ([Learn UI Design](https://www.learnui.design/blog/ios-font-size-guidelines.html)). Against unequal widths, STATED in the same way from [Apple\'s page on segmented controls](https://developer.apple.com/design/human-interface-guidelines/segmented-controls): `In general, keep segment size consistent. When all segments have equal width, a segmented control feels balanced.`; that is why equal widths come first in the order and unequal widths only where a word cannot be held. Tab labels do not grow with Text size (4), so the row holds at 125% and 150%.',
 'For (13a), seen on `Knight\'s` and `Lance` at 150% and on `Tourney` and `Champion` in the Store.',
 'For the points with no competitor line in the file: ' + NOCOMP, END])

def main():
    here = os.path.dirname(os.path.abspath(__file__))
    out, prev = [], 0
    for lr, topic, ruling, why in ROWS:
        m = re.match(r'^LR-T(\d+)$', lr)
        assert m and int(m.group(1)) > prev, (lr, 'label')
        prev = int(m.group(1))
        for cell in (topic, ruling, why):
            assert '|' not in cell, (lr, 'pipe in a cell')
            assert '\u2014' not in cell and '\u2013' not in cell, (lr, 'dash')
            assert '\n' not in cell and '  ' not in cell, (lr, 'white space')
            assert not re.search(r'\b(scrape|scraping|crawl|crawling)\b', cell, re.I), lr
            assert cell.count('`') % 2 == 0, (lr, 'odd backticks')
        assert why.endswith(END), lr
        out.append('| %s | %s | %s | %s |' % (lr, topic, ruling, why))
    open(os.path.join(here, 'rows_later.md'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
    print('%d rows written to rows_later.md' % len(out))

if __name__ == '__main__':
    main()
