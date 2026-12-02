# No-break spaces, the sentence-end break and the line more: the counts

Text tools builder, 10:16 PM MT, Dec 1, 2026 (clock read). All of it is MEASURED by me in scratch with the scratch `dk/measure.py` and `dk/strings.py`, on a copy of `research/round7/compose/layouts/` taken at 9:53 PM MT (1,340 layout files), with no browser but where a line says Chromium. Nothing here is live. A path that begins with `layouts/` is under `research/round7/compose/`. A text is one string of one element at one Text size; an element is read with the words drawn and with its longest values, so one element can give two texts.

## 0. After the lead's rulings of 10:22 PM MT: the state for the hold

Added 11:55 PM MT, Dec 1, 2026 (clock read): this state is live since 11:40 PM MT, by the lead's mail of 11:38 PM MT (`research/round7/compose/dk/measure.py` 64503392d612485a23d2bbcc0597b5da, `dk/strings.py` dbf82da97d761dd492c014a149199c05, the tests; the text file ae98e1afdb040b83d230d9617e840899 is the lead's copy `research/round7/lead/integrate3/text/GAME-PLAN-text.md`). Where the text below says nothing is live, it tells of the time it was written. The rulings are laid as P2C-193 (af), (ag) and (bj). The proof on the live code is `research/round7/reports/text_tools_builder/close/PROOF.txt`.

Text tools builder, 10:35 PM MT, Dec 1, 2026 (clock read). This part is the last word; parts 2 to 6 below stand as they were written at 10:16 PM and are older where they differ. All counts are MEASURED by me in scratch, by the lint at each layout's own size on the same copy of `research/round7/compose/layouts/` (9:53 PM MT, 1,340 files), with `"sentence_first": true` and `"sentence_line_more": true`. Nothing is live.

### 0.1 The no-break spaces (points 1 to 4)

55 strings hold a group; 54 are laid, 1 keeps the plain blank: `menu.achievements.progress` (point 3: a row's count wider than its box as one group is a real miss).

Laid by point 2 (`Phase`, `Stage`, `LEVEL` and their figure), 9 strings:

- `menu.stable.trigger_2`: `Stage 2:` and `rank 3.`
- `menu.land.level`: `LEVEL {level}`
- `menu.stable.trigger_3`: `Stage 3:`
- `menu.stable.trigger_1_fire`: `Stage 1:`
- `menu.stable.trigger_1_storm`: `Stage 1:`
- `menu.stable.trigger_1_steel`: `Stage 1:`
- `menu.stable.trigger_1_blight`: `Stage 1:`
- `menu.stable.trigger_1_frost`: `Stage 1:`
- `menu.stable.trigger_1_holy`: `Stage 1:`

Made one group with their progress by point 2, 4 strings:

- `run.boss.phase`: `Phase {phase} of {phases}`
- `run.defeat.ring_heading_lord`: `Phase {phase} of {phases}`
- `menu.codex.phases`: `Phase {phase} of {phases}`
- `card.mutation.stage`: `Stage {n} of 3`

Laid by point 4, though each costs a line in a layout read at a size it was not made for, 3 strings: `run.pause.leave_end_desc`, `run.pause.restart_desc`, `run.revive.subline`.

What the 13 strings of point 2 do at own size: 1 text turns, none gains a line, none misses: `run.defeat.ring_heading_lord` in `layouts/defeat/defeat_lord_ring_upright_phone.json`, `Dread Gold-Thief on a Sand Strider, Phase` / `3 of 3` to `Dread Gold-Thief on a Sand Strider,` / `Phase 3 of 3`.

The one MISS of the whole state: `layouts/_example_pause/restart_computer.json` (its own Text size is 150%), `run.pause.restart_desc` with the longest value, `You keep 999,999` / `gold. No survival or` / `clear bonuses.` to `You keep` / `999,999 gold.` / `No survival or` / `clear bonuses.`: 4 lines of 54.0 pt in a box 162.0 pt tall. It is the no-break space before `gold` (point 4). The example is the compose tool builder's to make again; told at 10:27 PM and 10:33 PM.

`fit-all` (the text file's own rooms) stays 0 | 5 | 14, and no key's count of lines turns against the state of 10:16 PM.

The whole state with the even break off, against the live code and the live text file, own size (with it on see 0.4): 217 texts turn in 176 layouts, 2 take a line more (the one of 0.2 and the MISS above), new MISS 1.

### 0.2 The line more, with the room in the cap

Asked by the compose tool builder at 10:25 PM MT. MEASURED by him, drawn through the slot: four live layouts that take the line more turn to MISS, for the element's `lines` (5 or 6) is more than its box holds. The same four that part 3 names.

`measure.line_cap(lines, how, rules=None, room_h=None, line_h=None)` now gives no more than the lines the room holds, `int((room_h + 0.5) // line_h)`, where both are given. The tool passes the box's height and the line's height; the lint passes its own; the library has no box yet and passes neither. The four misses are gone. On today's layouts at own size 1 text with the key takes the line more and holds: `menu.upgrades.refund_body` in `layouts/_example_parts/refund_upright_phone.json`, 4 lines to 5. The others take it when the library counts the line and their boxes are made again.

### 0.3 The word joiner (point 5)

Built. `strings.fill` puts U+2060 after a dash that a no-break space follows (hyphen-minus, U+2010, U+2012, U+2013, U+2014), by `strings.joiner`. `dk/measure.py` counts it: no width, no letter spacing, no line end beside it, and `measure.missing` does not name it. The text file is not changed for it: the dash comes in by a fill.

MEASURED in Chromium 159.0.8154.6 through the slot, 10:29 PM MT (`dk/tests/test_joiner.py --browser`), all 31 styles:

- the joiner's width: 0.000000 pt in 124 pairs of one line (the words with it against the words without it, 16 px);
- the picture: the same dots in 124 of 124 pairs at 24 px (no box, no mark);
- the breaks: 868 wrapped cases break as `dk/measure.py` says, and no line ends between the dash and the no-break space.

At own size 5 texts of the layouts carry the joiner (`menu.store.achievement_task` once, `run.result.survival_bonus` four times); their lines are the same as before.

Why engines differ, STATED by the lead's mail of 10:22 PM MT (I have not read the page): the Unicode report on line breaking, UAX 14, revision 57 for Unicode 18, dated 2026-09-01, at [Unicode](https://www.unicode.org/reports/tr14/), changed rule LB12a to forbid a break between a dash of class BA and a no-break space; before it the break was allowed, and Chromium 159 still makes it. The joiner (rule LB11) holds under both.

### 0.4 The even break (point 6, and the lead's mail of 10:39 PM MT)

Written 10:45 PM MT, Dec 1, 2026 (clock read). Built, behind a switch: `rules.json` `"sentence_even": true`. Without the key nothing changes. Ruled on at the hold by the lead's mail of 10:39 PM MT, with the capital line below. The tool needs no change: `measure.broken` gives a line feed at each new line end and `compose.py` writes a line feed as a forced line end already.

The rule as built (`measure._even`): where a sentence-end break is taken, each run of words between forced line ends that is one sentence and takes two lines or more is set again on the same count of lines, with line ends at plain blanks only, no line wider than the room and no word alone on a line; of all such ways the one whose widest line is narrowest. PROPOSAL of mine: a run that holds two sentences or a separator dot is left to the breaker (an even break there could part a sentence's first word again).

The capital line (PROPOSAL of Project Planner, the lead's mail of 10:39 PM MT): a line never ends between two words that both begin with a capital letter, where another way holds; where none holds, the ways are tried without this line. How I read its last part, for the lead to rule: words that ALL begin with a capital letter are left to the breaker (the mail says both that the ways are tried again and that a text all in capitals is left to the breaker; I took the second for that case alone).

The lead's case, `menu.save.incompatible` on the upright phone with its line more: `Update the game, or` / `export the code to keep it.` (149.7 and 192.1 pt). The lead's own break, `Update the game, or export` / `the code to keep it.`, is 202.9 and 138.9 pt: its widest line is wider, so the rule does not choose it.

With the switch on and the capital line, own size, against the same state with the switch off: 69 texts turn in 61 layouts, 19 with the `break` key and 50 by the default; none gains a line, new MISS 0; of the texts that turn, 0 has a line that ends between two words with capitals. By key:

- (no key: free words, the lore of an entry in `layouts/codex_bestiary/`): 22
- `menu.settings.offscreen_arrows.help`: 12
- `menu.upgrades.refund_saved`: 8
- `run.ctrl.lost_body`: 8
- `menu.upgrades.refund_body`: 4
- `run.chest.choice_uses_evolve`: 4
- `card.fusion.unbroken_charge.desc`: 2
- `menu.save.import_warning`: 2
- `menu.save.unreadable`: 2
- `run.teach.first_boss`: 1
- `menu.resume.boss_note`: 1
- `run.chest.choice_uses_fuse`: 1
- `menu.save.import_unknown`: 1
- `menu.packs.waiting`: 1

What the capital line changes (5 texts of `run.chest.choice_uses_evolve` in 3 layouts):

- 3: `Uses Knight's` / `Lance at rank 5.` / `Gilded Spurs stays.` to `Uses Knight's Lance` / `at rank 5.` / `Gilded Spurs stays.`
- 2: `Uses Horn of the Long` / `Winter at rank 5.` / `Gambler's Bones stays.` to `Uses Horn of the` / `Long Winter at rank 5.` / `Gambler's Bones stays.`

The whole state with the switch on, against the live code and the live text file, own size: 232 texts turn in 183 layouts, 2 take a line more (0.1 and 0.2), new MISS 1 (the example of 0.1).

MEASURED in Chromium 159.0.8154.6 through the slot (`dk/tests/test_sentence_break.py --browser`, after the last change, read 10:45 PM MT): 13,147 strings drawn, the even cases among them; breaks that differ 0; largest difference in a line's width 1.282 pt; PASS. The same test tries the even break on 21,468 cases: it turns the lines in 10,019, keeps the count of lines in all, moves no sentence end, and ends a line between two words with capitals in 34 runs, each with no other way.

Added 1:36 AM MT, Dec 2, 2026 (clock read): built in scratch with thirteen words and a wider reach; part 0.6 is the last word on it. As it stood at 10:45 PM MT, Dec 1: Owed, not built (the lead's mail of 10:39 PM MT; for after round 3, with a re-draw of the texts that turn): a line does not end on `or`, `and`, `the`, `a`, `of`, `to`, `at` where a way without it holds. The lead's case would then be `Update the game,` / `or export the code to keep it.`

Owed, not built (found by the compose tool builder, his mail of 10:57 PM MT; STATED by the scratch `dk/measure.py`, line 451, read by me at 10:57 PM MT; no run made): `by_sentence` reads the switch `sentence_even` from the `rules.json` beside the tools (`_rules()`), not from the rules file a run names with `--rules` or `DK_RULES`. `line_cap` takes the caller's rules; the even break does not. So a run on another rules file still gets the even break where the tools' own `rules.json` has it on. Where the two files are one, as at the hold, nothing differs. Ruled by the lead's mail of 11:07 PM MT: the cure comes after round 3, in round 4 with the line rule above, and round 3 stands because the hold's live `rules.json` has the key on and the farm reads that file. The cure, PROPOSAL of the compose tool builder, taken by the lead: `broken(..., even=None)` passes the value on to `by_sentence`, and the tool and the lint give it from the rules they read.

### 0.5 Checks after the last change

`check_edits.py`: OK, 174 edits over 9 files (TX-128 to TX-174 new, 7 rows changed inside earlier edits). Text file: 1,207 lines, 60 rows hold U+00A0, 79 marks, no U+2060. `check_text.py` and the gate `check_text_real`: ERRORS none (verdict differs in 22, as before). Seven tests exit 0 (`test_strings`, `test_sentence_break`, `test_own_words`, `test_tab_room`, `test_tab_rule`, `test_grow_cap`, `test_joiner`). `fit-all`: 0 | 5 | 14.

Sums: text file ae98e1afdb040b83d230d9617e840899; `dk/strings.py` dbf82da97d761dd492c014a149199c05; `dk/measure.py` 64503392d612485a23d2bbcc0597b5da. New in `dk/tests/`: `test_joiner.py`. Changed: `test_sentence_break.py`, `test_strings.py`.

### 0.6 The line rule and the capital line, for every text on two lines or more

Text tools builder, 2:21 AM MT, Dec 2, 2026 (clock read). This part takes the place of its state of 1:36 AM MT. Ruled by the lead's mails of 1:16 AM MT, Dec 2, 2026 (point 2, (a) to (h)) and of 1:52 AM MT, Dec 2, 2026 (points 1 to 6); PROPOSALS of Project Planner where they go past mine. Built in scratch (`dk/measure.py` 79303c34214445b172ed520948735b52: `LITTLE`, `_name_cuts`, `_trials`, `_even`, `_turn`, `little_ends`, `name_ends`; `dk/strings.py` 0272c3300f0e0d8abeac880b63e351a3); not live. The counts and the files are in `research/round7/reports/text_tools_builder/round4/ROUND4-SCRATCH.md`; every text it turns on round 3's layouts is a row of `round4/TURNED.tsv`.

The rule, in words a build chat can build from:

1. The little words are thirteen: `a`, `an`, `the`; `and`, `or`, `but`; `of`, `to`, `at`, `in`, `on`, `by`, `for`. A word counts with its letters alone, in any case; `with`, `from`, `up`, `off`, `out` are not among them. A word that ends a sentence (`still on.`, in `bestiary.enemy_la1_giant_gargoyle_hound.lore`) is not a little word at a line end. Nor is a little word that a no-break space joins to the word before it (`carry on` in `run.ctrl.lost_body`, the 1:52 AM mail, point 4): the pair is one word for the breaker, and a line may end on it.
2. A name has one meaning, wherever the rule asks for it (the 1:52 AM mail, points 2 and 3). It is either of these:
   - a name of the catalogue of two words or more, as it stands in the text, with the little words and the commas inside it: `Horn of the Long Winter`, `Black and white dye, quartered`. The tool finds them by looking for every such name of `game-plan/GAME-PLAN-catalogue.md` in the words, the longest first, as whole words (391 names, MEASURED by me, 2:21 AM MT, in scratch);
   - two words in a row that both begin with a capital letter, unless the first of the two ends a sentence or ends on a comma, a semicolon or a colon.
3. Two faults at a line end: the line ends on a little word; or the line ends inside a name (a name parted).
4. Break the text as the browser breaks it in its room. Count its lines. That count never changes, and no line may be wider than the room.
5. The order of the trials, the same in steps 6 and 7. Take the ways with no little word at a line end and no name parted. Where there is none: the ways with no name parted. Where there is none, read a name as two capitals alone (the second meaning of step 2, not the catalogue's) and try again: no little word at a line end and no such name parted; then no such name parted; then no little word at a line end. So a whole name of the catalogue outranks a little word at the line's end, and where no way keeps it whole the result is the one the two capitals give.
6. A sentence that the even break sets (part 0.4): among the ways the even break may choose, take those of the first trial of step 5 that has any; where none has, any way. Then the even break chooses as before.
7. Every other text on two lines or more (a text of one sentence, or lines that hold more than one sentence): leave it alone unless one of its line ends has a fault. If one has, look at every way to set the same words on the same count of lines, each line inside the room, line ends at blanks only (never at a no-break space, never after a hyphen). A way may not leave one word alone on a line, unless the browser's own lines have that very line. Take the ways of the first trial of step 5 that has any. Of the ways left, take the one that moves the fewest words to another line; of equals, the one whose first moved word stands earliest in the text. Put a forced line end at each of its line ends.
8. Where no way holds, the browser's lines stand. It is no fault of the layout: the lint counts such texts in one line and gives no MISS and no LOOK.
9. Left as the browser breaks them: a text whose words all begin with a capital letter, words that hold a separator dot (P2C-61 (g) lays them), and a text the sentence-end break has set one sentence to a line.
10. The pairing of the last two words stands as it is, after the turn.
11. Where a turn would tear `in` or `on` from its verb, the cure is a joiner in the text file, not a case in the code. One is set: `carry on`.

Case 1 (MEASURED by me, 1:32 AM MT, in scratch; the words are `run.pause.restart_desc` as `layouts/_example_pause/restart_computer.json` draws them at 150%, `small_bold` 45 in a room of 449.5 pt): the breaker gives `You keep 624 gold.` / `No survival or` / `clear bonuses.`; the rule gives `You keep 624 gold.` / `No survival` / `or clear bonuses.` (386.2, 242.4 and 355.8 pt). One word moves; the count of lines is three before and after.

Case 2 (MEASURED by me, 1:26 and 1:32 AM MT, in scratch; `menu.upgrades.buy_refundable`, `small_bold` 24): in a room of 280 pt the breaker gives `You can refund this in` / `Upgrades at any time.` and the rule gives `You can refund this` / `in Upgrades at any time.` (218.3 and 272.9 pt). In a room of 260 pt the second line has no room for `in`, no other way holds on two lines, and the breaker's lines stand; the lint counts the text and gives no MISS.

Case 3, a name of the catalogue kept whole (MEASURED by me, 2:16 AM MT, in scratch, `dk.tests.test_line_rule`; the longest words of the two keys): `run.chest.choice_closes_both` at `small_bold` 16 in a room of 340 pt is `Neither Horn of the Long Winter nor` / `Horn of the Long Winter can evolve this run.`; neither line has a fault. `run.chest.choice_uses_fuse` at `small_bold` 16 in a room of 380 pt is `Uses Horn of the Long Winter and` / `Horn of the Long Winter. One weapon slot is freed.`: the whole name outranks `and` at the line's end.

Case 4, no way keeps the name whole (MEASURED by me, 2:16 AM MT, in scratch, on round 3's layouts at 150%, `menu.codex.recipe_evolve` on the two phones): the breaker gives `Horn of the Long` / `Winter at rank 5 with` / `Gambler's Bones`; the rule gives `Horn of the` / `Long Winter at rank 5` / `with Gambler's Bones`. The name is parted either way, and `the` now ends a line. It is the order of step 5 as ruled; I have put a PROPOSAL about it to the lead (`ROUND4-SCRATCH.md`, part 0).

Case 5, the joined pair (MEASURED by me, 2:16 AM MT, in scratch, `run.ctrl.lost_body` on round 3's layouts): `Connect it again, or carry on` / `with keys, mouse or touch.` where the room holds the first line; `Connect it again,` / `or carry on with` / `keys, mouse or touch.` at 150% on the iPad and the sideways phone. At 125% on the iPad (`small_bold` 25 in 308 pt) neither holds on four lines: `Connect it again, or carry on` is 333.2 pt wide, and the lines are `Connect it again, or` / `carry on with keys, mouse` / `or touch. The run waits` / `until you press a button.`

### 0.7 After the lead's mail of 3:05 AM MT, Dec 2, 2026: four additions to part 0.6

Text tools builder, 3:36 AM MT, Dec 2, 2026 (clock read). Built in scratch (`dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8); counts and checks in `round4/ROUND4-SCRATCH.md`, its head.

12. Point 1 of that mail, an addition to step 7. In the trial that reads a name as two capitals alone and does not ask the line rule, a way may not start a new line after a little word that stands inside a name of the catalogue. A line end the browser already has there stays allowed. So Case 4 changes: the breaker's `Horn of the Long` / `Winter at rank 5 with` / `Gambler's Bones` stand, and the rule no longer gives `Horn of the` / `Long Winter at rank 5` / `with Gambler's Bones`. The even break (step 6) is not touched: it stays as the frozen code has it (`Uses Horn of the` / `Long Winter at rank 5.`).
13. Point 6, one key by a mark: `run.teach.first_chest`. Where its sentences do not stand one to a line, start each sentence on a new line and break inside each by steps 5 to 7, if the element's own `lines` gives that many lines and no line is wider than the room; else the lines stand as they stood. MEASURED by me, 3:35 AM MT: `small_bold` 24 in 204 pt with `lines` 4 gives `Skip the show` / `any time.` / `The reward` / `is the same.` (156.0, 105.5, 128.7, 131.8 pt); with `lines` 3 the browser's three lines stand. The mark is the key's name in `strings.SENTENCE_LINES`, or the words `Each sentence starts a line` in the Fills cell of the key's row (PROPOSAL, mine). It serves a text with no blank to fill.
14. Point 7, a hyphened word of a name. Where a name of the catalogue holds a hyphen between two letters, try the words with a word joiner (U+2060) after that hyphen. Take them where the lines then differ, the count of lines is the same and no line is wider than the room. The first word of the name may then stand alone on its line (`Dread` / `Siege-Breaker Ogre`). Switch (PROPOSAL, mine): `rules.json` `"hyphen_whole": false` turns it off. It rides with the switch of the even break, as the line rule does.
15. Point 8 is no line rule: the longest value of `achievement.<deed>.task` takes the deed's own target from the Fills cell of its row (`strings.key_longest`), not the largest count of all.

### 0.8 After the lead's mails of 7:18, 7:28, 7:41, 7:50, 8:05, 8:17 and 8:30 AM MT, Dec 2, 2026: the sentence rule, the balance rule and the studs' air, for the build

Text tools builder, 8:34 AM MT, Dec 2, 2026 (clock read). Points 16 to 18 are PROPOSALS of Project Planner, in the lead's words: the mail of 7:18 AM MT, points 2 and 3, laid as P2C-194 (e) (28) and (c) (43) (read in `research/round7/lead/drafts/P2C-194-part1.md`); the mail of 7:28 AM MT, point 3; the rulings 1 to 3 of the mail of 7:41 AM MT; and points 1 and 2 of the mail of 7:50 AM MT, all for P2C-194 (e) (28). They are the breaker's rules for the build. Nothing is built for them and nothing is drawn again: the pair is closed for the plan (`dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8). The counts under them are MEASURED by me with that pair and no browser, 7:51 to 7:56 AM MT and, for Count 4, 8:05 to 8:11 AM MT (earlier runs 7:21 to 7:30 and 7:41 to 7:44 AM MT).

16. The sentence rule. A text of two or three sentences (a notice, a refusal, a warning, a helper, a prompt's body, a lesson, a land's rule, a banner, a card's words) starts each sentence on a new line, unless the whole text holds one line. A long sentence breaks inside by the line rule. The plate or the panel takes the lines. A plate with a ruled count of lines (a lesson, a land's rule, the found banner) takes up to one line more: three at 100%, four at 125% and at 150%. Where the room cannot hold them, the breaker's lines stand. No word is cut.
    - A task with its count (`menu.store.achievement_task`): the rule means it. The count after the separator dot is laid as a sentence of its own: on a new line and without its dot, unless the whole text holds one line, where the dot stays. Where the element cannot take the line, the breaker's lines stand, with no little word at a line's end (`Beat each of the 8 lords` over `without a revive.`, the count on a third line; the Loadout writer's known item on the Outfitter's foot bar). Why: a count is a state, not a part of the sentence; after the sentence's last word on a broken line it reads as that line's end.
    - Lore runs as prose, whatever its count of sentences. This amends the rule's last sentence of 7:18 AM MT (`Lore of more than three sentences runs as prose`). Why: laid by the rule a foe's lore of two sentences takes nine lines for eight, and the pairing at the first sentence's end leaves a stub inside the paragraph (`the flat of his` over `notched falchion.`). Lore is a story, not an instruction; the rule is for words a player acts on.
    - Why, STATED by the pages: the [BBC's Subtitle Guidelines](https://www.bbc.co.uk/accessibility/forproducts/guides/subtitles), `The ideal line-break will be at a piece of punctuation like a full stop, comma or dash`; the [Netflix Timed Text Style Guide](https://partnerhelp.netflixstudios.com/hc/en-us/articles/215758617-Timed-Text-Style-Guide-General-Requirements/), `The line should be broken` `after punctuation marks`; [Apple's Human Interface Guidelines on type](https://developer.apple.com/design/human-interface-guidelines/typography.md), `Keep text truncation to a minimum as font size increases.` UNKNOWN what Vampire Survivors and Survivor.io do at a larger text size.
17. The balance rule. A text of two lines breaks so that no line is one word alone where a more even break holds the width. The balance rule amends P2C-194 (e) (8) (`No way leaves one word alone on a line, unless the breaker's own lines do`).
    - The balance rule yields to the line rule: a more even break counts only where the line rule allows it (`Sand` over `and turquoise` stands, since `Sand and` would end a line on a little word; the Loadout writer's find).
    - The sentence rule comes before the balance rule: a sentence of one word stands alone on its line (`Chills.`; the Store writer's find).
    - The balance rule begins at four words and asks nothing where every break leaves a word alone. A text of three words: the pairing of P2C-194 (e) (10) governs it; the last two words stay together and the first may stand alone. Why: the rule's aim is no word alone and neither break gives it; in 16 of the 25 strings of my list, by the lead's count on it (his mail of 7:50 AM MT; the figure of 7:41 AM MT is withdrawn), the pairing gives the better line (a name whole: `Giant` over `Battering Rammer`, the six `Dread` names, `Beat` over `Castellan Vane`; a figure with its noun; `with` and its noun; `not completed.`), the other break in 7, and 2 stand even (`Card` over `input delay`, `The` over `Horned Warden`); round 4 is drawn so; and a last line of one word is the fault a breaker is built to keep down, STATED by [MDN on text-wrap-style](https://developer.mozilla.org/en-US/docs/Web/CSS/text-wrap-style) of its value `pretty`: `when the number of orphans should be kept to a minimum`. The 25 strings are the two lines as laid of the texts of three words in which the other break is more even, holds the width and ends its first line on no little word (MEASURED by me).
    - A break does not part a name of two words where another break holds the width (the lead, 7:50 AM MT, point 2; it amends the sentence above for the 7 strings). The pairing keeps a name at a text's end; where the name stands first, its two words are bound with the joiner and the break falls after it (`Attack speed` over `+100%`, not `Attack` over `speed +100%`). The names: `Attack speed`, `Mount speed`, `Chest luck`, `First clear`, `Touch stick`. The build binds the names where the width holds: the text file is not edited, since a bound name does not hold the width in 9 texts of round 4's layouts (Count 3).
    - A sentence of three words inside a longer text is laid as a text of three words (the lead, 8:17 AM MT, point 3 (a)): the pairing governs, and `Take` over `ranks instead.` stands in `run.chest.not_now_helper`.
    - A stat's name of two words before its figure is such a name: `Couched damage` is bound as `Attack speed` is. Proposed by me on the doubt in the lead's mail of 8:17 AM MT, point 3 (b), and taken by the lead at 8:30 AM MT: the rule above binds it by its own words, and evenness is no part of the rule. The five names came from the 25 strings in which the other break is more even; that alone kept `Couched damage` out. Count 3 has the rows.
    - A stat's name of three words before its figure is bound the same way, where the break after the name holds the width and costs no line (PROPOSAL of Project Planner, 8:30 AM MT, point 1). Why, in the lead's words: the aim is the name whole before its figure; the count of its words is no part of that. The names: `Damage per pool`, `Extra shot damage`.
18. The studs' air. A plate gives its studs the air only where the air costs nothing: no line more, with the drawn words or with the key's longest; no sentence's end inside a line; no hyphened name parted; no little word left at a line's end; no smaller picture at its lead and no picture lost. The air goes first; a line is added only where that does not mend it. This is the plate's rule, not the breaker's: the breaker lays the words in the room it is given.
19. A figure before the word it counts. PROPOSAL of Project Planner for P2C-194 (e) (34), his mail of 8:30 AM MT, point 2: such a figure at a line's end is the fault of a little word at a line's end. Why, in the lead's words: the thirteen are short words that lead into the next word, and a figure before its noun hangs at a line's end as they do. The test, by the letters alone: the word is a figure (digits, with or without a sign, a comma, a point or a percent sign); no mark stands after it; the next word is not one of the thirteen. So `8 lords`, `9 mounts` and `+18 XP` are bound; `stage 3 in`, `Stage 3:`, `1 of 1` and a figure that ends a sentence are not touched. In the order of the trials it is one fault with the little words. Where no way without it holds the width at the same count of lines, the lines stand. The pair does not know this rule: it is closed, and the count lays it beside (`round4/count6.py`).
20. The thirteen stay thirteen. Ruled by the lead, 8:30 AM MT, point 3. MEASURED by the lead on the table of 8:23 AM MT, STATED in his mail: 37 `sentence` rows in 11 strings end a line, at no mark, on `from`, `that`, `until`, `while`, `without`, `when` or `with`. They stand: the rule is one of short words, and a longer word holds a line's end.

Where the rules meet what the pair does today, as parts 2 and 3 below and point 13 tell it: the pair starts a sentence on a new line only where that costs no line more, or one line more inside the element's cap, and by the mark for `run.teach.first_chest` (point 13). The sentence rule widens that to every text of two or three sentences but lore. Point 13's condition (the element's own `lines` gives that many lines) is then the rule's `Where the room cannot hold them, the breaker's lines stand`. PROPOSAL, mine: the key needs no mark in the build; its row stays as it is.

#### The counts

Every text is a line of `SENTENCES-r4.tsv`; `SENTENCES-r4.md` holds the counts by module, what I could not count, and my count beside the writers'. The set: round 4's layouts, `research/round7/lead/farm/r4/layouts/` (`t100`, `t125`, `t150`: 1,296 | 1,306 | 1,311 files, 3,913 in all), each read by the lint at its own Text size with the plan's text of v0 and the 182 edits. A text is one string of one element in one layout: the words drawn, and the element's longest values where they differ. The records hold the texts the lint lays with `measure.broken` or `measure.line_widths`: 12,500 | 24,568 | 24,290. A text the lint fits on one line by its width alone is not among them, and is in neither count. The scripts are `round4/turn5.py` and `round4/count6.py`. The turn ran 7:51:19 to 7:52:32 AM MT, once more with the five names bound, 7:52:32 to 7:53:46 AM MT, and last 8:05:47 to 8:06:59 AM MT; the count takes 3 seconds and last ran 8:11 AM MT.

Count 1, a sentence starts inside a line. Texts of two or three sentences (split at a full stop, a question mark or an exclamation mark before a blank) on two lines or more, lore left out: 431 | 444 | 488, 1,363 in all. In 407 of them (134 | 126 | 147) a line holds a sentence's end with words after it: 343 texts of two sentences and 64 of three; 46 different strings; in 355 layouts. 291 are drawn and in view, 24 are drawn and out of view (inside a clipping parent's scroll, read from the boxes), 92 are longest values alone. With each sentence laid from a new line in the same room (the breaker whole, as the lead asked at 8:17 AM MT: the even break, else the turn with no little word at a line's end and no name parted where a way holds, the trials in their order, else the breaker's lines; the last two words together; the turn ran from 8:17:58 to 8:19:14 AM MT), no word is wider than the room in any of them; 280 then hold the element's own count of lines, 126 need one line more than the element has and 1 needs two more (`import_save/rejected_newer_upright_phone` at 150%, `menu.save.import_newer`, five lines to seven). UNKNOWN for the 127 whether the plate or the panel holds the line: that is a drawing, and none is made. 36 of the 407 are a task with its count after the separator dot. Against the table of 8:11 AM MT, 349 of the 407 rows changed their lines and 0 changed what the rule costs. A line that ends on a little word and is no sentence's end stood in 210 of the 407 rows; it stands in 6 now (`Connect it again, or carry on` / `with keys, mouse or touch.` / `The run waits until` / `you press a button.` 4; `Shoots the` / `nearest foe and` / `pierces one.` / `Chills.` 1; `Uses Horn of the` / `Long Winter and Horn` / `of the Long Winter.` / `One weapon` / `slot is freed.` 1). `carry on` is bound by the joiner of the text file (4 rows). The other 2 are the even break's own lines: its trials, in their order, hold a name whole before they turn a little word (`Long Winter`), or find no way without one (`Shoots the`). After the lead's mail of 8:30 AM MT (point 19; the turn ran again from 8:31:39 to 8:32:52 AM MT): 29 of the 407 rows ended a line on a figure before the word it counts. 25 are turned (11 | 8 | 6; `outfitter` 11, `store` 14): `Beat a lord riding each of the 9` / `mounts, your first horse too.` to `Beat a lord riding each` / `of the 9 mounts, your first horse too.` 22; `Beat each of the 8` / `lords without a revive.` to `Beat each of the 8 lords` / `without a revive.` 3. What the rule costs changed in 0. 4 stand: `Beat a lord riding each of the 9` / `mounts, your first horse too.` 4 (the breaker's lines without the figure at a line's end, at that count of lines, are `Beat a lord riding each of the` / `9 mounts, your first horse too.`), a little word at a line's end: `outfitter/grid_scrolled_ipad` at 125%, `store/item_achievement_locked_sideways_phone` at 125%, `store/item_achievement_locked_sideways_phone` at 125%, `outfitter/grid_scrolled_sideways_phone` at 150%. As the pair lays the texts today, 119 texts on two lines or more end a line on such a figure (29 | 39 | 51). Left out as lore: 21 texts (4 | 11 | 6), the element `lore` of `codex_bestiary`.

| Screen | Texts | 100% | 125% | 150% | Computer | iPad | Sideways phone | Upright phone | Drawn and in view | Longest values alone | A line more than the element has |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Evolve | 68 | 24 | 23 | 21 | 17 | 15 | 17 | 19 | 14 | 54 | 35 |
| Lessons | 62 | 21 | 20 | 21 | 15 | 15 | 13 | 19 | 62 | 0 | 34 |
| Level up | 58 | 38 | 20 | 0 | 39 | 19 | 0 | 0 | 58 | 0 | 0 |
| Codex | 52 | 15 | 17 | 20 | 14 | 12 | 13 | 13 | 40 | 0 | 5 |
| Store | 48 | 13 | 14 | 21 | 8 | 10 | 17 | 13 | 38 | 10 | 10 |
| Upgrades | 35 | 13 | 9 | 13 | 12 | 11 | 7 | 5 | 23 | 12 | 5 |
| Saves | 27 | 5 | 3 | 19 | 7 | 6 | 4 | 10 | 26 | 0 | 5 |
| Pause | 22 | 0 | 12 | 10 | 2 | 2 | 12 | 6 | 16 | 6 | 0 |
| Loadout | 13 | 3 | 5 | 5 | 2 | 4 | 4 | 3 | 3 | 10 | 12 |
| Stable | 9 | 0 | 0 | 9 | 0 | 0 | 0 | 9 | 1 | 0 | 9 |
| Settings | 7 | 0 | 0 | 7 | 0 | 0 | 3 | 4 | 4 | 0 | 7 |
| Packs | 3 | 2 | 1 | 0 | 1 | 1 | 0 | 1 | 3 | 0 | 3 |
| Title | 3 | 0 | 2 | 1 | 0 | 0 | 0 | 3 | 3 | 0 | 2 |
| All | 407 | 134 | 126 | 147 | 117 | 95 | 90 | 105 | 291 | 92 | 127 |

Three cases, as the table has them since the lead's mail of 8:30 AM MT. `settings/packs_from_pause_upright_phone` at 150%, `menu.settings.not_in_run`: `Not during a run. Open` / `Settings from the main menu.` stands today; the rule gives `Not during a run.` / `Open Settings from` / `the main menu.`, 1 more than the element's lines (the element's lines: 2). `level_up/hand_held_card_ipad` at 100%, `run.card.help_banish`: `Remove an item for this` / `run. You still choose.` stands today; the rule gives `Remove an item` / `for this run.` / `You still choose.`, inside the element's lines (the element's lines: 3). `outfitter/grid_scrolled_upright_phone` at 150%, `menu.store.achievement_task`: `Beat each of the 8 lords without a` / `revive. • 0 of 8` stands today; the rule gives `Beat each of the 8 lords` / `without a revive.` / `0 of 8`, inside the element's lines (the element's lines: 3). No line of the three ends on a little word or on a figure before its word.

Count 2, one word alone on a line of two, by point 17 whole. Texts on two lines with a line of one word: 805 | 1,089 | 1,255, 3,149 in all. Of them 2,633 are texts of two words (705 | 956 | 972) and 506 are texts of three words (95 | 130 | 281); (e) (10) governs those. In texts of four words or more a word stands alone in 10 (5 | 3 | 2), and in each it is a whole sentence, which stands by the sentence rule (`Revealed.` over `Buy it in the Store or Loadout.`, `Bleeds.`, `Chills.`). So the balance rule asks for another break in 0 texts of round 4's 3,913 layouts: MEASURED on these texts and rooms alone. The texts of three words in which the other break is more even, holds the width and ends its first line on no little word: 207 (18 | 40 | 149); they are no known items of the balance rule and are not in the list as `one word`; those in which the break parts a name that stands first are in it as `name first` (Count 3). Case: `pause/pause_build_computer` at 150%, `run.card.partner_evolve`, room 394.0 pt: `Evolves` / `with Whetstone` (140.0 and 289.2 pt) stands; `Evolves with` / `Whetstone` is 231.7 and 197.6 pt (MEASURED by me in the first run, 7:23 AM MT).

Count 3, a break parts a name of two words that stands first. Texts on two lines or more in which a break parts one of the five names: 79 (8 | 32 | 39). In 70 of them (7 | 24 | 39) the break after the name holds the width: the kind `name first` of the list, 11 strings in 53 layouts; 27 are drawn and in view, 33 are drawn and out of view, 10 are longest values alone. 61 are texts of the lead's seven strings; 9 more are 4 other strings of the same keys (`Attack` over `speed +17%` 3, `Attack` over `speed +4%` 2, `Mount` over `speed +2.5%` 3, `Touch` over `stick size` 1). With the name bound none takes a line more. In 9 the bound name does not hold the width: `menu.settings.touch_stick_size.label`, `Touch` over `stick size` as it stands, bound `Touch stick` over `size` at 105.6 pt in a room of 89.0 pt, 100%, upright phone, 1: `settings/group_controls_touch_upright_phone` at 100%; `menu.upgrades.up_attack_speed`, `ATTACK` over `SPEED` as it stands, bound `ATTACK SPEED` at 288.8 pt in a room of 259.0 pt, 125%, computer, 8: `buy_confirm/upgrade_rank_computer` at 125%, `refund_confirm/refund_computer` at 125%, `refund_confirm/refund_with_saved_run_computer` at 125%, `upgrades/focus_row_buy_computer` at 125%, `upgrades/forge_save_a_computer` at 125%, `upgrades/longest_value_computer` at 125%, `upgrades/short_gold_computer` at 125%, `upgrades/single_selected_computer` at 125%. The stat names, added after the lead's mail of 8:17 AM MT (point 17; proposed by me, taken by the lead at 8:30 AM MT), read from the rows `card.stat.` and `card.relic.` of the text file: `Chill stacks`, `Couched damage`, `Couched reach`, `Critical chance`, `Max health`, `Pickup range`, `Projectile speed`, `Spin speed`, `Sweep speed`. A break parts one in 71 texts (16 | 27 | 28). In 49 the break after the name holds the width: 49 more rows of the kind `name first` (14 | 15 | 20; `Couched damage` 41, `Projectile speed` 8; 32 are longest values alone, 17 in view). In 22 it does not: `Couched` over `damage +10%` (`card.stat.couched`) 2, `Couched` over `damage +100%` (`card.stat.couched`) 2, `Projectile` over `speed +100%` (`card.stat.proj_speed`) 1, `Projectile` over `speed +7%` (`card.stat.proj_speed`) 1, `PICKUP` over `RANGE` (`menu.upgrades.up_pickup`) 10, `Critical` over `chance` (`run.pause.stat_crit`) 4, `Pickup` over `range` (`run.pause.stat_pickup`) 2. A stat's name of three words (`Damage per pool`, `Extra shot damage`; PROPOSAL of Project Planner, 8:30 AM MT): no layout of round 4 lays a text with either name, 0 of the 61,358 texts the turn lays in the three sizes, drawn or longest. So no row, and no text where the name does not hold. UNKNOWN how they break: nothing lays them.

The joiner in the text file, counted and not made. With the five names bound in the twelve keys that hold them (a copy of the plan's text with the 182 edits; scripts `round4/turn5.py` and `round4/joiner7.py`), the lint over the 3,913 layouts lays 346 | 541 | 518 recorded texts that hold a name; 338 | 509 | 479 keep their lines word for word; its misses go from 0 | 0 | 1 to 1 | 8 | 1, the nine texts named above. The fit count of the 864 keys in their own rooms (`dk.measure --fit-all`, run 7:54 AM MT): misses 0 | 5 | 14 become 0 | 5 | 15 and one line more 0 | 19 | 73 becomes 0 | 19 | 72; the new miss is `menu.upgrades.up_attack_speed` at 150%, `ATTACK SPEED` as one word of 175.5 pt in its room of 150 pt. So no edit is made and the closing list stays at 182 edits. Taken by the lead at 8:05 AM MT: ten of the twelve keys hold everywhere with the name bound, `menu.upgrades.up_attack_speed` (two words, no other break) and `menu.settings.touch_stick_size.label` do not; the rule stays the breaker's, the build binds the names where the width holds, and the text list keeps one form of `Touch stick` in its four labels. `ATTACK SPEED` on the computer at 125% parts by the rule's own words, since no other break exists there.

Count 4, the words beside an icon: the picture does not show the breaker's lines (asked by the lead at 8:05 AM MT for `menu.resume.incompatible`). STATED in `research/round7/compose/compose.py`, `text_html`: `room_w=None if icon else w - pl - pr`. A text with an icon beside its words is given no room, so the tool hands it to no breaker and glues no pair, and the browser breaks it by itself; the lint lays the same text with the breaker. Of 227 drawn texts on two lines or more with an icon beside the words (30 | 88 | 109), the plain lines (no pairing, no turn, no sentence break) are not the breaker's in 140 (16 | 61 | 63), of 6 keys: `menu.land.level_lock` 1, `menu.resume.incompatible` 40, `menu.save.cannot_save` 7, `menu.save.other_tab` 13, `run.card.mutation_line` 76, `run.result.first_clear_bonus` 3. They are the kind `icon beside` of the list. `menu.resume.incompatible`: 40 texts; in 15 the picture's fourth line is `resumed.` alone (sideways phone at 125% 5, iPad at 150% 5, upright phone at 150% 5), where the breaker lays `This run is from an` / `older version of the` / `game and cannot` / `be resumed.`; seen by me at 8:08 AM MT in the picture of `main_menu/saved_unreadable_upright_phone` at 150%. The tool's own measures beside the pictures (the count of lines and the width of the text's box) agree with the plain lines in 135 of the 140; what the other 5 show is UNKNOWN to me. No row held the key before: it is one sentence on up to four lines, and the breaker's own lines never leave `resumed.` alone. PROPOSAL, mine: nothing to rule for the breaker; in the build one breaker lays every text, with an icon or without, and the 140 are known items of the pictures.

## 1. What `fit-all 0 | 5 | 14` counts

The keys of the text file whose longest value does not fit the room of its own row (width/size/lines, the Room cell) at Text size 100% | 125% | 150%. It reads no layout. Each line gives the room, then the lines the longest value takes at that size.

At 125% (5):

- `menu.land.boss_time`, room 44/16/1, 1 line at 125%
- `menu.loadout.equipped`, room 90/16/1, 1 line at 125%
- `menu.stable.equipped`, room 90/16/1, 1 line at 125%
- `menu.settings.choice.playstation`, room 100/16/1, 1 line at 125%
- `menu.remap.secondary`, room 134/26/1, 1 line at 125%

At 150%, those 5 and 9 more:

- `run.chest.choice_badge_evolve`, room 80/11/1, 1 line at 150%
- `menu.upgrades.up_xp`, room 150/16/1, 1 line at 150%
- `menu.store.owned`, room 90/16/1, 1 line at 150%
- `menu.store.achievement`, room 132/14/1, 1 line at 150%
- `menu.settings.choice.palette_default`, room 100/16/1, 1 line at 150%
- `menu.settings.choice.nintendo`, room 100/16/1, 1 line at 150%
- `menu.remap.primary`, room 134/26/1, 1 line at 150%
- `menu.glyph.arrows`, room 60/12/1, 1 line at 150%
- `card.weapon.knight_lance.rank3`, room 250/11/3, 5 lines at 150%

## 2. The sentence-end break for every text (`"sentence_first": true`)

- Each layout at its own Text size, the live code against the scratch code with the switch: 209 texts turn in 171 layouts, 30 keys (114 | 4 | 91 at 100% | 125% | 150%); 0 gain a line; lint misses 0 before, 0 after.
- Every layout read at all three sizes (a layout is made for one size, so most of these boxes are not the boxes of that size): 787 texts turn in 378 layouts, 50 keys (183 | 323 | 281); 0 gain a line; no lint miss comes or goes (0 new).

## 3. The line more (`"sentence_line_more": true`, `measure.line_cap`)

Only a text that carries the `break` key `sentence` may take it, up to the element's `lines` (the lead's mail of 9:58 PM MT).

- Texts that carry the key: 262 at each size, in 167 layouts.
- They gain a line: 2 | 4 | 17 at 100% | 125% | 150%, 23 texts in 15 layouts. No other text turns (0).
- Lint: 12 new misses, all `drawn` or `longest values` on these elements: the box was counted for the lines before. They go when the library counts the same way and the layouts are made again.

- 100%, `menu.save.incompatible`, `layouts/save_notices/incompatible_upright_phone.json`, 1 text: This save is from a newer version. / Update the game, or export the code to / keep it.
- 100%, `menu.save.unreadable`, `layouts/save_notices/unreadable_computer.json`, 1 text: This save is damaged and cannot be read. / Export the code to keep what is left, or play / without saving.
- 125%, `menu.save.incompatible`, `layouts/save_notices/incompatible_computer.json`, 1 text: This save is from a newer version. / Update the game, or export the code to / keep it.
- 125%, `menu.upgrades.refund_body`, `layouts/_example_parts/refund_ipad.json`, 1 text: You get 1,240 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
- 125%, `run.pause.restart_desc`, `layouts/_example_pause/restart_ipad.json`, 2 texts: You keep 624 gold. / No survival or / clear bonuses.
- 150%, `menu.abandon.body`, `layouts/abandon_confirm/abandon_and_ride_upright_phone.json`, 2 texts: You keep 266 gold. / No survival or / clear bonuses.
- 150%, `menu.abandon.body`, `layouts/abandon_confirm/abandon_upright_phone.json`, 2 texts: You keep 266 gold. / No survival or / clear bonuses.
- 150%, `menu.abandon.body`, `layouts/abandon_confirm/focus_cancel_upright_phone.json`, 2 texts: You keep 266 gold. / No survival or / clear bonuses.
- 150%, `menu.upgrades.refund_body`, `layouts/_example_parts/refund_upright_phone.json`, 1 text: You get 1,240 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
- 150%, `menu.upgrades.refund_body`, `layouts/refund_confirm/refund_upright_phone.json`, 1 text: You get 9,060 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
- 150%, `menu.upgrades.refund_body`, `layouts/refund_confirm/refund_with_saved_run_upright_phone.json`, 1 text: You get 2,260 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
- 150%, `run.pause.leave_end_desc`, `layouts/end_run_confirm/end_run_confirm_upright_phone.json`, 2 texts: You keep 468 gold. / No survival or / clear bonuses.
- 150%, `run.pause.restart_desc`, `layouts/_example_parts/restart2_upright_phone.json`, 2 texts: You keep 240 gold. / No survival or / clear bonuses.
- 150%, `run.pause.restart_desc`, `layouts/_example_pause/restart_upright_phone.json`, 2 texts: You keep 624 gold. / No survival or / clear bonuses.
- 150%, `run.pause.restart_desc`, `layouts/restart_confirm/restart_confirm_upright_phone.json`, 2 texts: You keep 468 gold. / No survival or / clear bonuses.

At each layout's own size alone: 7 texts gain a line in 5 layouts; lint misses 4:

- `layouts/_example_parts/restart2_upright_phone.json`, element `prompt line 1`, 3 lines drawn
- `layouts/_example_pause/restart_upright_phone.json`, element `prompt line 1`, 3 lines drawn
- `layouts/save_notices/incompatible_upright_phone.json`, element `incompatible notice`, 3 lines drawn
- `layouts/save_notices/unreadable_computer.json`, element `incompatible notice`, 3 lines drawn

## 4. The no-break spaces

47 strings hold a group; 43 are laid, 4 keep the plain blank. Kinds laid: 18 unit, 15 word, 9 progress, 1 rank.

Kept plain, each read with all 47 laid:

- `run.pause.restart_desc`: misses: 4 lines where 3 are allowed, `layouts/_example_pause/restart_computer.json` (an example layout) at its own 150%, with the longest value.
- `run.pause.leave_end_desc`: a line more (3 to 4) at 150% in `layouts/leave_prompt/leave_prompt_sideways_phone.json` and `layouts/leave_prompt/leave_save_failed_sideways_phone.json`, layouts made for 100%.
- `run.revive.subline`: a line more (3 to 4) at 125% in `layouts/revive_prompt/revive_prompt_ipad.json`, `..._sideways_phone.json` and `..._upright_phone.json`, layouts made for 100%.
- `menu.achievements.progress`: misses: 72 texts with the longest values at 100% in the `codex_achievements` layouts (the count of a row, one group wider than its box), and in the text file's own room at 150%.

With the 43 laid:

- Each layout at its own size: 7 texts turn in 5 layouts, 0 gain a line, 0 new lint misses.
  `menu.upgrades.refund_body`, `layouts/_example_parts/refund_ipad.json`, 150%: You get 1,240 / gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned. -> You get / 1,240 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
  `menu.upgrades.refund_body`, `layouts/_example_parts/refund_ipad.json`, 150%: You get 999,999 / gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned. -> You get / 999,999 gold back. / All upgrade ranks and / single purchases reset. / Weapons and looks / stay owned.
  `run.result.achievement_moved`, `layouts/_example_parts/results_sideways_phone.json`, 150%: Keeper of the Bestiary: 250,000 / of 250,000 -> Keeper of the Bestiary: / 250,000 of 250,000
  `run.result.achievement_moved`, `layouts/_example_parts/results_upright_phone.json`, 150%: Keeper of the Bestiary: 250,000 / of 250,000 -> Keeper of the Bestiary: / 250,000 of 250,000
  `card.stat.couch_time`, `layouts/chest/chest_war_chest_ipad.json`, 100%: Couches 0.2 / s sooner -> Couches / 0.2 s sooner
  `card.stat.couch_time`, `layouts/chest/chest_war_chest_ipad.json`, 100%: Couches 10.5 / s sooner -> Couches / 10.5 s sooner
  `run.chest.choice_uses_evolve`, `layouts/evolve_fuse_choice/choice_one_evolution_upright_phone.json`, 150%: Uses Horn of the / Long Winter at rank / 5. Gambler's / Bones stays. -> Uses Horn of the / Long Winter at / rank 5. Gambler's / Bones stays.
- Every layout read at all three sizes: 1,570 texts turn in 183 layouts, 12 keys; 0 gain a line; 0 misses on an element and size that did not miss before. Most of the turns are one-line labels in boxes made for 100% that broke in two before and now stand as one group.
- The text file's own rooms (fit-all): misses stay 0 | 5 | 14; no key gains or loses a line; the break turns in 9 keys: `card.stat.arc`, `menu.abandon.receipt`, `menu.codex.recipe_evolve`, `menu.main.land_line`, `menu.map.lock_place`, `run.chest.choice_uses_evolve`, `run.defeat.ring_heading_lord`, `run.result.achievement_moved`, `run.result.weapon_price`.

The groups laid (the blanks of the group become U+00A0):

- `run.hud.level`: `Level {run_level}` (word)
- `run.card.rank_change`: `Rank {from}` (word)
- `run.card.fallback_gold_text`: `{amount} gold.` (unit)
- `run.card.tool_skip_xp`: `+{xp} XP` (unit)
- `run.chest.rank_change`: `Rank {from}` (word)
- `run.chest.choice_uses_evolve`: `rank 5.` (word)
- `run.pause.item_rank`: `Rank {rank}` (word)
- `run.pause.restart_kept`: `{amount} gold` (unit)
- `run.result.damage_dps`: `{dps} DPS` (unit)
- `run.result.weapon_price`: `{price} gold.` (unit)
- `menu.main.land_line`: `Level {level}` (word)
- `menu.resume.level`: `Level {level}` (word)
- `menu.abandon.body`: `{amount} gold.` (unit)
- `menu.abandon.receipt`: `{amount} gold` (unit)
- `menu.map.lock_place`: `Level 10` (word)
- `menu.upgrades.rank`: `Rank {rank} of 5` (rank)
- `menu.upgrades.single_revive_desc`: `{pct}% health.` (unit)
- `menu.upgrades.refund_body`: `{amount} gold` (unit)
- `menu.stable.trigger_2`: `rank 3.` (word)
- `menu.codex.recipe_evolve`: `rank 5` (word)
- `menu.codex.recipe_fuse`: `rank 5` (word)
- `menu.codex.hint_evolve`: `rank 5` (word)
- `menu.codex.hint_fuse`: `rank 5,` (word)
- `menu.codex.found_where`: `Level {level}` (word)
- `menu.codex.rank_note`: `Rank 5` (word)
- `menu.settings.choice.delay_s`: `{s} s` (unit)
- `card.stat.arc`: `+{deg} degrees` (unit)
- `card.stat.root`: `+{s} s` (unit)
- `card.stat.bleed`: `+{s} s` (unit)
- `card.stat.rot`: `+{s} s` (unit)
- `card.stat.lasts`: `+{s} s` (unit)
- `card.stat.couch_time`: `{s} s` (unit)
- `card.stat.recharge`: `{s} s` (unit)
- `card.relic.trolls_heart.mend`: `{s} health` (unit)
- `run.card.queue`: `{from} of {to}` (progress)
- `run.boss.phase`: `{phase} of {phases}` (progress)
- `run.result.achievement_moved`: `{done} of {count}` (progress)
- `run.defeat.ring_heading_lord`: `{phase} of {phases}` (progress)
- `menu.codex.bestiary_count`: `{met} of {met_total}` (progress)
- `menu.codex.phases`: `{phase} of {phases}` (progress)
- `menu.achievements.count`: `{granted} of {total}` (progress)
- `card.mutation.stage`: `{n} of 3` (progress)
- `achievement.progress`: `{done} of {count}` (progress)

PROPOSALS of the text tools builder, for the lead to rule:

- `health` and `degrees` are taken as units.
- The blank after `Phase`, `Stage` and `LEVEL` (`menu.land.level`) stays plain: the mails do not name them. The figures of `Phase 3 of 3` and `Stage 2 of 3` are laid as a progress.
- `achievement.progress` is laid and its twin `menu.achievements.progress` is not.
- `menu.abandon.body` is laid; `run.pause.leave_end_desc` and `run.pause.restart_desc` carry the same sentence and are not.

## 5. The dash form of the progress

`menu.store.achievement_task` holds its no-break spaces already (MEASURED by me in `research/round7/compose/dk/strings.py`). The picture breaks after the dash all the same: STATED, the lead's mail of 10:02 PM MT and the Codex writer's of 10:10 PM MT; I have not opened the picture. MEASURED by me in Chromium 159.0.8154.6 at 10:06 PM MT (24 cases: four strings, two styles, three rooms): the browser ends a line after an en dash or a hyphen even where a no-break space follows (12 cases of 12); `measure.wrap` says the same lines, so the lint is right. With a word joiner (U+2060) after the dash the group holds in all 6 cases. The width of the joiner in the browser: UNKNOWN, not read. PROPOSAL: `strings.fill` puts the joiner after a dash that a no-break space follows, and `dk/measure.py` counts it; not built.

## 6. Checks on the scratch state, after the last change

- `check_edits.py` on a fresh copy of v0: OK, 164 edits over 9 files (TX-128 to TX-164 are new; 6 of the no-break rows are changed inside an earlier edit).
- The text file of the copy: 1,207 lines, 49 rows hold U+00A0, 63 marks. `check_text.py` and the gate `dk.tests.check_text_real`: ERRORS none.
- Six tests with no browser, each exit 0 and no FAIL line: `test_sentence_break`, `test_strings`, `test_grow_cap`, `test_own_words`, `test_tab_room`, `test_tab_rule`.
- `test_sentence_break --browser`, one run through the slot, 10:12 to 10:14 PM MT: Chromium 159.0.8154.6, 10,685 glued strings drawn, breaks that differ 0, largest difference in a line's width 1.282 pt, PASS.
- Fit-all: 0 | 5 | 14.
- Lint, every layout at its own size, with the 43 laid: 0 misses with `"sentence_first"` alone; 4 with `"sentence_line_more"` too (the four of part 3).

Sums of the scratch state (md5):

- the text file with the 164 edits: 11236de529f8c7061d6104d735dcc62a
- `dk/strings.py`: 116e01b603261d86bffc865341899d6a
- `dk/measure.py`: 1c5638ce0ed53a01606314c707742b7a
- `dk/tests/test_sentence_break.py`: 2860864abf0850faf31680b605f1f321
- `dk/tests/test_strings.py`: 02603a3b4c361e34ece17ebc527a5c6a
- `edits.json`: 971294b58286bc97140399756776f0a3
- `make_later.py`: 72eec1459673eb844c822c1fe8c5a331
