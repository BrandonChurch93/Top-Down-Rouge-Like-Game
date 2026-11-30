"""knight_builder_b, Round 6: lane and end-ring lays for AT135-1, AT135-2, AT140-1, AT140-2 (m1, m2), on r6/tools/ground6.py
(lay6 revision 2 + --squash/--heading), with the mark's own cue. Supersedes kbb_lay_r1.py (rev 1, t1) and kbb_lay_r2.py (rev 2 mask, t2).
px per L: the entry's own MEASURED body length (its Cause line): hound 340 px, juggernaut 168 px/L, wheel 277 px, lancer 115 px/L.
Ground squash 0.58 (entry, from the AT42-1 ring's 450 by 260 px ellipse).
Cue: SHEETS-PLAN names FX6-2 (chevrons, FX11-2) for the G2 lanes and FX6-3 (sweep, FX11-3) plus the end Landing ring (FX6-7 fill,
FX11-7) for G3; the Round 5 pictures show the same (chevrons on G2, fills on G3).
G2: three lanes of 1.30 by 2.25 L chained along the painted bearings (each from the end of the last, card G2); lanes appear 0.45 s
apart and each fills in 0.9 s. m1 (tell) at 0.90 s: progress 1.0 / 0.5 / 0.0; m2 (pounce 1, mid travel 1.05 s): 1.0 / 0.67 / 0.17.
G3: lane 1.90 L wide from the painted start to the ring's near edge, ring radius 2.0 L at the painted centre; m1 (tell, mid) 0.5
for both; m2 (impact) the ring only, progress 1.0.
Old painted mark found as in kbb_lay_r1.py and filled with floor copied from a shifted clean part of the frame (kbb_fill.py); the body put back.
usage: python3 r6/code/kbb_lay_r3.py [KEY ...]"""
import json, math, subprocess, sys
import numpy as np, cv2
from PIL import Image
sys.path.insert(0, "/home/user/workspace/r6/code")
import kbb_lay_r1 as r1
import kbb_fill
W, TMP, SQ = r1.W, r1.TMP, r1.SQ
G6 = W + "/r6/tools/ground6.py"
PPL = {"AT135-1": 340 / 1.85, "AT135-2": 168.0, "AT140-1": 277 / 1.85, "AT140-2": 115.0}
HOW = {"AT135-1": "entry AT135-1 Cause: hound 340 px long = 1.85 L", "AT135-2": "entry AT135-2 Cause: 168 px/L",
       "AT140-1": "entry AT140-1 Cause: wheel ~277 px = 1.85 L", "AT140-2": "entry AT140-2 Cause: 115 px/L"}

def chain(start, verts, ppl, n=3, L=2.25):
    out, p = [], start
    for a, b in zip(verts, verts[1:]):
        hd = math.atan2((b[1] - a[1]) / SQ, b[0] - a[0])
        q = (p[0] + L * ppl * math.cos(hd), p[1] + L * ppl * math.sin(hd) * SQ)
        out.append(dict(shape="lane", c=((p[0] + q[0]) / 2, (p[1] + q[1]) / 2), heading=math.degrees(hd), length=L, width=1.30, motion="chevrons"))
        p = q
    return out[:n]

def g3(start, ring, ppl, lane=True):
    R = 2.0; out = []
    if lane:
        d = (ring[0] - start[0]) / ppl - R
        e = (start[0] + d * ppl, start[1])
        out.append(dict(shape="lane", c=((start[0] + e[0]) / 2, start[1]), heading=0.0, length=round(d, 3), width=1.90, motion="sweep"))
    out.append(dict(shape="circle", c=ring, heading=0.0, radius=R, motion="fill"))
    return out

def with_p(shapes, ps):
    for s, p in zip(shapes, ps): s["progress"] = p
    return shapes

H, WH = r1.HOUND, r1.WHEEL
LAYS = {
 "AT135-1_m1": ("AT135-1", r1.LAYS["AT135-1_m1"], lambda p: with_p(chain(H[0], H, p), [1.0, 0.5, 0.0])),
 "AT135-1_m2": ("AT135-1", r1.LAYS["AT135-1_m2"], lambda p: with_p(chain(H[0], H, p), [1.0, 0.67, 0.17])),
 "AT135-2_m1": ("AT135-2", r1.LAYS["AT135-2_m1"], lambda p: with_p(g3((104, 542), (1310, 540), p), [0.5, 0.5])),
 "AT135-2_m2": ("AT135-2", r1.LAYS["AT135-2_m2"], lambda p: with_p(g3(None, (1304, 545), p, lane=False), [1.0])),
 "AT140-1_m1": ("AT140-1", r1.LAYS["AT140-1_m1"], lambda p: with_p(chain(WH[0], WH, p), [1.0, 0.5, 0.0])),
 "AT140-1_m2": ("AT140-1", r1.LAYS["AT140-1_m2"], lambda p: with_p(chain(WH[0], WH, p), [1.0, 0.67, 0.17])),
 "AT140-2_m1": ("AT140-2", r1.LAYS["AT140-2_m1"], lambda p: with_p(g3((177, 519), (1320, 517), p), [0.5, 0.5])),
 "AT140-2_m2": ("AT140-2", r1.LAYS["AT140-2_m2"], lambda p: with_p(g3(None, (1333, 517), p, lane=False), [1.0])),
}

TELEA = False
def run(key, take):
    strip, (_, src, bkey, _), mk = LAYS[key]
    ppl = PPL[strip]; shapes = mk(ppl)
    im = np.asarray(Image.open(r1.R5 + src + ".webp").convert("RGB"))
    body = np.asarray(Image.open(f"{TMP}/{bkey}_body.png")) > 0
    rm = r1.oldmark(im, body, bkey)
    if TELEA:   # take 3 only: cv2.inpaint as in kbb_lay_r1.py
        clean = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), rm.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    else:       # take 4 on: shifted-floor copy (kbb_fill.py)
        clean = kbb_fill.fill(im, rm, body)
    bgp = f"{TMP}/{key}_r3bg.png"; Image.fromarray(clean).save(bgp)
    cur = bgp; per = []; union = np.zeros(body.shape, bool)
    order = list(range(len(shapes)))[::-1]          # last lane first, so lane 1 (the live one) lies on top
    for i in order:
        s = shapes[i]; out = f"{TMP}/{key}_r3s{i}.png"; mo = f"{TMP}/{key}_r3s{i}_mask.png"
        cmd = ["python3", G6, "lay", cur, "--out", out, "--mask-out", mo, "--json", "--scale", f"{ppl:.2f}", "--squash", str(SQ),
               "--heading", f"{s['heading']:.2f}", "--center", f"{int(round(s['c'][0]))},{int(round(s['c'][1]))}", "--shape", s["shape"],
               "--motion", s["motion"], "--progress", str(s["progress"]), "--palette", "default"]
        for f in ("length", "width", "radius"):
            if f in s: cmd += ["--" + f, str(s[f])]
        r = subprocess.run(cmd, capture_output=True, text=True)
        if r.returncode: print(r.stderr[-800:]); raise SystemExit(1)
        js = json.loads(r.stdout); union |= np.asarray(Image.open(mo).convert("L")) > 127
        per.append(dict(i=i + 1, shape=s, command=" ".join(cmd[1:]).replace(W + "/", ""), json=js)); cur = out
    final = f"{W}/r6/gen/{key}_t{take}.png"
    o = np.asarray(Image.open(cur).convert("RGB")).copy(); o[body] = clean[body]; Image.fromarray(o).save(final)
    up = f"{TMP}/{key}_r3union_mask.png"; Image.fromarray(union.astype(np.uint8) * 255).save(up)
    meas = subprocess.run(["python3", G6, "measure", cur, bgp, up, "--scale", f"{ppl:.2f}"], capture_output=True, text=True).stdout.strip()
    rec = dict(key=key, strip=strip, source=src, tool="ground6.py (lay6 revision 2)", ppl=round(ppl, 2), ppl_how=HOW[strip], squash=SQ,
               projection=f"mark projected onto the strip's ground: px per L {ppl:.2f}, squash {SQ}", removed_px=int(rm.sum()),
               body_restored_px=int((body & union).sum()), shapes=per, union_measure=meas, out=final.replace(W + "/", ""))
    json.dump(rec, open(f"{TMP}/{key}_r3record.json", "w"), indent=1)
    print(key, "ppl %.1f" % ppl)
    for p in per:
        c = p["json"].get("contrast", {}); g = p["json"].get("ground", {})
        print("   ", p["i"], p["shape"]["shape"], "prog", p["shape"]["progress"], "geom", [round(v, 3) for v in g.get("span_L", [])], "frame" if g.get("touches_frame") else "",
              "p10c %.2f p10g %.2f paired %.3f ovf %s" % (c.get("p10_color", 0), c.get("p10_grey", 0), c.get("paired", 0), c.get("overflow")))

if __name__ == "__main__":
    take = 4
    args = sys.argv[1:]
    if args and args[0] == "--t3": take, args = 3, args[1:]
    TELEA = take == 3
    for k in (args or LAYS):
        run(k, take)
