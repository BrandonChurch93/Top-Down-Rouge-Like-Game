# READING: the text file's last edits (text tools builder)

Written 10:41 AM MT, Tue Dec 1, 2026 (clock read). The list is `research/round7/reports/text_tools_builder/close/edits.json`: 110 edits over 8 files, ids TX-001 to TX-110, against v0.

Line added 7:33 AM MT, Wed Dec 2, 2026 (clock read): the list has grown since to 182 edits over 9 files, TX-001 to TX-182. Part (e) holds what was added and governs where this head and the parts before (e) differ from it.

| File | Edits |
| --- | --- |
| `game-plan/GAME-PLAN-text.md` | 84 |
| `game-plan/ENEMIES-elites.md` | 6 |
| `game-plan/ENEMIES-rosters.md` | 1 |
| `game-plan/GAME-PLAN-exact-rules.md` | 3 |
| `game-plan/GAME-PLAN-settings.md` | 6 |
| `game-plan/GAME-PLAN-systems.md` | 1 |
| `PLAN.md` | 1 |
| `game-plan/model/check_text.py` | 8 |

The 84 edits of the text file hold 116 line edits (62 change, 50 add, 4 delete): the 102 of my list as it stood after P2C-117 and 14 closing ones. Lines next to each other are one edit, so that no two edits overlap.

The proof is `PROOF.txt` beside this file (the output of `prove_close.sh`, whole). The files `make_edits.py`, `prove_close.sh`, `find_stale.py` and `make_reading.py` made the list, the proof, part (c) and this file.

## (a) Every ruling on words, and what became of it

### In the list

| Row and ruling | Edits |
| --- | --- |
| LR503 P2C-16 | TX-067 |
| LR492 P2C-23 (a) | TX-014 to TX-018 |
| LR512 P2C-24 | TX-014 to TX-018, TX-028, TX-039, TX-042 to TX-043, TX-056 to TX-058, TX-066 to TX-067, TX-069, TX-075 |
| LR500 P2C-26 | TX-047 |
| LR504 P2C-29 | TX-068 |
| LR512 P2C-43 (a) | TX-009, TX-067 |
| LR512 P2C-43 (b) | TX-075 |
| LR512 P2C-43 (c) | TX-069 |
| LR512 P2C-43 (d) | TX-012, TX-073 |
| LR512 P2C-43 (e) | TX-074 |
| LR512 P2C-61 (b) | TX-012, TX-085 to TX-091 |
| LR512 P2C-61 (e) | TX-076, TX-082 to TX-083 |
| LR512 P2C-61 (f) | TX-066 |
| LR511 P2C-67 (e) | TX-084 |
| LR499 P2C-80 (a) | TX-044 |
| LR504 P2C-85 (e) | TX-083 |
| LR512 P2C-88 (a), (b) | TX-001 |
| LR512 P2C-88 (c) | TX-025 to TX-027, TX-030 to TX-031, TX-035 to TX-038, TX-040 to TX-041, TX-045, TX-051, TX-077 to TX-081, TX-083, TX-093, TX-095 to TX-102 |
| LR512 P2C-88 (c), (d) | TX-094 |
| LR512 P2C-88 (d) | TX-024, TX-048 |
| LR512 P2C-88 (f) | TX-003 |
| LR512 P2C-94 (a) | TX-002, TX-051, TX-103 to TX-105, TX-107 to TX-110 |
| LR512 P2C-94 (c) | TX-027, TX-031 |
| LR512 P2C-94 (d) | TX-033 to TX-034, TX-060 to TX-065, TX-070 to TX-072, TX-106 |
| LR512 P2C-94 (e) | TX-001 |
| LR512 P2C-94 (f) | TX-010, TX-042 |
| LR507 P2C-97 (h) | TX-013 |
| LR499 P2C-100 (a) | TX-039 |
| LR494 P2C-101 (e) | TX-001 |
| LR502 P2C-106 (a) | TX-004, TX-053 |
| LR502 P2C-106 (b) | TX-052, TX-055 |
| LR502 P2C-106 (b), (c) | TX-054 |
| LR502 P2C-106 (d) | TX-005, TX-092 |
| LR500 P2C-111 (b) | TX-049 |
| LR500 P2C-111 (d) | TX-046 |
| LR499 P2C-112 (c) | TX-043 |
| LR502 P2C-112 (f) | TX-054 |
| LR512 P2C-114 (a) and (b) | TX-001 |
| LR512 P2C-117 (a) | TX-001 |
| LR460 (4) | TX-077 |
| LR460 (6) | TX-076, TX-082 to TX-083 |
| LR478 G2R-3 (2) | TX-029 |
| LR490 N17 (1) | TX-006 |
| LR490 N17 (2) | TX-021 to TX-023 |
| LR490 N17 (3) | TX-007 |
| LR512 (my reading of the row: the map lists no point of Part 2) G2R-13 Part 2 P2-54 | TX-011, TX-031 to TX-032, TX-050, TX-059, TX-066 |
| LR512 (my reading of the row: the map lists no point of Part 2) G2R-13 Part 2 P2-60 | TX-008, TX-019 to TX-020 |

Notes on the table:

- A row is named by `research/round7/lead/integrate3/P2C-MAP.tsv`. The map gives P2C-112 two rows, LR499 and LR502: I cite its (c) as LR499 (the Results) and its (f) as LR502 (the Land view's row). PROPOSAL of mine; the lead rules.
- P2-54 and P2-60 are points of G2R-13 Part 2. The map lists no point of Part 2, so those `ruling` fields say `LR512 (my reading of the row: the map lists no point of Part 2)`. See (d).
- LR460 (4) and LR460 (6) are TX4 and TX6. LR478 is G2R-3. LR490 is N17.

### Already true, or not a matter of plan text (no edit)

- P2C-43 (f): the `break` mark and the table of bounds are in the tools (`research/round7/compose/dk/strings.py`, `research/round7/compose/dk/measure.py`), not in plan text. Its key `menu.abandon.action` is TX-047.
- P2C-43 (g): `menu.common.confirm` stays. No edit.
- P2C-61 (c): the blanks `{attack}` and `{state}` stand; their rows are TX-012 and TX-009.
- P2C-61 (d): the attack named on each phase of a lord's entry. My reading: these are values of `menu.codex.attack_name` (TX-073) that the Codex layouts fill; no words of the text file change.
- P2C-61 (b), the four `Armor` and the one `Gray`: MEASURED by me (grep over v0's `game-plan/` and `PLAN.md`, whole words): `Armor` at `BALANCE-build.md` line 26 (a link's name), `BALANCE.md` lines 143, 150 and 1344 (the other game's words; line 150 is the column `VS anchor`), `Gray` at `ENEMIES-rosters.md` line 985 (the other game's enemies). `SCREENS-menus.md` line 709 holds `Armory` as a link's name. None is a shown word of this game. Nothing to edit.
- P2C-88 (e): the 15 keys that stay. No edit.
- P2C-88 (g), P2C-94 (g) and (h), P2C-117 (b) and (c): widths, fixtures and layouts. Not text rules; no plan text.
- P2C-101 (e), for the rows of the text file: MEASURED by me on the edited text (836 keys read, 112 of them all in capitals): no sentence names a command in capitals. Three mixed rows hold a capitals word and none is a sentence: `menu.land.level` (`LEVEL {level}`), `menu.codex.health`, `menu.codex.speed`.
- N17's search: MEASURED by me (grep over v0, every `.md`, `.json` and `.py`): `Reroll {n}`, `Banish {n}` and `Hold {n}` stand in the text file only (lines 147 to 149, changed by TX-021 and the two after it); no line outside it holds `99,999` beside Skip.
- P2C-106 (b): `menu.land.event_found` and `A weapon to find` stand in the text file only (MEASURED by me, grep over v0). `run.result.total` as a key name stands in the text file only; its words `Total gold` stand in `SCREENS-run.md`: see (c).
- P2C-116 (f): accepts the class words as built. Cited in the note of TX-013; no edit of its own.

### Not applied, and why

1. `focus_land` (P2C-66 (g), LR501). The line is not in v0: it stands in `research/round7/compose/list/screens_menus.json` (line 2582) and in `research/round7/compose/list/SCREENS-menus.md` (line 120), which v0 does not hold and which are not mine. The edit, for the lead: `Controller focus ring on a land flag; focus clamps at the edges of the map.` becomes `The focus ring on a land's plaque; focus clamps at the edges of the map.` in both. The ruling's words are "the focus ring on a land's plaque"; the capital and the rest of the line are mine.
2. Every stale word inside `game-plan/SCREENS-run.md` and `game-plan/SCREENS-menus.md`: listed in (c), not edited, as the task says. I left the two files whole, their parts that are not screen sections too (Redraw list, Shared kit, Summary table, Painter briefs, rulings, decision records). PROPOSAL of mine: those parts brief the painter or judge a painting, and one hand should change both; the lead rules.
3. `Judgment` outside the seven places. MEASURED by me (grep over v0): `references/SHEETS-PLAN.md` holds it in 4 lines (1695, 2688, 2952, 3014) and `references/ROUND6-ENTRIES.json` in 5 (9884, 13378, 13390, 19421, 19448). They name the attack, and line 9884 of the second quotes the head `#### Judgment Halberd-Cross, Judicator of the Gate` (`ENEMIES-elites.md` line 516 of v0), which TX-085 to TX-091 rename. Not edited: the task names seven places. The lead must read this: whatever matches those files to the head by its words stops matching.
4. The attack names' table for the catalogue (P2C-43 (d), P2C-61 (a)). `GAME-PLAN-catalogue.md` is not mine by the task and its v0 has no head `### Attacks`. The draft is `research/round7/compose/list/attack_names.md` (87 names). The `{attack}` row's value `Judgement Halberd-Cross` (TX-012) leans on it: see (d).
5. `game-plan/model/check_text_output.txt`. It is the output of `check_text.py`; whoever runs the tool on the assembled plan writes it. Not in the list. Its end on my copy is in `PROOF.txt`, step 5.
6. "The level up module's override goes when this is in": the Level up writer's module, not mine.
7. P2C-109 (a button's word across the Text sizes) stays out, as the task says. P2C-110: no words of the text file change by it, by my reading.
8. Times with one digit of minutes outside the two screens files (`GAME-PLAN-systems.md` lines 75, 285, 579, 742; the schedule tables of `ENEMIES-bosses.md`): schedule data and sources, not drawn words. Not edited. PROPOSAL of mine.
9. A control named in a sentence, in sentence case and without code marks, outside the two screens files: it stands (P2C-101 (e) names a button so). I edited a place only where it gives a control's shown words in code marks and they differ from the ruled words (TX-093 to TX-102). Left as they are, for the lead to see: `GAME-PLAN-settings.md` line 307 `Remap keys` as the name of the row and the view; line 314's names of modals and `Cancel`; rows 55 and 66 to 68 (names of settings); line 281 (`Banish` is the tool's word and is right); `GAME-PLAN-exact-rules.md` line 159 and `GAME-PLAN-systems.md` lines 249, 538 and 592 (`Cancel` of the pick step is `run.card.tool_cancel` and is right).
10. The library's example layouts `research/round7/compose/layouts/_example_parts/results_<shape>.json` (four files) name `run.result.total`. On the edited text the lint of the 1,164 layouts ends with 4 misses, these four, and exit 1 (`PROOF.txt`, step 9; MEASURED by me). The files are the layout library builder's. No layout of a screen names the key.

## (b) Every sentence I worded myself, whole

The words a screen shows (a row's second cell) are never mine: each is a ruling's, by the citation in its row. What I worded is in three parts here and one list after them.

### B1. The closing edits: what is mine and what is a ruling's

The cells are whole in B4.

- TX-001, the rule of case: the words of P2C-88 (a) and (b), joined by me. Mine: the first sentence, "The case of a word goes by its plate" (the ruling: "The rule goes by the plate"), and `danger` set into the list of plates (P2C-94 (e): "A `danger` plate is a command plate: capitals"). Left out: "as painted" after the small `BUY`, and the ruling's "(L2a)" after the badge.
- TX-001, the rule for a sentence that names a button: the first clause is the ruling's sentence (P2C-101 (e)). Mine: "`Press Collect to take it.` stands under a button that reads `COLLECT`" and "STATED there: ... says the same". The link and the quote are the ruling's.
- TX-002, the gate for fit: mine, whole.
- TX-005: "The wallet stops at `9,999,999`: gold banked past it is not added" is the ruling's sentence (P2C-106 (d)) turned to hold the number.
- TX-010: mine, whole. PROPOSAL of mine: P2C-94 (f) binds `{dps}` at `9,999` and one key holds the blank, so the placeholder table says `9,999` too (v0: `999,999`). The tools already bound it on the key (P2C-24).
- TX-013: the ruling's words (P2C-97 (h)), set after the row's own.
- TX-029: the ruling's two sentences, word for word (G2R-3 (2)); "(LR478)" added.
- TX-049: the ruling's sentence, word for word (P2C-111 (b)).
- TX-054, TX-052, TX-053: mine, from P2C-106 (a), (b), (c) and P2C-112 (f).
- TX-068: mine, from P2C-29. The room 102/32/1 is the word's own (MEASURED by me, `dk.measure`: `EQUIP` is 101.7 pt at 32). v0 has 132/16/1.
- TX-042: my list said "No rule caps it. MEASURED in the plan, `BALANCE.md` line 162". It now says "No rule of play caps it; the bound is a PROPOSAL of the text tools builder, accepted (LR512 P2C-94 (f)). STATED `BALANCE.md` line 162, from the model's arithmetic", so that the label is the ruling's.
- TX-071: v0's sentence ended "and the fit is judged by `dk/tests/check_text_real.py`, which replaces the old tool." It now ends "by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a))", since the old tool stays and prints notes. A wart I left: the sentence still says "this one row" and "13 pt"; they are of the room before, as the cell's own last sentence says.
- The old model's note, one sentence on 10 rows, built from the numbers of the gate's run: "The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds N characters at S pt; it makes L lines of these words, the longest of W characters, for a room of R lines), the real measure passes it (L lines, the widest X pt in the face), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a))." On `menu.stable.equip` the reason reads "and the longest of these words has 5", since the count of lines is not the reason there. The rows: `menu.store.achievement_task`, `run.evolve.recipe`, `menu.save.incompatible_title`, `menu.settings.shake_reduced`, `menu.remap.title`, `menu.remap.reset`, `menu.store.tab_card_frames`, `menu.store.tab_horse_cloth`, `menu.save.play_unsaved`, `menu.stable.equip`.

### B2. Other files

- TX-092, `game-plan/GAME-PLAN-exact-rules.md`, a new line, whole: H10. The wallet's bound is seven digits, `9,999,999`, the longest `{gold}` of `GAME-PLAN-text.md`. The wallet stops there: gold banked past it is not added (LR502 P2C-106 (d); PROPOSAL of Project Planner). The two sentences are the ruling's (P2C-106 (d)), with "the text file's longest `{gold}`" turned to name the file; the label "PROPOSAL of Project Planner" is mine to say whose decision it is.
- TX-103 to TX-110, `game-plan/model/check_text.py`. The lines that are new (code and words), whole:
- TX-103: `4. Every string is fitted into its room on the upright phone under the length model of section 1`
- TX-103: `(placeholders filled with their longest value, plurals in their longest form). The model is an`
- TX-103: `estimate: a string it refuses is printed as a NOTE, not an error (LR512 P2C-94 (a)). The gate`
- TX-103: `for fit is the real measure, research/round7/compose/dk/tests/check_text_real.py, which lays`
- TX-103: `each string in the real typefaces.`
- TX-104: `file defines; its joined body is fitted into 250/11/3 (a refusal is a NOTE).`
- TX-104: `6. The 96 roster and named-elite Bestiary entries and the 8 lord openings are fitted into 312/15/8`
- TX-104: `(a refusal is a NOTE).`
- TX-105: `lines_out, errors, notes = [], [], []`
- TX-105: `def note(s): notes.append(s)`
- TX-106: `' \| '(.*?)' \| [^|]* \| (\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)/(\d+) \|', r)`
- TX-106: `keyrows.append((i, m.group(1), m.group(2), float(m.group(3)), float(m.group(4)), int(m.group(5))))`
- TX-107: `if not ok: note(f'line {i} {k}: {n} lines at {cpl} chars a line, room {w:g}/{f:g}/{l}: '{full}'')`
- TX-108: `if not ok: note(f'line {i} {k}: body needs {n} lines at 250/11/3: '{joined}'')`
- TX-109: `if not ok: note(f'existing Bestiary entry over room: {e[:60]}')`
- TX-110: `say('NOTES (the length model refuses these; it is an estimate, and the gate for fit is research/round7/compose/dk/tests/check_text_real.py): ' + ('none' if not notes else str(len(notes))))`
- TX-110: `for e in notes: say('- ' + e)`

The other 17 edits outside the text file change words in code marks to the ruled words and add no sentence.

### B3. Wording that is in every edit

- The citations. In my new words each ruling is named by its row: `RULINGS-G2 P2C-n` became `LR<row by the map> P2C-n`; `RULINGS-7 TXn` and `TXn` became `LR460 (n)`; `RULINGS-6 Mxx, LRnnn` and `Mxx` became `LRnnn`; `N17` became `LR490 N17`; `G2R-13 point 41` became `LR487 point 41`; `P2-54` and `P2-60` became `G2R-13 Part 2 P2-54` and `P2-60`. A tool is named by its path in the repo (`research/round7/compose/...`). Words that stood in v0's line were left as they are. PROPOSAL of mine, by the rule of `ENDGAME.md` for naming a file and a row.
- The `ruling` field of the edits that lean on Part 2: "LR512 (my reading of the row: the map lists no point of Part 2) G2R-13 Part 2 P2-54" (and P2-60).
- The `note` field of each edit: the v0 line, what the edit does, the ruling. Mine.
- One wart of my own list mended: "Fixed outside the scroll Takes" reads "Fixed outside the scroll. Takes".

### B4. The cells of the rows, whole

Every row of the text file that the list adds or changes, with the cells whose words are mine: the status cell and the last cell (a placeholder row: its meaning). The shown words of a row (its second cell) are a ruling's, by the citation in the row; I did not mark which phrases inside a last cell are a ruling's own words. A row whose status and last cell stand as in v0 is not listed (its shown words or its room changed, by the ruling named in (a)).

- TX-066, `menu.store.achievement_task`. last cell: Longest: one case of the plan's own, by id. The goal and the count are one achievement's: the rows `achievement.<id>.task` and their counts (section 15); `{done}` ends at `{count}`. (LR512 P2C-24). No-break spaces (U+00A0) stand after the dot and on each side of the word of, so the count never splits (LR512 P2C-61 (f)): copy this row, do not retype it. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 40 characters at 14 pt; it makes 3 lines of these words, the longest of 40 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 291.1 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-046, `menu.resume.clock`. last cell: A no-break space (U+00A0) stands between Saved and time, so the line breaks only before the clock (LR500 P2C-111 (d)): copy this row, do not retype it.
- TX-043, `run.result.survival_bonus`. last cell: Quarters survived x `quarter_bonus`. Longest: `{n}` `3`. STATED `BALANCE.md` line 1007: `quarter_bonus_marks` are three, a quarter, a half and three quarters of the level's length; a clear pays the three it has passed. (LR512 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026)). A no-break space (U+00A0) stands between the number and quarter or quarters in both forms, so the number never ends a line and the label breaks after the comma (LR499 P2C-112 (c)): copy this row, do not retype it.
- TX-027, `run.chest.collect`. status: PROPOSAL (LR512 P2C-88 (c); UI13-1 paints `Collect`)
- TX-031, `run.evolve.continue`. status: PROPOSAL (LR512 P2C-88 (c); UI14-1 paints `Continue`)
- TX-007, `{xp}`, meaning: Skip's experience: `skip_xp_share` of the level's cost, 2,551 at run level 199; four digits hold to about run level 400.
- TX-004, `{clock}`, meaning: Wave clock, two digits of minutes and two of seconds
- TX-006, `{charges}`, meaning: Charges left of a card tool: Reroll, Banish, Hold (`starting_rerolls` and `extra_reroll_charges`, `starting_banishes`, `starting_holds`; 2 at most today). One digit is the bound: a setting that lets a tool hold ten charges is a layout change, and the level up layouts are linted again.
- TX-008, `{base_weapon}`, `{base_weapon_a}`, `{base_weapon_b}`, meaning: A base weapon a relic evolves
- TX-009, `{state}`, meaning: A mount's state in the Loadout's focus line: `menu.loadout.owned`, `menu.loadout.equipped`, or the lock sentence `menu.loadout.mount_lock` with its lord
- TX-012, `{attack}`, meaning: An attack's shown name, as `ENEMIES-elites.md` and `ENEMIES-lords.md` write it in the head of its card (`GAME-PLAN-catalogue.md` holds them by ID once the table lands)
- TX-011, `{goal}`, meaning: An achievement's goal sentence: its line `achievement.<id>.task` with the count filled (`goal(id)` of `research/round7/compose/dk/strings.py`)
- TX-047, `menu.abandon.action` (new row; room 132/16/1). status: PROPOSAL (LR500 P2C-26) // last cell: The action of the Abandon prompt on both of its titles, in place of `menu.common.confirm` (`CONFIRM`): a button that names its act is read without its title. Room as `menu.resume.abandon` (line 331)
- TX-024, `run.card.tool_cancel` (new row; room 86/12/1). status: PROPOSAL (LR512 P2C-88 (d)) // last cell: The tool plate's word while a card is being picked (the level-up and the banish prompt), in mixed case as the tools are; `run.card.cancel` (`CANCEL`) stays for command plates. Room PROPOSAL of the text tools builder: the room of the other tool words (`run.card.tool_skip`, line 150)
- TX-048, `menu.save.export_code` (new row; room 323/23/1). status: PROPOSAL (LR512 P2C-88 (d)) // last cell: The gold plate of the prompt for a save that cannot be read (`save_notices/incompatible`), over `PLAY WITHOUT SAVING` and `DELETE SAVE`; `menu.save.export_btn` (`Export code`) stays for the small plates in notices. Room PROPOSAL of the text tools builder, by the rule of LR512 P2C-61 (e) (the upright phone's box in the layout that draws it): MEASURED on `research/round7/compose/layouts/save_notices/incompatible_upright_phone.json`, 6:35 AM MT, Dec 1, 2026: 323 pt wide at 23, one line (the word is 164.4 pt)
- TX-067, `menu.loadout.mount_line` (new row; room 478/20/1). status: PROPOSAL (LR512 P2C-43 (a) (LR503 P2C-16)) // last cell: The Loadout's focus line where it holds on one line (iPad, computer): the mount's name, the bullet, then `menu.loadout.owned`, `menu.loadout.equipped` or `menu.loadout.mount_lock`. On the two phones the name stands over the state, two lines, no mark, and this key is not drawn. Room: no phone draws it, so it is the iPad's box, not the upright phone's (PROPOSAL of the text tools builder): MEASURED by the Loadout writer on its layout, 3:03 AM MT, Dec 1, 2026: 478 pt wide at 20, one line, at Text size 100% (the computer: 922 px at 30). MEASURED (dk.measure, `item_name` at 20) the widest real line, `Wingless Drake • Beat The Ashen Monarch`, is 396.9 pt. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`, the Stable table, column Opened by: a locked mount names its own lord; an owned one reads `menu.loadout.owned` or `menu.loadout.equipped`. (LR512 P2C-43 (a), LR512 P2C-24)
- TX-075, `menu.achievements.reward_label` (new row; room 312/14/1). status: PROPOSAL (LR512 P2C-43 (b)) // last cell: The label of an achievement's reward where the prize's name stands beside or under it; the name is the catalogue's shown name of the Reward ID. `menu.achievements.reward` stays where a layout draws one line. Room PROPOSAL of the text tools builder: the width of `menu.achievements.reward`, one line
- TX-069, `menu.codex.entry_name` (new row; room 312/22/2). status: PROPOSAL (LR512 P2C-43 (c)) // last cell: A Codex entry's name in capitals: an Armoury thing or a Bestiary body. Room PROPOSAL of the text tools builder: as `menu.upgrades.buy_title`, the other capitals name line. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md`: a Codex entry is a row of `Armoury and build IDs`, `Relics` or the Bestiary's eight land tables; a look is not an entry. (LR512 P2C-43 (c), LR512 P2C-24)
- TX-073, `menu.codex.attacks` (new row; room 312/22/1). status: PROPOSAL (LR512 P2C-43 (d)) // last cell: The head over an entry's attack plates. Room PROPOSAL of the text tools builder: as `menu.codex.rule_heading`, the page's other head
- TX-073, `menu.codex.attack_name` (new row; room 312/16/2). status: PROPOSAL (LR512 P2C-43 (d)) // last cell: An attack's shown name on its plate, as the `ENEMIES-*.md` files write it. Room PROPOSAL of the text tools builder: the lore block's 312 pt at the size of the rule names, two lines
- TX-074, `menu.codex.lesson_la1` (new row; room 312/16/2). status: PROPOSAL (LR512 P2C-43 (e)) // last cell: The Keep's land page: it stands where the other lands' rule words stand; the page draws no `LAND RULE` head and no rule name (`SCREENS-menus.md` line 240)
- TX-059, `menu.upgrades.rank_count` (new row; room 55/18/1). status: PROPOSAL (G2R-13 Part 2 P2-54 (`upgrades UQ7`)) // last cell: A maxed row shows it where the price was, in `number`. Room PROPOSAL of the text tools builder: the price's place, as wide as the longest price `99,999` at 18 (MEASURED 54.7 pt); `5/5` is 26.7
- TX-031, `run.evolve.recipe` (new row; room 250/14/1). status: PROPOSAL (G2R-13 Part 2 P2-54 (`evolution O7`, LR76)) // last cell: Moment 3: the recipe line on its parchment strip, in `small`. The blank is `{base_weapon}`, not the ruling's `{weapon}` (PROPOSAL of the text tools builder, by G2R-13 Part 2 P2-60: a relic evolves a base weapon). Room PROPOSAL: the card's 250 pt of `run.fuse.slot_freed`; MEASURED widest fill 228.8 pt at 14, widest real pair 204.7. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 32 characters at 14 pt; it makes 2 lines of these words, the longest of 27 characters, for a room of 1 line), the real measure passes it (1 line, the widest 228.8 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-032, `run.fuse.recipe` (new row; room 250/14/2). status: PROPOSAL (G2R-13 Part 2 P2-54 (`evolution O7`, LR76)) // last cell: Moment 3 of a fusion: the recipe line. An evolved weapon can be a parent (`GAME-PLAN-systems.md` line 218), so the blanks stay `{weapon_a}`, `{weapon_b}`. Room PROPOSAL of the text tools builder: 250 pt, two lines; MEASURED widest fill 336.1 pt at 14, widest real pair 264.0
- TX-050, `menu.save.incompatible_title` (new row; room 312/32/1). status: PROPOSAL (G2R-13 Part 2 P2-54 (`remap_keys 10`)) // last cell: Title of the panel for a save this build cannot read, in `display2` under its seal; stands before `menu.save.incompatible`. Room PROPOSAL of the text tools builder: the prompt's 312 pt; MEASURED 294.6 pt at 32. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 14 characters at 32 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 299.4 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-014, `run.hud.level`. last cell: Run level. Longest: `{run_level}` `99`. No rule caps the run level. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 48. Two digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24)
- TX-015, `run.hud.health`. last cell: Health now and most health. Longest: `{hp}` `200`, `{max_hp}` `200`. STATED `BALANCE-build.md` line 40: `max_health_mult_cap` = 2.00, times `knight_health` = 100 (`BALANCE.md` line 69). (LR492 P2C-23 (a), LR512 P2C-24)
- TX-016, `run.hud.gold`. last cell: Gold collected this run. Longest: `{gold}` `99,999`. No rule caps gold in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 6,190. Five digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24)
- TX-017, `run.hud.kills`. last cell: True kills this run. Longest: `{kills}` `99,999`. No rule caps kills in a run. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is 11,578. Five digits are laid for; past them the numeral steps down to `fine` Bold (LR492 P2C-23 (a)). (LR492 P2C-23 (a), LR512 P2C-24)
- TX-018, `run.hud.levelups_waiting`. last cell: Level-ups queued. Longest: `{n}` `9`. No rule caps the count. MEASURED by the HUD writer on the plan's model (`model/balance_model.py`, 1,000 seeds a lord level, 10:26 PM MT, Nov 30, 2026): the largest seen is +2, from one boss. One digit is laid for. (LR492 P2C-23 (a), LR512 P2C-24)
- TX-028, `run.chest.redraw`. last cell: `chest_redraw_charges` left. Longest: `{n}` `9`. STATED `BALANCE.md` line 1046: `chest_redraw_charges` = 1. One digit is the bound: a setting of ten or more is a layout change. (LR512 P2C-24)
- TX-056, `menu.upgrades.value_pct`. last cell: Total for percent kinds: rank x `up_*`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` lines 97 to 110 (Permanent upgrades) and line 1014 (the row "Worth of each permanent rank"): five ranks, rank times the kind's worth; no percent kind passes +50% (Health, Pickup range). (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026))
- TX-057, `menu.upgrades.value_armour`. last cell: Armour total: rank x `up_armour`, one decimal. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 103 and line 1014: Armour is 0.6 a rank, 3.0 at rank 5. (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026))
- TX-058, `menu.upgrades.value_healing`. last cell: Healing total: rank x `up_healing`. Longest: one case of the plan's own, by id. STATED `BALANCE.md` line 104 and line 1014: Healing is +0.1 a second a rank, +0.5 at rank 5. (LR512 P2C-24 (asked by the Upgrades writer, 3:47 AM MT, Dec 1, 2026))
- TX-042, `run.result.damage_dps`. last cell: Optional value in the existing results row when known; does not open another view. Longest: `{dps}` `9,999`. No rule of play caps it; the bound is a PROPOSAL of the text tools builder, accepted (LR512 P2C-94 (f)). STATED `BALANCE.md` line 162, from the model's arithmetic: the whole build's ceiling, all six weapons evolved with all upgrades, is 3,960 crowd DPS, and one weapon is a share of it; the largest in the sample runs of lines 705 to 722 is 103. Four digits are laid for. (LR512 P2C-24 (asked by the Results writer, 6:17 AM MT, Dec 1, 2026))
- TX-039, `run.revive.subline`. last cell: `revive_health`, `revive_charges` left. Longest: `{pct}` `50`, `{n}` `1`. STATED `BALANCE.md` line 117: one revive in every run, back on the field at 50% health; line 1019: `revive_health` 0.50; line 1047: `revive_charges` 1; `SCREENS-run.md` line 1086 gives the same line. The prompt is shown only while a revive is left. Two digits and one digit are laid for: 100% or ten revives is a layout change. (LR512 P2C-24 (asked by the Results writer, Dec 1, 2026, for LR499 P2C-100 (a)))
- TX-075, `menu.achievements.reward`. last cell: Reward ID's shown name in the catalogue. Longest: one case of the plan's own, by id. STATED `GAME-PLAN-catalogue.md` lines 160 to 168, column Reward ID: the nine rewards an achievement gives. (LR512 P2C-24)
- TX-076, `menu.settings.shake_reduced` (new row; room 138/16/1). status: PROPOSAL (LR396) // last cell: Value of Screen shake while Reduce Motion is active. Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 15 characters at 16 pt; it makes 2 lines of these words, the longest of 9 characters, for a room of 1 line), the real measure passes it (1 line, the widest 135.1 pt in Vollkorn 700), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-082, `menu.settings.save_browser` (new row; room 185/16/2). status: PROPOSAL (LR460 (1) (words: LR396)) // last cell: Save status value, beside `menu.settings.save_ok`. LR396 named `menu.settings.save_status`, which is the row's label `Save status` and stays (LR460 (1)). Room: LR460 (6), LR512 P2C-61 (e).
- TX-082, `menu.settings.save_version` (new row; room 311/14/1). status: PROPOSAL (LR396) // last cell: In the Save group; the words of `menu.save.import_version`. Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.title` (new row; room 390/60/1). status: PROPOSAL (LR401) // last cell: Title of the Remap keys view. Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 9 characters at 60 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 387.8 pt in Vollkorn 700, letter spacing 0.01 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-083, `menu.remap.primary` (new row; room 134/26/1). status: PROPOSAL (LR460 (2) (key: LR401; word: LR400)) // last cell: Head of the first key slot. Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.secondary` (new row; room 134/26/1). status: PROPOSAL (LR460 (2) (key: LR401; word: LR400)) // last cell: Head of the second key slot. Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.reset` (new row; room 211/18/1). status: PROPOSAL (LR460 (4) (LR401); capitals LR512 P2C-88 (c)) // last cell: Fixed outside the scroll. Takes the place of `menu.settings.key_bindings.reset`, retired by LR460 (4). Room: LR460 (6), LR512 P2C-61 (e). The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 16 characters at 18 pt; it makes 2 lines of these words, the longest of 8 characters, for a room of 1 line), the real measure passes it (1 line, the widest 183.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-083, `menu.remap.capture` (new row; room 321/20/4). status: PROPOSAL (LR460 (4) (LR401)) // last cell: The small prompt over the view while a slot waits for a key Takes the place of `menu.settings.key_bindings.prompt`, retired by LR460 (4). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.move_up` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 1 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.move_down` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 2 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.move_left` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 3 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.move_right` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 4 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.pause` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 5 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.reroll` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 6 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.banish` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 7 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.hold` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 8 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.skip` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 9 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.quick_pick_1` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 10 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.quick_pick_2` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 11 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.quick_pick_3` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 12 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.previous_tab` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 13 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.next_tab` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 14 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.turn_plinth_left` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401); words LR504 P2C-85 (e)) // last cell: Action name, row 15 of 17 (`GAME-PLAN-settings.md` line 234). Words by LR504 P2C-85 (e): line 234 writes `Turn Plinth Left` and changes with this key; the key's name stays. Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.turn_plinth_right` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401); words LR504 P2C-85 (e)) // last cell: Action name, row 16 of 17 (`GAME-PLAN-settings.md` line 234). Words by LR504 P2C-85 (e): line 234 writes `Turn Plinth Right` and changes with this key; the key's name stays. Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.open_settings` (new row; room 572/26/2). status: PROPOSAL (LR460 (3) (LR401)) // last cell: Action name, row 17 of 17 (`GAME-PLAN-settings.md` line 234). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.tab_keyboard` (new row; room 442/26/1). status: PROPOSAL (LR403 (a)) // last cell: Tab of the keyboard list (LR403 (a) stays: LR511 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals LR512 P2C-88 (c). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.tab_controller` (new row; room 442/26/1). status: PROPOSAL (LR403 (a)) // last cell: Tab of the controller list (LR403 (a) stays: LR511 P2C-67 (e)). The room is the word's own inside the tab (the plate less its side rooms), the hardest a layout gives it. Capitals LR512 P2C-88 (c). Room: LR460 (6), LR512 P2C-61 (e).
- TX-083, `menu.remap.capture_pad` (new row; room 321/20/4). status: PROPOSAL (LR403 (a)) // last cell: The capture line of the controller list (LR403 (a) stays: LR511 P2C-67 (e)). Room: LR460 (6), LR512 P2C-61 (e).
- TX-084, a line of the rules: | SCREENS-menus Copy: Settings | `menu.settings.`, `menu.remap.`, `menu.glyph.` |
- TX-001, a line of the rules: No last word stands alone on the last line of a centred paragraph: the build brings the word before it down too (LR487 point 41). Two words joined by a no-break space (U+00A0) count as two words for the last line, so no word is brought down to them (LR512 P2C-114, LR512 P2C-117).
- TX-003, a line of the rules: At Text size 125% and 150% (settings) reading text scales: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text and the words on chips; the word on a button or a tab, in whatever case it is set, a header title, the title lettering and the HUD's numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR321). A screen answers in this order: a row or card grows in height, a pair of controls side by side stacks, a line wraps to a second line; never smaller type, an ellipsis, an overlap or a touch rectangle under 48 by 48 pt, as `SCREENS-menus.md` says (wrap or stack, not shrink). The compose tool runs every layout at 1.25 and 1.5 on all four shapes, and a miss is a layout fault.
- TX-033, `run.pause.tab_build`. last cell: Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1.
- TX-034, `run.pause.tab_stats`. last cell: Tab label, 15 pt (LR244; 12 pt until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 140/15/1.
- TX-060, `menu.store.tab_weapons`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2.
- TX-061, `menu.store.tab_armour`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2.
- TX-062, `menu.store.tab_dyes`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2.
- TX-063, `menu.store.tab_banners`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2.
- TX-064, `menu.store.tab_card_frames`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 6 characters, for a room of 1 line), the real measure passes it (1 line, the widest 110.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-065, `menu.store.tab_horse_cloth`. last cell: Tab label, 15 pt on up to two lines; the room is the 115 pt tab less 16 pt each side (LR244, LR310; 100/12/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 83/15/2. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 10 characters at 15 pt; it makes 2 lines of these words, the longest of 5 characters, for a room of 1 line), the real measure passes it (1 line, the widest 108.3 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-070, `menu.codex.tab_armoury`. last cell: Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 103.3 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 71/13/1.
- TX-071, `menu.codex.tab_bestiary`. last cell: Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 100.2 pt tab less 16 pt each side. The old length model of `game-plan/model/check_text.py` refuses this one row (it asks 72.3 pt of room for eight capitals at 13 pt), the real measure passes it (the word is 64.9 pt wide in Vollkorn Bold), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)). On the other shapes the label is 15 pt (LR244, LR310; 100/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 68/13/1.
- TX-072, `menu.codex.tab_achievements`. last cell: Tab label. On the upright phone the Codex's three tabs stand in one row at 13 pt, each its label plus the same padding of 17.7 pt; the room is its 141.6 pt tab less 16 pt each side. On the other shapes the label is 15 pt (LR244, LR310; 120/14/1 until Nov 30, 2026). Room: the word's own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, 109/13/1.
- TX-051, `menu.save.play_unsaved`. status: PROPOSAL (LR409; capitals LR512 P2C-88 (c)) // last cell: Second button on the view for a save this build cannot read. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 11 characters at 16 pt; it makes 3 lines of these words, the longest of 7 characters, for a room of 2 lines), the real measure passes it (2 lines, the widest 123.9 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-068, `menu.stable.equip`. status: PROPOSAL (LR441; room LR504 P2C-29) // last cell: Action of an owned mount that is not equipped: gold `main`. The plate is as wide as the word at `main` and the plate's ends ask (`equip_w`, about 148 on the upright phone; LR504 P2C-29). The room is the word's own: MEASURED by the text tools builder (dk.measure), `EQUIP` is 101.7 pt at 32, 102 in whole numbers. The old length model of `game-plan/model/check_text.py` refuses this row (by its count a line holds 4 characters at 32 pt, and the longest of these words has 5), the real measure passes it (1 line, the widest 101.7 pt in Vollkorn 700, letter spacing 0.02 em), and the fit is judged by `research/round7/compose/dk/tests/check_text_real.py` (LR512 P2C-94 (a)).
- TX-029, `run.chest.choice_closes_fusion`. last cell: Only if a recipe is actually closed; never merely because a parent evolved. No state shows this with the six fusions of the catalogue (each of the twelve parents is in one fusion only). Kept for a catalogue where a weapon is a parent of two (LR478).
- TX-005, `{gold}`, meaning: Gold in the wallet or in a run, with thousands commas. The wallet stops at `9,999,999`: gold banked past it is not added (LR502 P2C-106 (d); exact rules H10)
- TX-010, `{dps}`, meaning: Whole damage per second, displayed beside damage totals when its ledger supplies the value. Four digits: the bound and its reason stand on `run.result.damage_dps`, the one key that holds it (LR512 P2C-94 (f); `999,999` until Dec 1, 2026)
- TX-013, `{class_caps}`, meaning: A Bestiary class word in capitals, for the capitals lines `menu.codex.health`, `menu.codex.damage` and `menu.codex.speed` (LR327 and LR331; a new row of Nov 30, 2026). The class words of an entry are read from the enemy's data by one rule, not typed for each: HEALTH is its health class; DAMAGE is the class of its strongest strike; SPEED is its fastest gait between attacks. For the eight lords that gives `LORD`, `CRUSHING`, `WALK` (LR507 P2C-97 (h))
- TX-049, `menu.save.other_tab`. last cell: Read-only notice. On a view where the banner of rule BN stands, the banner is rule DR's one reason line for everything its condition dims, and the sentence is not drawn a second time (LR500 P2C-111 (b))
- TX-054, `menu.land.found_hint`. last cell: Dark found-weapon shape. A found weapon is told by this row with the seal's badge, then by `menu.land.found_named` once revealed, on every level that holds one (LR502 P2C-106 (b)): Levels 5 and 8 of land 1 and Level 3 of lands 2 to 7 (`GAME-PLAN-systems.md` lines 187 and 684). It stands over FEATURED EVENT where a level holds both rows (LR502 P2C-112 (f))
- TX-052, `menu.land.featured`. last cell: Event name from Systems section 9 shows under it. The row names what happens in play on that level; a found weapon is not an event and has its own row, `menu.land.found_hint` (LR502 P2C-106 (b))
- TX-053, `menu.land.boss_time`. last cell: Two digits of minutes: `03:30`, `07:00`, `10:00` (LR502 P2C-106 (a))
- TX-001, a line of the rules: A sentence names a button by its word with a capital first letter, never in the button's capitals: `Press Collect to take it.` stands under a button that reads `COLLECT` (LR494 P2C-101 (e); STATED there: [Google's style guide for interface text](https://developers.google.com/style/ui-elements) says the same, "When a label is all uppercase, use sentence case").
- TX-001, a line of the rules: The case of a word goes by its plate. A command plate's word is in capitals: every `hero`, `main`, `second`, `second2`, `dock`, `warn` and `danger` plate, on every screen and prompt. A tab's word is in capitals. The word on a `tool` plate or a `small` plate is as its key gives: mixed case on the tools and inside notices; the small `BUY` on the Loadout keeps its capitals. A chip is mixed case; a badge is as its key gives. The one exception: the six group plates of Settings stay in mixed case (`Sound`, `Display`, `Danger Marks`, `Controls`, `Gameplay`, `Save`) (LR512 P2C-88 (a) and (b); the `danger` plate: LR512 P2C-94 (e)).
- TX-002, a line of the rules: The gate for fit is the real measure, `research/round7/compose/dk/tests/check_text_real.py`, which lays each string in the real typefaces. This model is an estimate: where it refuses a string that the real measure passes, `check_text.py` prints the refusal as a note, not an error, and the row's last cell says so with the real widths (LR512 P2C-94 (a)).

## (c) Stale words inside the two screens files

MEASURED by me (`find_stale.py` over v0's two files). A hit is the old words of a key this list changes or deletes, standing in code marks; or a deleted key's name; or a clock with one digit of minutes (P2C-106 (a), P2C-111 (d)); or `Total gold` without code marks. The script does not judge a hit. Read with these in mind:

- `Cancel` in code marks is right where it is the pick step's tool word (`run.card.tool_cancel`, which reads `Cancel`) and stale where it is a command plate.
- A clock hit may be a moment of a run in a schedule or a source, not a drawn clock (`SCREENS-run.md` lines 12, 64, 859, 1315; `SCREENS-menus.md` lines 477, 706 are of that kind by my reading). A time of day is not counted.
- The section's writer is by the table of `research/round7/lead/integrate3/ENDGAME.md`. Where a part is not one screen's, the writer is UNKNOWN to me.

By hand, beside the script's list:

- `SCREENS-run.md` line 90 (rule DR) and `SCREENS-menus.md` line 491 (rule BN): P2C-111 (b) amends both ("On a view where the banner of rule BN stands, the banner is rule DR's one reason line for everything its condition dims, and the sentence is not drawn a second time"). Neither line says so in v0. The text file says it on `menu.save.other_tab` (TX-049). Who writes it into the two rules is the lead's call. Writer: UNKNOWN (Shared kit; Brief for the painter).
- `SCREENS-menus.md` line 530: `Export code` as the gold button of the view for a save that cannot be read is now `menu.save.export_code`, `EXPORT CODE` (P2C-88 (d)); `Export code` stays right for the notice's small button (`menu.save.export_btn`). The script lists the line for `Play without saving` only. Writer: `saves_layout_writer` by the screen; the line stands in Brief for the painter.
- `SCREENS-run.md` line 796: `{achievement}: {done} of {count}` is the old form of `menu.store.achievement_task`. Writer: `results_layout_writer`.

The script's list:

162 hits in 112 lines (a line counts once for each stale word on it).

`game-plan/SCREENS-run.md`, Redraw list, device sizes, Shared kit. Writer: UNKNOWN (not a screen section)

- clock `0:15`, `0:30`, now two digits of minutes (`{clock}`): line 12
- `Collect`, now `COLLECT` (`run.chest.collect`): line 21
- `Not now`, now `NOT NOW` (`run.chest.not_now`): lines 21, 82
- `Continue`, now `CONTINUE` (`run.evolve.continue`): line 23
- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): lines 24, 26, 84
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): lines 24, 26, 84
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): lines 26, 84
- `Rise again`, now `RISE AGAIN` (`run.revive.rise`): line 27
- `Fall`, now `FALL` (`run.revive.fall`): line 27
- `Total gold`, now gone (`run.result.total`): lines 28, 30
- clock `9:19`, now two digits of minutes (`{clock}`): line 58
- clock `0:00`, `0:30`, now two digits of minutes (`{clock}`): line 64

`game-plan/SCREENS-run.md`, Screen 4. Writer: `level_up_layout_writer`

- `Banish`, now `BANISH` (`run.card.banish_confirm`): line 402
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): line 403

`game-plan/SCREENS-run.md`, Screens 5 to 8. Writer: `chest_layout_writer`

- `Collect`, now `COLLECT` (`run.chest.collect`): lines 442, 452, 454, 456, 457, 464, 469
- `Not now`, now `NOT NOW` (`run.chest.not_now`): line 455

`game-plan/SCREENS-run.md`, Screens 9 to 11. Writer: `evolve_layout_writer`

- `Continue`, now `CONTINUE` (`run.evolve.continue`): lines 603, 615, 646, 657, 687

`game-plan/SCREENS-run.md`, Screen 12. Writer: `pause_layout_writer`

- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): lines 730, 732, 745, 749
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): lines 730, 732, 745, 749
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): line 732

`game-plan/SCREENS-run.md`, Screens 13 and 14. Writer: `results_layout_writer`

- clock `9:12`, now two digits of minutes (`{clock}`): lines 766, 780
- Total gold (no code marks), now gone (`run.result.total`): lines 782, 830
- `Total gold`, now gone (`run.result.total`): lines 792, 838, 847
- `{achievement}: {done} of {count}`, now `{goal} • {done} of {count}` (`menu.store.achievement_task`): line 796
- clock `6:40`, now two digits of minutes (`{clock}`): lines 817, 829

`game-plan/SCREENS-run.md`, Screens 15 and 16. Writer: `lessons_layout_writer`

- clock `0:15`, `0:30`, `2:06`, now two digits of minutes (`{clock}`): line 859

`game-plan/SCREENS-run.md`, Screen 20. Writer: `level_up_layout_writer`

- `Banish`, now `BANISH` (`run.card.banish_confirm`): lines 997, 998, 1004, 1005, 1010, 1019
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): lines 1004, 1005, 1010, 1011, 1019

`game-plan/SCREENS-run.md`, Screen 21. Writer: `evolve_layout_writer`

- `Collect`, now `COLLECT` (`run.chest.collect`): line 1026
- `Not now`, now `NOT NOW` (`run.chest.not_now`): lines 1026, 1033, 1037, 1039, 1040, 1044, 1045, 1046, 1047

`game-plan/SCREENS-run.md`, Screen 22. Writer: `pause_layout_writer`

- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): lines 1055, 1056, 1060, 1061, 1065, 1066, 1072
- `Restart`, now `RESTART` (`run.pause.restart_btn`): lines 1056, 1061, 1065
- clock `0:00`, now two digits of minutes (`{clock}`): line 1056
- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): lines 1060, 1065, 1072
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): lines 1060, 1065, 1072

`game-plan/SCREENS-run.md`, Screen 23. Writer: `results_layout_writer`

- `Rise again`, now `RISE AGAIN` (`run.revive.rise`): lines 1084, 1090, 1094, 1096, 1102, 1104
- `Fall`, now `FALL` (`run.revive.fall`): lines 1090, 1094, 1096, 1102, 1104

`game-plan/SCREENS-run.md`, Summary table and Device-shape coverage. Writer: UNKNOWN (not a screen section)

- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): lines 1200, 1225
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): lines 1200, 1225
- `Total gold`, now gone (`run.result.total`): lines 1201, 1202
- clock `9:12`, now two digits of minutes (`{clock}`): line 1201
- `Collect`, now `COLLECT` (`run.chest.collect`): line 1220
- `Not now`, now `NOT NOW` (`run.chest.not_now`): line 1221
- `Continue`, now `CONTINUE` (`run.evolve.continue`): line 1222

`game-plan/SCREENS-run.md`, Painter redraw briefs. Writer: UNKNOWN (not a screen section)

- `Banish`, now `BANISH` (`run.card.banish_confirm`): line 1269
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): lines 1269, 1299
- `Collect`, now `COLLECT` (`run.chest.collect`): lines 1283, 1285
- `Not now`, now `NOT NOW` (`run.chest.not_now`): line 1284
- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): line 1299
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): line 1299
- `Restart`, now `RESTART` (`run.pause.restart_btn`): line 1299
- Total gold (no code marks), now gone (`run.result.total`): lines 1305, 1306
- clock `2:06`, now two digits of minutes (`{clock}`): line 1315
- `Rise again`, now `RISE AGAIN` (`run.revive.rise`): line 1319
- `Fall`, now `FALL` (`run.revive.fall`): line 1319

`game-plan/SCREENS-run.md`, Decision records. Writer: UNKNOWN (not a screen section)

- `Banish`, now `BANISH` (`run.card.banish_confirm`): line 1410
- `Not now`, now `NOT NOW` (`run.chest.not_now`): line 1411
- `Collect`, now `COLLECT` (`run.chest.collect`): line 1412
- `Cancel`, now `CANCEL` (`run.card.cancel`, `run.pause.leave_cancel`): line 1414
- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): line 1414
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): line 1414

`game-plan/SCREENS-menus.md`, Main menu. Writer: `title_layout_writer`

- clock `6:40`, now two digits of minutes (`{clock}`): lines 80, 95, 108, 123
- clock `8:21`, now two digits of minutes (`{clock}`): lines 81, 96, 109, 124

`game-plan/SCREENS-menus.md`, World map, UI12-2 and the found-weapon proofs (the Level Panel). Writer: `land_view_layout_writer`

- clock `3:30`, `7:00`, now two digits of minutes (`{clock}`): line 179
- clock `8:21`, now two digits of minutes (`{clock}`): lines 180, 183

`game-plan/SCREENS-menus.md`, Brief for the painter. Writer: UNKNOWN (not a screen section)

- `Export save code`, now `EXPORT SAVE CODE` (`menu.settings.export`): lines 476, 523
- `Import save code`, now `IMPORT SAVE CODE` (`menu.settings.import`): lines 476, 523
- `Delete save`, now `DELETE SAVE` (`menu.settings.delete`): lines 476, 523
- `Credits`, now `CREDITS` (`menu.settings.credits`): lines 476, 523
- `View victory`, now `VIEW VICTORY` (`menu.main.view_victory`): lines 477, 519, 554
- clock `5:00`, now two digits of minutes (`{clock}`): line 477
- clock `3:30`, `5:00`, `7:00`, now two digits of minutes (`{clock}`): line 480
- `Remap keys`, now `REMAP KEYS` (`menu.settings.key_bindings.label`): line 522
- `Play without saving`, now `PLAY WITHOUT SAVING` (`menu.save.play_unsaved`): line 530
- `Save and leave`, now `SAVE AND LEAVE` (`run.pause.leave_save_btn`): line 556
- `End the run`, now `END THE RUN` (`run.pause.leave_end_btn`): line 556

`game-plan/SCREENS-menus.md`, Decision records. Writer: UNKNOWN (not a screen section)

- clock `5:00`, now two digits of minutes (`{clock}`): line 706

## (d) Every UNKNOWN an edit leans on

1. The row of P2-54 and P2-60. UNKNOWN to me: `P2C-MAP.tsv` lists no point of G2R-13 Part 2. The `ruling` fields say LR512 as my reading; the cells cite `G2R-13 Part 2 P2-54` and `P2-60` with no row. If Part 2's points have a row of their own (LR489 holds Part 2's shared answers), the fields want it.
2. The attack names' table. TX-012 gives `{attack}` the value `Judgement Halberd-Cross`, and the row of `menu.codex.attack_name` (TX-073) says an attack's shown name is "as the `ENEMIES-*.md` files write it". P2C-43 (d) has the name live in `GAME-PLAN-catalogue.md` under the attack's ID. Whether the catalogue holds that table when the plan closes is UNKNOWN to me; until it does, the name's one home is the `ENEMIES-*.md` files.
3. The link of TX-001. I did not open the page. The quote and the address are the ruling's (P2C-101 (e), "read by me" there, the lead).
4. `menu.stable.equip` (TX-068): the number "about 148 on the upright phone" for the plate is STATED by P2C-29 as I carried it; I did not measure the plate. The word's width, 101.7 pt at 32, is MEASURED by me (`dk.measure`).
5. The citations. I turned each ruling's name in my new words into its row by the map and by `research/round7/lead/RULINGS-6.md` (M19 is LR396, M23 is LR400, M26 is LR403: STATED there, lines 134, 138, 141). If the map is wrong in a line, the citation is wrong with it.
6. `menu.land.found_hint` (TX-054) cites `GAME-PLAN-systems.md` lines 187 and 684 of v0 (read by me). The ruling cites line 666, which is main's number. If stage 2 moves those lines, the numbers go stale.
7. `run.result.damage_dps` (TX-042) cites `BALANCE.md` lines 162 and 705 to 722 of v0 (read by me: the ceiling 3,960 and the 103). The ruling P2C-94 (f) labels line 162 STATED; the line itself says MEASURED from the model's arithmetic. The cell says STATED.

## (e) The edits from TX-111 on

State after the lead's mail of 7:18 AM MT, written 7:33 AM MT, Wed Dec 2, 2026 (clock read). It governs where the older text below differs. The list holds 182 edits over 9 files, ids TX-001 to TX-182, against v0: TX-178 to TX-182 are new, and TX-001 to TX-177 are as they were, letter for letter (MEASURED by me, 7:25 AM MT: the list made again by `make_later.py` from the list of 110 and compared with the list of 177). `edits.json` is 6bbd798142ed2a4d101fc67a70d9da88. The text file with the edits in it has 1,210 lines, md5 256d7a5409a707a2dfd2489c883fea21; `game-plan/GAME-PLAN-settings.md` with them has 373 lines, md5 17ed2c18f72b91cd52fe1802bd1ba177. The rulings are PROPOSALS of Project Planner and go into P2C-194.

- TX-178, three keys after `run.card.tool_dim_used` (LR493 P2C-194 (i); the lead's mail of 7:18 AM MT, point 5): `run.card.tool_dim_hold` (`No item to hold`), `run.card.tool_dim_banish` (`No item to banish`), `run.card.tool_dim_skip` (`No item to skip`), each with the room of the two rows over them, 340/11/2, and the lead's words on when it shows in the last cell. Each fits its room at the three Text sizes (MEASURED by me, step 8 of the proof: no key misses on the copy that does not on v0). Not mine to edit: in `game-plan/SCREENS-run.md` line 90 of v0 names `run.card.tool_dim_reroll` and `run.card.tool_dim_used` as the tools' reasons and line 1009 names `run.card.tool_dim_reroll`; neither names the three.
- TX-179 and TX-180, `game-plan/GAME-PLAN-settings.md`, Controller glyph labels (LR508 P2C-194 (x); LR509 P2C-194 (y); the lead's mail of 7:18 AM MT, point 6): the Nintendo cell of Confirm reads `A` (east face) and the Nintendo cell of Back reads `B` (south face). The ruling field with both rows is a PROPOSAL of mine: the mail names (x) and (y) and the file is the Settings'.
- TX-181, the same file, the first sentence of the note on the Nintendo layout, in the lead's words, with the row named in the file's way, `(LR508)`; the second sentence stays.
- TX-182, a PROPOSAL of mine, not asked: the text file's line of button glyph words (line 668 of v0) names the Nintendo buttons `A`, `B`, `Y`, `X` in place of `B`, `A`, `Y`, `X`, so that the list stands in the order of the table's rows as the Xbox and the PlayStation names do. The nine names are the same. Drop it and the four others stand; the text file's md5 changes then.
- Proof (MEASURED by me, `prove_close.sh`, 7:25:56 to 7:27:31 AM MT, Wed Dec 2, 2026; `PROOF.txt` is that run, whole, and takes the place of the run of 6:02 AM MT). `check_edits.py` on v0 exit 0, `OK: 182 edits over 9 files (check only)`; applied on a copy exit 0; the copy's text file differs from the lead's copy for the assembler in the three new rows and the line of glyph words; 61 rows hold U+00A0 in their words, 80 in the file, no U+2060; `check_text.py` exit 0, 864 keys (792 with text, 72 rank card), 58 placeholders, 22 notes; the gate exit 0, `ERRORS: none`, verdict differs in 22; `test_strings` PASS; `dk.measure --fit-all` 864 keys, misses `0 | 5 | 14` and `one line more: 0 | 19 | 73`, as on v0; the lint of round 3's layouts exit 0 on each set, no MISS line; 196 pending entries, all landed; the 84 keys new by a ruling are all in the copy; no retired key has a row left. `game-plan/model/check_catalogue.py` on the copy exit 0 (MEASURED by me, 7:32 AM MT).
- `make_later.py` gained `later8()`, the five edits.

State after round 4's pair went live, written 6:04 AM MT, Wed Dec 2, 2026 (clock read). It governs where the older text below differs. The list holds 177 edits over 9 files, ids TX-001 to TX-177, against v0: TX-175 to TX-177 are new, and TX-001 to TX-174 are as they were, letter for letter (MEASURED by me, 6:02 AM MT: the list made again by `make_later.py` from the list of 110 and compared with the list of 174). `edits.json` is 36e6f37def12297134053d325df89aae. The text file with the edits in it has 1,207 lines, md5 c26423f70b6d7f8bbf63dae9677df246. The lead's copy for the assembler, `research/round7/lead/integrate3/text/GAME-PLAN-text.md` (ae98e1afdb040b83d230d9617e840899), holds TX-001 to TX-174 and differs from it in the three rows, no more (MEASURED by me, step 3 of the proof). Live in `research/round7/compose/` (STATED by the lead's mail of 5:53 AM MT; MEASURED by me, 6:02 AM MT, the first line of `PROOF.txt`): `dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8, `rules.json` f63baa0174641fa36d22ab18be06c710.

- TX-175, `run.ctrl.lost_body` (LR512 P2C-194 (e); the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4; named for this list in the lead's mail of 3:49 AM MT, point 5): a no-break space (U+00A0) between `carry` and `on`. The row had an empty last cell; it now says where the mark stands and ends `copy this row, do not retype it`, in the form of the 57 rows of the hold. My words in it: `so the verb and its word stay on one line`.
- TX-176, `run.chest.gold` (LR512 P2C-24, LR512 P2C-194 (e); the lead's mail of 12:51 AM MT, Dec 2, 2026): the row's last cell gains `Longest:` with the blank `{amount}` and the value `9,999`, then the reason, in the form of every `Longest:` of the file. The reason is the lead's, letter for letter as the live `dk/strings.py` holds it, with the label it carries there (MEASURED by Project Planner in `BALANCE.md`). `dk/strings.py` names P2C-194 beside P2C-24 for this bound; the row names it by its letter, and the mail stands inside the reason.
- TX-177, `run.teach.first_chest` (LR512 P2C-194 (e); the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6; named for this list in the lead's mail of 3:49 AM MT, point 5): the mark `Each sentence starts a line` in the last cell. `dk/strings.py` reads those five words from the row (`SENTENCE_LINES_MARK`); it also names the key itself, so the code did not wait on this edit. My words after the mark, a PROPOSAL of mine in wording: `where its two sentences do not each hold one line, each starts on a new line and breaks inside by the line rule, if the box holds the lines; this key alone, by these words`, and `keep the first five words as they are`.
- For the lead, the citations. The three new edits cite `LR512 P2C-194 (e)`, the words' letter, and beside it the lead's mail by its time. The letter is STATED in `research/round7/lead/drafts/P2C-194-LETTERS.md` (`fixed by Project Planner`; read by me 6:02 AM MT); P2C-194 itself is not laid and has no line in `research/round7/lead/integrate3/P2C-MAP.tsv` (read by me 5:55 AM MT), so the row LR512 is the letters file's and not the map's. PROPOSAL of mine: letter (e) for all three, the chest's bound too, since (e) names the element key `longest_key`. As on the hold: which row a citation of P2C-193 (ag) takes is the lead's to say, and the 49 edits and the eight rows of the hold still cite mails; I have changed no earlier edit.
- Proof (MEASURED by me, `prove_close.sh`, 6:02 to 6:03 AM MT, Wed Dec 2, 2026, on the live code named above; `PROOF.txt` is that run, whole, and takes the place of the run of 2:23 to 2:26 AM MT). The ugly part first: `dk.measure --fit-all` says `one line more: 0 | 19 | 73`, on the copy and on v0; the run of 2:26 AM MT said 74 and the run of 8:40 PM MT 75. UNKNOWN which keys; I did not look. The misses are as they were, `0 | 5 | 14` on the copy and on v0, and no key misses on the copy that does not on v0. The rest: `check_edits.py` on v0 exit 0, 177 edits over 9 files; applied on a copy exit 0; 61 rows hold U+00A0 in their words, 80 in the file, no U+2060; `check_text.py` exit 0, 861 keys (789 with text, 72 rank card), 58 placeholders, 22 notes; the gate exit 0, `ERRORS: none`, verdict differs in 22; `test_strings` PASS; the lint of round 3's layouts with the longest values exit 0 on each set, 1,272, 1,282 and 1,287 layouts linted, none with a miss, no MISS line; 196 pending entries, all landed (the two that were not: the words of `run.ctrl.lost_body` and the longest of `run.chest.gold`); the 84 keys new by a ruling are all in the copy with the ruled words and room; no retired key has a row left. `game-plan/model/check_catalogue.py` on the copy exit 0 (MEASURED by me, 6:04 AM MT).
- `prove_close.sh` changed at 5:57 AM MT: step 3 names the rows in which the copy's text file differs from the lead's copy and prints both md5s (it was a `cmp`). `make_later.py` gained `later7()`, the three edits.
- Round 4's known items of the words that no row of the text file cures (a line that ends after a hyphen, `Take` alone, `on a` at a line's end) are not edits: they stand in `research/round7/reports/text_tools_builder/KNOWN-WORDS.md`, counted on round 4's layouts (written 6:40 AM MT, this line 6:42 AM MT; MEASURED by the text tools builder by count without render: 33 texts end a line after a hyphen, 5 hold `Take` alone, 6 end a line on `on a`; the lines for the shared list of known items stand under its last head).

State at the hold, written 11:54 PM MT, Tue Dec 1, 2026 (clock read). It governs where the older text below differs. The list holds 174 edits over 9 files, ids TX-001 to TX-174, against v0: TX-126 to TX-174 are new since the next paragraph, and eight rows are changed inside earlier edits (the bullets on the hold, below). They follow the lead's mails of 9:12 PM, 9:31 PM, 9:43 PM, 10:02 PM and 10:22 PM MT, laid since as P2C-193 (af) and (ag) (read by me in `research/round7/lead/integrate3/rulings_out/P2C-193.md`, about 11:48 PM MT). The text file with the edits in it has 1,207 lines, md5 ae98e1afdb040b83d230d9617e840899; the lead's copy for the assembler, `research/round7/lead/integrate3/text/GAME-PLAN-text.md`, is the same file (cmp, in the proof). Live in `research/round7/compose/` since 11:40 PM MT: `dk/measure.py` 64503392d612485a23d2bbcc0597b5da, `dk/strings.py` dbf82da97d761dd492c014a149199c05, `dk/tests/test_sentence_break.py`, `dk/tests/test_strings.py` and the new `dk/tests/test_joiner.py`.

Proof (MEASURED by me, `prove_close.sh`, 2:23 to 2:26 AM MT, Wed Dec 2, 2026, on the live code, the frozen pair named above, with the live `rules.json` 3fed288a6eed7a50ae65ff1f9d2670dd, its three switches on; `PROOF.txt` is that run, whole, and takes the place of the run of 11:48 to 11:52 PM MT, Dec 1; this paragraph and its first two bullets written 2:27 AM MT, clock read). The ugly part first:

- `dk.measure --fit-all` says 691 keys grow and `one line more: 0 | 19 | 74`; the run of 8:40 PM MT said 692 and `0 | 19 | 75`. v0 moves by the same one (692 against 693). UNKNOWN why; I did not look. The misses are as they were: `0 | 5 | 14` on the copy and on v0, and no key misses on the copy that does not on v0.
- Step 9 is now the lint of round 3's layouts, `research/round7/lead/farm/r3/layouts/t100`, `t125` and `t150`, on the copy with the longest values, each layout at the Text size it carries: exit 0 on each set; 1,272, 1,282 and 1,287 layouts linted (3,841 in all), none with a miss, no MISS line, no file that could not be read. The run of 11:52 PM MT on the live folder had ended with exit 1: 37 files of `layouts/store/` could not be read while the module was being made again (not by me). `prove_close.sh` changed at 2:23 AM MT, Dec 2: step 9 reads round 3's sets through a root of links to the live code.
- The rest: `check_edits.py` on v0 exit 0, 174 edits over 9 files; applied on a copy exit 0; 60 rows hold U+00A0 in their words, 79 in the file, no U+2060; `check_text.py` exit 0, `ERRORS: none`, 861 keys (789 with text, 72 rank card), 58 placeholders, 22 notes; the gate exit 0, `ERRORS: none`, verdict differs in 22; `test_strings` PASS; 194 pending entries, all landed; the 84 keys new by a ruling are all in the copy with the ruled words and room; no retired key has a row left. `game-plan/model/check_catalogue.py` on the copy exit 0 (MEASURED by me, 11:53 PM MT).
- `prove_close.sh` changed at 11:48 PM MT: step 3 compared the copy's text file with a scratch file that was gone (the run of 8:40 PM MT shows the error); it now compares it with the lead's copy for the assembler and prints the md5. A first line names the md5s of the code the run reads.

The bullets on the hold:

- The game's name (P2C-193 (ag); the lead's mail of 9:12 PM MT). TX-126 `menu.app.name`, TX-127 `menu.save.import_newer`, and inside TX-049 the row `menu.save.other_tab`: a no-break space (U+00A0) between `Dusk` and `Knight`. TX-126's last cell also says the system draws the label and it never takes the game's Text size (the lead's mail of 9:31 PM MT). Each row's last cell says the mark is there and ends `copy this row, do not retype it`.
- A figure and what it counts (P2C-193 (ag); the lead's mails of 9:43 PM, 10:02 PM and 10:22 PM MT). 54 rows carry no-break spaces: between a figure and its unit, between `Level`, `Rank`, `rank`, `Phase`, `Stage`, `LEVEL` and the figure, and through a progress (figure, `of`, figure). 47 are new edits, TX-128 to TX-174. 7 are rows inside earlier edits: `run.hud.level` (TX-014), `run.revive.subline` (TX-039), `run.result.damage_dps` (TX-042), `menu.upgrades.rank` (TX-059), `menu.codex.phases` (TX-073), `menu.settings.choice.delay_s` (TX-083) and `run.pause.item_rank` (TX-118). Each row's last cell says where the mark stands and why. One string that holds a group keeps its plain blank, `menu.achievements.progress` (P2C-193 (ag): a row's count wider than its box as one group is a real miss). The list of the 54 with their groups is the block `NO-BREAK-SPACES` of `research/round7/compose/dk/strings.py`; the counts are part 0.1 of `research/round7/reports/text_tools_builder/NO-BREAK.md`.
- The word joiner (P2C-193 (ag)). No row changes: `strings.fill` puts U+2060 after a dash that a no-break space follows, and the dash comes in by a fill. The proof is part 0.3 of `NO-BREAK.md`.
- Where a text breaks (P2C-193 (af)). No row changes: the sentence-end break for every text, the one line more for a text with the `break` key `sentence`, and the even break with the capital line are `research/round7/compose/dk/measure.py` and three switches in `rules.json`. The counts, with the texts that turn, are parts 0.2 and 0.4 of `NO-BREAK.md`; they were MEASURED by me in scratch on a copy of the layouts of 9:53 PM MT, before the code was live.
- Owed, for round 4 (P2C-193 (bj)): no line ends on `or`, `and`, `the`, `a`, `of`, `to`, `at` where a way without it holds; and `broken(..., even=None)`, the caller passing the run's own value. Both are in part 0.4 of `NO-BREAK.md`.
- For the lead, the citations. The 49 new edits and the eight rows cite the lead's mails by their time, in the edit's `ruling` and in the row's last cell; P2C-193 was laid at 11:44 PM MT, after the text file was frozen. By the lead's rule a citation names the row that carries the letter; P2C-193 (ag) names three rows, LR512, LR507 and LR509, and which one a citation takes is the lead's to say (LR512 is the words' row). I have not changed the frozen file. PROPOSAL of mine: the 57 last cells and the 49 `ruling` fields take the citation in the next list of edits, after round 3.
- TX-114 changed in one line: the catalogue's table says when its script measured it, and the list was made again at 10:26 PM MT (it said 8:37 PM MT). The 87 rows are the same (MEASURED by me, a diff of the two copies, 11:48 PM MT).

The state of 8:41 PM MT, 125 edits, as written then. Added by the lead's mails of 1:20 PM, 3:07 PM, 3:39 PM, 4:33 PM, 5:01 PM, 5:16 PM, 5:48 PM, 5:58 PM, 6:02 PM, 6:28 PM, 7:33 PM, 7:42 PM, 7:55 PM, 8:21 PM and 8:36 PM MT, the HUD writer's of 3:42 PM MT, the Settings writer's of 5:10 PM MT, the Packs writer's of 5:23 PM and 6:55 PM MT and the Title writer's of 5:37 PM and 6:05 PM MT (`make_later.py`); this part written 8:41 PM MT, Tue Dec 1, 2026. TX-001 to TX-110 stand as they were, but for one sentence of TX-012 and the Room cells of TX-014 to TX-018 (below). Proof run after the last change (MEASURED by me, 8:38 to 8:40 PM MT, `prove_close.sh`): `check_edits.py` on v0, 125 edits over 9 files, exit 0; applied on a copy, exit 0; `check_text.py` exit 0, `ERRORS: none`, 861 keys (789 with text, 72 rank card), 58 placeholders; the gate exit 0, `ERRORS: none`; `test_strings` PASS; no key misses on the copy that does not on v0; the 84 keys new by a ruling are all in the copy with the ruled words and room; no retired key has a row left. The copy's `game-plan/GAME-PLAN-text.md` has 1,207 lines, md5 3b6058502878a3eb47f5268347bb4f9b (eb6443fe5b8a98f92f541fcbc9e09175 from 8:23 PM MT until the rows' last cells named C4 anew at 8:37 PM MT; 41eddcdd678bafb1ea4bfd2778857edc until the full stops of 8:23 PM MT; 9678840899d1af1cd7499d756dbb04ff until the rooms of 7:44 PM MT; b2135b4ff01dc139a7f9bf4e9f26b272 from then until the room's line of `menu.packs.restore_failed` of 8:13 PM MT). The lint on the copy: 1,375 layouts, none with a miss and no MISS line. The counts I gave before 6:48 PM MT, 1,166 and 1,182, were too low: the proof counted only the files whose line ends in `misses`, and left out those that also had lines to look at; their MISS lines were counted, and there were none. The count is mended in `prove_close.sh` (6:48 PM MT). (At 5:44 PM MT one missed, at 5:44 PM MT one missed, `layouts/defeat/defeat_weapon_revealed_sideways_phone.json`, as on v0; its layout has changed since, not by me.) The eight `_example_store` layouts and the two `_example_parts` layouts no longer miss, written new by the layout library builder with its twenty-first stamp (its mail of 5:37 PM MT). `game-plan/model/check_catalogue.py` on the copy exit 0, its report the same with and without TX-114 (MEASURED by me, about 1:28 PM MT; the catalogue's edit has not changed since). `PROOF.txt` was the run of 8:38 to 8:40 PM MT then; it is now the run the first paragraph names.

- The HUD's rooms (P2C-143 (e)): the Room cells of `run.hud.level` (TX-014), `run.hud.health` (TX-015), `run.hud.gold` (TX-016), `run.hud.kills` (TX-017) and `run.hud.levelups_waiting` (TX-018) are changed in place, and TX-117 is new, `run.hud.clock` (v0 line 99). The row carries the tightest of the four shapes' rooms by width over size, since a string must fit on all four (the lead, 4:33 PM MT, a PROPOSAL of Project Planner). MEASURED by me, 4:35 PM MT, from the four layouts `research/round7/compose/layouts/hud/hud_longest_values_<shape>.json`, the same numbers as the HUD writer's mail of 3:42 PM MT; width over size on the upright phone, the sideways phone, the iPad and the computer:
  - `run.hud.level`: 3.8214, 3.8214, 3.8000, 3.8000. The iPad and the computer are as tight; the row takes the iPad's, 76/20/1 (PROPOSAL of mine: the one in pt). `Level 99` is 75.9 pt of the 76.
  - `run.hud.health`: 4.1071, 6.5000, 6.4091, 6.4118. The upright phone's, 57.5/14/1.
  - `run.hud.clock`: 2.5000, 2.6667, 2.6625, 2.6636. The upright phone's, 52.5/21/1.
  - `run.hud.gold` and `run.hud.kills`: 3.0714, 3.0714, 3.0455, 3.0441. The computer's, 103.5/34/1, in px; the cell says so. `99,999` is 103.3 px of the 103.5.
  - `run.hud.levelups_waiting`: 2.4167, 2.4167, 3.1250, 2.7692. The upright phone's, 29/12/1; the sideways phone's is the same.
  Each row's last cell names the shape, the layout and the room before. The boxes are laid to their words, so the three rows that leave the upright phone do so by less than one part in a hundred.
- The gate and the HUD's rooms. With the six rooms in the rows the gate, `research/round7/compose/dk/tests/check_text_real.py`, gave 3 errors at 4:19 PM MT (MEASURED by me): `run.hud.level`, `run.hud.health` and `run.hud.gold`. Its first check filled each blank with section 2's longest value (`199`, `9,999`, `9,999,999`), and the HUD's boxes are laid for the rows' own `Longest:` values (`99`, `200`, `99,999`; LR512 P2C-24, LR492 P2C-23 (a)). PROPOSAL of mine, done: the gate's first check now fills a row's own `Longest:` where its last cell carries one, as its second check and the lint did already. After it (MEASURED by me, 4:30 PM MT): the gate on the copy exit 0, `ERRORS: none`; on v0 exit 0, `ERRORS: none`. The old length model of `check_text.py` still notes rows of the six (notes, not errors). MEASURED by me in the layout's own styles at 14 pt: `Level 99` 53.1 of 53.5 pt, `200 / 200` 57.2 of 57.5 pt, `99,999` 42.5 of 43 pt; with section 2's values `Level 199` 60.8, `9,999 / 9,999` 80.7 and `9,999,999` 62.0 pt would not fit: past the laid digits the numeral steps down (the rows say so).
- `run.hud.ready` (TX-111): the room 40/11/1 is left; the key is not drawn.

- TX-111, `run.hud.ready` (P2C-143 (e), sheet item 29). My words: `Said of a rank 5 weapon whose relic is carried. It is read out for a screen reader and not drawn: on every shape the slot shows the shape cue instead, gold double frame and corner star`. The rule is G2R-13 Part 2 P2-30, STATED in the HUD's row LR492. The room 40/11/1 is left.
- TX-112, `run.card.badge_held` (P2C-156 (b)). My words, from the ruling: `On a held card Held stands in the place of New, always; the rank line still reads New, and a card never wears more than three tags`.
- TX-113, the list of what a card's text is, v0 line 680 (P2C-143 (g), sheet item 32). Two sentences. The first, `A final form has no rank card and is never offered on a hand: it is not an ordinary card or a rank target`, was a PROPOSAL of mine and is accepted as written (P2C-167 (a)). STATED `GAME-PLAN-exact-rules.md` A1, A3 and A5 (v0 lines 9, 13, 17). So no rank rows are owed for a fused weapon. The second follows P2C-179 (e), which changes P2C-166 (c): `On the Pause the Build row of a final form shows its name, then run.pause.item_evolved or run.pause.item_fused where run.pause.item_rank stands on a ranked row, no pips and no third line`. That the line gains a sentence on the Build row, and that a key is named in place of the ruling's `Rank N`, are confirmed by the lead (3:39 PM MT, a PROPOSAL of Project Planner).
- TX-114, `GAME-PLAN-catalogue.md`, the head `### Attacks` and 87 rows (P2C-143 (q), sheet item 88). Attack names are shown: STATED `SCREENS-menus.md` line 236 of v0. The table is made by `research/round7/compose/dk/tests/attack_names.py` from the plan with TX-001 to TX-110 in it, so the name reads `Judgement Halberd-Cross`. It stands after the marked section, so the catalogue's checker does not write over it. PROPOSAL of mine: the last column names the file, not the line.
- TX-115, a new key, `run.teach.ride_point` = `Point to ride` (P2C-167 (b), P2C-131 (e)), after `run.teach.ride`. The room cell is `331/55/1`, the computer's box in px and not the upright phone's, since only the computer draws the key: a PROPOSAL of mine, as for `menu.loadout.mount_line`. The 331 px and the 55 px are MEASURED by the Lessons writer (STATED in the ruling). MEASURED by me (`dk.measure`, the layout's style `heading` at 55): the words are 328.4 px wide, one line; at Text size 125% and 150% they are 410.5 and 492.6 px, so in a box that stays 331 px wide they take two lines. The lead's answer (3:39 PM MT, a PROPOSAL of Project Planner): the room 331/55/1 stands, the layout's box at 100% as for every key; what happens at 125% and 150% is the layout's. The old length model of `check_text.py` notes the row (a note, not an error).
- TX-116, `run.card.partner_none` is struck (P2C-179 (f)): the row of v0 line 140 leaves. Nothing draws it: no hand offers a final form (P2C-165 (a)) and the Pause's Build row of a final form has no third line (P2C-179 (e)). In `research/round7/compose/dk/strings.py` the key is retired since 5:39 PM MT and raises (P2C-179 (f)): the Pause writer's module is off it (its mail of 4:40 PM MT) and the library builder's `screens/_example_parts.py` is too (its mail of 5:37 PM MT). Four frozen proof layouts of the compose tool builder still ask for it, `research/round7/compose/proof/kg6_layouts/_example_parts/choice_<shape>.json` (told at 5:41 PM MT); `research/round7/compose/list/SCREENS-run.md` line 227 still lists a state of the hand that names it.
- TX-118, two new keys after `run.pause.item_rank` (P2C-179 (f)): `run.pause.item_evolved` = `Evolved` and `run.pause.item_fused` = `Fused`, room 80/11/1 as `run.pause.item_rank`. The words follow the plan's own terms: `menu.codex.section_evolved` reads `Evolved Forms` (v0 line 545) and `run.chest.choice_closes_fusion` says `fused` (v0 line 210). MEASURED by me (`dk.measure`, `small` at 11): 41.1 pt and 30.2 pt, one line in 80 pt.
- TX-119, the record of the struck key (P2C-179 (f)). The text file has no record of changes. PROPOSAL of mine: one line under the table of section 5, before the head of section 6, in the form of the file's one line of the kind (`Retired drawn word:`, v0 line 219): `Retired key: run.card.partner_none (Does not evolve) is struck`, with why and the two rulings.
- TX-120 to TX-123, the pack pages' words (P2C-184 (l); the lead's mail of 5:01 PM MT). Twenty-three new keys with the rulings' words, letter for letter but for one, and one placeholder: seventeen of P2C-184 (l) and six of P2C-192 (h) (3) (the lead's mail of 6:28 PM MT). The one: `menu.settings.restore` reads `RESTORE PURCHASES`, in capitals as the four Settings rows before it (P2C-187 (a), which changes that value of P2C-184 (l); P2C-88 (c)). TX-120: `menu.main.packs` after `menu.main.codex`. TX-121: the fifteen `menu.packs.` keys after `menu.store.lock_lord`, the last of the Store's rows in section 11c, with no new head (PROPOSAL of mine). After them in TX-121 stand the six of P2C-192 (h) (3), the kind of a thing on its tile on a pack's page in the singular: `menu.packs.kind_weapon` `WEAPON`, `menu.packs.kind_armour` `ARMOUR`, `menu.packs.kind_dye` `DYE`, `menu.packs.kind_banner` `BANNER`, `menu.packs.kind_card_frame` `CARD FRAME`, `menu.packs.kind_horse_cloth` `HORSE CLOTH`. Their room, 101.5/12/1, is the Packs writer's: the tile's line for the kind, `small_dim` at 12 on one line, MEASURED by it on `research/round7/compose/layouts/pack_page/long_pack_upright_phone.json` (its mail of 6:55 PM MT; taken by the lead, 7:42 PM MT). It is the room I proposed at 6:32 PM MT. MEASURED by me at 12: 53.2, 54.0, 23.5, 49.7, 78.9 and 84.0 pt. TX-122: `menu.settings.restore` after `menu.settings.credits`. TX-123: `{pack}` = `Sample pack of 25 letters`, the last row of the placeholder table; a pack's name is 2 to 25 characters (P2C-184 (j)) and no pack is named yet.
  - Rooms. Of the Settings writer (MEASURED by it on its upright phone layout, 5:06 PM MT; its mail of 5:10 PM MT): `menu.settings.restore` 262.3/23.5/1. Of the Packs writer (MEASURED by it on its layouts at Text size 100%, its mail of 5:23 PM MT; read by me in the layout files, 5:24 PM MT; the upright phone of the key's home layout, P2C-61 (e); each row names its layout; the layouts are PROPOSALS of the Packs writer until the lead rules on its pictures): `menu.packs.contents` 361/16/1; `menu.packs.owned` 321/18/1 (a card's price place, the tick in it); `menu.packs.pending` 345/18/1; `menu.packs.unreachable` 160.5/16/3 (the list's note, the tighter of its two places); `menu.packs.payments_off` 345/14/2; `menu.packs.failed`, `menu.packs.waiting`, `menu.packs.added` and `menu.packs.removed` 320/16/2 (the notice plate). Two are the word's room on its plate, MEASURED by me with the library's `button_room`: `menu.packs.restore` 187.3/17/1 on a `second` plate of 236 pt (the word is 187.2 pt, 0.1 pt to spare), `menu.packs.try_again` 107/18/1 on the list's `small` plate of 131 pt (the word is 98.6 pt). Both plates are the Packs writer's of 6:55 PM MT, read by me in `research/round7/compose/layouts/packs/three_packs_upright_phone.json` and `store_not_reached_upright_phone.json`, 7:43 PM MT; until 7:44 PM MT the rows read 312.3/28/1 (a plate of 361 pt) and 99/18/1 (a plate of 123 pt). The three answers of Restore, `menu.packs.restored`, `menu.packs.restore_none` and `menu.packs.restore_failed`, carry 113/14/2: the line beside the button in the foot's row of the list of packs, `text` at 14 on up to two lines (the Packs writer's, 6:55 PM MT; the lead, 7:42 PM MT), the tighter of their two places; the Settings writer's `tooltip`, 305 pt at 14 on up to two lines, stays named in each row. MEASURED by me in `text` at 14 in 113 pt: `Purchases restored.` two lines (63.4 and 55.9 pt), `Nothing to restore.` two lines (51.9 and 63.2 pt), `Could not restore. Try again.` two lines (111.9 and 62.6 pt), and three lines at Text size 125% and 150%, which the lead has not ruled. The gate judged the three in `small` and gave one error at 7:48 PM MT, `menu.packs.restore_failed` on 3 lines; `research/round7/compose/dk/strings.py` now names `text` for the three in `TX6_STYLES`, the style of the box the room was read from (PROPOSAL of mine, taken by the lead at 7:55 PM MT: where the gate's style and the writer's box part, the box governs and the text file says which box it read), and the gate passes. The list `research/round7/compose/list/text_fit.md` still showed the key as a miss at 100% from 7:49 PM to 8:12 PM MT: it judged a key in the widest style of any upright phone layout that draws it, here `small` from the Settings tooltip, in the 113 pt of the Packs page. Step 8 of my proof could not see it, since v0's run adds the keys new by a ruling and the same miss stood on both sides; I told the lead at 7:56 PM MT. Mended after the snapshot, 8:12 PM MT: `fit_all` in `research/round7/compose/dk/measure.py` reads a key named in `TX6_STYLES` in that style (no width changes; one row of the list changed, this one), and step 8 now also lists every miss at 100% on the copy: none. The row's last cell opens its room with `at 100%; a row of its own at 125% and 150%` (the lead, 7:55 PM MT): the list of packs lays the answer on a row of its own at 125% and 150%, and Settings will lay it on a row of its own over `menu.settings.restore` at every size (ruled 7:53 PM MT); that row's width is added when the Settings writer names it. `menu.packs.title` keeps 300/28/1: the size is the Packs writer's, the box there is laid to the word, so the width stays the Store's (PROPOSAL of mine). `menu.main.packs` 59.5/15/1 is the Title writer's (MEASURED by it without render on `research/round7/compose/layouts/main_menu/packs_saved_upright_phone.json`, its mail of 6:05 PM MT; read by me in the file, 6:06 PM MT: a door 79.5 pt wide, the word at 15, not growing; P2C-189 (a)). The door's inset leaves 63.5 pt and the longest of the four words leaves 2 pt or more at each side (P2C-191 (b)), so the room is 59.5 pt (P2C-192 (f), which replaces 63.5/16.5/1 in P2C-190 (n); the row says it read 63.5/16.5/1 until 6:26 PM MT, the lead's word; in my edits it stood from 5:44 PM to 6:06 PM MT). P2C-192 (f) and (h) name more rows than one; my edits name them by LR512, the row of the words (PROPOSAL of mine). MEASURED by me in `button_on_iron` at 15: `PACKS` 49.3 pt, `STORE` 50.2 pt, `CODEX` 53.1 pt, `STABLE` 57.6 pt. Where packs are on, `menu.main.store`, `menu.main.stable` and `menu.main.codex` stand in the same room. Their rows keep 90/16/1, the room with the setting `packs` off, and TX-120 gives each one clause in its last cell: `With the build setting packs on, the word stands in the room the row of menu.main.packs gives` (P2C-190 (n), named by the row its letter gives, LR512, as the lead said at 6:28 PM MT; my PROPOSAL, accepted there with the clause, which is Project Planner's). The clause names no figure, so it holds as written after P2C-191 (b). On the sideways phone the word's room is 78.5 pt on one line at 20 (STATED by the Title writer, 6:05 PM MT; `STABLE` 76.8 pt, MEASURED by it and by me); the row carries the upright phone's (P2C-61 (e)).
  - For the lead: P2C-61 (e) gives a row the upright phone's room; the HUD's rows carry the tightest of the four shapes (the lead, 4:33 PM MT). The pack rows follow P2C-61 (e). The sideways phone is narrower for `menu.packs.owned` (126 pt at 18) and for the four notices (252 pt at 16, on three lines).
  - The price is the store's string and not a key; it is shown whole, on one line, and its place is counted for 14 characters, one over the sample `Rp 249.000,00`, which has 13 (P2C-187 (b)). The sample's measures (MEASURED by me, `dk.measure`, at 16): 108.3 pt in a button's weight and 104.1 pt in the weight of `Owned`. The row `menu.packs.owned` says so. The Store's plate of 90 pt is not the pack card's place: the Packs writer lays it 126 pt wide for 14 characters, in `number` at 18 on the upright phone (its mail of 5:23 PM MT); the sample is 117.1 pt there (MEASURED by me).
  - `RESTORE PURCHASES` in the Settings writer's room (MEASURED by me, `dk.measure`, a button's weight at 23.5): 258.8 pt of the 262.3.
  - Accepted by the lead (P2C-187 (c)): where the rows stand.
  - Section 17 gains no row: its table goes by the headings of the two screens files, and neither has one for the pack pages.
  - The old length model of `check_text.py` notes `menu.packs.try_again` and `menu.packs.waiting` (notes, not errors; read in the proof of 7:49 to 7:52 PM MT); the gate passes both.
- The lone word (the lead's mail of 7:33 PM MT, to stand in P2C-193; the count is `research/round7/reports/text_tools_builder/close/LONE-WORD.md`). Live in `research/round7/compose/dk/measure.py` since 7:34 PM MT: a paragraph of two lines keeps the pairing of its last two words; in three lines or more the pairing is not applied where it would leave one word alone on the line above the last. The lines are counted on each run between forced line ends (PROPOSAL of mine, taken by the lead at 7:42 PM MT). MEASURED by me, 7:34 to 7:38 PM MT, the lint on 1,370 layouts with the longest values, as it is and as it was: 0 MISS and 0 MISS, no line count changed, 16 paragraphs moved, all of three lines or more. The Chromium proof `test_pair_last`: PASS. No row of the text file changes for it.
- `tight rooms` (asked by the lead, 7:55 PM MT): `research/round7/reports/text_tools_builder/close/TIGHT-ROOMS.md`, every key whose widest line has under 2 pt, or under 2% of its room, to spare at 100%. MEASURED by me, 8:16 PM MT, on the copy: 63 of 861 keys, 21 of them on the last line of their room. `tight rooms` reads the widest line only; a shorter line that turns is UNKNOWN.
- TX-124 and TX-125, the Banish prompt's two bodies (the lead's mail of 8:21 PM MT, which named `run.card.banish_carried`). The file's other prompt bodies end with a full stop: `run.ctrl.lost_body`, `menu.resume.discard_body`, `menu.abandon.body`, `menu.save.import_warning`, `menu.save.delete1_body`, `menu.save.delete2_body` and `menu.upgrades.refund_body` (read by me in the copy, 8:22 PM MT). `run.card.banish_carried` did not stand alone: `run.card.banish_new`, the other body of the same prompt, had none either. Both now end with one (PROPOSAL of mine for `run.card.banish_new`: one prompt, one way to end; taken by the lead at 8:36 PM MT). TX-125: `GAME-PLAN-exact-rules.md` C4 (v0 line 39) gives the two strings in code marks, and a string in code marks is read as the string itself, so each gains its stop inside the code marks there (the lead's mail of 8:36 PM MT). Not changed by me, for the lead's closing pass: `SCREENS-run.md` gives the two strings in code marks without the stop on v0 lines 1004 and 1005, and an example of the second on lines 1005 and 1269; `research/round7/compose/list/SCREENS-run.md` names them on lines 251 and 252 (read by me, 8:36 PM MT). No line turns (MEASURED by me, 8:22 to 8:23 PM MT, `dk.measure`): in the rows' rooms the lines stay 2, 2, 2 and 2, 3, 3 at 100%, 125% and 150%, and the lint of the eight `research/round7/compose/layouts/banish_confirm/` layouts with the longest values gives 0 misses with the stop as without. The rooms stand. The layouts draw the words by key, so no layout changes.
- No break marks (P2C-167 (c)): no key of the text file changed for where a line breaks, until the hold. P2C-193 (ag) changes that for the 57 rows of the three bullets on the hold above: a no-break space is the one mark a row carries.
- TX-012, one sentence changed: `{attack}`'s meaning said the catalogue holds the names "once the table lands"; it now says `(GAME-PLAN-catalogue.md, Attacks, holds them by ID)`. The same words are in `research/round7/compose/dk/strings.py`.
- TX-001's link (sheet item 88): no change. The line already reads `STATED there:` before the link, and the ruling says the lead read the page.
- The count at Text size 125% and 150% of what the change of `research/round7/compose/dk/measure.py` for P2C-167 (c) moves (MEASURED by me, 4:23 to 4:29 PM MT, each module laid in memory by the old code and the live one, no render): 11 modules whole, 386 layouts; 41 modules UNKNOWN (the writers' B2 looks at 125% and 150% stand for them; the lead, 4:33 PM MT). Six layouts move, three lines before and after in each: `land_rules/land_rule_la2_upright_phone` at 150% and `land_rule_la2_ipad` at 125% (the words' box grows, 271 to 336 pt and 282 to 350 pt); `refund_confirm/refund_with_saved_run_sideways_phone` at 150%, `refund_computer` and `refund_with_saved_run_computer` at 125% with gold `999,999`; `import_save/rejected_newer_computer` at 125%. The Chromium proof of the three-line break (MEASURED by me, 4:51 PM MT, `test_sentence_break --browser`, Chromium 159.0.8154.6): PASS, 7,358 glued strings, breaks that differ 0, largest width difference 0.018 pt; its rooms step by 30 pt. The three rooms that moved, drawn as such (MEASURED by me, 5:03 PM MT, the same Chromium): `menu.upgrades.refund_body` of `refund_sideways_phone` and of `refund_with_saved_run_sideways_phone` in 382 pt at 16, and `run.hud.land_rule_la2` in 336 pt at 24 and in 350 pt at 25, each three lines, the same breaks as `dk.measure` says, largest width difference 0.013 pt.
- UNKNOWN these lean on: the points' numbers inside LR491, LR492, LR493, LR498, LR512 and LR516 (I cite the rows, not their points); each ruling's row is the one the map gives it.
