#!/usr/bin/env python3
"""Builds the head of the new section of game-plan/LEAD-RULINGS.md (rows LR333 to LR477).
Brandon's words are never typed here: message 42 is cut from the head of the section above (line 312 of the
file on main), message 45 is read from his_words_nov30.json. The five shared rules are read from RULINGS-6.md
lines 29, 30, 107, 108, 109 and only their short names and path forms are rewritten (each rewrite is listed)."""
import json, re, sys, pathlib
LEAD = pathlib.Path('/home/user/workspace/dk_decisions/round7/lead')
cur = pathlib.Path('/tmp/LEAD-RULINGS.cur.md').read_text().split('\n')
l312 = cur[311]
m = re.search(r'Nov 30, 2026: ("Just a heads up.*?finished!")', l312)
assert m, 'message 42 not found on line 312'
q42 = m.group(1)
hw = json.load(open(LEAD/'integrate2/his_words_nov30.json'))
q45 = '"' + hw['m45'] + '"'
r6 = (LEAD/'RULINGS-6.md').read_text().split('\n')
rules = {'PN': r6[28], 'DR': r6[29], 'WL': r6[106], 'BN': r6[107], 'FX': r6[108]}
for k, v in rules.items():
    assert v.startswith('- ' + k + ' ('), (k, v[:40])
# rewrites: (old, new, how many times it must occur over the five rules together)
REWRITES = [
    ('(`SCREENS-run.md:892`)', '(`game-plan/SCREENS-run.md` line 892)', 1),
    ('(`GAME-PLAN-text.md:156` and `:157`)', '(`game-plan/GAME-PLAN-text.md` lines 156 and 157)', 1),
    ('(`SCREENS-menus.md:477`)', '(`game-plan/SCREENS-menus.md` line 477)', 1),
    ('`KIT-GAP-RULINGS.md:19`', '`research/round7/lead/KIT-GAP-RULINGS.md` line 19', 1),
    ('(LR102, `LEAD-RULINGS.md:159`)', '(LR102, line 159 of this file)', 1),
    ('practice M7 is the strongest finding of the file', 'question M7 of the practice file (`research/round7/reports/menu_practice_reader/practice.md`) is its strongest finding', 1),
    ('serves Title, Main and Pause (M21)', 'serves Title, Main and Pause (LR398)', 1),
    ("the only gold number is the run's (R23)", "the only gold number is the run's (LR356)", 1),
    ('it stands outside the prompt (R32)', 'it stands outside the prompt (LR365)', 1),
    ('(exact rules H7)', '(exact rule H7 of `game-plan/GAME-PLAN-exact-rules.md`)', 1),
    ('`Take over` (H6)', '`Take over` (exact rule H6)', 1),
    ('It never takes focus (I7)', 'It never takes focus (exact rule I7)', 1),
]
allr = '\n'.join(rules[k] for k in ('PN', 'DR', 'WL', 'BN', 'FX'))
log = []
for old, new, n in REWRITES:
    c = allr.count(old)
    assert c == n, (old, c)
    allr = allr.replace(old, new)
    log.append(f'{old}  ->  {new}')
head = f'''## Rulings of Nov 30, 2026, 10:12 AM to 4:57 PM MT: the questions about the screens, the title word, where a danger mark is painted, which attacks get one, and the way out

These rulings were made on Nov 30, 2026, between 10:12 AM and 4:57 PM MT, after the rulings of the section above. A pause lies between the two: a turn of Project Planner's was blocked and removed between 3:33 and 3:38 AM MT, Project Planner was told to wait for Brandon's next message, it came at about 10:10 AM MT, and work went on from 10:12 AM MT (STATED, `research/round7/lead/RULINGS-6.md`, line 3).

They stand under the same words of Brandon's as the section above, of about 12:30 AM MT, Nov 30, 2026: {q42} Three rows rest on other words of his as well and quote them whole: LR339 on his words of about 12:24 PM MT, Nov 29, 2026 (the view size); LR459 on his two messages of about 10:10 AM and about 10:24 AM MT, Nov 30, 2026 (the title word on pictures painted before the name); and LR467 on his message of about 2:15 PM MT, Nov 30, 2026: {q45} [rogue light = roguelite] LR473 to LR477 answer part 8 of the reference chat's fifth note, which reports what it did on LR467, on the Bolt's lit stretch (LR464 (7)) and on the old pictures whose marks are painted back (LR466).

What Brandon has seen: his two messages of the morning were answered at the time, and the reply sent just before 2:19 PM MT told him LR467 in brief with its two open calls (the hound's pounce gets no ground mark; the shots of elites and bosses keep their lines). He had not answered that reply when this section was written. He has seen none of the rest and chose none of it. Every row is a PROPOSAL of Project Planner's and his to change; none is a limit of his.

His alone to give: the look or the words of LR382, LR413, LR443, LR453 and LR455, where each row says what is drawn until he does. LR403 (a) is an addition he can cut. He judges the knight marker of LR412 on the picture. The title's lettering stays his to choose (LR459 (4)).

The rows stand in the order in which their numbers were given, so that no number already written into a script, an order or a mail moves. By subject:

- Where a danger mark is painted and what counts as a way out: LR333 (the hit rule and every number of it stay; the paint grows), LR458 (what counts as a way out), LR464 (the boards: marks that overlap, and the Bolt's track), LR465 and LR466 (the order to the reference chat on how floor marks are painted, and its list of pictures that get their marks again), LR471 (the way-out width, card by card) and LR473 to LR477 (part 8 of the fifth note).
- LR334 to LR377: the 44 open questions about the screens in a run.
- LR378 to LR457: the 80 open questions about the screens outside a run.
- LR459: the title word.
- LR460 to LR463: text keys, the sorting line of the blind readers, the look forms, and moment 7 of AT93-1.
- LR467: which attacks get a ground mark.
- LR468 to LR470: the interface kit, second file of rulings.
- LR472: the first two rulings on the composed screens.

Five rules are used by several rows and are given here once, in the words of the ruling file (`research/round7/lead/RULINGS-6.md`, Parts 2 and 3; its short names for other rulings are written here as this file's row numbers, and its plan lines in the form the rows use). The rows name them as rule PN, rule DR, rule WL, rule BN and rule FX.

{allr}

The helpers' reports are in `research/round7/reports/`, one folder for each helper. The lead's own files are in `research/round7/lead/`. The drafted answers to the 124 questions are in `research/round7/compose/list/`.

| No. | Point | Ruling | Why |
|---|---|---|---|
'''
pathlib.Path('head.md').write_text(head)
pathlib.Path('head_rewrites.txt').write_text('\n'.join(log) + '\n')
print(len(head.split('\n')), 'lines;', len(head), 'chars')
bad = [w for w in ('\u2014', '\u2013', 'scrape', 'crawl') if w in head.lower()]
print('banned found:', bad)
