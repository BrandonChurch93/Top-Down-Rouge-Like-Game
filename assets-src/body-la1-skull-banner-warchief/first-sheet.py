#!/usr/bin/env python3
"""The Skull-Banner Warchief's FIRST SHEET: his rest and his walk, and his standard's four keys, at the game's size
on land 1's painted floor beside his approved body (EN5-2), a window a sheet, at 100 percent and at 300, in the upright phone at 200 (the lead's
order of Dec 5, 2026, 3:44 AM MT). The standard is a part of its own (assets-src/body-la1-warchief-standard/).

Run: python3 assets-src/body-la1-skull-banner-warchief/first-sheet.py <window> <still> <px a L> <top strip's share> <the still in words>
  <window>   wide or phoneUpright
  <still>    a still of the game's own window on land 1 (under out/, not committed): its floor is cut for the cells
  <px a L>   the pixels a L of that still (its width over its view's width, as the tool that made it said)
  <top strip's share>  the share of the still's height under the screen's top strip (the still's FACTS)

What is laid: each cut key (keys/<key>.png) with its dark edge over it (edge/<key>.png, made by derive.py at the
data's edge_ivory_strength), scaled from the keys' canvas to the window's size in one step (LANCZOS; the game scales
a packed frame, which this script does not copy), its anchor on the cell's foot; the approved figure scaled so that
its BODY, the mantle's top to the boots, is the plan's drawn length (the standard he holds there rises above it). The floor of every cell IS the game's pixels: the palest and the darkest clean cut of the still.
NOT the game's drawing: no body here is drawn by the game, no shadow, no flash, in no pack.
PROVED before the sheet is written: the keys are different pictures from one another; every cell differs from its
bare floor; the approved figure's body is the plan's length within 1 px. Reads no clock and no random
number; no number of the game is typed (the drawn length is the plan's row, the sizes part.json's and the still's).
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402

NAME, REF, CLASS = 'Skull-Banner Warchief', 'EN5-2', 'Boss'
STANDARD = 'body-la1-warchief-standard'            # his standard's part, laid after his own keys
LEFT = {'lie-1': 0.08}                             # where a key's anchor stands across its cell, where not the middle
ALPHA_MIN, LEAP = 24, 0.12                         # as cut-keys.py: paint, and the leap of the paint's top where the banner begins
SETS = ('rest', 'move')
SAID = {'rest': 'rest', 'move': 'walk'}
PAD = 10
# how large the second look is: 300 percent in the wide window; 200 in the upright phone, where 300 percent
# puts the file over the limit of a proof file (MEASURED Dec 5, 2026: 3,777,071 bytes against 3,000,000)
ZOOMS = {'wide': 3, 'phoneUpright': 2}
CELL_W, CELL_H, FOOT = 1.2, 1.75, 0.94  # a cell in the plan's drawn lengths, and where the feet stand down it
STEP, BLUE, DARK = 0.25, 30, 48          # the search of the floor's clean cuts, as first-sheet.py of the Brigand Quarrelmaster
GREY = 16                                # and a pixel whose channels lie this close together is a mark's line or its pale wash, not the floor's
WINDOWS = {'wide': 'wide window', 'phoneUpright': 'upright phone'}
# the floor shown again at 300 percent: the palest alone in both windows; with both floors the wide window's sheet
# is over the limit of a proof file (3,208,990 bytes, measured Dec 5, 2026, 7:24 AM MT)
LARGE = {'wide': ('palest',), 'phoneUpright': ('palest',)}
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


def body_top(pa):
    """The row of the top of the body of a figure that holds the standard: the highest paint left of the banner (cut-keys.py)."""
    h = pa.shape[0]
    tops = [int(np.argmax(pa[:, x] > ALPHA_MIN)) if (pa[:, x] > ALPHA_MIN).any() else h for x in range(pa.shape[1])]
    best = h
    for t in tops:
        if best < h and best - t > LEAP * h:
            return best
        best = min(best, t)
    sys.exit('STOPPED: the approved figure holds no standard: no leap of its top was found')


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
    ZOOM = ZOOMS[sys.argv[1]]
    window, still_file, px_l, top_share, still_words = sys.argv[1], sys.argv[2], float(sys.argv[3]), float(sys.argv[4]), sys.argv[5]
    part = json.load(open(os.path.join(HERE, 'part.json')))
    drawn_l = plan_length()
    if part['size']['L'] != drawn_l:
        sys.exit('STOPPED: part.json holds another drawn length than the plan')
    keys_px_l = part['size']['px'] / part['size']['L']
    ax, ay = part['anchor']
    sets = part['looks'][0]['sets']
    names = [n for s in SETS for n in sets[s]]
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
    whole_h = approved.height
    body_h = whole_h - body_top(np.asarray(approved.getchannel('A')))
    ref, _ = S.at_length(approved, want * whole_h / body_h, True, ground, f'{NAME} with his standard, {WINDOWS[window]}')
    got = ref.height - body_top(np.asarray(ref.getchannel('A')))
    print(f'MEASURED {NAME}, {WINDOWS[window]}: the approved figure\'s BODY is {got} px, the plan\'s length {want:.1f} px')
    if abs(got - want) > 1:
        sys.exit(f'STOPPED, no sheet written: the approved figure\'s body is {got} px, the plan says {want:.1f} px')
    k = px_l / keys_px_l
    flag = json.load(open(os.path.join(HERE, '..', STANDARD, 'part.json')))
    if (flag['size']['px'], flag['size']['L']) != (part['size']['px'], part['size']['L']):
        sys.exit('STOPPED: the standard is cut at another scale than the body')
    fx0, fy0 = flag['anchor']
    flags = [n for s in ('stand', 'lie') for n in flag['looks'][0]['sets'][s]]
    figs, sizes, seen = {}, {}, set()
    for n in names + flags:
        home, (kx, ky) = (HERE, (ax, ay)) if n in names else (os.path.join(HERE, '..', STANDARD), (fx0, fy0))
        key = Image.open(os.path.join(home, 'keys', n + '.png')).convert('RGBA')
        edge = Image.open(os.path.join(home, 'edge', n + '.png')).convert('RGBA')
        whole = Image.alpha_composite(key, edge)
        raw = whole.tobytes()
        if raw in seen:
            sys.exit(f'STOPPED, no sheet written: {n} is the same picture as another key')
        seen.add(raw)
        small = whole.resize((round(whole.width * k), round(whole.height * k)), Image.LANCZOS)
        box = small.getchannel('A').point(lambda v: 255 if v > 24 else 0).getbbox()
        figs[n] = (small, round(kx * k), round(ky * k))
        sizes[n] = [box[2] - box[0], box[3] - box[1]]

    def cell(floor, n):
        c = floor.copy()
        if n is None:
            c.paste(ref, ((cw - ref.width) // 2, round(ch * FOOT) - ref.height), ref)
        else:
            fig, fx, fy = figs[n]
            c.paste(fig, (round(cw * LEFT.get(n, 0.5)) - fx, round(ch * FOOT) - fy), fig)
        if not (np.asarray(c, dtype=np.int16) != np.asarray(floor, dtype=np.int16)).any():
            sys.exit(f'STOPPED, no sheet written: the cell of {n or REF} is its bare floor')
        return c

    order = [None] + names + flags
    rows, big = [], []
    for place in ('palest', 'darkest'):
        cells = [cell(floors[place], n) for n in order]
        rows.append(row_of(cells))
        third = (len(cells) + 2) // 3
        for part_cells in (cells[:third], cells[third:2 * third], cells[2 * third:]) if place in LARGE[window] else ():
            big.append(row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in part_cells]))
    width = max(r.width for r in rows + big)
    sheet = Image.new('RGB', (width, sum(r.height for r in rows + big)), S.BAND)
    y = 0
    for r in rows + big:
        sheet.paste(r, (0, y))
        y += r.height
    listed = ', '.join(f'{SAID[n.rsplit("-", 1)[0]]} {n.rsplit("-", 1)[1]}' for n in names) + '; then his standard, a part of its own: ' + ', '.join(flags)
    out = S.legend(sheet, f'{NAME}: FIRST SHEET, his rest and his walk and his standard at the game\'s size in the {WINDOWS[window]} on land 1\'s painted floor beside the approved {REF}. A WORKING PICTURE, not approved.', [
        f'ROWS 1 and 2: at 100 percent of the {WINDOWS[window]} ({px_l:.2f} px a L: {still_words}), on the palest and on the darkest clean cut of that still\'s floor. LEFT TO RIGHT: the approved {REF} (a cut of the approved sheet EN5, NOT a take, no edge laid on it; he holds his standard there); then {listed}.',
        (f'BELOW: the same at {ZOOM}00 percent, nearest pixel, three rows a floor: the palest floor, then the darkest.' if len(LARGE[window]) == 2 else
         f'BELOW: the palest floor again at {ZOOM}00 percent, nearest pixel, in three rows. The darkest floor is not shown at {ZOOM}00 percent in this window: with it the file is over the limit of a proof file.'),
        f'SIZE: the plan\'s drawn length of the class {CLASS} is {drawn_l} L (game-plan/BALANCE-feel.md, the table Enemy class; read from src/data, not typed), taken along his BODY, the mantle\'s top to the boots (my pick; the standard rises above it as on {REF}): {want:.1f} px here, the approved figure\'s body {got} px. The keys\' painted sizes here, width x height in px: ' + ', '.join(f'{n} {w}x{h}' for n, (w, h) in sizes.items()) + '.',
        'THE KEYS: cut by cut-keys.py from the tool\'s sheets (original/t1_rest.png, original/t1_move.png, and the standard\'s original/t1_standard.png in its own folder, one take each, gpt_image_2_6_flare), each sheet scaled by its first figure\'s body, asked as an unchanged copy of the approved figure; every key whole (the scimitar arm and the cloak baked in); HIS KEYS HOLD NO STANDARD: in the rules it is a body of its own, planted where he first called, and it is drawn by its own painter (stand 1 to 3 its ripple, lie 1 toppled); the dark edge alone baked over each by derive.py (no pale line: the data\'s edge_ivory_strength is 0).',
        'NOT THE GAME\'S DRAWING: laid on the floor by this script: no shadow, no flash, in no committed pack; the game\'s own drawing of him is on the play sheets of this folder, where there are any. THE FLOOR IS the game\'s own pixels of land 1\'s painted floor.',
        f'PROVED before this sheet was written: the {len(names) + len(flags)} keys are {len(seen)} different pictures; every cell differs from its bare floor; the approved figure\'s body is the plan\'s length within 1 px; {cuts} clean cuts of the floor searched, the palest and the darkest are two places.',
        STATUS,
    ])
    stem = f'Dusk Knight - Work In Progress - {NAME} rest and walk and his standard, first sheet, {WINDOWS[window]}, at the game size on the painted floor of land 1 beside {REF}, 100 percent and {ZOOM}00'
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    name = f'{stem} - {out.width}x{out.height}.jpg'
    size = S.write(out, os.path.join(folder, name))
    json.dump({'window': window, 'pxPerL': px_l, 'drawnL': drawn_l, 'planPx': round(want, 1), 'approvedPx': got, 'cellPx': [cw, ch],
               'still': {'file': still_file, 'sha256': still_sha, 'said': still_words},
               'floor': {p: {'atPx': [x, yy], 'luminance': lum} for p, (lum, x, yy) in found.items()}, 'cutsSearched': cuts,
               'keysPx': sizes, 'tree': S.tree(), 'sheet': name, 'bytes': size},
              open(os.path.join(folder, f'first-sheet-{window}.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
