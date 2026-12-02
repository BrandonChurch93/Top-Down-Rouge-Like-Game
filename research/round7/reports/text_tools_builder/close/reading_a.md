Notes on the table:

- A row is named by `research/round7/lead/integrate3/P2C-MAP.tsv`. The map gives P2C-112 two rows, LR499 and LR502: I cite its (c) as LR499 (the Results) and its (f) as LR502 (the Land view's row). PROPOSAL of mine; the lead rules.
- P2-54 and P2-60 are points of G2R-13 Part 2. The map lists no point of Part 2, so those `ruling` fields say `LR512 (my reading of the row: the map lists no point of Part 2)`. See (d).
- LR460 (4) and LR460 (6) are TX4 and TX6. LR478 is G2R-3. LR490 is N17.

### Already true, or not a matter of plan text (no edit)

- P2C-43 (f): the `break` mark and the table of bounds are in the tools (`research/round7/compose/dk/strings.py`, `research/round7/compose/dk/measure.py`), not in plan text. Its key `menu.abandon.action` is [[menu.abandon.action]].
- P2C-43 (g): `menu.common.confirm` stays. No edit.
- P2C-61 (c): the blanks `{attack}` and `{state}` stand; their rows are [[{attack}]] and [[{state}]].
- P2C-61 (d): the attack named on each phase of a lord's entry. My reading: these are values of `menu.codex.attack_name` ([[menu.codex.attack_name]]) that the Codex layouts fill; no words of the text file change.
- P2C-61 (b), the four `Armor` and the one `Gray`: MEASURED by me (grep over v0's `game-plan/` and `PLAN.md`, whole words): `Armor` at `BALANCE-build.md` line 26 (a link's name), `BALANCE.md` lines 143, 150 and 1344 (the other game's words; line 150 is the column `VS anchor`), `Gray` at `ENEMIES-rosters.md` line 985 (the other game's enemies). `SCREENS-menus.md` line 709 holds `Armory` as a link's name. None is a shown word of this game. Nothing to edit.
- P2C-88 (e): the 15 keys that stay. No edit.
- P2C-88 (g), P2C-94 (g) and (h), P2C-117 (b) and (c): widths, fixtures and layouts. Not text rules; no plan text.
- P2C-101 (e), for the rows of the text file: MEASURED by me on the edited text (836 keys read, 112 of them all in capitals): no sentence names a command in capitals. Three mixed rows hold a capitals word and none is a sentence: `menu.land.level` (`LEVEL {level}`), `menu.codex.health`, `menu.codex.speed`.
- N17's search: MEASURED by me (grep over v0, every `.md`, `.json` and `.py`): `Reroll {n}`, `Banish {n}` and `Hold {n}` stand in the text file only (lines 147 to 149, changed by [[run.card.tool_reroll]] and the two after it); no line outside it holds `99,999` beside Skip.
- P2C-106 (b): `menu.land.event_found` and `A weapon to find` stand in the text file only (MEASURED by me, grep over v0). `run.result.total` as a key name stands in the text file only; its words `Total gold` stand in `SCREENS-run.md`: see (c).
- P2C-116 (f): accepts the class words as built. Cited in the note of [[{class_caps}]]; no edit of its own.

### Not applied, and why

1. `focus_land` (P2C-66 (g), LR501). The line is not in v0: it stands in `research/round7/compose/list/screens_menus.json` (line 2582) and in `research/round7/compose/list/SCREENS-menus.md` (line 120), which v0 does not hold and which are not mine. The edit, for the lead: `Controller focus ring on a land flag; focus clamps at the edges of the map.` becomes `The focus ring on a land's plaque; focus clamps at the edges of the map.` in both. The ruling's words are "the focus ring on a land's plaque"; the capital and the rest of the line are mine.
2. Every stale word inside `game-plan/SCREENS-run.md` and `game-plan/SCREENS-menus.md`: listed in (c), not edited, as the task says. I left the two files whole, their parts that are not screen sections too (Redraw list, Shared kit, Summary table, Painter briefs, rulings, decision records). PROPOSAL of mine: those parts brief the painter or judge a painting, and one hand should change both; the lead rules.
3. `Judgment` outside the seven places. MEASURED by me (grep over v0): `references/SHEETS-PLAN.md` holds it in 4 lines (1695, 2688, 2952, 3014) and `references/ROUND6-ENTRIES.json` in 5 (9884, 13378, 13390, 19421, 19448). They name the attack, and line 9884 of the second quotes the head `#### Judgment Halberd-Cross, Judicator of the Gate` (`ENEMIES-elites.md` line 516 of v0), which [[@J]] rename. Not edited: the task names seven places. The lead must read this: whatever matches those files to the head by its words stops matching.
4. The attack names' table for the catalogue (P2C-43 (d), P2C-61 (a)). `GAME-PLAN-catalogue.md` is not mine by the task and its v0 has no head `### Attacks`. The draft is `research/round7/compose/list/attack_names.md` (87 names). The `{attack}` row's value `Judgement Halberd-Cross` ([[{attack}]]) leans on it: see (d).
5. `game-plan/model/check_text_output.txt`. It is the output of `check_text.py`; whoever runs the tool on the assembled plan writes it. Not in the list. Its end on my copy is in `PROOF.txt`, step 5.
6. "The level up module's override goes when this is in": the Level up writer's module, not mine.
7. P2C-109 (a button's word across the Text sizes) stays out, as the task says. P2C-110: no words of the text file change by it, by my reading.
8. Times with one digit of minutes outside the two screens files (`GAME-PLAN-systems.md` lines 75, 285, 579, 742; the schedule tables of `ENEMIES-bosses.md`): schedule data and sources, not drawn words. Not edited. PROPOSAL of mine.
9. A control named in a sentence, in sentence case and without code marks, outside the two screens files: it stands (P2C-101 (e) names a button so). I edited a place only where it gives a control's shown words in code marks and they differ from the ruled words ([[@case]]). Left as they are, for the lead to see: `GAME-PLAN-settings.md` line 307 `Remap keys` as the name of the row and the view; line 314's names of modals and `Cancel`; rows 55 and 66 to 68 (names of settings); line 281 (`Banish` is the tool's word and is right); `GAME-PLAN-exact-rules.md` line 159 and `GAME-PLAN-systems.md` lines 249, 538 and 592 (`Cancel` of the pick step is `run.card.tool_cancel` and is right).
10. The library's example layouts `research/round7/compose/layouts/_example_parts/results_<shape>.json` (four files) name `run.result.total`. On the edited text the lint of the 1,164 layouts ends with 4 misses, these four, and exit 1 (`PROOF.txt`, step 9; MEASURED by me). The files are the layout library builder's. No layout of a screen names the key.
