#!/usr/bin/env python3
"""THE PAINTED ICE AS CUT, THE LAY GLASS (the lead's ruling of Dec 4, 2026, 11:59 AM MT: "GLASS IS THE LAY THAT
IS CUT"; "lay the feet's row uneven ...; your eye decides and the cut's sheet shows the row at 100 percent beside
this one"; "GLASS is quieter than the ice as built in all 8 places ..., and the cut must stay so"; "measure the
pieces alone against the rim on a still that holds the wash already, and print the numbers in the cut's sheet as
a report, not as a gate"; "the added memory in megabytes named in the hand-in").

  python3 assets-src/body-ice/cut-pieces.py                                             (pieces/, part.json)
  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted                     (FLOOR-PAINTED.json)
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep              (floors.json: land 1's floor)
  node src/world/bodies/dev/ice-painted-still.mjs --seed <seed> --floors out/work/bodies/icep --modes code,glass,built,wash,bare --tag icecut
  python3 assets-src/body-ice/cut-proof.py [<pack.json of the shared pack with the part> <pack.json of it without>]
      proves, measures and lays the sheets into proof/, with cut-measures.json

WHAT THE STILLS ARE (src/world/bodies/dev/dev.ts, iceStill): the same held body by the game's own painter,
`code`: under the game's ice of code (the look in the game until the cut has landed: the painter is handed a
book of frames without the pieces); `glass`: GLASS as it was shown on the sheets of take 2 (laid by the dev
page from the take as it came, NOT built); `built`: GLASS AS CUT, laid by the game's own code
(src/world/bodies/ice.ts, GLASS) from the frames of the shared pack made of assets-src as it is; `wash`: `built`
without the pieces (the body under its pale wash alone); `bare`: no ice; and the bare elite without its rim.

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every two stills set side by side differ pixel for pixel (differ.py), and each differs from the body bare;
- the stills of one body in one window are of one size;
- the five held bodies wear five different pictures of ice;
- THE GATE: the cut is quieter than the ice of code in every place (mean and 95th of 100 both lower).
THE MEASURE OF LOUDNESS is take2-proof.py's own (CIELAB, CIE76, over the pixels a thing changes). THE REPORT:
the pieces alone (the still as cut against the same body under the wash alone) beside the rim (the bare elite
against the same without its rim).
"""
import hashlib, importlib.util, io, json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'assets-src', 'body-common'))
import sheet as S
import differ as D


def module(name, file):
    spec = importlib.util.spec_from_file_location(name, os.path.join(HERE, file))
    m = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


P = module('painted_proof', 'painted-proof.py')
T = module('take2_proof', 'take2-proof.py')

PROOF = os.path.join(HERE, 'proof')
SAID = 'out/work/bodies/ICECUT.json'
STEM = "Dusk Knight - Ice of a Freeze, the painted piece as cut (GLASS), beside GLASS as shown, the code ice and FX4-7 moment 2 on land 1's painted floor"
TAKE = 'assets-src/body-ice/original/t2_ice.png'
ZOOM, FLOORS, BODIES = P.ZOOM, P.FLOORS, P.BODIES
MODES = ('code', 'glass', 'built', 'wash', 'bare')
SIDE = {'code': "THE GAME'S ICE of code (in the game until the cut lands)", 'glass': 'GLASS AS SHOWN at 11:58 AM (the take, not cut)', 'built': 'GLASS AS CUT (built on this tree)'}
WIDE3 = {'bare': 'NO ICE: as a free body of its kind stands', **SIDE}
MB = 1 << 20


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    stills = {(s['body'], s['mode'], s['window'], s['floor']): s for s in said['stills']}
    part = json.load(open(os.path.join(HERE, 'part.json')))
    take_sha = hashlib.sha256(open(os.path.join(ROOT, TAKE), 'rb').read()).hexdigest()
    memory = None
    if len(sys.argv) == 3:
        with_it, without = (json.load(open(f)) for f in sys.argv[1:3])
        if not any(n.startswith(part['part'] + '/') for n in with_it['frames']) or any(n.startswith(part['part'] + '/') for n in without['frames']):
            sys.exit('STOPPED: the first pack.json must hold the part, the second must not')
        memory = {'with': with_it['memoryBytes'], 'without': without['memoryBytes'], 'added': with_it['memoryBytes'] - without['memoryBytes'],
                  'sheetsWith': [[s['width'], s['height']] for s in with_it['sheets']], 'sheetsWithout': [[s['width'], s['height']] for s in without['sheets']]}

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
    measures = {'tree': S.tree(), 'take': {'file': TAKE, 'sha256': take_sha}, 'part': {'frames': [f['name'] for f in part['frames']], 'size': part['size']}, 'memory': memory, 'windows': {}, 'pairs': 0}
    pairs, part1, part2, verdicts = 0, [], [], []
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
                p = {mode: pic((body, mode, w, floor)) for mode in MODES}
                if len({im.size for im in p.values()}) != 1:
                    sys.exit(f'STOPPED: {w}, {floor}, {body}: the stills are not of one size')
                for a, b in (('code', 'glass'), ('code', 'built'), ('glass', 'built'), ('built', 'wash'), ('built', 'bare'), ('wash', 'bare'), ('glass', 'bare'), ('code', 'bare')):
                    D.must_differ(p[a], p[b], f'{w}, {floor}, {body}: {a} and {b}')
                    pairs += 1
                if body == 'five':
                    s = stills[(body, 'built', w, floor)]
                    d = np.abs(np.asarray(p['built'], dtype=np.int16) - np.asarray(p['bare'], dtype=np.int16)).max(axis=2) > 0
                    gap, x0 = s['gapL'] * px_l, s['place']['x']
                    half = round(gap / 2)
                    seen = []
                    for i in range(s['count']):
                        c = round(x0 + i * gap)
                        seen.append(np.asarray(p['built'])[:, max(0, c - half):c + half][d[:, max(0, c - half):c + half]].tobytes())
                    if len(set(seen)) != s['count']:
                        sys.exit(f"STOPPED: {w}, {floor}: the five held bodies wear {len(set(seen))} different pictures of ice, not {s['count']}")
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
                    rim, _ = T.loud(p['bare'], norim)
                    row = {'rim': rim}
                    for mode in ('built', 'glass', 'code', 'wash'):
                        row[mode], _ = T.loud(p[mode], p['bare'])
                    row['piecesAlone'], _ = T.loud(p['built'], p['wash'])
                    row['quieterThanCode'] = bool(row['built']['mean'] < row['code']['mean'] and row['built']['p95'] < row['code']['p95'])
                    row['piecesNotLouderThanRim'] = bool(row['piecesAlone']['mean'] <= rim['mean'] and row['piecesAlone']['p95'] <= rim['p95'])
                    if not row['quieterThanCode']:
                        sys.exit(f"STOPPED, THE GATE: {w}, {floor}: the cut ({row['built']['mean']:.1f}, {row['built']['p95']:.1f}) is not quieter than the ice of code ({row['code']['mean']:.1f}, {row['code']['p95']:.1f})")
                    m['floors'].setdefault(floor, {})['loudness'] = row
                    verdicts.append((w, floor, row))
                    print(f"MEASURED {w}, {floor}: as cut mean {row['built']['mean']:.1f} p95 {row['built']['p95']:.1f}; as shown {row['glass']['mean']:.1f}, {row['glass']['p95']:.1f}; code ice {row['code']['mean']:.1f}, {row['code']['p95']:.1f}; the wash alone {row['wash']['mean']:.1f}, {row['wash']['p95']:.1f}; the pieces alone {row['piecesAlone']['mean']:.1f}, {row['piecesAlone']['p95']:.1f} ({row['piecesAlone']['pixels']} px); rim {rim['mean']:.1f}, {rim['p95']:.1f} ({rim['pixels']} px)")
            cells.append(P.captioned(fx_game, 'APPROVED FX4-7 moment 2, a cut, at the game\'s size'))
            r = m['floors'][floor]['loudness']
            m['floors'][floor].update({'placePx': f['placePx'], 'luminance': f['luminance']})
            says = (f"on the {floor} place of land 1's painted floor (at {f['placePx'][0]}, {f['placePx'][1]} of the window's still; mean linear luminance of its middle {f['luminance']:.3f}). "
                    f"LOUDNESS on the elite (mean, 95th of 100): AS CUT {r['built']['mean']:.1f}, {r['built']['p95']:.1f}; as shown {r['glass']['mean']:.1f}, {r['glass']['p95']:.1f}; the ice of code {r['code']['mean']:.1f}, {r['code']['p95']:.1f}: the cut is QUIETER. "
                    f"REPORT, no gate: the pieces alone over the wash {r['piecesAlone']['mean']:.1f}, {r['piecesAlone']['p95']:.1f}; the rim {r['rim']['mean']:.1f}, {r['rim']['p95']:.1f}: the pieces are {'NOT LOUDER than' if r['piecesNotLouderThanRim'] else 'LOUDER than'} the rim")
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
            modes = SIDE if body == 'five' else WIDE3
            cells = [P.captioned(P.big(p[mode]), f'{what}: {BODIES[body]}') for mode, what in modes.items()]
            if body == 'elite':
                cells.append(P.captioned(fx_3, f'APPROVED FX4-7 moment 2, the cut at {ZOOM}00 percent of the game\'s size'))
            rows3.append(P.under([P.label(f"WIDE at {ZOOM}00 percent, nearest pixel, on the {floor} place of land 1's painted floor: {BODIES[body]}", size=18, colour=S.TITLE), P.beside(cells)], gap=4))

    rng = lambda key, stat: f"{min(v[2][key][stat] for v in verdicts):.1f} to {max(v[2][key][stat] for v in verdicts):.1f}"
    quiet = [v for v in verdicts if v[2]['piecesNotLouderThanRim']]
    cost = said['cost']
    mem = ('THE ADDED MEMORY: not measured for this sheet (cut-proof.py was given no pack.json).' if memory is None else
           f"THE ADDED MEMORY (MEASURED on the shared pack made by `npm run art` with the part and without it; a loaded sheet costs its width times its height times 4 bytes): {memory['added'] / MB:.2f} MB "
           f"(the shared pack {memory['without'] / MB:.2f} MB before, sheets {memory['sheetsWithout']}; {memory['with'] / MB:.2f} MB with the part, sheets {memory['sheetsWith']}).")
    common = [
        "WHAT IS SET SIDE BY SIDE: the same held body, drawn by the game's own painter from the packed keys, standing still: under THE GAME'S ICE OF CODE (src/world/bodies/ice.ts, the crystals, "
        f"{cost['shapes']['code']} shapes a body; BUILT, the look in the game until the cut has landed), under GLASS AS IT WAS SHOWN at 11:58 AM MT (laid by the dev page from the take as it came; NOT built), and under GLASS AS CUT "
        f"(BUILT on this tree: src/world/bodies/ice.ts, GLASS, lays the frames of the part assets-src/body-ice from the shared pack, at most {cost['shapes']['built']} pictures a body and no shape of code; it is in the game when the shared pack is made with the part, the sheets' builder's road).",
        "WHAT THE CUT CHANGED (the lead's word of 11:59 AM MT: \"lay the feet's row uneven (pieces of unequal height, not mirrored about the body's middle, two or three and not a full fan)\"): the lotus row of the take is NOT CUT; the feet's row is the one piece of three unequal shards, narrower than the body, set aside of its middle "
        "(before the front foot of a body with one pane, before the back foot of a body with two), its tallest shard outward. Everything else is as shown: the cluster behind the body and its rim, the pale wash over the body's whole shape, one thin pane before the back and on every second body a lower one before the front, under the face.",
        f"THE PIECES: {len(part['frames'])} frames ({', '.join(f['name'] for f in part['frames'])}) cut pixel for pixel by cut-pieces.py from the tool's file as it came ({TAKE}, sha256 {take_sha[:16]}; a generated WORKING picture, NOT APPROVED: Brandon has not seen it). heap and chunk are for the thaw and are not laid here.",
        mem,
        f"THE APPROVED PICTURE: a cut of FX4-7 moment 2 (git blob {blob[:12]} of origin/main), rows and columns {P.FIGURE_CUT}; its figure's hood top and boot sole were read BY EYE at rows {P.FIGURE_ROWS[0]} and {P.FIGURE_ROWS[1]} (STATED), and the cut is scaled so that he stands the plan's length of his class ({P.FIGURE_CLASS}, {light:.2f} L). It is NOT a take and NOT the game.",
        "THE FLOOR IS BUILT: land 1's painted floor as the game's own window draws it at the run's first tick (seed 20261202), cut at the palest and the darkest place of each window's still. The contact shadow and the elite's rim are the game's.",
        f"MEASURED before a sheet was written: {pairs} pairs of stills set side by side each differ pixel for pixel; the stills of one body in one window are of one size; the five held bodies wear five different pictures of ice in every window on both floors.",
        f"THE GATE, MEASURED (loudness: for every pixel a thing changes, the CIELAB distance, CIE76, between the still with it and the same still without it; mean and 95th of 100; the painter's own measure, no number of the game): the cut is quieter than the ice of code in all {len(verdicts)} places (four windows, palest and darkest): "
        f"as cut {rng('built', 'mean')} mean, {rng('built', 'p95')} at the 95th; the ice of code {rng('code', 'mean')}, {rng('code', 'p95')}; as shown {rng('glass', 'mean')}, {rng('glass', 'p95')}.",
        f"THE REPORT, no gate (the lead's yes of 11:59 AM MT): the pieces alone, on a still that holds the wash already (the elite as cut against the same elite under the wash alone): {rng('piecesAlone', 'mean')} mean, {rng('piecesAlone', 'p95')} at the 95th; "
        f"the rim (the bare elite against the same without its rim): {rng('rim', 'mean')}, {rng('rim', 'p95')}; the wash alone: {rng('wash', 'mean')}, {rng('wash', 'p95')}. The pieces are not louder than the rim (mean and 95th both) in {len(quiet)} of the {len(verdicts)} places.",
        "__FAULTS__",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'cut-measures.json'), 'w'), indent=1)
    faults = os.path.join(HERE, 'cut-faults.txt')
    if not os.path.exists(faults):
        for n, (body, where) in enumerate([(P.under(part1, gap=P.GAP // 2), '100'), (P.under(rows3, gap=P.GAP), '300')]):
            body.save(os.path.join(ROOT, 'out', 'work', 'bodies', f'cut-look-{where}.png'))
        sys.exit(f'STOPPED before the sheets: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at out/work/bodies/cut-look-100.png and cut-look-300.png')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    half, cut1 = len(rows3) // 2, len(part1) // 2
    sheets = [(P.under(part1[:cut1], gap=P.GAP // 2), 'wide and iPad at 100 percent'),
              (P.under(part1[cut1:], gap=P.GAP // 2), 'upright and sideways phone at 100 percent'),
              (P.under(rows3[:half], gap=P.GAP), f'wide at {ZOOM}00 percent on the palest place'),
              (P.under(rows3[half:], gap=P.GAP), f'wide at {ZOOM}00 percent on the darkest place')]
    for n, (body, where) in enumerate(sheets):
        sheet = S.legend(body, f"THE ICE OF A FREEZE, THE PAINTED PIECE AS CUT (the lay GLASS, the feet's row uneven), beside GLASS as shown, the game's ice of code and the approved FX4-7 moment 2: {where} (part {n + 1} of {len(sheets)})", common)
        name = f'{STEM}, part {n + 1} of {len(sheets)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(PROOF, name))
        print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'cut-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
