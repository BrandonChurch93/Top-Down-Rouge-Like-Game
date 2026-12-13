#!/usr/bin/env python3
"""A LONG HOLD TELLS ITS END BEFORE IT COMES (the manager's BUILD-56 point 1 (g), work/manager/BUILD-56.md l.14:
"A LONG HOLD TELLS ITS END BEFORE IT COMES, built with the Phial and not before. On a hold of 2.0 s the player
plans by its end."; "The ordinary Freeze of 0.75 s needs none. Under Reduce Motion the telling is a still change
and no shake."; the mapper's row O1222).

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted                          (FLOOR-PAINTED.json)
  python3 assets-src/body-ice/painted-proof.py floors out/work/bodies/icep                   (floors.json: land 1's floor)
  node src/world/bodies/dev/hold-end-still.mjs --seed <seed> --floors out/work/bodies/icep   (the stills, HOLD-END.json)
  python3 assets-src/body-ice/hold-end-proof.py
      proves, measures and lays the sheet into proof/, with hold-end-measures.json

WHAT THE STILLS ARE (src/world/bodies/dev/dev.ts, iceStill, `more.hold`): a body held by the game's own painter,
its item saying a hold as long as the Stillwater Phial's and how many ticks of it are left: the calm hold, the
telling's first tick, every tick on which the ice stands farthest to a side, the hold's last tick. `move`: as the
game lays it; `calm`: under Reduce Motion (the calm hold, the telling's first tick, the middle and the end of its
one still change, the hold's last tick). `built`: with the pack made of assets-src as it is (the painted pieces);
`code`: with a book without the pieces (the ice of code).
IN THE LEVEL since kit/REQUESTS.md R212 (the scene builder's head 61656132: a held living body's item says
`heldSince` and `heldUntil`; tests/world/bodies/hold-end-scene.test.ts). These stills are still the dev page's,
on chosen places of the floor; cuts of the level's own window in a telling are on the thaw's sheet (thaw-ride-proof.py).

THE PROOF, on the stills themselves; the script STOPS and writes no sheet when one fails:
- NO POP: the telling's first tick IS the calm hold, pixel for pixel, with motion and under Reduce Motion;
- every two stills set side by side in a row differ pixel for pixel (differ.py), and every tick of the telling
  after its first differs from the calm hold;
- UNDER REDUCE MOTION THE CHANGE IS STILL AND ONE: after the end of its change the still IS the hold's last
  tick's, pixel for pixel;
- SEEN: in each window the ice's whole swing from side to side, as the page says it in px, is the plan's least
  shift (`hold_shift_min_px`, game-plan/ENEMIES-animation.md l.70) or more;
- the stills of one row are of one size.
No number of the game is typed here: the telling's ticks, its turns and the least shift are the page's.
"""
import hashlib, importlib.util, io, json, os, sys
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

PROOF = os.path.join(HERE, 'proof')
SAID = 'out/work/bodies/HOLD-END.json'
STEM = "Dusk Knight - Ice of a long hold tells its end, tick by tick, with motion and under Reduce Motion, on land 1's painted floor"
ZOOM = P.ZOOM
# the rows of the sheet: the window, the floor, the body, the mode, the way, what the row is, how many of the turns are set
# (None: every one; a count: the last so many, where the tremble is widest; under Reduce Motion a count: the calm hold and the
# change's end alone) and whether the row is set larger
ROWS = (
    ('phoneUpright', 'palest', 'regular', 'built', 'move', 'A REGULAR BOAR RAIDER, THE PAINTED PIECES: the ice trembles sideways, ever wider; the body stands', 6, False),
    ('phoneUpright', 'palest', 'regular', 'built', 'calm', 'THE SAME UNDER REDUCE MOTION: nothing moves; the ice thins once and stays', None, False),
    ('phoneUpright', 'darkest', 'regular', 'built', 'move', 'A REGULAR BOAR RAIDER, THE PAINTED PIECES', 4, False),
    ('phoneUpright', 'darkest', 'elite', 'built', 'move', 'AN ELITE BOAR RAIDER (its rim), THE PAINTED PIECES', 2, False),
    ('phoneUpright', 'darkest', 'five', 'built', 'move', 'FIVE SIDE BY SIDE TELL ON ONE TICK, THE PAINTED PIECES: every second body\'s ice goes the other way', 1, False),
    ('wide', 'darkest', 'regular', 'code', 'move', "A REGULAR BOAR RAIDER, THE ICE OF CODE (a pack made before the cut; not in the game with the round's pack)", 4, False),
    ('wide', 'darkest', 'five', 'built', 'calm', 'FIVE SIDE BY SIDE UNDER REDUCE MOTION, THE PAINTED PIECES: the calm hold, and the end of the one change', 1, False),
    ('wide', 'palest', 'regular', 'built', 'move', 'A REGULAR BOAR RAIDER, THE PAINTED PIECES', 3, True),
    ('wide', 'palest', 'regular', 'built', 'calm', 'THE SAME UNDER REDUCE MOTION', None, True),
)


def main():
    said = json.load(open(os.path.join(ROOT, SAID)))
    floors = json.load(open(os.path.join(ROOT, said['floors'])))
    stills = {(s['body'], s['mode'], s['way'], s['tick'], s['window'], s['floor']): s for s in said['stills']}
    ticks, calm, hold = said['ticks'], said['calm'], said['cost']['hold']
    last = hold['tellTicks'] - 1

    def pic(k):
        s = stills[k]
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    def word(t):
        if t == calm:
            return 'THE CALM HOLD'
        if t == 0:
            return "the telling's first tick"
        return "THE HOLD'S LAST TICK" if t == last else f'tick {t} of the telling'

    def same(a, b, what):
        m = D.measure(a, b)
        if m is None or m[0] != 0:
            sys.exit(f'STOPPED, no sheet written: {what}: the two stills are not one picture ({m})')

    measures = {'tree': S.tree(), 'main': S.main_of(), 'hold': {k: v for k, v in hold.items() if k not in ('shiftOfBox', 'see')}, 'ticks': ticks, 'windows': {}}
    pairs, sames = 0, 0
    for w in said['windows']:
        any_still = stills[('regular', 'built', 'move', calm, w, 'palest')]
        m = measures['windows'][w] = {'pxPerL': any_still['pxPerL'], 'zoom': any_still['cameraZoom'], 'floors': {}}
        for floor in P.FLOORS:
            mf = m['floors'][floor] = {'placePx': floors[w][floor]['placePx'], 'luminance': floors[w][floor]['luminance'], 'rows': {}}
            for b in said['bodies']:
                for mode, way in b['shown']:
                    body, tt = b['name'], ticks[way]
                    what = f'{w}, {floor}, {body}, {mode}, {way}'
                    p = {t: pic((body, mode, way, t, w, floor)) for t in tt}
                    if len({im.size for im in p.values()}) != 1:
                        sys.exit(f'STOPPED: {what}: the stills are not of one size')
                    # NO POP: the telling's first tick is the calm hold
                    same(p[calm], p[0], f"{what}: the calm hold and the telling's first tick")
                    sames += 1
                    row = {}
                    for n, t in enumerate(tt[2:], start=2):
                        before = tt[n - 1]
                        if way == 'calm' and n == len(tt) - 1:
                            # the still change is over: the end of the change is the hold's last tick's picture
                            same(p[before], p[t], f'{what}: {word(before)} and {word(t)}')
                            sames += 1
                        else:
                            D.must_differ(p[before], p[t], f'{what}: {word(before)} and {word(t)}')
                            pairs += 1
                        D.must_differ(p[calm], p[t], f'{what}: the calm hold and {word(t)}')
                        pairs += 1
                        px, seen = D.measure(p[calm], p[t])
                        s = stills[(body, mode, way, t, w, floor)]
                        row[t] = {'shiftPx': s['shiftPx'], 'see': s['see'], 'pixels': px, 'pixelsSeen': seen}
                    mf['rows'][f'{body} {mode} {way}'] = row
        # SEEN: the whole swing of the regular's ice in this window, as the page says it, against the plan's least shift
        shifts = [r['shiftPx'] for r in m['floors']['palest']['rows']['regular built move'].values()]
        m['swingPx'], m['widestPx'] = max(shifts) - min(shifts), max(abs(x) for x in shifts)
        if not m['swingPx'] >= hold['leastShiftPx']:
            sys.exit(f"STOPPED, NOT SEEN: {w}: the ice's whole swing is {m['swingPx']:.2f} px, the plan's least shift {hold['leastShiftPx']} px")
        print(f"MEASURED {S.WINDOWS[w]}: {m['pxPerL']:.2f} px a L; the regular's ice goes at most {m['widestPx']:.2f} px aside, its whole swing {m['swingPx']:.2f} px (the plan's least shift {hold['leastShiftPx']} px)")
    measures['pairs'], measures['same'] = pairs, sames
    print(f'MEASURED {pairs} pairs of stills: each two differ; {sames} pairs: each two are one picture')

    def cells_of(w, floor, body, mode, way, turns, large):
        tt = ticks[way]
        if turns is None:
            shown = tt
        elif way == 'calm':
            # the calm hold and the end of the one still change
            shown = [tt[0], tt[-2]]
        else:
            shown = [tt[0], tt[1], *tt[2:-1][-turns:], tt[-1]]
        cells = []
        for t in shown:
            s = stills[(body, mode, way, t, w, floor)]
            im = pic((body, mode, way, t, w, floor))
            if way == 'calm':
                note = f"{word(t)}: the ice at {round(100 * s['see'])} in 100"
            else:
                note = f"{word(t)}: {s['shiftPx']:+.1f} px"
            cells.append(P.captioned(P.big(im) if large else im, note))
        return P.beside(cells)

    parts = []
    for large in (False, True):
        head = None
        for w, floor, body, mode, way, what, turns, big in ROWS:
            if big != large:
                continue
            m = measures['windows'][w]
            if head != (w, large):
                head = (w, large)
                at = f'{ZOOM}00 percent, nearest pixel' if large else '100 percent'
                parts.append(P.label(f"{S.WINDOWS[w].upper()} at {at}: {m['pxPerL']:.2f} px a L. The ice goes at most {m['widestPx']:.1f} px aside; its whole swing is {m['swingPx']:.1f} px. Each row from the left: the calm hold, the telling's first tick, the turns of the tremble, the hold's last tick.", size=20, colour=S.TITLE))
            f = floors[w][floor]
            parts.append(P.under([P.label(f"on the {floor} place of land 1's painted floor (mean linear luminance of its middle {f['luminance']:.3f}): {what}", colour=S.TITLE), cells_of(w, floor, body, mode, way, turns, large)], gap=4))

    main_word = S.main_of()
    common = [
        "WHAT IS SHOWN: the last part of a LONG hold of ice on a body, before the hold ends (BUILD-56 point 1 (g): \"A LONG HOLD TELLS ITS END BEFORE IT COMES\"). A hold is long where it is longer than an ordinary Freeze: the Stillwater Phial's "
        f"({hold['phialTicks']} ticks of the rules) and its half on an elite are; the ordinary Freeze ({hold['freezeTicks']} ticks) tells nothing. THE TELLING is the hold's last {hold['tellTicks']} ticks: what is left then is one ordinary Freeze.",
        f"AS BUILT ON THIS TREE (src/world/bodies/ice.ts, HOLD_END; MY PICKS, the plan and the ruling give the telling no look): the body's whole ice (cluster, panes, row; or the crystals of code) trembles sideways AS ONE PIECE, {hold['swings']} swings in the telling, "
        f"from nothing on its first tick to {round(100 * hold['reach'])} in 100 of the ice's box's width on its last; the body, its shadow, its wash and its rim stand. Every second body's ice goes the other way first (by the body's id), so a pack that tells on one tick does not go one way as one. Nothing is added, tinted or flashed; no piece leaves. "
        f"UNDER REDUCE MOTION nothing moves: the ice thins once, in {hold['easeTicks']} ticks (the plan's named fade of GAME-PLAN-settings.md l.103), to {round(100 * hold['fadeFrom'])} in 100 of its held strength, the strength its plain fade begins at, and stays so to the hold's end.",
        "Under each still with motion: how far the ice stands aside of its place on that tick, in px of the window, as the game's own code says it (+ to the right; of five, the first body's from the left). Under Reduce Motion: the ice's strength.",
        "BUILT OR NOT: the code is BUILT on this tree and tested (tests/world/bodies/hold-end.test.ts). IT IS IN THE LEVEL: a held living body's item says the hold's first tick and its end (kit/REQUESTS.md R212, the scene builder's head 61656132, merged under this tree; tests/world/bodies/hold-end-scene.test.ts rides a hold on the scene's own items). "
        "These stills are the bodies' dev page's; none is a cut of the level's window (those are on the thaw's sheet). The giants' painters do not say whether motion is on: their ice tells by the still change, never a shake, with the option on or off. No sound. The frame time is not measured here: the telling lays no picture more than the hold.",
        "THE PIECES are those of the hold (assets-src/body-ice, cut from the tool's second take; a generated WORKING picture, NOT APPROVED: Brandon has not seen it). No take was made for the telling.",
        f"THE FLOOR IS BUILT: land 1's painted floor as the game's own window draws it at the run's first tick (seed {said['seed']}), cut at the palest and the darkest place of each window's still. Made on {main_word}.",
        f"MEASURED before the sheet was written: NO POP: the telling's first tick is the calm hold, pixel for pixel, in every row; {pairs} pairs of stills each differ pixel for pixel (neighbours of a row; each later tick against the calm hold); "
        f"under Reduce Motion the still after the change's end is the hold's last tick's, pixel for pixel ({sames} pairs that are one picture in all); "
        + '; '.join(f"{S.WINDOWS[w]}: whole swing {measures['windows'][w]['swingPx']:.1f} px" for w in said['windows']) + f" (the plan's least shift a picture is seen to move by: {hold['leastShiftPx']} px, game-plan/ENEMIES-animation.md l.70).",
        "__FAULTS__",
        "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing.",
    ]
    os.makedirs(os.path.join(ROOT, 'out', 'work', 'bodies'), exist_ok=True)
    json.dump(measures, open(os.path.join(ROOT, 'out', 'work', 'bodies', 'hold-end-measures.json'), 'w'), indent=1)
    body = P.under(parts, gap=P.GAP // 2)
    faults = os.path.join(HERE, 'hold-end-faults.txt')
    if not os.path.exists(faults):
        body.save(os.path.join(ROOT, 'out', 'work', 'bodies', 'hold-end-look.png'))
        sys.exit(f'STOPPED before the sheet: {faults} is not written: what a fresh eye faults is said on the sheet, after a look at out/work/bodies/hold-end-look.png')
    common[common.index('__FAULTS__')] = ' '.join(open(faults).read().split())
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    sheet = S.legend(body, "A LONG HOLD OF ICE TELLS ITS END, tick by tick, with motion and under Reduce Motion (BUILD-56 point 1 (g); a WORKING picture): upright phone and wide at 100 percent, wide at 300 percent", common)
    name = f'{STEM}, upright phone and wide, {main_word} - {sheet.width}x{sheet.height}.jpg'
    size = S.write(sheet, os.path.join(PROOF, name))
    print(f'{name}  {size} bytes')
    json.dump(measures, open(os.path.join(PROOF, 'hold-end-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
