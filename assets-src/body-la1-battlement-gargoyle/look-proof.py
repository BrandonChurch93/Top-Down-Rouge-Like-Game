#!/usr/bin/env python3
"""The look of the Battlement Gargoyle (`enemy_la1_battlement_gargoyle`, the Skylord of Borderland Keep, EN5-1)
before any sheet of keys (the lead's order of Dec 5, 2026, 3:44 AM MT: "the look in ONE take at the game's size
on land 1's floor beside its approved picture and TO ME before any sheet of keys"). The Rookery Gargoyle's
look-proof.py (its `places`, `row_of`, `luminance` are used as they stand), with this body's name, figure, size
row and count, and two things of its own: the loose rubble that falls from the carried block is laid back onto
the figure it falls from, and the length is measured along the figure's WIDTH (the wing's tip to the beak),
whatever the picture's height with the block hanging under it.

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     MAIN=<short sha> python3 assets-src/body-la1-battlement-gargoyle/look-proof.py <the newest take under original/>

Sheets (JPEG, quality 92, the legend on each; a part a file under the limit). Part 1: two rows a window (wide,
iPad, upright phone, sideways phone), every figure at 100 percent of that window on a cut of land 1's painted
floor as the game's own window draws it at the run's first tick (FLOOR-PAINTED.json), the first row on the
palest place of that window's still and the second on its darkest: first the approved figure EN5-1 at the plan's
drawn length of its size row, then every figure of the take, left to right as the tool drew them, all scaled by
ONE factor: the one that brings the take's first figure (asked as an unchanged copy of EN5-1) to the approved
figure's length. Part 2: the wide window's two rows again at ZOOM times, nearest pixel.

No size is typed: the drawn length is read from the plan's table in src/data (BALANCE-feel, `Drawn length (L)`,
the row Boss, game-plan/BALANCE-feel.md l.241), the pixels a L from the stills' own file. FOOT, ROOM, PAD, ZOOM
and SPECK are the sheet's own layout. PROVED before a sheet is written: the approved figure's painted width is
the plan's within a pixel in every window; the take holds the count of figures asked; no two figures are one
picture; the palest place and the darkest are not one. The figures hold no word; the words are the legend's.
"""
import importlib.util, json, os, sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402

_spec = importlib.util.spec_from_file_location('rookery_look', os.path.join(HERE, '..', 'body-la1-rookery-gargoyle', 'look-proof.py'))
R = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(R)

NAME, REF, CLASS = 'Battlement Gargoyle', 'EN5-1', 'Boss'
MAIN, STATUS, STILLS, PAD = R.MAIN, R.STATUS, R.STILLS, R.PAD
ASKED = 4          # the figures the prompt asked for (the approved pose, then three keys of the hover's wingbeat)
ZOOM = 3
SPECK = 0.1        # a piece smaller than this share of the largest is no figure: rubble, laid back on the figure nearest to it
FOOT = 0.92        # where the first figure's lowest paint hangs down a floor cell, as a share of its height
ROOM = 1.6         # a cell is this many drawn lengths wide and tall


def plan_length():
    R.CLASS = CLASS
    return R.plan_length()


def figures(path):
    """The figures of a take, left to right, each with the loose rubble nearest to it; the lowest paint of each down the take."""
    a = np.asarray(Image.open(path).convert('RGBA'))
    lab, n = nd.label(a[..., 3] > 8)
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    figs = sorted([i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)], key=lambda i: boxes[i][1].start)
    keep = {i: lab == i + 1 for i in figs}
    loose = {i: 0 for i in figs}
    for j, s in enumerate(boxes):
        if j in figs:
            continue
        my, mx = (s[0].start + s[0].stop) / 2, (s[1].start + s[1].stop) / 2
        near = min(figs, key=lambda f: max(boxes[f][1].start - mx, mx - boxes[f][1].stop, 0) + max(boxes[f][0].start - my, my - boxes[f][0].stop, 0))
        keep[near] |= lab == j + 1
        loose[near] += 1
    out = []
    for i in figs:
        ys, xs = np.where(keep[i].any(1))[0], np.where(keep[i].any(0))[0]
        y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        cut = a[y0:y1, x0:x1].copy()
        cut[~keep[i][y0:y1, x0:x1]] = 0
        fig = Image.fromarray(cut, 'RGBA')
        fig.info.update({'bottom': int(y1), 'loose': loose[i]})
        out.append(fig)
    return out


def cell(floor, fig, side, drop=0):
    c = Image.new('RGB', (side, side))
    for x in range(0, side, floor.width):
        for y in range(0, side, floor.height):
            c.paste(floor, (x, y))
    top = round(side * FOOT) + drop - fig.height
    if top < 0 or fig.width > side or round(side * FOOT) + drop > side:
        sys.exit(f'STOPPED, no sheet written: a figure of {fig.width}x{fig.height} does not fit its cell of {side} px')
    c.paste(fig, ((side - fig.width) // 2, top), fig)
    return c


def stack(rows):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height
    return out


def main():
    takes = sys.argv[1:]
    if len(takes) != 1:
        sys.exit('Name the take under original/')
    take = takes[0]
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    figs = figures(os.path.join(HERE, take))
    print(f'MEASURED {take}: {len(figs)} figures, asked {ASKED}; at the tool\'s size, with their rubble: ' + ', '.join(f'{f.width}x{f.height} ({f.info["loose"]} loose)' for f in figs))
    if len(figs) != ASKED:
        sys.exit(f'STOPPED, no sheet written: {take} holds {len(figs)} figures, {ASKED} were asked')
    kinds = {f.tobytes() for f in figs}
    if len(kinds) != len(figs):
        sys.exit('STOPPED, no sheet written: two figures of the take are one and the same picture')
    drawn_l = plan_length()
    rows, bigs, said, sizes = [], [], [], {}
    for w, words in S.WINDOWS.items():
        st = stills[w]
        px_l, zoom = st['pxPerL'], st['zoom']
        want = drawn_l * px_l
        side = round(want * ROOM)
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        found, cuts = R.places(still, side, px_l)
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors = {k: still.crop((x, y, x + side, y + side)) for k, (_, x, y) in found.items()}
        ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
        # along the WIDTH: the wing's tip to the beak (upright False), whatever the height with the block
        ref, got = S.at_length(approved, want, False, ground, f'{NAME}, {w}')
        k = want / figs[0].width
        scaled = [g.resize((max(1, round(g.width * k)), max(1, round(g.height * k))), Image.LANCZOS) for g in figs]
        drops = [round((g.info['bottom'] - figs[0].info['bottom']) * k) for g in figs]
        for place in ('palest', 'darkest'):
            cells = [cell(floors[place], ref, side)] + [cell(floors[place], g, side, d) for g, d in zip(scaled, drops)]
            rows.append(R.row_of(cells))
            if w == 'wide':
                bigs.append(R.row_of([c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST) for c in cells]))
        sizes[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'approvedTallPx': ref.height, 'cellPx': side, 'cutsSearched': cuts,
                    'floor': {k: {'atPx': [x, y], 'luminance': lum} for k, (lum, x, y) in found.items()},
                    'still': st['file'], 'stillSha256': st['sha256'], 'takePx': [[g.width, g.height] for g in scaled]}
        print(f'MEASURED {w}: the plan\'s {want:.1f} px; the approved figure painted {got} px wide and {ref.height} px tall with its block; the take\'s figures ' + ', '.join(f'{g.width}x{g.height}' for g in scaled))
        said.append(f'{words} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s {want:.1f} px, the approved figure painted {got} px wide ({ref.height} px tall with its block)')
    lines = [
        'ROWS of part 1, top to bottom, TWO a window (the first on the palest place of that window\'s floor, the second on its darkest), each at 100 percent of its window: ' + '; '.join(said) + f'. PART 2: the wide window again at {ZOOM}00 percent, nearest pixel, the palest place then the darkest.',
        f'COLUMNS, left to right: the approved {REF} (a cut of the approved sheet EN5 with the rubble that falls from its block, NOT a take); then the {ASKED} figures of the take as the tool drew them: the first was asked as an unchanged copy of {REF}, '
        'the three after it as keys of the hover\'s slow wingbeat (spread, downbeat, recover), the body, the head, the tail and the block held still.',
        f'SIZE, A PICK: the plan\'s drawn length of a boss is {drawn_l} L, the row {CLASS} (game-plan/BALANCE-feel.md l.241; read from src/data, not typed), laid along the figure\'s WIDTH, the wing\'s tip to the beak, as the Rookery Gargoyle\'s is; '
        'the block hangs under that length. The take is scaled by ONE factor, the one that brings its first figure to that length; a figure hangs where the take hung it against the first.',
        'NOT BUILT: a generated working picture laid on the floor by this script; not cut into keys, in no pack, not in the game. NOT DRAWN HERE: its ground shadow and its height over it (the code\'s): the figures lie flat on the floor\'s cut. '
        'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202).',
        f'MEASURED before this sheet was written: the approved figure\'s painted width is the plan\'s length within 1 px in every window; the take holds {ASKED} figures of {ASKED} asked, no two one picture; in every window the palest place and the darkest are two places.',
        f'THE TAKE is a generated working picture, NOT APPROVED (RECIPE.md of this folder names its model). The tree holds main {MAIN}.',
        STATUS,
    ]
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    stem = f'Dusk Knight - {NAME} look, take 1, at the game size on land 1\'s painted floor beside {REF}'
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    written = []
    for n, (body, what) in enumerate([(stack(rows), 'four windows at 100 percent'), (stack(bigs), f'wide at {ZOOM}00 percent')], 1):
        out = S.legend(body, f'{NAME}: the look, take `{take}`, at the game\'s size on land 1\'s painted floor beside the approved {REF}; {what} (part {n} of 2); main {MAIN}', lines)
        name = f'{stem}, {what}, part {n} of 2 (main {MAIN}) - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(folder, name))
        written.append({'name': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'take': take, 'tree': S.tree(), 'drawnL': drawn_l, 'windows': sizes, 'sheets': written}, open(os.path.join(folder, 'look-measures-take-1.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
