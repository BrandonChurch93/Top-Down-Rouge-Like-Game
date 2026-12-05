#!/usr/bin/env python3
"""TAKE 3 OF THE ICE, NOTHING CUT: three upright clusters beside the two pieces that serve a Boar Raider today.

The lead's yes of Dec 4, 2026, 4:12 PM MT: "YES, one take of the clusters as you ask it (three separate upright
clusters of pale ice, taller than broad, open at the middle, foot broad, the game's raised angle, plain ground) ...
by the kit's method, the kept take beside the two pieces of today on a sheet before anything is cut."

  node src/world/bodies/dev/take3-still.mjs --seed <seed> --floors <folder of floors.json>
  python3 assets-src/body-ice/take3-proof.py

NOTHING IS CUT AND NOTHING IS BUILT: the take (original/t3_ice.png, a generated WORKING picture, NOT APPROVED) is read
as it came; the column THE TAKE is a lever of the bodies' dev page alone (src/world/bodies/dev/dev.ts, IceLever.take):
the game's own lay of today (src/world/bodies/ice.ts, GLASS, clusterOf), the take's three pieces standing for the
three clusters by their own shapes.

THE SHEETS:
  part 1  the pieces at one height on a plain ground: today's two upright clusters (pieces/cluster-1.png and
          cluster-2.png, the two that serve a Boar Raider) and the take's three; then the rows of held bodies at 100
          percent in the four windows on the palest and the darkest place of land 1's painted floor, TODAY beside
          THE TAKE;
  part 2  the wide window's rows at 300 percent.

WHAT THIS SCRIPT MEASURES (it STOPS and writes no sheet where a proof fails):
- the two stills of a row set side by side are of one size and DIFFER pixel for pixel; so do each of them and the
  row with no cluster;
- from what the page said of each body's cluster (TAKE3.json, `tall`): which piece stood behind it, whether its
  breadth was PRESSED (its shape not kept), and how many different pieces the five wear;
- what a row's clusters change of the picture, against the same row with no cluster (the measure of take2-proof.py,
  unchanged: for every pixel changed the CIELAB distance, CIE76; the pixels, the mean, the 95th of 100).
No gate on the loudness: reported, the lead's to rule.
"""
import hashlib, importlib.util, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import sheet as S  # noqa: E402


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', 'painted-proof.py')
T2 = module('take2_proof', 'take2-proof.py')
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'take3')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze, take 3 (three upright clusters), nothing cut, beside today's two pieces on land 1's painted floor"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
TAKE = 'assets-src/body-ice/original/t3_ice.png'
TODAY = ['cluster-1', 'cluster-2']      # the two upright pieces of the cut: those that serve a Boar Raider (src/world/bodies/ice.ts, clusterOf)
FLOORS = ['palest', 'darkest']
ROWS = {'five': 'five held Boar Raiders', 'hound': 'five held, a Gargoyle Hound among four Boar Raiders'}
HEADS = {'today': "TODAY, as built: behind a Boar Raider the cut's two upright clusters, pressed to its box", 'take': 'THE TAKE, not built, nothing cut: its three clusters by their own shapes'}
PAINT = 8            # as the page reads a take (src/world/bodies/dev/ice-painted.ts, PAINTED_ICE.paint): a pixel holds paint from this of 255
HIGH = 380           # the sheet's own: the height the pieces are set at on the plain ground, in px
GROUNDS = [(110, 110, 110), (30, 34, 40)]   # the sheet's own two plain grounds
ZOOM = 3


def pieces_of_take():
    """The take as it came, parted by its empty columns, each piece closed to its own rows (as the page parts it)."""
    im = Image.open(os.path.join(ROOT, TAKE)).convert('RGBA')
    alpha = np.asarray(im)[..., 3]
    cols = (alpha >= PAINT).any(axis=0)
    runs, start = [], None
    for x, c in enumerate(list(cols) + [False]):
        if c and start is None:
            start = x
        if not c and start is not None:
            runs.append((start, x))
            start = None
    out = []
    for x0, x1 in runs:
        ys = np.where((alpha[:, x0:x1] >= PAINT).any(axis=1))[0]
        out.append((im.crop((x0, int(ys[0]), x1, int(ys[-1]) + 1)), [x0, int(ys[0]), x1 - x0, int(ys[-1]) + 1 - int(ys[0])]))
    return im, out


def on_ground(pieces, ground):
    """Pieces at one height, their feet on one line, on a plain ground."""
    scaled = [p.resize((max(1, round(p.width * HIGH / p.height)), HIGH), Image.LANCZOS) for p in pieces]
    gap = 36
    out = Image.new('RGBA', (sum(s.width + gap for s in scaled) + gap, HIGH + 2 * gap), ground + (255,))
    x = gap
    for s in scaled:
        out.alpha_composite(s, (x, gap))
        x += s.width + gap
    return out.convert('RGB')


def still(s):
    data = open(os.path.join(ROOT, s['file']), 'rb').read()
    if hashlib.sha256(data).hexdigest() != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the page wrote")
    return Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def main():
    path = os.path.join(OUT, 'TAKE3.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/take3-still.mjs --seed <seed> --floors <folder>')
    ride = json.load(open(path))
    os.makedirs(PROOF, exist_ok=True)
    take_sha = hashlib.sha256(open(os.path.join(ROOT, TAKE), 'rb').read()).hexdigest()
    whole, parts = pieces_of_take()
    if len(parts) != 3 or [b for _, b in parts] != ride['take']['boxes']:
        sys.exit(f"STOPPED, no sheet written: the take parts into {len(parts)} pieces here, the page read {ride['take']['boxes']}")
    shapes = [f'{b[2]}x{b[3]} px (as broad as {b[2] / b[3]:.2f} of its height)' for _, b in parts]
    today = [Image.open(os.path.join(HERE, 'pieces', f'{n}.png')).convert('RGBA') for n in TODAY]
    today_shapes = [f'{n} {p.width}x{p.height} px ({p.width / p.height:.2f})' for n, p in zip(TODAY, today)]

    by = {(s['row'], s['way'], s['window'], s['floor']): s for s in ride['stills']}
    measures, pairs = {}, 0
    for name in ride['windows']:
        for floor in FLOORS:
            for row in ROWS:
                trio = {w: by.get((row, w, name, floor)) for w in ('today', 'take', 'none')}
                if any(v is None for v in trio.values()):
                    sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {row}: a still of the three is missing')
                ims = {w: still(s) for w, s in trio.items()}
                if len({im.size for im in ims.values()}) != 1:
                    sys.exit(f"STOPPED, no sheet written: {name}, {floor}, {row}: the stills are of {sorted({im.size for im in ims.values()})}, not of one size")
                for a, b in (('today', 'take'), ('today', 'none'), ('take', 'none')):
                    if not (np.asarray(ims[a]) != np.asarray(ims[b])).any():
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {row}: {a} and {b} are one picture')
                    pairs += 1
                m = {}
                for w in ('today', 'take'):
                    loud, _ = T2.loud(ims[w], ims['none'])
                    said = trio[w]['tall']
                    if len(said) != trio[w]['count']:
                        sys.exit(f"STOPPED, no sheet written: {name}, {floor}, {row}, {w}: {len(said)} clusters were said for {trio[w]['count']} bodies")
                    # a picture a body wears: its piece and whether it is mirrored (by the id's turn, as ice.ts lays it) is not said by the page; the piece is
                    m[w] = {'clusters': loud, 'pieces': [t['piece'] for t in said], 'pressed': sum(1 for t in said if t['pressed']), 'bodies': len(said),
                            'widePx': [round(t['wideL'] * trio[w]['pxPerL'], 1) for t in said], 'highPx': [round(t['highL'] * trio[w]['pxPerL'], 1) for t in said]}
                measures[f'{name}/{floor}/{row}'] = m

    def over(row, way, key):
        return [measures[f'{n}/{f}/{row}'][way]['clusters'][key] for n in ride['windows'] for f in FLOORS]

    def span(v, fmt='{:.1f}'):
        return fmt.format(min(v)) + ' to ' + fmt.format(max(v))

    five = {w: [measures[f'{n}/{f}/five'][w] for n in ride['windows'] for f in FLOORS] for w in ('today', 'take')}
    pressed = {w: (sum(m['pressed'] for m in five[w]), sum(m['bodies'] for m in five[w])) for w in five}
    kinds = {w: sorted({len(set(m['pieces'])) for m in five[w]}) for w in five}
    hound = {w: [measures[f'{n}/{f}/hound'][w] for n in ride['windows'] for f in FLOORS] for w in ('today', 'take')}
    hound_pressed = {w: (sum(m['pressed'] for m in hound[w]), sum(m['bodies'] for m in hound[w])) for w in hound}
    said = [
        f"MEASURED: {pairs} pairs of stills set against each other each differ pixel for pixel; the three stills of a row are of one size.",
        f"MEASURED, the five Boar Raiders, the four windows on both places: clusters PRESSED (shape not kept) today {pressed['today'][0]} of {pressed['today'][1]}, the take {pressed['take'][0]} of {pressed['take'][1]}; different pieces behind the five: today {kinds['today']}, the take {kinds['take']}.",
        f"MEASURED, the row with the Hound: pressed today {hound_pressed['today'][0]} of {hound_pressed['today'][1]}, the take {hound_pressed['take'][0]} of {hound_pressed['take'][1]}.",
        f"MEASURED, what the five's clusters change of the picture against the same row with no cluster (CIELAB distance, CIE76; 8 places): pixels today {span(over('five', 'today', 'pixels'), '{:.0f}')}, the take {span(over('five', 'take', 'pixels'), '{:.0f}')}; mean today {span(over('five', 'today', 'mean'))}, the take {span(over('five', 'take', 'mean'))}; 95th of 100 today {span(over('five', 'today', 'p95'))}, the take {span(over('five', 'take', 'p95'))}. No gate.",
    ]
    faults_file = os.path.join(HERE, 'take3-faults.txt')
    faults = [l.strip() for l in open(faults_file, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(faults_file) else []

    # part 1: the pieces at one height, then the rows at 100 percent
    grounds = [P.captioned(P.beside([on_ground(today, g), on_ground([p for p, _ in parts], g)], gap=2 * P.PAD),
                           f"On a plain ground, every piece set {HIGH} px high. LEFT, TODAY'S TWO (cut from take 2): {'; '.join(today_shapes)}. RIGHT, TAKE 3 as it came, parted by its empty columns: {'; '.join(shapes)}.") for g in GROUNDS]
    blocks = [P.under(grounds)]
    for name in ride['windows']:
        s0 = by[('five', 'today', name, FLOORS[0])]
        def high_of(way):
            highs = sorted(set(measures[f'{name}/{FLOORS[0]}/five'][way]['highPx']))
            return f'{highs[0]:.1f}' if len(highs) == 1 else f'{highs[0]:.1f} to {highs[-1]:.1f}'
        head = P.label(f"{S.WINDOWS.get(name, name)} {s0['windowWidthPx']}x{s0['windowHeightPx']}, {S.scale([s0])}; 100 percent. A Boar Raider's cluster stands, in px, today {high_of('today')} high, the take {high_of('take')} high; "
                       f"as broad, in px, today {measures[f'{name}/{FLOORS[0]}/five']['today']['widePx']}, the take {measures[f'{name}/{FLOORS[0]}/five']['take']['widePx']}.", size=P.SMALL + 2)
        rows = [head]
        for floor in FLOORS:
            for row, words in ROWS.items():
                cells = [P.captioned(still(by[(row, w, name, floor)]), f'{HEADS[w]}. {words}, the {floor} place.') for w in ('today', 'take')]
                rows.append(P.beside(cells))
        blocks.append(P.under(rows))
    lines = [
        "ROWS: the pieces on a plain ground; then, window by window, five held Boar Raiders and five held with a Gargoyle Hound among them, on the palest and on the darkest place of land 1's painted floor as the game draws it. COLUMNS: TODAY beside THE TAKE.",
        "NOT BUILT, NOTHING CUT: the column THE TAKE is a lever of the bodies' dev page alone; the take is a generated WORKING picture (gpt_image_2_6_flare), NOT APPROVED: Brandon has not seen it. The column TODAY is the game's own picture (BUILT).",
        *said,
        *[f'A FRESH EYE: {f}' for f in faults],
        f"The take: {TAKE}, sha256 {take_sha}; drawn by {ride['browser']}, {ride['drawing']}; seed {ride['seed']}.",
        STATUS,
    ]
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    written = []
    sheet1 = S.legend(P.under(blocks, gap=2 * P.PAD), 'Take 3 of the ice: three upright clusters beside the two that serve a Boar Raider today. Nothing cut, nothing built. Part 1 of 2: the four windows at 100 percent.', lines)
    f1 = os.path.join(PROOF, f'{STEM}, part 1 of 2, the four windows at 100 percent - {sheet1.width}x{sheet1.height}.jpg')
    written.append((f1, sheet1, S.write(sheet1, f1)))
    # part 2: the wide window at 300 percent
    name = 'wide'
    rows = []
    for floor in FLOORS:
        for row, words in ROWS.items():
            cells = [P.captioned(P.big(still(by[(row, w, name, floor)]), ZOOM), f'{HEADS[w]}. {words}, the {floor} place.') for w in ('today', 'take')]
            rows.append(P.under(cells))
    s0 = by[('five', 'today', name, FLOORS[0])]
    sheet2 = S.legend(P.under(rows, gap=2 * P.PAD), f"Take 3 of the ice, nothing cut, nothing built. Part 2 of 2: the wide window {s0['windowWidthPx']}x{s0['windowHeightPx']} at {ZOOM}00 percent ({S.scale([s0])}).", lines)
    f2 = os.path.join(PROOF, f'{STEM}, part 2 of 2, wide at {ZOOM}00 percent - {sheet2.width}x{sheet2.height}.jpg')
    written.append((f2, sheet2, S.write(sheet2, f2)))
    json.dump({'what': 'take 3 of the ice, nothing cut, beside the two pieces of today (assets-src/body-ice/take3-proof.py)', 'tree': S.tree(), 'take': {'file': TAKE, 'sha256': take_sha, 'boxes': [b for _, b in parts]},
               'today': TODAY, 'pairsThatDiffer': pairs, 'rows': measures}, open(os.path.join(PROOF, 'take3-measures.json'), 'w'), indent=2)
    for line in said:
        print(line)
    for f, im, size in written:
        print(f'{os.path.relpath(f, ROOT)}  {im.width}x{im.height}  {size} bytes')


if __name__ == '__main__':
    main()
