#!/usr/bin/env python3
"""THE ICE COMING AND A DEATH IN IT, ON A REAL RIDE, TICK BY TICK: one sheet and its record (the keeper's row O1216).

work/manager/BUILD-53.md point 6 (d): "and one strip of ticks of the ice coming, of its end at the thaw and of a death
in it, where the plan has the shell `crack that shell into small faceted ice glints` (ENEMIES-behaviours.md l.65)". The
thaw has its own strips (thaw-ride-proof.py); this sheet is the other two.

  node src/world/bodies/dev/ice-come-still.mjs
  python3 assets-src/body-ice/come-proof.py

Reads out/work/bodies/come/COME.json and its cuts: the real level of land 1, a stored ride of the repo, the Stillwater
Phial's own hold and the rules' own death; the ride, the step and both bodies found by the rules alone at the run.
THE SHEET: of each window, the coming (the ticks about the touch) and the death (the ticks about it), every cut at 100
percent and again enlarged, each with its tick and the rules' word of the body on it.
MEASURED and written to proof/come-measures.json (tests/world/bodies/ice-come.test.ts holds it), of the middle of each
cut (the body's own place, MIDDLE of the cut's side): how many of its pixels differ from the cut before it by more than
SEEN of 255 on a channel, and its mean of blue less red (the ice stands bluer than the body and the floor); and
`firstTick`, the pixels that differ between the last free picture and the first held one, or between the last picture
of the body held and living and its death's first. Other things of the game pass through a cut (a neighbour, a weapon's
effect), so a count of a later tick is no measure of the ice alone: WHEN THE ICE IS WHOLE AND WHEN IT IS GONE IS READ
BY THE EYE on the strip and said in come-faults.txt, not measured here.
The script STOPS where the picture before the touch is the picture of the touch, or the last picture of the body held
and living is the picture of its death's first tick. The sizes below are the sheet's own, none a number of the game.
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
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'come')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze on a stored ride of the real level, the ice coming and a death in it, tick by tick"
# what the measure stands on: a change of any of these after the measure makes its test red
SOURCES = ['src/world/bodies/ice.ts', 'src/world/bodies/regular.ts', 'src/world/bodies/clip.ts']
MIDDLE = 0.45   # the middle of a cut that is measured: this share of its side
SEEN = D.SEEN
ROW = 10        # cuts in one line of a strip
ZOOM = 2        # the strip again, enlarged by this for the eye


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def middle(im):
    a = np.asarray(im.convert('RGB'))
    h, w = a.shape[:2]
    mh, mw = round(h * MIDDLE), round(w * MIDDLE)
    y, x = (h - mh) // 2, (w - mw) // 2
    return a[y:y + mh, x:x + mw]


def blue(a):
    return float((a[..., 2].astype(np.float64) - a[..., 0].astype(np.float64)).mean())


def differ(a, b):
    return int((np.abs(a.astype(np.int16) - b.astype(np.int16)).max(axis=2) > SEEN).sum())


def word(c, death):
    r = c['rules']
    if r is None:
        return 'gone from the rules'
    if not r['living']:
        return 'dead'
    return ('held' if r['held'] else 'free') + (', living' if death else '')


def strip(cuts, pics, death, zoom=1):
    cells = [P.captioned(pics[c['k']] if zoom == 1 else P.big(pics[c['k']], zoom), f"tick {c['k']:+d}: {word(c, death)}") for c in cuts]
    return P.under([P.beside(cells[i:i + ROW], gap=4) for i in range(0, len(cells), ROW)], gap=6)


def measured(cuts, pics):
    """Of each cut's middle: its mean of blue less red, and the pixels that differ from the cut before it."""
    out, was = [], None
    for c in cuts:
        m = middle(pics[c['k']])
        out.append({'k': c['k'], 'tick': c['tick'], 'rules': word(c, True), 'blueLessRed': round(blue(m), 2), 'differFromBefore': None if was is None else differ(was, m), 'middlePx': int(m.shape[0] * m.shape[1])})
        was = m
    return out


def main():
    said = json.load(open(os.path.join(OUT, 'COME.json')))
    M = {'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'sources': {f: sha(os.path.join(ROOT, f)) for f in SOURCES},
         'middleShare': MIDDLE, 'seenOf255': SEEN, 'notHad': said['notHad'], 'cases': {}}
    blocks, lines_of = [], []
    for name, w in said['cases'].items():
        rec = {'window': name, 'width': w['width'], 'height': w['height'], 'ride': w['ride'], 'seed': w['seed'], 'touch': w['touch'], 'pxPerL': round(w['pxPerL'], 4)}
        rows = []
        for which, death in (('coming', False), ('dying', True)):
            s = w[which]
            pics = {}
            for c in s['cuts']:
                path = os.path.join(ROOT, c['file'])
                if sha(path) != c['sha256']:
                    sys.exit(f"STOPPED: {c['file']} is not the cut the facts name")
                pics[c['k']] = Image.open(path).convert('RGB')
            ticks = measured(s['cuts'], pics)
            by = {t['k']: t for t in ticks}
            r = {k: s[k] for k in s if k != 'cuts'}
            r['ticks'] = ticks
            if not death:
                D.must_differ(pics[-1], pics[0], f'{name}: the last free picture beside the first held one')
                r['firstTick'] = by[0]['differFromBefore']
                r['blueLessRed'] = {'free': by[-1]['blueLessRed'], 'firstHeldTick': by[0]['blueLessRed'], 'lastOfTheStrip': ticks[-1]['blueLessRed']}
                head = (f"THE ICE COMING, {S.WINDOWS[name]}: body {s['id']} ({s['part']}, {s['form']}; {s['heldNeighbours']} held neighbours), the Phial touched on tick 0 (step {w['touch']['step']}). MEASURED on the middle of the cut ({ticks[0]['middlePx']} px): "
                        f"{r['firstTick']} px differ between the last free picture and the first held one; blue less red {by[-1]['blueLessRed']:+.1f} free, {by[0]['blueLessRed']:+.1f} on the first held tick, {ticks[-1]['blueLessRed']:+.1f} on the strip's last.")
            else:
                D.must_differ(pics[-1], pics[0], f"{name}: the last picture of the body held and living beside its death's first tick")
                held, last = by[-1]['blueLessRed'], ticks[-1]['blueLessRed']
                r['blueLessRed'] = {'heldLiving': held, 'firstTickOfTheDeath': by[0]['blueLessRed'], 'lastOfTheStrip': last}
                r['firstTick'] = by[0]['differFromBefore']
                head = (f"A DEATH IN THE ICE, {S.WINDOWS[name]}: body {s['id']} ({s['part']}, {s['form']}; {s['livingNeighbours']} living bodies about it) dies on tick 0, {s['intoTheHold']} ticks into the hold of {w['touch']['until'] - w['touch']['tick']}. MEASURED on the middle of the cut: "
                        f"{r['firstTick']} px differ between its last living picture and the death's first; blue less red {held:+.1f} held and living, {by[0]['blueLessRed']:+.1f} on the death's first tick, {last:+.1f} on the strip's last.")
            rec[which] = r
            body, large = strip(s['cuts'], pics, death), strip(s['cuts'], pics, death, ZOOM)
            rows.append(P.under([P.label(head, width=large.width), P.label('AT 100 PERCENT:'), body, P.label(f'THE SAME CUTS AT {ZOOM}00 PERCENT:'), large], gap=3))
        M['cases'][name] = rec
        blocks.append(P.under(rows, gap=P.GAP // 2))
        lines_of.append(f"{S.WINDOWS[name].upper()} {w['width']}x{w['height']}, {w['pxPerL']:.2f} px a L: {w['ride']} (seed {w['seed']}), the Phial touched at step {w['touch']['step']} (tick {w['touch']['tick']}), the hold ends on tick {w['touch']['until']}; {w['coming']['fit']} held bodies and {w['dying']['fit']} deaths in the hold fit a strip, FOUND by the rules alone.")
    for name, why in said['notHad'].items():
        lines_of.append(f"{S.WINDOWS[name].upper()}: NOT HAD: {why}.")
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    # ONE SHEET A WINDOW: both windows at 100 and 200 percent on one sheet are over the limit of a file.
    M['sheets'] = {}
    for (name, _w), block, line in zip(said['cases'].items(), blocks, lines_of):
        lines = [
            "THE ICE COMING AND A DEATH IN IT (work/manager/BUILD-53.md point 6 (d)): the real level of land 1 as the game draws it, a stored ride of the repo played step for step; the hold is the Stillwater Phial's own, the death the rules' own. Nothing is written into the rules and no item is made by the page. The thaw has its own sheets; the other window has its own sheet beside this one.",
            line,
            *lines_of[len(blocks):],
            f"EVERY CUT at 100 percent and again at {ZOOM}00 percent, round the place the body stood; under each its tick from the touch or from the death and the rules' word of the body on that tick. The ticks are not all one apart: read the number.",
            "WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md; the painter's word, no measure): see come-faults.txt beside this sheet. THE ICE AS BUILT is a working look: not called finished before Brandon has seen the look sample.",
            "THE SHEET'S FLOOR is land 1's painted floor as the game draws it. The two pictures about the touch differ, and the two about the death (the script stops where two are one picture). No comparison set holds an approved key of the ice coming or of a death in it: no picture here carries a number of the look.",
            LP.STATUS,
        ]
        sheet = S.legend(block, f"ICE OF A FREEZE ON A STORED RIDE OF THE REAL LEVEL: the ice coming and a death in it, tick by tick, {S.WINDOWS[name]} at 100 and {ZOOM}00 percent", lines)
        file = f"{STEM}, {S.WINDOWS[name]} at 100 and {ZOOM}00 percent, {S.main_of()} - {sheet.width}x{sheet.height}.jpg"
        size = S.write(sheet, os.path.join(PROOF, file))
        M['sheets'][name] = file
        print(f'{file}  {size} bytes')
    json.dump(M, open(os.path.join(PROOF, 'come-measures.json'), 'w'), indent=1)
    for name, r in M['cases'].items():
        print(f"MEASURED {name}, coming: first tick {r['coming']['firstTick']}, {r['coming']['blueLessRed']}")
        print(f"MEASURED {name}, death: first tick {r['dying']['firstTick']}, {r['dying']['blueLessRed']}")


if __name__ == '__main__':
    main()
