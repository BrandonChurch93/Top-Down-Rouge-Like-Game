#!/usr/bin/env python3
"""Round 6: make the clean original that is delivered and kept.
For every r6/gen/<PIC>_t<N>.png without r6/clean/<PIC>_t<N>.webp, write the WebP: same pixel size, quality 92, transparency kept.
Nothing else is changed. usage: python3 r6/tools/clean6.py [PIC_tN ...]   (no names: every picture not yet converted)"""
import sys, os, glob
from PIL import Image
W = "/home/user/workspace/r6"
os.makedirs(f"{W}/clean", exist_ok=True)
names = sys.argv[1:] or [os.path.basename(p)[:-4] for p in sorted(glob.glob(f"{W}/gen/*_t*.png"))]
done = 0; tot_in = 0; tot_out = 0
for n in names:
    src = f"{W}/gen/{n}.png"; dst = f"{W}/clean/{n}.webp"
    if not os.path.exists(src): print("missing", src); continue
    if os.path.exists(dst): continue
    im = Image.open(src); im.load()
    if im.mode not in ("RGB", "RGBA"): im = im.convert("RGBA" if "A" in im.getbands() or im.mode == "P" else "RGB")
    if im.mode == "RGBA" and im.getchannel("A").getextrema()[0] == 255: im = im.convert("RGB")
    tmp = dst + ".tmp"
    im.save(tmp, "WEBP", quality=92, method=6, exact=True)
    chk = Image.open(tmp); assert chk.size == im.size, (n, chk.size, im.size)
    os.replace(tmp, dst); done += 1; tot_in += os.path.getsize(src); tot_out += os.path.getsize(dst)
print(f"converted {done} picture(s); {tot_in/1e6:.1f} MB of PNG -> {tot_out/1e6:.1f} MB of WebP")
