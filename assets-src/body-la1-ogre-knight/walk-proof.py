#!/usr/bin/env python3
"""A take of the Ogre-Knight's walk BEFORE IT IS CUT, played key by key at the plan's rate at the game's size
(the lead's order of Dec 4, 2026, 9:36 AM MT: "BEFORE IT IS CUT: the six keys played in their order at the
plan's rate (7.5 ticks a key) on the floor at the game's size, as a strip of ticks or a short clip by script,
with the heights above the feet's line printed; a rise of more than 4 px of 84 between any two keys is a hop").

Run: node src/world/bodies/dev/still.mjs --seed 20261202 --floor painted
     python3 assets-src/body-la1-ogre-knight/walk-proof.py original/t3_move.png

The take is parted, scaled by its first figure and set on the keys' canvas by cut-keys.py's own `cut` IN MEMORY:
nothing is written under keys/. One sheet (JPEG, quality 92, the legend on it): the approved EN1-3 standing at
the plan's length, then two turns of the walk, a cell a key at the tick its key begins, the wide window and the
upright phone on the palest and the darkest place of land 1's painted floor at 100 percent; then one turn of the
wide window at 300 percent, nearest pixel, and under it the walk as it is cut today (keys/move-*.png) the same
way, to set the two side by side. A white hairline of the sheet's own lies at the standing figure's top.
MEASURED and printed on the sheet: every key's painted height above the feet's line in both windows, the
largest rise between any two keys, and whether that is a hop by the lead's measure; how many pixels part each
key from the next at the wide window (two keys that are one picture stop the script), and each key from the
same key of the other leg (a small number says the two halves of the turn are one and the legs do not swap).
No size is typed: the lengths are read as in keys-proof.py; HOP is the lead's measure of a sheet, not a value
of the game.
"""
import importlib.util, json, os, sys
from PIL import Image, ImageDraw
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S   # noqa: E402
import differ       # noqa: E402


def load(name):
    spec = importlib.util.spec_from_file_location(name.replace('-', '_'), os.path.join(HERE, name + '.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


look, cutter, kp = load('look-proof'), load('cut-keys'), load('keys-proof')
NAME, REF = look.NAME, look.REF
SHOWN, ZOOM, TURNS, MARGIN = kp.SHOWN, look.ZOOM, kp.TURNS, kp.MARGIN
HOP = 4 / 84        # the lead, Dec 4, 2026, 9:36 AM MT: "a rise of more than 4 px of 84 between any two keys is a hop"
LINE = (255, 255, 255)


def main():
    take = sys.argv[1]
    sheet = os.path.basename(take)
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    cv, ref_h = spec['canvas'], spec['reference']['heightPx']
    walk_keys, per_s = kp.walk_rate()
    names = ['cal'] + [f'move-{i + 1}' for i in range(walk_keys)]
    cut, bad = cutter.cut(spec, sheet, names)
    if bad or len(cut) != walk_keys:
        sys.exit(f'STOPPED, no sheet written: {sheet} gives {len(cut)} keys of {walk_keys}')
    new = {n: c for n, c, _ in cut}
    facts = {n: f for n, _, f in cut}
    old = {n: Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA') for n in new}
    old_sheet = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']['move-1']['sheet']
    order = list(new)
    hz = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))['sim_step_hz']['value']
    begins = [int(np.ceil(k * hz / per_s)) for k in range(walk_keys * TURNS)]
    drawn_l = look.plan_length()
    stills = {st['window']: st for st in json.load(open(os.path.join(ROOT, look.STILLS)))['stills']}
    approved = S.trimmed(Image.open(os.path.join(HERE, 'passed-in', f'{REF}-crop-alpha.png')))
    boxes = [f['box'] for f in facts.values()] + [json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys'][n]['box'] for n in order]
    m = round(MARGIN * ref_h)
    box = (max(0, min(b[0] for b in boxes) - m), max(0, min(b[1] for b in boxes) - m), min(cv['width'], max(b[0] + b[2] for b in boxes) + m), min(cv['height'], cv['footY'] + m))
    rows, big, said, measures, hop_any = [], [], [], {}, False
    for w in SHOWN:
        st = stills[w]
        px_l, zoom = st['pxPerL'], st['zoom']
        want = drawn_l * px_l
        k = want / ref_h
        cw, ch = round((box[2] - box[0]) * k), round((box[3] - box[1]) * k)
        ax, ay = round((cv['footX'] - box[0]) * k), round((cv['footY'] - box[1]) * k)
        still = Image.open(os.path.join(ROOT, st['file'])).convert('RGB')
        found, _ = look.places(still, max(cw, ch), px_l)
        if found['palest'][1:] == found['darkest'][1:] or not found['palest'][0] > found['darkest'][0]:
            sys.exit(f'STOPPED, no sheet written: {w}: the palest place and the darkest are one')
        floors = {p: still.crop((x, y, x + cw, y + ch)) for p, (_, x, y) in found.items()}
        ground = tuple(int(v) for v in np.asarray(floors['palest']).reshape(-1, 3).mean(axis=0))
        ref, got = S.at_length(approved, want, True, ground, f'{NAME}, {w}')

        def small(keys):
            out, tops = {}, []
            for n in order:
                c = keys[n].crop(box).resize((cw, ch), Image.LANCZOS)
                out[n] = c
                tops.append(int(ay - np.where((np.asarray(c)[..., 3] > 24).sum(axis=1) > 0)[0][0]))
            return out, tops

        def cell(place, fig=None):
            c = floors[place].copy()
            if fig is None:
                c.paste(ref, (ax - ref.width // 2, ay - ref.height), ref)
            else:
                c.paste(fig, (0, 0), fig)
            ImageDraw.Draw(c).line([(0, ay - got), (cw, ay - got)], fill=LINE, width=1)
            return c

        s_new, t_new = small(new)
        s_old, t_old = small(old)
        rise, was = max(t_new) - min(t_new), max(t_old) - min(t_old)
        hop = rise > HOP * want
        hop_any = hop_any or hop
        measures[w] = {'pxPerL': px_l, 'zoom': zoom, 'planPx': round(want, 1), 'approvedPx': got, 'takePx': t_new, 'risePx': rise, 'hopOverPx': round(HOP * want, 2), 'hop': hop,
                       'asCutPx': t_old, 'asCutRisePx': was, 'floor': {p: {'atPx': [x, y], 'luminance': lum} for p, (lum, x, y) in found.items()}}
        print(f'MEASURED {w}: the take\'s keys {t_new} px above the feet\'s line, the largest rise between two keys {rise} px; a hop is more than {HOP * want:.1f} px: {"A HOP" if hop else "no hop"}. As cut today ({old_sheet}): {t_old}, {was} px')
        said.append(f'{S.WINDOWS[w]} ({px_l:.2f} px a L, zoom {zoom:.2f}; the plan\'s {want:.1f} px, the approved figure painted {got} px): {", ".join(str(v) for v in t_new)} px, the largest rise between two keys {rise} px, a hop is more than {HOP * want:.1f} px: {"A HOP" if hop else "NO HOP"}; the walk as cut today: {", ".join(str(v) for v in t_old)} px, {was} px')
        for place in ('palest', 'darkest'):
            rows.append(look.row_of([cell(place)] + [cell(place, s_new[n]) for _ in range(TURNS) for n in order]))
        if w == 'wide':
            up = lambda c: c.resize((c.width * ZOOM, c.height * ZOOM), Image.NEAREST)
            big.append(look.row_of([up(cell('palest'))] + [up(cell('palest', s_new[n])) for n in order]))
            big.append(look.row_of([up(cell('palest'))] + [up(cell('palest', s_old[n])) for n in order]))
            cells = [cell('palest', s_new[n]) for n in order]
            apart = []
            for i in range(walk_keys):
                a, b = cells[i], cells[(i + 1) % walk_keys]
                d = differ.measure(a, b)
                if d[0] == 0:
                    sys.exit(f'STOPPED, no sheet written: the keys {order[i]} and {order[(i + 1) % walk_keys]} of the take are one picture')
                apart.append(d[1])
            cells_old = [cell('palest', s_old[n]) for n in order]
            apart_old = [differ.measure(cells_old[i], cells_old[(i + 1) % walk_keys])[1] for i in range(walk_keys)]
            half = walk_keys // 2
            halves = [differ.measure(cells[i], cells[i + half])[1] for i in range(half)]
            halves_old = [differ.measure(cells_old[i], cells_old[i + half])[1] for i in range(half)]
            measures[w]['apart'] = {'take': apart, 'asCut': apart_old, 'takeHalves': halves, 'asCutHalves': halves_old, 'cellPx': [cw, ch], 'seen': differ.SEEN}
            print(f'MEASURED wide: px that part a key from the same key of the other leg (1 from 4, 2 from 5, 3 from 6): the take {halves}; as cut today {halves_old}')
            print(f'MEASURED wide: px that part each key from the next by more than {differ.SEEN} of 255 (the last from the first): the take {apart}; as cut today {apart_old}; a cell is {cw}x{ch}')
            parted = f'HOW FAR ONE KEY IS FROM THE NEXT (wide, 100 percent, a cell of {cw}x{ch} px; pixels that part by more than {differ.SEEN} of 255; key 1 to 2, 2 to 3 ... 6 to 1): the take {", ".join(str(v) for v in apart)}; the walk as cut today {", ".join(str(v) for v in apart_old)}. THE TWO LEGS (key 1 from 4, 2 from 5, 3 from 6, the same measure; a small number says the second half of the turn repeats the first and the legs do not change places): the take {", ".join(str(v) for v in halves)}; the walk as cut today {", ".join(str(v) for v in halves_old)}.'
    n_take = sheet.split('_')[0]
    out = S.legend(kp.stack(rows + big), f'{NAME}: the walk of the take `original/{sheet}` BEFORE IT IS CUT, played key by key at the plan\'s rate, at the game\'s size on land 1\'s painted floor beside the approved {REF} standing', [
        'ROWS, top to bottom, each at 100 percent of its window: ' + '; '.join(f'{S.WINDOWS[w]} on the palest place, then on the darkest' for w in SHOWN) + f'. THEN, at {ZOOM}00 percent, nearest pixel, the wide window on the palest place: one turn of the take; under it one turn of the walk as it is cut today (`{old_sheet}`).',
        f'COLUMNS, left to right: the approved {REF} standing (a cut of the approved sheet EN1, NOT a take); then the walk\'s {walk_keys} keys in the order played, {TURNS} turns: contact, weight down, passing, and the same three on the other leg. A key holds {hz / per_s:g} ticks ({per_s} keys a second at Slow, {hz} ticks a second; game-plan/ENEMIES-behaviours.md, the clip table, the column Heavy): the cells stand at the ticks {", ".join(str(b) for b in begins)}; a turn is {walk_keys * hz / per_s:g} ticks.',
        'THE WHITE HAIRLINE is this sheet\'s own, not the game\'s: the top of the standing figure, the plan\'s length above the feet\'s line. Every key stands with its feet on that one line; the take is scaled by ONE factor, by its first figure, and no key alone.',
        'MEASURED, THE HEIGHTS ABOVE THE FEET\'S LINE, key by key: ' + '; '.join(said) + '. The measure of a hop is the lead\'s (Dec 4, 2026, 9:36 AM MT): a rise of more than 4 px of 84 between any two keys.',
        parted,
        'NOT BUILT, NOT CUT: a generated working picture, NOT APPROVED, parted and laid on the floor by this script in memory; nothing of it is under keys/, in a pack or in the game. THE FLOOR IS BUILT: land 1\'s painted floor as the game\'s own window draws it at the run\'s first tick (seed 20261202), cut at the palest and the darkest place of each window\'s still.',
        f'MEASURED before this sheet was written: the approved figure\'s painted height is the plan\'s length within 1 px in both windows; the take holds {walk_keys + 1} figures and no key of it is its neighbour\'s picture; the palest place and the darkest are two places.',
        'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.',
    ])
    folder = os.path.join(HERE, 'proof')
    name = f'Dusk Knight - {NAME} walk before the cut, take {n_take[1:]}, key by key on land 1\'s painted floor beside {REF}, wide and upright phone at 100 percent and wide at {ZOOM}00 - {out.width}x{out.height}.jpg'
    for f in os.listdir(folder):
        if f.startswith(f'Dusk Knight - {NAME} walk before the cut, take {n_take[1:]},'):
            os.remove(os.path.join(folder, f))
    size = S.write(out, os.path.join(folder, name))
    json.dump({'take': f'original/{sheet}', 'takeSha256': facts[order[0]]['sheetSha256'], 'factor': facts[order[0]]['factor'], 'tree': S.tree(), 'drawnL': drawn_l,
               'walk': {'keys': walk_keys, 'keysPerSecondAtSlow': per_s, 'stepHz': hz, 'cellsAtTicks': begins}, 'windows': measures, 'hop': hop_any, 'sheet': name, 'bytes': size},
              open(os.path.join(folder, f'walk-measures-take-{n_take[1:]}.json'), 'w'), indent=1)
    print(f'{name}  {size} bytes')


if __name__ == '__main__':
    main()
