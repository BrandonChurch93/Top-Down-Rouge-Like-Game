#!/usr/bin/env python3
"""UI55-1 exports by script from the square master r6/gen/UI55-1_master_t1.png (LR159; SCREENS-menus.md, ### UI9-4: chosen app icon).
Writes r6/code/UI55-1_exports/ and r6/code/UI55-1_exports.zip.  usage: python3 r6/code/UI55-1_exports.py"""
import os, zipfile, shutil, numpy as np
from PIL import Image, ImageCms
from scipy import ndimage
W = "/home/user/workspace"; D = f"{W}/r6/code/UI55-1_exports"; shutil.rmtree(D, ignore_errors=True); os.makedirs(D)
M = Image.open(f"{W}/r6/gen/UI55-1_master_t1.png").convert("RGB")
SRGB = ImageCms.ImageCmsProfile(ImageCms.createProfile("sRGB")).tobytes()
def save(im, name, rgba=False):
    im = im.convert("RGBA") if rgba else im.convert("RGB")
    if rgba: im.putalpha(255)
    im.save(f"{D}/{name}", icc_profile=SRGB, optimize=True); return name
def sc(n): return M.resize((n, n), Image.LANCZOS)
out = []
M.save(f"{D}/Rouge lite Game - UI55-1 square master - 1254x1254.png", icc_profile=SRGB)
out.append(save(sc(1024), "Rouge lite Game - UI55-1 App Store icon - 1024x1024.png"))
out.append(save(sc(512), "Rouge lite Game - UI55-1 Google Play icon 32-bit - 512x512.png", rgba=True))
# Android adaptive icon, 108 dp at xxxhdpi = 432 px: foreground = master at 83.3 percent over #05080D
fg = Image.new("RGB", (432, 432), (5, 8, 13)); s = round(432 * 0.833); fg.paste(sc(s), ((432 - s) // 2, (432 - s) // 2))
out.append(save(fg, "Rouge lite Game - UI55-1 Android adaptive foreground - 432x432.png"))
out.append(save(Image.new("RGB", (432, 432), (5, 8, 13)), "Rouge lite Game - UI55-1 Android adaptive background - 432x432.png"))
# monochrome: single-colour helmet silhouette (steel and gold of the helmet), same 83.3 percent placement
a = np.asarray(M).astype(float); r, g, b = a[..., 0], a[..., 1], a[..., 2]; mx, mn = a.max(2), a.min(2); sat = (mx - mn) / np.maximum(mx, 1)
steel = (sat < 0.25) & (mx > 50); gold = (r > 120) & (g > 80) & (b < 0.6 * g) & (r - g < 110)
yy, xx = np.mgrid[:1254, :1254]
zone = (((xx - 700) / 340.0) ** 2 + ((yy - 560) / 380.0) ** 2 <= 1) & (yy < 930) & (xx > 340)
mask = ndimage.binary_closing((steel | gold) & zone, iterations=6); mask = ndimage.binary_fill_holes(mask)
lab, n = ndimage.label(mask); big = np.argmax(ndimage.sum(mask, lab, range(1, n + 1))) + 1; mask = ndimage.binary_opening(lab == big, iterations=3)
sil = Image.fromarray(np.where(mask, 255, 0).astype(np.uint8)).resize((s, s), Image.LANCZOS)
mono = Image.new("L", (432, 432), 0); mono.paste(sil, ((432 - s) // 2, (432 - s) // 2))
out.append(save(Image.merge("RGB", (mono, mono, mono)), "Rouge lite Game - UI55-1 Android adaptive monochrome - 432x432.png"))
np.save(f"{W}/r6/tmp/UI55-1_helmet_mask.npy", mask)
for n in (512, 192):
    out.append(save(sc(n), f"Rouge lite Game - UI55-1 web manifest maskable - {n}x{n}.png"))
    out.append(save(sc(n), f"Rouge lite Game - UI55-1 web manifest any - {n}x{n}.png"))
out.append(save(sc(180), "apple-touch-icon.png"))
out.append(save(sc(32), "Rouge lite Game - UI55-1 favicon - 32x32.png"))
out.append(save(sc(16), "Rouge lite Game - UI55-1 favicon - 16x16.png"))
sc(48).save(f"{D}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)]); out.append("favicon.ico")
open(f"{D}/manifest-icons.json", "w").write('{"icons": [\n {"src": "Rouge lite Game - UI55-1 web manifest any - 192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},\n {"src": "Rouge lite Game - UI55-1 web manifest any - 512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},\n {"src": "Rouge lite Game - UI55-1 web manifest maskable - 192x192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},\n {"src": "Rouge lite Game - UI55-1 web manifest maskable - 512x512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]}\n')
z = f"{W}/r6/code/UI55-1_exports.zip"
with zipfile.ZipFile(z, "w", zipfile.ZIP_DEFLATED) as Z:
    for f in sorted(os.listdir(D)): Z.write(f"{D}/{f}", f)
print(z, len(os.listdir(D)), "files")
