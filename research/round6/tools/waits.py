#!/usr/bin/env python3
"""Which Round 5 pictures only show a body that Round 6 draws again (ruling LR104).

  python3 research/round6/tools/waits.py            prints the three tables
  python3 research/round6/tools/waits.py --json     prints them as JSON

Run it from the repo's root. It reads three files:

  references/ROUND6-ENTRIES.json        the Round 6 list. A body goes back when an entry of the body
                                        groups (the mount and the stags, Gloaming Glade, the Terrace,
                                        the lords, the lords' back views, bosses and giants, stronger
                                        forms, tougher regulars, veteran elites) draws it again or
                                        edits it.
  references/SHEETS-PLAN.md             section 10. Each attack strip has a table row that names the
                                        body it shows: `| AT74-3 | Cinder Dung-Roller, stronger (EN68-3) |`.
                                        A lord's row names all three phases (`phase as the card`).
  references/drafts/round-5/README.md   the reference chat's record of Round 5: what was passed in to
                                        each picture (`Passed in: AT30-2_m1: ... r5/gen/EN44-1_t1.png`)
                                        and which picture a tile was cut from (`LB5-3 by code: EN62-2`).

A Round 5 tile is listed when one of those bodies is named for it and no Round 6 entry follows it.

Table 1, shows the body: a README line that starts with the tile or names it in its words; or, where
the README has no such line for the tile, the plan's row when it names one body or a change of phase.
Table 2, may show the body: a lord's strip whose plan row names all three phases, where the README
has no line for the tile. Which phase was drawn has to be seen in the picture.
Table 3, named for the sheet only: a README line under a sheet that is not an attack sheet, naming
the body and no tile. What it was used for has to be read from the line.

What the script cannot see: a picture that shows a body whose cut-out was passed in on a board with
another name (the scene boards of SC7 and SC8), or was not passed in at all.

The Round 5 README is read with `git show` where the clone has not checked it out.
"""
import json
import os
import re
import subprocess
import sys
from collections import defaultdict

README = 'references/drafts/round-5/README.md'
PLAN = 'references/SHEETS-PLAN.md'
ENTRIES = 'references/ROUND6-ENTRIES.json'
BODY_GROUPS = {'mount', 'glade', 'terrace', 'lords', 'lord backs', 'bosses and giants',
               'stronger forms', 'tougher regulars', 'veteran elites'}
BODY = re.compile(r'\b((?:EN|MO|LB)\d+)-(\d+)(?:\.\.(\d+))?')
SHEET = re.compile(r'^- \*\*([A-Z]{2}\d+)\*\*: (\d+)/(\d+) tiles')
ROW = re.compile(r'^\| `(AT\d+-\d+)` \| ([^|]*) \|')


def key(code):
    m = re.match(r'([A-Z]+)(\d+)(?:-(\d+))?', code)
    return (m.group(1), int(m.group(2)), int(m.group(3) or 0))


def bodies_in(text):
    """Body tile codes in a piece of text; `EN76-1..3` counts as EN76-1, EN76-2 and EN76-3."""
    out = []
    for m in BODY.finditer(text):
        a, b = int(m.group(2)), int(m.group(3) or m.group(2))
        out += [f'{m.group(1)}-{k}' for k in range(a, b + 1)]
    return out


def old_tile(follows):
    m = re.match(r'\s*`?([A-Z]{2}\d+-\d+)', follows)
    return m.group(1) if m else None


def from_plan(path):
    """tile -> (bodies, True when the row names several phases without saying which)."""
    rows = {}
    text = open(path, encoding='utf-8').read()
    start = text.index('\n## 10. ')
    end = text.find('\n## 11. ', start)
    for line in text[start:end if end > 0 else len(text)].split('\n'):
        m = ROW.match(line)
        if m:
            found = set(bodies_in(m.group(2)))
            rows[m.group(1)] = (found, 'phase as the card' in m.group(2) and len(found) > 1)
    return rows


def read_lines(path):
    """The file's lines from disk, or from git where the clone has not checked the file out."""
    if os.path.exists(path):
        return open(path, encoding='utf-8').read().split('\n')
    out = subprocess.run(['git', 'show', 'HEAD:' + path], capture_output=True)
    if out.returncode != 0:
        raise SystemExit(f'{path} is neither on disk nor in git at HEAD')
    return out.stdout.decode('utf-8').split('\n')


def from_readme(path, uses, loose):
    sheet, tiles = None, 0
    for line in read_lines(path):
        m = SHEET.match(line)
        if m:
            sheet, tiles = m.group(1), int(m.group(3))
            continue
        if sheet is None or not line.startswith('  - '):
            continue
        body = line[4:].strip()
        m = re.match(r'([A-Z]{2}\d+-\d+) by code: ((?:(?:EN|MO|LB)\d+-\d+(?:, | and )?)+)$', body)
        if m:
            for b in bodies_in(m.group(2)):
                uses[m.group(1)].add(b)
            continue
        if not body.startswith('Passed in:'):
            continue
        rest = body[len('Passed in:'):].strip()
        m = re.match(r'([A-Z]{2}\d+-\d+)(?:_m\d+)?(?:,? take \d+)?: (.*)$', rest)
        if m and m.group(1).startswith(sheet + '-'):
            for b in bodies_in(m.group(2)):
                if b != m.group(1):
                    uses[m.group(1)].add(b)
            continue
        own = {f'{sheet}-{k}' for k in range(1, tiles + 1)}
        tokens = rest.split()
        in_paths = set()
        for tok in tokens:
            if '/' in tok or re.search(r'_t\d|\.(png|webp|jpg)', tok):
                in_paths.update(bodies_in(tok))
        named = [c for c in re.findall(r'\b([A-Z]{2}\d+-\d+)\b', rest) if c in own and c not in in_paths]
        sources = [b for b in bodies_in(rest) if b not in own or b in in_paths]
        for b in sources:
            if named:
                for t in named:
                    if t != b:
                        uses[t].add(b)
            else:
                loose[sheet].add(b)


def main():
    entries = json.load(open(ENTRIES, encoding='utf-8'))
    going, listed = {}, set()
    for e in entries:
        t = old_tile(e['follows'])
        if not t:
            continue
        listed.add(t)
        if e['group'] in BODY_GROUPS and e['action'] in ('draw again', 'edit'):
            going[t] = e['new']
    uses, loose = defaultdict(set), defaultdict(set)
    from_readme(README, uses, loose)
    rows = from_plan(PLAN)
    shows, may = defaultdict(set), defaultdict(set)
    for tile in set(uses) | set(rows):
        if tile in listed:
            continue
        if tile in uses:
            for b in uses[tile]:
                if b in going:
                    shows[b].add(tile)
        else:
            found, several = rows[tile]
            for b in found:
                if b in going:
                    (may if several else shows)[b].add(tile)
    sheetwise = defaultdict(set)
    for sheet, bodies in loose.items():
        if sheet.startswith('AT'):
            continue
        for b in bodies:
            if b in going and not b.startswith(sheet + '-'):
                sheetwise[b].add(sheet)

    def table(d):
        return {b: sorted(v, key=key) for b, v in sorted(d.items(), key=lambda kv: key(kv[0]))}

    if '--json' in sys.argv:
        print(json.dumps({'shows': table(shows), 'may_show': table(may), 'sheet_only': table(sheetwise)}, indent=1))
        return
    print(f'bodies that go back: {len(going)}')
    for title, d, last in (('shows the body', shows, 'Round 5 tiles that wait for the pick'),
                           ('may show the body', may, 'Round 5 strips that may show it'),
                           ('named for the sheet only', sheetwise, 'Round 5 sheets whose record names it without a tile')):
        things = set().union(*d.values()) if d else set()
        print()
        print(f'{title}: {len(d)} bodies, {len(things)} {"sheets" if d is sheetwise else "tiles"}')
        print()
        print(f'| Body that goes back | Its Round 6 tile | {last} |')
        print('|---|---|---|')
        for b in sorted(d, key=key):
            print(f"| `{b}` | `{going[b]}` | {', '.join('`%s`' % t for t in sorted(d[b], key=key))} |")


if __name__ == '__main__':
    main()
