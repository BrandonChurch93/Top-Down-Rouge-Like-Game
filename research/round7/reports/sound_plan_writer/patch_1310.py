#!/usr/bin/env python3
"""patch_1310.py: ruling SND-16 of Project Planner (12:55 PM): where the sound plan lives in the repo; his yes of
12:58 PM on the rows that are one file for the tell and the strike; and the coverage checker's points 2 to 4 of
12:56 PM (D149, the citation of its CHECK.md by section, A018). Run once after patch_1300.py; kept for the record.
No row is added, no tier and no figure changes."""
import re
def patch(p, pairs):
    s = open(p, encoding='utf-8').read()
    for a, b in pairs:
        assert s.count(a) == 1, (p, s.count(a), a[:70])
        s = s.replace(a, b)
    open(p, 'w', encoding='utf-8').write(s)

# 1. lib.py keeps what the scripts of game-plan/sound/ need; what reads the readers' sheets goes to lib_readers.py
L = open('lib.py', encoding='utf-8').read().split('\n')
def at(prefix):
    k = [i for i, x in enumerate(L) if x.startswith(prefix)]
    assert len(k) == 1, (prefix, len(k))
    return k[0]
b1, b2 = at('def reader_path'), at('def read_tsv')
r7 = at('R7 = ')
head = ['#!/usr/bin/env python3',
        '"""What reads the sheets of the readers, for build.py, render.py, resnap.py and view.py. ASCII only.',
        'The scripts of game-plan/sound/ (budget.py, counts.py, cut.py, lib.py) do not use this file."""',
        'from lib import *', '', L[r7], '']
open('lib_readers.py', 'w', encoding='utf-8').write('\n'.join(head + L[b1:b2]).rstrip('\n') + '\n')
# READERS and READER_COLS stay in lib.py: they are names, and counts.py prints the readers by name
keep = [x for i, x in enumerate(L) if not (b1 <= i < b2 or i == r7)]
open('lib.py', 'w', encoding='utf-8').write('\n'.join(keep))
for p in ['build.py', 'render.py', 'resnap.py', 'view.py']:
    s = open(p, encoding='utf-8').read()
    if 'from lib import *' in s:
        assert s.count('from lib import *\n') == 1, p
        s = s.replace('from lib import *\n', 'from lib import *\nfrom lib_readers import *\n')
    else:
        assert s.count('import lib\n') == 1, p
        s = s.replace('import lib\n', 'import lib_readers as lib\n')
    open(p, 'w', encoding='utf-8').write(s)

# 2. build.py writes two short lists; budget.py reads them in place of the readers' own sheets
patch('build.py', [
("    with open(os.path.join(HERE, 'LINT.txt'), 'w', encoding='utf-8') as f:\n        f.write('LINT of the sound plan writer build.",
 "    write_group_b_items()\n\n    with open(os.path.join(HERE, 'LINT.txt'), 'w', encoding='utf-8') as f:\n        f.write('LINT of the sound plan writer build."),
("\n\nif __name__ == '__main__':\n    main()",
 '''

def write_group_b_items():
    """Two short lists that budget.py reads in place of the readers' own sheets, so that the scripts of
    game-plan/sound/ read nothing outside their folder (Project Planner, SND-16). One line for every row of
    group B on the elite and boss reader's sheet that is an item of a card, in the order of the sheet."""
    rows = []
    for e in read_tsv(reader_path('elite_boss_sound_reader')):
        if e['group'] != 'B':
            continue
        note = e['note']
        if note.startswith('kind own'):
            kind = 'own'
            # a row the reader added has no item of a card behind it
            n_items = 0 if (e['plan_says_sound'].strip() == 'no' or note.startswith('kind own. Added row')) else 1
        elif note.startswith('kind shared'):
            kind = 'shared'
            # an item stands in members as: item (Card, LAx); a bare card is: Card (LAx)
            n_items = len([m for m in e['members'].split(';') if re.search(r'\\(.+, LA\\d\\)$', m.strip())])
        else:
            continue
        rows.append({'reader_row': 'ELB:' + e['row'], 'kind': kind, 'items': n_items,
                     'card': e['event'].split(' (LA')[0].strip(),
                     'dread_only': 'yes' if 'Dread form only' in note else 'no',
                     'giant_only_move': 'yes' if 'giant-only move' in note else 'no'})
    write_tsv(os.path.join(HERE, 'group_b_items.tsv'),
              ['reader_row', 'kind', 'items', 'card', 'dread_only', 'giant_only_move'], rows)
    giants = set()
    for g in read_tsv(os.path.join(R7, 'lord_sound_reader', 'boss_cards_sounds_needed.tsv')):
        if g.get('boss_or_giant', '').strip() == 'giant':
            giants.add(g['card_name'].strip())
    write_tsv(os.path.join(HERE, 'giant_cards.tsv'), ['card'], [{'card': g} for g in sorted(giants)])


if __name__ == '__main__':
    main()'''),
])
s = open('budget.py', encoding='utf-8').read()
a = s.index("    elb = read_tsv(reader_path('elite_boss_sound_reader'))\n")
b = s.index("        if not n_items:\n            continue\n", a)
head = s[a:b]
assert "if e['group'] != 'B':" in head and 'kind shared' in head
i0 = head.index("    for e in elb:\n")
s = s[:a] + ("    # the items of the boss and giant cards: group_b_items.tsv, written by the build from the elite and boss\n"
             "    # reader's sheet; nothing outside this folder is read\n"
             "    elb = read_tsv(os.path.join(HERE, 'group_b_items.tsv'))\n" + head[len("    elb = read_tsv(reader_path('elite_boss_sound_reader'))\n"):i0] +
             "    for e in elb:\n"
             "        c = cuerow.get(e['reader_row'])\n"
             "        n_items = int(e['items'])\n"
             "        if e['kind'] == 'own':\n"
             "            own_items += n_items\n"
             "        else:\n"
             "            shared_items += n_items\n") + s[b:]
open('budget.py', 'w', encoding='utf-8').write(s)
patch('budget.py', [
("        for cc in [c] + [SFXID[i] for i in COVIDS.get('ELB:' + e['row'], []) if i != c['id'] and i in SFXID]:",
 "        for cc in [c] + [SFXID[i] for i in COVIDS.get(e['reader_row'], []) if i != c['id'] and i in SFXID]:"),
("    giants = set()\n    for g in read_tsv(os.path.join(HERE, '..', 'lord_sound_reader', 'boss_cards_sounds_needed.tsv')):\n"
 "        if g.get('boss_or_giant', '').strip() == 'giant':\n            giants.add(g['card_name'].strip())\n",
 "    giants = set(g['card'] for g in read_tsv(os.path.join(HERE, 'giant_cards.tsv')))\n"),
("        if e['group'] != 'B' or not e['note'].startswith('kind own'):\n            continue\n        c = cuerow.get('ELB:' + e['row'])\n",
 "        if e['kind'] != 'own':\n            continue\n        c = cuerow.get(e['reader_row'])\n"),
("        card = e['event'].split(' (LA')[0].strip()\n        if 'Dread form only' in e['note']:\n",
 "        card = e['card']\n        if e['dread_only'] == 'yes':\n"),
("        elif card in giants and 'giant-only move' not in e['note']:\n",
 "        elif card in giants and e['giant_only_move'] != 'yes':\n"),
])

# 3. render.py: no path of this machine; SOUND.md is checked for one
patch('render.py', [
("open('/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/build_report.json', encoding='utf-8')",
 "open(os.path.join(R7, 'elite_boss_sound_reader', 'build_report.json'), encoding='utf-8')"),
("    planmd = open('/tmp/lead_cite/tree/PLAN.md', encoding='utf-8').read()\n",
 "    planmd = open(os.environ.get('PLAN_MD', '/tmp/lead_cite/tree/PLAN.md'), encoding='utf-8').read()\n"),
("        if 'PENDING' in line:\n",
 "        if '/home/' in line or '/tmp/' in line or '/Users/' in line:\n            faults.append('line %d: a path of one machine' % i)\n        if 'PENDING' in line:\n"),
])
patch('card_check.py', [
("P = '/home/user/workspace/dk_decisions/round7/elite_boss_sound_reader/build_report.json'",
 "P = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'elite_boss_sound_reader', 'build_report.json')"),
("the elite and boss reader, its `build_report.json`, keys `checkers_total`", "the elite and boss reader, `elite_boss_sound_reader/build_report.json`, keys `checkers_total`"),
])
patch('src/card_check.txt', [
("the elite and boss reader, its `build_report.json`, keys `checkers_total`", "the elite and boss reader, `elite_boss_sound_reader/build_report.json`, keys `checkers_total`"),
])

# 4. the frame
WHERE = ("Where the files are. This file is `game-plan/SOUND.md`. The lists and scripts it is made from are in `game-plan/sound/`, and a bare name of one of them in this text is read against that folder. "
 "The lists: `cues.tsv` (every sound, the rows of the music too), `music.tsv` (the tracks and the stingers), `coverage.tsv` (the map of section 8), `SETS.tsv` (the takes of the two sets of surfaces), "
 "`group_b_items.tsv` and `giant_cards.tsv` (the items of the boss and giant cards, for the figures of group B), `rates.json` (the prices and the proposals the arithmetic uses), "
 "`src/first_batch.txt` (the first batch of 10.4) and `src/things.txt` (the things the writer put on the map). "
 "The scripts: `budget.py`, `counts.py` and `cut.py`, with `lib.py` that they share; they read nothing outside that folder and make no call. "
 "What the scripts write: `BUDGET.txt`, `ORDER.tsv`, `SECOND-CUT.tsv`, `budget.json`, `COUNTS.txt` and `counts.json`. "
 "The sheets of the helpers that this file cites are in `research/round7/reports/`, each in the folder of its helper; the folder is named with the file the first time the file is cited. "
 "The record of how this list was built is in `research/round7/reports/sound_plan_writer/`.")
patch('SOUND.frame.md', [
("is written by a script from the lists beside it (`cues.tsv`, `coverage.tsv`, `rates.json`, `budget.py`, `counts.py`), not typed by hand.\n",
 "is written by a script from the lists named below (`cues.tsv`, `coverage.tsv`, `rates.json`, `budget.py`, `counts.py`), not typed by hand.\n\n" + WHERE + "\n"),
("The whole map is `coverage.tsv`, laid beside this file's records: one row", "The whole map is `coverage.tsv`: one row"),
("the words of every take stand in `SETS.tsv` beside the list (MEASURED:", "the words of every take stand in `SETS.tsv` (MEASURED:"),
("`cut.py` beside this file is that arithmetic and makes no call.", "`cut.py` is that arithmetic and makes no call."),
("- PROPOSAL of Project Planner (`CHECK-TASK.md`, point 7): every loop is generated", "- PROPOSAL of Project Planner (Dec 2, his task sheet for the two checkers, point 7): every loop is generated"),
("by the practice researcher (`PRACTICE.md` part 2", "by the practice researcher (`sound_practice_researcher/PRACTICE.md` part 2"),
("STATED by the elite and boss reader, its `NOTES.md`, section 10", "STATED by the elite and boss reader, `elite_boss_sound_reader/NOTES.md`, section 10"),
("MEASURED by the coverage checker (12:10 PM, its `flags.tsv`)", "MEASURED by the coverage checker (12:10 PM, `sound_coverage_checker/flags.tsv`)"),
("(STATED by the coverage checker, its `CHECK.md`, lines 207 and 209; Project Planner puts them to Brandon)",
 "(STATED by the coverage checker, `sound_coverage_checker/CHECK.md`, section 4; Project Planner puts them to Brandon)"),
# the rows that are one file for the tell and the strike (Project Planner, 12:58 PM)
(" One row is the named exception: the Great Roc's scream B185 (11.2 point 13).",
 " A row that is one file for the tell and the strike starts on the first frame of the tell and may run to the end of the strike; it is never longer than the two together. "
 "There are four such rows, and each says so in its own moment: B142, B185, B409, B589 (ruling of Project Planner, Dec 2, 12:58 PM; found by the coverage checker)."),
("B185 stays at its length (1.2 s on a tell of 0.9 s) as the one named exception to the tell rule of 5.4.",
 "B185 stays at its length (1.2 s on a tell of 0.9 s) as one of the four rows that are one file for the tell and the strike (5.4)."),
])
s = open('SOUND.frame.md', encoding='utf-8').read()
assert '`its `' not in s
for bad in ['beside this file', 'lists beside it', 'CHECK-TASK.md', 'lines 207']:
    assert bad not in s, bad

# 5. words of two rows (the coverage checker, 12:56 PM, points 2 and 4)
W = open('src/words.txt', encoding='utf-8').read().split('\n')
k = [i for i, l in enumerate(W) if l.startswith('D149 | sl | * |')]
assert len(k) == 1
W[k[0]] = ("D149 | sl | * | Many soft wordless voices, low and high, hold one note together that swells and stops suddenly, in a stone hall. No words, no chord, no instruments. | "
           "Project Planner, 12:40 PM: one held note, not a chord; the coverage checker, 12:56 PM, point 2: no steps, five pitches in 1.3 s are not one held note")
while W and W[-1] == '':
    W.pop()
W.append("A018 | sl | A few pebbles roll down | Three pebbles roll down | the coverage checker, 12:56 PM, point 4: the last row with an open count")
open('src/words.txt', 'w', encoding='utf-8').write('\n'.join(W) + '\n')

# 6. NOTES.md
s = open('notes.py', encoding='utf-8').read()
a = "`resnap.py CODE` (only when a reader rebuilds), `build.py`, `budget.py`, `counts.py`, `render.py`, `notes.py`."
assert s.count(a) == 1
s = s.replace(a, a + " Then `lay.py` lays the files out as they go into the repo (ruling SND-16 of Project Planner, 12:55 PM: `game-plan/SOUND.md`, `game-plan/sound/`, and this record in `research/round7/reports/sound_plan_writer/`) and proves that `budget.py`, `counts.py` and `cut.py` make the same prints in a fresh folder with nothing beside them; its print is `LAY.txt`. `lib_readers.py` holds what reads the readers' sheets; `lib.py` holds the rest and goes with the lists.")
open('notes.py', 'w', encoding='utf-8').write(s)

# 7. rates.json names the researcher's file by its place in the repo, not by a path of this machine
patch('rates.json', [
("(/home/user/workspace/dk_decisions/round7/sound_practice_researcher/PRACTICE.md)", "(research/round7/reports/sound_practice_researcher/PRACTICE.md)"),
])
