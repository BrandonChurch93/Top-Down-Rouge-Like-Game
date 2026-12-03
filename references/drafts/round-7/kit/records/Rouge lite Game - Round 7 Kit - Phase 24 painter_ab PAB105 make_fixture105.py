#!/usr/bin/env python3 -B
"""Builds the made-up tree in fixture/ (PAB105: the PAB103 tree with the plain-words lists added; PAB103: the PAB101 tree, the FILL tile given two equal lines, and the PAB103 files; the PAB100 tree plus the PAB101 controls; PAB98 and PAB99 parts in one, files key = TREE count). Every file opened in mode x.
All pictures are made-up bytes (a PNG signature and a label), not real stills."""
import hashlib, json, os

HERE = os.path.dirname(os.path.abspath(__file__))
FX = os.path.join(HERE, 'fixture')
PAGE = os.path.join(FX, 'page')
COLS = ['path_row', 'queue_row', 'still', 'slot', 'action', 'now_image',
        'now_sha256', 'new_src', 'new_bytes', 'new_sha256', 'new_form',
        'new_dest', 'new_name', 'stamp', 'lines', 'root_line', 'counts',
        'note', 'sources']


def put(path, data):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, 'xb') as f:
        f.write(data)


def pic(label):
    return b'\x89PNG\r\n\x1a\nMADE-UP FIXTURE PICTURE ' + label.encode() + b'\n'


def sha(b):
    return hashlib.sha256(b).hexdigest()


os.mkdir(FX)
# ---- page pictures (build 18 of the made-up page)
pics = {
    'assets6/shown/FX1_m1_t1.png': pic('FX1 m1 t1'),
    'assets6/shown/FX1_m2_t1.png': pic('FX1 m2 t1'),
    'assets6/shown/FX2_m1_t1.png': pic('FX2 m1 t1'),
    'assets6/earlier-take/FX2_m1_t0.png': pic('FX2 m1 t0'),
    'assets6/shown/FX3_m1_t1.png': pic('FX3 m1 t1'),
    'assets6/tell/KX1_W1.png': pic('KX1 W1'),
    'assets6/shown/FILL_m.png': pic('FILL'),
    'assets6/shown/CLASH.png': pic('CLASH old'),
    'assets6/shown/SAME.png': pic('SAME'),
}
for p, b in pics.items():
    put(os.path.join(PAGE, p), b)


def mom(tile, k, img):
    return {'k': k, 'name': f'{k}: made-up moment', 'time': '0.000 s',
            'timeSource': 'made up', 'code': f'{tile}_m{k}',
            'captionExtra': '', 'stamp': f'{tile} m{k}, take 1', 'image': img}


tiles = [
    {'id': 'FX1', 'name': 'Made-up tile one',
     'moments': [mom('FX1', '1', 'assets6/shown/FX1_m1_t1.png'),
                 mom('FX1', '2', 'assets6/shown/FX1_m2_t1.png')],
     'extra': [], 'faceLines': [{'kind': 'entry', 'text': 'Made-up entry line.'}]},
    {'id': 'FX2', 'name': 'Made-up tile two',
     'moments': [mom('FX2', '1', 'assets6/shown/FX2_m1_t1.png')],
     'extra': [{'image': 'assets6/earlier-take/FX2_m1_t0.png',
                'name': 'Earlier take, kept for comparison', 'code': 'FX2_m1x',
                'stamp': 'FX2 m1, take 0'},
               {'image': 'assets6/shown/FX1_m1_t1.png', 'name': 'dup a',
                'code': 'DUP', 'stamp': 'dup', 'comparisonOnly': True},
               {'image': 'assets6/shown/FX1_m2_t1.png', 'name': 'dup b',
                'code': 'DUP', 'stamp': 'dup', 'comparisonOnly': True}],
     'faceLines': [{'kind': 'fault', 'text': 'Shown with fault: made up.'}]},
    {'id': 'FX3', 'name': 'Made-up tile three, never named',
     'moments': [mom('FX3', '1', 'assets6/shown/FX3_m1_t1.png')],
     'extra': [], 'faceLines': [{'kind': 'label', 'text': 'Untouched.'}]},
    {'id': 'FILL', 'name': 'Made-up filler tile',
     'moments': [mom('FILL', str(i), 'assets6/shown/FILL_m.png')
                 for i in range(1, 66)],
     'extra': [], 'faceLines': [{'kind': 'label', 'text': 'A made-up line said twice.'},
                                {'kind': 'label', 'text': 'A made-up line said twice.'}]},
]
tell = [{'id': 'KX1', 'name': 'Made-up tell key',
         'moments': [mom('KX1', 'W1', 'assets6/tell/KX1_W1.png')],
         'extra': [], 'faceLines': [{'kind': 'change', 'text': 'Made-up.',
                                     'display': 'Made-up.'}]}]
data = {'title': 'Made-up page', 'round': 6, 'updated': 'Nov 30, 2026, 7:33 PM MT',
        'tiles': tiles, 'groundPair': None,
        'legend': [['Passed', 'Made-up meaning.'], ['Fault', 'Made-up meaning.']],
        'groups': [], 'lands': [], 'waits': [], 'links': [], 'files': len(pics) + 4,
        'tellKeys': {'group': 'Tell keys', 'tiles': tell},
        'groundMarks': {'lead': 'made up', 'stills': {'5': {'done': 0, 'left': 62},
                        '6': {'done': 22, 'left': 45}}, 'preview': '', 'page': '6'}}
data_raw = ('window.RR6_DATA=' + json.dumps(data, ensure_ascii=False) + ';\n').encode()
put(os.path.join(PAGE, 'data6.js'), data_raw)
for name in ('app.js', 'index.html', 'style.css'):
    put(os.path.join(PAGE, name), b'/* made-up page file */\n')

files = sorted(os.path.relpath(os.path.join(d, f), PAGE)
               for d, _, fs in os.walk(PAGE) for f in fs)
tree_rows = []
for p in files:
    b = open(os.path.join(PAGE, p), 'rb').read()
    tree_rows.append(f'{p}\t{len(b)}\t{sha(b)}')
put(os.path.join(FX, 'TREE-FX.tsv'),
    ('path\tbytes\tsha256\n' + '\n'.join(tree_rows) + '\n').encode())
# A tree of 4,999 files for the file-total control (made-up filler names).
big = tree_rows + [f'assets6/filler/F{i:05d}.png\t1\t{"0" * 64}'
                   for i in range(4999 - len(tree_rows))]
put(os.path.join(FX, 'TREE-FX-4999.tsv'),
    ('path\tbytes\tsha256\n' + '\n'.join(big) + '\n').encode())

# ---- new sources (under r6/, as the format wants, from base = fixture/)
new = {'r6/new/FX1_m1_t2.png': pic('FX1 m1 t2 NEW'),
       'r6/new/FX1_m2_t9.png': pic('FX1 m2 t9 BESIDE'),
       'r6/new/CLASH.png': pic('CLASH new, other bytes'),
       'r6/new/SAME.png': pic('SAME'),
       'r6/other/FX1_m1_t2.png': pic('FX1 m1 t2 OTHER BYTES')}
for p, b in new.items():
    put(os.path.join(FX, p), b)


def T(p):
    return os.path.join(PAGE, p)


def row(**kw):
    r = {c: '' for c in COLS}
    r.update(kw)
    return r


def src(p):
    b = new[p]
    return dict(new_src=p, new_bytes=str(len(b)), new_sha256=sha(b),
                new_form='made-up bytes', new_dest='assets6/shown/' + os.path.basename(p))


def now(p):
    return dict(now_image=p, now_sha256=sha(pics[p]))


good = [
    row(path_row='1', queue_row='4', still='FX1_m1', slot='FX1/1', action='show',
        **now('assets6/shown/FX1_m1_t1.png'), **src('r6/new/FX1_m1_t2.png'),
        new_name='Build-18 picture, kept for comparison', stamp='FX1 m1, take 2',
        lines='passed | the made-up body | A made-up sentence. | made/up.md:1',
        root_line='yes', counts='done', sources='made/up.md:1'),
    row(path_row='2', still='FX1_m2', slot='FX1/2', action='beside',
        **now('assets6/shown/FX1_m2_t1.png'), **src('r6/new/FX1_m2_t9.png'),
        new_name='Filed take, its test not proved', stamp='FX1 m2, take 9',
        lines='not judged | the made-up floor | No proved test has judged it. | made/up.md:2',
        root_line='no', counts='left'),
    row(path_row='3', still='FX2_m1x', slot='FX2/extra/FX2_m1x', action='lines',
        **now('assets6/earlier-take/FX2_m1_t0.png'),
        lines='fault | the made-up edge | A made-up fault as its record has it. | made/up.md:3'
              ' || not judged | the made-up rest | Nothing judged it. | made/up.md:4',
        root_line='no', counts='left'),
    row(path_row='4', still='KX1_W1', slot='KX1/W1', action='none',
        **now('assets6/tell/KX1_W1.png'), root_line='no', counts='done'),
]
for i in range(1, 64):
    good.append(row(path_row=str(4 + i), still=f'FILL_m{i}', slot=f'FILL/{i}',
                    action='none', **now('assets6/shown/FILL_m.png'),
                    root_line='no', counts='done' if i <= 20 else 'left'))
good.append(row(path_row='68', still='FILL_m64', slot='FILL/64', action='none',
                **now('assets6/shown/FILL_m.png'), root_line='no',
                counts='not counted'))
# good: done 1+1+20 = 22, left 1+1+43 = 45, total 67


def write_table(name, rows, raw_line=None):
    text = '\t'.join(COLS) + '\n' + ''.join(
        '\t'.join(r[c] for c in COLS) + '\n' for r in rows)
    if raw_line is not None:
        text += raw_line + '\n'
    put(os.path.join(FX, 'tables', name), text.encode())


def mod(i, **kw):
    rows = [dict(r) for r in good]
    rows[i].update(kw)
    return rows


write_table('GOOD.tsv', good)
write_table('C01-header-alone.tsv', [])
write_table('C02a-slot-none.tsv', mod(3, slot='KX1/W9'))
write_table('C02b-slot-two-items.tsv', mod(2, slot='FX2/extra/DUP',
            now_image='assets6/shown/FX1_m1_t1.png',
            now_sha256=sha(pics['assets6/shown/FX1_m1_t1.png'])))
write_table('C03a-now-image.tsv', mod(3, now_image='assets6/shown/FX3_m1_t1.png'))
write_table('C03b-now-sha.tsv', mod(3, now_sha256='0' * 64))
write_table('C04a-new-src-missing.tsv', mod(0, new_src='r6/new/NOPE.png'))
write_table('C04b-new-src-bytes.tsv', mod(0, new_bytes='1'))
write_table('C04c-new-src-sha.tsv', mod(0, new_sha256='f' * 64))
clash = src('r6/new/CLASH.png')
write_table('C05a-dest-in-tree.tsv', mod(1, **clash))
other = src('r6/other/FX1_m1_t2.png')
write_table('C05b-dest-two-rows.tsv', mod(1, **other))
same = src('r6/new/SAME.png')
write_table('C05c-dest-equal-bytes-OK.tsv', mod(1, **same))
two_same = [dict(r) for r in good]
two_same[1].update(src('r6/new/FX1_m1_t2.png'))
write_table('C05d-two-rows-equal-bytes-OK.tsv', two_same)
write_table('C06-file-total.tsv', good)  # run with TREE-FX-4999.tsv
write_table('C07-bin.tsv', mod(2, lines='not-judged | the made-up edge | A sentence. | made/up.md:3'))
write_table('C08-tab-in-cell.tsv', mod(3, note='a made-up\tnote'))
twice = [dict(r) for r in good]
twice[4].update(slot='FX1/1', action='show', **now('assets6/shown/FX1_m1_t1.png'),
                **src('r6/new/FX1_m1_t2.png'), new_name='again', stamp='FX1 m1, take 2')
write_table('C09-show-twice.tsv', twice)
write_table('C10-counts-66.tsv', mod(4, counts='not counted'))
write_table('C11-root-line-missing.tsv', mod(1, root_line='yes'))
write_table('C13-action-word.tsv', mod(3, action='keep'))

put(os.path.join(FX, 'ROOT-LINES-FX.tsv'),
    b'1\tpassed | the made-up check by code | A made-up line of root. | made/root.md:1\n')
put(os.path.join(FX, 'ROOT-LINES-FX-EMPTY.tsv'), b'')
put(os.path.join(FX, 'ROOT-LINES-FX-STRAY.tsv'),
    b'1\tpassed | the made-up check by code | A made-up line of root. | made/root.md:1\n'
    b'2\tpassed | a stray scope | A line for a row without root_line yes. | made/root.md:2\n')
# PAB100: two planted data files whose files key does not match TREE-FX.tsv
bad = dict(data); bad['files'] = len(pics) + 3
put(os.path.join(FX, 'bad-files', 'data6.js'),
    ('window.RR6_DATA=' + json.dumps(bad, ensure_ascii=False) + ';\n').encode())
nokey = {k: v for k, v in data.items() if k != 'files'}
put(os.path.join(FX, 'no-files', 'data6.js'),
    ('window.RR6_DATA=' + json.dumps(nokey, ensure_ascii=False) + ';\n').encode())
assert len(tree_rows) == data['files']
big_data = dict(data); big_data['files'] = 4999  # pairs with TREE-FX-4999.tsv
put(os.path.join(FX, 'big', 'data6.js'),
    ('window.RR6_DATA=' + json.dumps(big_data, ensure_ascii=False) + ';\n').encode())

# ---- PAB99 parts (from make_fixture99.py)
ICOLS = ['slot', 'code', 'new_src', 'new_bytes', 'new_sha256', 'new_dest',
         'new_name', 'stamp', 'caption']
new2 = {'r6/items/ITEM_A.png': pic('ITEM A'), 'r6/items/ITEM_B.png': pic('ITEM B'),
       'r6/items/FX1_m1_t2.png': pic('ITEM with the name of a table file, other bytes')}
for p, b in new2.items():
    put(os.path.join(FX, p), b)


def item(slot, code, p, name, stamp, caption=''):
    b = new2[p]
    return [slot, code, p, str(len(b)), hashlib.sha256(b).hexdigest(),
            'assets6/shown/' + os.path.basename(p), name, stamp, caption]


def itable(name, rows):
    put(os.path.join(FX, 'items', name), ('\t'.join(ICOLS) + '\n' + ''.join(
        '\t'.join(r) + '\n' for r in rows)).encode())


good = [item('FX3/1', 'FX3_m1', 'r6/items/ITEM_A.png', 'Root item A', 'FX3 m1, item A',
             'A made-up caption.'),
        item('FX3/1', 'FX3_m1', 'r6/items/ITEM_B.png', 'Root item B', 'FX3 m1, item B'),
        item('FX1/1', 'FX1_m1', 'r6/items/ITEM_B.png', 'Root item B again', 'FX1 m1, item B')]
itable('ITEMS-GOOD.tsv', good)
bad = [list(r) for r in good]
bad[1][4] = 'e' * 64
itable('ITEMS-BAD-sha.tsv', bad)
itable('ITEMS-BAD-dest.tsv', good + [item('FX1/2', 'FX1_m2', 'r6/items/FX1_m1_t2.png',
                                         'Clashing name', 'FX1 m2, clash')])
itable('ITEMS-BAD-slot.tsv', [item('FX9/1', 'FX9_m1', 'r6/items/ITEM_A.png', 'No tile', 'x')])

# A good table with no line gained anywhere (legend must stay as it is).
src_lines = open(os.path.join(FX, 'tables', 'GOOD.tsv'), encoding='utf-8').read().split('\n')
out = [src_lines[0]]
for ln in src_lines[1:]:
    if not ln:
        continue
    c = dict(zip(COLS, ln.split('\t')))
    c['lines'] = ''
    c['root_line'] = 'no'
    if c['action'] == 'lines':
        c['stamp'] = 'FX2 m1, take 0, restamped'
    out.append('\t'.join(c[k] for k in COLS))
put(os.path.join(FX, 'tables', 'C17-no-lines.tsv'), ('\n'.join(out) + '\n').encode())
print('fixture written')

# ---- PAB101 parts
def load(name):
    ls = open(os.path.join(FX, 'tables', name), encoding='utf-8').read().split('\n')
    return [dict(zip(COLS, ln.split('\t'))) for ln in ls[1:] if ln]


G = load('GOOD.tsv')


def m101(changes, extra_rows=()):
    rows = [dict(r) for r in G]
    for i, kw in changes:
        rows[i].update(kw)
    return rows + list(extra_rows)


def pl(name, text):
    put(os.path.join(FX, name), text.encode())


pl('PICK-LINES-FX.tsv', '1\tThe made-up first moment is named by a made-up pick.\n')
pl('PICK-LINES-FX-TWO.tsv', '1\tThe made-up first moment is named by a made-up pick.\n'
   '2\tThe made-up second moment is named by another made-up pick.\n')
pl('PICK-LINES-FX-EMPTY.tsv', '')
pl('PICK-LINES-FX-LINESROW.tsv', '1\tA made-up pick.\n3\tA pick on a lines row.\n')
pl('PICK-LINES-FX-TWICE.tsv', '1\tA made-up pick.\n1\tThe same row again.\n')
pl('PICK-LINES-FX-NOTINTABLE.tsv', '1\tA made-up pick.\n99\tA row the table does not have.\n')
pl('PICK-LINES-FX-EMPTYWORDS.tsv', '1\t \n')
pl('ROOT-LINES-FX-2.tsv',
   '1\tpassed | the made-up check by code | A made-up line of root. | made/root.md:1\n'
   '2\tnot judged | the made-up take as a whole | No proved test has judged it. | made/root.md:2\n')

empty = row(path_row='69', still='GONE_m1', slot='', action='none', root_line='no',
            counts='not counted', note='a made-up still build 18 does not show')
write_table('C19a-empty-slot-OK.tsv', m101([], [empty]))
write_table('C19b-empty-slot-lines.tsv', m101([], [dict(empty, action='lines')]))
write_table('C19c-empty-slot-now-image.tsv',
            m101([], [dict(empty, now_image='assets6/shown/FX3_m1_t1.png')]))
write_table('C19d-empty-slot-line.tsv',
            m101([], [dict(empty, lines='not judged | the made-up gone still | Nothing judged it. | made/up.md:9')]))
three = ('passed | the made-up kept edge | A made-up pass. | made/up.md:5 || '
         'fault | the made-up hand | A made-up fault as its record has it. | made/up.md:6 || '
         'not judged | the made-up take as a whole | No proved test has judged it. | made/up.md:7')
write_table('C20a-beside-three-bins-OK.tsv', m101([(1, dict(lines=three))]))
write_table('C20b-beside-nj-from-root-OK.tsv', m101([(1, dict(
    lines='passed | the made-up kept edge | A made-up pass. | made/up.md:5', root_line='yes'))]))
write_table('C20c-beside-all-passed.tsv', m101([(1, dict(
    lines='passed | the made-up kept edge | A made-up pass. | made/up.md:5 || '
          'passed | the made-up floor | Another made-up pass. | made/up.md:8'))]))
write_table('C21a-two-shows-one-tile-OK.tsv', m101([(1, dict(
    action='show', new_name='Build-18 picture of moment two, kept for comparison',
    stamp='FX1 m2, take 9',
    lines='not judged | the made-up floor | No proved test has judged it. | made/up.md:2'))]))
write_table('C22-show-and-none-one-slot-OK.tsv', m101([(4, dict(
    still='FX1_m1', slot='FX1/1', now_image='assets6/shown/FX1_m1_t1.png',
    now_sha256=sha(pics['assets6/shown/FX1_m1_t1.png'])))]))
no_bins = []
for i, r in enumerate(G):
    r = dict(r, lines='', root_line='no')
    if r['action'] == 'beside':
        r.update(action='none', new_src='', new_bytes='', new_sha256='', new_form='',
                 new_dest='', new_name='', stamp='')
    if r['action'] == 'lines':
        r['stamp'] = 'FX2 m1, take 0, restamped'
    no_bins.append(r)
write_table('C17b-no-bin-lines-OK.tsv', no_bins)
print('fixture PAB101 parts written')

# ---- PAB103 parts
pl('REPLACE-GOOD.tsv', 'FX1\tMade-up entry line.\tA made-up entry line, made true again.\n')
pl('REPLACE-NO-SHOW-ROW.tsv', 'FX2\tShown with fault: made up.\tA made-up new text.\n')
pl('REPLACE-OLD-MISSING.tsv', 'FX1\tNo such made-up line.\tA made-up new text.\n')
pl('REPLACE-OLD-TWICE-ON-TILE.tsv', 'FILL\tA made-up line said twice.\tA made-up new text.\n')
pl('REPLACE-NEW-EQUALS-OLD.tsv', 'FX1\tMade-up entry line.\tMade-up entry line.\n')
pl('REPLACE-NEW-EMPTY.tsv', 'FX1\tMade-up entry line.\t\n')
pl('REPLACE-SAME-TWICE.tsv', 'FX1\tMade-up entry line.\tA made-up new text.\n'
   'FX1\tMade-up entry line.\tA made-up new text.\n')
pl('REPLACE-TWO-CELLS.tsv', 'FX1\tMade-up entry line.\n')
pl('REPLACE-NO-TILE.tsv', 'FX9\tMade-up entry line.\tA made-up new text.\n')
pl('REPLACE-DISPLAY.tsv', 'KX1\tMade-up.\tA made-up new text.\n')
pl('PICK-LINES-FX-FILL.tsv', '1\tA made-up pick.\n6\tA made-up pick on the filler tile.\n')
pl('PICK-LINES-FX-KX1.tsv', '1\tA made-up pick.\n4\tA made-up pick on the tell key.\n')
write_table('C25-fill-show.tsv', m101([(5, dict(
    action='show', **src('r6/new/FX1_m2_t9.png'), new_name='Build-18 filler picture',
    stamp='FILL m2, take 2'))]))
write_table('C25-kx1-show.tsv', m101([(3, dict(
    action='show', **src('r6/new/SAME.png'), new_name='Build-18 tell picture',
    stamp='KX1 mW1, take 2'))]))
print('fixture PAB103 parts written')

# ---- PAB105 parts: made-up plain-words lists (one entry or phrase a line)
for name, body in [
    ('PW-NONE.tsv', 'deliverable\npipeline\nleverage\nsynergy\n'),
    ('PW-NEW-NAME.tsv', 'kept for comparison\n'),
    ('PW-STAMP.tsv', 'take 9\n'),
    ('PW-SCOPE.tsv', 'body\n'),
    ('PW-WORDS.tsv', 'sentence\n'),
    ('PW-ROOT-SCOPE.tsv', 'check by code\n'),
    ('PW-ROOT-WORDS.tsv', 'line of root\n'),
    ('PW-PICK.tsv', 'first moment\n'),
    ('PW-REPLACE.tsv', 'made true\n'),
    ('PW-ITEM-CODE.tsv', 'FX3_m1\n'),
    ('PW-ITEM-DEST.tsv', 'item_a.png\n'),
    ('PW-ITEM-NAME.tsv', 'B again\n'),
    ('PW-ITEM-STAMP.tsv', 'm1, item A\n'),
    ('PW-ITEM-CAPTION.tsv', 'caption\n'),
    ('PW-UPDATED.tsv', 'AM MT\n'),
    ('PW-CASE.tsv', 'SENTENCE\n'),
    ('PW-THREE.tsv', 'kept for comparison\nfirst moment\ntake 9\n'),
    ('PW-PART.tsv', 'sent\nake\nsynergy\n'),
    ('PW-BAD-EMPTY.tsv', 'pipeline\n\nsynergy\n'),
    ('PW-BAD-TAB.tsv', 'pipeline\nsyn\tergy\n'),
    ('PW-BAD-TWICE.tsv', 'Pipeline\nsynergy\npipeline\n')]:
    pl(name, body)
print('fixture PAB105 parts written')
