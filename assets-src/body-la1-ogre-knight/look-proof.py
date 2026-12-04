#!/usr/bin/env python3
"""The look of the Ogre-Knight (`enemy_la1_ogre_knight`, EN1-3) before any sheet of keys (the lead's order of
Dec 4, 2026, 7:23 and 7:27 AM MT: "the look first, ONE take a body, at the game's size on land 1's floor beside
its approved cut, and to me before any sheet of keys").

Run: python3 assets-src/body-la1-ogre-knight/look-proof.py <take under original/> [<floors.json of land 1's floor>]

One sheet (JPEG, quality 92, the legend on the picture). A row a window (wide, iPad, upright phone, sideways
phone), every figure at 100 percent of that window on a cut of the game's own floor of land 1 (the cuts the
ring's sheet was laid on: `still.mjs --floor`, then `ring-proof.py floors`): first the approved figure EN1-3 at
the plan's drawn length of its size row, then every figure of the take, left to right as the tool drew them,
all scaled by ONE factor: the one that brings the take's first figure (asked as an unchanged copy of EN1-3) to
the approved figure's length. Under the rows the wide window's row again at 300 percent, nearest pixel.

No size is typed: the drawn length is read from the plan's table in src/data (BALANCE-feel, `Drawn length (L)`,
the row Heavy: a `Size: 1.4x` regular uses the Heavy row, BALANCE-feel.md l.244), the pixels a L from the
floors' own file. PROVED before the sheet is written: the approved figure's painted length is the plan's within
a pixel in every window; the take holds the count of figures asked; no two figures of the take are one picture.
The figures hold no word; the words are the legend's.
"""
import json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

NAME, REF, CLASS = 'Ogre-Knight', 'EN1-3', 'Heavy'
ASKED = 7          # the figures the prompt asked for (the approved pose, then the six keys of the walk)
PAD = 10           # px between cells: a picture's own layout
ZOOM = 3
SPECK = 0.02       # a piece smaller than this share of the largest is dust of the tool, not a figure
FOOT = 0.86        # where the feet stand down a floor cell, as a share of its height: the sheet's own layout
ROOM = 1.5         # a cell is this many drawn lengths wide and tall
# The sideways phone's own cut of the floor holds a piece of the knight's stand-in; it has the upright phone's
# pixels a L and zoom (checked below), so its row stands on the upright phone's cut.
FLOOR_OF = {'phoneSideways': 'phoneUpright'}


def plan_length():
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if 'Drawn length (L)' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index('Drawn length (L)')])
    sys.exit(f'The plan gives no drawn length for {CLASS}')


def figures(path):
    """The figures of a take, left to right: each the box of one piece of paint, with the dust of the tool left out."""
    im = Image.open(path).convert('RGBA')
    a = np.asarray(im)
    lab, n = nd.label(a[..., 3] > 8)
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    keep = [i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)]
    out = []
    for i in sorted(keep, key=lambda i: boxes[i][1].start):
        ys, xs = boxes[i]
        cut = a[ys, xs].copy()
        cut[lab[ys, xs] != i + 1] = 0
        out.append(Image.fromarray(cut, 'RGBA'))
    return out


def cell(floor, fig, side):
    """A figure standing on a cut of the floor, the cut tiled where the cell is larger than it."""
    c = Image.new('RGB', (side, side))
    for x in range(0, side, floor.width):
        for y in range(0, side, floor.height):
            c.paste(floor, (x, y))
    c.paste(fig, ((side - fig.width) // 2, round(side * FOOT) - fig.height), fig)
    return c


def row_of(cells):
    row = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) + 1), max(c.height for c in cells) + 2 * PAD), S.BAND)
    x = PAD
    for c in cells:
        row.paste(c, (x, PAD))
        x += c.width + PAD
    return row


def main():
    take = sys.argv[1]
    floors = json.load(open(sys.argv[2] if len(sys.argv) > 2 else os.path.join(ROOT, 'out/work/bodies/ring-floors/floors.json')))
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    upright = approved.height >= approved.width
    figs = figures(os.path.join(HERE, take))
    print(f'MEASURED {take}: {len(figs)} figures, asked {ASKED}; at the tool\'s size: ' + ', '.join(f'{f.width}x{f.height}' for f in figs))
    if len(figs) != ASKED:
        sys.exit(f'STOPPED, no sheet written: the take holds {len(figs)} figures, {ASKED} were asked')
    kinds = {f.tobytes() for f in figs}
    print(f'MEASURED {take}: {len(figs)} figures, {len(kinds)} different pictures')
    if len(kinds) != len(figs):
        sys.exit('STOPPED, no sheet written: two figures of the take are one and the same picture')
    drawn_l = plan_length()
    first = figs[0].height if upright else figs[0].width
    rows, said, sizes = [], [], {}
    for w, words in S.WINDOWS.items():
        f = floors[w]['land1']
        px_l, zoom = f['pxPerL'], f['zoom']
        want = drawn_l * px_l
        lent = floors[FLOOR_OF.get(w, w)]['land1']
        if round(lent['pxPerL'], 2) != round(px_l, 2) or lent['zoom'] != zoom:
            sys.exit(f'STOPPED, no sheet written: the floor lent to {w} is cut at another size')
        floor = Image.open(os.path.join(ROOT, lent['file'])).convert('RGB')
        ground = tuple(int(v) for v in np.asarray(floor).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, upright, ground, f'{NAME}, {w}')
        k = want / first
        scaled = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS) for g in figs]
        side = round(want * ROOM)
        cells = [cell(floor, ref, side)] + [cell(floor, g, side) for g in scaled]
        rows.append(row_of(cells))
        sizes[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'takePx': [[g.width, g.height] for g in scaled]}
        said.append(f'{words} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s {want:.1f} px, the approved figure painted {got} px')
        if w == 'wide':
            big = row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in cells])
    width = max(r.width for r in rows + [big])
    sheet = Image.new('RGB', (width, sum(r.height for r in rows) + big.height), S.BAND)
    y = 0
    for r in rows + [big]:
        sheet.paste(r, (0, y))
        y += r.height
    side_word = 'height' if upright else 'width'
    out = S.legend(sheet, f'{NAME}: the look, ONE take, at the game\'s size on land 1\'s floor beside the approved {REF}', [
        'ROWS, top to bottom, each at 100 percent of its window: ' + '; '.join(said) + f'. LAST ROW: the wide window\'s row again at {ZOOM}00 percent, nearest pixel.',
        f'COLUMNS, left to right: the approved {REF} (a cut of the approved sheet EN1, NOT a take); then the {ASKED} figures of the take `{take}` as the tool drew them: the first was asked as an unchanged copy of {REF}, the six after it as the keys of the walk (contact, weight down, passing, and the same three on the other leg).',
        f'SIZE: the plan\'s drawn length of a `Size: 1.4x` regular is {drawn_l} L, the row {CLASS} (game-plan/BALANCE-feel.md l.238, l.244; read from src/data, not typed), measured along the figure\'s {side_word}; the take is scaled by ONE factor, the one that brings its first figure to that length.',
        'NOT BUILT: a generated working picture laid on the floor by this script; not cut into keys, in no pack, not in the game. The floor is the game\'s own as it stands today, the scene\'s unpainted stand-in floor (a cut of the dev page\'s still of land 1; the sideways phone\'s row stands on the upright phone\'s cut, the same pixels a L).',
        f'MEASURED before this sheet was written: the approved figure\'s painted {side_word} is the plan\'s length within 1 px in every window; the take holds {len(figs)} figures of {ASKED} asked, {len(kinds)} different pictures.',
    ])
    name = f'Dusk Knight - {NAME} look, one take, at the game size on land 1\'s floor beside {REF}, four windows at 100 percent and wide at {ZOOM}00 - {out.width}x{out.height}.jpg'
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(f'Dusk Knight - {NAME} look, one take'):
            os.remove(os.path.join(folder, old))
    size = S.write(out, os.path.join(folder, name))
    json.dump({'take': take, 'tree': S.tree(), 'drawnL': drawn_l, 'windows': sizes, 'sheet': name, 'bytes': size},
              open(os.path.join(folder, 'look-measures.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
