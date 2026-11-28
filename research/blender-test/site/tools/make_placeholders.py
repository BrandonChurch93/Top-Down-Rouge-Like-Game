#!/usr/bin/env python3
"""Generate placeholder art in art/PLACEHOLDER/ following the art contract.

Simple but distinguishable shapes with moving legs so gait/speed coupling can be checked.
Usage: python3 tools/make_placeholders.py
"""
import math
import os
import random

from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "art", "PLACEHOLDER")
INK = (20, 16, 14, 255)


def canvas(w, h):
    return Image.new("RGBA", (w, h), (0, 0, 0, 0))


def leg(d, x, y, length, ang, width, col):
    x2 = x + math.sin(ang) * length
    y2 = y + math.cos(ang) * length
    d.line([(x, y), (x2, y2)], fill=INK, width=width + 4)
    d.line([(x, y), (x2, y2)], fill=col, width=width)


def ellipse(d, box, col, outline=INK, w=4):
    d.ellipse(box, fill=col, outline=outline, width=w)


def knight(i, n=6):
    W, H = 360, 300
    im = canvas(W, H)
    d = ImageDraw.Draw(im)
    p = i / n * 2 * math.pi
    bob = math.sin(p * 2) * 6
    cx, by = W // 2, 180 + bob
    # legs (4), gallop phase offsets
    for k, off in enumerate([0, 0.6, 3.1, 3.7]):
        lx = cx - 70 + (k // 2) * 120 + (k % 2) * 14
        leg(d, lx, by + 10, 96 - bob, math.sin(p + off) * 0.7, 12, (90, 55, 35, 255))
    ellipse(d, (cx - 100, by - 40, cx + 90, by + 36), (110, 66, 40, 255))  # horse body
    ellipse(d, (cx + 60, by - 90, cx + 130, by - 30), (110, 66, 40, 255))  # head
    d.polygon([(cx - 90, by - 30), (cx - 70, by + 20), (cx + 70, by + 20), (cx + 80, by - 30)], fill=(170, 20, 30, 255), outline=INK)  # caparison
    # rider
    d.polygon([(cx - 30, by - 110), (cx - 110 - bob * 2, by - 70), (cx - 40, by - 30)], fill=(190, 20, 35, 255), outline=INK)  # cloak
    ellipse(d, (cx - 28, by - 120, cx + 22, by - 40), (190, 195, 205, 255))  # torso
    ellipse(d, (cx - 20, by - 160, cx + 16, by - 118), (200, 205, 215, 255))  # helm
    d.polygon([(cx - 4, by - 162), (cx - 40, by - 190), (cx - 30, by - 150)], fill=(220, 30, 40, 255), outline=INK)  # plume
    d.line([(cx, by - 80), (cx + 175, by - 105)], fill=INK, width=9)
    d.line([(cx, by - 80), (cx + 175, by - 105)], fill=(230, 200, 90, 255), width=5)  # lance
    return im


def walker(i, n, kind):
    p = i / n * 2 * math.pi
    if kind == "raider":
        W, H = 200, 220
        im = canvas(W, H)
        d = ImageDraw.Draw(im)
        cx, hip = W // 2, 150
        for off in (0, math.pi):
            leg(d, cx, hip, 62, math.sin(p + off) * 0.6, 12, (70, 50, 40, 255))
        ellipse(d, (cx - 38, hip - 90, cx + 34, hip + 6), (140, 85, 55, 255))
        ellipse(d, (cx - 22, hip - 140, cx + 40, hip - 80), (170, 110, 90, 255))  # boar head
        d.polygon([(cx + 30, hip - 112), (cx + 60, hip - 105), (cx + 32, hip - 96)], fill=(240, 230, 200, 255), outline=INK)  # tusk
        ellipse(d, (cx - 60, hip - 80, cx - 10, hip - 20), (120, 90, 50, 255))  # round shield
        d.rectangle((cx + 30, hip - 70, cx + 62, hip - 50), fill=(200, 200, 210, 255), outline=INK, width=3)  # cleaver
        return im
    if kind == "hound":
        W, H = 220, 150
        im = canvas(W, H)
        d = ImageDraw.Draw(im)
        cx, by = W // 2, 85
        for k, off in enumerate([0, 0.5, 3.1, 3.6]):
            leg(d, cx - 55 + (k // 2) * 100, by + 10, 48, math.sin(p + off) * 0.9, 10, (110, 110, 115, 255))
        ellipse(d, (cx - 75, by - 30, cx + 60, by + 24), (140, 140, 148, 255))
        ellipse(d, (cx + 40, by - 50, cx + 95, by - 5), (150, 150, 158, 255))
        d.polygon([(cx - 20, by - 26), (cx - 60, by - 62), (cx + 4, by - 30)], fill=(120, 120, 130, 255), outline=INK)  # wing
        return im
    # ogre
    W, H = 320, 340
    im = canvas(W, H)
    d = ImageDraw.Draw(im)
    cx, hip = W // 2, 230
    for off in (0, math.pi):
        leg(d, cx + (-30 if off == 0 else 30), hip, 100, math.sin(p + off) * 0.45, 26, (90, 70, 55, 255))
    ellipse(d, (cx - 85, hip - 160, cx + 85, hip + 20), (150, 90, 60, 255))
    ellipse(d, (cx - 40, hip - 215, cx + 40, hip - 140), (120, 130, 110, 255))
    d.rectangle((cx - 130, hip - 150, cx - 70, hip - 10), fill=(140, 40, 40, 255), outline=INK, width=5)  # tower shield
    return im


def explosion(i, n=6):
    W = H = 400
    im = canvas(W, H)
    d = ImageDraw.Draw(im)
    t = i / (n - 1)
    r = 50 + 140 * t
    if t < 0.7:
        col = (255, int(240 - 160 * t), int(160 - 150 * t), int(255 * (1 - t * 0.4)))
        ellipse(d, (W / 2 - r, H / 2 - r, W / 2 + r, H / 2 + r), col, outline=(255, 120, 20, 255), w=8)
        r2 = r * 0.55
        ellipse(d, (W / 2 - r2, H / 2 - r2, W / 2 + r2, H / 2 + r2), (255, 255, 220, 255), outline=None, w=0)
    else:
        rnd = random.Random(i)
        for _ in range(9):
            a = rnd.random() * 6.28
            x, y = W / 2 + math.cos(a) * r * 0.5, H / 2 + math.sin(a) * r * 0.5
            rr = 40 + rnd.random() * 30
            ellipse(d, (x - rr, y - rr, x + rr, y + rr), (90, 85, 80, int(200 * (1.6 - t))), outline=None, w=0)
    return im


def single(name):
    if name == "axe":
        im = canvas(128, 128)
        d = ImageDraw.Draw(im)
        d.line([(30, 110), (90, 30)], fill=INK, width=12)
        d.line([(30, 110), (90, 30)], fill=(120, 80, 40, 255), width=7)
        d.pieslice((60, 10, 124, 74), 200, 380, fill=(255, 140, 30, 255), outline=INK, width=4)
        return im
    if name == "arrow":
        im = canvas(160, 40)
        d = ImageDraw.Draw(im)
        d.line([(10, 20), (130, 20)], fill=(255, 150, 40, 255), width=8)
        d.polygon([(125, 6), (156, 20), (125, 34)], fill=(255, 230, 120, 255), outline=INK)
        d.polygon([(6, 8), (30, 20), (6, 32)], fill=(220, 60, 30, 255))
        return im
    if name.startswith("gem"):
        col = (60, 230, 255, 255) if "cyan" in name else (170, 90, 255, 255)
        im = canvas(64, 80)
        d = ImageDraw.Draw(im)
        d.polygon([(32, 4), (60, 40), (32, 76), (4, 40)], fill=col, outline=INK)
        d.polygon([(32, 10), (46, 34), (32, 30)], fill=(255, 255, 255, 220))
        return im
    if name == "coin":
        im = canvas(64, 64)
        d = ImageDraw.Draw(im)
        ellipse(d, (4, 4, 60, 60), (250, 200, 50, 255))
        ellipse(d, (18, 18, 46, 46), (255, 230, 110, 255), outline=(190, 140, 30, 255), w=3)
        return im
    if name == "chest":
        im = canvas(140, 120)
        d = ImageDraw.Draw(im)
        d.rectangle((10, 40, 130, 112), fill=(130, 70, 30, 255), outline=INK, width=5)
        d.rectangle((10, 18, 130, 48), fill=(160, 90, 40, 255), outline=INK, width=5)
        d.rectangle((62, 40, 78, 64), fill=(240, 200, 60, 255), outline=INK, width=3)
        return im
    raise ValueError(name)


def ground():
    W, H = 1672, 941
    im = Image.new("RGB", (W, H), (78, 120, 58))
    d = ImageDraw.Draw(im)
    rnd = random.Random(7)
    for _ in range(2600):
        x, y = rnd.random() * W, rnd.random() * H
        r = rnd.random() * 18 + 4
        g = rnd.randint(-18, 18)
        d.ellipse((x - r, y - r * 0.7, x + r, y + r * 0.7), fill=(78 + g, 122 + g, 56 + g // 2))
    for _ in range(90):
        x, y = rnd.random() * W, rnd.random() * H
        r = rnd.random() * 14 + 6
        d.ellipse((x - r, y - r * 0.7, x + r, y + r * 0.7), fill=(130, 128, 120), outline=(60, 58, 55), width=2)
    # a path and a stream so camera motion is easy to judge
    d.line([(0, 300), (500, 420), (900, 380), (1672, 640)], fill=(150, 125, 85), width=40)
    d.line([(1100, 0), (1000, 400), (1200, 941)], fill=(70, 130, 170), width=28)
    # grid of faint markers to check scrolling smoothness and seams
    for gx in range(0, W, 200):
        d.line([(gx, 0), (gx, H)], fill=(70, 108, 52), width=1)
    for gy in range(0, H, 200):
        d.line([(0, gy), (W, gy)], fill=(70, 108, 52), width=1)
    return im.filter(ImageFilter.GaussianBlur(0.6))


def main():
    os.makedirs(OUT, exist_ok=True)
    for i in range(6):
        knight(i).save(os.path.join(OUT, f"knight_{i}.png"))
        explosion(i).save(os.path.join(OUT, f"explosion_{i}.png"))
    for kind in ("raider", "hound", "ogre"):
        for i in range(4):
            walker(i, 4, kind).save(os.path.join(OUT, f"{kind}_{i}.png"))
    for name in ("axe", "arrow", "gem_cyan", "gem_violet", "coin", "chest"):
        single(name).save(os.path.join(OUT, f"{name}.png"))
    ground().save(os.path.join(OUT, "ground.png"))
    print("placeholders written to", OUT)


if __name__ == "__main__":
    main()
