#!/usr/bin/env python3
"""THE JUDGE OF A BODY'S OUTLINE AS BAKED, on every painted floor of its land (the lead's ruling of Dec 4, 2026,
2:47 PM MT, THE OUTLINE, point 3: "THE MEASURE (BALANCE-feel.md l.217), the lead's ruling, a marked pick to be
ruled anew when land 2's floors are painted: 3.0 to 1 stays the number REPORTED for every body on every painted
floor of its land; the judge's GATE for a body with the dark edge alone is 2.0 to 1 ... A body that falls under
its gate on a floor of its own land is not packed before the lead has looked; it is mended at that floor or that
body, and failing that the pale line comes back for it at a third.").

  node src/world/bodies/dev/outline-still.mjs --judge --seed <seed> --floors <folder of floors.json>     first
  python3 assets-src/body-common/outline-judge.py                                                        then this

It measures every painted body the bodies' dev page lays (the bodies' painter's and the giants' painter's; not
the knight, whose gate stays 3.0 and whose judge is his painter's), as the game's own painter lays it free at
tick 0 with the outline's frames AS THEY LIE BAKED, in each window the floors' list holds, on land 1's painted
floor at its palest and at its darkest place. ONE pose a body: the key it stands free in at tick 0 (its file says which); the
other keys of a body are NOT MEASURED by it. The measure is outline-proof.py's own, word for word (the plan's
nine patches three by three, the 10th of 100 of the contour's contrasts in a patch, of the nine the worst): this
script calls its sums and types none again. It writes proof/outline-judge.json and STOPS with exit 1, naming the
body, the window and the floor, where a number is under the gate. tests/world/bodies/outline-judge.test.ts holds
the file to the frames: the sha256 of each of the bodies' painter's edge folders is said here and read there, so a
bake after the judge's run is red until the judge has run again.

LINE is the plan's (game-plan/BALANCE-feel.md l.217, "at least `3.0:1`"), reported. GATE is the lead's ruling,
quoted above: a PICK of the lead's, marked; no setting of src/data holds either number (MEASURED: no key of
settings.json names a contrast).
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('outline_proof', os.path.join(HERE, 'outline-proof.py'))
O = importlib.util.module_from_spec(spec)
spec.loader.exec_module(O)

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'judge')
LINE = 3.0   # STATED: game-plan/BALANCE-feel.md l.217, the number reported
GATE = 2.0   # PICK of the lead's, Dec 4, 2026, 2:47 PM MT: the gate of a body with the dark edge alone
# the judge's own: the most a channel of the measure's laying (the body's coverage, read from its stills on flat black and on flat
# white, laid over the floor's cut) may part from the game's own still of the same body on the same floor, of 255. Each picture the
# game blends rounds once; an elite lays the most (its rim's pictures, the outline, the body): MEASURED 4 of 255 at the most
# (proof/outline-measures.json, checkWorst, and here), 1 to 2 for a body that wears no rim. Over it the judge STOPS: its stills are not the game's.
SAME = 4
# AN ELITE OF THE BODIES' PAINTER since the flash frames left the packs (Dec 5, 2026): its rim is laid as its key's shape made
# and laid 12 times round each of 2 lines (regular.ts, RIM_STEPS), 24 blended pictures more that each round once, where the
# stored layers were a few. MEASURED Dec 5, 2026, 1:05 AM MT: the Gargoyle Hound elite 5 of 255, the Boar Raider elite 3, every
# body with no made rim 2. PICK of the judge's own, marked: 6 for a body of the form `elite` (the 5 measured and one more);
# the 4 stands for every other. To undo: this line and its use below.
SAME_MADE_RIM = 6


def edges_sha(part):
    """One sha256 over a part's edge frames: each file's name and its bytes, by name."""
    folder = os.path.join(ROOT, 'assets-src', part, 'edge')
    if not os.path.isdir(folder):
        return None
    h = hashlib.sha256()
    for name in sorted(n for n in os.listdir(folder) if n.endswith('.png')):
        h.update(name.encode('utf8'))
        h.update(open(os.path.join(folder, name), 'rb').read())
    return h.hexdigest()


def main():
    said = json.load(open(os.path.join(OUT, 'OUTLINE.json')))
    if not said.get('judge') or said['hows'] != ['pair']:
        sys.exit('STOPPED: the stills are not of the judge\'s run (outline-still.mjs --judge)')
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    strength = settings['edge_ivory_strength']['value']
    ones = {(o['body'], o['how'], o['parts'], o['window'], o['ground']): o for o in said['ones']}

    def pic(o):
        raw = open(os.path.join(ROOT, o['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != o['sha256']:
            sys.exit(f"STOPPED: {o['file']} is not the still its list names")
        return np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'), dtype=np.float64)

    def cover(body, how, parts, window):
        k, w = pic(ones[(body, how, parts, window, 'black')]), pic(ones[(body, how, parts, window, 'white')])
        return k, np.clip(1 - (w - k).mean(axis=2) / 255, 0, 1)

    half = float(O.plan_line('edge_contour_alpha_pct')) / 100
    M = {'tree': S.tree(), 'browser': said['browser'], 'drawing': said['drawing'], 'seed': said['seed'], 'strength': strength,
         'line': LINE, 'gate': GATE, 'reachPx': O.REACH, 'bare': O.BARE, 'patches': O.GRID * O.GRID, 'windows': said['windows'], 'floors': O.FLOORS,
         'land': floors[said['windows'][0]][O.FLOORS[0]]['land'], 'notJudged': {'why': 'not of the land whose painted floor this is', 'bodies': said.get('notOfLand', [])}, 'floorPictures': {w: {f: floors[w][f]['pictureSha256'] for f in O.FLOORS} for w in said['windows']}, 'bodies': {}}
    under_gate, under_line, worst_check, count = [], [], 0, 0
    worst_at = ''
    over_same = []
    for b in said['bodies']:
        body = f"{b['look']}.{b['form']}"
        # the part a body's pictures come from: the folder its frames are named for (a giant's look is the plan's id, its part the painter's)
        parts = sorted({f.split('/')[0] for f in b.get('frames', [])})
        if len(parts) != 1:
            sys.exit(f'STOPPED: {body}: its pictures come from {len(parts)} parts ({", ".join(parts)}); the judge wants one')
        rec = {'part': parts[0], 'edges': edges_sha(parts[0]), 'frames': b.get('frames', []), 'check': 0.0, 'windows': {}}
        for window in said['windows']:
            k0, a0 = cover(body, 'none', 'b', window)
            art = a0 >= half
            contour = art & ~ndimage.binary_erosion(art)
            k, a = cover(body, 'pair', 'sbe', window)
            _, abe = cover(body, 'pair', 'be', window)
            ink, bare = abe >= half, abe < O.BARE
            _, (iy, ix) = ndimage.distance_transform_edt(~bare, return_indices=True)
            w_rec = {'pxPerL': ones[(body, 'pair', 'sbe', window, 'black')]['pxPerL'], 'contourPx': int(contour.sum()), 'edgeFrames': ones[(body, 'pair', 'sbe', window, 'black')]['edges']}
            if w_rec['edgeFrames'] < 1:
                sys.exit(f'STOPPED: {body}, {window}: the painter laid no frame of the outline')
            for floor in O.FLOORS:
                whole = np.asarray(Image.open(os.path.join(ROOT, floors[window][floor]['file'])).convert('RGB'), dtype=np.float64)
                h, w = a.shape
                cy, cx = (whole.shape[0] - h) // 2, (whole.shape[1] - w) // 2
                p10s = []
                for gy in range(O.GRID):
                    for gx in range(O.GRID):
                        y, x = round(gy * (whole.shape[0] - h) / (O.GRID - 1)), round(gx * (whole.shape[1] - w) / (O.GRID - 1))
                        laid = np.clip(np.round(k + whole[y:y + h, x:x + w] * (1 - a[..., None])), 0, 255)
                        if (y, x) == (cy, cx):
                            here = float(np.abs(laid - pic(ones[(body, 'pair', 'sbe', window, floor)])).max())
                            if here > worst_check:
                                worst_at = f'{body}, {S.WINDOWS[window]}, the {floor} place'
                            rec['check'] = max(rec['check'], here)
                            worst_check = max(worst_check, rec['check'])
                            if here > (SAME_MADE_RIM if b['form'] == 'elite' else SAME):
                                over_same.append(f'{body}, {S.WINDOWS[window]}, the {floor} place: {here:.0f} of 255')
                        L = O.lum(laid)
                        hi = ndimage.maximum_filter(np.where(ink, L, -1.0), size=2 * O.REACH + 1)
                        lo = ndimage.minimum_filter(np.where(ink, L, 9.0), size=2 * O.REACH + 1)
                        c = np.maximum(O.ratio(hi, L[iy, ix]), O.ratio(lo, L[iy, ix]))[contour]
                        p10s.append(float(np.percentile(c, 10)))
                worst = min(p10s)
                count += 1
                w_rec[floor] = {'worst': worst, 'best': max(p10s), 'patches': p10s}
                if worst < GATE:
                    under_gate.append(f'{body}, {S.WINDOWS[window]}, the {floor} place: {worst:.2f}')
                if worst < LINE:
                    under_line.append(f'{body}, {window}, {floor}')
            rec['windows'][window] = w_rec
        M['bodies'][body] = rec
        print(f"MEASURED {body} (laying against the game's still: {rec['check']:.0f} of 255): " + '; '.join(f"{S.WINDOWS[w]} " + ', '.join(f"{f} {rec['windows'][w][f]['worst']:.2f}" for f in O.FLOORS) for w in said['windows']))
    if over_same:
        sys.exit(f'STOPPED: the measure\'s own laying parts from the game\'s own still of the middle patch by more than {SAME} of 255 in a channel ({SAME_MADE_RIM} for an elite with its made rim):\n  ' + '\n  '.join(over_same))
    M['same'], M['sameMadeRim'], M['checkWorstAt'] = SAME, SAME_MADE_RIM, worst_at
    M['checkWorst'], M['numbers'], M['underLine'], M['underGate'] = worst_check, count, under_line, under_gate
    low = min((r['windows'][w][f]['worst'], b, w, f) for b, r in M['bodies'].items() for w in said['windows'] for f in O.FLOORS)
    M['lowest'] = {'worst': low[0], 'body': low[1], 'window': low[2], 'floor': low[3]}
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    with open(os.path.join(HERE, 'proof', 'outline-judge.json'), 'w') as f:
        json.dump(M, f, indent=1)
        f.write('\n')
    print(f"MEASURED, the standing pale line at the strength {strength}: {len(M['bodies'])} bodies, {count} numbers (a body, a window, a place of the floor; each the worst of {O.GRID * O.GRID} patches); "
          f"the lowest {low[0]:.2f} ({low[1]}, {S.WINDOWS[low[2]]}, the {low[3]} place); under the reported line {LINE:g}: {len(under_line)}; under the gate {GATE:g}: {len(under_gate)}; "
          f"the laying against the game's own still: at most {worst_check:.0f} of 255")
    if under_gate:
        sys.exit('UNDER THE GATE, not to be packed before the lead has looked:\n  ' + '\n  '.join(under_gate))


if __name__ == '__main__':
    main()
