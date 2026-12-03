#!/usr/bin/env python3
"""The proof of FX 14: what the knight's mutations lay, in the real level LA1.1. The fire line's trail at the
four windows, cut at 100 percent about the knight, and beside its stand-in; the frost line's breath and the
steel line's pulse at the wide window; the approved MU5-6, MU10-3 and MU5-3 below; and the stand-ins left,
as the stills' own facts list them.

Run from the repository's root, after
    node src/world/effects/dev/still.mjs --tick 13096 --more 13110,13216 --want fireball,thunder_bell,iron_bulwark \
        --field wide --windows wide --out out/work/fx14t
    node src/world/effects/dev/still.mjs --tick 13096 --more 13110 --want fireball,thunder_bell,iron_bulwark \
        --field wide --windows ipad,phoneUpright,phoneSideways --out out/work/fx14t
    node src/world/effects/dev/still.mjs --tick 14826 --more 14828,14830,14880,14883,14885 --pulse 14880 \
        --want thunder_bell,longbow --field wide --windows wide --out out/work/fx14f
    python3 assets-src/fx-trail/level_proof.py
The stills are the real rules ridden by the dev page's own rider (seed of the facts; NOT a committed replay),
each run in the wide window's field. The pulse alone is no ride's: see dev.ts, `pulseHere`, and the row's own
words. The approved pictures are read out of git (origin/main, never checked out). One JPEG of quality 92
into assets-src/fx-trail/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-steel'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-greatsword'))
from level_proof import WORDS, git_picture, labelled  # noqa: E402
from swing_proof import BG, ROOT  # noqa: E402

APPROVED = 'references/approved/Dusk Knight - Approved - '
MU56 = APPROVED + 'MU5-6 - Mutation on the horse Fire step 3 - 1448x1086.png'
MU103 = APPROVED + 'MU10-3 - Mutation on the horse second idea for Frost step 3 - 1448x1086.png'
MU53 = APPROVED + 'MU5-3 - Mutation on the horse Steel step 3 - 1448x1086.png'
SIDE_L = 6       # the side of the square cut about the knight, in L of the window (the page's own choice)
TRAIL, BREATH, PULSE = 'fx14t', 'fx14f', 'fx14f'
RIDE_T = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take fireball, thunder_bell, iron_bulwark, in the wide window's field"
RIDE_F = "the dev page's own rider, seed 20261202 (NOT a committed replay), asked to take thunder_bell, longbow, in the wide window's field"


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


def cut(folder, name, tick, px, mode='painted', side_l=SIDE_L):
    im = Image.open(os.path.join(ROOT, 'out', 'work', folder, f'level-{name}-t{tick}-{mode}.png')).convert('RGB')
    side = min(round(side_l * px), im.width, im.height)
    cx, cy = im.width // 2, im.height // 2
    return im.crop((cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)), im.size


def said(counts):
    return '; '.join(f'{k} x{v}' for k, v in sorted(counts.items())) or 'none'


def main():
    rows = []
    # 1. the trail at the four windows
    cuts, words = [], []
    for name in ('wide', 'ipad', 'phoneUpright', 'phoneSideways'):
        f = fact(TRAIL, name, 13096)
        c, size = cut(TRAIL, name, 13096, f['pxPerL'])
        cuts.append(c)
        words.append(f'{WORDS[name]} {size[0]}x{size[1]} at {f["pxPerL"]:.2f} px a L ({c.width} px)')
    rows.append(labelled("THE FIRE LINE'S TRAIL (mutation_fire, stage 1, four stamps behind the rear hoof) in the real level LA1.1 at tick 13096, 100 percent, a square of 6 L about the knight: " + '; '.join(words)
                         + f'. The ride: {RIDE_T}. Its paint and light together are the plan\'s most for a ground effect (weapon_ground_alpha_max).', cuts))
    # 2. painted beside the stand-in, and three times as large
    f = fact(TRAIL, 'wide', 13096)
    a, _ = cut(TRAIL, 'wide', 13096, f['pxPerL'], 'painted', 3.6)
    b, _ = cut(TRAIL, 'wide', 13096, f['pxPerL'], 'standin', 3.6)
    big = lambda im: im.resize((im.width * 3, im.height * 3), Image.NEAREST)
    s = fact(TRAIL, 'wide', 13096, 'standin')
    rows.append(labelled('The same tick at the wide window, 3.6 L about the knight at 300 percent. Left: painted. Right: every painter of the effects taken off the register, so the scene lays its stand-ins '
                         f'(the trail is its pale band). Listed in the right picture with no painter, by the scene\'s own test: {said({k: v for k, v in s["counts"]["unpainted"].items() if k.startswith("shape")})}.', [big(a), big(b)]))
    # 3. the breath
    f = fact(BREATH, 'wide', 14826)
    cuts = [cut(BREATH, 'wide', t, f['pxPerL'])[0] for t in (14826, 14828, 14830)]
    cuts.append(cut(BREATH, 'wide', 14826, f['pxPerL'], 'standin')[0])
    rows.append(labelled("THE FROST LINE'S BREATH (mutation_frost, stage 1: a sector at the knight, laid by the rules at tick 14825 for one tick) at the wide window, 100 percent, 6 L about the knight, at ticks 14826, "
                         f"14828 and 14830: the Frost Horn's gust on the rules' sector. Last: tick 14826 with the scene's stand-in. The ride: {RIDE_F}.", cuts))
    # 4. the pulse
    p = fact(PULSE, 'wide', 14883)
    cuts = [cut(PULSE, 'wide', t, p['pxPerL'])[0] for t in (14883, 14885)]
    rows.append(labelled("THE STEEL LINE'S PULSE (mutation_steel, stage 3: a circle at the knight for one tick) at the wide window, 100 percent, 6 L about the knight, at ticks 14883 and 14885: the Iron Bulwark's wave "
                         f"run out to the rules' circle. NOT OF A RIDE: no ride of the dev page's rider reaches Steel 3 (two rides tried, the mount stood at Steel 2 at ticks 15000 and 21887). The dev page showed the scene, "
                         f"at tick {p['pulse']['tick']} of the same ride, a copy of the rules' list of shapes with the circle in it as src/sim/weapons/mutation.ts l.265 lays it, radius {p['pulse']['radiusL']} L of the data; "
                         "the state of the rules was not written. The scene and the painter are the real ones.", cuts))
    # 5. the approved pictures
    high = 620
    refs = []
    for path in (MU56, MU103, MU53):
        r = git_picture(path)
        refs.append(r.resize((round(r.width * high / r.height), high), Image.LANCZOS))
    rows.append(labelled('Approved MU5-6 (the mount, Fire step 3), MU10-3 (Frost step 3, second idea) and MU5-3 (Steel step 3), each whole, scaled 620/1086: their mount is drawn many times the plan\'s size (LR230).', refs))
    # 6. the stand-ins left, from the stills' own facts
    seen = {}
    left = None
    n = 0
    for folder, name, tick in [(TRAIL, w, t) for w in ('wide', 'ipad', 'phoneUpright', 'phoneSideways') for t in (13096, 13110)] + [(TRAIL, 'wide', 13216)] + [(BREATH, 'wide', t) for t in (14826, 14828, 14830, 14880, 14883, 14885)]:
        c = fact(folder, name, tick)['counts']
        n += 1
        left = c['left'] if left is None else left
        if c['left'] != left:
            raise SystemExit('the stills do not agree on the scene\'s list')
        for k in c['unpainted']:
            seen[k] = seen.get(k, 0) + 1
    width = max(r.width for r in rows)
    rows.append(labelled(f'THE STAND-INS LEFT, MEASURED in the {n} painted stills of this sheet by the dev page (dev.ts, show): of the things each picture listed (the scene\'s model), those for which the register answers '
                         f'no painter (the scene\'s own test, table.ts, layItem), with the number of stills each stands in: {"; ".join(f"{k} in {v}" for k, v in sorted(seen.items()))}. No item of the kind shape among them. '
                         f'The scene\'s own list standIns() at the same ticks, {len(left)} ids (a kind stays on it until its every look has a painter): {", ".join(left)}.', [Image.new('RGB', (width - 80, 4), BG)]))
    sheet = Image.new('RGB', (width, sum(r.height for r in rows)), BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - The mutations trail breath and pulse in the real level beside MU5-6 MU10-3 and MU5-3 - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=92)
    print(path, os.path.getsize(path))


if __name__ == '__main__':
    main()
