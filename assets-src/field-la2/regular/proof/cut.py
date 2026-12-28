"""Re-cut approved EN12/13 art and compose the Blackwood scale check (Pillow, NumPy, scipy)."""

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageChops, ImageFilter
from scipy import ndimage

HERE = Path(__file__).resolve().parent
OUT = HERE.parent
ROOT = OUT.parents[2]
FIELD = ROOT / "public/assets/la2"

# Trace in EN13 coordinates relative to (0,550), following root tendrils
# and both sets of talons rather than carrying their dirt clods into play.
CREEPER = [
    (0,0),(598,0),(598,212),(489,212),(514,234),(524,263),(528,295),
    (524,317),(519,301),(514,267),(508,265),(512,303),(508,318),(497,338),
    (499,304),(489,279),(473,265),(462,247),(455,252),(461,295),(444,278),
    (432,253),(425,250),(411,243),(397,235),(385,233),(375,226),
    (385,261),(382,285),(372,312),(369,272),(356,244),(343,230),(338,229),
    (350,259),(354,290),(349,311),(340,330),(337,292),(328,261),(313,242),
    (307,224),(298,245),(298,271),(306,302),(287,285),(275,264),(272,235),
    (254,212),(238,213),(220,195),(209,203),(206,228),(219,242),(253,269),
    (268,296),(279,309),(307,336),(315,362),(303,345),(274,322),(254,302),
    (244,280),(209,252),(192,230),(180,244),(173,258),(185,287),(182,301),
    (172,279),(165,274),(154,299),(128,338),(88,358),(97,346),(118,333),
    (140,303),(155,278),(159,245),(167,232),(146,240),(132,254),(126,278),
    (114,293),(110,286),(99,295),(80,336),(43,349),(57,330),(74,318),
    (92,283),(112,266),(124,242),(105,249),(82,276),(48,302),(68,267),
    (103,229),(146,207),(158,192),(132,195),(50,221),(42,186),(0,169),
]


def cut(sheet, slot):
    art = Image.open(sheet).convert("RGBA")
    labels, _ = ndimage.label(np.asarray(art.getchannel("A")) >= 24, np.ones((3,3)))
    boxes = ndimage.find_objects(labels)
    # Read in two rows, ignoring loose coins, dirt and single-pixel flecks.
    ids = np.bincount(labels.ravel())[1:].argsort()[-5:]
    rows = sorted(ids, key=lambda i: boxes[i][0].start)
    by_x = lambda i: boxes[i][1].start
    idx = (sorted(rows[:3], key=by_x) + sorted(rows[3:], key=by_x))[slot - 1]
    keep = ndimage.binary_dilation(labels == idx + 1, iterations=2)
    mask = Image.fromarray(keep).convert("L")
    if "EN13" in sheet.name and slot == 5:
        # The rightmost airborne coin touches the open chest through a faint alpha bridge.
        ImageDraw.Draw(mask).polygon([(958,585),(997,585),(997,616),(976,618),(958,611)], fill=0)
    if "EN13" in sheet.name and slot == 4:
        contour = Image.new("L", art.size)
        ImageDraw.Draw(contour).polygon([(x,y+550) for x,y in CREEPER], fill=255)
        mask = ImageChops.darker(mask, contour)
    art.putalpha(ImageChops.darker(art.getchannel("A"), mask))
    art = art.crop(art.getbbox())
    padded = Image.new("RGBA", (art.width+6, art.height+6))
    padded.paste(art, (3,3))
    ink = Image.new("RGBA", padded.size, (15,9,7))
    ink.putalpha(padded.getchannel("A").filter(ImageFilter.MaxFilter(5)))
    ink.alpha_composite(padded)
    ink = ink.crop(ink.getbbox())
    ink.thumbnail((512,512), Image.Resampling.LANCZOS)
    return ink.crop(ink.getbbox())


def main():
    config = json.loads((ROOT / "config/showcase.json").read_text())
    sheets = {e["key"]: ROOT / e["file"] for e in config["keys"] if e["key"] in ("EN12","EN13")}
    catalogue = json.loads((ROOT / "src/data/catalogue.json").read_text())
    group = catalogue["groups"]["Bestiary / LA2: Blackwood Weald"]["items"]
    regulars = {v["Base picture"]["raw"]: k for k,v in group.items()
                if v["Kind and role"]["raw"].startswith("Regular:")}
    tile = json.loads((FIELD / "pack.json").read_text())["frames"]["floor-la2/base"]
    floor = Image.open(FIELD / f"la2-{tile['sheet']}.webp").convert("RGB")
    floor = floor.crop((tile["x"]+195,tile["y"]+365,tile["x"]+945,tile["y"]+660))
    floor = ImageChops.multiply(floor, Image.new("RGB",floor.size,"#b9bfc5"))
    sizes = (.55,.70,1.05,.70,.70,1.05,.70,.70,.78,1.05)
    for i, length in enumerate(sizes):
        sheet, slot = ("EN12" if i < 5 else "EN13"), i%5 + 1
        path = OUT / (regulars[f"{sheet}-{slot}"] + ".png")
        cut(sheets[sheet], slot).save(path, optimize=True)
        sprite = Image.open(path)
        assert sprite.mode == "RGBA" and sprite.getbbox() == (0,0,*sprite.size)
        assert 256 <= max(sprite.size) <= 512 and sprite.getchannel("A").getextrema() == (0,255)
        print(path.name, sprite.size)
        sprite.thumbnail((192,192), Image.Resampling.LANCZOS)
        edge = round(length * tile["w"] / tile["wL"])
        sprite.thumbnail((edge,edge), Image.Resampling.LANCZOS)
        floor.paste(sprite,(75+i%5*150-sprite.width//2,125+i//5*145-sprite.height),sprite)
    assert {p.stem for p in OUT.glob("*.png")} == set(regulars.values())
    floor.save(HERE / "blackwood.webp", quality=95)


if __name__ == "__main__":
    main()
