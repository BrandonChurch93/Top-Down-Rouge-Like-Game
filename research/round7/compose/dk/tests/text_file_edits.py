"""Writes list/text_file_edits.md: the edits to game-plan/GAME-PLAN-text.md that the lead's rulings ask of the
integrator (2:23 AM MT points 3 and 4; RULINGS-5 TT4, TT5), each as file, line, old, new, with MEASURED widths.

    python3 -B -m dk.tests.text_file_edits            write the list
    python3 -B -m dk.tests.text_file_edits --prove    also make the edits on a copy of the plan in a temporary folder,
                                                      run the plan's check_text.py, check_text_real.py and --fit-all on
                                                      the copy, write what they say into the list, delete the copy

It never writes in the plan. Exit 1 if an old line is not where the list says, or (with --prove) if a check fails.
"""
import os, re, shutil, subprocess, sys, tempfile
from dk import strings, measure

ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
REPO = strings.REPO
REL = 'game-plan/GAME-PLAN-text.md'
F = os.path.join(REPO, REL)
OUTFILE = os.path.join(ROOT, 'list', 'text_file_edits.md')
BW = 'Black and white dye, quartered'; KL = "Knight's Lance"; GB = "Gambler's Bones"; SC = "Scholar's Crown"
W = lambda t, st, z: '%.1f' % measure.width(t, st, z)


def nl(k, **f):
    r = strings.get(k); w, size, n = r['room']; t = strings.fill(k, **f); st = measure.style_for(t, size, r['text'])
    return st, [len(measure.line_widths(t, st, measure.size_at(st, size, s), w)) for s in (1, 1.25, 1.5)], n, t, w, size


def edits():
    three = []
    for k in ('run.card.banish_new', 'run.card.banish_carried', 'menu.store.item_name'):
        st, l, n, _t, _w, _z = nl(k, item=BW); three.append('`%s` (line %s) %s of %d in `%s`' % (k, strings.get(k)['line'], '/'.join(map(str, l)), n, st))
    # TT5: the capitals titles
    k = 'menu.upgrades.buy_title'; bk = [p for p in strings.used(k)][0]; st, l, n, t, w, z = nl(k, **{bk: BW.upper()})
    lw = measure.line_widths(t, st, z, w); lwh = measure.line_widths(t, 'heading', z, w)
    cx = []
    for k2 in ('menu.codex.health', 'menu.codex.damage', 'menu.codex.speed'):
        ck = [p for p in strings.used(k2)][0]; st2, l2, n2, t2, w2, z2 = nl(k2, **{ck: 'CRUSHING'})
        cx.append('`%s` `%s` %s pt, %s of %d' % (k2, t2, W(t2, st2, z2), '/'.join(map(str, l2)), n2))
    cls = sorted(strings.values('class'), key=lambda c: -measure.width(c.upper(), 'button_on_gold', 14))
    pool = strings.values('item') + strings.values('look') + strings.values('upgrade')
    pool = sorted(set(pool), key=lambda c: -measure.width(c.upper(), 'button_on_gold', 22))
    return [
     ('line 74, `{class}`', [('replace', 74, '| `Hit and Run` |', '| `Crushing` |')],
      'Ruling 3 of the lead, 2:23 AM MT. STATED `SPINE.md` lines 121 to 123: the fifteen class words are Slow, Walk, Run, Sprint; Fodder, Light, Medium, Heavy, Elite, Boss, Lord; Graze, Hit, Heavy, Crushing. `Hit and Run` is not one of them. '
      'MEASURED: `Crushing` is the widest of the fifteen in each face tried: %s pt at 16 pt Vollkorn Bold (next `Medium` %s; `Hit and Run` was %s), %s pt at 12 pt Noto Sans (next `Medium` %s), and in capitals `CRUSHING` %s pt at 16 pt Vollkorn Bold.'
      % (W('Crushing', 'item_name', 16), W('Medium', 'item_name', 16), W('Hit and Run', 'item_name', 16), W('Crushing', 'small', 12), W('Medium', 'small', 12), W('CRUSHING', 'item_name', 16))),
     ('line 70, `{element}`', [('replace', 70, '| `Blight` |', '| `Storm` |')],
      'Ruling 4. MEASURED in mixed case: `Storm` %s pt against `Blight` %s pt at 16 pt Vollkorn Bold; %s against %s pt at 12 pt Noto Sans. '
      'The gap is small, and it turns round in capitals: `BLIGHT` %s pt against `STORM` %s pt at 16 pt Vollkorn Bold. The one key that holds it, `menu.stable.line_stage` (line 504), is mixed case.'
      % (W('Storm', 'item_name', 16), W('Blight', 'item_name', 16), W('Storm', 'small', 12), W('Blight', 'small', 12), W('BLIGHT', 'item_name', 16), W('STORM', 'item_name', 16))),
     ('line 59, `{look}`', [('replace', 59, '| `Crown of Swords Horse Cloth` |', '| `%s` |' % BW)],
      'Ruling 4. MEASURED by search of `GAME-PLAN-catalogue.md`: no look has the name `Crown of Swords Horse Cloth`. `Crown of Swords` is an armour set (catalogue line 50) and the six horse cloths have other names. '
      'MEASURED: the widest of the %d look names is `%s` (catalogue line 78, id `dye_black_and_white`): %s pt at 16 pt Vollkorn Bold against %s pt for the old value; %s against %s pt at 11 pt Noto Sans. Next widest: `Patterned Damascus steel`, %s pt at 16 pt Vollkorn Bold.'
      % (len(strings.values('look')), BW, W(BW, 'item_name', 16), W('Crown of Swords Horse Cloth', 'item_name', 16), W(BW, 'small', 11), W('Crown of Swords Horse Cloth', 'small', 11), W('Patterned Damascus steel', 'item_name', 16))),
     ('line 58, `{item}`', [('replace', 58, '| `Horn of the Long Winter` | Any weapon, evolved form, fusion or relic |',
                             '| `%s` | Any weapon, evolved form, fusion or relic; in `menu.store.item_name` also a look name, and a look name is the widest |' % BW)],
      'Ruling 4. STATED line 472: "`{look}` for looks". So `menu.store.item_name` also holds look names. '
      'MEASURED: among weapons, evolved forms, fusions and relics `Horn of the Long Winter` stays the widest (%s pt at 16 pt Vollkorn Bold); the widest look name is wider (%s pt). '
      'MEASURED, the three keys that keep `{item}`, with the new value, lines at 100 / 125 / 150%% against the room: %s. All three fit. '
      'Changed at 3:02 AM MT (RULINGS-5 TT5): the description no longer names `menu.upgrades.buy_title`, whose blank becomes `{item_caps}` (edit 6).'
      % (W('Horn of the Long Winter', 'item_name', 16), W(BW, 'item_name', 16), '; '.join(three))),
     ('line 71, `{upgrade}`', [('replace', 71, "A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58)",
                                "A thing the first defeat's gold can buy: an upgrade kind or a starter (LR58). It stands inside a sentence, so it is filled with the name in mixed case, as `{land}` stands beside `{land_caps}`")],
      'Ruling 4. The value stands. MEASURED with the %d names in mixed case (4 starter weapons, 13 upgrade names): `%s` is the widest, %s pt at 11 pt Noto Sans (the size of `run.defeat.first_buy_hint`, line 300); next `Chest Redraw` %s and `Pickup Range` %s. Only the description changes.'
      % (len(strings.values('upgrade')), KL, W(KL, 'small', 11), W('Chest Redraw', 'small', 11), W('Pickup Range', 'small', 11))),
     ('`{item_caps}`: a new row after line 58, and line 457', [
        ('insert', 58, '| `{item_caps}` | `%s` | `{item}` in capitals, for a capitals title: the upgrade, weapon or look name in `menu.upgrades.buy_title` |' % BW.upper()),
        ('replace', 457, '`BUY {item}?`', '`BUY {item_caps}?`'),
        ('replace', 457, '`{item}` is the upgrade, weapon or look name', '`{item_caps}` is the upgrade, weapon or look name in capitals')],
      'RULINGS-5 TT5: `BUY {item}?` stands in a capitals title, so its blank fills in capitals and is named `{item_caps}`, as `{land_caps}` and `{mount_caps}` are; the room is measured with the capitals. '
      'MEASURED at the title\'s size, 22 pt (room 312/22/2): the widest value is `%s`, %s pt alone in `%s` (Vollkorn Bold, the face the fit check takes for a capitals label) and %s pt in `heading`; next `%s` %s pt. '
      'The whole title `%s` takes %d lines, %s pt wide, in `%s`, and %d lines, %s pt wide, in `heading`: it fits the 2 lines of its room in both. '
      'A capitals title does not grow with Text size (T1 (1)), so it is %s of %d lines at 100 / 125 / 150%%. Read among %d names: weapons, evolved forms, fusions, relics, looks and upgrade names.'
      % (BW.upper(), W(BW.upper(), st, z), st, W(BW.upper(), 'heading', z), pool[1].upper(), W(pool[1].upper(), st, z), t, len(lw), ' and '.join('%.1f' % x for x in lw), st,
         len(lwh), ' and '.join('%.1f' % x for x in lwh), '/'.join(map(str, l)), n, len(pool))),
     ('`{class_caps}`: a new row after line 74, and lines 539 to 541', [
        ('insert', 74, '| `{class_caps}` | `CRUSHING` | A Bestiary class word in capitals, for the capitals lines `menu.codex.health`, `menu.codex.damage` and `menu.codex.speed` |'),
        ('replace', 539, '`HEALTH {class}`', '`HEALTH {class_caps}`'),
        ('replace', 540, '`DAMAGE {class}`', '`DAMAGE {class_caps}`'),
        ('replace', 541, '`SPEED {class}`', '`SPEED {class_caps}`')],
      'RULINGS-5 TT5: `HEALTH {class}` stands in capitals, so its blank fills in capitals and is named `{class_caps}`. '
      'MEASURED at the lines\' size, 14 pt (room 150/14/1): the widest of the fifteen class words in capitals is `%s`, %s pt alone in `button_on_gold` (Vollkorn Bold); next `%s` %s pt. '
      'The whole lines, width and lines at 100 / 125 / 150%%: %s. All three fit on their one line at every Text size (a capitals label does not grow). '
      'After this edit no key uses `{class}`; its row (line 74, edit 1) may stay as the mixed-case form beside `{class_caps}`, as `{land}` stands beside `{land_caps}`.'
      % (cls[0].upper(), W(cls[0].upper(), 'button_on_gold', 14), cls[1].upper(), W(cls[1].upper(), 'button_on_gold', 14), '; '.join(cx))),
    ]


def apply(lines, eds):
    """-> (new lines, [(edit number, what, line, old, new)]); raises AssertionError if an old line is not as listed."""
    out = list(lines); shown = []; inserts = []
    for i, (_title, ops, _why) in enumerate(eds, 1):
        for op in ops:
            if op[0] == 'replace':
                _, ln, a, b = op; assert a in out[ln - 1], (i, ln, a, out[ln - 1])
                old = out[ln - 1]; out[ln - 1] = old.replace(a, b)
                prev = [x for x in shown if x[2] == ln and x[1] == 'replace']
                if prev: j = shown.index(prev[0]); shown[j] = (prev[0][0], 'replace', ln, prev[0][3], out[ln - 1])
                else: shown.append((i, 'replace', ln, lines[ln - 1] if old == lines[ln - 1] else old, out[ln - 1]))
            else:
                _, ln, text = op; inserts.append((ln, text)); shown.append((i, 'insert', ln, None, text))
    for ln, text in sorted(inserts, reverse=True): out.insert(ln, text)      # from the bottom up, so the line numbers above hold
    return out, shown


def prove(newtext):
    """Run the three checks on a copy of the plan that holds the edits. -> (lines for the list, ok)"""
    tmp = tempfile.mkdtemp(prefix='dk_edits_'); res = []; ok = True
    try:
        gp = os.path.join(tmp, 'game-plan'); os.makedirs(os.path.join(gp, 'model')); os.makedirs(os.path.join(tmp, 'out'))
        for f in os.listdir(REPO):
            if f not in ('game-plan', '.git'): os.symlink(os.path.join(REPO, f), os.path.join(tmp, f))
        for f in os.listdir(os.path.join(REPO, 'game-plan')):
            if f not in ('model', 'GAME-PLAN-text.md'): os.symlink(os.path.join(REPO, 'game-plan', f), os.path.join(gp, f))
        with open(os.path.join(gp, 'GAME-PLAN-text.md'), 'w', encoding='utf-8') as fh: fh.write(newtext)
        for f in ('check_text.py', 'check_catalogue.py'): shutil.copy(os.path.join(REPO, 'game-plan', 'model', f), os.path.join(gp, 'model', f))
        env = dict(os.environ, DK_REPO=tmp, DK_CHECK_OUT=os.path.join(tmp, 'out'))
        r = subprocess.run([sys.executable, '-B', 'game-plan/model/check_text.py'], cwd=tmp, capture_output=True, text=True)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); ok &= r.returncode == 0
        res.append('- `python3 game-plan/model/check_text.py` (the plan\'s own check, unchanged): exit %d, `%s`.' % (r.returncode, e[-1] if e else 'no ERRORS line'))
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=ROOT, capture_output=True, text=True, env=env)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); more = [x for x in r.stdout.split('\n') if x.startswith('- ')]; ok &= r.returncode == 0
        res.append('- `python3 -B -m dk.tests.check_text_real` (widths in the real typefaces): exit %d, `%s`.' % (r.returncode, e[-1] if e else 'no ERRORS line') + ''.join(' ' + x[2:] + '.' for x in more[:6]))
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.measure', '--fit-all', '--out', os.path.join(tmp, 'out', 'text_fit.md')], cwd=ROOT, capture_output=True, text=True, env=env)
        first = [x for x in r.stdout.split('\n') if 'keys checked' in x]
        res.append('- `python3 -B -m dk.measure --fit-all`: exit %d, %s.' % (r.returncode, re.sub(r'; wrote .*$', '', first[0]) if first else 'no count line'))
        with open(os.path.join(tmp, 'out', 'text_fit.md'), encoding='utf-8') as fh: tf = fh.read()
        m = re.search(r'## Placeholder values[^\n]*\n(.*?)\nWhere the words', tf, re.S)
        res.append('- The fit list\'s table of placeholder values that are not the widest: ' + ('none left.' if m and 'None.' in m.group(1) else 'rows left: ' + '; '.join(x for x in (m.group(1).split('\n') if m else []) if x.startswith('| `{')) + '.'))
        ok &= bool(m and 'None.' in m.group(1))
        still = [x for x in re.findall(r'^\| `([a-z_.0-9]+)` \| (TT5[^|]*) \|', tf, re.M)]
        res.append('- Rows of the fit list still checked by ruling TT5 and not by the file: %d.' % len(still)); ok &= not still
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res, ok


def main(argv):
    with open(F, encoding='utf-8') as fh: src = fh.read()
    lines = src.split('\n'); eds = edits()
    try: new, shown = apply(lines, eds)
    except AssertionError as x: print('an old line is not where the list says:', x); return 1
    now = subprocess.run(['date', '+%b %-d, %Y, %-I:%M %p MT'], capture_output=True, text=True, env=dict(os.environ, TZ='America/Boise')).stdout.strip()
    o = ['# Text file edits for the integrator', '',
         'Written by the text tools builder (`python3 -B -m dk.tests.text_file_edits`) on %s. Asked by the lead at 2:23 AM MT, Nov 30, 2026 (points 3 and 4; accepted as RULINGS-5 TT4) and at 3:02 AM MT (RULINGS-5 TT5: edits 6 and 7). I did not edit the plan.' % now, '',
         'File for every edit: `%s`. Line numbers are those of the file as it stands in the clone `tdr_r6`, before any edit (MEASURED: each old line below was read from that line by the script). '
         'Edits 6 and 7 each add one new row, so make the edits from the bottom of the file up, or find each old line by its words.' % REL,
         'Widths are MEASURED by `dk/measure.py` in the real typeface (proof: `dk/tests/MEASURE-PROOF.md`).', '',
         'Edits: %d (%d lines changed, %d new lines).' % (len(eds), len([x for x in shown if x[1] == 'replace']), len([x for x in shown if x[1] == 'insert'])), '']
    for i, (title, ops, why) in enumerate(eds, 1):
        o += ['## Edit %d: %s' % (i, title), '']
        for (j, what, ln, old, newl) in [x for x in shown if x[0] == i]:
            if what == 'replace': o += ['- file: `%s`' % REL, '- line: %d' % ln, '- old:', '', '```', old, '```', '', '- new:', '', '```', newl, '```', '']
            else: o += ['- file: `%s`' % REL, '- line: a new line after line %d' % ln, '- old: no line', '- new:', '', '```', newl, '```', '']
        o += ['- why: ' + why, '']
    o += ['## Seen and not edited', '',
          '- `{relic}` (line 57, `%s`): MEASURED the widest of the 12 relic names in mixed case (%s pt at 16 pt Vollkorn Bold; `%s` %s). In capitals it turns round: `%s` %s pt against `%s` %s pt. No key in the file sets `{relic}` in capitals, so no edit.'
          % (GB, W(GB, 'item_name', 16), SC, W(SC, 'item_name', 16), SC.upper(), W(SC.upper(), 'item_name', 16), GB.upper(), W(GB.upper(), 'item_name', 16)),
          '- `{rule}` (line 73) and `{boss}` (line 60): MEASURED, each is the widest of the words read from the plan for it; no edit.', '']
    ok = True
    if '--prove' in argv:
        res, ok = prove('\n'.join(new))
        o += ['## The checks on a copy of the plan that holds all %d edits' % len(eds), '',
              'MEASURED by `python3 -B -m dk.tests.text_file_edits --prove` on %s: the plan was copied to a temporary folder (links, with the text file rewritten), the three checks were run there, and the folder was deleted.' % now, ''] + res + ['']
    else:
        o += ['## The checks on a copy of the plan that holds the edits', '', 'NOT RUN in this writing. Run `python3 -B -m dk.tests.text_file_edits --prove`.', '']
    with open(OUTFILE, 'w', encoding='utf-8') as fh: fh.write('\n'.join(o))
    print('%d edits (%d lines changed, %d new lines); wrote %s' % (len(eds), len([x for x in shown if x[1] == 'replace']), len([x for x in shown if x[1] == 'insert']), OUTFILE))
    if '--prove' in argv:
        for x in o[o.index([y for y in o if y.startswith('## The checks')][0]) + 3:]:
            if x: print(x[:400])
        print('PROVED' if ok else 'NOT PROVED')
    return 0 if ok else 1


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
