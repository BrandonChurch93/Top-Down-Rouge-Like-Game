#!/usr/bin/env python3
"""Builds rows.md, and rulings/LR<n>.md for a row over 12,000 characters (P2C-132), from the row sources in src/.

One block per row: @@ LR<n>, then @P (Point), @R (Ruling), @W (Why); a long row also has @S (the summary that stands
in the table's Ruling cell) and @SW (what stands in the table's Why cell).
The row: the lines of a cell joined with one space. The file: the same lines, each a paragraph of its own, so the file
joined again is the row, word for word. Standard library only.

Usage: python3 build_rows.py     (writes rows.md and rulings/; exit 1 on a bad cell)
"""
import glob, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
LIMIT = 12000            # P2C-132 (a): a row whose line is over this is written whole as a file
SUMMARY_MAX = 1500       # P2C-132 (b): the summary in the table's Ruling cell, pointer included
OPEN_G = ("STATED by Project Planner in the G2 rulings, Nov 30, 2026, {t} MT "
          "(`research/round7/lead/g2/RULINGS-G2.md`, G2R-{n}),")
NOCOMP = "Vampire Survivors and Survivor.io: UNKNOWN, not looked for."
END = "PROPOSAL of Project Planner."
PARTS = ('P', 'R', 'W', 'S', 'SW')

def pointer(name):
    return 'Whole in game-plan/rulings/%s.md.' % name

def sentence(name):
    return ('This is row %s of `game-plan/LEAD-RULINGS.md` written on its own lines; '
            'nothing in it is reworded.' % name)

def expand(t):
    t = re.sub(r'\{G:(\d+):(\d+:\d+ [AP]M)\}', lambda m: OPEN_G.format(n=m.group(1), t=m.group(2)), t)
    return t.replace('{NOCOMP}', NOCOMP).replace('{END}', END)

def paras(lines):
    """The lines of a cell, each expanded and with its spaces made single; empty lines dropped."""
    return [re.sub(r'\s+', ' ', expand(l)).strip() for l in lines if l.strip()]

def read_sources():
    rows = {}
    for path in sorted(glob.glob(os.path.join(HERE, 'src', '*.txt'))):
        cur, part = None, None
        for line in open(path, encoding='utf-8').read().split('\n'):
            if line.startswith('@@ '):
                cur = line[3:].strip()
                assert cur not in rows, cur
                rows[cur] = {k: [] for k in PARTS}
                part = None
            elif line.strip() in tuple('@' + k for k in PARTS):
                part = line.strip()[1:]
            elif cur and part:
                rows[cur][part].append(line)
    return rows

def line_of(cells):
    return '| ' + ' | '.join(cells) + ' |'

def file_text(name, point, r_paras, w_paras):
    out = ['# %s. %s' % (name, point), '', sentence(name), '', '## Ruling', '']
    for p in r_paras:
        out += [p, '']
    out += ['## Why', '']
    for p in w_paras:
        out += [p, '']
    return '\n'.join(out)

def build():
    """Returns, in LR order, a list of dicts: name, whole (the four cells of the row as built), line (what stands in
    rows.md), file (the text of rulings/LR<n>.md, or None), bad (a list of faults)."""
    src = read_sources()
    built = []
    for name in sorted(src, key=lambda s: int(s[2:])):
        cells = {k: paras(src[name][k]) for k in PARTS}
        whole = [name] + [' '.join(cells[k]) for k in ('P', 'R', 'W')]
        bad = []
        for c in whole:
            if '|' in c or not c or re.search(r'\{(G:|END|NOCOMP)', c):
                bad.append('bad cell: %s' % c[:80])
        item = {'name': name, 'whole': whole, 'file': None, 'bad': bad}
        if len(line_of(whole)) > LIMIT:
            if not cells['S'] or not cells['SW']:
                bad.append('over %d characters and no @S or @SW block' % LIMIT)
            summary = ' '.join(cells['S'] + [pointer(name)])
            why = ' '.join(cells['SW'] + [pointer(name)])
            if len(summary) > SUMMARY_MAX:
                bad.append('the summary is %d characters, over %d' % (len(summary), SUMMARY_MAX))
            if '|' in summary or '|' in why:
                bad.append('a bar in the summary row')
            item['file'] = file_text(name, whole[1], cells['R'], cells['W'])
            item['line'] = line_of([name, whole[1], summary, why])
        else:
            if cells['S'] or cells['SW']:
                bad.append('an @S or @SW block on a row that is not over %d characters' % LIMIT)
            item['line'] = line_of(whole)
        built.append(item)
    return built

def main():
    built = build()
    bad = 0
    rdir = os.path.join(HERE, 'rulings')
    os.makedirs(rdir, exist_ok=True)
    keep = set()
    for it in built:
        for b in it['bad']:
            print('BAD in', it['name'], ':', b)
            bad += 1
        if it['file'] is not None:
            fn = it['name'] + '.md'
            keep.add(fn)
            open(os.path.join(rdir, fn), 'w', encoding='utf-8').write(it['file'])
    for fn in os.listdir(rdir):
        if fn not in keep:
            os.remove(os.path.join(rdir, fn))
    open(os.path.join(HERE, 'rows.md'), 'w', encoding='utf-8').write('\n'.join(it['line'] for it in built) + '\n')
    print('%d rows written; %d as files in rulings/ (%s); %d bad' % (
        len(built), len(keep), ', '.join(sorted(keep)) or 'none', bad))
    for it in built:
        print('  %s: the row as built %d characters; in rows.md %d' % (it['name'], len(line_of(it['whole'])), len(it['line'])))
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main())
