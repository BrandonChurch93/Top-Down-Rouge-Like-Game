#!/usr/bin/env python3
"""THE VETERAN'S RING, THREE WAYS: a sheet for Brandon's eye, nothing built.

The lead's order of Dec 4, 2026, 10:49 PM MT (on Brandon's word of 10:17 PM MT, "a black outline instead of white", and
the one standing pale line left round a body, the veteran's ring of game-plan/LEAD-RULINGS.md l.259, LR202): "A SHEET
AND NOTHING BUILT, for his eye ...: one veteran of land 1 (the Boar Raider elite or the Gargoyle Hound elite as it rides
from level 6, your pick) drawn by the game on the palest and the darkest floor of land 1, wide and upright phone, at 100
and 300 percent, three ways side by side: (1) as built, the gold rim then the bone-white ring; (2) the second ring in
the rim's own gold in place of the bone-white (in grey still light-dark-light-dark, LR202's own test); (3) the
bone-white ring at half its strength. Beside each a plain elite, so that the eye tells veteran from elite in each way.
Your own list of faults on it. ... No code of the game moves for it."

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep
  node src/world/bodies/dev/ring-way-still.mjs --seed <seed> --floors out/work/bodies/icep
  python3 assets-src/body-common/ring-way-proof.py

NOTHING HERE IS BUILT: ways 2 and 3 are the bodies' dev page's lever (src/world/bodies/dev/dev.ts, outlineStill,
RingHow); way 1 is the game's own painter with the veteran's bit on its item.

WHAT THE SCRIPT MEASURES AND STOPS ON:
- the three ways of one place are of one size at one place, and each pair of them differs pixel for pixel;
- nothing differs right of the middle between the two bodies: the plain elite is one picture in all three ways;
- THE GREY (LR202, "In grey the edge reads light-dark-light-dark"): the CIE lightness (0 to 100) of each line from the
  body out, read from the plan's colours by their names, and of the light line's core as it stands in the still
  (the 90th of 100 of the pixels the lever changes), beside the floor's own under the same pixels. Reported; LR202 names no number, so no gate.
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
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'ringway')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The veteran's ring, three ways (a veteran Boar Raider elite beside a plain one; nothing built)"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
FLOORS = ['palest', 'darkest']
WAYS = ['built', 'gold', 'half']
PAIRS = (('built', 'gold'), ('built', 'half'), ('gold', 'half'))
ZOOM = 3
ROOM = 8    # the sheet's own: the floor shown round the two bodies, in px of the still (the stills are cut to it so that a part stays under 3 MB)
CORE = 90   # the script's own: the line's core is read as the 90th of 100 of the pixels the lever changes (most of them are the line's soft sides)
HEADS = {
    'built': '1. AS BUILT: the gold rim, then the bone-white ring',
    'gold': "2. NOT BUILT: the second ring in the rim's own gold",
    'half': '3. NOT BUILT: the bone-white ring at half its strength',
}


def still(s):
    data = open(os.path.join(ROOT, s['file']), 'rb').read()
    if hashlib.sha256(data).hexdigest() != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the page wrote")
    return Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def lightness(rgb):
    """CIE lightness, 0 to 100, of sRGB values (an array of ... x 3, 0 to 255)."""
    c = np.asarray(rgb, dtype=np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = lin @ np.array([0.2126, 0.7152, 0.0722])
    return np.where(y > (6 / 29) ** 3, 116 * np.cbrt(y) - 16, (29 / 3) ** 3 * y)


def of_colour(rgb):
    return float(lightness([[(rgb >> 16) & 255, (rgb >> 8) & 255, rgb & 255]])[0])


def hexed(rgb):
    return f'#{rgb:06X}'


def differs(a, b):
    return (np.asarray(a, dtype=np.int16) != np.asarray(b, dtype=np.int16)).any(axis=2)


def grey(im):
    """The picture in grey by its CIE lightness."""
    v = np.clip(np.round(lightness(np.asarray(im)) * 2.55), 0, 255).astype(np.uint8)
    return Image.fromarray(np.stack([v, v, v], axis=2))


def centred(im, width):
    out = Image.new('RGB', (max(width, im.width), im.height), S.BAND)
    out.paste(im, ((out.width - im.width) // 2, 0))
    return out


def main():
    path = os.path.join(OUT, 'RINGWAY.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/ring-way-still.mjs --seed <seed> --floors <folder>')
    ride = json.load(open(path))
    if ride['ways'] != WAYS:
        sys.exit(f"STOPPED: the stills are of the ways {ride['ways']}, the sheet's are {WAYS}")
    os.makedirs(PROOF, exist_ok=True)
    by = {(s['way'], s['window'], s['floor']): s for s in ride['stills']}
    L = ride['lines']
    named = {'edge': of_colour(L['edgeDarkRgb']), 'rimGold': of_colour(L['rim']['goldRgb']), 'rimDark': of_colour(L['rim']['darkRgb']),
             'ringDark': of_colour(L['ring']['darkRgb']), **{w: of_colour(L['lightAs'][w]) for w in WAYS}}
    measures, pairs, changed_all = {}, 0, []
    for name in ride['windows']:
        for floor in FLOORS:
            trio = {w: by.get((w, name, floor)) for w in WAYS}
            if any(v is None for v in trio.values()):
                sys.exit(f'STOPPED, no sheet written: {name}, {floor}: a still is missing')
            ims = {w: still(s) for w, s in trio.items()}
            if len({im.size for im in ims.values()}) != 1 or len({(s['place']['x'], s['place']['y']) for s in trio.values()}) != 1:
                sys.exit(f'STOPPED, no sheet written: {name}, {floor}: the three ways are not of one size at one place')
            s0 = trio['built']
            middle = int(round(s0['place']['x'] + s0['gapPx'] / 2))
            m = {'pairs': {}}
            ring = np.zeros((s0['height'], s0['width']), dtype=bool)
            for a, b in PAIRS:
                d = differs(ims[a], ims[b])
                if not d.any():
                    sys.exit(f'STOPPED, no sheet written: {name}, {floor}: {a} and {b} are one picture')
                if d[:, middle:].any():
                    sys.exit(f'STOPPED, no sheet written: {name}, {floor}: {a} and {b} differ on the plain elite ({int(d[:, middle:].sum())} px right of x {middle})')
                m['pairs'][f'{a}/{b}'] = int(d.sum())
                ring |= d
                pairs += 1
            floor_im = Image.open(os.path.join(ROOT, s0['floorFile'])).convert('RGB')
            fx, fy = (floor_im.width - s0['width']) // 2, (floor_im.height - s0['height']) // 2   # the page lays the floor about the still's middle
            under = np.asarray(floor_im.crop((fx, fy, fx + s0['width'], fy + s0['height'])))
            if differs(ims['built'], Image.fromarray(under)).all():
                sys.exit(f'STOPPED, no sheet written: {name}, {floor}: the floor under the still is not the floor it stands on')
            # the pixels the lever changes are the ring's light line as it shows; the floor's own is read under the same pixels
            # what the sheet shows of a still: the two bodies (every pixel that is not the floor's own, in any way) and ROOM px of floor round them
            ys, xs = np.where(np.any([differs(ims[w], Image.fromarray(under)) for w in WAYS], axis=0))
            m['shown'] = [max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), min(s0['width'], int(xs.max()) + 1 + ROOM), min(s0['height'], int(ys.max()) + 1 + ROOM)]
            m['ringPx'] = int(ring.sum())
            m['floorUnderRing'] = float(np.median(lightness(under[ring])))
            for w in WAYS:
                m[w] = float(np.percentile(lightness(np.asarray(ims[w])[ring]), CORE))
            measures[f'{name}/{floor}'] = m
            changed_all.append(m['ringPx'])

    def span(v, fmt='{:.0f}'):
        return fmt.format(min(v)) if abs(max(v) - min(v)) < 0.5 else fmt.format(min(v)) + ' to ' + fmt.format(max(v))

    words = {'built': 'bone-white', 'gold': "the rim's gold", 'half': 'bone-white at half'}
    said = [
        f"MEASURED: {pairs} pairs of stills set side by side each differ pixel for pixel (1 and 2, 1 and 3, 2 and 3, at {len(measures)} places; {span(changed_all)} px a place); "
        f"0 px differ on the plain elite's side: the plain elite is one picture in all three ways, the lever moves the veteran's light line alone.",
        f"THE LINES, from the body out, the plan's own by their names (game-plan/LEAD-RULINGS.md l.232, l.259): the body's dark edge {hexed(L['edgeDarkRgb'])}; the rim, gold {hexed(L['rim']['goldRgb'])} {L['rim']['goldPx']} px, dark {hexed(L['rim']['darkRgb'])} {L['rim']['darkPx']} px; "
        f"the ring, light {L['ring']['lightPx']} px, dark {hexed(L['ring']['darkRgb'])} {L['ring']['darkPx']} px, in device px in every window. The light line: 1 {hexed(L['lightAs']['built'])}, 2 {hexed(L['lightAs']['gold'])}, 3 {hexed(L['lightAs']['half'])} (the bone-white mixed half and half with the dark line it lies on).",
        f"MEASURED, IN GREY (CIE lightness, 0 dark to 100 light; LR202: \"In grey the edge reads light-dark-light-dark\"), the colours by name, from the body out: dark edge {named['edge']:.0f}, RIM GOLD {named['rimGold']:.0f}, dark {named['rimDark']:.0f}, "
        f"RING 1 {named['built']:.0f}, 2 {named['gold']:.0f}, 3 {named['half']:.0f}, dark {named['ringDark']:.0f}. So way 2 still reads light-dark-light-dark, both lights {named['gold']:.0f}; way 3's light stands {named['half'] - named['ringDark']:.0f} over its dark where way 1's stands {named['built'] - named['ringDark']:.0f}. No gate: LR202 names no number.",
        f"MEASURED, the ring's light line AS IT SHOWS in the stills (the line's core: the {CORE}th of 100 of the grey of the pixels the lever changes; most are its soft sides) beside the floor's own under the same pixels (the median): "
        + '; '.join(f"{S.WINDOWS.get(k.split('/')[0], k)} {k.split('/')[1]}: floor {m['floorUnderRing']:.0f}, 1 {m['built']:.0f}, 2 {m['gold']:.0f}, 3 {m['half']:.0f}" for k, m in measures.items()) + '.',
    ]
    faults_file = os.path.join(HERE, 'ring-way-faults.txt')
    faults = [l.strip() for l in open(faults_file, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(faults_file) else []
    blocks = {}
    for name in ride['windows']:
        s0 = by[('built', name, FLOORS[0])]
        cam = {'pxPerL': s0['pxPerL'], 'zoom': s0['zoom'], 'basePxPerL': s0['pxPerL'] * s0['zoom']}
        shown = {f: tuple(measures[f'{name}/{f}']['shown']) for f in FLOORS}
        wide = max(b[2] - b[0] for b in shown.values()) * ZOOM
        rows = [P.label(f"{S.WINDOWS.get(name, name).upper()} {s0['windowWidthPx']}x{s0['windowHeightPx']}, {S.scale([cam])}. In each picture: LEFT the veteran, RIGHT the same elite plain. Each picture at 100 percent, then the same picture at {ZOOM}00 percent.", size=P.SMALL + 4)]
        for floor in FLOORS:
            cells = []
            for w in WAYS:
                im = still(by[(w, name, floor)]).crop(shown[floor])
                cells.append(P.under([P.label(f'{HEADS[w]}. The {floor} place of the floor.', width=wide), P.label('100 percent', size=P.SMALL - 2), centred(im, wide), P.label(f'{ZOOM}00 percent', size=P.SMALL - 2), P.big(im, ZOOM)], gap=4))
            rows.append(P.beside(cells))
        cells = []
        for w in WAYS:
            cells.append(P.under([P.label(f'{HEADS[w]}. IN GREY, the palest place, {ZOOM}00 percent (a sheet\'s own view: the game draws no grey).', width=wide), P.big(grey(still(by[(w, name, FLOORS[0])]).crop(shown[FLOORS[0]])), ZOOM)], gap=4))
        rows.append(P.beside(cells))
        blocks[name] = P.under(rows)
    main_of = S.main_of()
    lines = [
        f"COLUMNS: 1 AS BUILT (the gold rim, then the bone-white ring, LR202); 2 the ring's light line in the rim's own gold; 3 the bone-white line at half its strength. ROWS: the palest and the darkest place of land 1's painted floor as the game draws it "
        f"(seed {ride['seed']}, the run's first tick), each at 100 and at {ZOOM}00 percent (nearest pixel); last the three ways in grey. ONE SHEET IN TWO FILES, a window a file (no proof over 3 MB): the wide window, the upright phone.",
        f"WHO: a veteran Boar Raider elite (an elite of a land's level {L['ring']['fromLevel']} on wears the ring; the scene sets the veteran's bit) and beside it the same elite plain, both living, at the first frame of their walk. The plan's elite is 1.35 L long: 108.0 px wide window, 130.2 px upright phone.",
        "BUILT: column 1, the game's own painter. NOT BUILT, nothing of the game moved: columns 2 and 3 are a lever of the bodies' dev page (src/world/bodies/dev/dev.ts, RingHow). The pack is this tree's own pictures "
        f"({main_of}: the outline of every body is the dark edge alone). The veteran's one added part of LR201 is not in these pictures: the ring is the only thing that tells the two apart here.",
        *said,
        *[f'A FRESH EYE (the painter\'s own list, no number; kinds of kit/FAULTS.md): {f}' for f in faults],
        "THE HUD NOTE: the approved HUD picture draws its boar 0.66 x 0.76 L in a view 2.73 times larger (game-plan/BALANCE-feel.md l.237, l.74); the plan's size holds here.",
        f"Drawn by {ride['browser']}, {ride['drawing']}.",
        STATUS,
    ]
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    made = []
    for n, name in enumerate(ride['windows']):
        s0 = by[('built', name, FLOORS[0])]
        sheet = S.legend(blocks[name], f"The veteran's ring, three ways, for Brandon's eye: as built; in the rim's gold; bone-white at half. A veteran beside a plain elite on land 1's floor. Nothing built of 2 and 3. "
                         f"Part {n + 1} of {len(ride['windows'])}: the {S.WINDOWS.get(name, name)} {s0['windowWidthPx']}x{s0['windowHeightPx']}.", lines)
        f = os.path.join(PROOF, f"{STEM}, part {n + 1} of {len(ride['windows'])}, {S.WINDOWS.get(name, name)} at 100 and {ZOOM}00 percent, {main_of} - {sheet.width}x{sheet.height}.jpg")
        made.append((f, sheet, S.write(sheet, f, fine=True)))
    json.dump({'what': "the veteran's ring, three ways, nothing built (assets-src/body-common/ring-way-proof.py)", 'tree': S.tree(), 'main': main_of, 'seed': ride['seed'], 'elite': ride['elite'],
               'lines': L, 'greyByName': named, 'pairsThatDiffer': pairs, 'places': measures}, open(os.path.join(PROOF, 'ring-way-measures.json'), 'w'), indent=2)
    for line in said:
        print(line)
    for f, sheet, size in made:
        print(f'{os.path.relpath(f, ROOT)}  {sheet.width}x{sheet.height}  {size} bytes')


if __name__ == '__main__':
    main()
