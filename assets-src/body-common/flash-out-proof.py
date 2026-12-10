#!/usr/bin/env python3
"""THE FLASH FRAMES OUT OF THE PACKS: the stills of a hit with the frames in and out, and the count of pixels that differ.

The lead's ruling of Dec 4, 2026, 11:12 PM MT: "your 135 makeable frames leave part.json ... Owed with the hand-in:
stills of a hit on the Boar Raider, the Hound, the Ogre-Knight and one elite with the frames in and out, wide and
upright phone at 100 and 300 percent, with the count of pixels that differ".

  node src/world/bodies/dev/flash-out-still.mjs --seed <seed>
  python3 assets-src/body-common/flash-out-proof.py

The stills (flash-out-still.mjs): the real level of land 1, its painted floor and marks as the game draws them, the
real rules riding the seed to their first tick that lands a hit on the body well inside the view. That one tick:
  STORED  the packs with the flash frames put back; the way before the word: the stored frame laid as a picture
          (the dev page's lever; no painter lays it so any more);
  IN      the packs with the flash frames put back; the game's way: the painter asks the sink's `shapeOf`, the
          frames lie in the pack unused;
  OUT     the packs as this tree's sources name them, no flash frame the draw can make; the game's way. AS BUILT.
  NONE    the same page as OUT with every flash dropped: the control, not shown.

WHAT THE SCRIPT MEASURES AND STOPS ON:
- each still is the file the ride wrote (sha256), of the window's size; the four ways of a body are of one tick;
- the page's own counts: OUT and IN lay the same flashes the same way (made at the draw; an elite's travelling
  head layers by their stored frames, which stay), STORED lays every one as a stored frame, NONE drops every one;
- THE CONTROL: OUT differs from NONE inside the place shown: the hit's flash is in the picture;
- IN against OUT, on the whole still: the pixels that differ at all, those that differ by more than CLOSE of 255
  in a channel, the largest difference. The script STOPS where a pixel differs by more than CLOSE: the two packs
  lay their frames at other places of their sheets, so a sprite's edge may round another way by one level, and no more;
- STORED against OUT, on the whole still: the same three numbers, no gate (the way before the word is gone).

THE SHEETS: one a window; a row a body (its level, tick, the pixels a L and the rules' zoom); the place of the hit
at 100 percent three ways, at 300 percent three ways, and the pixels of that place where IN and OUT differ at all.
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
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'flashout')
PROOF = os.path.join(HERE, 'proof')
STEM = 'Dusk Knight - The flash frames out of the packs, a hit with the frames in and out'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
WAYS = ['stored', 'in', 'out', 'none']
SHOWN = ['stored', 'in', 'out']
HEADS = {
    'stored': 'FRAMES IN, the way before the word: the stored flash frame laid as a picture (NOT BUILT any more)',
    'in': "FRAMES IN the pack, the game's way: the shape made at the draw; the frames lie unused",
    'out': "FRAMES OUT of the pack, the game's way: AS BUILT in this tree",
}
ZOOM = 3
CLOSE = 1     # the sheet's own: a pixel is called the same where no channel is off by more than this of 255
SIDE = 200    # the sheet's own: the side of the place shown at 100 percent, in px of the still
FEET = 0.72   # the sheet's own: how far down the place the body's feet stand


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


def three(pair):
    return int((pair > 0).sum()), int((pair > CLOSE).sum()), int(pair.max())


def main():
    path = os.path.join(OUT, 'FLASHOUT.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/flash-out-still.mjs --seed <seed>')
    ride = json.load(open(path))
    os.makedirs(PROOF, exist_ok=True)
    main_of = S.main_of()
    pack_in = ride['packIn']
    if not main_of.endswith(pack_in['main'][:8]):
        sys.exit(f"STOPPED, no sheet written: the frames put back are those of {pack_in['main'][:8]}, the tree stands on {main_of}")
    put_back = ', '.join(f'{n} of {p}' for p, n in sorted(pack_in['parts'].items()))
    measures, said, files = {}, [], []
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    for name in ride['windows']:
        rows, measures[name] = [], {}
        for body in ride['bodies']:
            stills = {s['way']: s for s in ride['stills'] if s['window'] == name and s['body'] == body['part']}
            what = f"{name}: {body['name']}"
            if sorted(stills) != sorted(WAYS):
                sys.exit(f'STOPPED, no sheet written: {what}: the ride wrote {sorted(stills)}, the sheet needs {WAYS}')
            if len({s['tick'] for s in stills.values()}) != 1:
                sys.exit(f'STOPPED, no sheet written: {what}: the four stills are not of one tick')
            if stills['out']['flashFramesInPack'] != 0 or stills['none']['flashFramesInPack'] != 0 or stills['in']['flashFramesInPack'] != pack_in['frames'] or stills['stored']['flashFramesInPack'] != pack_in['frames']:
                sys.exit(f'STOPPED, no sheet written: {what}: the pages were not loaded with the packs the sheet says')
            ims = {w: still(stills[w]) for w in WAYS}
            counts = {w: stills[w]['flashes'] for w in WAYS}
            made, kept = counts['out']['made'], counts['out']['stored']
            n = made + kept
            want = {'out': (made, kept, 0), 'in': (made, kept, 0), 'stored': (0, n, 0), 'none': (0, 0, n)}
            for w in WAYS:
                got = (counts[w]['made'], counts[w]['stored'], counts[w]['dropped'])
                if made == 0 or got != want[w]:
                    sys.exit(f'STOPPED, no sheet written: {what}: {w}: the page counted made, stored, dropped {got}, not {want[w]}')
            s = stills['out']
            width, height = s['width'], s['height']
            x = int(min(max(s['hit']['px'] - SIDE / 2, 0), width - SIDE))
            y = int(min(max(s['hit']['py'] - SIDE * FEET, 0), height - SIDE))
            box = (x, y, x + SIDE, y + SIDE)
            control = off(ims['out'], ims['none'])
            here_control = int((control[y:y + SIDE, x:x + SIDE] > 0).sum())
            if here_control == 0:
                sys.exit(f'STOPPED, no sheet written: {what}: OUT and NONE are one picture in the place shown: the flash of the hit is not in it')
            pair, before = off(ims['in'], ims['out']), off(ims['stored'], ims['out'])
            differ, far, most = three(pair)
            b_differ, b_far, b_most = three(before)
            if far:
                sys.exit(f'STOPPED, no sheet written: {what}: IN and OUT differ by more than {CLOSE} of 255 in {far} px (at most {most})')
            here = int((pair[y:y + SIDE, x:x + SIDE] > 0).sum())
            m = {
                'width': width, 'height': height, 'level': s['level'], 'tick': s['tick'], 'clockS': s['clockS'], 'bodyId': s['hit']['id'],
                'bodiesHanded': s['bodies'], 'flashes': n, 'madeAtTheDraw': made, 'storedLayers': kept,
                'pixelsOutOffNone': int((control > 0).sum()), 'pixelsOutOffNoneInThePlace': here_control,
                'pixelsInOffOut': differ, 'pixelsInOffOutOverClose': far, 'largestInOffOutOf255': most, 'pixelsInOffOutInThePlace': here,
                'pixelsStoredOffOut': b_differ, 'pixelsStoredOffOutOverClose': b_far, 'largestStoredOffOutOf255': b_most,
                'pxPerL': counts['out']['pxPerL'], 'basePxPerL': counts['out']['basePxPerL'], 'zoom': counts['out']['zoom'],
                'place': [x, y, SIDE, SIDE], 'sha256': {w: stills[w]['sha256'] for w in WAYS},
            }
            measures[name][body['part']] = m
            said.append(f"MEASURED {name} {width}x{height}, {body['name']} (level {s['level']}, tick {s['tick']}): {n} flashes on {s['bodies']} bodies handed ({made} made at the draw, {kept} stored layers); "
                        f"IN off OUT in {differ} px of {width * height}, {far} by more than {CLOSE} of 255, at most {most}; STORED off OUT in {b_differ} px, {b_far} by more than {CLOSE}, at most {b_most}; "
                        f"the control: OUT off NONE in {m['pixelsOutOffNone']} px, {here_control} of them in the place shown")
            mark = P.big(Image.fromarray(np.where(pair[y:y + SIDE, x:x + SIDE, None] > 0, np.uint8(235), np.uint8(24)).repeat(3, axis=2)), ZOOM)
            cells = [P.captioned(ims[w].crop(box), f'100 percent. {HEADS[w]}') for w in SHOWN]
            cells += [P.captioned(P.big(ims[w].crop(box), ZOOM), f'{ZOOM * 100} percent. {HEADS[w]}') for w in SHOWN]
            cells += [P.captioned(mark, f'{ZOOM * 100} percent. WHERE IN AND OUT DIFFER AT ALL (pale on dark): {here} px of this place, none by more than {CLOSE} of 255')]
            row = P.beside(cells)
            head = P.label(f"{body['name'].upper()}: {S.WINDOWS.get(name, name)} {width}x{height}, {S.scale([counts['out']])}; level {s['level']}, tick {s['tick']} (second {s['clockS']:.2f}), the rules' own hit; the place shown is {SIDE} px a side, its corner at {x}, {y} px. "
                           f"{n} flashes in the whole picture on {s['bodies']} bodies handed: {made} made at the draw, {kept} layers of an elite whose head travels (stored, they stay). "
                           f"MEASURED on the whole still: IN and OUT differ in {differ} px of {width * height}, in {far} px by more than {CLOSE} of 255, at most {most} of 255; "
                           f"STORED and OUT differ in {b_differ} px, in {b_far} by more than {CLOSE}, at most {b_most}. The control: OUT with every flash dropped differs in {m['pixelsOutOffNone']} px, {here_control} of them here.",
                           width=row.width)
            rows.append(P.under([head, row]))
        sheet = P.under(rows, gap=2 * P.PAD)
        first = ride['stills'][0]
        lines = [
            f"WINDOW: {S.WINDOWS.get(name, name)} {first['width'] if first['window'] == name else rows and measures[name][ride['bodies'][0]['part']]['width']}x{measures[name][ride['bodies'][0]['part']]['height']}. ROWS: the four bodies. COLUMNS: one tick of the rules, the place of the hit at 100 percent three ways, then at {ZOOM * 100} percent three ways, then the pixels where IN and OUT differ.",
            f"THE FLOOR: land 1's painted floor and marks as the game draws them; seed {ride['seed']}, the first ride's starter, the page's rider '{ride['rider']}' kept alive; the rules themselves land the hit. {main_of}.",
            f"BUILT: the column FRAMES OUT is this tree: no pack holds a flash frame the draw can make. FRAMES IN is a proof's pack under out/work/ with the {pack_in['frames']} frames put back as {main_of} named them ({put_back}); STORED is a lever of the dev page alone.",
            f"MEASURED by this script, which stops where the stills are not what it says: the hit's flash is in the place shown (OUT differs from the control); IN and OUT differ nowhere by more than {CLOSE} of 255. Drawn by {ride['browser']}, {ride['drawing']}.",
            STATUS,
        ]
        out = S.legend(sheet, f"The flash frames out of the packs: a hit with the frames in and out, {S.WINDOWS.get(name, name)}. {main_of}.", lines)
        file = os.path.join(PROOF, f"{STEM} ({S.WINDOWS.get(name, name)}, {main_of}) - {out.width}x{out.height}.jpg")
        size = S.write(out, file, fine=True)
        files.append((file, out.width, out.height, size))
    json.dump({'what': 'the flash frames out of the packs: a hit with the frames in and out (assets-src/body-common/flash-out-proof.py)', 'tree': S.tree(), 'main': main_of, 'seed': ride['seed'], 'rider': ride['rider'], 'browser': ride['browser'], 'drawing': ride['drawing'], 'close': CLOSE, 'framesPutBack': pack_in, 'windows': measures},
              open(os.path.join(PROOF, 'flash-out-measures.json'), 'w'), indent=2)
    for line in said:
        print(line)
    for file, w, h, size in files:
        print(f'{os.path.relpath(file, ROOT)}  {w}x{h}  {size} bytes')


if __name__ == '__main__':
    main()
