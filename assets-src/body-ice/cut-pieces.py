#!/usr/bin/env python3
"""THE CUT OF THE PAINTED ICE (the lead's ruling of Dec 4, 2026, 11:59 AM MT: "GLASS IS THE LAY THAT IS CUT";
"on the trial's head ..., by the sheets' builder's road as every pack").

  python3 assets-src/body-ice/cut-pieces.py

Reads the second take as the tool gave it (original/t2_ice.png; never written again), parts it by its empty
columns into its nine pieces (a column or a row holds paint where a pixel is at least PAINT opaque: the rule
the sheets' lay read the take by, src/world/bodies/dev/ice-painted.ts, PAINTED_ICE.paint), closes each to its
own rows, and writes the pieces the lay GLASS is made of, pixel for pixel and with no change of any pixel, into
pieces/<name>.png, with pieces/index.json (each piece's box on the take and its sha256) and part.json (the
pack's manifest: pipeline/art/PACK.md, A part's folder).

THE PIECES, from the take's left: three clusters (to stand behind a held body), the lotus row (NOT CUT: the
feet's row that reads as a flower, the lead's word of 11:59 AM MT; the uneven row alone is laid), the uneven
row of three shards (before the feet), two thin panes (before the body's sides), a fallen heap and a fallen
chunk (for the thaw, BUILD-56 point 1).

THE SIZE (part.json, size): the pieces are laid by shares of a held body's own box (src/world/bodies/ice.ts,
GLASS), so the pack is told the largest a piece is drawn: the tallest cluster's height on the take stands for
the cluster behind a Giant, the Giant's drawn length of the plan (src/data/plan-tables/BALANCE-feel.json, the
row `Giant`; game-plan/BALANCE-feel.md l.240) times the ice's box over the body's and the cluster's share of
that box (ice.ts: ICE.pad, ICE.shaft, ICE.point, read here by their names). No number of the game is typed;
tests/world/bodies/glass.test.ts holds part.json to the same sum.
"""
import hashlib, importlib.util, json, os, re, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
TAKE = 'original/t2_ice.png'
PAINT = 8
# The take's pieces from the left; None: not cut.
NAMES = ['cluster-1', 'cluster-2', 'cluster-3', None, 'row', 'pane-1', 'pane-2', 'heap', 'chunk']
LARGEST = 'Giant'

spec = importlib.util.spec_from_file_location('painted_proof', os.path.join(HERE, 'painted-proof.py'))
P = importlib.util.module_from_spec(spec)
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
spec.loader.exec_module(P)


def ice_value(name):
    text = open(os.path.join(ROOT, 'src', 'world', 'bodies', 'ice.ts')).read()
    body = text[text.index('export const ICE = {'):text.index('} as const;', text.index('export const ICE = {'))]
    found = re.findall(rf'^\s*{name}: ([0-9.]+),\s*$', body, re.M)
    if len(found) != 1:
        sys.exit(f'STOPPED: ICE.{name} is read {len(found)} times in src/world/bodies/ice.ts')
    return float(found[0])


def main():
    take = Image.open(os.path.join(HERE, TAKE))
    if take.mode != 'RGBA':
        sys.exit(f'STOPPED: the take is {take.mode}, RGBA is cut')
    a = np.asarray(take)
    painted = a[..., 3] >= PAINT
    cols = painted.any(axis=0)
    runs, start = [], None
    for x in range(len(cols) + 1):
        on = x < len(cols) and cols[x]
        if on and start is None:
            start = x
        if not on and start is not None:
            runs.append((start, x))
            start = None
    if len(runs) != len(NAMES):
        sys.exit(f'STOPPED: the take holds {len(runs)} pieces by its empty columns, {len(NAMES)} are named')
    os.makedirs(os.path.join(HERE, 'pieces'), exist_ok=True)
    for f in os.listdir(os.path.join(HERE, 'pieces')):
        os.remove(os.path.join(HERE, 'pieces', f))
    index, frames, tallest = {}, [], 0
    for (x0, x1), name in zip(runs, NAMES):
        rows = np.nonzero(painted[:, x0:x1].any(axis=1))[0]
        y0, y1 = int(rows[0]), int(rows[-1]) + 1
        if name is None:
            continue
        piece = take.crop((x0, y0, x1, y1))
        if not np.array_equal(np.asarray(piece), a[y0:y1, x0:x1]):
            sys.exit(f'STOPPED: the piece {name} is not the take pixel for pixel')
        file = f'pieces/{name}.png'
        piece.save(os.path.join(HERE, file))
        back = np.asarray(Image.open(os.path.join(HERE, file)))
        if not np.array_equal(back, a[y0:y1, x0:x1]):
            sys.exit(f'STOPPED: {file} read back is not the take pixel for pixel')
        w, h = x1 - x0, y1 - y0
        index[name] = {'file': file, 'box': [x0, y0, w, h], 'sha256': hashlib.sha256(open(os.path.join(HERE, file), 'rb').read()).hexdigest()}
        # the anchor: the middle of the piece's foot line (the lay sets every piece by its foot)
        frames.append({'name': name, 'file': file, 'anchor': [w / 2, h]})
        if name.startswith('cluster'):
            tallest = max(tallest, h)
        print(f'{name}: {w}x{h} at ({x0}, {y0}) of the take')
    giant = P.plan_length(LARGEST)
    over = (1 + 2 * ice_value('pad')) * (ice_value('shaft') + ice_value('point'))
    part = {
        'part': 'body-ice',
        'pack': 'common',
        'size': {
            'px': tallest,
            'L': round(giant * over, 4),
            'pick': f"The pieces are laid by shares of a held body's own box (src/world/bodies/ice.ts, GLASS), so the size says the largest a piece is drawn: the tallest cluster's {tallest} px on the take stand for the cluster behind a {LARGEST}, the drawn length of game-plan/BALANCE-feel.md l.240 ({LARGEST}) times the ice's box over the body's (1 + 2 x ICE.pad) times the cluster's share of that box (ICE.shaft + ICE.point). Written by cut-pieces.py from the data and ice.ts by name; tests/world/bodies/glass.test.ts holds it to the same sum.",
        },
        'alpha': 'asis',
        'from': TAKE,
        'frames': frames,
    }
    json.dump(index, open(os.path.join(HERE, 'pieces', 'index.json'), 'w'), indent=1)
    open(os.path.join(HERE, 'pieces', 'index.json'), 'a').write('\n')
    json.dump(part, open(os.path.join(HERE, 'part.json'), 'w'), indent=2)
    open(os.path.join(HERE, 'part.json'), 'a').write('\n')
    sha = hashlib.sha256(open(os.path.join(HERE, TAKE), 'rb').read()).hexdigest()
    print(f"{len(frames)} pieces cut of {len(NAMES)}; the take's sha256 {sha}; size {tallest} px for {part['size']['L']} L")


if __name__ == '__main__':
    main()
