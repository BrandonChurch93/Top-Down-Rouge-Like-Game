"""knight_builder_b, Round 6 AT134-1 (follows AT43-2 m3,m4): lay m2's four fire rifts over m3 and m4 by code at the same places.
Round 5 AT43-2 clean moments m1-m4 share one camera (phase correlation to m2 within 0.5 px), so the same pixel places are the same floor places.
Rifts: red-dominant components of m2 (r-(g+b)/2 > 70, r > 150, closed 4, holes filled), one ellipse fitted per rift on the union of m1 and m2's
component (m2's rift 2 is partly behind a minion; m1 shows it whole). The rift pixels come from m2, and from m1 only where m2's minion covers
the rift. Bodies in m3/m4 that stand on a rift keep their own pixels (body mask: author rectangle + grabCut, kbb_bodymask way), never painted.
usage: python3 r6/code/kbb_rifts.py [crops]"""
import json, math, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
W = "/home/user/workspace"; T = W + "/r6/tmp/at134"
R = W + "/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT43-2_m%d - Clean - 1672x941.webp"
I = {i: np.asarray(Image.open(R % i).convert("RGB")) for i in (1, 2, 3, 4)}
def redmask(a):
    a = a.astype(int); r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r - (g + b) / 2 > 70) & (r > 150); m = ndi.binary_closing(m, iterations=4); return ndi.binary_fill_holes(m)
SEEDS = [(254, 244), (1389, 266), (1439, 601), (206, 716)]
def rifts():
    out = []
    m1, m2 = redmask(I[1]), redmask(I[2]); l1, _ = ndi.label(m1); l2, _ = ndi.label(m2)
    for k, (x, y) in enumerate(SEEDS, 1):
        c2 = l2 == l2[y, x]; c1 = l1 == l1[y, x] if l1[y, x] else np.zeros_like(c2)
        u = ((c1 | c2) * 255).astype(np.uint8); cs, _ = cv2.findContours(u, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        (cx, cy), (w, h), ang = cv2.fitEllipse(max(cs, key=len))
        e = np.zeros(u.shape, np.uint8); cv2.ellipse(e, ((cx, cy), (w + 6, h + 6), ang), 255, -1)
        ys, xs = np.where(c2); out.append(dict(k=k, ellipse=[round(cx, 1), round(cy, 1), round(w, 1), round(h, 1), round(ang, 1)],
                                              m2_centre=[round(xs.mean(), 1), round(ys.mean(), 1)], mask=e > 0, m2=c2, m1=c1))
    return out
if __name__ == "__main__" and sys.argv[1:] == ["crops"]:
    rs = rifts(); tiles = []
    for i in (2, 3, 4):
        a = I[i].copy()
        for r in rs:
            cx, cy, w, h, ang = r["ellipse"]; cv2.ellipse(a, ((cx, cy), (w + 6, h + 6), ang), (0, 255, 255), 1)
        for r in rs:
            cx, cy = map(int, r["ellipse"][:2]); tiles.append(a[max(0, cy - 110):cy + 110, max(0, cx - 160):cx + 160])
        print(i, [r["ellipse"] for r in rs])
    hh = 220; ww = 320; o = np.zeros((hh * 3, ww * 4, 3), np.uint8)
    for n, t in enumerate(tiles): o[(n // 4) * hh:(n // 4) * hh + t.shape[0], (n % 4) * ww:(n % 4) * ww + t.shape[1]] = t
    Image.fromarray(o).save("/tmp/z/rifts.jpg", quality=88)
TEMPLATE = 4; COVERED = (2, 3)   # m2's rifts 2 and 3 are partly behind minions: m2's whole rift 4, fitted to their own m2 ellipse
def ell_affine(e0, e1):
    def A(e):
        cx, cy, w, h, ang = e; t = math.radians(ang); R = np.array([[math.cos(t), -math.sin(t)], [math.sin(t), math.cos(t)]])
        M = R @ np.diag([w / 2, h / 2]); return np.c_[M, [cx, cy]]
    A0 = np.r_[A(e0), [[0, 0, 1]]]; A1 = np.r_[A(e1), [[0, 0, 1]]]; return (A1 @ np.linalg.inv(A0))[:2]
OCC_RECTS = {2: [(1470, 130, 1645, 325), (1195, 510, 1400, 690)], 1: [(1195, 140, 1330, 305), (1195, 460, 1360, 650)]}
BODY_RECTS = {3: [(1100, 140, 1335, 300), (1130, 405, 1360, 600)], 4: [(1100, 140, 1335, 300), (1130, 405, 1360, 600)]}
def riftlike(a):
    a = a.astype(int); return (a[..., 0] - (a[..., 1] + a[..., 2]) / 2) > 35
def grab(img, rect):
    x0, y0, x1, y1 = rect; bgr = cv2.cvtColor(img, cv2.COLOR_RGB2BGR); m = np.zeros(img.shape[:2], np.uint8)
    bg = np.zeros((1, 65)); fg = np.zeros((1, 65)); cv2.grabCut(bgr, m, (x0, y0, x1 - x0, y1 - y0), bg, fg, 6, cv2.GC_INIT_WITH_RECT)
    b = (m == 1) | (m == 3); lab, n = ndi.label(b)
    if n: s = ndi.sum(b, lab, range(1, n + 1)); b = np.isin(lab, [i + 1 for i, v in enumerate(s) if v >= .05 * s.max()])
    return ndi.binary_fill_holes(b)
CENTRE_OVERRIDE = {}   # take 2 of m3 only: {rift: (cx, cy)} moves that rift's target ellipse, size and angle kept
def lay(i, take=1):
    rs = rifts(); E = np.zeros(I[2].shape[:2], bool)
    for r in rs:
        if r["k"] in CENTRE_OVERRIDE:
            cx, cy = CENTRE_OVERRIDE[r["k"]]; _, _, w, h, ang = r["ellipse"]; r["ellipse"] = [round(cx, 2), round(cy, 2), w, h, ang]
            e = np.zeros(E.shape, np.uint8); cv2.ellipse(e, ((cx, cy), (w + 6, h + 6), ang), 255, -1); r["mask"] = e > 0
    for r in rs: E |= r["mask"]
    src = I[2].copy(); use1 = np.zeros_like(E); hole = np.zeros_like(E); fit = {}
    t = rs[TEMPLATE - 1]
    for r in rs:
        if r["k"] not in COVERED: continue
        M = ell_affine(t["ellipse"], r["ellipse"]); fit[r["k"]] = np.round(M, 4).tolist()
        warped = cv2.warpAffine(I[2], M, (E.shape[1], E.shape[0]), flags=cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
        src[r["mask"]] = warped[r["mask"]]; use1 |= r["mask"]
    body = np.zeros_like(E)
    for rc in BODY_RECTS.get(i, []): body |= grab(I[i], rc)
    out = I[i].copy(); paint = E & ~body; out[paint] = src[paint]
    pic = f"AT134-1_m{i}_t{take}"; Image.fromarray(out).save(f"{W}/r6/gen/{pic}.png")
    if take == 1:
        Image.fromarray((body * 255).astype(np.uint8)).save(f"{T}/m{i}_body.png"); Image.fromarray((E * 255).astype(np.uint8)).save(f"{T}/rift_union_mask.png")
    else:
        Image.fromarray((body * 255).astype(np.uint8)).save(f"{T}/{pic}_body.png"); Image.fromarray((E * 255).astype(np.uint8)).save(f"{T}/{pic}_rift_union_mask.png")
    # measure back: rift components of the result vs m2
    lo, _ = ndi.label(redmask(out)); meas = []
    for r in rs:
        x, y = map(int, r["m2_centre"]); c = lo == lo[y, x] if lo[y, x] else np.zeros_like(E)
        ys, xs = np.where(c); ctr = [round(xs.mean(), 1), round(ys.mean(), 1)] if len(xs) else None
        e = np.zeros(E.shape, np.uint8); cx, cy, w, h, ang = r["ellipse"]; cv2.ellipse(e, ((cx, cy), (w, h), ang), 255, -1)
        ys2, xs2 = np.where(e > 0)
        cs, _ = cv2.findContours((c * 255).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
        (fx, fy), _, _ = cv2.fitEllipse(max(cs, key=len)); dfit = round(float(np.hypot(fx - r["ellipse"][0], fy - r["ellipse"][1])), 2)
        meas.append(dict(fit_centre_out=[round(fx, 1), round(fy, 1)], d_fit_vs_m2_ellipse_px=dfit, rift=r["k"], m2_centre=r["m2_centre"], ellipse_m2=r["ellipse"], ellipse_centre_out=[round(xs2.mean(), 1), round(ys2.mean(), 1)],
                         red_component_centre_out=ctr, d_px=round(float(np.hypot(ctr[0] - r["m2_centre"][0], ctr[1] - r["m2_centre"][1])), 2) if ctr else None,
                         painted_px=int((paint & r["mask"]).sum()), body_kept_px=int((body & r["mask"]).sum()), from_template_px=int((use1 & r["mask"]).sum()), inpaint_px=int((hole & r["mask"]).sum())))
    rec = dict(template_rift=TEMPLATE, covered_rifts=list(COVERED), affine_template_to_rift=fit, occluder_rects=OCC_RECTS, pic=pic, base=f"Round 5 AT43-2_m{i} clean", rifts_from="Round 5 AT43-2_m2 clean: rifts 1 and 4 as drawn; rifts 2 and 3 (partly behind m2's minions) are m2's whole rift 4 fitted by affine to their own m2 ellipse", meas=meas,
               body_rects=BODY_RECTS.get(i, []), body_px=int(body.sum()), body_on_rift_px=int((body & E).sum()), centre_override=CENTRE_OVERRIDE)
    json.dump(rec, open(f"{W}/r6/tests/boxes/{pic}_record.json", "w"), indent=1); print(json.dumps(meas)); return rec
if __name__ == "__main__" and sys.argv[1:2] == ["lay"]:
    for i in (3, 4): lay(i)
if __name__ == "__main__" and sys.argv[1:2] == ["m3t2"]:
    # desk fault (painter_cd): m3's rift 2 measured against m2 as the only predecessor. Its target centre moves to the m2-only
    # occlusion-aware fit (kbb_rifts_occfit.py), the ellipse's size and angle kept; m3's minions kept as in t1.
    sys.path.insert(0, W + "/r6/code"); import kbb_rifts_occfit as O
    ref = O.occfit(rifts()[1]["m2"], O.m2_occ())["centre"]; CENTRE_OVERRIDE[2] = tuple(ref); lay(3, take=2)
