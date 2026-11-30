#!/usr/bin/env python3
"""UI83-1 (follows UI51-2 m1, m2): by-code upright-phone live lord underbar plates (LR109, >= 14 pt)."""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W = "/home/user/workspace"
SRC_M1 = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI51-2_m1 - Clean - 852x1846.webp"
SRC_M2 = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI51-2_m2 - Clean - 852x1846.webp"
SRC_GRASS = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI19-3 - Clean - 852x1846.webp"
FONT_PATH = "/usr/share/fonts/truetype/noto/NotoSerif-Regular.ttf"

def feather_patch(dst: Image.Image, src: Image.Image, box, feather=6):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    mask = Image.new("L", (w, h), 0)
    md = ImageDraw.Draw(mask)
    md.rectangle([feather, feather, w - 1 - feather, h - 1 - feather], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(feather / 2.0))
    patch = src.crop(box)
    dst.paste(patch, (x0, y0), mask)

def draw_iron_plate(im: Image.Image, box, text: str, font_size: int = 33):
    x0, y0, x1, y1 = box
    w, h = x1 - x0, y1 - y0
    ch = min(11, h // 3)
    # Render at 2x supersampling for crisp metallic bevels and text
    S = 2
    pw, ph = (w + 16) * S, (h + 16) * S
    ox, oy = 8 * S, 8 * S
    layer = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    def poly(inset):
        i = inset * S
        c = max(2, ch * S - inset * S // 2)
        return [
            (ox + c + i, oy + i),
            (ox + w * S - c - i, oy + i),
            (ox + w * S - i, oy + ph // 2 - oy),  # wait: use exact y mid
        ]

    def chamfer_poly(inset):
        i = inset * S
        L, T, R, B = ox + i, oy + i, ox + w * S - i, oy + h * S - i
        c = max(3, int(ch * S * 0.85))
        return [(L + c, T), (R - c, T), (R, T + c), (R, B - c), (R - c, B), (L + c, B), (L, B - c), (L, T + c)]

    # Drop shadow
    sh = Image.new("RGBA", (pw, ph), (0, 0, 0, 0))
    sd = ImageDraw.Draw(sh)
    sh_poly = [(x, y + 3 * S) for x, y in chamfer_poly(-1)]
    sd.polygon(sh_poly, fill=(0, 0, 0, 185))
    sh = sh.filter(ImageFilter.GaussianBlur(3 * S))
    layer.alpha_composite(sh)

    # Outer dark iron edge
    d.polygon(chamfer_poly(0), fill=(20, 15, 10, 255))
    # Outer antique gold rim
    d.polygon(chamfer_poly(1.2), fill=(198, 160, 82, 255))
    # Inner bevel shadow of gold rim
    d.polygon(chamfer_poly(3.0), fill=(92, 68, 28, 255))
    # Forged dark iron interior
    d.polygon(chamfer_poly(4.2), fill=(26, 23, 20, 255))
    # Subtle top interior highlight line
    L, T, R, B = ox + 5 * S, oy + 5 * S, ox + (w - 5) * S, oy + (h - 5) * S
    c = max(3, int(ch * S * 0.65))
    d.line([(L + c, T + 1), (R - c, T + 1)], fill=(64, 54, 42, 200), width=2)

    # Small brass rivets at left and right ends
    ry = oy + (h * S) // 2
    for rx in (ox + 10 * S, ox + (w - 10) * S):
        r = 3 * S
        d.ellipse([rx - r, ry - r, rx + r, ry + r], fill=(165, 128, 58, 255), outline=(45, 32, 14, 255), width=2)
        d.ellipse([rx - r // 2, ry - r // 2, rx, ry], fill=(238, 212, 145, 255))

    # Crisp serif text
    font = ImageFont.truetype(FONT_PATH, font_size * S)
    tb = d.textbbox((0, 0), text, font=font)
    tw, th = tb[2] - tb[0], tb[3] - tb[1]
    tx = ox + (w * S - tw) // 2 - tb[0]
    ty = oy + (h * S - th) // 2 - tb[1]
    # Soft dark shadow behind letters
    d.text((tx + 2, ty + 3), text, font=font, fill=(0, 0, 0, 230))
    d.text((tx, ty), text, font=font, fill=(246, 243, 236, 255))

    down = layer.resize((w + 16, h + 16), Image.LANCZOS)
    im.paste(down, (x0 - 8, y0 - 8), down)

grass = Image.open(SRC_GRASS).convert("RGB")
m1_orig = Image.open(SRC_M1).convert("RGB")
m2_orig = Image.open(SRC_M2).convert("RGB")

# --- Build UI83-1_m1_t1 ---
im1 = m1_orig.copy()
# 1. Remove old Phase 2 of 3 beside Castellan Vane using clean grass from UI51-2_m2
feather_patch(im1, m2_orig, (652, 162, 836, 209), feather=5)
# 2. Remove old Guarded plate under boss bar using clean grass from UI19-3
feather_patch(im1, grass, (440, 248, 728, 300), feather=6)
# 3. Shift chest marker down cleanly by 28 px so Phase 2 of 3 has generous clearance
chest_crop = m1_orig.crop((758, 282, 848, 338))
# Patch old chest spot using clean open grass from UI19-3 at (580, 345, 676, 407)
clean_grass_patch = grass.crop((580, 345, 676, 407))
gmask = Image.new("L", clean_grass_patch.size, 0)
ImageDraw.Draw(gmask).rectangle([6, 6, clean_grass_patch.size[0]-7, clean_grass_patch.size[1]-7], fill=255)
gmask = gmask.filter(ImageFilter.GaussianBlur(3))
im1.paste(clean_grass_patch, (754, 280), gmask)
# Feather chest marker paste onto y=312..368
cmask = Image.new("L", chest_crop.size, 0)
ImageDraw.Draw(cmask).rectangle([4, 4, chest_crop.size[0]-5, chest_crop.size[1]-5], fill=255)
cmask = cmask.filter(ImageFilter.GaussianBlur(2))
im1.paste(chest_crop, (758, 312), cmask)

# 4. Draw Guarded (left end x=352 -> 487.1 canonical) and Phase 2 of 3 (right end x=839 -> 1161.0 canonical)
GUARDED_BOX = (352, 253, 532, 297)
PHASE2_BOX  = (605, 253, 839, 297)
draw_iron_plate(im1, GUARDED_BOX, "Guarded", font_size=32)
draw_iron_plate(im1, PHASE2_BOX, "Phase 2 of 3", font_size=32)

os.makedirs(f"{W}/r6/gen", exist_ok=True)
im1.save(f"{W}/r6/gen/UI83-1_m1_t2.png")

# --- Build UI83-1_m2_t1 ---
im2 = m2_orig.copy()
# 1. Remove old Level clear plate under boss bar using clean grass from UI19-3
feather_patch(im2, grass, (445, 248, 735, 300), feather=6)
# 2. Draw Level clear centred at x = 595.5 (canonical 824.1), no phase tag
CLEAR_BOX = (475, 253, 716, 297)
draw_iron_plate(im2, CLEAR_BOX, "Level clear", font_size=32)
im2.save(f"{W}/r6/gen/UI83-1_m2_t1.png")

s = 1179.0 / 852.0
print(json.dumps({
    "m1_guarded_1179": [round(GUARDED_BOX[0]*s, 1), round(GUARDED_BOX[2]*s, 1)],
    "m1_phase2_1179": [round(PHASE2_BOX[0]*s, 1), round(PHASE2_BOX[2]*s, 1)],
    "m1_gap_between_1179": round((PHASE2_BOX[0] - GUARDED_BOX[2])*s, 1),
    "m1_gap_below_bar_1179": round((GUARDED_BOX[1] - 246)*s, 1),
    "m2_clear_cx_1179": round(((CLEAR_BOX[0] + CLEAR_BOX[2])/2.0)*s, 1),
    "m2_gap_below_bar_1179": round((CLEAR_BOX[1] - 246)*s, 1),
}, indent=2))
