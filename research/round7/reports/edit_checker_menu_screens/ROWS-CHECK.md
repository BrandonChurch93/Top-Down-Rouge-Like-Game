# Rows check: LR378 to LR404 (M1 to M27, with M26a in LR403)

By edit_checker_menu_screens, for Project Planner. Written Tue Dec 1, 2026, 10:16 AM MT (clock read).

What was read, all MEASURED by me (I read the line): the 27 rows in `menu_rows_writer/rows.md`; `lead/RULINGS-6.md` lines 101 to 143 (rules WL, BN, FX and M1 to M27), lines 29 and 30 (PN, DR), lines 215 to 220 (Owed from Part 3); `lead/RULINGS-7.md` lines 1 to 12 (TX1 to TX6); the draft `dk_compose/list/answers_menus_draft.md` rows 1 to 29; `menu_practice_reader/practice.md` questions M1, M3, M8, M16; `rulings_drafter_screens/rows.md` lines 4, 8, 11; `lead/RULINGS-3.md` lines 70, 71; `lead/KIT-RULINGS.md` lines 60, 63, 86; the plan's `GAME-PLAN-settings.md` lines 234, 237 to 240, 247 and `GAME-PLAN-exact-rules.md` line 135 in `/tmp/plan_stage1/base`; LR305 and LR332 in `/tmp/plan_stage1/v0/game-plan/LEAD-RULINGS.md`; the writer's `READING.md` (b); the lead's answer A11; the board rows writer's LR460.

A script over the 27 rows (MEASURED): four cells each, no long dash, none of the two barred words, every Why cell opens and closes in the asked form, every link address stands letter for letter in the rulings, the draft or the practice file, and every quoted word of a Ruling cell stands in the ruling, in TX1 to TX6 or in the draft, but for file paths written out in full and the words of `menu.resume.boss_note`, which the row says were read in the text file.

Not checked, UNKNOWN: whether the plan line numbers quoted from the draft hold at 90f4974 (the rows say they are the draft maker's reading); the layout library's README.

## One line per row

| Row | Verdict |
|---|---|
| LR378 (M1) | OK |
| LR379 (M2) | ADDED, light (a reason in the Why cell) |
| LR380 (M3) | OK |
| LR381 (M4) | OK |
| LR382 (M5) | OK |
| LR383 (M6) | OK |
| LR384 (M7) | OK |
| LR385 (M8) | WRONG (Why cell: what the practice file holds on Survivor.io) |
| LR386 (M9) | WRONG, light (a not-found written as a fact) |
| LR387 (M10) | OK |
| LR388 (M11) | OK |
| LR389 (M12) | OK |
| LR390 (M13) | OK |
| LR391 (M14) | OK |
| LR392 (M15) | OK |
| LR393 (M16) | OK (one typo, cure RC-LR393-1) |
| LR394 (M17) | OK |
| LR395 (M18) | OK |
| LR396 (M19) | UNCLEAR (check 6: the form of the change note) and MISSED, light (the hold of TX6) |
| LR397 (M20) | OK |
| LR398 (M21) | OK |
| LR399 (M22) | OK |
| LR400 (M23) | ADDED, light (a reason in the Why cell) |
| LR401 (M24) | OK |
| LR402 (M25) | OK |
| LR403 (M26, M26a) | OK |
| LR404 (M27) | OK |

Counts: OK 22. Not OK 5 rows: WRONG 2 (LR385, LR386), ADDED 2 (LR379, LR400), UNCLEAR 1 and MISSED 1 (both LR396). No Ruling cell holds a wrong number, room, key or file name. All five are cured by `row_cures.json` (8 cures, one of them the typo in LR393; 4 more cures, the change notes, were added later and are listed near the end).

## The rows that are not OK

### LR379 (M2): ADDED, light

- The ruling (`lead/RULINGS-6.md` line 114): "the card drops the names first (icons with rank pips, one row of six for each kind); the names are in the Resume panel, one tap away. A name is never cut."
- The row, Why cell: "and its reason is in the ruling itself: the names are one tap away, and leaving a name out is not cutting it."
- What is wrong: "leaving a name out is not cutting it" is the writer's reading, given as the ruling's reason. The ruling does not say it.
- Cure RC-LR379-1: "and the reason it gives is that the names are in the Resume panel, one tap away; it closes with the sentence `A name is never cut.`"

### LR385 (M8): WRONG, in the Why cell

- The practice file (`menu_practice_reader/practice.md` line 107): "UNKNOWN: no baseline or peer source shows a save-failed, storage-full or second-tab notice." Line 108: "MEASURED (SIO, pictures shop-locked.jpg, challenge-locked.jpg): the one notice I saw is a thin text line laid over the lobby under the chapter title; content is not pushed down. How long it stays was not visible." Line 116: "small confirmations get a toast of four to ten seconds, one at a time."
- The row: "no baseline or peer source shows a notice of this kind, so what Vampire Survivors and Survivor.io do is UNKNOWN" and "a passing notice of four to ten seconds for small news".
- What is wrong: the file's UNKNOWN is about three other notices, and it holds one MEASURED notice of Survivor.io, which the row turns into UNKNOWN. LR380 gives the same file rightly. "small news" is not the file's word.
- Cures RC-LR385-1 (LR380's own words, with the line on how long it stays) and RC-LR385-2 ("one at a time, for small confirmations"). The Ruling cell is the ruling word for word and stands.

### LR386 (M9): WRONG, light

- The ruling (`lead/RULINGS-6.md` line 121): "As drafted." The draft (`dk_compose/list/answers_menus_draft.md` line 22, row 9): "Not covered: nothing found." Its head says the README was "read at 256 lines; it is being revised".
- The row, Ruling cell: "Nothing the panel needs is missing from the library."
- What is wrong: a not-found of one reading is written as a fact.
- Cure RC-LR386-1: "The draft's maker found nothing the panel needs that the library's README does not place."

### LR396 (M19): UNCLEAR (check 6) and MISSED, light

- The ruling (`lead/RULINGS-6.md` line 134): "`menu.settings.save_status` `Saved in this browser` (`GAME-PLAN-settings.md:65`)". The later ruling (`lead/RULINGS-7.md` line 7, TX1): "M19 named the wrong key. `menu.settings.save_status` is the row's label `Save status` and stays. The words `Saved in this browser` take `menu.settings.save_browser`". Line 12, TX6: "The 28 keys without a room get one from the layout that shows them, once that layout passes (Settings, Remap keys). The text tools builder fills them in from the writers' reports; until then the rows stay out of the text file."
- The rule for such a row (`lead/integrate2/ROWS-COMMON.md` line 46): "the earlier row states what it ruled and ends its Ruling cell with \"(Changed by LR<n> (<point>): <what holds now>.)\"".
- The row: point (1) is written as corrected, and the cell ends "(Key names as corrected by LR460 (1): the words `Saved in this browser` have the key `menu.settings.save_browser`; `menu.settings.save_status` is the row's label and never those words. The keys here that have no room get one under LR460 (6).)"
- What is wrong: (1) the note has not the asked opening, and the key the ruling first named for those words is nowhere said, so a reader cannot tell what was changed. The lead's A11 point 7 allowed the corrected body; it did not lift the form. No row of the menu rows writer holds the words "(Changed by LR". (2) The row says "Owed: these keys in the text file" and leaves out that the keys without a room stay out of the text file until their layout passes. LR401 says it; LR396 holds three keys with no room in the row (`menu.settings.save_browser`, `menu.settings.shake_reduced`, `menu.settings.save_version`).
- Cures RC-LR396-1 and RC-LR396-2. LR460 (1) itself says what it changed ("M19 (LR396) named the wrong key").

### LR400 (M23): ADDED, light

- The ruling (`lead/RULINGS-6.md` line 138): "with one `CANCEL` button so a pointer or a finger can leave it too (`GAME-PLAN-settings.md:237`)".
- The row, Why cell: "with its reason in the ruling: the plan's line names a key only, and a pointer or a finger has none."
- What is wrong: the words after the colon are the writer's, not the ruling's.
- Cure RC-LR400-1: "with its reason in the ruling: `so a pointer or a finger can leave it too`."

## Check 6 (later rulings), as far as COMMON's list goes

- TX1 changed M19: LR396, above.
- TX2, TX3 and TX4 changed nothing that M23 or M24 ruled (TX2 confirms the two heads, TX3 names the 17 keys in M24's own pattern, TX4 retires two older keys of the Settings group). LR400 and LR401 carry what LR460 adds in a closing note; nothing asks for more. Neither row prints the two retired key names (`menu.settings.key_bindings.reset`, `menu.settings.key_bindings.prompt`); the writer says so in READING (b) 5, and LR460 (4) names them.

## For the lead: later rulings outside COMMON's list that touch these rows

None of these is in COMMON's list, so none counts against a row here. The lead has since asked for the notes of LR379, LR401 and LR403 (a) as cures; see the section added below. MEASURED by a word search of the files named, not a full reading; there may be more.

- LR379 (M2). `lead/g2/part2/PART2-RULING.md` line 51 (`title 6`): "The Resume card: two rows of six with pips and no names on all four shapes ... M2 is amended for the card". `PART2-CORRECTIONS-2.md` line 400, P2C-81 (d): on the sideways phone no name is drawn under a tile in the Resume panel; "M2 (LR379) is amended for this shape." LR379 still says two rows of three with names.
- LR401 (M24). `PART2-CORRECTIONS-2.md` line 431, P2C-85 (e): "The two actions read `Turn Knight Left` and `Turn Knight Right` ... the key names stay ... `GAME-PLAN-settings.md` line 234 changes with them." LR401 lists `Turn Plinth Left, Turn Plinth Right`. Line 447, P2C-88 (c): `menu.remap.reset` becomes `RESET TO DEFAULTS` and `menu.settings.key_bindings.label` `REMAP KEYS`; LR400 and LR401 have the mixed case. Line 238, P2C-61 (e): every `menu.remap.` action name takes the room 572/26/2.
- LR403 (a) (M26a). `PART2-CORRECTIONS-2.md` line 295, P2C-67 (e): "M26a stays, so the three rows `tab_keyboard`, `tab_controller` and `capture_pad` stand." LR403 says the three keys are owed only if the list stays and that whether it stays is Brandon's to give. The later line is the lead's and puts the keys in now; LR403 has no note of it. Whether that line also answers for Brandon is not mine to say.
- LR390, LR394, LR403 (a). `lead/integrate2/NEW-SMALL-RULINGS.md` N15 hangs from LR390 (what the card of an unreadable run holds); N16 hangs from LR394 and LR403 (a) (`Remap keys` with a controller and no keyboard).

## Two more notes

- Rule BN, rule FX and rule DR are used by name only in LR380, LR389, LR390, LR393, LR396, LR399 and LR404. They can be understood without the ruling files only if the section head (`lead/integrate2/assemble/head.md`, which gives the five rules whole) lands above the rows.
- The layout library's README: the rows name it `research/round7/compose/dk/README.md`. STATED by the lead, 10:17 AM MT, Dec 1: that is its repo path. Closed.

## Added 10:20 AM MT, Tue Dec 1, 2026 (clock read): the change notes the lead asked for

The lead's mail of 10:17 AM MT asked for the notes of the later rulings as cures in the same list, in the form "(Changed by LR<n> (<the ruling's name>): <what holds now>.)" or "(Kept by LR<n> (<name>).)", the row number from `lead/integrate3/P2C-MAP.tsv`. Each is set at the end of the Ruling cell. The verdicts above do not change.

| Cure | Row | Note set at the end of the Ruling cell | The later ruling (MEASURED: I read the line) |
|---|---|---|---|
| RC-LR379-2 | LR379 | Changed by LR500 (P2-8, `title 6`): two rows of six with pips and no names on all four shapes. Changed by LR500 (P2C-81 (d)): on the sideways phone only, no name under a tile of the Resume panel; the `tooltip` part shows it | `lead/g2/part2/PART2-RULING.md` line 51; `lead/g2/part2/PART2-CORRECTIONS-2.md` line 400 |
| RC-LR400-2 | LR400 | Changed by LR512 (P2C-88 (c)): `RESET TO DEFAULTS`, `REMAP KEYS` | `PART2-CORRECTIONS-2.md` line 447 |
| RC-LR401-1 | LR401 | Changed by LR504 (P2C-85 (e)): `Turn Knight Left`, `Turn Knight Right`, key names stay. Changed by LR512 (P2C-88 (c)): `RESET TO DEFAULTS`, `REMAP KEYS` | `PART2-CORRECTIONS-2.md` lines 431 and 447 |
| RC-LR403-1 | LR403 | Kept by LR511 (P2C-67 (e)). Changed by LR512 (P2C-88 (c)): `KEYBOARD`, `CONTROLLER` | `PART2-CORRECTIONS-2.md` lines 295 and 447 |

Three things the lead should know:

- P2-8 is not in the map, which holds P2C rulings only. LR500 is my reading of `lead/integrate3/CLOSE-TASK.md` line 3 (a screen writer's rulings include the points of Part 2 that name its screens) and `PART2-RULING.md` line 268 (P2-8 listed under Title, Main, the Resume card and panel). If P2-8 goes to LR489, the number in RC-LR379-2 changes.
- The closing rows LR500, LR504, LR511 and LR512 were not written when I looked (no `close/rows.md` in any folder), so whether the later rows say what they changed: UNKNOWN.
- No note written, because the lead did not ask and their rulings did not rule the words: P2C-88 (c) also puts `Remap keys`, `Import save code`, `Delete save`, `Export save code` and `Credits` in capitals, and LR394, LR395 and LR398 name them in mixed case. N15 (hangs from LR390) and N16 (hangs from LR394 and LR403 (a)) of `lead/integrate2/NEW-SMALL-RULINGS.md` (LR490) are also without a note. P2C-91 (c) amends P2C-81 (d) in the order before a scroll, not in the names.

## The cures file

`row_cures.json` holds 12 objects: the 8 of the check and the 4 above. Proved with a few lines of Python (MEASURED, run 10:20 AM MT, Tue Dec 1, 2026): for each object, `old` stands exactly once in the line of its row in `menu_rows_writer/rows.md`; `new` holds no `|` and no long dash; a row's cures applied in every order give one and the same line, with each `old` standing once at its turn; the row still splits into four cells; the Ruling cells of LR379, LR400, LR401 and LR403 end with the new note. Result: PASS for all 12.
