# Abandon confirm: the rules that hold

Written by /root/title_layout_writer, Tue Dec 1, 2026, for LR500; brought up to Part B's first half at 1:53 PM MT (clock read): the kit switch, the stand-ins read against the kit, the rulings from P2C-135 on. No picture is made in the first half; what only the render can tell is marked `second half`. Sizes are in the order upright phone, sideways phone, iPad, computer (pt, pt, pt, px) unless a line says otherwise. MEASURED means read by me from the layout files of `layouts/abandon_confirm/` or from a build with no render; a number with a ruling's name beside it is that ruling's. Brought up to B2's pass 1 at 5:01 PM MT (clock read): what was drawn and what was counted without render, and what my own eyes found in the pictures.

## What the screen is

The prompt that asks before a saved run is given up: `ABANDON THIS RUN?` from the Resume panel, and `ABANDON AND RIDE?` from the Loadout when a new ride would replace the saved one. What it holds and does is in `game-plan/SCREENS-menus.md`; the prompt has no heading of its own there: it is the row `Abandon confirmation` of `## Redraw list for the reference chat`, and under `## Brief for the painter` the row `Resume and confirmations` of `### Layouts by device` and the row `Abandon or replacing a ride` of `### Copy for new screens and states`. It was built to the painted reference UI80-3_m1 (upright phone); no painting shows the other shapes.

## Arrangement

On every shape the prompt is the library's plain confirm, centred over the dim: the crest and the head, a rule, one line (`You keep {amount} gold. No survival or clear bonuses.`) in `body` Bold (13a point 7), and two buttons side by side: `CANCEL`, a gold `main` (`button.gold`), at the left, in focus when the prompt opens; the action `ABANDON` (`menu.abandon.action`), a `warn`, at the right (M15, title 13, SHARED S8, P2C-26). The `warn` is `button.warn`: the iron button with its face tinted `#5D2B28` by code, cream word (P2C-135 (b)). The prompt has no X. The module lays nothing of its own. `abandon` lies over the Resume panel over Main; `abandon_and_ride` lies over the Loadout (M14: Save A, Keep Level 4, wallet 1,997). The prompt is a menu's prompt inside the page block: it does not lie over the live field, so it says no `over_field` and names no pin (P2C-141 (e), P2C-151 (c)).

Computer, 1920 by 1080 px. Prompt 785 by 333.5; head at 56; line at 30; buttons 359 by 102, `CANCEL` at 56, `ABANDON` at 51.

iPad, 1024 by 768 pt. Prompt 527 by 248; head at 44; line at 20; buttons 239.5 by 80, words 32 and 30.

Sideways phone, 852 by 393 pt. Prompt 428 by 176; head at 32; line at 16; buttons 191 by 52, words 25.5 and 23.5.

Upright phone, 393 by 852 pt. Prompt 361 by 207; head at 28; line at 16 on two lines; buttons 157.5 by 56, words 19.5 and 18.

At 125% and 150% Text size. MEASURED on the three moments at the three Text sizes on the four shapes, 36 builds with no render. The buttons stay side by side on every shape and the line grows, so the prompt grows: upright phone 361 by 216.5 then 226.5; sideways phone 525 by 180.5 then 530 by 214.5; iPad 648 by 254 then 769 by 260; computer 967 by 342.5 then 1016 by 405.5. The head word keeps its size on every shape. Nothing in the prompt scrolls in any build, so both buttons are in view at rest at every size on every shape (P2C-153 (b)). Where a prompt's buttons do stack, the action stands above and `CANCEL` at the foot (P2-44); no layout of this screen stacks them.

The buttons' words at a larger Text size. They are the same at the three sizes on every shape (P2C-143 (m), P2C-168 (c): a prompt's pair is capped at its 100% size; the library holds it since its eighteenth stamp). MEASURED by the module's trace on the nineteenth stamp, `CANCEL` and `ABANDON`: upright phone 19.5 and 18; sideways phone 25.5 and 23.5; iPad 32 and 30; computer 56 and 51. The plates widen with the prompt at 125% and 150% and the words keep their size: sideways phone 191, 239.5, 242 wide; iPad 239.5, 300, 360.5; computer 359, 450, 474.5.

## Rulings that hold

1. Part 3, M14 (LR391). As drafted: `ABANDON AND RIDE?` lies over the Loadout, Save A, Keep Level 4, wallet 1,997.
2. Part 3, M15 (LR392), as changed by P2C-26. The prompt's action is `button.warn`, not the destructive red, and the prompt opens with `CANCEL` in focus. `button.warn` is the iron button tinted by code (ruling 10). The red stays for step two of Delete alone. The action reads `ABANDON` on both titles (`menu.abandon.action`), not `CONFIRM`.
3. P2C-43 (f). `menu.abandon.action` is bounded 132/16/1.
4. Part 2, prompts.md, title 13; SHARED S8. `CANCEL` is the gold `main`; the action is `warn`.
5. P2-44. In a stacked prompt the action stands above and `CANCEL` at the foot.
6. 13a point 7. The prompt's lines are `body` Bold: 16, 16, 20 pt and 30 px.
7. P2C-88 (a), (f). The words on the buttons are capitals and keep their size at every Text size.
8. P2C-27. A prompt too tall for its shape at a Text size: the head and the buttons never move; one well scrolls.
9. P2C-122 (b). The sideways layouts at 150% that show Main behind the prompt carried Main's stand-in of P2C-111 (h); they were to be counted again when `button.second2` loaded. It is loaded (its row in `parts/parts.json` carries the status `fault`), `LEVEL SELECT` wears it, and the count is the one under `Moments and counts`.
10. P2C-135 (b). `button.warn` is not the painted orange plate. It stays what LR247 (7) made it: the iron button (the landed `button.iron`) with its face tinted by code to `#5D2B28`, cream word, for the Abandon's action among others. The landed orange plate loads as `button.warn.painted` and is drawn by nothing. Entry 2.6 of the redraw order was the lead's error, by his own word in the ruling.
11. P2C-147 (p). A stand-in note whose piece has landed is dropped, and a note that names no part gains the part's name where one exists. Section `Stand-ins` below is read against the kit as loaded.
12. P2C-153 (b). The ways on stay in view. Both buttons of the prompt are in view at rest at every Text size on every shape (MEASURED, 36 builds).
13. P2C-141 (e), with P2C-151 (c). Only a layout that lies over the live field says `over_field` and names pins. No layout of this prompt does.
14. P2C-143 (m), with P2C-168 (b), (c). A display word (a title, a button's word) is never drawn larger at 125% or 150% than at 100% on the same shape; `chrome.prompt` holds it, for the head and for the pair. MEASURED on the nineteenth stamp: both hold on the four shapes (see `The buttons' words at a larger Text size`).

## Moments and counts

Three moments, each on the four shapes, 12 layouts: `abandon`, `abandon_and_ride`, `focus_cancel`.

Pass 1 of B2, Tue Dec 1, 2026, on the library's twentieth stamp (`dk/chrome.py` da12aa65, live 4:13 PM MT, STATED by the library builder; the md5 MEASURED by me); the tool was compose release 3 (`compose.py` b2bdcb72, live 4:44 PM MT, STATED by the lead; the md5 MEASURED by me) for the pictures at 100%; the four at 150% were drawn from 4:43 to 4:45 PM MT, across the change. Each line is MEASURED by me from the run's log (`/tmp/title_layout_writer/b2_all.log`; the hours are the log's own clock lines).

- Drawn at 100%, the three moments on the four shapes: 12 pictures, each PASS, no MISS, tool exit 0, ended 4:49:09 PM MT.
- Drawn at 150%: `abandon` on the four shapes, 4 pictures, each PASS, 4:45:03 PM MT.
- Counted without render: 125%, 150% and 100% in that order, exit 0, lint PASS, 4:53:59 to 4:54:32 PM MT. 12 layouts at each size; the layouts on disk are the 100% ones. The first count, 4:42 to 4:43 PM MT, ended with exit 1 at 125% and 150%: `abandon_and_ride` on the upright phone, the sideways phone and the iPad was OWED, `the parent under this prompt is owed: screens/loadout.py, moment 'save_a': TypeError: cannot use 'list' as a dict key`. The Loadout module is another writer's and was being edited; nothing of mine changed between the two counts.
- No stop and no MISS is left at any of the three sizes.

Not drawn in pass 1: every other moment at 125% and 150%. Those pictures are pass 2's, on the lead's word (PART-B2-TWO-PASSES), and every picture that shows a part of kit load 2 is drawn again then (the lead's mail of 4:27 PM MT).

Before it, each MEASURED by me with no render and passed the same way: on the seventeenth stamp, 1:54:52 to 1:57:02 PM MT; on the fifteenth stamp, 10:13:54 to 10:15:44 AM MT.

## Stand-ins

Read against the kit as loaded (P2C-147 (p)). The module lays no stand-in of its own, and the prompt's own pieces are no stand-ins now.

| What | Where | What stands in | Part named | Ends with | Ruling |
| --- | --- | --- | --- | --- | --- |
| The views behind the prompt | `abandon`, `focus_cancel` (the Resume panel over Main); `abandon_and_ride` (the Loadout) | their own stand-ins. Main's: the lettering set by code; the icon's seat on `button.iron` and `button.second2` (the layouts' notes name the plate). The Loadout's, as its layouts' notes say: a head cut by a box from the thing's picture; a gold line by code over the iron rim of the chosen tile; the rim and ground of a tall or a low tile by code; the locked picture tile | see `out/main_menu/look/RULES.md`, `out/resume_panel/look/RULES.md` and the Loadout writer's `RULES.md` | see those files | see those files |

Left the table at the kit switch (the library's sixteenth stamp, 11:51 AM MT), each with the kit entry that ended it:

- The gold button: 2.1 `button.gold` is loaded from the redraw and drawn on `CANCEL`.
- The crest and the seal of the head: 1.5 `panel.crest`, 1.6 `seal` and `seal.star.wax` are loaded from the redraw and drawn.
- The stretched plate of `LEVEL SELECT` on Main behind the prompt (sideways phone, 150%): 2.4 `button.second2` is loaded and drawn (P2C-122 (b)).

Corrected, not ended: this table named 2.6 `button.warn` as the piece that would end a stand-in on `ABANDON`. That was wrong after P2C-135 (b): the tinted iron plate is the ruled face, not a stand-in, and no painted piece replaces it.

Not stand-ins of mine, said so that nobody counts them twice. MEASURED in `parts/parts.json`: the row of `panel.frame` (the prompt's own panel, every layout) carries the status `fault`. It is the library's piece to mend or to name.

Seen in pass 1, with my own eyes: the tinted `button.warn` beside the landed `button.gold` reads as ruled on the four shapes at 100% and at 150%; the pair's words are of one size at both. Nothing of the table ended in pass 1: Abandon confirm 1.

## Seen in pass 1

What my eyes found in the Abandon confirm's pictures (pass 1, 5:01 PM MT, clock read): nothing broken. The head is whole on its plate, the body's lines are whole, the pair is in view and of one word size at 100% and 150% on the four shapes, and the parent under the prompt is dimmed and whole.


## Seen in round 1 (the farm's pictures at 150%, the tree of 7:06 PM MT, Dec 1)

Opened by me on the sheets `p2_150_<shape>_<n>.jpg` in this folder: 12 pictures, no MISS line (MEASURED by the lead on the logs). The prompt stands whole over the Resume panel and over the Loadout on the four shapes; CANCEL holds the focus. No new fault seen.

## Seen in round 2 (the farm's pictures at 100%, 125% and 150%, the snapshot of 8:10 PM MT, Dec 1)

Opened by me on the sheets `p2_100_<shape>_<n>.jpg`, `p2_125_<shape>_<n>.jpg` and `p2_150_<shape>_<n>.jpg` in this folder: 12 pictures a size, 36 in all. Every `_measures.md` says PASS on its first line and holds no MISS (MEASURED 8:45 to 8:46 PM MT). The prompt: nothing wrong seen at the three sizes on the four shapes; the module is unchanged (md5 00e72cc1). Counted without render on the live tree at the three sizes, 9:03 to 9:05 PM MT: 12 layouts a size, exit 0, lint PASS, 0 MISS. Against round 2's layouts (MEASURED 9:05 PM MT, boxes compared, no pictures) the prompt is the same in every layout at each size; what differs is the screen drawn behind it: Main (my cures of round 2) and, not mine, the Loadout behind `abandon_and_ride_upright_phone` at 125% (`pickers` 429 pt high in round 2, 397 live). Seen and not mine to set, sent to the lead at 9:08 PM MT: on the upright phone at 150% the body breaks as `You keep 266 gold. No / survival or clear bonuses.`; behind `abandon_and_ride_computer_t150.webp` the Loadout shows two small bracket marks under the stand.

## The lead's word of 9:31 PM MT, Dec 1 (after round 2; for round 3)

The prompt is unchanged (md5 00e72cc1). The Main drawn behind it carries the Resume card's land name at the foot of its room on the iPad at 125% (`abandon`, `focus_cancel`; `_title_parts.py`, md5 60415afd; see Main's `RULES.md`). Counted without render, 9:40 to 9:41 PM MT: 12 layouts a size, exit 0, lint PASS, 0 MISS. Not mine: the Loadout behind `abandon_and_ride_upright_phone` at 125% moved again since the count of 9:19 PM MT (`pickers` 397 to 433 pt high). The two breaks sent at 9:08 PM MT went to the text tools builder with a rule (a break at a sentence's end before a balanced one where the room holds it; a figure not parted from the word it counts); the prompt takes what he gives.

## Round 3, counted and not seen (written 1:01 AM MT, Dec 2, clock read; stamp 23B, release 5; replaces the section written at 12:02 AM MT on stamp 23)

- The prompt takes `under=` and `opener=` (ABANDON in the Resume panel, RIDE OUT on the Loadout). MEASURED 12:55 to 12:58 AM MT, Dec 2, without render: 12 layouts a size, lint PASS, 0 MISS, no `OPENER CUT`. Against stamp 23 the prompt's top is 3 to 6 lower and it is 6 to 12 less tall (the head under the crest). On the sideways phone at 150% the three prompts stand level, top 88.
- The upright phone at 150%, three layouts alike: `prompt` [16, 319.5, 361, 262], the body [35, 400, 323, 86.5] (three lines' room, the library's count), CANCEL [35, 506.5, 157.5, 56], ABANDON [200.5, 506.5, 157.5, 56]. Where the lines break is not seen.

## Round 3, seen (the farm's pictures at 100%, 125% and 150%, the snapshot of 1:09:12 AM MT, Dec 2: release 5, stamp 23B; written 2:30 AM MT, Dec 2, clock read)

Opened by me, 12 pictures a size, 36 in all, on the four shapes. Every `_measures.md` says PASS on its first line and none holds the word MISS (MEASURED). The sheets `p2_100_*`, `p2_125_*` and `p2_150_*` that the sections on rounds 1 and 2 name as in this folder were deleted on Dec 2 for the disk (noted in `lead/DISK-NOTES.md`); round 3 replaced the pictures they showed. Round 3's sheets stood under `/tmp` and were deleted as read (the lead's mail of 1:55 AM MT: no copies of pictures). The module did not change (md5 7998756c2bd6834f0c80c3b9ba538f18). The prompt itself reads well at every size on every shape. What was seen is where the prompt stands over what lies behind, the library's place rule; each is a note, none a MISS:

- A2. `abandon_and_ride_upright_phone.webp`, 100%: the prompt's top cuts `Knight's Plate` behind the scrim and the seal stands on the left end of `OUTFITTER` (`PROMPT CUTS 1: OUTFITTER`); `Destrier • Equipped` stands right under the prompt's foot. The Loadout behind is not mine.
- A1. `abandon_upright_phone.webp` and `focus_cancel_upright_phone.webp`, 100%: the seal lies on the pill word `Weapons` behind (the note `PROMPT CUTS 0; plates only 4`).
- A3. `abandon_sideways_phone_t150.webp` and `focus_cancel_sideways_phone_t150.webp`: the seal touches the feet of `E` and `R` of `RESUME RUN`; two seals stand close, one over the other.
- A4. The upright phone at 150%: the prompt's top cuts the plate's last line `04:30` behind the scrim.
- The body stands on one line on the sideways phone at 125%, on the iPad at every size and on the computer at 100% and 125%.
- Main's orange Resume card shows at the left edge through the two scrims on the wide shapes (see the Resume panel's RULES.md, Round 3, seen, 7).

MEASURED after the lettering's cure in `_title_parts.py`, count without render 2:19 to 2:29 AM MT: 12 layouts a size, exit 0, lint PASS, 0 MISS; against round 3's layouts 0, 2 and 0 of 12 differ at 100%, 125% and 150%, by the lettering of the screen behind. Not drawn again.

## Round 4, built on the lead's rulings of 2:57 AM MT, Dec 2 (written 3:17 AM MT, Dec 2, clock read; stamp 23B, release 5; counted, not drawn)

The prompt is unchanged (`abandon_confirm.py`, md5 7998756c). It builds over the Resume panel, so the iPad's and the computer's layouts carry the panel's new arrangement behind the scrim (see the Resume panel's `RULES.md`, Round 4, built). By (ah) what lies behind a prompt is ground: A1 to A4 stand. MEASURED, count without render, 3:14 AM MT: 12 layouts a size, exit 0, lint PASS, 0 MISS; with each of the eight lands: 0 MISS, lint exit 0.

## Round 4 on stamp 24 (written 5:16 AM MT, Dec 2, clock read; release 6, `dk/widgets.py` 7af3e65ecf999b474d2fa258ce032ff0; counted, not drawn)

- Nothing of the prompt changed. The ground behind it (the Resume panel and the card) moved with the rivet pads of `_title_parts.py` and `resume_panel.py`; by (ah) what lies behind a prompt is ground.

MEASURED, count without render, 5:08 to 5:09 AM MT: 12 layouts a size, exit 0, lint PASS, 0 MISS at 100%, 125% and 150%; 8 layouts a size moved against the count before the rivet pads.

## Round 4, seen (the farm's pictures at 100%, 125% and 150%, the snapshot of 5:48:58 AM MT, Dec 2, stamp 24b; written 7:47 AM MT, Dec 2, clock read)

Opened by the writer between 7:31 and 7:50 AM MT (clock read), on 114 sheets of his own of one to six pictures each, deleted when read; 30 of the sheets were opened a second time, each matched its first note, and each kind of finding below was held against a picture of it a second time. Nothing is built and nothing is drawn after the snapshot: the modules stand as it took them, and what a picture shows wrong is a known item, the last head of this file. Reads made before 7:26 AM MT are not used. Read: 36 pictures, 12 at each of the three sizes.

No fault found. The body holds one line, or a sentence a line where it takes two; on the upright phone at 150% it holds three lines (`You keep 266 gold.`, `No survival`, `or clear bonuses.`), each sentence from a new line and no word cut. The seal, the crest, `CANCEL` and `ABANDON` stand whole on the four shapes at the three sizes. What lies behind the prompt is ground (the Resume panel's and the Loadout's own items are theirs).

## Open

None. Closed since the first half: the pair's words at 125% and 150% on the sideways phone and the iPad (30 and 28, 38 and 35 at the seventeenth stamp). The library caps a prompt's pair at its 100% size since its eighteenth stamp (STATED by the library builder, 2:13 PM MT; MEASURED by me in the trace).

## Plan facts replaced

LR500-05 (`CANCEL`, `ABANDON` in the row `Abandon or replacing a ride` of `### Copy for new screens and states`).

## Known items

None.
