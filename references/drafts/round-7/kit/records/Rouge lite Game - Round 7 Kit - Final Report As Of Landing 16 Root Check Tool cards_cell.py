#!/usr/bin/env python3
"""cards_cell.py - root, Dec 1 2026 (PAB-REDRAW-36, PCD-REDRAW-38).
The one way the report's column "cards read blind (pass 15)" is made from painter_cd's table
r6/kit/out/pcd38/PCD38-CARDS-BY-ENTRY.tsv. painter_ab's generator and root's check both call
cards_by_entry(read_table(path)). Reads only. Run it with a path to see the counts; run it with no path for its self-test."""
import csv, sys
COLS = ['round', 'entry', 'take', 'piece', 'card', 'binding', 'strict', 'size_or_exclusions', 'q1', 'q2', 'export', 'lay']
def read_table(path):
    raw = open(path, 'rb').read()
    assert b'\r' not in raw, 'carriage return in the table: line ends must be LF only'
    assert b'"' not in raw, 'a quote mark in the table'
    rows = [l.split('\t') for l in raw.decode('utf-8').split('\n') if l != '']
    head = rows[0]
    assert head == COLS, 'header is %r, wanted %r' % (head, COLS)
    out = []
    for n, r in enumerate(rows[1:], 2):
        assert len(r) == len(COLS), 'line %d has %d cells, wanted %d' % (n, len(r), len(COLS))
        d = {k: r[i].strip() for i, k in enumerate(COLS)}
        for k in ('round', 'entry', 'take', 'piece', 'card', 'binding', 'size_or_exclusions'):
            assert d[k], 'line %d: empty %s' % (n, k)
        if not d['strict']:
            d['strict'] = d['binding']
        out.append(d)
    cards = [d['card'] for d in out]
    assert len(cards) == len(set(cards)), 'a card stands on two lines: %r' % sorted({c for c in cards if cards.count(c) > 1})[:8]
    return out
def one_card(d):
    s = '%s %s, take %s' % (d['card'], d['piece'], d['take'])
    if d['lay']:
        s += ', ' + d['lay']
    s += ', %s: %s' % (d['size_or_exclusions'], d['binding'])
    if d['strict'] != d['binding']:
        s += ' (strict: %s)' % d['strict']
    return s
def cards_by_entry(table):
    cells = {}
    for d in table:                      # the table's own order is kept
        cells.setdefault(d['entry'], []).append(one_card(d))
    return {e: '; '.join(v) for e, v in cells.items()}
def _selftest():
    import tempfile, os
    good = '\t'.join(COLS) + '\n' + \
        'JR19\t3.5\tR3.5_t2\tplate.boss_name\tJR19-016\tclear\tnot judged\t1809 x 159 px (art on the card)\tdoes not show\t\tJR19-RESULT-states.tsv\t\n' + \
        'JR14\t2.8\tR2.8c_t6\theader.bar\tJR14-002\tshows\t\t2048 x 192 px (art on the card)\t\t\tJR14-RESULT-states.tsv\tway 3\n' + \
        'JR14\t2.8\tR2.8c_t6\theader.bar\tJR14-014\tshows\tshows\t1179 x 216 px (art on the card)\t\t\tJR14-RESULT-states.tsv\tplain\n'
    p = os.path.join(tempfile.mkdtemp(dir='/dev/shm'), 't.tsv')
    open(p, 'w', encoding='utf-8').write(good)
    c = cards_by_entry(read_table(p))
    assert c['3.5'] == 'JR19-016 plate.boss_name, take R3.5_t2, 1809 x 159 px (art on the card): clear (strict: not judged)', c['3.5']
    assert c['2.8'] == 'JR14-002 header.bar, take R2.8c_t6, way 3, 2048 x 192 px (art on the card): shows; JR14-014 header.bar, take R2.8c_t6, plain, 1179 x 216 px (art on the card): shows', c['2.8']
    caught = 0
    for bad in (good.replace('\n', '\r\n'), good + good.split('\n')[1] + '\n', good.replace('JR19-016\t', '\t'), good.replace('round\t', 'Round\t'), good.replace('\tway 3\n', '\n')):
        open(p, 'w', encoding='utf-8', newline='').write(bad)
        try:
            read_table(p)
        except AssertionError:
            caught += 1
    assert caught == 5, caught
    print('self-test: 2 cells as expected; 5 of 5 made-up faults caught (CRLF, a card twice, an empty card, a wrong header, a short line)')
if __name__ == '__main__':
    if len(sys.argv) > 1:
        t = read_table(sys.argv[1]); c = cards_by_entry(t)
        print('cards %d, entries %d, longest cell %d characters' % (len(t), len(c), max(len(v) for v in c.values())))
    else:
        _selftest()
