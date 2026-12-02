"""Writes list/text_file_edits_g2.md: the exact edits to game-plan/GAME-PLAN-text.md for what RULINGS-G2 G2R-13 Part 2
(P2-54, P2-60), its corrections (P2C-24, P2C-26, P2C-29, P2C-43, P2C-61) and N17 of integrate2/NEW-SMALL-RULINGS.md changed or added, with
the 28 keys of RULINGS-6 whose rooms RULINGS-7 TX6 left open and P2C-61 (e) ruled, and proves them on a copy.

    python3 -B -m dk.tests.text_file_edits_g2      (no browser; exit 1 on a miss)

Everything is read from dk/strings.py (strings.pending(), PENDING_TEXT, PENDING_PH, RULED_NEW); nothing is typed here
a second time but where a placeholder row goes in its table. The proof: the edits are made on a copy of the text
file in a temporary folder; the plan's check (dk.tests.check_text_real) runs on the copy; dk/strings.py reads the
copy and must find every entry landed, the same words and rooms, no row it cannot parse, and the old blank names no
longer filling. It never writes in the plan.
"""
import json, os, re, subprocess, sys
from dk import strings, measure
from dk.tests import text_file_edits_r6 as r6

ROOT = r6.ROOT; REL = r6.REL; F = r6.F
OUTFILE = os.path.join(ROOT, 'list', 'text_file_edits_g2.md')
PH_AFTER = {'charges': 'n', 'base_weapon': 'weapon', 'goal': 'achievement', 'state': 'mount', 'attack': 'rule'}          # a new placeholder row goes after the row of this placeholder
G2 = lambda ruling: str(ruling).startswith(('RULINGS-G2', 'N17'))


TX6_NOTE = 'Room: RULINGS-7 TX6, P2C-61 (e).'
# RULINGS-G2 P2C-88 (f): line 30 of the text file is reworded by the control, not by the case. The ruling's words, letter for letter.
LINE30_OLD = ('reading text scales, which is every word set in mixed case; a label set in capitals on a control or a bar (buttons, tabs, header titles), '
              'the title lettering and the HUD\'s numerals and name plate keep their size; every badge grows, and its plate with it, whatever case its word is set in (LR321).')
LINE30_NEW = ('reading text scales: sentences, names, descriptions, values, row labels, tooltips, lock lines, prompt bodies, captions, teach lines, card text and the words on chips; '
              'the word on a button or a tab, in whatever case it is set, a header title, the title lettering and the HUD\'s numerals and name plate keep their size; '
              'every badge grows, and its plate with it, whatever case its word is set in (LR321).')
TAB_WHY = ('the lead\'s mail to the text tools builder with P2C-88 (ruled 6:08 AM MT, Dec 1, 2026): a tab key\'s room in the text file is the hardest room any layout gives it '
           '(RULINGS-G2 G2R-13 correction list (f): the room of the layout that draws the tab)')


TAB_NOTE = 'Room: the word\'s own room inside its tab, the hardest a layout gives it (Dec 1, 2026); what this cell says before of a room is of the room before, %s.'


def tab_rooms():
    """{tab key: measure.tab_uses()'s pick}: the hardest room a layout gives the key, on the shape the text file's
    line 12 names (the upright phone; the iPad where no upright phone layout draws the key). MEASURED at this run."""
    lab = {}
    for k in strings.keys():
        if not measure.is_tab_key(k): continue
        try: lab[k] = strings.longest(k)
        except Exception: lab[k] = strings.get(k)['text']
    return measure.tab_uses(lab)


def _room_cell(line, old, new):
    cell = ' | %g/%g/%d | ' % tuple(old); assert line.count(cell) == 1, (line, cell)
    return line.replace(cell, ' | %g/%g/%d | ' % tuple(new))
# P2C-114 (b), P2C-117: the plan's text rules take one row, after the last rule of "Rules every string follows"
RULE_AFTER = '- The player\'s word for a whole attempt is run'
RULE_GLUE = ('- No last word stands alone on the last line of a centred paragraph: the build brings the word before it down too (G2R-13 point 41). '
             'Two words joined by a no-break space (U+00A0) count as two words for the last line, so no word is brought down to them (P2C-114, P2C-117).')
RULE_WHY = 'RULINGS-G2 P2C-114 (a) and (b), P2C-117 (a): two words joined by a no-break space count as two words for the last line'
NBSP_NOTE = {'menu.store.achievement_task': 'No-break spaces (U+00A0) stand after the dot and on each side of the word of, so the count never splits (P2C-61 (f)): copy this row, do not retype it.',
             'menu.resume.clock': 'A no-break space (U+00A0) stands between Saved and time, so the line breaks only before the clock (P2C-111 (d)): copy this row, do not retype it.',
             'run.result.survival_bonus': 'A no-break space (U+00A0) stands between the number and quarter or quarters in both forms, so the number never ends a line and the label breaks after the comma (P2C-112 (c)): copy this row, do not retype it.'}


def edits():
    """-> (the file's lines, [dict(kind, line (1-based), old (the line as it stands or None), new (the line to stand), why)])"""
    src = open(F, encoding='utf-8').read().split('\n'); out = []
    key_at = {}; ph_at = {}
    for n, l in enumerate(src, 1):
        m = re.match(r'\| `([a-z][a-z0-9_]*(?:\.[a-z0-9_]+)+)` \|', l)
        if m: key_at[m.group(1)] = n
        if re.match(r'\| `\{\w+\}`', l):
            for nm in re.findall(r'`\{(\w+)\}`', l.split('|')[1]): ph_at[nm] = n
    pend = [d for d in strings.pending() if not d['landed'] and G2(d['ruling'])]
    for d in pend:
        if d['what'] == 'words':
            n = key_at[d['name']]; old = src[n - 1]; cell = '| `%s` | `%s` |' % (d['name'], d['was'])
            if not old.startswith(cell): raise SystemExit('MISS  %s: line %d is not as strings.py says' % (d['name'], n))
            rest = old[len(cell):]; why = d['ruling']
            m = re.match(r' MEASURED ([^|]+?) \|', rest)
            if m and d['ruling'].startswith(strings.P2C88):          # the painting shows the old words: the row can no longer say MEASURED (PROPOSAL of the text tools builder)
                rest = ' PROPOSAL (%s; %s paints `%s`) |' % (strings.P2C88, m.group(1), d['was']) + rest[m.end():]
                why += '; the status no longer says MEASURED, since the painting it names shows `%s`: PROPOSAL of the text tools builder' % d['was']
            out.append(dict(kind='words', line=n, old=old, new='| `%s` | `%s` |' % (d['name'], d['now']) + rest, why=why, name=d['name']))
        elif d['what'] == 'placeholder value':
            n = ph_at[d['name']]; old = src[n - 1]; cell = '| `{%s}` | `%s` | ' % (d['name'], d['was'])
            if not old.startswith(cell): raise SystemExit('MISS  {%s}: line %d is not as strings.py says' % (d['name'], n))
            out.append(dict(kind='placeholder value', line=n, old=old, new='| `{%s}` | `%s` | %s |' % (d['name'], d['now'], d['meaning']), why=d['ruling'], name=d['name']))
        elif d['what'] == 'placeholder meaning':          # the words of a placeholder's row change, its value stays (P2C-106 (a))
            n = ph_at[d['name']]; old = src[n - 1]; tail = '| %s |' % d['was']
            if not old.rstrip().endswith(tail): raise SystemExit('MISS  {%s}: line %d is not as strings.py says' % (d['name'], n))
            out.append(dict(kind='placeholder meaning', line=n, old=old, new=old.rstrip()[:-len(tail)] + '| %s |' % d['now'], why=d['ruling'], name=d['name']))
    seen = set()
    for nms, val, meaning, ruling, was in strings.PENDING_PH:          # a new row: one line for all its names
        live = [nm for nm in nms if any(d['what'] == 'placeholder row' and d['name'] == nm for d in pend)]
        if was is not None or not live or nms in seen: continue
        seen.add(nms); n = ph_at[PH_AFTER[nms[0]]]
        out.append(dict(kind='placeholder row', line=n, old=None, new='| %s | `%s` | %s |' % (', '.join('`{%s}`' % x for x in live), strings.placeholders()[live[0]], meaning), why=ruling, name=live[0]))
    new = {r['key']: r for r in strings.ruled_new() if not r['in_file'] and r['row'].startswith('RULINGS-G2')}
    for r in new.values():
        a = r['after']
        while a in new: a = new[a]['after']
        if a not in key_at: raise SystemExit('MISS  %s: the key it goes after, %s, is not in %s' % (r['key'], a, REL))
        room = '%g/%g/%d' % tuple(r['room']); what = (r['what'] or '').replace('|', '/')
        out.append(dict(kind='new key', line=key_at[a], old=None, new='| `%s` | `%s` | PROPOSAL (%s) | %s | %s |' % (r['key'], r['text'], r['row'].replace('|', '/'), room, what), why=r['row'], name=r['key'], after=a))
    for d in pend:          # P2C-24: the bound of a key's own longest values goes into the last cell of its row
        if d['what'] != 'longest of a key': continue
        isnew = d['name'] not in key_at          # P2C-43: a key new by a ruling can have a bound too; it goes into the new row's last cell
        n = None if isnew else key_at[d['name']]
        prev = next((e for e in out if e['kind'] == 'new key' and e['name'] == d['name']), None) if isnew else next((e for e in out if e['line'] == n and e['old'] is not None), None)
        if isnew and prev is None: raise SystemExit('MISS  %s: a bound for a key that is neither in %s nor new by a ruling of G2' % (d['name'], REL))
        spec = next(e[1] for e in strings.KEY_LONGEST if e[0] == d['name'])
        add = ('Longest: ' + ('one case of the plan\'s own, by id' if callable(spec) else ', '.join('`{%s}` `%s`' % kv for kv in spec.items())) + '. ' + d['bound'] + ' (' + d['ruling'].replace('RULINGS-G2 ', '') + ')').replace('|', '/')
        def with_bound(line):
            l = line.rstrip(); assert l.endswith('|'), line
            body = l[:-1].rstrip(); sep = '' if body.endswith(('|', '.')) else '.'
            return body + sep + ' ' + add + ' |'
        if prev: prev['new'] = with_bound(prev['new']); prev['why'] += '; ' + d['ruling']
        else: out.append(dict(kind='longest of a key', line=n, old=src[n - 1], new=with_bound(src[n - 1]), why=d['ruling'], name=d['name']))
    for p in r6.plan()[1]:          # RULINGS-7 TX6, ruled in P2C-61 (e): the keys of RULINGS-6 whose row gave no room, each with its room
        r = p['r']
        if not r['tx6']: continue
        l = r6.line_for(r).rstrip(); body = l[:-1].rstrip()
        out.append(dict(kind='tx6 key', line=p['line'], old=None, new=body + ('' if body.endswith(('|', '.')) else '.') + ' ' + TX6_NOTE + ' |', why=strings.TX6_RULING, name=r['key'], after=p['anchor'], section=p['section']))
    if any(e['kind'] == 'tx6 key' for e in out):          # the two edits that go in with them (Part C of list/text_file_edits_r6.md)
        for k, v in sorted(strings.retired().items(), key=lambda kv: kv[1]['line'] or 0):
            if v['line'] and v['use']: out.append(dict(kind='retired', line=v['line'], old=src[v['line'] - 1], new=None, why='%s: retired, `%s` takes its place' % (v['ruling'], v['use']), name=k))
        cl = [n for n, l in enumerate(src, 1) if l == r6.COV_OLD]
        if len(cl) != 1: raise SystemExit('MISS  the coverage row of the Settings copy is not in %s as listed' % REL)
        out.append(dict(kind='coverage', line=cl[0], old=r6.COV_OLD, new=r6.COV_NEW, why='RULINGS-G2 P2C-67 (e): the coverage row names the prefix `menu.remap.`, so the Remap keys view is counted as covered', name='coverage row'))
    for k, v in sorted(strings.retired().items(), key=lambda kv: kv[1]['line'] or 0):          # a key that leaves with no key in its place (P2C-106 (b)): section C2
        if v['line'] and not v['use'] and G2(v['ruling']): out.append(dict(kind='gone', line=v['line'], old=src[v['line'] - 1], new=None, why='%s: the key leaves the text file and no key takes its place; %s' % (v['ruling'], v['why']), name=k))
    if RULE_GLUE not in src:          # P2C-114 (b): one row for the text rules
        ra = [n for n, l in enumerate(src, 1) if l.startswith(RULE_AFTER)]
        if len(ra) != 1 or not src[ra[0]].strip() == '': raise SystemExit('MISS  the last rule of "Rules every string follows" is not in %s as listed' % REL)
        out.append(dict(kind='rule', line=ra[0], old=None, new=RULE_GLUE, why=RULE_WHY, name='text rule'))
    l30 = [n for n, l in enumerate(src, 1) if LINE30_OLD in l]          # P2C-88 (f)
    if len(l30) == 1: out.append(dict(kind='line', line=l30[0], old=src[l30[0] - 1], new=src[l30[0] - 1].replace(LINE30_OLD, LINE30_NEW), why='RULINGS-G2 P2C-88 (f)', name='line 30'))
    elif not any(LINE30_NEW in l for l in src): raise SystemExit('MISS  the sentence of line 30 that P2C-88 (f) rewords is not in %s as the ruling quotes it' % REL)
    for k, u in sorted(tab_rooms().items(), key=lambda kv: key_at.get(kv[0], 0)):          # a tab key's room: the hardest room a layout gives it
        want = (float(u['room'][0]), float(u['room'][1]), int(u['room'][2]))
        if k not in key_at:          # new by a ruling: its room stands in strings.py and must be the layout's
            if tuple(strings.get(k)['room']) != want: raise SystemExit('MISS  %s: strings.py gives the room %s, the layouts give %s (%s); change it in strings.py' % (k, strings.get(k)['room'], want, u['file']))
            continue
        have = tuple(strings.get(k)['room'])
        if have == want: continue
        n = key_at[k]; prev = next((e for e in out if e['line'] == n and e['old'] is not None), None)
        def noted(line):          # the row's last cell tells of the room before: say so in the row (PROPOSAL of the text tools builder)
            l = _room_cell(line, have, want).rstrip(); body = l[:-1].rstrip()
            return body + ('' if body.endswith(('|', '.')) else '.') + ' ' + TAB_NOTE % ('%g/%g/%d' % have) + ' |'
        if prev: prev['new'] = noted(prev['new']); prev['why'] += '; room: ' + TAB_WHY; prev['tab'] = dict(was=have, now=want, use=u)
        else: out.append(dict(kind='room', line=n, old=src[n - 1], new=noted(src[n - 1]), why=TAB_WHY, name=k, tab=dict(was=have, now=want, use=u)))
    for e in out:          # P2C-61 (f): words that hold a no-break space say so in the row, where the eye cannot see it
        if e['new'] and e['kind'] not in ('line', 'rule') and '\u00a0' in e['new'].split('|')[2]:
            if e['name'] not in NBSP_NOTE: raise SystemExit('MISS  %s: its words hold a no-break space and NBSP_NOTE has no line for it' % e['name'])
            l = e['new'].rstrip(); body = l[:-1].rstrip(); e['new'] = body + ('' if body.endswith(('|', '.')) else '.') + ' ' + NBSP_NOTE[e['name']] + ' |'
    return src, out


def applied(src, ed):
    """The file's text with the edits made, from the bottom up. Rows added after one line stand in the order of
    the list. An edit with old and no new deletes its line."""
    out = list(src); adds = {}; ch = {}
    for e in ed:
        if e['old'] is None: adds.setdefault(e['line'], []).append(e['new'])
        else:
            assert e['line'] not in ch and src[e['line'] - 1] == e['old'], 'two edits of line %d, or the line is not as listed' % e['line']
            ch[e['line']] = e
    assert not any(ch[n]['new'] is None for n in adds if n in ch), 'a row goes after a line that is deleted'
    for ln in sorted(set(adds) | set(ch), reverse=True):
        if ln in adds: out[ln:ln] = adds[ln]
        if ln in ch:
            if ch[ln]['new'] is None: del out[ln - 1]
            else: out[ln - 1] = ch[ln]['new']
    return '\n'.join(out)


def part_a():
    """The rows of Part A of list/text_file_edits_r6.md (keys of RULINGS-6 whose ruling row gives a room), as adds.
    They are not edits of this list: the text file integrator took them from that list. The proof copy holds
    them, so that it is the file with both lists made."""
    return [dict(kind='r6 part A', line=p['line'], old=None, new=r6.line_for(p['r']), why='', name=p['r']['key']) for p in r6.plan()[1] if not p['r']['tx6']]


def prove(newtext, ed):
    """-> (lines for the list, ok)"""
    import shutil, tempfile
    tmp = tempfile.mkdtemp(prefix='dk_edits_'); res = []; ok = True
    try:
        gp = os.path.join(tmp, 'game-plan'); os.makedirs(os.path.join(gp, 'model')); os.makedirs(os.path.join(tmp, 'out'))
        for f in os.listdir(r6.REPO):
            if f not in ('game-plan', '.git'): os.symlink(os.path.join(r6.REPO, f), os.path.join(tmp, f))
        for f in os.listdir(os.path.join(r6.REPO, 'game-plan')):
            if f not in ('model', 'GAME-PLAN-text.md'): os.symlink(os.path.join(r6.REPO, 'game-plan', f), os.path.join(gp, f))
        with open(os.path.join(gp, 'GAME-PLAN-text.md'), 'w', encoding='utf-8') as fh: fh.write(newtext)
        for f in ('check_text.py', 'check_catalogue.py'): shutil.copy(os.path.join(r6.REPO, 'game-plan', 'model', f), os.path.join(gp, 'model', f))
        tabs = {e['name']: list(e['tab']['now']) for e in ed if e.get('tab')}
        env = dict(os.environ, DK_REPO=tmp, DK_CHECK_OUT=os.path.join(tmp, 'out'), DK_TABKEYS=json.dumps(sorted(tabs)), DK_L30=LINE30_NEW)
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=ROOT, capture_output=True, text=True, env=env)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); errs = r6._errs(r.stdout); ok &= r.returncode == 0
        res.append('- The gate, `python3 -B -m dk.tests.check_text_real` on the copy (the plan\'s check, widths in the real typefaces; a string\'s fit is judged by it, RULINGS-G2 P2C-94 (a)): exit %d, `%s`.' % (r.returncode, e[-1] if e else 'no ERRORS line') + ''.join(' `%s`.' % x[:220] for x in errs[:5]))
        ref = r6.old_refusals(os.path.join(tmp, 'out')); keyed, said = r6.rows_noted(newtext, ref or []); ok &= ref is not None and len(said) == len(keyed)
        res.append('- The old length model\'s refusals (`game-plan/model/check_text.py`: an estimate, the first gate and not the last, text file line 27; not the gate), MEASURED in the same run of the gate, which carries the model over unchanged: %s'
                   % ('not read.' if ref is None else 'none.' if not ref else 'it refuses %d string%s that the real measure passes: %s. %d of the %d rows say so in their last cell.' % (len(ref), '' if len(ref) == 1 else 's', '; '.join(r6.old_said(d) for d in ref), len(said), len(keyed))))
        code = ('import json\nfrom dk import strings\np = [d for d in strings.pending() if str(d["ruling"]).startswith(("RULINGS-G2", "N17"))]\n'
                'old = []\n'
                'for k, v in (("run.card.tool_reroll", dict(n=2)), ("run.card.partner_evolves_one", dict(weapon="Longbow")), ("run.evolve.recipe", dict(weapon="Longbow", relic="Quiver")), ("menu.store.achievement_task", dict(achievement="Dawnbringer", done=9, count=80))):\n'
                '    try: strings.fill(k, **v); old.append(k)\n    except strings.Unfilled: pass\n'
                'print(json.dumps(dict(n=len(p), landed=sum(1 for d in p if d["landed"]), not_landed=[d["name"] for d in p if not d["landed"]], problems=[list(x[1:]) for x in strings.problems()], old_still_fill=old, '
                'words={d["name"]: [strings.get(d["name"])["text"], strings.get(d["name"])["room"], strings.get(d["name"]).get("pending"), strings.get(d["name"]).get("new")] for d in p if d["what"] in ("words", "new key")}, '
                'ph={d["name"]: strings.placeholders().get(d["name"]) for d in p if d["what"].startswith("placeholder")}, '
                'longest={d["name"]: strings.longest(d["name"]) for d in p if d["what"] == "longest of a key"}, keys=len(strings.keys()), '
                'rn={r["key"]: [r["in_file"], r["file_text"] == r["text"], [float(x) for x in strings.get(r["key"])["room"]] == [float(x) for x in r["room"]], r["tx6"]] for r in strings.ruled_new()}, '
                'tabrooms={k: list(strings.get(k)["room"]) for k in json.loads(__import__("os").environ["DK_TABKEYS"])}, '
                'l30=sum(1 for l in open(strings.TEXT_FILE, encoding="utf-8").read().split(chr(10)) if __import__("os").environ["DK_L30"] in l), '
                'retired={k: v["line"] for k, v in strings.retired().items()}, clock=[strings._ph_mean.get("clock"), strings.clock_ok(strings.placeholders().get("clock"))], cover=sum(1 for l in open(strings.TEXT_FILE, encoding="utf-8").read().split(chr(10)) if "`menu.remap.`" in l and l.startswith("| SCREENS-menus Copy: Settings")))))')
        r = subprocess.run([sys.executable, '-B', '-c', code], cwd=ROOT, capture_output=True, text=True, env=env)
        try: d = json.loads(r.stdout.strip().split('\n')[-1])
        except Exception as ex: return res + ['- `dk/strings.py` reading the copy: not read (%s).' % (r.stderr.strip().split('\n')[-1] if r.stderr.strip() else ex)], False
        allp = [x for x in strings.pending() if G2(x['ruling'])]; want = {x['name']: x for x in allp if x['what'] != 'longest of a key'}
        lng = {x['name']: strings.longest(x['name']) for x in allp if x['what'] == 'longest of a key'}; samel = [k for k in lng if d['longest'].get(k) == lng[k]]
        same = [k for k, (t, room, pend, new) in d['words'].items() if t == want[k]['now'] and not pend and not new and (k not in {r['key'] for r in strings.ruled_new()} or tuple(room) == tuple(float(v) for v in strings.get(k)['room']))]
        samep = [k for k, v in d['ph'].items() if v == strings.placeholders().get(k)]
        good = d['landed'] == d['n'] == len(allp) and len(samel) == len(lng) and not d['problems'] and not d['old_still_fill'] and len(same) == len(d['words']) and len(samep) == len(d['ph'])
        ok &= good
        tx = {k: v for k, v in d['rn'].items() if v[3]}; txok = [k for k, v in tx.items() if all(v[:3])]; allok = [k for k, v in d['rn'].items() if all(v[:3])]
        want_tx = [e for e in ed if e['kind'] == 'tx6 key']; gone = [k for k, ln in d['retired'].items() if ln is None]
        good2 = len(txok) == len(tx) == len(want_tx) and len(allok) == len(d['rn']) and len(gone) == len(d['retired']) and d['cover'] == 1
        ok &= good2
        res.append('- `dk/strings.py` reading the copy: %d keys; %d of %d pending entries are read from the file (not landed: %s); %d of %d keys give the ruled words from the file\'s own row, with the room; %d of %d placeholder rows give the ruled value; %d of %d keys with a bound of their own give the same longest words; rows it could not parse: %d; '
                   'old blank names that still fill (`n=`, `weapon=`, `achievement=`): %s.' % (d['keys'], d['landed'], d['n'], ', '.join(d['not_landed']) or 'none', len(same), len(d['words']), len(samep), len(d['ph']), len(samel), len(lng), len(d['problems']), ', '.join(d['old_still_fill']) or 'none, each raises `Unfilled`'))
        res.append('- The keys of RULINGS-6 and RULINGS-7 on the copy: %d of the %d rows of section C are read from the file with the ruling\'s words and the room of P2C-61 (e); %d of all %d keys new by a ruling are read from the file with their words and rooms; '
                   '%d of %d retired keys have no row left; the coverage row names `menu.remap.` in %d line.' % (len(txok), len(want_tx), len(allok), len(d['rn']), len(gone), len(d['retired']), d['cover']))
        tabok = [k for k, v in tabs.items() if [float(x) for x in d['tabrooms'].get(k, ())] == [float(x) for x in v]]
        want30 = sum(1 for e in ed if e['kind'] == 'line'); good3 = len(tabok) == len(tabs) and d['l30'] == 1
        ok &= good3
        rule_n = sum(1 for l in newtext.split('\n') if l == RULE_GLUE); good3 &= rule_n == 1; ok &= good3
        res.append('- P2C-88 and the tab keys on the copy: %d of %d tab keys give the layout\'s room from the file\'s own row; the reworded sentence of line 30 stands in %d line (%d edit of it in this list). P2C-114 (b): the rule of the last line and the no-break space stands in %d line of the copy.' % (len(tabok), len(tabs), d['l30'], want30, rule_n))
        cm = [x for x in allp if x['what'] == 'placeholder meaning' and x['name'] == 'clock']; want_c = cm[0]['now'] if cm else None
        left = [e['name'] for e in ed if e['kind'] == 'gone']; left_gone = [k for k in left if d['retired'].get(k, 0) is None]
        def refused(k):          # get() on the key raises with the ruling and the reason (the same in every copy: RETIRED is in strings.py)
            try: strings.get(k); return False
            except strings.RetiredKey as ex: v = strings.retired()[k]; return v['ruling'] in str(ex) and bool(v['why']) and v['why'] in str(ex)
        ref_ok = [k for k in left if refused(k)]
        good4 = d['clock'][0] == want_c and d['clock'][1] is True and len(left_gone) == len(left) and len(ref_ok) == len(left)
        ok &= good4
        res.append('- P2C-106 on the copy: the row of `{clock}` reads `%s` (the ruled words: %s) and its longest value is in the form of two digits, a colon and two digits (%s); %d of %d keys that leave with no key in their place have no row left (%s), and `strings.get` refuses %d of them with the ruling and the reason.'
                   % (d['clock'][0], 'yes' if d['clock'][0] == want_c else 'no', 'yes' if d['clock'][1] else 'no', len(left_gone), len(left), ', '.join('`%s`' % k for k in left) or 'none', len(ref_ok)))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res, ok


def main():
    src, ed = edits(); pa = part_a()
    # RULINGS-G2 P2C-94 (a): a row the old length model refuses and the real measure passes says so in its last cell.
    # The refusals are read from a run of the gate on the copy with every edit made; then the rows are noted.
    ref = r6.note_refusals(applied(src, ed + pa)); pa = part_a(); old_noted = []
    for e in ed:
        if e['new'] and r6.noted_old(e['new']) != e['new']: e['new'] = r6.noted_old(e['new']); old_noted.append(e['name'])
    for d in ref:          # a row of the file that no edit of this list touches
        if not d['where'].startswith('line '): continue
        at = [i + 1 for i, l in enumerate(src) if l.startswith('| `%s` |' % d['key'])]
        if len(at) == 1 and r6.OLD_MARK not in src[at[0] - 1] and not any(e['line'] == at[0] and e['old'] is not None for e in ed):
            ed.append(dict(kind='note', line=at[0], old=src[at[0] - 1], new=r6.noted_old(src[at[0] - 1]), why='RULINGS-G2 P2C-94 (a): the old length model refuses the row, the real measure passes it', name=d['key'])); old_noted.append(d['key'])
    new = applied(src, ed + pa); res, ok = prove(new, ed)
    tx = [e for e in ed if e['kind'] == 'tx6 key']; dele = [e for e in ed if e['kind'] == 'retired']; gone = [e for e in ed if e['kind'] == 'gone']; G = ('tx6 key', 'retired', 'coverage', 'gone')
    o = ['# Edits to `%s` for G2R-13 Part 2 (P2-54, P2-60; corrections P2C-24, P2C-26, P2C-29, P2C-43, P2C-61, P2C-67, P2C-85, P2C-88, P2C-94, P2C-106, P2C-111, P2C-112, P2C-114, P2C-117), N17, the rooms of RULINGS-7 TX6, and the tab keys\' rooms' % REL, '',
         'Written %s by `python3 -B -m dk.tests.text_file_edits_g2` (text tools builder). Read from `strings.pending()` in `dk/strings.py`, which holds each entry until the text file carries it; '
         'the text file read is commit %s, %d lines. The plan is not written by this tool: the text file integrator makes the edits.' % (r6.now(), r6.commit(), len(src) - (1 if src[-1] == '' else 0)), '',
         'STATED: `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2-54 and P2-60, and `lead/g2/part2/PART2-CORRECTIONS-1.md` P2C-24 (a key\'s own longest values, in the last cell of its row as `Longest:`), P2C-26, P2C-29, and `lead/g2/RULINGS-G2.md` P2C-43 (the keys the writers asked for; the attack names are a draft table for the catalogue, `list/attack_names.md`); `dk_decisions/round7/lead/integrate2/NEW-SMALL-RULINGS.md` N17. All PROPOSAL of the lead; '
         'the rooms of the new keys, the blank `{base_weapon}` in `run.evolve.recipe` and the one-key form of `menu.store.achievement_task` are PROPOSAL of the text tools builder (each row says why).', '',
         'STATED: `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61: (e) rules the rooms of the %d keys of RULINGS-6 whose row gave none (RULINGS-7 TX6), section C here; (f) rules the no-break spaces of `menu.store.achievement_task`. '
         'Those %d rows were Part B of `list/text_file_edits_r6.md`, with the two edits of its Part C; they stand here now and nowhere else.' % (len(tx), len(tx)), '',
         'STATED: `lead/g2/RULINGS-G2.md` P2C-88: (c) %d keys of the text file change to the same words in capitals (the other 4 of its 21 are new by a ruling: `menu.save.play_unsaved` in Part A of `list/text_file_edits_r6.md`, `menu.remap.reset`, `menu.remap.tab_keyboard` and `menu.remap.tab_controller` in section C here); '
         '`menu.main.view_victory` is among them, which amends Part 2 `title 9` (P2-26: "mixed case as its key has it"); (d) two new keys, `run.card.tool_cancel` and `menu.save.export_code`, their rooms PROPOSAL of the text tools builder, accepted in P2C-94 (b) and read again before the integration; (f) line 30 is reworded. '
         'PROPOSAL of the text tools builder: where a row\'s status says MEASURED on a painting and P2C-88 changes its words, the status becomes PROPOSAL and names what the painting shows (%d rows; accepted in P2C-94 (c)). '
         'STATED `lead/g2/RULINGS-G2.md` P2C-85 (e): `menu.remap.turn_plinth_left` and `_right` read `Turn Knight Left` and `Turn Knight Right` (section C).' % (
             sum(1 for e in ed if e['kind'] == 'words' and e['why'].startswith(strings.P2C88)), sum(1 for e in ed if e['kind'] == 'words' and 'no longer says MEASURED' in e['why'])), '',
         'STATED `lead/g2/RULINGS-G2.md` P2C-94 (d): a tab key\'s room in the text file is the word\'s own room (the plate less its side rooms) on the upright phone, or on the iPad where the upright phone has no such tab, in the use with the least to spare. '
         'As read here: the shape is the one the text file\'s line 12 names; '
         'the hardest box is the one that leaves the word the least width to spare at the box\'s own size. The layouts move as the writers work: the %d rooms are MEASURED at this run and are run again before the integration (section A2).' % sum(1 for e in ed if e.get('tab')), '',
         'STATED `lead/g2/RULINGS-G2.md` P2C-94 (a): a string\'s fit is judged by the real measure, `dk/tests/check_text_real.py`; the old length model of `game-plan/model/check_text.py` is an estimate. Where the old model refuses a row of this list that the real measure passes, '
         'the row\'s last cell says so with the real widths, as the text file\'s line 528 does (%d rows here: %s), and the proof of section E stands on the gate, with the old model\'s refusals on a line of their own.' % (len(old_noted), ', '.join('`%s`' % k for k in old_noted) or 'none'), '',
         'STATED `lead/g2/RULINGS-G2.md` P2C-106: (a) the clock has one form on every screen, two digits of minutes, a colon, two digits of seconds (`03:30`, `07:42`, `15:00`), so the words of the row of `{clock}` change (section A; its longest value `15:00` stands); '
         '(b) `menu.land.event_found` (`A weapon to find`) is drawn nowhere and leaves the text file with no key in its place (section C2): the FEATURED EVENT row names the event of Systems section 9, and a found weapon keeps its own row, `menu.land.found_hint`, then `menu.land.found_named` once revealed. '
         'The lint (`python3 -B -m dk.measure --fit-layout`) fails a fill of `{clock}` that has digits and not that form; `strings.get` refuses the key that left.', '',
         'STATED `lead/g2/RULINGS-G2.md` P2C-111 (d): `menu.resume.clock` carries a no-break space between `Saved` and `time`, so that where the line breaks the label stays whole and the clock stands under it (on the iPad\'s Resume panel the last-two-words glue gave `Saved` over `time 04:30`). '
         'STATED P2C-112 (c): `run.result.survival_bonus` carries a no-break space between the number and `quarter` or `quarters`, in both plural forms, so that it breaks after the comma (it broke after the `3` at some widths). '
         'How the file writes a no-break space (P2C-61 (f)): the character U+00A0 itself stands in the words, which the eye cannot tell from a space, so the last cell of each such row says where it stands and says to copy the row and not to retype it (%d rows here: %s).'
         % (sum(1 for e in ed if e['new'] and e['kind'] not in ('line', 'rule') and '\u00a0' in e['new'].split('|')[2]), ', '.join('`%s`' % e['name'] for e in sorted(ed, key=lambda e: e['line']) if e['new'] and e['kind'] not in ('line', 'rule') and '\u00a0' in e['new'].split('|')[2])), '',
         'STATED `lead/g2/RULINGS-G2.md` P2C-114 (a) and P2C-117 (a): where a paragraph\'s last word already holds a no-break space, the glue of the last two words (G2R-13 point 41) leaves the paragraph alone; the count after a separator dot is such a word. '
         'P2C-114 (b): the plan\'s text rules take one row for it (section B, after the last of the rules every string follows): two words joined by a no-break space count as two words for the last line.', '',
         'The line numbers are those of the commit named above. Where the file has moved since (the %d rows of Part A of `list/text_file_edits_r6.md` are not in the copy read), go by the key each edit names.' % len(pa), '',
         'Counts, MEASURED by this script: %d lines to change, %d lines to add, %d lines to delete.' % (sum(1 for e in ed if e['old'] is not None and e['new'] is not None), sum(1 for e in ed if e['old'] is None), len(dele) + len(gone)), '',
         '## A. Lines to change (%d)' % sum(1 for e in ed if e['old'] is not None and e['kind'] not in G), '']
    for e in sorted((e for e in ed if e['old'] is not None and e['kind'] not in G), key=lambda e: e['line']):
        o += ['Line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '', 'becomes', '', '```', e['new'], '```', '']
    tb = sorted((e for e in ed if e.get('tab')), key=lambda e: e['line'])
    o += ['## A2. The tab keys\' rooms in section A (%d), MEASURED by `dk.measure.tab_uses()` at this run' % len(tb), '', '| line | key | words | room in the file | room now | layout | word pt | to spare pt |', '|---|---|---|---|---|---|---|---|']
    for e in tb:
        t = e['tab']; u = t['use']
        o.append('| %d | `%s` | `%s` | %g/%g/%d | %g/%g/%d | `%s` | %.1f | %.1f |' % ((e['line'], e['name'], strings.longest(e['name'])) + tuple(t['was']) + tuple(t['now']) + (u['file'], u['room'][0] - u['spare'], u['spare'])))
    o += ['', 'The two tab keys new by a ruling, `menu.remap.tab_keyboard` and `menu.remap.tab_controller`, carry their layout\'s room in their rows of section C (442/26/1: the plate of 458 pt less 8 at each side).', '']
    o += ['## B. Lines to add (%d)' % sum(1 for e in ed if e['old'] is None and e['kind'] not in G), '']
    for e in sorted((e for e in ed if e['old'] is None and e['kind'] not in G), key=lambda e: e['line']):
        o += ['After line %d (%s; %s):' % (e['line'], 'the row of `%s`' % e['after'] if e.get('after') else 'the last of the rules every string follows' if e['kind'] == 'rule' else 'the placeholder table', e['why']), '', '```', e['new'], '```', '']
    o += ['## C. The keys of RULINGS-6 that had no room: %d lines to add, %d to delete, 1 to change (RULINGS-7 TX6, ruled in P2C-61 (e))' % (len(tx), len(dele)), '',
          'STATED P2C-61 (e): each key takes the room of the layout that draws it (the key\'s home layout; the upright phone where it draws the key, else the iPad, since no phone draws the Remap view); every `menu.remap.` action name takes the list row\'s room, 572/26/2; '
          '`menu.remap.capture_pad` takes the room of `menu.remap.capture`. The boxes were MEASURED by `dk/tests/tx6_rooms.py` on the layouts at 100%% at 2:56 AM MT, Dec 1, 2026 (`list/tx6_rooms.md`). '
          'STATED `lead/g2/RULINGS-G2.md` P2C-67 (e): M26a stays, so the rows of `menu.remap.tab_keyboard`, `menu.remap.tab_controller` and `menu.remap.capture_pad` stand; the coverage row gains `menu.remap.`.', '']
    seen = []
    for e in tx:
        if e['line'] not in seen: seen.append(e['line'])
    for ln in seen:
        g = [e for e in tx if e['line'] == ln]
        o += ['Section `%s`. After line %d, the row of `%s`, in this order (%d):' % (g[0]['section'], ln, g[0]['after'], len(g)), '', '```'] + [e['new'] for e in g] + ['```', '']
    o += ['Delete (STATED RULINGS-7 TX4: `menu.remap.reset` and `menu.remap.capture` take the place of these two keys; `menu.settings.key_bindings.label` stays):', '', '```'] + ['line %d: %s' % (e['line'], e['old']) for e in dele] + ['```', '']
    for e in ed:
        if e['kind'] == 'coverage': o += ['Line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '', 'becomes', '', '```', e['new'], '```', '']
    o += ['## C2. Keys that leave with no key in their place: %d line%s to delete' % (len(gone), '' if len(gone) == 1 else 's'), '']
    for e in sorted(gone, key=lambda e: e['line']):
        o += ['Delete line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '']
    o += ['## D. The widths (MEASURED by `dk/measure.py`, Text size 100%; the style of a row of section C is the style of the box its room was read from)', '', '| key | words, widest fill | style | size | width (pt) | room | lines |', '|---|---|---|---|---|---|---|']
    for e in ed:
        if e['kind'] not in ('words', 'new key', 'longest of a key', 'tx6 key'): continue
        r = strings.get(e['name']); size = r['room'][1]; st = measure.style_for(strings.longest(e['name']), size, r['text'], key=e['name'])
        w = measure.widest_fill(e['name'], st, size)[0]; lw = measure.line_widths(w, st, size, r['room'][0])
        o.append('| `%s` | `%s` | `%s` (%s) | %g | %s | %g/%g/%d | %d |' % (e['name'], w, st, measure.face_of(st), size, ' + '.join('%.1f' % x for x in lw), r['room'][0], r['room'][1], r['room'][2], len(lw)))
    o += ['', '## E. Proof on a copy', '', 'The copy is a temporary folder that links every plan file and holds its own `GAME-PLAN-text.md` with every edit of sections A, B, C and C2 made, and with the %d rows of Part A of `list/text_file_edits_r6.md` added too (the text file integrator took those from that list; the copy read does not hold them). It was deleted after the run.' % len(pa), ''] + res + ['', 'Result: ' + ('PASS' if ok else 'MISS') + '.', '']
    with open(OUTFILE, 'w', encoding='utf-8') as f: f.write('\n'.join(o))
    print('%d lines to change, %d to add, %d to delete; %s; wrote %s' % (sum(1 for e in ed if e['old'] is not None and e['new'] is not None), sum(1 for e in ed if e['old'] is None), len(dele) + len(gone), 'PASS' if ok else 'MISS', OUTFILE))
    for x in res: print('  ' + x[:400])
    return 0 if ok else 1


if __name__ == '__main__': sys.exit(main())
