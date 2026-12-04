#!/usr/bin/env python3
"""THE ICE AS BUILT: THE STRIP OF THE TWO HOLDS (the lead's mail of Dec 4, 2026, 7:39 AM MT). The lead picked
offer B, the crystals; they are the game's ice now (src/world/bodies/ice.ts), by code alone. The mail asks two
things held in the build and shown "in one strip at 100 and 300 percent, wide and upright phone, palest and
darkest floor":
  (1) the shards at the foot do not cover the body's middle on the smallest body (the regular Boar Raider);
  (2) a frozen elite keeps its gold rim readable through the crystal; a frozen body's health mark and a danger
      mark under it are not hidden: what the crystal does over a mark.

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted                           (FLOOR-PAINTED.json)
  python3 assets-src/body-common/ice-built-proof.py floors <folder>                           (floors.json: land 1's floor)
  node src/world/bodies/dev/ice-still.mjs --seed <seed> --floors <folder>                     (ICE.json)
  node src/world/bodies/dev/ice-level.mjs --seed <seed>                                       (ICE-LEVEL.json)
  python3 assets-src/body-common/ice-built-proof.py [<folder of the two>]
      proves, measures and lays the strip into proof/ (a file a window), with ice-built-measures.json

THE PROOF, on the stills themselves; the script STOPS and writes no strip when one fails:
- every two stills set side by side differ pixel for pixel (differ.py);
- HOLD 1: on the still of the regular AS BUILT, in every window on every floor, NO pixel of solid ice (a pixel
  whose colour is one of the ice's three solid tones) lies over the middle third of the body's box, about the
  crystal's own leaning middle line; on the still of the OFFER AS THE SHEET SHOWED IT some do (the control: the
  reading finds them where they are). And the second hold changed nothing on a body with no rim: the regular
  as built is, pixel for pixel, the regular with the crystal laid whole over it;
- HOLD 2, the rim: the gold line's pixels are found on the body BARE (the plan's gold, among the outermost px
  of what is the same on both floors: the body's paint and not its shadow), and what they are with the ice is
  read on the still AS BUILT and, as the control, on the still with the crystal laid WHOLE OVER rim and body
  (as every body wore it before this hold; not the game now). AS BUILT every pixel of the gold line in the
  crystal is either as on the bare body (within 2 of 255), or under a solid shard or an edge of the crystal,
  and at least SHOWN of them show; in the control none is as on the bare body. The script STOPS where either
  is not so. Beside it, as numbers: the line's colour, its red over blue, its contrast to the dark edge
  beside it, by where it lies in the crystal (its lit facet, its middle, the facet turned away);
- HOLD 2, the marks: what the ice, the health mark and the danger mark ARE on the level's picture is the
  difference of two stills of the same tick with one thing held back (dev.ts, hold), never the state.
No number of the game is typed here: the plan's colours and the look's shares are read from ICE.json, where
the dev page wrote them by their names.
"""
import hashlib, io, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

PROOF = os.path.join(HERE, 'proof')
PREFIX = 'Dusk Knight - Ice of a Freeze as built, the crystals, the two holds'
ROOM = 6       # px of floor round what a body and its ice change, in a cell
PAD = 10       # px between the cells
GAP = 30       # px between the blocks
BIG = 3        # the enlargement (the lead's 300 percent): each pixel of the still as BIG x BIG
SHOWN = 0.5     # PICK: as built at least this share of the gold line's px in the crystal show as on the bare body (the others lie under the solid shards at the foot)
SAME = 2        # of 255 on a channel: a pixel is "as on the bare body" within this (a line's px that is all but opaque rounds one step apart over another ground)
NEAR = 28      # of 255 on a channel: how near the plan's gold a pixel of the bare body is, to be counted of the gold line (the line's own pixels; its soft edge is not)
FLOORS = ['palest', 'darkest']
REGULAR, ELITE = 'body-la1-boar-raider', 'body-la1-boar-raider-elite'
SMALL = 15


def rgb(n):
    return np.array([(n >> 16) & 255, (n >> 8) & 255, n & 255], dtype=np.int16)


def arr(im):
    return np.asarray(im.convert('RGB'), dtype=np.int16)


def differs(a, b):
    return np.abs(arr(a) - arr(b)).max(axis=2) > 0


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)


def union(a, b):
    return b if a is None else a if b is None else (min(a[0], b[0]), min(a[1], b[1]), max(a[2], b[2]), max(a[3], b[3]))


def lum(c):
    c = np.asarray(c, dtype=np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float(0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2])


def ratio(a, b):
    """The contrast of two colours, as the web's rule counts it: 1 is none, 21 is black on white."""
    la, lb = lum(a), lum(b)
    return (max(la, lb) + 0.05) / (min(la, lb) + 0.05)


def hexed(c):
    return '#%02X%02X%02X' % tuple(int(round(float(x))) for x in c)


def label(text, size=SMALL, colour=S.WORDS, width=None):
    font = ImageFont.load_default(size=size)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, font, width) if width else [text]
    w = max(round(probe.textlength(l, font=font)) for l in lines) + 2
    im = Image.new('RGB', (w, round(size * 1.3) * len(lines)), S.BAND)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, i * round(size * 1.3)), l, font=font, fill=colour)
    return im


def beside(cells, gap=PAD, foot=True):
    out = Image.new('RGB', (sum(c.width + gap for c in cells) - gap, max(c.height for c in cells)), S.BAND)
    x = 0
    for c in cells:
        out.paste(c, (x, out.height - c.height if foot else 0))
        x += c.width + gap
    return out


def under(rows, gap=PAD):
    out = Image.new('RGB', (max(r.width for r in rows), sum(r.height + gap for r in rows) - gap), S.BAND)
    y = 0
    for r in rows:
        out.paste(r, (0, y))
        y += r.height + gap
    return out


def big(im, k=BIG):
    return im.resize((im.width * k, im.height * k), Image.NEAREST)


CUT_L = 7.0        # a floor of the dev page is this many L a side (ice-proof.py's own cut): room for the largest body and its ice
STEP = 0.25        # the cuts searched for the palest and the darkest place lie this share of a cut apart
CLEAR_L = 2.0      # no cut nearer than this many L to the still's middle on both axes: the knight's stand-in and his marks stand there
PAINTED = 'out/work/bodies/FLOOR-PAINTED.json'


def luminance(a):
    """The mean linear luminance of a cut (sRGB to linear, Rec. 709 weights)."""
    c = a.astype(np.float64) / 255
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return float((lin @ np.array([0.2126, 0.7152, 0.0722])).mean())


def floors(out):
    """THE FLOOR OF THE STRIP (the lead, Dec 4, 2026, 8:04 AM MT: "land 1's painted floor as the game draws it
    today (the palest and the darkest place), because a sheet that goes to Brandon must show the game's own
    floor"): of each window's still of the painted floor at the run's first tick (still.mjs --floor painted),
    the palest and the darkest cut of CUT_L a side, the knight's stand-in left out; written as the floors.json
    ice-still.mjs reads."""
    said = json.load(open(os.path.join(ROOT, PAINTED)))
    if not said.get('painted'):
        sys.exit(f'STOPPED: {PAINTED} is not of the painted floor')
    os.makedirs(os.path.join(ROOT, out), exist_ok=True)
    made = {}
    for s in said['stills']:
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        a = np.asarray(Image.open(io.BytesIO(raw)).convert('RGB'))
        h, w = a.shape[:2]
        side = min(round(CUT_L * s['pxPerL']), w, h)
        step, clear = max(1, round(side * STEP)), CLEAR_L * s['pxPerL']
        rows = []
        for y in range(0, h - side + 1, step):
            for x in range(0, w - side + 1, step):
                if x < w / 2 + clear and x + side > w / 2 - clear and y < h / 2 + clear and y + side > h / 2 - clear:
                    continue
                rows.append((luminance(a[y:y + side, x:x + side]), x, y))
        rows.sort()
        if not rows or rows[0][1:] == rows[-1][1:] or not rows[-1][0] > rows[0][0]:
            sys.exit(f"STOPPED: {s['window']}: the palest place and the darkest are one")
        made[s['window']] = {}
        for floor, (l, x, y) in (('palest', rows[-1]), ('darkest', rows[0])):
            rel = f"{out}/floor-{floor}-{s['window']}.png"
            Image.fromarray(a[y:y + side, x:x + side]).save(os.path.join(ROOT, rel))
            made[s['window']][floor] = {'file': rel, 'land': 'LA1', 'picture': s['file'], 'pictureSha256': s['sha256'], 'placePx': [x, y], 'luminance': l, 'pxPerL': s['pxPerL'], 'zoom': s['zoom'], 'sidePx': side, 'cutL': side / s['pxPerL'], 'cutsSearched': len(rows)}
            print(f"MEASURED {s['window']}: {len(rows)} cuts of {side} px searched; the {floor} at ({x}, {y}) of the still, mean linear luminance {l:.4f}")
    json.dump({**made, 'procedure': {'from': PAINTED, 'seed': said['seed'], 'what': "land 1's painted floor as the game's own window draws it at the run's first tick, the knight's stand-in left out"}}, open(os.path.join(ROOT, out, 'floors.json'), 'w'), indent=1)


def own_x(s, shape):
    """Every pixel's place across the ice's own leaning box, in px from its middle line; and whether its row lies in the body's box."""
    b, lean = s['box'], s['lean']
    cx, cy = b['x'] + b['w'] / 2, b['y'] + b['h'] / 2
    ys, xs = np.mgrid[0:shape[0], 0:shape[1]]
    dx, dy = xs + 0.5 - cx, ys + 0.5 - cy
    u = dx * math.cos(lean) + dy * math.sin(lean)
    v = -dx * math.sin(lean) + dy * math.cos(lean)
    return u, np.abs(v) <= b['h'] / 2


def main(folder):
    said = json.load(open(os.path.join(folder, 'ICE.json')))
    level = json.load(open(os.path.join(folder, 'ICE-LEVEL.json')))
    look, windows = said['cost']['look'], said['windows']
    stills = {(s['body'], s['mode'], s['window'], s['floor']): s for s in said['stills']}

    def pic(s):
        raw = open(os.path.join(ROOT, s['file']), 'rb').read()
        if hashlib.sha256(raw).hexdigest() != s['sha256']:
            sys.exit(f"STOPPED: {s['file']} is not the still its list names")
        return Image.open(io.BytesIO(raw)).convert('RGB')

    pics = {k: pic(s) for k, s in stills.items() if k[0] in (REGULAR, ELITE)}
    solid = [rgb(n) for n in look['solidRgb']]
    gold, rim_dark = rgb(look['rimGoldRgb']), rgb(look['rimDarkRgb'])
    measures = {'hold1': [], 'rim': [], 'marks': []}
    pairs = 0

    def is_solid(a):
        return np.any([np.abs(a - t).max(axis=2) == 0 for t in solid], axis=0)

    # ---- HOLD 1: no solid ice over the middle of the smallest body ----
    cut1 = {}
    for w in windows:
        cut = None
        for floor in FLOORS:
            bare, built, offered = (pics[(REGULAR, m, w, floor)] for m in ('bare', 'built', 'offered'))
            if differs(built, pics[(REGULAR, 'over', w, floor)]).any():
                sys.exit(f'STOPPED, no strip written: {S.WINDOWS[w]}, {floor} floor: the regular as built is not the regular with the crystal laid whole over it: the second hold changed a body with no rim')
            what = f'{S.WINDOWS[w]}, {floor} floor, Boar Raider (regular)'
            D.must_differ(built, bare, f'{what}: the ice as built and the body bare')
            D.must_differ(offered, bare, f'{what}: the offer as the sheet showed it and the body bare')
            D.must_differ(built, offered, f'{what}: the ice as built and the offer as the sheet showed it')
            pairs += 3
            s = stills[(REGULAR, 'built', w, floor)]
            u, rows = own_x(s, (bare.height, bare.width))
            middle = (np.abs(u) < look['clear'] * s['box']['w'] / 2) & rows
            count = {m: int((is_solid(arr(pics[(REGULAR, m, w, floor)])) & middle).sum()) for m in ('built', 'offered')}
            if int((is_solid(arr(bare)) & middle).sum()) != 0:
                sys.exit(f'STOPPED, no strip written: {what}: the body bare holds pixels of the ice\'s solid tones over its middle: the reading would count the body as ice')
            if count['built'] != 0:
                sys.exit(f"STOPPED, no strip written: {what}: {count['built']} px of solid ice lie over the middle third of the body's box as built")
            if count['offered'] == 0:
                sys.exit(f'STOPPED, no strip written: {what}: the control found no solid ice over the body\'s middle on the offer as the sheet showed it')
            measures['hold1'].append({'window': w, 'floor': floor, 'pxPerL': s['pxPerL'], 'bodyBoxPx': s['box'], 'middleThirdPx': round(look['clear'] * s['box']['w'], 1), 'middlePixels': int(middle.sum()),
                                      'solidIceOverMiddlePx': count})
            for m in ('built', 'offered'):
                cut = union(cut, box_of(differs(pics[(REGULAR, m, w, floor)], bare)))
        im0 = pics[(REGULAR, 'bare', w, FLOORS[0])]
        cut1[w] = (max(0, cut[0] - ROOM), max(0, cut[1] - ROOM), min(im0.width, cut[2] + ROOM), min(im0.height, cut[3] + ROOM))
    worst1 = max(r['solidIceOverMiddlePx']['offered'] for r in measures['hold1'])
    least1 = min(r['solidIceOverMiddlePx']['offered'] for r in measures['hold1'])
    print(f"MEASURED hold 1: solid ice over the middle third of the regular's box: as built 0 px in all {len(measures['hold1'])} stills; the offer as the sheet showed it {least1} to {worst1} px")

    # ---- HOLD 2, the rim of a frozen elite ----
    cut2 = {}
    lines_said = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))['values']
    rim_px = int(lines_said['elite_rim_gold_px']['value'] + lines_said['elite_rim_dark_px']['value'])   # the rim's two lines, in device px, by their names in the plan
    for w in windows:
        cut = None
        # What of the bare elite is paint that hides the floor: the pixels that are the same on the two floors (the two places are
        # two pieces of ground; a shadow and a soft edge let the ground through and are not). The rim's two lines are its
        # outermost px, as many as the plan gives them.
        both = [arr(pics[(ELITE, 'bare', w, floor)]) for floor in FLOORS]
        solid_body = np.abs(both[0] - both[1]).max(axis=2) == 0
        if not 0 < solid_body.mean() < 0.6:
            sys.exit(f'STOPPED, no strip written: {S.WINDOWS[w]}: the bare elite on the two floors is the same on {solid_body.mean():.2f} of the still: the floors are not two, or the body is not one')
        band = np.zeros_like(solid_body)
        for dy in range(-rim_px, rim_px + 1):
            for dx in range(-rim_px, rim_px + 1):
                band |= np.roll(np.roll(~solid_body, dy, axis=0), dx, axis=1)
        band &= solid_body
        for floor in FLOORS:
            bare, built, over = (pics[(ELITE, m, w, floor)] for m in ('bare', 'built', 'over'))
            what = f'{S.WINDOWS[w]}, {floor} floor, Boar Raider (elite)'
            D.must_differ(built, bare, f'{what}: the ice as built and the body bare')
            D.must_differ(over, bare, f'{what}: the crystal laid whole over the body and the body bare')
            D.must_differ(built, over, f'{what}: the ice as built and the crystal laid whole over the body')
            pairs += 3
            a = arr(bare)
            s = stills[(ELITE, 'built', w, floor)]
            u, _rows = own_x(s, a.shape[:2])
            bw = s['box']['w'] * (1 + 2 * look['pad']) * look['wide']
            # THE RIM'S OWN PIXELS, not the gold of the body's paint nor its shadow on gold ground: `band`, below
            line = (np.abs(a - gold).max(axis=2) <= NEAR) & band
            dark = (np.abs(a - rim_dark).max(axis=2) <= NEAR) & band   # the dark edge beside the gold line, inside it (the rim's own outer dark line is one soft px: the ground shows through it, so it is no pixel of `band`)
            if line.sum() == 0 or dark.sum() == 0:
                sys.exit(f'STOPPED, no strip written: {what}: the bare elite shows no gold line, or no dark edge beside it')
            zones = {'in the lit facet': u < -bw / 2 + look['lit'] * bw, 'in the facet turned away': u > bw / 2 - look['away'] * bw}
            zones['in the middle'] = ~zones['in the lit facet'] & ~zones['in the facet turned away']
            iced = differs(over, bare)        # where the crystal lies, read on the still that wears it whole over the body
            row = {'window': w, 'floor': floor, 'pxPerL': s['pxPerL'], 'goldLinePx': int(line.sum()), 'ofThemInTheCrystal': int((line & iced).sum()),
                   'bare': {'gold': hexed(a[line].mean(axis=0)), 'contrastGoldToTheDarkEdgeBesideIt': round(ratio(a[line].mean(axis=0), a[dark].mean(axis=0)), 2)}, 'asBuilt': {}, 'crystalWholeOver': {}}
            for mode, im in (('asBuilt', built), ('crystalWholeOver', over)):
                b = arr(im)
                # hidden: a pixel of the gold line that is a solid shard or one of the crystal's own two lines on this still
                hidden = line & iced & (is_solid(b) | (np.abs(b - rgb(look['darkRgb'])).max(axis=2) == 0) | (np.abs(b - rgb(look['lightRgb'])).max(axis=2) == 0))
                kept = line & iced & ~hidden & (np.abs(b - a).max(axis=2) <= SAME)
                row[mode] = {'goldLinePxHiddenBySolidIceOrAnEdge': int(hidden.sum()), 'goldLinePxAsOnTheBareBody': int(kept.sum()), 'zones': {}}
                for name, z in zones.items():
                    g, d = line & z & iced & ~hidden, dark & z & iced
                    if g.sum() == 0 or d.sum() == 0:
                        continue
                    gm, dm = b[g].mean(axis=0), b[d].mean(axis=0)
                    row[mode]['zones'][name] = {'goldLinePx': int(g.sum()), 'colour': hexed(gm), 'redOverBlue': round(float(gm[0] - gm[2]), 1), 'redOverBlueBare': round(float(a[g].mean(axis=0)[0] - a[g].mean(axis=0)[2]), 1),
                                                'contrastGoldToTheDarkEdgeBesideIt': round(ratio(gm, dm), 2), 'contrastBare': round(ratio(a[g].mean(axis=0), a[d].mean(axis=0)), 2)}
            n, shown, hid = row['ofThemInTheCrystal'], row['asBuilt']['goldLinePxAsOnTheBareBody'], row['asBuilt']['goldLinePxHiddenBySolidIceOrAnEdge']
            if shown + hid != n:
                sys.exit(f'STOPPED, no strip written: {what}: as built {n - shown - hid} px of the gold line in the crystal are neither as on the bare body nor under a solid shard or an edge: the rim does not lie over the shaft whole')
            if shown < SHOWN * n:
                sys.exit(f'STOPPED, no strip written: {what}: as built {shown} of the gold line\'s {n} px in the crystal show, under {SHOWN:g} of them')
            if row['crystalWholeOver']['goldLinePxAsOnTheBareBody'] != 0:
                sys.exit(f'STOPPED, no strip written: {what}: the control (the crystal whole over the rim) leaves px of the gold line as on the bare body: the reading does not tell the two apart')
            measures['rim'].append(row)
            cut = union(cut, box_of(iced))
        im0 = pics[(ELITE, 'bare', w, FLOORS[0])]
        cut2[w] = (max(0, cut[0] - ROOM), max(0, cut[1] - ROOM), min(im0.width, cut[2] + ROOM), min(im0.height, cut[3] + ROOM))

    def span(mode, key, zone):
        v = [r[mode]['zones'][zone][key] for r in measures['rim'] if zone in r[mode]['zones']]
        return f'{min(v):g} to {max(v):g}' if v else 'no pixel'
    for z in ('in the lit facet', 'in the middle', 'in the facet turned away'):
        print(f"MEASURED hold 2, the gold line {z}: contrast to the dark edge beside it AS BUILT {span('asBuilt', 'contrastGoldToTheDarkEdgeBesideIt', z)} (bare {span('asBuilt', 'contrastBare', z)}; the crystal whole over it {span('crystalWholeOver', 'contrastGoldToTheDarkEdgeBesideIt', z)}); "
              f"red over blue {span('asBuilt', 'redOverBlue', z)} of 255 (bare {span('asBuilt', 'redOverBlueBare', z)}; the crystal whole over it {span('crystalWholeOver', 'redOverBlue', z)})")

    # ---- HOLD 2, the marks: the level's own picture ----
    lv = {(s['window'], s['want'], s['what']): s for s in level['stills']}
    lpics = {k: pic(s) for k, s in lv.items()}
    cut3 = {}
    for w in level['windows']:
        what = f'{S.WINDOWS[w]}, the level'
        # the health mark, on the elite
        game, no_ice, no_health, thawed = (lpics[(w, 'elite', k)] for k in ('game', 'no-ice', 'no-health', 'thawed'))
        for other, name in ((no_ice, 'with the ice held back'), (no_health, 'with the health mark held back'), (thawed, 'with no Freeze')):
            D.must_differ(game, other, f'{what}: the frozen elite as the game draws it and the same tick {name}')
            pairs += 1
        s = lv[(w, 'elite', 'game')]
        ice = differs(game, no_ice)
        hull = box_of(ice)
        inside = np.zeros_like(ice)
        inside[hull[1]:hull[3], hull[0]:hull[2]] = True
        health = differs(game, no_health)
        # the health mark of THIS body: what the mark changes over the ice's box and a body's height above it
        own = np.zeros_like(ice)
        own[max(0, hull[1] - (hull[3] - hull[1])):hull[3], hull[0]:hull[2]] = True
        health &= own
        if health.sum() == 0:
            sys.exit(f'STOPPED, no strip written: {what}: the still shows no health mark over the frozen elite')
        row = {'window': w, 'want': 'elite', 'tick': s['tick'], 'body': s['part'], 'form': s['form'], 'pxPerL': s['pxPerL'], 'zoom': s['zoom'],
               'iceDrawnPx': {'left': hull[0], 'top': hull[1], 'width': hull[2] - hull[0], 'height': hull[3] - hull[1], 'changed': int(ice.sum())},
               'healthMarkPx': int(health.sum()), 'healthMarkInsideTheIceBoxPx': int((health & inside).sum()), 'ofThemChangedByTheIce': int((health & inside & ice).sum())}
        measures['marks'].append(row)
        print(f"MEASURED {what}: the elite's health mark is {row['healthMarkPx']} px, {row['healthMarkInsideTheIceBoxPx']} of them inside the ice's box, {row['ofThemChangedByTheIce']} of those changed by the ice")
        both = union(hull, box_of(health))
        grow = ROOM
        cut3[(w, 'elite')] = (max(0, both[0] - grow), max(0, both[1] - grow), min(game.width, both[2] + grow), min(game.height, both[3] + grow))

        # the danger mark, under a body that stands in one
        game, no_ice, no_danger, bare_floor, thawed = (lpics[(w, 'danger', k)] for k in ('game', 'no-ice', 'no-danger', 'no-ice-no-danger', 'thawed'))
        for other, name in ((no_ice, 'with the ice held back'), (no_danger, 'with the danger mark held back'), (thawed, 'with no Freeze')):
            D.must_differ(game, other, f'{what}: the frozen body in a danger mark as the game draws it and the same tick {name}')
            pairs += 1
        D.must_differ(no_ice, bare_floor, f'{what}: the danger mark with the ice held back and the same with the mark held back too')
        pairs += 1
        s = lv[(w, 'danger', 'game')]
        ice = differs(game, no_ice)
        hull = box_of(ice)
        mark_full = differs(no_ice, bare_floor)          # the mark as drawn with no ice over it
        mark_seen = differs(game, no_danger)             # what of it still shows with the ice over it
        g, n, nd, bf = arr(game), arr(no_ice), arr(no_danger), arr(bare_floor)
        under_ice = mark_full & ice
        if mark_full.sum() == 0 or under_ice.sum() == 0:
            sys.exit(f'STOPPED, no strip written: {what}: the still shows no danger mark under the ice')
        kept = np.abs(g - nd).max(axis=2)[under_ice].astype(np.float64)
        was = np.abs(n - bf).max(axis=2)[under_ice].astype(np.float64)
        seen = (np.abs(g - nd).max(axis=2) > D.SEEN) & under_ice
        row = {'window': w, 'want': 'danger', 'tick': s['tick'], 'body': s['part'], 'form': s['form'], 'pxPerL': s['pxPerL'], 'zoom': s['zoom'], 'marksThatWarnUnderIt': [t['attack'] for t in s['tells']],
               'iceDrawnPx': {'left': hull[0], 'top': hull[1], 'width': hull[2] - hull[0], 'height': hull[3] - hull[1], 'changed': int(ice.sum())},
               'dangerMarkPx': int(mark_full.sum()), 'dangerMarkUnderTheIcePx': int(under_ice.sum()), 'ofThemStillChangedByTheMarkPx': int((under_ice & mark_seen).sum()),
               'ofThemSeenByMoreThan15Of255': int(seen.sum()), 'ofThemHiddenPx': int((under_ice & ~mark_seen).sum()),
               'markStrengthUnderTheIce': round(float(kept.mean() / was.mean()), 3)}
        measures['marks'].append(row)
        print(f"MEASURED {what}: the danger mark is {row['dangerMarkPx']} px, {row['dangerMarkUnderTheIcePx']} under the ice: {row['ofThemStillChangedByTheMarkPx']} still show the mark at {row['markStrengthUnderTheIce']} of its strength there "
              f"({row['ofThemSeenByMoreThan15Of255']} by more than {D.SEEN} of 255), {row['ofThemHiddenPx']} are hidden")
        grow = max(hull[2] - hull[0], hull[3] - hull[1]) // 4
        cut3[(w, 'danger')] = (max(0, hull[0] - grow), max(0, hull[1] - grow), min(game.width, hull[2] + grow), min(game.height, hull[3] + grow))

    return said, level, stills, pics, lv, lpics, cut1, cut2, cut3, measures, pairs


def group(title, names, cells, note=None):
    """A group of the strip: its title, then the cells at BIG x with their names over them, then the same cells at 100 percent in the same order."""
    bigs = [big(c) for c in cells]
    named = [under([label(n, SMALL, S.WORDS, b.width), b], 4) for n, b in zip(names, bigs)]
    rows = [label(title, SMALL + 3, S.TITLE)]
    if note:
        rows.append(label(note, SMALL, S.WORDS, sum(b.width + PAD for b in bigs)))
    rows += [beside([label(f'{BIG}00 percent', SMALL), *named]), beside([label('100 percent', SMALL), *cells])]
    return under(rows, 6)


def strip(folder):
    said, level, stills, pics, lv, lpics, cut1, cut2, cut3, measures, pairs = main(folder)
    floors_said = json.load(open(os.path.join(ROOT, said['floors'])))
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(PREFIX) or f == 'ice-built-measures.json':
            os.remove(os.path.join(PROOF, f))
    look = said['cost']['look']
    blocks, zooms = {}, []
    for w in said['windows']:
        s0 = stills[(REGULAR, 'built', w, FLOORS[0])]
        zooms.append(f"{S.WINDOWS[w]} {s0['windowWidthPx']}x{s0['windowHeightPx']} at zoom {s0['cameraZoom']:.2f}, {s0['pxPerL']:.2f} px a L")
        rows = [label(f"{S.WINDOWS[w].upper()}, zoom {s0['cameraZoom']:.2f}, {s0['pxPerL']:.2f} px a L", SMALL + 6, S.TITLE)]
        names, cells = [], []
        for floor in FLOORS:
            for m, n in (('bare', 'frozen, the ice held back'), ('built', 'AS BUILT'), ('offered', 'the offer as the sheet showed it (NOT the game)')):
                names.append(f'{floor} place: {n}')
                cells.append(pics[(REGULAR, m, w, floor)].crop(cut1[w]))
        h1 = [r for r in measures['hold1'] if r['window'] == w]
        rows.append(group('HOLD 1, the regular Boar Raider, the smallest body', names, cells,
                          f"MEASURED on these stills: solid ice over the middle third of his box ({h1[0]['middleThirdPx']} px wide): as built 0 px on both places; "
                          f"the offer as the sheet showed it {', '.join(str(r['solidIceOverMiddlePx']['offered']) for r in h1)} px."))
        names, cells = [], []
        for floor in FLOORS:
            for m, n in (('bare', 'frozen, the ice held back'), ('built', 'AS BUILT: the elite stands IN the crystal, its rim over the shaft'), ('over', 'the crystal laid whole over rim and body (before this hold; NOT the game)')):
                names.append(f'{floor} place: {n}')
                cells.append(pics[(ELITE, m, w, floor)].crop(cut2[w]))
        r2 = [r for r in measures['rim'] if r['window'] == w]

        def zone(mode, z):
            v = [r[mode]['zones'][z]['contrastGoldToTheDarkEdgeBesideIt'] for r in r2 if z in r[mode]['zones']]
            return f"{z} {min(v):g} to {max(v):g}" if v else f'{z}: no pixel of the line'
        places = ('in the lit facet', 'in the middle', 'in the facet turned away')

        def red(mode, key):
            v = [x[key] for r in r2 for x in r[mode]['zones'].values()]
            return f'{min(v):g} to {max(v):g}'
        rows.append(group('HOLD 2, the gold rim of a frozen elite Boar Raider', names, cells,
                          f"MEASURED on these stills (palest and darkest place): of the gold line's {' and '.join(str(r['ofThemInTheCrystal']) for r in r2)} px in the crystal, AS BUILT {' and '.join(str(r['asBuilt']['goldLinePxAsOnTheBareBody']) for r in r2)} are as on the bare body (within 2 of 255), and "
                          f"{' and '.join(str(r['asBuilt']['goldLinePxHiddenBySolidIceOrAnEdge']) for r in r2)} lie under a solid shard or an edge; with the crystal whole over it {' and '.join(str(r['crystalWholeOver']['goldLinePxAsOnTheBareBody']) for r in r2)} are. "
                          'The gold\'s red over blue, of 255: bare ' + red('asBuilt', 'redOverBlueBare') + '; AS BUILT ' + red('asBuilt', 'redOverBlue') + '; the crystal whole over it ' + red('crystalWholeOver', 'redOverBlue') + '. '
                          'Its contrast to the dark edge beside it (1 to 1 is none): AS BUILT ' + ', '.join(zone('asBuilt', z) for z in places) + '; the crystal whole over it ' + ', '.join(zone('crystalWholeOver', z) for z in places) + '.'))
        if w in level['windows']:
            e = next(r for r in measures['marks'] if r['window'] == w and r['want'] == 'elite')
            d = next(r for r in measures['marks'] if r['window'] == w and r['want'] == 'danger')
            order = (('thawed', 'no Freeze'), ('game', 'FROZEN, as the game draws it'), ('no-ice', 'the ice held back'), ('no-health', 'the health mark held back'))
            rows.append(group(f"HOLD 2, the health mark: the level's own picture, tick {e['tick']}, an elite Boar Raider (the Freeze a stand-in of the page)", [n for _, n in order], [lpics[(w, 'elite', k)].crop(cut3[(w, 'elite')]) for k, _ in order],
                              f"MEASURED on these stills: the health mark is {e['healthMarkPx']} px; {e['healthMarkInsideTheIceBoxPx']} of them lie inside the box of what the ice changes, and the ice changes {e['ofThemChangedByTheIce']} px of the mark: "
                              + ('the mark stands clear above the crystal.' if e['healthMarkInsideTheIceBoxPx'] == 0 else 'where they meet the mark lies over the crystal.' if e['ofThemChangedByTheIce'] == 0 else 'the crystal shows through the mark there.')))
            order = (('game', 'FROZEN, as the game draws it'), ('no-ice', 'the ice held back'), ('no-danger', 'the danger mark held back'))
            body = 'Gargoyle Hound' if 'hound' in d['body'] else 'Boar Raider'
            rows.append(group(f"HOLD 2, a danger mark under a frozen body: the level's own picture, tick {d['tick']}, a {body} in the mark of {', '.join(d['marksThatWarnUnderIt'])} (the Freeze a stand-in of the page)", [n for _, n in order], [lpics[(w, 'danger', k)].crop(cut3[(w, 'danger')]) for k, _ in order],
                              f"MEASURED on these stills: of the mark's {d['dangerMarkPx']} px that show with the ice held back, {d['dangerMarkUnderTheIcePx']} lie under the ice; {d['ofThemStillChangedByTheMarkPx']} of them still show it, at {d['markStrengthUnderTheIce']} of its strength there "
                              f"({d['ofThemSeenByMoreThan15Of255']} by more than {D.SEEN} of 255); {d['ofThemHiddenPx']} are hidden."))
        blocks[w] = rows
    fl = {w: floors_said[w] for w in said['windows']}
    lines = [
        'ONE STRIP, the two things the lead asked held in the build (Dec 4, 2026, 7:39 AM MT). The ice is offer B, the crystals, by code alone: ' + f"{stills[(REGULAR, 'built', said['windows'][0], FLOORS[0])]['shapes']} shapes a frozen body (the count as the dev page drew it).",
        'ONE BLOCK A WINDOW, in one file or in two (no proof over 3 MB): ' + '; '.join(zooms) + '. In each block four groups: hold 1 (the regular Boar Raider); hold 2, the rim (the elite); hold 2, the health mark; hold 2, a danger mark. '
        f'In each group the upper row is at {BIG}00 percent (nearest pixel) with each picture\'s name over it, the lower row the same pictures in the same order at 100 percent of the window.',
        "THE FLOOR: land 1's painted floor as the game's own window draws it at the run's first tick (seed " + str(said['seed']) + '), its palest and its darkest place in each window (the first two groups; mean linear luminance '
        + '; '.join(f"{S.WINDOWS[w]} {fl[w]['palest']['luminance']:.3f} and {fl[w]['darkest']['luminance']:.3f}" for w in said['windows']) + ": land 1's floor is nearly one tone); the last two groups are the level itself where the body stood.",
        'BUILT: the crystals (AS BUILT), the level, its floor, the health mark and the danger mark. NOT THE GAME, laid by the dev page for the comparison alone: "the offer as the sheet showed it" (the two front shards where sheet 628d90f0 drew them: the control of hold 1); '
        '"the crystal laid whole over rim and body" (as every body wore it before this hold: the control of hold 2; a body with no rim wears it so still). '
        'A STAND-IN: in the last two groups the Freeze is laid by the dev page into a COPY of the state at a tick the rules gave (' + level['freeze'] + '); what is measured is read from the drawn pictures.',
        f'MEASURED before this strip was written: {pairs} pairs of stills set side by side differ pixel for pixel; hold 1: no pixel of solid ice over the middle third of the regular\'s box as built, in every window on both places, and the regular as built is pixel for pixel the regular with the crystal whole over it; '
        f'hold 2: as built every pixel of the gold line in the crystal is as on the bare body or under a solid shard or an edge, and none is with the crystal whole over it; the sizes and places are read on the stills.',
        'HOW HOLD 2 IS BUILT: round a body that wears a rim the crystal is laid in two halves: the shards behind, the shaft, the point and the two facets under the rim and the body; then the ice\'s veil over the body\'s own shape (as see-through as the shaft); then the crystal\'s edges and the two shards before it. One shape more than a regular\'s ice.',
        'WHAT THE CRYSTAL DOES OVER A MARK: a health mark is drawn after every body and its ice and stands above the crystal\'s point: the crystal does not touch it. A danger mark is drawn under the bodies: beside the body the crystal veils it faint (its shaft is see-through) and hides it under its solid shards and edges; the mark outside the crystal is untouched.',
        "WHEN THE FREEZE ENDS (the health mark's first picture, no Freeze): the ice is gone at once, no fade and no breaking. PICK: the plan is silent (GAME-PLAN-systems.md l.175; BALANCE-build.md l.94, LR80).",
    ]
    # a window's block is one file where it is under the limit, else two: its head and the two holds, then its head and the marks
    files = []
    for w in said['windows']:
        rows = blocks[w]
        whole = io.BytesIO()
        S.legend(under(rows, GAP), 'x', lines).save(whole, 'JPEG', quality=92, subsampling=0)
        if whole.tell() <= S.LIMIT - 100_000:
            files.append((w, 'the two holds and the marks', rows))
        else:
            files.append((w, 'the two holds', rows[:3]))
            files.append((w, 'the marks', [rows[0], *rows[3:]]))
    names = []
    for n, (w, what, rows) in enumerate(files):
        block = under(rows, GAP)
        framed = Image.new('RGB', (block.width + 2 * GAP, block.height + 2 * GAP), S.BAND)
        framed.paste(block, (GAP, GAP))
        part = f'part {n + 1} of {len(files)}: {S.WINDOWS[w]}, {what}'
        out = S.legend(framed, f'Dusk Knight: the ice of a Freeze as built (the crystals), the two holds, at 100 and {BIG}00 percent, {part}', lines)
        name = f"{PREFIX}, part {n + 1} of {len(files)}, {S.WINDOWS[w]}, {what} - {out.width}x{out.height}.jpg"
        size = S.write(out, os.path.join(PROOF, name), fine=True)
        names.append({'file': name, 'bytes': size})
        print(f'{name}: {size} bytes')
    json.dump({'strip': names, 'tree': S.tree(), 'pairsProvedToDiffer': pairs, 'floors': fl, 'level': {k: level[k] for k in ('seed', 'from', 'within', 'freeze', 'marks')}, **measures},
              open(os.path.join(PROOF, 'ice-built-measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    if len(sys.argv) > 2 and sys.argv[1] == 'floors':
        floors(sys.argv[2])
    else:
        strip(sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'out', 'work', 'bodies'))
