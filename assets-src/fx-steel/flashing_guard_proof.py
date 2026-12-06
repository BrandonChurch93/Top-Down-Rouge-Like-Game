#!/usr/bin/env python3
"""The second sheet of the mapper's row O234, after the lead's ruling of Dec 5, 2026, 4:33 AM MT: A GUARDED HIT IN
VIEW under the three words of the player's `flashing`, the upright phone beside the wide window, at one tick of
each window's judged ride of the real level.

THE RULING BUILT (src/world/effects/steel.ts, rings.ts): `reduced`: the heart of a flash is paint with no light,
at or under LOOK.reducedCap; what flies off the blow (embers, the broken ring of a guarded hit) is light as
painted; the star glints of rings.ts are capped. `off`: no heart; the embers and the broken ring stay as debris,
PAINT at or under the cap, no light added; the star glints of rings.ts are dropped.

Run from the repository's root, the stills first (a window and a word a call; `before` is the same call with
steel.ts and rings.ts as they stand on main, under `off`: the game as it is):
    node src/world/effects/dev/still.mjs --tick <T> --windows wide --replay <the judged ride> --flashing on --out out/work/g234_wide_on
    ... reduced, off, before; and the same for phoneUpright into out/work/g234_up_<word>
    python3 assets-src/fx-steel/flashing_guard_proof.py wide:<T> phoneUpright:<T> --main <main's short sha>

THE SCRIPT PROVES, before it writes the sheet, on the drawn stills alone:
  * a hit a guard halved lies in the window at the tick (the still's own list of the last half second), and the
    part shown is the box about it;
  * the stills of the three words are not equal pixel for pixel in the part shown, two by two;
  * the still before the build under `off` is not the build's under `off`, and holds light over it;
  * the light a still holds over the still under `off`, summed over the part shown, falls from `on` to `reduced`
    and the brightest pixel of the part does not rise from `on` to `reduced` to `off`.
That no piece is laid as added light under `off` is not read from a still (a still holds no blend): it is held by
tests/world/effects/steel-flashing.test.ts and rings.test.ts. Nothing is repainted.
One PNG into proof/ and the numbers into proof/flashing-guard-measured.json.
"""
import json, os, sys
from PIL import Image, ImageDraw

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from flashing_proof import HERE, ROOT, LINE, WORDS, BG, INK, DIM, PAD, font, lum, added, unlike

W, H, ZOOM = 260, 190, 3
SHORT = {'wide': 'wide', 'phoneUpright': 'up'}
NAMES = {'wide': 'WIDE 1920x1080', 'phoneUpright': 'UPRIGHT PHONE 1179x2556'}


def still(window, tick, word):
    folder = os.path.join(ROOT, 'out', 'work', f'g234_{SHORT[window]}_{word}')
    facts = json.load(open(os.path.join(folder, f'FACTS-t{tick}.json')))
    s = next(x for x in facts['stills'] if x['window'] == window and x['mode'] == 'painted')
    return s, Image.open(os.path.join(ROOT, s['file']) if not os.path.isabs(s['file']) else s['file']).convert('RGB')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--') and ':' in a]
    main_sha = sys.argv[sys.argv.index('--main') + 1] if '--main' in sys.argv else 'UNKNOWN'
    out, rows = {}, []
    for arg in args:
        window, tick = arg.split(':')[0], int(arg.split(':')[1])
        got = {w: still(window, tick, w) for w in WORDS}
        before = still(window, tick, 'before')
        s = got['on'][0]
        for w in WORDS:
            assert got[w][0]['tick'] == s['tick'] and got[w][0].get('flashing', 'on') == w, (w, got[w][0].get('flashing'))
        assert before[0]['tick'] == s['tick']
        guards = [r for r in s['recent'] if r['type'] == 'hit' and r.get('guarded') and 0 <= r['px'] < s['width'] and 0 <= r['py'] < s['height']]
        assert guards, f'{window}: no guarded hit of the last half second is in the window at tick {tick}'
        g = max(guards, key=lambda r: r['tick'])
        x0, y0 = max(0, min(s['width'] - W, int(g['px']) - W // 2)), max(0, min(s['height'] - H, int(g['py']) - H // 2))
        box = (x0, y0, x0 + W, y0 + H)
        crop = {w: got[w][1].crop(box) for w in WORDS}
        was = before[1].crop(box)
        inbox = lambda kind, guarded: sum(1 for r in s['recent'] if r['type'] == kind and bool(r.get('guarded')) == guarded and x0 <= r['px'] < x0 + W and y0 <= r['py'] < y0 + H)
        m = {'tick': s['tick'], 'width': s['width'], 'height': s['height'], 'main': main_sha, 'guardedHit': {'tick': g['tick'], 'px': g['px'], 'py': g['py'], 'ticksOld': s['tick'] - g['tick']},
             'box': list(box), 'inBox': {'guarded hits': inbox('hit', True), 'hits': inbox('hit', False), 'deaths': inbox('kill', False)}}
        m['unlikePx'] = {'on|reduced': unlike(crop['on'], crop['reduced']), 'on|off': unlike(crop['on'], crop['off']), 'reduced|off': unlike(crop['reduced'], crop['off'])}
        m['beforeOff|on'] = unlike(was, crop['on'])
        m['beforeOff|off'] = unlike(was, crop['off'])
        m['added'] = {w: dict(zip(('sum', 'brightest', 'px'), added(crop[w], crop['off']))) for w in WORDS}
        m['addedBeforeOff'] = dict(zip(('sum', 'brightest', 'px'), added(was, crop['off'])))
        m['brightest'] = {w: lum(crop[w]).getextrema()[1] for w in WORDS}
        m['brightest']['beforeOff'] = lum(was).getextrema()[1]
        # THE PROOFS
        for pair, n in m['unlikePx'].items():
            assert n > 0, f'{window}: the stills {pair} are equal pixel for pixel in the part shown'
        assert m['beforeOff|off'] > 0, f'{window}: the build changes nothing of the still under off'
        assert m['addedBeforeOff']['sum'] > 0, m['addedBeforeOff']
        assert m['added']['off']['sum'] == 0
        assert m['added']['on']['sum'] > m['added']['reduced']['sum'] > 0, m['added']
        assert m['brightest']['on'] >= m['brightest']['reduced'] >= m['brightest']['off'], m['brightest']
        out[window] = m
        rows.append((window, m, crop, was))
        print(window, json.dumps(m))
    f, small = font(20), font(16)
    cols = [('the game as it is (main), flashing off', 'was')] + [(f'the build, flashing {w}', w) for w in WORDS]
    head, cellH = 176, H * ZOOM + 100
    sheet = Image.new('RGB', (len(cols) * (W * ZOOM + PAD) + PAD, head + len(rows) * (cellH + PAD) + 10), BG)
    d = ImageDraw.Draw(sheet)
    d.text((PAD, PAD), f'O234 as ruled (the lead, Dec 5, 4:33 AM MT): A GUARDED HIT IN VIEW under the player\'s flashing, the upright phone beside the wide window. The real level, seed 20261202, main {main_sha}; bodies of that main.', font=f, fill=INK)
    d.text((PAD, PAD + 30), 'reduced: the heart of the flash is paint with no light, at or under half; the embers and the broken ring are light as painted; the star glints of the rings are capped.', font=small, fill=DIM)
    d.text((PAD, PAD + 52), 'off: no heart at all; the embers and the broken ring stay as debris, paint at or under half, no light added; the star glints of the rings are dropped. Enlarged 3 times by whole pixels, nothing repainted.', font=small, fill=DIM)
    d.text((PAD, PAD + 74), 'MEASURED on these stills by the script: the three words differ pixel for pixel in each part; before the build the still under off holds light the build\'s off does not; the light over the off still falls from on to reduced; the brightest pixel does not rise.', font=small, fill=INK)
    d.text((PAD, PAD + 96), LINE, font=small, fill=DIM)
    for j, (window, m, crop, was) in enumerate(rows):
        y = head + j * (cellH + PAD)
        ib = m['inBox']
        d.text((PAD, y - 24), f'{NAMES.get(window, window)}, tick {m["tick"]}: the guarded hit is {m["guardedHit"]["ticksOld"]} ticks old, at pixel {m["guardedHit"]["px"]}, {m["guardedHit"]["py"]}; in the part shown: {ib["guarded hits"]} guarded, {ib["hits"]} other hits, {ib["deaths"]} deaths of the last half second.', font=small, fill=INK)
        for i, (label, key) in enumerate(cols):
            x = PAD + i * (W * ZOOM + PAD)
            im = was if key == 'was' else crop[key]
            sheet.paste(im.resize((W * ZOOM, H * ZOOM), Image.NEAREST), (x, y))
            if key == 'was':
                a = m['addedBeforeOff']
                said = [label, f'unlike the build under on: {m["beforeOff|on"]} px; under off: {m["beforeOff|off"]} px', f'light over the build\'s off: sum {a["sum"]}, brightest +{a["brightest"]}; brightest pixel {m["brightest"]["beforeOff"]}']
            else:
                a = m['added'][key]
                said = [label, f'light over the off still: sum {a["sum"]}, brightest +{a["brightest"]}, on {a["px"]} px', f'brightest pixel of the part: {m["brightest"][key]} of 255']
            for k, line in enumerate(said):
                d.text((x, y + H * ZOOM + 6 + k * 22), line, font=small, fill=INK)
    ticks = ' and '.join(f'{SHORT[w]} tick {m["tick"]}' for w, m, *_ in rows)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - O234 guarded hit in view under flashing on reduced off the upright phone beside the wide - {ticks} - main {main_sha} - {sheet.width}x{sheet.height}.png')
    sheet.save(path, optimize=True)
    size = os.path.getsize(path)
    assert size <= 3_000_000, size
    out['sheet'] = os.path.relpath(path, ROOT)
    out['bytes'] = size
    json.dump(out, open(os.path.join(HERE, 'proof', 'flashing-guard-measured.json'), 'w'), indent=1)
    print(os.path.relpath(path, ROOT), size)


if __name__ == '__main__':
    main()
