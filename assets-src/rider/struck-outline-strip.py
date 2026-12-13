#!/usr/bin/env python3
"""THE HURT'S OUTLINE ON THE STRUCK POSE UNDER FLASHING OFF, BEFORE BESIDE AFTER (the lead's ruling of Dec 6, 2026,
6:36 PM MT, on row O1801: "under Flashing off the outline of the hurt is laid on the struck pose for the length of
the white. Red first ... With the hand-in ONE strip: the eight pictures under off before beside after on the
palest and the darkest floor, computer at true size").

  python3 -B assets-src/rider/struck-outline-strip.py
        The strip and proof/struck-outline-strip.json, from the pictures of death-white.mjs (pictures) of the two
        rides `palest` and `darkest`, taken twice: out/work/rider/death-white/before/ (the built page of the tree
        before the change of src/world/rider/index.ts) and out/work/rider/death-white/after/ (the built page with
        it). The words that are not measured stand in struck-outline-strip.json.

WHAT IT PROVES ON THE PICTURES BEFORE IT WRITES (and STOPS where a line says so):
  - THE SAME RIDE: before and after are pictures of one replay (its sha256), at the same share of the loop.
  - ON AND REDUCED ARE AS THEY WERE: every one of the eight pictures under on, and under reduced, is the same
    before and after, pixel for pixel. STOPS on one pixel.
  - OFF DIFFERS ON THE WHITE'S PICTURES AND ON NO OTHER: a picture is one of THE WHITE'S when, under on, the white
    shape of picture 1 is white. STOPS unless they are the first ones; unless on each of them off before differs
    from off after; unless from the first picture after them off before and off after are the same, pixel for pixel.
  - WHERE IT DIFFERS: STOPS if a pixel that differs lies outside the cell the strip shows.
  - THE LINE: of the pixels that differ, how many became paler and how many darker, and the middle lightness
    (Rec. 709 luma of the picture's own 0 to 255) of each kind before and after. Written, nothing stops there.
No number of the game is typed: the sizes below are this strip's own, in pixels of a picture and bytes of a colour.
"""
import hashlib, json, os, sys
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
WORK = os.path.join(ROOT, 'out', 'work', 'rider', 'death-white')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST = 3_000_000            # no proof over 3,000,000 B a file
QUALITY = 92                # the JPEG's quality
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')
RIDES = ['palest', 'darkest']
WORDS = ['on', 'reduced', 'off']
TAKES = ['before', 'after']
WHITE = 250                  # PICK: a byte of a colour from which a pixel counts as white (as death-white-sheet.py has it)
WHITE_SHARE = 0.9            # PICK: the share of picture 1's shape that is white on one of the white's pictures (as there)
CELL_W, CELL_H, UNDER = 288, 288, 56   # PICK: the cell about the white shape, and how far it reaches under the shape's foot (as there)
PAD, LABEL_W, CAP = 14, 150, 20


def stop(why):
    print('struck-outline-strip: STOPPED: ' + why)
    sys.exit(1)


def wrap(draw, text, font, width):
    lines, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line); line = word
    if line:
        lines.append(line)
    return lines


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def differ(a, b):
    return np.abs(a - b).max(axis=2) > 0


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def white(a):
    return (a >= WHITE).all(axis=2)


def luma_of(px):
    return 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]


def ride(name):
    rec = {t: json.load(open(os.path.join(WORK, t, f'{name}.pictures.json'))) for t in TAKES}
    b, a = rec['before'], rec['after']
    if b['replaySha256'] != a['replaySha256']: stop(f'{name}: before and after are pictures of two rides')
    if b['share'] != a['share'] or b['step'] != a['step'] or b['window'] != a['window']: stop(f'{name}: before and after are not taken alike')
    for t in TAKES:
        if rec[t].get('faults'): stop(f"{name} {t}: the page said faults: {rec[t]['faults']}")
    pic = {t: {w: [rgb(os.path.join(ROOT, q['file'])) for q in rec[t]['pictures'][w]] for w in WORDS} for t in TAKES}
    n = len(pic['before']['off'])
    for t in TAKES:
        for w in WORDS:
            if len(pic[t][w]) != n: stop(f'{name} {t} {w}: {len(pic[t][w])} pictures, not {n}')
            for k, q in enumerate(rec[t]['pictures'][w]):
                if q['told'] != w: stop(f"{name} {t} {w} {k + 1}: the scene was told {q['told']}")
    # ON AND REDUCED ARE AS THEY WERE
    kept = {}
    for w in ['on', 'reduced']:
        counts = [int(differ(pic['before'][w][k], pic['after'][w][k]).sum()) for k in range(n)]
        if any(counts): stop(f'{name}: under {w} before and after differ, px a picture: {counts}')
        kept[w] = counts
    # where he is: the white shape of picture 1 under on (as death-white-sheet.py lays its cell)
    shape = white(pic['before']['on'][0]) & ~white(pic['before']['off'][0])
    lab, count = ndimage.label(shape)
    if count == 0: stop(f'{name}: picture 1 under on holds no white that off does not')
    sizes = ndimage.sum(shape, lab, range(1, count + 1))
    shape = lab == (int(np.argmax(sizes)) + 1)
    sb = box_of(shape)
    mid = (sb[0] + sb[2]) // 2
    cell = [mid - CELL_W // 2, sb[3] + UNDER - CELL_H, mid + CELL_W // 2, sb[3] + UNDER]
    # THE WHITE'S PICTURES
    whites = [bool(white(pic['before']['on'][k])[shape].mean() >= WHITE_SHARE) for k in range(n)]
    length = sum(whites)
    if length == 0 or whites != [True] * length + [False] * (n - length): stop(f'{name}: the white\'s pictures are not the first ones: {whites}')
    # OFF DIFFERS ON THE WHITE'S PICTURES AND ON NO OTHER
    rows = []
    for k in range(n):
        d = differ(pic['before']['off'][k], pic['after']['off'][k])
        px = int(d.sum())
        if whites[k] and px == 0: stop(f'{name}: picture {k + 1} under off is the same before and after')
        if not whites[k] and px != 0: stop(f'{name}: picture {k + 1} under off, after the white, differs before and after in {px} px')
        row = dict(n=k + 1, white=whites[k], offBeforeAfterPx=px)
        if px:
            db = box_of(d)
            if db[0] < cell[0] or db[1] < cell[1] or db[2] > cell[2] or db[3] > cell[3]: stop(f'{name}: picture {k + 1}: what differs {db} lies outside the cell {cell}')
            lb, la = luma_of(pic['before']['off'][k]), luma_of(pic['after']['off'][k])
            paler, darker = d & (la > lb), d & (la < lb)
            mid_of = lambda m, l: None if not m.any() else round(float(np.median(l[m])), 1)
            row.update(box=db, palerPx=int(paler.sum()), palerBefore=mid_of(paler, lb), palerAfter=mid_of(paler, la),
                       darkerPx=int(darker.sum()), darkerBefore=mid_of(darker, lb), darkerAfter=mid_of(darker, la),
                       inShapePx=int((d & shape).sum()))
        rows.append(row)
    out = dict(name=name, replaySha256=b['replaySha256'], endStep=b['step'], share=b['share'], cell=cell, shapePx=int(shape.sum()),
               whitePictures=length, onBeforeAfterPx=kept['on'], reducedBeforeAfterPx=kept['reduced'], rows=rows,
               sha256={t: [q['sha256'] for q in rec[t]['pictures']['off']] for t in TAKES})
    cut = lambda x: Image.fromarray(x[cell[1]:cell[3], cell[0]:cell[2]].astype(np.uint8))
    return out, {t: [cut(p) for p in pic[t]['off']] for t in TAKES}


def strip():
    words = json.load(open(os.path.join(HERE, 'struck-outline-strip.json')))
    got = [ride(name) for name in RIDES]
    n = len(got[0][1]['before'])
    f_title, f_head, f_text, f_cap = ImageFont.truetype(BOLD, 24), ImageFont.truetype(BOLD, 16), ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT, 13)
    width = PAD + LABEL_W + n * CELL_W + PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    tw = width - 2 * PAD
    measured = []
    for g, _ in got:
        first = g['rows'][0]
        measured.append(
            f"{g['name'].upper()} FLOOR, MEASURED by assets-src/rider/struck-outline-strip.py: under on and under reduced each of the {n} pictures is the same before and after, 0 px; "
            f"under off pictures 1 to {g['whitePictures']} differ ({', '.join(str(r['offBeforeAfterPx']) for r in g['rows'] if r['white'])} px, all inside the cell shown, "
            f"{first['inShapePx']} of picture 1's inside his own shape of {g['shapePx']} px) and pictures {g['whitePictures'] + 1} to {n} are the same, 0 px. "
            f"Of picture 1's {first['offBeforeAfterPx']} px, {first['palerPx']} became paler (middle lightness {first['palerBefore']} before, {first['palerAfter']} after) and "
            f"{first['darkerPx']} darker ({first['darkerBefore']} before, {first['darkerAfter']} after).")
    blocks = [(words['title'], f_title, 30, (245, 245, 245))]
    for t in words['intro']: blocks.append((t, f_text, 19, (215, 215, 215)))
    head = []
    for text, font, lh, fill in blocks:
        for l in wrap(probe, text, font, tw): head.append((l, font, lh, fill))
        head.append(None)
    tail = []
    for t in measured + words['faults'] + [STATUS]:
        for l in wrap(probe, t, f_text, tw): tail.append(l)
        tail.append(None)
    head_h = sum(e[2] if e else 8 for e in head)
    tail_h = sum(19 if e else 8 for e in tail)
    body_h = len(got) * (CAP + 6 + len(TAKES) * (CELL_H + 4) + PAD)
    sh = Image.new('RGB', (width, PAD + head_h + body_h + tail_h + PAD), (24, 24, 26))
    dr = ImageDraw.Draw(sh)
    y = PAD
    for e in head:
        if e is None: y += 8; continue
        dr.text((PAD, y), e[0], fill=e[3], font=e[1]); y += e[2]
    for g, cells in got:
        dr.text((PAD, y), words['floors'][g['name']], fill=(245, 245, 245), font=f_head)
        for k in range(n):
            cap = f"picture {k + 1}" + (', the white\'s' if g['rows'][k]['white'] else ', the fall')
            dr.text((PAD + LABEL_W + k * CELL_W + 4, y + 2), cap, fill=(200, 200, 200), font=f_cap)
        y += CAP + 6
        for t in TAKES:
            for i, l in enumerate(wrap(dr, words['rows'][t], f_cap, LABEL_W - 8)): dr.text((PAD, y + 6 + i * 16), l, fill=(215, 215, 215), font=f_cap)
            for k in range(n):
                sh.paste(cells[t][k], (PAD + LABEL_W + k * CELL_W, y))
            y += CELL_H + 4
        y += PAD
    for l in tail:
        if l is None: y += 8; continue
        dr.text((PAD, y), l, fill=(200, 200, 200), font=f_text); y += 19
    out = os.path.join(HERE, 'proof', f"Dusk Knight - {words['what']} - {sh.width}x{sh.height}.jpg")
    sh.save(out, quality=QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(out)
    if size > MOST:
        _removes_nothing(out)
        stop(f'the strip is {size} B, over {MOST}')
    record = dict(sheet=os.path.relpath(out, ROOT), bytes=size, sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest(), rides=[g for g, _ in got])
    json.dump(record, open(os.path.join(HERE, 'proof', 'struck-outline-strip.json'), 'w'), indent=1)
    for t in measured: print('MEASURED', t)
    print('STRIP', os.path.relpath(out, ROOT), size, 'B', record['sha256'])


strip()
