#!/usr/bin/env python3
"""THE THAW OF A HOLD OF ICE (the manager's BUILD-56 point 1, RULED: "A THAW IS SHOWN"; "THE ICE NEVER LEAVES A
LIVING BODY IN ONE FRAME: IT BREAKS AND FALLS AWAY"; (b) "its first picture already broken, and the body moves
while the pieces fall"; (c) "the lesser of the two in every measure, smaller, weaker and shorter"; "it leaves
nothing on the floor"; (d) "No flash at a thaw"; "Under Reduce Motion the ice fades plainly and no piece flies").

  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep              (floors.json: land 1's floor)
  node src/world/bodies/dev/thaw-still.mjs --seed <seed> --floors out/work/bodies/icep  (the stills, THAW.json)
  python3 assets-src/body-ice/thaw-proof.py
      proves, measures and lays the sheets into proof/, with thaw-measures.json

WHAT THE STILLS ARE (src/world/bodies/dev/dev.ts, iceStill, `more.thaw`): the hold's last picture (the body held,
by the game's own painter), then the body FREE as the game's own painter lays a free body that walks, and right
after it the item `status`, `thawed` laid by the game's own code (src/world/bodies/ice.ts, thawMarkOf), a still
every few ticks of the rules to the tick the thaw's life is over at. `move`: as the game lays it; `calm`: under
Reduce Motion; `bare`: the same free body alone on that tick. `built`: with the pack made of assets-src as it is
(the painted pieces); `code`: with a book without the pieces (the ice of code).
NOT THE LEVEL: the scene does not list the item `thawed` yet (asked of the lead for kit/REQUESTS.md): the stills
are the dev page's, the body walks a straight line at its own pace of the plan.

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- every two stills set side by side in a row differ pixel for pixel (differ.py), down to the first that lays no
  ice; with motion and under Reduce Motion the same tick differs while either lays ice;
- NOTHING IS LEFT: from the tick the thaw lays nothing the still IS the free body alone, pixel for pixel;
- LESSER THAN THE HOLD: on every tick the thaw changes fewer pixels than the held ice did, and changes them less
  (the mean CIELAB distance, take2-proof.py's own measure);
- the stills of one row are of one size.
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
SAID = 'out/work/bodies/THAW.json'
STEM = "Dusk Knight - Thaw of a hold of ice, tick by tick, with motion and under Reduce Motion, on land 1's painted floor"
TAKE = 'assets-src/body-ice/original/t2_ice.png'
ZOOM, FLOORS = P.ZOOM, P.FLOORS
# the rows of a floor: the body, the mode, the way, what the row is, and whether every still of the strip is set (else every second)
ROWS = (
    ('regular', 'built', 'move', 'A REGULAR, THE PAINTED PIECES: the ice breaks and falls', True),
    ('regular', 'built', 'calm', 'A REGULAR, THE PAINTED PIECES, REDUCE MOTION: a plain fade', True),
    ('elite', 'built', 'move', 'AN ELITE (its rim), THE PAINTED PIECES', True),
    ('five', 'built', 'move', 'FIVE SIDE BY SIDE THAW ON ONE TICK, THE PAINTED PIECES', False),
    ('five', 'built', 'calm', 'FIVE SIDE BY SIDE, THE PAINTED PIECES, REDUCE MOTION', False),
    ('five', 'code', 'move', "FIVE SIDE BY SIDE, THE ICE OF CODE (a pack made before the cut; not in the game with the round's pack)", False),
)
# proved and measured like every row, and not set on a sheet (a sheet is 3,000,000 bytes at the most): the five of the ice of code under Reduce Motion
BIG = (('regular', 'built', 'move'), ('regular', 'built', 'calm'), ('regular', 'code', 'move'), ('elite', 'built', 'move'))


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    stills = {(s['body'], s['mode'], s['way'], s['tick'], s['window'], s['floor']): s for s in said['stills']}
    ticks, held, times = said['ticks'], said['held'], said['cost']['thaw']
    take_sha = hashlib.sha256(open(os.path.join(ROOT, TAKE), 'rb').read()).hexdigest()

    def pic(k):
        s = stills[k]
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    def word(t):
        return "THE HOLD'S LAST TICK" if t == held else ("the thaw's own tick" if t == 0 else f'{t} ticks after')

    measures = {'tree': S.tree(), 'take': {'file': TAKE, 'sha256': take_sha}, 'times': times, 'ticks': ticks, 'windows': {}, 'pairs': 0, 'gone': 0}
    pairs, gone, sheets, big_rows, worst = 0, 0, [], [], {'pixels': 0.0, 'mean': 0.0}
    for w in said['windows']:
        any_still = stills[('regular', 'built', 'move', held, w, 'palest')]
        px_l, zoom = any_still['pxPerL'], any_still['cameraZoom']
        m = measures['windows'][w] = {'pxPerL': px_l, 'zoom': zoom, 'floors': {}}
        parts = [P.label(f"{S.WINDOWS[w].upper()} at 100 percent: {px_l:.2f} px a L, zoom {zoom:.2f}. Each row from the left: the hold's last tick, then the thaw.", size=20, colour=S.TITLE)]
        for floor in FLOORS:
            f = floors[w][floor]
            mf = m['floors'][floor] = {'placePx': f['placePx'], 'luminance': f['luminance'], 'rows': {}}
            rows = [P.label(f"on the {floor} place of land 1's painted floor (at {f['placePx'][0]}, {f['placePx'][1]} of the window's still; mean linear luminance of its middle {f['luminance']:.3f})", width=2400)]
            # every row that is made: the proof is over all of them, set on the sheet or not
            for b in said['bodies']:
                for mode, way in b['shown']:
                    if way == 'bare':
                        continue
                    body = b['name']
                    p = {t: pic((body, mode, way, t, w, floor)) for t in ticks}
                    bare = {t: pic((body, 'built', 'bare', t, w, floor)) for t in ticks}
                    if len({im.size for im in list(p.values()) + list(bare.values())}) != 1:
                        sys.exit(f'STOPPED: {w}, {floor}, {body}, {mode}, {way}: the stills are not of one size')
                    laid = {t: stills[(body, mode, way, t, w, floor)]['laid'] for t in ticks}
                    hold, _ = T.loud(p[held], bare[held])
                    row = {'held': hold, 'ticks': {}}
                    before = held
                    for t in ticks[1:]:
                        if laid[t] > 0 or laid[before] > 0 or before == held:
                            D.must_differ(p[before], p[t], f'{w}, {floor}, {body}, {mode}, {way}: {word(before)} and {word(t)}')
                            pairs += 1
                        if laid[t] == 0:
                            if p[t].tobytes() != bare[t].tobytes():
                                sys.exit(f'STOPPED, SOMETHING IS LEFT: {w}, {floor}, {body}, {mode}, {way}, {word(t)}: the thaw lays nothing and the still is not the free body alone')
                            gone += 1
                            row['ticks'][t] = {'pixels': 0, 'mean': 0.0, 'p95': 0.0, 'laid': 0}
                        else:
                            now, _ = T.loud(p[t], bare[t])
                            now['laid'] = laid[t]
                            row['ticks'][t] = now
                            if not (now['pixels'] < hold['pixels'] and now['mean'] < hold['mean']):
                                sys.exit(f"STOPPED, NOT LESSER THAN THE HOLD: {w}, {floor}, {body}, {mode}, {way}, {word(t)}: the thaw changes {now['pixels']} px by {now['mean']:.1f}, the hold {hold['pixels']} px by {hold['mean']:.1f}")
                            worst['pixels'] = max(worst['pixels'], now['pixels'] / hold['pixels'])
                            worst['mean'] = max(worst['mean'], now['mean'] / hold['mean'])
                        before = t
                    if laid[ticks[-1]] != 0:
                        sys.exit(f'STOPPED: {w}, {floor}, {body}, {mode}, {way}: the thaw still lays {laid[ticks[-1]]} at the tick its life is over at')
                    if way == 'move':
                        calm = {t: pic((body, mode, 'calm', t, w, floor)) for t in ticks}
                        for t in ticks[1:]:
                            if laid[t] > 0 or stills[(body, mode, 'calm', t, w, floor)]['laid'] > 0:
                                D.must_differ(p[t], calm[t], f'{w}, {floor}, {body}, {mode}, {word(t)}: with motion and under Reduce Motion')
                                pairs += 1
                    mf['rows'][f'{body} {mode} {way}'] = row
                    if w == 'wide' and (body, mode, way) in BIG:
                        big_rows.append((floor, body, mode, way, p, row))
            for body, mode, way, what, every in ROWS:
                row = mf['rows'][f'{body} {mode} {way}']
                shown = ticks if every else [t for n, t in enumerate(ticks) if n < 2 or n % 2 == 1 or t == ticks[-1]]
                cells = []
                for t in shown:
                    r = row['held'] if t == held else row['ticks'][t]
                    cells.append(P.captioned(pic((body, mode, way, t, w, floor)), f"{word(t)}: {r['pixels']} px, {r['mean']:.1f}"))
                rows.append(P.under([P.label(what, colour=S.TITLE), P.beside(cells)], gap=4))
            # a sheet a floor (a sheet is 3,000,000 bytes at the most): the window's head on each
            sheets.append((w, floor, P.under([parts[0], P.under(rows, gap=P.GAP // 2)], gap=P.GAP // 2)))
    measures['pairs'], measures['gone'], measures['worst'] = pairs, gone, worst
    print(f'MEASURED {pairs} pairs of stills set side by side: each two differ')
    print(f'MEASURED {gone} stills on which the thaw lays nothing: each is the free body alone, pixel for pixel')
    print(f"MEASURED lesser than the hold on every tick of every row: at most {100 * worst['pixels']:.1f} in 100 of the hold's changed pixels, at most {100 * worst['mean']:.1f} in 100 of its mean change")

    rows3 = []
    for floor in FLOORS:
        for (fl, body, mode, way, p, row) in big_rows:
            if fl != floor:
                continue
            what = next((x[3] for x in ROWS if x[:3] == (body, mode, way)), "A REGULAR, THE ICE OF CODE (a pack made before the cut; not in the game with the round's pack): the foot's shards sink")
            # every second still of the strip (a sheet is 3,000,000 bytes at the most); every still is on the sheets at 100 percent
            cells = [P.captioned(P.big(p[t]), word(t)) for n, t in enumerate(ticks) if n < 2 or n % 2 == 1 or t == ticks[-1]]
            rows3.append(P.under([P.label(f"WIDE at {ZOOM}00 percent, nearest pixel, on the {floor} place of land 1's painted floor: {what}", size=18, colour=S.TITLE), P.beside(cells)], gap=4))

    cost = said['cost']
    rate = f"{times['breakTicks']} ticks of the rules"
    common = [
        "WHAT IS SHOWN: the end of a hold of ice on a body that LIVES. From the left in every row: the hold's last tick (the body held, as the game draws it), then the thaw: the body FREE and walking on, drawn by the game's own painter as any free body "
        "(whole, no wash, no ice of the hold on it), and the ice it stood in laid by the game's own code where the body STOOD (src/world/bodies/ice.ts, layThaw). Under each still: how many pixels the ice changes against the same body without it, and by how much (mean CIELAB distance).",
        f"THE THAW AS BUILT ON THIS TREE: its first picture is already broken: none of the held ice's pieces stands; a heap of small ice lies before the feet where the row stood and one chunk (two on every second body) drops straight down beside the body, "
        f"faster as it drops, down after {round(100 * times['down'])} in 100 of the break; nothing moves sideways, nothing rises, nothing is added as light, no shape of code; every piece thins to nothing and the floor is left clean. THE BREAK lasts {rate} "
        f"(PICK: {round(100 * times['ofDeath'])} in 100 of the shortest death of the plan's clip table, a regular's, game-plan/ENEMIES-behaviours.md l.629: a thaw is over before any death is). UNDER REDUCE MOTION: the ice that stood before the body as it stood, still, at {round(100 * times['fadeFrom'])} in 100 of its held strength from the first picture, "
        f"fading evenly over {times['fadeTicks']} ticks (the plan's named fade of GAME-PLAN-settings.md l.103); no piece moves. THE COST: at most {times['pictures']} pictures a body of 2 frames shared by every body (the held ice is at most {cost['shapes']['built']}); "
        f"with the ice of code (a pack made before the cut) the foot's shards alone, low and sinking (under Reduce Motion still and thinning), {times['shapes']} shapes a body where the held ice is {cost['shapes']['code']}.",
        "BUILT OR NOT: the code is BUILT on this tree and tested (tests/world/bodies/thaw.test.ts). IT IS NOT IN THE LEVEL YET: the scene does not list the item of the thaw (asked of the lead for kit/REQUESTS.md); these stills are the bodies' dev page's, "
        "where the body walks a straight line the way it looks at its own pace of the plan. No still here is a cut of the level's window. The frame time with a whole pack thawing on one tick is NOT measured here (owed on the browser sheet, BUILD-53 6 (d)); "
        "what is measured is what a thaw lays, counted. The telling of a long hold's end (BUILD-56 1 (g)) is NOT built: it is built with the Phial.",
        f"THE PIECES are the two fallen pieces of the part assets-src/body-ice (fallen-heap, fallen-chunk), cut pixel for pixel from the tool's file as it came ({TAKE}, sha256 {take_sha[:16]}; a generated WORKING picture, NOT APPROVED: Brandon has not seen it). "
        "No take was made for the thaw.",
        "THE FLOOR IS BUILT: land 1's painted floor as the game's own window draws it at the run's first tick (seed 20261202), cut at the palest and the darkest place of each window's still. The contact shadow and the elite's rim are the game's own.",
        f"MEASURED before a sheet was written: {pairs} pairs of stills set side by side each differ pixel for pixel (neighbours of a row down to the first that lays no ice; with motion against Reduce Motion on the same tick); "
        f"NOTHING IS LEFT: on {gone} stills the thaw lays nothing and each IS the free body alone, pixel for pixel; LESSER THAN THE HOLD on every tick of every row: the thaw changes at most {100 * worst['pixels']:.0f} in 100 of the pixels the held ice changed "
        f"and changes them by at most {100 * worst['mean']:.0f} in 100 of its mean; the stills of a row are of one size.",
        "__FAULTS__",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(os.path.join(ROOT, 'out', 'work', 'bodies'), exist_ok=True)
    json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'thaw-measures.json'), 'w'), indent=1)
    faults = os.path.join(HERE, 'thaw-faults.txt')
    if not os.path.exists(faults):
        for w, floor, body in sheets:
            body.save(os.path.join(ROOT, 'out', 'work', 'bodies', f'thaw-look-{w}-{floor}.png'))
        P.under(rows3, gap=P.GAP).save(os.path.join(ROOT, 'out', 'work', 'bodies', 'thaw-look-300.png'))
        sys.exit(f'STOPPED before the sheets: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at out/work/bodies/thaw-look-*.png')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    half = len(rows3) // 2
    out = [(body, f'{S.WINDOWS[w]} at 100 percent on the {floor} place') for w, floor, body in sheets]
    out += [(P.under(rows3[:half], gap=P.GAP), f'wide at {ZOOM}00 percent on the palest place'), (P.under(rows3[half:], gap=P.GAP), f'wide at {ZOOM}00 percent on the darkest place')]
    for n, (body, where) in enumerate(out):
        sheet = S.legend(body, f"THE THAW OF A HOLD OF ICE ON A LIVING BODY, tick by tick, with motion and under Reduce Motion (BUILD-56 point 1; a WORKING picture): {where} (part {n + 1} of {len(out)})", common)
        name = f'{STEM}, part {n + 1} of {len(out)}, {where} - {sheet.width}x{sheet.height}.jpg'
        size = S.write(sheet, os.path.join(PROOF, name))
        print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'thaw-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
