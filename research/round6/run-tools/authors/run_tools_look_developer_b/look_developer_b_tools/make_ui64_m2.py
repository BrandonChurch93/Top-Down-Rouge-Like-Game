#!/usr/bin/env python3
"""By-code build for UI64-1_m2_t1: Found-weapon banner / portrait (852x1846).
Follows UI29-3_m2 (clean 852x1846):
- Wraps exact run.found.banner text after the colon onto two lines inside a single neutral dark-iron + gold-trim plate
  at audit y=286..372 (941 px audit width -> y=259..337 on 852w, height 78 px = 108 px @1179w), >= 12 pt type.
- Keeps the original 6+6 HUD, Greatsword rank 1, rider, unclaimed Pyre Nova icon, and Borderland Keep field.
- Upgrades top-right Pause button to >= 48 pt (from UI56-1_t2) with Gold 0 / Kill 0 stacked cleanly beside it, zero overlaps.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W = "/home/user/workspace"
src_path = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI29-3_m2 - Clean - 852x1846.webp"
hud_path = f"{W}/r6/clean/UI56-1_t2.webp"
out_path = f"{W}/r6/clean/UI64-1_m2_t1.webp"

im = Image.open(src_path).convert("RGB")
hud = Image.open(hud_path).convert("RGB")
w, h = im.size
assert (w, h) == (852, 1846), (w, h)

# 1. Extract the Pyre Nova ring icon cleanly from the old banner (around x=142..236, y=452..546)
icon_crop = im.crop((142, 452, 238, 548)).convert("RGBA")
# Make dark plate background around the fire ring transparent so it blends into the new banner plate
ic = np.array(icon_crop)
lum = ic[:, :, :3].max(axis=2)
# smooth alpha from dark plate (~30-45) up to bright orange flame (>75)
alpha = np.clip((lum.astype(np.float32) - 42.0) / 36.0 * 255.0, 0, 255).astype(np.uint8)
# circular mask inside 96x96
yy, xx = np.ogrid[:ic.shape[0], :ic.shape[1]]
r2 = (xx - 48) ** 2 + (yy - 48) ** 2
alpha[r2 > 45 ** 2] = 0
ic[:, :, 3] = alpha
pyre_icon = Image.fromarray(ic, "RGBA").resize((66, 66), Image.LANCZOS)

# 2. Remove old single-line banner at x=80..772, y=436..564 by seamlessly patching from clean grass just below it (y=570..698)
patch = im.crop((80, 570, 772, 698))
# feather top & bottom edges of patch so transition is invisible
mask = Image.new("L", patch.size, 255)
md = ImageDraw.Draw(mask)
for i in range(14):
    v = int(255 * i / 14)
    md.line([(0, i), (patch.width, i)], fill=v)
    md.line([(0, patch.height - 1 - i), (patch.width, patch.height - 1 - i)], fill=v)
    md.line([(i, 0), (i, patch.height)], fill=v)
    md.line([(patch.width - 1 - i, 0), (patch.width - 1 - i, patch.height)], fill=v)
im.paste(patch, (80, 436), mask)

# 3. Upgrade top-right Pause button to >= 48 pt (112x112 px = 51.7 pt on 852w) with Gold 0 / Kill 0 stacked neatly left of it
# First patch out old gold/kill/pause area (x=582..852, y=38..178) using clean grass from below (x=582..852, y=260..400)
bg_patch = im.crop((582, 260, 852, 400))
im.paste(bg_patch, (582, 38))

# Take clean Pause button from UI56-1_t2 (x=722..843, y=42..163 -> 121x121 -> resize to 112x112 = 51.7 pt)
pause_btn = hud.crop((722, 42, 843, 163)).resize((112, 112), Image.LANCZOS)
im.paste(pause_btn, (730, 44))

# Take clean Gold pill from UI29-3_m2 original (shows coin icon + 0!) and place left of Pause
orig = Image.open(src_path).convert("RGB")
gold_pill = orig.crop((628, 48, 760, 108))  # 132x60 with coin + "0"
im.paste(gold_pill, (592, 44))

# Take clean Kill pill from UI29-3_m2 original (shows skull icon + 0!) and place right below Gold pill, left of Pause
kill_pill = orig.crop((752, 118, 842, 162)).resize((112, 50), Image.LANCZOS)
im.paste(kill_pill, (612, 108))

# 4. Draw neutral dark-iron + warm-gold-trim two-line Found-weapon banner at exact audit zone:
# Audit y=286..372 on 941w -> y=259..337 on 852w (78 px tall = 108 px canonical @1179w), x=48..804 (756 px wide)
bx0, by0, bx1, by1 = 46, 259, 806, 337
bw, bh = bx1 - bx0, by1 - by0
plate = Image.new("RGBA", (bw + 16, bh + 16), (0, 0, 0, 0))
pd = ImageDraw.Draw(plate)
# soft drop shadow
pd.rounded_rectangle([10, 10, bw + 12, bh + 12], radius=12, fill=(0, 0, 0, 170))
plate = plate.filter(ImageFilter.GaussianBlur(3))
pd = ImageDraw.Draw(plate)
# dark iron chamfered/rounded outer bevel + gold trim + deep charcoal interior
pd.rounded_rectangle([8, 8, bw + 8, bh + 8], radius=10, fill=(32, 26, 20, 245), outline=(198, 152, 68, 255), width=3)
pd.rounded_rectangle([13, 13, bw + 3, bh + 3], radius=7, fill=(24, 20, 16, 248), outline=(126, 94, 42, 220), width=1)
# corner rivets
for rx, ry in [(22, 47), (bw - 6, 47)]:
    pd.ellipse([rx - 4, ry - 4, rx + 4, ry + 4], fill=(182, 140, 68, 255), outline=(58, 42, 18, 255), width=1)

# Paste Pyre Nova icon on left inside banner
plate.alpha_composite(pyre_icon, (34, 14))

# Two-line typography >= 12 pt (36 px @1179w -> >= 26 px @852w -> use 28 px line 1 & 29 px line 2!)
font1 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 27)
font2 = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf", 29)
line1 = "A weapon can be found on this level:"
line2 = "Pyre Nova"

# Center text block horizontally in the region right of the icon (x=108 .. bw-22)
tx_center = (108 + (bw - 20)) // 2
b1 = pd.textbbox((0, 0), line1, font=font1)
b2 = pd.textbbox((0, 0), line2, font=font2)
w1, h1 = b1[2] - b1[0], b1[3] - b1[1]
w2, h2 = b2[2] - b2[0], b2[3] - b2[1]

# Slight dark drop shadow for crisp legibility
x1_pos = tx_center - w1 // 2 - b1[0]
y1_pos = 18 - b1[1]
x2_pos = tx_center - w2 // 2 - b2[0]
y2_pos = 51 - b2[1]

pd.text((x1_pos + 1, y1_pos + 2), line1, font=font1, fill=(0, 0, 0, 220))
pd.text((x1_pos, y1_pos), line1, font=font1, fill=(246, 236, 214, 255))
pd.text((x2_pos + 1, y2_pos + 2), line2, font=font2, fill=(0, 0, 0, 220))
pd.text((x2_pos, y2_pos), line2, font=font2, fill=(255, 212, 102, 255))

im_rgba = im.convert("RGBA")
im_rgba.alpha_composite(plate, (bx0 - 8, by0 - 8))
im_rgba.convert("RGB").save(out_path, "WEBP", quality=92, method=6)
print("SAVED:", out_path, im_rgba.size)
