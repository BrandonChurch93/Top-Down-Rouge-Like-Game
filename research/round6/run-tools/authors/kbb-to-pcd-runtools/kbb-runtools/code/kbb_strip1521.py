"""knight_builder_b, Round 6: AT152-1 entry 1 (follows AT62-1 m2), Rake the Furnace (card A4, game-plan/ENEMIES-lords.md ### A4), by code.
Card A4: a 2 L long by 0.70 L gash, centred at the locked point, clipped to legal basalt (FX11-1 Bolt line, tell 0.96 s); strike 0.72 s:
the ball contacts at 0.00 s and drags a 0.65 L deep active head down the gash; cinders trail harmlessly; ball hits its stop.
Head travel as on the passed AT152-1 plate 1 (kbb_arena): head = [s, s + 0.65] L along the gash, s = 1.35 x t / 0.72.
Camera (r6/tests/boxes/AT152-1_geometry.json):
  px per L 385.3 = AT151-2's 388.6 x the Monarch's height ratio 466 / 470 px (crown top to boot bottom, grabCut masks, AT62-1 m2 vs
  AT61-2 m2, the same crouched stance).  The long side is no use here: the cape flares to 1039 px (= 472 px per L, an outlier against
  842 and 855 on AT61-1 and AT61-2).  WORKING PICK.  Squash 0.446 = AT151-1's (same LA6 floor and camera): WORKING PICK.
  Gash: centred on the old Round 5 gash's centre (1023, 626) (x 684-1362, centre line y 626 in the m1 and m2 cleans: the locked point),
  heading 0 (east, the old gash's axis; edge slopes -0.05 / 0.00).
  Legal basalt: the gash is tested against the named wall/rubble boxes (no-source boxes below); 0 px clipped.
Ball: ground point under the censer ball = (mask centroid x, mask bottom y) of the body mask inside x 930-1060, y 520-640.
  The live head is centred on it (clamped into the gash), and the m2 time is read from it.
Base: the AT62-1 m2 clean with its old gash removed (pink mask as AT151-2) and refilled (kbb_fill.fill_tiles); the generator's drag
  sparks (bright orange, hue < 35, sat > 100, val > 170, inside the old gash box) are protected like the body and stay, harmless.
Paint: lay6 rev 3 default palette, rim dark 11 + pale 5 px, contrast at paired_reach(11,5).
usage: python3 r6/code/kbb_strip1521.py"""
import json, subprocess, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
W = "/home/user/workspace"; T = W + "/r6/tmp/s1521"; G6 = W + "/r6/tools/ground6.py"
sys.path.insert(0, W + "/r6/tools"); sys.path.insert(0, W + "/r6/code")
import lay6, kbb_fill
PPL, SQ, CEN, HEAD, GL, GW, HD, TS = 385.3, 0.446, (1023, 626), 0.0, 2.0, 0.70, 0.65, 0.72
DK, LT = 11, 5
SRC = W + "/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT62-1_m2 - Clean - 1671x941.webp"
OUT = "AT152-1_m2_t1"

def gmask(base, name, args):
    mo = f"{T}/{name}_mask.png"
    cmd = ["python3", G6, "lay", base, "--out", f"{T}/{name}_probe.png", "--mask-out", mo, "--json", "--scale", str(PPL), "--squash", str(SQ),
           "--palette", "default", "--motion", "none", "--dark-px", str(DK), "--light-px", str(LT)] + args
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-600:]); raise SystemExit(1)
    return np.asarray(Image.open(mo).convert("L")) > 127, json.loads(r.stdout)["ground"], " ".join(cmd[1:]).replace(W + "/", "")

def pinkmask(a):
    r, g, b = [a[..., i].astype(int) for i in range(3)]
    p = (r - g > 35) & (b - g > 0) & (r > 90); raw = p.copy()
    p = cv2.morphologyEx(p.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)) > 0
    # fill only small holes (< 1500 px): the censer ball (~7000 px) sits wholly inside the old fan and must not be taken
    holes = ndi.binary_fill_holes(p) & ~p; hl, hn = ndi.label(holes)
    if hn: hs = ndi.sum(holes, hl, range(1, hn + 1)); p = p | np.isin(hl, [i + 1 for i, v in enumerate(hs) if v < 1500])
    lab, n = ndi.label(p)
    keep = [i + 1 for i in range(n) if ndi.sum(p, lab, i + 1) >= 1000 and np.where(lab == i + 1)[1].min() >= 120]
    old = np.isin(lab, keep)
    weak = (r - g > 30) & (b - g >= 0) & (r > 55)
    # sure background for the body cut = the RAW pink inside the old mark (no closing): the 15 px closing bridges the thin chain
    # links and took the whole chain (first build, kept as r6/tmp/s1512/m2_t1_firstbuild_chainlost.png)
    return raw & old, old | (weak & ndi.binary_dilation(old, iterations=25))

def bodymask(a, sure_bg):
    img = cv2.cvtColor(a, cv2.COLOR_RGB2BGR); gm = np.full(a.shape[:2], cv2.GC_BGD, np.uint8)
    gm[150:670, 60:1160] = cv2.GC_PR_FGD; gm[sure_bg] = cv2.GC_BGD
    bg = np.zeros((1, 65)); fg = np.zeros((1, 65)); cv2.grabCut(img, gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    b = (gm == 1) | (gm == 3); lab, n = ndi.label(b)
    if n: sz = ndi.sum(b, lab, range(1, n + 1)); b = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 0.05 * sz.max()])
    return ndi.binary_fill_holes(b)

def nosrc(shape):
    # scenery (not basalt floor) read off a 100 px grid of the AT62-1 m2 clean: top-left rubble/lava x<=560,y<=230;
    # top-right rubble x>=1380,y<=190; bottom-left rubble x<=250,y>=780; bottom-right wall x>=1150,y>=700; right pillar x>=1560,y>=540
    yy, xx = np.mgrid[:shape[0], :shape[1]]
    return (((xx <= 560) & (yy <= 230)) | ((xx >= 1380) & (yy <= 190)) | ((xx <= 250) & (yy >= 780)) |
            ((xx >= 1150) & (yy >= 700)) | ((xx >= 1560) & (yy >= 540)))

def paint(img, mask, state):
    if state == "outline":
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 0.0, DK, LT, keep_rgb=img)
    else:
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 1.0, DK, LT, opaque_core=True)
    sc = lay6.contrast(out, img, outer, pale, np.s_[:, :], ovf, max_dist=lay6.paired_reach(DK, LT))
    return out, {k: (round(float(v), 4) if isinstance(v, (float, np.floating)) else (bool(v) if isinstance(v, (bool, np.bool_)) else v)) for k, v in sc.items()}

def lane(bp, name, a0, a1):   # a lane from a0 to a1 L along the gash axis (0 = the gash's west end)
    c = (CEN[0] + ((a0 + a1) / 2 - GL / 2) * PPL, CEN[1])
    return gmask(bp, name, ["--shape", "lane", "--heading", str(HEAD), "--center", "%d,%d" % (round(c[0]), c[1]), "--length", "%.4f" % (a1 - a0), "--width", str(GW)])

def run():
    a = np.asarray(Image.open(SRC).convert("RGB"))
    strong, old = pinkmask(a); body = bodymask(a, strong)
    hsv = cv2.cvtColor(a, cv2.COLOR_RGB2HSV); bx = np.zeros(old.shape, bool); bx[585:670, 675:1370] = True
    spark = (hsv[..., 0] < 35) & (hsv[..., 1] > 100) & (hsv[..., 2] > 170) & bx & ~body
    spark = ndi.binary_dilation(spark, iterations=1)
    keep = body | spark
    hole = ndi.binary_dilation(old & ~keep, iterations=5) & ~keep
    base, unf = kbb_fill.fill_tiles(a, hole, keep, stats=True, seam=4, nosrc=nosrc(a.shape[:2]))
    left = old & body
    rec = dict(pic=OUT, source=SRC.replace(W + "/", ""), ppl=PPL, squash=SQ, gash_centre=CEN, heading_deg=HEAD, gash_L=[GL, GW], head_depth_L=HD,
               strike_s=TS, rim=[DK, LT], camera="r6/tests/boxes/AT152-1_geometry.json",
               old_mark_px=int(old.sum()), removed_px=int(hole.sum()), unfilled_px=int(unf.sum()), old_mark_inside_body_px=int(left.sum()),
               drag_spark_px_kept=int(spark.sum()))
    Image.fromarray(base).save(f"{T}/m2_base.png"); Image.fromarray((body * 255).astype(np.uint8)).save(f"{T}/m2_body.png")
    Image.fromarray((left * 255).astype(np.uint8)).save(f"{T}/m2_oldmark_in_body.png"); Image.fromarray((spark * 255).astype(np.uint8)).save(f"{T}/m2_sparks_kept.png")
    bb = np.zeros_like(body); bb[520:640, 930:1060] = True; ys, xs = np.nonzero(body & bb)
    ball = (int(round(xs.mean())), int(ys.max())); rec["ball_ground_px"] = ball
    x0 = CEN[0] - GL / 2 * PPL; bL = (ball[0] - x0) / PPL; s0 = min(max(bL - HD / 2, 0.0), GL - HD); t = round(TS * s0 / (GL - HD), 3)
    rec.update(gash_west_end_px=round(x0, 1), ball_along_gash_L=round(bL, 3), head_L=[round(s0, 3), round(s0 + HD, 3)], time_s=t)
    bp = f"{T}/m2_base.png"
    gash, gg, gc = lane(bp, "m2_gash", 0.0, GL)
    illegal = nosrc(a.shape[:2]); rec["gash_px_on_scenery_clipped"] = int((gash & illegal).sum()); gash &= ~illegal
    hm, hg, hc = lane(bp, "m2_head", s0, s0 + HD); hm &= gash
    layers = [("gash footprint 2.0 x 0.70 L (warning, not live)", gash & ~hm, "outline", gg, gc),
              ("active head 0.65 L deep at the ball (live)", hm, "live", hg, hc)]
    img = base.copy(); union = np.zeros(body.shape, bool); L = []
    for name, m, st, g, c in layers:
        img, sc = paint(img, m, st); union |= m
        L.append(dict(name=name, state=st, px=int(m.sum()), ground=g, command=c, contrast=sc))
    out = img.copy(); out[keep] = base[keep]
    Image.fromarray(out).save(f"{W}/r6/gen/{OUT}.png"); Image.fromarray((union * 255).astype(np.uint8)).save(f"{T}/m2_union_mask.png")
    rec.update(layers=L, body_px=int(body.sum()), body_restored_px=int((body & union).sum()), sparks_restored_over_marks_px=int((spark & union).sum()),
               out=f"r6/gen/{OUT}.png", live_px_behind_head=int((union & ~gash).sum()))
    S = []; ev = Image.fromarray(out).convert("RGB"); d = ImageDraw.Draw(ev)
    for lab_, tt in (("onset", 0.0), ("mid-drag", 0.36), ("cutoff", 0.72), ("m2", t)):
        s_ = (GL - HD) * tt / TS; m, g, _ = lane(bp, f"sample_{lab_}", s_, s_ + HD); mc = m & gash
        S.append(dict(sample=lab_, t_s=tt, head_L=[round(s_, 3), round(s_ + HD, 3)], depth_L=round(float(g["span_L"][0]), 3), px=int(mc.sum()),
                      outside_gash_px=int((m & ~gash).sum()), live_trail_px=0))
        edge = mc ^ ndi.binary_erosion(mc, iterations=3); ey, ex = np.nonzero(edge)
        col = {"onset": (80, 200, 255), "mid-drag": (255, 230, 60), "cutoff": (120, 255, 120), "m2": (255, 255, 255)}[lab_]
        for y_, x_ in zip(ey, ex): ev.putpixel((int(x_), int(y_)), col)
        d.text((int(x0 + (s_ + 0.1) * PPL), 700 + 18 * ["onset", "mid-drag", "cutoff", "m2"].index(lab_)), f"{lab_} {tt:.3f}s", fill=col)
    d.text((20, 900), "TEST EVIDENCE ONLY (not a take): sample head outlines on AT152-1_m2_t1", fill=(255, 255, 255))
    ev.resize((1254, 706)).save(f"{W}/r6/tests/boxes/AT152-1_m2_samples.webp", quality=82)
    rec["samples"] = S
    json.dump(rec, open(f"{W}/r6/tests/boxes/{OUT}_record.json", "w"), indent=1, default=float)
    print(json.dumps({k: v for k, v in rec.items() if k != "layers"}, default=float))
    for l in L: print("  ", l["name"], l["state"], l["px"], [round(v, 3) for v in l["ground"]["span_L"]], l["contrast"])

if __name__ == "__main__":
    run()
