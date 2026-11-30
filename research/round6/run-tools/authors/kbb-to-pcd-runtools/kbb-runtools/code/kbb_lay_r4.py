"""knight_builder_b, Round 6: lanes laid by code on the added pounce moments AT135-1_m2a/m2b and AT140-1_m2a/m2b
(entry 2 of AT135-1 / AT140-1), on r6/tools/ground6.py (lay6 revision 2 + --squash/--heading), the mark's own cue (FX6-2 chevrons).
Base: the generator's take 1 of each moment (bare floor, no mark; camera registered to the Round 5 m2 within 0.2 px by phase correlation).
Lanes: the same three chained lanes as kbb_lay_r3.py (same centres, bearings, 1.30 by 2.25 L, px per L, squash 0.58).
Card G2 timeline (game-plan/ENEMIES-bosses.md): lane 2 fills to 1.35 s, lunge 2 1.35-1.65 s; lane 3 shows at 0.9 s, fills to 1.8 s,
lunge 3 1.8-2.1 s. m2a = mid lunge 2 (1.50 s): lane 1 gone (its lunge is over), lane 2 full (1.0, live), lane 3 filling (0.67, tell).
m2b = mid lunge 3 (1.95 s): lane 3 only, full (1.0, live). Body pixels put back over the marks (body never painted).
usage: python3 r6/code/kbb_lay_r4.py [KEY ...]"""
import json, subprocess, sys
import numpy as np
from PIL import Image
W = "/home/user/workspace"; TMP = W + "/r6/tmp/lane"; SQ = 0.58; G6 = W + "/r6/tools/ground6.py"
PPL = {"AT135-1": 340 / 1.85, "AT140-1": 277 / 1.85}
HOW = {"AT135-1": "entry AT135-1 Cause: hound 340 px long = 1.85 L", "AT140-1": "entry AT140-1 Cause: wheel ~277 px = 1.85 L"}
def lanes(strip):
    r = json.load(open(f"{TMP}/{strip}_m2_r3record.json"))
    return {p["i"]: dict(p["shape"]) for p in r["shapes"]}
LAYS = {"AT135-1_m2a": ("AT135-1", {2: 1.0, 3: 0.67}), "AT135-1_m2b": ("AT135-1", {3: 1.0}),
        "AT140-1_m2a": ("AT140-1", {2: 1.0, 3: 0.67}), "AT140-1_m2b": ("AT140-1", {3: 1.0})}
def run(key, take=2):
    strip, prog = LAYS[key]; ppl = PPL[strip]; L = lanes(strip)
    src = f"{W}/r6/clean/{key}_t1.webp"; base = f"{TMP}/{key}_r4bg.png"
    clean = np.asarray(Image.open(src).convert("RGB")); Image.fromarray(clean).save(base)
    body = np.asarray(Image.open(f"{TMP}/{key}_body.png")) > 0
    cur = base; per = []; union = np.zeros(body.shape, bool)
    for i in sorted(prog, reverse=True):            # later lane first, the live lane on top
        s = L[i]; s["progress"] = prog[i]; out = f"{TMP}/{key}_r4s{i}.png"; mo = f"{TMP}/{key}_r4s{i}_mask.png"
        cmd = ["python3", G6, "lay", cur, "--out", out, "--mask-out", mo, "--json", "--scale", f"{ppl:.2f}", "--squash", str(SQ),
               "--heading", f"{s['heading']:.2f}", "--center", f"{int(round(s['c'][0]))},{int(round(s['c'][1]))}", "--shape", "lane",
               "--motion", "chevrons", "--progress", str(prog[i]), "--palette", "default", "--length", str(s["length"]), "--width", str(s["width"])]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode: print(r.stderr[-800:]); raise SystemExit(1)
        js = json.loads(r.stdout); union |= np.asarray(Image.open(mo).convert("L")) > 127
        per.append(dict(i=i, shape=s, command=" ".join(cmd[1:]).replace(W + "/", ""), json=js)); cur = out
    o = np.asarray(Image.open(cur).convert("RGB")).copy(); o[body] = clean[body]
    final = f"{W}/r6/gen/{key}_t{take}.png"; Image.fromarray(o).save(final)
    up = f"{TMP}/{key}_r4union_mask.png"; Image.fromarray(union.astype(np.uint8) * 255).save(up)
    meas = subprocess.run(["python3", G6, "measure", cur, base, up, "--scale", f"{ppl:.2f}"], capture_output=True, text=True).stdout.strip()
    rec = dict(key=key, strip=strip, source=f"r6/clean/{key}_t1.webp", tool="ground6.py (lay6 revision 2)", ppl=round(ppl, 2), ppl_how=HOW[strip],
               squash=SQ, projection=f"mark projected onto the strip's ground: px per L {ppl:.2f}, squash {SQ}",
               body_restored_px=int((body & union).sum()), shapes=per, union_measure=meas, out=final.replace(W + "/", ""))
    json.dump(rec, open(f"{TMP}/{key}_r4record.json", "w"), indent=1)
    print(key, "ppl %.1f" % ppl, "body restored", rec["body_restored_px"])
    for p in per:
        c = p["json"].get("contrast", {}); g = p["json"].get("ground", {})
        print("   lane", p["i"], "prog", p["shape"]["progress"], "span_L", [round(v, 3) for v in g.get("span_L", [])],
              "p10c %.2f p10g %.2f paired %.3f ovf %s" % (c.get("p10_color", 0), c.get("p10_grey", 0), c.get("paired", 0), c.get("overflow")))
if __name__ == "__main__":
    for k in (sys.argv[1:] or LAYS): run(k)
