# READING: /root/menu_screens_integrator, for the lead

Written 6:17 PM MT, Mon Nov 30, 2026 (clock read); brought up to the lead's answer A20 at 7:52 PM MT (clock read). 58 edits in 2 files: 32 in `game-plan/SCREENS-menus.md` (626 to 715 lines), 26 in `game-plan/GAME-PLAN-settings.md` (305 to 305 lines). Edit ids: MS01 to MS32, ST01 to ST26 (`EDITS.md`, `edits.json`). The first 41 (MS01 to MS26, ST01 to ST15) are the report of 6:18 PM MT; the section `After the lead's answer A20` below says what A20 added and changed. Sections (a) to (d) stand as the lead read them, except where a line says `After A20`.

## After the lead's answer A20 (`lead/integrate2/LEAD-ANSWERS.md`, from the line `## A20.`)

17 new edits and 6 changed ones. Every added word is A20's, letter for letter, with code marks where A20 asks for them. Nothing else was changed.

| A20 | Edit | Base line | What |
|---|---|---|---|
| point 1 | ST16, new | settings 41 | Row `Graphics quality`: `enemy shots in flight (LR474 (8) point 7)` added |
| point 2 (N15) | MS27, MS28, new | menus 476 | Row `Title, Settings and save states`: the exception of the dark card, and the same in its `Prove` list |
| point 2 (N15) | MS29, new | menus 519 | Row `Title and Main` of the words table: `RESUME` as the heading of the dark card |
| point 2 (N15) | MS30, new | menus 553 | Row `Title` of the Back table: the dark card opens its panel |
| point 2 (N15) | MS18, changed | menus 556 | Row `Resume card and Resume panel`: what the dark card holds, where the focus opens, and no receipt after `DISCARD` |
| point 4 | ST17 to ST20, new | settings 45 to 48 | The four touch stick rows: `Shown while touch is present, not by the device's shape (LR394).` |
| point 4 | ST21 to ST24, new | settings 51 to 54 | The four controller rows: `Shown while a controller is attached (LR394).` |
| point 5 (N16) | ST12, changed | settings 240 | The Remap paragraph: two sentences after `without it the view has no tabs.` |
| point 5 (N16) | ST04, changed | settings 55 | Row `Remap keys`: `(or a controller, while the controller list of Section 4 stays)`. The paragraph is in Section 4 (`## 4. Keys, buttons, touch and focus`, under `### Remappable vs fixed bindings`), so A20's `Section 4` stands |
| point 6 | ST25, ST26, new | settings 221 | Keyboard and controller cells: the route from the Mount reveal (LR451) |
| point 7 | MS31, new | menus 328 | Row `Lower right` of the old Stable picture: read with rule WL |
| point 8 | MS32, new | menus 477 | Row `Main menu, approved B`: the same lettering box as the Title's (LR378) |
| small thing 1 | MS08, changed | menus 491 | `(line 477)` is now the row's name |
| small thing 2 | ST15, changed | settings 69 | The Credits row ends `opens the World Map (LR456; Exact Rules I4).` |
| small thing 3 (N3) | MS15, changed | menus 530 | `menu.save.unreadable` named beside `menu.save.incompatible` |

Three things of mine in how the words were set, none in the words:

1. Settings rows 45 to 48 hold `Hidden on non-touch desktop.` four times, so each `old` begins a few words earlier in its own row. Rows 51 to 54 end differently, so each `old` is the row's last words.
2. MS08 keeps its brackets: `(the row Main menu, approved B above)`, the row's name in code marks.
3. MS31 names rule WL without an LR number, as A20 wrote it. The rulings that use rule WL stand in MS08.

Checks after A20, all on a fresh copy: run 1 applied 32 and 26, run 2 changed nothing; the eight checks give the same output as on the base (`checks.txt`); `numbers_check.py` reads 58 edits, the same 4 left over, each explained; the 19 edits of `/root/mark_settings_integrator` in the settings file and my 26 do not touch (applied in both orders on a copy: every `old` stands once, the same file comes out). It does not edit line 41.

## (a) Every ruling and what became of it

How I decided: an edit where the Owed list or the task names the line, or where a plan line is untrue or misleading beside the ruling. Where the plan says nothing on the point, no edit: the ruling stands as a row of the new table (MS23) and in `LEAD-RULINGS.md`. That is 29 rulings; if you want their words in the plan too, name the ones and the place.

What I searched for under each ruling, with the lines found in both files, is in `searches.txt` (made by `searches.py`, 80 blocks). The words searched are given here in short.

| Ruling | What became of it | Searched for |
|---|---|---|
| Rule WL | Applied, MS08 (line 491), names LR415, LR424, LR425. The two outside sources (Vampire Survivors, Survivor.io) and `Why everywhere` are left in the ruling | wallet, coin pill, coin balance |
| Rule BN | Applied, MS08 (line 491), names LR380, LR408, LR409 | banner, Progress cannot be saved, another tab |
| Rule FX | Applied, MS01 (line 452), names LR389, LR404, LR409, LR420, LR449 | fixture, sample, LR102 |
| LR378 | Applied, MS02 (line 476) | DUSK KNIGHT, header lettering, menu.title.logo |
| LR379 | Applied, MS12 (line 515) | build strip, rows of three, row of six, LR305 |
| LR380 | In rule BN, MS08 | first launch, banner |
| LR381 | Not applied: no plan line on a layout table for Main | Main menu, coin balance |
| LR382 | Already true, line 602; named in the line after the table | NEW mark, equipped rider, title art |
| LR383 | Applied, MS17 (line 554). Draft row 6 | Back arrow, LR124 |
| LR384 | Not applied: lines 86, 100, 128, 477 do not say otherwise | second equipped, equipped look |
| LR385 | Not applied: lines 463 and 557 name the receipt, not its place or its time | Run abandoned, receipt |
| LR386 | Not applied: silent | Resume panel, RESUME RUN |
| LR387 | Already true, lines 11 and 525. Draft row 10 | BACK, closed by the X |
| LR388 | Not applied: lines 11 and 525 say Main or Title, which the ruling does not undo | over the dimmed |
| LR389 | In rule FX, MS01 | boss-restart, restarts at its |
| LR390 | Applied, MS18 (line 556) | incompatible, cannot read, H9, DISCARD, valid |
| LR391 | Not applied: silent | Abandon and ride |
| LR392 | Not applied: line 526 names no colour; settings line 247 already gives Cancel the focus | destructive, #CC2C16, CONFIRM |
| LR393 | Already true, line 496. Draft row 16 | Settings, settings list |
| LR394 | Applied, ST01 and ST04 (settings lines 49, 55) | Hidden on, touch-only, attached |
| LR395 | Already true, settings line 18 | Card input delay, dead zone, stepper, slider |
| LR396 | Applied, ST05, ST06, ST07, ST08, ST10 (settings lines 65, 67, 68, 93), with the key of LR460 (1) | Saved in this browser, Save version, device-scope, disabled from Pause, helper note |
| LR397 | Not applied: silent on which screens get a picture | 125%, 150%, Text size |
| LR398 | Already true, line 476; named in rule WL | from Pause |
| LR399 | Applied, ST02 (settings line 50) | Hold click to steer |
| LR400 | Applied in part, ST13 (settings line 237, which the ruling cites). The view's layout is not written: lines 234 and 238 do not say otherwise | Remap, Rebinding, Press any key, Reset to defaults |
| LR401 | Not applied: the keys are the text file's (LR460 (3)) | 17, action name, remappable |
| LR402 | Not applied: settings line 185 agrees | key cap, legend, glyph, active device |
| LR403 | Applied, ST03 and ST11 (settings lines 55, 240). Draft row 26. Point (a): ST12 (line 240), as a working pick | Sub-panel, remap dialog, controller |
| LR404 | Not applied: silent on the paste box; named in rule FX | Import, paste box, DK1 |
| LR405 | Applied, MS13 (line 527) | entry view, Paste, CONTINUE |
| LR406 | Applied, MS14 (line 527) | import_invalid, import_newer, import_unknown |
| LR407 | Not applied: silent | Delete, DELETE SAVE |
| LR408 | In rule BN, MS08 | banner, another tab, Retry save |
| LR409 | Applied, MS15 (line 530) | incompatible, recovery, Export code |
| LR410 | Not applied: silent on which screen | read-only, duplicate tab, Take over |
| LR411 | Not applied: silent | World Map |
| LR412 | Applied, MS03 and MS22 (lines 479, 603) | knight marker |
| LR413 | Already true, lines 479 and 603 | lord flags, emblem |
| LR414 | Applied, MS24 (line 497, the computer's cell, the one shape that did not say where the tip stands). Its action key, LR460 (5), is the text file's and is in | land tip, lock tip, plaque |
| LR415 | In rule WL, MS08 | wallet |
| LR416 | Not applied: silent | Land view, Level Panel |
| LR417 | Already true, lines 480 and 559 (`Win the level before` in the level panel in place of `START`) | lock line, tooltip |
| LR418 | Applied, MS04 (line 480) | found_hint, found-weapon, dark shape |
| LR419 | Applied, MS25 (line 498) | Start stays fixed, START, details can scroll |
| LR420 | In rule FX, MS01 | FEATURED EVENT, land rule |
| LR421 | Not applied: silent | Loadout |
| LR422 | Applied, MS09 (line 500) | picker, LR315 |
| LR423 | Applied, MS19 (line 560) | detail area, RIDE OUT, locked mount |
| LR424 | In rule WL, MS08 | wallet, Loadout |
| LR425 | Applied, MS07 (line 486) | Outfitter, wallet, LR127 |
| LR426 | Already true, lines 496 and 501. Draft row 49 | five cosmetic tab, tabs scroll, row of tabs |
| LR427 | Applied, MS06 (line 486). Draft row 50 | get_in_store, Beat {lord}, land armour |
| LR428 | Already true, line 501. Draft row 51 | Store, UI16-2 |
| LR429 | Already true, line 542. Draft row 52 | 115 x 48, 52 pt, LR244 |
| LR430 | Not applied: a new rule on a point the plan does not touch | NEW, clears |
| LR431 | Not applied: silent | short-gold, cannot afford |
| LR432 | Applied, MS16 (line 541) | take room from, Larger text, preview or stock |
| LR433 | Applied, ST14 (settings line 247) | default focus, buy_final |
| LR434 | Not applied: the keys are the text file's | buy_title, buy_final |
| LR435 | Not applied: silent | Buy and Refund, confirmation |
| LR436 | Not applied: silent | saved run, Refund |
| LR437 | Not applied: silent | Upgrades |
| LR438 | Not applied: silent | UI11-3 |
| LR439 | Not applied: silent | locked |
| LR440 | Not applied: silent | Stable |
| LR441 | Applied, MS20 (line 562) | Stable opens, horse cloth, EQUIP |
| LR442 | Applied, MS10 (line 502) | pin selected mount name, locked mount |
| LR443 | Already true, line 604 | mutation name, line_stage |
| LR444 | Already true, line 501. Draft row 67: see FOR-OTHERS | Codex, two by two, 12 pt tabs |
| LR445 | Not applied: silent | UI7-1, Armoury |
| LR446 | Applied, MS11 (line 504) | Bestiary, entry |
| LR447 | Not applied: silent | UI15-1, UI15-2 |
| LR448 | Applied, MS11 (line 504) | bestiary_count, jump row |
| LR449 | In rule FX, MS01 | granted, finished |
| LR450 | Applied, MS05 (line 484). Draft row 73 | five rows, nine, D43, claim |
| LR451 | Applied, MS26 (line 566) | Mount reveal, Mount won, pending reveal |
| LR452 | Not applied: silent. The ruling does not name rule FX, so rule FX does not name it | Giant Boar, reveal |
| LR453 | Already true, line 535 | Campaign ending, ending |
| LR454 | Not applied: silent | Round 5 |
| LR455 | Already true, line 535 | Credits |
| LR456 | Applied, MS21 (line 568), ST09 and ST15 (settings line 69; ST15 by your answer A5 point 6) | WORLD MAP, later viewing, Continue/World Map |
| LR457 | Applied, MS21 (line 568), ST09 (settings line 69). Draft row 80 | Settings or Main, Credits |
| LR460 (1) | In ST05. (2) to (6) are the text file's | key names |
| LR459, LR472 (1), (2) | No line of the two files says otherwise; nothing changed | old title word; prompt title, locked focus |

The searches the task names, on the edited files: `Settings or Main`, `Sub-panel`, `remap dialog`, `12 pt tabs`, `two by two`: nothing in either file. `BACK` in the Resume copy line (525): once, in `The word BACK is not drawn (it stood here until Nov 30, 2026)`, which says it is gone. It also stands in the new table's row LR387 (line 622), where it is the draft's question, copied. `12 pt` stands in line 501 as `12 pt until Nov 30, 2026`, a note of what stood there.

## (b) Sentences I worded myself, in full

Where no words are listed for an edit, the words are the ruling's, with its Why and its `new key` notes left out.

1. MS01, MS08, the head of each rule: `Rule FX (a fixture no sample holds), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR389, LR404, LR409, LR420 and LR449:`; `Rule WL (the wallet), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR415, LR424 and LR425:`; `Rule BN (a standing banner), a PROPOSAL of Project Planner of Nov 30, 2026, used by LR380, LR408 and LR409:`. In WL, `(line 477)` stands for the ruling's file and line, and `Why not on Settings` ends before Survivor.io. In BN the sources are `(Exact Rules H7)`, `(Exact Rules H6)`, `(Exact Rules I7)`, `(LR365)`; the kit ruling's line and the quoted words of H7 are left out; LR380's sentence stands before the build check.
2. MS02: `... over the open sky (never boxed inside a heavy iron modal over the landscape), in a reserved box whose place and size the layout file records: until Brandon picks the lettering (LR459 (4), LR246 (3)) the box holds menu.title.logo set by code in the display face, and the tile says Title lettering: stand-in set by code; nothing is painted for it (LR378; in the UI17-1 header lettering stood here until Nov 30, 2026)`.
3. MS03: `The little knight marker is drawn, the crimson rider of UI12-2 (LR412; If using stood here until Nov 30, 2026): keep the crimson rider ...`. MS22: `The knight marker on the realm is drawn (LR412; allowed and not required stood here until Nov 30, 2026): it is the crimson rider of UI12-2, ...`.
4. MS05: `five is not a rule (LR450; keep the five rows as a layout study stood here until Nov 30, 2026).`
5. MS07: `Show no prices or Store button in Outfitter, and nothing is bought there; the wallet stands in its header by rule WL (LR425, which took wallet out of this list on Nov 30, 2026); buying looks is in Store.`
6. MS10: `The pinned name line is the Stable's detail area on the upright phone; a locked mount's lock line stands there on two lines: ...` (the ruling's sentence turned round to follow `pin selected mount name`).
7. MS12: `On the returning Title's Resume card, if the upright Title has not the height for weapons and relics both, the card drops the names first ...`.
8. MS13: `Two steps (LR405).` MS14: `in three pictures of the entry view, one for each of ...`.
9. MS16: `Larger text may wrap and take room from the stock, never from touch targets: at Text size 125% and 150% on the upright Store the stock gives the room, since it scrolls. ... (LR432; from preview or stock stood here until Nov 30, 2026).`
10. MS18: `No Resume card unless the saved run is valid, with one exception (LR390): a saved run this build cannot read (Exact Rules H9) keeps its Resume card where it was.` and `Keys, in the ruling's order: ...` (I do not say which key holds which words).
11. MS20: `Stable opens previews and equips (LR441):`. MS21: `Back returns to the Settings caller: Credits open from Settings only, wherever Settings was opened (LR457).`
12. MS23: the two sentences over the table, as the task gave them, with `(PLAN.md)` added for where his words stand; and the line after the table: `Six looks are kept for Brandon's eye, each a working pick of Project Planner's that he is shown: LR382 (the NEW mark and the equipped rider in the title art), LR413 (the eight working emblems of the lord flags), LR443 (the mutation names), LR453 (the ending's words), LR455 (the names in the credits) and LR403 (a) (a second list for a controller in the Remap view, an addition he can cut).`
13. MS24: `, a side panel on the computer (LR414),`. MS25: `, and START is fixed outside the scrolling panel (LR419).`
14. MS26: `Escape, B and the device's Back take this route (LR451).` (the ruling: they `return to that Victory with the reveal still pending`, which the cell says in the sentence before).
15. ST01: `Shown while a pointer is attached, not by the device's shape (LR394).` ST04: the same with `a keyboard`.
16. ST03: `A tapped row that opens its view: a full view, not a panel with an X (Section 4; LR403)`. ST11: `inside the Remap view (a full view, not a panel with an X, LR403)`.
17. ST06: `account_schema_version as Save version {version} (menu.settings.save_version), and the device-scope overwrite notice This save stays on this device. Importing a code replaces it. (menu.settings.save_scope; LR396; ...)`.
18. ST07: `Title and Main (dimmed from Pause; its reason line stands under Delete save, the last of the two dimmed rows, LR396)`. ST08: `Title and Main (dimmed from Pause with one reason line under it, which serves Import save code too: Not during a run. Open Settings from the main menu., menu.settings.not_in_run; LR396)`.
19. ST09: `When opened from Settings, Back returns to that caller: Credits open from Settings only, wherever Settings was opened (LR457); a later viewing of the Credits shows Back alone, and WORLD MAP shows only in the campaign's finale (LR456);`.
20. ST12: `PROPOSAL of Project Planner, a working pick that Brandon is shown as an addition he can cut (LR403 (a)):`, then the ruling's words. Its outside link is left in the ruling.

## (c) What does not fit

After A20: points 1, 2, 4, 5, 6, 7 and 8 are answered and applied (the table `After the lead's answer A20` above). Points 3 and 9 to 12 stand, by A20. The twelve points are left below as the lead read them.

1. Asked of me and not applied: `/root/mark_settings_integrator` asks settings line 41 (`graphics_quality`) to read `danger marks, enemy shots in flight (LR474 (8) point 7) and silhouettes stay full quality at every tier`. LR474 is not among my rulings. Say the word and it is one more edit.
2. LR390 keeps the Resume card for a run the build cannot read. I wrote the exception at line 556 only. Lines 476, 519 and 553 still say Resume shows `only with a valid` ride. Not changed: each would need the same long exception.
3. Three keys my lines name are not in the text file: `menu.settings.save_browser`, `menu.settings.save_version`, `menu.settings.shake_reduced` (ST05, ST06, ST10). By LR460 (6) they wait for the Settings layout. The names are the rulings'.
4. LR394 against settings lines 45 to 48, `Hidden on non-touch desktop`: left, since a desktop without touch has no touch attached. Lines 51 to 54 (controller rows) say nothing of when they show.
5. LR403 (a) says the controller list shows `when one is attached`; LR394 shows `Remap keys` while a keyboard is attached. With a controller and no keyboard the row would not show. Not settled by either.
6. LR451 gives Escape and `B` a route on Mount won; settings line 221 names them for Credits only. Not untrue, so left.
7. Rule WL against a line it does not name: line 328 (the reading of the old Stable picture UI8-1, lower right) says `NOT IN ANY PLAN as a Stable control` and `Remove the button-shaped wallet from this preview so it cannot read as a mount purchase`. Rule WL puts the coin pill in the Stable's header bar. Left as it is: the line judges a gold plaque at the lower right of an old picture, not the header's pill. If you want it read with rule WL, give the words.
8. Line 477 says `Set DUSK KNIGHT in the gold title` on Main. LR378 speaks of the Title, so line 477 is left.
9. The rules WL, BN and FX have no LR number of their own. I cite the rulings that use them.
10. This file's own decision records carry the names M1 and W1 (lines 602 and 603). They are not the rulings' short names; my lines use LR numbers only.
11. `View` for LR400 to LR403 is `Remap keys`: the file has no row for it in its Redraw list, only the Settings label in line 522.
12. No `old` was missing: all 41 stood once. After A20: all 58 stand once.

## (d) Every UNKNOWN an edit leans on

1. MS20 (LR441): the ruling's own UNKNOWN, `what the exact rules say a saved run keeps when a look is changed`. The edit says a change applies from the next ride started, as the ruling does, and no more.
2. MS18 (LR390): which of the five `menu.resume` keys holds which words is not stated by the ruling's order alone; the line lists them and maps none.
3. ST12 (LR403 (a)): Brandon has not seen it. It is written as Project Planner's working pick. After A20: the words of N16 in ST04 and ST12 hold only while LR403 (a) stays, and the lines say so.
4. After A20, MS18 and MS27 to MS30 (N15): the pictures of the dark card are owed, by N15, and the lead judges on them how the card reads as a thing that opens. My lines say that it can be pressed and no more.

## Numbers left over by numbers_check.py (4, all labels worked out from COMMON.md's map)

- MS02: `LR459` and `4`: the ruling writes TW4; TW<n> is LR459 (<n>).
- ST05: `LR460` and `1`: RULINGS-7 writes TX1; TX<n> is LR460 (<n>).

## Lines that moved (from `moved_lines.py`, which reads `changes.diff`)

```
game-plan/GAME-PLAN-settings.md (305 lines in the base)
  base lines changed where they stand: 41, 45, 46, 47, 48, 49, 50, 51, 52, 53, 54, 55, 65, 67, 68, 69, 93, 221, 237, 240, 247
  new lines put in (numbers of the edited file): none
  no base line moved
game-plan/SCREENS-menus.md (626 lines in the base)
  base lines changed where they stand: 328, 452, 476, 477, 479, 480, 484, 486, 491, 497, 498, 500, 502, 504, 515, 519, 527, 530, 541, 553, 554, 556, 560, 562, 566, 568, 603
  new lines put in (numbers of the edited file): 607 to 695
  base lines that moved, old line -> new line:
    607 -> 696
    608 -> 697
    609 -> 698
    610 -> 699
    611 -> 700
    612 -> 701
    613 -> 702
    614 -> 703
    615 -> 704
    616 -> 705
    617 -> 706
    618 -> 707
    619 -> 708
    620 -> 709
    621 -> 710
    622 -> 711
    623 -> 712
    624 -> 713
    625 -> 714
    626 -> 715
```
