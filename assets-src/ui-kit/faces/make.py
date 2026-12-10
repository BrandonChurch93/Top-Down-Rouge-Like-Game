#!/usr/bin/env python3
"""THE PAINTED FACE OF A LABEL PLATE (KIT 53; the lead's rule of a word in its box, Dec 6, 2026, 1:50 AM MT:
"a word alone on a label plate stands in the middle of the plate's PAINTED FACE ... across the ink ends equally
far from the face's painted ends or the nearest painted thing"; his word of 2:02 AM MT: the kit's for such a row
are "the rows of the painted faces in assets-src/ui-kit/kit.json").

This script MEASURES the face on the picture the kit ships and writes the rows of faces.json;
`node pipeline/art/ui_kit.mjs` lays each on its row of the register as `face`, px IN from the shipped picture's
left, top, right and bottom (so it holds at any run), and holds it to the shipped file's sha256.

WHERE THE PICTURES ARE READ (T52, Dec 6, 2026, the cure of a lock): not in the shipped pack's folder. The kit
refuses to write that folder while faces.json names another size of a picture than it has, so a picture with a face
that is cut again could never be measured there. `node pipeline/art/ui_kit.faces.mjs --out <folder>` writes the
asked rows' pictures as the kit builds them with no face laid (the very bytes it ships) into a folder of the
machine's own for the length of this run, and they are measured there.

HOW A FACE IS READ, no number of a picture typed: from the picture's middle a walk goes out along a row (or a
column) while the paint stays the ground's: it ends where the paint steps by more than STEP levels of 255 against
the mean of the WINDOW px behind it (a rim, a stud, a point), or where the picture grows clear. The face's left
and right ends are the LEAST reach over the rows of its own height (so a stud at mid-height and a point both end
it: "the nearest painted thing"); its top and bottom the middle reach (the median) over the columns of the run
between the caps, where the rim is straight. `asked` in faces.json says which rows are measured, which end in a point (`point`: the tip is measured too, on
the middle row) and which say their face as a box (`band`), and, by hand, the two things no picture says: `air`
(the share of the face's own height a word keeps from the face's ends: my pick, KIT 53 row (d)) and `rows` (the
share of the picture's height, about its middle, over which the ends are read: 1 the whole face, less where a
plate's corners are cut).

  python3 assets-src/ui-kit/faces/make.py            measure and write faces.json's rows
  python3 assets-src/ui-kit/faces/make.py --check    measure again and hold faces.json to it
  python3 assets-src/ui-kit/faces/make.py --sheet <file>   draw the faces over their pictures (a proof)
"""
import hashlib, json, os, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
TABLE = os.path.join(HERE, 'faces.json')
HELPER = 'pipeline/art/ui_kit.faces.mjs'
KIT = None     # the folder of this run's pictures, set by main()


def pictures(folder):
    """The asked rows' pictures as the kit builds them with no face laid, written into `folder` by the helper."""
    got = subprocess.run(['node', os.path.join(ROOT, *HELPER.split('/')), '--out', folder], cwd=ROOT, capture_output=True, text=True)
    if got.returncode != 0:
        sys.stderr.write(got.stderr)
        raise SystemExit(f'{HELPER} gave no pictures: the kit does not build (its faults above)')
STEP = 40      # levels of 255: a rim, a stud or a point against the ground behind the walk
WINDOW = 12    # px of ground behind the walk whose mean the next px is held to
HOLDS = 1      # px in a row that must step: a speck of the ground's grain ends no face
SMOOTH = 9     # px across the walk whose mean is walked: the grain of leather and of hammered gold
CLEAR = 128    # an alpha under this is no paint


def walk(px, alpha, start, step_xy, limit):
    """How many px the ground runs from `start` along `step_xy` before a step of paint or the picture's end."""
    x, y = start
    dx, dy = step_xy
    h, w = alpha.shape
    behind = [px[y, x]]
    n = 0
    while n < limit:
        ahead = [(x + dx * k, y + dy * k) for k in range(1, HOLDS + 1)]
        if any(ax < 0 or ay < 0 or ay >= h or ax >= w or alpha[ay, ax] < CLEAR for ax, ay in ahead[:1]):
            break
        mean = np.mean(behind[-WINDOW:], axis=0)
        inside = [(ax, ay) for ax, ay in ahead if 0 <= ax < w and 0 <= ay < h]
        if all(np.abs(px[ay, ax] - mean).max() > STEP for ax, ay in inside):
            break
        x += dx; y += dy
        # A speck of the ground's own grain is walked over and not taken into the mean behind.
        if np.abs(px[y, x] - mean).max() <= STEP:
            behind.append(px[y, x])
        n += 1
    return n


def smooth(a, across):
    """The picture with each px the mean of SMOOTH px across the walk (`across` 0 along a column, 1 along a row)."""
    out = np.zeros_like(a, dtype=float)
    half = SMOOTH // 2
    for k in range(-half, half + 1):
        out += np.roll(a, k, axis=across)
    return out / (2 * half + 1)


def face_of(path, caps, rows_share):
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    alpha = a[:, :, 3]
    along_col = smooth(a[:, :, :3].astype(float), 1)   # walked up and down: smoothed across, along the rows
    along_row = smooth(a[:, :, :3].astype(float), 0)   # walked left and right: smoothed across, along the columns
    h, w = alpha.shape
    cx, cy = w // 2, h // 2
    # Top and bottom: the middle reach (the median) over the columns of the run between the caps, where the rim
    # is straight: a dent of hammered gold ends no face.
    cols = range(caps[0], w - caps[1], max(1, (w - caps[0] - caps[1]) // 64))
    top = cy - int(np.median([walk(along_col, alpha, (x, cy), (0, -1), h) for x in cols]))
    bottom = cy + int(np.median([walk(along_col, alpha, (x, cy), (0, 1), h) for x in cols]))
    # Left and right: the least reach over the rows of the face's own height (the share asked, about its middle).
    half = (bottom - top) * rows_share / 2
    mid = (top + bottom) / 2
    rows = range(int(round(mid - half)) + 1, int(round(mid + half)))
    left = cx - min(walk(along_row, alpha, (cx, y), (-1, 0), w) for y in rows)
    right = cx + min(walk(along_row, alpha, (cx, y), (1, 0), w) for y in rows)
    return [int(left), int(top), int(w - 1 - right), int(h - 1 - bottom)], [w, h]


def measure():
    table = json.load(open(TABLE))
    register = json.load(open(os.path.join(KIT, 'kit', 'register.json')))['parts']
    rows = {}
    for name, ask in table['asked'].items():
        part = register[name]
        file = part['file']
        box, size = face_of(os.path.join(KIT, file), part['caps'], ask.get('rows', 1))
        rows[name] = {'file': file, 'sha256': hashlib.sha256(open(os.path.join(KIT, file), 'rb').read()).hexdigest(), 'size': size, 'face': box}
        if 'air' in ask:
            rows[name]['air'] = ask['air']
        if ask.get('point') is True:
            # A plate that ends in a point: how far IN from the right side the point's inner tip stands, on the
            # picture's middle row (the face's right end is the point's ROOT, where no letter of any height meets the slant).
            a = np.asarray(Image.open(os.path.join(KIT, file)).convert('RGBA'))
            along_row = smooth(a[:, :, :3].astype(float), 0)
            cx, cy = size[0] // 2, size[1] // 2
            rows[name]['point'] = int(size[0] - 1 - (cx + walk(along_row, a[:, :, 3], (cx, cy), (1, 0), size[0])))
        if ask.get('band') is True:
            # The same room as a box [x, y, w, h] of the picture (the third screens helper's word for a head plate's band).
            rows[name]['band'] = [box[0], box[1], size[0] - box[0] - box[2], size[1] - box[1] - box[3]]
    return table, rows


def sheet(rows, out):
    register = json.load(open(os.path.join(KIT, 'kit', 'register.json')))['parts']
    tiles = []
    for name, row in rows.items():
        for file in [row['file']]:
            im = Image.open(os.path.join(KIT, file)).convert('RGBA')
            w, h = im.size
            k = min(1.0, 1400 / w)
            tile = Image.new('RGBA', (1440, int(h * k) + 46), (70, 70, 70, 255))
            small = im.resize((int(w * k), int(h * k)))
            tile.alpha_composite(small, (20, 36))
            d = ImageDraw.Draw(tile)
            l, t, r, b = row['face']
            d.rectangle([20 + l * k, 36 + t * k, 20 + (w - 1 - r) * k, 36 + (h - 1 - b) * k], outline=(0, 255, 255, 255))
            d.text((20, 10), f"{name}  {file}  {w}x{h}  face in [left, top, right, bottom] {row['face']}" + (f"  air {row['air']} of the face's height" if 'air' in row else ''), fill=(255, 255, 255, 255))
            tiles.append(tile)
    page = Image.new('RGB', (1440, sum(t.height for t in tiles)), (70, 70, 70))
    y = 0
    for t in tiles:
        page.paste(t.convert('RGB'), (0, y)); y += t.height
    page.save(out)
    print(f'{out}: {page.width}x{page.height}')


def main():
    global KIT
    with tempfile.TemporaryDirectory() as folder:
        KIT = folder
        pictures(folder)
        return run()


def run():
    table, rows = measure()
    if '--sheet' in sys.argv:
        sheet(rows, sys.argv[sys.argv.index('--sheet') + 1]); return 0
    if '--check' in sys.argv:
        faults = [name for name in set(rows) | set(table.get('rows', {})) if rows.get(name) != table.get('rows', {}).get(name)]
        for name in sorted(faults):
            print(f'FAULT {name}: faces.json says {json.dumps(table.get("rows", {}).get(name))}, the picture of the kit gives {json.dumps(rows.get(name))} (run assets-src/ui-kit/faces/make.py)')
        print(f'{len(rows)} faces checked, {len(faults)} faults')
        return 1 if faults else 0
    table['rows'] = rows
    with open(TABLE, 'w') as f:
        json.dump(table, f, indent=2); f.write('\n')
    for name, row in rows.items():
        print(name, row['file'], row['size'], 'face', row['face'], row.get('band', ''))
    print(f'{len(rows)} faces made, 0 faults')
    return 0


if __name__ == '__main__':
    sys.exit(main())
