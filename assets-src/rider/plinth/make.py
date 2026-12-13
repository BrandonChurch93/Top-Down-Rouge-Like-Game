#!/usr/bin/env python3
"""The knight on the plinth of the Loadout (the mapper's row O1501; the lead's ruling of Dec 5, 2026, 9:22 AM MT).

Run: python3 assets-src/rider/plinth/make.py            (the picture and its facts)
     UI6_2=/tmp/ref/UI6-2.png python3 assets-src/rider/plinth/make.py --proof      (and the proof sheet)

WHAT IT MAKES: knight-plinth.png, ONE transparent picture of the knight on the Destrier at THE HALT (the rig's
first halt key, the cape hanging, the tail turned as the halt turns it), laid from the keys of assets-src/rider and
assets-src/mount-destrier by rigdraw.py, which lays the layers as src/world/rider/index.ts does. No take: nothing
is drawn that the keys do not hold. He looks to the right; his other side is the binder's mirror of this file.

HOW IT IS LAID: at the mount part's own pixels a L (part.json, size), so the horse's key is not enlarged; the
knight's key, drawn larger, is shrunk to it as in play. The picture is cut tight: his hooves on its bottom row,
the middle of his hooves on its middle column (it is as wide to the left of them as to the right), so a binder
that sets the picture's bottom middle on the bottom middle of the layout's box stands him on the stone.

THE FIT (the lead, 9:22 AM): "the picture is NEVER LAID ABOVE ITS OWN SIZE (the binder caps the fit at 1)".
plinth.json gives, for each of the four windows, the layout's box in device pixels and the scale that fit gives.

THE SHADE (the lead, Dec 5, 2026, 9:30 AM MT: "by the script, ONE soft dark contact shade under the hooves, lying on
the stones top alone (never past the stones rim, never under the lance or the cape), the same in the mirror"): one
soft dark ellipse under him, in the picture itself, so the mirror carries it. Its colour and its width are the
field's contact shadow's, read by name (src/world/bodies/plan-lines.json: contact_shadow_rgb, contact_shadow_w_L).
Its height is NOT the field's: it is as flat as the stone's top (stone.json, the marks of the kit's plinth), since
the stone is seen far flatter than the field's ground. Its strength and its soft edge are NOT the field's either:
those were tried first and did not read on the kit's pale stone; they are PICKS in stone.json (shade). Its middle
is on the hooves' middle column and on the mean row of the hooves' undersides. It reaches a few rows under the
lowest hoof, so the picture is that much taller than him and his lowest hoof is on the row plinth.json names
(hoovesRow), no longer on the bottom row. The script STOPS if a pixel of the shade leaves the stone's top in one of
the four windows, or lies left or right of the horse's own key (so none is under the lance's point or the cape).
`--no-shade` cuts the picture without it (PLINTH 1's picture).

PICKS of this file: no outline pair is laid (the dark edge is for the floors; the Loadout's page is dark and the
approved UI6-2 shows none); HOOVES_SHARE, the lowest share of the horse's key in which its hooves are looked for;
the shade's middle row (the mean of the hooves' undersides), its flatness (the stone's top's), and its strength and
soft edge (stone.json, shade).

The proof sheet lays the kit's own plinth (public/assets/ui/kit/plinth.webp, read, never written) and the picture
in the boxes of the four layouts at each window's own pixels, the right side beside the mirror, PROVES that the
two differ, and sets the approved UI6-2 beside the wide window. Its words are in sheet.json.
"""
import glob, hashlib, json, os, sys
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
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..'))
import rigdraw  # noqa: E402

OUT = 'knight-plinth.png'
PREVIEW, PLINTH = 'preview rider, mount and weapon', 'plinth'
FAMILIES = {'computer': 'wide', 'ipad': 'ipad', 'upright_phone': 'phoneUpright', 'sideways_phone': 'phoneSideways'}   # the layouts' shape -> config/showcase.json, windows
LAYOUT = 'src/ui/layouts/loadout/save_a_{}.json'
STONE = json.load(open(os.path.join(HERE, 'stone.json')))
KIT_PLINTH = STONE['file']
LINES = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']
HOOVES_SHARE = 0.04
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
QUALITY, MOST = 92, 3_000_000


def stop(why):
    raise SystemExit('plinth: ' + why)


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lay(px):
    """The halt on a canvas far larger than him, his pivot in its middle."""
    state = rigdraw.RIG['halt'][0]
    c = Image.new('RGBA', (int(px * 6), int(px * 5)), (0, 0, 0, 0))
    pivot = (c.width // 2, c.height // 2)
    rigdraw.rig(c, pivot, px, state, edge=False, tail_rot=rigdraw.RIG['haltTurn']['tail'], hang=True)
    horse = Image.new('RGBA', c.size, (0, 0, 0, 0))
    rigdraw.layer(horse, pivot, px, f'mount-destrier/horse-{state}', (0, 0))
    return state, c, horse


def shade_of(size, mid, row, px):
    """The shade on a canvas of `size`: an ellipse about (mid, row), the field's contact shadow made as flat as the stone's top."""
    v = lambda n: LINES[n]['value']
    top = STONE['top']
    flat = (top['b'] * STONE['size'][1]) / (top['a'] * STONE['size'][0])
    w = v('contact_shadow_w_L') * px
    h = w * flat
    ys, xs = np.mgrid[0:size[1], 0:size[0]]
    r = np.sqrt(((xs + 0.5 - mid) / (w / 2)) ** 2 + ((ys + 0.5 - row) / (h / 2)) ** 2)
    a = np.clip((1 - r) / STONE['shade']['featherShare'], 0, 1) * STONE['shade']['alphaPct'] / 100
    sh = np.zeros((size[1], size[0], 4), np.uint8)
    sh[..., :3] = [int(v('contact_shadow_rgb').lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    sh[..., 3] = np.round(a * 255)
    return Image.fromarray(sh, 'RGBA'), w, h


def picture(shade=True):
    part = rigdraw.PARTS['mount-destrier']
    px = part['size']['px'] / part['size']['L']
    state, c, horse = lay(px)
    a = np.array(c)[..., 3] > 0
    ys, xs = np.where(a)
    top, bottom = int(ys.min()), int(ys.max())
    h = np.array(horse)[..., 3] > 0
    hy, hx = np.where(h)
    if int(hy.max()) != bottom:
        stop('something of him hangs lower than the horse\'s hooves')
    rows = int(HOOVES_SHARE * (hy.max() - hy.min())) + 1
    low = hy > hy.max() - rows
    mid = (int(hx[low].min()) + int(hx[low].max()) + 1) / 2
    half = int(np.ceil(max(mid - xs.min(), xs.max() + 1 - mid))) + 1      # one clear column each side
    x0 = int(round(mid)) - half
    # the hooves' undersides: the lowest inked row of each column of the horse that is inked in the hooves' rows
    cols = np.unique(hx[low])
    under = np.array([hy[hx == x].max() for x in cols])
    ground = float(under.mean()) + 1
    sh, w, h = shade_of(c.size, mid, ground, px)
    sa = np.array(sh)[..., 3] > 0
    sy, sx = np.where(sa)
    if sx.min() < hx.min() or sx.max() > hx.max():
        stop('the shade lies left or right of the horse\'s own key')
    below = max(0, int(sy.max()) - bottom) + 1                              # the rows of shade under the lowest hoof, and one clear row
    box = (x0, top - 1, x0 + 2 * half, bottom + 1 + below)                 # one clear row over the plume
    plain = c.crop(box)
    laid = Image.new('RGBA', c.size, (0, 0, 0, 0))
    laid.alpha_composite(sh); laid.alpha_composite(c)
    out = laid.crop(box) if shade else plain
    # the hooves as a reader of the finished picture can find them, where the shade's soft pixels lie among their
    # soft edge: what is wholly solid in the hooves' rows
    solid = np.array(c)[..., 3] == 255
    qy, qx = np.where(solid & (np.arange(c.size[1])[:, None] > hy.max() - rows))
    facts = dict(hoovesRow=bottom - (top - 1), hoovesRows=rows, hoovesMiddleX=mid - x0,
                 hoovesSolid=dict(row=int(qy.max()) - (top - 1), middleX=(int(qx.min()) + int(qx.max()) + 1) / 2 - x0),
                 shade=dict(laid=shade, middle=[mid - x0, ground - (top - 1)], widthPx=w, heightPx=h, box=[int(sx.min()) - x0, int(sy.min()) - (top - 1), int(sx.max()) + 1 - x0, int(sy.max()) + 1 - (top - 1)],
                            horseColumns=[int(hx.min()) - x0, int(hx.max()) + 1 - x0]))
    return state, px, out, plain, sh.crop(box), facts


def on_stone(w, size, sh):
    """Every pixel of the shade, laid in a window by the capped fit, inside the stone's top (stone.json)? Returns the count outside."""
    bx, by, bw, bh = w['boxPx']; px_, py, pw, ph = w['plinthPx']
    k = w['scale']
    ys, xs = np.where(np.array(sh)[..., 3] > 0)
    X = bx + bw / 2 + (xs + 0.5 - size[0] / 2) * k
    Y = by + bh - (size[1] - ys - 0.5) * k
    t = STONE['top']
    r = ((X - (px_ + t['cx'] * pw)) / (t['a'] * pw)) ** 2 + ((Y - (py + t['cy'] * ph)) / (t['b'] * ph)) ** 2
    return int((r > 1).sum())


def windows(size):
    shapes = json.load(open(os.path.join(ROOT, 'src/data/ui/rules.json')))['shapes']
    wins = json.load(open(os.path.join(ROOT, 'config/showcase.json')))['windows']
    rec = {}
    for family, window in FAMILIES.items():
        rel = LAYOUT.format(family)
        els = {el['name']: el for el in json.load(open(os.path.join(ROOT, rel)))['elements']}
        k = shapes[family]['px_per_pt']
        box = [v * k for v in els[PREVIEW]['box']]
        rec[family] = dict(layout=rel, window=wins[window]['name'], windowPx=[wins[window]['width'], wins[window]['height']], boxPx=box,
                           plinthPx=[v * k for v in els[PLINTH]['box']], scale=min(1, box[2] / size[0], box[3] / size[1]))
    return rec


def scaled(im, k):
    if k == 1:
        return im
    size = (max(1, round(im.width * k)), max(1, round(im.height * k)))
    pm = np.array(im).astype(np.float32)
    pm[..., :3] *= pm[..., 3:4] / 255
    r = np.array(Image.fromarray(np.clip(pm, 0, 255).astype(np.uint8), 'RGBA').resize(size, Image.LANCZOS if k < 1 else Image.BICUBIC)).astype(np.float32)
    al = np.maximum(r[..., 3:4], 1)
    r[..., :3] = np.clip(r[..., :3] * 255 / al, 0, 255)
    return Image.fromarray(r.astype(np.uint8), 'RGBA')


def cell(w, fig, k, ground, mirror, pad):
    """The part of a window round the plinth, at the window's own pixels: the page's ground, the kit's plinth in its
    box, the picture at scale k with its bottom middle on the bottom middle of its box."""
    bx, by, bw, bh = w['boxPx']; px_, py, pw, ph = w['plinthPx']
    x0, y0 = min(bx, px_) - pad, by - pad
    x1, y1 = max(bx + bw, px_ + pw) + pad, py + ph + pad
    im = Image.new('RGBA', (round(x1 - x0), round(y1 - y0)), ground + (255,))
    stone = Image.open(os.path.join(ROOT, KIT_PLINTH)).convert('RGBA').resize((round(pw), round(ph)), Image.LANCZOS)
    im.alpha_composite(stone, (round(px_ - x0), round(py - y0)))
    f = scaled(fig.transpose(Image.FLIP_LEFT_RIGHT) if mirror else fig, k)
    im.alpha_composite(f, (round(bx + bw / 2 - x0 - f.width / 2), round(by + bh - y0) - f.height))
    return im.convert('RGB')


def wrap(d, text, font, width):
    out, line = [], ''
    for word in text.split():
        t = (line + ' ' + word).strip()
        if d.textlength(t, font=font) <= width or not line:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def proof(fig, facts):
    words = json.load(open(os.path.join(HERE, 'sheet.json')))
    src = os.environ.get('UI6_2', '/tmp/ref/UI6-2.png')
    if not os.path.exists(src):
        stop(f'{src}: fetch the approved picture first (git show "HEAD:{words["approved"]["file"]}" > {src})')
    ap = Image.open(src).convert('RGB')
    wide = facts['windows']['computer']
    ap_k = wide['windowPx'][0] / ap.width
    crop = ap.crop(words['approved']['crop'])
    crop = crop.resize((round(crop.width * ap_k), round(crop.height * ap_k)), Image.LANCZOS)
    g = np.array(ap.crop(words['approved']['ground'])).reshape(-1, 3)
    ground = tuple(int(v) for v in np.median(g, 0))
    PAD = 28
    rows, rec = [], {}
    for family, w in facts['windows'].items():
        right, left = cell(w, fig, w['scale'], ground, False, PAD), cell(w, fig, w['scale'], ground, True, PAD)
        differ = int((np.abs(np.asarray(right).astype(int) - np.asarray(left).astype(int)).sum(-1) > 24).sum())
        if differ == 0:
            stop(f'{family}: his right side and its mirror do not differ')
        cells = [(f'{w["window"]}, {w["windowPx"][0]}x{w["windowPx"][1]}: his right side, laid at {w["scale"]:.3f} of his own size', right),
                 (f'{w["window"]}: the mirror (the other arrow), {differ} px differ', left)]
        rec[family] = dict(pxThatDiffer=differ, scale=w['scale'], cellPx=list(right.size))
        if w['scale'] == 1:
            over = min(w['boxPx'][2] / fig.width, w['boxPx'][3] / fig.height)
            big = cell(w, fig, over, ground, False, PAD)
            d2 = int((np.abs(np.asarray(right).astype(int) - np.asarray(big).astype(int)).sum(-1) > 24).sum())
            if d2 == 0:
                stop(f'{family}: the capped and the uncapped fit do not differ')
            cells.append((f'{w["window"]}: NOT BUILT, the fit with no cap, enlarged {over:.3f} to fill his box, {d2} px differ from the first', big))
            rec[family].update(uncapped=over, pxThatDifferUncapped=d2)
        if family == 'computer':
            cells.insert(0, (f'The approved UI6-2, its plinth at the wide window\'s size ({ap_k:.3f} of the picture)', crop))
        rows.append(cells)
    f_t, f_b, f_s = ImageFont.truetype(BOLD, 30), ImageFont.truetype(FONT, 18), ImageFont.truetype(FONT, 15)
    M = 24
    # the two phones share a row
    rows = [rows[0], rows[1], rows[2] + rows[3]]
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    auto = (f"MEASURED by make.py: the picture is {fig.width}x{fig.height} px, the horse at {facts['pxPerL']:g} px a L (the mount part's own size, no key enlarged), the rig's key {facts['state']}, the cape hanging; "
            f"every cell is the window's own pixels at 100 percent, the kit's plinth and the picture in the boxes of {LAYOUT.format('<shape>')}, the picture's bottom middle on its box's bottom middle. "
            "In each pair the two stills were compared and differ by the count named. The page's ground is the median colour of a patch of the approved UI6-2; nothing else of the page is drawn.")
    head = [(f_t, words['title']), (f_b, STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    H = hh + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    y += M // 2
    for r in rows:
        x = M
        for label, im in r:
            d.text((x, y), wrap(probe, label, f_s, im.width)[0], font=f_s, fill=(236, 232, 220))
            sheet.paste(im, (x, y + 24)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    os.makedirs(os.path.join(HERE, '..', 'proof'), exist_ok=True)
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    for old in glob.glob(os.path.join(HERE, '..', 'proof', f'Dusk Knight - {words["file"]} - *.jpg')):
        _removes_nothing(old)
    out = os.path.join(HERE, '..', 'proof', name)
    sheet.save(out, quality=QUALITY)
    if os.path.getsize(out) > MOST:
        stop(f'the sheet is {os.path.getsize(out)} B')
    rec = dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), picture=facts['sha256'], ground=list(ground), windows=rec)
    with open(os.path.join(HERE, 'proof.json'), 'w') as f:
        json.dump(rec, f, indent=1); f.write('\n')
    print(name, os.path.getsize(out), 'B')
    for family, r in rec['windows'].items():
        print(f'  {family:15s} scale {r["scale"]:.3f}  right against mirror: {r["pxThatDiffer"]} px differ' + (f'; capped against uncapped ({r["uncapped"]:.3f}): {r["pxThatDifferUncapped"]} px differ' if 'uncapped' in r else ''))


def shade_proof(fig, plain, facts):
    """The second look (the lead, Dec 5, 9:30 AM MT): with and without the shade in the wide window and on the upright
    phone, at 100 percent and at 300 percent of the hooves. The two pictures are the same canvas, so nothing but the
    shade differs; the script stops if it does not, or if a pair is equal."""
    words = json.load(open(os.path.join(HERE, 'sheet.json')))['shade']
    src = os.environ.get('UI6_2', '/tmp/ref/UI6-2.png')
    if not os.path.exists(src):
        stop(f'{src}: fetch the approved picture first')
    marks = json.load(open(os.path.join(HERE, 'sheet.json')))['approved']
    g = np.array(Image.open(src).convert('RGB').crop(marks['ground'])).reshape(-1, 3)
    ground = tuple(int(v) for v in np.median(g, 0))
    if not facts['shade']['laid']:
        stop('the picture was cut with --no-shade: there is nothing to set beside it')
    fa, pa = np.asarray(fig).astype(int), np.asarray(plain).astype(int)
    solid = pa[..., 3] == 255
    if (fa[solid] != pa[solid]).any():
        stop('the shade changed a pixel of him')
    PAD, BIG = 28, words['big']
    rows, rec = [], {}
    for family in words['families']:
        w = facts['windows'][family]
        off, on = cell(w, plain, w['scale'], ground, False, PAD), cell(w, fig, w['scale'], ground, False, PAD)
        d = np.abs(np.asarray(off).astype(int) - np.asarray(on).astype(int)).sum(-1) > 0
        if not d.any():
            stop(f'{family}: with and without the shade do not differ')
        dy, dx = np.where(d)
        # the hooves: the shade's box in the cell, with as much room round it as it is tall
        m = int(dy.max() - dy.min() + 1)
        box = (max(0, int(dx.min()) - m), max(0, int(dy.min()) - 2 * m), min(on.width, int(dx.max()) + 1 + m), min(on.height, int(dy.max()) + 1 + m))
        big = lambda im: im.crop(box).resize(((box[2] - box[0]) * BIG, (box[3] - box[1]) * BIG), Image.NEAREST)
        dark = float((np.asarray(off).astype(int).sum(-1)[d] - np.asarray(on).astype(int).sum(-1)[d]).max()) / 3
        rec[family] = dict(pxThatDiffer=int(d.sum()), differBox=[int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1], deepestDarkening=round(dark, 1), scale=w['scale'], offTheStone=w['shadeOffTheStone'])
        rows.append([(f'{w["window"]}, 100 percent: WITHOUT the shade', off), (f'{w["window"]}, 100 percent: WITH the shade, {int(d.sum())} px differ, the darkest by {dark:.0f} of 255', on)])
        rows.append([(f'{w["window"]}, the hooves at {BIG}00 percent, nearest pixel: WITHOUT', big(off)), (f'{w["window"]}, the hooves at {BIG}00 percent: WITH', big(on))])
    f_t, f_b, f_s = ImageFont.truetype(BOLD, 30), ImageFont.truetype(FONT, 18), ImageFont.truetype(FONT, 15)
    M = 24
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    sh = facts['shade']
    auto = (f"MEASURED by make.py: the shade is one ellipse {sh['widthPx']:.1f}x{sh['heightPx']:.1f} px at his own size, its middle on the hooves' middle column and on the mean row of the hooves' undersides; "
            f"its colour and width are the field's contact shadow's, read by name; its height is the stone's top's flatness, its strength ({STONE['shade']['alphaPct']} percent at its middle) and its soft edge are the painter's picks (stone.json). "
            "In all four windows 0 px of it lie off the stone's top, and none left or right of the horse's own key; no solid pixel of him changed. "
            "The page's ground is the median colour of a patch of the approved UI6-2; the stone is the kit's plinth; nothing else of the page is drawn.")
    head = [(f_t, words['title']), (f_b, STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(f, l) for f, t in head for l in wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    H = hh + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26))
    d = ImageDraw.Draw(sheet); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    y += M // 2
    for r in rows:
        x = M
        for label, im in r:
            d.text((x, y), wrap(probe, label, f_s, max(im.width, 400))[0], font=f_s, fill=(236, 232, 220))
            sheet.paste(im, (x, y + 24)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    for old in glob.glob(os.path.join(HERE, '..', 'proof', f'Dusk Knight - {words["file"]} - *.jpg')):
        _removes_nothing(old)
    out = os.path.join(HERE, '..', 'proof', name)
    sheet.save(out, quality=QUALITY)
    if os.path.getsize(out) > MOST:
        stop(f'the sheet is {os.path.getsize(out)} B')
    with open(os.path.join(HERE, 'shade-proof.json'), 'w') as f:
        json.dump(dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), picture=facts['sha256'], ground=list(ground), windows=rec), f, indent=1); f.write('\n')
    print(name, os.path.getsize(out), 'B')
    for family, r in rec.items():
        print(f'  {family:15s} with against without: {r["pxThatDiffer"]} px differ, the darkest by {r["deepestDarkening"]} of 255; off the stone {r["offTheStone"]} px')


def main():
    state, px, fig, plain, sh, more = picture('--no-shade' not in sys.argv)
    path = os.path.join(HERE, OUT)
    fig.save(path, optimize=True)
    keys = {}
    used = [f'mount-destrier/{rigdraw.RIG["tail"][0]}', f'mount-destrier/horse-{state}', f'mount-destrier/{rigdraw.RIG["mane"][0]}', f'rider/{rigdraw.RIG["capeHang"][0]}', 'rider/knight']
    for name in used:
        file = rigdraw._frames[name][0]
        keys[os.path.relpath(file, ROOT)] = sha(file)
    facts = dict(file=OUT, width=fig.width, height=fig.height, sha256=sha(path), pxPerL=px, state=state, capeHangs=True, outlinePair=False,
                 looks='right', **more, keys=keys, windows=windows(fig.size))
    for family, w in facts['windows'].items():
        out = on_stone(w, fig.size, sh)
        if out:
            stop(f'{family}: {out} px of the shade lie off the stone\'s top')
        w['shadeOffTheStone'] = out
    with open(os.path.join(HERE, 'plinth.json'), 'w') as f:
        json.dump(facts, f, indent=1); f.write('\n')
    print(f'{OUT}: {fig.width}x{fig.height} px, {os.path.getsize(path)} B, the horse at {px:g} px a L, the hooves\' middle on column {more["hoovesMiddleX"]:g}, the lowest hoof on row {more["hoovesRow"]}; '
          f'the shade {"laid" if more["shade"]["laid"] else "NOT laid"}: {more["shade"]["widthPx"]:.1f}x{more["shade"]["heightPx"]:.1f} px, box {more["shade"]["box"]}, on the stone\'s top in all four windows')
    for family, w in facts['windows'].items():
        print(f'  {family:15s} box {w["boxPx"][2]:g}x{w["boxPx"][3]:g} px  laid at {w["scale"]:.3f}')
    if '--proof' in sys.argv:
        proof(fig, facts)
    if '--shade-proof' in sys.argv:
        shade_proof(fig, plain, facts)


if __name__ == '__main__':
    main()
