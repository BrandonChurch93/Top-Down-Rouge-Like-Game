#!/usr/bin/env python3
"""
THE WILD HUNT'S MARK ON THE GAME'S OWN PAGE, as a player meets it: one leaf, a row a mark, the moments of
mark_game_moments.py side by side, each cell cut from the game's still about the marked foe at its own size
(nothing is scaled; the cells of assets-src/fx-curse/rooted_stills.py, cut again to CUT px).

  python3 assets-src/fx-hunt/mark_game_sheet.py --cells <dir> --main <sha> --head <sha of the page> --out assets-src/fx-hunt/proof

MEASURED ON EACH STILL ITSELF (the drawn picture, not the state): the ring's TINT. In the band of BAND px about the
ring's radius (the rules' radius of the foe times the painter's MARK.over, read from src/world/effects/hunt.ts),
about the foe's place of that step, on the lower half alone (the foe's own body stands over the upper), the mean
of blue less green on the arcs less the same mean on the gaps between them: the ring is a pale violet on a green
or brown floor and its gaps are bare floor, so the tint is over 0 where the ring is drawn and about 0 where it
is not. And THE PLACE: on the cells where the mark stands whole, the shift of the place within SEARCH px each way
at which the tint is greatest (0 wanted).
PROVES before the leaf is written, and breaks if a proof fails: no two cells are equal pixel for pixel; every cell
is as large as its book's cut says; every book names the page of the head named, its tree clean; in each row the
tint of every cell where the mark stands whole is greater than the tint of the cell where it is gone; in a row
with the fade, the tint at the fade's middle lies under the whole mark's and over the gone one's.
WHAT IS NOT MEASURED HERE: how the mark reads in a crowd. That is the eye's (STATED).
"""
import json
import math
import os
import re
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-snare'))
from snare_sheet import BOLD, DIM, FONT, GROUND, INK, PARTNER, WARN, head_of, save_under  # noqa: E402

GUARD = 'A working look under the guard: no painted look is called finished or judged before Brandon has approved the look sample, Borderland Keep level 1.'
WINDOWS = [('wide', 'the computer'), ('ipad', 'the iPad'), ('phoneUpright', 'the upright phone'), ('phoneSideways', 'the sideways phone')]
ORDER = ['laid', 'mid', 'whole', 'half', 'last', 'gone']
WORDS = {'laid': 'JUST LAID', 'mid': 'THE MIDDLE', 'whole': 'THE LAST TICK BEFORE THE FADE', 'half': "THE FADE'S MIDDLE", 'last': 'ITS LAST TICK', 'gone': 'THE TICK AFTER: GONE'}
CUT = 240      # PICK, px: the cell of the leaf, about the foe
BAND = 3       # PICK, px: the half width of the band about the ring's radius that is measured
SEARCH = 8     # PICK, px: how far each way the place is tried
LABEL = 230    # PICK, px: the row's words
GAP = 6        # PICK, px
NOTE = 60      # PICK, px: the words under a cell


def arg(name, default=None):
    return sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default


def painters_picks():
    src = open(os.path.join(ROOT, 'src/world/effects/hunt.ts')).read()
    block = src[src.index('export const MARK = {'):]
    over = float(re.search(r'\n\s*over:\s*([0-9.]+)', block).group(1))
    arcs = int(re.search(r'\n\s*arcs:\s*([0-9]+)', block).group(1))
    half = float(re.search(r'\n\s*halfRad:\s*([0-9.]+)', block).group(1))
    return over, arcs, half


def tint(px, cx, cy, r, arcs, half):
    """The mean of blue less green on the arcs less that on the gaps, in the band about r on the lower half; None where either has no pixel."""
    h, w = px.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    dx, dy = xx - cx, yy - cy
    d = np.hypot(dx, dy)
    band = (np.abs(d - r) <= BAND) & (dy >= 0)
    turn = 2 * math.pi / arcs
    ang = np.arctan2(dy, dx)
    off = np.abs((ang + turn / 2) % turn - turn / 2)     # the angle to the nearest arc's middle
    on, gap = band & (off <= half), band & (off > half)
    if on.sum() == 0 or gap.sum() == 0:
        return None
    bg = px[:, :, 2].astype(float) - px[:, :, 1].astype(float)
    return float(bg[on].mean() - bg[gap].mean())


def main():
    cells_dir, out, main_sha, head = arg('--cells'), arg('--out'), arg('--main'), arg('--head')
    over, arcs, half = painters_picks()
    rows, hashes, pages, books = [], {}, [], {}
    for window, words in WINDOWS:
        path = os.path.join(cells_dir, f'the_wild_hunt-la1-5-{window}.cells.json')
        if not os.path.exists(path):
            continue
        b = json.load(open(path))
        books[window] = b
        page = b['page']
        if not page['commit'].startswith(head) or page['dirty']:
            raise SystemExit(f"mark sheet: {window}: the page is of {page['commit'][:8]} (dirty: {page['dirty']}), {head} and a clean tree wanted")
        pages.append(page['commit'])
        marks = {}
        for c in b['cells']:
            marks.setdefault(c['asked'].split('-')[1], []).append(c)
        for n, cells in sorted(marks.items()):
            row = {'window': window, 'words': words, 'id': cells[0]['id'], 'listed': cells[0]['listed'], 'life': cells[0]['until'] - cells[0]['from'] + 1, 'whole': n == '1', 'cells': []}
            for c in sorted(cells, key=lambda c: ORDER.index(c['asked'].split('-')[2])):
                im = Image.open(os.path.join(cells_dir, c['file'])).convert('RGB')
                if list(im.size) != c['cut'][2:]:
                    raise SystemExit(f"mark sheet: {c['file']} is {im.size}, its book says {c['cut'][2:]}")
                digest = c['sha256']
                if digest in hashes:
                    raise SystemExit(f"mark sheet: {c['file']} equals {hashes[digest]} pixel for pixel")
                hashes[digest] = c['file']
                px = np.asarray(im)
                fx = c['knightAt'][0] + (c['shape']['x0'] - c['knight'][0]) * c['per']
                fy = c['knightAt'][1] + (c['shape']['y0'] - c['knight'][1]) * c['per']
                r = c['shape']['r'] * over * c['per']
                name = c['asked'].split('-')[2]
                here = tint(px, fx, fy, r, arcs, half)
                best = None
                if c['left'] >= 1:
                    tried = [(tint(px, fx + sx, fy + sy, r, arcs, half), sx, sy) for sx in range(-SEARCH, SEARCH + 1) for sy in range(-SEARCH, SEARCH + 1)]
                    best = max((t for t in tried if t[0] is not None), default=None)
                x0, y0 = int(round(fx - CUT / 2)), int(round(fy - CUT / 2))
                x0, y0 = min(max(x0, 0), im.size[0] - CUT), min(max(y0, 0), im.size[1] - CUT)
                row['cells'].append({'name': name, 'file': c['file'], 'step': c['show'], 'tick': c['tick'], 'left': c['left'], 'radiusPx': round(r, 2), 'foeAt': [round(fx, 2), round(fy, 2)], 'tint': None if here is None else round(here, 2),
                                     'bestShift': None if best is None else [best[1], best[2]], 'bestTint': None if best is None else round(best[0], 2), 'cut': im.crop((x0, y0, x0 + CUT, y0 + CUT))})
            by = {c['name']: c for c in row['cells']}
            gone = by.get('gone')
            if gone is None or gone['tint'] is None:
                raise SystemExit(f"mark sheet: {window} mark {row['id']}: no cell of the tick after")
            for c in row['cells']:
                if c['left'] >= 1 and not (c['tint'] is not None and c['tint'] > gone['tint']):
                    raise SystemExit(f"mark sheet: {window} mark {row['id']} {c['name']}: tint {c['tint']} is not over the gone cell's {gone['tint']}")
            if 'half' in by and 'whole' in by and not (gone['tint'] < by['half']['tint'] < by['whole']['tint']):
                raise SystemExit(f"mark sheet: {window} mark {row['id']}: the fade's middle {by['half']['tint']} does not lie between gone {gone['tint']} and whole {by['whole']['tint']}")
            rows.append(row)
    if not rows:
        raise SystemExit('mark sheet: no row')
    wholes = [c for r in rows for c in r['cells'] if c['left'] >= 1]
    shifts = [math.hypot(*c['bestShift']) for c in wholes if c['bestShift'] is not None]
    cols = max(len(r['cells']) for r in rows)
    width = LABEL + cols * (CUT + GAP) + 16
    any_book = next(iter(books.values()))
    lives = {w: sorted(json.load(open(os.path.join(cells_dir, '..', f'{w}.moments.json')))['listedTicks']) for w in books}
    head_lines = [
        ("DUSK KNIGHT. THE WILD HUNT'S MARK ON THE GAME'S OWN PAGE, AS A PLAYER MEETS IT", INK),
        (PARTNER, WARN),
        (GUARD, WARN),
        (f"Stills of the built game's own page of {head} over main {main_sha}; rides of the real rules with the fusion as the starter (land 1 level 5, seed 20261202, the rider kept alive, {any_book['steps']:,} steps), cut about the marked foe, pixel for pixel: nothing is scaled.", DIM),
        ("WHAT IT IS (game-plan/BALANCE-weapons.md l.1122, \"A falcon dive marks its target for 4.0 s\"): a ring of four arcs on the ground at the marked foe's feet, paint alone, at the plan's cap of a ground effect, fading over the last eighth of its own life (src/world/effects/hunt.ts, huntMark).", INK),
        ("HOW LONG A PLAYER SEES IT, MEASURED on these rides: " + '; '.join(f"{dict(WINDOWS)[w]}: {len(v)} marks, the middle one listed {v[len(v) // 2]} ticks, {sum(1 for x in v if x >= books[w]['cells'][0]['until'] - books[w]['cells'][0]['from'] + 1)} its whole life" for w, v in lives.items()) + ". The arrows home on a marked foe, so a mark most often goes with its foe long before its fade.", INK),
        (f"MEASURED by the script before this leaf was written: {sum(len(r['cells']) for r in rows)} cells of {len(rows)} marks; no two equal pixel for pixel; each as large as its cut; the pages named, their trees clean. ON THE STILLS: the ring's tint (blue less green, the arcs less the gaps, in the band of {BAND} px about the ring's radius on its lower half) is greater on every cell where the mark stands whole than on its row's cell of the tick after; where a row has the fade its middle lies between. THE PLACE on the {len(shifts)} whole cells: the tint is greatest {min(shifts):.1f} to {max(shifts):.1f} px from the foe's place of that step (0 wanted; tried {SEARCH} px each way).", DIM),
        ("NOT MEASURED: how it reads. Under each cell: step, tick, the share of the mark the painter lays, the tint, and on whole cells the shift at which the tint is greatest.", DIM),
    ]
    lines, font, top = head_of(head_lines, width, size=15, lead=19, top=14)
    small = ImageFont.truetype(FONT, 11)
    bold = ImageFont.truetype(BOLD, 12)
    height = top + len(rows) * (CUT + NOTE + GAP) + 10
    leaf = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(leaf)
    for i, (text, ink, y) in enumerate(lines):
        d.text((16, y), text, fill=ink, font=ImageFont.truetype(BOLD, 15) if i == 0 else font)
    y = top
    for r in rows:
        d.text((16, y + 4), r['words'].upper(), fill=INK, font=bold)
        d.text((16, y + 22), f"mark {r['id']}", fill=DIM, font=small)
        d.text((16, y + 36), 'stood its whole life' if r['whole'] else f"listed {r['listed']} of its {r['life']} ticks", fill=DIM, font=small)
        d.text((16, y + 50), '(the one mark of the ride that did)' if r['whole'] else '(its foe went first)', fill=DIM, font=small)
        for i, c in enumerate(r['cells']):
            x = LABEL + i * (CUT + GAP)
            leaf.paste(c['cut'], (x, y))
            d.text((x, y + CUT + 3), WORDS[c['name']], fill=INK, font=small)
            d.text((x, y + CUT + 16), f"step {c['step']:,}, tick {c['tick']:,}", fill=DIM, font=small)
            d.text((x, y + CUT + 29), f"laid at {c['left']:.2f} of the cap; tint {c['tint']:+.1f}", fill=DIM, font=small)
            if c['bestShift'] is not None:
                d.text((x, y + CUT + 42), f"greatest {c['bestTint']:+.1f} at {c['bestShift'][0]:+d}, {c['bestShift'][1]:+d} px", fill=DIM, font=small)
        y += CUT + NOTE + GAP
    os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - The Wild Hunts mark on the games page, laid, fading and gone, four windows, the page of {head} - main {main_sha} - {width}x{height}.png"
    path = os.path.join(out, name)
    leaf.save(path, optimize=True)
    if os.path.getsize(path) > 2_950_000:
        os.remove(path)
        path = path[:-4] + '.jpg'
        save_under(leaf, path)
    for r in rows:
        for c in r['cells']:
            del c['cut']
    json.dump({'head': head, 'main': main_sha, 'pages': sorted(set(pages)), 'picks': {'CUT': CUT, 'BAND': BAND, 'SEARCH': SEARCH}, 'painter': {'over': over, 'arcs': arcs, 'halfRad': half},
               'listedTicks': lives, 'rows': rows, 'placeShiftPx': [round(min(shifts), 2), round(max(shifts), 2)], 'leaf': os.path.basename(path), 'bytes': os.path.getsize(path)},
              open(os.path.join(out, 'hunt-mark-in-game.measures.json'), 'w'), indent=1)
    print(f"mark sheet: {len(rows)} rows, {sum(len(r['cells']) for r in rows)} cells; place {min(shifts):.1f} to {max(shifts):.1f} px; {os.path.getsize(path)} B  {os.path.basename(path)}")


if __name__ == '__main__':
    main()
