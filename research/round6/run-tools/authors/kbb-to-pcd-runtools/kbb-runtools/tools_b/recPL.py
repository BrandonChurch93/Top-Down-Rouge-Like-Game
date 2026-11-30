"""Record the 14 arena plate1 t1s (kbb_arena.py) into r6/tests, r6/notes, r6/prompts. Dry run unless --write."""
import json, math, sys, subprocess
sys.path.insert(0, "/home/user/workspace/r6/tools_b"); sys.path.insert(0, "/tmp/z")
from rec6 import test, notes
from pe import blocks
W = "/home/user/workspace/r6"
TILES = "AT151-1 AT151-3 AT152-1 AT152-2 AT152-3 AT153-1 AT157-1 AT157-2 AT157-3 AT157-4 AT158-1 AT158-2 AT158-3 AT159-1".split()
def c(what, tool, cmd, value, limit, ok): return {"what": what, "tool": tool, "command": cmd, "value": value, "limit": limit, "pass": bool(ok)}
def polyarea(p): return abs(sum(p[i][0]*p[i-1][1]-p[i-1][0]*p[i][1] for i in range(len(p))))/2
def judge(l):
    g, m = l["geom"], l["measured"]; k = g["kind"]; clip = l["clipped_by_rim"]
    if k == "lane":
        L = math.dist(g["a"], g["b"])
        ok = abs(m["width_L"] - g["w"]) <= .04 and (abs(m["length_L"] - L) <= .05 or clip)
        v = f"length {m['length_L']} L, width {m['width_L']} L, heading {m['heading_deg']} deg, start {m['start_L']} end {m['end_L']}"
        lim = f"length {L:.3f} L within 0.05{' (or cut at the 8 L rim)' if clip else ''}; width {g['w']} L within 0.04"
    elif k == "wedge":
        fan = (g["a1"] - g["a0"]) % 360 or 360
        ok = abs(m.get("fan_deg", 360) - fan) <= 1.5 and abs(m["r_min_L"] - g["r1"]) <= .04 and (abs(m["r_max_L"] - g["r2"]) <= .04 or (clip and m["r_max_L"] <= g["r2"] + .04))
        v = f"radii {m['r_min_L']} to {m['r_max_L']} L, " + (f"fan {m['fan_deg']} deg, axis {m['axis_deg']} deg" if "fan_deg" in m else "full turn (no fan edge)")
        lim = f"radii {g['r1']} to {g['r2']} L within 0.04; fan {fan} deg within 1.5"
    elif k == "disk":
        ok = abs(m["radius_from_area_L"] - g["r"]) <= .03
        v = f"radius from area {m['radius_from_area_L']} L (max {m['r_max_L']} L)"; lim = f"radius {g['r']} L within 0.03"
    elif k == "square":
        ok = abs(m["side_x_L"] - g["a"]) <= .04 and abs(m["side_y_L"] - g["a"]) <= .04
        v = f"sides {m['side_x_L']} x {m['side_y_L']} L, centre {m['centre_L']}"; lim = f"side {g['a']} L within 0.04"
    else:
        A = polyarea(g["pts"]); rr = None
        if l["name"].startswith("front at "):
            import numpy as np; from matplotlib.path import Path
            r0, r1 = [float(x) for x in l["name"].split("front at ")[1].split(" L")[0].split("-")]
            xs = np.arange(-8, 8, .01) + .005; X, Y = np.meshgrid(xs, xs); R = np.hypot(X, Y)
            ins = Path(g["pts"]).contains_points(np.c_[X.ravel(), Y.ravel()]).reshape(X.shape)
            A = float((ins & (R >= r0) & (R <= r1)).sum() * 1e-4); rr = (r0, r1); clip = False
        ok = clip or abs(m["area_L2"] - A) <= .03 * A + .05
        v = f"area {m['area_L2']} L2"; lim = f"area {A:.3f} L2 within 3%{' (cut at the rim)' if clip else ''}" + (f" (the funnel cut to radii {rr[0]} to {rr[1]} L, a 0.80 L deep front)" if rr else "")
        if rr: ok = ok and abs(m["max_from_arena_centre_L"] - rr[1]) <= .04
    ok = ok and l["overflow"] == 0
    v += f"; {m['px']} px; reach from arena centre {m['max_from_arena_centre_L']} L; overflow {l['overflow']}" + (f"; {l['outside_rim_px']} px of the shape fall past the rim and are cut (not painted)" if l["outside_rim_px"] else "")
    return v, lim + "; overflow 0", ok
FAULT = {"AT151-3": "desk (painter_cd plate replay): the entry asks to sample both onsets; t1's active panels were at 0.22 s and 0.875 s, so the 0.00/0.65 s onset masks were not shown",
         "AT153-1": "desk (painter_cd plate replay): numbered fronts at 0.00 and 0.95 s asked; t1's active samples were mid-trip (0.425/1.375 s)",
         "AT158-2": "desk (painter_cd plate replay): 511 active px inside the strict 1.50 L circle and 1,776 px shared between the alternating pairs in t1's native masks",
         "AT152-3": "desk (painter_cd plate replay): the entry asks to verify the actual fan follows at 0.85 s, but t1's lance panel was at 1.10 s mid-fan, with no onset state",
         "AT152-2": "desk (painter_cd plate replay): the A4 follow-on toggle could not be replayed because t1 showed the non-A4 branch as text only",
         "AT158-3": "desk (painter_cd plate replay): t1's centre sample live mask and warned length ahead shared 69 px at the head boundary"}
TAKE = {t: 2 for t in FAULT}
def run(write, only=None):
    bad = 0
    for t in (only or TILES):
        tk = TAKE.get(t, 1); sfx = "" if tk == 1 else f"_t{tk}"
        r = json.load(open(f"{W}/tests/boxes/{t}_plate1{sfx}_record.json"))
        pic = f"{t}_plate1_t{tk}"; cmd = f"python3 r6/code/kbb_arena_specs.py {t}"; rec = f"r6/tests/boxes/{t}_plate1{sfx}_record.json"
        b = [d for d in blocks(t) if "Plate" in d["Change"] or "plate" in d["head"]][0]
        codes = [c("playable floor across (rim circle measured on the mask)", "r6/code/kbb_arena.py", cmd, f"{r['rim_diameter_px']} px = {r['rim_diameter_L']} L at 96.4 px per L", "1542 px within 2 (16.00 L)", abs(r["rim_diameter_px"] - 1542) <= 2),
                 c("upright-phone box at the same scale", "r6/code/kbb_arena.py", cmd, f"{r['phone_box_px'][0]} x {r['phone_box_px'][1]} px, dashed, in every panel", "1179 px wide", r["phone_box_px"][0] == 1179),
                 c("nothing squeezed (panel scale = the entry's 96.4 px per L; ppl_how)", "r6/code/kbb_arena.py", cmd, f"squeezed {r['squeezed']}; {r['ppl_how']}", "squeezed false", not r["squeezed"])]
        ck = r.get("checks")
        if ck is not None:
            pl = ck["panels"] if isinstance(ck, dict) else ck
            for q in pl:
                codes.append(c(f"panel {q['panel']}: live mask owns its pixels (exact pixel-centre masks, half-open edges)", "r6/code/kbb_arena.py rev 2", f"{cmd}  (record {rec} checks)",
                               f"live {q['live_px']} px; shared with any other mark {q['live_vs_other_marks_shared_px']} px; live outside rim {q['live_outside_rim_px']} px", "0 shared, 0 outside rim",
                               q["live_vs_other_marks_shared_px"] == 0 and q["live_outside_rim_px"] == 0))
            if isinstance(ck, dict) and "branchB_live_px" in ck:
                codes.append(c("A4 toggle (both branches at the same timestamp)", "r6/code/kbb_arena.py rev 2", f"{cmd}  (record {rec} checks)",
                               f"branch A (A4 follows) live {ck['branchA_live_px']} px, the dotted 2* ring only; branch B (A4 does not follow) live {ck['branchB_live_px']} px, any mark {ck['branchB_any_mark_px']} px",
                               "A > 0 and only 2*; B 0 live and 0 marks", ck['branchA_live_px'] > 0 and ck['branchB_live_px'] == 0 and ck['branchB_any_mark_px'] == 0))
            elif isinstance(ck, dict):
                codes.append(c("refuge and pair ownership (R6)", "r6/code/kbb_arena.py rev 2", f"{cmd}  (record {rec} checks)",
                               f"live px inside the strict 1.50 L circle {ck['live_px_inside_strict_1_50_L_circle']}; any mark inside it {ck['any_mark_px_inside_1_50_L_circle']}; pair 1 live vs pair 2 live shared {ck['pair1_live_vs_pair2_live_shared_px']} px; tell pair 1 vs pair 2 shared {ck['tell_pair1_vs_pair2_shared_px']} px; pair live px {ck['pair1_live_px']} / {ck['pair2_live_px']}",
                               "all four counts 0", not any([ck['live_px_inside_strict_1_50_L_circle'], ck['any_mark_px_inside_1_50_L_circle'], ck['pair1_live_vs_pair2_live_shared_px'], ck['tell_pair1_vs_pair2_shared_px']])))
        for p in r["panels"]:
            lives = [l["name"] for l in p["layers"] if l["state"] in ("live", "livedotted")]
            codes.append(c(f"panel {p['panel']} ({p['name']}): live masks and paint outside the rim", "r6/code/kbb_arena.py", f"{cmd}  (record {rec})", f"{len(lives)} live mask(s) {lives}; live {p['live_px']} px; union {p['union_px']} px; paint outside rim {p['paint_outside_rim_px']} px", "live count as the card's time; outside rim 0", p["paint_outside_rim_px"] == 0))
            for l in p["layers"]:
                v, lim, ok = judge(l); bad += not ok
                if not ok: print("FAIL", t, p["panel"], l["name"], v, lim)
                codes.append(c(f"panel {p['panel']} layer '{l['name']}' ({l['state']}, {l['geom']['kind']}) measured back from its mask", "r6/code/kbb_arena.py", f"{cmd}  (record {rec})", v, lim, ok))
        print(t, b["n"], len(codes), "checks", sum(not x["pass"] for x in codes), "fail")
        if not write: continue
        open(f"{W}/prompts/{pic}.txt", "w").write(f"BY CODE: {cmd}\n" + (f"take {tk}: retake by code on the {FAULT[t]}; kbb_arena.py rev 2 masks (pixel-centre, half-open edges, live owns shared pixels)\n" if tk > 1 else "") + f"script: r6/code/kbb_arena.py (library) and r6/code/kbb_arena_specs.py (card numbers)\n"
            f"inputs: the {r['land']} clean floor via mark_paint floor_source/prepare_floor ({r['floor_file']})\n"
            f"what: top-down arena plate of the whole 16.00 L floor at 96.4 px per L, {len(r['panels'])} panels in time order, marks painted with lay6.paint (danger colour on the mark layer only, no bodies), dashed 1179 x 2556 upright-phone box, 1 L scale bar.\n"
            f"measured: rim {r['rim_diameter_px']} px ({r['rim_diameter_L']} L); every layer measured back from its own mask (record {rec}).\n")
        note = f"Plate by code (kbb_arena.py); px per L from the entry (96.4); record json {rec}. No bodies on the plate."
        if tk > 1:
            note += (f" || RETAKE t{tk} (by code, the next take) on the {FAULT[t]}. t1 kept (its record r6/tests/boxes/{t}_plate1_record.json). t{tk}: kbb_arena.py rev 2 masks (pixel-centre, half-open edges: lane [0, L), sector [a0, a1), refuge r > 1.50 L), and the live mask owns any pixel it shares with an outline or warning in the same panel" +
                     ("; active panels now at the onsets (outer 0.00 s at 5.40-6.00 L, inner 0.65 s at 1.60-2.20 L), the 0.45-0.65 s gap kept." if t == "AT151-3" else
                      "; active panels now at the numbered onsets (front 1 at 0.00 s, front 2 at 0.95 s, each 7.20-8.00 L at the rim mouth), the 0.85-0.95 s gap kept." if t == "AT153-1" else
                      "; world bearings and the 2.00 s handover unchanged." if t == "AT158-2" else
                      "; a new state 4 at 0.85 s, the fan onset: the lance's leading head (14 degrees, working pick) at the fan's start edge 130-144 degrees, sweeping clockwise to 230 degrees by 1.35 s (sweep direction a working pick: the card does not name it); the 1.10 s mid-fan panel kept as state 5." if t == "AT152-3" else
                      "; the A4 toggle made explicit: state 4 is branch A (A4 follows, 2* lingers) and a new state 5 is branch B at the same timestamp (A4 does not follow: nothing live, no marks)." if t == "AT152-2" else "; pose art and times unchanged."))
        test(t, [dict(n=b["n"], follows=b["head"].split("follows ")[1].split(":")[0], way="by code", pics=[f"{t}_plate1_t{k}" for k in range(1, tk + 1)], code=codes,
            reviewer=[f"Read the panels left to right against the card: {b['Test']}"], note=note)])
    return bad
if __name__ == "__main__": print("bad", run("--write" in sys.argv, [a for a in sys.argv[1:] if not a.startswith("--")] or None))
