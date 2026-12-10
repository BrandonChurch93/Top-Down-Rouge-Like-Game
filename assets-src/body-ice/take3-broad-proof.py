#!/usr/bin/env python3
"""TAKE 3 OF THE ICE AS BROAD AS THE BOX, NOTHING CUT: today, the take broad, the take broad and less see-through.

The lead's word of Dec 4, 2026, 7:53 PM MT, on the sheet of take 3: "AS SHOWN THE TAKE IS NOT CUT. ... ONE SHEET
MORE, by the dev page's levers alone, NOTHING CUT, three columns: (A) TODAY as built; (B) THE TAKE AS BROAD AS THE
BOX at its own shape; (C) the same as B with the cluster less see-through, GLASS.seeBehind 0.8 in place of 0.5, the
panes and the row as they are. ... ROWS: five held Boar Raiders; a held pack of twelve Boar Raiders standing close
in three ranks; the palest and the darkest place; the wide window and the upright phone at 100 percent; the five on
the palest place wide at 300. MEASURES: your scripts as before, and for each column how many px a cluster stands
over its body's head, and in the pack of twelve the share of the bodies behind that a cluster in front covers. I
rule the cut on that sheet".

  node src/world/bodies/dev/take3-broad-still.mjs --seed <seed> --floors <folder of floors.json>
  python3 assets-src/body-ice/take3-broad-proof.py

NOTHING IS CUT AND NOTHING IS BUILT of columns B and C: levers of the bodies' dev page alone
(src/world/bodies/dev/dev.ts, IceLever.take, broad, seeBehind); the take (original/t3_ice.png, a generated WORKING
picture, NOT APPROVED) is read as it came. Column A is the game's own picture.

WHAT THIS SCRIPT MEASURES (it STOPS and writes no sheet where a proof fails):
- the stills of a row's place are of one size, and A and B, B and C, and each of the three and the same bodies with
  no cluster DIFFER pixel for pixel;
- from what the page said of each body's cluster (BROAD.json, `tall`): its piece, its height and breadth, whether
  its shape was PRESSED;
- OVER THE HEAD (the five): for each body, in the band of the still that is its own (half the way to its
  neighbour on each side), the highest row the body itself paints (the held body bare of ice and wash, against the
  floor alone) and the highest row its cluster changes (the column against the same row with no cluster): the
  cluster stands over the head by the rows between the two;
- what a row's clusters change of the picture against the same bodies with no cluster (the measure of
  take2-proof.py, unchanged: the pixels changed, the mean and the 95th of 100 of their CIELAB distance, CIE76);
- COVERED (the twelve): the pixels of the eight bodies of the two far ranks that are SEEN in the bare pack (a
  pixel a far body paints and no body of a nearer rank paints over: the far rank alone, the far two ranks and all
  twelve, each bare and with no shadow, against each other and against the floor alone); of those, the share a
  cluster changes (the column against the same pack with no cluster), and the mean CIELAB distance of that change.
  A body's own cluster lies behind its own pictures, so what changes on a body is a cluster of another, laid after it.
No gate: reported, the lead's to rule.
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
OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'take3broad')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze, take 3 as broad as the box (today, the take broad, the take broad and less see-through), nothing cut, on land 1's painted floor"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
TAKE = 'assets-src/body-ice/original/t3_ice.png'
FLOORS = ['palest', 'darkest']
SHOWN = ['a', 'b', 'c']
ROWS = {'five': 'The five', 'twelve': 'The pack of twelve'}
PAIRS = (('a', 'b'), ('b', 'c'), ('a', 'none'), ('b', 'none'), ('c', 'none'))
ZOOM = 3


def still(s):
    data = open(os.path.join(ROOT, s['file']), 'rb').read()
    if hashlib.sha256(data).hexdigest() != s['sha256']:
        sys.exit(f"STOPPED, no sheet written: {s['file']} is not the still the page wrote")
    return Image.open(os.path.join(ROOT, s['file'])).convert('RGB')


def floor_under(s, picture):
    """The floor alone where a still lies: the cut of the floor's picture the page laid the still on."""
    x, y = int(s['floorAt']['x']), int(s['floorAt']['y'])
    im = Image.open(os.path.join(ROOT, picture)).convert('RGB')
    if x < 0 or y < 0 or x + s['width'] > im.width or y + s['height'] > im.height:
        sys.exit(f"STOPPED, no sheet written: {s['file']} leaves its floor's picture")
    return im.crop((x, y, x + s['width'], y + s['height']))


def differs(a, b):
    return (np.asarray(a, dtype=np.int16) != np.asarray(b, dtype=np.int16)).any(axis=2)


def onto(frame, floor, s):
    """A still of some of the pack, laid at its own place on the floor of another still's frame."""
    out = floor.copy()
    out.paste(still(s), (int(s['floorAt']['x'] - frame['floorAt']['x']), int(s['floorAt']['y'] - frame['floorAt']['y'])))
    return out


def over_head(trio, ims, floor):
    """For each of the five: how many rows its cluster stands over the highest row the body paints, column by column."""
    s = trio['a']
    px, gap = s['pxPerL'], s['gapL'] * s['pxPerL']
    body = differs(ims['bare'], floor)
    out = {c: [] for c in SHOWN}
    for n in range(s['count']):
        mid = s['place']['x'] + int(n * gap + 0.5)   # as the page sets the row: each a whole pixel's gap on
        x0, x1 = max(0, int(round(mid - gap / 2))), min(s['width'], int(round(mid + gap / 2)))
        rows = np.where(body[:, x0:x1].any(axis=1))[0]
        if len(rows) == 0:
            sys.exit(f"STOPPED, no sheet written: {s['file']}: no body stands in the band of body {n}")
        head = int(rows[0])
        for c in SHOWN:
            ice = np.where(differs(ims[c], ims['none'])[:, x0:x1].any(axis=1))[0]
            out[c].append(0 if len(ice) == 0 else head - int(ice[0]))
    return out


def covered(by, name, floor_name, ims):
    """The twelve: of the seen pixels of the two far ranks' bodies, the share a cluster changes, column by column."""
    frame = by[('twelve', 'a', name, floor_name)]
    floor = floor_under(frame, frame['floorPicture'])
    bare = {k: onto(frame, floor, by[('twelve', f'bare-{k}', name, floor_name)]) for k in (1, 2, 3)}
    far = differs(bare[1], floor) & ~differs(bare[3], bare[1])
    middle = differs(bare[2], bare[1]) & ~differs(bare[3], bare[2])
    seen = far | middle
    if not seen.any():
        sys.exit(f'STOPPED, no sheet written: {name}, {floor_name}: no pixel of the far ranks is seen in the bare pack')
    out = {'seenPx': int(seen.sum()), 'farPx': int(far.sum()), 'middlePx': int(middle.sum())}
    for c in SHOWN:
        changed = differs(ims[c], ims['none']) & seen
        d = np.sqrt(((T2.lab(ims[c]) - T2.lab(ims['none'])) ** 2).sum(axis=2))
        out[c] = {'coveredPx': int(changed.sum()), 'share': float(changed.sum() / seen.sum()), 'meanOverCovered': float(d[changed].mean()) if changed.any() else 0.0}
    return out


def span(v, fmt='{:.1f}'):
    return fmt.format(min(v)) if min(v) == max(v) else fmt.format(min(v)) + ' to ' + fmt.format(max(v))


def main():
    path = os.path.join(OUT, 'BROAD.json')
    if not os.path.exists(path):
        sys.exit('STOPPED: no stills: node src/world/bodies/dev/take3-broad-still.mjs --seed <seed> --floors <folder>')
    ride = json.load(open(path))
    os.makedirs(PROOF, exist_ok=True)
    take_sha = hashlib.sha256(open(os.path.join(ROOT, TAKE), 'rb').read()).hexdigest()
    by = {(s['row'], s['column'], s['window'], s['floor']): s for s in ride['stills']}
    measures, pairs = {}, 0
    for name in ride['windows']:
        for floor in FLOORS:
            for row in ROWS:
                trio = {c: by.get((row, c, name, floor)) for c in SHOWN + ['none'] + (['bare'] if row == 'five' else [])}
                if any(v is None for v in trio.values()):
                    sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {row}: a still is missing')
                ims = {c: still(s) for c, s in trio.items()}
                if len({im.size for im in ims.values()}) != 1 or len({(s['floorAt']['x'], s['floorAt']['y']) for s in trio.values()}) != 1:
                    sys.exit(f"STOPPED, no sheet written: {name}, {floor}, {row}: the stills are not of one size at one place ({sorted({im.size for im in ims.values()})})")
                for a, b in PAIRS:
                    if not differs(ims[a], ims[b]).any():
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}, {row}: {a} and {b} are one picture')
                    pairs += 1
                m = {}
                for c in SHOWN:
                    loud, _ = T2.loud(ims[c], ims['none'])
                    said = trio[c]['tall']
                    if len(said) != trio[c]['count']:
                        sys.exit(f"STOPPED, no sheet written: {name}, {floor}, {row}, {c}: {len(said)} clusters were said for {trio[c]['count']} bodies")
                    m[c] = {'clusters': loud, 'pieces': [t['piece'] for t in said], 'pressed': sum(1 for t in said if t['pressed']), 'bodies': len(said),
                            'widePx': [round(t['wideL'] * trio[c]['pxPerL'], 1) for t in said], 'highPx': [round(t['highL'] * trio[c]['pxPerL'], 1) for t in said]}
                if row == 'five':
                    floor_im = floor_under(trio['a'], trio['a']['floorFile'])
                    if differs(ims['bare'], floor_im).all():
                        sys.exit(f'STOPPED, no sheet written: {name}, {floor}: the floor under the five is not the floor they stand on')
                    heads = over_head(trio, ims, floor_im)
                    for c in SHOWN:
                        m[c]['overHeadPx'] = heads[c]
                else:
                    cov = covered(by, name, floor, ims)
                    m['seen'] = {k: cov[k] for k in ('seenPx', 'farPx', 'middlePx')}
                    for c in SHOWN:
                        m[c]['covered'] = cov[c]
                measures[f'{name}/{floor}/{row}'] = m

    def each(row, c, pick):
        return [pick(measures[f'{n}/{f}/{row}'][c]) for n in ride['windows'] for f in FLOORS]

    def flat(row, c, key):
        return [v for m in each(row, c, lambda x: x[key]) for v in m]

    names = {'a': 'A', 'b': 'B', 'c': 'C'}
    places = len(ride['windows']) * len(FLOORS)
    said = [
        f"MEASURED: {pairs} pairs of stills set against each other each differ pixel for pixel (A and B, B and C, each of the three and the same bodies with no cluster); the stills of a row's place are of one size at one place.",
        "MEASURED, the five, clusters PRESSED (shape not kept): " + '; '.join(f"{names[c]} {sum(each('five', c, lambda x: x['pressed']))} of {sum(each('five', c, lambda x: x['bodies']))}" for c in SHOWN)
        + '. A cluster of the five, in px, wide window: ' + '; '.join(f"{names[c]} {span(measures[f'wide/{FLOORS[0]}/five'][c]['highPx'])} high, {span(measures[f'wide/{FLOORS[0]}/five'][c]['widePx'])} broad" for c in SHOWN)
        + '; upright phone: ' + '; '.join(f"{names[c]} {span(measures[f'phoneUpright/{FLOORS[0]}/five'][c]['highPx'])} high, {span(measures[f'phoneUpright/{FLOORS[0]}/five'][c]['widePx'])} broad" for c in SHOWN) + '.',
        "MEASURED, OVER THE HEAD (the five; the rows between the highest row a body paints and the highest row its cluster changes), in px: wide "
        + '; '.join(f"{names[c]} {span([v for f in FLOORS for v in measures[f'wide/{f}/five'][c]['overHeadPx']], '{:.0f}')}" for c in SHOWN)
        + '; upright phone ' + '; '.join(f"{names[c]} {span([v for f in FLOORS for v in measures[f'phoneUpright/{f}/five'][c]['overHeadPx']], '{:.0f}')}" for c in SHOWN) + '.',
        f"MEASURED, what the five's clusters change of the picture against the same row with no cluster (CIELAB distance, CIE76; {places} places): pixels "
        + '; '.join(f"{names[c]} {span(each('five', c, lambda x: x['clusters']['pixels']), '{:.0f}')}" for c in SHOWN) + '; mean '
        + '; '.join(f"{names[c]} {span(each('five', c, lambda x: x['clusters']['mean']))}" for c in SHOWN) + '; 95th of 100 '
        + '; '.join(f"{names[c]} {span(each('five', c, lambda x: x['clusters']['p95']))}" for c in SHOWN) + '. No gate.',
        f"MEASURED, COVERED (the twelve; of the pixels of the eight bodies of the two far ranks seen in the bare pack, the share a cluster of another body changes; {places} places): "
        + '; '.join(f"{names[c]} {span([100 * v for v in each('twelve', c, lambda x: x['covered']['share'])])} in 100, changed by a mean of {span(each('twelve', c, lambda x: x['covered']['meanOverCovered']))}" for c in SHOWN)
        + f". The twelve's clusters against the same pack with no cluster: pixels " + '; '.join(f"{names[c]} {span(each('twelve', c, lambda x: x['clusters']['pixels']), '{:.0f}')}" for c in SHOWN)
        + '; mean ' + '; '.join(f"{names[c]} {span(each('twelve', c, lambda x: x['clusters']['mean']))}" for c in SHOWN) + '. No gate.',
    ]
    faults_file = os.path.join(HERE, 'take3-broad-faults.txt')
    faults = [l.strip() for l in open(faults_file, encoding='utf-8').read().splitlines() if l.strip()] if os.path.exists(faults_file) else []
    heads = {
        'a': 'A, TODAY, as built',
        'b': 'B, THE TAKE AS BROAD AS THE BOX at its own shape. Not built, nothing cut',
        'c': f"C, as B, the cluster at the opacity {ride['seeC']} in place of today's. Not built, nothing cut",
    }
    pack = ride['pack']
    blocks = []
    for name in ride['windows']:
        s0 = by[('five', 'a', name, FLOORS[0])]
        rows = [P.label(f"{S.WINDOWS.get(name, name)} {s0['windowWidthPx']}x{s0['windowHeightPx']}, {S.scale([s0])}; 100 percent.", size=P.SMALL + 2)]
        for floor in FLOORS:
            for row, words in ROWS.items():
                m = measures[f'{name}/{floor}/{row}']
                def note(c):
                    if row == 'five':
                        return f"Over the head {span(m[c]['overHeadPx'], '{:.0f}')} px."
                    return f"Covers {100 * m[c]['covered']['share']:.1f} in 100 of the far ranks' seen pixels."
                rows.append(P.beside([P.captioned(still(by[(row, c, name, floor)]), f'{heads[c]}. {words}, the {floor} place. {note(c)}') for c in SHOWN]))
        blocks.append(P.under(rows))
    name = 'wide'
    s0 = by[('five', 'a', name, FLOORS[0])]
    big = [P.label(f"{S.WINDOWS.get(name, name)} {s0['windowWidthPx']}x{s0['windowHeightPx']}, {S.scale([s0])}; {ZOOM}00 percent: the five on the palest place.", size=P.SMALL + 2)]
    big += [P.captioned(P.big(still(by[('five', c, name, FLOORS[0])]), ZOOM), f'{heads[c]}.') for c in SHOWN]
    blocks.append(P.under(big))
    lines = [
        "COLUMNS: A, TODAY as built; B, THE TAKE AS BROAD AS THE BOX at its own shape (so higher); C, as B with the cluster less see-through. ROWS: five held Boar Raiders; a held pack of twelve in three ranks; "
        "on the palest and on the darkest place of land 1's painted floor as the game draws it; the wide window and the upright phone at 100 percent; then the five on the palest place, wide, at 300 percent.",
        f"NOT BUILT, NOTHING CUT: columns B and C are levers of the bodies' dev page alone; the take is a generated WORKING picture (gpt_image_2_6_flare), NOT APPROVED: Brandon has not seen it. Column A is the game's own picture (BUILT). "
        f"C's cluster is laid at the opacity {ride['seeC']} (the lead's number of Dec 4, 2026, 7:53 PM MT) in place of the game's; the panes, the row and the wash are as they are in all three.",
        f"THE TWELVE: {pack['ranks']} ranks of {pack['across']}, each body {pack['apartL']:.2f} L from its neighbours (the rules' least way between two Boar Raiders, read by name), the ranks set between each other, laid in the scene's order by the rules' ids.",
        *said,
        *[f'A FRESH EYE: {f}' for f in faults],
        f"The take: {TAKE}, sha256 {take_sha}; drawn by {ride['browser']}, {ride['drawing']}; seed {ride['seed']}.",
        STATUS,
    ]
    for old in os.listdir(PROOF):
        if old.startswith(STEM):
            os.remove(os.path.join(PROOF, old))
    sheet = S.legend(P.under(blocks, gap=2 * P.PAD), 'Take 3 of the ice as broad as the box: today, the take broad, the take broad and less see-through. Nothing cut, nothing built of B and C.', lines)
    f = os.path.join(PROOF, f'{STEM}, wide and upright phone at 100 percent, the five wide at {ZOOM}00 percent - {sheet.width}x{sheet.height}.jpg')
    size = S.write(sheet, f)
    json.dump({'what': 'take 3 of the ice as broad as the box, nothing cut: today, the take broad, the take broad and less see-through (assets-src/body-ice/take3-broad-proof.py)', 'tree': S.tree(),
               'take': {'file': TAKE, 'sha256': take_sha}, 'seeC': ride['seeC'], 'pack': {k: pack[k] for k in ('ranks', 'across', 'bodies', 'apartL', 'riderL', 'firstId')},
               'pairsThatDiffer': pairs, 'rows': measures}, open(os.path.join(PROOF, 'take3-broad-measures.json'), 'w'), indent=2)
    for line in said:
        print(line)
    print(f'{os.path.relpath(f, ROOT)}  {sheet.width}x{sheet.height}  {size} bytes')


if __name__ == '__main__':
    main()
