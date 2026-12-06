#!/usr/bin/env python3
"""THE GREAT BARREL of the stronger Powder-Badger, set on the ground, with its three fuse states (game-plan/ENEMIES-bosses.md,
card Bo4: "Also to be drawn: the great barrel with its three fuse states"): a sheet at the game's size on land 1's painted
floor beside the approved body that carries it (EN9-3), a window a sheet, at 100 percent and at 300 (the lead's order of
Dec 5, 2026, 5:11 AM MT).

Run: python3 assets-src/body-la1-great-barrel/first-sheet.py <window> <still> <px a L> <top strip's share> <the still in words>
  <window>   wide or phoneUpright
  <still>    a still of the game's own window on land 1 (under out/, not committed): its floor is cut for the cells
  <px a L>   the pixels a L of that still (its width over its view's width, as the tool that made it said)
  <top strip's share>  the share of the still's height under the screen's top strip (the still's FACTS)

What is laid: each cut key (keys/<key>.png) with its dark edge over it (edge/<key>.png, made by derive.py at the
data's edge_ivory_strength), scaled from the keys' canvas to the window's size in one step (LANCZOS) at
the Powder-Badger's own pixels a L (assets-src/body-la1-powder-badger/part.json, size), its foot on the cell's foot;
the approved figure EN9-3 scaled by the factor that sets the approved EN4-3 at the plan's drawn length (PICK, keys.json,
reference.how: the two approved sheets draw the Badger at one scale). The floor of every cell IS the game's pixels: the
palest and the darkest clean cut of the still.
NOT the game's drawing: nothing here is drawn by the game, no shadow, in no pack; no code lays the barrel yet.
PROVED before the sheet is written: the keys are different pictures from one another; every cell differs from its
bare floor; the approved figure's painted height is its length within 1 px. Reads no clock and no random number; no
number of the game is typed (the drawn length is the plan's row, the sizes the Badger's part.json's and the still's).
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

NAME, REF, CLASS = 'Great Barrel', 'EN9-3', 'Boss'
BADGER = os.path.join(HERE, '..', 'body-la1-powder-badger')
SAID = {'fuse-3': 'three fuses burning', 'fuse-2': 'two', 'fuse-1': 'one'}
PAD, ZOOM = 10, 3
CELL_W, CELL_H, FOOT = 1.1, 1.45, 0.93  # a cell in the plan's drawn lengths, and where the feet stand down it
STEP, BLUE, DARK = 0.25, 30, 48          # the search of the floor's clean cuts, as first-sheet.py of the Brigand Quarrelmaster
GREY = 16                                # and a pixel whose channels lie this close together is a mark's line or its pale wash, not the floor's
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
# the floors shown again at 300 percent
LARGE = {'wide': ('palest', 'darkest'), 'phoneUpright': ('palest', 'darkest')}
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a "
          "store or given a copyright line before Brandon's word in writing.")


def luminance(a):
    c = a.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def places(still, side, top):
    a = np.asarray(still).astype(np.int16)
    h, w = a.shape[:2]
    foul = ((a[..., 2] - a[..., 0] > BLUE) & (a[..., 2] - a[..., 1] > 0)) | (a.max(axis=2) < DARK) | (a.max(axis=2) - a.min(axis=2) < GREY)
    step = max(1, round(side * STEP))
    rows = []
    for y in range(top, h - side + 1, step):
        for x in range(0, w - side + 1, step):
            if not foul[y:y + side, x:x + side].any():
                rows.append((luminance(a[y:y + side, x:x + side].astype(np.uint8)), x, y))
    if len(rows) < 2:
        sys.exit('STOPPED, no sheet written: the still holds fewer than two clean cuts of the floor')
    rows.sort()
    return {'palest': rows[-1], 'darkest': rows[0]}, len(rows)


def plan_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


def row_of(cells):
    row = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) + 1), max(c.height for c in cells) + 2 * PAD), S.BAND)
    x = PAD
    for c in cells:
        row.paste(c, (x, PAD))
        x += c.width + PAD
    return row


def main():
    window, still_file, px_l, top_share, still_words = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    part = json.load(open(os.path.join(BADGER, 'part.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    drawn_l = plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    keys_px_l = part['size']['px'] / part['size']['L']
    ax, ay = spec['canvas']['footX'], spec['canvas']['footY']
    names = [n for names_ in spec['sheets'].values() for n in names_ if n in SAID]
    still = Image.open(still_file).convert('RGB')
    still_sha = hashlib.sha256(open(still_file, 'rb').read()).hexdigest()
    want = drawn_l * px_l
    cw, ch = round(want * CELL_W), round(want * CELL_H)
    found, cuts = places(still, ch, round(still.height * top_share))
    if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
        sys.exit('STOPPED, no sheet written: the palest place and the darkest are one')
    off = (ch - cw) // 2
    floors = {k: still.crop((x + off, y, x + off + cw, y + ch)) for k, (_, x, y) in found.items()}
    ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    en4 = S.trimmed(Image.open(os.path.join(BADGER, 'passed-in', 'EN4-3-crop-alpha.png')))
    want_ref = want * approved.height / en4.height
    ref, got = S.at_length(approved, want_ref, True, ground, f'{NAME}, {WINDOWS[window]}')
    k = px_l / keys_px_l
    figs, sizes, seen = {}, {}, set()
    for n in names:
        key = Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA')
        edge = Image.open(os.path.join(HERE, 'edge', n + '.png')).convert('RGBA')
        if not np.asarray(edge)[..., 3].any():
            sys.exit(f'STOPPED, no sheet written: the edge of {n} lays nothing')
        whole = Image.alpha_composite(key, edge)
        raw = whole.tobytes()
        if raw in seen:
            sys.exit(f'STOPPED, no sheet written: {n} is the same picture as another key')
        seen.add(raw)
        small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
        box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        figs[n] = (small, round(ax * k), round(ay * k))
        sizes[n] = [box[2] - box[0], box[3] - box[1]]

    def cell(floor, n):
        c = floor.copy()
        if n is None:
            c.paste(ref, ((cw - ref.width) // 2, round(ch * FOOT) - ref.height), ref)
        else:
            fig, fx, fy = figs[n]
            c.paste(fig, (cw // 2 - fx, round(ch * FOOT) - fy), fig)
        if not (np.asarray(c, dtype=np.int16) != np.asarray(floor, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {n or REF} is its bare floor')
        return c

    order = [None] + names
    rows, big = [], []
    for place in ('palest', 'darkest'):
        cells = [cell(floors[place], n) for n in order]
        rows.append(row_of(cells))
        for part_cells in (cells,) if place in LARGE[window] else ():
            big.append(row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in part_cells]))
    width = max(r.width for r in rows + big)
    sheet = Image.new('RGB', (width, sum(r.height for r in rows + big)), S.BAND)
    y = 0
    for r in rows + big:
        sheet.paste(r, (0, y))
        y += r.height
    listed = ', '.join(f'{n} ({SAID[n]})' for n in names)
    out = S.legend(sheet, f'THE GREAT BARREL of the stronger Powder-Badger, set on the ground, its three fuse states: at the game\'s size in the {WINDOWS[window]} on land 1\'s painted floor beside the approved {REF}. A WORKING PICTURE, not approved.', [
        f'ROWS 1 and 2: at 100 percent of the {WINDOWS[window]} ({px_l:.2f} px a L: {still_words}), on the palest and on the darkest clean cut of that still\'s floor. LEFT TO RIGHT: the approved {REF} (a cut of the approved sheet EN9, NOT a take, no edge laid on it); then the keys {listed}.',
        (f'ROWS 3 and 4: the same at {ZOOM}00 percent, nearest pixel: the palest floor, then the darkest.' if len(LARGE[window]) == 2 else
         f'ROW 3: the palest floor again at {ZOOM}00 percent, nearest pixel. The darkest floor is not shown at {ZOOM}00 percent in this window.'),
        f'SIZE: the barrel stands at the Powder-Badger\'s own scale: the plan\'s drawn length of the class {CLASS} is {drawn_l} L (game-plan/BALANCE-feel.md, the table Enemy class; read from src/data, not typed), which the Badger\'s part takes along the painted height of the approved EN4-3 ({want:.1f} px here). PICK: the approved sheets EN4 and EN9 draw him at one scale, so {REF} stands by the same factor: {want_ref:.1f} px asked along its painted height, the fuses\' flames to the boots, {got} px MEASURED on this sheet. The keys in px, width by height: ' + ', '.join(f'{n} {sizes[n][0]} by {sizes[n][1]}' for n in names) + '.',
        'THE KEYS: cut by cut-keys.py from the tool\'s one sheet (original/t1_barrel.png, one take, gpt_image_2_6_flare), scaled by its first figure, asked as an unchanged copy of the approved figure; every key whole, the fuses and their flames in it. The fuses burn down left to right (PICK: the card says "one after another" and no order).',
        'NOT THE GAME\'S DRAWING: laid on the floor by this script, each key with its dark edge over it (edge/, derive.py: the dark edge alone, no pale line): no shadow, in no pack, no part.json, and no code lays the barrel yet. The ring and the fuse marks on the ground are the marks\' painter\'s; the burst is the effects\'. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor.',
        f'PROVED before this sheet was written: the {len(names)} keys are {len(seen)} different pictures; every cell differs from its bare floor; the approved figure\'s painted height is its length within 1 px; {cuts} clean cuts of the floor searched.',
        STATUS,
    ])
    stem = f'Dusk Knight - Work In Progress - {NAME} of the stronger Powder-Badger, three fuse states, {WINDOWS[window]}, at the game size on the painted floor of land 1 beside {REF}, 100 percent and 300'
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    name = f'{stem} - {out.width}x{out.height}.jpg'
    size = S.write(out, os.path.join(folder, name))
    json.dump({'window': window, 'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'approvedAskedPx': round(want_ref, 1), 'approvedPx': got, 'cellPx': [cw, ch],
               'still': {'file': still_file, 'sha256': still_sha, 'said': still_words},
               'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts,
               'keysPx': sizes, 'tree': S.tree(), 'sheet': name, 'bytes': size},
              open(os.path.join(folder, f'first-sheet-{window}.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
