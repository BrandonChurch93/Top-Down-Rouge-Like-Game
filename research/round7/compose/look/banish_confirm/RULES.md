# Banish confirm (`banish_confirm`): the rules that hold

Level up layout writer, Tue Dec 1, 2026, 10:31 AM MT (clock read); brought up after the kit switch at 1:55 PM MT (clock read), Part B, first half: no picture was rendered, so what only a picture can tell is marked as waiting. For a builder who has none of the mails. Labels: MEASURED (by me, in the layouts built at 1:48 PM MT on the library's seventeenth stamp, 12:17 PM MT, and the kit as loaded Dec 1, 11:50 AM MT), STATED, UNKNOWN, PROPOSAL. Every ruling named here is a PROPOSAL of Project Planner; the names are those of `research/round7/lead/g2/RULINGS-G2.md`, of `research/round7/lead/g2/part2/` and, from P2C-123 on, of `research/round7/lead/integrate3/rulings_out/`.

State at round 4, written Wed Dec 2, 2026, 9:00 AM MT (clock read). This section is newer than everything under it. The body below stands as it was written on Dec 1, 2026, 1:55 PM MT; where it differs from this section, this section holds. The rulings named here are PROPOSALS of Project Planner; those of Dec 2 are laid in P2C-194 (i) (Level up) and (b) (what holds on every screen), with the letters of `research/round7/lead/drafts/P2C-194-LETTERS.md`.

What it stands on. MEASURED (md5sum): `screens/banish_confirm.py` ef001aace59ee67958aea28d356c9dbf, the module the snapshot of round 4 took at 5:48:58 AM MT, Dec 2 (STATED by the lead, 5:53 AM MT), over `screens/level_up.py` 2d9df3c570e8538e4812ed2e40dc5ed6, whose moment `hand_pick_banish` is the hand under the prompt. The library's stamp 24b (`dk/widgets.py` 10f080cfdd97033f5eb3c7c7d18baaab), the kit's release 6 and the text tools' pair for round 4 (STATED by the lead).

Counts. MEASURED by me, Dec 2, 5:08 to 5:12 AM MT on stamp 24a and again 5:54 to 5:56 AM MT on stamp 24b, no picture rendered (`nice python3 make.py banish_confirm --text-scale <size> --no-render --no-board`): 8 layouts at each of 100%, 125% and 150%; lint PASS at each size; no miss; between the two counts no element moved. `nice python3 -m dk.measure --fit-layout <the 8 layouts> --text-scale <size> --longest`, 5:57 AM MT: 0 misses in each of the 24 layouts. My own test of the design box (every element inside the shape's design box of `rules.json`): 0 elements outside in the 24 layouts.

What changed since the body, each by its ruling:
1. The pair (P2C-165 (d)). `CANCEL` left and `BANISH` right stand side by side on all four shapes at all three Text sizes. `stack=True` is not asked. The note the sheet's item 30 gave LR354 (the stack on the iPad and the computer) is withdrawn. This answers the body's `## Open`, 1.
2. The build is shown once (P2C-165 (c)). The prompt stands over the same hand as the pick step and follows it: where that hand draws the build strip, the HUD's two slot rows are not drawn.
3. The tool that opened it (the library's stamp 23). The module hands the hand under it and the name `tool banish` to `chrome.prompt` (`under=`, `opener=`): the prompt never cuts the words of the tool that opened it. No layout of the 24 carries a note `OPENER CUT`.
4. What lies behind the prompt (the lead, Dec 2, 2:57 AM MT; P2C-194 (b)). What lies behind a prompt under the scrim is ground: letters of the hand cut by the prompt's edge and a seal over a dimmed word stand.
5. One line more (P2C-194 (i) (2); STATED by the lead). On the sideways phone at 100% the sentence of `banish_carried` takes one line more than before, and stands.
6. The hand under the prompt is `hand_pick_banish` as `out/level_up/look/RULES.md` says it at round 4 (three tags at most, the pane's name where one choice is open, the READY frame on whole points).

Stand-ins now (MEASURED in the notes of the 24 layouts): one kind of STAND-IN note, the plain pill of the state tags of the hand under the prompt for `ribbon.card` (P2C-190 (k), P2C-192 (e)); 12, 12 and 14 notes at 100%, 125% and 150%.

The body's `## Open`, 2: the pictures are the farm's of round 4, drawn from the snapshot named above; the counts are those above. Read by me whole on Dec 2, between 6:27 AM MT and the time this section was written, on sheets of my own making and close crops, nothing drawn: the 24 pictures of `banish_confirm`, 8 at each Text size. No fault was found on them. That reading was of the prompt. The hand under the prompt carries two faults of `level_up` that I did not look for here, STATED by the text tools builder's table `SENTENCES-r4.tsv` (md5 cac3bced8b26997a65e04da25bf985fe): Banish's helper broken inside its first sentence on 6 pictures and the mount's line with one word alone on 8. They stand once, in the known items of `level_up`, and this screen keeps `None.` (the lead, Dec 2, 8:19 AM MT). What the pictures still show wrong stands under `## Known items` at this file's foot, one line each, and nothing is built after it (the lead, Dec 2, 5:00 AM MT).

End of the state at round 4. The body of Dec 1 follows.

## What the screen is

The prompt that asks before a Banish charge is spent: `BANISH?`, the picked item's picture, one sentence (`run.card.banish_new` for an item not carried, `run.card.banish_carried` for a carried one) and two buttons. It opens over the Level up's Banish pick step. What it holds and does is said in `game-plan/SCREENS-run.md` under `## Screen 20 (New): Short and fallback-only Level-up hand + Banish carried-item confirm`, State B (the screen has no heading of its own). Built to `UI58-1`, `UI58-2`, `UI58-3` and `UI58-4`, moment 5 (take 2 on the two phones). The module is `screens/banish_confirm.py`; it lays the hand under the prompt with `level_up.cards_block`.

## Arrangement

Under the prompt stands the Level up's hand in its Banish pick step (`level_up`, `hand_pick_banish`, with no focus ring), under the run's dim of black 75%. Over the hand lies the prompt's own dim layer, `"dim": "panel"`, black 45%, with no blur, so that the hand does not look live and the card being banished is still read (correction 15 answer 7; third list 17 (g); Part 2 `prompts.md` level_up 7). The prompt is one `panel.frame` with the head on the panel (Part 1 point 20): the crest lapping the top edge, the word `BANISH?` (`run.card.banish_title`) in `title`, a divider, then the item's picture in a slot of 48 pt at the left with the sentence beside it in `small` Bold, set left, then the buttons: `CANCEL` (`run.card.cancel`, `button.iron`, the `second` kind) and `BANISH` (`run.card.banish_confirm`, `button.gold`, the `main` kind) (P2C-88 (c); Part 1 points 13 and 36). `CANCEL` holds the focus when the prompt opens (the plan's LR354).

**The pair, on every shape and at every Text size.** `CANCEL` at the left, `BANISH` at the right, side by side, one height (the taller kind's: Part 1 point 16), their words at the one step both hold. MEASURED: this is so on all four shapes at 100%, 125% and 150%. Before the kit switch the iPad and the computer stood the pair stacked, `BANISH` above `CANCEL` (Part 2 `pause 6`); on the kit's new plates the library's order (G2R-5 point 4: the words step down as one before the pair is stacked) holds the pair in one row there too. No line of the module changed. Told to the lead at 1:54 PM MT; UNKNOWN whether the lead keeps it or asks for the stack (`stack=True` in the module's one call gives it back).

**Computer, 1920 by 1080 px.** Panel 505.5 by 477.5 px at x 707, y 418 (`banish_carried`; 405.5 px high at y 454 for `banish_new`, whose sentence is shorter), centred on the cards' block. Crest 425 by 112 px, word 56 px, the picture's tile 67 px, the sentence at 30 px in a column 362.5 px wide. `CANCEL` and `BANISH` 219 by 102 px each, words 31 and 34 px. Before the switch the words stood at 45 and 56 px on plates 449.5 px wide.

**iPad, 1024 by 768 pt.** Panel 361 by 320 pt at x 331.5, y 311 (296 pt high at y 323 for `banish_new`). Crest 303.5 by 80 pt, word 44 pt, tile 48 pt, sentence 20 pt in a column 259 pt wide. `CANCEL` 163.5 by 80 pt and `BANISH` 149.5 by 80 pt, each as wide as its word needs between its rivets (two equal halves of 156.5 pt do not hold `CANCEL`), words 21.5 and 23 pt. Before the switch: 30 and 38 pt on plates 321 pt wide.

**Sideways phone, 852 by 393 pt.** Panel 361 by 214.5 pt at x 161.5, y 125, centred on the rows. Crest 159.5 by 42 pt (the small seal, 42 pt: 13a point 18), word 32 pt, sentence 16 pt. The buttons stand side by side, `CANCEL` at the left and `BANISH` at the right, each 157.5 by 52 pt; their words stand at the one step both hold (23.5 and 25.5 pt: Part 1 point 16).

**Upright phone, 393 by 852 pt.** Panel as wide as the cards' block, 323 pt at x 35 (correction 15 answer 7), y 346, 248.5 pt high (229.5 pt for `banish_new`, whose sentence is shorter). Crest 216.5 by 57 pt, word 32 pt, sentence 16 pt. Side by side: `CANCEL` at the left and `BANISH` at the right, each 138.5 by 56 pt, their words at the one step both hold (18 and 19.5 pt).

**125% and 150% Text size.** The sentence grows (Part 1 point 11) and the panel grows with it; the head, the picture and the buttons keep their size and their order (P2C-88 (f); P2C-143 (m): a display word is never drawn larger at 125% or 150% than at 100%). Nothing else changes. MEASURED for `banish_carried`, the taller of the two, panel height at 100%, 125%, 150%: upright phone 248.5, 291.5, 344.5 pt; sideways phone 214.5, 252.5, 300.5 pt; iPad 320, 374, 440 pt; computer 477.5, 567.5, 675.5 px. On the sideways phone at 150% the panel stands from y 68.5 to 369, the design box's foot (the box is y 12 to 369); its seal's rise above the panel's top is inside the box by the library's own check (lint PASS). Lint PASS at both sizes; the layouts on disk are the 100% ones (`make.py banish_confirm --no-render --text-scale all` writes the others).

**Where it lies (P2C-141 (e), P2C-151 (c)).** The prompt is a prompt: one block, the design box, centred in the safe box by the build. It is not a layout over the live field (the run is stopped while the Level up is open), so it says no `over_field` and none of its pieces names a `pin`. Table of pins: none. MEASURED: no piece of the prompt is drawn outside the design box on any shape at any of the three Text sizes; only the dim layers and the ground under them fill the window. The HUD's pieces under the hand are the HUD writer's (`research/round7/compose/look/hud/RULES.md`).

**List at rest and ways on (P2C-147 (j), P2C-153 (b)).** The prompt has no list and nothing in it scrolls. Both buttons are in view at rest on all four shapes at all three Text sizes (MEASURED: the buttons' foot is inside the panel and the panel inside the design box). Neither rule has a case here.

## Rulings that hold

1. Correction 15 answer 7, with Part 2 `prompts.md` level_up 7 and `SHARED.md` N1: the Banish prompt has its own layer over the hand at black 45%, is centred on the cards' block and is as wide as it on the upright phone. 45% and not 60% so that the card being banished is still read; correction 16's 75% is the layer over live play and does not move this one.
2. Third list 17 (g): the tool's value for that layer is `"dim": "panel"`.
3. Part 1 point 34: no blur on any dim layer.
4. Part 1 point 20: a prompt carries no plate: the seal with its sprigs stands on the panel's top edge, the word under it in gold capitals, a rule with a diamond under the word. P2-9: 0.40 of the seal's height stands above the edge.
5. Part 1 point 13: `main` is 56 / 32, 52 / 30, 80 / 38, 102 / 56 and `second` 52 / 28, 52 / 28, 68 / 30, 90 / 45 (upright phone, sideways phone, iPad in pt; computer in px; plate height / word size). Part 1 point 16: buttons side by side take one step.
6. Part 2 `pause 6` (G2R-5 point 5): in a stack of two buttons in a prompt the action stands above and Cancel at the foot. As built since the kit switch this prompt is not stacked on any shape (see Arrangement), so the rule has no case here today; it holds again wherever a later language sends the pair to a stack. G2R-5 point 4: a pair stands side by side where each word stands between its plate's rivets, in equal halves or each as wide as its word needs, the words stepping down as one first.
7. P2C-88 (a), (c): a command plate's word is in capitals: `run.card.banish_confirm` reads `BANISH`, `run.card.cancel` reads `CANCEL`. (f): the words on the plates keep their size at every Text size. (d) with P2C-94 (h): the tool plate under the prompt that reads `Cancel` takes `run.card.tool_cancel` and stays in mixed case.
8. Part 1 point 36, as the module reads it for this prompt (my PROPOSAL, built and accepted with the screen; accepted by name in P2C-143 (g), sheet item 32: Banish gold with Cancel in focus, and the seal on every prompt): `BANISH` is the gold plate, as painted, because on this panel gold means `this spends a charge`; `CANCEL` is iron.
9. P2C-127 (c): `banish_confirm` is accepted (the pictures of before the kit switch).
10. P2C-143 (m): a display word (a title, a button's word) is never drawn larger at 125% or 150% than at 100% on the same shape; the library's `chrome.prompt` holds it. (s), item 100: no wrapped paragraph of two or more lines ends on a lone last word, centred or not; the word before comes down with it; the line count never changes. It is the library's wrap rule (P2C-143 (u), the batch after the switch); the sentence for a carried item on the iPad and the computer was the case. Whether the built sentence obeys it is counted in the second half, on the library's stamp that carries the batch.
11. P2C-141 (e) with P2C-151 (c): a page, a panel and a prompt are one block, the design box, centred in the real safe box; a layout draws nothing outside its design box but its ground. P2C-147 (c): the words of two things crossing is a MISS. P2C-147 (j) and P2C-153 (b) have no case here.
12. P2C-147 (p): a STAND-IN note whose piece has landed is dropped; one that names no part gains the part's name. The module writes no STAND-IN note of its own; the notes in its layouts are the library's and the Level up's (the hand under the prompt).

## Moments and counts

Two moments: `banish_carried` (a carried item, `Greatsword`) and `banish_new` (an item not carried). Layouts: 2 times 4 = 8.

MEASURED by me, Dec 1, 2026, 1:48 PM MT, on the library's seventeenth stamp (12:17 PM MT) and the kit of 11:50 AM MT, with no picture rendered: `nice python3 make.py banish_confirm --no-render --text-scale all`: 8 layouts, lint PASS at 100%, 125% and 150%, `PASS at the three text sizes: exit 0`. The layouts on disk are the 100% ones. The count with `--longest`, the render and the final numbers wait for the second half. The pictures in `out/banish_confirm/` are still those of 8:37 to 8:43 AM MT, before the switch: they show the stacked pair on the iPad and the computer and are not what the module lays now.

Before the switch (10:19 to 10:40 AM MT, the fifteenth stamp): 8 layouts, lint PASS at the three sizes, `dk.measure --fit-layout --longest`: 0 misses.

## Stand-ins

Read against the kit as loaded Dec 1, 11:50 AM MT (`parts/parts.json`, MEASURED by me in that file). `Ended` means the piece is loaded and the layouts name it with no STAND-IN note; whether it reads right in the picture is looked at in the second half.

| What | Where | What stands in | Ends with | Ruling |
| --- | --- | --- | --- | --- |
| The divider under `BANISH?` | Both moments, four shapes | The library's rule with a diamond (two hairlines and one `pips` diamond). The kit's `divider` is loaded with the status `fault` (`The centre diamond interrupts the plain run.`) and is drawn by nothing here | 2.11 `divider`, not landed in a form that passes | Part 1 point 20 |
| The panel's frame | Both moments, four shapes | `panel.frame`, the first kit's piece, loaded Nov 30 with the status `fault` (`The joins failed the phone-size test.`) | UNKNOWN: no redraw of `panel.frame` is in the kit | Part 1 point 43 |

The item's picture tile is no stand-in: `slot` stays the panels' slot (P2C-67 (f); `research/round7/lead/integrate3/KIT-LOAD-2.md`, Decided, point 3) and the prompt is a panel.

Ended by the kit switch, with the entry that ended it:

- The crest's sprigs and the seal's star: `panel.crest` (redraw, `panel.crest.crest.png`), `seal` (`seal.seal.png`) and `seal.star.wax` (`seal.star_wax.png`), all loaded Dec 1, 11:50 AM MT. The library builds the crest from the sprig, its mirror and the seal with its star (`SWITCH-STEPS-library.md`).
- The gold plate of `BANISH`: `button.gold` (redraw, `button.gold.normal.png`).
- The iron plate of `CANCEL`: `button.iron` (redraw, `button.iron.normal.png`), with its four rivets (P2C-139 (a)).

The hand under the prompt carries the Level up's own stand-ins (`out/level_up/look/RULES.md`). The panel's frame was written here before as `not a stand-in: the painting's own (Part 1 point 43)`; the kit's file marks the piece with a fault, so it is listed above until the lead or the kit's owner says which holds.

## Open

1. The pair side by side on the iPad and the computer since the kit switch, with smaller words (computer 34 and 31 px for 56 and 45; iPad 23 and 21.5 pt for 38 and 30): told to the lead at 1:54 PM MT, not ruled. It makes the note the sheet's item 30 gave to LR354 (`on the iPad and the computer the prompt is stacked`) untrue as built.
2. The second half: the render, my look at the eight pictures, the lone last word (ruling 10), the counts.

## Plan facts replaced

`LR493-03` (the pointer line under Screen 20, which names this folder). The buttons' words in capitals (`game-plan/SCREENS-run.md` lines 1003 and 1004 of the first version) are P2C-88's, which belongs to another row; see `close/READING.md` (c).

## Known items

None.
