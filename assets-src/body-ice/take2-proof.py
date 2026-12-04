#!/usr/bin/env python3
"""THE PAINTED ICE, TAKE 2, SHOWN BEFORE ANYTHING IS CUT (the lead's mail of Dec 4, 2026, 11:07 AM MT, on the
manager's BUILD-56 point 3: "TAKE 2 ...: pale, glassy, seen through, white edges and bright ridge lines, NO drawn
line"; "the body under it must read HELD (keep the pale wash the code ice lays over the whole body, and let one
or two thin see-through pieces stand before the body above the feet, never over the face), and at the game's
size it must not be louder than an elite's rim (a measure of your own on the palest and the darkest place, in
the sheet). A sheet first, nothing cut.").

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted                    (FLOOR-PAINTED.json)
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep             (floors.json: land 1's floor)
  node src/world/bodies/dev/ice-painted-still.mjs --seed <seed> --floors out/work/bodies/icep   (ICE-PAINTED.json)
  python3 assets-src/body-ice/take2-proof.py
      proves, measures and lays the sheets into proof/, with take2-measures.json

The first take's sheets (painted-proof.py) are not made again and not touched: this script writes files of its
own name alone.

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every two stills set side by side differ pixel for pixel (differ.py), and each differs from the body bare;
- the stills of one body in one window are of one size;
- the five held bodies wear five different pictures of ice;
- the elite's rim is whole under the ice: every pixel the rim alone changes (the bare elite against the same
  still without its rim) is told, and how many of them the take-2 lay changes is said, not hidden.

THE MEASURE OF LOUDNESS (the painter's own; no comparison set exists, and this is no number of the game): how
far a thing moves the picture where it lies. For every pixel that the thing changes, the distance in CIELAB
(CIE76, D65) between the still with the thing and the same still without it; its mean and its 95th of 100.
THE RIM: the bare elite against the bare elite without its rim. THE ICE: the elite under the ice against the
bare elite. The ice is "not louder than the rim" where both its mean and its 95th are not above the rim's.
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S
import differ as D

spec = importlib.util.spec_from_file_location('painted_proof', os.path.join(HERE, 'painted-proof.py'))
P = importlib.util.module_from_spec(spec)
spec.loader.exec_module(P)

PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - Ice of a Freeze as a painted piece, take 2, nothing cut, beside the code ice, take 1 and FX4-7 moment 2 on land 1's painted floor"
TAKE = 'assets-src/body-ice/original/t2_ice.png'
ZOOM = P.ZOOM
FLOORS = P.FLOORS
BODIES = P.BODIES
SIDE = {'built': "THE GAME'S ICE (code)", 'held': 'TAKE 2, FULL (not built)', 'glass': 'TAKE 2, GLASS (not built)'}
WIDE3 = {'bare': 'NO ICE: as a free body of its kind stands', 'built': "THE GAME'S ICE (code)", 'painted': 'TAKE 1, as shown at 10:41 AM (not built)', 'held': 'TAKE 2, FULL (not built)', 'glass': 'TAKE 2, GLASS: more see-through, the row no wider than the box (not built)'}


def lab(a):
    c = np.asarray(a, dtype=np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    xyz = lin @ np.array([[0.4124564, 0.2126729, 0.0193339], [0.3575761, 0.7151522, 0.1191920], [0.1804375, 0.0721750, 0.9503041]])
    xyz = xyz / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def loud(with_it, without):
    """Over the pixels the thing changes: how many, the mean and the 95th of 100 of the CIELAB distance."""
    a, b = np.asarray(with_it, dtype=np.int16), np.asarray(without, dtype=np.int16)
    changed = np.abs(a - b).max(axis=2) > 0
    if not changed.any():
        sys.exit('STOPPED: a thing to be measured changes no pixel')
    d = np.sqrt(((lab(with_it) - lab(without)) ** 2).sum(axis=2))[changed]
    return {'pixels': int(changed.sum()), 'mean': float(d.mean()), 'p95': float(np.percentile(d, 95))}, changed


def main():
    said = json.load(open(os.path.join(ROOT, P.SAID)))
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    stills = {(s['body'], s['mode'], s['window'], s['floor']): s for s in said['stills']}
    raw = open(os.path.join(ROOT, TAKE), 'rb').read()
    take_sha = hashlib.sha256(raw).hexdigest()

    def pic(k):
        s = stills[k]
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    fx, blob = P.approved()
    cut = fx.crop(P.FIGURE_CUT)
    figure_px = P.FIGURE_ROWS[1] - P.FIGURE_ROWS[0]
    light = P.plan_length(P.FIGURE_CLASS)
    measures = {'tree': S.tree(), 'take': {'file': TAKE, 'sha256': take_sha}, 'windows': {}, 'pairs': 0, 'loudness': {'what': 'CIELAB distance (CIE76, D65) between the still with the thing and the same still without it, over the pixels the thing changes'}}
    pairs = 0
    part1, part2 = [], []
    verdicts = []
    for w in said['windows']:
        px_l = stills[('regular', 'built', w, 'palest')]['pxPerL']
        zoom = stills[('regular', 'built', w, 'palest')]['cameraZoom']
        k = light * px_l / figure_px
        fx_game = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)
        m = measures['windows'][w] = {'pxPerL': px_l, 'zoom': zoom, 'floors': {}}
        part1.append(P.label(f"{S.WINDOWS[w].upper()} at 100 percent: {px_l:.2f} px a L, zoom {zoom:.2f}. The approved FX4-7 moment 2 is scaled by {k:.3f}: its figure stands {figure_px * k:.1f} px, the plan's {light * px_l:.1f} px ({light:.2f} L)", size=18, colour=S.TITLE))
        for floor in FLOORS:
            f = floors[w][floor]
            cells = []
            for body, name in BODIES.items():
                p = {mode: pic((body, mode, w, floor)) for mode in ('built', 'painted', 'held', 'glass', 'bare')}
                if len({im.size for im in p.values()}) != 1:
                    sys.exit(f'STOPPED: {w}, {floor}, {body}: the stills are not of one size')
                for a, b in (('built', 'held'), ('built', 'glass'), ('held', 'glass'), ('painted', 'held'), ('held', 'bare'), ('glass', 'bare'), ('built', 'bare')):
                    D.must_differ(p[a], p[b], f'{w}, {floor}, {body}: {a} and {b}')
                    pairs += 1
                if body == 'five':
                  for lay in ('held', 'glass'):
                    s = stills[(body, lay, w, floor)]
                    d = np.abs(np.asarray(p[lay], dtype=np.int16) - np.asarray(p['bare'], dtype=np.int16)).max(axis=2) > 0
                    gap, x0 = s['gapL'] * px_l, s['place']['x']
                    half = round(gap / 2)
                    seen = []
                    for i in range(s['count']):
                        c = round(x0 + i * gap)
                        seen.append(np.asarray(p[lay])[:, max(0, c - half):c + half][d[:, max(0, c - half):c + half]].tobytes())
                    if len(set(seen)) != s['count']:
                        sys.exit(f"STOPPED: {w}, {floor}, {lay}: the five held bodies wear {len(set(seen))} different pictures of ice, not {s['count']}")
                for mode, what in SIDE.items():
                    cells.append(P.captioned(p[mode], f'{what}: {name}'))
                if w == 'wide':
                    part2.append((floor, body, p))
                if body == 'elite':
                    norim = pic((body, 'norim', w, floor))
                    if norim.size != p['bare'].size:
                        sys.exit(f'STOPPED: {w}, {floor}: the elite without its rim is of another size')
                    D.must_differ(p['bare'], norim, f'{w}, {floor}: the bare elite and the same without its rim')
                    pairs += 1
                    rim, rim_px = loud(p['bare'], norim)
                    row = {'rim': rim}
                    for mode in ('held', 'glass', 'built', 'painted'):
                        row[mode], _ = loud(p[mode], p['bare'])
                    # the rim under the take-2 lay: of the pixels the rim alone changes, how many the lay changes
                    row['rimPixelsChanged'] = {}
                    for mode in ('held', 'glass', 'built'):
                        over = np.abs(np.asarray(p[mode], dtype=np.int16) - np.asarray(p['bare'], dtype=np.int16)).max(axis=2) > 0
                        row['rimPixelsChanged'][mode] = int((over & rim_px).sum())
                    row['quieterThanRim'] = {mode: bool(row[mode]['mean'] <= rim['mean'] and row[mode]['p95'] <= rim['p95']) for mode in ('held', 'glass', 'built', 'painted')}
                    m['floors'].setdefault(floor, {})['loudness'] = row
                    verdicts.append((w, floor, row))
                    print(f"MEASURED {w}, {floor}: rim mean {rim['mean']:.1f} p95 {rim['p95']:.1f} ({rim['pixels']} px); take 2 full mean {row['held']['mean']:.1f} p95 {row['held']['p95']:.1f} ({row['held']['pixels']} px); take 2 glass mean {row['glass']['mean']:.1f} p95 {row['glass']['p95']:.1f} ({row['glass']['pixels']} px); code ice mean {row['built']['mean']:.1f} p95 {row['built']['p95']:.1f}; take 1 mean {row['painted']['mean']:.1f} p95 {row['painted']['p95']:.1f}")
            cells.append(P.captioned(fx_game, 'APPROVED FX4-7 moment 2, a cut, at the game\'s size'))
            r = m['floors'][floor]['loudness']
            m['floors'][floor].update({'placePx': f['placePx'], 'luminance': f['luminance']})
            says = (f"on the {floor} place of land 1's painted floor (at {f['placePx'][0]}, {f['placePx'][1]} of the window's still; mean linear luminance of its middle {f['luminance']:.3f}). "
                    f"LOUDNESS on the elite (mean, 95th of 100): its rim {r['rim']['mean']:.1f}, {r['rim']['p95']:.1f}; take 2 full {r['held']['mean']:.1f}, {r['held']['p95']:.1f}: {'NOT LOUDER than the rim' if r['quieterThanRim']['held'] else 'LOUDER than the rim'}; "
                    f"take 2 glass {r['glass']['mean']:.1f}, {r['glass']['p95']:.1f}: {'NOT LOUDER than the rim' if r['quieterThanRim']['glass'] else 'LOUDER than the rim'}; "
                    f"the game's ice {r['built']['mean']:.1f}, {r['built']['p95']:.1f}; take 1 {r['painted']['mean']:.1f}, {r['painted']['p95']:.1f}")
            part1.append(P.under([P.label(says, width=2400), P.beside(cells)], gap=4))
    measures['pairs'] = pairs
    print(f'MEASURED {pairs} pairs of stills set side by side: each two differ')

    px_l = measures['windows']['wide']['pxPerL']
    k = light * px_l / figure_px
    fx_3 = cut.resize((round(cut.width * k * ZOOM), round(cut.height * k * ZOOM)), Image.LANCZOS)
    rows3 = []
    for floor in FLOORS:
        for (fl, body, p) in part2:
            if fl != floor:
                continue
            modes = WIDE3 if body == 'regular' else {m: WIDE3[m] for m in (('built', 'held', 'glass') if body == 'five' else ('bare', 'built', 'held', 'glass'))}
            cells = [P.captioned(P.big(p[mode]), f'{what}: {BODIES[body]}') for mode, what in modes.items()]
            if body == 'elite':
                cells.append(P.captioned(fx_3, f'APPROVED FX4-7 moment 2, the cut at {ZOOM}00 percent of the game\'s size'))
            rows3.append(P.under([P.label(f"WIDE at {ZOOM}00 percent, nearest pixel, on the {floor} place of land 1's painted floor: {BODIES[body]}", size=18, colour=S.TITLE), P.beside(cells)], gap=4))

    quiet = {lay: [v for v in verdicts if v[2]['quieterThanRim'][lay]] for lay in ('held', 'glass', 'built')}
    cost = said['cost']
    common = [
        "WHAT IS SET SIDE BY SIDE: the same frozen body, drawn by the game's own painter from the packed keys, standing still: under THE GAME'S ICE (src/world/bodies/ice.ts, "
        f"{cost['shapes']['built']} shapes of code a body; BUILT, the working look in the game today) and under TAKE 2 OF THE PAINTED PIECE (NOT BUILT: laid by the bodies' dev page alone, src/world/bodies/dev/ice-painted.ts, HELD_ICE; "
        f"at most {cost['shapes']['held']} pictures a body: a cluster behind the body and its rim, the game's own pale wash over the body's whole shape, one thin pane before its back side and on every second body a lower one before its front side under the face, a row of shards before its feet; every picture laid see-through). "
        "At 300 percent also the body with NO ICE (as a free body of its kind stands) and TAKE 1 as it was shown at 10:41 AM MT.",
        f"NOTHING IS CUT: take 2 is the tool's file as it came ({TAKE}, sha256 {take_sha[:16]}, {said['take2']['width']}x{said['take2']['height']}, a generated working picture, NOT APPROVED, the second take of this piece), "
        f"parted in the page's memory by its empty columns into {len(said['take2']['boxes'])} pieces; which piece a body wears, and whether mirrored, goes by its id. No part.json, no frame of a pack, no file written.",
        f"THE APPROVED PICTURE: a cut of FX4-7 moment 2 (git blob {blob[:12]} of origin/main), rows and columns {P.FIGURE_CUT}; its figure's hood top and boot sole were read BY EYE at rows {P.FIGURE_ROWS[0]} and {P.FIGURE_ROWS[1]} (STATED), and the cut is scaled so that he stands the plan's length of his class ({P.FIGURE_CLASS}, {light:.2f} L). It is NOT a take and NOT the game.",
        "THE FLOOR IS BUILT: land 1's painted floor as the game's own window draws it at the run's first tick (seed 20261202), cut at the palest and the darkest place of each window's still. The contact shadow and the elite's rim are the game's.",
        f"MEASURED before a sheet was written: {pairs} pairs of stills set side by side each differ pixel for pixel; the stills of one body in one window are of one size; the five held bodies wear five different pictures of ice in every window on both floors.",
        "THE MEASURE OF LOUDNESS (the painter's own, the lead's ask of 11:07 AM MT; no comparison set exists and it is no number of the game): for every pixel a thing changes, the CIELAB distance (CIE76) between the still with it and the same still without it; its mean and its 95th of 100. THE RIM: the bare elite against the same without its rim. THE ICE: the elite under the ice against the bare elite. "
        f"MEASURED, not louder than the elite's rim (mean and 95th both not above the rim's), of the {len(verdicts)} places (four windows, palest and darkest): take 2 full in {len(quiet['held'])}, take 2 glass in {len(quiet['glass'])}, the game's ice in {len(quiet['built'])}; the numbers stand over each row of parts 1 and 2.",
        "__FAULTS__",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    faults = os.path.join(HERE, 'take2-faults.txt')
    if not os.path.exists(faults):
        sys.exit(f'STOPPED: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at the stills (run with `look` first)')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    half = len(rows3) // 2
    cut1 = len(part1) // 2
    sheets = [(P.under(part1[:cut1], gap=P.GAP // 2), 'wide and iPad at 100 percent'),
              (P.under(part1[cut1:], gap=P.GAP // 2), 'upright and sideways phone at 100 percent'),
              (P.under(rows3[:half], gap=P.GAP), f'wide at {ZOOM}00 percent on the palest place'),
              (P.under(rows3[half:], gap=P.GAP), f'wide at {ZOOM}00 percent on the darkest place')]
    for n, (body, where) in enumerate(sheets):
        sheet = S.legend(body, f'THE ICE OF A FREEZE AS A PAINTED PIECE, TAKE 2, shown before anything is cut, beside the game\'s ice of code and the approved FX4-7 moment 2: {where} (part {n + 1} of {len(sheets)})', common)
        name = f'{STEM}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(PROOF, name))
        print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'take2-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
