#!/usr/bin/env python3
"""Shape frames by code for look_developer_a's Round 6 calls (pass-ins only; never shown).
phone(src, out): the picture set on a 1179x2556 frame, scaled to the frame's height, sides filled by its own blurred edge.
usage: python3 r6/frames6.py phone SRC OUT | sideways SRC OUT"""
import sys
from PIL import Image, ImageFilter
def fit(src, out, W, H):
    im = Image.open(src).convert("RGB"); w, h = im.size; s = min(W / w, H / h); nw, nh = round(w * s), round(h * s)
    bg = im.resize((W, H), Image.LANCZOS).filter(ImageFilter.GaussianBlur(40))
    bg.paste(im.resize((nw, nh), Image.LANCZOS), ((W - nw) // 2, (H - nh) // 2)); bg.save(out); print(out, (W, H), "inner", (nw, nh))
if __name__ == "__main__":
    k, src, out = sys.argv[1:4]; fit(src, out, *((1179, 2556) if k == "phone" else (2556, 1179)))
