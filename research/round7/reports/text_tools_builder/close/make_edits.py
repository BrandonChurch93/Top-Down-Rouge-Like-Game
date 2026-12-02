#!/usr/bin/env python3
"""make_edits.py: the text tools builder's closing list, written as edits.json against v0.

Run in dk_compose/ (it reads v0, writes edits.json and newtext.md only):
  DK_REPO=/tmp/plan_stage1/v0 PYTHONPATH=. nice python3 -B <this file> <out folder> <scratch folder>

What it does:
  1. takes the line edits of dk.tests.text_file_edits_g2.edits() on v0's GAME-PLAN-text.md;
  2. adds the closing edits of TEXT-TASK.md that list does not hold (EXTRA below);
  3. notes the rows the old length model refuses and the real measure passes (P2C-94 (a)), from a run of the gate;
  4. names every ruling by its row (P2C-MAP.tsv) and every tool by its path in the repo, in the new words only;
  5. writes the edits of the other plan files (OTHER below);
  6. writes edits.json (ids TX-001 on) to the out folder and the edited text file (newtext.md) to the scratch
     folder; the proof (prove_close.sh) applies edits.json to a copy of v0 and compares the two.
"""
import os, re, sys, json, csv

from dk import strings
from dk.tests import text_file_edits_g2 as g2, text_file_edits_r6 as r6

OUT, SCRATCH = sys.argv[1], sys.argv[2]
V0 = os.environ['DK_REPO']
LEAD = '/home/user/workspace/dk_decisions/round7/lead'
TF = 'game-plan/GAME-PLAN-text.md'
MAP = {r['P2C']: r['row'] for r in csv.DictReader(open(os.path.join(LEAD, 'integrate3', 'P2C-MAP.tsv'), encoding='utf-8'), delimiter='\t')}
GATE = 'research/round7/compose/dk/tests/check_text_real.py'


def cite(new, old=''):
    """The new words with each ruling named by its row and each tool by its path in the repo. A name that stands
    in the old line is left as it is."""
    if not new: return new
    old = old or ''
    def sub(pat, rep, s):
        def f(m):
            return m.group(0) if m.group(0) in old else (rep(m) if callable(rep) else m.expand(rep))
        return re.sub(pat, f, s)
    s = new
    s = s.replace('Fixed outside the scroll Takes', 'Fixed outside the scroll. Takes')
    s = sub(r'RULINGS-6 M26a, in LR403', 'LR403 (a)', s)
    s = sub(r'RULINGS-6 M\d+a?, LR(\d+)', r'LR\1', s)
    s = sub(r'\bM26a stays', 'LR403 (a) stays', s)
    s = sub(r'RULINGS-7 TX(\d)', r'LR460 (\1)', s)
    s = sub(r'retired by TX4', 'retired by LR460 (4)', s)
    s = sub(r'(?<![\w-])TX(\d)\b', r'LR460 (\1)', s)
    s = sub(r'(?<![\w-])M(\d{1,2})\b', lambda m: 'LR%d' % (377 + int(m.group(1))), s)
    s = sub(r'\bLR(\d+), LR\1\b', r'LR\1', s)
    s = sub(r'RULINGS-G2 P2-', 'G2R-13 Part 2 P2-', s)
    s = sub(r'RULINGS-G2 ', '', s)
    s = sub(r'(?<!LR\d\d\d )P2C-(\d+)', lambda m: 'LR%s P2C-%s' % (MAP['P2C-' + m.group(1)].replace('LR', ''), m.group(1)), s)
    s = sub(r'(?<!LR490 )\bN17\b', 'LR490 N17', s)
    s = sub(r'G2R-13 point 41', 'LR487 point 41', s)
    s = sub(r'(?<!Part 2 )(?<![\w-])P2-(\d+)', r'G2R-13 Part 2 P2-\1', s)
    s = sub(r'(?<![\w/])dk/tests/check_text_real\.py', GATE, s)
    s = sub(r'`layouts/', '`research/round7/compose/layouts/', s)
    s = sub(r'\(`strings\.goal\(id\)`\)', '(`goal(id)` of `research/round7/compose/dk/strings.py`)', s)
    return s


def row_of(src, key):
    at = [i + 1 for i, l in enumerate(src) if l.startswith('| `%s` |' % key)]
    assert len(at) == 1, (key, at)
    return at[0]


def cells(row):
    c = [p.strip(' ') for p in row.strip(' ').strip('|').split('|')]
    assert len(c) == 5 and c[0].startswith('`'), row
    return c


def row(c):
    return '| ' + ' | '.join(c[:4]) + ' | ' + (c[4] + ' |' if c[4] else '|')


def tail(row_, sentence):
    """A row with a sentence at the end of its last cell."""
    c = cells(row_); c[4] = (c[4] + ('' if c[4].endswith('.') else '.') + ' ' if c[4] else '') + sentence
    return row(c)


def extra(src):
    """The closing edits of the text file that the g2 list does not hold. Each: (line, new or None, add after?, ruling, note)."""
    ex = []
    def chg(key, f, ruling, note):
        n = row_of(src, key); new = f(src[n - 1]); assert new != src[n - 1], key
        ex.append(dict(kind='close', line=n, old=src[n - 1], new=new, why=note, name=key, ruling=ruling))
    def ph(name, f, ruling, note):
        at = [i + 1 for i, l in enumerate(src) if l.startswith('| `{%s}` |' % name)]; assert len(at) == 1, name
        new = f(src[at[0] - 1]); assert new != src[at[0] - 1]
        ex.append(dict(kind='close', line=at[0], old=src[at[0] - 1], new=new, why=note, name='{%s}' % name, ruling=ruling))
    def add(after_line, new, ruling, note, name):
        ex.append(dict(kind='close', line=after_line, old=None, new=new, why=note, name=name, ruling=ruling))

    # P2C-88 (c): menu.save.play_unsaved in capitals (the row came into v0 with LR409's words)
    def f(r):
        c = cells(r); assert c[1] == '`Play without saving`' and c[2] == 'PROPOSAL (LR409)', r
        c[1] = '`PLAY WITHOUT SAVING`'; c[2] = 'PROPOSAL (LR409; capitals LR512 P2C-88 (c))'
        return row(c)
    chg('menu.save.play_unsaved', f, 'LR512 P2C-88 (c); LR512 P2C-94 (a)', 'P2C-88 (c): the key reads `PLAY WITHOUT SAVING`. P2C-94 (a): the last cell says that the old length model refuses the row and the real measure passes it.')

    # P2C-29: menu.stable.equip, the room of the word at `main`
    def f(r):
        c = cells(r); assert c[2] == 'PROPOSAL (LR441)' and c[3] == '132/16/1' and c[4] == 'Action of an owned mount that is not equipped', r
        c[2] = 'PROPOSAL (LR441; room LR504 P2C-29)'; c[3] = '102/32/1'
        c[4] = ('Action of an owned mount that is not equipped: gold `main`. The plate is as wide as the word at `main` and the plate\'s ends ask (`equip_w`, about 148 on the upright phone; LR504 P2C-29). '
                'The room is the word\'s own: MEASURED by the text tools builder (dk.measure), `EQUIP` is 101.7 pt at 32, 102 in whole numbers')
        return row(c)
    chg('menu.stable.equip', f, 'LR504 P2C-29', 'P2C-29: the plate is as wide as the word at `main` and the plate\'s ends ask; the room of the row becomes the word\'s own, 102/32/1 (v0 has 132/16/1 from LR441).')

    # G2R-3 (2): the note of run.chest.choice_closes_fusion
    chg('run.chest.choice_closes_fusion', lambda r: tail(r, 'No state shows this with the six fusions of the catalogue (each of the twelve parents is in one fusion only). Kept for a catalogue where a weapon is a parent of two (LR478).'),
        'LR478 G2R-3 (2)', 'G2R-3 (2): the row\'s note gains the ruling\'s two sentences, word for word.')

    # P2C-106 (d): the wallet stops at the longest {gold}
    ph('gold', lambda r: r.replace('Gold in the wallet or in a run, with thousands commas |', 'Gold in the wallet or in a run, with thousands commas. The wallet stops at `9,999,999`: gold banked past it is not added (LR502 P2C-106 (d); exact rules H10) |'),
       'LR502 P2C-106 (d)', 'P2C-106 (d): the wallet\'s bound is seven digits, the text file\'s longest `{gold}`; the wallet stops there.')

    # P2C-94 (f): {dps} is bound at 9,999 (one key holds it, run.result.damage_dps)
    ph('dps', lambda r: r.replace('| `999,999` | Whole damage per second, displayed beside damage totals when its ledger supplies the value |',
                                  '| `9,999` | Whole damage per second, displayed beside damage totals when its ledger supplies the value. Four digits: the bound and its reason stand on `run.result.damage_dps`, the one key that holds it (LR512 P2C-94 (f); `999,999` until Dec 1, 2026) |'),
       'LR512 P2C-94 (f)', 'P2C-94 (f): `{dps}` is bound at `9,999`; the placeholder table says what the one key that holds it says.')

    # P2C-97 (h): the class words of an entry
    ph('class_caps', lambda r: r.replace('(LR327 and LR331; a new row of Nov 30, 2026) |',
                                         '(LR327 and LR331; a new row of Nov 30, 2026). The class words of an entry are read from the enemy\'s data by one rule, not typed for each: HEALTH is its health class; DAMAGE is the class of its strongest strike; '
                                         'SPEED is its fastest gait between attacks. For the eight lords that gives `LORD`, `CRUSHING`, `WALK` (LR507 P2C-97 (h)) |'),
       'LR507 P2C-97 (h)', 'P2C-97 (h): the rule that gives an entry its three class words, in the ruling\'s words; P2C-116 (f) accepts it as built.')

    # P2C-111 (b): rules DR and BN on one view
    chg('menu.save.other_tab', lambda r: tail(r, 'On a view where the banner of rule BN stands, the banner is rule DR\'s one reason line for everything its condition dims, and the sentence is not drawn a second time (LR500 P2C-111 (b))'),
        'LR500 P2C-111 (b)', 'P2C-111 (b): the note on rules DR and BN, in the ruling\'s words, on the row of the sentence it is about.')

    # P2C-106 (b), (c): a found weapon has its own row
    chg('menu.land.found_hint', lambda r: tail(r, 'A found weapon is told by this row with the seal\'s badge, then by `menu.land.found_named` once revealed, on every level that holds one (LR502 P2C-106 (b)): '
                                               'Levels 5 and 8 of land 1 and Level 3 of lands 2 to 7 (`GAME-PLAN-systems.md` lines 187 and 684). It stands over FEATURED EVENT where a level holds both rows (LR502 P2C-112 (f))'),
        'LR502 P2C-106 (b), (c); LR502 P2C-112 (f)', 'P2C-106 (b) and (c): a found weapon is told by its own row on every level that holds one, and the levels are STATED. LR502 P2C-112 (f): the found row stands over FEATURED EVENT.')
    chg('menu.land.featured', lambda r: tail(r, 'The row names what happens in play on that level; a found weapon is not an event and has its own row, `menu.land.found_hint` (LR502 P2C-106 (b))'),
        'LR502 P2C-106 (b)', 'P2C-106 (b): the FEATURED EVENT row names what happens in play on that level.')
    chg('menu.land.boss_time', lambda r: tail(r, 'Two digits of minutes: `03:30`, `07:00`, `10:00` (LR502 P2C-106 (a))'),
        'LR502 P2C-106 (a)', 'P2C-106 (a): a boss\'s time on the Level Panel has the clock\'s one form.')

    # P2C-80 (a): run.result.total leaves
    n = row_of(src, 'run.result.total')
    ex.append(dict(kind='close', line=n, old=src[n - 1], new=None, why='P2C-80 (a): `run.result.total` (`Total gold`) is drawn nowhere and leaves the text file.', name='run.result.total', ruling='LR499 P2C-80 (a)'))

    # P2C-101 (e): a sentence names a button by its word; and P2C-94 (a): which tool is the gate
    at = [i + 1 for i, l in enumerate(src) if l.startswith(g2.RULE_AFTER)]; assert len(at) == 1
    add(at[0], '- A sentence names a button by its word with a capital first letter, never in the button\'s capitals: `Press Collect to take it.` stands under a button that reads `COLLECT` (LR494 P2C-101 (e); STATED there: '
               '[Google\'s style guide for interface text](https://developers.google.com/style/ui-elements) says the same, "When a label is all uppercase, use sentence case").',
        'LR494 P2C-101 (e)', 'P2C-101 (e): the rule, for every sentence of the text file that names a command; the ruling\'s link carried over.', 'rule: a sentence names a button')
    add(at[0], '- The case of a word goes by its plate. A command plate\'s word is in capitals: every `hero`, `main`, `second`, `second2`, `dock`, `warn` and `danger` plate, on every screen and prompt. A tab\'s word is in capitals. '
               'The word on a `tool` plate or a `small` plate is as its key gives: mixed case on the tools and inside notices; the small `BUY` on the Loadout keeps its capitals. A chip is mixed case; a badge is as its key gives. '
               'The one exception: the six group plates of Settings stay in mixed case (`Sound`, `Display`, `Danger Marks`, `Controls`, `Gameplay`, `Save`) (LR512 P2C-88 (a) and (b); the `danger` plate: LR512 P2C-94 (e)).',
        'LR512 P2C-88 (a), (b); LR512 P2C-94 (e)', 'P2C-88 (a) and (b), P2C-94 (e): the rule of case by the plate, in the rulings\' words.', 'rule: case by the plate')
    at = [i + 1 for i, l in enumerate(src) if l.startswith('- The string passes if the wrapped lines are no more than the room\'s lines.')]; assert len(at) == 1
    add(at[0], '- The gate for fit is the real measure, `%s`, which lays each string in the real typefaces. This model is an estimate: where it refuses a string that the real measure passes, '
               '`check_text.py` prints the refusal as a note, not an error, and the row\'s last cell says so with the real widths (LR512 P2C-94 (a)).' % GATE,
        'LR512 P2C-94 (a)', 'P2C-94 (a): section 1 says which tool is the gate for fit.', 'rule: the gate for fit')
    return ex


def ruling_of(e):
    if e.get('ruling'): return e['ruling']
    w = e['why']; k = e['kind']
    if k == 'room': return 'LR512 P2C-94 (d)'
    if k == 'tx6 key': return 'LR460 (6); LR512 P2C-61 (e)' + ('; LR512 P2C-88 (c)' if 'P2C-88' in (e['new'] or '') else '') + ('; LR504 P2C-85 (e)' if 'turn_plinth' in e['name'] else '')
    if k == 'retired': return 'LR460 (4)'
    if k == 'note': return 'LR512 P2C-94 (a)'
    out = []
    if 'N17' in w: out.append('LR490 ' + re.search(r'N17(?: \(\d\))?', w).group(0))
    for m in re.finditer(r'P2C-(\d+)((?: \([a-z]\))?(?:(?:,| and) \([a-z]\))*)', w):
        s = '%s P2C-%s%s' % (MAP['P2C-' + m.group(1)], m.group(1), m.group(2))
        if s not in out: out.append(s)
    for m in re.finditer(r'(?<![\w-])P2-(54|60)\b', w):
        s = 'LR512 (my reading of the row: the map lists no point of Part 2) G2R-13 Part 2 P2-%s' % m.group(1)
        if s not in out: out.append(s)
    assert out, e
    return '; '.join(out)


def note_of(e):
    what = 'Change' if e['old'] and e['new'] else 'Insert after line %d of v0' % e['line'] if e['new'] else 'Delete'
    name = e['name']; name = name if ' ' in name else '`%s`' % name if ('.' in name or name.startswith('{')) else '`{%s}`' % name
    if e['kind'] == 'room': why = 'P2C-94 (d): a tab key\'s room is the word\'s own room inside its tab, in the use with the least to spare; the row\'s last cell says what the room was.'
    elif e['kind'] == 'note': why = 'P2C-94 (a): the row\'s last cell says that the old length model refuses it and the real measure passes it.'
    else: why = cite(e['why'])
    why = why if why.endswith(('.', ')')) and why.endswith('.') else why + '.'
    return '%s, %s (%s). %s' % (what, name, 'closing edit' if e['kind'] == 'close' else e['kind'], why)


def hunks(src, ops):
    """Line ops -> [(first line, last line, [new lines], [ops])] with no line in two hunks; a delete or an add
    takes a line of context."""
    ch = {}; adds = {}
    for e in ops:
        if e['old'] is None: adds.setdefault(e['line'], []).append(e)
        else:
            assert e['line'] not in ch and src[e['line'] - 1] == e['old'], e['line']
            ch[e['line']] = e
    touched = sorted(set(ch) | set(adds))
    groups = []
    for n in touched:
        lo = hi = n
        if n in ch and ch[n]['new'] is None and n not in adds:          # a deleted line: the line before is its context
            lo = n - 1
        if groups and lo <= groups[-1][1]: groups[-1][1] = max(groups[-1][1], hi)
        else: groups.append([lo, hi])
    out = []
    for lo, hi in groups:
        new = []; es = []
        for n in range(lo, hi + 1):
            if n in ch:
                es.append(ch[n])
                if ch[n]['new'] is not None: new.append(ch[n]['new'])
            else: new.append(src[n - 1])
            for a in adds.get(n, []): new.append(a['new']); es.append(a)
        assert new, (lo, hi)
        out.append((lo, hi, new, es))
    return out


def snippet(text, a, b, pad=0):
    """The smallest piece of text round [a, b) that stands once in it, grown by words."""
    while True:
        s = text[a:b]
        if text.count(s) == 1: return a, b
        a2 = max(0, a - 12); b2 = min(len(text), b + 12)
        assert (a2, b2) != (a, b)
        a, b = a2, b2


def other():
    """The edits of the other plan files. -> [dict(file, old, new, ruling, note)]"""
    out = []
    def rd(f): return open(os.path.join(V0, f), encoding='utf-8').read()
    def one(f, old, new, ruling, note):
        t = rd(f); assert t.count(old) == 1, (f, old, t.count(old)); assert old != new
        out.append(dict(file=f, old=old, new=new, ruling=ruling, note=note))
    # P2C-61 (b): one spelling, seven places
    for f in ('game-plan/ENEMIES-elites.md', 'game-plan/ENEMIES-rosters.md'):
        t = rd(f); ls = t.split('\n')
        for i, l in enumerate(ls, 1):
            for m in re.finditer('Judgment', l):
                off = sum(len(x) + 1 for x in ls[:i - 1])
                a, b = off + m.start(), off + m.end()
                # grow inside the line only
                while t.count(t[a:b]) != 1:
                    assert (a, b) != (off, off + len(l)), (f, i)
                    a = max(off, a - 10); b = min(off + len(l), b + 10)
                old = t[a:b]
                out.append(dict(file=f, old=old, new=old.replace('Judgment', 'Judgement'), ruling='LR512 P2C-61 (b)',
                                note='Line %d of v0: the attack `Judgment Halberd-Cross` is spelled `Judgement Halberd-Cross`, as the weapon `Thurible of Judgement` is (P2C-61 (b)).' % i))
    assert len(out) == 7, len(out)
    # P2C-106 (d): the wallet stops
    f = 'game-plan/GAME-PLAN-exact-rules.md'; t = rd(f)
    m = re.search(r'\nH9\. [^\n]*\n', t); assert m and t.count(m.group(0)) == 1
    h9 = m.group(0)
    h10 = '\nH10. The wallet\'s bound is seven digits, `9,999,999`, the longest `{gold}` of `GAME-PLAN-text.md`. The wallet stops there: gold banked past it is not added (LR502 P2C-106 (d); PROPOSAL of Project Planner).\n'
    a = t.index(h9); tailpiece = h9[-140:]; assert t.count(tailpiece) == 1
    out.append(dict(file=f, old=tailpiece, new=tailpiece + h10, ruling='LR502 P2C-106 (d)', note='A new line H10 after H9: the wallet stops at `9,999,999`; gold banked past it is not added (P2C-106 (d): "it goes into exact rules H as a new line").'))
    # P2C-88 (c), (d): a control's shown words stated in code marks, outside the screen sections
    C = 'LR512 P2C-88 (c)'
    one(f, 'Leave asks `Save and leave`, `End the run` or `Cancel`.', 'Leave asks `SAVE AND LEAVE`, `END THE RUN` or `CANCEL`.', C,
        'Line 103 of v0 (G6): the three buttons of the Leave prompt in the case of their keys, `run.pause.leave_save_btn`, `run.pause.leave_end_btn`, `run.pause.leave_cancel` (P2C-88 (c)).')
    one(f, '`Export code`, `Play without saving` and `DELETE SAVE` are the only ways on', '`EXPORT CODE`, `PLAY WITHOUT SAVING` and `DELETE SAVE` are the only ways on', 'LR512 P2C-88 (c), (d)',
        'Line 184 of v0 (the Back table): the prompt for a save that cannot be read draws `menu.save.export_code` `EXPORT CODE` on its gold plate (P2C-88 (d)) over `PLAY WITHOUT SAVING` (P2C-88 (c)).')
    f = 'game-plan/GAME-PLAN-settings.md'
    one(f, '`Remap keys` is a tapped row that opens its view', '`REMAP KEYS` is a tapped row that opens its view', C, 'Line 18 of v0: `menu.settings.key_bindings.label` reads `REMAP KEYS` (P2C-88 (c)).')
    one(f, 'tap `Collect`, `Redraw`, or choice card', 'tap `COLLECT`, `Redraw`, or choice card', C, 'Line 285 of v0: `run.chest.collect` reads `COLLECT`; `Redraw` stays (P2C-88 (c), (e)).')
    one(f, 'Choose `Rise again` or `Fall`', 'Choose `RISE AGAIN` or `FALL`', C, 'Line 287 of v0: `run.revive.rise` and `run.revive.fall` (P2C-88 (c)).')
    one(f, 'and a `Reset to defaults` button', 'and a `RESET TO DEFAULTS` button', C, 'Line 301 of v0: `menu.remap.reset` (P2C-88 (c)).')
    one(f, 'under two tabs `Keyboard` and `Controller`: the same actions', 'under two tabs `KEYBOARD` and `CONTROLLER`: the same actions', C, 'Line 307 of v0: `menu.remap.tab_keyboard` and `menu.remap.tab_controller` (P2C-88 (c)).')
    one(f, 'or `Collect` (Chest). Closing a modal', 'or `COLLECT` (Chest). Closing a modal', C, 'Line 314 of v0: `run.chest.collect` (P2C-88 (c)).')
    one('game-plan/GAME-PLAN-systems.md', 'under two tabs `Keyboard` and `Controller`; an addition he can cut', 'under two tabs `KEYBOARD` and `CONTROLLER`; an addition he can cut', C,
        'Line 640 of v0: the two tabs of the Remap view (P2C-88 (c)).')
    one('PLAN.md', 'under two tabs `Keyboard` and `Controller`. It is shown to him', 'under two tabs `KEYBOARD` and `CONTROLLER`. It is shown to him', C, 'Line 785 of v0: the two tabs of the Remap view (P2C-88 (c)).')
    # P2C-94 (a): check_text.py
    f = 'game-plan/model/check_text.py'; K = 'LR512 P2C-94 (a)'
    one(f, '4. Every string fits its room on the upright phone under the length model of section 1\n   (placeholders filled with their longest value, plurals in their longest form).',
        '4. Every string is fitted into its room on the upright phone under the length model of section 1\n   (placeholders filled with their longest value, plurals in their longest form). The model is an\n'
        '   estimate: a string it refuses is printed as a NOTE, not an error (LR512 P2C-94 (a)). The gate\n   for fit is the real measure, %s, which lays\n   each string in the real typefaces.' % GATE, K,
        'The docstring says that a fit refusal of checks 4, 5 and 6 is a note and which tool is the gate.')
    one(f, '   file defines, and its joined body fits 250/11/3.\n6. The 96 roster and named-elite Bestiary entries and the 8 lord openings fit 312/15/8.',
        '   file defines; its joined body is fitted into 250/11/3 (a refusal is a NOTE).\n6. The 96 roster and named-elite Bestiary entries and the 8 lord openings are fitted into 312/15/8\n   (a refusal is a NOTE).', K,
        'Checks 5 and 6 of the docstring: the fit is a note.')
    one(f, 'lines_out, errors = [], []\n\ndef say(s): lines_out.append(s)\ndef err(s): errors.append(s)\n',
        'lines_out, errors, notes = [], [], []\n\ndef say(s): lines_out.append(s)\ndef err(s): errors.append(s)\ndef note(s): notes.append(s)\n', K, 'A list of notes beside the list of errors.')
    one(f, r"` \| `(.*?)` \| [^|]* \| (\d+)/(\d+)/(\d+) \|', r)" + "\n    if m:\n        keyrows.append((i, m.group(1), m.group(2), int(m.group(3)), int(m.group(4)), int(m.group(5))))",
        r"` \| `(.*?)` \| [^|]* \| (\d+(?:\.\d+)?)/(\d+(?:\.\d+)?)/(\d+) \|', r)" + "\n    if m:\n        keyrows.append((i, m.group(1), m.group(2), float(m.group(3)), float(m.group(4)), int(m.group(5))))",
        'LR512 P2C-94 (d)', 'A room\'s width and size may hold a decimal (`94.5/18/1`, the tab keys\' rooms of P2C-94 (d)); without this the tool does not read such a row as a key.')
    one(f, "    if not ok: err(f'line {i} {k}: {n} lines at {cpl} chars a line, room {w}/{f}/{l}: `{full}`')",
        "    if not ok: note(f'line {i} {k}: {n} lines at {cpl} chars a line, room {w:g}/{f:g}/{l}: `{full}`')", K, 'Check 4: a refusal of the length model is a note.')
    one(f, "    if not ok: err(f'line {i} {k}: body needs {n} lines at 250/11/3: `{joined}`')", "    if not ok: note(f'line {i} {k}: body needs {n} lines at 250/11/3: `{joined}`')", K, 'Check 5: a refusal of the length model is a note.')
    one(f, "    if not ok: err(f'existing Bestiary entry over room: {e[:60]}')", "    if not ok: note(f'existing Bestiary entry over room: {e[:60]}')", K, 'Check 6: a refusal of the length model is a note.')
    one(f, "say('')\nsay('ERRORS: none' if not errors else f'ERRORS: {len(errors)}')\nfor e in errors: say('- ' + e)\n",
        "say('')\nsay('NOTES (the length model refuses these; it is an estimate, and the gate for fit is %s): ' + ('none' if not notes else str(len(notes))))\nfor e in notes: say('- ' + e)\n"
        "say('')\nsay('ERRORS: none' if not errors else f'ERRORS: {len(errors)}')\nfor e in errors: say('- ' + e)\n" % GATE, K,
        'The report prints the notes on lines of their own, over the errors; the exit code counts errors only.')
    return out


def main():
    src, ed = g2.edits()
    ex = extra(src)
    ops = ed + ex
    ref = r6.note_refusals(g2.applied(src, ops)); noted = []
    for e in ops:
        if e['new'] and e['old'] is not None or e['new']:
            n2 = r6.noted_old(e['new'])
            if n2 != e['new']: e['new'] = n2; noted.append(e['name'])
    for d in ref:          # a row of the file that no edit of this list touches
        if not d['where'].startswith('line '): continue
        at = [i + 1 for i, l in enumerate(src) if l.startswith('| `%s` |' % d['key'])]
        if len(at) == 1 and r6.OLD_MARK not in src[at[0] - 1] and not any(e['line'] == at[0] and e['old'] is not None for e in ops):
            ops.append(dict(kind='note', line=at[0], old=src[at[0] - 1], new=r6.noted_old(src[at[0] - 1]), why='', name=d['key'])); noted.append(d['key'])
    for e in ops:
        if e['new']: e['new'] = cite(e['new'], e['old'])
    g2.RULE_GLUE = cite(g2.RULE_GLUE)
    def plain(m):          # the old model's reason where the count of lines is not it: one word is longer than its line
        if int(m.group(3)) > int(m.group(5)): return m.group(0)
        return 'by its count a line holds %s characters at %s pt, and the longest of these words has %s' % (m.group(1), m.group(2), m.group(4))
    for e in ops:
        if not e['new']: continue
        if e['name'] in ('run.chest.collect', 'run.evolve.continue'):      # the status is ruled, not only proposed
            was = ': PROPOSAL of the text tools builder'
            assert e['why'].count(was) == 1, e['why']
            e['why'] = e['why'].replace(was, ' (P2C-94 (c))')
        if e['name'] == 'run.result.damage_dps':        # the source's label: the ruling says STATED; and the ruling that accepted the bound
            was = 'No rule caps it. MEASURED in the plan, `BALANCE.md` line 162, the model\'s arithmetic:'
            assert e['new'].count(was) == 1
            e['new'] = e['new'].replace(was, 'No rule of play caps it; the bound is a PROPOSAL of the text tools builder, accepted (LR512 P2C-94 (f)). STATED `BALANCE.md` line 162, from the model\'s arithmetic:')
            e['ruling'] = 'LR512 P2C-24; LR512 P2C-94 (f)'
        e['new'] = re.sub(r'by its count a line holds (\d+) characters at ([\d.]+) pt; it makes (\d+) lines? of these words, the longest of (\d+) characters, for a room of (\d+) lines?', plain, e['new'])
        if e['name'] == 'menu.codex.tab_bestiary':     # v0's own sentence on this row: the tool by its path in the repo, and the old tool stays (P2C-94 (a))
            was = 'and the fit is judged by `dk/tests/check_text_real.py`, which replaces the old tool.'
            assert e['new'].count(was) == 1
            e['new'] = e['new'].replace(was, 'and the fit is judged by `%s` (LR512 P2C-94 (a)).' % GATE)
    newtext = g2.applied(src, ops)
    t0 = '\n'.join(src)
    out = []
    for lo, hi, new, es in hunks(src, ops):
        old = '\n'.join(src[lo - 1:hi]); a = lo; b = hi
        while t0.count(old) != 1:          # more context until it stands once
            b += 1; old = '\n'.join(src[a - 1:b]); new = new + [src[b - 1]]
        rul = []
        for e in es:
            for r in ruling_of(e).split('; '):
                if r not in rul: rul.append(r)
        out.append(dict(file=TF, old=old, new='\n'.join(new), ruling='; '.join(rul),
                        note=('Lines %d to %d of v0. ' % (a, b) if b > a else 'Line %d of v0. ' % a) + ' '.join(note_of(e) for e in es), _ops=len(es), _names=[e['name'] for e in es], _kinds=[e['kind'] for e in es]))
    oth = other()
    allv = out + oth
    for i, e in enumerate(allv, 1): e['id'] = 'TX-%03d' % i
    for e in allv:
        for w in ('\u2014', 'scrape', 'scraping', 'crawl', 'crawling', 'RULINGS-', 'dk_compose', 'dk_decisions', '/home/', 'PART2-CORRECTIONS'):
            assert w not in e['new'] or w in e['old'], (e['id'], w)
    json.dump([{k: e[k] for k in ('id', 'ruling', 'file', 'old', 'new', 'note')} for e in allv], open(os.path.join(OUT, 'edits.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    open(os.path.join(SCRATCH, 'newtext.md'), 'w', encoding='utf-8').write(newtext)
    json.dump(dict(ops=[{k: v for k, v in e.items() if k != 'tab'} for e in ops], noted=noted, ref=[d['key'] for d in ref], hunks=[dict(id=e['id'], ops=e['_ops'], names=e['_names'], kinds=e['_kinds']) for e in out],
                   n_text=len(out), n_other=len(oth), n_lines=dict(change=sum(1 for e in ops if e['old'] and e['new']), add=sum(1 for e in ops if e['old'] is None), delete=sum(1 for e in ops if e['new'] is None))),
              open(os.path.join(SCRATCH, 'made.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('line edits of the text file: %d (g2 list %d, closing %d, old-model notes on untouched rows %d); rows with the old model\'s note: %d; edits.json: %d of the text file, %d of other files' % (
        len(ops), len(ed), len(ex), sum(1 for e in ops if e['kind'] == 'note'), len(noted), len(out), len(oth)))


if __name__ == '__main__':
    main()
