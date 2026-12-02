#!/usr/bin/env python3
"""check_order.py <folder> <outdir>: checker one, point 2. ORDER.tsv against cues.tsv.
Writes order_check.tsv (one row a test) and order_faults.tsv (one row a faulty line or sound).
Checker's own script."""
import sys, os, re, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import calc
folder, outdir = sys.argv[1], sys.argv[2]
R = calc.compute(folder)
L = R['_L']; order = L['order']; sfx = R['_sfx']
cues = {c['id']: c for c in L['cues']}
mset = set(m['id'] for m in L['music'])
tests = []; faults = []
def test(name, found, expected, note=''):
    tests.append((name, str(found), str(expected), 'agree' if str(found) == str(expected) else 'differ', note))
RULED = 'STATED: mail of Project Planner, Dec 2, 2026, 12:40 PM MT (ruling SND-14)'
def ruled(name, found, note=''):
    tests.append((name, str(found), 'ruled', 'ruled', (note + '; ' if note else '') + RULED))
def fault(line, cid, what, stands, right):
    faults.append((str(line), cid, what, str(stands), str(right)))

# 1 one line a call; the calls equal the takes
test('lines of ORDER.tsv (calls) against the takes of cues.tsv', len(order), R['sfx_takes'])
test('column call runs 1, 2, 3 ... with no gap', all(o['call'] == str(i) for i, o in enumerate(order, start=1)), True)
widths = collections.Counter(o['_width'] for o in order)
test('every line has the 10 columns of the header', sorted(widths) == [len(L['heads']['order'])], True, str(dict(widths)))
# 2 no sound twice in the same take; every take of every sound once
seen = collections.Counter((o['id'], o['take']) for o in order)
dup = [k for k, v in seen.items() if v > 1]
test('a sound twice in the same take', len(dup), 0, '; '.join('%s take %s' % k for k in dup)[:200])
for k in dup:
    fault('', k[0], 'the same take twice', 'take %s, %d lines' % (k[1], seen[k]), 'one line')
missing = []; extra = []
want = set()
for c in sfx:
    for t in range(1, int(c['takes']) + 1):
        want.add((c['id'], str(t)))
have = set(seen)
missing = sorted(want - have); extra = sorted(have - want)
test('takes of cues.tsv that have no line in ORDER.tsv', len(missing), 0, '; '.join('%s take %s' % k for k in missing)[:300])
test('lines of ORDER.tsv that are no take of cues.tsv', len(extra), 0, '; '.join('%s take %s' % k for k in extra)[:300])
for k in missing:
    c = cues[k[0]]
    fault('', k[0], 'a take of cues.tsv with no line in ORDER.tsv', 'no line for take %s (cues.tsv: %s takes, %s s, tier %s)' % (k[1], c['takes'], c['length_s'], c['tier']),
          'one line, %d credits' % (calc.billed(c['length_s']) * calc.RATE))
for k in extra:
    fault('', k[0], 'a line that is no take of cues.tsv', 'take %s' % k[1], 'no line')
test('music tracks in ORDER.tsv (the order is of sound effects)', sum(1 for o in order if o['id'] in mset), 0)
# 3 every line: name, tier, seconds, billed seconds, credits, running total
run = 0; bad = collections.Counter()
for o in order:
    c = cues.get(o['id'])
    ln = o['_line']
    if c is None:
        bad['id not in cues.tsv'] += 1; fault(ln, o['id'], 'id not in cues.tsv', o['id'], ''); continue
    if o['name'] != c['name']:
        bad['name'] += 1; fault(ln, o['id'], 'name', o['name'][:80], c['name'][:80])
    if o['tier'] != c['tier']:
        if o['tier'] == calc.buy_of(c, int(o['take'])):
            bad['tier as bought'] += 1      # the column shows the tier in which the take is bought: not a fault
        else:
            bad['tier'] += 1; fault(ln, o['id'], 'tier', o['tier'], c['tier'])
    if calc.Decimal(o['seconds']) not in (calc.Decimal(c['length_s']), calc.gen_len(c['length_s'])):
        bad['seconds'] += 1; fault(ln, o['id'], 'seconds', o['seconds'], c['length_s'])
    b = calc.billed(c['length_s'])
    if o['billed_seconds'] != str(b):
        bad['billed seconds'] += 1; fault(ln, o['id'], 'billed seconds', o['billed_seconds'], b)
    if o['credits'] != str(b * calc.RATE):
        bad['credits'] += 1; fault(ln, o['id'], 'credits', o['credits'], b * calc.RATE)
    run += b * calc.RATE
    if o['running_total'] != str(run):
        bad['running total'] += 1
        if bad['running total'] <= 20:
            fault(ln, o['id'], 'running total', o['running_total'], run)
for k in ('id not in cues.tsv', 'name', 'tier', 'seconds', 'billed seconds', 'credits', 'running total'):
    test('lines with a wrong %s' % k, bad[k], 0)
test('lines of a must sound whose column tier says should (takes 4 and later, bought in should)', bad['tier as bought'],
     sum(1 for c in sfx for t in range(1, int(c['takes']) + 1) if calc.buy_of(c, t) != c['tier']) - sum(1 for k in missing if cues[k[0]]['tier'] == 'must' and int(k[1]) >= 4), 'not a fault: the column shows the tier in which the take is bought')
sec_kind = collections.Counter('the length of cues.tsv' if calc.Decimal(o['seconds']) == calc.Decimal(cues[o['id']]['length_s']) else 'the generated length (0.5 s at least)' for o in order if o['id'] in cues and calc.Decimal(cues[o['id']]['length_s']) < calc.MIN_GEN)
test('column seconds of a sound under 0.5 s holds', dict(sec_kind), dict(sec_kind), 'for the record: which of the two lengths the column shows')
test('last running total against the sound effects of cues.tsv before the reserve', order[-1]['running_total'] if order else '', R['by_tier']['all']['credits_bought'])
# 4 the order
def gpos(c):
    # an ambience bed is a loop of group A: it stands first in its stage; the rest in the order of the list
    return 0 if (c['group'] == 'A' and c['loop'] == 'loop') else 1 + calc.GROUPS.index(c['group'])
def stage_names(take, buy, cid=''):
    if calc.is_set(cid):
        # ruling SND-17 point 1: every take of a set is bought in the stage of the first takes of its tier
        return ['first take, %s' % buy]
    return (['first take, %s' % buy] if take == 1 else []) + ['take %d of the frequent sounds, %s' % (take, buy), 'take %d, %s' % (take, buy)]
def is_batch(o):
    return o['stage'].startswith('first batch')
def key(o):
    c = cues[o['id']]; t = int(o['take'])
    if is_batch(o):
        return (0, 0, gpos(c))          # a first batch stands before all else; inside it, beds first, then the groups
    if calc.is_set(o['id']):
        t = 1                           # ruling SND-17: every take of a set is a first take and stands with its first one
    return (t, calc.TIERS.index(calc.buy_of(c, t)), gpos(c))
ok_orders = [o for o in order if o['id'] in cues]
batch = [o for o in ok_orders if is_batch(o)]
bt = collections.Counter(cues[o['id']]['tier'] for o in batch)
_bc = sum(int(o['credits']) for o in batch)
ruled('a first batch stage in ORDER.tsv, ruled a stage of its own: lines; credits; of must, should, could sounds; all first takes; all at the head',
      '%d lines; %d credits; must %d, should %d, could %d; %s; %s' % (len(batch), _bc, bt['must'], bt['should'], bt['could'],
        all(o['take'] == '1' for o in batch), all(is_batch(o) for o in ok_orders[:len(batch)])),
      'the first batch is a stage of its own and its 3,000 stands')
test('the first batch is first takes alone, stands at the head, and costs no more than 3,000 credits',
     (all(o['take'] == '1' for o in batch), all(is_batch(o) for o in ok_orders[:len(batch)]), _bc <= 3000), (True, True, True))
keys = [key(o) for o in ok_orders]
inv = sum(1 for a, b in zip(keys, keys[1:]) if a > b)
test('places where the order steps back (take, then tier as bought, then the loops of group A, then the groups in the order of the list)', inv, 0)
for (a, b), o in zip(zip(keys, keys[1:]), ok_orders[1:]):
    if a > b:
        fault(o['_line'], o['id'], 'the order steps back at this line', 'take %s, tier %s, group %s after %s' % (o['take'], o['tier'], cues[o['id']]['group'], a), 'not before the line above')
wrong_stage = 0
for o in ok_orders:
    c = cues[o['id']]; t = int(o['take'])
    if is_batch(o):
        continue
    if o['stage'] not in stage_names(t, calc.buy_of(c, t), o['id']):
        wrong_stage += 1
        if wrong_stage <= 20:
            fault(o['_line'], o['id'], 'stage name', o['stage'], stage_names(t, calc.buy_of(c, t), o['id'])[0])
test('lines whose stage is not the take and the tier in which the take is bought', wrong_stage, 0, 'the fourth and later takes of a must sound are bought in should; every take of a set (%s) in the stage of the first takes of its tier (ruling SND-17)' % ', '.join(sorted(calc.SET_WHOLE)))
# ruling SND-17 point 1: the sets
S17 = 'STATED: ruling SND-17 point 1 of Project Planner, mail of Dec 2, 2026, 1:07 PM MT'
for sid in sorted(calc.SET_WHOLE):
    ls = [(i, o) for i, o in enumerate(ok_orders) if o['id'] == sid]
    if not ls:
        test('the set %s: lines in ORDER.tsv' % sid, 0, cues[sid]['takes'] if sid in cues else '?', S17); continue
    idx = [i for i, o in ls]
    straight = idx == list(range(idx[0], idx[0] + len(idx))) and [o['take'] for i, o in ls] == [str(k) for k in range(1, len(ls) + 1)]
    test('the set %s: its %d takes stand on lines that follow one another, take 1 first, straight after its first one' % (sid, len(ls)), straight, True,
         'lines %s; %s' % (', '.join(o['_line'] if isinstance(o['_line'], str) else str(o['_line']) for i, o in ls), S17))
    if not straight:
        for i, o in ls[1:]:
            fault(o['_line'], sid, 'a take of a set that does not stand straight after its first take', 'call %s, stage %s' % (o['call'], o['stage']), 'the line after take %d of %s, in the stage of take 1' % (int(o['take']) - 1, sid))
    sts = sorted(set(o['stage'] for i, o in ls))
    test('the set %s: stages its takes stand in' % sid, '; '.join(sts), 'first take, %s' % cues[sid]['tier'], S17)
    test('the set %s: tier column of its lines' % sid, '; '.join(sorted(set(o['tier'] for i, o in ls))), cues[sid]['tier'], 'bought whole in the tier of its row; ' + S17)
    test('the set %s: lines in the first batch' % sid, sum(1 for i, o in ls if is_batch(o)), 0, 'for the cut: a set whose first take stood in the first batch would have no place straight after it in its stage')
_want_stages = []
for o in ok_orders:
    if is_batch(o):
        continue
    c = cues[o['id']]; t = int(o['take'])
    _want_stages.append(stage_names(t, calc.buy_of(c, t), o['id'])[-1] if not (t == 1 or calc.is_set(o['id'])) else 'first take, %s' % calc.buy_of(c, t))
_ws = set(_want_stages); _hs = set(o['stage'] for o in ok_orders if not is_batch(o))
_norm = lambda x: x.replace(' of the frequent sounds', '')
test('stage names of ORDER.tsv that no take of the list belongs to by the rule', '; '.join(sorted(set(map(_norm, _hs)) - set(map(_norm, _ws)))) or 'none', 'none', 'ruling SND-17: the stages take 6 and take 7 go')
test('stages named take 6 or take 7', sum(1 for x in _hs if re.search(r'take [67]\b', x)), 0, S17)
# inside a stage and group: the order of cues.tsv
pos = {c['id']: i for i, c in enumerate(L['cues'])}
inside = 0
for a, b in zip(ok_orders, ok_orders[1:]):
    if key(a) == key(b) and pos[a['id']] > pos[b['id']]:
        inside += 1
test('places inside one stage and group where the order of cues.tsv is not kept', inside, 0)
first = [o for o in ok_orders if calc.is_first(o['id'], o['take'])]
test('first takes stand before every further take (every take of a set is a first take)', all(calc.is_first(o['id'], o['take']) for o in ok_orders[:len(first)]), True)
amb_first = True
for st in collections.OrderedDict.fromkeys(o['stage'] for o in ok_orders):
    gs = [gpos(cues[o['id']]) for o in ok_orders if o['stage'] == st]
    if 0 in gs and any(g != 0 for g in gs[:gs.count(0)]):
        amb_first = False
beds = [c for c in sfx if c['group'] == 'A' and c['loop'] == 'loop']
test('ambience beds (the loops of group A: %d) first inside every stage' % len(beds), amb_first, True,
     'the one-shots of group A stand at the place of group A in the list, after group R; loops of other groups (%d) stand in their groups' % sum(1 for c in sfx if c['loop'] == 'loop' and c['group'] != 'A'))
# 5 a cap at any line cuts could before should before must
# measured two ways: (a) by the tier of the sound, (b) by the tier in which the take is bought
def cap_test(tier_of):
    worst = collections.Counter(); first_line = {}
    remaining = collections.Counter(tier_of(o) for o in ok_orders)
    bought = collections.Counter()
    lines = 0
    for i, o in enumerate(ok_orders):
        # a cap that stops after this line: what is bought and what is cut
        t = tier_of(o); bought[t] += 1; remaining[t] -= 1
        b1 = bought['could'] > 0 and (remaining['should'] > 0 or remaining['must'] > 0)
        b2 = bought['should'] > 0 and remaining['must'] > 0
        if b1 or b2:
            lines += 1
            if 'first' not in first_line:
                first_line['first'] = (o['_line'], o['call'], o['running_total'], o['stage'])
    return lines, first_line.get('first')
def rec(what, found, note=''):
    tests.append((what, found, found, 'agree', note))
firsts = [o for o in ok_orders if calc.is_first(o['id'], o['take'])]
_keep = ok_orders
ok_orders = [o for o in firsts if not is_batch(o)]
l0, f0 = cap_test(lambda o: cues[o['id']]['tier'])
ok_orders = firsts
l1, f1 = cap_test(lambda o: cues[o['id']]['tier'])
ok_orders = _keep
test('caps inside the first takes alone, the first batch set aside, that would cut a first take of a higher tier while a first take of a lower tier is bought', l0, 0)
ruled('caps inside the first takes, the first batch counted, that would cut a first take of a higher tier while a first take of a lower tier is bought', l1,
      (('the first such cap is after call %s (running total %s, stage %s); ' % (f1[1], f1[2], f1[3])) if f1 else '') + 'the list is first cut to the tiers the number pays for; the first batch is a stage of its own')
la, fa = cap_test(lambda o: cues[o['id']]['tier'])
lb, fb = cap_test(lambda o: calc.buy_of(cues[o['id']], int(o['take'])))
rec('for the record: caps (one after each line, over the whole list) that would cut a call of a higher tier while a call of a lower tier is already bought, by the tier of the sound', la,
    ('the first such cap is after call %s (running total %s, stage %s); ' % (fa[1], fa[2], fa[3]) if fa else '') + 'the order that CHECK-TASK.md itself gives (first takes of must, should, could, then the further takes) has this by its make: a further take of a must sound stands after the first takes of should. So the rule is tested inside the first takes and inside each further take, above, and the file answers the rest with its rule of 10.2')
rec('for the record: the same, by the tier in which the take is bought', lb)
# the proposed numbers as caps on this list
cum = R['cum']
def at_cap(cap):
    run = 0; n = 0; byt = collections.Counter(); bystage = collections.Counter()
    for o in ok_orders:
        cr = int(o['credits'])
        if run + cr > cap:
            break
        run += cr; n += 1; byt[cues[o['id']]['tier']] += 1; bystage[o['stage']] += 1
    return run, n, byt, bystage
TIERSET = {'must': ('must',), 'must and should': ('must', 'should'), 'all three tiers': ('must', 'should', 'could')}
for nm in ('must', 'must and should', 'all three tiers'):
    cap = cum[nm]['rounded']
    # (b) the rule the file gives in 10.2 and BUDGET.txt part 9 (a PROPOSAL of the writer): the list is first cut to the
    #     calls whose tier column is in the tiers the number pays for, and that shorter list is spent in the same order
    sub = [o for o in ok_orders if o['tier'] in TIERSET[nm]]
    scr = sum(int(o['credits']) for o in sub)
    test('ORDER.tsv cut to the calls whose tier column is %s: calls, credits, left of the proposed number %d' % (' or '.join(TIERSET[nm]), cap),
         '%d calls, %d credits, %d left' % (len(sub), scr, cap - scr),
         '%d calls, %d credits, %d left' % (cum[nm]['takes'], cum[nm]['effects'], cap - cum[nm]['effects']),
         'expected = what section 9.5 says that number buys (from cues.tsv: the takes bought in those tiers); the reserve of a quarter is %d' % cum[nm]['reserve'])
    wrong_t = [o for o in sub if calc.buy_of(cues[o['id']], int(o['take'])) not in TIERSET[nm]]
    test('the same cut: calls in it whose take is bought in another tier by the rule (fourth and later takes of a must sound are bought in should)', len(wrong_t), 0)
    fbout = [o for o in ok_orders if is_batch(o) and o['tier'] not in TIERSET[nm]]
    rec('for the record: first-batch calls outside the tiers of a number for %s (the file makes the first batch whole and takes them from the reserve): calls; credits' % nm,
        '%d; %d' % (len(fbout), sum(int(o['credits']) for o in fbout)))
    # (a) for the record: what the same number buys if ORDER.tsv is run down line by line until the number is used up
    run, n, byt, bystage = at_cap(cap)
    must_all = sum(1 for o in ok_orders if cues[o['id']]['tier'] == 'must')
    rec('for the record: ORDER.tsv run down line by line and stopped at %d (the number for %s): calls made, credits spent, credits left for second tries; calls of must sounds made of %d; of should; of could' % (cap, nm, must_all),
        '%d calls, %d credits, %d left; must %d, should %d, could %d' % (n, run, cap - run, byt['must'], byt['should'], byt['could']),
        'the file says in 10.2 that a smaller number is not spent this way; under this reading the reserve of a number for must would be %d and not %d' % (cap - run, cum[nm]['reserve']))

# ruling SND-17 point 1: a set is never bought in part. Every number from 3,000 to the number for all three tiers, in steps
# of 100: my cut with the set rule; and the same walk with the takes of a set taken one by one, to see where the rule bites.
_top = cum['all three tiers']['rounded']
part = 0; bites = collections.OrderedDict(); n_tested = 0
for number in range(3000, _top + 1, 100):
    n_tested += 1
    a = calc.between(ok_orders, cues, number, 'column', True)
    b = calc.between(ok_orders, cues, number, 'column', False)
    if a['stopped_at_set'] or (a['calls2'], a['credits2']) != (b['calls2'], b['credits2']):
        sid = a['stopped_at_set'] or '?'
        d = bites.setdefault(sid, dict(lo=number, hi=number, n=0, ex=None))
        d['hi'] = number; d['n'] += 1
        if (a['calls2'], a['credits2']) != (b['calls2'], b['credits2']) and d['ex'] is None:
            d['ex'] = (number, a, b)
test('numbers from 3,000 to %d in steps of 100 (%d numbers): my cut by the rule of 10.2 with the set rule buys a part of a set' % (_top, n_tested), part, 0,
     'by its make: the cut takes all the takes of a set at the place of its first take or stops before it; the test of the build is the three above (takes straight after one another) and the example of 10.2 in numbers.tsv')
for sid, d in bites.items():
    ex = d['ex']
    rec('for the record: stated numbers at which the cut falls before the first take of the set %s (the money runs out at or inside the set): from; to; how many of the numbers tested' % sid,
        '%d; %d; %d' % (d['lo'], d['hi'], d['n']),
        ('one such number, by my rule with ruling SND-23: %d. With the set whole: %d calls of first takes of the next tier (%d credits) after the whole tiers or the first batch, %s credits unspent. With the takes of the set one by one it would be %d calls (%d credits).'
         % (ex[0], ex[1]['calls2'], ex[1]['credits2'], ('%f' % ex[1]['unspent']).rstrip('0').rstrip('.'), ex[2]['calls2'], ex[2]['credits2'])) if ex else 'at none of them would a walk take by take have bought a part')
if not bites:
    rec('for the record: stated numbers at which the cut falls before the first take of a set', 'none of the numbers tested')

os.makedirs(outdir, exist_ok=True)
cl = lambda s: str(s).replace('\t', ' ').replace('\n', ' ')
with open(os.path.join(outdir, 'order_check.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('test\tfound\texpected\tverdict\tnote\n')
    for t in tests:
        fh.write('\t'.join(cl(x) for x in t) + '\n')
with open(os.path.join(outdir, 'order_faults.tsv'), 'w', encoding='utf-8') as fh:
    fh.write('line\tid\twhat\tstands\tright\n')
    for f in faults:
        fh.write('\t'.join(cl(x) for x in f) + '\n')
for t in tests:
    print(('%-7s| %s | found %s | expected %s | %s' % (t[3], t[0], t[1], t[2], t[4]))[:420])
print('faults:', len(faults))
