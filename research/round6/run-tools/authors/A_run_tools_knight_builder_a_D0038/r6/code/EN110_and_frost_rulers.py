"""Reproduce hand-tagged projected landmarks; plain annotated copies only."""
from pathlib import Path
from PIL import Image, ImageDraw

root = Path(__file__).resolve().parents[2]
yellow = "#fff097"
spec = {
    "EN110-1": [
        ("ball visible top to bottom", ((151,38),(144,301))),
        ("ball bottom", ((30,301),(150,301))),
        ("lowest supporting tarsus", ((297,357),(550,357))),
        ("full horizontal span", ((29,327),(601,327))),
    ],
    "EN110-2": [
        ("projected wing span", ((27,75),(636,168))),
        ("crown to last talon, excludes drum", ((399,94),(371,375))),
    ],
    "EN112-1": [
        ("expected lower string", ((234,385),(324,260))),
        ("painted lower line", ((286,445),(444,334))),
    ],
    "EN113-1": [
        ("projected wing span", ((6,52),(639,141))),
        ("crown to last gripping talon, excludes ice", ((368,6),(301,336))),
    ],
}

for tile, tags in spec.items():
    src = Image.open(root / "r6" / "clean" / (tile+"_t2.webp")).convert("RGBA")
    src.thumbnail((640,640), Image.Resampling.LANCZOS)
    im = Image.new("RGBA",src.size, "#999c97")
    im.alpha_composite(src)
    d = ImageDraw.Draw(im)
    for i, (_, (a,b)) in enumerate(tags,1):
        d.line((a,b), fill=yellow, width=1)
        for x,y in (a,b):
            d.ellipse((x-3,y-3,x+3,y+3),outline=yellow,width=2)
        d.text((max(0,min(a[0],im.width-20))+5,max(0,a[1]-15)),str(i),fill=yellow,stroke_fill="#242424",stroke_width=1)
    final = Image.new("RGB",(im.width,im.height+20*len(tags)+5),"#242424")
    final.paste(im,(0,0))
    d=ImageDraw.Draw(final)
    for i, (name, (a,b)) in enumerate(tags,1):
        d.text((6,im.height+4+(i-1)*20),f"{i}. {name}: {a} to {b}",fill="#f7f3e8")
    final.save(root/"r6"/"tmp"/(tile+"_t2_rulers.png"))
print("EN110-1 span / visible sphere diameter", 572/263, "; bottom shortfall", 357-301)
print("EN110-2 projected core at 2.50 L wingspan", 2.5*281/609)
print("EN113-1 projected core at 2.50 L wingspan", 2.5*330/633)
print("EN112-1: line runs on opposite side of the bow from draw hand, no continuous lower span")
