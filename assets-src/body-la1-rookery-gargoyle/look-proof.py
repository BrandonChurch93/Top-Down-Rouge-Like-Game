#!/usr/bin/env python3
"""The look of the Rookery Gargoyle (`enemy_la1_rookery_gargoyle`, EN2-3) before any sheet of keys (the lead's order of
Dec 5, 2026, 3:44 AM MT: "the look in ONE take at the game's size on land 1's floor beside its approved picture
and TO ME before any sheet of keys"). The Siege Sapper's look-proof.py, with this body's name, figure, size row
and count, each figure hung where the take hung it (a flier has no feet on the floor: a figure is laid by the
place of its own box against the first figure's in the take, not by its lowest paint), the main the sheet was made on in its name (MAIN=<the main's short sha>), and the status line.

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     MAIN=<short sha> python3 assets-src/body-la1-rookery-gargoyle/look-proof.py <the newest take under original/> [<an older take> ...]

One sheet (JPEG, quality 92, the legend on the picture). Two rows a window (wide, iPad, upright phone, sideways
phone), every figure at 100 percent of that window on a cut of land 1's painted floor as the game's own window
draws it at the run's first tick (`still.mjs --floor painted`: FLOOR-PAINTED.json), the first row on the palest
place of that window's still and the second on its darkest (the mean linear luminance of every cell-sized cut,
those that touch the knight's stand-in in the middle left out): first the approved figure EN2-3 at the plan's
drawn length of its size row, then every figure of the newest take, left to right as the tool drew them, all
scaled by ONE factor: the one that brings the take's first figure (asked as an unchanged copy of EN2-3) to the
approved figure's length. Under them the wide window's rows again at 300 percent, nearest pixel: the newest
take on both places, then each older take on the palest.

No size is typed: the drawn length is read from the plan's table in src/data (BALANCE-feel, `Drawn length (L)`,
the row Light: among `Size: 1x` regulars the health class picks the row, BALANCE-feel.md l.244; its is Light,
game-plan/ENEMIES-rosters.md l.99), the pixels a L from the
stills' own file. PROVED before the sheet is written: the approved figure's painted length is the plan's within
a pixel in every window; each take holds the count of figures asked; no two figures of the takes are one
picture; the palest place and the darkest are not one. The figures hold no word; the words are the legend's.
"""
import json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

NAME, REF, CLASS = 'Rookery Gargoyle', 'EN2-3', 'Light'
MAIN = os.environ.get('MAIN') or sys.exit('MAIN=<the short sha of the main this tree holds>')
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
ASKED = 7          # the figures the prompt asked for (the approved pose, then the six keys of the wingbeat)
PAD = 10           # px between cells: a picture's own layout
ZOOM = 3
SPECK = 0.02       # a piece smaller than this share of the largest is dust of the tool, not a figure
FOOT = 0.62        # where the first figure's lowest paint hangs down a floor cell, as a share of its height: the sheet's own layout
ROOM = 1.7         # a cell is this many drawn lengths wide and tall
STEP = 0.25        # the cuts searched for the palest and the darkest place lie this share of a cell apart
CLEAR_L = 2.0      # no cut nearer than this many L to the still's middle on both axes: the knight's stand-in and his marks stand there
STILLS = 'out/work/bodies/FLOOR-PAINTED.json'


def luminance(a):
    """The mean linear luminance of a cut (sRGB to linear, Rec. 709 weights)."""
    c = a.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def places(still, side, px_l):
    """The palest and the darkest cut of `side` px of a still of the game's window, the knight's stand-in left out."""
    a = np.asarray(still)
    h, w = a.shape[:2]
    step = max(1, round(side * STEP))
    clear = CLEAR_L * px_l
    rows = []
    for y in range(0, h - side + 1, step):
        for x in range(0, w - side + 1, step):
            if x < w / 2 + clear and x + side > w / 2 - clear and y < h / 2 + clear and y + side > h / 2 - clear:
                continue
            rows.append((luminance(a[y:y + side, x:x + side]), x, y))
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
        fig = Image.fromarray(cut, 'RGBA')
        fig.info['bottom'] = ys.stop   # where its lowest paint lies down the take
        out.append(fig)
    return out


def cell(floor, fig, side, drop=0):
    """A figure hung over a cut of the floor, `drop` px lower than the first figure hangs; the cut tiled where the cell is larger than it."""
    c = Image.new('RGB', (side, side))
    for x in range(0, side, floor.width):
        for y in range(0, side, floor.height):
            c.paste(floor, (x, y))
    c.paste(fig, ((side - fig.width) // 2, round(side * FOOT) + drop - fig.height), fig)
    return c


def row_of(cells):
    row = Image.new('RGB', (sum(c.width for c in cells) + PAD * (len(cells) + 1), max(c.height for c in cells) + 2 * PAD), S.BAND)
    x = PAD
    for c in cells:
        row.paste(c, (x, PAD))
        x += c.width + PAD
    return row


def main():
    takes = sys.argv[1:]
    if not takes:
        sys.exit('Name the newest take under original/, then any older take')
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    upright = approved.height >= approved.width
    figs, kinds = {}, set()
    for take in takes:
        figs[take] = figures(os.path.join(HERE, take))
        print(f'MEASURED {take}: {len(figs[take])} figures, asked {ASKED}; at the tool\'s size: ' + ', '.join(f'{f.width}x{f.height}' for f in figs[take]))
        if len(figs[take]) != ASKED:
            sys.exit(f'STOPPED, no sheet written: {take} holds {len(figs[take])} figures, {ASKED} were asked')
        kinds |= {f.tobytes() for f in figs[take]}
    count = sum(len(f) for f in figs.values())
    print(f'MEASURED the takes: {count} figures, {len(kinds)} different pictures')
    if len(kinds) != count:
        sys.exit('STOPPED, no sheet written: two figures of the takes are one and the same picture')
    drawn_l = plan_length()
    rows, bigs, said, sizes = [], {}, [], {}
    for w, words in S.WINDOWS.items():
        st = stills[w]
        px_l, zoom = st['pxPerL'], st['zoom']
        want = drawn_l * px_l
        side = round(want * ROOM)
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        found, cuts = places(still, side, px_l)
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors = {k: still.crop((x, y, x + side, y + side)) for k, (_, x, y) in found.items()}
        ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, upright, ground, f'{NAME}, {w}')
        scaled, drops = {}, {}
        for take in takes:
            k = want / (figs[take][0].height if upright else figs[take][0].width)
            scaled[take] = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS) for g in figs[take]]
            drops[take] = [round((g.info['bottom'] - figs[take][0].info['bottom']) * k) for g in figs[take]]
        for place in ('palest', 'darkest'):
            cells = [cell(floors[place], ref, side)] + [cell(floors[place], g, side, d) for g, d in zip(scaled[takes[0]], drops[takes[0]])]
            rows.append(row_of(cells))
            if w == 'wide':
                bigs[(takes[0], place)] = cells
        if w == 'wide':
            for take in takes[1:]:
                bigs[(take, 'palest')] = [cell(floors['palest'], ref, side)] + [cell(floors['palest'], g, side, d) for g, d in zip(scaled[take], drops[take])]
        sizes[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'cellPx': side, 'cutsSearched': cuts,
                    'floor': {k: {'atPx': [x, y], 'luminance': lum} for k, (lum, x, y) in found.items()},
                    'still': st['file'], 'stillSha256': st['sha256'],
                    'takePx': {take: [[g.width, g.height] for g in scaled[take]] for take in takes}}
        print(f'MEASURED {w}: {cuts} cuts of {side} px searched; the palest at ({found["palest"][1]}, {found["palest"][2]}) of the still, mean linear luminance {found["palest"][0]:.4f}; the darkest at ({found["darkest"][1]}, {found["darkest"][2]}), {found["darkest"][0]:.4f}')
        said.append(f'{words} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s {want:.1f} px, the approved figure painted {got} px')
    big = [row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in cells]) for cells in bigs.values()]
    width = max(r.width for r in rows + big)
    sheet = Image.new('RGB', (width, sum(r.height for r in rows + big)), S.BAND)
    y = 0
    for r in rows + big:
        sheet.paste(r, (0, y))
        y += r.height
    side_word = 'height' if upright else 'width'
    older = ''.join(f'; then the older take `{t}` on the palest place' for t in takes[1:])
    out = S.legend(sheet, f'{NAME}: the look, take `{takes[0]}`, at the game\'s size on land 1\'s painted floor beside the approved {REF}; main {MAIN}', [
        'ROWS, top to bottom, TWO a window (the first on the palest place of that window\'s floor, the second on its darkest), each at 100 percent of its window: ' + '; '.join(said) + '.',
        f'LAST ROWS: the wide window again at {ZOOM}00 percent, nearest pixel: the take `{takes[0]}` on the palest place, then on the darkest{older}.',
        f'COLUMNS, left to right: the approved {REF} (a cut of the approved sheet EN2, NOT a take); then the {ASKED} figures of the row\'s take as the tool drew them: the first was asked as an unchanged copy of {REF}, the six after it as the keys of its wingbeat (lift wings, reach, downbeat, bottom flex, sweep back, high pause: game-plan/ENEMIES-behaviours.md l.624, the column Flier), each hung where the take hung it against the first.',
        f'SIZE: the plan\'s drawn length of a `Size: 1x` regular of the Light health class is {drawn_l} L, the row {CLASS} (game-plan/BALANCE-feel.md l.236, l.244; game-plan/ENEMIES-rosters.md l.99; read from src/data, not typed), measured along the figure\'s {side_word}; each take is scaled by ONE factor, the one that brings its first figure to that length.',
        'NOT BUILT: generated working pictures laid on the floor by this script; not cut into keys, in no pack, not in the game. NOT DRAWN HERE: its ground shadow and its height over it, which are the code\'s and not yet written (game-plan/ENEMIES-animation.md l.31): the figures lie flat on the floor\'s cut. THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still, the knight\'s stand-in left out.',
        f'MEASURED before this sheet was written: the approved figure\'s painted {side_word} is the plan\'s length within 1 px in every window; each take holds {ASKED} figures of {ASKED} asked, {len(kinds)} different pictures of {count}; in every window the palest place and the darkest are two places.',
        f'THE TAKE is a generated working picture, NOT APPROVED (RECIPE.md of this folder names its model). The tree holds main {MAIN}.',
        STATUS,
    ])
    name = f'Dusk Knight - {NAME} look, take {len(takes)}, at the game size on land 1\'s painted floor beside {REF}, four windows at 100 percent and wide at {ZOOM}00 (main {MAIN}) - {out.width}x{out.height}.jpg'
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    for old in os.listdir(folder):
        if old.startswith(f'Dusk Knight - {NAME} look, take {len(takes)},'):
            os.remove(os.path.join(folder, old))
    size = S.write(out, os.path.join(folder, name))
    json.dump({'takes': takes, 'tree': S.tree(), 'drawnL': drawn_l, 'windows': sizes, 'sheet': name, 'bytes': size},
              open(os.path.join(folder, f'look-measures-take-{len(takes)}.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
