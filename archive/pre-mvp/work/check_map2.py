#!/usr/bin/env python3
"""Checks work/PHASE-2-MAP.md against the tree it stands in. Run from the repo root: python3 work/check_map2.py

1. Every citation of a whole path with a line (`path` l.N, or `path` l.N to l.M) names a file that exists and is
   that long. A path that is not checked out is read with git show (sparse clones).
2. The counts the map types for the data are counted again from src/data/ and looked for in the map's words.
3. The code's own lists the map names (weapons in the registry, layout folders, binders) are counted again.
Exit 0 when nothing fails. It reads only; it writes nothing.
"""
import json, os, re, subprocess, sys

MAP = 'work/PHASE-2-MAP.md'
text = open(MAP, encoding='utf8').read()
fails, checked, skipped = [], 0, 0


def lines_of(path):
    if os.path.isfile(path):
        with open(path, encoding='utf8', errors='replace') as f:
            return sum(1 for _ in f)
    r = subprocess.run(['git', 'show', f'HEAD:{path}'], capture_output=True)
    return r.stdout.count(b'\n') if r.returncode == 0 else None


# 1. citations
for m in re.finditer(r'`([A-Za-z0-9_./-]+\.(?:md|ts|json|mjs|py|txt))`,? l\.(\d+)(?: (?:to|and) l\.(\d+))?', text):
    path, last = m.group(1), int(m.group(3) or m.group(2))
    if '/' not in path and not os.path.isfile(path):
        skipped += 1  # a short name (bodies.ts): its whole path stands earlier in the same passage
        continue
    n = lines_of(path)
    checked += 1
    if n is None:
        fails.append(f'citation: no file {path}')
    elif n < last:
        fails.append(f'citation: {path} has {n} lines, the map cites l.{last}')

# 2. the data's counts
def data(name):
    return json.load(open(f'src/data/{name}', encoding='utf8'))

levels = data('levels.json')
lands = levels['lands']
n_levels = sum(len(l['levels']) for l in lands)
n_fights = sum(len(v['fights']) for l in lands for v in l['levels'])
weapons = data('weapons.json')
relics = data('relics.json')
sound = data('sound.json')
strings = data('text.json')
cards = data('enemy-cards.json')['cards']
n_cards = sum(1 for c in cards if 'Strike' in c.get('fields', {}) or 'Tell' in c.get('fields', {}))
counts = [
    ('lands', len(lands), '8 lands'),
    ('levels', n_levels, 'the 80 levels'),
    ('fights', n_fights, '| 224 ('),
    ('weapons', len(weapons['weapons']), '| Weapons | 18 |'),
    ('fusions', len(weapons['fusions']), '| Fusions | 6 |'),
    ('relics', len(relics['items']), '| Relics | 12 |'),
    ('rank cards', len(strings['rankCards']), '| Rank cards | 72 |'),
    ('strings', len(strings['strings']), '799 strings'),
    ('sound cues', len(sound['cueOrder']), '1,356 cues'),
    ('music lines', len(sound['musicOrder']), '24 music lines'),
    ('enemy card sections', len(cards), '166 sections'),
    ('enemy cards with a Strike or a Tell', n_cards, '128 of them hold a Strike or a Tell'),
]
for name, value, phrase in counts:
    number = re.sub(r'[^0-9]', '', re.search(r'[0-9][0-9,]*', phrase).group(0))
    checked += 1
    if str(value) != number:
        fails.append(f'count: {name} is {value} in src/data, the map says {number}')
    elif phrase not in text:
        fails.append(f'count: the map no longer holds the words "{phrase}"')

# 3. the code's own lists
registry = open('src/sim/weapons/registry.ts', encoding='utf8').read()
held = [w for w in weapons['weapons'] if re.search(rf"\b{w}\b", registry)]
held_f = [w for w in weapons['fusions'] if re.search(rf"\b{w}\b", registry)]
layouts = [d for d in os.listdir('src/ui/layouts') if os.path.isdir(f'src/ui/layouts/{d}')]
binders = [f for f in os.listdir('src/ui/binders') if f.endswith('.ts')]
for name, value, phrase in [
    ('weapons named in the registry', len(held), '10 in `src/sim/weapons/registry.ts`'),
    ('fusions named in the registry', len(held_f), '| 2: unbroken_charge, comet_flail |'),
    ('layout folders', len(layouts), '20 of 47 screens are composed'),
    ('binders', len(binders), '11 in `src/ui/binders/`'),
]:
    number = re.search(r'[0-9]+', phrase).group(0)
    checked += 1
    if str(value) != number:
        fails.append(f'code: {name} is {value}, the map says {number}')
    elif phrase not in text:
        fails.append(f'code: the map no longer holds the words "{phrase}"')
for w in weapons['weapons']:
    if w not in held and w not in text:
        fails.append(f'code: the weapon {w} is not in the registry and the map does not name it')

# the sizes of section 3 add up to the sum the map types
rows = re.findall(r'^\| (?:[A-Z]+[0-9]?(?:, [A-Z]+[0-9])?) \|.*\| (\d+) h(?: each|, two agents)? \|[^|]*\|$', text, re.M)
each = len(re.findall(r'\| (\d+) h each \|', text))
total = sum(int(h) for h in rows) + sum(int(h) for h in re.findall(r'\| (\d+) h each \|', text))
m = re.search(r'Sum of the sizes: (\d+) agent-hours over (\d+) packages', text)
checked += 1
if not m:
    fails.append('sizes: the map holds no sum')
elif int(m.group(1)) != total or int(m.group(2)) != len(rows) + each:
    fails.append(f'sizes: the rows add to {total} h over {len(rows) + each} packages, the map says {m.group(1)} over {m.group(2)}')

print(f'check_map2: {checked} checks, {skipped} short citations not checked, {len(fails)} failed')
for f in fails:
    print('  FAIL', f)
sys.exit(1 if fails else 0)
