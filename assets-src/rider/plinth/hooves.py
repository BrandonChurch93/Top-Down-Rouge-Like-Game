#!/usr/bin/env python3
"""The knight on the Loadout's plinth, THE SHADE LAID UNDER EACH HOOF (the keeper's row O1570 (4); the lead's kp21
of Dec 10, 2026, 4:45 AM MT and kp24 of 6:37 AM MT). A WORKING PICTURE BESIDE THE PICTURE IT WOULD REPLACE.

Run: python3 assets-src/rider/plinth/hooves.py              (the picture and its facts)
     python3 assets-src/rider/plinth/hooves.py --sheet      (and the sheet beside the picture it would replace)

THE FAULT (its painter's own, Dec 5, 2026, the words of make.py's sheet): `the shade is one ellipse, darkest between
the four hooves and not under each hoof: at 300 percent it can read as a stain on the stone rather than his shade`.

THE CURE, BY CODE, NO TAKE: the same picture as make.py lays (the same keys, the same canvas, the same box, not one
pixel of him changed), with another shade under him:
  1. THE POOL: make.py's own ellipse (its middle, its width, its flatness, its colour and its soft edge, all read
     through make.py and never typed here), at the strength hooves.json names (`pool.alphaPct`), paler than today's.
  2. A SHADE UNDER EACH HOOF: the horse's own key is read in its hooves' rows (make.py's HOOVES_SHARE); each run of
     inked columns there is a hoof, read again in its own lowest rows (the far hooves stand higher); the script
     stops if it does not find four, or if two run into each other. Under each one an ellipse as flat as
     the stone's top, broader than the hoof by `hoof.widthOver`, its middle `hoof.dropPx` under the hoof's underside,
     at `hoof.alphaPct`, fading over `hoof.featherShare` of its half height.
  3. THE TWO ARE JOINED BY THE STRONGER at each pixel, never added: darkest where a hoof stands, palest between.
The script STOPS as make.py does: if a pixel of the shade leaves the stone's top in one of the four windows, or lies
left or right of the horse's own key, or if a pixel of him that is wholly solid with no shade laid differs; and if the
picture is not as large as knight-plinth.png, or knight-plinth.png is no longer the file plinth.json names.

IT WRITES knight-plinth-hooves.png and plinth-hooves.json (what it found and laid). knight-plinth.png, plinth.json and
stone.json are READ and never written: the pack (the sheets' builder's) holds knight-plinth.png until the look is ruled.

THE SHEET (--sheet): the wide window and the upright phone, the kit's plinth under him as make.py's cell lays it, at
100 percent and the hooves at 300 percent, AS IT IS beside AS CUT. The page's ground is the one make.py measured on
the approved UI6-2 (shade-proof.json, `ground`), read from that record: no reference is fetched. The script PROVES
that the two stills differ in each window before it writes, and writes how many px differ.

PICKS: hooves.json (the five numbers of the two shades); below: HOOF_GAP, the columns with no ink inside one hoof's
run; PAD, the room round the plinth in a cell (make.py's).
"""
import glob, hashlib, importlib.util, json, os, sys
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
_s = importlib.util.spec_from_file_location('plinth_make', os.path.join(HERE, 'make.py'))
MK = importlib.util.module_from_spec(_s); _s.loader.exec_module(MK)
PICKS = json.load(open(os.path.join(HERE, 'hooves.json')))
OUT = PICKS['file']
FOUR = 4            # the hooves of a horse
HOOF_GAP = 2        # columns with no ink inside one hoof's run in the hooves' rows (PICK: its soft underside; the nearest two hooves stand further apart)
PAD = 28            # the room round the plinth in a cell of the sheet, px (make.py's own for its shade sheet)


def stop(why):
    raise SystemExit('plinth hooves: ' + why)


def ellipse(size, cx, cy, w, h, feather, alpha_pct):
    """A soft flat ellipse's alpha (0 to 1) on a canvas of `size`, as make.py's shade_of reckons it."""
    ys, xs = np.mgrid[0:size[1], 0:size[0]]
    r = np.sqrt(((xs + 0.5 - cx) / (w / 2)) ** 2 + ((ys + 0.5 - cy) / (h / 2)) ** 2)
    return np.clip((1 - r) / feather, 0, 1) * alpha_pct / 100


def picture():
    was = json.load(open(os.path.join(HERE, 'plinth.json')))
    if MK.sha(os.path.join(HERE, was['file'])) != was['sha256']:
        stop(f"{was['file']} is not the file plinth.json names")
    state, px, fig, plain, _, facts = MK.picture(True)
    if hashlib.sha256(fig.tobytes()).hexdigest() != hashlib.sha256(Image.open(os.path.join(HERE, was['file'])).convert('RGBA').tobytes()).hexdigest():
        stop(f"make.py no longer lays {was['file']} as it lies: the keys have moved; run make.py first and say so")
    # the horse's own key on the picture's canvas: laid as make.py lays it, cut by the box the facts give
    _, c, horse = MK.lay(px)
    hy, hx = np.where(np.array(horse)[..., 3] > 0)
    bottom = int(hy.max())
    rows = int(MK.HOOVES_SHARE * (hy.max() - hy.min())) + 1
    low = hy > bottom - rows
    mid = (int(hx[low].min()) + int(hx[low].max()) + 1) / 2
    x0, y0 = mid - facts['hoovesMiddleX'], bottom - facts['hoovesRow']
    if x0 != int(x0) or rows != facts['hoovesRows']:
        stop('the hooves are not where make.py\'s facts put them')
    x0 = int(x0)
    # the hooves: runs of inked columns in the hooves' rows, a gap of HOOF_GAP columns or fewer inside a hoof (its
    # soft underside); the far hooves stand higher and show less of themselves there, so each is then read again in
    # ITS OWN lowest rows (as many as the hooves' rows), outward from its run until a column holds no ink
    ink = np.array(horse)[..., 3] > 0
    cols = np.unique(hx[low])
    seeds, start = [], int(cols[0])
    for a, b in zip(cols[:-1], cols[1:]):
        if b - a - 1 > HOOF_GAP:
            seeds.append((start, int(a) + 1)); start = int(b)
    seeds.append((start, int(cols[-1]) + 1))
    if len(seeds) != FOUR:
        stop(f'{len(seeds)} runs of inked columns in the hooves\' rows, not four hooves: {seeds}')
    runs = []
    for a, b in seeds:
        under = int(hy[(hx >= a) & (hx < b)].max())
        band = ink[under - rows + 1:under + 1].any(0)
        while band[a - 1]: a -= 1
        while band[b]: b += 1
        runs.append((a, b))
    if any(r[1] > q[0] for r, q in zip(runs[:-1], runs[1:])):
        stop(f'two hooves read in their own rows run into each other: {runs}')
    top = MK.STONE['top']
    flat = (top['b'] * MK.STONE['size'][1]) / (top['a'] * MK.STONE['size'][0])
    sh = facts['shade']
    size = plain.size
    pool = ellipse(size, sh['middle'][0], sh['middle'][1], sh['widthPx'], sh['heightPx'], MK.STONE['shade']['featherShare'], PICKS['pool']['alphaPct'])
    alpha, hooves = pool.copy(), []
    for a, b in runs:
        under = int(hy[(hx >= a) & (hx < b)].max()) - y0                 # the hoof's lowest inked row, in the picture
        w = (b - a) * PICKS['hoof']['widthOver']
        h = w * flat
        mx = (a + b) / 2 - x0
        alpha = np.maximum(alpha, ellipse(size, mx, under + 1 + PICKS['hoof']['dropPx'], w, h, PICKS['hoof']['featherShare'], PICKS['hoof']['alphaPct']))
        hooves.append(dict(columns=[a - x0, b - x0], middleX=mx, underRow=under, widthPx=w, heightPx=h))
    v = lambda n: MK.LINES[n]['value']
    shade = np.zeros((size[1], size[0], 4), np.uint8)
    shade[..., :3] = [int(v('contact_shadow_rgb').lstrip('#')[i:i + 2], 16) for i in (0, 2, 4)]
    shade[..., 3] = np.round(alpha * 255)
    shade = Image.fromarray(shade, 'RGBA')
    sy, sx = np.where(np.array(shade)[..., 3] > 0)
    if sx.min() < sh['horseColumns'][0] or sx.max() >= sh['horseColumns'][1]:
        stop(f'the shade lies left or right of the horse\'s own key: columns {int(sx.min())} to {int(sx.max()) + 1}, the key\'s {sh["horseColumns"]}; the hooves {[h["columns"] for h in hooves]}')
    if sy.max() >= size[1]:
        stop('the shade leaves the picture')
    laid = Image.new('RGBA', size, (0, 0, 0, 0))
    laid.alpha_composite(shade); laid.alpha_composite(plain)
    if laid.size != fig.size:
        stop('the picture is not as large as the one it would replace')
    la, fa, pa = np.asarray(laid), np.asarray(fig), np.asarray(plain)
    solid = pa[..., 3] == 255                   # him, as make.py lays him with no shade at all
    if (la[solid] != pa[solid]).any() or (fa[solid] != pa[solid]).any():
        stop('the shade changed a pixel of him')
    if not (la != fa).any():
        stop('the picture is the one it would replace: nothing was laid')
    return was, fig, laid, shade, facts, hooves


def sheet(was, fig, laid, facts):
    words = PICKS['sheet']
    ground = tuple(json.load(open(os.path.join(HERE, 'shade-proof.json')))['ground'])
    BIG = words['big']
    rows, rec = [], {}
    for family in words['families']:
        w = facts['windows'][family]
        off, on = MK.cell(w, fig, w['scale'], ground, False, PAD), MK.cell(w, laid, w['scale'], ground, False, PAD)
        d = np.abs(np.asarray(off).astype(int) - np.asarray(on).astype(int)).sum(-1) > 0
        if not d.any():
            stop(f'{family}: the two shades do not differ')
        dy, dx = np.where(d)
        m = int(dy.max() - dy.min() + 1)
        box = (max(0, int(dx.min()) - m), max(0, int(dy.min()) - 2 * m), min(on.width, int(dx.max()) + 1 + m), min(on.height, int(dy.max()) + 1 + m))
        big = lambda im: im.crop(box).resize(((box[2] - box[0]) * BIG, (box[3] - box[1]) * BIG), Image.NEAREST)
        dif = np.asarray(off).astype(int).sum(-1) - np.asarray(on).astype(int).sum(-1)
        rec[family] = dict(pxThatDiffer=int(d.sum()), differBox=[int(dx.min()), int(dy.min()), int(dx.max()) + 1, int(dy.max()) + 1],
                           paleMost=round(float(-dif[d].min()) / 3, 1), darkMost=round(float(dif[d].max()) / 3, 1), scale=w['scale'])
        rows.append([(f'{w["window"]}, 100 percent: AS IT IS, one ellipse', off), (f'{w["window"]}, 100 percent: AS CUT, a shade under each hoof; {int(d.sum())} px differ', on)])
        rows.append([(f'{w["window"]}, the hooves at {BIG}00 percent, nearest pixel: AS IT IS', big(off)), (f'{w["window"]}, the hooves at {BIG}00 percent: AS CUT', big(on))])
    f_t, f_b, f_s = ImageFont.truetype(MK.BOLD, 30), ImageFont.truetype(MK.FONT, 18), ImageFont.truetype(MK.FONT, 15)
    M = 24
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    hs = facts['hooves']
    auto = (f"MEASURED by hooves.py: four hooves found in the horse's own key (their columns in the picture: {', '.join(str(h['columns']) for h in hs)}); under each a shade "
            f"{min(h['widthPx'] for h in hs):.0f} to {max(h['widthPx'] for h in hs):.0f} px broad and {min(h['heightPx'] for h in hs):.1f} to {max(h['heightPx'] for h in hs):.1f} px tall at his own size, "
            f"{PICKS['hoof']['alphaPct']} percent at its middle; the ellipse between them {PICKS['pool']['alphaPct']} percent at its middle, where it was {MK.STONE['shade']['alphaPct']}; the stronger of the two at each pixel. "
            "In all four windows 0 px of the shade lie off the stone's top, none left or right of the horse's own key, and no wholly solid pixel of him differs from the picture as it is. "
            + ' '.join(f"{facts['windows'][f]['window']}: {r['pxThatDiffer']} px differ, the palest by {r['paleMost']:.0f} and the darkest by {r['darkMost']:.0f} of 255." for f, r in rec.items()))
    head = [(f_t, words['title']), (f_b, MK.STATUS), (f_b, words['says']), (f_s, auto)] + ([(f_b, SEEN)] if SEEN else [])
    lines = [(f, l) for f, t in head for l in MK.wrap(probe, t, f, W - 2 * M)]
    hh = sum(f.size + 7 for f, _ in lines) + M
    H = hh + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    out = Image.new('RGB', (W, H), (24, 24, 26))
    d = ImageDraw.Draw(out); y = M // 2
    for f, l in lines:
        d.text((M, y), l, font=f, fill=(236, 232, 220)); y += f.size + 7
    y += M // 2
    for r in rows:
        x = M
        for label, im in r:
            d.text((x, y), MK.wrap(probe, label, f_s, max(im.width, 400))[0], font=f_s, fill=(236, 232, 220))
            out.paste(im, (x, y + 24)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    name = f'Dusk Knight - {words["file"]} - {out.width}x{out.height}.jpg'
    for old in glob.glob(os.path.join(HERE, '..', 'proof', f'Dusk Knight - {words["file"]} - *.jpg')):
        _removes_nothing(old)
    path = os.path.join(HERE, '..', 'proof', name)
    out.save(path, quality=MK.QUALITY)
    if os.path.getsize(path) > MK.MOST:
        stop(f'the sheet is {os.path.getsize(path)} B')
    print(name, os.path.getsize(path), 'B')
    return dict(file='../proof/' + name, bytes=os.path.getsize(path), sha256=MK.sha(path), ground=list(ground), windows=rec)


# WHAT ITS PAINTER SAW ON THE SHEET, written after it was looked at; the sheet is made again with it.
SEEN = ("SEEN by its painter on this sheet (Dec 10, 2026; STATED, an eye, no test holds it; by the kinds of kit/FAULTS.md): at 100 percent the dark patch between the hooves is gone and he stands on four feet; what a fresh eye would still fault: FLAT OR PLASTIC MATERIAL, each hoof's shade is a thin soft dash as flat as the stone's top, not the shape of the hoof over it, and the far hooves' shades are as strong as the near ones; ONE THING READS AS ANOTHER, at 300 percent the dash under the near fore hoof can read as a crack of the stone; EMPTY OR UNFINISHED AREA, with the ellipse at half its strength the stone under his belly is nearly bare and he weighs less on it than in the picture as it is. Tried and not kept: a hoof's shade at 60 percent (hardly seen at 100 percent) and at 75 percent with a harder edge two px lower (a hard dash apart from the hoof).")


def main():
    was, fig, laid, shade, more, hooves = picture()
    path = os.path.join(HERE, OUT)
    laid.save(path, optimize=True)
    facts = dict(file=OUT, width=laid.width, height=laid.height, sha256=MK.sha(path), replaces=dict(file=was['file'], sha256=was['sha256']),
                 keys=was['keys'], hooves=hooves,
                 pool=dict(alphaPct=PICKS['pool']['alphaPct'], was=MK.STONE['shade']['alphaPct'], middle=more['shade']['middle'], widthPx=more['shade']['widthPx'], heightPx=more['shade']['heightPx']),
                 hoof=dict(PICKS['hoof']), windows=MK.windows(laid.size))
    for family, w in facts['windows'].items():
        out = MK.on_stone(w, laid.size, shade)
        if out:
            stop(f'{family}: {out} px of the shade lie off the stone\'s top')
        w['shadeOffTheStone'] = out
        if w['scale'] != was['windows'][family]['scale']:
            stop(f'{family}: the layout\'s box is no longer the one plinth.json was measured on')
    record = os.path.join(HERE, 'plinth-hooves.json')
    if '--sheet' in sys.argv:
        facts['sheet'] = sheet(was, fig, laid, facts)
    elif os.path.exists(record) and json.load(open(record)).get('sha256') == facts['sha256'] and 'sheet' in json.load(open(record)):
        facts['sheet'] = json.load(open(record))['sheet']          # the sheet of this very picture stands
    with open(record, 'w') as f:
        json.dump(facts, f, indent=1); f.write('\n')
    print(f'{OUT}: {laid.width}x{laid.height} px, {os.path.getsize(path)} B; four hooves at columns {[h["columns"] for h in hooves]}, undersides on rows {[h["underRow"] for h in hooves]}; '
          f'the pool {PICKS["pool"]["alphaPct"]} percent (it was {MK.STONE["shade"]["alphaPct"]}), a hoof\'s shade {PICKS["hoof"]["alphaPct"]} percent; on the stone\'s top in all four windows')


if __name__ == '__main__':
    main()
