#!/usr/bin/env python3
"""EN98: alpha contour elite plates and exact, masked Redcap palette fix."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys
import cv2 as cv
import numpy as np
from PIL import Image, ImageDraw, ImageFont

root = Path(__file__).resolve().parents[2]
repo = root / "game"
out = root / "r6/gen"
tools = repo / "research/round6/tools"


def load_tool(name):
    spec = spec_from_file_location(name, tools / (name + ".py"))
    mod = module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


gc = load_tool("glade_check")
dr = load_tool("danger_check")
font = ImageFont.truetype("DejaVuSans.ttf", 15)
bold = ImageFont.truetype("DejaVuSans-Bold.ttf", 19)


def elite_plates():
    floor = gc.clean(repo, 4, "LA7").convert("RGB")
    page = Image.new("RGB", (536, 493), "#142124")
    ink = ImageDraw.Draw(page)
    ink.text((12, 9), "GLOAMING GLADE  |  ELITES AT 1.35 L", font=bold, fill="#f1e8d3")
    for i, (code, name) in enumerate([("EN32-1", "Huntsman of the Glade"), ("EN32-2", "Armillary Countess")]):
        source = gc.tight(gc.clean(repo, 5, code))
        for j, (view, pxl) in enumerate([("Desktop", gc.DESKTOP), ("Upright phone", gc.PHONE)]):
            tile = gc.size(source, round(1.35*pxl))
            assert max(tile.size) == (108,130)[j]
            before = np.asarray(tile)
            assert np.array_equal(np.asarray(source.resize(tile.size, Image.Resampling.LANCZOS)), before)
            frame = Image.new("RGBA", (256,192))
            frame.alpha_composite(tile, (128-tile.width//2, 157-tile.height))
            core = np.asarray(frame)[...,3] >= 128
            dist = cv.distanceTransform((~core).astype(np.uint8), cv.DIST_L2, cv.DIST_MASK_PRECISE)
            rgba = np.zeros((192,256,4), np.uint8)
            rgba[(dist > 2) & (dist <= 3)] = [0x1a,0x14,0x10,255]
            rgba[(dist > 0) & (dist <= 2)] = [0xd9,0xa4,0x41,255]
            scene = gc.local_floor(floor, gc.MOSS, pxl).convert("RGBA")
            scene.alpha_composite(Image.fromarray(rgba))
            scene.alpha_composite(frame)
            x,y = 8+j*264, 40+i*223
            page.paste(scene.convert("RGB"), (x,y+24))
            ink.text((x+1,y), f"{'Huntsman' if i == 0 else 'Countess'} | {view} | {max(tile.size)} px", font=font, fill="#f1e8d3")
            print(code, view, max(tile.size), "px before the 2 px gold + 1 px dark rim")
    page.save(out / "EN98-1_c_t2.png")


def redcap():
    original = gc.clean(repo, 5, "EN32-3").convert("RGBA")
    fixed, changed = gc.clean_redcap(original, dr)
    for label, im in (("original", original), ("fixed", fixed)):
        m, full, _ = gc.danger(im, dr)
        p, small, _ = gc.danger(gc.size(gc.tight(im),178), dr)
        print(label, "source", int(m.sum()), "/", full, "178 px", int(p.sum()), "/", small)
        if label == "fixed":
            assert not (m.any() or p.any())
    a,b = np.array(original), np.array(fixed)
    assert np.array_equal(a[...,3], b[...,3])
    assert np.array_equal(a[~changed], b[~changed])
    print("Changed mask px:", int(changed.sum()), "; source alpha and every non-matched RGBA pixel byte-identical")
    fixed.save(out / "EN98-2_c_t1.png")
    # A lossy delivery conversion would change the very bytes this entry tests.
    webp = root / "r6/clean/EN98-2_c_t1.webp"
    fixed.save(webp, "WEBP", lossless=True, quality=92, method=6, exact=True)
    assert np.array_equal(np.array(Image.open(webp).convert("RGBA")), b)


if __name__ == "__main__":
    if "--only-redcap" not in sys.argv:
        elite_plates()
    if "--only-elites" not in sys.argv:
        redcap()
