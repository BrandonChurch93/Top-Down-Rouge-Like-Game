#!/usr/bin/env python3
"""THE FLASH MADE AT THE DRAW, THE PAINTER'S SIDE: one tick of the real level, drawn three ways, and what was measured.

The lead's order of Dec 4, 2026, 6:56 PM MT: "(1) THE FLASH over the union: lay sink.shapeOf where the sink has it
and the stored flash frame where it has not, red first, by your flashFrom and FLASH.stored. ... BOTH WAYS STAND this
round: no flash frame leaves a pack before I rule on the measure of the game's own built page".

  node src/world/bodies/dev/flash-still.mjs --seed <seed>
  python3 assets-src/body-common/flash-proof.py

The stills (src/world/bodies/dev/flash-still.mjs) are of one tick of the rules in each of the four windows: the real
level of land 1, the game's painted floor and marks, the scene's own sink. The tick is drawn three times:
  MADE    the painters ask the sink's `shapeOf` (src/contracts/world.ts) for the shape of the body's plain frame;
  STORED  the page hides the word from the painters, each lays its stored `flash-` frame, as before the word;
  NONE    the page drops every flash: the control that says the flash is in the other two.

WHAT THIS SCRIPT MEASURES, each still at its full size, pixel by pixel:
- MADE against NONE and STORED against NONE: the pixels that differ. The script STOPS where either pair is one
  picture (nothing would be shown by setting them side by side), and where the page's own counts do not agree: as
  many flashes laid in MADE (made at the draw, and the layers of an elite whose head travels by their stored
  frames: flash.ts, FLASH.stored) as stored in STORED as dropped in NONE.
- MADE against STORED: the pixels that differ at all, those that differ by more than CLOSE of 255 in a channel, the
  largest difference in a channel, and how many of the pixels the flash touches (MADE against NONE) that is.
  NO GATE of this script on that pair: the number is the measure the lead asked for of the painter's side, on the
  dev page's own scene and software drawing. The game's own built page is the scene's builder's to measure.

THE SHEET: a row a window (its size, the pixels a L and the rules' zoom); the place of the picture with the most
flashes at 100 percent in the three ways, and the pixels of that place where MADE and STORED differ by more than
CLOSE, marked on a dark cell.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', '../body-ice/painted-proof.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'flash')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The flash made at the draw, the painter's side (one tick three ways, four windows)"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
TITLE = "The flash made at the draw, the painter's side: one tick of the real level drawn three ways. BUILT on the dev page; the game's own page is the scene's to measure."
WAYS = ['made', 'stored', 'none']
HEADS = {
    'made': "MADE: the painters ask the sink's shapeOf for the plain frame's shape",
    'stored': 'STORED: the word hidden by the page, each painter lays its stored flash frame',
    'none': 'NONE: every flash dropped by the page (the control)',
    'off': 'WHERE MADE AND STORED DIFFER by more than {close} of 255 in a channel (pale on dark)',
}
CLOSE = 1               # the sheet's own: a pixel is called the same where no channel is off by more than this of 255
CROP = (520, 360)       # the sheet's own: the place shown at 100 percent, in px of the still
KINDS = ['white', 'wash', 'other']
KIND_WORDS = {'white': "the hit's white", 'wash': "the ice's wash", 'other': "a rim's line or the reduced hit's tint"}


def still(s):
    path = os.path.join(ROOT, s['file'])
    data = open(path, 'rb').read()
    if hashlib.sha256(data).hexdigest() != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the ride wrote")
    im = Image.open(path).convert('RGB')
    if im.size != (s['width'], s['height']):
        sys.exit(f"STOPPED, no sheet written: {s['file']} is {im.size[0]}x{im.size[1]}, the window is {s['width']}x{s['height']}")
    return im


def off(a, b):
    """The largest difference of 255 in a channel, pixel by pixel."""
    return np.abs(np.asarray(a, dtype=np.int16) - np.asarray(b, dtype=np.int16)).max(axis=2)


def place(flashes, width, height):
    """The corner of the CROP that holds the most kinds of flash, and of those the most flashes: a crop about each flash is tried."""
    cw, ch = min(CROP[0], width), min(CROP[1], height)
    best, corner = None, (max(0, (width - cw) // 2), max(0, (height - ch) // 2))
    for f in flashes:
        x = int(min(max(f['px'] - cw / 2, 0), width - cw))
        y = int(min(max(f['py'] - ch * 0.7, 0), height - ch))     # a body stands above its feet
        inside = [g for g in flashes if x <= g['px'] < x + cw and y + ch * 0.25 <= g['py'] < y + ch]
        score = (len({g['kind'] for g in inside}), len(inside))
        if best is None or score > best:
            best, corner = score, (x, y)
    return corner, (cw, ch)


def main():
    path = os.path.join(OUT, 'FLASH.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/flash-still.mjs --seed <seed>')
    ride = json.load(open(path))
    os.makedirs(PROOF, exist_ok=True)
    rows, measures, said = [], {}, []
    for name in ride['windows']:
        stills = {s['way']: s for s in ride['stills'] if s['window'] == name}
        if sorted(stills) != sorted(WAYS):
            sys.exit(f'STOPPED, no sheet written: {name}: the ride wrote {sorted(stills)}, the sheet needs {WAYS}')
        if len({s['tick'] for s in stills.values()}) != 1:
            sys.exit(f'STOPPED, no sheet written: {name}: the three stills are not of one tick')
        ims = {w: still(stills[w]) for w in WAYS}
        counts = {w: stills[w]['flashes'] for w in WAYS}
        made, kept = counts['made']['made'], counts['made']['stored']
        n = made + kept
        # the page's own counts: in MADE every flash made but the layers' that the sheets keep (flash.ts, FLASH.stored),
        # in STORED every one stored, in NONE every one dropped, and none the other way
        want = {'made': (made, kept, 0), 'stored': (0, n, 0), 'none': (0, 0, n)}
        for w in WAYS:
            got = (counts[w]['made'], counts[w]['stored'], counts[w]['dropped'])
            if made == 0 or got != want[w] or sum(counts[w][k] for k in KINDS) != n:
                sys.exit(f'STOPPED, no sheet written: {name}: {w}: the page counted made, stored, dropped {got}, not {want[w]}')
        in_made, in_stored, pair = off(ims['made'], ims['none']), off(ims['stored'], ims['none']), off(ims['made'], ims['stored'])
        touched, touched_stored = int((in_made > 0).sum()), int((in_stored > 0).sum())
        if touched == 0 or touched_stored == 0:
            sys.exit(f'STOPPED, no sheet written: {name}: {"MADE" if touched == 0 else "STORED"} and NONE are one picture: the flash is not in it')
        differ, far, most = int((pair > 0).sum()), int((pair > CLOSE).sum()), int(pair.max())
        kinds = {k: counts['made'][k] for k in KINDS}
        m = {
            'width': stills['made']['width'], 'height': stills['made']['height'], 'tick': stills['made']['tick'], 'clockS': stills['made']['clockS'],
            'bodiesHanded': stills['made']['bodies'], 'flashes': n, 'madeAtTheDraw': made, 'storedLayersInMade': kept, 'kinds': kinds,
            'pixelsMadeOffNone': touched, 'pixelsStoredOffNone': touched_stored,
            'pixelsMadeOffStored': differ, 'pixelsMadeOffStoredOverClose': far, 'largestOffOf255': most,
            'pxPerL': counts['made']['pxPerL'], 'basePxPerL': counts['made']['basePxPerL'], 'zoom': counts['made']['zoom'],
            'sha256': {w: stills[w]['sha256'] for w in WAYS},
        }
        measures[name] = m
        said.append(f"MEASURED {name} {m['width']}x{m['height']}, tick {m['tick']}: {n} flashes ({', '.join(f'{kinds[k]} {k}' for k in KINDS)}), {made} made at the draw and {kept} of an elite's layers stored, on {m['bodiesHanded']} bodies handed; MADE off NONE in {touched} px, STORED off NONE in {touched_stored} px; MADE off STORED in {differ} px, in {far} px by more than {CLOSE} of 255, at most {most} of 255")
        (x, y), (cw, ch) = place(counts['made']['at'], m['width'], m['height'])
        box = (x, y, x + cw, y + ch)
        mark = Image.fromarray(np.where(pair[y:y + ch, x:x + cw, None] > CLOSE, np.uint8(235), np.uint8(24)).repeat(3, axis=2))
        here = int((pair[y:y + ch, x:x + cw] > CLOSE).sum())
        cells = [P.captioned(ims[w].crop(box), HEADS[w]) for w in WAYS] + [P.captioned(mark, HEADS['off'].format(close=CLOSE) + f': {here} px of this place')]
        head = P.label(f"{S.WINDOWS.get(name, name)} {m['width']}x{m['height']}, {S.scale([counts['made']])}; tick {m['tick']} (second {m['clockS']:.2f}); the place at 100 percent, its corner at {x}, {y} px. "
                       f"{n} flashes in the picture: {', '.join(f'{kinds[k]} of {KIND_WORDS[k]}' for k in KINDS)}; in MADE {made} are made at the draw and {kept} are layers of an elite whose head travels, stored in every way. "
                       f"MEASURED on the whole still: the flash touches {touched} px made, {touched_stored} px stored; made and stored differ in {differ} px, in {far} px by more than {CLOSE} of 255, at most {most} of 255.",
                       width=4 * cw + 3 * P.PAD)
        rows.append(P.under([head, P.beside(cells)]))
    sheet = P.under(rows, gap=2 * P.PAD)
    first = ride['stills'][0]
    lines = [
        f"ROWS: the four windows. COLUMNS: one tick of the rules drawn three ways, then the pixels where the first two differ. Land 1's painted floor and marks as the game draws them; seed {ride['seed']}, the starter {ride['starter']}, the page's rider '{ride['rider']}' kept alive; the rules themselves hit and hold the bodies.",
        "BUILT: column 1 is the bodies' painters as they stand in this tree, on the dev page's own scene. Columns 2 and 3 are levers of the dev page alone. Both ways stand: no flash frame has left a pack.",
        f"The stills differ where they are set side by side (MEASURED by this script, which stops where they do not); drawn by {ride['browser']}, {ride['drawing']}.",
        STATUS,
    ]
    out = S.legend(sheet, TITLE, lines)
    file = os.path.join(PROOF, f'{STEM} - {out.width}x{out.height}.jpg')
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    size = S.write(out, file, fine=True)
    json.dump({'what': "the flash made at the draw, the painter's side: one tick three ways (assets-src/body-common/flash-proof.py)", 'tree': S.tree(), 'seed': ride['seed'], 'starter': ride['starter'], 'rider': ride['rider'], 'browser': ride['browser'], 'drawing': ride['drawing'], 'close': CLOSE, 'windows': measures},
              open(os.path.join(PROOF, 'flash-laid-measures.json'), 'w'), indent=2)
    for line in said:
        print(line)
    print(f'{os.path.relpath(file, ROOT)}  {out.width}x{out.height}  {size} bytes')


if __name__ == '__main__':
    main()
