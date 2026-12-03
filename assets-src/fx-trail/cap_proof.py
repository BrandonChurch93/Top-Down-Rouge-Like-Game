#!/usr/bin/env python3
"""The proof of FX 15: the stamps of the fire line's trail capped as one (game-plan/BALANCE-weapons.md l.1211,
the lead's ruling of Dec 3, 2026, 9:02 AM MT), the trail drawn by the pack's own trimmed frame, and the
frost line's breath and the steel line's pulse at the three windows FX 14 did not show.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --tick 12566 --more 12573,12581,12596 --weave 12500 --whole \
        --want fireball,thunder_bell,iron_bulwark --windows wide --out out/work/fx15w
    node src/world/effects/dev/still.mjs --tick 12300 --whole --want fireball,thunder_bell,iron_bulwark \
        --windows wide,ipad,phoneUpright,phoneSideways --out out/work/fx15t
    node src/world/effects/dev/still.mjs --tick 12577 --more 12579,12581,12603,12605 --pulse 12600 \
        --want thunder_bell,longbow --windows ipad,phoneUpright,phoneSideways --out out/work/fx15f
    python3 assets-src/fx-trail/cap_proof.py
The stills are the real rules ridden by the dev page's own rider (seed of the facts; NOT a committed replay).
In the first ride the rider weaves across his own way from tick 12500 (dev.ts, `weave`), so that stamps of
the trail share a place. `--whole` adds THE CONTROL: the same tick with every stamp laid whole (dev.ts,
`trailWhole`), and the reading of both (dev.ts, `trailRead`). The pulse is no ride's (dev.ts, `pulseHere`).
One JPEG of quality 92 into assets-src/fx-trail/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-steel'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
from level_proof import WORDS, labelled  # noqa: E402  (assets-src/fx-steel/level_proof.py)
from swing_proof import BG, ROOT  # noqa: E402

WEAVE, TRAIL, FLASH = 'fx15w', 'fx15t', 'fx15f'
T_WEAVE, T_TRAIL, T_BREATH, T_PULSE = 12566, 12300, (12577, 12579), (12603, 12605)
WINDOWS = ('wide', 'ipad', 'phoneUpright', 'phoneSideways')
OTHER = WINDOWS[1:]
RIDE_T = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take fireball, thunder_bell, iron_bulwark"
RIDE_F = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take thunder_bell, longbow"


def rows_of(folder):
    out = []
    for f in sorted(os.listdir(os.path.join(ROOT, 'out', 'work', folder))):
        if f.startswith('FACTS'):
            out += [r for r in json.load(open(os.path.join(ROOT, 'out', 'work', folder, f))).get('stills', []) if isinstance(r, dict)]
    return out


def fact(folder, name, tick, mode='painted'):
    for r in rows_of(folder):
        if str(r.get('file', '')).endswith(f'level-{name}-t{tick}-{mode}.png'):
            return r
    raise SystemExit(f'no fact of {name} at tick {tick} ({mode}) in out/work/{folder}')


def cut(folder, name, tick, px, mode='painted', side_l=6.0):
    im = Image.open(os.path.join(ROOT, 'out', 'work', folder, f'level-{name}-t{tick}-{mode}.png')).convert('RGB')
    side = min(round(side_l * px), im.width, im.height)
    cx, cy = im.width // 2, im.height // 2
    return im.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)), im.size


def read(r):
    t = r['trail']
    return (f"{t['stamps']} stamps laid in {t['lengths']} lengths; of {t['places']} places of a grid under the trail, {t['sharedPlaces']} lie where the control draws over the cap {t['cap']}; "
            f"the most drawn at any place: the control {t['wholeMost']:.3f}, the game {t['most']:.3f}; the most the game draws at the shared places: {t['mostAtShared']:.3f}")


def main():
    rows = []
    big = lambda im, k: im.resize((im.width * k, im.height * k), Image.NEAREST)
    # 1. the cap as one, where the knight turns across his own trail
    f = fact(WEAVE, 'wide', T_WEAVE)
    w = fact(WEAVE, 'wide', T_WEAVE, 'whole')
    cuts = [big(cut(WEAVE, 'wide', T_WEAVE, f['pxPerL'], m, 3.0)[0], 4) for m in ('painted', 'whole', 'standin')]
    rows.append(labelled(f"THE TRAIL'S STAMPS CAPPED AS ONE, in the real level LA1.1 at the wide window, tick {T_WEAVE}, 3 L about the knight at 400 percent. The ride: {RIDE_T}; from tick 12500 the rider weaves across his own way "
                         "(a new leg every stamp, turned two fifths of a round), so the four stamps of the trail lie on each other under the horse. LEFT: the game (FX 15). MIDDLE: THE CONTROL, the same painter with every stamp laid whole "
                         "(the orange patch on the hind legs is what four stamps lay together). RIGHT: the scene's stand-ins, the stamps as the rules lay them. "
                         f"MEASURED by the dev page (dev.ts, trailRead) on the picture's own list: {read(w)}.", cuts))
    # 2. the trail in the round ride, at the four windows
    cuts, words = [], []
    for name in WINDOWS:
        f = fact(TRAIL, name, T_TRAIL)
        c, size = cut(TRAIL, name, T_TRAIL, f['pxPerL'])
        cuts.append(c)
        words.append(f'{WORDS[name]} {size[0]}x{size[1]} at {f["pxPerL"]:.2f} px a L ({c.width} px)')
    w = fact(TRAIL, 'wide', T_TRAIL, 'whole')
    rows.append(labelled(f"THE TRAIL ON THE RIDER'S ROUND (ten degrees a stamp) at tick {T_TRAIL}, 100 percent, a square of 6 L about the knight: " + '; '.join(words)
                         + f". The ride: {RIDE_T}, no weave. The band is now as wide as the rules' capsule (FX 14 drew it about 27 percent too wide: the pack trims the frame). At the wide window: {read(w)}.", cuts))
    # 3. the same at 300 percent: the game, the control, the stand-in
    f = fact(TRAIL, 'wide', T_TRAIL)
    cuts = [big(cut(TRAIL, 'wide', T_TRAIL, f['pxPerL'], m, 3.6)[0], 3) for m in ('painted', 'whole', 'standin')]
    rows.append(labelled(f'The same tick at the wide window, 3.6 L about the knight at 300 percent. Left: the game. Middle: the control (every stamp whole). Right: the stand-ins (the trail is its pale band, the width of the rules\' capsule).', cuts))
    # 4. the breath and the pulse at the other three windows
    for name in OTHER:
        f = fact(FLASH, name, T_BREATH[0])
        cuts = [cut(FLASH, name, t, f['pxPerL'])[0] for t in T_BREATH + T_PULSE]
        p = fact(FLASH, name, T_PULSE[0])
        size = Image.open(os.path.join(ROOT, 'out', 'work', FLASH, f'level-{name}-t{T_BREATH[0]}-painted.png')).size
        rows.append(labelled(f"THE BREATH AND THE PULSE at the {WORDS[name]} {size[0]}x{size[1]}, {f['pxPerL']:.2f} px a L, 100 percent, 6 L about the knight. First two: the frost line's breath (mutation_frost, laid by the rules at tick {T_BREATH[0] - 1} "
                             f"for one tick) at ticks {T_BREATH[0]} and {T_BREATH[1]}. Last two: the steel line's pulse at ticks {T_PULSE[0]} and {T_PULSE[1]}, NOT OF A RIDE: the dev page showed the scene, at tick {p['pulse']['tick']}, a copy of the "
                             f"rules' list of shapes with the circle of src/sim/weapons/mutation.ts l.265 in it, radius {p['pulse']['radiusL']} L of the data; the state of the rules was not written. The ride: {RIDE_F}.", cuts))
    # 5. the stand-ins left, from the stills' own facts
    seen, n, left = {}, 0, None
    stills = [(WEAVE, 'wide', T_WEAVE)] + [(TRAIL, w_, T_TRAIL) for w_ in WINDOWS] + [(FLASH, w_, t) for w_ in OTHER for t in T_BREATH + T_PULSE]
    for folder, name, tick in stills:
        c = fact(folder, name, tick)['counts']
        n += 1
        left = c['left'] if left is None else left
        for k in c['unpainted']:
            seen[k] = seen.get(k, 0) + 1
    width = max(r.width for r in rows)
    rows.append(labelled(f'THE STAND-INS LEFT, MEASURED in the {n} painted stills of this sheet by the dev page (dev.ts, show): of the things each picture listed, those for which the register answers no painter '
                         f'(the scene\'s own test), with the number of stills each stands in: {"; ".join(f"{k} in {v}" for k, v in sorted(seen.items())) or "none"}.', [Image.new('RGB', (width - 80, 4), BG)]))
    sheet = Image.new('RGB', (width, sum(r.height for r in rows)), BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - The trail capped as one and the breath and pulse at the other three windows - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
