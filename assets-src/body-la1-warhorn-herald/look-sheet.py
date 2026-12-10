#!/usr/bin/env python3
"""THE FIRST SHEET OF A REGULAR BODY: the take whole, and its keys laid at the game's size on land 1's painted
floor, at the palest and at the darkest place, beside the approved figure, at 100 and at 300 percent (the lead's
mail of Dec 4, 2026, 9:28 AM MT: `the first sheet (the look or the walk) laid at the game's size on land 1's
painted floor, palest and darkest place, beside the approved figure at 100 and 300 percent`).

  python3 assets-src/<body>/look-sheet.py [look.json] from the repo's root, after the floor's stills
                                                      (assets-src/rider/floor-proof.sh: out/work/rider/floor-r23/)

It reads look.json beside it (which take, which figure is which, the body's class in the plan's table, its
faults in words) and types no number of the game: the drawn length is the plan's table in src/data/plan-tables,
the pixels of one L are the floor still's own place.json, the danger colours and their line are the plan's tool
research/round6/tools/danger_check.py, read out of the tree by git.

IT PROVES BEFORE IT WRITES, on the pictures themselves: the take holds as many figures as look.json names; no
two keys are equal pixel for pixel; every figure laid on the floor is read back from the DRAWN patch (the patch
less the plain floor) and stands as tall as the one factor says, within a pixel. Where one does not hold it
stops with `NOT PROVEN` and writes nothing. The sheet's own picks, no number of the game, are the named values.
"""
import importlib.util, io, json, os, re, subprocess, sys, tempfile
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST = 3_000_000            # no proof over 3,000,000 B a file
QUALITY = 92                # the JPEG's quality
WIDE = 2400                 # the sheet's width
BIG = 3                     # the close look: 300 percent, nearest pixel
ALPHA_MIN, GAP_MIN = 24, 6  # paint is alpha over this; a figure of the take is paint that hangs together within this many px
SMALL = 0.05                # a piece under this share of the largest is no figure of its own
BESIDE_L = 1.3              # the first figure's feet stand this many L to the right of the knight's place
GAP_L = 0.25                # between two figures' boxes
ABOVE_L, BELOW_L, LEFT_L = 1.9, 0.6, 1.4   # the patch: L above and below the feet's line, L left of the knight
GREY = (128, 128, 128)
PAD = 6                     # the quarrel's box: the largest piece of the danger colour, grown by this many px of the cut
FLOOR = 'out/work/rider/floor-r23'
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')


def stop(why):
    print('NOT PROVEN: ' + why)
    sys.exit(1)


def git_file(path, rev='HEAD'):
    return subprocess.run(['git', '-C', ROOT, 'show', f'{rev}:{path}'], check=True, capture_output=True).stdout


def danger_tool():
    src = git_file('research/round6/tools/danger_check.py')
    f = tempfile.NamedTemporaryFile('wb', suffix='.py', delete=False)
    f.write(src); f.close()
    spec = importlib.util.spec_from_file_location('danger_check', f.name)
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)
    return mod


def drawn_length(class_name):
    t = json.load(open(os.path.join(ROOT, 'src/data/plan-tables/BALANCE-feel.json')))
    for tb in t['tables']:
        if 'Drawn length (L)' in tb['header'] and tb['header'][0] == 'Enemy class':
            at = tb['header'].index('Drawn length (L)')
            for row in tb['rows']:
                if row[0] == class_name:
                    return float(row[at])
    stop(f'the plan\'s table holds no class {class_name}')


def figures(im):
    """The figures of a take, left to right: the pieces of paint that hang together (grown by GAP_MIN px so a fleck
    stays with its figure). By pieces and not by empty columns: one figure's weapon may stand over the next one's
    boot in the same columns without touching it. Returns (box, picture with the others' paint cleared)."""
    px = np.asarray(im)
    a = px[..., 3] > ALPHA_MIN
    lab, n = ndimage.label(ndimage.binary_dilation(a, iterations=GAP_MIN // 2))
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    big = [i + 1 for i in range(n) if sizes[i] >= SMALL * sizes.max()]
    cx = {i: float(np.where((lab == i).any(0))[0].mean()) for i in big}
    big.sort(key=lambda i: cx[i])
    owner = {i: i for i in big}
    for i in range(1, n + 1):                                      # a small loose piece goes to the nearest figure
        if i not in owner:
            x = float(np.where((lab == i).any(0))[0].mean())
            owner[i] = min(big, key=lambda j: abs(cx[j] - x))
    out = []
    for i in big:
        m = np.isin(lab, [k for k, v in owner.items() if v == i]) & a
        ys, xs = np.where(m)
        box = (int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1)
        cut = px[box[1]:box[3], box[0]:box[2]].copy()
        cut[~m[box[1]:box[3], box[0]:box[2]]] = 0
        out.append((box, Image.fromarray(cut, 'RGBA')))
    return out


def trim(im):
    a = np.asarray(im)[..., 3] > ALPHA_MIN
    ys, xs = np.where(a)
    return im.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def scaled(im, f):
    w, h = max(1, round(im.width * f)), max(1, round(im.height * f))
    p = np.asarray(im).astype(float)
    p[..., :3] *= p[..., 3:4] / 255.0                         # the colour weighed by its cover, so no dark fringe
    q = [Image.fromarray(p[..., i].astype(np.float32), 'F').resize((w, h), Image.LANCZOS) for i in range(4)]
    q = np.stack([np.asarray(c) for c in q], -1)
    al = np.clip(q[..., 3:4], 0, 255)
    rgb = np.where(al > 0, q[..., :3] * 255.0 / np.maximum(al, 1e-6), 0)
    return Image.fromarray(np.clip(np.round(np.concatenate([rgb, al], -1)), 0, 255).astype(np.uint8), 'RGBA')


def helm_top(im, band):
    """The soldier's top: the highest paint in the share of the box's width that holds the helm and nothing over it."""
    a = np.asarray(im)[..., 3] > ALPHA_MIN
    x0, x1 = round(band[0] * im.width), round(band[1] * im.width)
    return int(np.where(a[:, x0:x1].any(1))[0][0])


def danger_of(tool, im, box_wanted):
    px = np.asarray(im)
    body = px[..., 3] > 127
    lab = tool.to_lab(px[..., :3].astype(float))
    d = np.min(np.stack([np.linalg.norm(lab - tool.DLAB[i], axis=-1) for i in range(len(tool.DANGER))]), 0)
    m = (d < tool.DE_WINDOW) & body
    box, inside = None, 0
    if box_wanted and m.any():
        lab_, n = ndimage.label(ndimage.binary_dilation(m, iterations=2))
        sizes = ndimage.sum(m, lab_, range(1, n + 1))
        ys, xs = np.where((lab_ == int(np.argmax(sizes)) + 1) & m)
        box = (max(0, int(xs.min()) - PAD), max(0, int(ys.min()) - PAD), min(im.width, int(xs.max()) + 1 + PAD), min(im.height, int(ys.max()) + 1 + PAD))
        inside = int(m[box[1]:box[3], box[0]:box[2]].sum())
    outside = int(m.sum()) - inside
    body_px = int(body.sum()) - (int(body[box[1]:box[3], box[0]:box[2]].sum()) if box else 0)
    return {'box': box, 'inside': inside, 'outside': outside, 'body': body_px, 'share': 100.0 * outside / body_px}


def wrap(draw, text, font, width):
    out = []
    for para in text.split('\n'):
        line = ''
        for word in para.split(' '):
            t = (line + ' ' + word).strip()
            if draw.textlength(t, font=font) <= width:
                line = t
            else:
                out.append(line); line = word
        out.append(line)
    return out


def main():
    look = json.load(open(os.path.join(HERE, sys.argv[1] if len(sys.argv) > 1 else 'look.json')))
    tool = danger_tool()
    approved = trim(Image.open(os.path.join(HERE, look['approved'])).convert('RGBA'))
    take = Image.open(os.path.join(HERE, look['take'])).convert('RGBA')
    found = figures(take)
    boxes = [b for b, _ in found]
    names = look['figures']
    if len(boxes) != len(names):
        stop(f'the take holds {len(boxes)} figures, look.json names {len(names)}')
    cuts = [c for _, c in found]
    overlap = [names[i] + ' / ' + names[i + 1] for i in range(len(boxes) - 1) if boxes[i][2] > boxes[i + 1][0]]
    cal = cuts[names.index('cal')]
    L = drawn_length(look['className'])
    band = look.get('soldierBand')
    bands = look.get('soldierBands', {})    # where a figure's helm stands at another share of its box (the horn low: a narrower box)
    length_px = approved.height - (helm_top(approved, band) if band else 0)   # what the drawn length measures on the approved figure
    cal_px = cal.height - (helm_top(cal, bands.get('cal', band)) if band else 0)                # the same measure on the take's cal
    s = length_px / cal_px                                              # the sheet's one factor: the cal's measure as long as the approved figure's
    place = json.load(open(os.path.join(ROOT, FLOOR, 'place.json')))
    px_l = place['plain'][0]['pxPerL']
    g = L * px_l / length_px                                            # the game's one factor, of the approved figure's pixels
    keys = [(n, c) for n, c in zip(names, cuts) if n != 'cal']
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            a, b = np.asarray(keys[i][1]), np.asarray(keys[j][1])
            if a.shape == b.shape and np.array_equal(a, b):
                stop(f'{keys[i][0]} and {keys[j][0]} are equal pixel for pixel')

    # the measures at the key's final cut size (the approved figure's own scale)
    at_cut = [('approved ' + look['label'], approved)] + [(n, scaled(c, s)) for n, c in zip(names, cuts)]
    rows = []
    feet = [b[3] for b in boxes]
    for (n, im), i in zip(at_cut, range(-1, len(cuts))):
        d = danger_of(tool, im, look['danger'] == 'quarrel')
        top = helm_top(im, bands.get(n, band)) if band else 0
        rows.append({'name': n, 'w': im.width, 'h': im.height, 'soldier': im.height - top, 'over': top,
                     'feetRow': None if i < 0 else feet[i], 'danger': d})
    base = rows[0]

    # the neighbour at the game's size (the Herald: the Boar Raider's first walk key, the bodies' builder's)
    lay = []
    nb = look.get('neighbour')
    if nb:
        part = json.loads(git_file(nb['part'] + '/part.json', nb['rev']))
        im = trim(Image.open(io.BytesIO(git_file(nb['part'] + '/' + nb['key'], nb['rev']))).convert('RGBA'))
        lay.append((nb['name'], im, drawn_length(nb['className']) * px_l / part['size']['px']))
    lay.append(('approved ' + look['label'], approved, g))
    lay += [(n.split(' ')[0], c, s * g) for n, c in keys]

    patches, read_back = [], []
    for k, where in enumerate(('palest', 'darkest')):
        still = Image.open(os.path.join(ROOT, FLOOR, f'plain-{k}.png')).convert('RGB')
        kx, ky = place['plain'][k]['x'], place['plain'][k]['y']
        x0, y0 = round(kx - LEFT_L * px_l), round(ky - ABOVE_L * px_l)
        w, h = WIDE // BIG, round((ABOVE_L + BELOW_L) * px_l)
        plain = still.crop((x0, y0, x0 + w, y0 + h))
        laid = plain.copy()
        x = round(kx + BESIDE_L * px_l) - x0
        slots = []
        for n, im, f in lay:
            small = scaled(im, f)
            laid.paste(small, (x, round(ky) - y0 - small.height), small)
            slots.append((n, x, small.width, small.height))
            x += small.width + round(GAP_L * px_l)
        if x > w:
            stop('the figures do not fit the patch')
        diff = np.abs(np.asarray(laid).astype(int) - np.asarray(plain).astype(int)).sum(-1) > 0
        for n, sx, sw, sh in slots:                                  # read back from the drawn patch, never from what was laid
            ys = np.where(diff[:, sx:sx + sw].any(1))[0]
            got = int(ys[-1] - ys[0] + 1) if len(ys) else 0
            read_back.append((where, n, got, sh))
            if abs(got - sh) > 1 or got == 0:
                stop(f'{n} on the {where} floor is read back {got} px tall, the factor says {sh}')
        lum = np.asarray(plain.convert('L'))
        patches.append((where, laid, slots, float(lum[:, round(BESIDE_L * px_l):].mean()), (round(kx), round(ky))))

    # ---- the sheet
    f_t, f_h, f_b, f_s = (ImageFont.truetype(BOLD, 40), ImageFont.truetype(BOLD, 28), ImageFont.truetype(FONT, 25), ImageFont.truetype(FONT, 21))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    M = 30
    head = [(f_t, look['title']), (f_b, STATUS), (f_b, look['says'])]
    head_lines = [(f, l) for f, t in head for l in wrap(probe, t, f, WIDE - 2 * M)]
    ap_w = round(approved.width * 1.08)
    tk = take.resize((WIDE - ap_w - 3 * M, round(take.height * (WIDE - ap_w - 3 * M) / take.width)), Image.LANCZOS)
    tk_s = tk.width / take.width
    ap = scaled(approved, tk_s / s)
    row1_h = max(tk.height, ap.height + 20)
    m = []                                                           # the measures, in lines
    kw = 'the soldier, helm to boots' if band else 'the figure, top to boots'
    m.append(f'ONE FACTOR. The drawn length is the plan\'s {look["className"]} row, {L:.2f} L (src/data/plan-tables/BALANCE-feel.json; game-plan/BALANCE-feel.md l.{look["planLine"]}), measured on {kw}: {length_px} px on the approved {look["label"]}. '
             f'At the wide window\'s {px_l:g} px a L that is {L * px_l:.1f} px: the game\'s factor {g:.5f} of the approved figure\'s pixels. The take\'s cal is {cal_px} px on the same measure: the sheet\'s factor {s:.5f}; every key is scaled by that one factor times the game\'s, none alone.')
    m.append('AT THE KEY\'S CUT SIZE (the approved figure\'s scale), width x height' + (', the soldier helm to boots, what rises over his helm' if band else '') + (', the danger colour inside the quarrel\'s box and outside it' if look['danger'] == 'quarrel' else ', the danger colour on the whole figure') + ':')
    for r in rows:
        d = r['danger']
        t = f'   {r["name"]}: {r["w"]} x {r["h"]} px'
        if band:
            t += f'; soldier {r["soldier"]} px ({100.0 * r["soldier"] / base["soldier"] - 100:+.1f} percent of the approved); {r["over"]} px over the helm'
        else:
            t += f' ({100.0 * r["h"] / base["h"] - 100:+.1f} percent of the approved height)'
        if look['danger'] == 'quarrel':
            ok_in = d['inside'] * 2 >= base['danger']['inside']
            t += f'; quarrel\'s box {d["inside"]} px ({"at least half of" if ok_in else "UNDER HALF OF"} the approved\'s {base["danger"]["inside"]}); outside it {d["outside"]} of {d["body"]} px, {d["share"]:.3f} percent ({"within" if d["share"] <= tool.MAX_PCT else "OVER"} the line of {tool.MAX_PCT:.2f})'
        else:
            t += f'; danger colour {d["outside"]} of {d["body"]} px, {d["share"]:.3f} percent ({"within" if d["share"] <= tool.MAX_PCT else "OVER"} the line of {tool.MAX_PCT:.2f})'
        if r['feetRow'] is not None:
            t += f'; feet at row {r["feetRow"]} of the take'
        m.append(t)
    m.append('READ BACK FROM THE DRAWN PATCHES (the patch less the plain floor), height in px, drawn / by the factor: ' + '; '.join(f'{w} {n} {got}/{sh}' for w, n, got, sh in read_back) + '. No two keys are equal pixel for pixel.')
    m.append('THE TAKE\'S GAPS: ' + ('no column is empty between ' + ', '.join(overlap) + ' (one figure\'s paint stands over the next one\'s in the same columns, not touching it): the figures are parted by pieces of paint that hang together, not by empty columns; the bodies\' cut-keys.py parts by empty columns and would join them.' if overlap else 'an empty column stands between every two figures.'))
    if band:
        over_px = base['over'] * g
        a = np.asarray(approved)[..., 3] > ALPHA_MIN
        bx1 = round(band[0] * approved.width)                         # the banner: the paint left of the helm's band
        b_rows = np.where(a[:, :bx1].any(1))[0]
        boots = a[round(approved.height * 0.94):, :]
        foot_x = float(np.where(boots.any(0))[0].mean())
        b_top = (approved.height - int(b_rows[0])) * g
        nbL = drawn_length(nb['className']) if nb else 0
        m.append(f'WHAT RISES OVER HIM, at the game\'s size in the wide window ({px_l:g} px a L): the soldier stands {L * px_l:.1f} px; the key\'s box is {approved.height * g:.1f} px tall, so the horn\'s rim and the banner add {over_px:.1f} px ({over_px / px_l:.2f} L) to the top of the box; the banner alone (pole and feather) tops out {b_top:.1f} px over his feet, {b_top - L * px_l:.1f} px over his helm, '
                 f'and its cloth reaches {foot_x * g:.1f} px ({foot_x * g / px_l:.2f} L) behind the middle of his feet. On the take\'s keys the top of the box is ' + ' to '.join(f'{v * g:.1f}' for v in (min(r['over'] for r in rows[2:]), max(r['over'] for r in rows[2:]))) + f' px over the helm, less than the approved figure\'s {over_px:.1f}. A NEIGHBOUR\'S HEALTH MARK: kit/REQUESTS.md R12 lays a mark\'s lower side above its body\'s drawn height (STATED there; whether a plain regular carries a mark is UNKNOWN to me, R12 names elites, giants and bosses). '
                 f'A {nb["name"]} ({nbL:.2f} L, {nbL * px_l:.1f} px) standing at his back on the same line would carry it from {nbL * px_l:.1f} px over the feet: the banner\'s cloth hangs from {b_top:.1f} px down, so YES, the cloth lies behind such a mark (marks are laid over the bodies, R38: the mark is not hidden, the cloth is crossed by it). A second Herald\'s mark ({L * px_l:.1f} px up) is reached by the top {b_top - L * px_l:.1f} px of the pole and by the horn\'s rim.')
    m.append('HOW IT IS LAID: the floor is the game\'s own page (land 1, level 1, the rider\'s floor stills of RIDER 23, no enemies); the painted knight stands at his place; each figure\'s boots rest on his feet\'s line, '
             f'the first {BESIDE_L:g} L to his right; scaled with a Lanczos filter on colour weighed by cover (the pack\'s own filter is the sheets\' builder\'s and may differ); no cast shadow, no rim, no squash: those are code and come after the keys. '
             + ' '.join(f'The {w} place is the knight at ({p[0]}, {p[1]}) of the wide still, mean lightness of the patch {l:.0f} of 255.' for w, _, _, l, p in patches))
    m_lines = [l for t in m for l in wrap(probe, t, f_s, WIDE - 2 * M)]
    f_lines = wrap(probe, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + look['faults'], f_b, WIDE - 2 * M)
    ph = patches[0][1].height
    H = (M + sum(f.size + 10 for f, _ in head_lines) + 20 + 40 + row1_h + 70 + 2 * (44 + ph * BIG + 50) + 44 + ph + 30
         + len(m_lines) * 28 + 30 + len(f_lines) * 33 + M)
    sheet = Image.new('RGB', (WIDE, H), (24, 24, 28))
    d = ImageDraw.Draw(sheet)
    y = M
    take_no = re.match(r't(\d+)_', os.path.basename(look['take'])).group(1)
    for f, l in head_lines:
        d.text((M, y), l, font=f, fill=(240, 236, 224) if f is f_t else (205, 205, 205)); y += f.size + 10
    y += 20
    d.text((M, y), f'THE APPROVED {look["label"]} (left, at the take\'s scale) AND TAKE {take_no} WHOLE, as the tool returned it ({take.width}x{take.height}, shown at {100 * tk_s:.0f} percent on mid grey)', font=f_h, fill=(240, 200, 120)); y += 40
    d.rectangle((M, y, M + ap_w, y + row1_h), fill=GREY)
    d.rectangle((2 * M + ap_w, y, 2 * M + ap_w + tk.width, y + row1_h), fill=GREY)
    cal_box = boxes[names.index('cal')]
    sheet.paste(ap, (M + (ap_w - ap.width) // 2, y + round(cal_box[3] * tk_s) - ap.height), ap)
    sheet.paste(tk, (2 * M + ap_w, y), tk)
    if band:   # the helm's top as measured, drawn on each figure of the take: the measure can be checked by eye
        for n, b, c in zip(names, boxes, cuts):
            bd = bands.get(n, band)
            hy = y + round((b[1] + helm_top(c, bd)) * tk_s)
            d.line([(2 * M + ap_w + round((b[0] + bd[0] * c.width) * tk_s), hy), (2 * M + ap_w + round((b[0] + bd[1] * c.width) * tk_s), hy)], fill=(120, 230, 255), width=2)
    y += row1_h + 6
    d.text((M + 6, y), 'approved ' + look['label'], font=f_s, fill=(220, 220, 220))
    for n, b in zip(names, boxes):
        d.text((2 * M + ap_w + round(b[0] * tk_s), y), ('cal: the copy asked, no key' if n == 'cal' else n), font=f_s, fill=(220, 220, 220))
    y += 64
    for where, laid, slots, lum, p in patches:
        d.text((M, y), f'THE {where.upper()} PLACE OF LAND 1\'S FLOOR, {100 * BIG} percent (nearest pixel) of the game\'s size in the wide window', font=f_h, fill=(240, 200, 120)); y += 44
        big = laid.resize((laid.width * BIG, laid.height * BIG), Image.NEAREST)
        sheet.paste(big, (0, y)); y += big.height + 4
        d.text((M, y), 'the painted knight', font=f_s, fill=(220, 220, 220))
        for n, sx, sw, sh in slots:
            d.text((sx * BIG, y), n, font=f_s, fill=(220, 220, 220))
        y += 46
    d.text((M, y), 'THE SAME TWO PATCHES AT 100 PERCENT: the size of the game (palest, darkest)', font=f_h, fill=(240, 200, 120)); y += 44
    x = M
    for where, laid, slots, lum, p in patches:
        sheet.paste(laid, (x, y)); x += laid.width + M
    y += ph + 30
    for l in m_lines:
        d.text((M, y), l, font=f_s, fill=(200, 200, 200)); y += 28
    y += 30
    for l in f_lines:
        d.text((M, y), l, font=f_b, fill=(240, 236, 224)); y += 33
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    q = QUALITY
    while True:
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= MOST:
            break
        q -= 2
    name = f'Dusk Knight - {look["what"]} - {WIDE}x{H}.jpg'
    open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
    json.dump({'sheet': name, 'bytes': buf.tell(), 'quality': q, 'sheetFactor': s, 'gameFactor': g, 'L': L, 'pxPerL': px_l, 'lengthPx': length_px,
               'figures': [{k: v for k, v in r.items()} for r in rows], 'readBack': read_back, 'takeBoxes': boxes},
              open(os.path.join(HERE, 'proof', look.get('measures', 'look-sheet.json')), 'w'), indent=1)
    print(name, buf.tell(), 'B, quality', q)
    for l in m:
        print(l)


if __name__ == '__main__':
    main()
