# Round 4 in scratch: the line rule in its wider reach, `even=`, `longest_key`, the tab LOOK

Text tools builder, 2:21 AM MT, Dec 2, 2026 (clock read). This file takes the place of its state of 1:35 AM MT. It is built
on the lead's mails of 1:16 AM MT, Dec 2, 2026 (point 2, (a) to (h)) and of 1:52 AM MT, Dec 2, 2026 (points 1 to 6);
PROPOSALS of Project Planner where they go past mine. Nothing here goes live before the lead names the minute.

## Head. The state after the lead's mail of 3:05 AM MT, Dec 2, 2026

Text tools builder, 3:36 AM MT, Dec 2, 2026 (clock read). This head governs wherever the parts below differ: they hold the
state of 2:21 AM MT. All of it is in scratch; the live pair is the frozen one (`dk/measure.py`
64503392d612485a23d2bbcc0597b5da, `dk/strings.py` dbf82da97d761dd492c014a149199c05, MEASURED by me, 3:34 AM MT).

The pair: `dk/measure.py` 934a860806393c29b8ac3b006636653d, `dk/strings.py` dc9c1034570dea68cb40622561c07cd8.
`round4.diff` (9ae25c08065fdf615a9de97dd3c0aa20) turns the frozen pair and the live `dk/tests/test_sentence_break.py`
and `dk/tests/test_tab_rule.py` into it (MEASURED by me, 3:35 AM MT, by patching copies: the four md5s agree, the tests
0d117758416bb44fb94bbf79fbe85b0f and a5e7b066cb7f027d3a9255f4288a80f1). New tests beside it: `test_line_rule.py`
daad6c6c868497c43ade6346f1c06711, `test_longest_key.py` a01e70bf7f4777a0a2ec5e7c296f0658.

### Ugly parts first

1. Point 7 leaves a word alone on a line in every text it moves on round 3's layouts: 41 of 41 (`Dread` /
   `Siege-Breaker Ogre`, `Judgement` / `Halberd-Cross`, `Fox` / `Plunder-Rider`). No other turn of the pair may do that,
   and the lead's point 2 of the same mail says a turn adds no fault. The two pull apart; I did not choose. Built as
   point 7 says, with a switch (PROPOSAL, mine): `rules.json` `"hyphen_whole": false` leaves the hyphened word to the
   breaker; no key keeps it whole. My recommendation: keep it whole, a name cut at its hyphen reads worse than a first
   word alone.
2. The lead's point 1 names `Horn of the` / `Long Winter at rank 5` as the breaker's lines. Those are the turn's lines
   (MEASURED by me, part 0 item 2 below). I built the sentence of the ruling, not the example: the turn is not taken and
   the breaker's `Horn of the Long` / `Winter at rank 5 with` / `Gambler's Bones` stand.
3. I first built point 1 inside the even break too. It parted `Long Winter` in `run.chest.choice_uses_evolve`
   (`Uses Horn of the Long` / `Winter at rank 5.`, 5 texts) and failed `dk.tests.test_sentence_break` (wrong 96,
   3:29 AM MT). Taken out at 3:30 AM MT: the even break is as the frozen code has it there (`Uses Horn of the` /
   `Long Winter at rank 5.`). Point 1 lives in the turn of the breaker's lines alone.
4. Point 6 changes no line on round 3's layouts: the one layout that needs it carries `lines` 3, and the mark gives four
   lines only where the box says four. The Lessons writer has the lines and the ask (my mail of 3:35 AM MT; I wrote
   3:36 in it before reading the clock).
5. Point 8 makes the lint lay fewer texts: 210 of the frozen run's 59,495 are not laid now (seven deeds, 30 texts each,
   the form with `250,000`). So the count of turned texts is on 59,285 texts, not on the 59,495 of 2:21 AM MT.
6. The mark of point 6 and the joiner of `carry on` stand in the scratch `dk/strings.py`, not in the text file. The
   text file needs both edits; they are not in my list of edits yet.

### What is built, by the points of that mail

| Point | State | What |
|---|---|---|
| 1 | in | A turn made for a name alone (the trial of two capitals without the line rule) starts no new line after a little word inside a name of the catalogue. `_turn` in `dk/measure.py`. |
| 2, 3 | as built | Nothing changed. |
| 5 | as built | Whole names come before the line rule. |
| 6 | in | `run.teach.first_chest` is marked (`strings.SENTENCE_LINES`; the text file's row may carry the words `Each sentence starts a line` in its Fills cell instead). `by_sentence()` starts each sentence on a new line where that makes more lines than the breaker's, no more than `max_lines`, no line wider than the room. |
| 7 | in, with a switch | A word joiner goes after a hyphen between two letters inside a name of the catalogue, where the lines then differ, the count of lines is kept and no line is wider than the room. `broken()` in `dk/measure.py`. |
| 8 | in | `strings.key_longest()` gives a deed's task line the deed's own target. |
| 9 | answered | See below. Nothing built. |

### Counts on round 3's layouts (MEASURED by me, 3:30 to 3:34 AM MT, after the last change)

Frozen pair against this pair, 3,841 layouts, each at its own Text size (1,272 | 1,282 | 1,287 at 100% | 125% | 150%).

| Count | All | 100% | 125% | 150% |
|---|---|---|---|---|
| Texts laid | 59,285 | 11,871 | 23,776 | 23,638 |
| Turned (the lines differ) | 1,114 in 705 layouts | 352 in 197 | 364 in 250 | 398 in 258 |
| of them by point 7 | 41 in 29 layouts | 9 | 12 | 20 |
| No way: a line still ends on a little word | 551 in 425 layouts | 109 in 94 | 172 in 136 | 270 in 195 |
| No way: a line still ends inside a name | 3,418 in 1,341 layouts (2,839 all capitals) | 969 | 1,115 | 1,334 |
| Count of lines changed | 0 | 0 | 0 | 0 |
| MISS lines before, after, that change | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 | 0, 0, 0 |
| A turn adds a line that ends on a little word | 4 | 1 | 3 | 0 |
| A turn adds a line end inside a name | 7 | 0 | 2 | 5 |
| A word alone on a line that was not alone | 41 | 9 | 12 | 20 |

- The 4 that add a little word (the other 4 of the 13 of 2:21 AM MT; the 9 of `menu.codex.recipe_evolve` are gone by
  point 1): 2 of `menu.codex.recipe_fuse` at 125% (`Knight's Lance and` / `Iron Bulwark, both at rank 5`, was `and Iron` /
  `Bulwark,`); 1 Bestiary text with no key at 125% on the sideways phone (`Once sergeant-at-arms to` / `Castellan Vane, he
  still drills`); 1 of `run.chest.choice_uses_fuse` at 100% on the iPad (`Uses Horn of the Long Winter and` / `Horn of the
  Long Winter. One weapon slot is freed.`). Each keeps a name whole.
- The 7 that add a line end inside a name: the 5 of `run.card.banish_new` (ruled to stand) and 2 of `run.boss.escaped` by
  point 7 (`Dread` / `Gold-Thief on` / `a Sand Strider` / `got away.`, was `Dread Gold-` / `Thief on a` / `Sand Strider` /
  `got away.`; the line end after a hyphen was never counted).
- Point 7 by name: `Siege-Breaker` 19, `Halberd-Cross` 14, `Skull-Banner` 3, `Plunder-Rider` 2, `Gold-Thief` 2,
  `Powder-Badger` 1. By key: `menu.land.boss_row` 25, `menu.codex.attack_name` 14, `run.boss.escaped` 2. A line still ends
  after a hyphen in 30 texts (7 | 13 | 10): the whole word does not hold the room on the same count of lines, or the word
  is no name of the catalogue (`sergeant-at-arms`, `half-tusker`).
- The lint on each set with this pair: exit 0, 0 MISS (as drawn: 32 | 80 | 131 texts keep a line that ends on a little
  word, 671 | 800 | 873 a line that ends inside a name).
- `TURNED.tsv` (bd2a746dd8e43873af571e570159ba76): the 1,114 rows.

### Checks after the last change (MEASURED by me, 3:30 to 3:34 AM MT, scratch)

- `dk.tests.test_line_rule --browser`: exit 0, wrong 0. 14,912 cases, turned 5,213; 56 turns add a line that ends on a
  little word, 6 part one name more; point 7 in that sweep: 30 cases, 26 leave a word alone, 9 gain a little-word end.
  The 47 names of the catalogue with a hyphen inside a word, 6,768 cases: the breaker ends a line inside the word in
  1,444, the word stays whole in 724. Chromium 159.0.8154.6: 1,535 turned texts drawn, breaks that differ 0 (0.019 pt).
- `dk.tests.test_sentence_break --browser`: exit 0, wrong 0. 13,328 glued strings drawn, breaks that differ 0 (1.282 pt).
- `test_strings`, `test_joiner`, `test_grow_cap`, `test_own_words`, `test_tab_room`, `test_tab_rule`,
  `test_longest_key`, `test_pair_last`: each exit 0.

### Point 9, answered (MEASURED by me on round 3's layouts with this pair)

- `Take` alone on a first line (`run.chest.not_now_helper`, 5 texts at 150%, `small_dim` 21 in 158 pt): not turned.
  `Take ranks instead.` is 192.5 pt wide, so the sentence takes two lines, and the pairing of the last two words gives
  `Take` / `ranks instead.`; without the pairing it is `Take ranks` / `instead.`. No turn of the pair mends either.
- `on a` / `Sand Strider`: turned to `Dread Gold-Thief` / `on a Sand Strider` in `run.boss.bar_name` (14 texts in each
  set), `run.boss.dread_name` (2 in each set) and `run.defeat.ring_heading` (1 at 125%, 1 at 150%). Not turned where the
  second line would be wider than the room: `run.boss.escaped`, `Dread Gold-Thief on a` / `Sand Strider got away.` (2 at
  100%, 16 in 174 pt, the line would be 200.5 pt; 4 at 150%, 24 in 271 pt and 30 in 372 pt, 300.7 and 375.9 pt) and
  `run.defeat.ring_heading_lord` (1 at 150%, `heading` 24 in 311 pt, 344.9 pt).
  Added 3:38 AM MT, from the same records (MEASURED by me): the turn is also taken in `run.boss.escaped`
  (`Dread Gold-Thief` / `on a Sand Strider got away.`, 6 texts at 125%, 2 at 150%) and in
  `run.defeat.ring_heading_lord` (1 at 125%). So 59 texts are mended and 9 are not: the 7 above, and 2 of
  `run.boss.escaped` at 150% (24 in 174 pt), where point 7 gives `Dread` / `Gold-Thief on` / `a Sand Strider` /
  `got away.` and a line still ends on `on`.

## 0. Ugly parts first

1. My first run on round 3's layouts (2:01 AM MT) was wrong: the runs I took for the frozen code had loaded the scratch
   code, so they showed 0 texts turned. Found by me before anything of it was mailed. Run again from the frozen copy's
   own folder; each run now prints the md5 of the `measure.py` it loaded (64503392 before, 79303c34 after).
2. On round 3's layouts 13 turns add a line that ends on a little word. My report of 1:36 AM MT said 0 on the layouts;
   that was my copy of 9:53 PM MT. The 13 (MEASURED by me, 2:16 AM MT):
   - 9, `menu.codex.recipe_evolve` at 150% on the two phones: `Horn of the Long` / `Winter at rank 5 with` /
     `Gambler's Bones` becomes `Horn of the` / `Long Winter at rank 5` / `with Gambler's Bones`. No way keeps the name
     whole there, so the two capitals rule: the name is parted either way and `the` now ends a line.
   - 2, `menu.codex.recipe_fuse` at 125%: `Knight's Lance and` / `Iron Bulwark, both at rank 5` (was `and Iron` /
     `Bulwark,`).
   - 1, a Bestiary text with no key at 125%: `Once sergeant-at-arms to` / `Castellan Vane, he still drills` (was
     `to Castellan` / `Vane,`).
   - 1, `run.chest.choice_uses_fuse` at 100% on the iPad: `Uses Horn of the Long Winter and` / `Horn of the Long
     Winter. One weapon slot is freed.`, the line the lead's mail expects.
   PROPOSAL (mine), not built: where no way keeps a name of the catalogue whole, a turn made for that name alone is
   not taken if it ends a line on a little word of the same name; the breaker's lines stand. Why: the name stays
   parted and a second fault comes in. It would touch the 9 texts of `menu.codex.recipe_evolve` and no other row here.
3. On round 3's layouts 5 turns part one name of the catalogue in two places where it was parted in one:
   `run.card.banish_new` (2 at 125%, 3 at 150%), `Remove Black and` / `white dye, quartered` / `from choices for` /
   `this run.` becomes `Remove Black` / `and white dye,` / `quartered from` / `choices for this run.` No way keeps the
   name whole there; the line rule frees `and` and `for`. It is the order of the trials as ruled.
4. `run.ctrl.lost_body`, with the joiner: 2 of its 24 texts on round 3's layouts (125%, the iPad, `small_bold` 25 in
   308 pt) still end the first line on `or`: `Connect it again, or` / `carry on with keys, mouse` / `or touch. The run
   waits` / `until you press a button.` Neither form of the lead's mail holds there on four lines (`Connect it again,
   or carry on` is 333.2 pt wide, `mouse or touch. The run waits` 352.5 pt; MEASURED by me, 2:21 AM MT). 4 more (125%,
   the computer and the upright phone) are neither form and have no fault: `Connect it again, or carry on with` /
   `keys, mouse or touch. The run` / `waits until you press a button.`, the frozen code's lines.
5. PROPOSAL (mine), built: a little word that a no-break space joins to the word before it is not a little word at a
   line's end. Why: the lead's mail says `Connect it again, or carry on` / `with keys, mouse or touch.` passes; without
   it the tool turned that line away in 4 texts and counted 14 as kept with no way. `carry on` is the one such pair
   in the text file today (MEASURED by me, 2:21 AM MT, 861 keys).
6. The joiner of `carry on` is in the scratch `dk/strings.py` alone (the NO-BREAK table, cited to the 1:52 AM mail,
   point 4). The text file is not edited.
7. In the sweep of `dk.tests.test_line_rule`, 94 of 5,231 turns add a line that ends on a little word and 6 part one
   name more, each where no whole way holds (the order of the trials).
8. The live files were not the frozen ones from 1:13:57 to 1:36:04 AM MT (written in place by mistake by the layout
   library builder, STATED by its mail of 1:39 AM MT; put back by the lead). MEASURED by me, 2:19 AM MT: the live
   `dk/measure.py` is 64503392d612485a23d2bbcc0597b5da and `dk/strings.py` dbf82da97d761dd492c014a149199c05, the
   frozen pair. Round 3's snapshot is of 1:09:12 AM MT, before it (STATED by
   `research/round7/lead/farm/r3/SNAPSHOT.txt`, line 1).
9. MEASURED by me, 1:03 AM MT, on the live code of that minute: `dk.tests.test_sentence_break` exits 1 with 10,019
   fails, all one check; the fault is the test's (taken by the lead). Cured in scratch.
10. I ran `dk.tests.test_fit_layout` in scratch outside the slot by mistake before 1:09 AM MT. No browser ran.

## 1. The line rule

`dk/measure.py`. `LITTLE` is the thirteen words of (g): `a`, `an`, `the`; `and`, `or`, `but`; `of`, `to`, `at`, `in`,
`on`, `by`, `for` (the word alone, any case; not one a no-break space joins to the word before it).

A name (`_name_cuts`, one meaning in the even break, the turn and the lint; the 1:52 AM mail, points 2 and 3): a name
of the catalogue of two words or more as it stands in the text, little words and commas inside it; or two words in a
row that both begin with a capital letter, unless the first ends a sentence or ends on a comma, a semicolon or a
colon. How the tool knows a name of the catalogue: it looks for every name of two words or more that
`strings.names` reads from `game-plan/GAME-PLAN-catalogue.md` in the words, the longest first, as whole words (391
names, MEASURED by me, 2:21 AM MT). A fill needs no mark.

The order of the trials (`_trials`), the same in `_even` and `_turn`: whole names with the line rule; whole names
alone; two capitals with the line rule; two capitals alone; the line rule alone; in `_even`, neither.

(a) Inside the even break (`_even`): the ways it may choose are cut down to those of the first trial that has any.

(b) to (f) Words that keep the breaker's lines (`_turn`): one sentence, a part the even break does not turn, and a text
with no sentence-end break. The lines are turned only where a line of the breaker's ends on a little word or inside a
name (ruled: a name parted is turned in every text on two lines or more, little word or none). Same count of lines,
every line inside its room. Of the ways that hold, the one that moves the fewest words; of equals, the one whose
first moved word stands earliest. No way leaves one word alone on a line unless the breaker has that same line. Where
none holds the breaker's lines stand, with no MISS and no LOOK: the lint counts them in one line that begins
`The line rule: `. The pairing of the last two words stands.

No new switch: both ride with `sentence_even`, and `even=False` turns the even break and both lines off together.

Left to the breaker, as in `_even`: words with a separator dot, a text all in capitals, and lines where the breaker
ends a line after a hyphen inside a word.

The rule in words for a build chat: `research/round7/reports/text_tools_builder/NO-BREAK.md`, part 0.6.

## 2. `even=`

`broken(..., even=None)` passes `even` to `by_sentence`; `None` reads `rules.json` as before. The lint passes
`bool(RJ.get('sentence_even'))`. Owed by the tool: the same value at its call of `broken` (release 6).

## 3. `longest_key`

`measure.longest_as(key, other, style, size)` gives `(words, None)` or `(None, why)`. The lint: where an element carries
`"longest_key"`, `--longest` fills the blanks of its `text_key` with the bound of the named key, in order.
MEASURED by me in scratch, 1:05 AM MT, Dec 2, 2026 (`dk.tests.test_longest_key`, 13 checks, exit 0): `run.chest.gold` alone
`+9,999`, 170.2 px at `number_gold` 56; with `"longest_key": "run.hud.gold"` `+99,999`, 201.0 px.
The lint needs no more than the `KEY_LONGEST` row for the chest's own bound.

PROPOSALS (mine), each a MISS in the lint: a named key with no bound of its own; a count of blanks that differs; the
key on an element with no `text_key`. A key that is not in the text file is the MISS an unknown `text_key` is. Why: a
box laid for a bound that is not there is laid for nothing.

## 4. The tab LOOK

The line to look at counts each tab's own `pad` where it is more than the rule's least, as the MISS beside it does.
`dk.tests.test_tab_rule`: 52 sets, exit 0 (four new sets a shape).

## 5. Counts on round 3's layouts

MEASURED by me, 2:03 to 2:16 AM MT, Dec 2, 2026, on `research/round7/lead/farm/r3/layouts/t100`, `t125`, `t150` (1,272,
1,282 and 1,287 files), each layout at the Text size it carries, texts as the lint lays them with `--longest`, all
three switches on. Before: the frozen code (`dk/measure.py` 64503392d612485a23d2bbcc0597b5da). After: this scratch
(`dk/measure.py` 79303c34214445b172ed520948735b52). The table of 1:35 AM MT on my copy of 9:53 PM MT is older and is not kept here.

| What | 100% | 125% | 150% | All |
|---|---|---|---|---|
| Texts | 11,941 | 23,846 | 23,708 | 59,495 |
| On two lines or more | 2,353 | 2,754 | 3,194 | 8,301 |
| Turned, texts | 356 | 362 | 401 | 1,119 |
| Turned, layouts | 193 | 246 | 255 | 694 |
| Of them: a line ended on a little word | 351 | 350 | 384 | 1,085 |
| Of them: a name parted, no little word | 5 | 12 | 17 | 34 |
| The count of lines changes | 0 | 0 | 0 | 0 |
| Lint MISS lines, before and after | 0 and 0 | 0 and 0 | 0 and 0 | 0 and 0 |
| Lint MISS lines that change | 0 | 0 | 0 | 0 |
| A turn that adds a line ending on a little word | 1 | 3 | 9 | 13 |
| A turn that parts one name more | 0 | 2 | 3 | 5 |
| A word alone on a line that was not alone before | 0 | 0 | 0 | 0 |
| A line ends on a little word, before: texts (layouts) | 470 (262) | 517 (324) | 654 (382) | 1,641 (968) |
| The same, after, no way: texts (layouts) | 121 (94) | 173 (137) | 285 (195) | 579 (426) |
| A line ends inside a name, before | 989 | 1,130 | 1,349 | 3,468 |
| The same, after: texts (layouts) | 969 (380) | 1,115 (446) | 1,334 (515) | 3,418 (1,341) |
| Of those after: every word begins with a capital (left to the breaker) | 805 | 954 | 1,080 | 2,839 |
| Texts the comma moves inside the even break (point 2) | 0 | 0 | 0 | 0 |

The lint itself (`python3 -m dk.measure --fit-layout <the set's files> --longest`, in scratch, 2:13 to 2:16 AM MT):
exit 0 and 0 MISS lines on each set. Its own count, of the texts as drawn: 32 texts in 19 layouts keep a line that
ends on a little word and 671 in 302 a line that ends inside a name (100%); 80 in 66 and 800 in 347 (125%); 131 in
117 and 873 in 428 (150%).

The even break counted both ways on the frozen code (`sentence_even` on against off, the same layouts): it turns 50,
78 and 77 texts in 49, 71 and 67 layouts (205 in 187); the count of lines changes in 0; MISS lines 0 with it off, 0
that change.

The state mailed at 1:36 AM MT (`dk/measure.py` f9b3695798f3b8ca998c0b827b85be5f) against this scratch, same layouts:
the lines differ in 49 texts and no other: 39 where a name of the catalogue is now kept whole, 10 of
`run.ctrl.lost_body`. So where no whole way holds, the result of 1:36 AM MT stands.

Every turned text is a row of `research/round7/reports/text_tools_builder/round4/TURNED.tsv` (1,119 rows, sorted by the
little word that ended a line; 63 keys, and 54 rows with no key): the word, the key or `no key`, the layout, the Text
size, the lines before, the lines after, the words that changed line, the element. By word: `or` 294, `in` 180, `the`
119, `a` 111, `and` 109, `of` 90, `for` 60, `at` 40, `on` 21, `to` 14, two or three words at once 40; `(name)` 39 (no
little word freed: the turn is for a name), `(joiner)` 2 (`carry on`).

`run.ctrl.lost_body` on the eight layouts of `controller_lost` (two states, four shapes), at each Text size:

| Text size | Shape | Lines |
|---|---|---|
| 100% | computer, upright phone | `Connect it again, or carry on` / `with keys, mouse or touch.` / `The run waits until you press a button.` |
| 100% | iPad, sideways phone | `Connect it again, or carry on` / `with keys, mouse or touch.` / `The run waits until` / `you press a button.` |
| 125% | computer, upright phone | `Connect it again, or carry on with` / `keys, mouse or touch. The run` / `waits until you press a button.` |
| 125% | iPad | `Connect it again, or` / `carry on with keys, mouse` / `or touch. The run waits` / `until you press a button.` |
| 125% | sideways phone | `Connect it again, or carry on` / `with keys, mouse or touch.` / `The run waits until` / `you press a button.` |
| 150% | computer, upright phone | `Connect it again, or carry on` / `with keys, mouse or touch.` / `The run waits until` / `you press a button.` |
| 150% | iPad, sideways phone | `Connect it again,` / `or carry on with` / `keys, mouse or touch.` / `The run waits until` / `you press a button.` |

`carry on` is parted in none of the 24.

The `in` and `on` rows (12 keys, and 3 rows with no key), read by me again: none tears the word from its verb. They read
as a phrase that opens with the word (`in one run.`, `in the Bestiary.`, `in another tab`, `in every run.`, `in this
chest`, `in Upgrades at any time.`, `on this level`, `on this device.`, `on other devices`, `on every level.`, `in silent flanking packs,`, `on rusted spurs.`).

Sweeps, each exit 0 after the last change (2:16 to 2:19 AM MT):
- `dk.tests.test_line_rule`: 410 strings of three words or more, 3 faces, 13 rooms of 120 to 600 pt, pairing on and
  off: 14,960 cases on two lines or more; turned 5,231; of 8,786 that keep the breaker's lines, turned 2,342; a second
  count that tries every way agrees in 8,360 and is not tried in 426 (more than 20,000 ways). A name of the catalogue
  kept whole: `run.chest.choice_closes_both` in 57 rooms, `run.chest.choice_uses_fuse` in 46. `carry on`: parted in 0
  of 294 cases; it ends a line in 72, never counted as a little word.
- `dk.tests.test_sentence_break`: a sentence-end break in 21,472 cases; the even break turns 10,848; against the even
  break without it the line rule turns 4,837 and frees 5,953 lines of a little word at their end.
- Chromium 159.0.8154.6, by the priority lane, 2:16 to 2:19 AM MT, nothing written under the live `out/` or
  `layouts/`, no picture made: 1,183 turned texts of the breaker, breaks that differ 0, largest difference in a
  line's width 0.019 pt; 13,328 glued strings of the sentence test, breaks that differ 0, largest difference 1.282 pt.

## 6. Files

Scratch, to go live at the lead's word: `dk/measure.py` 79303c34214445b172ed520948735b52, `dk/strings.py`
0272c3300f0e0d8abeac880b63e351a3, `dk/tests/test_sentence_break.py` a08c34a39fe69c8c983dbade86ab2de8,
`dk/tests/test_tab_rule.py` a5e7b066cb7f027d3a9255f4288a80f1, `dk/tests/test_longest_key.py`
39203f95f30d36e6987a50ba14bf315d (new), `dk/tests/test_line_rule.py` f16b612d29d7c3f18d8d91fc1bc72349 (new).
Kept here against the loss of the scratch: `research/round7/reports/text_tools_builder/round4/round4.diff`
(70503d680c34280f890c7d2ae805f3e0; `dk/measure.py` and `dk/strings.py` against the frozen pair, the two tests against
the live tests; applied to the frozen pair it gives the two md5s above, MEASURED by me, 2:19 AM MT) and the two new
tests beside it. `round4/TURNED.tsv` is 895b05b73c52f5485c0d0c5701912595.

Checks run after the last change, in scratch, each exit 0: `test_sentence_break` (with the browser), `test_line_rule`
(with the browser), `test_strings`, `test_joiner`, `test_grow_cap`, `test_own_words`, `test_tab_room`, `test_tab_rule`,
`test_longest_key`, `test_pair_last`.
