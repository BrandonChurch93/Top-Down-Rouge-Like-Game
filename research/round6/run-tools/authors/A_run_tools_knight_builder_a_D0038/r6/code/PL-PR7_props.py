#!/usr/bin/env python3
"""Native phone-size floor plates using only the approved source paint."""
from importlib.util import module_from_spec, spec_from_file_location
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
REPO = ROOT / "game"
OUT = ROOT / "r6/gen"
W,H,L = 1179,2556,96.4


def module(name):
    spec = spec_from_file_location(name, REPO / "research/round6/tools" / (name+".py"))
    m = module_from_spec(spec)
    spec.loader.exec_module(m)
    return m


mp = module("mount_proof")
dc = module("danger_check")


def source(rnd, code):
    return mp.clean(REPO, rnd, code).convert("RGBA")


def tight(im, a=30):
    box = im.getchannel("A").point(lambda q: 255 if q >= a else 0).getbbox()
    assert box, "No cut-out"
    return im.crop(box)


def floor(land):
    f = source(4 if land >= 7 else 3, f"LA{land}").convert("RGB").resize((2314,1301), Image.Resampling.LANCZOS)
    # Keep the central floor sampling at Recommended camera scale. Only outer padding
    # reflects pixels; the registered scene sits entirely in the centre patch.
    patch = f.crop((567,295,1746,1007))
    out = Image.new("RGB", (W,H))
    y0 = (H-patch.height)//2
    for k in range(-2,3):
        out.paste(patch if k%2 == 0 else ImageOps.flip(patch),(0,y0+k*patch.height))
    return out.convert("RGBA")


def scale(im, axis, length):
    im = tight(im)
    f = length / im.size[axis]
    o = im.resize(tuple(max(1,round(x*f)) for x in im.size), Image.Resampling.LANCZOS)
    return tight(o)


def paste(view, sprite, cx=W//2, cy=H//2):
    view.alpha_composite(sprite,(cx-sprite.width//2,cy-sprite.height//2))


def check(code, im):
    body, counts, pct,*_ = dc.measure(np.asarray(im), ())
    # Current checker returns scalar default danger count as its second field.
    print(code, "source body danger metrics:", body, counts, pct)


def sheet(views, name, cols):
    tilew,tileh = views[0].size
    canvas = Image.new("RGB", (tilew*cols, tileh*((len(views)+cols-1)//cols)), "#223034")
    for i,im in enumerate(views):
        canvas.paste(im.convert("RGB"), (i%cols*tilew,i//cols*tileh))
    canvas.save(OUT/name)


def deliver(views,name,cols):
    for v in views:
        assert v.size == (W,H)
    sheet(views,name+"_t1.png",cols)
    # A native-pixel contact crop, not a scaled preview. Hide all labels and
    # guides on this grey copy; no paint has moved or changed dimensions.
    box=(W//2-270,H//2-315,W//2+270,H//2+315)
    grey=[ImageOps.grayscale(v.crop(box)).convert("RGB") for v in views]
    sheet(grey,name+"_plate1_t1.png",cols)


def pr7():
    bg = floor(7)
    views = []
    for i,(axis,length) in enumerate([(1,.85),(0,.45),(0,1.30),(0,2.00),(0,2.00),(0,.50)],1):
        code = f"PR7-{i}"
        im = source(5,code)
        check(code,im)
        wanted = round(length*L)
        art = scale(im,axis,wanted)
        print(code, "primary expected/alpha tight found", wanted, art.size[axis], "xy", art.size)
        assert abs(art.size[axis]-wanted)<=2
        view = bg.copy()
        paste(view,art)
        views.append(view)
    deliver(views,"PL-PR7",3)


def pr13():
    full = source(5,"PR13-2")
    w,h=full.size
    halves=[tight(full.crop((x,0,u,h))) for x,u in [(0,w//2),(w//2,w)]]
    icons=[]
    for i,im in enumerate(halves,1):
        check(f"PR13-2 state {i}",im)
        art=tight(im.resize((34,34),Image.Resampling.LANCZOS))
        icons.append(art)
        print("icon",i,art.size)
        assert all(abs(d-34)<=2 for d in art.size)
    bg=floor(2)
    span=sum(o.width for o in icons)+12
    x=(W-span)//2
    for art in icons:
        bg.alpha_composite(art,(x,H//2-art.height//2))
        x+=art.width+12
    print("clear gap between resized alpha bounds",12)
    deliver([bg],"PL-PR13",1)


def pr10():
    name = "PR10-5 take 2"
    full = source(5,name)
    # The old bar spans the 36 px band immediately below the skull on the
    # 1024×1536 cut-out. Leave the lower teeth, which overlay its upper edge.
    a = np.array(full)
    assert full.size == (1024,1536)
    mask = Image.new("1", full.size)
    dr = ImageDraw.Draw(mask)
    dr.rectangle((318,225,706,263),fill=1)
    dr.polygon([(516,225),(599,225),(589,234),(584,241),(575,241),(571,248),(559,245),(551,236),(534,236)],fill=0)
    a[np.asarray(mask),3] = 0
    art = scale(Image.fromarray(a),1,268)
    assert art.height == 268
    # Place the code bar just beneath the skull in the same source band.
    # No hazard color, numeral or new decoration.
    bar = Image.new("RGBA",(77,10))
    d = ImageDraw.Draw(bar)
    d.rounded_rectangle((0,0,76,9),radius=2,fill="#ad9b73",outline="#201c17")
    d.rectangle((2,2,74,7),fill="#352d21")
    d.rectangle((3,3,55,6),fill="#ce9a39")
    bg = floor(1)
    x,y = W//2-art.width//2,H//2-art.height//2
    bg.alpha_composite(art,(x,y))
    bg.alpha_composite(bar,(W//2-38,y+40))
    print("standard exact alpha height",art.height,"bar exact alpha bounds",tight(bar).size)
    check(name, full)
    check("new bar",bar)
    deliver([bg],"PL-PR10",1)


if __name__ == "__main__":
    {"PR7":pr7,"PR10":pr10,"PR13":pr13}[sys.argv[1]]()
