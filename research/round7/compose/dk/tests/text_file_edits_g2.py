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
NBSP_NOTE = {'menu.store.achievement_task': 'No-break spaces (U+00A0) stand after the dot and on each side of the word of, so the count never splits (P2C-61 (f)): copy this row, do not retype it.'}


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
            out.append(dict(kind='words', line=n, old=old, new='| `%s` | `%s` |' % (d['name'], d['now']) + old[len(cell):], why=d['ruling'], name=d['name']))
        elif d['what'] == 'placeholder value':
            n = ph_at[d['name']]; old = src[n - 1]; cell = '| `{%s}` | `%s` | ' % (d['name'], d['was'])
            if not old.startswith(cell): raise SystemExit('MISS  {%s}: line %d is not as strings.py says' % (d['name'], n))
            out.append(dict(kind='placeholder value', line=n, old=old, new='| `{%s}` | `%s` | %s |' % (d['name'], d['now'], d['meaning']), why=d['ruling'], name=d['name']))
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
            if v['line']: out.append(dict(kind='retired', line=v['line'], old=src[v['line'] - 1], new=None, why='%s: retired, `%s` takes its place' % (v['ruling'], v['use']), name=k))
        cl = [n for n, l in enumerate(src, 1) if l == r6.COV_OLD]
        if len(cl) != 1: raise SystemExit('MISS  the coverage row of the Settings copy is not in %s as listed' % REL)
        out.append(dict(kind='coverage', line=cl[0], old=r6.COV_OLD, new=r6.COV_NEW, why='PROPOSAL (text tools builder): the coverage row names the prefix `menu.remap.`, so the Remap keys view is counted as covered', name='coverage row'))
    for e in out:          # P2C-61 (f): words that hold a no-break space say so in the row, where the eye cannot see it
        if e['new'] and '\u00a0' in e['new'].split('|')[2]:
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
        env = dict(os.environ, DK_REPO=tmp, DK_CHECK_OUT=os.path.join(tmp, 'out'))
        r = subprocess.run([sys.executable, '-B', '-m', 'dk.tests.check_text_real'], cwd=ROOT, capture_output=True, text=True, env=env)
        e = re.findall(r'^ERRORS:.*$', r.stdout, re.M); errs = r6._errs(r.stdout); ok &= r.returncode == 0
        res.append('- `python3 -B -m dk.tests.check_text_real` on the copy (the plan\'s check, widths in the real typefaces): exit %d, `%s`.' % (r.returncode, e[-1] if e else 'no ERRORS line') + ''.join(' `%s`.' % x[:220] for x in errs[:5]))
        code = ('import json\nfrom dk import strings\np = [d for d in strings.pending() if str(d["ruling"]).startswith(("RULINGS-G2", "N17"))]\n'
                'old = []\n'
                'for k, v in (("run.card.tool_reroll", dict(n=2)), ("run.card.partner_evolves_one", dict(weapon="Longbow")), ("run.evolve.recipe", dict(weapon="Longbow", relic="Quiver")), ("menu.store.achievement_task", dict(achievement="Dawnbringer", done=9, count=80))):\n'
                '    try: strings.fill(k, **v); old.append(k)\n    except strings.Unfilled: pass\n'
                'print(json.dumps(dict(n=len(p), landed=sum(1 for d in p if d["landed"]), not_landed=[d["name"] for d in p if not d["landed"]], problems=[list(x[1:]) for x in strings.problems()], old_still_fill=old, '
                'words={d["name"]: [strings.get(d["name"])["text"], strings.get(d["name"])["room"], strings.get(d["name"]).get("pending"), strings.get(d["name"]).get("new")] for d in p if d["what"] in ("words", "new key")}, '
                'ph={d["name"]: strings.placeholders().get(d["name"]) for d in p if d["what"].startswith("placeholder")}, '
                'longest={d["name"]: strings.longest(d["name"]) for d in p if d["what"] == "longest of a key"}, keys=len(strings.keys()), '
                'rn={r["key"]: [r["in_file"], r["file_text"] == r["text"], [float(x) for x in strings.get(r["key"])["room"]] == [float(x) for x in r["room"]], r["tx6"]] for r in strings.ruled_new()}, '
                'retired={k: v["line"] for k, v in strings.retired().items()}, cover=sum(1 for l in open(strings.TEXT_FILE, encoding="utf-8").read().split(chr(10)) if "`menu.remap.`" in l and l.startswith("| SCREENS-menus Copy: Settings")))))')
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
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res, ok


def main():
    src, ed = edits(); pa = part_a(); new = applied(src, ed + pa); res, ok = prove(new, ed)
    tx = [e for e in ed if e['kind'] == 'tx6 key']; dele = [e for e in ed if e['kind'] == 'retired']; G = ('tx6 key', 'retired', 'coverage')
    o = ['# Edits to `%s` for G2R-13 Part 2 (P2-54, P2-60; corrections P2C-24, P2C-26, P2C-29, P2C-43, P2C-61), N17, and the rooms of RULINGS-7 TX6' % REL, '',
         'Written %s by `python3 -B -m dk.tests.text_file_edits_g2` (text tools builder). Read from `strings.pending()` in `dk/strings.py`, which holds each entry until the text file carries it; '
         'the text file read is commit %s, %d lines. The plan is not written by this tool: the text file integrator makes the edits.' % (r6.now(), r6.commit(), len(src) - (1 if src[-1] == '' else 0)), '',
         'STATED: `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2-54 and P2-60, and `lead/g2/part2/PART2-CORRECTIONS-1.md` P2C-24 (a key\'s own longest values, in the last cell of its row as `Longest:`), P2C-26, P2C-29, and `lead/g2/RULINGS-G2.md` P2C-43 (the keys the writers asked for; the attack names are a draft table for the catalogue, `list/attack_names.md`); `dk_decisions/round7/lead/integrate2/NEW-SMALL-RULINGS.md` N17. All PROPOSAL of the lead; '
         'the rooms of the new keys, the blank `{base_weapon}` in `run.evolve.recipe` and the one-key form of `menu.store.achievement_task` are PROPOSAL of the text tools builder (each row says why).', '',
         'STATED: `lead/g2/part2/PART2-CORRECTIONS-2.md` P2C-61: (e) rules the rooms of the %d keys of RULINGS-6 whose row gave none (RULINGS-7 TX6), section C here; (f) rules the no-break spaces of `menu.store.achievement_task`. '
         'Those %d rows were Part B of `list/text_file_edits_r6.md`, with the two edits of its Part C; they stand here now and nowhere else.' % (len(tx), len(tx)), '',
         'The line numbers are those of the commit named above. Where the file has moved since (the %d rows of Part A of `list/text_file_edits_r6.md` are not in the copy read), go by the key each edit names.' % len(pa), '',
         'Counts, MEASURED by this script: %d lines to change, %d lines to add, %d lines to delete.' % (sum(1 for e in ed if e['old'] is not None and e['new'] is not None), sum(1 for e in ed if e['old'] is None), len(dele)), '',
         '## A. Lines to change (%d)' % sum(1 for e in ed if e['old'] is not None and e['kind'] not in G), '']
    for e in sorted((e for e in ed if e['old'] is not None and e['kind'] not in G), key=lambda e: e['line']):
        o += ['Line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '', 'becomes', '', '```', e['new'], '```', '']
    o += ['## B. Lines to add (%d)' % sum(1 for e in ed if e['old'] is None and e['kind'] not in G), '']
    for e in sorted((e for e in ed if e['old'] is None and e['kind'] not in G), key=lambda e: e['line']):
        o += ['After line %d (%s; %s):' % (e['line'], 'the row of `%s`' % e['after'] if e.get('after') else 'the placeholder table', e['why']), '', '```', e['new'], '```', '']
    o += ['## C. The keys of RULINGS-6 that had no room: %d lines to add, %d to delete, 1 to change (RULINGS-7 TX6, ruled in P2C-61 (e))' % (len(tx), len(dele)), '',
          'STATED P2C-61 (e): each key takes the room of the layout that draws it (the key\'s home layout; the upright phone where it draws the key, else the iPad, since no phone draws the Remap view); every `menu.remap.` action name takes the list row\'s room, 572/26/2; '
          '`menu.remap.capture_pad` takes the room of `menu.remap.capture`. The boxes were MEASURED by `dk/tests/tx6_rooms.py` on the layouts at 100%% at 2:56 AM MT, Dec 1, 2026 (`list/tx6_rooms.md`). '
          'STATED RULINGS-6 line 142: the rows of `menu.remap.tab_keyboard`, `menu.remap.tab_controller` and `menu.remap.capture_pad` stand only if M26a stays (an addition Brandon can cut).', '']
    seen = []
    for e in tx:
        if e['line'] not in seen: seen.append(e['line'])
    for ln in seen:
        g = [e for e in tx if e['line'] == ln]
        o += ['Section `%s`. After line %d, the row of `%s`, in this order (%d):' % (g[0]['section'], ln, g[0]['after'], len(g)), '', '```'] + [e['new'] for e in g] + ['```', '']
    o += ['Delete (STATED RULINGS-7 TX4: `menu.remap.reset` and `menu.remap.capture` take the place of these two keys; `menu.settings.key_bindings.label` stays):', '', '```'] + ['line %d: %s' % (e['line'], e['old']) for e in dele] + ['```', '']
    for e in ed:
        if e['kind'] == 'coverage': o += ['Line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '', 'becomes', '', '```', e['new'], '```', '']
    o += ['## D. The widths (MEASURED by `dk/measure.py`, Text size 100%; the style of a row of section C is the style of the box its room was read from)', '', '| key | words, widest fill | style | size | width (pt) | room | lines |', '|---|---|---|---|---|---|---|']
    for e in ed:
        if e['kind'] not in ('words', 'new key', 'longest of a key', 'tx6 key'): continue
        r = strings.get(e['name']); size = r['room'][1]; st = measure.style_for(strings.longest(e['name']), size, r['text'], key=e['name'])
        w = measure.widest_fill(e['name'], st, size)[0]; lw = measure.line_widths(w, st, size, r['room'][0])
        o.append('| `%s` | `%s` | `%s` (%s) | %g | %s | %g/%g/%d | %d |' % (e['name'], w, st, measure.face_of(st), size, ' + '.join('%.1f' % x for x in lw), r['room'][0], r['room'][1], r['room'][2], len(lw)))
    o += ['', '## E. Proof on a copy', '', 'The copy is a temporary folder that links every plan file and holds its own `GAME-PLAN-text.md` with every edit of sections A, B and C made, and with the %d rows of Part A of `list/text_file_edits_r6.md` added too (the text file integrator took those from that list; the copy read does not hold them). It was deleted after the run.' % len(pa), ''] + res + ['', 'Result: ' + ('PASS' if ok else 'MISS') + '.', '']
    with open(OUTFILE, 'w', encoding='utf-8') as f: f.write('\n'.join(o))
    print('%d lines to change, %d to add, %d to delete; %s; wrote %s' % (sum(1 for e in ed if e['old'] is not None and e['new'] is not None), sum(1 for e in ed if e['old'] is None), len(dele), 'PASS' if ok else 'MISS', OUTFILE))
    for x in res: print('  ' + x[:400])
    return 0 if ok else 1


if __name__ == '__main__': sys.exit(main())
