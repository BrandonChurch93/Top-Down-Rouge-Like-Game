#!/usr/bin/env python3
"""The Carrion Crow-Swarm's LOOK: one take at the game's size on land 1's painted floor beside the approved EN2-4,
and the approved flock laid as the rules form a sweep.

Run from the repo's root, after the floor's stills are made
(node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted):
  MAIN=<the main the tree holds> FLOOR_MAIN=<the main it held when the floor's stills were made> python3 assets-src/body-la1-carrion-crow-swarm/look-proof.py original/t1_look.png

The lead's order of Dec 5, 2026, 3:44 AM MT: "the look in ONE take at the game's size on land 1's floor beside its
approved picture and TO ME before any sheet of keys". A body of this event is ONE FLOCK (game-plan/ENEMIES-rosters.md
l.107, "Size: 1x per flock unit ... Fodder health"; l.108, "flock of nine"), and a sweep is many such bodies
(game-plan/BALANCE.md l.325, the stampede's size; src/sim/director/sweep.ts, planSweep: ranks abreast over the
lane's width, a body a place).

PARTS 1 and 2: every window (wide, iPad, upright phone, sideways phone) has two rows, on the palest and the darkest
place of that window's floor; a row holds the approved figure at the plan's drawn length of its size row, then
every figure of the take, all scaled by ONE factor. Part 2 is the wide window at 300 percent.
PART 3: the approved figure laid once a body where planSweep lays a sweep's bodies, heading right, for the
smallest and the largest sweep of the plan, on the wide window's floor at 100 and at 300 percent and on the
upright phone's at 100 percent.

No size is typed: the drawn length and the body's radius are read from the plan's table in src/data (BALANCE-feel,
the row Fodder, game-plan/BALANCE-feel.md l.235), the lane's width from the card's Strike (src/data/enemy-cards.json,
"Crow Sweep, Carrion Crow-Swarm event only", its first length; ENEMIES-behaviours.md l.117), the sweep's sizes from the
setting ev_stampede_size, the pixels a L from the stills' own file. REACH, ROOM, FOOT, EDGE, ONE_BIRD and ZOOM are the
sheet's own layout.
"""
import importlib.util, json, os, subprocess, sys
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

NAME, REF, CLASS = 'Carrion Crow-Swarm', 'EN2-4', 'Fodder'
CARD = 'Crow Sweep, Carrion Crow-Swarm event only'
MAIN, STATUS, STILLS = R.MAIN, R.STATUS, R.STILLS
ASKED = 4          # the figures the prompt asked for (the approved flock, then the three keys of the strike's wingbeat)
ZOOM = 3
REACH = 14         # pieces of paint nearer than twice this (at the tool's size) are one flock
SPECK = 0.1        # a grown piece smaller than this share of the largest is no flock
FOOT = 0.8         # where the first figure's lowest paint hangs down a floor cell, as a share of its height
ROOM = 2.0         # a cell is this many drawn lengths wide and tall
EDGE = 0.5         # the floor shown round a sweep, in drawn lengths
ONE_BIRD = 3       # the approved flock at this many times the plan's length shows one crow at about that length (by eye)
FLOOR_MAIN = os.environ.get('FLOOR_MAIN') or sys.exit('FLOOR_MAIN=<the short sha of the main the tree held when the floor\'s stills were made>')


def table_row(column):
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for table in t['tables']:
        head = table['header']
        if column in head and 'Enemy class' in head:
            for row in table['rows']:
                if row[0] == CLASS:
                    return float(row[head.index(column)])
    sys.exit(f'The plan gives no {column} for {CLASS}')


def lane_width():
    for card in json.load(open(os.path.join(ROOT, 'src/data/enemy-cards.json')))['cards']:
        if card['heading'] == CARD:
            for m in card['fields']['Strike']['measures']:
                if m['unit'] == 'L':
                    return float(m['value'])
    sys.exit(f'The card "{CARD}" names no lane width')


def sweep_sizes():
    v = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['ev_stampede_size']['value']
    return int(v['from']), int(v['to'])


def figures(path):
    """The flocks of a take, left to right: what the alpha grown by REACH joins is one flock."""
    a = np.asarray(Image.open(path).convert('RGBA'))
    paint = a[..., 3] > 8
    lab, n = nd.label(nd.binary_dilation(paint, iterations=REACH))
    boxes = nd.find_objects(lab)
    sizes = [int((lab[s] == i + 1).sum()) for i, s in enumerate(boxes)]
    figs = sorted([i for i, c in enumerate(sizes) if c >= SPECK * max(sizes)], key=lambda i: boxes[i][1].start)
    out = []
    for i in figs:
        keep = (lab == i + 1) & paint
        ys, xs = np.where(keep.any(1))[0], np.where(keep.any(0))[0]
        y0, y1, x0, x1 = ys[0], ys[-1] + 1, xs[0], xs[-1] + 1
        cut = a[y0:y1, x0:x1].copy()
        cut[~keep[y0:y1, x0:x1]] = 0
        fig = Image.fromarray(cut, 'RGBA')
        fig.info.update({'bottom': int(y1), 'pieces': int(nd.label(keep)[1])})
        out.append(fig)
    return out


def tiled(floor, w, h):
    c = Image.new('RGB', (w, h))
    for x in range(0, w, floor.width):
        for y in range(0, h, floor.height):
            c.paste(floor, (x, y))
    return c


def cell(floor, fig, side, drop=0):
    c = tiled(floor, side, side)
    top = round(side * FOOT) + drop - fig.height
    if top < 0 or fig.width > side or round(side * FOOT) + drop > side:
        sys.exit(f'STOPPED, no sheet written: a figure of {fig.width}x{fig.height} does not fit its cell of {side} px')
    c.paste(fig, ((side - fig.width) // 2, top), fig)
    return c


def sweep(still, fig, px_l, size, width_l, r_l, drawn_l):
    """A sweep of `size` bodies heading right as planSweep lays them (src/sim/director/sweep.ts): `columns` abreast
    over the lane's width, a rank every two radii behind the head row; each body's picture stands with its middle
    on the body's place. The floor is the still's own middle band, cut whole (not tiled)."""
    columns = max(1, int(width_l // (2 * r_l)))
    ranks = (size - 1) // columns + 1
    w = round((ranks * 2 * r_l + drawn_l + 2 * EDGE * drawn_l) * px_l)
    h = round((width_l + 2 * EDGE * drawn_l) * px_l)
    if w > still.width or h > still.height:
        sys.exit(f'STOPPED, no sheet written: a sweep of {size} needs {w}x{h} px of a still of {still.width}x{still.height}')
    x0, y0 = (still.width - w) // 2, still.height - h  # the still's lowest band: the knight's stand-in stands at its middle
    out = still.crop((x0, y0, x0 + w, y0 + h))
    head_x = w - (EDGE * drawn_l + drawn_l / 2) * px_l
    spots = []
    for i in range(size):
        across = (i % columns + 0.5) * (width_l / columns) - width_l / 2
        along = (i // columns) * 2 * r_l
        spots.append((h / 2 + across * px_l, head_x - along * px_l))
    for cy, cx in sorted(spots):  # the body lower down the screen is drawn later, over the one above
        out.paste(fig, (round(cx - fig.width / 2), round(cy - fig.height / 2)), fig)
    return out, columns, ranks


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
    print(f'MEASURED {take}: {len(figs)} figures, asked {ASKED}; at the tool\'s size: ' + ', '.join(f'{f.width}x{f.height} ({f.info["pieces"]} pieces)' for f in figs))
    if len(figs) != ASKED:
        sys.exit(f'STOPPED, no sheet written: {take} holds {len(figs)} figures, {ASKED} were asked')
    if len({f.tobytes() for f in figs}) != len(figs):
        sys.exit('STOPPED, no sheet written: two figures of the take are one and the same picture')
    drawn_l, r_l, width_l = table_row('Drawn length (L)'), table_row('Body radius (L)'), lane_width()
    small, large = sweep_sizes()
    rows, bigs, flocks, said, sizes, flock_said = [], [], [], [], {}, []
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
        print(f'MEASURED {w}: the plan\'s {want:.1f} px; the approved flock painted {got} px wide and {ref.height} px tall; the take\'s figures ' + ', '.join(f'{g.width}x{g.height}' for g in scaled))
        said.append(f'{words} ({px_l:.2f} px a L, zoom {zoom:.2f}): the plan\'s {want:.1f} px, the approved flock painted {got} px wide and {ref.height} px tall')
        if w in ('wide', 'phoneUpright'):
            for size in (small, large):
                pic, columns, ranks = sweep(still, ref, px_l, size, width_l, r_l, drawn_l)
                flocks.append(R.row_of([pic]))
                flock_said.append(f'{words}, {size} bodies ({columns} abreast, {ranks} ranks), {pic.width}x{pic.height} px at 100 percent')
                sizes[w][f'sweep{size}'] = {'columns': columns, 'ranks': ranks, 'px': [pic.width, pic.height]}
                if w == 'wide':
                    flocks.append(R.row_of([pic.resize((pic.width * ZOOM, pic.height * ZOOM), Image.NEAREST)]))
                    flock_said.append(f'the same at {ZOOM}00 percent, nearest pixel')
        if w == 'wide':
            big, _ = S.at_length(approved, want * ONE_BIRD, False, ground, f'{NAME} at {ONE_BIRD} lengths, {w}')
            room = round(want * ONE_BIRD * 1.2)
            one_bird = R.row_of([cell(floors[place], big, room) for place in ('palest', 'darkest')])
    birds = round(drawn_l * stills['wide']['pxPerL'] / ONE_BIRD)
    made = subprocess.run(['date', '-d', f'@{int(os.path.getmtime(os.path.join(ROOT, STILLS)))}', '+%b %-d, %Y, %-I:%M %p'], env={**os.environ, 'TZ': 'America/Boise'}, capture_output=True, text=True, check=True).stdout.strip()
    common = [
        f'SIZE: a body of this event is ONE FLOCK of nine crows (game-plan/ENEMIES-rosters.md l.107, "Size: 1x per flock unit ... Fodder health"; l.108): the plan\'s drawn length of the row {CLASS} is {drawn_l} L (game-plan/BALANCE-feel.md l.235; read from src/data, not typed), '
        f'laid along the flock\'s WIDTH, the hindmost feather to the leading beak. A PICK: along the width, as the fliers\'. By it one crow is about a third of that length (about {birds} px at the wide window; by eye, not measured).',
        'NOT BUILT: a generated working picture and the approved cut laid on the floor by this script; not cut into keys, in no pack, not in the game. NOT DRAWN HERE: the lane\'s mark, the edge marker, a shadow, a height over the ground (the plan names none for this body). '
        f'THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202); its stills were made when this branch held main {FLOOR_MAIN} ({made} MT) and NOT again since.',
        f'THE TAKE is a generated working picture, NOT APPROVED (RECIPE.md of this folder names its model). The tree holds main {MAIN}.',
        STATUS,
    ]
    looks = [
        'ROWS, top to bottom, TWO a window (the first on the palest place of that window\'s floor, the second on its darkest), each at 100 percent of its window: ' + '; '.join(said) + f'. PART 2: the wide window again at {ZOOM}00 percent, nearest pixel, the palest place then the darkest.',
        f'COLUMNS, left to right: the approved {REF} (a cut of the approved sheet EN2, NOT a take); then the {ASKED} figures of the take as the tool drew them: the first was asked as an unchanged copy of {REF}, '
        'the three after it as the keys of the strike\'s wingbeat (burst, flat, upsweep; ENEMIES-behaviours.md l.117), every crow in its place and only the wings moving. The take is scaled by ONE factor, the one that brings its first figure to the plan\'s length.',
        f'MEASURED before this sheet was written: the approved flock\'s painted width is the plan\'s length within 1 px in every window; the take holds {ASKED} figures of {ASKED} asked, no two one picture; in every window the palest place and the darkest are two places.',
    ]
    sweeps = [
        f'A SWEEP AS THE RULES FORM IT (src/sim/director/sweep.ts, planSweep, read and laid again by this script, NOT run): the lane {width_l} L wide (the card\'s Strike, ENEMIES-behaviours.md l.117), bodies of radius {r_l} L abreast over it, a rank every two radii behind the head row; '
        f'the smallest sweep and the largest of the plan ({small} to {large} bodies, the setting ev_stampede_size; BALANCE.md l.325). Heading right. EVERY BODY IS THE APPROVED {REF}, at the plan\'s length, its middle on the body\'s place; a body lower down the screen lies over the one above.',
        'ROWS, top to bottom: ' + '; '.join(flock_said) + '. The floor of each is the lowest band of that window\'s still, cut whole.',
        f'THE LAST ROW, NOT the plan\'s size and NOT built: the approved {REF} at {ONE_BIRD} times the plan\'s length, wide window, 100 percent, on the palest place and the darkest (the floor\'s cut tiled): what ONE crow looks like when one crow, and not nine, is as long as the plan\'s {drawn_l} L (a crow is about a third of the flock\'s width, by eye). It is here for the question of how many crows a body is.',
    ]
    flocks.append(one_bird)
    folder = os.path.join(HERE, 'proof')
    os.makedirs(folder, exist_ok=True)
    stem = f'Dusk Knight - {NAME} look, take 1, at the game size on land 1\'s painted floor beside {REF}'
    for old in os.listdir(folder):
        if old.startswith(stem):
            os.remove(os.path.join(folder, old))
    written = []
    parts = [(stack(rows), 'four windows at 100 percent', looks), (stack(bigs), f'wide at {ZOOM}00 percent', looks), (stack(flocks), 'a sweep of flocks as the rules form it', sweeps)]
    for n, (body, what, lines) in enumerate(parts, 1):
        out = S.legend(body, f'{NAME}: the look, take `{take}`, at the game\'s size on land 1\'s painted floor beside the approved {REF}; {what} (part {n} of {len(parts)}); main {MAIN}', lines + common)
        name = f'{stem}, {what}, part {n} of {len(parts)} (main {MAIN}, floor of {FLOOR_MAIN}) - {out.width}x{out.height}.jpg'
        size = S.write(out, os.path.join(folder, name))
        written.append({'name': name, 'bytes': size})
        print(f'{name}  {size} bytes')
    json.dump({'take': take, 'tree': S.tree(), 'main': MAIN, 'floorMain': FLOOR_MAIN, 'floorMade': made, 'drawnL': drawn_l, 'radiusL': r_l, 'laneL': width_l, 'sweep': [small, large], 'windows': sizes, 'sheets': written},
              open(os.path.join(folder, 'look-measures-take-1.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
