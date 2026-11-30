#!/usr/bin/env python3
"""Count the sheets, tiles, entries and pictures of Round 6 and check that the three places agree.

The three places:
  references/ROUND6-ENTRIES.json      the list, every entry as data
  references/SHEETS-PLAN.md           section 11: the table headed The Round 6 sheets at a glance
                                      and the table headed Round 6 in numbers
  references/ROUND6-*.md              the detail files: one heading for every sheet and every tile

Usage, from the repo's root:
    python3 research/round6/tools/count11.py
    python3 research/round6/tools/count11.py --json     the counts as JSON
Exit code 1 if the places disagree, a code is used twice, or a Round 6 code is one that Round 5
or an earlier round used.

Words: a picture is one call of the picture generator; an entry made by code has none. A plate
is a picture made by code that takes no code of its own; it is filed under what it follows.
"""
import collections
import glob
import json
import re
import sys

ENTRIES = 'references/ROUND6-ENTRIES.json'
PLAN = 'references/SHEETS-PLAN.md'
LAST = {'UI': 54, 'EN': 94, 'PR': 21, 'MO': 15, 'FX': 10, 'SC': 8, 'AT': 92, 'LB': 8}


def main():
    bad = []
    E = json.load(open(ENTRIES, encoding='utf-8'))
    coded = [e for e in E if not e['plate']]
    plates = [e for e in E if e['plate']]
    sheets = collections.OrderedDict()
    for e in coded:
        sheets.setdefault(e['sheet'], collections.OrderedDict()).setdefault(e['new'], []).append(e)
    ways = collections.Counter(e['action'] for e in E)
    n = dict(sheets=len(sheets), tiles=sum(len(t) for t in sheets.values()), entries=len(E),
             pictures=sum(e['pictures'] for e in E), plates=len(plates),
             draw_again=ways['draw again'], edit=ways['edit'], add_moment=ways['add moment'],
             by_code=ways['by code'])
    for s in sheets:
        m = re.match(r'([A-Z]{2})(\d+)$', s)
        if not m or int(m.group(2)) <= LAST.get(m.group(1), 10 ** 6):
            bad.append(f'sheet code {s} is not a new code')
    for e in plates:
        if e['pictures'] or e['action'] != 'by code':
            bad.append(f"plate after {e['follows']} is not made by code")

    # section 11
    t = open(PLAN, encoding='utf-8').read().split('\n')
    a = next(k for k, l in enumerate(t) if l.startswith('## 11. '))
    b = next((k for k in range(a + 1, len(t)) if t[k].startswith('## ')), len(t))
    sec = t[a:b]
    i = next(k for k, l in enumerate(sec) if l.startswith('### The Round 6 sheets at a glance'))
    glance = collections.OrderedDict()
    for l in sec[i + 1:]:
        if l.startswith('### '):
            break
        m = re.match(r'^\| (?:`)?([A-Z]{2}\d+)(?:`)? \|', l)
        if m:
            c = [x.strip() for x in l.strip().strip('|').split('|')]
            if m.group(1) in glance:
                bad.append(f'{m.group(1)} is twice in the glance table')
            glance[m.group(1)] = (int(c[3]), int(c[4]))
    if list(glance) != list(sheets):
        only_g = [c for c in glance if c not in sheets]
        only_e = [c for c in sheets if c not in glance]
        bad.append(f'glance table and list differ: only in the table {only_g[:8]}, only in the list {only_e[:8]}'
                   if only_g or only_e else 'glance table and list are in a different order')
    for s, tiles in sheets.items():
        if s in glance:
            want = (len(tiles), sum(e['pictures'] for es in tiles.values() for e in es))
            if glance[s] != want:
                bad.append(f'{s}: the table says {glance[s][0]} tiles and {glance[s][1]} pictures, the list {want[0]} and {want[1]}')
    i = next(k for k, l in enumerate(sec) if l.startswith('### Round 6 in numbers'))
    total = None
    for l in sec[i + 1:]:
        if l.startswith('### '):
            break
        if l.startswith('| Total |'):
            total = [int(x.strip().replace(',', '')) for x in l.strip().strip('|').split('|')[1:]]
    want = [n['sheets'], n['tiles'], n['entries'], n['pictures'], n['draw_again'], n['edit'], n['add_moment'], n['by_code']]
    if total != want:
        bad.append(f'Round 6 in numbers, Total row: {total}; the list: {want}')

    # detail files
    heads_s, heads_t, bullets = [], [], collections.Counter()
    for f in sorted(glob.glob('references/ROUND6-*.md')):
        for l in open(f, encoding='utf-8'):
            m = re.match(r'^## `([A-Z]{2}\d+)`', l)
            if m:
                heads_s.append(m.group(1))
            m = re.match(r'^### `([A-Z]{2}\d+-\d+)`', l)
            if m:
                heads_t.append(m.group(1))
            if l.startswith('- Change: ') or l.startswith('- What is made: '):
                bullets[f] += 1
    if sorted(heads_s) != sorted(sheets):
        bad.append(f'sheet headings in the detail files: {len(heads_s)}; sheets in the list: {len(sheets)}')
    all_tiles = [tl for s in sheets.values() for tl in s]
    if sorted(heads_t) != sorted(all_tiles):
        bad.append(f'tile headings in the detail files: {len(heads_t)}; tiles in the list: {len(all_tiles)}')
    if sum(bullets.values()) != len(E):
        bad.append(f'entries set out in the detail files: {sum(bullets.values())}; entries in the list: {len(E)}')
    dup = [c for c, k in collections.Counter(heads_t).items() if k > 1]
    if dup:
        bad.append(f'tile codes used twice: {dup[:8]}')

    if '--json' in sys.argv:
        print(json.dumps(n))
    else:
        print(f"sheets {n['sheets']}  tiles {n['tiles']}  entries {n['entries']}  pictures to draw {n['pictures']}  plates {n['plates']}")
        print(f"by way: draw again {n['draw_again']}, edit {n['edit']}, add moment {n['add_moment']}, by code {n['by_code']}")
        print('detail files:', ', '.join(f"{f.split('/')[-1]} {k}" for f, k in sorted(bullets.items())))
    for x in bad:
        print('DISAGREE:', x, file=sys.stderr)
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
