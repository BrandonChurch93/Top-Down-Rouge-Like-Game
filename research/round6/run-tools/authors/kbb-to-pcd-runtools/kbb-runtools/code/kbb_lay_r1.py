"""knight_builder_b, Round 6: by-code lane and end-ring lays for AT135-1, AT135-2, AT140-1 and AT140-2 (m1, m2).
lay6.py revision 1, --motion none only (root's rule). Each lay below is one line in LAYS; re-run once with revision 2.

Per moment:
 1. bg = the Round 5 clean original (RGB PNG copy).
 2. The old painted mark is removed by code: pink-mark mask (R-G>35, B-G>0, R>90) closed 15 px, holes filled,
    only components touching the Round 5 mark, minus the body mask, dilated 5 px; cv2.inpaint TELEA radius 9.
    The body is never painted: the body mask (r6/code/kbb_bodymask.py, grabCut in an author-marked box) is protected.
 3. Each shape is laid with lay6.py lay --shape ... --motion none on the cleaned bg, to measure its size alone (json).
 4. The union of the shapes is laid once with lay6.py lay --mask (one rim round the union); then the body mask's own pixels
    are put back from the clean frame, so the body stands on the mark (its json is measured before the body goes back).
Ground squash 0.58 (entry). px per L = body length on the clean m1 / 1.85 (entry), body length MEASURED by the author:
 longest extent along the travel axis incl. tail, excl. weapon and FX (the wheel: its largest extent, the diameter).
usage: python3 r6/code/kbb_lay_r1.py [KEY ...]
"""
import json, math, subprocess, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi

W = "/home/user/workspace"
R5 = W + "/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 "
LAY = W + "/r6/tools/lay6.py"
TMP = W + "/r6/tmp/lane"
SQ = 0.58

PPL = {  # body length px on the clean m1 / 1.85
    "AT135-1": (513, "Giant Hellhound, AT44-2 m1: tail tip x 40 to snout x 553"),
    "AT135-2": (465, "Giant Iron Juggernaut, AT44-3 m1: left gauntlet spikes x 95 to helm brow spike x 560"),
    "AT140-1": (420, "Giant Brazen Eye-Wheel, AT50-2 m1: wheel blades y 205 to 625 (diameter; travel-axis extent x 140-470 is 330)"),
    "AT140-2": (305, "Giant Dawn Lancer, AT50-3 m1: rear boot x 95 to front boot/greave x 400 (spear excluded)"),
}

def ground(p, q):
    gx, gy = q[0] - p[0], (q[1] - p[1]) / SQ
    return math.degrees(math.atan2(gy, gx)), math.hypot(gx, gy)

def zig(pts, width_L, ppl):
    out = []
    for p, q in zip(pts, pts[1:]):
        h, l = ground(p, q)
        out.append(dict(shape="lane", x=p[0], y=p[1], heading=round(h, 2), width_L=width_L, length_L=round(l / ppl, 3)))
    return out

HOUND = [(440, 528), (863, 389), (1133, 509), (1635, 312)]   # centreline vertices of the AT44-2 m1 painted lanes (3-segment fit)
WHEEL = [(305, 595), (720, 510), (960, 644), (1640, 442)]    # same for AT50-2 m1
def P(t): return PPL[t][0] / 1.85

LAYS = {
    # key: (strip, Round 5 source file, body-mask key, shapes)
    "AT135-1_m1": ("AT135-1", "AT44-2_m1 - Clean - 1672x941", "AT44-2_m1", zig(HOUND, 1.30, P("AT135-1"))),
    "AT135-1_m2": ("AT135-1", "AT44-2_m2 - Clean - 1672x941", "AT44-2_m2", zig(HOUND, 1.30, P("AT135-1"))),
    "AT135-2_m1": ("AT135-2", "AT44-3_m1 - Clean - 1672x941", "AT44-3_m1",
                   [dict(shape="lane", x=104, y=542, heading=0, width_L=1.90, length_L=4.80),
                    dict(shape="circle", x=1310, y=540, radius_L=2.0)]),
    "AT135-2_m2": ("AT135-2", "AT44-3_m2 - Clean - 1671x941", "AT44-3_m2", [dict(shape="circle", x=1304, y=545, radius_L=2.0)]),
    "AT140-1_m1": ("AT140-1", "AT50-2_m1 - Clean - 1672x941", "AT50-2_m1", zig(WHEEL, 1.30, P("AT140-1"))),
    "AT140-1_m2": ("AT140-1", "AT50-2_m2 - Clean - 1672x941", "AT50-2_m2", zig(WHEEL, 1.30, P("AT140-1"))),
    "AT140-2_m1": ("AT140-2", "AT50-3_m1 - Clean - 1672x941", "AT50-3_m1",
                   [dict(shape="lane", x=177, y=519, heading=0, width_L=1.90, length_L=round((1320 - 177) / P("AT140-2"), 3)),
                    dict(shape="circle", x=1320, y=517, radius_L=2.0)]),
    "AT140-2_m2": ("AT140-2", "AT50-3_m2 take 2 - Clean - 1671x941", "AT50-3_m2t2", [dict(shape="circle", x=1333, y=517, radius_L=2.0)]),
}

def oldmark(a, body, key):
    r, g, b = (a[..., i].astype(int) for i in range(3))
    pink = (r - g > 35) & (b - g > 0) & (r > 90)
    pink = cv2.morphologyEx(pink.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    pink = ndi.binary_fill_holes(pink)
    seed = np.asarray(Image.open(f"{TMP}/{key}_mask.png")) > 0          # the Round 5 mark found by kbb (first pass)
    lab, n = ndi.label(pink)
    keep = np.unique(lab[seed & pink]); keep = keep[keep > 0]
    sizes = ndi.sum(pink, lab, keep)
    m = np.isin(lab, [k for k, s in zip(keep, sizes) if s >= 300])
    m = ndi.binary_dilation(m & ~body, iterations=5) & ~body
    return m

def run(key):
    strip, src, bkey, shapes = LAYS[key]
    ppl = P(strip)
    im = np.asarray(Image.open(R5 + src + ".webp").convert("RGB"))
    body = np.asarray(Image.open(f"{TMP}/{bkey}_body.png")) > 0
    rm = oldmark(im, body, bkey)
    clean = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), rm.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    bgp = f"{TMP}/{key}_bg.png"; Image.fromarray(clean).save(bgp)
    Image.fromarray(rm.astype(np.uint8) * 255).save(f"{TMP}/{key}_removed.png")
    union = np.zeros(body.shape, bool); per = []
    for i, s in enumerate(shapes):
        cmd = ["python3", LAY, "lay", "--bg", bgp, "--out", f"{TMP}/{key}_s{i}.png", "--mask-out", f"{TMP}/{key}_s{i}_mask.png",
               "--json-out", f"{TMP}/{key}_s{i}.json", "--shape", s["shape"], "--x", str(s["x"]), "--y", str(s["y"]),
               "--ppl", f"{ppl:.2f}", "--squash", str(SQ), "--kind", "danger", "--motion", "none"]
        if "heading" in s: cmd += ["--heading", str(s["heading"])]
        for f in ("width_L", "length_L", "radius_L"):
            if f in s: cmd += ["--" + f.replace("_", "-"), str(s[f])]
        subprocess.run(cmd, check=True, capture_output=True)
        union |= np.asarray(Image.open(f"{TMP}/{key}_s{i}_mask.png")) > 127
        per.append(dict(shape=s, command=" ".join(c if " " not in c else repr(c) for c in cmd[1:]).replace(W + "/", ""),
                        json=json.load(open(f"{TMP}/{key}_s{i}.json"))))
    up = f"{TMP}/{key}_union_mask.png"; Image.fromarray(union.astype(np.uint8) * 255).save(up)
    out = f"{W}/r6/gen/{key}_t1.png"
    cmd = ["python3", LAY, "lay", "--bg", bgp, "--out", out, "--mask", up, "--mask-out", f"{TMP}/{key}_final_mask.png",
           "--json-out", f"{TMP}/{key}_final.json", "--ppl", f"{ppl:.2f}", "--kind", "danger", "--motion", "none"]
    subprocess.run(cmd, check=True, capture_output=True)
    # the body stands on the mark: put the painted body's own pixels back over the laid mark (code never paints the body)
    o = np.asarray(Image.open(out).convert("RGB")).copy(); o[body] = clean[body]; Image.fromarray(o).save(out)
    restored = int((body & union).sum())
    rec = dict(body_restored_px=restored, key=key, strip=strip, source=src, ppl=round(ppl, 2), ppl_how=PPL[strip][1] + " / 1.85", squash=SQ,
               removed_px=int(rm.sum()), body_px=int(body.sum()), body_px_under_mark=int((body & (np.asarray(Image.open(f"{TMP}/{key}_s0_mask.png")) > 127)).sum()),
               shapes=per, final=dict(command=" ".join(cmd[1:]).replace(W + "/", ""), json=json.load(open(f"{TMP}/{key}_final.json"))))
    json.dump(rec, open(f"{TMP}/{key}_record.json", "w"), indent=1)
    g = [p["json"]["geometry"] for p in per]
    print(key, "ppl", round(ppl, 1), "removed", rec["removed_px"], "| shapes", [(p["shape"]["shape"], x.get("width_L"), x.get("length_L"), x.get("radius_L")) for p, x in zip(per, g)],
          "| final edge", rec["final"]["json"]["edge"])

if __name__ == "__main__":
    for k in (sys.argv[1:] or LAYS):
        run(k)
