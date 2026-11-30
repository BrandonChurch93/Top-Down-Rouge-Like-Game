"""knight_builder_b, Round 6: the Charge lane laid by code on the better take 2 of an added moment (root ruling: lane laid on
better take 2, at the card's numbers, with the FX11 paint the entry's Drawn after line names; the tile keeps its border fault).
Tool: r6/tools/ground6.py (lay6 rev 3), --shape lane --motion chevrons --palette default (FX11-2 paint; not --mark FX11-2, which
forces the Round 6 mark's own 3.2 x 0.75 L, not the card's 1.6 L x up to 8 L).
Body pixels are put back over the lane (the body is never painted).
usage: python3 r6/code/kbb_lay_r6lane.py KEY [take]"""
import json, math, subprocess, sys
import numpy as np
from PIL import Image
W = "/home/user/workspace"; TMP = W + "/r6/tmp/lane"; G6 = W + "/r6/tools/ground6.py"
SPEC = {
 "AT172-1_m2a": dict(
    src="r6/clean/AT172-1_m2a_t2.webp", body=TMP + "/AT172-1_m2a_body.png",
    ppl=114 * 1672 / 1100, squash=0.63,
    ppl_how="entry AT172-1 #1 Cause: 114 px per L and 0.63 floor foreshortening, measured on the 1100 px clean AT82-1; scaled x1672/1100 to the 1671 px take",
    heading=167.82, length=7.386, width=1.6, progress=1.0,
    # working pick: m2's own lane 2 bearing (painted centreline y = 725 - 0.136 (x - 1000), (1480,660) to (230,830)) and length,
    # moved across the lane so its centreline passes through the Titan's ground centre in this take (midpoint of the leading
    # capitals' contact (560,715) and the rear feet (1040,555) = (800,635)); centre (855,628).
    center=(855, 628), titan_ground=(800, 635), m2_line=((1480, 660), (230, 830)),
    border="14.92", shadow=True),
 "AT173-1_m2a": dict(
    src="r6/clean/AT173-1_m2a_t2.webp", body=TMP + "/AT173-1_m2a_body.png",
    ppl=114.11, squash=0.496,
    ppl_how="the floor's Dawn Compass (LA8 card: radius 3.5 L) fitted through its six inner-circle stars on Round 5 AT83-1 m1 clean (r6/code/kbb_compass173.py): horizontal radius 399.4 px / 3.5 = 114.11 px per L, squash 198.1/399.4 = 0.496, centre (834.8, 477.7); take 2 gives 114.52 and 0.492",
    # card S4: the second Stampede lane, 1.8 L wide, ring wall to ring wall (the boss ring 12 L across) along the W-to-E diameter
    # through the ring centre (the Compass centre); filled (progress 1.0, the dive is live) with eastward chevrons (FX11-4 / FX11-5 paint)
    heading=0.0, length=12.0, width=1.8, progress=1.0, center=(835, 478), titan_ground=None, m2_line=None,
    border="16.80", shadow=False),   # the Seraph flies: its shadow lies below the lane, and its navy blindfold must not read as shadow
}
def ground(p, ppl, sq): return (p[0] / ppl, p[1] / (ppl * sq))
def run(key, take):
    s = SPEC[key]; ppl, sq = s["ppl"], s["squash"]
    base = f"{TMP}/{key}_t{take}_base.png"; clean = np.asarray(Image.open(f"{W}/{s['src']}").convert("RGB")); Image.fromarray(clean).save(base)
    body = np.asarray(Image.open(s["body"]).convert("L")) > 127
    out = f"{TMP}/{key}_t{take}_lay.png"; mo = f"{TMP}/{key}_t{take}_lanemask.png"
    cmd = ["python3", G6, "lay", base, "--out", out, "--mask-out", mo, "--json", "--shape", "lane", "--scale", f"{ppl:.2f}",
           "--squash", str(sq), "--heading", str(s["heading"]), "--center", "%d,%d" % s["center"], "--length", str(s["length"]),
           "--width", str(s["width"]), "--progress", str(s["progress"]), "--palette", "default", "--motion", "chevrons"]
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-800:]); raise SystemExit(1)
    js = json.loads(r.stdout); lane = np.asarray(Image.open(mo).convert("L")) > 127
    lay = np.asarray(Image.open(out).convert("RGB")).astype(float); o = lay.copy()
    # the Titan's cast shadow on the floor sits inside the grabCut body box: it is floor, not body, so the lane shows through it,
    # darkened by the shadow's own ratio to the lit floor (bluish, dark pixels: B > R + 8 and max channel < 150, closed by 5 px)
    cf = clean.astype(float); shadow = body & lane & (cf[..., 2] > cf[..., 0] + 8) & (cf.max(2) < 150)
    import cv2
    shadow = (cv2.morphologyEx(shadow.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)) > 0) & body & lane & (cf.max(2) < 170)
    if not s["shadow"]: shadow[:] = False
    lum = cf.mean(2); lit = np.median(lum[lane & ~body]); k = np.clip(lum / lit, 0.25, 1.0)[..., None]
    keep = body & ~shadow; o[keep] = cf[keep]; o[shadow] = (lay * k)[shadow]
    o = o.round().clip(0, 255).astype(np.uint8)
    final = f"{W}/r6/gen/{key}_t{take}.png"; Image.fromarray(o).save(final)
    # offsets on the ground (L): Titan ground centre from the laid centreline; laid centreline from m2's painted lane-2 centreline
    h = math.radians(s["heading"]); u = (math.cos(h), math.sin(h)); n = (-u[1], u[0])
    c = ground(s["center"], ppl, sq)
    def cross(p, q, v): return (p[0] - q[0]) * v[0] + (p[1] - q[1]) * v[1]
    extra = {}
    if s["m2_line"]:
        a, b = [ground(p, ppl, sq) for p in s["m2_line"]]; t = ground(s["titan_ground"], ppl, sq)
        m2u = (b[0] - a[0], b[1] - a[1]); m2len = math.hypot(*m2u); m2u = (m2u[0] / m2len, m2u[1] / m2len); m2n = (-m2u[1], m2u[0])
        m2head = math.degrees(math.atan2(m2u[1], m2u[0])) % 360
        extra = dict(m2_lane2=dict(points_px=s["m2_line"], ground_heading_deg=round(m2head, 2), length_L=round(m2len, 3)),
                     titan_ground_px=s["titan_ground"], titan_from_lane_centreline_L=round(abs(cross(t, c, n)), 3),
                     lane_centreline_from_m2_painted_centreline_L=round(abs(cross(c, a, m2n)), 3))
    rec = dict(key=key, take=take, source=s["src"], tool="ground6.py (lay6 rev 3)", command=" ".join(cmd[1:]).replace(W + "/", ""),
               ppl=round(ppl, 2), ppl_how=s["ppl_how"], squash=sq, json=js,
               **extra,
               lane_px=int(lane.sum()), body_restored_px=int((keep & lane).sum()), cast_shadow_px=int(shadow.sum()), lit_floor_lum=round(float(lit), 1), out=final.replace(W + "/", ""),
               border_note=f"lane laid on better take 2 (border {s['border']} of 255 against 9)")
    json.dump(rec, open(f"{W}/r6/tests/boxes/{key}_t{take}_record.json", "w"), indent=1, default=float)
    print(json.dumps({k: v for k, v in rec.items() if k != "json"}, default=float))
    print("span_L", js["ground"]["span_L"], "contrast", js["contrast"]["passed"], "flags", js["flags"])
if __name__ == "__main__":
    run(sys.argv[1], int(sys.argv[2]) if len(sys.argv) > 2 else 3)
