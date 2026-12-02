#!/usr/bin/env python3
"""check_cut.py <folder> <outdir> <older folder>: the tests of ruling SND-23 point 4 (Project Planner, Dec 2, 2026, 1:51 PM MT).
cut.py is the writer's. By the word of Project Planner in that ruling this script runs it, in a copy only
(<outdir>/cutrun_new/ and <outdir>/cutrun_old/, each with the cut.py, ORDER.tsv and rates.json of its own copy).
It makes no call and spends no credit. What cut.py prints is tested against my own rule (scripts/cutrule.py),
which reads ORDER.tsv alone. Writes cut_check.tsv (the tests) and cut_runs.tsv (one row a number run)."""
import csv, hashlib, os, re, shutil, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cutrule
F, O, OLD = sys.argv[1], sys.argv[2], sys.argv[3]
os.makedirs(O, exist_ok=True)
rows = []
def rec(test, found, expected='', note=''):
    v = 'for the record' if expected == '' else ('agree' if str(found) == str(expected) else 'differ')
    rows.append({'test': test, 'found': str(found), 'expected': str(expected), 'verdict': v, 'note': note})

def setup(src, name):
    d = os.path.join(O, name)
    shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
    for f in ('cut.py', 'ORDER.tsv', 'rates.json'):
        shutil.copy2(os.path.join(src, f), d)
    return d
NEW, OLDD = setup(F, 'cutrun_new'), setup(OLD, 'cutrun_old')
sha = lambda p: hashlib.sha256(open(p, 'rb').read()).hexdigest()
def run(d, n):
    p = subprocess.run([sys.executable, 'cut.py', str(n)], cwd=d, capture_output=True, text=True, timeout=60)
    return (p.stdout.strip() + ((' | STDERR: ' + p.stderr.strip()[-300:]) if p.stderr.strip() else '')), p.returncode
num = lambda s: int(s.replace(',', ''))

def parse(s):
    """what the sentence of cut.py says, in numbers"""
    d = {'whole_credits': 0, 'whole_reserve': 0, 'whole_calls': 0, 'next_credits': 0, 'next_reserve': 0, 'next_sounds': 0, 'next_calls': 0,
         'unspent': None, 'res_batch_calls': 0, 'res_batch_credits': 0, 'first_batch_calls': 0, 'first_batch_credits': 0, 'nothing': False, 'tiers': ''}
    m = re.search(r'pays for (.+?) whole \(([\d,]+) calls, ([\d,]+) credits, reserve ([\d,]+)\)', s)
    if m:
        d['tiers'] = m.group(1); d['whole_calls'], d['whole_credits'], d['whole_reserve'] = num(m.group(2)), num(m.group(3)), num(m.group(4))
    m = re.search(r'first takes of ([\d,]+) `(\w+)` sounds[^(;]*\((?:([\d,]+) calls, a set of surfaces whole, )?([\d,]+) credits, reserve ([\d,]+)\)', s)
    if m:
        d['next_sounds'] = num(m.group(1)); d['next_calls'] = num(m.group(3)) if m.group(3) else num(m.group(1))
        d['next_credits'], d['next_reserve'] = num(m.group(4)), num(m.group(5))
    m = re.search(r'([\d,]+) credits stay unspent', s)
    if m:
        d['unspent'] = num(m.group(1))
    m = re.search(r'(\d+) calls of the first batch \(([\d,]+) credits\) are outside the tiers paid whole and come out of the reserve', s)
    if m:
        d['res_batch_calls'], d['res_batch_credits'] = num(m.group(1)), num(m.group(2))
    for pat in FIRST_BATCH_PATTERNS:
        m = re.search(pat, s)
        if m:
            d['first_batch_calls'], d['first_batch_credits'] = num(m.group(1)), num(m.group(2))
            break
    d['nothing'] = bool(re.search(NOTHING_PATTERN, s))
    if d['nothing']:
        # the sentence names the first batch it cannot pay for; nothing of it is bought
        d['first_batch_calls'] = d['first_batch_credits'] = 0
    d['calls_credits'] = d['whole_credits'] + d['next_credits'] + d['first_batch_credits'] + d['res_batch_credits']
    d['reserve_left'] = d['whole_reserve'] + d['next_reserve'] - d['res_batch_credits']
    d['with_reserve'] = d['calls_credits'] + d['reserve_left']
    return d
# the words of the new sentence for the first batch bought out of the number itself, and for a number that buys nothing
FIRST_BATCH_PATTERNS = [r'first batch[^;.]*?\(?(\d+) calls, ([\d,]+) credits', r'(\d+) calls of the first batch \(([\d,]+) credits\)(?! are outside)']
NOTHING_PATTERN = r'buys nothing|nothing is bought|buy nothing'

order = cutrule.read_order(F)
order_old = cutrule.read_order(OLD)
rec('cut.py: sha256 of the copy run (first 12); of the older copy', sha(os.path.join(NEW, 'cut.py'))[:12] + '; ' + sha(os.path.join(OLDD, 'cut.py'))[:12], '', 'lines: %d; %d' % (
    len(open(os.path.join(NEW, 'cut.py')).read().split('\n')) - 1, len(open(os.path.join(OLDD, 'cut.py')).read().split('\n')) - 1))
rec('ORDER.tsv and rates.json of the copy run: byte for byte those of the older copy', all(sha(os.path.join(NEW, f)) == sha(os.path.join(OLDD, f)) for f in ('ORDER.tsv', 'rates.json')), True,
    'ruling SND-23 point 3: no line of ORDER.tsv moves')
runs = []
def one(n, why):
    s, rc = run(NEW, n)
    p = parse(s)
    r = cutrule.rule(order, n, True)
    mine = {'tiers': ' and '.join(r['tiers_paid']) or 'no tier', 'whole_calls': r['calls_whole'], 'whole_credits': r['credits_whole'], 'whole_reserve': r['reserve_whole'],
            'first_batch_calls': r['batch_first_calls'], 'first_batch_credits': r['batch_first_credits'], 'next_sounds': r['next_sounds'], 'next_calls': r['next_calls'],
            'next_credits': r['next_credits'], 'next_reserve': r['next_reserve'], 'unspent': r['unspent'], 'res_batch_calls': r['batch_res_calls'],
            'res_batch_credits': r['batch_res_credits'], 'nothing': r['nothing']}
    keys = ['whole_calls', 'whole_credits', 'first_batch_calls', 'first_batch_credits', 'next_sounds', 'next_calls', 'next_credits', 'res_batch_calls', 'res_batch_credits', 'nothing']
    # the reserve and the unspent are printed in whole credits; mine may end on .25, .5 or .75: equal when the print is mine rounded
    close = lambda a, b: a is not None and abs(a - b) <= 0.5
    diff = [k for k in keys if p[k] != mine[k]] + [k for k in ('whole_reserve', 'next_reserve') if not close(p[k], mine[k])]
    if not mine['nothing'] and not close(p['unspent'], mine['unspent']):
        diff.append('unspent')
    if rc != 0:
        diff.append('exit code %d' % rc)
    row = {'number': n, 'why': why, 'sentence of cut.py': s[:900], 'calls credits by the sentence': p['calls_credits'], 'reserve left by the sentence': p['reserve_left'],
           'together': p['with_reserve'], 'not more than the number': p['with_reserve'] <= n and p['reserve_left'] >= 0,
           'my rule: batch first; next sounds, calls, credits; unspent; batch from reserve': '%d, %d; %d, %d, %d; %s; %d, %d%s' % (
               mine['first_batch_calls'], mine['first_batch_credits'], mine['next_sounds'], mine['next_calls'], mine['next_credits'], ('%g' % mine['unspent']),
               mine['res_batch_calls'], mine['res_batch_credits'], '; nothing bought' if mine['nothing'] else ''),
           'my rule: calls credits and reserve together': '%g' % r['spent_with_reserve'],
           'differs from my rule in': ', '.join(diff)}
    runs.append(row)
    return s, p, r, row

# point 4, first line: 3000
s, p, r, row = one(3000, 'SND-23 point 4: 3000')
rec('cut.py 3000: calls of the first batch bought out of the number; their credits; further sounds; credits unspent', '%d; %d; %d; %s' % (p['first_batch_calls'], p['first_batch_credits'], p['next_sounds'], p['unspent']), '28; 2560; 0; 440', s[:500])
rec('cut.py 3000: calls taken out of the reserve', p['res_batch_calls'], 0, 'the fault of SND-23 point 1: 28 calls out of a reserve of 600')
# 2559
s, p, r, row = one(2559, 'SND-23 point 4: 2559')
rec('cut.py 2559: the sentence says nothing is bought; credits of calls in the sentence', '%s; %d' % (p['nothing'], p['calls_credits']), 'True; 0', s[:500])
s, p, r, row = one(2560, 'the credits of the first batch, to the credit')
rec('cut.py 2560 (the credits of the first batch): calls of the first batch; credits; further sounds; unspent', '%d; %d; %d; %s' % (p['first_batch_calls'], p['first_batch_credits'], p['next_sounds'], p['unspent']), '28; 2560; 0; 0', s[:500])
# word for word
for n in (71500, 100000, 133500, 138800, 146500):
    a, _ = run(NEW, n); b, _ = run(OLDD, n)
    one(n, 'SND-23 point 4: word for word as on the older build')
    rec('cut.py %d: prints word for word what the cut.py of the older copy prints' % n, a == b, True, a[:600] if a == b else ('NEW: ' + a[:400] + ' | OLD: ' + b[:400]))
# 18600 anew
s, p, r, row = one(18600, 'SND-23 point 4: a number under must whole, computed anew')
rec('cut.py 18600: first batch calls, credits; first takes of must: sounds, calls, credits, reserve; unspent',
    '%d, %d; %d, %d, %d, %d; %s' % (p['first_batch_calls'], p['first_batch_credits'], p['next_sounds'], p['next_calls'], p['next_credits'], p['next_reserve'], p['unspent']),
    '%d, %d; %d, %d, %d, %d; %d' % (r['batch_first_calls'], r['batch_first_credits'], r['next_sounds'], r['next_calls'], r['next_credits'], r['next_reserve'], r['unspent']),
    'expected is my rule on ORDER.tsv. ' + s[:500])
ro = cutrule.rule(order_old, 18600, False)
rec('18600 by the rule before SND-23, my rule: calls of must first takes; credits; credits of all calls with the first batch; the number', '%d; %d; %d; 18600' % (ro['next_calls'], ro['next_credits'], ro['calls_credits']), '',
    'my mail of 1:43 PM gave 147 calls, 14,800 credits, 100 unspent for 18,600: that was the rule before SND-23 and is replaced')
# the numbers at which the cut falls before a set, by the new rule
def before_set(sid, lo, hi):
    res = []
    grp = [o for o in order if o['id'] == sid and o['stage'].startswith('first take')]
    tier = grp[0]['tier']
    cand = [o for o in order if o['tier'] == tier and o['stage'] == 'first take, ' + tier]
    ids = []
    for o in cand:
        if not ids or ids[-1] != o['id']:
            ids.append(o['id'])
    k = ids.index(sid)
    for n in range(lo, hi, 20):
        r = cutrule.rule(order, n, True)
        if r['next_tier'] == tier and r['next_sounds'] == k:
            res.append(n)
    return res, len(grp)
for sid, lo, hi in (('B001', 2560, 71400), ('M010', 133300, 146250)):
    res, k = before_set(sid, lo, hi)
    if res:
        mid = [n for n in res if n % 100 == 0]
        n = mid[len(mid) // 2] if mid else res[len(res) // 2]
        s, p, r, row = one(n, 'a number at which the money runs out at the set %s (%d lines)' % (sid, k))
        rec('the set %s by the new rule: numbers (in steps of 20) at which the cut falls before its first take: from; to; one run on cut.py' % sid, '%d; %d; %d' % (res[0], res[-1], n), '', s[:500])
        rec('cut.py %d (at the set %s): differs from my rule in' % (n, sid), row['differs from my rule in'] or 'nothing', 'nothing')
        # just above: the set is bought whole
        n2 = res[-1] + 20
        s, p, r, row = one(n2, 'the first number (in steps of 20) at which the set %s is bought' % sid)
        rec('cut.py %d: the set %s is bought whole: calls more than sounds by' % (n2, sid), p['next_calls'] - p['next_sounds'], k - 1, s[:500])
# the sweep
sweep = sorted(set(list(range(0, 147001, 500)) + [1, 40, 2558, 2561, 2600, 2610, 3999, 4060, 4061, 5000, 71399, 71400, 71401, 71649, 133299, 133300, 133301, 146249, 146250, 146251, 200000]))
for n in sweep:
    one(n, 'sweep')
bad = [str(r['number']) for r in runs if not r['not more than the number']]
dif = [str(r['number']) for r in runs if r['differs from my rule in']]
allr = len(set(r['number'] for r in runs))
rec('numbers run on cut.py in the copy: how many; at how many the credits of the calls bought and their reserve together are more than the number, or the reserve falls under 0', '%d; %d' % (allr, len(bad)), '%d; 0' % allr, ', '.join(bad[:30]))
rec('numbers run on cut.py in the copy: at how many the sentence differs from my rule (tiers whole, first batch, first takes, unspent, calls out of the reserve)', len(dif), 0, ', '.join(dif[:30]))
rec('by my rule alone, every number from 0 to 147,000 in steps of 10: how many; at how many the calls and their reserve together are more than the number or the reserve falls under 0',
    '%d; %d' % (len(range(0, 147001, 10)), sum(1 for n in range(0, 147001, 10) for r in [cutrule.rule(order, n, True)] if r['spent_with_reserve'] > n or r['reserve_left'] < 0)), '%d; 0' % len(range(0, 147001, 10)))
rec('by the rule before SND-23, my rule, every number from 0 to 147,000 in steps of 10: at how many the calls and their reserve together are more than the number or the reserve falls under 0',
    sum(1 for n in range(0, 147001, 10) for r in [cutrule.rule(order_old, n, False)] if r['spent_with_reserve'] > n or r['reserve_left'] < 0), '', 'the fault of SND-23 point 1, in numbers')
_un = [(cutrule.rule(order, n, True)['unspent'], n) for n in range(2560, 147001, 10)]
_mx = max(_un)
rec('by my rule, every number from 2,560 to 147,000 in steps of 10: the most credits that stay unspent; at which number', '%g; %d' % (_mx[0], _mx[1]), '',
    'the rule of 10.2 as it stands: what is left after the whole tiers or the first batch buys first takes of the next tier only, so a number just under a whole tier leaves the further takes of that tier unbought. No fault of the script; said so that no one is surprised by it')
cl = lambda x: str(x).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ')
def dump(name, rs):
    ks = list(rs[0].keys())
    with open(os.path.join(O, name), 'w', encoding='utf-8') as f:
        f.write('\t'.join(ks) + '\n')
        for r in rs:
            f.write('\t'.join(cl(r[k]) for k in ks) + '\n')
dump('cut_check.tsv', rows); dump('cut_runs.tsv', runs)
c = lambda v: sum(1 for r in rows if r['verdict'] == v)
print('tests: %d; agree %d; differ %d; for the record %d; numbers run on cut.py: %d' % (len(rows), c('agree'), c('differ'), c('for the record'), allr))
for r in rows:
    print('%s | %s | found %s | expected %s | %s' % (r['verdict'], r['test'], r['found'], r['expected'], r['note'][:260]))
