#!/usr/bin/env python3
"""The sheet of R72 (the lead's order of Dec 3, 2026, 12:18 PM MT): the swing of a regular Boar Raider's Hook,
one thin crescent at the far edge of the card's cone that follows the swing over the strike's ticks
(game-plan/ENEMIES-behaviours.md l.84), at play size in the wide window on LA1.1's painted floor, tick by tick
at 100 and 400 percent, beside the same ticks without it; and a crowd.

Run from the repository's root, after the stills (each run packs the art first into its own out folder):
    B="node src/world/effects/dev/still.mjs --windows wide"
    $B --halt 1500 --strikes 1500,4500,1.2 --out out/work/r72            (where a Hook reaches a standing knight)
    $B --strikes 300,14400,40 --out out/work/r72/own                     (the page's own ride: how many strike at once)
    $B --halt 7400 --strikes 7400,8400,1.2 --out out/work/r72/s2         (the rider standing in the crowd)
    $B --halt 1500 --hook 2085,2094 --bare --looks 1.6:efe8da:1:over --out out/work/r72/land
    $B --hook 3064,3073 --bare --looks 1:efe8da:1,2.4:efe8da:1,1.6:ffffff:1,1.6:efe8da:0.7 --out out/work/r72/miss2
    $B --hook 1810,1818 --bare --out out/work/r72/miss1
    $B --hook 3068,3070 --out out/work/r72/main2
    $B --halt 7400 --hook <tick>,<tick> --bare --crowd 20,0.75 --out out/work/r72/crowd
    python3 assets-src/fx-greatsword/hook_proof.py <the crowd's tick>

The stills are the real rules ridden by the dev page's own rider, seed of the facts (NOT a committed replay).
The scene lists no `swing` yet: the dev page lays the painter after the body's own painter with the item the
agreed seam will carry (dev.ts, swings). `--bare`: the scene is shown a copy of the state without the hit
shapes of the regulars' Hooks, which main still paints as danger marks and the scene's next rev takes out
(dev.ts, bareHooks). What is not of a ride is said on its row. One JPEG of quality 90 into
assets-src/fx-greatsword/proof/. Nothing is repainted.
"""
import json, os, sys
from PIL import Image, ImageChops, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from swing_proof import BG, INK, PAD, ROOT, font  # noqa: E402

W = 2800                      # the sheet's width, in pixels: the page's own
OUT = os.path.join(ROOT, 'out', 'work', 'r72')
CARD = json.load(open(os.path.join(ROOT, 'src', 'data', 'views.json')))['enemyAttacks']['cards']['Hook, Swarmer']['numbers']
RIDE = "the dev page's own rider on the real rules, seed 20261202 (NOT a committed replay)"


def facts(folder):
    return [r for r in json.load(open(os.path.join(OUT, folder, 'FACTS.json'))).get('stills', []) if isinstance(r, dict)]


def fact(folder, label, mode):
    for r in facts(folder):
        if str(r.get('file', '')).endswith(f'hook-wide-{label}-{mode}.png'):
            return r
    raise SystemExit(f'no fact of {label} ({mode}) in out/work/r72/{folder}')


def still(folder, label, mode):
    return Image.open(os.path.join(OUT, folder, f'hook-wide-{label}-{mode}.png')).convert('RGB')


def about(im, cx, cy, w, h=None):
    """A cut of w by h pixels about a place, pushed back inside the picture."""
    h = h or w
    w, h = min(w, im.width), min(h, im.height)
    x = min(max(round(cx - w / 2), 0), im.width - w)
    y = min(max(round(cy - h / 2), 0), im.height - h)
    return im.crop((x, y, x + w, y + h))


def big(im, k):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


def row(label, images=(), gap=PAD):
    f = font(26)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines, line = [], ''
    for word in label.split(' '):
        if line and probe.textlength(f'{line} {word}', font=f) > W - 2 * PAD:
            lines.append(line)
            line = word
        else:
            line = f'{line} {word}' if line else word
    lines.append(line)
    top = PAD + 34 * len(lines) + 6
    need = sum(i.width for i in images) + gap * (len(images) + 1)
    if need > W:
        raise SystemExit(f'a row of {need} px is wider than the sheet ({W}): {label[:60]}')
    sheet = Image.new('RGB', (W, top + (max(i.height for i in images) + PAD if images else 0)), BG)
    d = ImageDraw.Draw(sheet)
    for n, text in enumerate(lines):
        d.text((PAD, PAD + 34 * n), text, fill=INK, font=f)
    x = gap
    for i in images:
        sheet.paste(i, (x, top))
        x += i.width + gap
    return sheet


def strike_of(folder, ticks):
    """The body of the strike in a folder's stills: its fact at each tick it strikes, and the tick it began."""
    at = {}
    for t in ticks:
        s = fact(folder, f't{t}', 'with')['strikes']['inWindow']
        if s:
            at[t] = s[0]
    if not at:
        raise SystemExit(f'no Hook strikes in the ticks of out/work/r72/{folder}')
    return at


def place(at, t, px, ahead, up):
    """Where a cut is centred at a tick: the body's place of the nearest tick it strikes, `ahead` L along its aim and `up` L up the screen."""
    import math
    b = at[min(at, key=lambda k: abs(k - t))]
    a = math.radians(b['aimDeg'])
    return b['x'] + math.cos(a) * ahead * px, b['y'] + math.sin(a) * ahead * px - up * px


def strip(folder, ticks, mode, at, px, side, k, ahead, up, high=None):
    return [big(about(still(folder, f't{t}', mode), *place(at, t, px, ahead, up), side, high), k) for t in ticks]


def main():
    crowd_tick = int(sys.argv[1])
    rows = []
    own = json.load(open(os.path.join(OUT, 'own', 'strikes-wide.json')))      # the page's own ride
    stood = json.load(open(os.path.join(OUT, 'strikes-wide.json')))          # the rider standing from tick 1500
    halt = json.load(open(os.path.join(OUT, 's2', 'strikes-wide.json')))     # the rider standing from tick 7400, in the crowd
    f0 = fact('land', 't2089', 'with')
    px = f0['pxPerL']
    b0 = f0['strikes']['inWindow'][0]
    rows.append(row("R72, effects_painter, Dec 3 2026. THE SWING OF A REGULAR BOAR RAIDER'S HOOK: one thin crescent at the far edge of the card's cone that follows the swing over the strike's ticks "
                    "(game-plan/ENEMIES-behaviours.md l.84), no danger colour, never wider than the cone nor further than the reach (the card's `cone_deg` and `reach_L`, read by name). NO NEW PICTURE: the crescent is the "
                    "Greatsword's cut (assets-src/fx-greatsword/, generated by gpt_image_2_6_flare) squeezed onto the cone's edge, laid once as paint and never as added light. PICKS (src/world/effects/swing.ts, HOOK): "
                    "the tone, the pale warm steel of the Raider's cleaver; whole alpha; the depth 1.6 times the depth at which the piece's rim lies on the edge from side to side; its three keys split the strike "
                    "evenly as the body's three strike keys do; the sweep runs from the upper side of the screen to the lower, as the painted cleaver comes down. THE SEAM IS NOT BUILT: the scene lists no `swing` "
                    "yet (agreed with the scene's builder: kind `swing`, one item right after a striking regular's body, under the knight). On this sheet the dev page lays the painter after the body's own painter "
                    "with the item the seam will carry. Main still paints the Hook's hit shape as a danger mark, which the scene's next rev takes out: except on the row that says so, the scene is shown a copy of "
                    f"the state without those hit shapes (dev.ts, bareHooks), so the floor is as it will be. The wide window 1920x1080, {px:.0f} px a L, LA1.1. The strike lasts six ticks of the rules (the card's `strike_s`, {CARD['strike_s']:g} s)."))

    # 1. the landing strike: tick by tick at 100 percent
    ticks = list(range(2085, 2095))
    at = strike_of('land', ticks)
    began, last = min(at), max(at)
    side = 248
    rows.append(row(f"A STRIKE THAT REACHES THE KNIGHT, tick by tick at 100 percent (each cut {side} px, {side / px:.1f} L), ticks {ticks[0]} to {ticks[-1]}: two ticks of the wind-up's end, the strike's six "
                    f"(ticks {began} to {last}), two of the recovery. The ride: {RIDE}, with the rider told to stand still from tick 1500 (dev.ts, halt): another ride from that tick on, because the page's own "
                    f"rider rides off during every wind-up (below). MEASURED on the standing ride, ticks {stood['from']} to {stood['to']} (the run ends there): {stood['began']} strikes began, each "
                    f"{min(n['awayL'] for n in stood['near']):.2f} to {max(n['awayL'] for n in stood['near']):.2f} L from the knight. Body {b0['id']}, {b0['awayL']:.2f} L from the knight, aim {b0['aimDeg']:.0f} degrees (to the right). "
                    f"ABOVE: with the swing, in the agreed order (right after its body, under the knight). "
                    "BELOW: the same ticks without it. The white knight, the dark ring at his feet and the orange streak are not mine: the knight's own hit flash, the marks' ring of a hit on the rider and a weapon's shot.",
                    strip('land', ticks, 'with', at, px, side, 1, 0.55, 0.3)))
    rows.append(row("the same ticks WITHOUT the swing:", strip('land', ticks, 'without', at, px, side, 1, 0.55, 0.3)))
    # 2. the landing strike at 400 percent, the six strike ticks: without, under the knight, over the knight
    six = list(range(began, last + 1))
    side = 108
    rows.append(row(f"THE SAME STRIKE at 400 percent, its six ticks ({side} px, {side / px:.2f} L a cut). WITHOUT the swing:", strip('land', six, 'without', at, px, side, 4, 0.7, 0.05)))
    rows.append(row("WITH the swing in the AGREED ORDER, under the knight: the edge of the cone lies at the knight's own feet when the strike reaches him, so the knight's picture hides nearly all of it "
                    f"(MEASURED on these stills against the ones without: {DIFF['under']} pixels of the window differ, tick by tick).", strip('land', six, 'with', at, px, side, 4, 0.7, 0.05)))
    rows.append(row("WITH the swing in ANOTHER ORDER, laid right after the knight (for this sheet alone; dev.ts, swings, `over`): it shows on his legs "
                    f"({DIFF['over']} pixels differ), small among the hit's own flash, ring and streak, and the marks' ring is laid over it.", strip('land', six, 'try-1', at, px, side, 4, 0.7, 0.05)))

    # 3. the strike that falls on air: 100 percent, then 400
    ticks = list(range(3064, 3074))
    at2 = strike_of('miss2', ticks)
    began2, last2 = min(at2), max(at2)
    b2 = at2[began2]
    side = 248
    rows.append(row(f"A STRIKE THAT FALLS ON AIR, tick by tick at 100 percent ({side} px a cut), ticks {ticks[0]} to {ticks[-1]}, the strike ticks {began2} to {last2}. The ride: {RIDE}, the page's rider riding as he "
                    f"always does. MEASURED over this whole ride, ticks {own['from']} to {own['to']} (the run ends there): {own['began']} regular Hooks began their strike, every one with the knight "
                    f"{min(n['awayL'] for n in own['near']):.2f} to {max(n['awayL'] for n in own['near']):.2f} L away (he rides on during the wind-up), so in this ride the swing is "
                    f"only ever seen whole, on the floor. Body {b2['id']}, aim {b2['aimDeg']:.0f} degrees (down the screen, a little to the left), the knight {b2['awayL']:.2f} L off. ABOVE with, BELOW without.",
                    strip('miss2', ticks, 'with', at2, px, side, 1, 0.35, 0.1)))
    rows.append(row("the same ticks WITHOUT the swing:", strip('miss2', ticks, 'without', at2, px, side, 1, 0.35, 0.1)))
    six2 = list(range(began2, last2 + 1))
    side = 108
    rows.append(row(f"THE SAME STRIKE at 400 percent, its six ticks ({side} px a cut). WITHOUT:", strip('miss2', six2, 'without', at2, px, side, 4, 0.5, 0.0)))
    far, wide = extent('miss2', six2, at2, px)
    rows.append(row("WITH: the first part of the crescent with the body's first strike key (two ticks), further with the second, the whole arc with the last, thinning on the last tick. MEASURED on these six stills "
                    f"against the ones without: the furthest changed pixel lies {far:.2f} L from the body's place and the widest {wide:.1f} degrees from its aim (the card, read by name from src/data/views.json: {CARD['reach_L']:g} L, {CARD['cone_deg'] / 2:g} degrees a side); the test "
                    "tests/world/effects/swing.test.ts holds every painted pixel of the three keys inside the cone and the reach at sixteen aims.",
                    strip('miss2', six2, 'with', at2, px, side, 4, 0.5, 0.0)))
    ticks1 = list(range(1810, 1819))
    at1 = strike_of('miss1', ticks1)
    b1 = at1[min(at1)]
    six1 = list(range(min(at1), max(at1) + 1))
    rows.append(row(f"ANOTHER AIM, the same ride, ticks {six1[0]} to {six1[-1]}, 400 percent: body {b1['id']}, aim {b1['aimDeg']:.0f} degrees (up the screen and to the right; the knight {b1['awayL']:.2f} L off). "
                    "The crescent lies over the Raider's head: the reach is counted from the body's place on the floor, and the body's picture stands up from that place.",
                    strip('miss1', six1, 'with', at1, px, side, 4, 0.5, 0.25)))

    # 4. the tries of the picks, and main as it is today
    t = began2 + 4
    side = 108
    tries = [('with', 'THE PICK: depth 1.6, pale warm steel, whole alpha'), ('try-1', 'depth 1: the rim on the edge from side to side, the thinnest'), ('try-2', 'depth 2.4: rounder, the tips fall back toward the body'),
             ('try-3', 'depth 1.6 in plain white'), ('try-4', 'depth 1.6 at 0.7 of its alpha')]
    cuts = [big(about(still('miss2', f't{t}', m), *place(at2, t, px, 0.5, 0.0), side), 4) for m, _ in tries]
    m2 = strike_of('main2', [3068, 3069, 3070])
    cuts.append(big(about(still('main2', 't3070', 'with'), *place(m2, 3070, px, 0.5, 0.0), side), 4))
    rows.append(row(f"THE TRIES OF THE PICKS at tick {t} (the whole crescent), 400 percent, in this order: " + '; '.join(w for _, w in tries) + ". LAST: MAIN AS IT IS TODAY at tick 3070 with the pick: the pink fill and its "
                    "dark and pale edge are the Hook's hit shape painted as a danger mark, which is being taken out (the reason of this order).", cuts, gap=16))

    # 5. the crowd by the rules
    fc = fact('crowd', f't{crowd_tick}', 'with')
    sc = fc['strikes']
    im = still('crowd', f't{crowd_tick}', 'with')
    bc = sc['inWindow'][0] if sc['inWindow'] else None
    cx, cy = (bc['x'], bc['y'] - 0.2 * px) if bc else (im.width / 2, im.height / 2)
    pair = Image.new('RGB', (800, 1080), BG)
    pair.paste(big(about(im, cx, cy, 200, 132), 4), (0, 0))
    pair.paste(big(about(still('crowd', f't{crowd_tick}', 'without'), cx, cy, 200, 132), 4), (0, 552))
    rows.append(row(f"A CROWD AS THE RULES LAY IT. The ride: {RIDE}, the rider told to stand still from tick 7400 so that the crowd closes on him; tick {crowd_tick}, {fc['bodiesInView']} bodies in the window. "
                    f"{sc['hooks']} regular Hook in its strike, {sc['telling']} in its wind-up. THE PLAN CAPS THEM (game-plan/ENEMIES-behaviours.md l.80: \"At most two Swarmer Hooks in progress; at most three from "
                    f"LA6 onward\"). MEASURED: in the page's own ride of {own['to'] - own['from']} ticks the most in strike at one tick was {own['most']} and the most in wind-up or strike {own['mostBusy']}; with the "
                    f"rider standing in the crowd, ticks {halt['from']} to {halt['to']}, {halt['began']} strikes began, the most in strike at one tick {halt['most']}, in wind-up or strike {halt['mostBusy']}. "
                    "LEFT: the whole wide window at 100 percent with the swing. RIGHT: the striker at 400 percent, with (above) and without (below).", [im, pair]))

    # 6. twenty at once, which the rules never lay: beside a riding knight, then closed on a standing one
    f20 = fact('crowd2', 'crowd20', 'with')
    im = still('crowd2', 'crowd20', 'with')
    w0 = still('crowd2', 'crowd20', 'without')
    box = ImageChops.difference(im, w0).getbbox()
    mx, my = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    pair = Image.new('RGB', (800, 1080), BG)
    pair.paste(big(about(im, mx, my, 400, 264), 2), (0, 0))
    pair.paste(big(about(w0, mx, my, 400, 264), 2), (0, 552))
    rows.append(row(f"TWENTY STRIKING AT ONCE: NOT OF A RIDE, AND NOT A THING THE RULES CAN LAY (the cap above). The page's own ride at tick {f20['tick']}, the rider riding, {f20['bodiesInView']} bodies in the window; "
                    f"the dev page showed the scene a copy of that state in which the {f20['crowd']['shown']} regular Boar Raiders of the window nearest the knight are each in the strike of a Hook aimed at him, "
                    f"{f20['crowd']['share']} of the strike spent, the whole crescent (dev.ts, strikeHere). The worst case Brandon's words fear, where the swings fall on open floor. LEFT: the whole wide window at 100 "
                    f"percent with the swings. RIGHT: the place where the two stills differ ({box[2] - box[0]} by {box[3] - box[1]} px of the window) at 200 percent, with (above) and without (below).", [im, pair]))
    g20 = fact('crowd', 'crowd20', 'with')
    cuts = []
    base = still('crowd', 'crowd20', 'without')
    box = ImageChops.difference(still('crowd', 'crowd20', 'try-1'), base).getbbox()
    mx, my = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
    for m in ('without', 'with', 'try-1'):
        cuts.append(big(about(still('crowd', 'crowd20', m), mx, my, 440, 300), 2))
    rows.append(row(f"THE SAME TWENTY CLOSED ON A STANDING KNIGHT (NOT OF A RIDE either: the state of tick {g20['tick']} of the standing ride above, {g20['bodiesInView']} bodies in the window, the nearest "
                    f"{g20['crowd']['shown']} shown striking). 200 percent, in this order: WITHOUT; WITH, in the agreed order (each swing right after its own body, under the bodies laid later and under the knight); "
                    "WITH, each swing laid after the knight (another order, for this sheet alone). The bright burst and the orange streak are a weapon's, not mine.", cuts))

    sheet = Image.new('RGB', (W, sum(x.height for x in rows)), BG)
    y = 0
    for x in rows:
        sheet.paste(x, (0, y))
        y += x.height
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    path = os.path.join(HERE, 'proof', f'Dusk Knight - R72 the swing of a regular Hook tick by tick with and without and a crowd - {sheet.width}x{sheet.height}.jpg')
    sheet.save(path, quality=90)
    print(path, os.path.getsize(path))


def extent(folder, ticks, at, px, least=8):
    """MEASURED on the stills: of the pixels that differ from the still without by more than `least` of 255, the
    furthest from the body in L and the widest from its aim in degrees. The body's place is the one the picture
    shows: a still is drawn at alpha 0, every body at its place of the tick before (src/scenes/level/model.ts
    l.793 to l.796), so the place of the facts (the tick's own) is moved back by one tick's step in the window."""
    import math
    far = wide = 0.0
    for t in ticks:
        b = at[t]
        step = (at[t]['x'] - at[t - 1]['x'], at[t]['y'] - at[t - 1]['y']) if t - 1 in at else (at[t + 1]['x'] - at[t]['x'], at[t + 1]['y'] - at[t]['y'])
        ox, oy = b['x'] - step[0], b['y'] - step[1]
        d = ImageChops.difference(still(folder, f't{t}', 'with'), still(folder, f't{t}', 'without')).convert('L')
        box = d.getbbox()
        if not box:
            continue
        p = d.load()
        for y in range(box[1], box[3]):
            for x in range(box[0], box[2]):
                if p[x, y] > least:
                    dx, dy = x + 0.5 - ox, y + 0.5 - oy
                    far = max(far, math.hypot(dx, dy) / px)
                    wide = max(wide, abs((math.degrees(math.atan2(dy, dx)) - b['aimDeg'] + 180) % 360 - 180))
    return far, wide


def differ(folder, ticks, mode):
    """MEASURED: how many pixels of the window differ between a mode's still and the one without, at each tick."""
    out = []
    for t in ticks:
        r, g, b = ImageChops.difference(still(folder, f't{t}', mode), still(folder, f't{t}', 'without')).split()
        out.append(ImageChops.lighter(ImageChops.lighter(r, g), b).point(lambda v: 255 if v else 0).histogram()[255])
    return ', '.join(str(n) for n in out)


if __name__ == '__main__':
    DIFF = {'under': differ('land', range(2087, 2093), 'with'), 'over': differ('land', range(2087, 2093), 'try-1')}
    main()
