"""Writes list/text_file_edits_g2.md: the exact edits to game-plan/GAME-PLAN-text.md for what RULINGS-G2 G2R-13 Part 2
(P2-54, P2-60) and N17 of integrate2/NEW-SMALL-RULINGS.md changed or added, and proves them on a copy.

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
PH_AFTER = {'charges': 'n', 'base_weapon': 'weapon', 'goal': 'achievement'}          # a new placeholder row goes after the row of this placeholder
G2 = lambda ruling: str(ruling).startswith(('RULINGS-G2', 'N17'))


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
    return src, out


def applied(src, ed):
    out = list(src)
    for e in sorted(ed, key=lambda e: (-e['line'], e['old'] is None)):          # from the bottom up; on one line the change before the add
        if e['old'] is None: out[e['line']:e['line']] = [e['new']]
        else: out[e['line'] - 1] = e['new']
    return '\n'.join(out)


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
                'ph={d["name"]: strings.placeholders().get(d["name"]) for d in p if d["what"].startswith("placeholder")}, keys=len(strings.keys()))))')
        r = subprocess.run([sys.executable, '-B', '-c', code], cwd=ROOT, capture_output=True, text=True, env=env)
        try: d = json.loads(r.stdout.strip().split('\n')[-1])
        except Exception as ex: return res + ['- `dk/strings.py` reading the copy: not read (%s).' % (r.stderr.strip().split('\n')[-1] if r.stderr.strip() else ex)], False
        want = {x['name']: x for x in strings.pending() if G2(x['ruling'])}
        same = [k for k, (t, room, pend, new) in d['words'].items() if t == want[k]['now'] and not pend and not new and (k not in {r['key'] for r in strings.ruled_new()} or tuple(room) == tuple(float(v) for v in strings.get(k)['room']))]
        samep = [k for k, v in d['ph'].items() if v == strings.placeholders().get(k)]
        good = d['landed'] == d['n'] == len(want) and not d['problems'] and not d['old_still_fill'] and len(same) == len(d['words']) and len(samep) == len(d['ph'])
        ok &= good
        res.append('- `dk/strings.py` reading the copy: %d keys; %d of %d pending entries are read from the file (not landed: %s); %d of %d keys give the ruled words from the file\'s own row, with the room; %d of %d placeholder rows give the ruled value; rows it could not parse: %d; '
                   'old blank names that still fill (`n=`, `weapon=`, `achievement=`): %s.' % (d['keys'], d['landed'], d['n'], ', '.join(d['not_landed']) or 'none', len(same), len(d['words']), len(samep), len(d['ph']), len(d['problems']), ', '.join(d['old_still_fill']) or 'none, each raises `Unfilled`'))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)
    return res, ok


def main():
    src, ed = edits(); new = applied(src, ed); res, ok = prove(new, ed)
    o = ['# Edits to `%s` for G2R-13 Part 2 (P2-54, P2-60) and N17' % REL, '',
         'Written %s by `python3 -B -m dk.tests.text_file_edits_g2` (text tools builder). Read from `strings.pending()` in `dk/strings.py`, which holds each entry until the text file carries it; '
         'the text file read is commit %s, %d lines. The plan is not written by this tool: the text file integrator makes the edits.' % (r6.now(), r6.commit(), len(src) - (1 if src[-1] == '' else 0)), '',
         'STATED: `dk_decisions/round7/lead/g2/RULINGS-G2.md` P2-54 and P2-60; `dk_decisions/round7/lead/integrate2/NEW-SMALL-RULINGS.md` N17. All PROPOSAL of the lead; '
         'the rooms of the new keys, the blank `{base_weapon}` in `run.evolve.recipe` and the one-key form of `menu.store.achievement_task` are PROPOSAL of the text tools builder (each row says why).', '',
         '## A. Lines to change (%d)' % sum(1 for e in ed if e['old'] is not None), '']
    for e in sorted((e for e in ed if e['old'] is not None), key=lambda e: e['line']):
        o += ['Line %d (%s):' % (e['line'], e['why']), '', '```', e['old'], '```', '', 'becomes', '', '```', e['new'], '```', '']
    o += ['## B. Lines to add (%d)' % sum(1 for e in ed if e['old'] is None), '']
    for e in sorted((e for e in ed if e['old'] is None), key=lambda e: e['line']):
        o += ['After line %d (%s; %s):' % (e['line'], 'the row of `%s`' % e['after'] if e.get('after') else 'the placeholder table', e['why']), '', '```', e['new'], '```', '']
    o += ['## C. The widths (MEASURED by `dk/measure.py`, upright phone, Text size 100%)', '', '| key | words, widest fill | style | size | width (pt) | room | lines |', '|---|---|---|---|---|---|---|']
    for e in ed:
        if e['kind'] not in ('words', 'new key'): continue
        r = strings.get(e['name']); size = r['room'][1]; st = measure.style_for(strings.longest(e['name']), size, r['text'], key=e['name'])
        w = measure.widest_fill(e['name'], st, size)[0]; lw = measure.line_widths(w, st, size, r['room'][0])
        o.append('| `%s` | `%s` | `%s` (%s) | %g | %s | %g/%g/%d | %d |' % (e['name'], w, st, measure.face_of(st), size, ' + '.join('%.1f' % x for x in lw), r['room'][0], r['room'][1], r['room'][2], len(lw)))
    o += ['', '## D. Proof on a copy', ''] + res + ['', 'Result: ' + ('PASS' if ok else 'MISS') + '.', '']
    with open(OUTFILE, 'w', encoding='utf-8') as f: f.write('\n'.join(o))
    print('%d lines to change, %d to add; %s; wrote %s' % (sum(1 for e in ed if e['old'] is not None), sum(1 for e in ed if e['old'] is None), 'PASS' if ok else 'MISS', OUTFILE))
    for x in res: print('  ' + x[:400])
    return 0 if ok else 1


if __name__ == '__main__': sys.exit(main())
