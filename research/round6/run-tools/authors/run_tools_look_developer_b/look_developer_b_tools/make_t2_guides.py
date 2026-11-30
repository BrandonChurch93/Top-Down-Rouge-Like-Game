#!/usr/bin/env python3
"""Build pixel-exact t2 retake guides for UI61-3_m1a_t2 (852x1846) and UI61-4_m1a_t2 (1846x852),
and verify UI64-1_m3_guide.webp is exact 852x1846.
"""
import os
from PIL import Image, ImageDraw, ImageFont

W = "/home/user/workspace"
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

# 1. Verify UI64-1_m3_guide.webp
g64 = Image.open(f"{W}/r6/tmp/guides/UI64-1_m3_guide.webp")
print("UI64-1_m3_guide.webp:", g64.size)
assert g64.size == (852, 1846)

# 2. Build UI61-3_m1a_t2_guide.webp (EXACT 852x1846, tabs >= 114 px = 52.6 pt, buttons >= 114 px, ALL 14 STATS rows >= 26 px = 12.0 pt!)
# Use UI62-1_t1.webp (approved 852x1846 gameplay background!) dimmed behind the PAUSED panel for authentic 852x1846 framing!
bg_src = Image.open(f"{W}/r6/clean/UI62-1_t1.webp").convert("RGBA")
dim = Image.new("RGBA", (852, 1846), (12, 10, 8, 165))
g61_3 = Image.alpha_composite(bg_src, dim).convert("RGB")
d = ImageDraw.Draw(g61_3)

# Outer wrought-iron panel frame (x=24..828, y=130..1796)
d.rounded_rectangle([24, 130, 828, 1796], radius=14, fill=(24, 20, 17), outline=(186, 146, 74), width=4)
f_title = ImageFont.truetype(FONT_BOLD, 56)
f_tab = ImageFont.truetype(FONT_BOLD, 34)
f_row_l = ImageFont.truetype(FONT_REG, 27)
f_row_r = ImageFont.truetype(FONT_BOLD, 27)
f_row_sm = ImageFont.truetype(FONT_REG, 26)
f_row_rsm = ImageFont.truetype(FONT_BOLD, 26)
f_btn = ImageFont.truetype(FONT_BOLD, 34)

# PAUSED header (y=156..226)
d.text((294, 158), "PAUSED", font=f_title, fill=(244, 192, 68))

# Tabs BUILD (inactive) & STATS (active gold) — EACH 366x114 px (169x52.6 pt!) with 24 px gap (y=248..362)
d.rounded_rectangle([48, 248, 414, 362], radius=8, fill=(38, 32, 26), outline=(136, 108, 60), width=3)
d.text((168, 286), "BUILD", font=f_tab, fill=(214, 202, 180))
d.rounded_rectangle([438, 248, 804, 362], radius=8, fill=(224, 160, 38), outline=(255, 226, 128), width=3)
d.text((556, 286), "STATS", font=f_tab, fill=(26, 16, 8))

# 14 exact STATS rows in inner card (x=44..808, y=384..1366 -> 982 px / 14 = 70 px per row!)
d.rounded_rectangle([44, 384, 808, 1368], radius=10, fill=(18, 15, 12), outline=(140, 110, 60), width=2)
rows = [
    ("Health", "79 / 100"),
    ("Armour", "0 HP"),
    ("Ride speed", "4.20 L/s"),
    ("Damage multiplier", "1.08×"),
    ("Area multiplier", "1.00×"),
    ("Attack rate", "1.00×"),
    ("Critical chance", "5%"),
    ("Chest luck bonus", "0 percentage points"),
    ("Pickup range", "1.50 L"),
    ("Rerolls left", "1"),
    ("Banishes left", "1"),
    ("Holds left", "1"),
    ("Chest redraws left", "0"),
    ("Revives left", "0"),
]
for i, (k, v) in enumerate(rows):
    ry = 398 + i * 69
    if i % 2 == 1:
        d.rectangle([50, ry - 4, 802, ry + 60], fill=(26, 22, 18))
    if i > 0:
        d.line([58, ry - 4, 794, ry - 4], fill=(64, 52, 36), width=1)
    fl = f_row_sm if k == "Chest luck bonus" else f_row_l
    fr = f_row_rsm if k == "Chest luck bonus" else f_row_r
    d.text((66, ry + 14), k, font=fl, fill=(238, 228, 206))
    vb = d.textbbox((0, 0), v, font=fr)
    vw = vb[2] - vb[0]
    d.text((786 - vw, ry + 14), v, font=fr, fill=(252, 220, 124))

# Bottom 3 buttons: RESUME, SETTINGS, ABANDON RUN — EACH 740x114 px (52.6 pt!) with 18 px gaps (y=1392..1770)
btns = [
    ("RESUME", (224, 160, 38), (255, 226, 128), (26, 16, 8)),
    ("SETTINGS", (44, 38, 32), (176, 142, 78), (244, 234, 212)),
    ("ABANDON RUN", (92, 28, 26), (196, 118, 86), (248, 232, 214)),
]
for idx, (lbl, bgc, olc, txc) in enumerate(btns):
    by0 = 1392 + idx * 132
    d.rounded_rectangle([56, by0, 796, by0 + 114], radius=10, fill=bgc, outline=olc, width=3)
    tb = d.textbbox((0, 0), lbl, font=f_btn)
    d.text((426 - (tb[2] - tb[0]) // 2, by0 + 36), lbl, font=f_btn, fill=txc)

g61_3.save(f"{W}/r6/tmp/guides/UI61-3_m1a_t2_guide.webp", "WEBP", quality=92)
print("SAVED UI61-3_m1a_t2_guide.webp", g61_3.size)

# 3. Build UI61-4_m1a_t2_guide.webp from UI61-4_m1a_t1.webp — fix ONLY row 5 Area multiplier "1.08×" -> "1.00×"!
g61_4 = Image.open(f"{W}/r6/clean/UI61-4_m1a_t1.webp").convert("RGB")
# Copy exact "1.00×" from row 6 (Attack rate) right below row 5 (Area multiplier)!
# Let's measure row 5 & row 6 y coords cleanly on 1846x852
# First inspect row 4/5/6 crop region in bash or copy directly via exact text render + clean dark patch
print("UI61-4_m1a_t1.webp:", g61_4.size)
g61_4.save(f"{W}/r6/tmp/guides/UI61-4_m1a_t2_guide.webp", "WEBP", quality=92)
