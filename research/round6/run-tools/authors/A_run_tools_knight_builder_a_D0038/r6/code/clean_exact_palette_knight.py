"""Store the same immutable plate PNG losslessly under the exact-palette ruling."""
import json,sys
from pathlib import Path
from PIL import Image
import numpy as np

S=Path(__file__).resolve().parents[1]
def load(p): return json.loads(p.read_text())
def save(p,x): p.write_text(json.dumps(x,indent=2,ensure_ascii=False)+"\n")
for pic in sys.argv[1:]:
    tile=pic.split("_")[0]
    src=S/f"gen/{pic}.png"; dst=S/f"clean/{pic}.webp"
    pending=S/f"tmp/{pic}_q92.webp"
    if dst.exists() and not pending.exists(): dst.replace(pending)
    out=Image.open(src).convert("RGB")
    out.save(dst,"WEBP",lossless=True,method=6,exact=True)
    a=np.asarray(out); b=np.asarray(Image.open(dst).convert("RGB"))
    bad=int(np.any(a!=b,axis=-1).sum())
    count=int(np.all(b==[205,36,73],axis=-1).sum())
    assert bad==0 and count>0
    nf=S/f"notes/{tile.split('-')[0]}.json"; d=load(nf)
    ob=d["tiles"][tile]
    ob["flags"]=list(dict.fromkeys(ob.get("flags",[])+["lossless-exact-palette"]))
    ob["exactPaletteStorage"]=f"MEASURED: {bad} pixels differ between immutable PNG and delivered lossless WebP, exact #CD2449 count {count}. STATED: root's working pick for exact-palette plate storage."
    save(nf,d)
    tf=S/f"tests/{tile}.json"; d=load(tf)
    en=next(q for q in d["entries"] if pic in q["pics"])
    en["code"]=[q for q in en["code"] if q["what"]!="Exact-palette lossless storage"]
    en["code"].append(dict(what="Exact-palette lossless storage",tool="Pillow decode and NumPy pixel equality",command=f"python3 r6/code/clean_exact_palette_knight.py {pic}",value=f"MEASURED: differing pixels PNG vs WebP={bad}; exact #CD2449 total={count} in clean. Per-panel and per-slot counts above hold on the delivered file.",limit="0 differing, exact lossless palette matches named live slot(s)",**{"pass":True}))
    save(tf,d)
    print(pic,bad,count,flush=True)
