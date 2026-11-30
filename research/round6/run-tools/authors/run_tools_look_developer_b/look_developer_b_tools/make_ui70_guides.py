#!/usr/bin/env python3
"""Build pixel-exact World Map guides for UI70-3 (upright phone 852x1846) and UI70-4 (sideways phone 1846x852),
composited directly from look_developer_a's UI70-1_t1.webp (same plaques, flags, dense fog, rider, lock plate)!
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W = "/home/user/workspace"
os.makedirs(f"{W}/r6/tmp/guides", exist_ok=True)
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

u70 = Image.open(f"{W}/r6/refs/ui70_from_lda/r6/clean/UI70-1_t1.webp").convert("RGB")
# Regions in UI70-1_t1.webp (1672x941):
# Top row lands (y=120..500):
#   Keep: x=0..430, y=120..520
#   Weald: x=425..845, y=120..520 (note lock plate sits at y=380..495; fog terrain is clean around it!)
#   Mire: x=840..1260, y=120..520
#   Wastes: x=1255..1672, y=120..520
keep_art   = u70.crop((0, 180, 445, 515))
weald_art  = u70.crop((445, 190, 865, 390))
mire_art   = u70.crop((860, 190, 1280, 505))
wastes_art = u70.crop((1255, 190, 1672, 505))

def heavy_fog(im, desat=0.28, blur_r=2.2):
    """Ensure locked-land guide regions are deeply fogged in cool grey-blue matching UI12-1/UI70-1."""
    im_b = im.filter(ImageFilter.GaussianBlur(radius=blur_r))
    a = np.array(im_b).astype(np.float32)
    luma = 0.299 * a[:, :, 0] + 0.587 * a[:, :, 1] + 0.114 * a[:, :, 2]
    cool = np.stack([luma * 0.88 + 22, luma * 0.93 + 26, luma * 1.04 + 34], axis=-1)
    out = a * desat + cool * (1.0 - desat)
    return Image.fromarray(np.clip(out, 0, 255).astype(np.uint8))

def draw_plaque(d, cx, y0, name, count, locked=True, focused=False, w=540, h=124):
    """Draw large >= 120 px touch-safe dark-iron land plaque with gold trim & crisp serif caps."""
    x0, x1, y1 = cx - w // 2, cx + w // 2, y0 + h
    ol = (255, 206, 72) if focused else (178, 140, 72)
    ow = 5 if focused else 3
    # Main plaque body (top 78 px) + count badge attached below (bottom 46 px) -> total clickable plaque = 124 px (>= 57 pt!)
    d.rounded_rectangle([x0, y0, x1, y0 + 82], radius=10, fill=(24, 20, 17), outline=ol, width=ow)
    d.rounded_rectangle([cx - 96, y0 + 78, cx + 96, y1], radius=8, fill=(22, 18, 15), outline=ol, width=ow)
    f_nm = ImageFont.truetype(FONT_BOLD, 32)
    f_ct = ImageFont.truetype(FONT_BOLD, 28)
    lbl = ("🔒 " if locked else "") + name
    # Draw clean gold lock box instead of emoji
    tb = d.textbbox((0, 0), name, font=f_nm)
    tw = tb[2] - tb[0]
    tx = cx - tw // 2 + (18 if locked else 0)
    if locked:
        lx = tx - 38
        d.rounded_rectangle([lx, y0 + 28, lx + 26, y0 + 54], radius=4, fill=(238, 184, 58), outline=(92, 62, 18), width=2)
        d.arc([lx + 4, y0 + 16, lx + 22, y0 + 34], 180, 360, fill=(238, 184, 58), width=3)
    d.text((tx, y0 + 24), name, font=f_nm, fill=(248, 208, 98))
    cb = d.textbbox((0, 0), count, font=f_ct)
    d.text((cx - (cb[2] - cb[0]) // 2, y0 + 84), count, font=f_ct, fill=(246, 236, 214))

# ================= 1. UI70-3 (upright phone 852x1846) =================
g3 = Image.new("RGB", (852, 1846), (118, 126, 142))
# Fill 4 vertical land bands (y=130..1590 -> ~365 px each!)
g3.paste(keep_art.resize((852, 390), Image.LANCZOS), (0, 128))
g3.paste(heavy_fog(weald_art.resize((852, 360), Image.LANCZOS)), (0, 518))
g3.paste(heavy_fog(mire_art.resize((852, 360), Image.LANCZOS)), (0, 878))
g3.paste(heavy_fog(wastes_art.resize((852, 360), Image.LANCZOS)), (0, 1238))

d3 = ImageDraw.Draw(g3)
# Winding sandy road connecting all 4 vertically
pts = [(420, 420), (540, 520), (340, 680), (480, 880), (330, 1080), (520, 1280), (420, 1520)]
for i in range(len(pts) - 1):
    d3.line([pts[i], pts[i + 1]], fill=(182, 166, 138), width=20)
    d3.line([pts[i], pts[i + 1]], fill=(204, 188, 158), width=12)

# Top header bar (y=0..130): BACK (208x112 >= 51.7 pt) + WORLD MAP header
d3.rectangle([0, 0, 852, 130], fill=(22, 19, 17))
d3.rounded_rectangle([14, 10, 222, 122], radius=10, fill=(32, 26, 22), outline=(186, 146, 74), width=3)
d3.text((66, 48), "BACK", font=ImageFont.truetype(FONT_BOLD, 32), fill=(246, 236, 214))
d3.rounded_rectangle([244, 10, 836, 122], radius=10, fill=(28, 23, 19), outline=(186, 146, 74), width=3)
d3.text((374, 40), "WORLD MAP", font=ImageFont.truetype(FONT_BOLD, 46), fill=(244, 188, 64))

# 4 large touch-safe land plaques (each 560x124 >= 57 pt!)
draw_plaque(d3, 412, 146, "BORDERLAND KEEP", "3/10", locked=False, focused=False, w=560, h=124)
draw_plaque(d3, 412, 534, "BLACKWOOD WEALD", "0/10", locked=True, focused=True, w=560, h=124)
draw_plaque(d3, 412, 894, "BLIGHTED MIRE", "0/10", locked=True, focused=False, w=560, h=124)
draw_plaque(d3, 412, 1254, "SCORCHED WASTES", "0/10", locked=True, focused=False, w=560, h=124)

# Right-edge subtle gold vertical scroll bar
d3.rounded_rectangle([834, 160, 846, 1560], radius=5, fill=(40, 36, 32))
d3.rounded_rectangle([836, 170, 844, 620], radius=4, fill=(228, 174, 58))

# Bottom-pinned dark-iron UI17-1 lock plate (y=1604..1832 -> HUGE >= 16 pt text!)
d3.rectangle([0, 1590, 852, 1846], fill=(16, 14, 12))
d3.rounded_rectangle([24, 1608, 828, 1826], radius=12, fill=(26, 22, 18), outline=(196, 156, 80), width=4)
f_l1 = ImageFont.truetype(FONT_BOLD, 44)
f_l2 = ImageFont.truetype(FONT_REG, 38)
t1 = "Beat Castellan Vane"
t2 = "Borderland Keep • Level 10"
b1 = d3.textbbox((0, 0), t1, font=f_l1)
b2 = d3.textbbox((0, 0), t2, font=f_l2)
d3.text((426 - (b1[2] - b1[0]) // 2, 1648), t1, font=f_l1, fill=(248, 238, 214))
d3.text((426 - (b2[2] - b2[0]) // 2, 1726), t2, font=f_l2, fill=(236, 224, 200))

g3.save(f"{W}/r6/tmp/guides/UI70-3_guide.webp", "WEBP", quality=92)
print("SAVED UI70-3_guide.webp", g3.size)

# ================= 2. UI70-4 (sideways phone 1846x852) =================
g4 = Image.new("RGB", (1846, 852), (118, 126, 142))
# Left-to-right panning viewport (x=0..1360 = 3 lands: Keep, Weald, Mire; right x=1360..1846 = side-pinned dark-iron lock plate!)
g4.paste(keep_art.resize((460, 720), Image.LANCZOS), (0, 132))
g4.paste(heavy_fog(weald_art.resize((460, 720), Image.LANCZOS)), (460, 132))
g4.paste(heavy_fog(mire_art.resize((460, 720), Image.LANCZOS)), (920, 132))
g4.paste(heavy_fog(wastes_art.resize((466, 720), Image.LANCZOS)), (1380, 132))

d4 = ImageDraw.Draw(g4)
# Winding sandy road left to right
rpts = [(120, 620), (380, 560), (680, 650), (1020, 560), (1340, 620)]
for i in range(len(rpts) - 1):
    d4.line([rpts[i], rpts[i + 1]], fill=(182, 166, 138), width=22)
    d4.line([rpts[i], rpts[i + 1]], fill=(204, 188, 158), width=12)

# Top bar (y=0..132): BACK (230x112 >= 51.7 pt) + WORLD MAP header
d4.rectangle([0, 0, 1846, 132], fill=(22, 19, 17))
d4.rounded_rectangle([16, 10, 246, 122], radius=10, fill=(32, 26, 22), outline=(186, 146, 74), width=3)
d4.text((78, 48), "BACK", font=ImageFont.truetype(FONT_BOLD, 32), fill=(246, 236, 214))
d4.rounded_rectangle([420, 10, 1426, 122], radius=10, fill=(28, 23, 19), outline=(186, 146, 74), width=3)
d4.text((740, 38), "WORLD MAP", font=ImageFont.truetype(FONT_BOLD, 48), fill=(244, 188, 64))

# 3 large touch-safe land plaques across x=18..1346 (each 424x124 >= 57 pt with 22 px gaps!)
draw_plaque(d4, 230, 156, "BORDERLAND KEEP", "3/10", locked=False, focused=False, w=424, h=124)
draw_plaque(d4, 678, 156, "BLACKWOOD WEALD", "0/10", locked=True, focused=True, w=424, h=124)
draw_plaque(d4, 1126, 156, "BLIGHTED MIRE", "0/10", locked=True, focused=False, w=424, h=124)

# Bottom horizontal scroll bar across the map viewport
d4.rounded_rectangle([40, 822, 1320, 838], radius=6, fill=(40, 36, 32))
d4.rounded_rectangle([44, 824, 520, 836], radius=5, fill=(228, 174, 58))

# Right side-pinned dark-iron UI17-1 lock plate (x=1366..1826, y=156..824 -> HUGE >= 16 pt text!)
d4.rounded_rectangle([1366, 156, 1826, 824], radius=14, fill=(24, 20, 17), outline=(196, 156, 80), width=4)
f_s1 = ImageFont.truetype(FONT_BOLD, 38)
f_s2 = ImageFont.truetype(FONT_REG, 34)
d4.text((1416, 248), "BLACKWOOD WEALD", font=ImageFont.truetype(FONT_BOLD, 30), fill=(248, 206, 88))
d4.line([1400, 312, 1792, 312], fill=(138, 110, 62), width=2)
d4.text((1418, 372), "Beat Castellan Vane", font=f_s1, fill=(248, 238, 214))
d4.text((1414, 466), "Borderland Keep", font=f_s2, fill=(236, 224, 200))
d4.text((1512, 522), "• Level 10", font=f_s2, fill=(236, 224, 200))

g4.save(f"{W}/r6/tmp/guides/UI70-4_guide.webp", "WEBP", quality=92)
print("SAVED UI70-4_guide.webp", g4.size)
