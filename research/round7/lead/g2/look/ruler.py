"""ruler.py: a crop of a picture, enlarged, with rulers in the picture's own pixels and in pt.

    python3 ruler.py "<picture>" x0 y0 x1 y1 out.png [--ptw 393] [--max 1000000]

x0 y0 x1 y1: the crop in the picture's pixels. --ptw: how many pt (computer: px of 1920) the whole picture is wide
(393 upright phone, 852 sideways phone, 1024 iPad, 1920 computer); the right and bottom rulers are then in pt.
Grid lines every 10 picture pixels (faint) and every 50 (labelled). The output stays under --max pixels so it can be opened.
Read an edge on the ruler by eye and write it down with its error; do not trust a number you did not see.
"""
import sys, argparse
from PIL import Image, ImageDraw, ImageFont

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('picture'); ap.add_argument('box', nargs=4, type=float); ap.add_argument('out')
    ap.add_argument('--ptw', type=float, default=None); ap.add_argument('--max', type=int, default=1000000)
    a = ap.parse_args()
    im = Image.open(a.picture).convert('RGB'); x0, y0, x1, y1 = [int(v) for v in a.box]
    x0, y0 = max(0, x0), max(0, y0); x1, y1 = min(im.size[0], x1), min(im.size[1], y1)
    c = im.crop((x0, y0, x1, y1)); M = 46
    z = max(1, int(((a.max / ((c.size[0]) * (c.size[1]))) ** 0.5)))
    while (c.size[0] * z + 2 * M) * (c.size[1] * z + 2 * M) > a.max and z > 1: z -= 1
    big = c.resize((c.size[0] * z, c.size[1] * z), Image.NEAREST if z >= 4 else Image.LANCZOS)
    sheet = Image.new('RGB', (big.size[0] + 2 * M, big.size[1] + 2 * M), (20, 20, 20)); sheet.paste(big, (M, M))
    d = ImageDraw.Draw(sheet, 'RGBA')
    try: f = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 11)
    except Exception: f = ImageFont.load_default()
    k = im.size[0] / a.ptw if a.ptw else None
    step = 10 if z >= 3 else 20 if z == 2 else 50
    for x in range((x0 // step) * step, x1 + 1, step):
        if x < x0: continue
        px = M + (x - x0) * z; major = x % (step * 5) == 0
        d.line([(px, M), (px, M + big.size[1])], fill=(255, 0, 255, 150 if major else 50), width=1)
        if major: d.text((px - 12, 4), str(x), fill=(255, 255, 255), font=f)
        d.line([(px, M - (8 if major else 4)), (px, M)], fill=(255, 255, 255, 255))
    for y in range((y0 // step) * step, y1 + 1, step):
        if y < y0: continue
        py = M + (y - y0) * z; major = y % (step * 5) == 0
        d.line([(M, py), (M + big.size[0], py)], fill=(255, 0, 255, 150 if major else 50), width=1)
        if major: d.text((2, py - 6), str(y), fill=(255, 255, 255), font=f)
        d.line([(M - (8 if major else 4), py), (M, py)], fill=(255, 255, 255, 255))
    if k:        # pt rulers at the right and the bottom: a tick every 5 pt, a label every 10
        import math
        p0 = math.ceil(y0 / k / 5) * 5
        p = p0
        while p * k <= y1:
            py = M + (p * k - y0) * z; major = p % 10 == 0
            d.line([(M + big.size[0], py), (M + big.size[0] + (8 if major else 4), py)], fill=(120, 255, 120, 255))
            if major: d.text((M + big.size[0] + 10, py - 6), f'{p:g}', fill=(120, 255, 120), font=f)
            p += 5
        p = math.ceil(x0 / k / 5) * 5
        while p * k <= x1:
            px = M + (p * k - x0) * z; major = p % 10 == 0
            d.line([(px, M + big.size[1]), (px, M + big.size[1] + (8 if major else 4))], fill=(120, 255, 120, 255))
            if major and (p % 20 == 0 or z >= 3): d.text((px - 8, M + big.size[1] + 12), f'{p:g}', fill=(120, 255, 120), font=f)
            p += 5
    sheet.save(a.out); print(a.out, sheet.size, f'zoom {z}', f'px per pt {k:.4f}' if k else '')

if __name__ == '__main__': main()
