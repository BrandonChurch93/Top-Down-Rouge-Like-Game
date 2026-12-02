#!/usr/bin/env python3
"""cut_test.py: the tests of ruling SND-23 of Project Planner (Dec 2, 1:51 PM) on cut.py. It makes no call and spends no credit.
Use: python3 cut_test.py [FOLDER] ; FOLDER holds cut.py, ORDER.tsv and rates.json (default: the folder of this file).
It writes CUT-TEST.txt beside itself. The five sentences under OLD are what cut.py printed on the build whose SOUND.md
has the sha256 40d8c109 (taken from its own print, not typed). ASCII only."""
import csv, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
D = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else HERE
sys.path.insert(0, D)
import cut as C
order = list(csv.DictReader(open(os.path.join(D, 'ORDER.tsv'), encoding='utf-8'), delimiter='\t'))
rs = json.load(open(os.path.join(D, 'rates.json')))['proposals']['reserve_share']
OLD = {
    71500: "The cut of ORDER.tsv: a number of 71,500 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 100 left buy the first takes of 0 `should` sounds in the order of the list (0 credits, reserve 0); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers paid whole and come out of the reserve.",
    100000: "The cut of ORDER.tsv: a number of 100,000 credits pays for must whole (968 calls, 57,120 credits, reserve 14,280); the 28,600 left buy the first takes of 354 `should` sounds in the order of the list (22,800 credits, reserve 5,700); 100 credits stay unspent; 5 calls of the first batch (200 credits) are outside the tiers paid whole and come out of the reserve.",
    133500: "The cut of ORDER.tsv: a number of 133,500 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 200 left buy the first takes of 0 `could` sounds in the order of the list (0 credits, reserve 0); 200 credits stay unspent.",
    138800: "The cut of ORDER.tsv: a number of 138,800 credits pays for must and should whole (1,851 calls, 106,640 credits, reserve 26,660); the 5,500 left buy the first takes of 11 `could` sounds in the order of the list (4,200 credits, reserve 1,050); 250 credits stay unspent.",
    146500: "The cut of ORDER.tsv: a number of 146,500 credits pays for must and should and could whole (1,966 calls, 117,000 credits, reserve 29,250); 250 credits stay unspent.",
}
out, faults = [], 0
def w(s=''):
    out.append(s)
def check(ok, s):
    global faults
    faults += 0 if ok else 1
    w('   %s: %s' % ('ok   ' if ok else 'FAULT', s))
def total(c):
    # the credits of the calls bought and their reserve. Where a tier is paid whole the first-batch calls outside the
    # tiers come out of the reserve, so they add nothing; under no tier whole the first batch is paid from the number
    t = c['credits_whole'] + c['reserve_whole'] + c['next_credits'] + c['next_reserve']
    if not c['tiers_paid'] and not c.get('buys_nothing'):
        t += c.get('first_batch_credits', 0)
    return t
def sent(n):
    return 'The cut of ORDER.tsv: ' + C.words(C.cut(order, n, rs)) + '.'
w('CUT-TEST.txt, made by cut_test.py. The tests of ruling SND-23 on cut.py. No call, no credit.')
w('')
w('1. 3000')
c = C.cut(order, 3000, rs)
w('   ' + sent(3000))
check(c.get('first_batch_calls') == 28 and c.get('first_batch_credits') == 2560, 'the first batch whole, 28 calls, 2,560 credits')
check(c['next_sounds'] == 0 and c['next_calls'] == 0 and c['next_credits'] == 0, '0 further sounds')
check(c['unspent'] == 440, '440 credits unspent')
w('2. 2559')
c = C.cut(order, 2559, rs)
w('   ' + sent(2559))
check(c.get('buys_nothing') is True and total(c) == 0 and 'buys nothing' in sent(2559), 'nothing is bought and the sentence says so')
w('   2560: ' + sent(2560))
w('3. Five numbers that pay for a tier whole: word for word as on the build 40d8c109')
for n in sorted(OLD):
    check(sent(n) == OLD[n], '%d prints the same %d characters' % (n, len(OLD[n])))
w('4. 18600, computed anew')
w('   ' + sent(18600))
c = C.cut(order, 18600, rs)
check(total(c) <= 18600, 'calls and reserve together %d, not more than 18,600' % total(c))
w('5. Calls bought and their reserve together are never more than the number')
named = [2559, 2560, 3000, 18600, 71500, 100000, 133500, 138800, 146500]
ns = sorted(set(list(range(0, 200001, 50)) + named + [x + d for x in (2560, 71400, 133300, 146250) for d in (-1, 0, 1)]))
worst, low, bad = None, 0, []
for n in ns:
    c = C.cut(order, n, rs)
    t = total(c)
    res = c['reserve_whole'] + c['next_reserve']
    if t > n or c['unspent'] < 0 or c['batch_credits_from_reserve'] > res or t + c['unspent'] != n:
        bad.append(n)
    if worst is None or n - t < worst[0]:
        worst = (n - t, n)
check(not bad, '%d numbers tested, from %d to %d; over the number, or first-batch calls over the reserve, or unspent wrong: %d%s'
      % (len(ns), ns[0], ns[-1], len(bad), (' (' + ', '.join(str(x) for x in bad[:10]) + ')') if bad else ''))
for n in named:
    c = C.cut(order, n, rs)
    w('   %7d: calls and reserve %7d, unspent %6d, first-batch credits out of the reserve %4d' % (n, total(c), c['unspent'], c['batch_credits_from_reserve']))
w('')
w('Faults: %d' % faults)
open(os.path.join(HERE, 'CUT-TEST.txt'), 'w', encoding='utf-8').write('\n'.join(out) + '\n')
print('CUT-TEST.txt written: %d faults' % faults)
