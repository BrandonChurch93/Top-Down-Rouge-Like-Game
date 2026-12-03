#!/usr/bin/env python3 -B
"""Adds the PAB99 parts to fixture/ (made by make_fixture.py). Mode x for every
file; stops if any exists. Made-up bytes only."""
import hashlib, os

HERE = os.path.dirname(os.path.abspath(__file__))
FX = os.path.join(HERE, 'fixture')
COLS = ['path_row', 'queue_row', 'still', 'slot', 'action', 'now_image',
        'now_sha256', 'new_src', 'new_bytes', 'new_sha256', 'new_form',
        'new_dest', 'new_name', 'stamp', 'lines', 'root_line', 'counts',
        'note', 'sources']
ICOLS = ['slot', 'code', 'new_src', 'new_bytes', 'new_sha256', 'new_dest',
         'new_name', 'stamp', 'caption']


def put(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'xb') as f:
        f.write(data)


def pic(label):
    return b'\x89PNG\r\n\x1a\nMADE-UP FIXTURE PICTURE ' + label.encode() + b'\n'


new = {'r6/items/ITEM_A.png': pic('ITEM A'), 'r6/items/ITEM_B.png': pic('ITEM B'),
       'r6/items/FX1_m1_t2.png': pic('ITEM with the name of a table file, other bytes')}
for p, b in new.items():
    put(os.path.join(FX, p), b)


def item(slot, code, p, name, stamp, caption=''):
    b = new[p]
    return [slot, code, p, str(len(b)), hashlib.sha256(b).hexdigest(),
            'assets6/shown/' + os.path.basename(p), name, stamp, caption]


def table(name, rows):
    put(os.path.join(FX, 'items', name), ('\t'.join(ICOLS) + '\n' + ''.join(
        '\t'.join(r) + '\n' for r in rows)).encode())


good = [item('FX3/1', 'FX3_m1', 'r6/items/ITEM_A.png', 'Root item A', 'FX3 m1, item A',
             'A made-up caption.'),
        item('FX3/1', 'FX3_m1', 'r6/items/ITEM_B.png', 'Root item B', 'FX3 m1, item B'),
        item('FX1/1', 'FX1_m1', 'r6/items/ITEM_B.png', 'Root item B again', 'FX1 m1, item B')]
table('ITEMS-GOOD.tsv', good)
bad = [list(r) for r in good]
bad[1][4] = 'e' * 64
table('ITEMS-BAD-sha.tsv', bad)
table('ITEMS-BAD-dest.tsv', good + [item('FX1/2', 'FX1_m2', 'r6/items/FX1_m1_t2.png',
                                         'Clashing name', 'FX1 m2, clash')])
table('ITEMS-BAD-slot.tsv', [item('FX9/1', 'FX9_m1', 'r6/items/ITEM_A.png', 'No tile', 'x')])

# A good table with no line gained anywhere (legend must stay as it is).
src = open(os.path.join(FX, 'tables', 'GOOD.tsv'), encoding='utf-8').read().split('\n')
out = [src[0]]
for ln in src[1:]:
    if not ln:
        continue
    c = dict(zip(COLS, ln.split('\t')))
    c['lines'] = ''
    c['root_line'] = 'no'
    if c['action'] == 'lines':
        c['stamp'] = 'FX2 m1, take 0, restamped'
    out.append('\t'.join(c[k] for k in COLS))
put(os.path.join(FX, 'tables', 'C17-no-lines.tsv'), ('\n'.join(out) + '\n').encode())
print('fixture PAB99 parts written')
