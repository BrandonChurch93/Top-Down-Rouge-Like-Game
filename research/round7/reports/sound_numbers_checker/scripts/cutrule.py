#!/usr/bin/env python3
"""cutrule.py: my own rule for a stated number of credits, made from ORDER.tsv alone. It reads no script of the writer.
The rule (STATED: SOUND.md 10.2; ruling SND-23 of Project Planner, Dec 2, 2026, a PROPOSAL of Project Planner):
1. The whole tiers the number pays for with their reserve of one quarter: must, then should, then could.
2. What is left buys first takes of the next tier in the order of the list, with their reserve of one quarter.
   A set of surfaces (more than one line of one sound in the first-take stage) is bought whole or the cut falls before it.
3. Where a tier is paid whole, the calls of the first batch outside the tiers paid whole come out of the reserve.
4. SND-23: a number that pays for no tier whole buys the first batch first, out of the number itself (no reserve on it);
   what is left buys first takes of must with their reserve. A number under the credits of the first batch buys nothing.
All sums in whole credits; the reserve is a quarter, so a sum c with its reserve fits a number n when 5 c <= 4 n."""
import csv, os
TIERS = ['must', 'should', 'could']

def read_order(folder):
    return list(csv.DictReader(open(os.path.join(folder, 'ORDER.tsv'), encoding='utf-8'), delimiter='\t'))

def rule(order, number, snd23=True):
    cr = lambda rows: sum(int(o['credits']) for o in rows)
    paid, base = [], 0
    for t in TIERS:
        c = cr([o for o in order if o['tier'] == t])
        if 5 * (base + c) <= 4 * number:
            paid.append(t); base += c
        else:
            break
    batch = [o for o in order if o['stage'].startswith('first batch')]
    r = {'number': number, 'tiers_paid': paid, 'calls_whole': len([o for o in order if o['tier'] in paid]), 'credits_whole': base,
         'reserve_whole4': base, 'batch_first_calls': 0, 'batch_first_credits': 0, 'next_tier': None, 'next_calls': 0,
         'next_sounds': 0, 'next_credits': 0, 'batch_res_calls': 0, 'batch_res_credits': 0, 'nothing': False}
    left4 = 4 * number - 5 * base          # four times what is left
    if not paid and snd23:
        if number < cr(batch):
            r['nothing'] = True
            r['unspent4'] = 4 * number
            return fin(r)
        r['batch_first_calls'], r['batch_first_credits'] = len(batch), cr(batch)
        left4 -= 4 * cr(batch)
    else:
        out = [o for o in batch if o['tier'] not in paid]
        r['batch_res_calls'], r['batch_res_credits'] = len(out), cr(out)
    r['left4'] = left4
    if len(paid) < len(TIERS):
        nxt = TIERS[len(paid)]
        r['next_tier'] = nxt
        cand = [o for o in order if o['tier'] == nxt and o['stage'] == 'first take, ' + nxt]
        groups = []
        for o in cand:
            if groups and groups[-1][0]['id'] == o['id']:
                groups[-1].append(o)
            else:
                groups.append([o])
        b, got = 0, []
        for g in groups:
            c = cr(g)
            if 5 * (b + c) <= left4:
                got += g; b += c
            else:
                break
        r['next_calls'], r['next_sounds'], r['next_credits'] = len(got), len(set(o['id'] for o in got)), b
        left4 -= 5 * b
    r['unspent4'] = left4
    return fin(r)

def fin(r):
    q = lambda x4: x4 / 4.0
    r['unspent'] = q(r['unspent4'])
    r['left'] = q(r.get('left4', r['unspent4']))
    r['reserve_whole'] = r['credits_whole'] / 4.0
    r['next_reserve'] = r['next_credits'] / 4.0
    # the credits of the calls bought, and their reserve
    r['calls_credits'] = r['credits_whole'] + r['next_credits'] + r['batch_first_credits'] + r['batch_res_credits']
    r['reserve_left'] = r['reserve_whole'] + r['next_reserve'] - r['batch_res_credits']
    r['spent_with_reserve'] = r['calls_credits'] + r['reserve_left']
    return r

if __name__ == '__main__':
    import sys
    od = read_order(sys.argv[1])
    for n in sys.argv[2:]:
        for flag in (False, True):
            r = rule(od, int(n), flag)
            print(('SND-23 ' if flag else 'before '), n, '| paid', r['tiers_paid'], r['calls_whole'], r['credits_whole'], '| batch first', r['batch_first_calls'], r['batch_first_credits'],
                  '| next', r['next_tier'], r['next_sounds'], r['next_calls'], r['next_credits'], r['next_reserve'], '| unspent', r['unspent'],
                  '| batch from reserve', r['batch_res_calls'], r['batch_res_credits'], '| calls credits', r['calls_credits'], 'reserve left', r['reserve_left'], 'nothing' if r['nothing'] else '')
