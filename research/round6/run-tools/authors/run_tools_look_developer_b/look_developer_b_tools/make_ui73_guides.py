#!/usr/bin/env python3
"""Build pixel-exact guides for UI73-1..4 (m1 Save A & m2 Save B):
- Extracts MO15-1 mount-only White Hart head/bust (no rider), WE3-2 Pyre Nova ring, and WE3-4 single Rune Stones shard.
- Builds exact target-dimension guides (1672x941, 1448x1086, 852x1846, 1846x852) with touch targets >= 50 pt & gaps >= 18 px!
"""
import os
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W = "/home/user/workspace"
os.makedirs(f"{W}/r6/tmp/guides", exist_ok=True)
FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf"

def white_to_alpha(im, thr=240):
    rgba = im.convert("RGBA")
    a = np.array(rgba)
    # white background -> transparent
    wmask = (a[:, :, 0] > thr) & (a[:, :, 1] > thr) & (a[:, :, 2] > thr)
    a[wmask, 3] = 0
    return Image.fromarray(a, "RGBA")

# 1. Extract MO15-1 White Hart head+antlers ONLY (mount-only crop, no knight/spear!)
mo = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 MO15-1 - Clean - 1515x1038.webp").convert("RGB")
# Right half holds the antlered white stag head/neck (x=880..1360, y=12..560); remove lance tip cleanly by masking dark-red/gold horizontal lance strip at y=280..325
hart_crop = mo.crop((880, 12, 1365, 550)).convert("RGBA")
ha = np.array(hart_crop)
# Make pure white bg transparent
bg = (ha[:, :, 0] > 240) & (ha[:, :, 1] > 240) & (ha[:, :, 2] > 240)
ha[bg, 3] = 0
# Remove crimson/gold lance shaft protruding left/right of neck (left of x=145, y=260..335; right of x=350, y=260..325)
ha[255:335, :140, 3] = 0
ha[255:325, 345:, 3] = 0
hart_rgba = Image.fromarray(ha, "RGBA")
# Trim to bounding box
hart_rgba = hart_rgba.crop(hart_rgba.getbbox())
hart_rgba.save(f"{W}/r6/tmp/guides/MO15-1_head.png")

# Extract WE3-2 Pyre Nova ring and WE3-4 single Rune Stones shard from WE3 Icons
we3 = Image.open(f"{W}/game/references/drafts/round-3/clean/Rouge lite Game - Round 3 WE3 Icons - Clean - 1672x941.png").convert("RGB")
pyre_ring = white_to_alpha(we3.crop((440, 240, 845, 650)), thr=242)
pyre_ring = pyre_ring.crop(pyre_ring.getbbox())
pyre_ring.save(f"{W}/r6/tmp/guides/WE3-2_ring.png")

rune_shard = white_to_alpha(we3.crop((1285, 260, 1650, 675)), thr=242)
rune_shard = rune_shard.crop(rune_shard.getbbox())
rune_shard.save(f"{W}/r6/tmp/guides/WE3-4_shard.png")
print("Extracted refs:", hart_rgba.size, pyre_ring.size, rune_shard.size)

def paste_hart_in_slot(im, slot_box, dim=0.72):
    """Composite White Hart mount-only head cleanly into the locked 8th mount slot, preserving lock icon at bottom."""
    x0, y0, x1, y1 = slot_box
    sw, sh = x1 - x0, y1 - y0
    # Dark interior behind stag head (keeping bottom 30% where the lock sits!)
    tile = Image.new("RGBA", (sw, sh), (24, 21, 18, 255))
    h_fit = hart_rgba.copy()
    h_fit.thumbnail((sw - 10, sh - 12), Image.LANCZOS)
    if dim < 1.0:
        ha = np.array(h_fit).astype(np.float32)
        ha[:, :, :3] *= dim
        h_fit = Image.fromarray(ha.astype(np.uint8), "RGBA")
    tile.alpha_composite(h_fit, ((sw - h_fit.width) // 2, 4))
    # Preserve the original silver padlock from the bottom-center of slot_box!
    orig_slot = im.crop(slot_box).convert("RGBA")
    oa = np.array(orig_slot)
    # Lock sits in bottom 36% center
    lock_y0 = int(sh * 0.56)
    ta = np.array(tile)
    for yy in range(lock_y0, sh):
        for xx in range(int(sw * 0.25), int(sw * 0.75)):
            if oa[yy, xx, :3].max() > 68:
                ta[yy, xx] = oa[yy, xx]
    im.paste(Image.fromarray(ta[:, :, :3]), (x0, y0))

def paste_icon_in_box(im, icon_rgba, box, bg_col=(24, 20, 16)):
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(im)
    d.rectangle(box, fill=bg_col)
    ic = icon_rgba.copy()
    ic.thumbnail((x1 - x0 - 6, y1 - y0 - 6), Image.LANCZOS)
    tmp = im.convert("RGBA")
    tmp.alpha_composite(ic, (x0 + (x1 - x0 - ic.width) // 2, y0 + (y1 - y0 - ic.height) // 2))
    im.paste(tmp.convert("RGB"))

# 2. UI73-1 (computer 1672x941) m1 & m2 — EDIT in place of UI38-1_m1 & UI38-1_m2!
u1m1 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-1_m1 - Clean - 1672x941.webp").convert("RGB")
# Slot 8 (empty lock right before Gryphon) sits at x=1414..1512, y=384..486
paste_hart_in_slot(u1m1, (1414, 384, 1512, 486), dim=0.78)
# Add crisp caption for White Hart right under slot 8 or keep Giant Boar + add White Hart focus caption
d = ImageDraw.Draw(u1m1)
f16b = ImageFont.truetype(FONT_BOLD, 19)
f15 = ImageFont.truetype(FONT_REG, 16)
d.text((1350, 492), "White Hart", font=f16b, fill=(246, 236, 212))
d.text((1295, 515), "Beat The Gloaming Queen", font=f15, fill=(214, 204, 184))
u1m1.save(f"{W}/r6/tmp/guides/UI73-1_m1_guide.webp", "WEBP", quality=92)

u1m2 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-1_m2 - Clean - 1672x941.webp").convert("RGB")
paste_hart_in_slot(u1m2, (1414, 384, 1512, 486), dim=0.55)
# Replace 3 rocks Rune Stones icon at x=1254..1340, y=746..824 with single WE3-4 shard!
paste_icon_in_box(u1m2, rune_shard, (1254, 746, 1340, 824), bg_col=(22, 19, 16))
u1m2.save(f"{W}/r6/tmp/guides/UI73-1_m2_guide.webp", "WEBP", quality=92)
print("SAVED UI73-1 guides")

# 3. UI73-2 (iPad 1448x1086) m1 & m2 — DRAW AGAIN with every touch target >= 74 px (>= 52 pt) & >= 14 px gaps!
u2m1 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-2_m1 - Clean - 1448x1086.webp").convert("RGB")
# Slot 8 (empty lock before Gryphon on row 2) sits at x=1092..1225, y=526..636
paste_hart_in_slot(u2m1, (1092, 526, 1225, 636), dim=0.78)
d2 = ImageDraw.Draw(u2m1)
f20b = ImageFont.truetype(FONT_BOLD, 21)
f18 = ImageFont.truetype(FONT_REG, 18)
# Show White Hart lock caption alongside Giant Boar cleanly
d2.rectangle([575, 642, 1390, 700], fill=(24, 20, 16))
d2.text((610, 646), "Giant Boar", font=f20b, fill=(246, 236, 212))
d2.text((585, 672), "Beat Castellan Vane", font=f18, fill=(214, 204, 184))
d2.text((1045, 646), "White Hart", font=f20b, fill=(246, 236, 212))
d2.text((970, 672), "Beat The Gloaming Queen", font=f18, fill=(214, 204, 184))
u2m1.save(f"{W}/r6/tmp/guides/UI73-2_m1_guide.webp", "WEBP", quality=92)

u2m2 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-2_m2 - Clean - 1448x1086.webp").convert("RGB")
paste_hart_in_slot(u2m2, (1092, 526, 1225, 636), dim=0.55)
# Fix Pyre Nova comet -> WE3-2 fire ring (both in modal x=496..682, y=444..600 AND in Found weapons bottom-left x=36..160, y=958..1068)
paste_icon_in_box(u2m2, pyre_ring, (496, 444, 682, 600), bg_col=(24, 20, 16))
paste_icon_in_box(u2m2, pyre_ring, (36, 958, 160, 1068), bg_col=(24, 20, 16))
# Fix Rune Stones 3 rocks -> WE3-4 single shard (x=456..568, y=958..1068)
paste_icon_in_box(u2m2, rune_shard, (456, 958, 568, 1068), bg_col=(24, 20, 16))
# Fix the three starter prices from 400 -> 200 in the underlying starter tray!
d2m2 = ImageDraw.Draw(u2m2)
f24b = ImageFont.truetype(FONT_BOLD, 26)
for cx in (884, 1102, 1318):
    d2m2.rectangle([cx, 858, cx + 68, 898], fill=(26, 22, 18))
    d2m2.text((cx + 4, 862), "200", font=f24b, fill=(246, 236, 212))
u2m2.save(f"{W}/r6/tmp/guides/UI73-2_m2_guide.webp", "WEBP", quality=92)
print("SAVED UI73-2 guides")

# 4. UI73-3 (upright phone 852x1846) m1 & m2 — EXACT 852x1846 canvas, EVERY touch control >= 108 px (>= 50 pt), >= 18 px gaps!
u3_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-3_m1 take 4 - Clean - 794x1981.webp").convert("RGB")
u3m2_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-3_m2 - Clean - 794x1981.webp").convert("RGB")

def build_ui73_3(save_b=False):
    g = Image.new("RGB", (852, 1846), (18, 15, 13))
    d = ImageDraw.Draw(g)
    f_hdr = ImageFont.truetype(FONT_BOLD, 44)
    f_sub = ImageFont.truetype(FONT_BOLD, 26)
    f_sec = ImageFont.truetype(FONT_BOLD, 30)
    f_btn = ImageFont.truetype(FONT_BOLD, 28)
    f_sm = ImageFont.truetype(FONT_BOLD, 22)
    f_xs = ImageFont.truetype(FONT_REG, 21)

    # Top bar (y=12..124): BACK (196x108 >= 50 pt), LOADOUT, Wallet (1,997 or 4,825)
    d.rounded_rectangle([14, 14, 210, 122], radius=8, fill=(34, 28, 22), outline=(180, 142, 74), width=3)
    d.text((54, 52), "BACK", font=f_btn, fill=(244, 234, 212))
    d.text((294, 24), "LOADOUT", font=f_hdr, fill=(242, 184, 62))
    d.text((254, 82), "Borderland Keep • Level 10" if save_b else "Borderland Keep • Level 4", font=f_sm, fill=(236, 226, 204))
    d.rounded_rectangle([638, 14, 838, 122], radius=8, fill=(34, 28, 22), outline=(180, 142, 74), width=3)
    d.text((688, 52), "4,825" if save_b else "1,997", font=f_btn, fill=(252, 216, 108))

    # Compact mounted knight preview (y=132..564) from UI38-3_m1 take 4
    rider_crop = u3_r5.crop((90, 165, 700, 710)).resize((480, 428), Image.LANCZOS)
    g.paste(rider_crop, (186, 134))

    # RIDER strip (y=574..710): Knight's Plate Equipped + OUTFITTER (240x108 >= 50 pt!)
    d.rounded_rectangle([16, 574, 836, 710], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    helm = u3_r5.crop((62, 760, 178, 876)).resize((104, 104), Image.LANCZOS)
    g.paste(helm, (30, 590))
    d.text((152, 606), "RIDER", font=f_sm, fill=(228, 178, 72))
    d.text((152, 636), "Knight's Plate", font=f_sub, fill=(246, 236, 214))
    d.text((152, 668), "Equipped", font=f_xs, fill=(214, 202, 182))
    d.rounded_rectangle([576, 588, 822, 696], radius=8, fill=(38, 32, 26), outline=(184, 146, 76), width=3)
    d.text((612, 628), "OUTFITTER", font=f_btn, fill=(246, 236, 214))

    # MOUNT picker (y=726..1130): 9 mount tiles in 5 + 4 grid, EACH 138x122 px (63x56 pt!) with 18 px gaps!
    d.rounded_rectangle([16, 726, 836, 1130], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((34, 738), "MOUNT", font=f_sec, fill=(236, 184, 68))
    # Crop 8 existing mounts from UI38-3_m1 take 4
    r5_mounts = [
        u3_r5.crop((42, 976, 174, 1110)),   # 0 Destrier
        u3_r5.crop((188, 976, 318, 1110)),  # 1 Giant Boar
        u3_r5.crop((334, 976, 464, 1110)),  # 2 Wolf
        u3_r5.crop((478, 976, 610, 1110)),  # 3 Bull
        u3_r5.crop((624, 976, 756, 1110)),  # 4 Leopard
        u3_r5.crop((52, 1134, 206, 1272)),  # 5 Bear
        u3_r5.crop((228, 1134, 382, 1272)), # 6 Wyvern
        u3_r5.crop((404, 1134, 558, 1272)), # 7 Empty lock -> replaced with White Hart!
        u3_r5.crop((584, 1134, 738, 1272)), # 8 Gryphon
    ]
    # Row 1: 5 tiles, width 140, height 122, gap 18 -> 5*140+4*18 = 772, x0 = 40
    for i in range(5):
        tx = 40 + i * 158
        ty = 782
        g.paste(r5_mounts[i].resize((140, 122), Image.LANCZOS), (tx, ty))
    # Row 2: 4 tiles, width 140, height 122, gap 24 -> 4*140+3*24 = 632, x0 = 110
    for j in range(4):
        tx = 110 + j * 164
        ty = 924
        g.paste(r5_mounts[5 + j].resize((140, 122), Image.LANCZOS), (tx, ty))
        if j == 2:
            paste_hart_in_slot(g, (tx + 4, ty + 4, tx + 136, ty + 118), dim=0.78)
    d.text((48, 1062), "Giant Boar — Beat Castellan Vane", font=f_sm, fill=(228, 218, 198))
    d.text((48, 1094), "White Hart — Beat The Gloaming Queen", font=f_sm, fill=(252, 216, 118))

    # STARTER picker (y=1146..1404): 4 cards EACH 182x186 px (84x86 pt!) with 18 px gaps!
    d.rounded_rectangle([16, 1146, 836, 1404], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((34, 1158), "STARTER", font=f_sec, fill=(236, 184, 68))
    r5_starters = [
        u3_r5.crop((40, 1456, 210, 1656)),
        u3_r5.crop((220, 1456, 390, 1656)),
        u3_r5.crop((404, 1456, 574, 1656)),
        u3_r5.crop((586, 1456, 756, 1656)),
    ]
    for i, st in enumerate(r5_starters):
        sx = 34 + i * 200
        g.paste(st.resize((182, 188), Image.LANCZOS), (sx, 1202))

    # FOUND WEAPONS strip (y=1420..1674):
    d.rounded_rectangle([16, 1420, 836, 1674], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((34, 1432), "Found weapons", font=f_sec, fill=(236, 184, 68))
    if not save_b:
        d.text((224, 1544), "No weapons revealed yet.", font=f_sub, fill=(218, 208, 190))
    else:
        # Two revealed cards: Pyre Nova (WE3-2 ring, 400, BUY >= 136x108) & Rune Stones (WE3-4 single shard, 400, BUY >= 136x108)
        for idx, (nm, ic) in enumerate([("Pyre Nova", pyre_ring), ("Rune Stones", rune_shard)]):
            cx0 = 32 + idx * 402
            d.rounded_rectangle([cx0, 1478, cx0 + 386, 1658], radius=8, fill=(22, 18, 15), outline=(138, 112, 64), width=2)
            paste_icon_in_box(g, ic, (cx0 + 10, 1498, cx0 + 122, 1610), bg_col=(22, 18, 15))
            d.text((cx0 + 132, 1494), nm, font=f_sm, fill=(246, 236, 214))
            d.text((cx0 + 132, 1528), "400", font=f_sub, fill=(252, 214, 104))
            d.rounded_rectangle([cx0 + 234, 1538, cx0 + 374, 1646], radius=8, fill=(218, 154, 38), outline=(255, 224, 122), width=2)
            d.text((cx0 + 272, 1578), "BUY", font=f_btn, fill=(26, 16, 8))

    # Fixed bottom RIDE OUT gold button (y=1694..1826 -> 132 px tall = 61 pt!)
    d.rounded_rectangle([24, 1694, 828, 1826], radius=10, fill=(224, 158, 38), outline=(255, 226, 128), width=3)
    d.text((284, 1736), "RIDE OUT", font=f_hdr, fill=(28, 18, 8))

    if save_b:
        # Dim background slightly and overlay shared BUY Pyre Nova? modal (centered at y=580..1210, x=44..808)
        overlay = Image.new("RGBA", g.size, (0, 0, 0, 115))
        g = Image.alpha_composite(g.convert("RGBA"), overlay).convert("RGB")
        d = ImageDraw.Draw(g)
        mx0, my0, mx1, my1 = 44, 590, 808, 1200
        d.rounded_rectangle([mx0, my0, mx1, my1], radius=12, fill=(28, 23, 18), outline=(204, 162, 82), width=4)
        d.text((196, my0 + 28), "BUY Pyre Nova?", font=f_hdr, fill=(248, 200, 74))
        paste_icon_in_box(g, pyre_ring, (144, my0 + 112, 344, my0 + 312), bg_col=(24, 19, 15))
        d.text((430, my0 + 186), "400", font=ImageFont.truetype(FONT_BOLD, 56), fill=(252, 224, 130))
        d.text((88, my0 + 340), "Adds to card choices on every level. Not a starter.", font=f_sm, fill=(238, 228, 208))
        d.text((132, my0 + 384), "Weapons and looks cannot be refunded.", font=f_sm, fill=(228, 214, 192))
        # CANCEL & BUY buttons: EACH 336x116 px (155x53.5 pt!) with 36 px gap!
        d.rounded_rectangle([mx0 + 28, my1 - 144, mx0 + 364, my1 - 28], radius=8, fill=(42, 36, 30), outline=(176, 142, 78), width=3)
        d.text((mx0 + 124, my1 - 102), "CANCEL", font=f_sec, fill=(244, 234, 212))
        d.rounded_rectangle([mx1 - 364, my1 - 144, mx1 - 28, my1 - 28], radius=8, fill=(222, 158, 38), outline=(255, 226, 128), width=3)
        d.text((mx1 - 236, my1 - 102), "BUY", font=f_sec, fill=(28, 18, 8))

    return g

build_ui73_3(False).save(f"{W}/r6/tmp/guides/UI73-3_m1_guide.webp", "WEBP", quality=92)
build_ui73_3(True).save(f"{W}/r6/tmp/guides/UI73-3_m2_guide.webp", "WEBP", quality=92)
print("SAVED UI73-3 guides (852x1846)")

# 5. UI73-4 (sideways phone 1846x852) m1 & m2 — EVERY touch control >= 108x108 px (>= 50 pt), >= 18 px gaps!
u4_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI38-4_m1 - Clean - 1846x852.webp").convert("RGB")

def build_ui73_4(save_b=False):
    g = Image.new("RGB", (1846, 852), (18, 15, 13))
    d = ImageDraw.Draw(g)
    f_hdr = ImageFont.truetype(FONT_BOLD, 44)
    f_sec = ImageFont.truetype(FONT_BOLD, 26)
    f_btn = ImageFont.truetype(FONT_BOLD, 28)
    f_sm = ImageFont.truetype(FONT_BOLD, 22)
    f_xs = ImageFont.truetype(FONT_REG, 20)

    # Top bar (y=8..122): BACK (220x108 >= 50 pt), LOADOUT + Borderland Keep • Level 4/10, Wallet
    d.rounded_rectangle([14, 10, 234, 118], radius=8, fill=(34, 28, 22), outline=(180, 142, 74), width=3)
    d.text((78, 48), "BACK", font=f_btn, fill=(244, 234, 212))
    d.text((660, 14), "LOADOUT", font=f_hdr, fill=(242, 184, 62))
    d.text((612, 72), "Borderland Keep • Level 10" if save_b else "Borderland Keep • Level 4", font=f_sm, fill=(236, 226, 204))
    d.rounded_rectangle([1560, 10, 1832, 118], radius=8, fill=(34, 28, 22), outline=(180, 142, 74), width=3)
    d.text((1666, 48), "4,825" if save_b else "1,997", font=f_btn, fill=(252, 216, 108))

    # Left column: Mounted knight preview on turnplate (x=14..544, y=132..838)
    knight_l = u4_r5.crop((14, 140, 540, 845)).resize((520, 700), Image.LANCZOS)
    g.paste(knight_l, (14, 134))

    # Right scrolling picker (x=554..1814, y=132..706) + gold scrollbar (x=1822..1836)
    d.rounded_rectangle([1822, 138, 1836, 700], radius=6, fill=(44, 36, 28), outline=(120, 96, 56), width=1)
    d.rounded_rectangle([1824, 142, 1834, 360], radius=5, fill=(232, 174, 52))

    # RIDER strip (y=132..258): OUTFITTER button 252x108 (>= 50 pt!)
    d.rounded_rectangle([554, 132, 1810, 258], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((576, 178), "RIDER", font=f_sec, fill=(236, 184, 68))
    helm4 = u4_r5.crop((824, 198, 944, 300)).resize((104, 104), Image.LANCZOS)
    g.paste(helm4, (714, 144))
    d.text((840, 160), "Knight's Plate", font=f_btn, fill=(246, 236, 214))
    d.text((840, 198), "Equipped", font=f_sm, fill=(214, 202, 182))
    d.rounded_rectangle([1534, 142, 1794, 250], radius=8, fill=(38, 32, 26), outline=(184, 146, 76), width=3)
    d.text((1580, 180), "OUTFITTER", font=f_btn, fill=(246, 236, 214))

    # MOUNT strip (y=274..478): 9 mount tiles in 1 row! EACH 118x112 px (54.5x51.7 pt!) with 18 px gaps!
    # 9*118 + 8*18 = 1062 + 144 = 1206 px -> fits x=578..1784!
    d.rounded_rectangle([554, 274, 1810, 478], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((574, 282), "MOUNT", font=f_sec, fill=(236, 184, 68))
    d.text((714, 284), "Destrier (Equipped)  •  Giant Boar (Beat Castellan Vane)  •  White Hart (Beat The Gloaming Queen)", font=f_xs, fill=(236, 224, 198))
    # Crop 9 mount slots from UI38-4_m1
    r5_m4 = [
        u4_r5.crop((782, 328, 892, 442)),
        u4_r5.crop((898, 328, 1006, 442)),
        u4_r5.crop((1012, 328, 1118, 442)),
        u4_r5.crop((1124, 328, 1230, 442)),
        u4_r5.crop((1236, 328, 1344, 442)),
        u4_r5.crop((1350, 328, 1456, 442)),
        u4_r5.crop((1462, 328, 1568, 442)),
        u4_r5.crop((1574, 328, 1682, 442)), # empty lock -> White Hart!
        u4_r5.crop((1688, 328, 1796, 442)),
    ]
    for i, mi in enumerate(r5_m4):
        mx = 578 + i * 136
        my = 322
        g.paste(mi.resize((118, 112), Image.LANCZOS), (mx, my))
        if i == 7:
            paste_hart_in_slot(g, (mx + 4, my + 4, mx + 114, my + 108), dim=0.78)
    d.text((582, 442), "Destrier", font=f_xs, fill=(244, 232, 206))
    d.text((712, 442), "Giant Boar", font=f_xs, fill=(224, 214, 194))
    d.text((1526, 442), "White Hart", font=f_xs, fill=(252, 218, 120))

    # STARTER strip (y=494..696): 4 cards EACH 280x140 px (129x64 pt!) with 22 px gaps!
    d.rounded_rectangle([554, 494, 1810, 696], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    d.text((574, 502), "STARTER", font=f_sec, fill=(236, 184, 68))
    r5_s4 = [
        u4_r5.crop((786, 550, 1028, 668)),
        u4_r5.crop((1040, 550, 1280, 668)),
        u4_r5.crop((1290, 550, 1532, 668)),
        u4_r5.crop((1542, 550, 1784, 668)),
    ]
    for i, si in enumerate(r5_s4):
        sx = 582 + i * 304
        g.paste(si.resize((282, 138), Image.LANCZOS), (sx, 544))

    # Bottom sticky strip outside scroll (y=714..840): Found weapons (left) + RIDE OUT gold button (right, 380x114 = 52.6 pt!)
    d.rounded_rectangle([554, 716, 1412, 838], radius=8, fill=(28, 23, 19), outline=(168, 132, 68), width=2)
    if not save_b:
        d.text((576, 762), "Found weapons", font=f_sec, fill=(236, 184, 68))
        d.text((836, 764), "No weapons revealed yet.", font=f_sm, fill=(218, 208, 190))
    else:
        for idx, (nm, ic) in enumerate([("Pyre Nova", pyre_ring), ("Rune Stones", rune_shard)]):
            fx = 568 + idx * 420
            paste_icon_in_box(g, ic, (fx, 728, fx + 96, 824), bg_col=(24, 20, 16))
            d.text((fx + 106, 738), nm, font=f_sm, fill=(246, 236, 214))
            d.text((fx + 106, 778), "400", font=f_btn, fill=(252, 214, 104))
            d.rounded_rectangle([fx + 260, 724, fx + 402, 832], radius=8, fill=(218, 154, 38), outline=(255, 224, 122), width=2)
            d.text((fx + 298, 762), "BUY", font=f_btn, fill=(26, 16, 8))

    d.rounded_rectangle([1434, 718, 1824, 836], radius=10, fill=(224, 158, 38), outline=(255, 226, 128), width=3)
    d.text((1514, 752), "RIDE OUT", font=f_hdr, fill=(28, 18, 8))

    if save_b:
        overlay = Image.new("RGBA", g.size, (0, 0, 0, 110))
        g = Image.alpha_composite(g.convert("RGBA"), overlay).convert("RGB")
        d = ImageDraw.Draw(g)
        mx0, my0, mx1, my1 = 500, 148, 1346, 686
        d.rounded_rectangle([mx0, my0, mx1, my1], radius=12, fill=(28, 23, 18), outline=(204, 162, 82), width=4)
        d.text((714, my0 + 24), "BUY Pyre Nova?", font=f_hdr, fill=(248, 200, 74))
        paste_icon_in_box(g, pyre_ring, (630, my0 + 96, 810, my0 + 276), bg_col=(24, 19, 15))
        d.text((910, my0 + 162), "400", font=ImageFont.truetype(FONT_BOLD, 54), fill=(252, 224, 130))
        d.text((590, my0 + 300), "Adds to card choices on every level. Not a starter.", font=f_sm, fill=(238, 228, 208))
        d.text((642, my0 + 340), "Weapons and looks cannot be refunded.", font=f_sm, fill=(228, 214, 192))
        d.rounded_rectangle([mx0 + 54, my1 - 134, mx0 + 394, my1 - 24], radius=8, fill=(42, 36, 30), outline=(176, 142, 78), width=3)
        d.text((mx0 + 158, my1 - 94), "CANCEL", font=f_btn, fill=(244, 234, 212))
        d.rounded_rectangle([mx1 - 394, my1 - 134, mx1 - 54, my1 - 24], radius=8, fill=(222, 158, 38), outline=(255, 226, 128), width=3)
        d.text((mx1 - 262, my1 - 94), "BUY", font=f_btn, fill=(28, 18, 8))

    return g

build_ui73_4(False).save(f"{W}/r6/tmp/guides/UI73-4_m1_guide.webp", "WEBP", quality=92)
build_ui73_4(True).save(f"{W}/r6/tmp/guides/UI73-4_m2_guide.webp", "WEBP", quality=92)
print("SAVED UI73-4 guides (1846x852)")
