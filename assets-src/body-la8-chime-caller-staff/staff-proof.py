#!/usr/bin/env python3
"""THE CHIME-STAFF'S EIGHT KEYS AT THE GAME'S SIZE, a working sheet (row O1022). No picture is generated.

  node src/world/bodies/dev/still.mjs --seed <seed> --floor painted
  python3 assets-src/body-ice/painted-proof.py floors <floors' folder>
  python3 assets-src/body-la8-chime-caller-staff/staff-proof.py <floors' folder> <main's short sha>

NOT THE GAME'S DRAW: no painter draws the staff (this folder holds no part.json). This script lays each key of keys/
by itself, scaled to the staff's length (keys.json, reference: lengthL over heightPx) at a window's own px a L, its
foot on one place of land 1's painted floor as the game's own window draws it (floors.json: the palest place and
the darkest of that window's still). Land 8's floor is not painted yet: land 1's stands in for it (the sheet's
floor by the lead's ruling), so how the gold reads on land 8's pale marble is NOT shown.
Rows a window (COMPUTER, UPRIGHT PHONE): 100 percent on the palest place, 100 percent on the darkest, the palest
three times enlarged by the nearest pixel. First in each row: the staff of EN94-4 (passed-in/, with the hand and
the wing behind it) at the same length. PROVED before the sheet is written: no two keys are one picture, the
palest place and the darkest are two, and each key's paint lies inside its cell. JPEG, quality 92, under 3 MB.
The cell's size, the gaps, the paper and the inks are the sheet's own; no number of the game is typed here.
"""
import io, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
WINDOWS = {'wide': 'COMPUTER, 1920x1080', 'phoneUpright': 'UPRIGHT PHONE, 1179x2556'}
CELL = (0.62, 1.22)   # a cell, wide and tall, in lengths of the staff: the widest key and the tallest fit
BIG, GAP, PAPER, INK, DIM = 3, 10, (24, 24, 28), (236, 236, 236), (170, 170, 176)


def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p):
            return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def main():
    folder, main_sha = sys.argv[1], sys.argv[2]
    floors = json.load(open(os.path.join(folder, 'floors.json')))
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    ref, cv = spec['reference'], spec['canvas']
    names = [n for n in next(iter(spec['sheets'].values())) if n != 'cal']
    keys = {n: Image.open(os.path.join(HERE, 'keys', n + '.png')).convert('RGBA') for n in names}
    # the dark edge (edge/, derive.py) over its key, as a regular body's painter lays the pair
    for n in names:
        keys[n].alpha_composite(Image.open(os.path.join(HERE, 'edge', n + '.png')).convert('RGBA'))
    for i, a in enumerate(names):
        for b in names[i + 1:]:
            if keys[a].tobytes() == keys[b].tobytes():
                sys.exit(f'STOPPED: {a} and {b} are one picture')
    crop = Image.open(os.path.join(HERE, 'passed-in', 'EN94-4-staff-crop.png')).convert('RGBA')
    f_small, f_head = font(15), font(19)
    rows, measures = [], {}
    for win, words in WINDOWS.items():
        fl = floors[win]
        if fl['palest']['placePx'] == fl['darkest']['placePx']:
            sys.exit(f'STOPPED: {win}: the palest place and the darkest are one')
        px_l = fl['palest']['pxPerL']
        scale = ref['lengthL'] * px_l / ref['heightPx']
        staff = ref['lengthL'] * px_l
        cw, ch = round(CELL[0] * staff), round(CELL[1] * staff)
        measures[win] = {'pxPerL': px_l, 'staffPx': round(staff, 2), 'keyScale': round(scale, 5), 'cellPx': [cw, ch]}
        for floor, big in (('palest', 1), ('darkest', 1), ('palest', BIG)):
            ground = Image.open(os.path.join(ROOT, fl[floor]['file'])).convert('RGBA')
            gx, gy = (ground.width - cw) // 2, (ground.height - ch) // 2
            cells = []
            # the staff of EN94-4 at the same length
            c = ground.crop((gx, gy, gx + cw, gy + ch))
            k = ref['lengthL'] * px_l / ref['staffPxOnEN94_4']
            e = crop.resize((max(1, round(crop.width * k)), max(1, round(crop.height * k))), Image.LANCZOS)
            c.paste(e, ((cw - e.width) // 2, ch - round(0.08 * staff) - e.height))
            cells.append(('EN94-4', c))
            for n in names:
                c = ground.crop((gx, gy, gx + cw, gy + ch))
                small = keys[n].resize((max(1, round(cv['width'] * scale)), max(1, round(cv['height'] * scale))), Image.LANCZOS)
                ox, oy = round(cw / 2 - cv['footX'] * scale), round(ch - 0.08 * staff - cv['footY'] * scale)
                box = small.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
                if ox + box[0] < 0 or oy + box[1] < 0 or ox + box[2] > cw or oy + box[3] > ch:
                    sys.exit(f'STOPPED: {win}: {n} reaches out of its cell')
                c.alpha_composite(small, (ox, oy))
                cells.append((n, c))
            if big > 1:
                cells = [(n, c.resize((c.width * big, c.height * big), Image.NEAREST)) for n, c in cells]
            rows.append((f"{words}, {px_l:.2f} px a L: {'100 percent' if big == 1 else '%d00 percent, nearest pixel' % big}, land 1's painted floor, its {floor} place; the staff {staff:.0f} px long", cells))
    legend = [
        f"Dusk Knight - WORKING PICTURE, not called finished - the Chime Caller's planted Chime-Staff (land 8), eight keys at the game's size (main {main_sha})",
        "Left to right: the staff of EN94-4 as it was passed in; windup-1 to windup-4 (the tell); strike-1 (the chime); break-1 to break-3 (the staff broken by the rider).",
        "NOT THE GAME'S DRAW: laid by this sheet's script, key by key; no code draws the staff yet; its dark edge (edge/) is laid over each key as a regular body's, round the standing staff alone; it has no shadow. Land 1's floor stands in for land 8's, which is not painted.",
        "The chips of marble round the foot of windup-2, windup-3, windup-4 and strike-1 are those of windup-1, laid in by script (the tool drew those four unplanted).",
        "A fresh eye would fault: the rings barely swell through the tell; the lower ring alone is white in windup-3; the white of the rings has a soft edge; a step at the planting's seam at 300 percent; two rays of strike-1 lined dark; break-2's shards pale on the floor.",
        STATUS,
    ]
    width = max(sum(c.width for _, c in cells) + GAP * (len(cells) + 1) for _, cells in rows)
    width = max(width, max(int(ImageDraw.Draw(Image.new('RGB', (1, 1))).textlength(t, font=f_small)) for t in legend) + 2 * GAP)
    height = GAP + len(legend) * 22 + GAP + sum(26 + cells[0][1].height + 20 + GAP for _, cells in rows)
    sheet = Image.new('RGB', (width, height), PAPER)
    d = ImageDraw.Draw(sheet)
    y = GAP
    for i, t in enumerate(legend):
        d.text((GAP, y), t, font=f_head if i == 0 else f_small, fill=INK if i in (0, len(legend) - 1) else DIM)
        y += 22
    y += GAP
    for words, cells in rows:
        d.text((GAP, y), words, font=f_small, fill=INK)
        y += 26
        x = GAP
        for n, c in cells:
            sheet.paste(c.convert('RGB'), (x, y))
            d.text((x, y + c.height + 2), n, font=f_small, fill=DIM)
            x += c.width + GAP
        y += cells[0][1].height + 20 + GAP
    out = os.path.join(HERE, 'proof')
    os.makedirs(out, exist_ok=True)
    buf = io.BytesIO()
    sheet.save(buf, 'JPEG', quality=92)
    if buf.tell() > 3_000_000:
        sys.exit(f'STOPPED: the sheet weighs {buf.tell()} bytes')
    name = f"Dusk Knight - Working - Chime Caller's planted Chime-Staff, eight keys at the game's size on land 1's painted floor (main {main_sha}) - {sheet.width}x{sheet.height}.jpg"
    for f in os.listdir(out):
        if f.startswith("Dusk Knight - Working - Chime Caller's planted Chime-Staff"):
            os.remove(os.path.join(out, f))
    open(os.path.join(out, name), 'wb').write(buf.getvalue())
    json.dump({'main': main_sha, 'sheet': name, 'bytes': buf.tell(), 'windows': measures, 'floors': {w: {f: floors[w][f]['placePx'] for f in ('palest', 'darkest')} for w in WINDOWS}}, open(os.path.join(out, 'staff-measures.json'), 'w'), indent=1)
    print(name, buf.tell())


if __name__ == '__main__':
    main()
