#!/usr/bin/env python3
"""THE CHEST'S SHOW: ITS LIGHT, A SHEET WITHOUT A TAKE, NOTHING CUT (KIT 49; the lead's order of Dec 5, 2026,
8:37 PM MT: "ONE SHEET, nothing cut: the burst light and any other light the five moments ask, laid on the built
treasure screen beside the approved picture of the chest, wide and upright phone at 100 percent, with what the calm
forms (reduce motion, flashing off) show instead").

WHAT THE FIVE MOMENTS ASK (read, not typed): the plan, game-plan/GAME-PLAN-systems.md l.293 to l.300 ("Light bursts
and items spin past"; "Each item locks in with a flash"; "one item, a single light column (UI13-2); three items,
three beams (UI13-3)"; "With reduce motion or flashing Off, the strobe and the wheel of rays are left out");
game-plan/GAME-PLAN-settings.md l.36 (`flashing` off "removes all flashes and uses steady outlines") and its row
`Chest reveal` under Reduce Motion ("a calm open-chest frame and a 0.20 s opacity fade straight into the chest
summary"); research/round7/compose/look/chest/RULES.md l.285 ("The light: the burst, the glow, the ring, the dust,
the rays, the flying coins, the swirl round the peak's cards": `chest_burst` a placeholder at the painted size,
"every other moment (none drawn)"). The approved pictures: references/approved/ UI13-1_m2, _m3, _m4, UI13-2, UI13-3.

THE LIGHT IS MADE BY THIS SCRIPT, NOT BY A TAKE: nothing generated, no model. Each light is a field of brightness
summed from plain forms (a bloom at the chest's mouth, a pillar, a fan of rays, motes, a ring on the ground, a halo
or a star behind a tile or a card, a beam from the mouth to a card), placed by the layout's own boxes (the chest,
the placeholder, the tiles, the cards, the head's plate) and by the kit's own picture of the open chest (the row
of its rim, read from the piece). Where a form is one of many (rays, motes) its place comes from numpy's
RandomState of the build's seed (config/showcase.json would give the same to a run; here it is said by the one who
runs it), never from a clock. A light is a picture with its own clear ground: its colour is a ramp of gold by its
brightness and its alpha IS its brightness, so the game's painter lays it as it lays any piece of the kit.

WHAT IS THE GAME'S AND WHAT IS THE SHEET'S. Every still is PAINTED BY THE GAME'S OWN COMPOSER AND PAINTER
(src/ui/compose.ts, src/ui/paint.ts) through the stills tool's trial (tests/world/kit/stills.mjs `--lay`: a moment
drawn with the elements a file gives; `--trial`: a part bound in no row of the game). The light lies on neither the head, Skip nor the gold: the sheet step stops if one px
inside their boxes differs from today. The five moments are NOT IN
src/ui/layouts/ of this tree: their elements are the composing's own files, read from the named commit
of main (research/round7/compose/layouts/chest/, which src/ui/carry-layouts.mjs copies as they are), laid in the place of
a moment the tree holds. `today` is such a file as it is; `light` is the same file with the placeholder left out,
a ring laid under the chest and a light laid where the placeholder stood (after the chest, before the items; after
the chest where the file holds no placeholder), each an element of the chest's own block with no `bleed`, as the
chest's picture is (research/round7/compose/look/chest/RULES.md l.132, point 43: "A light and its mark"); `off` is the same with the calm forms. So what is seen is the tool's
trial, NOT a moment of the game, and the field under the dim layer is not the run's (capture draws no run).

Three steps, from the repo's root:

  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_chest_light.py make <seed> <the commit of main> wide=computer phoneUpright=upright_phone
  for n in 1 2; do node tests/world/kit/stills.mjs --trial out/work/chest-light/trial.json --lay out/work/chest-light/lay_$n.json \
      --windows wide,phoneUpright --out out/work/chest-light/run$n chest; done
  PYTHONDONTWRITEBYTECODE=1 python3 assets-src/ui-kit/proof_chest_light.py sheet <approved dir> <main's short sha> wide=computer phoneUpright=upright_phone

IT PROVES ITS PAIRS APART before it writes: of every moment in every window, `today`, `light` and `off` differ two
by two (the count of the px that differ is printed); a still drawn in both runs is equal in both; and what differs
between two stills of a moment lies inside the cut the sheet shows. An equal pair, or a difference outside the cut,
stops it with no sheet written. A panel is a window cut short, at 100 per cent: the same cut for every panel of a
window.

Nothing of the game is typed: the windows are the config's, the boxes the layouts'. The forms' own shares (how wide
a bloom is to the chest, how many rays) are the look's, written once below, and are what a ruling would change.
Not a test. Needs Pillow and numpy. Writes one WebP into assets-src/ui-kit/proof/, named with its size.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
WORK = ROOT / 'out/work/chest-light'
LAYOUTS = 'research/round7/compose/layouts/chest'   # read from one named commit of main: the make says which, the sheet reads the same
CHEST_PIECE = ROOT / 'public/assets/ui/kit/chest.front.open.png'
CONFIG = ROOT / 'config/showcase.json'
SCREEN = 'chest'
MOMENTS = ['chest_open', 'chest_burst', 'chest_lock_in', 'chest_peak_one', 'chest_peak_three']
VARIANTS = ['today', 'light', 'off']
# The moments this tree holds, each a place a trial's still is drawn in (the moment's own elements are answered
# with the trial's): two runs of eight. `chest_burst today` is drawn in both runs, the proof that a run is a run.
SLOTS = ['chest_lands', 'chest_overflow', 'chest_peak_five', 'chest_summary_no_redraw', 'chest_summary_one',
         'chest_summary_redraw_0', 'chest_summary_redraw_1', 'chest_war_chest']
RUNS = {
    1: [('chest_open', 'today'), ('chest_burst', 'today'), ('chest_lock_in', 'today'), ('chest_peak_one', 'today'),
        ('chest_peak_three', 'today'), ('chest_open', 'light'), ('chest_burst', 'light'), ('chest_lock_in', 'light')],
    2: [('chest_peak_one', 'light'), ('chest_peak_three', 'light'), ('chest_open', 'off'), ('chest_burst', 'off'),
        ('chest_lock_in', 'off'), ('chest_peak_one', 'off'), ('chest_peak_three', 'off'), ('chest_burst', 'today')],
}
# The approved picture a moment is held against (the wide window's own; the phone has none).
APPROVED = {'chest_open': 'UI13-1_m2', 'chest_burst': 'UI13-1_m3', 'chest_lock_in': 'UI13-1_m4',
            'chest_peak_one': 'UI13-2', 'chest_peak_three': 'UI13-3'}
SAY = {'chest_open': 'OPEN (moment 2 of 5)', 'chest_burst': 'THE BURST (moment 3 of 5)',
       'chest_lock_in': 'LOCK IN (moment 4 of 5)', 'chest_peak_one': 'PEAK, ONE ITEM', 'chest_peak_three': 'PEAK, THREE ITEMS'}

# ---- the look's own shares (of the chest's drawn width W and height H, of a tile or card, of the rise) ----
RIM_SHARE = 0.97      # the chest's rim is the first row of its piece as wide as this share of its widest row
GOLD = [(0.00, (255, 132, 20)), (0.30, (255, 170, 44)), (0.62, (255, 208, 96)), (0.86, (255, 236, 170)), (1.00, (255, 251, 232))]
CALM_TOP = 0.58       # a calm form's brightness never passes this: no white in it
HEAD_AIR = (4, 120)   # the light is nothing this many units under the head's plate, and whole this many under it
FAN_DEG = 62          # the fan of rays opens this far to each side of straight up
BURST_DEG = 74        # and the burst's fan this far
KEEP = ('Skip', 'chest gold')   # the light lies on neither: it is nothing KEEP_AIR[0] units from their boxes, whole KEEP_AIR[1] from them
KEEP_AIR = (2, 14)
SIDE_REACH = 0.36     # the burst's rays reach at least this share of the window's width


def sha256(path):
    return hashlib.sha256(Path(path).read_bytes()).hexdigest()


def layout_of(main, moment, family):
    """The composing's own file of a moment, read from a commit of main (this clone is sparse: research/ is not checked out)."""
    text = subprocess.run(['git', 'show', f'{main}:{LAYOUTS}/{moment}_{family}.json'], cwd=ROOT, capture_output=True, check=True).stdout
    return json.loads(text)


def top(elements, test):
    return [i for i, el in enumerate(elements) if test(el.get('name', ''), el)]


def geometry(lay, window):
    """What the forms are placed by, in px of the window: the scale, the chest, its mouth, the head, tiles, cards."""
    els = lay['elements']
    design = els[0]['box']
    s = window['width'] / design[2]
    if abs(design[3] * s - window['height']) > 1:
        raise SystemExit(f"{lay['screen']}: the design box {design} is not the window's shape {window}")
    px = lambda box: [v * s for v in box]
    chest_at = top(els, lambda n, el: n.startswith('chest, open'))
    if len(chest_at) != 1:
        raise SystemExit(f"{lay['screen']}: {len(chest_at)} open chests")
    cx, cy, cw, ch = px(els[chest_at[0]]['box'])
    piece = np.asarray(Image.open(CHEST_PIECE).convert('RGBA'))[..., 3] > 40
    ph, pw = piece.shape
    wide = piece.sum(axis=1)
    rim_row = int(np.argmax(wide >= RIM_SHARE * wide.max()))
    scale = min(cw / pw, ch / ph)                       # the piece is laid whole in its box (`fit: contain`)
    dw, dh = pw * scale, ph * scale
    left, upper = cx + (cw - dw) / 2, cy + (ch - dh) / 2
    head = [el for el in els if el.get('name') == 'title banner plate']
    return {
        's': s, 'chest_at': chest_at[0],
        'W': dw, 'H': dh, 'mx': left + dw / 2, 'my': upper + rim_row * scale, 'foot': upper + dh,
        'head_foot': (head[0]['box'][1] + head[0]['box'][3]) * s if head else 0,
        'place': [px(els[i]['box']) for i in top(els, lambda n, el: n.startswith('PLACEHOLDER ART light burst'))],
        'tiles': [px(els[i]['box']) for i in top(els, lambda n, el: n.startswith('tile '))],
        'cards': [px(els[i]['box']) for i in top(els, lambda n, el: n.endswith(' card') and el.get('part') == 'card.frame.dark')],
        'keep': [px(els[i]['box']) for i in top(els, lambda n, el: n in KEEP)],
    }


# ---- the forms: each answers a field of brightness over the whole window ----
def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def bloom(X, Y, cx, cy, rx, ry, amp):
    return amp * np.exp(-(((X - cx) / rx) ** 2 + ((Y - cy) / ry) ** 2))


def rays(X, Y, cx, cy, spec):
    """Rays from a point: each (angle from straight up in radians, half-width in radians, length px, brightness)."""
    theta = np.arctan2(X - cx, cy - Y)
    r = np.hypot(X - cx, cy - Y)
    out = np.zeros_like(X)
    for angle, half, length, amp in spec:
        d = np.angle(np.exp(1j * (theta - angle)))
        q = r / length
        out += amp * np.exp(-(d / half) ** 2) * np.clip(1 - q, 0, 1) ** 1.6 * smooth(0, 0.07, q)
    return out


def fan_of(rng, count, reach, span_deg, amp=(0.22, 0.62), half_deg=(0.7, 2.6), length=(0.62, 1.22)):
    span = np.radians(span_deg)
    spec = []
    for i in range(count):
        angle = -span + (2 * span) * (i + 0.5) / count + rng.uniform(-0.45, 0.45) * (2 * span / count)
        near = 1 - 0.30 * abs(angle) / span              # the rays near straight up are the longer and the brighter
        spec.append((angle, np.radians(rng.uniform(*half_deg)), reach * rng.uniform(*length) * near, rng.uniform(*amp) * near))
    return spec


def star_of(rng, count, reach, amp=(0.25, 0.6), half_deg=(1.2, 3.4)):
    spec = []
    for i in range(count):
        angle = 2 * np.pi * (i + rng.uniform(-0.3, 0.3)) / count
        spec.append((angle, np.radians(rng.uniform(*half_deg)), reach * rng.uniform(0.55, 1.0), rng.uniform(*amp)))
    return spec


def beam(X, Y, x0, y0, x1, y1, w0, w1, amp, past=0.25):
    """A beam from one point to another, w0 wide (half) at its start and w1 at its end, fading `past` its end."""
    dx, dy = x1 - x0, y1 - y0
    length = np.hypot(dx, dy)
    t = ((X - x0) * dx + (Y - y0) * dy) / length ** 2
    d = ((X - x0) * dy - (Y - y0) * dx) / length
    w = w0 + (w1 - w0) * np.clip(t, 0, 1 + past)
    return amp * np.exp(-(d / w) ** 2) * smooth(-0.03, 0.05, t) * (1 - smooth(1.0, 1 + past, t)) * (0.55 + 0.45 * (1 - np.clip(t, 0, 1)))


def motes(shape, rng, count, cx, cy, reach, span_deg, s):
    out = np.zeros(shape, dtype=np.float32)
    h, w = shape
    for i in range(count):
        angle = np.radians(rng.uniform(-span_deg, span_deg)) * rng.uniform(0.2, 1.0)
        r = reach * rng.uniform(0.16, 1.08) ** 0.8
        x, y = cx + r * np.sin(angle), cy - r * np.cos(angle)
        sigma = s * rng.uniform(0.9, 2.3)
        amp = rng.uniform(0.55, 1.0) * (1 - 0.5 * r / (reach * 1.08))
        arm = s * rng.uniform(6, 15) if i % 6 == 0 else 0  # one in six is a four-point glint
        pad = int(max(4 * sigma, arm * 1.5) + 2)
        x0, x1, y0, y1 = max(0, int(x) - pad), min(w, int(x) + pad + 1), max(0, int(y) - pad), min(h, int(y) + pad + 1)
        if x0 >= x1 or y0 >= y1:
            continue
        gy, gx = np.mgrid[y0:y1, x0:x1].astype(np.float32)
        spot = amp * np.exp(-((gx - x) ** 2 + (gy - y) ** 2) / sigma ** 2)
        if arm:
            thin = sigma * 0.45
            spot += 0.8 * amp * (np.exp(-((gy - y) / thin) ** 2 - ((gx - x) / arm) ** 2) + np.exp(-((gx - x) / thin) ** 2 - ((gy - y) / arm) ** 2))
        out[y0:y1, x0:x1] += spot
    return out


def ring(X, Y, g, amp):
    """The ring of light on the ground at the chest's foot, laid UNDER the chest."""
    a, b = 0.80 * g['W'], 0.80 * g['W'] * 0.21
    cy = g['foot'] - 0.05 * g['H']
    under = [box[1] for box in g['keep'] if box[0] < g['mx'] + 1.2 * a and box[0] + box[2] > g['mx'] - 1.2 * a]
    if under:                                             # where Skip or the gold stands under the chest the ring is as flat as its room
        b = min(b, (min(under) - KEEP_AIR[1] * g['s'] - cy) / 1.2)
    rho = np.hypot((X - g['mx']) / a, (Y - cy) / b)
    return amp * (0.80 * np.exp(-((rho - 1) / 0.085) ** 2) + 0.34 * np.exp(-(rho / 0.82) ** 2))


def mouth(X, Y, g, amp):
    """The bloom at the chest's mouth: a hot heart on the rim and a wide warm breath round it."""
    W, H, mx, my = g['W'], g['H'], g['mx'], g['my']
    return amp * (1.15 * bloom(X, Y, mx, my - 0.03 * H, 0.34 * W, 0.13 * H, 1) + 0.50 * bloom(X, Y, mx, my - 0.22 * H, 0.70 * W, 0.56 * H, 1))


def pillar(X, Y, g, rise, half, amp):
    """The column over the mouth: `half` wide at the mouth, as high as `rise`, hottest along its middle."""
    v = g['my'] - Y
    along = smooth(-0.02 * rise, 0.04 * rise, v) * (1 - smooth(0.45 * rise, rise, v))
    u = X - g['mx']
    return amp * along * (0.85 * np.exp(-(u / half) ** 2 * 1.3) + 0.55 * np.exp(-(u / (0.3 * half)) ** 2) * (1 - smooth(0.15 * rise, 0.8 * rise, v)))


def halo(X, Y, box, amp, reach=0.74):
    x, y, w, h = box
    return bloom(X, Y, x + w / 2, y + h / 2, reach * w, reach * h, amp)


def fields(moment, variant, g, window, seed):
    """The two fields of a moment's light, under the chest (the ring) and over it (all the rest), and where it is cleared."""
    h, w = window['height'], window['width']
    Y, X = np.mgrid[0:h, 0:w].astype(np.float32)
    X += 0.5
    Y += 0.5
    rng = np.random.RandomState(seed + MOMENTS.index(moment))
    calm = variant == 'off'
    W, H, mx, my, s = g['W'], g['H'], g['mx'], g['my'], g['s']
    rise = my - (g['head_foot'] + HEAD_AIR[0] * s)        # from the mouth to the head's plate
    under = ring(X, Y, g, 0.55 if calm else 1.0)
    over = mouth(X, Y, g, 0.62 if calm else 1.0)
    if moment == 'chest_open':
        over += pillar(X, Y, g, 0.50 * rise, 0.30 * W, 0.40 if calm else 0.75)
        if not calm:
            over += rays(X, Y, mx, my, fan_of(rng, 13, 0.62 * rise, FAN_DEG + 8, amp=(0.2, 0.5)))
            over += motes((h, w), rng, 26, mx, my, 0.55 * rise, FAN_DEG, s)
    elif moment == 'chest_burst':
        place = g['place'][0]
        over += pillar(X, Y, g, rise, 0.5 * place[2], 0.55 if calm else 1.0)
        if not calm:
            reach = max(rise, SIDE_REACH * w)
            over += rays(X, Y, mx, my, fan_of(rng, 37, reach, BURST_DEG, amp=(0.34, 0.85), length=(0.85, 1.5)))
            over += 0.45 * bloom(X, Y, mx, my - 0.45 * rise, 0.55 * reach, 0.62 * rise, 1)
            over += motes((h, w), rng, 96, mx, my, 1.05 * reach, BURST_DEG - 6, s)
    elif moment == 'chest_lock_in':
        over += pillar(X, Y, g, 0.42 * rise, 0.30 * W, 0.30 if calm else 0.45)
        if not calm:
            for box in g['tiles'][:-1]:
                over += halo(X, Y, box, 0.85, reach=0.80)
            last = g['tiles'][-1]                         # the item that locks in at this instant: its flash
            cx, cy = last[0] + last[2] / 2, last[1] + last[3] / 2
            over += halo(X, Y, last, 1.45, reach=0.90) + rays(X, Y, cx, cy, star_of(rng, 22, 1.25 * last[2], amp=(0.3, 0.7)))
            over += motes((h, w), rng, 18, mx, my, 0.5 * rise, FAN_DEG, s)
    elif moment == 'chest_peak_one':
        card = g['cards'][0]
        cx, cy = card[0] + card[2] / 2, card[1] + card[3] / 2
        over += beam(X, Y, mx, my, cx, cy, 0.30 * W, 0.40 * card[2], 0.50 if calm else 0.95)
        if not calm:
            over += halo(X, Y, card, 0.80, reach=0.80) + rays(X, Y, cx, cy, star_of(rng, 34, 1.5 * max(card[2], card[3]), amp=(0.3, 0.7)))
            over += motes((h, w), rng, 40, mx, my, 0.9 * rise, FAN_DEG - 14, s)
    elif moment == 'chest_peak_three':
        for card in g['cards']:
            cx, cy = card[0] + card[2] / 2, card[1] + card[3] / 2
            over += beam(X, Y, mx, my, cx, cy, 0.12 * W, 0.30 * card[2], 0.42 if calm else 0.85)
            if not calm:
                over += halo(X, Y, card, 0.55, reach=0.70) + rays(X, Y, cx, cy, star_of(rng, 18, 1.1 * max(card[2], card[3]), amp=(0.25, 0.55)))
        if not calm:
            over += motes((h, w), rng, 46, mx, my, 0.95 * rise, FAN_DEG, s)
    # nothing of the light on the head's plate: it is nothing at the plate's foot and whole a little under it
    clear = smooth(g['head_foot'] + HEAD_AIR[0] * s, g['head_foot'] + HEAD_AIR[1] * s, Y)
    for x, y, bw, bh in g['keep']:                        # and nothing on Skip nor on the gold
        far = np.hypot(np.maximum(np.maximum(x - X, X - (x + bw)), 0), np.maximum(np.maximum(y - Y, Y - (y + bh)), 0))
        clear = clear * smooth(KEEP_AIR[0] * s, KEEP_AIR[1] * s, far)
    # the light over the chest comes out of its mouth: it is whole to a third of the chest's height under the rim and
    # nothing a little under its foot, so no haze lies on the ground where Skip and the gold stand
    over_clear = clear * (1 - smooth(my + 0.30 * H, g['foot'] + 0.10 * H, Y))
    return under, over, clear, over_clear                 # the clearing is of the brightness, so a strong light fades as softly as a weak one


def picture(field, clear, calm, rng):
    """A field as a picture: gold by its brightness, its alpha its brightness; cut to what it holds, on whole units."""
    bright = (1 - np.exp(-np.clip(field, 0, None))) * clear
    if calm:
        bright = np.minimum(bright, CALM_TOP) * (1 - 0.25 * smooth(CALM_TOP * 0.8, CALM_TOP, bright))
    at = np.array([p for p, _ in GOLD])
    rgb = np.stack([np.interp(bright, at, [c[k] for _, c in GOLD]) for k in range(3)], axis=-1)
    alpha = bright * 255 + rng.uniform(-0.5, 0.5, bright.shape)   # one part in 255 of noise: no bands in a slow fade
    alpha = np.where(bright * 255 < 0.75, 0, alpha)
    return np.dstack([rgb, np.clip(alpha, 0, 255)]).round().astype(np.uint8)


def cut_to_units(rgba, s):
    """The picture cut to the box of what it holds, widened to whole units of the layout; the box in px."""
    held = np.argwhere(rgba[..., 3] > 0)
    if held.size == 0:
        raise SystemExit('a light that holds nothing')
    step = int(round(s))
    y0, x0 = (held.min(axis=0) // step) * step
    y1, x1 = -((-(held.max(axis=0) + 1)) // step) * step
    y1, x1 = min(y1, rgba.shape[0]), min(x1, rgba.shape[1])
    return rgba[y0:y1, x0:x1], [int(x0), int(y0), int(x1 - x0), int(y1 - y0)]


def windows_of(pairs):
    judged = json.loads(CONFIG.read_text())['windows']
    out = {}
    for pair in pairs:
        name, family = pair.split('=')
        out[name] = {'family': family, 'width': judged[name]['width'], 'height': judged[name]['height']}
    return out


def make(seed, main_rev, windows):
    (WORK / 'lights').mkdir(parents=True, exist_ok=True)
    main = subprocess.run(['git', 'rev-parse', main_rev], cwd=ROOT, capture_output=True, check=True, text=True).stdout.strip()
    parts, laid, record = {}, {}, {'main': main, 'seed': seed, 'lights': {}}
    for name, window in windows.items():
        family = window['family']
        for moment in MOMENTS:
            lay = layout_of(main, moment, family)
            g = geometry(lay, window)
            els = lay['elements']
            holder = top(els, lambda n, el: n.startswith('PLACEHOLDER ART light burst'))
            for variant in VARIANTS:
                if variant == 'today':
                    laid[(moment, variant, family)] = els
                    continue
                under, over, clear, over_clear = fields(moment, variant, g, window, seed)
                rng = np.random.RandomState(seed + 97 * MOMENTS.index(moment) + (1 if variant == 'off' else 0))
                new = {}
                for layer, field, cleared in (('under', under, clear), ('over', over, over_clear)):
                    rgba, box = cut_to_units(picture(field, cleared, variant == 'off', rng), g['s'])
                    part = f'trial.chest.light.{moment}.{variant}.{layer}.{family}'
                    file = WORK / 'lights' / f'{part}.png'
                    Image.fromarray(rgba, 'RGBA').save(file)
                    parts[part] = {'file': f'kit/{part}.png', 'size': [box[2], box[3]], 'frame': {'x': 0, 'y': 0, 'w': box[2], 'h': box[3]},
                                   'kind': 'piece', 'status': 'not approved', 'from': str(file.relative_to(ROOT))}
                    new[layer] = {'name': f'the light of the trial, {layer} the chest', 'box': [v / g['s'] for v in box], 'part': part}
                    record['lights'][part] = {'box_px': box, 'sha256': sha256(file), 'bytes': file.stat().st_size}
                out = []
                for i, el in enumerate(els):
                    if i in holder:
                        continue
                    if i == g['chest_at']:
                        out += [new['under'], el] + ([] if holder else [new['over']])
                    else:
                        out.append(el)
                    if holder and i == holder[0] - 1 and i != g['chest_at']:
                        out.append(new['over'])
                if holder and holder[0] - 1 == g['chest_at']:
                    out.insert(out.index(els[g['chest_at']]) + 1, new['over'])
                if sum(1 for el in out if el is new['over']) != 1 or sum(1 for el in out if el is new['under']) != 1:
                    raise SystemExit(f'{moment} {variant} {family}: the light is not laid once under and once over')
                laid[(moment, variant, family)] = out
    (WORK / 'trial.json').write_text(json.dumps({'parts': parts}, indent=1) + '\n')
    for run, stills in RUNS.items():
        lay_file = {}
        for slot, (moment, variant) in zip(SLOTS, stills):
            for window in windows.values():
                lay_file[f"{slot}_{window['family']}"] = laid[(moment, variant, window['family'])]
        (WORK / f'lay_{run}.json').write_text(json.dumps(lay_file) + '\n')
    (WORK / 'record.json').write_text(json.dumps(record, indent=1) + '\n')
    print(f'chest light: {len(parts)} lights of {len(MOMENTS)} moments in {len(windows)} windows, the layouts of main {main[:8]}, seed {seed}; trial.json, lay_1.json, lay_2.json in {WORK.relative_to(ROOT)}/')


# ---- the sheet ----
FONT = lambda size: ImageFont.truetype(str(HERE / 'fonts' / 'Vollkorn-wght.ttf'), size)
GROUND, INK, PALE = (22, 22, 26), (236, 226, 204), (170, 164, 150)
GAP, EDGE = 18, 12


def still_of(run, moment, variant, name):
    slot = SLOTS[RUNS[run].index((moment, variant))]
    path = WORK / f'run{run}' / SCREEN / f'{slot}_{name}.png'
    if not path.exists():
        raise SystemExit(f'no still {path.relative_to(ROOT)}: run the stills tool first')
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def where(moment, variant):
    return next(run for run, stills in RUNS.items() if (moment, variant) in stills)


def lines_of(text, font, width):
    lines, line = [], ''
    for word in text.split(' '):
        longer = (line + ' ' + word).strip()
        if line and font.getlength(longer) > width:
            lines.append(line)
            line = word
        else:
            line = longer
    return lines + [line]


def sheet(approved_dir, main_short, windows):
    record = json.loads((WORK / 'record.json').read_text())
    if not record['main'].startswith(main_short):
        raise SystemExit(f"the lights were made on the layouts of {record['main'][:8]}, not of {main_short}")
    said, blocks = [], []
    for name, window in windows.items():
        family = window['family']
        stills = {(m, v): still_of(where(m, v), m, v, name) for m in MOMENTS for v in VARIANTS}
        again = still_of(2, 'chest_burst', 'today', name)
        if not np.array_equal(again, stills[('chest_burst', 'today')]):
            raise SystemExit(f'{name}: chest_burst today is not the same still in the two runs')
        # the cut: what any pair of a moment's stills differs in, with the head and the chest, and air round it
        boxes = []
        for m in MOMENTS:
            g = geometry(layout_of(record['main'], m, family), window)
            boxes.append([g['mx'] - g['W'] / 2, g['my'], g['mx'] + g['W'] / 2, g['foot']])
            for a, b in (('today', 'light'), ('today', 'off'), ('light', 'off')):
                differ = np.any(stills[(m, a)] != stills[(m, b)], axis=-1)
                count = int(differ.sum())
                if count == 0:
                    raise SystemExit(f'{name} {m}: {a} and {b} are the same still: no sheet written')
                ys, xs = np.where(differ)
                boxes.append([xs.min(), ys.min(), xs.max() + 1, ys.max() + 1])
                said.append(f'{name} {m}: {a} and {b} differ in {count} px')
        lay0 = layout_of(record['main'], MOMENTS[0], family)
        s = window['width'] / lay0['elements'][0]['box'][2]
        for el in lay0['elements']:                         # the head whole, so that it is seen the light leaves it alone
            if el.get('name', '').startswith('title banner') or el.get('name') in KEEP:   # and Skip and the gold
                bx, by, bw, bh = (v * s for v in el['box'])
                boxes.append([bx, by, bx + bw, by + bh])
        air = int(10 * s)
        x0 = max(0, int(min(b[0] for b in boxes)) - air)
        y0 = max(0, int(min(b[1] for b in boxes)) - air)
        x1 = min(window['width'], int(max(b[2] for b in boxes)) + air)
        y1 = min(window['height'], int(max(b[3] for b in boxes)) + air)
        for m in MOMENTS:                                   # outside the cut the three stills of a moment are one
            for v in ('light', 'off'):
                out = np.any(stills[(m, 'today')] != stills[(m, v)], axis=-1)
                out[y0:y1, x0:x1] = False
                if out.any():
                    raise SystemExit(f'{name} {m}: {v} differs from today outside the cut')
        for m in MOMENTS:                                   # the head is untouched; what of the light lies on Skip and on the gold is counted
            els = layout_of(record['main'], m, family)['elements']
            for v in ('light', 'off'):
                differ = np.any(stills[(m, 'today')] != stills[(m, v)], axis=-1)
                for el in els:
                    n = el.get('name', '')
                    if n.startswith('title banner') or n in ('Skip', 'chest gold'):
                        bx, by, bw, bh = (int(round(q * s)) for q in el['box'])
                        count = int(differ[by:by + bh, bx:bx + bw].sum())
                        if count:
                            raise SystemExit(f'{name} {m} {v}: {count} px inside the box of `{n}` are changed by the light')
        said.append(f'{name}: no px inside the boxes of the head (plate, word, crest), of Skip or of the gold differs from today in any moment, light or off')
        said.append(f'{name}: the cut is x {x0} to {x1}, y {y0} to {y1} of {window["width"]} x {window["height"]}; outside it today, light and off are equal in every moment')
        blocks.append((name, window, stills, (x0, y0, x1, y1)))
    for line in said:
        print('chest light:', line)

    big, small = FONT(34), FONT(25)
    panels = []          # per block: rows of (picture, caption)
    for name, window, stills, (x0, y0, x1, y1) in blocks:
        cut = lambda arr: Image.fromarray(arr[y0:y1, x0:x1].astype(np.uint8), 'RGB')
        wide = window['family'] == 'computer'
        rows = []
        for m in MOMENTS:
            row = []
            if wide:
                hits = list(Path(approved_dir).glob(f'Dusk Knight - Approved - {APPROVED[m]} - *.png'))
                if len(hits) != 1:
                    raise SystemExit(f'the approved picture {APPROVED[m]}: {len(hits)} files in {approved_dir}')
                ap = Image.open(hits[0]).convert('RGB')
                times = window['width'] / ap.width
                ap = ap.resize((window['width'], round(ap.height * times)), Image.LANCZOS)
                canvas = Image.new('RGB', (window['width'], window['height']), GROUND)
                canvas.paste(ap, (0, 0))
                row.append((canvas.crop((x0, y0, x1, y1)), f'APPROVED {APPROVED[m]}, fitted to the window\'s width ({times:.3f} times), the same cut. NOT a still of the game.'))
            held = 'a plain plate with words where the light is owed' if m == 'chest_burst' else 'the layout holds no light'
            if wide or m == 'chest_burst':                  # the phone's other four `today` are the light's panel less its light: proven apart, not shown
                row.append((cut(stills[(m, 'today')]), f'{SAY[m]}: THE BUILT SCREEN TODAY, the composing\'s file as it is: {held}.'))
            row.append((cut(stills[(m, 'light')]), f'{SAY[m]}: WITH THE LIGHT (by script, no take), laid by the game\'s own painter: a ring under the chest, the light over it and under the items.'))
            calm = 'FLASHING OFF: the steady forms alone, no ray, no mote, no flash, no white.'
            if m == 'chest_open':
                calm += ' PICK: this is also the calm open-chest frame Reduce motion shows in the place of all five, before its fade to the summary.'
            row.append((cut(stills[(m, 'off')]), f'{SAY[m]}: {calm}'))
            rows.append(row)
        panels.append((name, window, (x0, y0, x1, y1), rows))

    # the wide block: a row a moment; the phone block: the moments side by side, in two rows, a moment's panels together
    laid_rows = []
    for name, window, cutbox, rows in panels:
        if window['family'] == 'computer':
            laid_rows += rows
        else:
            laid_rows += [[p for row in rows[:2] for p in row], [p for row in rows[2:] for p in row]]
    width = max(sum(p.width for p, _ in row) + GAP * (len(row) - 1) for row in laid_rows) + 2 * GAP
    head_lines = lines_of(
        f"Dusk Knight: THE CHEST'S SHOW, ITS LIGHT. A LOOK BY SCRIPT, NO TAKE, NOTHING CUT, NOT APPROVED. Layouts of main {main_short} "
        f"(research/round7/compose/layouts/chest, not yet in src/ui/layouts), drawn by the game's own composer and painter through the stills "
        f"tool's trial: NOT a moment of the game; the field under the dim layer is not the run's. Every panel is its window cut short, at 100 per cent. "
        f"MEASURED by the script before it wrote: of every moment in both windows today, light and off differ two by two, and are equal outside the cut. "
        f"The phone has no approved picture; its `today` is shown for the burst alone (the other four are the light's panel less its light).",
        big, width - 2 * GAP)
    cap_h = lambda text, w: len(lines_of(text, small, w - 2 * EDGE)) * 32 + 14
    y = GAP + len(head_lines) * 44 + GAP
    places = []
    for row in laid_rows:
        x = GAP
        row_cap = max(cap_h(c, p.width) for p, c in row)
        for p, c in row:
            places.append((p, c, x, y, row_cap))
            x += p.width + GAP
        y += row_cap + max(p.height for p, _ in row) + GAP
    out = Image.new('RGB', (width, y), GROUND)
    draw = ImageDraw.Draw(out)
    for i, line in enumerate(head_lines):
        draw.text((GAP, GAP + i * 44), line, font=big, fill=INK)
    for p, c, x, yy, row_cap in places:
        for i, line in enumerate(lines_of(c, small, p.width - 2 * EDGE)):
            draw.text((x + EDGE, yy + 6 + i * 32), line, font=small, fill=PALE)
        out.paste(p, (x, yy + row_cap))
    name = f"Dusk Knight - Chest show light, a look by script laid by the game's painter, calm forms beside, not approved, nothing cut, main {main_short} - {out.width}x{out.height}.webp"
    target = HERE / 'proof' / name
    for quality in (88, 82, 76, 70, 64, 58):
        out.save(target, 'WEBP', quality=quality, method=6)
        if target.stat().st_size < 2_900_000:
            break
    print(f'chest light: {target.relative_to(ROOT)}: {target.stat().st_size} bytes at quality {quality}')
    if target.stat().st_size >= 3_000_000:
        raise SystemExit('the sheet weighs 3,000,000 B or more')


def main(argv):
    if len(argv) >= 4 and argv[0] == 'make':
        make(int(argv[1]), argv[2], windows_of(argv[3:]))
    elif len(argv) >= 4 and argv[0] == 'sheet':
        sheet(argv[1], argv[2], windows_of(argv[3:]))
    else:
        raise SystemExit(__doc__)


if __name__ == '__main__':
    main(sys.argv[1:])
