"""Re-cut the ten LA5 regulars, using the two approved RGBA sheets at native scale."""
from pathlib import Path

import cv2
import numpy as np
from PIL import Image, ImageFilter

OUT = Path(__file__).resolve().parent
ROOT = OUT.parents[2]
REF = ROOT / "references" / "approved"
names = ("frost_draugr snow_stalker icebound_huskarl rime_javelineer shatter_wisp "
         "glacial_ram frost_revenant runecarver crag_wyvern ice_burrower").split()
targets = ((284,243),(863,260),(1386,249),(323,664),(873,688),
           (294,257),(840,256),(1367,252),(355,676),(881,668))
ink = (9, 9, 10)


def largest(a):
    count, ids, stats, _ = cv2.connectedComponentsWithStats(a.astype(np.uint8))
    assert count > 1
    return ids == (1 + np.argmax(stats[1:,4]))


def sprite(i, img, ids):
    x, y = targets[i]
    tag = ids[y,x]
    assert tag, names[i]
    body = (ids == tag).astype(np.uint8)
    if i == 9:
        # Trace the visible edges of the last armour scutes above the emergence snow.
        contour = np.array([(0,0),(444,0),(444,226),(287,226),(282,238),
             (277,234),(279,260),(274,256),(275,278),(272,274),(272,291),
             (269,289),(265,300),(257,297),(248,294),(242,293),(229,299),
             (218,296),(210,286),(195,275),(190,260),(180,251),(168,242),
             (155,246),(151,244),(146,245),(154,222),(165,202),(151,209),
             (162,185),(165,176),(157,176),(165,167),(159,155),
             (0,151)],np.int32) + [640,495]
        # Add a wide surround above the crop, preserving the head and jaws.
        mask = np.zeros_like(body)
        cv2.fillPoly(mask,[contour],1)
        body *= mask
    # Outside the dark stroke there is a low-opacity matte on the spectral art.
    # A hard core with a subpixel fringe removes it without bleaching thin tips.
    body = largest(body)
    x, y, w, h = cv2.boundingRect(body.astype(np.uint8))
    core = body[y:y+h,x:x+w]
    rgba = img[y:y+h,x:x+w].copy()
    rgba[:,:,3] = np.where(core, np.clip((rgba[:,:,3].astype(float)-108)*2,0,255),0)
    pic = Image.fromarray(rgba)
    # Black only; stroke the outside at the same relative weight for each frame.
    r = max(2, round(max(pic.size)/145))
    canvas = Image.new("RGBA",(w+2*r+4,h+2*r+4),(*ink,0))
    canvas.paste(pic,(r+2,r+2))
    kernel = cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    matte = Image.fromarray(cv2.dilate(np.array(canvas.getchannel("A")),kernel))
    outline = Image.new("RGBA",canvas.size,ink)
    outline.putalpha(matte.filter(ImageFilter.GaussianBlur(.45)))
    pic = Image.alpha_composite(outline,canvas)
    pic = pic.crop(pic.getbbox())
    if max(pic.size)>512:
        pic.thumbnail((512,512),Image.Resampling.LANCZOS)
    return pic


def source(k):
    return Image.open(next(REF.glob(f"* - {k} - *.png"))).convert("RGBA")


land = source("LA5").crop((361,238,1311,630))
catalogue = (ROOT / "src/data/catalogue.json").read_text()
for i, name in enumerate(names):
    if i % 5 == 0:
        image = np.array(source("EN18" if i==0 else "EN19"))
        _, ids = cv2.connectedComponents((image[:,:,3]>=128).astype(np.uint8))
    stem = "enemy_la5_" + name
    assert f'"{stem}"' in catalogue
    pic = sprite(i,image,ids)
    pic.save(OUT / (stem+".png"),optimize=True)
    loaded = Image.open(OUT / (stem+".png"))
    assert loaded.mode == "RGBA" and 256 <= max(loaded.size) <= 512
    alpha = np.array(loaded.getchannel("A"))
    assert cv2.connectedComponents((alpha>127).astype(np.uint8))[0] == 2
    print(stem,pic.size)
    h = (44,62,84,62,62,62,62,62,62,62)[i]
    small = pic.resize((round(pic.width*h/pic.height),h),Image.Resampling.LANCZOS)
    land.alpha_composite(small,(105+185*(i%5)-small.width//2,145+155*(i//5)-h))
(OUT/"proof").mkdir(exist_ok=True)
land.convert("RGB").save(OUT/"proof"/"pass.webp",quality=94)
