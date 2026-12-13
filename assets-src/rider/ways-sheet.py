#!/usr/bin/env python3
"""THE KNIGHT RIDING AWAY AND TOWARD, WORKING PICTURES BESIDE HIS TWO PAINTED SIDES (the lead's order of Dec 6, 2026,
12:21 AM MT, on Brandon's words of Dec 5, 4:36 PM and 9:31 PM MT: `the rider only ever faces left and right, it feels
clunky ... a shot of him facing eight different directions or so on. What do you recommend?`). A SHEET, NOTHING BUILT,
nothing cut into the pack: the two takes lie in original/ and are in no key, no part.json and no pack.

Run (after `npm run art` and the stills):
  bash assets-src/rider/ways.sh <zoom row>
  python3 assets-src/rider/ways-sheet.py

A window (the computer, the upright phone), a floor (the palest and the darkest piece of the field at step 2 of MY OWN
RIDE whose field starts at the zoom row of ways.json, found by measure: moment-proof.py floor-pick), four cells:
  1, 2  HIS TWO PAINTED SIDES: the game's own stills, his picture alone laid there by the proof page at the gallop,
        looking right and looking left;
  3, 4  THE WORKING PICTURES: the right figure of each take, cut by its own alpha, laid by THIS SCRIPT on the same
        piece of the same still of the field: scaled so that the take's own left figure (the painted side again) has
        the painted knight's height from helm to foot (ways.json, the painter's eye marks; the painted height measured
        here on the rig as rigdraw.py lays it), with the plan's contact shadow and the plan's dark edge by their names
        (src/world/bodies/plan-lines.json, src/data/settings.json). Not the game's draw: no key, no rig, no test.
Each sheet once at 100 percent and once at 300 (every pixel thrice, nothing smoothed).

The script stops with NOT PROVEN unless, on the stills: the two sides differ from each other and each from the field
inside the cut; the field's cut holds no part of him (it equals both stills outside a band about him); each working
cell differs from the field. Under the 100 percent sheets: what four ways and what eight ways would cost, counted
here from his table of today (both part.json) and the pack as packed (public/assets/common/pack.json).
No number of the game is typed: the zoom row is a row of the setting field_zoom_start_choices or the script stops.
"""
import hashlib, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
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
import rigdraw as R

PROOF = os.path.join(HERE, 'proof')
WORK = os.path.join(ROOT, 'out/work/rider')
WAYS = json.load(open(os.path.join(HERE, 'ways.json')))
WORDS = json.load(open(os.path.join(HERE, 'ways-sheet.json')))
SETTINGS = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
WINDOWS = [('wide', 'the computer', 'floor-ways'), ('phoneUpright', 'the upright phone', 'floor-phoneUpright-ways')]
FLOORS = ['the palest floor', 'the darkest floor']
# THE SHEET'S OWN (PICKS, none a number of the game): the cut about his ground point in L (left, up, right, down);
# the rig's measure is taken at RIG_PX px a L; a pixel counts as silver plate by SILVER (the most the three colours
# may differ, the least their mean, of 255); how far under his ground point the lowest hoof of a working figure is
# laid, in L (HOOF_L: the painted side's own lowest hoof lies there, measured here, so this is only its bound);
# how many levels of 255 count as a pixel that differs; the enlargement; the sheet's margins
CUT_L = (1.5, 1.75, 1.5, 0.45)
RIG_PX, SILVER, SILVER_ROW = 520, (36, 150), 6
LEVELS, BIG = 6, 3
M, GAP, LABEL = 24, 10, 176


def stop(why):
    sys.exit('NOT PROVEN: ' + why)


def setting(name):
    return SETTINGS[name]['value']


def rgb_of(text):
    h = text.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FB, FH = font(15), font(15, True), font(19, True)


def wrap(text, f, width):
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    lines, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            lines.append(line); line = word
    return lines + [line]


def silver_rows(a):
    """The first and the last row that hold silver plate (the knight's helm top and his foot on the painted side)."""
    c = a[..., :3].astype(int)
    m = (a[..., 3] > 200) & (c.max(-1) - c.min(-1) < SILVER[0]) & (c.mean(-1) > SILVER[1])
    ys = np.where(m.sum(1) >= SILVER_ROW)[0]
    return int(ys[0]), int(ys[-1])


def painted_side():
    """On the rig as the game lays it at a gallop (no edge): the knight's height in L, how far under the pivot the lowest hoof lies, and the whole figure's box in L."""
    c = Image.new('RGBA', (3 * RIG_PX, 2 * RIG_PX), (0, 0, 0, 0))
    origin = (int(1.4 * RIG_PX), int(1.6 * RIG_PX))
    R.rig(c, origin, RIG_PX, 'gallop-2', edge=False)
    a = np.array(c)
    top, foot = silver_rows(a)
    low = int(np.where((a[..., 3] > 128).any(1))[0][-1])
    ys, xs = np.where(a[..., 3] > 128)
    box = ((xs.max() - xs.min() + 1) / RIG_PX, (ys.max() - ys.min() + 1) / RIG_PX)
    return (foot - top) / RIG_PX, (low - origin[1]) / RIG_PX, box


def right_figure(take):
    """The take's right figure by its own alpha (the larger piece whose middle lies in the right half), and the take's px a L."""
    path = os.path.join(HERE, take['file'])
    if hashlib.sha256(open(path, 'rb').read()).hexdigest() != take['sha256']:
        stop(f"{take['file']} is not the take of ways.json")
    a = np.array(Image.open(path).convert('RGBA'))
    lab, n = ndimage.label(a[..., 3] > 128)
    best = None
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (sl[1].start + sl[1].stop) / 2 < a.shape[1] / 2:
            continue
        size = int((lab[sl] == i + 1).sum())
        if best is None or size > best[0]:
            best = (size, i + 1, sl)
    _, i, sl = best
    pad = 8
    y0, y1, x0, x1 = max(0, sl[0].start - pad), min(a.shape[0], sl[0].stop + pad), max(0, sl[1].start - pad), min(a.shape[1], sl[1].stop + pad)
    piece = a[y0:y1, x0:x1].copy()
    keep = ndimage.binary_dilation(lab[y0:y1, x0:x1] == i, iterations=pad)   # the piece's own soft rim, no other figure
    piece[~keep] = 0
    return piece


def scaled(piece, k):
    """Lanczos on premultiplied colour."""
    p = piece.astype(np.float32)
    p[..., :3] *= p[..., 3:4] / 255
    w, h = max(1, round(piece.shape[1] * k)), max(1, round(piece.shape[0] * k))
    out = np.stack([np.asarray(Image.fromarray(p[..., c]).resize((w, h), Image.LANCZOS)) for c in range(4)], -1)
    return np.clip(out, 0, 255)


def lay(floor, fig, px_per_l, ground, hoof_l):
    """A working figure on a piece of the field: the plan's contact shadow, the figure, the plan's dark edge. `fig` premultiplied."""
    out = floor.astype(np.float32).copy()
    H, W = out.shape[:2]
    gx, gy = ground
    # the plan's contact shadow (plan-lines.json, by name), centred on his ground point
    sw, sh = LINES['contact_shadow_w_L']['value'] * px_per_l / 2, LINES['contact_shadow_h_L']['value'] * px_per_l / 2
    feather = LINES['contact_shadow_feather_L']['value'] * px_per_l
    yy, xx = np.mgrid[0:H, 0:W]
    r = np.sqrt(((xx - gx) / sw) ** 2 + ((yy - gy) / sh) ** 2)
    cov = np.clip((1 - r) * min(sw, sh) / max(feather, 1e-6), 0, 1) * LINES['contact_shadow_alpha_pct']['value'] / 100
    out = out * (1 - cov[..., None]) + rgb_of(LINES['contact_shadow_rgb']['value']) * cov[..., None]
    # the figure: its lowest hoof `hoof_l` under the ground point, the middle of its lowest tenth on the ground's column
    al = fig[..., 3] > 128
    rows = np.where(al.any(1))[0]
    low = rows[-1]
    foot = al[int(low - 0.1 * (low - rows[0])):low + 1]
    cx = np.where(foot.any(0))[0].mean()
    ox, oy = int(round(gx - cx)), int(round(gy + hoof_l * px_per_l - low))
    layer = np.zeros((H, W, 4), np.float32)
    y0, x0 = max(0, oy), max(0, ox)
    y1, x1 = min(H, oy + fig.shape[0]), min(W, ox + fig.shape[1])
    if y0 != oy or x0 != ox or y1 != oy + fig.shape[0] or x1 != ox + fig.shape[1]:
        stop('a working figure does not fit the cut')
    layer[y0:y1, x0:x1] = fig
    a = layer[..., 3:4] / 255
    out = layer[..., :3] + out * (1 - a)
    # the plan's dark edge (settings, by name): from `outside` beyond the contour to `inside` within it
    inside = setting('edge_dark_inside_L') * px_per_l
    outside = (setting('edge_dark_L') - setting('edge_dark_inside_L')) * px_per_l
    m = layer[..., 3] >= setting('edge_contour_alpha_pct') / 100 * 255
    s = np.where(m, ndimage.distance_transform_edt(m) - 0.5, -(ndimage.distance_transform_edt(~m) - 0.5))
    band = np.clip(s + outside + 0.5, 0, 1) * np.clip(inside - s + 0.5, 0, 1)
    out = out * (1 - band[..., None]) + rgb_of(setting('edge_dark_rgb')) * band[..., None]
    return np.clip(out, 0, 255).astype(np.uint8)


def still(path):
    return np.asarray(Image.open(path).convert('RGB'))


def differ(a, b):
    return int((np.abs(a.astype(int) - b.astype(int)).max(-1) > LEVELS).sum())


def cost():
    """His table of today and the pack as packed: the keys, the frames and the loaded bytes of one painted way."""
    keys, frames = {}, 0
    for part in ('rider', 'mount-destrier'):
        names = [f['name'] for f in json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))['frames']]
        own = [n for n in names if not n.startswith(('edge-', 'rim-', 'flash-', 'frost-', 'aura-'))]
        keys[part] = own
        frames += len([n for n in names if not n.startswith('aura-')])
    pack = json.load(open(os.path.join(ROOT, 'public/assets/common/pack.json')))
    px = sum(f['w'] * f['h'] for n, f in pack['frames'].items() if n.split('/')[0] in ('rider', 'mount-destrier') and not n.split('/')[1].startswith('aura-'))
    def count(part, start): return len([n for n in keys[part] if n.startswith(start)])
    table = {'gallop': count('mount-destrier', 'horse-gallop'), 'halt': count('mount-destrier', 'horse-halt'), 'rear': count('mount-destrier', 'horse-rear'),
             'mane': count('mount-destrier', 'mane'), 'tail': count('mount-destrier', 'tail'), 'knight': count('rider', 'knight'),
             'cape': count('rider', 'cape') - count('rider', 'cape-hang'), 'capeHang': count('rider', 'cape-hang'), 'fall': count('rider', 'fall')}
    painted = sum(len(v) for v in keys.values())
    if sum(table.values()) != painted:
        stop('a key of his table is in no row of the count')
    names = [n for part in ('rider', 'mount-destrier') for n in [f['name'] for f in json.load(open(os.path.join(ROOT, 'assets-src', part, 'part.json')))['frames']]]
    made = {'edge': len([n for n in names if n.startswith('edge-')]), 'rim': len([n for n in names if n.startswith('rim-')]),
            'frost': len([n for n in names if n.startswith('frost-')]), 'frostFlash': len([n for n in names if n.startswith('flash-frost-')])}
    sheet = pack['sheets']
    return dict(table=table, painted=painted, made=made, frames=frames, px=px, bytes=px * 4, packPxPerL=pack['pxPerL'],
                commonSheets=[[s['width'], s['height']] for s in sheet], commonBytes=sum(s['width'] * s['height'] * 4 for s in sheet))


def main():
    row = WAYS['zoomRow']
    if row not in setting('field_zoom_start_choices'):
        stop(f'{row} is no row of field_zoom_start_choices')
    knight_l, hoof_l, side_box = painted_side()
    figs, facts = {}, dict(zoomRow=row, paintedKnightL=round(knight_l, 4), lowestHoofUnderPivotL=round(hoof_l, 4),
                           paintedSideL=[round(side_box[0], 3), round(side_box[1], 3)], takes={}, windows={})
    for way, take in WAYS['takes'].items():
        piece = right_figure(take)
        px = (take['leftKnight']['footY'] - take['leftKnight']['helmTopY']) / knight_l
        figs[way] = (piece, px)
        facts['takes'][way] = dict(file=take['file'], pxALOfTheTake=round(px, 1), rightFigurePx=[int(piece.shape[1]), int(piece.shape[0])],
                                   rightFigureL=[round(piece.shape[1] / px, 3), round(piece.shape[0] / px, 3)])
    c = cost()
    facts['cost'] = c
    written = []
    for key, name, folder in WINDOWS:
        d = os.path.join(WORK, folder)
        place, field_fact = json.load(open(os.path.join(d, 'place.json'))), json.load(open(os.path.join(d, 'floor.json')))
        field = still(os.path.join(d, 'floor.png'))
        cells, said = {}, []
        for i, floor_name in enumerate(FLOORS):
            r = place['right'][i]
            L = r['pxPerL']
            if place['left'][i] != r:
                stop('the two sides were not laid on one place')
            box = (round(r['x'] - CUT_L[0] * L), round(r['y'] - CUT_L[1] * L), round(r['x'] + CUT_L[2] * L), round(r['y'] + CUT_L[3] * L))
            if box[0] < 0 or box[1] < 0 or box[2] > field.shape[1] or box[3] > field.shape[0]:
                stop(f'{key}, {floor_name}: the cut leaves the window')
            cut = lambda a: a[box[1]:box[3], box[0]:box[2]]
            right, left, bare = cut(still(os.path.join(d, f'right-{i}.png'))), cut(still(os.path.join(d, f'left-{i}.png'))), cut(field)
            n_rl, n_rb, n_lb = differ(right, left), differ(right, bare), differ(left, bare)
            if min(n_rl, n_rb, n_lb) == 0:
                stop(f'{key}, {floor_name}: two of the stills are one picture')
            # the field's cut holds no part of him: the stills equal it on the cut's outer frame (a tenth of an L)
            rim = np.ones(bare.shape[:2], bool)
            t = max(2, round(0.1 * L))
            rim[t:-t, t:-t] = False
            if differ(np.where(rim[..., None], right, 0), np.where(rim[..., None], bare, 0)) or differ(np.where(rim[..., None], left, 0), np.where(rim[..., None], bare, 0)):
                stop(f'{key}, {floor_name}: the field differs from the stills at the cut\'s frame')
            ground = (r['x'] - box[0], r['y'] - box[1])
            row_cells = [right, left]
            for way in ('away', 'toward'):
                piece, px = figs[way]
                cell = lay(bare, scaled(piece, L / px), L, ground, hoof_l)
                if differ(cell, bare) == 0:
                    stop(f'{key}, {floor_name}: the working figure {way} is not on its cell')
                row_cells.append(cell)
            cells[i] = row_cells
            luma = bare.astype(float) @ np.array([0.2126, 0.7152, 0.0722])
            said.append(dict(floor=floor_name, place=place['places'][i], pxPerL=L, cut=list(box), meanLuma=round(float(luma.mean()), 1),
                             pixelsThatDiffer=dict(rightFromLeft=n_rl, rightFromField=n_rb, leftFromField=n_lb)))
        facts['windows'][key] = dict(name=name, size=[field_fact['width'], field_fact['height']], step=field_fact['step'], enemies=field_fact['enemies'], floors=said)
        L = said[0]['pxPerL']
        for z in (1, BIG):
            cw, ch = cells[0][0].shape[1] * z, cells[0][0].shape[0] * z
            W = M + LABEL + 4 * cw + 3 * GAP + M
            head = wrap(WORDS['title'].format(window=name.upper(), w=field_fact['width'], h=field_fact['height'], px=f'{L:.1f}', row=row, z=z), FH, W - 2 * M)
            cols = [wrap(WORDS['cols'][k], FB, cw) + wrap(WORDS['under'][k], F, cw) for k in ('right', 'left', 'away', 'toward')]
            bold = [len(wrap(WORDS['cols'][k], FB, cw)) for k in ('right', 'left', 'away', 'toward')]
            head_h = max(len(c_) for c_ in cols) * 19 + 12
            foot = []
            for para in WORDS['foot'] + (WORDS['cost'] if z == 1 else []) + [STATUS]:
                foot += wrap(para.format(**fill(c, facts, row)), F, W - 2 * M) + ['']
            H = M + len(head) * 26 + 8 + head_h + 2 * (ch + GAP) + 8 + len(foot) * 19 + M
            sheet = Image.new('RGB', (W, H), (24, 24, 26))
            dr = ImageDraw.Draw(sheet)
            y = M
            for line in head:
                dr.text((M, y), line, font=FH, fill=(240, 240, 236)); y += 26
            y += 8
            for k, lines in enumerate(cols):
                for n, line in enumerate(lines):
                    dr.text((M + LABEL + k * (cw + GAP), y + 19 * n), line, font=FB if n < bold[k] else F, fill=(240, 240, 236) if n < bold[k] else (200, 200, 196))
            y += head_h
            for i, floor_name in enumerate(FLOORS):
                for n, line in enumerate(wrap(floor_name, FB, LABEL - 12) + wrap(WORDS['floor'].format(luma=said[i]['meanLuma']), F, LABEL - 12)):
                    dr.text((M, y + 6 + 19 * n), line, font=FB if n == 0 else F, fill=(240, 240, 236) if n == 0 else (190, 190, 186))
                for k, cell in enumerate(cells[i]):
                    im = Image.fromarray(cell, 'RGB')
                    if z != 1:
                        im = im.resize((im.width * z, im.height * z), Image.NEAREST)
                    sheet.paste(im, (M + LABEL + k * (cw + GAP), y))
                y += ch + GAP
            y += 8
            for line in foot:
                dr.text((M, y), line, font=F, fill=(205, 205, 200)); y += 19
            out = f"Dusk Knight - The knight riding away and toward, working pictures beside his two painted sides, the palest and the darkest floor of land 1 at the closer view, {name[4:]} at {z}00 percent - {W}x{H}.jpg"
            for old in os.listdir(PROOF):
                if old.startswith(out.rsplit(' - ', 1)[0] + ' - '):
                    _removes_nothing(os.path.join(PROOF, old))
            path = os.path.join(PROOF, out)
            sheet.save(path, 'JPEG', quality=QUALITY)
            if os.path.getsize(path) > MOST:
                stop(f'{out} is over {MOST} bytes')
            written.append(out)
            print(out, os.path.getsize(path))
    facts['sheets'] = written
    json.dump(facts, open(os.path.join(PROOF, 'ways-sheet.json'), 'w'), indent=1)


def fill(c, facts, row):
    t, way = c['table'], c['bytes'] / 1e6
    st, tk = WAYS['stated'], facts['takes']
    return dict(total2=f"{st['ledgerMb'] + 2 * way:.1f}", total4=f"{st['ledgerMb'] + 4 * way:.1f}", line=st['lineMb'],
                gallopOnly=t['gallop'] + t['mane'] + t['tail'] + t['knight'] + t['cape'],
                awayW=f"{tk['away']['rightFigureL'][0]:.2f}", awayH=f"{tk['away']['rightFigureL'][1]:.2f}",
                towardW=f"{tk['toward']['rightFigureL'][0]:.2f}", towardH=f"{tk['toward']['rightFigureL'][1]:.2f}",
                sideW=f"{facts['paintedSideL'][0]:.2f}", sideH=f"{facts['paintedSideL'][1]:.2f}", **dict(row=row, painted=c['painted'], gallop=t['gallop'], halt=t['halt'], rear=t['rear'], mane=t['mane'], tail=t['tail'], knight=t['knight'], cape=t['cape'],
                capeHang=t['capeHang'], fall=t['fall'], edge=c['made']['edge'], rim=c['made']['rim'], frost=c['made']['frost'], frostFlash=c['made']['frostFlash'],
                frames=c['frames'], px=c['px'], mb=f'{way:.2f}', mb2=f'{2 * way:.1f}', mb4=f'{4 * way:.1f}', keys2=2 * c['painted'], keys4=4 * c['painted'],
                frames2=2 * c['frames'], frames4=4 * c['frames'], packPx=f"{c['packPxPerL']:.1f}", ledger=WAYS['stated']['ledger'],
                knightL=f"{facts['paintedKnightL']:.3f}", awayPx=f"{facts['takes']['away']['pxALOfTheTake']:.0f}", towardPx=f"{facts['takes']['toward']['pxALOfTheTake']:.0f}"))


if __name__ == '__main__':
    main()
