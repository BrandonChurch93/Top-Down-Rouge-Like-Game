#!/usr/bin/env python3
"""Build pixel-exact 852x1846 (ratio 0.4615) Reduce Motion cross-fade guide for UI67-3_m4_t1."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import numpy as np

W, H = 852, 1846
R = "/home/user/workspace/r6/refs/ui67_m4_from_lda/h67"

hud_src = Image.open(f"{R}/UI56-1_t2.webp").convert("RGBA").resize((W, H), Image.LANCZOS)
title_src = Image.open(f"{R}/UI67-3_m1_c_t1.webp").convert("RGBA").resize((W, H), Image.LANCZOS)

# 1. Clean seamless Borderland Keep Level 1 open meadow ground from UI56-1_t2 (no boss, no wooden fence)
patch = hud_src.crop((120, 1080, 720, 1560))  # 600x480 clean sunlit meadow + stone pavers
ground = Image.new("RGBA", (W, H), (108, 120, 48, 255))
for y in range(0, H, 440):
    for x in range(0, W, 560):
        p = patch.transpose(Image.FLIP_LEFT_RIGHT) if ((x // 560 + y // 440) % 2) else patch
        ground.paste(p, (x, y))
ground = ground.filter(ImageFilter.GaussianBlur(radius=1.5))

# 2. Motionless Reduce Motion cross-fade (~30% opacity) of Title art (NO RIDE button, NO settings gear)
title_clean = title_src.copy()
sky_patch = title_clean.crop((450, 16, 650, 190))
title_clean.paste(sky_patch, (648, 12))

mask = Image.new("L", (W, H), 0)
md = ImageDraw.Draw(mask)
for y in range(H):
    if y < 200:
        a = int(28 + 42 * (y / 200.0))
    elif y < 940:
        a = int(76 + 14 * np.sin((y - 200) / 740.0 * np.pi))  # ~30-35% clean motionless dissolve
    elif y < 1260:
        a = int(76 * (1.0 - (y - 940) / 320.0))
    else:
        a = 0
    md.line([(0, y), (W, y)], fill=a)

comp = Image.composite(title_clean, ground, mask)

# 3. Crisp UI56-1_t2 style HUD for Borderland Keep Level 1 opening at 00:00
d = ImageDraw.Draw(comp)
def font(sz, bold=True):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"):
        try: return ImageFont.truetype(p, sz)
        except: pass
    return ImageFont.load_default()

def ctext(box, txt, sz, fill=(250, 244, 224, 255)):
    f = font(sz)
    bb = d.textbbox((0, 0), txt, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = box[0] + (box[2] - box[0] - tw) // 2 - bb[0]
    y = box[1] + (box[3] - box[1] - th) // 2 - bb[1]
    d.text((x + 2, y + 2), txt, font=f, fill=(14, 10, 6, 235))
    d.text((x, y), txt, font=f, fill=fill)

# Top XP bar (y=18..42 — small top margin safe from edge)
d.rounded_rectangle([16, 18, W - 16, 42], radius=6, fill=(26, 24, 22, 245), outline=(202, 158, 76, 255), width=3)
d.rounded_rectangle([20, 22, 42, 38], radius=4, fill=(58, 182, 236, 255))

# Left Level 1 badge + red wax seal + 100 / 100 HP bar (large text >= 14 pt)
d.rounded_rectangle([16, 56, 188, 112], radius=8, fill=(36, 30, 26, 246), outline=(202, 158, 76, 255), width=3)
d.ellipse([20, 58, 70, 108], fill=(168, 28, 34, 255), outline=(224, 178, 86, 255), width=3)
ctext([68, 58, 186, 110], "Level 1", 26)

d.rounded_rectangle([194, 58, 376, 110], radius=8, fill=(166, 26, 32, 248), outline=(202, 158, 76, 255), width=3)
ctext([194, 58, 376, 110], "100 / 100", 26)

# Center timer: 00:00 (HUGE >= 22 pt)
ctext([380, 50, 560, 118], "00:00", 48, fill=(255, 248, 228, 255))

# Gold & kills counters right of timer (0 and 0, >= 14 pt)
d.rounded_rectangle([564, 54, 692, 102], radius=8, fill=(34, 28, 24, 245), outline=(202, 158, 76, 255), width=3)
d.ellipse([574, 64, 604, 92], fill=(240, 186, 56, 255), outline=(136, 92, 20, 255), width=2)
ctext([608, 56, 688, 100], "0", 30)

d.rounded_rectangle([564, 110, 692, 158], radius=8, fill=(34, 28, 24, 245), outline=(202, 158, 76, 255), width=3)
d.ellipse([576, 120, 602, 148], fill=(230, 216, 186, 255), outline=(88, 72, 52, 255), width=2)
ctext([608, 112, 688, 156], "0", 30)

# EXTRA-BIG top-right Pause button (||): 136x136 px = 62.7 x 62.7 pt (huge cushion above 48 pt floor!)
px1, py1, px2, py2 = 702, 50, 838, 186
d.rounded_rectangle([px1, py1, px2, py2], radius=14, fill=(44, 38, 32, 250), outline=(218, 172, 84, 255), width=5)
d.rounded_rectangle([px1 + 8, py1 + 8, px2 - 8, py2 - 8], radius=9, fill=(34, 28, 24, 248), outline=(146, 112, 56, 255), width=2)
d.rectangle([px1 + 38, py1 + 32, px1 + 58, py2 - 32], fill=(248, 238, 214, 255))
d.rectangle([px2 - 58, py1 + 32, px2 - 38, py2 - 32], fill=(248, 238, 214, 255))

# Top-left HUD weapon/relic grid matching UI56-1_t2 (slot 1 = starter Greatsword, rest empty)
for r in range(2):
    for c in range(6):
        sx = 18 + c * 52
        sy = 124 + r * 52
        outline = (228, 184, 88, 255) if (r == 0 and c == 0) else (120, 96, 62, 230)
        d.rounded_rectangle([sx, sy, sx + 46, sy + 46], radius=5, fill=(30, 26, 22, 238), outline=outline, width=2)
d.line([(26, 160), (54, 132)], fill=(228, 232, 240, 255), width=4)
d.line([(32, 148), (42, 158)], fill=(218, 172, 74, 255), width=3)

# Center playable top-down rider anchor mark (small gameplay-scale crimson knight on bay Destrier at Level 1 start)
d.rounded_rectangle([376, 1280, 476, 1292], radius=3, fill=(196, 36, 42, 248), outline=(24, 16, 12, 255), width=2)

out = "/home/user/workspace/r6/tmp/guides/UI67-3_m4_t1_guide.webp"
comp.convert("RGB").save(out, quality=92)
print("SAVED:", out, comp.size, "ratio:", round(W / H, 4))
