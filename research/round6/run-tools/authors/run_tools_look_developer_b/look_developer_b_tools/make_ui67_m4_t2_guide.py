#!/usr/bin/env python3
"""Build 934x1684 side-safe-margin guide for UI67-3_m4_t2 so crop6.py trims pure grass (x=79..855 -> 776x1684 = 0.4608)."""
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 934, 1684
t1 = Image.open("/home/user/workspace/r6/clean/UI67-3_m4_t1.webp").convert("RGBA")

# 1. Pure Borderland Keep sunlit grass base across full 934x1684 (extending cleanly into x=0..92 and x=842..934)
grass_tile = t1.crop((80, 1260, 860, 1660))  # 780x400 pure sunlit meadow + stone pavers
bg = Image.new("RGBA", (W, H), (112, 124, 48, 255))
for y in range(0, H, 380):
    for x in range(0, W, 740):
        tile = grass_tile.transpose(Image.FLIP_LEFT_RIGHT) if ((y // 380) % 2) else grass_tile
        bg.paste(tile, (x, y))
bg = bg.filter(ImageFilter.GaussianBlur(radius=1.2))

# 2. Take the approved cross-fade scene + playable knight from t1 (below HUD: y=210..1684), scale width cleanly into x=96..838 (width 742 px)
#    with soft horizontal feather into the pure meadow side margins so there are ZERO hard seams!
scene_w = 742
scene_crop = t1.crop((0, 238, 934, 1684)).resize((scene_w, H - 238), Image.LANCZOS)
fmask = Image.new("L", (scene_w, H - 238), 255)
fd = ImageDraw.Draw(fmask)
feather = 54
for i in range(feather):
    a = int(255 * (i / feather))
    fd.line([(i, 0), (i, H - 238)], fill=a)
    fd.line([(scene_w - 1 - i, 0), (scene_w - 1 - i, H - 238)], fill=a)
for j in range(44):
    fd.line([(0, j), (scene_w, j)], fill=int(255 * (j / 44)))
bg.paste(scene_crop, (96, 238), fmask)

# 3. Take the approved top HUD from t1 (y=0..220), scale cleanly to fit inside x=94..840 (width 746 px, height 204 px),
#    keeping Pause button generous (~122x122 px -> 61.8 pt on 776w cropped frame!) and ZERO pixels outside x=94..840!
#    Also add a small 14px top grass margin (y=0..14) so nothing touches the very top edge.
d = ImageDraw.Draw(bg)
def font(sz):
    for p in ("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf",
              "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"):
        try: return ImageFont.truetype(p, sz)
        except: pass
    return ImageFont.load_default()

def ctext(box, txt, sz, fill=(252, 246, 226, 255)):
    f = font(sz)
    bb = d.textbbox((0, 0), txt, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    x = box[0] + (box[2] - box[0] - tw) // 2 - bb[0]
    y = box[1] + (box[3] - box[1] - th) // 2 - bb[1]
    d.text((x + 2, y + 2), txt, font=f, fill=(14, 10, 6, 235))
    d.text((x, y), txt, font=f, fill=fill)

X0, X1 = 96, 838  # 742 px wide safe HUD zone (17 px inside x=79..855 crop on BOTH sides!)

# Top XP bar
d.rounded_rectangle([X0, 14, X1, 36], radius=6, fill=(26, 24, 22, 245), outline=(204, 160, 78, 255), width=3)
d.rounded_rectangle([X0 + 4, 18, X0 + 26, 32], radius=4, fill=(58, 182, 236, 255))

# Left Level 1 + red wax seal + 100 / 100 HP bar
d.rounded_rectangle([X0, 48, X0 + 158, 98], radius=8, fill=(36, 30, 26, 246), outline=(204, 160, 78, 255), width=3)
d.ellipse([X0 + 4, 50, X0 + 48, 94], fill=(168, 28, 34, 255), outline=(224, 178, 86, 255), width=3)
ctext([X0 + 48, 50, X0 + 156, 96], "Level 1", 23)

d.rounded_rectangle([X0 + 164, 50, X0 + 324, 96], radius=8, fill=(166, 26, 32, 248), outline=(204, 160, 78, 255), width=3)
ctext([X0 + 164, 50, X0 + 324, 96], "100 / 100", 23)

# Center timer: 00:00 (HUGE >= 21 pt at 776w)
ctext([X0 + 328, 44, X0 + 486, 102], "00:00", 42, fill=(255, 248, 228, 255))

# Gold & kills counters (0 and 0, >= 14 pt at 776w)
d.rounded_rectangle([X0 + 492, 48, X0 + 604, 92], radius=8, fill=(34, 28, 24, 245), outline=(204, 160, 78, 255), width=3)
d.ellipse([X0 + 500, 56, X0 + 528, 84], fill=(240, 186, 56, 255), outline=(136, 92, 20, 255), width=2)
ctext([X0 + 530, 50, X0 + 600, 90], "0", 27)

d.rounded_rectangle([X0 + 492, 98, X0 + 604, 142], radius=8, fill=(34, 28, 24, 245), outline=(204, 160, 78, 255), width=3)
d.ellipse([X0 + 502, 106, X0 + 526, 134], fill=(230, 216, 186, 255), outline=(88, 72, 52, 255), width=2)
ctext([X0 + 530, 100, X0 + 600, 140], "0", 27)

# BIG top-right Pause button (||): 126x126 px -> 63.8 x 63.8 pt on 776w crop (huge cushion over 48 pt!)
px1, py1, px2, py2 = X1 - 126, 46, X1, 172
d.rounded_rectangle([px1, py1, px2, py2], radius=12, fill=(44, 38, 32, 250), outline=(218, 172, 84, 255), width=5)
d.rounded_rectangle([px1 + 8, py1 + 8, px2 - 8, py2 - 8], radius=8, fill=(34, 28, 24, 248), outline=(146, 112, 56, 255), width=2)
d.rectangle([px1 + 36, py1 + 30, px1 + 54, py2 - 30], fill=(248, 238, 214, 255))
d.rectangle([px2 - 54, py1 + 30, px2 - 36, py2 - 30], fill=(248, 238, 214, 255))

# Weapon & relic slot grid (2x6 compact slots matching UI56-1_t2, slot 1 = starter Greatsword)
for r in range(2):
    for c in range(6):
        sx = X0 + 2 + c * 46
        sy = 108 + r * 46
        outline = (228, 184, 88, 255) if (r == 0 and c == 0) else (120, 96, 62, 230)
        d.rounded_rectangle([sx, sy, sx + 42, sy + 42], radius=5, fill=(30, 26, 22, 238), outline=outline, width=2)
d.line([(X0 + 10, 142), (X0 + 36, 116)], fill=(228, 232, 240, 255), width=4)
d.line([(X0 + 16, 130), (X0 + 26, 140)], fill=(218, 172, 74, 255), width=3)

out = "/home/user/workspace/r6/tmp/guides/UI67-3_m4_t2_guide.webp"
bg.convert("RGB").save(out, quality=92)
print("SAVED:", out, bg.size)
