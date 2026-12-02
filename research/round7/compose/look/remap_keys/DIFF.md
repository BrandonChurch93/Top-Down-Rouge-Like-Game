# remap_keys: no painted reference; the design carried over

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT.
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

STATED (`list/screens_menus.json`): all six moments are `never_drawn`. No picture of Remap keys and no painted key cap exists.
Design carried over (M26, LR403: a full view like Settings): the Settings rows of R5 UI34-1 m6 on the computer and R6 UI69-2 m6 take 2 on the iPad. Two sheets, both opened: `list_computer.jpg`, `list_ipad.jpg`. All 16 pictures share this one arrangement.

## Arrangement

1. B. Painted Settings is a framed iron panel on a painted sky, with the crest, a centred title and a worded BACK button at the top left. Composed: a header bar with an arrow box and the title at the left, the list on bare ground. Follows the header of G2R-13 and the Settings rebuild.
2. B. The list fills 52% of the computer's width and 69% of the iPad's, with empty ground at both sides; the painted list fills its panel.
3. B. Rows: painted lines parted by thin gold rules, the control at the right end; composed each row its own `plate.row`.
4. PROPOSAL kept. `Reset to defaults` at the foot, right, under the list: no reference.
5. R. Key legend at the foot left on the computer: painted Settings has none (M25, LR402).

## Size and weight

6. B. Row words: painted about 1.45 times composed on the computer, 1.7 times on the iPad (MEASURED on `Effect brightness` in the Settings sheets).
7. B. Row height: painted about 52 pt on the computer and 58 on the iPad; composed 79 and 61 (my PROPOSAL 7 of the first report, for the plate's room). Larger words on lower rows.
8. B. Title: painted centred and about 2.4 times as wide.
9. B. Key slots: the nearest painted thing is the choice plate, about 310 by 43 pt on the computer; composed slots 156 by 56 px on the computer (107 by 40 pt on the iPad) with cap letters of 18 px (12 pt). Cap size from G2R-13.
10. B. Column heads `Primary` and `Secondary`: small, grey, sans; the painted heads of this family are gold serif (`Save status`).

## Trim

11. B. Crest, star divider under the title, frame, painted ground: as Settings.
12. K. Key caps and controller caps: no painted cap to match; the kit's caps stand.
13. B (library). Focused row: painted a gold line and glow round the whole row (`Guide arrows`); composed rings the one slot. Keep the slot ring (the slot is the thing pressed) and add the row glow.

## How I would rebuild (each B)

- 1, 8, 11: the header and panel parts of G2R-13, as Settings uses them. Nothing private.
- 2, 3, 6, 7: the list inside the panel at its full width; ruled rows from the library (the same row Settings takes), at the G2R-13 sizes.
- 9, 10: slot plate and cap sizes from the ruling; heads in the section-head style.
- 13: `w.row(..., glow=True)` or the library's focused-row state.

Counts: B 10, R 1, K 1, F 0, C 0; PROPOSAL kept 1.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, `G2R-13, Part 1`. Sizes are iPad (pt), computer (px). No reference: point 5 (laid by the tables and parts in the arrangement of the nearest painted shape; the sheet says `no reference`).

Each B line, the part and the size it is built with:
- 1, 8, 11 (panel, head, crest). Point 27: Settings is a tall panel with a head of the first form (point 20), and Part 2 gives it. Remap takes the same panel and head with its own word: OPEN 11. Seal 80, 97 (point 21); Back box 64 w, 72 (point 13).
- 2, 3 (list at full width, ruled rows). The Settings row part, as Part 2 gives it; sides and room by point 39.
- 6 (row words). `label` 26, 32 (point 7).
- 7 (row height). The slot's height and point 39's room: slot `small` 56 w, 80 w (point 13). My PROPOSAL 7 of the first report (rows of 61 and 79 for the plate's room) falls into point 39.
- 9 (slots and caps). Slot: `small` plate 56 / 26 w, 80 / 36 w. The cap inside: OPEN 12.
- 10 (column heads). `section` 26, 39 (points 7, 33); gold capitals, form `rules` or plain, as the Settings rows' head is ruled.
- 13 (focused row). The library's focused-row state; the ring on the slot stays.
- `Reset to defaults`: `second` 68 / 30, 96 / 45 (point 13). Legend: `fine` 22 px on the computer, over the 18 px floor (point 12). The capture and swap prompts: the prompt head of point 20, title `display2` 44, 56, lines `label`.

My PROPOSALS (`scr.propose` in the module):
- Falls, point 2: the list 720 pt wide at most in the middle of the page (painted Settings fills its panel): OPEN 11.
- Stand, nothing painted to depart from (all moments never drawn): the capture prompt's head and no ring on CANCEL while it waits; a slot as a small plate with the cap in it, all slots one width; an arrow key shows its own mark; `Reset to defaults` at the foot right; the legend Enter CONFIRM, Esc BACK; a swapped row marked by the row's selected state; the Controller tab's read-only row; PlayStation's shapes on its caps. Each is said again in my report after the rebuild, for Part 2 to name or strike.

Counts unchanged: B 10, R 1, K 1; PROPOSAL kept 1. Open questions: `out/remap_keys/look/OPEN.md`, lines 11 and 12.

## After Part 2 and P2C-27: rendered (2:58 AM MT, Dec 1)
MEASURED by the render of 2:35 to 2:51 AM MT through the slot wrapper (`make.py <module> --text-scale 1`), by `make.py <module> --text-scale all --no-render` and by `dk.measure --fit-layout --longest`. The pictures and sheets of this folder are of this build, made after the library's second stamp (2:29 AM MT). Every sheet was opened by the writer. Where a line above this section speaks of the old pictures and this section says otherwise, this section stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

Count: 16 pictures at Text size 100% (eight moments, iPad and computer), all PASS; 2 sheets (`list_computer.jpg`, `list_ipad.jpg`), beside the painted Settings, since Remap keys was never drawn. Layouts at 100%, 125%, 150%: 16 each, lint PASS; longest text 0 misses. No cure changed the arrangement at 125% or 150%.

Built to Part 2, now with the library's parts (second stamp): the tall panel (`w.tall_panel_box`), the head with Back in it at the left on the title's line (`w.panel(head=, back=True)`), the rows as lines in one well with a thin gold line between and the bar inside (`w.lined_well`), the small cap inside each slot (`w.cap(slot=True)`: 29 pt, 43 px, letters `small`). Lines 1, 2, 3 and 11 above are cured by this; lines 6 to 10 are rebuilt to Part 2's sizes (names `label`, slots `small`, heads `section`, the title in the panel's head).

Differences that stand, each with its letter:
1. R. Rows are 95 px and 69 pt high for the slot's 72 px and 48 pt; painted Settings rows are about 52 and 58.
2. PROPOSAL kept. `Reset to defaults` (`second`) at the foot right, outside the scroll: no reference.
3. R. Key legend at the foot left on the computer (M25, LR402).
4. K. Key caps and controller caps: no painted cap to match; the kit's caps stand. An empty slot shows a dash.
5. PROPOSAL. The row a swap changed wears the kit's row plate, as the library's lined row in focus does.
6. R. With a controller: the tabs Keyboard and Controller under the head, and a `Button prompts` row over the well.

STAND-INs left: none.

## After P2C-61 (e): rendered (4:50 AM MT, Dec 1)
MEASURED by the render of 4:28 to 4:48 AM MT through the slot wrapper and by the counts. 18 pictures at Text size 100% (nine moments, iPad and computer), all PASS; 2 sheets (`list_computer.jpg`, `list_ipad.jpg`), each opened by the writer. Layouts at 100%, 125%, 150%: 18 each, lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- P2C-61 (e), the capture heading. It is laid for the widest action name: the prompt is given every action's name (`among=`), so it has one width and its heading one size whichever slot waits. The heading's room is 380 pt on the iPad and 532 px on the computer (the panel is 420 pt and 588 px). `Turn Plinth Right` asks 375.2 pt and 477.6 px at the full `display2` (44 pt, 56 px), so every one of the 17 names stands on one line at full size at 100%, 125% and 150% (`display2` does not grow with Text size). Nothing misses. If a longer name came, the library's order gives: the panel widens by its ladder, then the heading takes two lines, then it steps down.
- P2C-61 (e), `menu.remap.capture_pad`. New moment `capture_pad` (not in the list; asked by the lead): a controller attached, the Controller tab, the slot of Reroll waiting; the prompt shows `Reroll`, `Press a button, or B to cancel`, one CANCEL. PROPOSAL: no `Primary` or `Secondary` line there, since the controller list has one slot a row.
- The other differences of the section above stand as they are.

- The library's fifth stamp (4:49 AM) moved nothing here. MEASURED: the 18 layout files built after it are the same as those the pictures were made from, so the pictures of 4:28 to 4:48 AM stand.

STAND-INs left: none.

## After P2C-88: rendered (7:00 AM MT, Dec 1)
MEASURED by the render of 6:31 to 6:53 AM MT through the slot wrapper (strings live 6:11 AM) and by the counts. 18 pictures at Text size 100% replaced, all PASS; 2 new pictures at 150% (`controller_caps_ipad_t150.webp`, `controller_caps_computer_t150.webp`), PASS; 2 sheets made again (the painted half carried over), each opened by the writer. Layouts at 100%, 125%, 150%: 18 each, lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- R (P2C-88). The tabs read `KEYBOARD` and `CONTROLLER`, the foot button `RESET TO DEFAULTS`. The button's plate is wider for the capitals (iPad 211 to 250 pt, computer 305 to 363 px); its word keeps its size. The legend's words are as their keys give them.
- R (P2C-88 (g)), Text size 150% with a controller (`controller_caps*`, `capture_pad`): the legend asks 662 pt beside a room of 660 (iPad) and 1045 px beside 1001 (computer). The legend keeps the last line to itself and the button stands over it; the list gives 41 pt (iPad) and 62 px (computer) of its height. At 100% and 125%, and on the keyboard moments at every size, the legend and the button share the line as before.
- The other differences of the sections above stand as they are.

STAND-INs left: none.

## After the kit switch and pass 2: round 2 drawn (snapshot 8:10 PM MT, Dec 1)
MEASURED by me, 8:37 to 8:52 PM MT: 18 pictures a size at 100%, 125% and 150% Text size, drawn on the lead's farm from the snapshot of 8:10:00 PM MT on release 4 of the tool and stamp 22 of the library (STATED, the lead's mail of 8:36 PM MT), each opened and read; every measures file says PASS. The counts and their hours are in `RULES.md`, Moments and counts.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- K ended. The caps are the piece (`key.square`, `key.wide`, `cap.round`, `cap.bumper`, `cap.trigger`, `cap.small`); the slots are `button.small`; `button.iron` for `RESET TO DEFAULTS` and `CANCEL`; `plate.row` for `Button prompts`; `tab.selected` and `tab.unselected`; the seal and the crest; `icon.back` (`RULES.md`, Stand-ins).
- R (P2C-161 (d) with the lead's ruling of 7:42 PM MT that goes into P2C-193). The lists take way (2): the rows grow until whole rows fill the window. Seen: six whole rows in the keyboard list on both shapes at each size, and at the end stop of `key_caps` the window's top falls between two rows, with no tail. The numbers are in `RULES.md`, The list at rest.
- R (P2C-186 (b), the same ruling). The controller list on the iPad is left as it falls (its cut row `Skip` shows 34 of 64 pt at the foot) and ends with a tail of 34 pt, shown at its end stop only; no moment shows that end stop. For the lead's word (`READING.md` (b) 12; my mail of 8:52 PM MT).
- K, not mine. `tab.selected` is laid longer than its plain run and a dark seam shows after the R of `CONTROLLER` on the iPad at each size, fainter on the computer (`controller_caps_ipad.webp`, `_t125`, `_t150`). Written to the lead at 8:52 PM MT.
- K. The frame is the first kit's `panel.frame`; the head's rule and the selected row's rim and glow under `swap` are drawn by code; the scroll bar is the tool's.
- Seen, no fault by rule: at 150% on the computer the capture prompt's line stands on two lines, the last `to cancel`.
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none.

## After rounds 3 and 4: counted for the last drawing (snapshot 5:48:58 AM MT, Dec 2)
Round 3 was drawn on the lead's farm from the snapshot of 1:09:12 AM MT, Dec 2 (release 5, stamp 23B; STATED, the lead's mail of 1:55 AM MT); MEASURED by me, 1:55 to 2:24 AM MT: every picture of this module at the three Text sizes opened and read; the whole list is `dk_decisions/round7/saves_layout_writer/close/ROUND3-READ.md`. Round 4 is the last drawing (STATED, the lead's mails of 5:00 and 5:53 AM MT); the module is frozen from its snapshot. The counts and their hours are in `RULES.md`, Moments and counts. What a picture of round 4 still shows wrong stands as one line under `## Known items` in `RULES.md`.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- Changed in round 3 (`screens/remap_keys.py` c4b29970c4ba9f1e4401fcb711001bcb; taken by the lead, 2:57 and 3:06 AM MT). After a swap both marked rows stand whole in view (in round 3 `Banish` lay under the foot and at 150% on the computer `Reroll` itself was cut): the list moves the least that holds both, to 103, 101 and 111 px on the computer and 73.5, 72 and 71 pt on the iPad at the three sizes; where a window cannot hold both, the row in hand holds (the lead's G4).
- R (P2C-193 (ad)). The row in hand stands whole: `capture` on the computer at 150% moves by 10 px.
- R (the lead's S1; P2C-186 (b) with P2C-161 (d)). The list's foot at rest shows an action's name whole or not at all. The controller's list on the iPad takes way (2): rows of 71.5, 68 and 67 pt, four whole rows, no tail. On the computer the controller's list keeps rows of 94 px at 100% and 125% (the cut row `Skip` shows 82.5 and 80.5 px of 94, its name whole) and 96.5 px at 150%.
- The two slots of a row stand 14 apart on both shapes (11 px and 8 pt before), twice the ring's reach, so a slot's ring is 7 from the slot beside it (4 before).
- K (stand-in; stamp 24). Under LT and RT the library's `cap()` lays `cap.trigger.wide`, a draft take (STATED, the lead's mail of 5:00 AM MT); 24 of the 54 layouts differ from stamp 23B in that part only, no box moved (MEASURED).
- B (library and words; known item). In the controller's legend `Previous Tab` and `Next Tab` stand in title case beside `CONFIRM` and `BACK` in capitals. Out of round 4 by the lead's word (item O).
- R (P2C-193 (ah)). The capture prompt's edge through the list's words under the dim stands by sight.
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none; one stand-in of the library's is new, `cap.trigger.wide` (`RULES.md`, Stand-ins).

## Round 4 read: what the farm's pictures still show (6:28 to 6:59 AM MT, Dec 2)

Round 4 was drawn on the farm from the snapshot of 5:48:58 AM MT (STATED, the lead's mail of 6:27 AM MT, Dec 2). Every picture of this module was opened and read by me at the three Text sizes; nothing was built and nothing drawn here. Each fault is one line under `## Known items` in `RULES.md`; this section says the same in short and names what stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- B (library and words; known item, 24 pictures). The legend's casing, as before.
- B (mine; known item, 2 pictures). On the computer at 150% the capture prompt's sentence takes two lines with `to cancel` alone on the second; the iPad holds it on one line.
- R (P2C-161 (d) (2); row LR509 (6)). The cut row `Skip` at the controller list's foot on the computer at 100% and 125% shows its name whole. R (P2C-193 (ah)): the capture prompt over the slots.
- K (stand-in). `cap.trigger.wide` under LT and RT lies below the fold in every picture: it is in the layouts and in no picture.
- UNKNOWN whether ruled, said to the lead: the Nintendo legend reads `B CONFIRM` and `A BACK`, by the buttons' places on that pad.
- The dark seam after the R of `CONTROLLER` on the selected tab's long run, seen in round 2 (`RULES.md`, Stand-ins), is not seen in round 4's pictures (crops of `controller_caps` on the iPad and the computer at 100% and 150%).
- Seen and good: the swap with both marked rows whole, the key caps, the lists' feet, the slots 14 apart.

STAND-INs left in the module: none; one stand-in of the library's, `cap.trigger.wide` (`RULES.md`, Stand-ins).
