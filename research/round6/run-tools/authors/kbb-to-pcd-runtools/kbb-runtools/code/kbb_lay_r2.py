"""knight_builder_b, Round 6: the same lays as kbb_lay_r1.py, re-run once on lay6.py REVISION 2 (root's rule).
Rev 2 has no ground squash and its --mark presets lay the fixture's own size (FX6-3 lane 3.20 x 0.75 L, FX6-7 ring 1.35 L)
at angle 0, not the card's numbers. So, per shape: the mask is drawn by lay6 rev 2 (--mask-only, --shape lane/circle at the
card's numbers, --angle = ground heading) on a canvas stretched by 1/0.58 in height, and shrunk back to the frame (nearest),
which is the ground squash; the union is laid once with lay6 rev 2 --mask (one rim, --motion none, danger palette); the body's
own pixels are put back. Static mark: flag cue-not-in-tool (the fill / chevron cue on a ground-squashed lane or ring).
Old-mark removal, body masks, px per L and the vertices are those of kbb_lay_r1.py (imported).
usage: python3 r6/code/kbb_lay_r2.py [KEY ...]"""
import json, math, subprocess, sys
import numpy as np
from PIL import Image
sys.path.insert(0, "/home/user/workspace/r6/code")
import kbb_lay_r1 as r1
W, LAY, TMP, SQ = r1.W, r1.LAY, r1.TMP, r1.SQ
import cv2

def shape_mask(s, w, h, ppl, out):
    H = int(round(h / SQ)); sp = f"{TMP}/stretch_{w}x{H}.png"
    Image.new("RGB", (w, H), (128, 128, 128)).save(sp)
    cmd = ["python3", LAY, "lay", sp, "--mask-only", "--out", out + ".st.png", "--scale", f"{ppl:.2f}", "--motion", "none", "--shape", s["shape"]]
    if s["shape"] == "lane":
        hd = math.radians(s["heading"]); L = s["length_L"] * ppl
        cx, cy = s["x"] + 0.5 * L * math.cos(hd), s["y"] / SQ + 0.5 * L * math.sin(hd)
        cmd += ["--length", str(s["length_L"]), "--width", str(s["width_L"]), "--angle", str(s["heading"])]
    else:
        cx, cy = s["x"], s["y"] / SQ
        cmd += ["--radius", str(s["radius_L"])]
    cmd += ["--center", f"{int(round(cx))},{int(round(cy))}"]
    subprocess.run(cmd, check=True, capture_output=True)
    m = np.asarray(Image.open(out + ".st.png").convert("L").resize((w, h), Image.NEAREST)) > 127
    Image.fromarray(m.astype(np.uint8) * 255).save(out)
    return m, " ".join(cmd[1:]).replace(W + "/", "")

def run(key):
    strip, src, bkey, shapes = r1.LAYS[key]
    ppl = r1.P(strip)
    im = np.asarray(Image.open(r1.R5 + src + ".webp").convert("RGB"))
    h, w = im.shape[:2]
    body = np.asarray(Image.open(f"{TMP}/{bkey}_body.png")) > 0
    rm = r1.oldmark(im, body, bkey)
    clean = cv2.cvtColor(cv2.inpaint(cv2.cvtColor(im, cv2.COLOR_RGB2BGR), rm.astype(np.uint8) * 255, 9, cv2.INPAINT_TELEA), cv2.COLOR_BGR2RGB)
    bgp = f"{TMP}/{key}_bg.png"; Image.fromarray(clean).save(bgp)
    union = np.zeros((h, w), bool); per = []
    for i, s in enumerate(shapes):
        m, cmd = shape_mask(s, w, h, ppl, f"{TMP}/{key}_r2s{i}_mask.png")
        old = np.asarray(Image.open(f"{TMP}/{key}_s{i}_mask.png").convert("L")) > 127
        iou = float((m & old).sum() / max((m | old).sum(), 1))
        ys, xs = np.where(m)
        if s["shape"] == "lane":
            hd = math.radians(s["heading"]); gx, gy = xs - s["x"], (ys - s["y"]) / SQ
            u = gx * math.cos(hd) + gy * math.sin(hd); v = -gx * math.sin(hd) + gy * math.cos(hd)
            geo = dict(length_L=round(float(u.max() - u.min()) / ppl, 3), width_L=round(float(v.max() - v.min()) / ppl, 3))
        else:
            geo = dict(radius_x_L=round(float(xs.max() - xs.min() + 1) / 2 / ppl, 3), radius_y_ground_L=round(float(ys.max() - ys.min() + 1) / 2 / SQ / ppl, 3))
        union |= m
        per.append(dict(shape=s, command=cmd, measured_ground=geo, iou_vs_rev1_mask=round(iou, 4)))
    up = f"{TMP}/{key}_r2union_mask.png"; Image.fromarray(union.astype(np.uint8) * 255).save(up)
    out = f"{W}/r6/gen/{key}_t2.png"
    cmd = ["python3", LAY, "lay", bgp, "--out", out, "--mask", up, "--scale", f"{ppl:.2f}", "--palette", "default", "--motion", "none", "--json"]
    res = json.loads(subprocess.run(cmd, check=True, capture_output=True, text=True).stdout)
    meas = subprocess.run(["python3", LAY, "measure", out, bgp, up, "--scale", f"{ppl:.2f}"], capture_output=True, text=True).stdout.strip()
    o = np.asarray(Image.open(out).convert("RGB")).copy(); o[body] = clean[body]; Image.fromarray(o).save(out)
    rec = dict(key=key, strip=strip, source=src, lay6="revision 2", ppl=round(ppl, 2), ppl_how=r1.PPL[strip][1] + " / 1.85", squash=SQ,
               removed_px=int(rm.sum()), body_restored_px=int((body & union).sum()), shapes=per,
               final=dict(command=" ".join(cmd[1:]).replace(W + "/", ""), json=res, measure=meas),
               flags=["cue-not-in-tool"])
    json.dump(rec, open(f"{TMP}/{key}_r2record.json", "w"), indent=1)
    c = res["contrast"]
    print(key, "ppl", round(ppl, 1), [(p["shape"]["shape"], p["measured_ground"], p["iou_vs_rev1_mask"]) for p in per],
          "| p10c %.2f p10g %.2f paired %.3f overflow %s" % (c["p10_color"], c["p10_grey"], c["paired"], res["overflow"]))

if __name__ == "__main__":
    for k in (sys.argv[1:] or r1.LAYS):
        run(k)
