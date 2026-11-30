#!/usr/bin/env python3
"""UI55-1_c board by code: UI9-4 clean original (left, 1254 px) beside the new square master and every PNG export at its
true pixel size, plus the 60x60 and 32x32 tick-check on #0E0E10 and #F2F2F7. Writes r6/gen/UI55-1_c_t1.png.
usage: python3 r6/code/UI55-1_board.py"""
import os
from PIL import Image, ImageDraw, ImageFont
W = "/home/user/workspace"; D = f"{W}/r6/code/UI55-1_exports"; out = f"{W}/r6/gen/UI55-1_c_t1.png"; assert not os.path.exists(out)
F = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 22)
B = Image.new("RGB", (7000, 1254 + 2 * 40 + 40), (40, 40, 44)); d = ImageDraw.Draw(B)
def put(im, x, y, label):
    B.paste(im.convert("RGB"), (x, y)); d.text((x, y + im.size[1] + 6), label, font=F, fill=(230, 230, 230))
put(Image.open(f"{W}/r6/refs/UI9-4_clean.png"), 40, 40, "UI9-4 (his pick), clean original 1254x1254")
M = Image.open(f"{W}/r6/gen/UI55-1_master_t1.png"); put(M, 1334, 40, "UI55-1 square master 1254x1254")
x0 = 2628; y = 40
ex = sorted(f for f in os.listdir(D) if f.endswith(".png"))
order = [f for f in ex if "1024" in f] + [f for f in ex if "1024" not in f]
col_x, col_y, colw = x0, 40, 0
for f in order:
    im = Image.open(f"{D}/{f}"); w, h = im.size
    if col_y + h + 40 > B.size[1] - 40: col_x += colw + 30; col_y = 40; colw = 0
    if col_x + w > B.size[0]: B = B.crop((0, 0, col_x + w + 40, B.size[1])); d = ImageDraw.Draw(B)
    short = f.replace("Rouge lite Game - UI55-1 ", "").replace(".png", "")
    put(im, col_x, col_y, short); col_y += h + 40; colw = max(colw, w, 330)
# tick-check swatches
for bg, name in (((14, 14, 16), "#0E0E10"), ((242, 242, 247), "#F2F2F7")):
    sw = Image.new("RGB", (60 + 32 + 60, 92), bg); sw.paste(M.resize((60, 60), Image.LANCZOS), (16, 16)); sw.paste(M.resize((32, 32), Image.LANCZOS), (96, 30))
    if col_y + 140 > B.size[1] - 40: col_x += colw + 30; col_y = 40
    if col_x + 160 > B.size[0]: B = B.crop((0, 0, col_x + 200, B.size[1])); d = ImageDraw.Draw(B)
    put(sw, col_x, col_y, f"60 and 32 px on {name}"); col_y += 140
maxx = col_x + colw + 40; B = B.crop((0, 0, maxx, B.size[1])); B.save(out); print(out, B.size)
