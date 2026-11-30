"""knight_builder_b, AT134-1: occlusion-aware centre fit of rift 2 with Round 5 m2 as the only predecessor (desk ask, painter_cd).
m2's rift 2 component is cut by a minion. The ellipse is fitted only to contour points that are true rift edge: points within
DIL px of the occluding minion (grabCut in m2's occluder rects, kbb_rifts.OCC_RECTS[2]) are dropped. The same fit runs on m3/m4
outputs with their own kept-body masks as occluders. usage: python3 r6/code/kbb_rifts_occfit.py [m3 t]"""
import sys, json, numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
sys.path.insert(0, "/home/user/workspace/r6/code"); import kbb_rifts as K
DIL = 6
def occfit(comp, occ):
    cs, _ = cv2.findContours((comp * 255).astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    pts = max(cs, key=len)[:, 0, :]; near = ndi.binary_dilation(occ, iterations=DIL)
    keep = ~near[pts[:, 1], pts[:, 0]]; p = pts[keep].astype(np.float32)
    (cx, cy), (w, h), a = cv2.fitEllipse(p.reshape(-1, 1, 2))
    return dict(centre=[round(cx, 2), round(cy, 2)], axes=[round(w, 1), round(h, 1)], angle=round(a, 1), edge_pts_used=int(keep.sum()), edge_pts_dropped=int((~keep).sum()))
def m2_occ():
    o = np.zeros(K.I[2].shape[:2], bool)
    for rc in K.OCC_RECTS[2]: o |= K.grab(K.I[2], rc)
    return o
def comp_at(img, xy):
    l, _ = ndi.label(K.redmask(img)); x, y = xy; return l == l[y, x]
def run(pics):
    rs = K.rifts(); r2 = rs[1]; seed = tuple(map(int, r2["m2_centre"]))
    ref = occfit(r2["m2"], m2_occ()); out = dict(m2_only_occlusion_aware=ref, dil_px=DIL, rows=[])
    for pic, i in pics:
        a = np.asarray(Image.open(f"/home/user/workspace/r6/gen/{pic}.png").convert("RGB"))
        body = np.asarray(Image.open(f"{K.T}/m{i}_body.png")) > 127 if pic.endswith("_t1") else np.asarray(Image.open(f"{K.T}/{pic}_body.png")) > 127
        f = occfit(comp_at(a, seed), body); d = float(np.hypot(f["centre"][0] - ref["centre"][0], f["centre"][1] - ref["centre"][1]))
        out["rows"].append(dict(pic=pic, fit=f, d_px=round(d, 2)))
    print(json.dumps(out, indent=1)); return out
if __name__ == "__main__":
    run([("AT134-1_m3_t1", 3), ("AT134-1_m4_t1", 4)])
