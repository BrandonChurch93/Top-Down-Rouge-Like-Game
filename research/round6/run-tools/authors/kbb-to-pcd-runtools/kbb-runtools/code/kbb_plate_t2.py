"""Plate take 2 = lossless neutral WebP export of the take-1 PNG (no draw). gen/<PL>_t2.png is a byte copy of gen/<PL>_t1.png;
clean/<PL>_t2.webp is written lossless from the grey L values replicated to RGB. Verifies ptp(RGB)==0 and equality with the PNG."""
import shutil, sys, numpy as np
from PIL import Image
W = "/home/user/workspace/r6"
for pl in sys.argv[1:]:
    shutil.copyfile(f"{W}/gen/{pl}_t1.png", f"{W}/gen/{pl}_t2.png")
    L = Image.open(f"{W}/gen/{pl}_t1.png").convert("L")
    Image.merge("RGB", (L, L, L)).save(f"{W}/clean/{pl}_t2.webp", "WEBP", lossless=True, quality=100, method=6, exact=True)
    a = np.asarray(Image.open(f"{W}/clean/{pl}_t2.webp").convert("RGB")).astype(int)
    ptp = int(np.ptp(a, axis=-1).max()); diff = int(np.abs(a[..., 0] - np.asarray(L).astype(int)).max())
    print(pl, Image.open(f"{W}/clean/{pl}_t2.webp").size, "ptp(RGB,axis=-1).max() =", ptp, "| max diff from PNG L =", diff, "PASS" if ptp == 0 and diff == 0 else "FAIL")
