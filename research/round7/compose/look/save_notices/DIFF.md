# save_notices: reference against composed

Layout writer for the save prompts, Mon Nov 30, 2026, written by about 9:37 PM MT, composed numbers checked 9:42 PM MT. Sheets in this folder, eight, all opened.
Labels: MEASURED (read off the sheet by eye, about), STATED (a named file), UNKNOWN, PROPOSAL.
How measured: painted numbers read by eye on the sheets and on two ruler crops (iPad and upright step 2), give or take 4 pt (8 px on the computer). Composed numbers MEASURED from `out/<screen>/<moment>_<shape>_measures.json` (Text size 100%) and the layout built in memory at 100% (no render). Computer numbers are px of 1920.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.
The banner is a library part (rule BN; `chrome.banner`); my module gives it words. Every B below is an ask to the library, and I change my calls to match.

References (8 of 24 pictures have one):
- cannot_save_banner: upright R6 UI69-3 m6 take 2; sideways R6 UI69-4 m6 take 2; iPad R6 UI69-2 m6 take 2; computer R5 UI34-1 m6.
- other_tab: upright R6 UI69-3 m7 take 2; sideways R6 UI69-4 m7 take 2; computer R5 UI34-1 m7; iPad R5 UI34-2 m7 (cut from the sheet, low detail).
- No reference: cannot_save_first_launch carries the m6 banner onto the Title (UI67); other_tab_read_only carries the m7 notice onto Main (UI68); incompatible carries the prompt of UI69 m5 (crest, gold title, divider, worded buttons) as a full view; controller_lost_menu draws nothing new and is Settings m1.

## Arrangement

1. MATCH. The banner's place: under the header, over the tabs, across the panel, on all four shapes.
2. B. Banner on the upright phone: painted one plate of two rows, the icon and the words in the first, two equal buttons across the whole width in the second. Composed: the two buttons small, at the right end of the second row.
3. MATCH. Banner on the sideways phone, the iPad and the computer: one row, words at the left, the two buttons at the right end.
4. R. other_tab: painted has no banner. The notice stands in the `Save status` row of the Save group, with `Take over` in that row (upright: a gold button as wide as the card under the line; wide shapes: a gold button at the row's right end). Composed: the banner of rule BN at the top with `Take over`, and the line again in `Save status` with no button (BN; M31, LR408: one banner, the same on every menu).
5. B. `Take over` is the one gold thing in the painted pictures; composed draws it as an iron `button.small` like `Retry save`. PROPOSAL: the banner's first action in the gold kind when it is the only way on.
6. Not mine: the Save group under the notice (disabled buttons two by two on the phone, Credits) and the Settings header are in the Settings writer's DIFF.

## Size and weight

7. B. Banner words. MEASURED width of `Progress cannot be saved`: painted 1.2 times composed on the upright phone, 1.4 sideways, 1.7 iPad, 1.75 computer. Painted serif, bold; composed sans.
8. B. Banner buttons on the upright phone: painted 155 pt wide each; composed 100 and 112 pt. Words about 1.3 times.
9. F, part. Banner button height: painted about 35 pt on both phones; composed plate 40 pt (`rules.json` sizes, `small`) inside a touch rectangle of 48 pt (`touch_min`, MEASURED 100 by 48 and 112 by 48). The 48 pt rectangle stands; the plate may go to the G2R-13 size.
10. F, part. Banner height on the sideways phone: painted 46 pt; composed 61 (the 48 pt touch rectangle and the plate's room each side, `w.row_in`). Upright: painted 101, composed 85: B, taller with item 2.
11. B. Warning icon: painted a filled amber triangle about 30 pt; composed an outline of 14 pt.

## Trim

12. B. A gold line parts the words from the buttons on the iPad; composed none.
13. K. Banner plate: painted a long iron plate with a gold rim and a rivet at each end; `plate.row` has a band and an inner gold line.
14. K. Banner buttons: painted small iron buttons with rivets and a bright rim; `button.small` has no rivets.

## How I would rebuild (each B)

- 2, 8: `chrome.banner` on the upright phone lays its buttons as equal halves of the banner's width under the words.
- 5: `chrome.banner(..., main=True)` or a kind per button, so `Take over` (and `Retry save`) can be gold.
- 7, 11: the sizes of G2R-13 for the role `banner`, the filled `warning` icon at about 30 pt.
- 12: the cell line of the fact row part (import_save item 3).
- incompatible (no reference): the library's prompt head (crest, gold title, divider) over the three stacked buttons, at the G2R-13 sizes.

Counts: B 6, R 1, F 2, K 2, C 0, MATCH 2.

## After G2R-13 Part 1 (10:21 PM MT; nothing built, no render)

STATED: `g2/RULINGS-G2.md`, `G2R-13, Part 1`. Sizes are upright phone, sideways phone, iPad (pt), computer (px).

Each B line, the part and the size it is built with:
- 2, 8 (upright banner, equal buttons). `chrome.banner`; equal widths first (point 16); `small` 40 / 18 on the phones (points 13, 19). The arrangement is not in Part 1: OPEN 8.
- 5 (`Take over` gold). Not in Part 1: OPEN 9.
- 7 (banner words). Vollkorn Bold (point 6); the question on sans is struck. Role not named for a banner; nearest the painting is `label` 20, 18, 26, 32: OPEN 8.
- 11 (warning icon). No row: OPEN 6 (the same note part as Import).
- 12 (gold line on the iPad). Goes with the fact row's cell line: OPEN 4.
- 9, 10 (F, part). Point 19 keeps `small` at its drawn 40 pt on the phones (painted row buttons 39.2 to 40.8); the iPad's is 56 / 26 w and the computer's 80 / 36 w (point 13). So line 9 is now R, point 19, with the 48 pt touch rectangle as before.
- incompatible (no reference; point 5). The prompt head of point 20 and the buttons of point 13: `Export code` main 56 / 32, 52 / 28, 80 / 38, 102 / 56; `Play without saving` second and `DELETE SAVE` warn 52 / 28, 48 / 24, 68 / 30, 96 / 45; stacked at one width, one step for all (point 16). The sentence in `label`. The head without a word: OPEN 10.
- controller_lost_menu, cannot_save_first_launch, other_tab_read_only (no reference): the parents' own rebuilds (Settings, Title, Main) with the banner as above; the sheet says `no reference`.

My PROPOSALS:
- Falls into OPEN 10: `the panel has no title` (point 20 gives every panel a head).
- Stand, no painting departs: the recovery view as one panel with no header and no Back; three stacked buttons in M32's order; the second sentence owed for a broken save (the text file's); the ring stays after a controller is unplugged; the moment is the parent built whole with the banner on it.
- New, follows the painting: `Take over` gold (OPEN 9).

Letters that move: 9 from F to R (point 19). Counts now: B 6, R 2, F 1, K 2, MATCH 2. Open questions: `out/remap_keys/look/OPEN.md`, lines 6, 8, 9, 10.

## After Part 2 and P2C-27: rendered (2:58 AM MT, Dec 1)
MEASURED by the render of 2:35 to 2:51 AM MT through the slot wrapper (`make.py <module> --text-scale 1`), by `make.py <module> --text-scale all --no-render` and by `dk.measure --fit-layout --longest`. The pictures and sheets of this folder are of this build, made after the library's second stamp (2:29 AM MT). Every sheet was opened by the writer. Where a line above this section speaks of the old pictures and this section says otherwise, this section stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

Count: 24 pictures at Text size 100% (six moments, four shapes) and 2 more: `incompatible` on the sideways phone at 125% (no cure needed; rendered to show it holds) and 150% (the cure of P2C-27), both PASS. 8 sheets (`cannot_save_banner`, `other_tab`). Layouts at 100%, 125%, 150%: 24 each, lint PASS; longest text 0 misses.

MISS in the render, 5 pictures, one cause, not in this module: `cannot_save_banner` (sideways phone, iPad, computer) and `controller_lost_menu` (iPad, computer) stand on Settings' Display group, where the lined rows `Health bar under mount` and `Blood` touch (gap 0; asked 8 pt, 11 px). The rows are the Settings writer's, by the library's lined well (`settings 5`). Told to the Settings writer at 2:49 AM MT. The 19 other pictures PASS.

P2C-27 on the sideways phone (the incompatible view): at 150% the sentence stands in a well 73.5 pt high holding 115.5 pt (four lines); two whole lines are in view and the third is cut by the well's foot. The head and the three buttons do not move. At 100% and 125% the view holds with no well. PROPOSAL to the lead: at the plain prompt's width (530 pt, S7) the sentence takes two lines and the view holds at 150% with no scroll.

Differences that stand, each with its letter:
1. R. `other_tab`: painted has no banner; the notice stands in the `Save status` row with `Take over` in that row. Composed: the banner of rule BN at the top with `Take over`, and the line again in `Save status` with no button. The line is read twice on the Save group.
2. R. The banner is the library's (S3): words `label`, `Take over` gold, `Retry save` and `Export code` iron, all `small`. On the wide shapes it stands on one line as painted; on the upright phone words over buttons as painted.
3. K. The banner's warning mark is a small pale outline; painted a large filled gold triangle. Its plate is plain; painted riveted.
4. B (Settings). Under the banner the Settings rows, tabs and groups are the Settings writer's build.
5. R. `incompatible`: never drawn. Head SAVE NOT LOADED, the sentence, then Export code (gold, in focus), Play without saving, DELETE SAVE (`warn`).
6. R. `controller_lost_menu`: nothing new is drawn (GAME-PLAN-settings.md line 256).

STAND-INs left: none in this module.

## After P2C-64 (c), (d) and the library's fifth stamp: rendered (5:14 AM MT, Dec 1; first written 4:50 AM MT, Dec 1)
MEASURED by the render of 4:54 to 5:11 AM MT through the slot wrapper, on the library's fifth stamp (4:49 AM), and by the counts. The sheets were made again from the new pictures; the painted half of each sheet is carried over from the sheet of 4:48 AM as it stood (the same reference, the same scale). 24 pictures at Text size 100%, all PASS (the five MISS of 2:51 AM, the parent's touching rows, are cured by the library's third stamp and the Settings writer), and 2 more: `incompatible` on the sideways phone at 125% and 150%, both PASS. 8 sheets, each opened by the writer. Layouts at 100%, 125%, 150%: 24 each, lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- P2C-64 (c). `incompatible` on the sideways phone at 150%: the panel widens up the prompt's ladder before its sentence scrolls. At 560 pt it holds with nothing scrolling (345.5 pt of 357, the head with its rule); the well of P2C-27 is not used on any shape or size now. At 100% and 125% the panel keeps its least width (361 pt).
- P2C-64 (d). The sentence breaks at the sentence end where each part holds a line: `This save is from a newer version.` then `Update the game, or export the code to keep it.` (sideways phone at 150%). Where it takes three lines or more the breaker's lines stand.
- The other differences of the section above stand as they are.

- Not mine, told on: the build prints 5 warnings at 100% (`cannot_save_first_launch` on the four shapes, `other_tab_read_only` on the iPad): the parent's lettering box is lower than its mark asks (P2C-62 (b)). They are in the Title and Main modules; the pictures PASS.

STAND-IN left: the read of the library's `chrome._PROMPT_W` (until it has a public name). `_sentence` is gone: the line is `w.L(..., brk='sentence')`.

Added 5:29 AM MT, Dec 1: the widths now read the library's public `chrome.PROMPT_W` (sixth stamp); no layout moved (MEASURED: the files are the same before and after). STAND-INs left: none.

## After P2C-88: rendered (7:00 AM MT, Dec 1)
MEASURED by the render of 6:31 to 6:53 AM MT through the slot wrapper (strings live 6:11 AM) and by the counts. 16 pictures at Text size 100% replaced (`incompatible`, `other_tab`, `other_tab_read_only`, `cannot_save_first_launch`, four shapes each) and the 2 sideways `incompatible` pictures at 125% and 150%, all PASS; `cannot_save_banner` and `controller_lost_menu` did not move and stand. `other_tab_read_only` was rendered a second time at 6:58 AM, after the library's tenth stamp (6:52 AM) changed Main's doors under it. 4 `other_tab` sheets made again (the painted half carried over), each opened; the 4 `cannot_save_banner` sheets came out the same. Layouts at three sizes lint PASS; longest text 0 misses.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- R (P2C-88). `incompatible`: the gold plate takes `menu.save.export_code` (`EXPORT CODE`); `PLAY WITHOUT SAVING` and `DELETE SAVE` in capitals. Difference 5 of the first section reads so now.
- R (P2C-88 (g)), the plate widened where the shape gives room, so every word stands at its full size: sideways phone panel 361 to 420 pt (plates 382), the same at 125%, 560 at 150% as before (345.5 of 357); computer 588 to 672 px (plates 616); iPad 480 pt holds as it was.
- F (P2C-88 (g)), upright phone: the column gives no wider panel (361 pt is the design box; plate 323, 279.1 pt between the rivets' art, MEASURED in the picture). `PLAY WITHOUT SAVING` is 328.4 pt wide at 28; the library's `button_step` gives its second step (20 pt; the word is then 234.5 wide, 22 pt clear each side), and the group steps as one: `EXPORT CODE` 23 pt of 32, the two others 20 of 28.
- MEASURED in the pictures, the air between `PLAY WITHOUT SAVING` and the rivets where the plate was widened: sideways phone 4.7 and 5.0 pt (word 328.4 in 338.1), computer 5.9 and 6.4 px (527.7 in 540.1); iPad 15.2 and 15.6 pt. They pass the check; they are close. PROPOSAL: one rung more of the prompt's ladder on the sideways phone and the computer if the lead wants more air.
- R (P2C-88, P2C-82). `other_tab`: under the banner the Settings Save group has its buttons in capitals. The banner's `Take over` is a `small` plate and reads as its key gives it.
- The other differences of the sections above stand as they are.

STAND-INs left: none in this module.

Added 7:45 AM MT, Dec 1: after the library's twelfth stamp (7:43 AM) the module was built again at three sizes: lint PASS, longest text 0 misses. One layout moves (`other_tab_read_only`, sideways phone, 125%: Main's `LEVEL SELECT` and `UPGRADES` under the notice, STATED by the library builder); no picture is kept at that size. MEASURED: the controls of every picture on disk agree with the layouts built now.

## After P2C-110 (a): rendered (8:15 AM MT, Dec 1)
MEASURED by the render of 8:13 to 8:15 AM MT through the slot wrapper and by the counts. 6 pictures replaced (`incompatible` on the four shapes at 100%, the sideways phone at 125% and 150%), all PASS; the two that moved opened by the writer at full size. Layouts on the four shapes at 100%, 125%, 150%: lint PASS; longest text 0 misses. No sheet shows this moment.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- R (P2C-110 (a)). The panel takes the first rung at which every button holds its word at its full size with a whole `S.pad_s` of air to each rivet: sideways phone 480 pt (plates 442; `PLAY WITHOUT SAVING` 34.7 and 35.0 pt clear), the same at 125%, 560 at 150% as before (345.5 of 357); computer 784 px (plates 728; 61.9 and 62.4 px clear); iPad 480 pt as it was. On the computer the second sentence now stands on a line of its own.
- F (P2C-110 (b)). Upright phone as built: the three at the library's second step.
- The PROPOSAL of the section above (one rung more) is taken by this ruling.

STAND-INs left: none in this module.

Added 8:56 AM MT, Dec 1, P2C-111 (b): `other_tab_read_only` built again (no change in this module) and its 4 pictures at 100% replaced by the render of 8:54 to 8:55 AM MT through the slot wrapper, all PASS, each opened: no reason plate stands by the doors of Main; the banner is the one reason line. Lint PASS at three sizes; longest text 0 misses.

Added 9:40 AM MT, Dec 1: after the library's fourteenth stamp (9:37 AM; icon heights on Main's buttons under the notice, STATED by the library builder) the four modules were built again at three sizes: lint PASS, longest text 0 misses. The 4 pictures of `other_tab_read_only` at 100% replaced once more (render 9:39 AM through the slot wrapper), all PASS; two opened.

## After the kit switch and pass 2: round 2 drawn (snapshot 8:10 PM MT, Dec 1)
MEASURED by me, 8:37 to 8:52 PM MT: 28 pictures a size at 100%, 125% and 150% Text size, drawn on the lead's farm from the snapshot of 8:10:00 PM MT on release 4 of the tool and stamp 22 of the library (STATED, the lead's mail of 8:36 PM MT), each opened and read; every measures file says PASS. The counts and their hours are in `RULES.md`, Moments and counts.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- K ended. The landed pieces: `banner.save`, `button.small` in iron and gold, `icon.warning`, the seal and the crest, `button.gold`, `button.iron` and the same plate tinted `#5D2B28` for `DELETE SAVE`; the moment `unreadable` is built with its key (`RULES.md`, Stand-ins).
- K. On `incompatible` and `unreadable` the frame is the first kit's `panel.frame` and the head's rule is drawn by code.
- R (P2C-186 (b)). No notice stands in a window that scrolls. The lists under the banner are the Settings writer's (LR508) and the pages under it the Title writer's (LR500).
- Seen in those lists, within the rule by the numbers and not mine: the foot row shows a strip with the tops of letters in `cannot_save_banner_computer_t150.webp` (`Guide arrows`, 0.34 of its height) and in `controller_lost_menu_sideways_phone.webp` at each size (`Flashing`, a third). Written to the lead at 8:52 PM MT.
- Seen, no fault by rule: at 150% on the computer the body of `unreadable` stands on four lines, the third short, because the last line keeps two words.
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none.

## After rounds 3 and 4: counted for the last drawing (snapshot 5:48:58 AM MT, Dec 2)
Round 3 was drawn on the lead's farm from the snapshot of 1:09:12 AM MT, Dec 2 (release 5, stamp 23B; STATED, the lead's mail of 1:55 AM MT); MEASURED by me, 1:55 to 2:24 AM MT: every picture of this module at the three Text sizes opened and read; the whole list is `dk_decisions/round7/saves_layout_writer/close/ROUND3-READ.md`. Round 4 is the last drawing (STATED, the lead's mails of 5:00 and 5:53 AM MT); the module is frozen from its snapshot. The counts and their hours are in `RULES.md`, Moments and counts. What a picture of round 4 still shows wrong stands as one line under `## Known items` in `RULES.md`.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- No line of the module changed since round 2 (`screens/save_notices.py` 4d18e44a59335b3b47669969349bc59d). What moved in its layouts under stamp 24 and 24b is the parents' and the library's: 13 of 84 (MEASURED by count, no render; `RULES.md`, Moments and counts).
- R ended (rule BN; the lead's item H, 5:00 AM MT). On the upright phone at 100% in `other_tab_read_only` the banner's `Take over` stood at the right of its words in round 3; under stamp 24 it stands under the words at the three sizes (337 by 40 pt; the banner 108, 118 and 128 pt high), as in `other_tab` over Settings. Main gives way under the taller banner (the Title writer's, seen by him, 2:33 AM MT).
- R (the lead's G3, 2:57 AM MT). The same sentence in the banner and in Settings' Save status stands.
- B (library; known item). On the sideways phone at 125% the head of `unreadable` has no rule under it (MEASURED in the layout: no `head rule` element at 125%; 160 by 8 pt at 100% and 150%); on the computer at 125% and 150% the rule is very short and close under the letters (seen in round 3). Out of round 4 by the lead's word (item O).
- Settings' (told to the lead between 5:54 and 5:58 AM MT, the clock read before and after): `controller_lost_menu` on the upright phone at 100% carries Settings' note `LABEL ROSE 13.5 BY 1` on the parent's `display rows`.
- The other differences of the sections above stand as they are.

STAND-INs left in the module: none.

## Round 4 read: what the farm's pictures still show (6:28 to 6:59 AM MT, Dec 2)

Round 4 was drawn on the farm from the snapshot of 5:48:58 AM MT (STATED, the lead's mail of 6:27 AM MT, Dec 2). Every picture of this module was opened and read by me at the three Text sizes; nothing was built and nothing drawn here. Each fault is one line under `## Known items` in `RULES.md`; this section says the same in short and names what stands.
Letters: R ruling, F floor, C plan corrects the painting, K kit lacks the piece, B to be rebuilt.

- B (mine; known item, 1 picture). `unreadable` on the sideways phone at 125% has no rule under its head; at 100% and 150% it has one (160 by 8 pt, MEASURED in the farm's layouts: the panel is 480 by 313 pt at 100%, 480 by 333.5 pt at 125%, 640 by 335.5 pt at 150%). The cause is the module's order: the rule gives way before the panel takes its wider step. It replaces the words of the section above that named the library and the computer: on round 4's pictures the computer's rule is 395 by 12 px at the three sizes in both moments (MEASURED), so the computer is out of the item.
- B (the text tools'; known item, 5 pictures). In the view for a save that cannot be read a sentence ends one word into the next line or starts at a line's end: `unreadable` on the iPad at 125% and on the two phones at 150%, `incompatible` on the iPad and the upright phone at 150%.
- B (library and words; known item, 4 pictures). On the upright phone the banner's second line holds one word: `tab` in `other_tab_read_only` at 100%, `saved` in `cannot_save_banner` at 125% and 150% and in `cannot_save_first_launch` at 150%. P2C-194 (e) (8) lets the breaker's own lines stand; to the eye it is a fault.
- R (P2C-193 (aa)). The lines at Settings' foot under the notices show half their capitals or more, or nothing (the collator's `lead/mail/p193/SLIVERS-r4.md`; `Guide arrows` on the iPad at 150% and `Damage numbers` are the lowest seen): each stands. `LABEL ROSE 13.5 BY 1` on `controller_lost_menu` on the upright phone at 100% shows no cut letter.
- R (rule BN; the lead's item H). `Take over` stands under the banner's words on the upright phone at the three sizes. The banner's buttons do not grow with the Text size (plates' words are fixed).
- Not mine, seen and told: Main's Resume card under `other_tab_read_only` at 125% parts `Borderland` from `Keep` and `Saved time` from `04:30` on the iPad and the phones (the Title writer's); Settings' legend casing; `Effect brightness` on two lines on the iPad at 150% in `controller_lost_menu` (Settings').

STAND-INs left in the module: none.
