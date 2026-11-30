"""knight_builder_b, Round 6: AT151-2 entry 1 (follows AT61-2 m2), Iron Thurible (card A2, game-plan/ENEMIES-lords.md ### A2), by code.
Card A2: 120-degree cone to 3.0 L (fixed warning footprint, tell 1.50 s); strike 0.40 s: a 0.6 L diameter hit area follows the censer
ball across the fan, clipped to its borders; censer enters at the near edge at 0.00 s, chain at full extension at the end.
Camera (r6/tests/boxes/AT151-2_geometry.json):
  px per L 388.6 = the Monarch's long side in the AT61-2 m2 clean (cape tip x 236 to lance tip x 1091 = 855 px, grabCut mask)
  over LORD_L 2.20 L (research/round6/tools/lord_phase_check.py), as on AT151-1 (382.7 there);
  squash 0.446 = AT151-1's (the AT61-1 m1 cone edges; same LA6 floor and camera): a WORKING PICK.  The old AT61-2 fan is not a
  120 deg / 3.0 L fan in any squash (its axis reach is 682 px but its corners sit 1145 px out in squashed ground), so it cannot give
  the squash; it gives only the locked apex (699,569) (edge-line crossing, kbb_s1512meas.py) and the heading: at squash 0.446 its edges
  lie at -60.0 and +49.8 deg, bisector -5.1 deg (a hair north of east).
  The 3.0 L fan at this scale runs past the right frame edge (x 1672) and the bottom (y 941): shown clipped by the frame.
Ball: ground point under the censer ball = (mask centroid x, mask bottom y) of the body mask inside x 1110-1245, y 440-600.
Sweep (working pick: the card gives no ball path radius): the ball keeps the m2 ground radius from the apex and turns linearly from
the south edge (+60 deg from the axis; the dust drag comes from the lower left) at 0.00 s to the north edge at 0.40 s; the m2 time is
read from the ball's angle.  Onset / half / end discs are drawn only in the test evidence picture (r6/tests/boxes/AT151-2_m2_samples.webp).
Base: the AT61-2 m2 clean with its old painted fan removed (pink mask as AT151-1 rev b) and refilled (kbb_fill.fill_tiles with
scenery no-source boxes).  The dust drag streak painted inside the old fan carries its pink tint and goes with it (named).
Paint: lay6 rev 3 default palette, rim dark 11 + pale 5 px (as AT151-1), contrast at paired_reach(11,5).
usage: python3 r6/code/kbb_strip1512.py"""
import json, subprocess, sys, math
import numpy as np, cv2
from PIL import Image, ImageDraw
from scipy import ndimage as ndi
W = "/home/user/workspace"; T = W + "/r6/tmp/s1512"; G6 = W + "/r6/tools/ground6.py"
sys.path.insert(0, W + "/r6/tools"); sys.path.insert(0, W + "/r6/code")
import lay6, kbb_fill
PPL, SQ, APEX, HEAD, RAD, FAN, DISC = 388.6, 0.446, (699, 569), -5.1, 3.0, 120, 0.6
DK, LT = 11, 5
SRC = W + "/game/references/drafts/round-5/clean/Rouge lite Game - Round 5 AT61-2_m2 - Clean - 1672x941.webp"
OUT = "AT151-2_m2_t1"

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
    gm[120:640, 200:1260] = cv2.GC_PR_FGD; gm[sure_bg] = cv2.GC_BGD
    bg = np.zeros((1, 65)); fg = np.zeros((1, 65)); cv2.grabCut(img, gm, None, bg, fg, 6, cv2.GC_INIT_WITH_MASK)
    b = (gm == 1) | (gm == 3); lab, n = ndi.label(b)
    if n: sz = ndi.sum(b, lab, range(1, n + 1)); b = np.isin(lab, [i + 1 for i, s in enumerate(sz) if s >= 0.05 * sz.max()])
    return ndi.binary_fill_holes(b)

def nosrc(shape):
    # scenery never used as a fill source (read off a 100 px grid of the m2 clean): bottom-right wall x>=1100,y>=590;
    # right wall x>=1560,y>=500; top-left rubble/lava x<=480,y<=210; bottom-left rubble x<=420,y>=760; top-right plate x>=1480,y<=170
    yy, xx = np.mgrid[:shape[0], :shape[1]]
    return (((xx >= 1100) & (yy >= 590)) | ((xx >= 1560) & (yy >= 500)) | ((xx <= 480) & (yy <= 210)) |
            ((xx <= 420) & (yy >= 760)) | ((xx >= 1480) & (yy <= 170)))

def paint(img, mask, state):
    if state == "outline":
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 0.0, DK, LT, keep_rgb=img)
    else:
        out, outer, pale, ovf, _ = lay6.paint(img, mask, None, "default", 1.0, DK, LT, opaque_core=True)
    sc = lay6.contrast(out, img, outer, pale, np.s_[:, :], ovf, max_dist=lay6.paired_reach(DK, LT))
    return out, {k: (round(float(v), 4) if isinstance(v, (float, np.floating)) else (bool(v) if isinstance(v, (bool, np.bool_)) else v)) for k, v in sc.items()}

def to_px(r, ang):   # ground (radius L, angle deg in the y-down frame) -> pixel
    return (APEX[0] + r * PPL * math.cos(math.radians(ang)), APEX[1] + r * PPL * SQ * math.sin(math.radians(ang)))

def run():
    a = np.asarray(Image.open(SRC).convert("RGB"))
    strong, old = pinkmask(a); body = bodymask(a, strong)   # only the strong pink is sure background: the weak pink took the ball
    hole = ndi.binary_dilation(old & ~body, iterations=5) & ~body
    base, unf = kbb_fill.fill_tiles(a, hole, body, stats=True, seam=4, nosrc=nosrc(a.shape[:2]))
    left = old & body
    rec = dict(pic=OUT, source=SRC.replace(W + "/", ""), ppl=PPL, squash=SQ, apex=APEX, heading_deg=HEAD, radius_L=RAD, fan_deg=FAN,
               disc_diameter_L=DISC, rim=[DK, LT], camera="r6/tests/boxes/AT151-2_geometry.json",
               old_mark_px=int(old.sum()), removed_px=int(hole.sum()), unfilled_px=int(unf.sum()), old_mark_inside_body_px=int(left.sum()))
    Image.fromarray(base).save(f"{T}/m2_base.png"); Image.fromarray((body * 255).astype(np.uint8)).save(f"{T}/m2_body.png")
    Image.fromarray((left * 255).astype(np.uint8)).save(f"{T}/m2_oldmark_in_body.png")
    # ball ground point
    bx = np.zeros_like(body); bx[440:600, 1110:1245] = True; ys, xs = np.nonzero(body & bx)
    ball = (int(round(xs.mean())), int(ys.max())); rec["ball_ground_px"] = ball
    gx, gy = (ball[0] - APEX[0]) / PPL, (ball[1] - APEX[1]) / (PPL * SQ)
    rb = math.hypot(gx, gy); ang = math.degrees(math.atan2(gy, gx)); rel = ang - HEAD
    prog = (FAN / 2 - rel) / FAN; t = round(0.40 * prog, 3)
    rec.update(ball_ground_radius_L=round(rb, 3), ball_angle_from_axis_deg=round(rel, 2), sweep_progress=round(prog, 3), time_s=t)
    bp = f"{T}/m2_base.png"
    fan, fg, fc = gmask(bp, "m2_fan", ["--shape", "cone", "--heading", str(HEAD), "--center", "%d,%d" % APEX, "--radius", str(RAD), "--fan", str(FAN)])
    disc, dg, dc = gmask(bp, "m2_disc", ["--shape", "circle", "--center", "%d,%d" % ball, "--radius", str(DISC / 2)])
    disc_raw = int(disc.sum()); disc &= fan
    rec.update(disc_px_raw=disc_raw, disc_px_clipped=int(disc.sum()))
    layers = [("fan footprint 120 deg, 3.0 L (warning, not live)", fan & ~disc, "outline", fg, fc),
              ("censer-ball hit disc 0.6 L (live, clipped to the fan)", disc, "live", dg, dc)]
    img = base.copy(); union = np.zeros(body.shape, bool); L = []
    for name, m, st, g, c in layers:
        img, sc = paint(img, m, st); union |= m
        L.append(dict(name=name, state=st, px=int(m.sum()), ground=g, command=c, contrast=sc))
    out = img.copy(); out[body] = base[body]
    Image.fromarray(out).save(f"{W}/r6/gen/{OUT}.png"); Image.fromarray((union * 255).astype(np.uint8)).save(f"{T}/m2_union_mask.png")
    rec.update(layers=L, body_px=int(body.sum()), body_restored_px=int((body & union).sum()), out=f"r6/gen/{OUT}.png",
               fan_touches_frame=bool(fan[:, -1].any() or fan[-1, :].any()))
    # samples: onset / half / end on the working-pick path (constant ball radius, linear turn south edge -> north edge)
    S = []; ev = Image.fromarray(out).convert("RGB"); d = ImageDraw.Draw(ev)
    for lab_, tt in (("onset", 0.0), ("half", 0.20), ("end", 0.40), ("m2", t)):
        rel_t = FAN / 2 - FAN * tt / 0.40; c = to_px(rb, HEAD + rel_t); ci = (int(round(c[0])), int(round(c[1])))
        m, g, _ = gmask(bp, f"sample_{lab_}", ["--shape", "circle", "--center", "%d,%d" % ci, "--radius", str(DISC / 2)])
        mc = m & fan; ys, xs = np.nonzero(mc)
        S.append(dict(sample=lab_, t_s=tt, centre_px=ci, angle_from_axis_deg=round(rel_t, 2), disc_px=int(m.sum()), inside_fan_px=int(mc.sum()),
                      outside_fan_px_dropped=int((m & ~fan).sum()), live_px_outside_fan=0))
        edge = mc ^ ndi.binary_erosion(mc, iterations=3); ey, ex = np.nonzero(edge)
        col = {"onset": (80, 200, 255), "half": (255, 230, 60), "end": (120, 255, 120), "m2": (255, 255, 255)}[lab_]
        for y_, x_ in zip(ey, ex): ev.putpixel((int(x_), int(y_)), col)
        d.text((ci[0] - 20, ci[1] - 70), f"{lab_} {tt:.3f}s", fill=col)
    d.text((20, 900), "TEST EVIDENCE ONLY (not a take): sample disc outlines on AT151-2_m2_t1; working-pick path", fill=(255, 255, 255))
    ev.resize((1254, 706)).save(f"{W}/r6/tests/boxes/AT151-2_m2_samples.webp", quality=82)
    rec["samples"] = S
    json.dump(rec, open(f"{W}/r6/tests/boxes/{OUT}_record.json", "w"), indent=1, default=float)
    print(json.dumps({k: v for k, v in rec.items() if k != "layers"}, default=float))
    for l in L: print("  ", l["name"], l["state"], l["px"], [round(v, 3) for v in l["ground"]["span_L"]], l["contrast"])

if __name__ == "__main__":
    run()
