#!/usr/bin/env python3
"""knight_builder_b: PL-LB1-3 plate by code. Castellan Vane Phase III rear (the Round 6 take LB9-1, landed, per the entry's
pass-in LR104) beside the Round 3 KN1 cut-out on the LA1 clean floor, greyscale, upright-phone game size.
Uses back_plate.py's own Sources/cutout/render/body_pixels with the stored LB1-3 ruler (BODY[0][1][2] = full alpha box),
exactly as rounds mode renders LB1-3-phone-grey.png, with only the rear source changed.
Run from the workspace root: python3 r6/code/kbb_PL-LB1-3.py"""
import sys, shutil, numpy as np
from pathlib import Path
from PIL import Image
sys.path.insert(0, "game/research/round6/tools")
import back_plate as bp
W = Path("r6")
src = bp.Sources(Path("game"))
knight, kb, _, ksrc = src.asset(3, "KN1"); outer, inner = kb
knight = knight.crop(tuple(inner[i] - outer[i % 2] for i in range(4)))
rear, bounds, rsize, rsrc = src.asset(6, "LB9-1")
floor, fsrc = src.clean(3, "LA1")
ruler = bp.BODY[0][1][2]
body = bp.body_pixels(bounds, ruler)
out = W / "tmp" / "LB1-3-phone-grey.png"
dims = bp.render(rear, body, knight, floor, "LB1-3 Phase III (Round 6 take LB9-1) | " + bp.NAMES[0],
                 "Upright phone: {body} px body | KN1 165 x 91 px | LA1 floor", out,
                 "Static body reference, not proof of an attack direction.")
shutil.copyfile(out, W / "gen" / "PL-LB1-3_t1.png")
# neutral lossless clean (the desk faulted quality-92 plate WebPs for RGB channel drift): L replicated to RGB
L = Image.open(W / "gen" / "PL-LB1-3_t1.png").convert("L")
Image.merge("RGB", (L, L, L)).save(W / "clean" / "PL-LB1-3_t1.webp", "WEBP", lossless=True, quality=100, method=6, exact=True)
a = np.asarray(Image.open(W / "clean" / "PL-LB1-3_t1.webp").convert("RGB")).astype(int)
print("sources:", rsrc, "|", ksrc, "|", fsrc)
print("rear alpha box (padded, inner):", bounds, "canvas", rsize, "ruler", ruler, "body rows on cut-out", body)
print("canvas", dims[0], "rear", dims[1], "KN1", dims[2])
print("clean webp ptp", int(np.ptp(a, axis=-1).max()), "max diff vs PNG", int(np.abs(a[..., 0] - np.asarray(L).astype(int)).max()))
