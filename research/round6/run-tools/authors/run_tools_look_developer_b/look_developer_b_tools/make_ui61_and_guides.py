#!/usr/bin/env python3
"""By-code build for UI61-1..4_m1b_t1 (Pause / Build selected focus)
AND pixel-exact layout guides for UI61-1..4_m1a (Pause / Stats selected), UI62-1, and UI64-1_m3.
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

W = "/home/user/workspace"
os.makedirs(f"{W}/r6/tmp/guides", exist_ok=True)
os.makedirs(f"{W}/r6/clean", exist_ok=True)

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

def draw_detached_focus(im, box, ring_w=3, gap=3, corner=8):
    """Draw a detached warm-gold outer focus outline with a clear dark gap and >= 3:1 grayscale contrast."""
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(im)
    # 1. Clear dark gap ring right outside the button/tab edge
    gx0, gy0, gx1, gy1 = x0 - gap, y0 - gap, x1 + gap, y1 + gap
    d.rounded_rectangle([gx0, gy0, gx1, gy1], radius=corner + gap, outline=(14, 11, 8), width=gap + 1)
    # 2. Bright detached warm-gold focus outline outside the dark gap
    rx0, ry0, rx1, ry1 = gx0 - ring_w, gy0 - ring_w, gx1 + ring_w, gy1 + ring_w
    # Outer thin dark halo for >10:1 grayscale contrast against any background pixel
    d.rounded_rectangle([rx0 - 1, ry0 - 1, rx1 + 1, ry1 + 1], radius=corner + gap + ring_w + 1, outline=(12, 9, 7), width=2)
    d.rounded_rectangle([rx0, ry0, rx1, ry1], radius=corner + gap + ring_w, outline=(255, 228, 128), width=ring_w)

def clean_resume_glow(im, resume_box, pad=16, bg_color=(24, 19, 14)):
    """Remove baked outer focus outline/glow around RESUME while keeping the inner gold RESUME button face intact."""
    x0, y0, x1, y1 = resume_box
    a = np.array(im)
    h, w = a.shape[:2]
    # Trim 5 px outside the inner gold bevel so the thin baked focus outline + glow halo are completely removed
    ix0, iy0, ix1, iy1 = x0 + 4, y0 + 4, x1 - 4, y1 - 4
    rx0, ry0, rx1, ry1 = max(0, x0 - pad), max(0, y0 - pad), min(w - 1, x1 + pad), min(h - 1, y1 + pad)
    for y in range(ry0, ry1 + 1):
        for x in range(rx0, rx1 + 1):
            if ix0 <= x <= ix1 and iy0 <= y <= iy1:
                continue
            r, g, b = int(a[y, x, 0]), int(a[y, x, 1]), int(a[y, x, 2])
            if r > 36 and r > b + 12:
                a[y, x] = bg_color
    return Image.fromarray(a)

# Exact coordinates measured on Round 5 clean UI26-1..4_m1
UI26_SPECS = [
    ("UI61-1", "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI26-1_m1 - Clean - 1672x941.webp",
     {"build": (813, 303, 1072, 362), "stats": (1076, 303, 1308, 362), "resume": (369, 424, 762, 521), "pane": (812, 376, 1306, 826),
      "ring_w": 3, "gap": 3, "font_sz": 18, "row_h": 31, "pad_x": 16}),
    ("UI61-2", "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI26-2_m1 take 2 - Clean - 1448x1086.webp",
     {"build": (659, 333, 951, 398), "stats": (958, 333, 1236, 398), "resume": (210, 453, 608, 550), "pane": (654, 418, 1240, 938),
      "ring_w": 4, "gap": 4, "font_sz": 21, "row_h": 36, "pad_x": 18}),
    ("UI61-3", "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI26-3_m1 - Clean - 852x1846.webp",
     {"build": (106, 659, 421, 735), "stats": (443, 659, 750, 735), "resume": (87, 1532, 419, 1630), "pane": (98, 770, 736, 1480),
      "ring_w": 5, "gap": 5, "font_sz": 25, "row_h": 49, "pad_x": 20}),
    ("UI61-4", "game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI26-4_m1 - Clean - 1846x852.webp",
     {"build": (877, 261, 1192, 323), "stats": (1192, 261, 1456, 323), "resume": (411, 383, 811, 471), "pane": (876, 336, 1466, 758),
      "ring_w": 5, "gap": 4, "font_sz": 23, "row_h": 29, "pad_x": 16}),
]

STATS_ROWS = [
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

# 1. Build UI61-1..4_m1b_t1 (BY CODE: Build selected focus) AND UI61-1..4_m1a_guide.webp (Stats selected guides)
for tile, rel, sp in UI26_SPECS:
    im0 = Image.open(f"{W}/{rel}").convert("RGB")
    # Remove outer glow on RESUME
    im_b = clean_resume_glow(im0, sp["resume"], pad=11)
    # Add crisp detached focus outline on BUILD tab
    draw_detached_focus(im_b, sp["build"], ring_w=sp["ring_w"], gap=sp["gap"])
    out_b = f"{W}/r6/clean/{tile}_m1b_t1.webp"
    im_b.save(out_b, "WEBP", quality=92, method=6)
    print("BY-CODE SAVED:", out_b, im_b.size)

    # Now build pixel-exact guide for m1a (STATS selected + 14 rows!)
    im_s = clean_resume_glow(im0, sp["resume"], pad=11)
    d = ImageDraw.Draw(im_s)
    bx0, by0, bx1, by1 = sp["build"]
    sx0, sy0, sx1, sy1 = sp["stats"]

    # Draw BUILD as inactive dark iron tab
    d.rounded_rectangle([bx0 - 2, by0 - 2, bx1 + 2, by1 + 2], radius=7, fill=(38, 34, 30), outline=(128, 114, 92), width=2)
    f_tab = ImageFont.truetype(FONT_BOLD, int((by1 - by0) * 0.48))
    tb = d.textbbox((0, 0), "BUILD", font=f_tab)
    d.text(((bx0 + bx1) // 2 - (tb[2] - tb[0]) // 2 - tb[0], (by0 + by1) // 2 - (tb[3] - tb[1]) // 2 - tb[1]),
           "BUILD", font=f_tab, fill=(216, 206, 188))

    # Draw STATS as active warm gold tab + detached focus outline
    d.rounded_rectangle([sx0, sy0, sx1, sy1], radius=7, fill=(222, 162, 46), outline=(255, 224, 124), width=3)
    d.rounded_rectangle([sx0 + 4, sy0 + 4, sx1 - 4, sy1 - 4], radius=5, fill=(208, 146, 36), outline=(146, 94, 22), width=1)
    sb = d.textbbox((0, 0), "STATS", font=f_tab)
    d.text(((sx0 + sx1) // 2 - (sb[2] - sb[0]) // 2 - sb[0], (sy0 + sy1) // 2 - (sb[3] - sb[1]) // 2 - sb[1]),
           "STATS", font=f_tab, fill=(28, 18, 8))
    draw_detached_focus(im_s, (sx0, sy0, sx1, sy1), ring_w=sp["ring_w"], gap=sp["gap"])

    # Fill right pane with clean dark iron surface and all 14 STATS rows
    px0, py0, px1, py1 = sp["pane"]
    d.rounded_rectangle([px0, py0, px1, py1], radius=8, fill=(24, 20, 16), outline=(138, 112, 68), width=2)
    f_lbl = ImageFont.truetype(FONT_REG, sp["font_sz"])
    f_val = ImageFont.truetype(FONT_BOLD, sp["font_sz"])
    total_h = sp["row_h"] * len(STATS_ROWS)
    y_start = py0 + max(4, (py1 - py0 - total_h) // 2)
    for i, (lbl, val) in enumerate(STATS_ROWS):
        ry0 = y_start + i * sp["row_h"]
        ry1 = ry0 + sp["row_h"]
        if i % 2 == 1:
            d.rectangle([px0 + 6, ry0 + 1, px1 - 6, ry1 - 1], fill=(32, 27, 22))
        if i > 0:
            d.line([(px0 + 10, ry0), (px1 - 10, ry0)], fill=(64, 52, 36), width=1)
        lb = d.textbbox((0, 0), lbl, font=f_lbl)
        vb = d.textbbox((0, 0), val, font=f_val)
        cy = (ry0 + ry1) // 2
        d.text((px0 + sp["pad_x"], cy - (lb[3] - lb[1]) // 2 - lb[1]), lbl, font=f_lbl, fill=(238, 228, 208))
        d.text((px1 - sp["pad_x"] - (vb[2] - vb[0]) - vb[0], cy - (vb[3] - vb[1]) // 2 - vb[1]), val, font=f_val, fill=(252, 212, 108))

    out_g = f"{W}/r6/tmp/guides/{tile}_m1a_guide.webp"
    im_s.save(out_g, "WEBP", quality=92)
    print("GUIDE SAVED:", out_g, im_s.size)

# 2. Build pixel-exact 852x1846 guide for UI62-1 (Victory upright phone, 4 action rows >= 114 px tall = 52.6 pt!)
v0 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI27-3 take 2 - Clean - 852x1846.webp").convert("RGB")
vg = v0.copy()
# Fill interior panel from y=842 to y=1792 with dark charcoal panel texture
d = ImageDraw.Draw(vg)
d.rectangle([62, 842, 788, 1794], fill=(24, 20, 16))
# Move "Damage by weapon" + 6 weapon rows (orig y=976..1396 -> height 420) UP to y=854..1274!
dmg_block = v0.crop((62, 976, 788, 1396))
vg.paste(dmg_block, (62, 854))
# Scale each of the 4 action rows cleanly to 114 px tall (52.6 pt = 158 px @1179w, well above 144 px!) with 14 px gaps:
# y positions: 1292..1406, 1420..1534, 1548..1662, 1676..1790 (ends at 1790, inside frame y=1815!)
btns = [
    v0.crop((80, 1408, 772, 1516)),  # NEXT LEVEL (gold)
    v0.crop((90, 1524, 762, 1600)),  # UPGRADES
    v0.crop((90, 1612, 762, 1688)),  # RETRY
    v0.crop((90, 1700, 762, 1784)),  # MAIN MENU
]
ys = [1292, 1420, 1548, 1676]
for b_im, yy in zip(btns, ys):
    b_res = b_im.resize((692, 114), Image.LANCZOS)
    vg.paste(b_res, (80, yy))
vg.save(f"{W}/r6/tmp/guides/UI62-1_guide.webp", "WEBP", quality=92)
print("GUIDE SAVED: UI62-1_guide.webp", vg.size)

# 3. Build pixel-exact 852x1846 guide for UI64-1_m3 (Boss warning Giant Boar Raider portrait, exact 0.4615!)
m3_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI29-3_m3 take 2 - Clean - 794x1981.webp").convert("RGB")
m2_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI29-3_m2 - Clean - 852x1846.webp").convert("RGB")
hud56 = Image.open(f"{W}/r6/clean/UI56-1_t2.webp").convert("RGB")

# Start from clean 852x1846 Borderland Keep ground (UI29-3_m2), crop & composite the central arena ring + knight + tells + fading enemies from UI29-3_m3!
g64 = m2_r5.copy()
# Take middle battlefield of UI29-3_m3 (y=580..1580, 794x1000) and scale cleanly to 852w x 1072h centered at y=460..1532
mid = m3_r5.crop((0, 560, 794, 1580)).resize((852, 1094), Image.LANCZOS)
# Feathered vertical paste so ground blends smoothly
vmask = Image.new("L", mid.size, 255)
vd = ImageDraw.Draw(vmask)
for i in range(40):
    val = int(255 * i / 40)
    vd.line([(0, i), (852, i)], fill=val)
    vd.line([(0, mid.height - 1 - i), (852, mid.height - 1 - i)], fill=val)
g64.paste(mid, (0, 420), vmask)

# Paste Round 6 HUD top bar from UI56-1_t2 (top y=0..255) — exact >= 50 pt Pause button, clean 6+6 slots, XP bar!
top_hud = hud56.crop((0, 0, 852, 255))
g64.paste(top_hud, (0, 0))

# Overlay 05:00 telemetry numbers on top HUD (NOT 07:42!): Level 13, 84 / 100, 05:00, Gold 380, Kills 1,120
gd = ImageDraw.Draw(g64)
f_sm = ImageFont.truetype(FONT_BOLD, 22)
f_clk = ImageFont.truetype(FONT_BOLD, 42)
# Level 13
gd.rectangle([74, 62, 174, 98], fill=(38, 28, 22))
gd.text((78, 66), "Level 13", font=f_sm, fill=(244, 232, 206))
# 84 / 100
gd.rectangle([208, 64, 344, 96], fill=(158, 24, 34))
gd.text((228, 66), "84 / 100", font=f_sm, fill=(255, 248, 236))
# 05:00 clock
gd.rectangle([386, 48, 536, 108], fill=(72, 78, 36))
gd.text((394, 52), "05:00", font=f_clk, fill=(255, 246, 222))
# Gold 380
gd.rectangle([620, 56, 706, 98], fill=(36, 28, 20))
gd.text((634, 64), "380", font=f_sm, fill=(255, 236, 188))
# Kills 1,120
gd.rectangle([618, 122, 706, 158], fill=(36, 28, 20))
gd.text((624, 126), "1,120", font=f_sm, fill=(248, 238, 214))

# Paste GIANT BOAR RAIDER / GIANT warning banner from UI29-3_m3 right of slots (x=352..838, y=182..276)
banner = m3_r5.crop((344, 148, 782, 276)).resize((484, 114), Image.LANCZOS)
g64.paste(banner, (356, 178))

# Paste right-edge entry arrow from UI29-3_m3 below y=300 (x=760..852, y=318..410)
arrow = m3_r5.crop((728, 300, 794, 396)).resize((74, 106), Image.LANCZOS)
g64.paste(arrow, (778, 316))

# Soft danger-red edge vignette around all 4 edges (subtle border glow)
vig = Image.new("RGBA", (852, 1846), (0, 0, 0, 0))
vig_d = ImageDraw.Draw(vig)
for i in range(28):
    a = int(145 * ((28 - i) / 28) ** 1.6)
    vig_d.rectangle([i, i, 851 - i, 1845 - i], outline=(205, 36, 73, a), width=1)
g64 = Image.alpha_composite(g64.convert("RGBA"), vig).convert("RGB")
g64.save(f"{W}/r6/tmp/guides/UI64-1_m3_guide.webp", "WEBP", quality=92)
print("GUIDE SAVED: UI64-1_m3_guide.webp", g64.size)
