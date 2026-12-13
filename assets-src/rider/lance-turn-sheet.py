"""THE LANCE THAT TURNS, A SHEET, NOTHING BUILT (the lead's order of Dec 6, 2026, 12:49 AM MT; lance-turn.json, `order`).

    npm run art                                  (in a tree that holds the blade on the ground: lance-turn.json, `tree`)
    bash assets-src/rider/lance-turn.sh <zoom row>    (the game's own stills: out/work/rider/floor[-<key>]-lance/)
    python3 assets-src/rider/lance-turn-sheet.py      (the sheets: assets-src/rider/proof/)

ROW (a) is the game's own still: his picture at the gallop by the page's hand on the side the way has, and the blade
on the ground along the way by its own painter. ROW (b) is NOT the game's draw: on the game's own still of the same
piece with the blade alone, this script lays the plan's contact shadow and the rig as rigdraw.py lays it (the same
keys of the horse, the mane, the tail and the cape as row (a), with their own edge), with ONE layer changed: the
knight. In his place: the knight WITHOUT his lance (one take, lance-turn.json `take`, scaled and set by this script on
the painted key by the helm's top, the foot and the helm's middle), and THE LANCE AS A PIECE OF ITS OWN, made by
this script from his own painted key (no take: the butt and the front as painted, the shaft under his hands filled
from the shaft that lies free), turned about its grip in his fist to the way he rides. What of the lance points up
the screen lies under him, what points down the screen lies over him, and his fist is laid again over the shaft.
The dark edge of that layer is the plan's, by the settings' names, left out where the game's own edge of the
painted key is left out (where the horse lies under him).

PROVEN BEFORE A SHEET IS WRITTEN: the take is the file of lance-turn.json by sha256; of the six ways of a row no two
cells are one picture; each cell of (b) differs from its cell of (a); the still with the blade alone and the still
with him agree on the frame of the cut (one field); no sheet is 3 MB or more. What was measured: proof/lance-turn-sheet.json.
No number of the game is typed here: sizes are the settings', the plan's lines', the rig's and the stills' own.
"""
import hashlib, importlib.util, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
_spec = importlib.util.spec_from_file_location('ways_sheet', os.path.join(HERE, 'ways-sheet.py'))
W = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(W)
R = W.R

PROOF = os.path.join(HERE, 'proof')
SCRATCH = os.path.join(ROOT, 'out/work/rider/lance-turn')
LANCE = json.load(open(os.path.join(HERE, 'lance-turn.json')))
WORDS = json.load(open(os.path.join(HERE, 'lance-turn-sheet.json')))
WINDOWS = [('wide', 'the computer', 'floor-lance'), ('phoneUpright', 'the upright phone', 'floor-phoneUpright-lance')]
FLOORS = ['the palest floor', 'the darkest floor']
# THE SHEET'S OWN (PICKS, none a number of the game): the cut about his ground point in L (left, up, right, down);
# half the height of the band the lance is cut in, in pixels of the key; the room laid round the key for a turned
# lance, in pixels of the key; how thick a piece of the game's own edge must be missed to count as left out, in
# widths of the dark edge; the alpha that counts as paint; the levels of a pixel that differs; the enlargement;
# the sheet's margins
CUT_L = (1.3, 2.15, 1.3, 1.1)
HALF, PAD = 64, 900
LEFT_OUT, PAINT = 1.0, 128
LEVELS, BIG = 6, 3
M, GAP, LABEL = 24, 10, 190
stop = W.stop
PACK = json.load(open(os.path.join(ROOT, 'public/assets/common/pack.json')))


def premult(a):
    p = a.astype(np.float32)
    p[..., :3] *= p[..., 3:4] / 255
    return p


def over(base, top):
    """`top` over `base`, both premultiplied float RGBA."""
    return top + base * (1 - top[..., 3:4] / 255)


def affine(src, size, m):
    """A premultiplied float RGBA picture through the inverse affine `m` (output pixel -> source pixel), bicubic."""
    return np.stack([np.asarray(Image.fromarray(src[..., c]).transform(size, Image.AFFINE, m, Image.BICUBIC)) for c in range(4)], -1)


def the_key():
    return np.array(Image.open(os.path.join(HERE, 'keys/knight.png')).convert('RGBA'))


def lance_of(key):
    """The lance as a level piece from his own painted key: the picture (premultiplied), its grip and its length in pixels of the key."""
    k = LANCE['key']
    a = key[..., 3].astype(float)
    r0, r1 = k['band']
    xs = np.arange(k['shaftFree'][0], k['shaftFree'][1])
    rows = np.arange(r0, r1)
    mid = np.array([(a[r0:r1, x] * rows).sum() / a[r0:r1, x].sum() for x in xs])
    slope, at0 = np.polyfit(xs, mid, 1)
    phi = math.atan(slope)
    c, s = math.cos(phi), math.sin(phi)
    def along(x, y):   # a pixel of the key -> (how far along the line from the key's left edge, how far off it)
        y0 = at0
        return x * c + (y - y0) * s, -x * s + (y - y0) * c
    paint = a[r0:r1] > PAINT
    cols = np.where(paint.any(0))[0]
    tip_x = int(cols[-1]); tip_y = r0 + float(np.where(paint[:, tip_x])[0].mean())
    butt_x = int(np.where(paint[:, :k['buttFree'][1]].any(0))[0][0]); butt_y = r0 + float(np.where(paint[:, butt_x:butt_x + 4].any(1))[0].mean())
    u_tip, _ = along(tip_x + 1, tip_y)
    u_butt, v_butt = along(butt_x, butt_y)
    u_grip, _ = along(*k['nearFist'])
    u0 = math.floor(u_butt) - 2
    long = math.ceil(u_tip) + 2 - u0
    # the band along the line: output (U, V) -> the key's pixel
    def band(v_off):
        m = (c, -s, u0 * c + (HALF + v_off) * s * 1 - 0, s, c, at0 + u0 * s - (HALF + v_off) * c + 0)
        # x = (U + u0) * c - (V - HALF - v_off) * s ; y = at0 + (U + u0) * s + (V - HALF - v_off) * c
        m = (c, -s, u0 * c + (HALF + v_off) * s, s, c, at0 + u0 * s - (HALF + v_off) * c)
        return affine(premult(key), (long, 2 * HALF), m)
    straight, low = band(0), band(v_butt)   # the butt lies a little under the front's line: its own band, so the piece is straight
    def col(x, y):
        return int(round(along(x, y)[0] - u0))
    piece = np.zeros((2 * HALF, long, 4), np.float32)
    f0 = col(k['frontFree'][0], at0 + slope * k['frontFree'][0])
    piece[:, f0:] = straight[:, f0:]
    b1 = col(k['buttFree'][1], at0 + slope * k['buttFree'][1])
    piece[:, :b1] = low[:, :b1]
    s0, s1 = col(k['shaftFree'][0], at0 + slope * k['shaftFree'][0]), col(k['shaftFree'][1], at0 + slope * k['shaftFree'][1])
    free = straight[:, s0:s1]
    there_and_back = np.concatenate([free, free[:, ::-1]], 1)
    for x in range(b1, f0):
        piece[:, x] = there_and_back[:, (x - b1) % there_and_back.shape[1]]
    return piece, u_grip - u0, long, dict(lineDeg=round(math.degrees(phi), 2), buttUnderLinePx=round(v_butt, 1), lengthPx=long, gripFromButtPx=round(u_grip - u0, 1),
                                         filledPx=[b1, f0], fromPx=[s0, s1])


def knight_without(key):
    """The take's knight without his lance on the painted key's own canvas (premultiplied), and his fist there."""
    t = LANCE['take']
    path = os.path.join(HERE, t['file'])
    if hashlib.sha256(open(path, 'rb').read()).hexdigest() != t['sha256']:
        stop(f"{t['file']} is not the take of lance-turn.json")
    take = np.array(Image.open(path).convert('RGBA'))
    def helm(a):
        top, foot = W.silver_rows(a)
        c = a[..., :3].astype(int)
        m = (a[..., 3] > 200) & (c.max(-1) - c.min(-1) < W.SILVER[0]) & (c.mean(-1) > W.SILVER[1])
        head = m[top:top + max(1, (foot - top) // 8)]
        return top, foot, float(np.where(head.any(0))[0].mean())
    kt, kf, kx = helm(key)
    tt, tf, tx = helm(take)
    g = (kf - kt) / (tf - tt)     # the take's pixels -> the key's
    # output (the key's canvas) -> the take
    m = (1 / g, 0, tx - kx / g, 0, 1 / g, tt - kt / g)
    out = affine(premult(take), (key.shape[1], key.shape[0]), m)
    fist = ((t['fist'][0] - tx) * g + kx, (t['fist'][1] - tt) * g + kt)
    return out, fist, t['fistR'] * g, dict(takeToKey=round(g, 4), keyHelmTopY=kt, keyFootY=kf, takeHelmTopY=tt, takeFootY=tf, fistOnKey=[round(fist[0], 1), round(fist[1], 1)])


def left_out(key):
    """Where the game's own edge of the painted key is left out: the plan's edge of the key, less the edge as it is baked."""
    own = R.PARTS['rider']['size']['px'] / R.PARTS['rider']['size']['L']
    band = edge_band(key[..., 3].astype(np.float32), own)
    baked = np.array(Image.open(os.path.join(HERE, 'edge/knight.png')).convert('RGBA'))[..., 3]
    miss = (band > 0.5) & (baked < PAINT)
    wide = W.setting('edge_dark_L') * own
    miss = ndimage.binary_opening(miss, iterations=max(1, int(LEFT_OUT * wide / 4)))
    return ndimage.binary_dilation(miss, iterations=int(wide))


def edge_band(alpha, px_per_l):
    """The plan's dark edge about a layer's contour (settings, by name), 0 to 1."""
    inside = W.setting('edge_dark_inside_L') * px_per_l
    outside = (W.setting('edge_dark_L') - W.setting('edge_dark_inside_L')) * px_per_l
    m = alpha >= W.setting('edge_contour_alpha_pct') / 100 * 255
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    return np.clip(s + outside + 0.5, 0, 1) * np.clip(inside - s + 0.5, 0, 1)


class Turned:
    """The layer that takes the knight's place: he without his lance, and the lance turned in his fist."""

    def __init__(self):
        self.key = the_key()
        self.lance, self.grip, self.long, self.lance_facts = lance_of(self.key)
        self.knight, self.fist, self.fist_r, self.knight_facts = knight_without(self.key)
        self.out = left_out(self.key)
        self.own = R.PARTS['rider']['size']['px'] / R.PARTS['rider']['size']['L']
        self.anchor = R._frames['rider/knight'][1]
        self.made = {}
        os.makedirs(SCRATCH, exist_ok=True)
        h, w = self.key.shape[:2]
        self.size = (w + 2 * PAD, h + 2 * PAD)
        big = np.zeros((self.size[1], self.size[0], 4), np.float32)
        big[PAD:PAD + h, PAD:PAD + w] = self.knight
        self.big_knight = big
        zone = np.zeros((self.size[1], self.size[0]), bool)
        zone[PAD:PAD + h, PAD:PAD + w] = self.out
        self.big_out = zone
        yy, xx = np.mgrid[0:self.size[1], 0:self.size[0]]
        self.patch = ((xx - PAD - self.fist[0]) ** 2 + (yy - PAD - self.fist[1]) ** 2) <= self.fist_r ** 2

    def half(self, theta, front):
        """The lance's front (from the grip to the tip) or its back (butt to grip), turned by `theta` about the grip in his fist."""
        src = self.lance.copy()
        g = int(round(self.grip))
        if front: src[:, :g] = 0
        else: src[:, g:] = 0
        c, s = math.cos(theta), math.sin(theta)
        gx, gy = PAD + self.fist[0], PAD + self.fist[1]
        # output (X, Y) -> the piece: u = grip + (X - gx) c + (Y - gy) s ; v = HALF - (X - gx) s + (Y - gy) c
        m = (c, s, self.grip - gx * c - gy * s, -s, c, HALF + gx * s - gy * c)
        return affine(src, self.size, m)

    def frames(self, theta, lean):
        """The layer and its edge for a way `theta` (radians, y down the screen, for a rider looking right) as files rigdraw.py lays."""
        name = f'{round(math.degrees(theta))}_{round(lean, 4)}'
        if name in self.made:
            return self.made[name]
        turn = theta - lean      # the rig leans the whole layer by `lean`: the lance stays on the way
        up = math.sin(theta) < 0
        under = self.half(turn, front=up)        # what points up the screen lies under him
        above = self.half(turn, front=not up)    # what points down the screen lies over him
        layer = over(over(under, self.big_knight), above)
        layer = np.where(self.patch[..., None], over(layer, self.big_knight), layer)   # his fist again, over the shaft
        band = edge_band(layer[..., 3], self.own) * ~self.big_out
        rgb = W.rgb_of(W.setting('edge_dark_rgb'))
        edge = np.dstack([np.broadcast_to(rgb, band.shape + (3,)), band * 255])
        al = layer[..., 3:4]
        flat = np.dstack([np.where(al > 0, layer[..., :3] / np.maximum(al, 1e-6) * 255, 0), al])
        out = []
        for word, pic in (('layer', flat), ('edge', edge)):
            path = os.path.join(SCRATCH, f'{word}-{name}.png')
            Image.fromarray(np.clip(pic, 0, 255).astype(np.uint8), 'RGBA').save(path)
            out.append((path, [self.anchor[0] + PAD, self.anchor[1] + PAD], self.own))
        self.made[name] = out
        return out

    def tip(self, theta, state):
        """Where the turned lance's tip lies, in L from his ground point, for a rider looking right."""
        st = R.RIG['states'][state]
        c, s = math.cos(st['lean']), math.sin(st['lean'])
        fx, fy = (self.fist[0] - self.anchor[0]) / self.own, (self.fist[1] - self.anchor[1]) / self.own
        hand = (st['seat'][0] + fx * c - fy * s, st['seat'][1] - st['rise'] + fx * s + fy * c)
        reach = (self.long - self.grip) / self.own
        return hand, (hand[0] + math.cos(theta) * reach, hand[1] + math.sin(theta) * reach)


def figure(turned, pose, theta, px_per_l, size, origin):
    """The rig as rigdraw.py lays it for the game's own keys of this tick, the knight's layer changed for the turned one. RGBA picture."""
    canvas = Image.new('RGBA', size, (0, 0, 0, 0))
    lean = R.RIG['states'][pose['state']]['lean']
    kept = R._frames['rider/knight'], R._frames['rider/edge-knight']
    R._frames['rider/knight'], R._frames['rider/edge-knight'] = turned.frames(theta, lean) if turned else kept
    try:
        R.rig(canvas, origin, px_per_l, pose['state'], mane=R.RIG['mane'].index(pose['mane']), tail=R.RIG['tail'].index(pose['tail']),
              cape=R.RIG['cape'].index(pose['cape']), tail_rot=pose['tailRot'], cape_rot=pose['capeRot'])
    finally:
        R._frames['rider/knight'], R._frames['rider/edge-knight'] = kept
    return canvas


def shadow(floor, ground, px_per_l):
    """The plan's contact shadow (plan-lines.json, by name) on a piece of the field, centred on his ground point."""
    out = floor.astype(np.float32)
    H, Wd = out.shape[:2]
    L = W.LINES
    sw, sh = L['contact_shadow_w_L']['value'] * px_per_l / 2, L['contact_shadow_h_L']['value'] * px_per_l / 2
    feather = L['contact_shadow_feather_L']['value'] * px_per_l
    yy, xx = np.mgrid[0:H, 0:Wd]
    r = np.sqrt(((xx - ground[0]) / sw) ** 2 + ((yy - ground[1]) / sh) ** 2)
    cov = np.clip((1 - r) * min(sw, sh) / max(feather, 1e-6), 0, 1) * L['contact_shadow_alpha_pct']['value'] / 100
    return out * (1 - cov[..., None]) + W.rgb_of(L['contact_shadow_rgb']['value']) * cov[..., None]


def lay(floor, turned, way, px_per_l, ground):
    """Row (b) of one cell: the shadow, then the figure, mirrored for a rider looking left. The figure is laid at the
    pack's own pixels a L and brought to the still's by bilinear, as the game draws a packed frame: no sharper than row (a)."""
    facing = way['facing']
    theta = way['angle'] if facing > 0 else math.pi - way['angle']
    H, Wd = floor.shape[:2]
    k = min(1, PACK['pxPerL'] / px_per_l)
    w, h = math.ceil(Wd * k), math.ceil(H * k)
    kx, ky = w / Wd, h / H
    gx = ground[0] if facing > 0 else Wd - 1 - ground[0]
    small = np.array(figure(turned, way['pose'], theta, px_per_l * kx, (w, h), ((gx + 0.5) * kx - 0.5, (ground[1] + 0.5) * ky - 0.5)))
    p = premult(small)
    p = np.stack([np.asarray(Image.fromarray(p[..., c]).resize((Wd, H), Image.BILINEAR)) for c in range(4)], -1)
    if facing < 0:
        p = p[:, ::-1]
    out = p[..., :3] + shadow(floor, ground, px_per_l) * (1 - p[..., 3:4] / 255)
    return np.clip(out, 0, 255).astype(np.uint8)


def piece_cost(turned):
    """The pieces' boxes at the pack's own pixels a L beside the painted knight's frames as packed."""
    pack = PACK
    k = pack['pxPerL'] / turned.own
    def box(alpha):
        ys, xs = np.where(alpha > PAINT)
        return [math.ceil((xs.max() - xs.min() + 1) * k), math.ceil((ys.max() - ys.min() + 1) * k)]
    today = {n: [f['w'], f['h']] for n, f in pack['frames'].items() if n in ('rider/knight', 'rider/edge-knight', 'rider/rim-knight')}
    if len(today) != 3:
        stop('the pack does not hold the knight, his edge and his rim')
    wide = math.ceil(2 * W.setting('edge_dark_L') * pack['pxPerL'])   # an edge's frame is the key's box and the edge's width about it
    kn, la = box(turned.knight[..., 3]), box(turned.lance[..., 3])
    px_today = sum(w * h for w, h in today.values())
    px_then = sum(3 * (w + wide) * (h + wide) for w, h in (kn, la))
    return dict(packPxPerL=pack['pxPerL'], today=today, pxToday=px_today, knightWithoutLancePx=kn, lancePx=la, edgeRoomPx=wide, pxThen=px_then,
                bytesToday=px_today * 4, bytesThen=px_then * 4)


def main():
    row = LANCE['zoomRow']
    if row not in W.setting('field_zoom_start_choices'):
        stop(f'{row} is no row of field_zoom_start_choices')
    turned = Turned()
    words = [w[0] for w in LANCE['ways']]
    facts = dict(zoomRow=row, tree=LANCE['tree'], lance=turned.lance_facts, knight=turned.knight_facts, pieces=piece_cost(turned), windows={})
    sheets = []
    for key, window, folder in WINDOWS:
        d = os.path.join(ROOT, 'out/work/rider', folder)
        place = json.load(open(os.path.join(d, 'place.json')))
        cells, wfacts = {}, dict(floors=[])
        for i, floor_name in enumerate(FLOORS):
            ffacts = dict(floor=floor_name, ways={})
            for word in words:
                way = place['ways'][i][word]
                rider = way['rider']
                L = rider['pxPerL']
                with_him = W.still(os.path.join(d, f'way-{word}-{i}.png'))
                alone = W.still(os.path.join(d, f'blade-{word}-{i}.png'))
                x0, y0 = int(round(rider['x'] - CUT_L[0] * L)), int(round(rider['y'] - CUT_L[1] * L))
                x1, y1 = int(round(rider['x'] + CUT_L[2] * L)), int(round(rider['y'] + CUT_L[3] * L))
                if x0 < 0 or y0 < 0 or x1 > with_him.shape[1] or y1 > with_him.shape[0]:
                    stop(f'{key}, {floor_name}, {word}: the cut leaves the window')
                a, base = with_him[y0:y1, x0:x1], alone[y0:y1, x0:x1]
                frame = np.ones(a.shape[:2], bool); frame[2:-2, 2:-2] = False
                if (np.abs(a.astype(int) - base.astype(int)).max(-1) > LEVELS)[frame].any():
                    stop(f'{key}, {floor_name}, {word}: the two stills are not one field at the cut\'s frame')
                if W.differ(a, base) == 0:
                    stop(f'{key}, {floor_name}, {word}: he is not on his still')
                ground = (rider['x'] - x0, rider['y'] - y0)
                b = lay(base, turned, way, L, ground)
                if word == words[0]:
                    # the same lay with the PAINTED knight beside the game's still: how near this script's lay is to the game's draw
                    same = lay(base, None, way, L, ground)
                    gap = np.abs(a.astype(int) - same.astype(int)).max(-1)
                    ffacts['thePaintedKnightByThisLay'] = dict(pixelsOfTheCut=int(gap.size), pixelsThatDiffer=int((gap > LEVELS).sum()), meanLevels=round(float(gap.mean()), 2))
                if W.differ(a, b) == 0:
                    stop(f'{key}, {floor_name}, {word}: (b) is (a)')
                cells[(i, word)] = (a, b)
                field = base   # the piece of the field with the blade alone
                # the turned tip beside the point `aimAt` gives today (a circle about his middle through the painted point)
                side = way['facing']
                theta = way['angle'] if side > 0 else math.pi - way['angle']
                hand, tip = turned.tip(theta, way['pose']['state'])
                reach = abs(way['lance']['x'] - rider['x']) / L
                ux, uy = math.cos(way['angle']), math.sin(way['angle'])
                aim = (ux * reach, (way['lance']['y'] - rider['y']) / L + uy * reach)
                tip_now = (side * tip[0], tip[1])
                ffacts['ways'][word] = dict(facing=side, keys=way['pose'], pxPerL=round(L, 2), pixelsThatDiffer=dict(aFromBladeAlone=W.differ(a, base), bFromA=W.differ(a, b)),
                                           turnedTipL=[round(tip_now[0], 3), round(tip_now[1], 3)], aimAtTodayL=[round(aim[0], 3), round(aim[1], 3)],
                                           tipFromAimAtL=round(math.hypot(tip_now[0] - aim[0], tip_now[1] - aim[1]), 3))
            for r in (0, 1):
                for n, w1 in enumerate(words):
                    for w2 in words[n + 1:]:
                        if W.differ(cells[(i, w1)][r], cells[(i, w2)][r]) == 0:
                            stop(f'{key}, {floor_name}: {w1} and {w2} are one picture in row {"ab"[r]}')
            ffacts['meanLuma'] = round(float((field @ np.array([0.2126, 0.7152, 0.0722])).mean()), 1)
            wfacts['floors'].append(ffacts)
        facts['windows'][key] = wfacts
        L = place['ways'][0][words[0]]['rider']['pxPerL']
        size = (place['width'], place['height'])
        sheets.append((window, size, L, 1, words, [0, 1], cells, wfacts))
        for i in (0, 1):
            sheets.append((window, size, L, BIG, LANCE['big'], [i], cells, wfacts))
    c = W.cost()
    facts['cost'] = c
    os.makedirs(PROOF, exist_ok=True)
    for old in os.listdir(PROOF):
        if old.startswith('Dusk Knight - The lance that turns'):
            _removes_nothing(os.path.join(PROOF, old))
    made = []
    for window, size, L, z, cols, floors, cells, wfacts in sheets:
        made.append(sheet(window, size, L, z, cols, floors, cells, wfacts, facts, row))
    facts['sheets'] = made
    json.dump(facts, open(os.path.join(PROOF, 'lance-turn-sheet.json'), 'w'), indent=1)
    for name, n in made:
        print(name, n)


def fill(facts, row):
    c, p, la = facts['cost'], facts['pieces'], facts['lance']
    ways = [w for win in facts['windows'].values() for f in win['floors'] for w in f['ways'].values()]
    far = [w['tipFromAimAtL'] for w in ways]
    first = facts['windows']['wide']['floors'][0]
    same = first['thePaintedKnightByThisLay']
    own = R.PARTS['rider']['size']['px'] / R.PARTS['rider']['size']['L']
    return dict(row=row, tree=facts['tree'], mbToday=f"{p['bytesToday'] / 1e6:.2f}", mbThen=f"{p['bytesThen'] / 1e6:.2f}", pxToday=p['pxToday'], pxThen=p['pxThen'],
                packPx=f"{p['packPxPerL']:.1f}", knW=p['knightWithoutLancePx'][0], knH=p['knightWithoutLancePx'][1], laW=p['lancePx'][0], laH=p['lancePx'][1],
                tipLeast=f'{min(far):.2f}', tipMost=f'{max(far):.2f}', painted=c['painted'], line=abs(la['lineDeg']),
                gripShare=round(100 * la['gripFromButtPx'] / la['lengthPx']), lanceL=f"{la['lengthPx'] / own:.2f}",
                tipUp=f"{-first['ways']['up']['turnedTipL'][1]:.2f}", tipDown=f"{abs(first['ways']['down']['turnedTipL'][1]):.2f}",
                samePx=same['pixelsThatDiffer'], sameOf=same['pixelsOfTheCut'], sameMean=same['meanLevels'], levels=LEVELS)


def sheet(window, size, L, z, cols, floors, cells, wfacts, facts, row):
    f, fb, fh = W.F, W.FB, W.FH
    ch, cw = [v * z for v in cells[(floors[0], cols[0])][0].shape[:2]]
    width = M + LABEL + len(cols) * cw + (len(cols) - 1) * GAP + M
    what = 'the palest and the darkest floor' if len(floors) == 2 else FLOORS[floors[0]]
    title = WORDS['title'].format(window=window.upper(), w=size[0], h=size[1], px=f'{L:.1f}', row=row, z=z, floor=what)
    head = W.wrap(title, fh, width - 2 * M)
    paras = [p.format(**fill(facts, row)) for p in WORDS['foot'] + (WORDS['cost'] if z == 1 else [])] + [W.STATUS]
    foot = [W.wrap(p, f, width - 2 * M) for p in paras]
    top = M + len(head) * 26 + 8 + 24
    rows = [(i, r) for i in floors for r in (0, 1)]
    height = top + len(rows) * ch + (len(rows) - 1) * GAP + 14 + sum(len(p) * 19 + 12 for p in foot) + M
    im = Image.new('RGB', (width, height), (22, 22, 26))
    d = ImageDraw.Draw(im)
    y = M
    for line in head:
        d.text((M, y), line, font=fh, fill=(240, 240, 240)); y += 26
    y += 8
    for n, word in enumerate(cols):
        d.text((M + LABEL + n * (cw + GAP), y), WORDS['ways'][word], font=fb, fill=(240, 240, 240))
    y = top
    for i, r in rows:
        ty = y
        for line in W.wrap(WORDS['rows'][r], fb, LABEL - 12):
            d.text((M, ty), line, font=fb, fill=(240, 240, 240)); ty += 19
        for line in W.wrap(WORDS['under'][r], f, LABEL - 12):
            d.text((M, ty), line, font=f, fill=(200, 200, 200)); ty += 19
        ty += 8
        for line in W.wrap(FLOORS[i] + ', ' + WORDS['floor'].format(luma=wfacts['floors'][i]['meanLuma']), f, LABEL - 12):
            d.text((M, ty), line, font=f, fill=(200, 200, 200)); ty += 19
        for n, word in enumerate(cols):
            cell = Image.fromarray(cells[(i, word)][r])
            if z > 1:
                cell = cell.resize((cw, ch), Image.NEAREST)
            im.paste(cell, (M + LABEL + n * (cw + GAP), y))
        y += ch + GAP
    y += 14 - GAP
    for p in foot:
        for line in p:
            d.text((M, y), line, font=f, fill=(215, 215, 215)); y += 19
        y += 12
    name = WORDS['file'].format(window=window[4:], z=z * 100, floor=what, w=width, h=height)
    out = os.path.join(PROOF, name)
    im.save(out, quality=W.QUALITY)
    n = os.path.getsize(out)
    if n >= W.MOST:
        stop(f'{name} is {n} bytes: over {W.MOST}')
    return name, n


if __name__ == '__main__':
    main()
