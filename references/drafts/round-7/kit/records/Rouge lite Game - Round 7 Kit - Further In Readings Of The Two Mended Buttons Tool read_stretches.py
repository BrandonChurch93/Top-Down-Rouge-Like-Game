import csv
import hashlib
import json
import sys
from collections import Counter
from itertools import groupby
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont


LAND = Path('r6/kit/out/pab53/land_r15')
SCRATCH = Path('/dev/shm/pcd42-tie/pcd33')
PUBLISHED = Path('r6/kit/out/pcd33')
NAMES = ('button.iron.normal.png', 'button.small.gold.normal.png')
HASHES = (
    'b233528e28d3d8fcab14ba7bdf4a2e23fe2f403ce92be0bf1c4bf48e56d2c708',
    'd4fec92dd4714945e9408370e619a146716167002bced0cbaefe657c8e927d2f',
)


def load():
    record = {r['name']: r for r in json.loads((LAND / 'mend1.json').read_text())}
    facts = {r['repo_name']: r for r in json.loads((LAND / 'facts.json').read_text())['pieces']}
    pictures, rows = {}, []
    for i, (name, digest) in enumerate(zip(NAMES, HASHES)):
        path = LAND / 'redraw' / name
        base = path.read_bytes()
        assert hashlib.sha256(base).hexdigest() == digest == facts[name]['after']['sha256']
        assert hashlib.md5(base).hexdigest() == facts[name]['after']['md5']
        assert len(base) == facts[name]['after']['bytes']
        with Image.open(path) as img:
            assert img.mode == 'RGBA'
            rgba = img.copy()
        w, h = rgba.size
        assert f'{w}x{h}' == facts[name]['px']
        pictures[name] = rgba
        r, g, b, a = np.asarray(rgba).astype(np.int16).transpose(2, 0, 1)
        key = (a > 0) & ((b-g >= 10) | ((b-g >= -5) & (r-g >= 60)))
        loose = (a > 0) & (r-g >= 40) & (b-g >= 20)
        assert not (loose & ~key).any()
        yy, xx = np.indices(a.shape)
        dist = np.minimum.reduce([yy, h-1-yy, xx, w-1-xx])
        masks = (
            {'bottom row (y = 155)': yy == 155, 'left column (x = 0)': xx == 0,
             'right column (x = 1499)': xx == 1499} if i == 0 else
            {'top row (y = 0)': yy == 0, 'bottom row (y = 191)': yy == 191,
             'right column (x = 1277)': xx == 1277}
        )
        masks.update({
            '1 px in from the nearest edge': dist == 1,
            '2 to 3 px in from the nearest edge': (dist >= 2) & (dist <= 3),
            '4 to 9 px in from the nearest edge': (dist >= 4) & (dist <= 9),
            '10 px or more in from the nearest edge': dist >= 10,
        })
        for f in record[name]['finds']:
            hits = masks[f['where']] & (key if f['test'] == 'rule K' else loose)
            assert (int(hits.sum()), int((hits & (a == 255)).sum())) == (f['count'], f['opaque']), (name, f)
        assert not (key & (yy == 0 if i == 0 else xx == 0)).any()
        excluded = ((yy == 3) | (xx == 0)) if i == 0 else (yy == 191)
        print(name, 'K', key.sum(), 'prior-line K', (key & excluded).sum(), 'new K', (key & ~excluded).sum())
        grouped = {}
        for y, x in zip(*np.nonzero(key & ~excluded)):
            d = int(dist[y, x])
            sides = (y, h-1-y, x, w-1-x)
            side = sides.index(d)
            axis, fixed, vary = ('row', y, x) if side < 2 else ('column', x, y)
            grouped.setdefault((side, int(fixed)), []).append(int(vary))
        for (side, fixed), coords in sorted(grouped.items()):
            axis = 'row' if side < 2 else 'column'
            runs = []
            for v in sorted(coords):
                if not runs or v != runs[-1][-1]+1:
                    runs.append([])
                runs[-1].append(v)
            for run in runs:
                xy = [(v, fixed) if axis == 'row' else (fixed, v) for v in run]
                vals = [rgba.getpixel(p) for p in xy]
                rows.append(dict(id=f'{len(rows)+1:03}', file=name, axis=axis, fixed=fixed,
                                 start=run[0], end=run[-1], count=len(run),
                                 opaque=sum(p[3] == 255 for p in vals), side=side, xy=xy, rgba=vals,
                                 edge_distance=int(dist[xy[0][1], xy[0][0]])))
    assert all(sum(r['count'] for r in rows if r['file'] == n) > 0 for n in NAMES)
    return pictures, rows


def board(pictures, rows):
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', 13)
    columns, cell_w, cell_h, per = 2, 420, 114, 20
    for k in range(0, len(rows), per):
        subset = rows[k:k+per]
        panel = Image.new('RGB', (columns*cell_w, 37 + ((len(subset)+columns-1)//columns)*cell_h), (27, 29, 32))
        label = ImageDraw.Draw(panel)
        label.text((8, 7), 'DUSK KNIGHT | PCD33 | 8x nearest | RGB 128 mid-grey | left clean, right locator', font=font, fill='white')
        for j, row in enumerate(subset):
            ox, oy = (j % columns)*cell_w+5, (j // columns)*cell_h+35
            a, b = row['xy'][0], row['xy'][-1]
            cx, cy = (a[0]+b[0])//2, (a[1]+b[1])//2
            src = pictures[row['file']]
            hw = max(12, (b[0]-a[0]+1)//2+2)
            hh = max(5, (b[1]-a[1]+1)//2+2)
            assert hw == 12 and hh == 5, row
            bx, by = cx-hw, cy-hh
            crop = src.crop((bx, by, cx+hw+1, cy+hh+1))
            grey = Image.new('RGBA', crop.size, (128,128,128,255))
            clean = Image.alpha_composite(grey, crop).convert('RGB').resize((200,88), Image.Resampling.NEAREST)
            locator = clean.copy()
            draw = ImageDraw.Draw(locator)
            tx, ty = (a[0]-bx)*8, (a[1]-by)*8
            ex, ey = (b[0]-bx)*8+7, (b[1]-by)*8+7
            draw.rectangle((tx-2,ty-2,ex+2,ey+2), outline=(57,255,246), width=1)
            panel.paste(clean, (ox,oy+20))
            panel.paste(locator, (ox+204,oy+20))
            kind = 'IRON' if row['file'] == NAMES[0] else 'GOLD'
            desc = f"{row['id']} {kind} {row['axis']} {row['fixed']} : {row['start']}-{row['end']}"
            label.text((ox, oy), desc, font=font, fill='white')
        panel.save(SCRATCH / f'PCD33-8x-{k//per+1:02}.png', optimize=True)


if __name__ == '__main__':
    pictures, rows = load()
    if sys.argv[1:] == ['board']:
        board(pictures, rows)
        for r in rows:
            print(r['id'], 'I' if r['file'] == NAMES[0] else 'G', r['axis'], r['fixed'],
                  f"{r['start']}-{r['end']}", r['side'], r['edge_distance'], r['rgba'])
    elif sys.argv[1:] == ['file']:
        review = json.loads((PUBLISHED / 'visual-notes.json').read_text())
        marks = [m for sheet in review['sheets'] for m in sheet.split()]
        assert len(marks) == len(rows)
        adjudicated = []
        for r, m in zip(rows, marks):
            if len(m) == 1:
                m *= r['count']
            assert len(m) == r['count'], (r['id'], m)
            i = 0
            for label, grp in groupby(m):
                size = len(list(grp))
                sort, note = review['legend'][label]
                assert sort in {'key line', 'cannot tell', 'piece colour'}
                adjudicated.append(dict(r, start=r['start']+i, end=r['start']+i+size-1, count=size,
                                         opaque=sum(p[3] == 255 for p in r['rgba'][i:i+size]),
                                         sort=sort, note=note))
                i += size
            assert i == r['count']
        assert sum(r['count'] for r in rows) == sum(r['count'] for r in adjudicated)
        with (SCRATCH / 'PCD33-READS.tsv').open('x') as f:
            wr = csv.writer(f, delimiter='\t', lineterminator='\n')
            wr.writerow(('file','axis','fixed','from','to','pixels','opaque_pixels','sort','observation','view_id','distance_from_nearest_edge'))
            for r in adjudicated:
                wr.writerow([r[k] for k in ('file','axis','fixed','start','end','count','opaque',
                                            'sort','note','id','edge_distance')])
        totals = Counter()
        for r in adjudicated:
            outer = 'inner' if r['edge_distance'] else 'outer'
            sort = r['sort']
            totals[r['file'], outer, sort, 'stretches'] += 1
            totals[r['file'], outer, sort, 'pixels'] += r['count']
            totals[r['file'], outer, sort, 'opaque'] += r['opaque']
        for k, v in sorted(totals.items()):
            print(*k, v, sep='\t')
