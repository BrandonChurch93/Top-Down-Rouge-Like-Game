#!/usr/bin/env python3
"""A PACK HALF FROZEN IN THE REAL LEVEL, BESIDE THE FREE PACK: one sheet and its record (the keeper's row O1216).

work/manager/BUILD-53.md point 6 (c) and (d): "ON THE PALEST FLOOR the crystal's lit side is told from the ground at 100
percent."; "A FROZEN BODY IS TOLD FROM A FREE ONE OF ITS KIND BESIDE IT at 100 percent inside a pack, where the crystals
overlap."; "OWED with the build, on one sheet: a pack of a level's own size, half of it frozen, in the upright phone and
the wide window on the palest and the darkest floor at 100 percent". work/manager/BUILD-56.md point 2: "A DANGER MARK
THAT IS SEEN BETWEEN THE BODIES OF A FREE PACK IS STILL SEEN BETWEEN THEM WHEN THE PACK IS HELD."; "It is measured on
the sheet BUILD-53 6 (d) owes, the pack half frozen, with a mark laid under it."

  node src/world/bodies/dev/ice-half-still.mjs
  python3 assets-src/body-ice/half-proof.py

Reads out/work/bodies/half/PACK-HALF.json and its stills: land 1's first level as the game draws it at two steps of the
judged ride of each window, both found by the rules alone (ice-half-still.mjs): `full`, the ride's fullest view, and
`mark`, the step at which the most living bodies stand inside a round danger mark. Of each: no body held (`free`), every
second living body shown frozen by the page (`half`: A STAND-IN OF THE PAGE, said on the sheet), the floor with its
danger marks and no body (`marks`) and the floor alone (`floor`). NOTHING IS TYPED AS FOUND: of every held body in view
that has a free body of its own part beside it, the script takes at `full` the one over the palest floor and the one
over the darkest (the floor's luminance under its ground point, read from `floor`), and at `mark` the one in whose cut
the most of a danger mark that is seen in the free pack is no longer seen half held (where none is lost: the cut with
the most of a seen mark). Each is cut from `free` and from `half` at 100 percent, the same place.
MEASURED and written to proof/half-measures.json (tests/world/bodies/ice-half.test.ts holds it):
- of each chosen body, held beside itself free on the same tick: the share of its square the hold changes, and by how
  much it is paler and bluer; and the same square of the free body of its part beside it, which the hold must not change;
- of the danger marks of the whole window: the pixels of a mark seen in the free pack (the picture there is the floor
  with its mark), and how many of them are still seen in the pack half held.
The script STOPS where a cut of `half` is the cut of `free` pixel for pixel, where the palest place is the darkest, or
where no held body has a free one of its part beside it. The sizes below are the sheet's own, none a number of the game.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


LP = module('lays_proof', 'lays-proof.py')
S, P = LP.S, LP.P
D = P.D
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'half')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze, a pack of the level half frozen by the page's stand-in beside the same pack free, on the palest and the darkest floor and over a danger mark, wide and upright phone at 100 percent"
# what the measure stands on: a change of any of these after the measure makes its test red
SOURCES = ['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts']
CUT_L = 4.4     # a cut is this many L a side
UP_L = 0.5      # a body's square stands this many L above its ground point
FOOT_L = 1.0    # the floor under a body, and a body's own square: this many L a side
NEAR_L = 1.5    # a free body of its part is BESIDE a held one where their ground points lie no farther apart
SEEN = 15       # of 255 on a channel: two pixels are told apart from this difference on (differ.py, SEEN)
ZOOM = 3
FLOORS = {'palest': 'THE PALEST FLOOR', 'darkest': 'THE DARKEST FLOOR', 'mark': 'OVER A DANGER MARK'}


def lum(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def square(cx, cy, side, w, h):
    """The square `side` px about (cx, cy), or None where it leaves the picture."""
    x0, y0 = round(cx - side / 2), round(cy - side / 2)
    x1, y1 = x0 + round(side), y0 + round(side)
    return None if x0 < 0 or y0 < 0 or x1 > w or y1 > h else (x0, y0, x1, y1)


def of(a, box):
    return a[box[1]:box[3], box[0]:box[2]]


def apart(a, b):
    return np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2) >= SEEN


def figures(free, half, box):
    """Of one square: the share of it the hold changes, and how much paler and bluer it stands held."""
    f, h = of(free, box), of(half, box)
    changed = apart(f, h)
    blue = lambda a: float((a[..., 2].astype(np.float64) - a[..., 0].astype(np.float64)).mean())
    return {'changedShare': round(float(changed.mean()), 4), 'luminanceFree': round(float(lum(f).mean()), 4), 'luminanceHeld': round(float(lum(h).mean()), 4),
            'blueLessRedFree': round(blue(f), 2), 'blueLessRedHeld': round(blue(h), 2)}


def where(dx, dy):
    """In words, where the held body stands from the free one (the sheet's own word; y grows downward)."""
    ns = 'above' if dy < 0 else 'below'
    ew = 'left' if dx < 0 else 'right'
    if abs(dx) > 2 * abs(dy):
        return f'to the {ew} of'
    if abs(dy) > 2 * abs(dx):
        return ns
    return f'{ns} and to the {ew} of'


def pairs_of(c, pics):
    """Every held body of a case with a free body of its own part beside it, its cut and both squares inside the window."""
    H, W = pics['free'].shape[:2]
    px = c['pxPerL']
    held = [b for b in c['pack'] if b['held']]
    free = [b for b in c['pack'] if not b['held']]
    out = []
    for h in held:
        if h['part'] is None:
            continue
        near = [(((f['px'] - h['px']) ** 2 + (f['py'] - h['py']) ** 2) ** 0.5, f) for f in free if f['part'] == h['part']]
        near = [x for x in near if x[0] <= NEAR_L * px]
        if not near:
            continue
        f = min(near, key=lambda x: x[0])[1]
        cut = square((h['px'] + f['px']) / 2, (h['py'] + f['py']) / 2 - UP_L * px, CUT_L * px, W, H)
        own = square(h['px'], h['py'] - UP_L * px, FOOT_L * px, W, H)
        beside = square(f['px'], f['py'] - UP_L * px, FOOT_L * px, W, H)
        foot = square(h['px'], h['py'], FOOT_L * px, W, H)
        if None in (cut, own, beside, foot):
            continue
        out.append({'held': h, 'free': f, 'cut': cut, 'own': own, 'beside': beside, 'floor': float(lum(of(pics['floor'], foot)).mean())})
    return out


def main():
    said = json.load(open(os.path.join(OUT, 'PACK-HALF.json')))
    M = {'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'freeze': said['freeze'],
         'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES}, 'cutL': CUT_L, 'nearL': NEAR_L, 'seenOf255': SEEN, 'windows': {}}
    blocks, lines_of = [], []
    for name, w in said['windows'].items():
        rec = {'window': name, 'width': w['width'], 'height': w['height'], 'ride': w['ride'], 'seed': w['seed'], 'capRow': w['capRow'], 'cases': {}, 'places': {}}
        chosen = []   # (which, case, its pictures, the pair)
        told = []
        for case, c in w['cases'].items():
            pics = {}
            for what, st in c['stills'].items():
                path = os.path.join(ROOT, st['file'])
                if sha(path) != st['sha256']:
                    sys.exit(f"STOPPED: {st['file']} is not the still the facts name")
                pics[what] = np.asarray(Image.open(path).convert('RGB'))
            pairs = pairs_of(c, pics)
            if not pairs:
                sys.exit(f'STOPPED: {name}, {case}: no held body in view has a free body of its part beside it')
            held = sum(1 for b in c['pack'] if b['held'])
            cr = {'step': c['step'], 'tick': c['tick'], 'pxPerL': round(c['pxPerL'], 4), 'inView': len(c['pack']), 'heldInView': held, 'heldByTheRules': c['heldByTheRules'], 'pairs': len(pairs)}
            if case == 'full':
                a, b = max(pairs, key=lambda p: p['floor']), min(pairs, key=lambda p: p['floor'])
                if a['held']['id'] == b['held']['id']:
                    sys.exit(f'STOPPED: {name}: the palest place is the darkest')
                chosen += [('palest', c, pics, a), ('darkest', c, pics, b)]
                told.append(f"step {c['step']}, its fullest view: {len(c['pack'])} living bodies in view, {held} shown held, {c['heldByTheRules']} held by the rules, {len(pairs)} held with a free one of their part within {NEAR_L} L")
            else:
                # THE DANGER MARKS of the whole window: a pixel of a mark (the floor with its marks told from the floor alone)
                # is SEEN where the picture is the floor with its mark there
                mark = apart(pics['marks'], pics['floor'])
                seen_free = mark & ~apart(pics['free'], pics['marks'])
                seen_half = seen_free & ~apart(pics['half'], pics['marks'])
                lost = seen_free & ~seen_half
                if not seen_free.any():
                    sys.exit(f'STOPPED: {name}: no pixel of a danger mark is seen between the bodies of the free pack at step {c["step"]}')
                # the cut that loses the most of a seen mark; where none is lost, the cut with the most of a seen mark
                worst = max(pairs, key=lambda p: (int(of(lost, p['cut']).sum()), int(of(seen_free, p['cut']).sum())))
                k = worst['cut']
                cr['under'] = {'attack': c['attack'], 'phase': c['phase'], 'shape': c['shape'], 'livingBodiesInside': c['inside']}
                cr['marks'] = {'markPx': int(mark.sum()), 'seenInTheFreePack': int(seen_free.sum()), 'stillSeenHalfHeld': int(seen_half.sum()), 'keptShare': round(float(seen_half.sum() / seen_free.sum()), 4),
                               'inTheCut': {'markPx': int(of(mark, k).sum()), 'seenInTheFreePack': int(of(seen_free, k).sum()), 'stillSeenHalfHeld': int(of(seen_half, k).sum())}}
                chosen.append(('mark', c, pics, worst))
                m = cr['marks']
                told.append(f"step {c['step']}, the most living bodies inside a round danger mark ({c['inside']}, the {c['shape']} of \"{c['attack']}\", {c['phase']}): {len(c['pack'])} in view, {held} shown held; THE MARKS, MEASURED over the whole window: {m['markPx']} px of marks, {m['seenInTheFreePack']} seen in the free pack, {m['stillSeenHalfHeld']} of those still seen half held ({100 * m['keptShare']:.1f} percent)")
            rec['cases'][case] = cr
        rows = []
        for which, c, pics, p in chosen:
            px, pack = c['pxPerL'], c['pack']
            cf, ch = Image.fromarray(of(pics['free'], p['cut'])), Image.fromarray(of(pics['half'], p['cut']))
            D.must_differ(cf, ch, f'{name}, {which}: the free pack beside the pack half held')
            own, beside = figures(pics['free'], pics['half'], p['own']), figures(pics['free'], pics['half'], p['beside'])
            inside = lambda b: p['cut'][0] <= b['px'] < p['cut'][2] and p['cut'][1] <= b['py'] < p['cut'][3]
            dx, dy = p['held']['px'] - p['free']['px'], p['held']['py'] - p['free']['py']
            r = {'step': c['step'], 'held': {'id': p['held']['id'], 'part': p['held']['part'], 'form': p['held']['form']}, 'free': {'id': p['free']['id'], 'part': p['free']['part'], 'form': p['free']['form']},
                 'apartL': round((dx ** 2 + dy ** 2) ** 0.5 / px, 3), 'floorLuminance': round(p['floor'], 4), 'cut': list(p['cut']), 'heldBody': own, 'freeBodyBeside': beside,
                 'bodiesInCut': sum(1 for b in pack if inside(b)), 'heldInCut': sum(1 for b in pack if b['held'] and inside(b))}
            rec['places'][which] = r
            # the pair's own middle, enlarged for the eye beside the two cuts at 100 percent
            mid = square((p['held']['px'] + p['free']['px']) / 2 - p['cut'][0], (p['held']['py'] + p['free']['py']) / 2 - UP_L * px - p['cut'][1], CUT_L * px / ZOOM, cf.width, cf.height)
            words = (f"{FLOORS[which]}, {S.WINDOWS[name]}, step {c['step']} (floor luminance {r['floorLuminance']:.3f} under the held body; {r['bodiesInCut']} bodies in the cut, {r['heldInCut']} held). At the cut's middle the held body ({r['held']['part']}, {r['held']['form']}) stands {where(dx, dy)} the free one of its part, {r['apartL']:.2f} L apart. "
                     f"MEASURED on its own square, held beside itself free: {100 * own['changedShare']:.0f} percent of it changed, luminance {own['luminanceFree']:.3f} to {own['luminanceHeld']:.3f}, blue less red {own['blueLessRedFree']:+.1f} to {own['blueLessRedHeld']:+.1f} of 255; "
                     f"the free one's square: {100 * beside['changedShare']:.0f} percent changed (a neighbour's ice over it), blue less red {beside['blueLessRedFree']:+.1f} to {beside['blueLessRedHeld']:+.1f}.")
            if which == 'mark':
                k = rec['cases']['mark']['marks']['inTheCut']
                words += f" THE MARK in this cut: {k['markPx']} px of it, {k['seenInTheFreePack']} seen in the free pack, {k['stillSeenHalfHeld']} of those still seen half held."
            head = P.label(words, width=cf.width * 3 + 2 * P.PAD)
            rows.append(P.under([head, P.beside([P.captioned(cf, '100 percent: the pack free (the game, this tick)'), P.captioned(ch, '100 percent: the same pack, every second body held (the stand-in)'),
                                                 P.captioned(P.big(ch.crop(mid), ZOOM), f'{ZOOM}00 percent: the pair at the middle of the cut, half held')])], gap=3))
        M['windows'][name] = rec
        blocks.append(P.under(rows, gap=P.GAP // 2))
        lines_of.append(f"{S.WINDOWS[name].upper()} {w['width']}x{w['height']}, {c['pxPerL']:.2f} px a L: {w['ride']} (seed {w['seed']}), two steps FOUND by the rules alone: " + '; '.join(told) + '.')
    lines = [
        "A PACK HALF FROZEN (work/manager/BUILD-53.md point 6 (c), (d); BUILD-56.md point 2): land 1's first level as the game draws it (its painted floor, marks, effects, knight and bodies; the page of the bodies plays a stored ride of the repo step for step).",
        f"THE FREEZE IS {said['freeze']}; the run's state is not touched. No stored ride gives a pack half held: the rules' own Freeze by a Stillwater Phial holds every ordinary body on screen.",
        *lines_of,
        "CHOSEN BY THE SCRIPT, nothing typed: of the held bodies with a free one of their part beside them, at the fullest view the one over the palest floor in view and the one over the darkest, and at the mark's step the one in whose cut the most of a seen danger mark is lost under the hold (none lost: the cut with the most of a seen mark). A pixel of a mark is SEEN where the picture is the floor with its mark there (no channel "
        f"{SEEN} of 255 apart).",
        "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; the painter's word, no measure): see the faults file beside this sheet. THE ICE AS BUILT is a working look: not called finished before Brandon has seen the look sample.",
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it. Every two cuts set side by side differ (the script stops where two are one picture). No comparison set holds an approved key of a held crowd: no picture here carries a number of the look.",
        LP.STATUS,
    ]
    sheet = S.legend(P.under(blocks, gap=P.GAP), "ICE OF A FREEZE, A PACK OF THE LEVEL HALF FROZEN beside the same pack free: the palest floor, the darkest floor and a danger mark, wide and upright phone at 100 percent", lines)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {S.main_of()} - {sheet.width}x{sheet.height}.jpg"
    size = S.write(sheet, os.path.join(PROOF, file))
    M['sheet'] = file
    json.dump(M, open(os.path.join(PROOF, 'half-measures.json'), 'w'), indent=1)
    print(f'{file}  {size} bytes')
    for name, r in M['windows'].items():
        print(f"MEASURED {name}: {r['cases']}")
        for which, p in r['places'].items():
            print(f"MEASURED {name}, {which}: floor {p['floorLuminance']}; held {p['heldBody']}; free beside {p['freeBodyBeside']}")


if __name__ == '__main__':
    main()
