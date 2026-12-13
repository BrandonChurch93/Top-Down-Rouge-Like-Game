#!/usr/bin/env python3
"""THE DARK EDGE BAKED INTO THE KEY, BESIDE THE TWO LAYERS, IN THE GAME'S OWN STILLS OF A LEVEL (the lead's word of
Dec 6, 2026, 8:59 AM MT, for the four folders of the knight's painter: "that the knight's pixels at the game's size
are equal outside the edge"). The Brigand Crossbowman in the level he is first met in and the Warhorn Herald in his.

  python3 assets-src/body-la1-brigand-crossbowman/baked-level-sheet.py "<words of the two-layered pack>" "<words of the baked tree>"

from the repo's root, after the stills (RECIPE.md): one ride a body and a window (beside-ride.mjs, PHASE=rides of
beside.sh; the rules alone, made twice), and of each the SAME STEP drawn twice by the game's own page
(`npm run view -- --replay <ride> --tick <step> --window <window>`): once with the two-layered pack in
public/assets/la1 (out/work/bodies-q4/baked-level/two/) and once with the baked one (.../baked/). The step is the
ride's first moment at which the body stands by a Boar Raider with no crowd about it (the ride's own facts).
Nothing is generated and nothing of public/assets/ is written here.

WHAT IS MEASURED, a still a row (proof/baked-level-sheet.json): how many pixels of the whole still differ, their mean
and their most in levels of 255; the regions they lie in (the differing pixels grown by JOIN px and counted as
pieces) and the largest region's sides in L; the pixels that differ in the knight's own box (KNIGHT_L about his
ground point: his horse, his plume, his lance; a body of the four that stands by him is not in it); the same in
the named body's box.

IT PROVES BEFORE IT WRITES: the two stills of a row are of one size and differ (two states side by side are never
one picture); no pixel of the knight's box differs; no region is larger than a body (REGION_L a side), so nothing
differs that is as large as the floor, the interface or the knight. Where one does not hold it stops with
`NOT PROVEN` and writes nothing. The last row is, of all the stills, the region outside the named
body's cut that holds the most differing pixels (others of the four in the level), cut the same way.
"""
import hashlib, importlib.util, io, json, os, sys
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
ROOT = os.path.dirname(os.path.dirname(HERE))
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(HERE, 'look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

RIDES = 'out/work/bodies-q4/beside'
STILLS = 'out/work/bodies-q4/baked-level'
BODIES = [('crossbowman', 'The Brigand Crossbowman'), ('herald', 'The Warhorn Herald')]
WINDOWS = [('ipad', 'the iPad'), ('wide', 'the wide window')]
BIG = 3                              # PICK: the close look, 300 percent, the nearest pixel (the sheet's own)
JOIN = 3                             # PICK: differing pixels this near are one region (the sheet's own, px)
CELL_L = (-0.8, -1.5, 0.8, 0.4)      # PICK: the cut about a body's ground point, in L: left, up, right, down (the sheet's own)
KNIGHT_L = (-1.1, -1.5, 1.1, 0.25)   # PICK: the knight's own box about his ground point, in L: his horse, his plume and his lance to either hand, looked at on the sheet (the white box); a wider one holds the bodies that stand by him (the sheet's own)
REGION_L = 2.4                       # PICK: no region is larger than this a side, in L: a body with its banner (the sheet's own)
THUMB = 440                          # PICK: the whole still's width on the sheet, px (the sheet's own)
M, GAP, LABEL = 30, 14, 250


def first_quiet(facts):
    quiet = [m for m in facts['moments'] if m['crowd'] == 0]
    return (quiet or facts['moments'])[0]


def measure(d, box=None):
    if box is not None:
        d = d[box[1]:box[3], box[0]:box[2]]
    differ = d > 0
    n = int(differ.sum())
    return {'px': int(d.size), 'differ': n, 'mean': round(float(d[differ].mean()), 2) if n else 0.0, 'most': int(d.max()) if d.size else 0}


def main():
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    two_words, baked_words = sys.argv[1], sys.argv[2]
    words = json.load(open(os.path.join(HERE, 'baked-level-sheet.json')))
    rows, record, worst = [], [], None
    for body, body_name in BODIES:
        for window, window_name in WINDOWS:
            facts = json.load(open(os.path.join(ROOT, RIDES, f'{body}-{window}.facts.json')))
            m = first_quiet(facts)
            name = f'{body}-{window}-s{m["step"]}-{window}.png'
            files = [os.path.join(ROOT, STILLS, way, name) for way in ('two', 'baked')]
            for f in files:
                if not os.path.exists(f):
                    LS.stop(f'{os.path.relpath(f, ROOT)} is not made: RECIPE.md, the stills of the bake')
            raw = [open(f, 'rb').read() for f in files]
            ims = [Image.open(io.BytesIO(r)).convert('RGB') for r in raw]
            if ims[0].size != ims[1].size:
                LS.stop(f'{name}: the two stills are {ims[0].size} and {ims[1].size}')
            a, b = (np.asarray(i).astype(int) for i in ims)
            d = np.abs(a - b).max(-1)
            if not (d > 0).any():
                LS.stop(f'{name}: the two-layered still and the baked one are one picture')
            W, H = ims[0].size
            v = m['view']
            px_l = W / v['w']
            at = lambda x, y: ((x - v['x']) * px_l + W / 2, (y - v['y']) * px_l + H / 2)
            def box_of(x, y, cut):
                sx, sy = at(x, y)
                return (max(0, round(sx + cut[0] * px_l)), max(0, round(sy + cut[1] * px_l)), min(W, round(sx + cut[2] * px_l)), min(H, round(sy + cut[3] * px_l)))
            knight = box_of(m['rider']['x'], m['rider']['y'], KNIGHT_L)
            cell = box_of(m['body']['x'], m['body']['y'], CELL_L)
            in_knight = measure(d, knight)
            if in_knight['differ']:
                LS.stop(f'{name}: {in_knight["differ"]} px of the knight\'s box differ')
            lab, count = ndimage.label(ndimage.binary_dilation(d > 0, iterations=JOIN))
            regions = ndimage.find_objects(lab)
            sides = [((r[1].stop - r[1].start - 2 * JOIN) / px_l, (r[0].stop - r[0].start - 2 * JOIN) / px_l) for r in regions]
            largest = max(sides, key=lambda s: max(s))
            if max(largest) > REGION_L:
                LS.stop(f'{name}: a region that differs is {largest[0]:.2f} by {largest[1]:.2f} L, larger than a body')
            most = [int(d[r].max()) for r in regions]
            # the last row's: of all the stills, the region outside the named body's cut that holds the most differing pixels
            for r in regions:
                if r[1].start < cell[2] and r[1].stop > cell[0] and r[0].start < cell[3] and r[0].stop > cell[1]:
                    continue
                n = int((d[r] > 0).sum())
                if worst is None or n > worst[0]:
                    cx, cy = (r[1].start + r[1].stop) / 2, (r[0].start + r[0].stop) / 2
                    wide, tall = (CELL_L[2] - CELL_L[0]) * px_l, (CELL_L[3] - CELL_L[1]) * px_l
                    x0_, y0_ = min(max(0, round(cx - wide / 2)), W - round(wide)), min(max(0, round(cy - tall / 2)), H - round(tall))
                    worst = (n, ims, (x0_, y0_, x0_ + round(wide), y0_ + round(tall)), d, f'{window_name}, the ride of {body_name}, step {m["step"]}', px_l)
            row = {'still': name, 'body': body_name, 'window': window_name, 'level': facts['level'], 'step': m['step'], 'replaySha256': facts['replaySha256'], 'pxPerL': round(px_l, 2), 'zoom': v['zoom'],
                   'sha256': {'two': hashlib.sha256(raw[0]).hexdigest(), 'baked': hashlib.sha256(raw[1]).hexdigest()},
                   'whole': measure(d), 'regions': count, 'largestRegionL': [round(largest[0], 2), round(largest[1], 2)], 'mostOfARegion': sorted(most, reverse=True),
                   'knightsBox': {'box': list(knight), **in_knight}, 'bodysBox': {'box': list(cell), **measure(d, cell)}}
            record.append(row)
            thumb = ims[1].resize((THUMB, round(H * THUMB / W)), Image.LANCZOS)
            td = ImageDraw.Draw(thumb)
            k = THUMB / W
            for r in regions:
                td.rectangle((r[1].start * k - 2, r[0].start * k - 2, r[1].stop * k + 2, r[0].stop * k + 2), outline=(240, 170, 60), width=2)
            td.rectangle(tuple(c * k for c in knight), outline=(255, 255, 255), width=2)
            td.rectangle(tuple(c * k for c in cell), outline=(120, 220, 255), width=2)
            rows.append((body_name, [window_name, f'{facts["level"]}, step {m["step"]}', f'{px_l:.1f} px a L', f'{row["whole"]["differ"]} px differ in {count} regions', f'mean {row["whole"]["mean"]}, most {row["whole"]["most"]} of 255',
                                     f'his box: {row["bodysBox"]["differ"]} px, most {row["bodysBox"]["most"]}', f'the knight\'s box: {in_knight["differ"]} px'], thumb, ims, cell, d))
    n, ims, wbox, d, where, px_l = worst
    in_w = measure(d, wbox)
    rows.append(('Others of the four in a still: the region of the most differing pixels outside the named body\'s cut', [where, f'{px_l:.1f} px a L', f'{in_w["differ"]} px differ in this cut', f'mean {in_w["mean"]}, most {in_w["most"]} of 255'], None, ims, wbox, d))
    record.append({'theRegionOfTheMostDifferingPixelsOutsideTheNamedBodysCut': where, 'box': list(wbox), **in_w})

    f_t, f_h, f_s, f_b = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 17), ImageFont.truetype(LS.FONT, 20))
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    cw = max(r[4][2] - r[4][0] for r in rows)
    ch = [max(r[4][3] - r[4][1], 0) for r in rows]
    th = [r[2].height if r[2] is not None else 0 for r in rows]
    W = M + LABEL + THUMB + GAP + 2 * (cw + GAP) + 3 * (cw * BIG + GAP) + M
    lines = [words['how'].replace('<two>', two_words).replace('<baked>', baked_words),
             'MEASURED by this script before the sheet was written: ' + ' '.join(f'{r["body"]}, {r["window"]} ({r["level"]}, step {r["step"]}, {r["pxPerL"]} px a L): {r["whole"]["differ"]} px of the whole still differ in {r["regions"]} regions, '
                                                                             f'mean {r["whole"]["mean"]}, most {r["whole"]["most"]} levels of 255; the largest region {r["largestRegionL"][0]} by {r["largestRegionL"][1]} L; in the knight\'s box {r["knightsBox"]["differ"]} px.' for r in record[:-1]),
             words['says'], LS.STATUS, 'WHAT A FRESH EYE SEES (kit/FAULTS.md). ' + words['faults']]
    wrapped = [(i, l) for i, t in enumerate(lines) for l in LS.wrap(probe, t, f_b if i == len(lines) - 1 else f_s, W - 2 * M)]
    title = LS.wrap(probe, words['title'], f_t, W - 2 * M)
    heads_h = 58
    H = M + len(title) * 42 + 10 + heads_h + sum(max(ch[i] * BIG, th[i]) + GAP for i in range(len(rows))) + 10 + sum(30 if i == len(lines) - 1 else 24 for i, _ in wrapped) + 12 * len(lines) + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28))
    dr = ImageDraw.Draw(sheet)
    y = M
    for l in title:
        dr.text((M, y), l, font=f_t, fill=(240, 236, 224)); y += 42
    y += 10
    x0 = M + LABEL
    xs = [x0 + THUMB + GAP, x0 + THUMB + GAP + cw + GAP]
    xb = [xs[1] + cw + GAP + n * (cw * BIG + GAP) for n in range(3)]
    dr.text((x0, y), 'the whole still, baked', font=f_h, fill=(240, 200, 120))
    dr.text((x0, y + 28), 'made small', font=f_s, fill=(190, 190, 190))
    dr.text((xs[0], y), 'two-layered', font=f_s, fill=(240, 200, 120)); dr.text((xs[1], y), 'baked', font=f_s, fill=(240, 200, 120))
    dr.text((xs[0], y + 28), '100 percent', font=f_s, fill=(190, 190, 190))
    for n, t in enumerate(['two-layered', 'baked', 'where they differ']):
        dr.text((xb[n], y), t, font=f_h, fill=(240, 200, 120)); dr.text((xb[n], y + 28), '300 percent', font=f_s, fill=(190, 190, 190))
    y += heads_h
    for i, (who, notes, thumb, ims, box, d) in enumerate(rows):
        ty = y + 4
        for j, t in enumerate([who] + notes):
            for l in LS.wrap(probe, t, f_h if j == 0 else f_s, LABEL - 10):
                dr.text((M, ty), l, font=f_h if j == 0 else f_s, fill=(240, 236, 224) if j == 0 else (190, 190, 190)); ty += 24
        if thumb is not None:
            sheet.paste(thumb, (x0, y))
        cells = [im.crop(box) for im in ims]
        differ = (d[box[1]:box[3], box[0]:box[2]] > 0)
        where = (np.asarray(cells[1]).astype(float) * 0.25).astype(np.uint8)
        where[differ] = (255, 255, 255)
        for n, c in enumerate(cells):
            sheet.paste(c, (xs[n], y))
            sheet.paste(c.resize((c.width * BIG, c.height * BIG), Image.NEAREST), (xb[n], y))
        w_im = Image.fromarray(where, 'RGB')
        sheet.paste(w_im.resize((w_im.width * BIG, w_im.height * BIG), Image.NEAREST), (xb[2], y))
        y += max(ch[i] * BIG, th[i]) + GAP
    y += 10
    seen = -1
    for i, l in wrapped:
        last = i == len(lines) - 1
        if i != seen:
            y += 12; seen = i
        dr.text((M, y), l, font=f_b if last else f_s, fill=(240, 236, 224) if last else (200, 200, 200)); y += 30 if last else 24
    q = LS.QUALITY
    while True:
        buf = io.BytesIO(); sheet.save(buf, 'JPEG', quality=q, subsampling=0)
        if buf.tell() <= LS.MOST:
            break
        q -= 2
    name = f'Dusk Knight - {words["what"]} - {W}x{H}.jpg'
    os.makedirs(os.path.join(HERE, 'proof'), exist_ok=True)
    for old in os.listdir(os.path.join(HERE, 'proof')):
        if old.startswith(f'Dusk Knight - {words["what"]} - ') and old != name:
            _removes_nothing(os.path.join(HERE, 'proof', old))
    open(os.path.join(HERE, 'proof', name), 'wb').write(buf.getvalue())
    with open(os.path.join(HERE, 'proof', 'baked-level-sheet.json'), 'w') as f_:
        json.dump({'two': two_words, 'baked': baked_words, 'rows': record, 'sheet': name, 'bytes': buf.tell(), 'quality': q}, f_, indent=1)
        f_.write('\n')
    print(name, buf.tell(), 'B, quality', q)
    print(lines[1])


if __name__ == '__main__':
    main()
