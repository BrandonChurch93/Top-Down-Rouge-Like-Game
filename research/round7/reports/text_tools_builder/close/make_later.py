#!/usr/bin/env python3
"""make_later.py: the text tools builder's edits from TX-111 on, added to edits.json against v0.

The lead's mails of 1:20 PM MT (rulings P2C-143 (e), (g), (q) and P2C-156 (b)) and of 3:07 PM MT, Dec 1, 2026
(P2C-165 (a), P2C-166 (a) and (c), P2C-167 (a) and (b)), the HUD writer's six rooms of 3:42 PM MT (P2C-143 (e)), and the lead's mail of
4:33 PM MT (P2C-179 (e) and (f); the row carries the tightest of the four shapes' rooms by width over size).
Run in dk_compose/:
  PYTHONPATH=. nice python3 -B <this file> <folder of edits.json> <a copy of v0 with TX-001 to TX-110 applied> "<clock line>"

It reads v0 and the copy and writes edits.json only. TX-001 to TX-110 stay as make_edits.py wrote them, but for the
one sentence of TX-012 named in OLD_TX below and the Room cells of HUD_ROOMS in the edits that hold those rows. The later edits are numbered from TX-111: later(), then the HUD's rooms, then later2().
Run a second time it gives the same file, but for the clock line in the table's MEASURED sentence.
"""
import csv, json, os, re, sys

OUT, COPY, NOW = sys.argv[1], sys.argv[2], sys.argv[3]
V0 = '/tmp/plan_stage1/v0'
LEAD = '/home/user/workspace/dk_decisions/round7/lead'
TF = 'game-plan/GAME-PLAN-text.md'
CAT = 'game-plan/GAME-PLAN-catalogue.md'
MAP = {r['P2C']: r['row'] for r in csv.DictReader(open(os.path.join(LEAD, 'integrate3', 'P2C-MAP.tsv'), encoding='utf-8'), delimiter='\t')}
# A citation names the row that carries the letter (the lead, 6:28 PM MT, Dec 1, 2026): where a letter names its own row the map's head row gives way.
# P2C-190 (n) says LR512; P2C-192 (f) says LR500 and LR512, (h) says LR517, LR516 and LR512: the text rows are LR512's (PROPOSAL of the text tools builder for those two).
LETTER = {('P2C-190', '(n)'): 'LR512', ('P2C-192', '(f)'): 'LR512', ('P2C-192', '(h)'): 'LR512'}
R = lambda p2c, point='': '%s %s%s' % (LETTER.get((p2c, point.split(' ')[0]), MAP[p2c]), p2c, (' ' + point) if point else '')          # a ruling by its row, as the map gives it


def v0(rel): return open(os.path.join(V0, rel), encoding='utf-8').read()


def line_of(rel, start):
    at = [(i + 1, l) for i, l in enumerate(v0(rel).split('\n')) if l.startswith(start)]
    assert len(at) == 1, (rel, start, len(at))
    return at[0]


def last_cell(row, f):
    """A row of a key's table with its last cell changed by f."""
    c = [p.strip(' ') for p in row.strip(' ').strip('|').split('|')]
    assert len(c) == 5 and c[0].startswith('`'), row
    c[4] = f(c[4]); return '| ' + ' | '.join(c) + ' |'


def lr(s):
    """Words of dk/strings.py with each ruling named by its row, as make_edits.py names them."""
    s = s.replace('RULINGS-G2 ', '')
    return re.sub(r'(?<!LR\d\d\d )P2C-(\d+)( \([a-z]\))?', lambda m: '%s P2C-%s%s' % (LETTER.get(('P2C-' + m.group(1), (m.group(2) or '').strip()), MAP['P2C-' + m.group(1)]), m.group(1), m.group(2) or ''), s)


def attacks():
    """The table of attack names, read by dk.tests.attack_names from the copy (the plan with TX-001 to TX-110 in it)."""
    os.environ['DK_REPO'] = COPY
    from dk.tests import attack_names as a
    rows, miss, bodies = a.rows()
    assert not miss, miss
    assert all(r['name'] == r['plan_name'] for r in rows), 'a name the copy does not write as the table would'
    ne = sum(1 for r in rows if r['kind'] == 'Named elite'); nl = len(rows) - ne
    nb = lambda k: len({r['body_id'] for r in rows if (r['kind'] == 'Named elite') == k})
    o = ['### Attacks', '',
         'An attack\'s shown name is a named thing: it is held here under the attack\'s ID, as the enemy files write it (%s). `GAME-PLAN-text.md` reads it into `{attack}` on the line `menu.codex.attack_name`. '
         'Only the attacks a Bestiary entry names are here, those of the named elites and of the lords (`SCREENS-menus.md`, the Bestiary: a lord\'s entry shows each phase with a new attack, and a named elite\'s entry uses the names, attack and look in `ENEMIES-elites.md`). '
         'Which card a lord\'s entry names on each phase is ruled in %s. '
         'The ID is `attack_`, the body\'s ID without `enemy_`, then the shown name in small letters with `_` between words (%s; PROPOSAL of the text tools builder, accepted there). '
         '`Card` is the lord\'s card letter in `ENEMIES-lords.md`. The name\'s home is the head of the attack\'s card in the file named: `#### Name, Elite` in `ENEMIES-elites.md`, `### V1. Name, Lord` in `ENEMIES-lords.md`. '
         'This table stands outside the marked section, so `check_catalogue.py --update` leaves it; it is made from those heads by `research/round7/compose/dk/tests/attack_names.py`.' % (R('P2C-43', '(d)'), R('P2C-61', '(d)'), R('P2C-61', '(a)')), '',
         'MEASURED by that script on the plan with this list\'s edits in it, %s: %d names, %d of the %d named elites and %d of the %d lords.' % (NOW, len(rows), ne, nb(True), nl, nb(False)), '',
         '| ID | Shown name | Body ID | Body | Card | File |', '|---|---|---|---|---|---|']
    for r in rows: o.append('| %s | %s | %s | %s | %s | `%s` |' % (r['id'], r['name'], r['body_id'], r['body'], r['code'], r['file']))
    return '\n'.join(o), len(rows)


def later():
    out = []
    # 1. P2C-143 (e), sheet item 29: `run.hud.ready` is read out and not drawn, on every shape
    n, old = line_of(TF, '| `run.hud.ready` |')
    was = 'Shown on a rank 5 weapon whose relic is carried; on both phones the slot shows the shape cue instead, gold double frame and corner star (LR142)'
    def f(c): assert c == was, c; return ('Said of a rank 5 weapon whose relic is carried. It is read out for a screen reader and not drawn: on every shape the slot shows the shape cue instead, '
                                           'gold double frame and corner star (LR492, G2R-13 Part 2 P2-30; changes LR142 for the iPad and the computer)')
    out.append(dict(file=TF, old=old, new=last_cell(old, f), ruling='%s; LR492' % R('P2C-143', '(e)'),
                    note='Line %d of v0. Change, `run.hud.ready`. %s, sheet item 29: the note said the cue stood for the word on both phones; G2R-13 Part 2 P2-30 (in LR492) made it every shape and has the word read out, not drawn. The room is left as it is.' % (n, R('P2C-143', '(e)'))))
    # 2. P2C-156 (b): on a held card `Held` stands in the place of `New`
    n, old = line_of(TF, '| `run.card.badge_held` |')
    was = 'The card picked by Hold in this hand, and the card kept by Hold from the last hand (LR349 (5))'
    def f(c): assert c == was, c; return (c + '. On a held card `Held` stands in the place of `New` (`run.card.badge_new`), always; the rank line still reads `New` (`run.card.rank_new`), '
                                           'and a card never wears more than three tags (%s)' % R('P2C-156', '(b)'))
    out.append(dict(file=TF, old=old, new=last_cell(old, f), ruling=R('P2C-156', '(b)'),
                    note='Line %d of v0. Change, `run.card.badge_held`. %s: the line gains that `Held` stands in the place of `New` and the rank line keeps `New`. Listed here once; the Level up writer does not list it.' % (n, R('P2C-156', '(b)'))))
    # 3. P2C-143 (g), sheet item 32: a fused weapon has no rank rows, by the exact rules
    n, old = line_of(TF, '- An evolved form or fusion: its one or two sentences,')
    assert old.endswith('and in Pause.'), old
    build = ' On the Pause the Build row of a final form shows its name, then `run.pause.item_evolved` or `run.pause.item_fused` where `run.pause.item_rank` stands on a ranked row, no pips and no third line (%s).' % R('P2C-179', '(e)')
    out.append(dict(file=TF, old=old, new=old + ' A final form has no rank card and is never offered on a hand: it is not an ordinary card or a rank target (exact rules A1, A3 and A5; %s).' % R('P2C-143', '(g)') + build,
                    ruling='%s; %s; %s' % (R('P2C-143', '(g)'), R('P2C-167', '(a)'), R('P2C-179', '(e)')),
                    note='Line %d of v0. Change, the list of what a card\'s text is. %s, sheet item 32, asked what rank rows a fused weapon has. None: `GAME-PLAN-exact-rules.md` A1 (line 9 of v0), A3 (line 13) and A5 (line 17) make an evolved weapon or fusion a final form, no card of a hand and no rank target. '
                         'The first sentence was a PROPOSAL of the text tools builder and is accepted as written by %s. The second, on the Build row, follows %s, which changes %s: `Evolved` or `Fused` where `Rank N` stands, each named by its key.' % (n, R('P2C-143', '(g)'), R('P2C-167', '(a)'), R('P2C-179', '(e)'), R('P2C-166', '(c)'))))
    # 4. P2C-143 (q), sheet item 88: attack names are shown (the Bestiary), so the catalogue gains `### Attacks`
    table, k = attacks()
    old = '[catalogue-generated-end]: #\n\n## How to verify'
    out.append(dict(file=CAT, old=old, new='[catalogue-generated-end]: #\n\n' + table + '\n\n## How to verify', ruling='%s; %s; %s, (b) and (d)' % (R('P2C-143', '(q)'), R('P2C-43', '(d)'), R('P2C-61', '(a)')),
                    note='Lines 432 to 434 of v0. Insert, the head `### Attacks` and its table of %d names, after the marked Bestiary section and before `## How to verify`. %s: the table is written only if attack names are shown. They are: `SCREENS-menus.md` line 236 of v0 gives a lord\'s entry '
                         'each phase "with the visible change and a new attack" and a named elite\'s entry "the names, attack and look in `ENEMIES-elites.md`", and `menu.codex.attack_name` (TX-073) draws them. Place and ID as %s rules. '
                         'PROPOSAL of the text tools builder: the last column names the file and not the line, since a line number goes stale with the next edit above it.' % (k, R('P2C-143', '(q)'), R('P2C-61', '(a)'))))
    # 5. P2C-167 (b): a new key, `run.teach.ride_point`, the ride lesson's caption on the computer where the mouse steers
    from dk import strings
    key, txt, room, row, after, what = next(r for r in strings.RULED_NEW if r[0] == 'run.teach.ride_point')
    n, old = line_of(TF, '| `%s` |' % after)
    out.append(dict(file=TF, old=old, new=old + '\n| `%s` | `%s` | PROPOSAL (%s) | %g/%g/%d | %s |' % (key, txt, lr(row), room[0], room[1], room[2], lr(what)), ruling='%s; %s' % (R('P2C-167', '(b)'), R('P2C-131', '(e)')),
                    note='Insert after line %d of v0, `%s`. %s: a new key, `%s`. Words, room and note are those of `research/round7/compose/dk/strings.py`. The room is the computer\'s in px, since no other shape draws the key: a PROPOSAL of the text tools builder, as for `menu.loadout.mount_line`. '
                         'The 331 px and the 55 px are MEASURED by the Lessons writer, STATED in the ruling.' % (n, after, R('P2C-167', '(b)'), key)))
    # 6. P2C-179 (f): `run.card.partner_none` is struck (it was the Pause's Build row of a final form by P2C-166 (c); P2C-179 (e) takes the line away)
    n, old = line_of(TF, '| `run.card.partner_none` |'); assert old.endswith('| Fused weapon card (D11) |'), old
    n2, nxt = line_of(TF, '| `run.card.mutation_line` |'); assert n2 == n + 1
    out.append(dict(file=TF, old=old + '\n' + nxt, new=nxt, ruling='%s; %s' % (R('P2C-179', '(f)'), R('P2C-165', '(a)')),
                    note='Lines %d and %d of v0. Delete, `run.card.partner_none`; the row after it is given so that the row leaves whole. %s: nothing draws the key. %s: the Level up has fourteen moments and `hand_partner_none` is gone, so no hand uses it; '
                         '%s: the Pause\'s Build row of a final form has no third line. The record of it is the line under the table (the edit after the two new keys).' % (n, n2, R('P2C-179', '(f)'), R('P2C-165', '(a)'), R('P2C-179', '(e)'))))
    return out


def later2():
    """The lead's mail of 4:33 PM MT, P2C-179 (f): two new keys beside `run.pause.item_rank`, and the record of the struck key."""
    from dk import strings
    out = []; rows = [r for r in strings.RULED_NEW if r[0] in ('run.pause.item_evolved', 'run.pause.item_fused')]; assert [r[0] for r in rows] == ['run.pause.item_evolved', 'run.pause.item_fused']
    n, old = line_of(TF, '| `run.pause.item_rank` |'); assert rows[0][4] == 'run.pause.item_rank' and rows[1][4] == rows[0][0] and '| 80/11/1 |' in old
    new = old + ''.join('\n| `%s` | `%s` | PROPOSAL (%s) | %g/%g/%d | %s |' % (key, txt, lr(row), room[0], room[1], room[2], lr(what)) for key, txt, room, row, after, what in rows)
    out.append(dict(file=TF, old=old, new=new, ruling='%s and (e)' % R('P2C-179', '(f)'),
                    note='Insert after line %d of v0, `run.pause.item_rank`. %s: two new keys, `run.pause.item_evolved` reading `Evolved` and `run.pause.item_fused` reading `Fused`, with the room and size of `run.pause.item_rank`, 80/11/1. '
                         'Words, room and note are those of `research/round7/compose/dk/strings.py`. The words follow the plan\'s own terms: `menu.codex.section_evolved` reads `Evolved Forms` (line 545 of v0) and `run.chest.choice_closes_fusion` says `fused` (line 210 of v0). '
                         'MEASURED by the text tools builder (`dk.measure`, `small` at 11): `Evolved` 41.1 pt and `Fused` 30.2 pt, one line in 80 pt.' % (n, R('P2C-179', '(f)'))))
    head = '## 6. Boss warning and boss bar (Screens 1 to 3, 17, 18)'; n, old = line_of(TF, head); assert old == head
    rec = ('Retired key: `run.card.partner_none` (`Does not evolve`) is struck. Nothing draws it: no hand offers a final form (%s), and on the Pause the Build row of a final form reads `Evolved` or `Fused` '
           'with no third line (%s and (f)).' % (R('P2C-165', '(a)'), R('P2C-179', '(e)')))
    out.append(dict(file=TF, old=old, new=rec + '\n\n' + old, ruling=R('P2C-179', '(f)'),
                    note='Insert before line %d of v0, the head of section 6, under the table of section 5 where the row stood. %s asks one line in the file\'s record of changes. The text file has no such record: PROPOSAL of the text tools builder, '
                         'a line in the form of the file\'s one line of the kind, `Retired drawn word:` (line 219 of v0).' % (n, R('P2C-179', '(f)'))))
    return out


def later3():
    """The lead's mail of 5:01 PM MT, P2C-184 (l): the seventeen keys of the pack pages and the placeholder `{pack}`. The rooms are
    those of each key's neighbour until the Packs, the Title and the Settings writers send theirs."""
    from dk import strings
    out = []; G = R('P2C-184', '(l)')
    rows = [r for r in strings.RULED_NEW if r[3].startswith(('RULINGS-G2 P2C-184 (l)', 'RULINGS-G2 P2C-192 (h)'))]; assert len(rows) == 23, len(rows)
    line = lambda r: '| `%s` | `%s` | PROPOSAL (%s) | %g/%g/%d | %s |' % (r[0], r[1], lr(r[3]), r[2][0], r[2][1], r[2][2], lr(r[5]))
    src = 'Words, room and note are those of `research/round7/compose/dk/strings.py`; the words are the ruling\'s, letter for letter, but for the capitals of `menu.settings.restore`. '
    prop = ('The rooms of the `menu.packs.` rows are the Packs writer\'s, on the upright phone layouts the rows name (%s), but the width of `menu.packs.title`, which stays the Store\'s; the room of `menu.settings.restore` is the Settings writer\'s; '
            'the room of `menu.main.packs` is the Title writer\'s, on the upright phone layout its row names.' % R('P2C-61', '(e)'))
    main_ = [r for r in rows if r[0] == 'menu.main.packs']; packs = [r for r in rows if r[0].startswith('menu.packs.')]; sett = [r for r in rows if r[0] == 'menu.settings.restore']
    assert len(main_) == 1 and len(packs) == 21 and len(sett) == 1
    n, old = line_of(TF, '| `menu.main.codex` |'); assert main_[0][4] == 'menu.main.codex'
    three = [line_of(TF, '| `menu.main.%s` |' % k) for k in ('store', 'stable', 'codex')]; assert [a for a, _ in three] == [n - 2, n - 1, n] and all('| 90/16/1 | |' in l for _, l in three)
    clause = 'With the build setting `packs` on, the word stands in the room the row of `menu.main.packs` gives'
    def f(c): assert c == '', c; return clause
    old = '\n'.join(l for _, l in three)
    out.append(dict(file=TF, old=old, new='\n'.join(last_cell(l, f) for _, l in three) + '\n' + line(main_[0]), ruling='%s and (b), (c); %s; %s; %s' % (G, R('P2C-189', '(a)'), R('P2C-190', '(n)'), R('P2C-192', '(f)')),
                    note='Lines %d to %d of v0. Insert after line %d of v0, `menu.main.codex`. %s: one new key, `menu.main.packs` reading `PACKS`, the fourth door on Main. %s%s '
                         'Change, `menu.main.store`, `menu.main.stable` and `menu.main.codex`: each keeps its room, 90/16/1, the room with the setting `packs` off, and gains one clause in its last cell that points at the narrower room of `menu.main.packs` '
                         '(%s; PROPOSAL of the text tools builder, accepted there with the clause, which is Project Planner\'s: the narrower room is the one a later value must hold once packs are on).' % (n - 2, n, n, G, src, prop, R('P2C-190', '(n)'))))
    n, old = line_of(TF, '| `menu.store.lock_lord` |'); assert packs[0][4] == 'menu.store.lock_lord' and all(b[4] == a[0] for a, b in zip(packs, packs[1:]))
    out.append(dict(file=TF, old=old, new=old + ''.join('\n' + line(r) for r in packs), ruling='%s and (b), (d) to (g); %s' % (G, R('P2C-192', '(h) (3)')),
                    note='Insert after line %d of v0, `menu.store.lock_lord`, the last row of the Store\'s keys in section 11c. %s: fifteen new keys, `menu.packs.title` to `menu.packs.restore_failed`. %s: six more, `menu.packs.kind_weapon` to `menu.packs.kind_horse_cloth`, the kind of a thing on its tile in the singular; their room is the Packs writer\'s, the tile\'s line for the kind on the upright phone (its mail of 6:55 PM MT, Dec 1, 2026). %s%s '
                         'They stand after the Store\'s rows with no new head: PROPOSAL of the text tools builder. Section 17 gains no row: its table goes by the headings of the two screens files, and neither has a heading for the pack pages. '
                         'MEASURED by the text tools builder (`dk.measure`): every one of the twenty-one holds in its room, with `{pack}` filled by `Sample pack of 25 letters`; '
                         'the price sample `Rp 249.000,00` (13 characters) at 16 is 108.3 pt in a button\'s weight and 104.1 pt in the weight of `Owned`; the price is the store\'s string and not a key, and its place is the Packs writer\'s to build (%s).' % (n, G, R('P2C-192', '(h) (3)'), src, prop, R('P2C-187', '(b)'))))
    n, old = line_of(TF, '| `menu.settings.no_saved_run` |'); assert sett[0][4] == 'menu.settings.credits'
    m, cred = line_of(TF, '| `menu.settings.credits` |'); assert m == n - 1
    out.append(dict(file=TF, old=old, new=line(sett[0]) + '\n' + old, ruling='%s and (b), (g); %s' % (G, R('P2C-187', '(a)')),
                    note='Insert before line %d of v0, `menu.settings.no_saved_run`, so that it stands after `menu.settings.credits` (line %d of v0, which an earlier edit changes). %s: one new key, `menu.settings.restore` reading `RESTORE PURCHASES`. %s%s '
                         'The ruling gave `Restore purchases`; %s sets the word in capitals, as %s set the four rows before it (`EXPORT SAVE CODE`, `IMPORT SAVE CODE`, `DELETE SAVE`, `CREDITS`).' % (n, m, G, src, prop, R('P2C-187', '(a)'), R('P2C-88', '(c)'))))
    ph = next(r for r in strings.PENDING_PH if r[0] == ('pack',)); assert ph[1] == 'Sample pack of 25 letters' and len(ph[1]) == 25
    n, old = line_of(TF, '| `{met}`, `{met_total}` |')
    out.append(dict(file=TF, old=old, new=old + '\n| `{pack}` | `%s` | %s |' % (ph[1], lr(ph[2])), ruling='%s and (j)' % G,
                    note='Insert after line %d of v0, the last row of the placeholder table. %s names `{pack}` in `menu.packs.added` and `menu.packs.removed`; a pack\'s name is 2 to 25 characters (%s). '
                         'The value is the sample the lead gave to count with (25 characters, MEASURED by the text tools builder by count), since no pack is named yet.' % (n, G, R('P2C-184', '(j)'))))
    return out


def later4():
    """The lead's mail of 8:21 PM MT, Dec 1, 2026: the Banish prompt's two bodies end with a full stop, as the file's other prompt bodies do."""
    WHO = 'the lead\'s mail of 8:21 PM MT, Dec 1, 2026'
    n, a = line_of(TF, '| `run.card.banish_new` |'); n2, b = line_of(TF, '| `run.card.banish_carried` |'); assert n2 == n + 1
    new = []
    for row, was in ((a, 'Item not carried'), (b, 'Item already carried')):
        c = [x.strip(' ') for x in row.strip(' ').strip('|').split('|')]; assert len(c) == 5 and c[4] == was and c[1].endswith(' this run`'), row
        c[1] = c[1][:-1] + '.`'
        c[4] = was + '. The words end with a full stop, as the file\'s other prompt bodies do (%s); exact rules C4 gives the same words (the lead\'s mail of 8:36 PM MT). No line turns for the stop' % WHO
        new.append('| ' + ' | '.join(c) + ' |')
    ER = 'game-plan/GAME-PLAN-exact-rules.md'; WHO2 = 'the lead\'s mail of 8:36 PM MT, Dec 1, 2026'
    n3, l3 = line_of(ER, 'C4. '); c4 = 'The confirmation says `Remove {item} from choices for this run` if unowned, or `Keep {item}, but it cannot gain more ranks from cards or chests this run` if carried.'
    assert l3.count(c4) == 1 and c4.count(' this run` if') == 2
    return [dict(file=TF, old=a + '\n' + b, new='\n'.join(new), ruling=WHO,
                 note='Lines %d and %d of v0. Change, `run.card.banish_new` and `run.card.banish_carried` (words): a full stop at the end. %s named the second; the first is its twin on the same prompt (PROPOSAL of the text tools builder, taken by the lead at 8:36 PM MT). The rooms stand.' % (n, n2, WHO[0].upper() + WHO[1:])),
            dict(file=ER, old=c4, new=c4.replace(' this run` if', ' this run.` if'), ruling=WHO2,
                 note='Line %d of v0 (C4). Change: the two strings of the Banish prompt, given there in code marks, gain the full stop of `run.card.banish_new` and `run.card.banish_carried` inside the code marks, so that they read as the text file\'s words (%s).' % (n3, WHO2))]


NAME_WHO = 'the lead\'s mail of 9:12 PM MT, Dec 1, 2026'
SYSTEM_NOTE = 'The system draws this label: it never takes the game\'s Text size (the lead\'s mail of 9:31 PM MT, Dec 1, 2026)'
NAME_NOTE = 'A no-break space (U+00A0) stands between Dusk and Knight, so the game\'s name never breaks across two lines (%s): copy this row, do not retype it' % NAME_WHO


def name_row(row):
    c = [x.strip(' ') for x in row.strip(' ').strip('|').split('|')]; assert len(c) == 5 and c[1].count('Dusk Knight') == 1, row
    c[1] = c[1].replace('Dusk Knight', 'Dusk\u00a0Knight'); c[4] = (c[4].rstrip('.') + '. ' if c[4] else '') + (SYSTEM_NOTE + '. ' if c[0] == '`menu.app.name`' else '') + NAME_NOTE
    return '| ' + ' | '.join(c) + ' |'


def later5(ed):
    """The game's name never breaks across two lines (the lead's mail of 9:12 PM MT, Dec 1, 2026)."""
    out = []
    for key in ('menu.app.name', 'menu.save.import_newer', 'menu.save.other_tab'):
        n, old = line_of(TF, '| `%s` |' % key)
        e = next((e for e in ed if e['file'] == TF and e['old'] == old), None)
        if e is None:
            out.append(dict(file=TF, old=old, new=name_row(old), ruling=NAME_WHO, note='Line %d of v0. Change, `%s` (words): a no-break space (U+00A0) between `Dusk` and `Knight`. %s.' % (n, key, NAME_WHO[0].upper() + NAME_WHO[1:])))
            if key == 'menu.app.name': out[-1]['ruling'] += '; the lead\'s mail of 9:31 PM MT, Dec 1, 2026'; out[-1]['note'] += ' The last cell also says the system draws this label (the lead\'s mail of 9:31 PM MT, Dec 1, 2026).'
        else:
            assert e['new'].count('\n') == 0; e['new'] = name_row(e['new']); e['ruling'] += '; ' + NAME_WHO; e['note'] += ' Words: a no-break space (U+00A0) between `Dusk` and `Knight` (%s).' % NAME_WHO
    return out


# NO-BREAK-SPACES begin (generated)
NB_WHO = {'a': "the lead's mail of 9:43 PM MT, Dec 1, 2026", 'b': "the lead's mail of 10:02 PM MT, Dec 1, 2026", 'c': "the lead's mail of 10:22 PM MT, Dec 1, 2026", 'ab': "the lead's mails of 9:43 PM and 10:02 PM MT, Dec 1, 2026", 'ac': "the lead's mails of 9:43 PM and 10:22 PM MT, Dec 1, 2026", 'bc': "the lead's mails of 10:02 PM and 10:22 PM MT, Dec 1, 2026"}
# (key, the groups with plain blanks, the kind, the ruling): the same list as in dk/strings.py
NB_ROWS = [
    ('run.hud.level', ('Level {run_level}',), 'word', 'a'),
    ('run.card.rank_change', ('Rank {from}',), 'word', 'a'),
    ('run.card.fallback_gold_text', ('{amount} gold.',), 'unit', 'a'),
    ('run.card.tool_skip_xp', ('+{xp} XP',), 'unit', 'a'),
    ('run.chest.rank_change', ('Rank {from}',), 'word', 'a'),
    ('run.chest.choice_uses_evolve', ('rank 5.',), 'word', 'a'),
    ('run.pause.item_rank', ('Rank {rank}',), 'word', 'a'),
    ('run.pause.leave_end_desc', ('{amount} gold.',), 'unit', 'ac'),
    ('run.pause.restart_desc', ('{amount} gold.',), 'unit', 'ac'),
    ('run.pause.restart_kept', ('{amount} gold',), 'unit', 'a'),
    ('run.revive.subline', ('{pct}% health.',), 'unit', 'ac'),
    ('run.result.damage_dps', ('{dps} DPS',), 'unit', 'a'),
    ('run.result.weapon_price', ('{price} gold.',), 'unit', 'a'),
    ('menu.main.land_line', ('Level {level}',), 'word', 'a'),
    ('menu.resume.level', ('Level {level}',), 'word', 'a'),
    ('menu.abandon.body', ('{amount} gold.',), 'unit', 'a'),
    ('menu.abandon.receipt', ('{amount} gold',), 'unit', 'a'),
    ('menu.map.lock_place', ('Level 10',), 'word', 'a'),
    ('menu.upgrades.rank', ('Rank {rank} of 5',), 'rank', 'ab'),
    ('menu.upgrades.single_revive_desc', ('{pct}% health.',), 'unit', 'ac'),
    ('menu.upgrades.refund_body', ('{amount} gold',), 'unit', 'a'),
    ('menu.stable.trigger_2', ('Stage 2:', 'rank 3.'), 'multi', 'ac'),
    ('menu.codex.recipe_evolve', ('rank 5',), 'word', 'a'),
    ('menu.codex.recipe_fuse', ('rank 5',), 'word', 'a'),
    ('menu.codex.hint_evolve', ('rank 5',), 'word', 'a'),
    ('menu.codex.hint_fuse', ('rank 5,',), 'word', 'a'),
    ('menu.codex.found_where', ('Level {level}',), 'word', 'a'),
    ('menu.codex.rank_note', ('Rank 5',), 'word', 'a'),
    ('menu.settings.choice.delay_s', ('{s} s',), 'unit', 'a'),
    ('card.stat.arc', ('+{deg} degrees',), 'unit', 'ac'),
    ('card.stat.root', ('+{s} s',), 'unit', 'a'),
    ('card.stat.bleed', ('+{s} s',), 'unit', 'a'),
    ('card.stat.rot', ('+{s} s',), 'unit', 'a'),
    ('card.stat.lasts', ('+{s} s',), 'unit', 'a'),
    ('card.stat.couch_time', ('{s} s',), 'unit', 'a'),
    ('card.stat.recharge', ('{s} s',), 'unit', 'a'),
    ('card.relic.trolls_heart.mend', ('{s} health',), 'unit', 'ac'),
    ('run.card.queue', ('{from} of {to}',), 'progress', 'b'),
    ('run.boss.phase', ('Phase {phase} of {phases}',), 'rank', 'bc'),
    ('run.result.achievement_moved', ('{done} of {count}',), 'progress', 'b'),
    ('run.defeat.ring_heading_lord', ('Phase {phase} of {phases}',), 'rank', 'bc'),
    ('menu.codex.bestiary_count', ('{met} of {met_total}',), 'progress', 'b'),
    ('menu.codex.phases', ('Phase {phase} of {phases}',), 'rank', 'bc'),
    ('menu.achievements.count', ('{granted} of {total}',), 'progress', 'b'),
    ('card.mutation.stage', ('Stage {n} of 3',), 'rank', 'bc'),
    ('achievement.progress', ('{done} of {count}',), 'progress', 'b'),
    ('menu.land.level', ('LEVEL {level}',), 'word', 'c'),
    ('menu.stable.trigger_3', ('Stage 3:',), 'word', 'c'),
    ('menu.stable.trigger_1_fire', ('Stage 1:',), 'word', 'c'),
    ('menu.stable.trigger_1_storm', ('Stage 1:',), 'word', 'c'),
    ('menu.stable.trigger_1_steel', ('Stage 1:',), 'word', 'c'),
    ('menu.stable.trigger_1_blight', ('Stage 1:',), 'word', 'c'),
    ('menu.stable.trigger_1_frost', ('Stage 1:',), 'word', 'c'),
    ('menu.stable.trigger_1_holy', ('Stage 1:',), 'word', 'c'),]


def nb_row(row, gs, kind):
    c = [x.strip(' ') for x in row.strip(' ').strip('|').split('|')]; assert len(c) == 5 and '\u00a0' not in c[1], row
    for g in gs: assert c[1].count(g) == 1, row; c[1] = c[1].replace(g, g.replace(' ', '\u00a0'))
    w = gs[0].split(' ')
    say = {'unit': 'A no-break space (U+00A0) stands before %s, so the figure and its unit stay on one line' % w[-1].rstrip('.,'),
           'word': 'A no-break space (U+00A0) stands after %s, so the word and its figure stay on one line' % w[0],
           'progress': 'No-break spaces (U+00A0) stand before and after the word of, so the two figures of the progress stay on one line',
           'rank': 'No-break spaces (U+00A0) stand after %s and before and after the word of, so the word and its progress stay on one line' % w[0],
           'multi': 'A no-break space (U+00A0) stands after %s, so each word and its figure stay on one line' % ' and after '.join(g.split(' ')[0] for g in gs)}[kind]
    c[4] = (c[4].rstrip('.') + '. ' if c[4] else '') + say + ' (%s): copy this row, do not retype it' % NB_WHO_ROW[0]
    return '| ' + ' | '.join(c) + ' |'


NB_WHO_ROW = [None]


def later6(ed):
    """No-break spaces between a figure and its unit, between a word that names a figure and the figure, and in a progress of the form
    figure, of, figure (the lead's mails of 9:43 PM, 10:02 PM and 10:22 PM MT, Dec 1, 2026)."""
    out = []
    for key, gs, kind, rul in NB_ROWS:
        n, old = line_of(TF, '| `%s` |' % key); what = 'no-break spaces (U+00A0) in place of the blanks of %s' % ' and '.join('`%s`' % g for g in gs); who = NB_WHO[rul]; NB_WHO_ROW[0] = who
        e = next((e for e in ed if e['file'] == TF and old in e['old'].split('\n')), None)
        if e is None: out.append(dict(file=TF, old=old, new=nb_row(old, gs, kind), ruling=who, note='Line %d of v0. Change, `%s` (words): %s. %s.' % (n, key, what, who[0].upper() + who[1:])))
        else:          # the row is in an earlier edit (one that may add rows under it): its own line there is changed in place
            ls = e['new'].split('\n'); i = [j for j, l in enumerate(ls) if l.startswith('| `%s` |' % key)]; assert len(i) == 1, key
            ls[i[0]] = nb_row(ls[i[0]], gs, kind); e['new'] = '\n'.join(ls); e['ruling'] += '; ' + who; e['note'] += ' Words: %s (%s).' % (what, who)
    return out


# NO-BREAK-SPACES end


# Round 4 (the lead's mails of 12:51 AM, 1:52 AM, 3:05 AM and 3:49 AM MT, Dec 2, 2026): three rows the live dk/strings.py holds as pending.
E194 = 'LR512 P2C-194 (e)'          # the words' letter of P2C-194, fixed by the lead in research/round7/lead/drafts/P2C-194-LETTERS.md (read 6:02 AM MT, Dec 2, 2026); the ruling is laid after the farm
CARRY_WHO = E194 + "; the lead's mail of 1:52 AM MT, Dec 2, 2026, point 4"
MARK = 'Each sentence starts a line'          # dk/strings.py SENTENCE_LINES_MARK, letter for letter
MARK_WHO = E194 + "; the lead's mail of 3:05 AM MT, Dec 2, 2026, point 6"
GOLD_WHO = "the lead's mail of 12:51 AM MT, Dec 2, 2026"


def later7():
    """Round 4's three rows: the no-break space of carry on, the chest's own longest gold, the mark of run.teach.first_chest."""
    sys.path.insert(0, '/home/user/workspace/dk_compose')
    from dk import strings
    assert strings.SENTENCE_LINES_MARK == MARK
    out = []
    # 1. run.ctrl.lost_body: `on` stays with its verb
    key = 'run.ctrl.lost_body'; n, old = line_of(TF, '| `%s` |' % key)
    c = [x.strip(' ') for x in old.strip(' ').strip('|').split('|')]; assert len(c) == 5 and c[1].count('carry on') == 1 and '\u00a0' not in c[1], old
    c[1] = c[1].replace('carry on', 'carry\u00a0on')
    c[4] = (c[4].rstrip('.') + '. ' if c[4] else '') + 'A no-break space (U+00A0) stands between carry and on, so the verb and its word stay on one line (%s): copy this row, do not retype it' % CARRY_WHO
    out.append(dict(file=TF, old=old, new='| ' + ' | '.join(c) + ' |', ruling=CARRY_WHO, note='Line %d of v0. Change, `%s` (words): a no-break space (U+00A0) in place of the blank of `carry on`. %s.' % (n, key, CARRY_WHO[0].upper() + CARRY_WHO[1:])))
    # 2. run.chest.gold: the chest's own bound, in the form of every `Longest:`
    key = 'run.chest.gold'; n, old = line_of(TF, '| `%s` |' % key)
    ent = next(e for e in strings.KEY_LONGEST if e[0] == key); assert ent[3] == 'P2C-24, P2C-194' and GOLD_WHO in ent[2], ent[3]
    rul = '%s; %s' % (R('P2C-24'), E194)          # the mail is named in the bound's own words
    add = ('Longest: ' + ', '.join('`{%s}` `%s`' % kv for kv in ent[1].items()) + '. ' + ent[2] + ' (' + rul.replace('; ', ', ') + ')').replace('|', '/')
    body = old.rstrip()[:-1].rstrip(); new = body + ('' if body.endswith(('|', '.')) else '.') + ' ' + add + ' |'
    out.append(dict(file=TF, old=old, new=new, ruling=rul, note='Line %d of v0. Change, `%s` (last cell): the key\'s own longest value, `Longest: `{amount}` `9,999``, with its reason. %s.' % (n, key, rul)))
    # 3. run.teach.first_chest: the mark
    key = 'run.teach.first_chest'; n, old = line_of(TF, '| `%s` |' % key)
    say = MARK + ': where its two sentences do not each hold one line, each starts on a new line and breaks inside by the line rule, if the box holds the lines; this key alone, by these words, which `research/round7/compose/dk/strings.py` reads (%s): keep the first five words as they are' % MARK_WHO
    new = last_cell(old, lambda x: (x.rstrip('.') + '. ' if x else '') + say)
    out.append(dict(file=TF, old=old, new=new, ruling=MARK_WHO, note='Line %d of v0. Change, `%s` (last cell): the mark `%s`. %s.' % (n, key, MARK, MARK_WHO[0].upper() + MARK_WHO[1:])))
    return out
# The lead's mail of 7:18 AM MT, Dec 2, 2026 (PROPOSALS of Project Planner, laid in P2C-194): point 5, three reasons of a dim tool
# ((i), Level up, LR493); point 6, the Nintendo layout ((x), Settings, LR508; (y), Saves, LR509). The letters' rows are read in
# research/round7/lead/drafts/P2C-194-LETTERS.md (7:26 AM MT, Dec 2, 2026).
I194 = 'LR493 P2C-194 (i)'
XY194 = 'LR508 P2C-194 (x); LR509 P2C-194 (y)'
SF = 'game-plan/GAME-PLAN-settings.md'
DIM = [('hold', 'No item to hold', 'Hold holds a charge and no item card is on the hand'),
       ('banish', 'No item to banish', 'Banish holds a charge and no item card is on the hand'),
       ('skip', 'No item to skip', 'Skip on a hand of supplies alone')]


def later8():
    """Three keys after run.card.tool_dim_used; the Nintendo cells of Confirm and Back and the note's first sentence; the glyph words' order."""
    out = []
    # 1. three reasons of a dim tool, with the room of the two beside them
    n, old = line_of(TF, '| `run.card.tool_dim_used` |'); n2, two = line_of(TF, '| `run.card.tool_dim_reroll` |')
    room = [x.strip() for x in old.strip().strip('|').split('|')][3]; assert n2 == n - 1 and room == [x.strip() for x in two.strip().strip('|').split('|')][3] == '340/11/2', (n, n2, room)
    assert 'run.card.tool_dim_hold' not in v0(TF) and 'run.card.tool_dim_banish' not in v0(TF) and 'run.card.tool_dim_skip' not in v0(TF)
    rows = ['| `run.card.tool_dim_%s` | `%s` | PROPOSAL (%s) | %s | %s |' % (k, w, I194, room, why) for k, w, why in DIM]
    out.append(dict(file=TF, old=old, new='\n'.join([old] + rows), ruling=I194,
                    note='Line %d of v0. Insert after line %d of v0, three rows: %s, each with the room of the two rows over them, %s. %s; the lead\'s mail of 7:18 AM MT, Dec 2, 2026, point 5.'
                         % (n, n, ', '.join('`run.card.tool_dim_%s` (`%s`)' % (k, w) for k, w, _ in DIM), room, I194)))
    # 2. the Nintendo cells of Confirm and Back
    for act, was, now in (('Confirm', '`B` (south face)', '`A` (east face)'), ('Back', '`A` (east face)', '`B` (south face)')):
        n, old = line_of(SF, '| %s |' % act); c = [x.strip() for x in old.strip().strip('|').split('|')]; assert len(c) == 5 and c[4] == was, old
        c[4] = now
        out.append(dict(file=SF, old=old, new='| ' + ' | '.join(c) + ' |', ruling=XY194,
                        note='Line %d of v0. Change, Controller glyph labels, the Nintendo cell of %s: %s in place of %s. %s; the lead\'s mail of 7:18 AM MT, Dec 2, 2026, point 6.' % (n, act, now, was, XY194)))
    # 3. the note's first sentence; its second sentence stays
    start = 'Note on Nintendo layout: '; n, line = line_of(SF, start)
    old = 'Note on Nintendo layout: physical south face button confirms and east face button goes back when `gamepad_prompts = nintendo` (matching standard Nintendo navigation while keeping the same logical Confirm/Back roles).'
    assert line.startswith(old + ' Below, Xbox labels ') and v0(SF).count(old) == 1
    new = ('Note on Nintendo layout: with `gamepad_prompts = nintendo` the button marked `A` (east face) confirms and the button marked `B` (south face) goes back, '
           'as on Nintendo\'s own systems; Secondary and Tertiary keep their places (west `Y`, north `X`) (LR508).')
    out.append(dict(file=SF, old=old, new=new, ruling=XY194,
                    note='Line %d of v0. Change, the first sentence of the note on the Nintendo layout; its second sentence stays. %s; the lead\'s mail of 7:18 AM MT, Dec 2, 2026, point 6.' % (n, XY194)))
    # 4. PROPOSAL of the text tools builder: the glyph words of the text file name the Nintendo buttons in the order of that table's rows
    start = 'Button glyph words (the settings writer): '; n, line = line_of(TF, start)
    old = 'Nintendo `B`, `A`, `Y`, `X`, `L`, `R`, `ZL`, `ZR`, `+`'; assert line.count(old) == 1 and v0(TF).count(old) == 1 and 'Xbox `A`, `B`, `X`, `Y`, `LB`' in line
    out.append(dict(file=TF, old=old, new='Nintendo `A`, `B`, `Y`, `X`, `L`, `R`, `ZL`, `ZR`, `+`', ruling=XY194,
                    note='Line %d of v0. Change, the button glyph words: the Nintendo names stand in the order of the rows of Controller glyph labels in `game-plan/GAME-PLAN-settings.md` '
                         '(Confirm, Back, Secondary, Tertiary), as the Xbox and the PlayStation names do; the names are the same nine. PROPOSAL of the text tools builder: it follows the two cells of %s; drop this edit and the others stand.' % (n, XY194)))
    return out


# One sentence of an earlier edit that the table of edit 4 makes untrue: (id, old words, new words). The same change is in dk/strings.py.
OLD_TX = [('TX-012', '(`GAME-PLAN-catalogue.md` holds them by ID once the table lands)', '(`GAME-PLAN-catalogue.md`, Attacks, holds them by ID)')]


# P2C-143 (e): the HUD's six rooms on the upright phone, MEASURED by the HUD writer at 3:42 PM MT, Dec 1, 2026 in the layout named
# (its mail to the text tools builder; read again in that file by the text tools builder at 3:46 PM MT): (key, room of v0, room now)
# (key, room of v0, room now, the shape whose box it is, its layout's name, words on the unit and on a tie)
# The row carries the tightest of the four shapes' rooms by width over size (the lead, 4:33 PM MT, Dec 1, 2026, a PROPOSAL of Project Planner).
# Width over size, MEASURED by the text tools builder in the four layouts at 4:35 PM MT (upright phone, sideways phone, iPad, computer):
#   level 3.8214, 3.8214, 3.8000, 3.8000; health 4.1071, 6.5000, 6.4091, 6.4118; clock 2.5000, 2.6667, 2.6625, 2.6636;
#   gold and kills 3.0714, 3.0714, 3.0455, 3.0441; levelups_waiting 2.4167, 2.4167, 3.1250, 2.7692.
UP = ('upright phone', 'upright_phone', '')
HUD_ROOMS = [('run.hud.level', (79, 12, 1), (76, 20, 1), 'iPad', 'ipad', ' (the computer\'s, 114/30/1 in px, is as tight)'), ('run.hud.health', (120, 11, 1), (57.5, 14, 1)) + UP, ('run.hud.clock', (51, 14, 1), (52.5, 21, 1)) + UP,
             ('run.hud.gold', (70, 12, 1), (103.5, 34, 1), 'computer', 'computer', ', in px'), ('run.hud.kills', (61, 12, 1), (103.5, 34, 1), 'computer', 'computer', ', in px'),
             ('run.hud.levelups_waiting', (40, 11, 1), (29, 12, 1)) + UP[:2] + (' (the sideways phone\'s is the same)',)]
HUD_NOTE = ('Room: the text\'s box in the HUD with the longest values on the %s%s, the tightest of the four shapes by width over size, MEASURED by the HUD writer in `research/round7/compose/layouts/hud/hud_longest_values_%s.json`, '
            '3:42 PM MT, Dec 1, 2026 (%s); what this cell says before of a room is of the room before, %s.')


def hud_room(line, was, now, shape, fname, unit):
    """A key's row with its Room cell turned from was to now and HUD_NOTE at the end of its last cell."""
    cell = ' | %g/%g/%d | ' % was; assert line.count(cell) == 1, (line, cell)
    body = line.replace(cell, ' | %g/%g/%d | ' % now).rstrip()[:-1].rstrip()
    return body + ('' if body.endswith(('|', '.')) else '.') + ' ' + HUD_NOTE % (shape, unit, fname, R('P2C-143', '(e)'), '%g/%g/%d' % was) + ' |'


def hud_rooms(ed):
    """The six rooms: in place where an earlier edit holds the row, else a new edit. -> the new edits."""
    out = []
    for key, was, now, shape, fname, unit in HUD_ROOMS:
        n, old = line_of(TF, '| `%s` |' % key); why = '%s: the room is the HUD writer\'s on the %s, the tightest of the four shapes by width over size, %g/%g/%d in place of %g/%g/%d' % ((R('P2C-143', '(e)'), shape) + now + was)
        e = next((e for e in ed if e['file'] == TF and e['old'] == old), None)
        if e is None: out.append(dict(file=TF, old=old, new=hud_room(old, was, now, shape, fname, unit), ruling=R('P2C-143', '(e)'), note='Line %d of v0. Change, `%s`. %s.' % (n, key, why))); continue
        if ' | %g/%g/%d | ' % now in e['new']: continue
        e['new'] = hud_room(e['new'], was, now, shape, fname, unit); e['ruling'] += '; ' + R('P2C-143', '(e)'); e['note'] += ' Room: ' + why + '.'
    return out


def main():
    p = os.path.join(OUT, 'edits.json'); ed = json.load(open(p, encoding='utf-8'))
    ed = [e for e in ed if int(e['id'][3:]) <= 110]; assert [e['id'] for e in ed] == ['TX-%03d' % i for i in range(1, 111)]
    for i, was, now in OLD_TX:
        e = next(e for e in ed if e['id'] == i)
        if now in e['new']: continue
        assert e['new'].count(was) == 1, i; e['new'] = e['new'].replace(was, now)
    new = later() + hud_rooms(ed) + later2() + later3() + later4() + later5(ed)
    new += later6(ed + new)          # after the others: a row that an edit above holds is changed there, in place
    new += later7()          # round 4: three rows no earlier edit holds (the loop below asserts it)
    new += later8()          # the lead's mail of 7:18 AM MT, Dec 2, 2026: three keys, the Nintendo layout (the loop below asserts no earlier edit holds them)
    for j, e in enumerate(new, 111):
        t = v0(e['file']); assert t.count(e['old']) == 1, (j, t.count(e['old']))
        a = t.index(e['old']); b = a + len(e['old'])
        for o in ed:          # no later edit may touch what an earlier one changes
            if o['file'] == e['file']:
                oa = t.index(o['old']); assert b <= oa or a >= oa + len(o['old']), (j, o['id'])
        for w in ('\u2014', 'scrape', 'scraping', 'crawl', 'crawling', 'RULINGS-', 'dk_compose', 'dk_decisions', '/home/'): assert w not in e['new'] and w not in e['note'], (j, w)
        ed.append(dict(id='TX-%03d' % j, ruling=e['ruling'], file=e['file'], old=e['old'], new=e['new'], note=e['note']))
    json.dump(ed, open(p, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('edits.json: %d edits; later ones: %s' % (len(ed), ', '.join('%s (%s)' % (e['id'], e['file'].split('/')[-1]) for e in ed[110:])))


if __name__ == '__main__':
    main()
