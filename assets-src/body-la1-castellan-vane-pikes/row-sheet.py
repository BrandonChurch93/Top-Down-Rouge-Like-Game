#!/usr/bin/env python3
"""The pike row at the game's size: the three sheets the lead asked for (Dec 5, 2026, 7:16 AM MT, point 5).

  python3 assets-src/body-la1-castellan-vane-pikes/row-sheet.py <ring radius in L> "<the tree of the stills, in words>"

  (a) THE ROW CLOSED: the clumps side by side across the ring with the card's gap at its middle, in the wide
      window and the upright phone, on its band of broken paving, and once more with the solid's footprint drawn
      over it.
  (b) BEFORE AND BEHIND: Vane, the knight and a Battering Rammer once before the row and once behind it; behind it
      the row whole, and thinned as the standing solids of the floor are (the lead's ruling of Dec 5, 2026, 8:29 AM MT).
  (c) THE RISING AND THE SINKING as steps of the game's clock beside the Heavy of the card.

The row's height is the part's (keys.json, `height`: a marked pick the lead ruled). The band (keys.json, `band`) is
laid by this script as a flat piece of the ground: under the knight, under every body, never thinned.

THE FLOOR AND THE KNIGHT ARE DRAWN BY THE GAME: stills of the build's scene on a step of my ride, made by
`node src/world/rider/dev/proof.mjs --replay replays/la1-1-none-seed-0.json --base /out/work/rider/assets/ --lance 59
--few [--window phoneUpright]`, which writes the same step twice: with the knight and with him laid off the
picture. Where the two differ is the knight (his shadow with him); that is how he is laid again over a row that
stands behind him. Vane, the Rammer and the pikes are LAID BY THIS SCRIPT from the parts' keys: no shadow, no
pack, nothing of the game moves them. The thinning in (b) is this script's stand-in of the scene's rule
(src/scenes/level/give-way.ts): the scene's code is not run.

No number of the game is typed here: the card's gap, the row's width, the Heavy's instant, the strike and the
recovery are read from src/data; the Lord's drawn length from the plan's table; the share a solid is seen
through at from the plan's table. The ring's radius is handed in (the lords' builder's probe: a STATED figure).
"""
import glob, hashlib, importlib.util, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, os.path.join(ROOT, path))
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


LS = load('look_sheet', 'assets-src/body-la1-warhorn-herald/look-sheet.py')
FS = load('first_sheet', 'assets-src/body-la1-castellan-vane/first-sheet.py')
VANE = 'assets-src/body-la1-castellan-vane'
RAMMER = 'assets-src/body-la1-battering-rammer'
WINDOWS = {
    'wide': dict(still='out/work/rider/lance', label='Wide window (1920 by 1080), 100 percent, {per} px a L', short='wide window'),
    'phoneUpright': dict(still='out/work/rider/lance-phoneUpright', label='Upright phone (1179 by 2556), 100 percent, {per} px a L', short='upright phone'),
}
SHOT = 'halt-1-right.png'
CARD = 'V3. Pike Wall, Castellan Vane'
SOLID_SHARE = 'effect_in_mark_alpha'    # the setting the scene thins a standing solid to (src/scenes/level/kinds.ts, solidSeenThroughShare)
# THE SHEET'S OWN, no number of the game:
NEAR_L = 0.8             # how far a body's place stands from the row's spine in (b): a little over the row's half width and the body's own
BESIDE_L = (-2.4, 2.2)   # where Vane and the Rammer stand beside the knight in (b)
A_UP_L, A_DOWN_L, A_SPINE_L, A_VANE_L = 3.9, 1.9, 1.0, 1.4   # (a): the strip over and under the spine; the spine over the knight; Vane behind the spine
B_LEFT_L, B_RIGHT_L, B_UP_L, B_DOWN_L = 4.0, 3.3, 3.3, 1.5   # (b): the panel about the knight
C_CELL_L = (2.5, 3.2)    # (c): a cell's width and height
C_AT_L = (3.0, -2.6)     # (c): the cell's piece of the bare floor, from the knight's place
FOOT_RAMP_STEPS, END_RAMP_STEPS = 3, 2   # src/scenes/level/give-way.ts: the scene's own drawing fineness
M, GAP = 18, 14


def stop(why):
    print('row-sheet: ' + why, file=sys.stderr); sys.exit(1)


def ticks(seconds, hz):
    ms = round(seconds * 1000)                      # src/sim/contract/ticks.ts, ticksAtRate
    return (ms * hz + 999) // 1000


def card():
    m = json.load(open(os.path.join(ROOT, 'src/data/enemy-card-measures.json')))
    v = m.get(CARD)
    if v is None: stop('src/data/enemy-card-measures.json holds no ' + CARD)
    c = [x for x in json.load(open(os.path.join(ROOT, 'src/data/enemy-cards.json')))['cards'] if x['heading'] == CARD]
    gaps = [q['value'] for q in c[0]['fields']['When']['measures'] if q['unit'] == 'L']
    if len(c) != 1 or len(gaps) != 1: stop('the card\'s When no longer names one length')
    return dict(gapL=gaps[0], wideL=v['Strike']['named']['wide_L'], strikeS=v['Strike']['named']['duration_s'],
                stampS=v['Keys']['named']['time_s'], recoveryS=v['Recovery']['named']['duration_s'], tellS=v['Tell']['named']['time_s'])


def setting(name):
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-weapons.json')))
    for tb in t['tables']:
        for row in tb['rows']:
            if row and row[0] == '`' + name + '`': return float(row[1])
    stop('the plan\'s table holds no ' + name)


def window(name):
    w = WINDOWS[name]; d = os.path.join(ROOT, w['still'])
    j = json.load(open(os.path.join(d, 'lance.json')))
    s = [x for x in j['shots'] if x['file'] == SHOT][0]
    a = np.asarray(Image.open(os.path.join(d, SHOT)).convert('RGB')).astype(int)
    b = np.asarray(Image.open(os.path.join(d, s['bare'])).convert('RGB')).astype(int)
    m = np.abs(a - b).sum(2) > 0
    if not m.any(): stop(name + ': the two stills do not differ: no knight')
    e = m.copy()                                     # the knight's own pixels: one pixel in from where the stills differ
    e[1:] &= m[:-1]; e[:-1] &= m[1:]; e[:, 1:] &= m[:, :-1]; e[:, :-1] &= m[:, 1:]
    ys, xs = np.where(m)
    return dict(name=name, with_k=a.astype(np.uint8), bare=b.astype(np.uint8), mask=e, kx=s['rider']['x'], ky=s['rider']['y'], per=s['rider']['pxPerL'],
                kbox=(int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1), hz=j['hz'], step=s['step'], made=j['made'], replay=j['replay'], label=w['label'], short=w['short'])


class Part:
    def __init__(self, folder, key, px, L, anchor):
        self.im = Image.open(os.path.join(ROOT, folder, 'keys', key + '.png')).convert('RGBA'); self.px, self.L, self.anchor = px, L, anchor
        self.cache = {}

    def at(self, per, L=None):
        f = (L if L is not None else self.L) * per / self.px
        k = round(f, 6)
        if k not in self.cache: self.cache[k] = LS.scaled(self.im, f)
        return self.cache[k], self.anchor[0] * f, self.anchor[1] * f


def put(layer, im, x, y):
    """Lays im with its corner at x, y on the RGBA layer; what falls off the layer is cut."""
    x, y = int(round(x)), int(round(y))
    x0, y0 = max(0, x), max(0, y); x1, y1 = min(layer.width, x + im.width), min(layer.height, y + im.height)
    if x1 <= x0 or y1 <= y0: return None
    layer.alpha_composite(im.crop((x0 - x, y0 - y, x1 - x, y1 - y)), (x0, y0))
    return (x0, y0, x1, y1)


def row_layer(size, segs, spine, clump, pitch_px):
    """The row: for each segment (x0, x1) clumps side by side, as many as close it, evenly."""
    im, ax, ay = clump
    layer = Image.new('RGBA', size, (0, 0, 0, 0)); laid = []
    for x0, x1 in segs:
        n = max(1, math.ceil((x1 - x0) / pitch_px - 1e-9)); step = (x1 - x0) / n
        for i in range(n):
            put(layer, im, x0 + (i + 0.5) * step - ax, spine - ay)
        laid.append(dict(clumps=n, stepPx=round(step, 2)))
    return layer, laid


def band_layer(size, segs, spine, bands, pitch_px):
    """The band of broken paving: under each clump of row_layer one of the band's keys, taken by turns along the row."""
    layer = Image.new('RGBA', size, (0, 0, 0, 0)); n_laid = 0
    for x0, x1 in segs:
        n = max(1, math.ceil((x1 - x0) / pitch_px - 1e-9)); step = (x1 - x0) / n
        for i in range(n):
            im, ax, ay = bands[n_laid % len(bands)]; n_laid += 1
            put(layer, im, x0 + (i + 0.5) * step - ax, spine - ay)
    return layer


def deep_of(layer, x0, x1):
    """How deep the band is painted: the median, over the columns from x0 to x1, of its first to its last painted row."""
    a = np.asarray(layer)[:, int(x0):int(x1), 3] >= LS.ALPHA_MIN
    cols = np.where(a.any(0))[0]
    return float(np.median([np.where(a[:, c])[0].max() + 1 - np.where(a[:, c])[0].min() for c in cols]))


def thinned(layer, spine, r_px, x_from, behind, share):
    """The scene's rule for a standing solid, as this script reads it: the foot whole; the part over the foot at
    `share` of its strength in the columns (each as wide as the solid's radius) a thing lies behind, with a ramp
    of steps over the foot and at the ends of the stretch."""
    p = np.asarray(layer).astype(float)
    w = layer.width
    ncol = int(math.ceil((w - x_from) / r_px)) + 1
    s = np.zeros(ncol + 2 * END_RAMP_STEPS + 2)
    for (bx0, by0, bx1, by1) in behind:
        c0 = int(math.floor((bx0 - x_from) / r_px)); c1 = int(math.floor((bx1 - 1 - x_from) / r_px))
        for c in range(c0, c1 + 1):
            for d in range(-END_RAMP_STEPS, END_RAMP_STEPS + 1):
                i = c + d + END_RAMP_STEPS
                if 0 <= i < len(s): s[i] = max(s[i], 1 - abs(d) / (END_RAMP_STEPS + 1))
    xs = np.arange(w); col = np.floor((xs - x_from) / r_px).astype(int) + END_RAMP_STEPS
    strength = np.where((col >= 0) & (col < len(s)), s[np.clip(col, 0, len(s) - 1)], 0)
    ys = np.arange(layer.height); foot_top = spine - r_px
    stepv = np.ceil((foot_top - ys) / (r_px / 4))            # steps over the foot's top, each a quarter of the radius high
    v = np.clip(stepv, 0, FOOT_RAMP_STEPS + 1) / (FOOT_RAMP_STEPS + 1)
    mult = 1 - (1 - share) * v[:, None] * strength[None, :]
    p[..., 3] *= mult
    return Image.fromarray(np.clip(np.round(p), 0, 255).astype(np.uint8), 'RGBA')


def over(base_rgb, layer):
    b = Image.fromarray(base_rgb).convert('RGBA'); b.alpha_composite(layer); return np.asarray(b.convert('RGB')).copy()


def gaps_of(layer, y, lo=0, hi=None):
    a = np.asarray(layer)[int(round(y)), lo:hi, 3] >= LS.ALPHA_MIN
    r = np.diff(np.concatenate([[0], a.astype(int), [0]]))
    st, en = np.where(r == 1)[0], np.where(r == -1)[0]
    return [int(st[i + 1] - en[i]) for i in range(len(st) - 1)], (int(st[0]) + lo, int(en[-1]) + lo) if len(st) else None


def fonts():
    f = lambda p, s: ImageFont.truetype(p, s)
    return f(LS.BOLD, 30), f(LS.FONT, 17), f(LS.BOLD, 19), f(LS.FONT, 15)


def sheet(what, title_w, says, blocks, foot_w, wide, rec, tag):
    """blocks: rows of (label, image, [(x, y, [words])]) laid left to right, a row under a row."""
    f_t, f_b, f_h, f_s = fonts()
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    title = LS.wrap(probe, title_w, f_t, wide - 2 * M)
    says_l = [l for para in says for l in LS.wrap(probe, para, f_b, wide - 2 * M) + ['']]
    foot_l = [l for para in foot_w + [LS.STATUS] for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
    rows_h = sum(26 + max(b[1].height for b in row) + GAP for row in blocks)
    high = M + len(title) * 38 + 8 + len(says_l) * 24 + rows_h + len(foot_l) * 20 + M
    s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 8
    for l in says_l: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    for row in blocks:
        x = M
        for label, patch, labels in row:
            d.text((x, y), label, font=f_h, fill=(255, 214, 120)); s.paste(patch, (x, y + 26))
            for cx, gy, word in labels:
                for i, w in enumerate(word):
                    tw = d.textlength(w, font=f_s)
                    tx, ty = x + cx - tw / 2, y + 26 + gy + i * 19
                    tx = min(max(tx, x + 3), x + patch.width - tw - 3)
                    d.rectangle((tx - 3, ty - 1, tx + tw + 3, ty + 18), fill=(24, 24, 28)); d.text((tx, ty), w, font=f_s, fill=(255, 255, 255))
            x += patch.width + GAP
        y += 26 + max(b[1].height for b in row) + GAP
    for l in foot_l: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {what} - {wide}x{high}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} - *")): _removes_nothing(old)
    s.save(os.path.join(out, name), quality=LS.QUALITY)
    if os.path.getsize(os.path.join(out, name)) > LS.MOST: stop(f'{name} is over the proof\'s limit')
    rec.setdefault('sheets', {})[tag] = dict(file=name, bytes=os.path.getsize(os.path.join(out, name)))
    print('written', name, os.path.getsize(os.path.join(out, name)))


def differ(patches, what):
    h = [hashlib.sha256(np.ascontiguousarray(p).tobytes()).hexdigest() for p in patches]
    if len(set(h)) != len(h): stop(what + ': two of the pictures set side by side are equal')


def main():
    if len(sys.argv) != 3: stop('usage: row-sheet.py <ring radius in L> "<the tree of the stills, in words>"')
    ring_l, tree = float(sys.argv[1]), sys.argv[2]
    c = card(); share = setting(SOLID_SHARE)
    lord_l, _, _, table = FS.lord_row()
    idx = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    ref = idx['reference']['heightPx']; cv = idx['canvas']
    vk = json.load(open(os.path.join(ROOT, VANE, 'keys.json')))
    vane = Part(VANE, 'p2-rest-1', vk['reference']['heightPx'], lord_l, (vk['canvas']['footX'], vk['canvas']['footY']))
    rp = json.load(open(os.path.join(ROOT, RAMMER, 'part.json')))
    ram = Part(RAMMER, 'idle-1', rp['size']['px'], rp['size']['L'], rp['anchor'])
    keys = {k: Part(os.path.relpath(HERE, ROOT), k, ref, None, (cv['footX'], cv['footY'])) for k in list(idx['keys']) + list(idx['band']['keys'])}
    pk = json.load(open(os.path.join(HERE, 'keys.json')))
    heights = [('at the mounted knight\'s helmet', pk['height']['L'])]
    band_names = pk['sets']['band']
    rec = dict(tree=tree, ringL=ring_l, card=c, solidShare=share, lordL=lord_l, heights=[dict(say=s, L=round(h, 3)) for s, h in heights], windows={})
    wins = {n: window(n) for n in WINDOWS}
    hz = wins['wide']['hz']
    t_stamp, t_strike, t_rec = ticks(c['stampS'], hz), ticks(c['strikeS'], hz), ticks(c['recoveryS'], hz)
    rec['ticks'] = dict(hz=hz, stamp=t_stamp, strike=t_strike, recovery=t_rec)
    stills = [f"{w['short'].capitalize()}: step {w['step']} of {w['replay']} ({w['made']})." for w in wins.values()]
    common_foot = ['The floor and the knight are the game\'s own: the build\'s scene on that step of my ride, once with him and once with him laid off the picture; where the two differ is the knight, and so he is laid again over a row that stands behind him. '
                   'Vane (key p2-rest-1), the Battering Rammer (key idle-1) and the pikes are laid by this script from the parts\' keys: no shadow, no pack. The floor is LA1.4\'s open ground: the lord\'s ward of flagstones is not laid here.',
                   ' '.join(stills) + ' ' + tree]

    # ---------- (a) the row closed ----------
    for wn, w in wins.items():
        per = w['per']; W = w['bare'].shape[1]
        spine_y = w['ky'] - A_SPINE_L * per
        top = int(round(spine_y - A_UP_L * per)); bot = int(round(spine_y + A_DOWN_L * per))
        segs = [(w['kx'] - ring_l * per, w['kx'] - c['gapL'] / 2 * per), (w['kx'] + c['gapL'] / 2 * per, w['kx'] + ring_l * per)]
        strips, patches, meas = [], [], []
        for hi, (say, h_l) in enumerate(heights):
            cl = keys['stand-1'].at(per, h_l); f = h_l * per / ref
            layer, laid = row_layer((W, w['bare'].shape[0]), segs, spine_y, cl, idx['clumpPitchPx'] * f)
            band = band_layer((W, w['bare'].shape[0]), segs, spine_y, [keys[n].at(per, h_l) for n in band_names], idx['clumpPitchPx'] * f)
            base = w['with_k'].copy()
            vim, vax, vay = vane.at(per)
            b = Image.fromarray(base).convert('RGBA'); b.alpha_composite(band); put(b, vim, w['kx'] - vax, spine_y - A_VANE_L * per - vay); b.alpha_composite(layer)
            pic = np.asarray(b.convert('RGB')).copy(); pic[w['mask']] = w['with_k'][w['mask']]
            # MEASURED on the laid row: the bare gaps between the shafts, and the collar's line
            shaft_y = spine_y - 0.3 * h_l * per
            g, _ = gaps_of(layer, shaft_y)
            mid_x = int(round(w['kx']))
            gl, ext_l = gaps_of(layer, shaft_y, 0, mid_x); gr, ext_r = gaps_of(layer, shaft_y, mid_x, W)
            between = [x for side in (gl, gr) for i, x in enumerate(side) if (i + 1) % 5 == 0]
            inner = [x for side in (gl, gr) for i, x in enumerate(side) if (i + 1) % 5 != 0]
            if not between or not inner: stop('(a): the shafts could not be told on the laid row')
            if max(between) > max(inner): stop(f'(a) {wn} {say}: a bare gap between two clumps ({max(between)} px) is wider than between two pikes of one clump ({max(inner)} px)')
            collar_y = spine_y + 0.35 * idx['keys']['stand-1']['underPx'] * f
            cg_l, cext_l = gaps_of(layer, collar_y, 0, mid_x); cg_r, cext_r = gaps_of(layer, collar_y, mid_x, W)
            holes = cg_l + cg_r
            if holes and max(holes) > max(inner): stop(f'(a) {wn} {say}: the collar\'s line has a bare hole of {max(holes)} px, wider than between two pikes ({max(inner)} px)')
            open_shafts = (ext_r[0] - ext_l[1] - 1) / per; open_collars = (cext_r[0] - cext_l[1] - 1) / per
            bg_l, bext_l = gaps_of(band, spine_y - 0.25 * c['wideL'] * per, 0, mid_x); bg_r, bext_r = gaps_of(band, spine_y - 0.25 * c['wideL'] * per, mid_x, W)
            fg_l, _ = gaps_of(band, spine_y + 0.25 * c['wideL'] * per, 0, mid_x); fg_r, _ = gaps_of(band, spine_y + 0.25 * c['wideL'] * per, mid_x, W)
            if bg_l + bg_r + fg_l + fg_r: stop(f'(a) {wn}: the band has a bare hole between two clumps ({max(bg_l + bg_r + fg_l + fg_r)} px)')
            open_band = (bext_r[0] - bext_l[1] - 1) / per
            band_deep = deep_of(band, max(0, segs[0][0] + per), segs[0][1] - per) / per
            meas.append(dict(height=say, L=round(h_l, 3), clumps=[x['clumps'] for x in laid], stepPx=[x['stepPx'] for x in laid], betweenClumpsPx=[min(between), max(between)],
                             betweenPikesPx=[min(inner), max(inner)], collarHolesPx=max(holes) if holes else 0, gapBetweenShaftsL=round(open_shafts, 2), gapBetweenCollarsL=round(open_collars, 2),
                             gapBetweenBandsL=round(open_band, 2), bandDeepL=round(band_deep, 2)))
            lab = [(w['kx'], bot - top - 44, [f"the gap: {c['gapL']} L by the card; {open_band:.2f} L bare between the band's ends"])]
            strips.append((f"The row {h_l:.2f} L high, {say}, on its band of broken paving", Image.fromarray(pic[top:bot]), lab)); patches.append(pic[top:bot])
            if hi == 0:
                d2 = Image.fromarray(pic).convert('RGB'); dr = ImageDraw.Draw(d2); r = c['wideL'] / 2 * per
                for x0, x1 in segs:
                    dr.rounded_rectangle((x0, spine_y - r, x1, spine_y + r), radius=r, outline=(255, 235, 60), width=2)
                dp = np.asarray(d2)[top:bot]
                foot_strip = (f"The same with the solid's footprint drawn over it ({c['wideL']} L wide by the card): A DIAGNOSTIC, NOT THE GAME", Image.fromarray(dp), [])
                patches.append(dp)
        strips.insert(1, foot_strip)
        differ(patches, '(a) ' + wn)
        rec['windows'].setdefault(wn, {})['closed'] = meas
        m0 = meas[0]
        says = [f"THE ROW CLOSED. The part is one clump of five pikes; the laying sets clumps side by side on the row's spine, as many as close each half of the row, evenly. The row is the card's: a broken diameter across the gate line, "
                f"each half {c['wideL']} L wide, the gap {c['gapL']} L at the ring's middle; the ring's radius {ring_l:g} L is the lords' builder's probe (STATED). The knight stands before the gap, Vane behind it.",
                f"MEASURED on the laid row before writing: {say_meas(m0)} The script stops if a bare gap between two clumps, or a hole in the line of chips, is wider than between two pikes of one clump, and if the band has a bare hole between two clumps.",
                f"THE BAND AND THE FOOTPRINT (lower strip): the solid is {c['wideL']} L wide by the card; the band of broken paving is laid under the clumps as a flat piece of the ground, {m0['bandDeepL']} L deep as laid (the median of its painted depth, its loose stones with it), "
                f"so a rider is stopped at the band's edge and not short of the paint. The gap is bare: {m0['gapBetweenBandsL']} L between the band's two ends. The band comes with the first rising key and goes with the last sinking one (sheet c)."]
        sheet(f"Castellan Vane's pike row closed across the ring, {w['short']}", f"Dusk Knight: Castellan Vane's pike row closed across the ring, the gap open, 100 percent, {w['short']}",
              says, [[s] for s in strips], common_foot, W + 2 * M, rec, 'closed-' + wn)

    # ---------- (b) the two heights, before and behind ----------
    for wn, w in wins.items():
        per = w['per']; H, W = w['bare'].shape[:2]
        x0 = int(round(w['kx'] - B_LEFT_L * per)); x1 = int(round(w['kx'] + B_RIGHT_L * per))
        y0 = int(round(w['ky'] - B_UP_L * per)); y1 = int(round(w['ky'] + B_DOWN_L * per))
        if x0 < 0 or x1 > W or y0 < 0 or y1 > H: stop('(b) ' + wn + ': the panel leaves the still')
        r_px = c['wideL'] / 2 * per
        rows, patches = [], []
        vim, vax, vay = vane.at(per); rim, rax, ray = ram.at(per)
        for say, h_l in heights:
            cl = keys['stand-1'].at(per, h_l); f = h_l * per / ref
            row = []
            for how in ('before', 'behind', 'thinned'):
                spine_y = w['ky'] + (-NEAR_L if how == 'before' else NEAR_L) * per
                layer, _ = row_layer((W, H), [(x0 - per, x1 + per)], spine_y, cl, idx['clumpPitchPx'] * f)
                band = band_layer((W, H), [(x0 - per, x1 + per)], spine_y, [keys[n].at(per, h_l) for n in band_names], idx['clumpPitchPx'] * f)
                bodies = Image.new('RGBA', (W, H), (0, 0, 0, 0))
                bv = put(bodies, vim, w['kx'] + BESIDE_L[0] * per - vax, w['ky'] - vay)
                br = put(bodies, rim, w['kx'] + BESIDE_L[1] * per - rax, w['ky'] - ray)
                b = Image.fromarray(w['with_k']).convert('RGBA'); b.alpha_composite(band)
                under = np.asarray(b.convert('RGB')).copy(); under[w['mask']] = w['with_k'][w['mask']]      # the band lies under the knight
                b = Image.fromarray(under).convert('RGBA')
                if how == 'before':
                    b.alpha_composite(layer); b.alpha_composite(bodies)
                    pic = np.asarray(b.convert('RGB')).copy(); pic[w['mask']] = w['with_k'][w['mask']]
                else:
                    b.alpha_composite(bodies)
                    if how == 'thinned':
                        vb = np.asarray(bodies)[..., 3] >= LS.ALPHA_MIN
                        boxes = [w['kbox']]
                        for bx in (bv, br):
                            sub = vb[bx[1]:bx[3], bx[0]:bx[2]]; yy, xx = np.where(sub)
                            boxes.append((bx[0] + int(xx.min()), bx[1] + int(yy.min()), bx[0] + int(xx.max()) + 1, bx[1] + int(yy.max()) + 1))
                        layer = thinned(layer, spine_y, r_px, x0 - per, boxes, share)
                    b.alpha_composite(layer); pic = np.asarray(b.convert('RGB')).copy()
                word = {'before': 'BEFORE the row', 'behind': 'BEHIND, whole (not the rule)', 'thinned': 'BEHIND, thinned (the rule)'}[how]
                patch = pic[y0:y1, x0:x1]; patches.append(patch)
                row.append((f"{h_l:.2f} L: {word}", Image.fromarray(patch), []))
            rows.append(row)
        differ(patches, '(b) ' + wn)
        says = [f"THE HEIGHT IS RULED (the lead, Dec 5, 2026, 8:29 AM MT): the standing row is {heights[0][1]:.2f} L high, the top of the mounted knight's helmet over his place (read by eye on the wide still: a marked pick, keys.json `height`). "
                f"Vane, the knight and a Battering Rammer stand with their places {NEAR_L} L before the row's spine, then {NEAR_L} L behind it. The band of broken paving lies flat under all of them.",
                f"THE ROW GIVES WAY AS THE STANDING SOLIDS DO (the same ruling). The right column is the rule as the standing solids have it (src/scenes/level/give-way.ts): the foot whole, the part over it at the plan's share `{SOLID_SHARE}` ({share:g}) "
                f"only in the columns a body lies behind, with the ramps. It is laid by THIS SCRIPT, not by the scene: STATED. The scene's own cut is the scene builder's (his branch for T48, not landed; I ran none of it). The middle column is the row whole, for the eye alone."]
        wide_px = 3 * (x1 - x0) + 2 * GAP + 2 * M
        sheet(f"Castellan Vane's pike row before and behind, {w['short']}", f"Dusk Knight: Castellan Vane's pike row, Vane, the knight and a Battering Rammer before it and behind it, 100 percent, {w['short']}",
              says, rows, common_foot, wide_px, rec, 'heights-' + wn)

    # ---------- (c) the rising and the sinking by the game's clock ----------
    w = wins['wide']; per = w['per']
    cw, ch = int(round(C_CELL_L[0] * per)), int(round(C_CELL_L[1] * per))
    fx = int(round(w['kx'] + C_AT_L[0] * per)); fy = int(round(w['ky'] + C_AT_L[1] * per))
    floor = w['bare'][fy:fy + ch, fx:fx + cw]
    if floor.shape[:2] != (ch, cw): stop('(c): the cell leaves the still')
    h_l = heights[0][1]; f = h_l * per / ref
    rise = idx_sets()['rise']; hold = (t_strike - t_stamp - 1) // len(rise)
    if hold < 1: stop('(c): the strike leaves the rise no tick a key')
    t_from = t_stamp + 1                       # the lords' frame stands the prop on the tick after the stamp (src/sim/boss/lords/vane.ts, strike)
    t_until = t_strike + t_rec                 # and to the recovery's end
    def key_at(t):
        if t < t_from or t >= t_until: return None
        age, left = t - t_from, t_until - t
        if age < hold * len(rise): return rise[age // hold]
        if left <= hold * len(rise): return rise[(left - 1) // hold]
        return 'stand-1'
    def cell(t):
        k = key_at(t)
        b = Image.fromarray(floor).convert('RGBA')
        if k:
            b.alpha_composite(band_layer((cw, ch), [(-per, cw + per)], ch - 0.6 * per, [keys[n].at(per, h_l) for n in band_names], idx['clumpPitchPx'] * f))
            layer, _ = row_layer((cw, ch), [(-per, cw + per)], ch - 0.6 * per, keys[k].at(per, h_l), idx['clumpPitchPx'] * f)
            b.alpha_composite(layer)
        words = [f"tick {t}: {t / hz:.3f} s", 'THE HEAVY: the tips hurt' if t == t_stamp else (k or ('no prop yet' if t < t_from else 'the prop is off'))]
        return (k, np.asarray(b.convert('RGB')), words)
    rows = []; seen = {}
    for label, span in ((f"THE RISING: the strike's ticks from {t_stamp - 2} (the strike begins at tick 0 and is {t_strike} ticks long)", range(t_stamp - 2, t_strike + 2)),
                        (f"THE SINKING: the recovery's last ticks (the prop is taken off at tick {t_until}, the recovery's end)", range(t_until - hold * len(rise) - 2, t_until + 2))):
        cells = [cell(t) for t in span]
        for k, pic, _ in cells:
            h = hashlib.sha256(pic.tobytes()).hexdigest()
            if seen.setdefault(k, h) != h: stop('(c): one key gave two pictures')
        strip = Image.new('RGB', (len(cells) * (cw + 4) - 4, ch), (24, 24, 28)); labs = []
        for i, (k, pic, words) in enumerate(cells):
            strip.paste(Image.fromarray(pic), (i * (cw + 4), 0)); labs.append((i * (cw + 4) + cw / 2, 6, words))
        rows.append([(label, strip, labs)])
    if len(set(seen.values())) != len(seen): stop('(c): two keys gave one picture')
    rec['clock'] = dict(propFrom=t_from, propUntil=t_until, holdTicks=hold, rise=rise, firstTipTick=t_from, heavyTick=t_stamp)
    says = [f"THE CLOCK ({hz} ticks a second; every figure read from src/data, {CARD}). The strike is {c['strikeS']} s ({t_strike} ticks); the Heavy falls once at {c['stampS']} s (tick {t_stamp}); the recovery is {c['recoveryS']} s ({t_rec} ticks). "
            f"By the lords' code (src/sim/boss/lords/vane.ts, strike) the rows hurt on tick {t_stamp} and the props stand from the tick after it, tick {t_from}, to the recovery's end, tick {t_until}.",
            f"THE RISE: the three rising keys {hold} ticks each from the prop's first tick, so that the standing, locked row is there on tick {t_from + hold * len(rise)}, the strike's last. The band of broken paving comes whole with the first rising key. "
            f"THE FIRST TIP stands on tick {t_from}, ONE TICK AFTER the card's \"At {c['stampS']} s: first pike tip\": on the Heavy's own tick there is no prop to paint. The lead ruled it left as built and named (Dec 5, 2026, 8:36 AM MT); the keys are laid so that the rise can start a tick earlier.",
            f"THE SINKING IS ONE, {hold * len(rise)} ticks long, the rise's keys from last to first, and it can be played both ways (the same ruling): shown here over the last {hold * len(rise)} ticks before the prop's end, so that iron shows only while the row still blocks; "
            f"after an early end (a gate, a death, a Rise again) the same {hold * len(rise)} ticks are played from the tick the row was taken, over a picture that blocks nothing (the scene's, asked for T49). The band goes with the last sinking key.",
            f"A row of the laid clumps at {h_l:.2f} L, 100 percent, wide window; every cell is the same piece of the game's bare floor. Proven before writing: each key gives one picture and no two keys the same."]
    sheet("Castellan Vane's pike row rising and sinking by the game's clock, wide window", "Dusk Knight: Castellan Vane's pike row rising and sinking, a cell a tick of the game's clock, beside the Heavy of the card, 100 percent, wide window",
          says, rows, ['The floor is the game\'s own: the build\'s scene on a step of my ride with the knight laid off the picture (LA1.4\'s open ground: the lord\'s ward of flagstones is not laid here). The pikes are laid by this script from the part\'s keys: no pack, nothing of the game moves them.',
                       stills[0] + ' ' + tree], rows[0][0][1].width + 2 * M, rec, 'clock')
    json.dump(rec, open(os.path.join(HERE, 'proof', 'row-sheet.json'), 'w'), indent=1)
    print('PROVEN')


def idx_sets():
    return json.load(open(os.path.join(HERE, 'keys.json')))['sets']


def say_meas(m):
    return (f"{m['L']} L high: {m['clumps'][0]} clumps a half; between two pikes of one clump {m['betweenPikesPx'][0]} to {m['betweenPikesPx'][1]} px bare, between two clumps {m['betweenClumpsPx'][0]} to {m['betweenClumpsPx'][1]} px; "
            f"the widest hole in the line of chips {m['collarHolesPx']} px; the gap {m['gapBetweenShaftsL']} L between the innermost shafts, {m['gapBetweenCollarsL']} L between the chips.")


if __name__ == '__main__':
    main()
