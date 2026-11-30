"""knight_builder_b, Round 6: arena plates by code (no generator call).

One plate = a row of state panels. Each panel is 1680 x 2640 px at 96.4 px per L (upright-phone scale):
  - the playable floor is the land's floor (research/round6/tools/mark_paint.py floor_source + prepare_floor) inside
    a circle of radius 8.00 L (771 px) on the fixed arena centre; outside it is plain dark plate (no floor);
  - the upright-phone box 1179 x 2556 px is drawn dashed, at the same scale, centred on the arena centre;
  - the marks are painted with lay6's paint (r6/tools/lay6.py rev 3: dark outer edge 6 px, pale inner edge 3 px,
    both inside the footprint; the hurt area never grows) at the card's numbers, one footprint mask per layer;
  - layer states: 'warn' = the tell (translucent core, the mark's own cue on the tick layer),
    'live' = the hurting part (opaque core), 'outline' = a fixed footprint with no fill (edges only, harmless now),
    'dotted' = the one carry-over shape (pale dots in the core, the card's dotted accent);
  - labels, the 1 L scale bar, titles and notes are plain text, never the danger colour.
Every layer is measured back from its own mask (width, length, radii, angles, area) and written in the record json.
usage: python3 r6/code/kbb_arena.py TILE [TILE ...]   (plate specs in r6/code/kbb_arena_specs.py)"""
import importlib.util, json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W6 = Path("/home/user/workspace")
spec = importlib.util.spec_from_file_location("lay6", W6 / "r6/tools/lay6.py"); lay6 = importlib.util.module_from_spec(spec); spec.loader.exec_module(lay6)
sys.path.insert(0, str(W6 / "game/research/round6/tools"))
from mark_paint import floor_source, prepare_floor  # noqa: E402

PPL = 96.4
PW, PH = 1680, 2640           # panel
CX, CY = PW // 2, PH // 2     # arena centre in a panel
RIM = 8.0
PHONE = (1179, 2556)
FONT = "DejaVuSans.ttf"
DEG = math.pi / 180
F = lambda n: ImageFont.truetype(FONT, n)


def xy(p):
    return CX + p[0] * PPL, CY + p[1] * PPL


def v(r, a, c=(0, 0)):
    return c[0] + r * math.cos(a * DEG), c[1] + r * math.sin(a * DEG)


class M:
    """Mask drawer in world L about the arena centre (y down, angles clockwise from east as on screen)."""
    def __init__(self):
        self.im = Image.new("L", (PW, PH)); self.d = ImageDraw.Draw(self.im)
    def poly(self, pts): self.d.polygon([xy(p) for p in pts], fill=255); return self
    def lane(self, a, b, w):
        ang = math.atan2(b[1] - a[1], b[0] - a[0]) / DEG; n, m = v(w / 2, ang + 90), v(w / 2, ang - 90)
        return self.poly([(a[0] + n[0], a[1] + n[1]), (b[0] + n[0], b[1] + n[1]), (b[0] + m[0], b[1] + m[1]), (a[0] + m[0], a[1] + m[1])])
    def disk(self, c, r):
        x, y = xy(c); self.d.ellipse((x - r * PPL, y - r * PPL, x + r * PPL, y + r * PPL), fill=255); return self
    def wedge(self, r1, r2, a0, a1, c=(0, 0)):
        t = np.linspace(a0, a1, max(12, int(abs(a1 - a0) * 3)))
        pts = [v(r2, x, c) for x in t] + ([v(r1, x, c) for x in t[::-1]] if r1 > 0 else [c])
        return self.poly(pts)
    def square(self, c, a):
        return self.poly([(c[0] - a / 2, c[1] - a / 2), (c[0] + a / 2, c[1] - a / 2), (c[0] + a / 2, c[1] + a / 2), (c[0] - a / 2, c[1] + a / 2)])
    def arr(self): return np.asarray(self.im) > 127


def _disk_im(c, r):
    im = Image.new("L", (PW, PH)); x, y = xy(c); ImageDraw.Draw(im).ellipse((x - r * PPL, y - r * PPL, x + r * PPL, y + r * PPL), fill=255); return im


def rim_mask():
    return M().disk((0, 0), RIM).arr()


def floor_panel(land):
    src = floor_source(W6 / "game", land)
    fl = prepare_floor(src[0], (PW, PW)); out = np.full((PH, PW, 3), (26, 28, 31), np.uint8)
    y0 = CY - PW // 2; out[y0:y0 + PW] = np.where(rim_mask()[y0:y0 + PW, :, None], fl, out[y0:y0 + PW]); return out, src[1][0] if len(src) > 1 else ""


def ticks_layer(cue, geom):
    """The mark's own cue drawn on the tick layer (pale, inside the core): returns a uint8 array."""
    if isinstance(cue, list):
        return np.maximum.reduce([ticks_layer(c, geom) for c in cue])
    im = Image.new("L", (PW, PH)); d = ImageDraw.Draw(im)
    if cue is None: return np.asarray(im)
    kind = cue[0]
    if kind == "chevrons":            # FX11-2 Charge lane: two chevrons at the cue place (a, b, w, f)
        a, b, w, f = cue[1:]; ang = math.atan2(b[1] - a[1], b[0] - a[0]) / DEG; s = min(0.24, w / 2 - 0.12)
        for back in (0, 0.24):
            x = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); x = v(-back, ang, x)
            p1, p2, p3 = v(-s * .65, ang, v(-s, ang + 90, x)), v(s * .55, ang, x), v(-s * .65, ang, v(s, ang + 90, x))
            d.line([xy(p1), xy(p2), xy(p3)], fill=255, width=3, joint="curve")
    elif kind == "sweep":             # FX11-5 Stampede lane: a pale bar across the lane at the cue place (a, b, w, f)
        a, b, w, f = cue[1:]; ang = math.atan2(b[1] - a[1], b[0] - a[0]) / DEG
        x = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
        d.line([xy(v(w / 2 - .10, ang + 90, x)), xy(v(w / 2 - .10, ang - 90, x))], fill=255, width=3)
    elif kind == "ringticks":         # FX11-8 inward ring: short radial ticks on the circle r (c, r, a0, a1)
        c, r, a0, a1 = cue[1:]
        for a in np.arange(a0 + 12, a1, 24):
            d.line([xy(v(r - .16, a, c)), xy(v(r + .16, a, c))], fill=255, width=3)
    elif kind == "ring":              # FX11-7 Landing ring: pale circle at radius r about c (c, r)
        c, r = cue[1:]; x, y = xy(c); d.ellipse((x - r * PPL, y - r * PPL, x + r * PPL, y + r * PPL), outline=255, width=3)
    elif kind == "arc":               # FX12-1 cone: pale arc at radius r across the fan (c, r, a0, a1)
        c, r, a0, a1 = cue[1:]; x, y = xy(c); d.arc((x - r * PPL, y - r * PPL, x + r * PPL, y + r * PPL), a0 + 1, a1 - 1, fill=255, width=3)
    elif kind == "bolt":              # FX11-1 Bolt line: a pale cross-tick at the head (a, b, w, f)
        a, b, w, f = cue[1:]; ang = math.atan2(b[1] - a[1], b[0] - a[0]) / DEG
        x = (a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f)
        d.line([xy(v(w / 2 - .10, ang + 90, x)), xy(v(w / 2 - .10, ang - 90, x))], fill=255, width=3)
    elif kind == "notches":           # n notches: short pale bars just inside the footprint at point p along angle a
        n, p, a = cue[1:]
        for k in range(n):
            q = v(.16 * (k - (n - 1) / 2), a + 90, p)
            d.line([xy(v(-.14, a, q)), xy(v(.14, a, q))], fill=255, width=4)
    elif kind == "dirticks":          # n small chevrons pointing along a, centred on p
        n, p, a = cue[1:]
        for k in range(n):
            q = v(.22 * (k - (n - 1) / 2), a, p); s = .14
            d.line([xy(v(-s * .65, a, v(-s, a + 90, q))), xy(v(s * .55, a, q)), xy(v(-s * .65, a, v(s, a + 90, q)))], fill=255, width=3, joint="curve")
    return np.asarray(im)


def dots(mask):
    gy, gx = np.indices(mask.shape); dt = lay6.edt2d(mask)
    return (2 * (mask & (dt > 12) & (dt <= 34) & (((gx // 14) + (gy // 14)) % 2 == 0) & ((gx % 14) < 6) & ((gy % 14) < 6))).astype(np.uint8)


def measure(mask, geom):
    """Measure a footprint back from its own mask, in L."""
    ys, xs = np.nonzero(mask); out = {"px": int(mask.sum()), "area_L2": round(mask.sum() / PPL ** 2, 3)}
    if not len(xs): return out
    X, Y = (xs - CX) / PPL, (ys - CY) / PPL
    k = geom.get("kind")
    if k == "lane":
        a, b = np.array(geom["a"]), np.array(geom["b"]); u = (b - a) / np.linalg.norm(b - a); n = np.array([-u[1], u[0]])
        P = np.stack([X, Y], 1) - a; s, t = P @ u, P @ n
        out.update(length_L=round(float(s.max() - s.min() + 1 / PPL), 3), width_L=round(float(t.max() - t.min() + 1 / PPL), 3),
                   start_L=[round(float(v_), 3) for v_ in a + u * s.min()], end_L=[round(float(v_), 3) for v_ in a + u * s.max()],
                   heading_deg=round(float(math.atan2(u[1], u[0]) / DEG), 2))
    elif k in ("wedge", "disk"):
        c = np.array(geom.get("c", (0, 0))); R = np.hypot(X - c[0], Y - c[1]); A = (np.degrees(np.arctan2(Y - c[1], X - c[0])))
        out.update(r_min_L=round(float(R.min()), 3), r_max_L=round(float(R.max()), 3))
        if k == "disk": out["radius_from_area_L"] = round(float(math.sqrt(mask.sum() / math.pi) / PPL), 3)
        if k == "wedge" and abs(geom["a1"] - geom["a0"]) < 360:
            mid = (geom["a0"] + geom["a1"]) / 2; dA = (A - mid + 180) % 360 - 180; sel = R > (R.max() * 0.5)
            out.update(angle_from_deg=round(float(mid + dA[sel].min()), 2), angle_to_deg=round(float(mid + dA[sel].max()), 2),
                       fan_deg=round(float(dA[sel].max() - dA[sel].min()), 2), axis_deg=round(float(((mid + 180) % 360) - 180), 2))
    elif k == "square":
        out.update(side_x_L=round(float(X.max() - X.min() + 1 / PPL), 3), side_y_L=round(float(Y.max() - Y.min() + 1 / PPL), 3),
                   centre_L=[round(float(X.mean()), 3), round(float(Y.mean()), 3)])
    R0 = np.hypot(X, Y); out["max_from_arena_centre_L"] = round(float(R0.max()), 3)
    return out


EXACT = False                 # rev 2 (plate t2s): pixel-centre masks with half-open edges, so touching shapes share no pixel
_G = {}
def _grid():
    if not _G:
        yy, xx = np.mgrid[0:PH, 0:PW]; _G["x"] = (xx - CX) / PPL; _G["y"] = (yy - CY) / PPL
    return _G["x"], _G["y"]
def exact_mask(g):
    X, Y = _grid(); k = g["kind"]
    if k == "wedge":
        cx, cy = g.get("c", (0, 0)); R = np.hypot(X - cx, Y - cy); m = (R > g["r1"]) & (R <= g["r2"])
        span = g["a1"] - g["a0"]
        if abs(span) < 360: A = np.degrees(np.arctan2(Y - cy, X - cx)); m &= ((A - g["a0"]) % 360) < span
        return m
    if k == "disk": return np.hypot(X - g["c"][0], Y - g["c"][1]) <= g["r"]
    if k == "lane":
        a, b = np.array(g["a"], float), np.array(g["b"], float); L = np.linalg.norm(b - a); u = (b - a) / L
        t = (X - a[0]) * u[0] + (Y - a[1]) * u[1]; sd = (X - a[0]) * -u[1] + (Y - a[1]) * u[0]
        return (t >= 0) & (t < L) & (np.abs(sd) <= g["w"] / 2)
    if k == "square":
        c, h = g["c"], g["a"] / 2; return (X >= c[0] - h) & (X < c[0] + h) & (Y >= c[1] - h) & (Y < c[1] + h)
    return None
def make_mask(g):
    if EXACT:
        e = exact_mask(g)
        if e is not None: return e
    k = g["kind"]; m = M()
    if k == "lane": m.lane(g["a"], g["b"], g["w"])
    elif k == "wedge":
        if abs(g["a1"] - g["a0"]) >= 360:
            a = M().disk(g.get("c", (0, 0)), g["r2"]).arr(); b = M().disk(g.get("c", (0, 0)), g["r1"]).arr() if g["r1"] > 0 else np.zeros_like(a)
            return a & ~b
        m.wedge(g["r1"], g["r2"], g["a0"], g["a1"], g.get("c", (0, 0)))
    elif k == "disk": m.disk(g["c"], g["r"])
    elif k == "square": m.square(g["c"], g["a"])
    elif k == "poly": m.poly(g["pts"])
    return m.arr()


def layer_mask(L, rim):
    mask = make_mask(L["geom"]) & rim
    if L.get("clip") is not None: mask &= L["clip"]
    return mask
def paint_layer(img, base, L, rim, minus=None):
    shape = layer_mask(L, rim); mask = shape & ~minus if minus is not None else shape
    st = L.get("state", "warn"); tick = ticks_layer(L.get("cue"), L["geom"]); mark = dots(mask) if st == "dotted" else None
    if st == "livedotted": mark = dots(mask)
    if st == "outline":
        out, outer, pale, overflow, _ = lay6.paint(img, mask, tick, "default", 0.0, 6, 3, keep_rgb=img)
    else:
        out, outer, pale, overflow, _ = lay6.paint(img, mask, tick if st not in ("live", "livedotted") else None, "default",
                                                   L.get("progress", 0.5), 6, 3, markings=mark, opaque_core=(st in ("live", "livedotted")))
    sc = lay6.contrast(out, img, outer, pale, np.s_[:, :], overflow, max_dist=lay6.paired_reach(6, 3))
    rec = dict(name=L.get("name", ""), state=st, geom={k: v_ for k, v_ in L["geom"].items()}, measured=measure(shape, L["geom"]),
               overflow=int(overflow), outside_rim_px=int((make_mask(L["geom"]) & ~rim).sum()), clipped_by_rim=bool((make_mask(L["geom"]) & ~rim).any()),
               p10_color=round(float(sc["p10_color"]), 3), p10_grey=round(float(sc["p10_grey"]), 3), paired=round(float(sc["paired"]), 4))
    if minus is not None: rec.update(owned_px=int(mask.sum()), given_to_live_px=int((shape & minus).sum()))
    return out, mask, rec


def dashed_rect(d, box, col, w=3, on=22, off=14):
    x0, y0, x1, y1 = box
    for a, b, horiz in (((x0, y0), (x1, y0), 1), ((x0, y1), (x1, y1), 1), ((x0, y0), (x0, y1), 0), ((x1, y0), (x1, y1), 0)):
        L = (b[0] - a[0]) if horiz else (b[1] - a[1]); t = 0
        while t < L:
            e = min(L, t + on)
            d.line([(a[0] + t, a[1]), (a[0] + e, a[1])] if horiz else [(a[0], a[1] + t), (a[0], a[1] + e)], fill=col, width=w); t += on + off


def render(tile, j, land, panels, title, foot, extra_draw=None, take=1, checks=None):
    rim = rim_mask(); base, floor_file = floor_panel(land); recs = []; ims = []; owned = []
    for pi, P in enumerate(panels):
        img = base.copy(); lrec = []; union = np.zeros(rim.shape, bool); masks = {}
        live = np.zeros(rim.shape, bool)
        if EXACT:
            for L in P["layers"]:
                if L.get("state") in ("live", "livedotted"): live |= layer_mask(L, rim)
        for L in P["layers"]:
            isl = L.get("state") in ("live", "livedotted")
            img, mask, r = paint_layer(img, img, L, rim, minus=(live if (EXACT and not isl) else None)); lrec.append(r); union |= mask
            masks[L.get("name", "")] = (L.get("state"), mask)
        if EXACT:
            nl = np.zeros(rim.shape, bool); lv = [m for st, m in masks.values() if st in ("live", "livedotted")]
            for st, m in masks.values():
                if st not in ("live", "livedotted"): nl |= m
            pair = sum(int((a & b).sum()) for i, a in enumerate(lv) for b in lv[i + 1:])
            lrec_own = dict(live_vs_other_marks_shared_px=int((live & nl).sum()), live_vs_live_shared_px=pair)
        owned.append(masks)
        im = Image.fromarray(img); d = ImageDraw.Draw(im)
        if extra_draw: extra_draw(im, d, P)
        rp = RIM * PPL; d.ellipse((CX - rp, CY - rp, CX + rp, CY + rp), outline="#f7f0d5", width=2)
        d.ellipse((CX - 5, CY - 5, CX + 5, CY + 5), fill="#f7f0d5")
        bx = ((PW - PHONE[0]) // 2, (PH - PHONE[1]) // 2, (PW + PHONE[0]) // 2 - 1, (PH + PHONE[1]) // 2 - 1)
        dashed_rect(d, bx, "#b9cbdc")
        d.text((bx[0] + 14, bx[3] - 40), "upright phone 1179 x 2556 px, same scale", font=F(24), fill="#b9cbdc")
        for text, pt, *alt in P.get("labels", []):
            x, y = xy(pt); bb = d.textbbox((x, y), text, font=F(30), anchor="mm")
            d.rounded_rectangle((bb[0] - 7, bb[1] - 5, bb[2] + 7, bb[3] + 5), radius=5, fill="#25272d", outline="#c1bdc6", width=1)
            d.text((x, y), text, font=F(30), anchor="mm", fill="#fff1b9" if alt and alt[0] else "#ffffff")
        for (a, b) in P.get("route", []):     # safe route: dashed pale blue, not a mark
            pts = [xy(p) for p in np.linspace(a, b, 40)]
            for k in range(0, len(pts) - 1, 2): d.line([pts[k], pts[k + 1]], fill="#9fd3ff", width=5)
        x0, y0 = bx[0] + 14, CY + rp + 60
        d.line([(x0, y0), (x0 + PPL, y0)], fill="white", width=3)
        for x in (x0, x0 + PPL): d.line([(x, y0 - 7), (x, y0 + 7)], fill="white", width=3)
        d.text((x0 + PPL + 10, y0 - 15), "1 L = 96.4 px", font=F(24), fill="white")
        ty = bx[1] + 40
        d.text((bx[0] + 14, ty), f"State {pi + 1}: {P['name']}", font=F(40), fill="#f4f0df")
        d.text((bx[0] + 14, ty + 56), P.get("time", ""), font=F(30), fill="#e0e3e9")
        for k, line in enumerate(P.get("notes", [])):
            d.text((bx[0] + 14, ty + 104 + k * 38), line, font=F(26), fill="#c5c9d2")
        ims.append(im)
        recs.append(dict(panel=pi + 1, name=P["name"], time=P.get("time", ""), layers=lrec, union_px=int(union.sum()),
                         live_px=int(sum(r["measured"]["px"] for r in lrec if r["state"] in ("live", "livedotted"))),
                         paint_outside_rim_px=int(sum(r["overflow"] for r in lrec)), **(lrec_own if EXACT else {})))
    head = 150; footh = 60 + 38 * len(foot)
    out = Image.new("RGB", (PW * len(ims), PH + head + footh), "#1a1c1f"); d = ImageDraw.Draw(out)
    for k, im in enumerate(ims): out.paste(im, (k * PW, head))
    d.text((32, 22), title, font=F(44), fill="#f4f0df")
    d.text((32, 84), f"top-down arena plate by code, 16.00 L floor (rim 8.00 L) at 96.4 px per L on the {land} floor; panels read left to right; not a hit mask by itself", font=F(28), fill="#c5c9d2")
    for k, line in enumerate(foot): d.text((32, PH + head + 24 + 38 * k), line, font=F(28), fill="#e0e3e9")
    pic = f"{tile}_plate{j}"; gen = W6 / f"r6/gen/{pic}_t{take}.png"; out.save(gen)
    rimw = int(rim[CY].sum())
    rec = dict(pic=pic, tile=tile, land=land, floor_file=floor_file, ppl=PPL, ppl_how="the entry: 96.4 px per L (upright-phone scale)",
               panel_px=[PW, PH], arena_centre_px=[CX, CY], rim_diameter_px=rimw, rim_diameter_L=round(rimw / PPL, 3),
               phone_box_px=list(PHONE), squeezed=False, panels=recs, out=str(gen.relative_to(W6)), size=list(out.size),
               tool="r6/code/kbb_arena.py (paint = r6/tools/lay6.py rev 3 paint, dark 6 px / pale 3 px)", take=take,
               masks=("rev 2 exact: pixel-centre masks, half-open edges (lane [0, L), sector [a0, a1), refuge r > r1), live owns any shared pixel" if EXACT else "rev 1: PIL polygon fill"))
    if checks: rec["checks"] = checks(owned, rim)
    json.dump(rec, open(W6 / f"r6/tests/boxes/{pic}{'' if take == 1 else f'_t{take}'}_record.json", "w"), indent=1)
    return rec
