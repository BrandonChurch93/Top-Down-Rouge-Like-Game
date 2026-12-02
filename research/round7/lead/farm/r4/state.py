#!/usr/bin/env python3
"""state.py : what of round 4 is received, by size and worker, against expect.json and split.json."""
import os, json, re, collections
HERE = os.path.dirname(os.path.abspath(__file__))
exp = json.load(open('/tmp/farm/r4/expect.json')) if os.path.exists('/tmp/farm/r4/expect.json') else json.load(open(os.path.join(HERE, 'expect.json')))
split = json.load(open(os.path.join(HERE, 'split.json')))
who = {}
for letter, mods in split.items():
    for m in (mods if isinstance(mods, list) else mods.get('modules', [])): who[m] = letter
got = collections.Counter(); fp = os.path.join(HERE, 'farm_pic')
for mod in (os.listdir(fp) if os.path.isdir(fp) else []):
    for k in os.listdir(os.path.join(fp, mod)):
        size = 't125' if k.endswith('_t125') else 't150' if k.endswith('_t150') else 't100'
        got[(mod, size)] += 1
lay = collections.Counter(); lp = os.path.join(HERE, 'layouts')
for size in ('t100', 't125', 't150'):
    for mod in (os.listdir(os.path.join(lp, size)) if os.path.isdir(os.path.join(lp, size)) else []):
        lay[(mod, size)] = len([f for f in os.listdir(os.path.join(lp, size, mod)) if f.endswith('.json')])
tot = collections.Counter(); want = collections.Counter(); short = []
for mod in sorted(exp):
    for size in ('t100', 't125', 't150'):
        w = sum(exp[mod][size].values()); g = got[(mod, size)]; l = lay[(mod, size)]
        letter = who.get(mod, '?'); want[(letter, size)] += w; tot[(letter, size)] += g
        if g and (g != w or l != w): short.append(f'{mod} {size}: pictures {g}, layouts {l}, expected {w} (worker {letter})')
for letter in sorted(set(who.values())):
    print(letter, ' '.join(f'{size} {tot[(letter, size)]}/{want[(letter, size)]}' for size in ('t100', 't125', 't150')))
print('all', ' '.join(f'{size} {sum(v for (l, s), v in tot.items() if s == size)}/{sum(v for (l, s), v in want.items() if s == size)}' for size in ('t100', 't125', 't150')))
for s in short: print('SHORT', s)
held = os.path.join(HERE, 'held')
if os.path.isdir(held): print('HELD', sum(len(f) for _, _, f in os.walk(held)), 'files under', held)
