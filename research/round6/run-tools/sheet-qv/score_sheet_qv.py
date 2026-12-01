#!/usr/bin/env python3
# root: score the five Sheet QV blind forms (research/round7/lead/qv_forms/ on main) against root's key
# (r6/marks/root_only/KEY-SHEET-QV.json). Reads only; writes the score files under r6/marks/root_only/qv_score/.
# Rules scored (horse_builder_a's PLAN-take4.md, reader lines, unchanged from take 3):
#   Line (2): each cell must be read right by at least 2 of the 3 readers.
#   Line (3): a reader who gets any control cell wrong is void and replaced.
# The key's word is "in danger" for in and on cells and "clear" for out cells.
import json, re, os, hashlib, collections
W = '/home/user/workspace/'
KEY = W + 'r6/marks/root_only/KEY-SHEET-QV.json'
FORMS = W + 'game/research/round7/lead/qv_forms/'
OUT = W + 'r6/marks/root_only/qv_score/'
os.makedirs(OUT, exist_ok=True)
key = {c['n']: c for c in json.load(open(KEY))}
assert sorted(key) == list(range(1, 226))
seats = {}
shas = {}
for s in range(1, 6):
    p = FORMS + 'seat_%d/ANSWER-FORM.md' % s
    raw = open(p, 'rb').read()
    shas[s] = hashlib.sha256(raw).hexdigest()
    ans = {}
    for line in raw.decode('utf-8').split('\n'):
        m = re.match(r'^\s*(\d{3})\s+(in danger|clear)\s*(\?)?\s*$', line)
        if m:
            n = int(m.group(1))
            assert n not in ans, (s, n)
            ans[n] = (m.group(2), bool(m.group(3)))
    assert sorted(ans) == list(range(1, 226)), (s, len(ans))
    seats[s] = ans
rows = []
for n in range(1, 226):
    k = key[n]
    r = {'n': n, 'page': k['page'], 'key': k['answer'], 'control': k['control'], 'place': k['place'], 'point': k['point'],
         'mark': k['mark'], 'mark_name': k['mark_name'], 'floor': k['floor'], 'rig': k['rig'],
         'depth_px': k['depth_px'], 'd_card_px': k['d_card_px'], 'hurt_overlap_px': k['hurt_overlap_px']}
    for s in range(1, 6):
        w, q = seats[s][n]
        r['seat_%d' % s] = w + ('?' if q else '')
        r['right_%d' % s] = (w == k['answer'])
    r['right_of_5'] = sum(r['right_%d' % s] for s in range(1, 6))
    r['right_of_345'] = sum(r['right_%d' % s] for s in (3, 4, 5))
    rows.append(r)
cols = list(rows[0].keys())
with open(OUT + 'SHEET-QV-score-by-cell.tsv', 'w') as f:
    f.write('label\t' + '\t'.join(cols) + '\n')
    for r in rows:
        f.write('MEASURED\t' + '\t'.join(str(r[c]) for c in cols) + '\n')
out = []
P = out.append
P('key sha256 %s; cells %d; key words: %s' % (hashlib.sha256(open(KEY, 'rb').read()).hexdigest(), len(key), dict(collections.Counter(c['answer'] for c in key.values()))))
P('key by place: %s; control cells: %d (%s)' % (dict(collections.Counter(c['place'] for c in key.values())), sum(c['control'] for c in key.values()), dict(collections.Counter((c['place']) for c in key.values() if c['control']))))
for s in range(1, 6):
    wrong = [r for r in rows if not r['right_%d' % s]]
    cw = [r['n'] for r in wrong if r['control']]
    P('seat %d (form sha256 %s): right %d of 225, wrong %d; control cells wrong %d %s; "?" on %d cells; wrong cells: %s' % (
        s, shas[s][:16], 225 - len(wrong), len(wrong), len(cw), cw, sum(1 for n in seats[s] if seats[s][n][1]),
        '; '.join('%03d key "%s" seat "%s" (%s, %s on %s, %s, depth %.2f px, to card %.2f px%s)' % (r['n'], r['key'], r['seat_%d' % s], r['place'], r['mark'], r['floor'], r['rig'], r['depth_px'], r['d_card_px'], ', control' if r['control'] else '') for r in wrong) or 'none'))
    for lo, hi, name in ((1, 148, '001 to 148'), (149, 225, '149 to 225')):
        sub = [r for r in rows if lo <= r['n'] <= hi]
        P('  seat %d on %s: right %d of %d' % (s, name, sum(r['right_%d' % s] for r in sub), len(sub)))
P('Line (2) with seats 3, 4 and 5 (the three whose forms stand for all 225 cells): cells read right by at least 2 of 3: %d of 225; by all 3: %d; cells under 2 of 3: %s' % (
    sum(r['right_of_345'] >= 2 for r in rows), sum(r['right_of_345'] == 3 for r in rows), [r['n'] for r in rows if r['right_of_345'] < 2]))
P('All five seats: cells read right by all 5: %d; by 4: %d; by 3: %d; by 2 or fewer: %s' % (
    sum(r['right_of_5'] == 5 for r in rows), sum(r['right_of_5'] == 4 for r in rows), sum(r['right_of_5'] == 3 for r in rows), [r['n'] for r in rows if r['right_of_5'] <= 2]))
for place in ('in', 'on', 'out'):
    sub = [r for r in rows if r['place'] == place]
    P('place %s: %d cells; right by seat 1..5: %s; cells any seat got wrong: %s' % (place, len(sub), [sum(r['right_%d' % s] for r in sub) for s in range(1, 6)], [r['n'] for r in sub if r['right_of_5'] < 5]))
# "?" against place: does doubt sit at the edge line
for place in ('in', 'on', 'out'):
    sub = [r for r in rows if r['place'] == place]
    P('"?" on %s cells by seat 1..5: %s of %d; from all five: %d' % (place, [sum(1 for r in sub if seats[s][r['n']][1]) for s in range(1, 6)], len(sub), sum(1 for r in sub if all(seats[s][r['n']][1] for s in range(1, 6)))))
ctl = [r for r in rows if r['control']]
P('control cells (%d): %s; right by seat 1..5: %s' % (len(ctl), [(r['n'], r['place']) for r in ctl][:60], [sum(r['right_%d' % s] for r in ctl) for s in range(1, 6)]))
for n in (13, 202):
    r = rows[n - 1]
    P('split cell %03d: key "%s" (%s, %s %s on %s, %s, depth %.2f px, to card %.2f px, control %s); seats: %s' % (n, r['key'], r['place'], r['mark'], r['mark_name'], r['floor'], r['rig'], r['depth_px'], r['d_card_px'], r['control'], [r['seat_%d' % s] for s in range(1, 6)]))
open(OUT + 'SHEET-QV-score.txt', 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))
