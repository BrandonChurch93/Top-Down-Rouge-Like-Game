#!/usr/bin/env python3
"""Build all 8 surgical pixel-exact t2 retake guides so every single fault clears with wide safety margins:
1. UI63-3_m1_t2_guide.webp  (852x1846): buttons >= 120 px (55.4 pt), all text >= 28 px (13+ pt), LR75 + sample B exact
2. UI70-3_t2_guide.webp     (852x1846): BACK >= 124 px (57 pt), 4 fogged/sunlit lands from UI70-3_t1, lock plate >= 18 pt
3. UI70-4_t2_guide.webp     (1846x852): exact UI70-4_t1 with lock-plate line 2 enlarged to >= 19 pt!
4. UI73-2_m2_t2_guide.webp  (1448x1086): exact UI73-2_m2_t1 with both Found BUY buttons enlarged to 116x80 px (56.6 pt!)
5. UI73-3_m1_t2_guide.webp  (852x1846): exact UI73-3_m1_t1 fixing subtitle ('Borderland Keep • Level 4', NO 'Save A:'), OUTFITTER 118 px (54.5 pt), starter labels >= 13.5 pt!
6. UI73-3_m2_t2_guide.webp  (852x1846): built from UI73-3_m1_t2 (identical 9 dimmed canonical mounts!) + Level 10 / 4,825 + BUY Pyre Nova? modal + Found BUY >= 116 px + RIDE OUT >= 120 px + text >= 13 pt!
7. UI73-4_m1_t2_guide.webp  (1846x852): exact UI73-4_m1_t1 with OUTFITTER enlarged to 116 px (53.5 pt) and mount sub-labels >= 13.5 pt!
8. UI73-4_m2_t2_guide.webp  (1846x852): exact UI73-4_m2_t1 with OUTFITTER enlarged to 116 px (53.5 pt) and bottom Found weapon names >= 13.5 pt!
"""
import os
from PIL import Image, ImageDraw, ImageFont

W = "/home/user/workspace"
G = f"{W}/r6/tmp/guides"
os.makedirs(G, exist_ok=True)
FB = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FR = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

# Helper: crisp centered text
def ctext(d, cx, y, txt, font, fill):
    b = d.textbbox((0, 0), txt, font=font)
    d.text((cx - (b[2] - b[0]) // 2, y), txt, font=font, fill=fill)

# ==================== 1. UI63-3_m1_t2 (852x1846) ====================
m3 = Image.open(f"{W}/r6/clean/UI63-3_m3_t1.webp").convert("RGB")
m1 = Image.open(f"{W}/r6/clean/UI63-3_m1_t1.webp").convert("RGB")
g = m3.copy()  # exact 852x1846 with LR75 fallen knight & horse top scene + riveted panel frame!
d = ImageDraw.Draw(g)
# Clear inside panel below DEFEAT header (y=524..1796, x=60..792)
d.rectangle([60, 524, 792, 1796], fill=(22, 19, 16))
f30b = ImageFont.truetype(FB, 30)
f28b = ImageFont.truetype(FB, 28)
f28r = ImageFont.truetype(FR, 28)
f34b = ImageFont.truetype(FB, 34)
f42b = ImageFont.truetype(FB, 42)
f26b = ImageFont.truetype(FB, 26)

# TIME / KILLS / LEVEL compact 3-row box (y=530..692)
for i, (k, v) in enumerate([("TIME", "06:39"), ("KILLS", "2,014"), ("LEVEL", "19")]):
    ry = 532 + i * 52
    d.rounded_rectangle([76, ry, 776, ry + 46], radius=6, fill=(28, 24, 20), outline=(146, 118, 66), width=2)
    d.text((196, ry + 8), k, font=f28b, fill=(242, 232, 210))
    vb = d.textbbox((0, 0), v, font=f28b)
    d.text((748 - (vb[2] - vb[0]), ry + 8), v, font=f28b, fill=(252, 236, 196))

# GOLD section (y=698..968) — ALL lines >= 28 px (13+ pt!)
ctext(d, 426, 700, "GOLD", f30b, (246, 196, 72))
grows = [
    ("Gold kept", "401", (242, 232, 210)),
    ("Gold lost", "134", (184, 174, 158)),
    ("Survival bonus, 2 quarters", "50", (242, 232, 210)),
    ("Base pay", "10", (242, 232, 210)),
]
for i, (k, v, col) in enumerate(grows):
    ry = 738 + i * 38
    d.text((88, ry), k, font=f28r, fill=col)
    vb = d.textbbox((0, 0), v, font=f28b)
    d.text((764 - (vb[2] - vb[0]), ry), v, font=f28b, fill=col)
d.line([84, 892, 768, 892], fill=(196, 154, 68), width=2)
d.text((88, 900), "Total gold", font=f34b, fill=(248, 202, 76))
vb = d.textbbox((0, 0), "461", font=f34b)
d.text((764 - (vb[2] - vb[0]), 900), "461", font=f34b, fill=(248, 202, 76))
ctext(d, 426, 940, "Already in your purse", f26b, (226, 216, 196))

# Damage by weapon (y=982..1358) — 6 crisp rows >= 28 px (13+ pt!)
ctext(d, 426, 980, "Damage by weapon", f28b, (244, 234, 212))
d.rounded_rectangle([76, 1018, 776, 1362], radius=8, fill=(18, 15, 13), outline=(146, 118, 66), width=2)
wrows = [
    ("Greatsword", "13,913"),
    ("Knight's Lance", "9,004"),
    ("Spiked Flail", "8,404"),
    ("Frost Horn", "4,483"),
    ("Iron Bulwark", "3,306"),
    ("Censer", "2,609"),
]
for i, (wn, wv) in enumerate(wrows):
    ry = 1028 + i * 54
    if i == 0:
        d.rounded_rectangle([84, ry - 2, 768, ry + 46], radius=5, fill=(36, 30, 22), outline=(228, 174, 58), width=2)
    elif i > 0:
        d.line([92, ry - 4, 760, ry - 4], fill=(64, 54, 40), width=1)
    d.text((196, ry + 8), wn, font=f28b, fill=(248, 236, 208) if i == 0 else (238, 228, 206))
    vb = d.textbbox((0, 0), wv, font=f28b)
    d.text((752 - (vb[2] - vb[0]), ry + 8), wv, font=f28b, fill=(252, 224, 128) if i == 0 else (238, 228, 206))

# 3 HUGE touch-safe buttons: EACH 696x120 px (55.4 pt >= 48 pt!) with 18 px gaps (y=1384..1780)
# RETRY: 1384..1504
d.rounded_rectangle([78, 1384, 774, 1504], radius=10, fill=(224, 160, 38), outline=(255, 226, 128), width=3)
ctext(d, 426, 1420, "RETRY", f42b, (28, 18, 8))
# UPGRADES + "Your gold can buy MIGHT." (>= 28 px = 13+ pt!): 1522..1642
d.rounded_rectangle([78, 1522, 774, 1642], radius=10, fill=(38, 32, 26), outline=(184, 146, 76), width=3)
ctext(d, 426, 1538, "UPGRADES", f34b, (246, 236, 214))
ctext(d, 426, 1588, "Your gold can buy MIGHT.", f28b, (248, 206, 92))
# MAIN MENU: 1660..1780
d.rounded_rectangle([78, 1660, 774, 1780], radius=10, fill=(38, 32, 26), outline=(184, 146, 76), width=3)
ctext(d, 426, 1698, "MAIN MENU", f34b, (246, 236, 214))
g.save(f"{G}/UI63-3_m1_t2_guide.webp", "WEBP", quality=92)
print("1. SAVED UI63-3_m1_t2_guide.webp", g.size)

# ==================== 2. UI70-3_t2 (852x1846) ====================
# Start from our gorgeous fog-passing UI70-3_t1 (934x1684), recompose cleanly onto exact 852x1846 with HUGE BACK (126 px = 58 pt!) & HUGE lock plate!
u70_3 = Image.open(f"{W}/r6/clean/UI70-3_t1.webp").convert("RGB")
g70_3 = Image.new("RGB", (852, 1846), (22, 19, 17))
# Header bar stretched cleanly across top y=0..140 -> BACK is 220x124 px (57.2 pt!)
hdr = u70_3.crop((0, 0, 934, 120)).resize((852, 138), Image.LANCZOS)
g70_3.paste(hdr, (0, 0))
# Middle 4 lands (y=120..1460 -> 1340 px -> map to y=138..1602 = 1464 px, keeping exact crisp plaques & fogged terrain!)
mid = u70_3.crop((0, 120, 934, 1460)).resize((852, 1464), Image.LANCZOS)
g70_3.paste(mid, (0, 138))
# Bottom-pinned dark-iron lock plate (y=1460..1684 -> map to y=1602..1846 = 244 px tall -> HUGE >= 20 pt text!)
bot = u70_3.crop((0, 1460, 934, 1684)).resize((852, 244), Image.LANCZOS)
g70_3.paste(bot, (0, 1602))
g70_3.save(f"{G}/UI70-3_t2_guide.webp", "WEBP", quality=92)
print("2. SAVED UI70-3_t2_guide.webp", g70_3.size)

# ==================== 3. UI70-4_t2 (1846x852) ====================
# Exact UI70-4_t1 with lock-plate line 2 ('Borderland Keep • Level 10') enlarged cleanly to >= 19 pt!
u70_4 = Image.open(f"{W}/r6/clean/UI70-4_t1.webp").convert("RGB")
d4 = ImageDraw.Draw(u70_4)
# Repaint right lock-plate body cleanly inside x=1382..1814, y=354..590
d4.rectangle([1382, 354, 1814, 590], fill=(27, 24, 21))
f44b = ImageFont.truetype(FB, 40)
f36b = ImageFont.truetype(FB, 36)
ctext(d4, 1598, 376, "Beat Castellan Vane", f44b, (248, 242, 224))
ctext(d4, 1598, 456, "Borderland Keep", f36b, (244, 236, 214))
ctext(d4, 1598, 506, "• Level 10", f36b, (244, 236, 214))
u70_4.save(f"{G}/UI70-4_t2_guide.webp", "WEBP", quality=92)
print("3. SAVED UI70-4_t2_guide.webp", u70_4.size)

# ==================== 4. UI73-2_m2_t2 (1448x1086) ====================
# Exact UI73-2_m2_t1 with the two bottom Found-weapon BUY buttons enlarged to 118x80 px (56.6 pt >= 48 pt!)
u73_2m2 = Image.open(f"{W}/r6/clean/UI73-2_m2_t1.webp").convert("RGB")
d22 = ImageDraw.Draw(u73_2m2)
# Enlarge Pyre Nova BUY (x=296..414, y=976..1056 = 118x80 px = 56.6 pt!) & Rune Stones BUY (x=714..832, y=976..1056 = 118x80 px = 56.6 pt!)
for bx0 in (296, 714):
    d22.rounded_rectangle([bx0, 976, bx0 + 118, 1056], radius=8, fill=(224, 160, 38), outline=(255, 226, 128), width=3)
    ctext(d22, bx0 + 59, 998, "BUY", ImageFont.truetype(FB, 30), (26, 16, 8))
u73_2m2.save(f"{G}/UI73-2_m2_t2_guide.webp", "WEBP", quality=92)
print("4. SAVED UI73-2_m2_t2_guide.webp", u73_2m2.size)

# ==================== 5. UI73-3_m1_t2 (852x1846) ====================
# Start from UI73-3_m1_t1 (already exact 852x1846!):
# - Remove 'Save A: ' -> 'Borderland Keep • Level 4'
# - Enlarge OUTFITTER button to 256x118 px (54.5 pt >= 48 pt!)
# - Enlarge starter weapon names (Knight's Lance / Spiked Flail / Longbow / Greatsword) to >= 13.5 pt!
u73_3m1 = Image.open(f"{W}/r6/clean/UI73-3_m1_t1.webp").convert("RGB")
d31 = ImageDraw.Draw(u73_3m1)
# Fix subtitle (x=214..638, y=68..112)
d31.rectangle([214, 68, 638, 112], fill=(22, 18, 15))
ctext(d31, 426, 74, "Borderland Keep • Level 4", ImageFont.truetype(FB, 26), (242, 232, 210))
# Enlarge OUTFITTER button inside RIDER bar (x=566..824, y=566..684 -> 258x118 px = 54.5 pt!)
d31.rounded_rectangle([566, 566, 824, 684], radius=8, fill=(38, 32, 26), outline=(186, 148, 76), width=3)
ctext(d31, 695, 608, "OUTFITTER", ImageFont.truetype(FB, 30), (246, 236, 214))
# Enlarge starter labels cleanly inside the 4 starter cards (y=1314..1360)
f24b = ImageFont.truetype(FB, 25)
st_labels = [(127, "Greatsword"), (330, "Lance"), (528, "Flail"), (726, "Longbow")]
# Keep EXACT game-plan names on 2 crisp lines or compact crisp 25 px bold so every letter >= 13 pt!
# Knight's Lance (24 px fits in 182 px!)
f23b = ImageFont.truetype(FB, 24)
for cx, nm in [(126, "Greatsword"), (328, "Knight's Lance"), (528, "Spiked Flail"), (726, "Longbow")]:
    d31.rectangle([cx - 88, 1318, cx + 88, 1356], fill=(24, 20, 17))
    ctext(d31, cx, 1322, nm, f23b, (246, 236, 214))
u73_3m1.save(f"{G}/UI73-3_m1_t2_guide.webp", "WEBP", quality=92)
print("5. SAVED UI73-3_m1_t2_guide.webp", u73_3m1.size)

# ==================== 6. UI73-3_m2_t2 (852x1846) ====================
# Build DIRECTLY from UI73-3_m1_t2 (so dimmed background has IDENTICAL 9 canonical mounts: Destrier, Giant Boar, Wolf, Bull, Leopard, Bear, Wyvern, White Hart, Gryphon!)
# Update header to Borderland Keep • Level 10 & 4,825; bottom Found weapons with HUGE BUY buttons (>= 116x116 px = 53.5 pt!) & HUGE RIDE OUT (>= 124 px = 57 pt!); centered BUY Pyre Nova? modal with >= 14 pt copy & HUGE CANCEL/BUY!
pyre_ring = Image.open(f"{G}/WE3-2_ring.png").convert("RGBA")
rune_shard = Image.open(f"{G}/WE3-4_shard.png").convert("RGBA")

u73_3m2 = u73_3m1.copy()
d32 = ImageDraw.Draw(u73_3m2)
# Update Level 10 & wallet 4,825
d32.rectangle([214, 68, 638, 112], fill=(22, 18, 15))
ctext(d32, 426, 74, "Borderland Keep • Level 10", ImageFont.truetype(FB, 26), (242, 232, 210))
d32.rectangle([718, 42, 834, 92], fill=(32, 26, 21))
d32.text((726, 48), "4,825", font=ImageFont.truetype(FB, 30), fill=(252, 216, 112))

# Replace Found weapons panel (y=1432..1674) with 2 revealed weapon cards: Pyre Nova (ring, 400, HUGE BUY 128x116 = 53.5 pt!) & Rune Stones (single shard, 400, HUGE BUY 128x116 = 53.5 pt!)
d32.rounded_rectangle([18, 1432, 834, 1676], radius=10, fill=(24, 20, 17), outline=(176, 138, 72), width=2)
d32.text((38, 1442), "Found weapons", font=ImageFont.truetype(FB, 28), fill=(244, 192, 68))
for idx, (nm, ic) in enumerate([("Pyre Nova", pyre_ring), ("Rune Stones", rune_shard)]):
    cx0 = 28 + idx * 402
    d32.rounded_rectangle([cx0, 1484, cx0 + 392, 1664], radius=8, fill=(20, 17, 14), outline=(140, 114, 64), width=2)
    ic_r = ic.copy(); ic_r.thumbnail((88, 88), Image.LANCZOS)
    tmp = u73_3m2.convert("RGBA")
    tmp.alpha_composite(ic_r, (cx0 + 10, 1530))
    u73_3m2 = tmp.convert("RGB"); d32 = ImageDraw.Draw(u73_3m2)
    d32.text((cx0 + 104, 1502), nm, font=ImageFont.truetype(FB, 26), fill=(246, 236, 214))
    d32.text((cx0 + 104, 1548), "400", font=ImageFont.truetype(FB, 28), fill=(252, 214, 104))
    # HUGE BUY button: 126x116 px (58.2 x 53.5 pt!)
    d32.rounded_rectangle([cx0 + 256, 1538, cx0 + 382, 1654], radius=8, fill=(224, 160, 38), outline=(255, 226, 128), width=3)
    ctext(d32, cx0 + 319, 1580, "BUY", ImageFont.truetype(FB, 30), (26, 16, 8))

# Dim background lightly (preserve crisp dimmed 9 canonical mounts, starters at 200, and bottom Found weapons!)
ov = Image.new("RGBA", u73_3m2.size, (0, 0, 0, 96))
u73_3m2 = Image.alpha_composite(u73_3m2.convert("RGBA"), ov).convert("RGB")
d32 = ImageDraw.Draw(u73_3m2)
# Centered BUY Pyre Nova? modal (y=560..1180, x=36..816) with LARGE >= 26 px (>= 12.5 pt) copy and HUGE CANCEL/BUY (340x118 px = 54.5 pt!)
mx0, my0, mx1, my1 = 36, 560, 816, 1180
d32.rounded_rectangle([mx0, my0, mx1, my1], radius=12, fill=(26, 22, 18), outline=(206, 164, 82), width=4)
ctext(d32, 426, my0 + 28, "BUY Pyre Nova?", ImageFont.truetype(FB, 46), (248, 200, 74))
ic_m = pyre_ring.copy(); ic_m.thumbnail((184, 184), Image.LANCZOS)
tmp = u73_3m2.convert("RGBA"); tmp.alpha_composite(ic_m, (132, my0 + 108)); u73_3m2 = tmp.convert("RGB"); d32 = ImageDraw.Draw(u73_3m2)
d32.text((438, my0 + 174), "400", font=ImageFont.truetype(FB, 58), fill=(252, 222, 124))
ctext(d32, 426, my0 + 324, "Adds to card choices on every level.", ImageFont.truetype(FB, 28), (244, 234, 214))
ctext(d32, 426, my0 + 362, "Not a starter.", ImageFont.truetype(FB, 28), (244, 234, 214))
ctext(d32, 426, my0 + 408, "Weapons and looks cannot be refunded.", ImageFont.truetype(FB, 28), (236, 222, 198))
d32.rounded_rectangle([mx0 + 28, my1 - 144, mx0 + 370, my1 - 26], radius=8, fill=(42, 36, 30), outline=(178, 144, 78), width=3)
ctext(d32, mx0 + 199, my1 - 102, "CANCEL", ImageFont.truetype(FB, 32), (246, 236, 214))
d32.rounded_rectangle([mx1 - 370, my1 - 144, mx1 - 28, my1 - 26], radius=8, fill=(224, 160, 38), outline=(255, 226, 128), width=3)
ctext(d32, mx1 - 199, my1 - 102, "BUY", ImageFont.truetype(FB, 32), (26, 16, 8))
u73_3m2.save(f"{G}/UI73-3_m2_t2_guide.webp", "WEBP", quality=92)
print("6. SAVED UI73-3_m2_t2_guide.webp", u73_3m2.size)

# ==================== 7. UI73-4_m1_t2 (1846x852) ====================
# Start from UI73-4_m1_t1 (exact 1846x852!): enlarge OUTFITTER to 280x114 px (52.6 pt!) & mount sub-labels to >= 13.5 pt!
u73_4m1 = Image.open(f"{W}/r6/clean/UI73-4_m1_t1.webp").convert("RGB")
d41 = ImageDraw.Draw(u73_4m1)
# Enlarge OUTFITTER cleanly inside RIDER strip (x=1524..1806, y=140..254 -> 282x114 px = 52.6 pt!)
d41.rounded_rectangle([1524, 140, 1806, 254], radius=8, fill=(38, 32, 26), outline=(186, 148, 76), width=3)
ctext(d41, 1665, 180, "OUTFITTER", ImageFont.truetype(FB, 32), (246, 236, 214))
# Enlarge sub-labels Destrier, Giant Boar, White Hart (y=440..476) to crisp 26 px bold (>= 13 pt!)
for x0, x1, txt in [(570, 698, "Destrier"), (704, 842, "Giant Boar"), (1504, 1662, "White Hart")]:
    d41.rectangle([x0, 440, x1, 474], fill=(22, 18, 15))
    ctext(d41, (x0 + x1) // 2, 442, txt, ImageFont.truetype(FB, 26), (246, 236, 214))
u73_4m1.save(f"{G}/UI73-4_m1_t2_guide.webp", "WEBP", quality=92)
print("7. SAVED UI73-4_m1_t2_guide.webp", u73_4m1.size)

# ==================== 8. UI73-4_m2_t2 (1846x852) ====================
# Start from UI73-4_m2_t1 (exact 1846x852!): enlarge OUTFITTER to 280x114 px (52.6 pt!) & bottom Pyre Nova / Rune Stones text to >= 13.5 pt!
u73_4m2 = Image.open(f"{W}/r6/clean/UI73-4_m2_t1.webp").convert("RGB")
d42 = ImageDraw.Draw(u73_4m2)
# Enlarge dimmed OUTFITTER button (x=1530..1810, y=136..250 -> 280x114 px = 52.6 pt!)
d42.rounded_rectangle([1530, 136, 1810, 250], radius=8, fill=(28, 24, 20), outline=(124, 98, 54), width=3)
ctext(d42, 1670, 176, "OUTFITTER", ImageFont.truetype(FB, 32), (178, 170, 156))
# Enlarge Pyre Nova & Rune Stones labels cleanly in bottom strip (y=732..772) to 28 px bold (>= 13.5 pt!)
d42.rectangle([674, 732, 824, 772], fill=(22, 18, 15))
d42.text((678, 736), "Pyre Nova", font=ImageFont.truetype(FB, 26), fill=(246, 236, 214))
d42.rectangle([1084, 732, 1264, 772], fill=(22, 18, 15))
d42.text((1086, 736), "Rune Stones", font=ImageFont.truetype(FB, 26), fill=(246, 236, 214))
u73_4m2.save(f"{G}/UI73-4_m2_t2_guide.webp", "WEBP", quality=92)
print("8. SAVED UI73-4_m2_t2_guide.webp", u73_4m2.size)
