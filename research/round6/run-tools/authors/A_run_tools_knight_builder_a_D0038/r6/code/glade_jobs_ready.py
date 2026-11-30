"""Stage named dependency draws only after manifest landing; report blockers."""
import argparse,json,subprocess,sys
from pathlib import Path
from PIL import Image,ImageDraw

R=Path(__file__).resolve().parents[2]
HERE=R/"r6"
tmp=HERE/"tmp"
land=tmp/"landed"

def cur_ref(code):
    if code=="EN126-1":
        # Explicit root release permits local terminal better t2 before landing.
        cut=HERE/"clean/EN126-1_t2.webp"
        if cut.is_file():return str(cut),None
    target=land/code
    run=subprocess.run([sys.executable,str(HERE/"tools/take6.py"),code,str(target),"--repo",str(R/"game")],
                       capture_output=True,text=True,cwd=R)
    if run.returncode:
        return None,(run.stderr or run.stdout).strip()
    # Prefer a single passed clean visual, then the first recorded shown
    # alternative. The complete manifest details remain in the tool output.
    opts=[line for line in run.stdout.splitlines() if ".webp" in line]
    opts.sort(key=lambda row: " better take " in row)
    if not opts: return None,"LANDED but no clean WebP"
    row=opts[0].split(" | ",1)[0]
    if " passed. " in row:
        file=row.split(" passed. ",1)[-1]
    else:
        file=row.split(" fault. ",1)[-1]
    if code=="EN99-1":
        # Root's explicit 10:14 MT ruling: start from the literal isolated
        # body of the accepted terminal t2, not the separate narrow slab.
        cut=HERE/"clean/EN99-1_c_t2.webp"
        if not cut.is_file():return None,"authorized terminal t2 body crop missing"
        return str(cut),None
    return file,None

def crop_flail():
    src=Image.open(R/"r5/clean/EN74-1_t1.webp").convert("RGBA")
    w,h=src.size
    tags=[(.70,.36),(.743,.286),(.798,.293),(.817,.445),(.837,.495),(.874,.407),(.928,.400),
          (.957,.510),(.927,.776),(.868,.915),(.740,.952),(.674,.893),(.674,.740),(.706,.694)]
    mask=Image.new("1",src.size)
    ImageDraw.Draw(mask).polygon([(round(w*x),round(h*y)) for x,y in tags],fill=1)
    blank=Image.new("RGBA",src.size)
    blank.paste(src,mask=mask)
    box=blank.getchannel("A").getbbox()
    assert box is not None
    dst=tmp/"EN74-1_flail_only.png"
    blank.crop(box).save(dst)
    return str(dst)

def crop_charge(mark):
    src=Image.open(mark).convert("RGB")
    # Single FX11-2 Charge warning at its middle progression, first row.
    # The landed grid is not passed to the picture call.
    assert src.size==(2358,1470),src.size
    dst=tmp/"FX11-2_charge_only.png"
    src.crop((1048,205,1304,289)).save(dst)
    return str(dst)

def picked_local(p):
    if p in ("AT170-1_m2_t1","AT170-1_m3_t1"):
        better=HERE/"clean"/(p[:-1]+"2.webp")
        if better.is_file():return better
    return HERE/"gen"/(p+".png")

def main():
    ap=argparse.ArgumentParser(description=__doc__)
    ap.add_argument("groups",nargs="*",help="Run readiness only for these sheet or tile prefixes.")
    args=ap.parse_args()
    jobs=[]
    for fname in ("glade_dependent_template.json","glade_strips_dependent_template.json"):
        jobs.extend(json.loads((HERE/"jobs"/fname).read_text()))
    no_dep={}
    gotten={}
    ready=[]
    for j in jobs:
        if args.groups and not any(j["pic"].startswith(k) for k in args.groups): continue
        if (R/(j["filename"]+".png")).exists():
            print(j["pic"],"immutable PNG already present")
            continue
        deps=[p[1:] for p in j["images"] if p.startswith("#")]
        if j["pic"].startswith("AT170-1"): deps.append("EN99-1")
        for code in deps:
            if code not in no_dep and code not in gotten:
                f,err=cur_ref(code)
                if f is None or not Path(f).is_file(): no_dep[code]=err or "manifest file not found"
                else: gotten[code]=f
        waiting=[p for p in deps if p in no_dep]
        waiting += [p[1:] for p in j["images"] if p.startswith("@") and not picked_local(p[1:]).is_file()]
        if waiting:
            print(j["pic"],"waiting",", ".join(sorted(set(waiting))))
            continue
        paths=[]
        for p in j["images"]:
            if p.startswith("#"):
                ref=p[1:];p=gotten[ref]
                if j["pic"].startswith("AT170-1") and ref=="FX11-2":p=crop_charge(p)
            elif p.startswith("@"): p=str(picked_local(p[1:]))
            elif p=="cut:briar_flail": p=crop_flail()
            assert Path(p).is_file(),p
            paths.append(p)
        ready.append({**j,"images":paths})
    out=tmp/"glade_ready.json"
    out.write_text(json.dumps(ready,indent=2)+"\n")
    # More than five ready pictures can be split into separate calls.
    print("ready",len(ready),out)

if __name__=="__main__": main()
