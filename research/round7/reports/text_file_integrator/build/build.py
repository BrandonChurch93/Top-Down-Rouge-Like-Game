#!/usr/bin/env python3
"""Builds the list of edits from the base copy and the lead's Part A file, then writes apply.py.
Scratch tool; apply.py is the deliverable and stands alone."""
import json, re, pprint, sys
BASE = '/tmp/text_file_integrator/base/'
OUT = '/home/user/workspace/dk_decisions/round7/text_file_integrator/'
PARTA = '/home/user/workspace/dk_compose/list/text_file_edits_r6.md'
TEXT = 'game-plan/GAME-PLAN-text.md'
XR = 'game-plan/GAME-PLAN-exact-rules.md'
PAGE = 'references/ROUND6-screens-run.md'
JS = 'references/ROUND6-ENTRIES.json'
rd = lambda p: open(BASE + p, encoding='utf-8', newline='').read()
E = []

# ---------- A. the 16 rows of Part A
pa = open(PARTA, encoding='utf-8').read().split('\n')
a0 = next(i for i, l in enumerate(pa) if l.startswith('## Part A.'))
a1 = next(i for i, l in enumerate(pa) if l.startswith('## Part B.'))
groups, cur, incode = [], None, False
for l in pa[a0:a1]:
    m = re.match(r'^Section `.*After line (\d+), the row of `([^`]+)`:', l)
    if m:
        cur = dict(line=int(m.group(1)), key=m.group(2), rows=[]); groups.append(cur); continue
    if l.startswith('```'):
        incode = not incode; continue
    if incode and cur is not None:
        cur['rows'].append(l)
text = rd(TEXT).split('\n')
NOTE = {
 'run.chest.gold': 'LR356: a war chest is told by one line under the number, new key `run.chest.war_gold`, 300 pt, `fine`, 1 line (RULINGS-6.md line 62)',
 'run.chest.redraw': 'LR355: a dimmed Redraw carries one reason line under it, two new keys, both rooms 300 pt, `fine`, 2 lines (RULINGS-6.md line 61)',
 'run.victory.next': 'LR374: `CONTINUE` (new key `run.victory.continue`, same room) on every lord\'s level (RULINGS-6.md line 86)',
 'menu.resume.abandon': 'LR390: the five new keys of a saved run this build cannot read, with their rooms (RULINGS-6.md line 125)',
 'menu.save.incompatible': 'LR409: second button `Play without saving`, new key `menu.save.play_unsaved`, 132/16/2 (RULINGS-6.md line 148)',
 'menu.map.lock_place': 'LR460 (5): the land\'s action in the World Map\'s land tip is `menu.map.enter` `ENTER`, room 132/16/1 as `menu.land.start` (RULINGS-7.md line 11)',
 'menu.land.found_hint': 'LR418: `menu.land.found_hint` gives way to `Found here: {weapon}`, new key `menu.land.found_named`, 312/16/2 (RULINGS-6.md line 160)',
 'menu.stable.equipped': 'LR441: an owned mount that is not equipped shows `EQUIP`, new key `menu.stable.equip`, 132/16/1 (RULINGS-6.md line 192)',
 'menu.settings.mouse_steer_hold_required.label': 'LR399: dimmed with `Needs Mouse control set to Steer`, new key `menu.settings.needs_steer`, 312/14/1 (RULINGS-6.md line 137)',
 'menu.settings.save_ok': 'LR396: new words `menu.settings.save_scope` and `menu.settings.not_in_run`, 312/14/2 each (RULINGS-6.md line 134)',
}
allrows = []
extra_rows = []
# the lead's small ruling N3 (integrate2/NEW-SMALL-RULINGS.md, 6:17 PM MT): one more key, placed straight after its sibling
N3 = 'the lead\'s small ruling N3 (integrate2/NEW-SMALL-RULINGS.md) and the lead\'s mail'
EXTRA = {
 'menu.save.incompatible': (['| `menu.save.unreadable` | `This save is damaged and cannot be read. Export the code to keep what is left, or play without saving.` | PROPOSAL of Project Planner, Nov 30, 2026 (read with LR409) | 312/16/4 | Shown in the place of `menu.save.incompatible` when the save is broken and not from a newer version |'],
    '. Before it, straight after `menu.save.incompatible`, the row of the new key `menu.save.unreadable`, room 312/16/4 as its sibling, and the fills cell of `menu.save.incompatible` gains its sentence; words of %s' % N3),
}
# the lead's answer A4 (LEAD-ANSWERS.md, 6:10 PM MT), points 2 and 5: cells changed in rows that stand
A4 = 'the lead\'s answer A4 (integrate2/LEAD-ANSWERS.md)'
ANCHOR = {
 'run.chest.gold': ('| `chest_gold` plus `chest_overflow_gold` |',
                    '| The sum of every source: `chest_gold`, `chest_overflow_gold` and, in a war chest, `war_chest_gold` (LR356) |',
                    '. Also the fills cell of `run.chest.gold` itself, words of %s point 5' % A4),
 'run.victory.next': ('| PROPOSAL (Systems section 11; drawn `CONTINUE` is MEASURED, retired) |',
                      "| PROPOSAL (Systems section 11; the drawn `CONTINUE` is MEASURED and stands on a lord's level as `run.victory.continue`, LR374) |",
                      '. Also the status cell of `run.victory.next` itself, words of %s point 5' % A4),
 'menu.save.incompatible': ('| Recovery for data the build cannot read |',
                            '| Recovery for data the build cannot read. Shown when the save is from a newer version (LR409) |', ''),
}
for n, g in enumerate(groups, 1):
    anchor = text[g['line'] - 1]
    assert anchor.startswith('| `%s` |' % g['key']), (g, anchor)
    rows = []
    for r in g['rows']:
        r2, k = re.subn(r'PROPOSAL \(RULINGS-6 [RM]\d+, (LR\d+)\)', r'PROPOSAL (\1)', r)
        if not k:
            r2, k = re.subn(r'PROPOSAL \(RULINGS-7 TX5\)', 'PROPOSAL (LR460 (5))', r)
        assert k == 1, r
        if g['key'] == 'menu.map.lock_place':
            assert r2.count('(RULINGS-6 M37)') == 1
            r2 = r2.replace('(RULINGS-6 M37)', '(LR414)')   # the lead's answer A4 point 2
        assert 'RULINGS-' not in r2, r2
        cells = r2.strip().strip('|').split(' | ')
        assert len(cells) == 5 and r2.count('|') == 6, r2
        rows.append(r2)
    lrs = sorted(set(re.search(r'PROPOSAL \((LR\d+(?: \(\d+\))?)\)', r).group(1) for r in rows))
    assert len(lrs) == 1
    allrows += rows
    anchor2, more = anchor, ''
    if g['key'] in ANCHOR:
        a, b, more = ANCHOR[g['key']]
        assert anchor.count(a) == 1
        anchor2 = anchor.replace(a, b)
    nrows = len(rows)
    if g['key'] in EXTRA:
        ex, more = EXTRA[g['key']]
        for r in ex:
            assert len(r.strip().strip('|').split(' | ')) == 5 and r.count('|') == 6, r
        rows = ex + rows
        extra_rows += ex
    if g['key'] == 'menu.map.lock_place':
        more = '. In the fills cell the short name of the ruling is written `(LR414)`, %s point 2' % A4
    E.append(dict(id='A%02d' % n, ruling=lrs[0], file=TEXT, old=anchor + '\n',
                  new=anchor2 + '\n' + '\n'.join(rows) + '\n',
                  note='Insert %d row%s after the row of `%s`. %s%s' % (nrows, 's' if nrows > 1 else '', g['key'], NOTE[g['key']], more)))
assert len(allrows) == 16 and len(extra_rows) == 1 and len(groups) == 10, (len(allrows), len(groups))
o = '| `run.card.badge_held` | `Held` | PROPOSAL | 80/11/1 | Card kept by Hold from the last hand |'
assert text[133] == o
E.append(dict(id='A11', ruling='LR349 (5)', file=TEXT, old=o,
              new='| `run.card.badge_held` | `Held` | PROPOSAL | 80/11/1 | The card picked by Hold in this hand, and the card kept by Hold from the last hand (LR349 (5)) |',
              note='Fills cell of `run.card.badge_held`: the picked card takes the badge in this hand too (RULINGS-6.md line 52, point (5)); words of %s point 5' % A4))

# ---------- B. exact rules
def x(id, ruling, old, new, note):
    E.append(dict(id=id, ruling=ruling, file=XR, old=old, new=new, note=note))
x('B01', 'LR349 (5)', 'Confirming spends one use, puts a Held for next hand badge on it and keeps it available as a pick now.',
  'Picking it spends one use, puts the badge `Held` (`run.card.badge_held`) on it and ends the pick step with no confirm (LR349 (5)), and keeps it available as a pick now.',
  'C3: the picked card takes the badge `Held` and Hold has no confirm (RULINGS-6.md line 52, point (5)); the sentence is the lead\'s, %s point 3; the draft\'s row 16 found `Held for next hand` here' % A4)
o = 'dim at zero or when no other allocation exists; hide it if not owned.'
x('B02', 'LR355', o,
  o + ' A dimmed Redraw keeps its count and carries one reason line under it: `Used this run` (`run.chest.redraw_dim_used`) with no charge left, `Nothing to redraw in this chest` (`run.chest.redraw_dim_none`) with a charge left and no other way to give the ranks (LR355).',
  'D6: the ruling adds the reason line under a dimmed Redraw and cites exact rules D6 for the second case (RULINGS-6.md line 61)')
o = 'It never picks a transformation, redraws, or collects.'
x('B03', 'LR358', o,
  o + ' The plated Skip button is drawn on every reveal and holds focus; a tap anywhere on the reveal also skips, as do `Space`, `Enter`, a click and controller `A`. On a choice and on the summary only the buttons act; a tap elsewhere does nothing. The press that skips is used up (LR358).',
  'D7: the plated Skip button stands and a tap anywhere on a reveal also skips; the ruling says D7\'s last sentence is about platform Back and stays (RULINGS-6.md line 64); the draft\'s row 25')
o = "F6. Ordinary Victory Next opens the next level's Loadout."
x('B04', 'LR374', o,
  o + " The main button reads `NEXT LEVEL` (`run.victory.next`) on levels 1 to 9 and `CONTINUE` (`run.victory.continue`) on every lord's level, where it never opens a level; Next in this rule names that button under either word (LR374).",
  'F6: the ruling leaves what the press does and changes the word on the button on a lord\'s level (RULINGS-6.md line 86, which cites exact rules F6)')
o = 'retain the last known good save and avoid a saved check mark.'
x('B05', 'LR408', o,
  o + ' The banner has no X: it stays while the condition holds and goes when a save succeeds. Over a prompt it stands outside the prompt, and it is not drawn over live play (LR408).',
  'H7: rule BN, the standing banner (RULINGS-6.md line 108, used by LR380 and LR408, lines 115 and 147), says where the persistent banner of H7 is not drawn')
o = '| Level-up cards | Frozen ride | Does nothing; use explicit pick/tool and Cancel on tool selector |'
x('B06', 'LR349 (4)', o,
  "| Level-up cards | Frozen ride | Does nothing; use explicit pick/tool and Cancel on tool selector. Inside the pick step of Hold or Banish, Back does what the step's `Cancel` does and nothing else; it never closes the hand (LR349 (4)) |",
  'Back table: the ruling amends this one cell for the pick step alone (RULINGS-6.md line 52, point (4))')

# the lead's answer A4, points 3 and 4: six lines the rulings did not name, four rows the Back table lacks
x('B07', 'LR349 (5)', 'Tool targets and their confirm use explicit buttons, with Cancel returning to the same hand.',
  "Tool targets and Banish's confirm use explicit buttons, with Cancel returning to the same hand; Hold has no confirm, the pick ends its step (LR349 (5)).",
  'C6: only Banish keeps a confirm (RULINGS-6.md line 52, point (5)); words of %s point 3' % A4)
o = 'on opening or advancing a chest decision.'
x('B08', 'LR359', o,
  o + ' On the evolve or fuse choice only, a press that lands inside `card_input_delay_s` is ignored and starts the delay again, so that choice arms only after the whole delay has passed without a press; the summary keeps the plain delay (LR359).',
  'D7: the delay starts again on the evolve or fuse choice only (RULINGS-6.md line 65); words of %s point 3' % A4)
x('B09', 'LR418', 'The map marks the appropriate dark silhouette with a find hint.',
  "The map marks the appropriate dark silhouette with a find hint; once the weapon of a level is revealed, the dark shape on that level's seal becomes the weapon's own icon and stays, bought or not (LR418).",
  'E1: the seal shows the weapon\'s own icon once revealed (RULINGS-6.md line 160); words of %s point 3' % A4)
x('B10', 'LR409', 'allow playing in memory or an explicit reset after exporting what can be read.',
  'offer an export of what can be read, playing in memory, or an explicit reset, the export first and in focus; the reset does not wait for an export (LR409).',
  'H9: three ways on, the export first and in focus (RULINGS-6.md line 148); words of %s point 3' % A4)
def row_after(id, ruling, anchor, row, note):
    x(id, ruling, anchor + '\n', anchor + '\n' + row + '\n', note)
def row_before(id, ruling, anchor, row, note):
    x(id, ruling, anchor + '\n', row + '\n' + anchor + '\n', note)
row_after('B11', 'LR390', "| Abandon or Abandon-and-ride confirm | Resume panel or requested ride's caller | Cancels and preserves the saved ride |",
  '| Discard run confirm | Resume panel of a run this build cannot read | Cancels and keeps the run where it was (LR390) |',
  'Back table, new row after the row of the Abandon confirm (RULINGS-6.md line 125); words of %s point 4' % A4)
row_after('B12', 'LR404', '| Import preview | Settings | Cancels without replacing anything |',
  '| Import entry view | Settings | Returns to Settings without replacing anything (LR404) |',
  'Back table, new row after the row of Import preview (RULINGS-6.md line 143); words of %s point 4' % A4)
row_before('B13', 'LR400', '| Delete save confirm | Previous confirm step, then Settings | Backs out of one confirmation without deleting |',
  '| Remap keys | Settings | Returns to Settings with the bindings as set; while the key prompt is open Back closes the prompt only (LR400) |',
  'Back table, new row after the row of the Import entry view, which B12 adds; so it is anchored before the row of Delete save confirm (RULINGS-6.md line 138); words of %s point 4' % A4)
row_before('B14', 'LR409', "| Progress cannot be saved | Visible screen behind the banner | Uses that screen's Back route; never dismisses the warning while storage fails |",
  '| Save cannot be read | Nothing; it opens before the Title | Does nothing; `Export code`, `Play without saving` and `DELETE SAVE` are the only ways on, and Back defaults to none of them (LR409; PROPOSAL of Project Planner, Nov 30, 2026) |',
  'Back table, new row before the row of Progress cannot be saved (RULINGS-6.md line 148); that Back does nothing here is the lead\'s PROPOSAL of Nov 30, 2026, words of %s point 4' % A4)
x('B15', 'LR457', '| Credits | Campaign ending, otherwise Settings or Main caller |', '| Credits | Campaign ending, otherwise Settings (LR457) |',
  'Back table, Credits row, second cell: Credits open from Settings only (RULINGS-6.md line 211); words of %s point 3' % A4)
x('B16', 'LR456', "the credits' Continue opens the fully open World Map", "the credits' `WORLD MAP` button opens the fully open World Map (LR456)",
  'Back table, Credits row, third cell: the button of the finale is `WORLD MAP` (RULINGS-6.md line 210); words of the lead\'s mail after A4 and of integrate2/LEAD-ANSWERS.md block A5 point 6')

# ---------- C. the Fae Glamour moment, four entries, page and JSON
J = json.loads(rd(JS))
page = rd(PAGE)
js = rd(JS)
TAIL_OLD = 'then copy absent and lane starts at real feet. Step 0.22 s; 1.50×0.52 L lane and full 0.72 s warning.'
TAIL_NEW = 'then copy absent and full wind-up at new feet, shadow under the real body, no lane (LR474 (1)). Step 0.22 s; full 0.72 s wind-up.'
PIN_OLD = 'AT23-4 m1-m3 individual copy, physical step and lane crops; EN30-2 Gloam Hound body cut-out'
PIN_NEW = 'AT23-4 m1-m3 individual copy, physical step and wind-up crops; EN30-2 Gloam Hound body cut-out'
ents = [e for e in J if e['sheet'] == 'UI86' and e['name'] == 'Land rule / Fae Glamour']
assert [e['new'] for e in ents] == ['UI86-1', 'UI86-2', 'UI86-3', 'UI86-4']
n = 0
def c(ruling, file, old, new, note):
    global n
    n += 1
    E.append(dict(id='C%02d' % n, ruling=ruling, file=file, old=old, new=new, note=note))
for e in ents:
    assert e['pass_in'][1] == PIN_OLD and e['test'].endswith(TAIL_OLD)
    who = '%s, follows %s, %s' % (e['new'], e['follows'], e['device'])
    p0 = '- Pass in: (1) %s; (2) %s;' % (e['pass_in'][0], PIN_OLD)
    p1 = '- Pass in: (1) %s; (2) %s;' % (e['pass_in'][0], PIN_NEW)
    c('LR474 (1)', PAGE, p0, p1, 'Page, %s, Pass in: `lane` becomes `wind-up` (RULING-PART8.md line 46, third bullet of P8-B1)' % who)
    t0 = '- Test: ' + e['test'] + '\n'
    t1 = '- Test: ' + e['test'][:-len(TAIL_OLD)] + TAIL_NEW + '\n'
    c('LR474 (1)', PAGE, t0, t1, 'Page, %s, Test: the lane beat becomes `full wind-up at new feet, shadow under the real body, no lane` (RULING-PART8.md line 46)' % who)
for e in ents:
    who = '%s, follows %s, %s' % (e['new'], e['follows'], e['device'])
    d = lambda s: json.dumps(s, ensure_ascii=False)
    p0 = '   %s,\n   %s,\n' % (d(e['pass_in'][0]), d(PIN_OLD))
    p1 = '   %s,\n   %s,\n' % (d(e['pass_in'][0]), d(PIN_NEW))
    c('LR474 (1)', JS, p0, p1, 'List, %s, pass_in: the same change as on the page' % who)
    t0 = '  "test": %s,\n' % d(e['test'])
    t1 = '  "test": %s,\n' % d(e['test'][:-len(TAIL_OLD)] + TAIL_NEW)
    c('LR474 (1)', JS, t0, t1, 'List, %s, test: the same change as on the page' % who)

# every old once in base, no overlap
for f in sorted(set(e['file'] for e in E)):
    t = rd(f); spans = []
    for e in E:
        if e['file'] != f: continue
        assert t.count(e['old']) == 1, (e['id'], t.count(e['old']))
        assert t.count(e['new']) == 0, e['id']
        assert '\u2014' not in e['new'] and '\u2013' not in e['new'], e['id']
        if f != JS:
            assert '"' not in e['new'], e['id']
        i = t.index(e['old']); spans.append((i, i + len(e['old']), e['id']))
    spans.sort()
    for a, b in zip(spans, spans[1:]):
        assert a[1] <= b[0], (a, b)
print(len(E), 'edits')

tpl = open(OUT + 'build/apply_template.py', encoding='utf-8').read()
lit = pprint.pformat(E, width=150, sort_dicts=False)
assert eval(lit) == E
open(OUT + 'apply.py', 'w', encoding='utf-8').write(tpl.replace('EDITS = []  # @@EDITS@@', 'EDITS = ' + lit))
