#!/usr/bin/env python3
"""Count the sheets, tiles and pictures of Round 5 from section 10 of the sheets plan.

It reads the table headed The Round 5 sheets at a glance, then every tile listed in
the detail (a bullet or a table row that starts with a tile code), and checks that
each sheet's tile count in the table equals the tiles listed for it.

Usage, from the repo's root:
    python3 research/round5/audit-scripts/count10.py references/SHEETS-PLAN.md
Exit code 1 if the table and the detail disagree or a sheet is listed twice.
"""
import collections
import re
import sys

t = open(sys.argv[1], encoding='utf-8').read().split('\n')
# section 10 only: from its heading to the next heading of the same level, or the end
starts = [k for k, l in enumerate(t) if l.startswith('## 10. ')]
if starts:
    a = starts[0]
    b = next((k for k in range(a + 1, len(t)) if t[k].startswith('## ')), len(t))
    t = t[a:b]

glance = {}
order = []
i = [k for k, l in enumerate(t) if l.startswith('### The Round 5 sheets at a glance')][0]
for l in t[i + 4:]:
    if not l.startswith('|'):
        break
    c = [x.strip() for x in l.strip('|').split('|')]
    glance[c[0]] = int(c[2])
    order.append(c[0])

pics = collections.Counter()
tiles = collections.Counter()
for l in t:
    m = re.match(r'^- `([A-Z]+[0-9]+)-(\d+)`: .*?(?:\((\d+) pictures\))?\.$', l)
    if m:
        tiles[m.group(1)] += 1
        pics[m.group(1)] += int(m.group(3) or 1)
        continue
    m = re.match(r'^\| `([A-Z]+[0-9]+)-(\d+)` \|', l)
    if m:
        c = [x.strip() for x in l.strip('|').split('|')]
        tiles[m.group(1)] += 1
        pics[m.group(1)] += int(c[4])

bad = [c for c in order if glance[c] != tiles[c]]
dup = [c for c, n in collections.Counter(order).items() if n > 1]
print('sheets', len(order), 'tiles(table)', sum(glance.values()), 'tiles(listed)', sum(tiles.values()),
      'pictures', sum(pics.values()))
print('mismatch', bad, 'dups', dup)

# by group, from the headings Group N in detail
g = None
gs = collections.defaultdict(lambda: [0, 0, 0])
for l in t:
    m = re.match(r'^### Group (\d) in detail', l)
    if m:
        g = int(m.group(1))
    m = re.match(r'^`([A-Z]+[0-9]+)` \(\d+ tiles', l)
    if m and g:
        gs[g][0] += 1
        gs[g][1] += tiles[m.group(1)]
        gs[g][2] += pics[m.group(1)]
for k in sorted(gs):
    print('group', k, gs[k])
sys.exit(1 if bad or dup or sum(glance.values()) != sum(tiles.values()) else 0)
