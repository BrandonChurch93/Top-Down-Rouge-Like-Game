"""knight_builder_b, Round 6: AT151-1 entry 1 (follows AT61-1 m2, m3), Furnace Lance (card A1), mark overlays by code.
Camera numbers (r6/code/kbb_s151meas.py, record r6/tests/boxes/AT151-1_m1_geometry.json), from the kept, locked m1 (Round 5 AT61-1 m1
take 2 clean):
  px per L 382.7 = the Monarch's long side in m1 (cape tip to lance tip, 842 px; the wide lance stance of the passed EN26-4 cut-out)
  over the lord's 2.20 L long side (ENEMIES-lords.md Phase outlines; lord_phase_check.py LORD_L);
  squash 0.446 = the m1 rear cone's straight edges (mean slope 0.637 = tan 55 deg x squash);
  locked stop S = the m1 cone apex / lane tip (1520, 561); lane axis y = 561 (m1 lane band 514..611), heading 0 (east);
  lane start x = 229 (m1's locked lane start), so the locked travel is 3.374 L: under 5 L, the legal rim stop (card A1).
Marks (card A1): lane 1.60 L wide (the lance front's width) from the locked start to S; rear cone 110 deg, radius 1.65 L, apex on S,
axis west (back along the lane). Lance front 0.50 L deep (working pick, as on plate 1; the card gives the width only).
States, as on the arena plates (kbb_arena.py): 'outline' = fixed footprint, edges only, harmless now; 'live' = opaque core, the part
that hurts. Paint: lay6.paint (rev 3), default palette, rim dark 11 px + pale 5 px (the rim of AT172-1 t3; the lay6 per-L default of
24 + 12 px is not paired within ground6's 12 px reach); contrast measured with lay6.contrast at lay6.paired_reach(11, 5).
Masks: r6/tools/ground6.py --mask-out (projected on the measured ground).
Timeline (card A1, front 5 L per 0.60 s): m2 front lead 2.407 L = 0.289 s; actual stop 3.374 L = 0.405 s; rear fan live 0.405..0.625 s.
  m2 (strike, 0.29 s): lane outline + cone outline (not yet live) + lance front live at the lance head (ground x 1150).
  m3 (the stop, 0.45 s, heel brake key): the rear fan live in the cone; the lane is spent and gone.
m2 base: the Round 5 AT61-1 m2 clean with its old painted lane and cone removed (pink mask R-G>35, B-G>0, R>90 closed 15 px, holes
filled, the components of the old mark only, minus the body, dilated 5 px) and filled with floor (kbb_fill.py).
m3 base: AT151-1_m3_t2 (the better, terminal take of entry 2), which has no mark.
Body masks: grabCut in an author box with the old mark pixels as sure background; body pixels are put back over the marks.
usage: python3 r6/code/kbb_strip151.py m2|m3"""
import json, subprocess, sys
import numpy as np, cv2
from PIL import Image
from scipy import ndimage as ndi
W = "/home/user/workspace"; T = W + "/r6/tmp/s151"; G6 = W + "/r6/tools/ground6.py"
sys.path.insert(0, W + "/r6/tools"); sys.path.insert(0, W + "/r6/code")
import lay6, kbb_fill
PPL, SQ, S, X0 = 382.7, 0.446, (1520, 561), 229
LANE_L = (S[0] - X0) / PPL; FRONT_X = 1150; DEPTH = 0.50; DK, LT = 11, 5
R5 = W + "/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT61-1_m"
SRC = {"m2": R5 + "2 - Clean - 1671x941.webp", "m3": W + "/r6/clean/AT151-1_m3_t2.webp"}
BOX = {"m2": (200, 190, 1170, 640), "m3": (740, 240, 1672, 760)}
OUT = {"m2": "AT151-1_m2_t1", "m3": "AT151-1_m3_t3"}

def gmask(base, name, args):
    mo = f"{T}/{name}_mask.png"
    cmd = ["python3", G6, "lay", base, "--out", f"{T}/{name}_probe.png", "--mask-out", mo, "--json", "--scale", str(PPL), "--squash", str(SQ),
           "--palette", "default", "--motion", "none", "--dark-px", str(DK), "--light-px", str(LT)] + args
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-600:]); raise SystemExit(1)
    return np.asarray(Image.open(mo).convert("L")) > 127, json.loads(r.stdout)["ground"], " ".join(cmd[1:]).replace(W + "/", "")

def pinkmask(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    p = (r - g > 35) & (b - g > 0) & (r > 90)
    p = cv2.morphologyEx(p.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    p = ndi.binary_fill_holes(p); lab, n = ndi.label(p)
    if not n: return p
    # strips5 fix: the old mark is the large cone+lane component AND the two lane pieces split off by the body (420-700 x, 201-385 x);
    # keep every component >= 1000 px that starts east of x 120 (the red banner, x 28-96, is scenery and stays)
    keep = [i + 1 for i in range(n) if ndi.sum(p, lab, i + 1) >= 1000 and np.where(lab == i + 1)[1].min() >= 120]
    old = np.isin(lab, keep)
    # strips5 rev b: the old lane's dark lower rim (R 55-90) under the feet was missed; take weaker pink only next to the mark
    weak = (r - g > 30) & (b - g >= 0) & (r > 55)
    return old | (weak & ndi.binary_dilation(old, iterations=25))

def bodymask(a, box, sure_bg):
    img = cv2.cvtColor(a, cv2.COLOR_RGB2BGR); gm = np.full(a.shape[:2], cv2.GC_BGD, np.uint8)
    x0, y0, x1, y1 = box; gm[y0:y1, x0:x1] = cv2.GC_PR_FGD; gm[sure_bg] = cv2.GC_BGD
    bg = np.zeros((1, 65)); fg = np.zeros((1, 65)); cv2.grabCut(img, gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    b = (gm == 1) | (gm == 3); lab, n = ndi.label(b)
    if n: sz = ndi.sum(b, lab, range(1, n + 1)); b = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 0.05 * sz.max()])
    return ndi.binary_fill_holes(b)

def paint(img, mask, state):
    if state == "outline":
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 0.0, DK, LT, keep_rgb=img)
    else:
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 1.0, DK, LT, opaque_core=True)
    sc = lay6.contrast(out, img, outer, pale, np.s_[:, :], ovf, max_dist=lay6.paired_reach(DK, LT))
    return out, {k: (round(float(v), 4) if isinstance(v, (float, np.floating)) else v) for k, v in sc.items()}

def nosrc_m2(shape):
    # strips5 rev c: scenery boxes never used as fill sources (read off a 100 px grid of the m2 clean):
    # bottom-right chained wall x>=980,y>=560; top-left rubble/lava x<=480,y<=200; top-right wall x>=1280,y<=200;
    # bottom-left rubble x<=480,y>=760; red banner x<=130,y>=600
    yy, xx = np.mgrid[:shape[0], :shape[1]]
    return ((xx >= 980) & (yy >= 560)) | ((yy <= 200) & ((xx <= 480) | (xx >= 1280))) | ((xx <= 480) & (yy >= 760)) | ((xx <= 130) & (yy >= 600))

def run(k):
    a = np.asarray(Image.open(SRC[k]).convert("RGB")); rec = dict(pic=OUT[k], source=SRC[k].replace(W + "/", ""), ppl=PPL, squash=SQ, stop=S,
        lane_L=round(LANE_L, 3), rim=[DK, LT], camera="r6/tests/boxes/AT151-1_m1_geometry.json")
    if k == "m2":
        old = pinkmask(a); body = bodymask(a, BOX[k], old)
        hole = ndi.binary_dilation(old & ~body, iterations=5) & ~body
        base, unf = kbb_fill.fill_tiles(a, hole, body, stats=True, seam=4, nosrc=nosrc_m2(a.shape[:2]))     # strips5 fix: tiles in both axes (the 160-px x-chunks left the cone's west half unfilled)
        rec.update(unfilled_px=int(unf.sum()))
        left = old & body                               # old mark pixels inside the body mask: not painted over, shown and named
        rec.update(old_mark_px=int(old.sum()), removed_px=int(hole.sum()), old_mark_inside_body_px=int(left.sum()))
        Image.fromarray((left * 255).astype(np.uint8)).save(f"{T}/m2_oldmark_in_body.png")
    else:
        base = a.copy(); body = bodymask(a, BOX[k], np.zeros(a.shape[:2], bool))
    Image.fromarray(base).save(f"{T}/{k}_base.png"); Image.fromarray((body * 255).astype(np.uint8)).save(f"{T}/{k}_body.png")
    bp = f"{T}/{k}_base.png"; layers = []
    cone, cg, cc = gmask(bp, f"{k}_cone", ["--shape", "cone", "--heading", "180", "--center", "%d,%d" % S, "--radius", "1.65", "--fan", "110"])
    if k == "m2":
        lane, lg, lc = gmask(bp, "m2_lane", ["--shape", "lane", "--heading", "0", "--center", "%d,%d" % (round((X0 + S[0]) / 2), S[1]),
                                              "--length", "%.3f" % LANE_L, "--width", "1.6"])
        fx = FRONT_X - DEPTH * PPL / 2
        front, fg_, fc = gmask(bp, "m2_front", ["--shape", "lane", "--heading", "0", "--center", "%d,%d" % (round(fx), S[1]),
                                                 "--length", str(DEPTH), "--width", "1.6"])
        front &= lane
        layers = [("lane footprint (warning, not live)", lane & ~front, "outline", lg, lc),
                  ("rear cone (locked, not yet live)", cone & ~front, "outline", cg, cc),
                  ("lance front 1.60 x 0.50 L (live)", front, "live", fg_, fc)]
        rec["front_lead_L"] = round((FRONT_X - X0) / PPL, 3); rec["time_s"] = round((FRONT_X - X0) / PPL * 0.12, 3)
    else:
        layers = [("rear spark fan (live 0.22 s after the actual stop)", cone, "live", cg, cc)]; rec["time_s"] = 0.45
    img = base.copy(); union = np.zeros(body.shape, bool); L = []
    for name, m, st, g, c in layers:
        img, sc = paint(img, m, st); union |= m
        L.append(dict(name=name, state=st, px=int(m.sum()), ground=g, command=c, contrast=sc))
    out = img.copy(); out[body] = base[body]
    Image.fromarray(out).save(f"{W}/r6/gen/{OUT[k]}.png"); Image.fromarray((union * 255).astype(np.uint8)).save(f"{T}/{k}_union_mask.png")
    rec.update(layers=L, body_px=int(body.sum()), body_restored_px=int((body & union).sum()), out=f"r6/gen/{OUT[k]}.png")
    if k == "m3":
        # strips5 rev c: the whole-frame orange mask counted lava and embers (13238 px, bbox = frame).  Count only in the
        # heel-grind box at the boot east of the stop (x 1440-1640, y 460-600, read off a 50 px grid; y>=460 keeps the lance
        # tip out).  These are the card's HEEL-GRIND sparks, not the rear censer fan: m3 t2 has no generator spark fan.
        hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV)
        spark = (hsv[..., 0] < 35) & (hsv[..., 1] > 100) & (hsv[..., 2] > 200) & ~body
        box = np.zeros_like(spark); box[460:600, 1440:1640] = True
        hs = spark & box; ys, xs = np.nonzero(hs)
        rec["heel_grind_box"] = [1440, 460, 1640, 600]
        rec["heel_grind_spark_px"] = int(len(xs)); rec["heel_grind_spark_px_inside_live_cone"] = int((hs & cone).sum())
        rec["heel_grind_spark_bbox"] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None
        rec["heel_grind_spark_mean_x_minus_stop_px"] = round(float(xs.mean() - S[0]), 1) if len(xs) else None
        rec["orange_px_whole_frame_outside_box_not_body"] = int((spark & ~box).sum())   # lava + embers, named scenery
        rec["generator_rear_fan_sparks"] = "none: m3 t2 shows no spark fan west of the stop; the live cone is the code fan"
    json.dump(rec, open(f"{W}/r6/tests/boxes/{OUT[k]}_record.json", "w"), indent=1, default=float)
    print(json.dumps({kk: v for kk, v in rec.items() if kk != "layers"}, default=float))
    for l in L: print("  ", l["name"], l["state"], l["px"], [round(v, 3) for v in l["ground"]["span_L"]], l["contrast"])

if __name__ == "__main__":
    for k in sys.argv[1:]: run(k)
