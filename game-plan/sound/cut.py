#!/usr/bin/env python3
"""cut.py: cuts ORDER.tsv to a stated number of credits (SOUND.md 10.2; rulings of Project Planner, Dec 2).
The rule: 1. the whole tiers the number pays for with their reserve, must first, then should, then could;
2. what is left buys first takes of the next tier in the order of the list, with their reserve at the same share;
3. where a tier is paid whole the first batch is made whole; its calls outside the tiers paid for come out of the reserve;
4. a number that pays for no tier whole buys the first batch first, out of the number itself; what is left buys
first takes of must as in 2;
5. a number under the credits of the first batch buys nothing.
Use: python3 cut.py NUMBER . It makes no call and spends no credit. ASCII only."""
import csv, json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
TIERS = ['must', 'should', 'could']


def cut(order, number, rs):
    paid, base = [], 0
    for t in TIERS:
        c = sum(int(o['credits']) for o in order if o['tier'] == t)
        if (base + c) * (1 + rs) <= number + 1e-9:
            paid.append(t)
            base += c
        else:
            break
    left = number - base * (1 + rs)
    first = [o for o in order if o['stage'].startswith('first batch')]
    fc = sum(int(o['credits']) for o in first)
    none_whole, nothing = not paid, not paid and number < fc
    if none_whole and not nothing:
        left = number - fc          # rule 4: the first batch comes out of the number itself
    nxt = TIERS[len(paid)] if len(paid) < len(TIERS) else None
    got, b = [], 0
    if nxt and not nothing:
        # the first takes of the next tier in the order of the list. A row with more than one line in that stage is a
        # set of surfaces: it is bought whole or not at all, and the cut falls before its first take
        cand = [o for o in order if o['tier'] == nxt and o['stage'] == 'first take, ' + nxt]
        groups = []
        for o in cand:
            if groups and groups[-1][0]['id'] == o['id']:
                groups[-1].append(o)
            else:
                groups.append([o])
        for g in groups:
            c = sum(int(o['credits']) for o in g)
            if (b + c) * (1 + rs) <= left + 1e-9:
                got.extend(g)
                b += c
            else:
                break
    batch = [] if none_whole else [o for o in first if o['tier'] not in paid]
    if none_whole:
        return {'number': number, 'tiers_paid': [], 'buys_nothing': nothing, 'first_batch_calls': len(first), 'first_batch_credits': fc,
                'left': int(round(left)), 'next_tier': nxt, 'next_calls': len(got), 'next_sounds': len(set(o['id'] for o in got)),
                'next_credits': b, 'next_reserve': int(round(b * rs)), 'unspent': int(round(left - b * (1 + rs))),
                'calls_whole': 0, 'credits_whole': 0, 'reserve_whole': 0, 'batch_calls_from_reserve': 0, 'batch_credits_from_reserve': 0}
    return {'number': number, 'tiers_paid': paid, 'calls_whole': len([o for o in order if o['tier'] in paid]),
            'credits_whole': base, 'reserve_whole': int(round(base * rs)), 'left': int(round(left)),
            'next_tier': nxt, 'next_calls': len(got), 'next_sounds': len(set(o['id'] for o in got)), 'next_credits': b, 'next_reserve': int(round(b * rs)),
            'unspent': int(round(left - b * (1 + rs))),
            'batch_calls_from_reserve': len(batch), 'batch_credits_from_reserve': sum(int(o['credits']) for o in batch)}


def words(c):
    n = lambda x: format(int(x), ',')
    if c.get('buys_nothing'):
        return ('a number of %s credits is under the credits of the first batch (%d calls, %s credits) and buys nothing: '
                'no call is made; %s credits stay unspent' % (n(c['number']), c['first_batch_calls'], n(c['first_batch_credits']), n(c['unspent'])))
    if not c['tiers_paid']:
        s = ('a number of %s credits pays for no tier whole; it buys the first batch first, out of the number itself (%d calls, %s credits)'
             % (n(c['number']), c['first_batch_calls'], n(c['first_batch_credits'])))
        s += '; the %s left buy the first takes of %s `%s` sounds in the order of the list (%s%s credits, reserve %s)' % (
            n(c['left']), n(c['next_sounds']), c['next_tier'],
            ('%s calls, a set of surfaces whole, ' % n(c['next_calls'])) if c['next_calls'] != c['next_sounds'] else '',
            n(c['next_credits']), n(c['next_reserve']))
        return s + '; %s credits stay unspent' % n(c['unspent'])
    s = 'a number of %s credits pays for %s whole (%s calls, %s credits, reserve %s)' % (
        n(c['number']), ' and '.join(c['tiers_paid']) or 'no tier', n(c['calls_whole']), n(c['credits_whole']), n(c['reserve_whole']))
    if c['next_tier']:
        s += '; the %s left buy the first takes of %s `%s` sounds in the order of the list (%s%s credits, reserve %s)' % (
            n(c['left']), n(c['next_sounds']), c['next_tier'],
            ('%s calls, a set of surfaces whole, ' % n(c['next_calls'])) if c['next_calls'] != c['next_sounds'] else '',
            n(c['next_credits']), n(c['next_reserve']))
    s += '; %s credits stay unspent' % n(c['unspent'])
    if c['batch_calls_from_reserve']:
        s += '; %d calls of the first batch (%s credits) are outside the tiers paid whole and come out of the reserve' % (
            c['batch_calls_from_reserve'], n(c['batch_credits_from_reserve']))
    return s


if __name__ == '__main__':
    if len(sys.argv) != 2 or not sys.argv[1].replace(',', '').isdigit():
        raise SystemExit('use: python3 cut.py NUMBER')
    order = list(csv.DictReader(open(os.path.join(HERE, 'ORDER.tsv'), encoding='utf-8'), delimiter='\t'))
    rs = json.load(open(os.path.join(HERE, 'rates.json')))['proposals']['reserve_share']
    print('The cut of ORDER.tsv: ' + words(cut(order, int(sys.argv[1].replace(',', '')), rs)) + '.')
