#!/usr/bin/env python3
"""KIT 16, the app's icon by LR159 (game-plan/LEAD-RULINGS.md l.216; the lead's order of Dec 3, 2026, 9:17 PM MT:
"a sheet: the master beside the approved UI9-4 at one size and the four corners at 400 percent, and the 1024,
180, 32 and 16 px cuts as they are").

    python3 assets-src/ui-kit/icon/make.py
    python3 assets-src/ui-kit/proof_app_icon.py

Top row: the picked UI9-4 and the master, each as it is (1254 px), then the 1024, 180, 32 and 16 px cuts as
they are, and the Android adaptive layers as they are (the foreground over the ground, the monochrome layer
on a ground of this sheet's own), which the order did not ask and which a fresh eye has to see with the rest.
Second row: the master's four corners (CORNER px of the picture each), every pixel TIMES times over
(nearest), and under each the same corner of the picked original at the picture's own size, so that the grey
wedge the edit painted out is seen beside what stands there now. Nothing was generated for this sheet; only letters
are added. Every picture is the file make.py wrote, read from disk. Writes assets-src/ui-kit/proof/Dusk Knight
- kit app icon by LR159, the master beside the approved UI9-4, the four corners at 400 percent, and the 1024,
180, 32 and 16 px cuts - WxH.png, or .webp where the PNG is over HEAVY bytes. Needs Pillow. Reads no clock and
no random number.
"""
import glob, io, json, os
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
RECORD = json.load(open(os.path.join(HERE, 'icon', 'icon.json')))
FACE = os.path.join(HERE, 'fonts', 'Vollkorn-wght.ttf')
# this sheet's own: the gap, the letters' sizes, the ground and inks, the times a corner's pixel is shown, the
# ground under the monochrome layer, and the bytes over which a proof goes as WebP (the lead, Dec 3, 6:48 PM MT)
GAP, BIG, SMALL, GROUND, INK, DIM, TIMES, UNDER, HEAVY, QUALITY = 36, 52, 40, (22, 22, 26), (236, 232, 222), (160, 158, 150), 4, (58, 74, 104), 2_000_000, 92
CORNER = RECORD['corner_px']
NAMES = ['upper left', 'upper right', 'lower left', 'lower right']


def load(path):
    return Image.open(os.path.join(HERE, path)).convert('RGBA')


def export(name):
    row = next(e for e in RECORD['exports'] if e['file'].endswith('/' + name))
    return load(row['file']), row


def main():
    big, small = ImageFont.truetype(FACE, BIG), ImageFont.truetype(FACE, SMALL)
    original, master = load(RECORD['original']['file']), load(RECORD['master']['file'])
    side = master.width
    top = [(original, 'UI9-4, Brandon\'s pick, as it is', f'{side} x {side}, with its grey corner wedges'),
           (master, 'the master, NOT APPROVED', f'{side} x {side}: the original but in the corners, the one take there')]
    for name in ('app-icon-1024.png', 'apple-touch-icon.png', 'favicon-32.png', 'favicon-16.png'):
        img, row = export(name)
        top.append((img, f'{row["size"][0]} px', f'{row["bytes"]:,} bytes'))
    corners = [(x, y) for y in (0, side - CORNER) for x in (0, side - CORNER)]
    fore, _ = export('adaptive-foreground-432.png')
    back, _ = export('adaptive-background-432.png')
    mono, _ = export('adaptive-monochrome-432.png')
    layers = back.copy()
    layers.alpha_composite(fore)
    ground = Image.new('RGBA', mono.size, UNDER + (255,))
    ground.alpha_composite(mono)
    head = 2 * (BIG + SMALL) + 2 * GAP
    line = BIG + SMALL + GAP
    shown = CORNER * TIMES
    small_cuts = top[3:]
    column = max(max(i.width for i, _, _ in small_cuts), max(int(big.getlength(a + ', as it is')) for _, a, _ in small_cuts), max(int(small.getlength(b)) for _, _, b in small_cuts))
    width = max(sum(i.width for i, _, _ in top[:3]) + column + layers.width + 6 * GAP, 4 * shown + 5 * GAP)
    height = head + side + line + GAP + shown + line + GAP + CORNER + 2 * GAP
    sheet = Image.new('RGB', (width, height), GROUND)
    d = ImageDraw.Draw(sheet)
    d.text((GAP, GAP // 2), 'Dusk Knight: the app\'s icon by LR159, a WORKING PICTURE, NOT APPROVED. UI9-4 is the pick; the corner edit is one take, ' + RECORD['take']['model'], font=big, fill=INK)
    d.text((GAP, GAP // 2 + BIG + SMALL), f'inside radius {RECORD["keep_radius_px"]} px the master is the original pixel for pixel; of the master\'s pixels {RECORD["master"]["from_original_px"]:,} are the original\'s, {RECORD["master"]["mixed_px"]:,} mixed at the seam, {RECORD["master"]["from_take_px"]:,} the take\'s', font=small, fill=DIM)
    x, y = GAP, head
    for img, a, b in top[:3]:
        sheet.paste(img.convert('RGB'), (x, y))
        d.text((x, y + img.height + 8), a, font=big, fill=INK)
        d.text((x, y + img.height + 8 + BIG + 8), b, font=small, fill=DIM)
        x += img.width + GAP
    yy = y
    for img, a, b in small_cuts:
        sheet.paste(img.convert('RGB'), (x, yy))
        d.text((x, yy + img.height + 8), a + ', as it is', font=big, fill=INK)
        d.text((x, yy + img.height + 8 + BIG + 8), b, font=small, fill=DIM)
        yy += img.height + line + GAP
    x += column + GAP
    sheet.paste(layers.convert('RGB'), (x, y))
    d.text((x, y + layers.height + 8), 'Android adaptive, 432 px', font=big, fill=INK)
    d.text((x, y + layers.height + 8 + BIG + 8), f'foreground over {RECORD["adaptive"]["background"]}', font=small, fill=DIM)
    y2 = y + layers.height + line + GAP
    sheet.paste(ground.convert('RGB'), (x, y2))
    d.text((x, y2 + ground.height + 8), 'its monochrome layer', font=big, fill=INK)
    d.text((x, y2 + ground.height + 8 + BIG + 8), 'the ground is this sheet\'s', font=small, fill=DIM)
    y = head + side + line + GAP
    x = GAP
    for name, (cx, cy) in zip(NAMES, corners):
        box = (cx, cy, cx + CORNER, cy + CORNER)
        sheet.paste(master.crop(box).resize((shown, shown), Image.NEAREST).convert('RGB'), (x, y))
        d.text((x, y + shown + 8), f'the master\'s {name} corner, {CORNER} px, at {TIMES * 100} percent', font=big, fill=INK)
        sheet.paste(original.crop(box).convert('RGB'), (x, y + shown + line + GAP))
        d.text((x + CORNER + GAP, y + shown + line + GAP), 'the same corner of UI9-4,', font=small, fill=DIM)
        d.text((x + CORNER + GAP, y + shown + line + GAP + SMALL + 10), 'as it is (100 percent)', font=small, fill=DIM)
        x += shown + GAP
    out = os.path.join(HERE, 'proof')
    stem = 'Dusk Knight - kit app icon by LR159, the master beside the approved UI9-4, the four corners at 400 percent, and the 1024, 180, 32 and 16 px cuts'
    for old in glob.glob(os.path.join(out, stem + ' - *')):
        os.remove(old)
    data = io.BytesIO()
    sheet.save(data, 'PNG', optimize=True)
    ext = 'png'
    if data.tell() > HEAVY:
        data = io.BytesIO()
        sheet.save(data, 'WEBP', quality=QUALITY, method=6)
        ext = 'webp'
    path = os.path.join(out, f'{stem} - {width}x{height}.{ext}')
    open(path, 'wb').write(data.getvalue())
    print(json.dumps({'file': os.path.relpath(path, os.path.dirname(os.path.dirname(HERE))), 'size': [width, height], 'bytes': data.tell()}))


if __name__ == '__main__':
    main()
