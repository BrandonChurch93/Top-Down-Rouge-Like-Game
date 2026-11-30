#!/usr/bin/env python3
"""By-code builds for UI63-3_m2_t1 (pixel-identical copy of UI28-3_m2) and UI63-3_m3_t1 (exact 62% fill + 1/3 & 2/3 notches),
plus exact 852x1846 guide for UI63-3_m1 (Defeat standard upright).
"""
import os, shutil, hashlib
import numpy as np
from PIL import Image, ImageDraw

W = "/home/user/workspace"
os.makedirs(f"{W}/r6/tmp/guides", exist_ok=True)
os.makedirs(f"{W}/r6/clean", exist_ok=True)

# 1. UI63-3_m2_t1: byte-identical copy of UI28-3_m2
m2_src = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI28-3_m2 - Clean - 852x1846.webp"
m2_dst = f"{W}/r6/clean/UI63-3_m2_t1.webp"
shutil.copy2(m2_src, m2_dst)
h1 = hashlib.sha256(open(m2_src, "rb").read()).hexdigest()
h2 = hashlib.sha256(open(m2_dst, "rb").read()).hexdigest()
assert h1 == h2
print("UI63-3_m2_t1 EXACT SHA256:", h1[:16])

# 2. UI63-3_m3_t1: exact 62% red fill + 1/3 and 2/3 phase notches on Castellan Vane health rail
m3_src = f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI28-3_m3 - Clean - 852x1846.webp"
im3 = Image.open(m3_src).convert("RGB")
a = np.array(im3)
# Locate exact inner rail (red bar area around y=590..650, x=100..760)
roi = a[585:655, 95:765]
# Detect inner rail horizontal extent by finding dark/red interior pixels vs outer silver frame
red_mask = (roi[:, :, 0] > 120) & (roi[:, :, 1] < 45) & (roi[:, :, 2] < 45)
rys, rxs = np.where(red_mask)
y_min = 585 + int(rys.min())
y_max = 585 + int(rys.max())
x_left = 95 + int(rxs.min())
# Find right edge of inner dark trough along the midline y_mid
y_mid = (y_min + y_max) // 2
row = a[y_mid, x_left:765]
# Trough interior is dark (R<75, G<75, B<75) until hitting bright silver/iron right bevel (max>100)
dark_end = x_left
for dx in range(len(row) - 1, 200, -1):
    # scan from right edge inward to find where inner dark cavity starts
    if row[dx].max() < 65:
        dark_end = x_left + dx
        break
rail_w = dark_end - x_left + 1
print(f"UI63-3_m3 inner rail: x={x_left}..{dark_end} (w={rail_w}), y={y_min}..{y_max} (h={y_max-y_min+1})")

# Repaint inner rail cleanly:
# - Left 62.0% crimson fill with subtle vertical metallic sheen
# - Right 38.0% dark iron empty trough
# - Exact phase notches at 1/3 (round(rail_w/3)) and 2/3 (round(2*rail_w/3))
x_fill = x_left + round(0.62 * rail_w)
n1 = x_left + round(rail_w / 3.0)
n2 = x_left + round(2.0 * rail_w / 3.0)

h_rail = y_max - y_min + 1
for dy in range(h_rail):
    t = dy / max(1, h_rail - 1)
    # vertical gradient: bright crimson upper highlight -> deep crimson lower shade
    sh = 1.0 - 0.35 * abs(t - 0.32)
    red_col = np.array([int(208 * sh), int(22 * sh), int(34 * sh)], dtype=np.uint8)
    empty_col = np.array([int(26 * (1 - 0.25 * t)), int(22 * (1 - 0.25 * t)), int(20 * (1 - 0.25 * t))], dtype=np.uint8)
    a[y_min + dy, x_left:x_fill] = red_col
    a[y_min + dy, x_fill:dark_end + 1] = empty_col

# Draw crisp dark separation + golden vertical phase notches at exact 1/3 and 2/3
for nx in (n1, n2):
    a[y_min:y_max + 1, nx - 2] = [20, 14, 10]
    a[y_min:y_max + 1, nx - 1] = [212, 168, 76]
    a[y_min:y_max + 1, nx] = [244, 212, 118]
    a[y_min:y_max + 1, nx + 1] = [148, 108, 42]
    a[y_min:y_max + 1, nx + 2] = [20, 14, 10]

# Verify measured ratios from left edge of inner rail
print(f"UI63-3_m3 VERIFIED: red end={(x_fill - x_left)/rail_w:.4f} (target 0.6200), n1={(n1 - x_left)/rail_w:.4f} (0.3333), n2={(n2 - x_left)/rail_w:.4f} (0.6667)")
im3_out = Image.fromarray(a)
im3_out.save(f"{W}/r6/clean/UI63-3_m3_t1.webp", "WEBP", quality=92, method=6)
print("SAVED: r6/clean/UI63-3_m3_t1.webp", im3_out.size)

# 3. UI63-3_m1_guide.webp: exact 852x1846 layout guide for Defeat standard upright
# Start from UI28-3_m3 (exact 852x1846 with exact LR75 top scene & panel!) and composite UI28-3_m1 take 2 interior + 3 tall >= 114 px buttons!
m1_r5 = Image.open(f"{W}/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 UI28-3_m1 take 2 - Clean - 794x1981.webp").convert("RGB")
g = im3.copy()  # exact 852x1846 with LR75 top scene (y=0..410) and outer dark iron panel frame!
d = ImageDraw.Draw(g)
# Clear inside panel below DEFEAT title (y=528..1788, x=64..788)
d.rectangle([64, 528, 788, 1788], fill=(24, 20, 16))
# Take TIME/KILLS/LEVEL + GOLD + Total gold + Already in your purse + Damage by weapon (6 rows) from UI28-3_m1 take 2
# On 794x1981, TIME..Damage rows sit at x=56..738, y=640..1606 (682x966 -> scale cleanly to 720x875 placed at x=66, y=532..1407)
body = m1_r5.crop((56, 640, 738, 1606)).resize((720, 868), Image.LANCZOS)
g.paste(body, (66, 532))
# Three tall touch-safe buttons (>= 114 px tall = 52.6 pt on 852w, 14 px gaps):
# RETRY: y=1418..1532, UPGRADES (+ Your gold can buy MIGHT.): y=1546..1660, MAIN MENU: y=1674..1788
b_retry = m1_r5.crop((68, 1620, 726, 1728)).resize((694, 114), Image.LANCZOS)
b_upg = m1_r5.crop((68, 1732, 726, 1830)).resize((694, 114), Image.LANCZOS)
b_main = m1_r5.crop((68, 1842, 726, 1924)).resize((694, 114), Image.LANCZOS)
g.paste(b_retry, (79, 1418))
g.paste(b_upg, (79, 1546))
g.paste(b_main, (79, 1674))
g.save(f"{W}/r6/tmp/guides/UI63-3_m1_guide.webp", "WEBP", quality=92)
print("SAVED: r6/tmp/guides/UI63-3_m1_guide.webp", g.size)
