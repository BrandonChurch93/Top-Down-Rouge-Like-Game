"""knight_builder_b, item B8 (DIRECTION-0038, LR230, LR164): the arena plates of AT142 to AT150 laid again.

The plates of AT142 to AT150 were laid at 80 px per L with a squash of 0.55 (r6/code/hb_*.py, horse_builder_b).
Here each is laid again with my arena tool (r6/code/kbb_arena.py, the tool behind AT151 to AT159):
  - a true circle of 8.00 L radius (771 px) at 96.4 px per L, flat to the screen, no squash;
  - every mark at true shape at the card's numbers (ENEMIES-lords.md), exact pixel-centre masks (kbb_arena EXACT rev 2);
  - the dashed upright-phone box 1179 x 2556 px at the same scale on every panel;
  - every word on the plate sized so its cap height is at least 9.8 px (by formula; about 8.8 px as cap_height.py reads it) when the whole plate is shown 1600 px on its
    long side (the sheet size, working pick; the 11 pt computer floor of cap_height.py is 7.7 px);
  - a plain caption for under the picture (in the record, not on the picture).
Locks the card leaves free keep horse_builder_b's layouts in world L (x east, y south), except where the card or
the gate-at-the-bottom pick of my AT151 to AT159 plates says otherwise (each change is written in the record).
Code lays marks, never bodies: bodies are named by a plain label only. No generator call.
usage: python3 r6/code/kbb_arena_b8.py [TILE ...]"""
import json, math, sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, "/home/user/workspace/r6/code")
import kbb_arena as K
from kbb_arena import v, PPL, PW, PH, CX, CY, RIM, PHONE, xy

W6 = Path("/home/user/workspace")
K.EXACT = True
FONT = "DejaVuSans.ttf"; FONTB = "DejaVuSans-Bold.ttf"
CAP_SHARE = 0.729            # DejaVu Sans cap height / font size (MEASURED below by measure_cap)
SHEET_LONG = 1600            # working pick: the sheet shows a whole plate 1600 px on its long side
CAP_MIN = 9.8                # px at sheet size by formula; cap_height.py reads about 0.91 of it, so >= 8.8 px, clear of the 7.7 px floor and its 7.1-8.3 tie band
TAKE = 2                     # horse_builder_b's plates are take 1; this lay is take 2 of each plate code

def lane(a, b, w, **k): return dict(geom=dict(kind="lane", a=tuple(a), b=tuple(b), w=w), **k)
def wedge(r1, r2, a0, a1, c=(0, 0), **k): return dict(geom=dict(kind="wedge", r1=r1, r2=r2, a0=a0, a1=a1, c=tuple(c)), **k)
def disk(c, r, **k): return dict(geom=dict(kind="disk", c=tuple(c), r=r), **k)
def poly(pts, **k): return dict(geom=dict(kind="poly", pts=[tuple(p) for p in pts]), **k)
def along(a, b, s):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.linalg.norm(b - a); return tuple(a + u * s)

# ---- extra cue kinds on the tick layer (pale, inside the core only; lay6 paints them) -------------------------
_base_ticks = K.ticks_layer
def ticks(cue, geom):
    if isinstance(cue, list): return np.maximum.reduce([ticks(c, geom) for c in cue])
    if cue is None or cue[0] not in ("circle", "dcircle", "chord"): return _base_ticks(cue, geom)
    im = Image.new("L", (PW, PH)); d = ImageDraw.Draw(im)
    if cue[0] == "circle":       # pale stripe on the circle r about c (a solid wake stripe)
        c, r = cue[1:]; x, y = xy(c); d.ellipse((x - r * PPL, y - r * PPL, x + r * PPL, y + r * PPL), outline=255, width=4)
    elif cue[0] == "dcircle":    # dotted pale stripe on the circle r about c
        c, r = cue[1:]
        for a in np.arange(0, 360, 9):
            d.arc((xy(c)[0] - r * PPL, xy(c)[1] - r * PPL, xy(c)[0] + r * PPL, xy(c)[1] + r * PPL), a, a + 4.5, fill=255, width=4)
    elif cue[0] == "chord":      # Way B fill front: a pale chord across a disk at x offset s (c, r, s)
        c, r, s = cue[1:]; h = math.sqrt(max(r * r - s * s, 0)) - .08
        d.line([xy((c[0] + s, c[1] - h)), xy((c[0] + s, c[1] + h))], fill=255, width=4)
    return np.asarray(im)
K.ticks_layer = ticks

def font(n, bold=False): return ImageFont.truetype(FONTB if bold else FONT, n)
def wrap(d, text, f, width):
    out, line = [], ""
    for w in text.split():
        t = (line + " " + w).strip()
        if d.textlength(t, font=f) <= width or not line: line = t
        else: out.append(line); line = w
    if line: out.append(line)
    return out

def grid(n): return {1: 1, 2: 2, 3: 3, 4: 2, 5: 3, 6: 3}[n]

def ring_band(img, r_in, r_out, palette="neutral"):
    """A harmless boundary line (FX9-1 arena ring look): neutral dark and pale edges, floor kept in the core."""
    X, Y = K._grid(); R = np.hypot(X, Y); m = (R > r_in) & (R <= r_out)
    out, *_ = K.lay6.paint(img, m, None, palette, 0.0, 6, 3, keep_rgb=img); return out, m

def render(code, spec):
    """One picture = one plate code. spec: land, title, sub, panels, foot, caption, pic."""
    rim = K.rim_mask(); base, floor_file = K.floor_panel(spec["land"]); X, Y = K._grid(); R = np.hypot(X, Y)
    n = len(spec["panels"]); cols = grid(n); rows = (n + cols - 1) // cols
    # font sizes from the final long side
    head_guess, foot_guess = 330, 260
    long_side = max(PW * cols, PH * rows + head_guess + foot_guess)
    s = SHEET_LONG / long_side; fn = max(30, math.ceil(CAP_MIN / s / CAP_SHARE)); ft = math.ceil(fn * 1.35); fh = math.ceil(fn * 1.55)
    ims, recs, owned = [], [], []
    for pi, P in enumerate(spec["panels"]):
        img = base.copy()
        if P.get("ring") is not None:            # reduced ring (Winter Sovereign Phase II and III): dim the belt outside it
            out = R > P["ring"]; img[out & rim] = (img[out & rim] * 0.42).astype(np.uint8)
            img, _ = ring_band(img, P["ring"] - .09, P["ring"])
        if P.get("pre"): img = P["pre"](img)
        live = np.zeros(rim.shape, bool)
        for L in P["layers"]:
            if L.get("state") in ("live", "livedotted"): live |= K.layer_mask(L, rim)
        lrec, masks = [], {}
        for L in P["layers"]:
            isl = L.get("state") in ("live", "livedotted")
            img, mask, r = K.paint_layer(img, img, L, rim, minus=(None if isl else live))
            if L.get("icy"):                      # F1: icy blue only as the beam's interior effect (inside the pale edge)
                dt = K.lay6.edt2d(mask); keep = mask & (dt > 9 + 4)
                img[keep] = (0.23 * img[keep] + 0.77 * np.array([146, 222, 249])).astype(np.uint8); r["icy_interior_px"] = int(keep.sum())
            lrec.append(r); masks[L.get("name", "")] = (L.get("state"), mask)
        if P.get("post"): img = P["post"](img)
        owned.append(masks)
        im = Image.fromarray(img); d = ImageDraw.Draw(im)
        rp = RIM * PPL
        if P.get("rimline", True):
            d.ellipse((CX - rp, CY - rp, CX + rp, CY + rp), outline="#f7f0d5", width=2)
        d.ellipse((CX - 6, CY - 6, CX + 6, CY + 6), fill="#f7f0d5")
        bx = ((PW - PHONE[0]) // 2, (PH - PHONE[1]) // 2, (PW + PHONE[0]) // 2 - 1, (PH + PHONE[1]) // 2 - 1)
        K.dashed_rect(d, bx, "#b9cbdc", w=4)
        d.text((bx[0] + 16, bx[3] - 16), "upright phone, same scale", font=font(fn), fill="#d5e1ec", anchor="ld")
        for text, pt, *alt in P.get("labels", []):
            x, y = xy(pt); bb = d.textbbox((x, y), text, font=font(fn), anchor="mm")
            d.rounded_rectangle((bb[0] - 10, bb[1] - 8, bb[2] + 10, bb[3] + 8), radius=8, fill="#202227", outline="#c1bdc6", width=2)
            d.text((x, y), text, font=font(fn), anchor="mm", fill="#fff1b9" if alt and alt[0] else "#ffffff")
        x0, y0 = bx[0] + 16, CY + rp + 70
        d.line([(x0, y0), (x0 + PPL, y0)], fill="white", width=4)
        for x in (x0, x0 + PPL): d.line([(x, y0 - 9), (x, y0 + 9)], fill="white", width=4)
        d.text((x0 + PPL + 14, y0), "1 L", font=font(fn), fill="white", anchor="lm")
        ty = bx[1] + 26; tx = bx[0] + 18; tw = PHONE[0] - 36
        for ln in wrap(d, f"{pi + 1}. {P['name']}", font(ft, True), tw):
            d.text((tx, ty), ln, font=font(ft, True), fill="#f4f0df"); ty += int(ft * 1.22)
        for ln in wrap(d, P.get("time", ""), font(fn), tw):
            d.text((tx, ty), ln, font=font(fn), fill="#e8eaee"); ty += int(fn * 1.25)
        for note in P.get("notes", []):
            for ln in wrap(d, note, font(fn), tw):
                d.text((tx, ty), ln, font=font(fn), fill="#cfd3db"); ty += int(fn * 1.25)
        top_text_bottom = ty
        ims.append(im)
        recs.append(dict(panel=pi + 1, name=P["name"], time=P.get("time", ""), layers=lrec,
                         live_px=int(sum(r["measured"]["px"] for r in lrec if r["state"] in ("live", "livedotted"))),
                         paint_outside_rim_px=int(sum(r["overflow"] for r in lrec)), text_bottom_px=int(top_text_bottom),
                         text_clear_of_arena=bool(top_text_bottom < CY - rp)))
    # sheet
    tmp = ImageDraw.Draw(Image.new("RGB", (10, 10))); fullw = PW * cols - 64
    hl = wrap(tmp, spec["title"], font(fh, True), fullw); sl = wrap(tmp, spec["sub"], font(fn), fullw)
    fl = sum((wrap(tmp, f, font(fn), fullw) for f in spec["foot"]), [])
    head = 30 + len(hl) * int(fh * 1.22) + len(sl) * int(fn * 1.25) + 30; footh = 30 + len(fl) * int(fn * 1.25) + 20
    out = Image.new("RGB", (PW * cols, PH * rows + head + footh), "#1a1c1f"); d = ImageDraw.Draw(out)
    for k, im in enumerate(ims): out.paste(im, ((k % cols) * PW, head + (k // cols) * PH))
    for k in range(1, cols): d.line([(k * PW, head), (k * PW, head + rows * PH)], fill="#3a3d44", width=4)
    for k in range(1, rows): d.line([(0, head + k * PH), (cols * PW, head + k * PH)], fill="#3a3d44", width=4)
    y = 30
    for ln in hl: d.text((32, y), ln, font=font(fh, True), fill="#f4f0df"); y += int(fh * 1.22)
    for ln in sl: d.text((32, y), ln, font=font(fn), fill="#cfd3db"); y += int(fn * 1.25)
    y = head + rows * PH + 30
    for ln in fl: d.text((32, y), ln, font=font(fn), fill="#e8eaee"); y += int(fn * 1.25)
    pic = code; gen = W6 / f"r6/gen/{pic}_t{TAKE}.png"; out.save(gen)
    sheet_scale = SHEET_LONG / max(out.size)
    rec = dict(pic=pic, take=TAKE, tile=spec["tile"], land=spec["land"], floor_file=floor_file, ppl=PPL, squash=None, squeezed=False,
               panel_px=[PW, PH], grid=[cols, rows], head_px=int(head), arena_centre_px_in_panel=[CX, CY], rim_radius_px=round(RIM * PPL, 2),
               rim_row_width_px=int(rim[CY].sum()), phone_box_px=list(PHONE), size=list(out.size), out=str(gen.relative_to(W6)),
               caption=spec["caption"], fonts_px=dict(notes=fn, state=ft, title=fh), sheet_long_px=SHEET_LONG,
               cap_px_at_sheet_size_expected=round(fn * CAP_SHARE * sheet_scale, 2), panels=recs,
               tool="r6/code/kbb_arena_b8.py on r6/code/kbb_arena.py (exact masks rev 2; paint r6/tools/lay6.py rev 3, dark 6 px, pale 3 px)",
               changes_from_take1=spec.get("changes", []), working_picks=spec.get("picks", []))
    if spec.get("checks"): rec["checks"] = spec["checks"](owned, rim)
    json.dump(rec, open(W6 / f"r6/tests/boxes/{pic}_t{TAKE}_record.json", "w"), indent=1, default=lambda o: o.item() if hasattr(o, "item") else str(o))
    return rec

# ---------------------------------------------------------------------------------------------------------------
S = {}
SUBF = "Seen from straight above: the 16.00 L arena floor (rim 8.00 L, a true circle of 771 px) at 96.4 px per L, flat to the screen, no squash. Panels read left to right, then down. Not a hit mask."

# AT142-2 W6 Crown in the Oak (LA2)
O = (-4.6, 0.0); HB = [v(4.8, a, O) for a in (-22.5, 22.5)]
def br(i, st, depth=None, **k):
    end = HB[i] if depth is None else v(depth, (-22.5, 22.5)[i], O)
    return lane(O, end, .8, state=st, name=f"branch {i + 1}" + ("" if depth is None else " front"), **k)
S["AT142-2_plate1"] = dict(tile="AT142-2", land="LA2", title="AT142-2 plate 1: Crown in the Oak (card W6), The Horned Warden, Phase III",
  sub=SUBF, caption="Crown in the Oak: the locked two-branch fork with its root knot, then both fronts launching from the knot.",
  panels=[
    dict(name="The tell (1.50 s)", time="Two branches 0.80 L wide, 45 degrees apart, each 4.80 L; shared root knot radius 0.65 L.",
         notes=["Notched roots race outward along both horns; the notch between them stays empty."],
         layers=[br(0, "warn", progress=.55, cue=("dirticks", 3, v(2.6, -22.5, O), -22.5)), br(1, "warn", progress=.55, cue=("dirticks", 3, v(2.6, 22.5, O), 22.5)),
                 disk(O, .65, state="warn", progress=.55, name="root knot")],
         labels=[("knot", (O[0] - 1.25, O[1])), ("notch: clear", (O[0] + 4.4, 0.0), True)]),
    dict(name="Strike 0.00 s: launch", time="The knot pulses; both 0.70 L deep fronts start at the knot together (4.80 L per 0.80 s).",
         notes=["Each front is clipped at the rim on its own and ends on arrival."],
         layers=[br(0, "outline"), br(1, "outline"), br(0, "live", depth=.7), br(1, "live", depth=.7), disk(O, .65, state="live", name="root knot")],
         labels=[("fronts", (O[0] + .2, O[1] - 1.5))]),
  ],
  foot=["Card W6: two 0.8 L branches 45 degrees apart up to 4.8 L, knot radius 0.65 L; beyond 3.1 L the notch is more than 1.5 L wide; fronts 0.7 L deep.",
        "Fork origin (-4.60, 0) L and the rightward opening kept from take 1 (an illustrative lock)."],
  picks=["Knot live at launch with the fronts (take 1's reading of 'pulses only on launch'; STATED, the card names no knot damage).",
         "The plate's origin, angle and knot are a legal illustrative lock, not an encounter anchor."])

# AT143-1 B2 Bog Gates (LA3): 70-degree wedge open to the east (a causeway direction)
def ringpath(r1, r2, st, **k): return wedge(r1, r2, 35, 325, state=st, **k)
S["AT143-1_plate1"] = dict(tile="AT143-1", land="LA3", title="AT143-1 plate 1: Bog Gates (card B2), The Drowned Baron",
  sub=SUBF, caption="Bog Gates: the inward ring path from 5.5 L to 2.0 L with its fixed 70 degree dry wedge, and the muck crest at onset, halfway and cutoff.",
  panels=[
    dict(name="The tell (1.35 s)", time="Full path 5.50 L to 2.00 L about the arena centre; 70 degree wedge open to the east.",
         notes=["Foam teeth run inward; the wedge stays clear along its whole length."],
         layers=[ringpath(2.0, 5.5, "warn", progress=.5, cue=[("ringticks", (0, 0), 3.75, 35, 325), ("dirticks", 2, (0, -3.75), 90), ("dirticks", 2, (0, 3.75), -90), ("dirticks", 2, (-3.75, 0), 0)])],
         labels=[("dry wedge", (4.6, 0), True), ("centre", (0, .6))]),
    dict(name="Strike 0.00 s: crest at 5.5 L", time="0.80 L muck crest from 5.50 L, moving inward (3.5 L in 1.10 s).",
         notes=["The rest of the path is outline only."],
         layers=[ringpath(2.0, 5.5, "outline", name="path footprint"), ringpath(4.7, 5.5, "live", name="crest (live)")], labels=[("crest", (0, -6.15))]),
    dict(name="Strike 0.55 s: halfway", time="Crest 3.35 L to 4.15 L.", notes=["The same wedge bearing as the tell."],
         layers=[ringpath(2.0, 5.5, "outline", name="path footprint"), ringpath(3.35, 4.15, "live", name="crest (live)")], labels=[("crest", (0, -4.8))]),
    dict(name="Strike 1.10 s: cutoff at 2.0 L", time="Crest 2.00 L to 2.80 L; the wall collapses before the inner circle.", notes=["Inside 2.0 L stays dry."],
         layers=[ringpath(2.0, 5.5, "outline", name="path footprint"), ringpath(2.0, 2.8, "live", name="crest (live)")], labels=[("crest", (0, -3.45))]),
  ],
  foot=["Card B2: inward ring 5.5 L to 2.0 L about the arena centre, 0.8 L crest over 1.1 s, a 70 degree wedge that never closes.",
        "The crest is drawn 0.80 L deep at each sample and stays inside the path (take 1's reading)."],
  picks=["Gap bearing east, one of the four causeway directions (an illustrative lock, kept from take 1)."])

# AT144-1 B5 The Toll Returns (LA3): seal at arena centre, 75-degree notch on the 45-degree diagonal
SEAL = (0, 0); NB = 45
def toll(r1, r2, st, **k): return wedge(r1, r2, NB + 37.5, NB - 37.5 + 360, c=SEAL, state=st, **k)
S["AT144-1_plate1"] = dict(tile="AT144-1", land="LA3", title="AT144-1 plate 1: The Toll Returns (card B5), The Drowned Baron, Phase III",
  sub=SUBF, caption="The Toll Returns: one dry 75 degree notch to radius 3.0 L, the outward wake, the harmless pause and the returning crest.",
  panels=[
    dict(name="The tell (1.55 s)", time="Seal to radius 3.00 L; dry 75 degree notch on the south-east diagonal.",
         notes=["One solid stripe: the outward wake. Two dotted stripes: the inward surge."],
         layers=[toll(0, 3.0, "warn", progress=.6, cue=[("circle", SEAL, 1.0), ("dcircle", SEAL, 2.1), ("dcircle", SEAL, 2.5)], name="footprint")],
         labels=[("drain seal", (0, -.55)), ("dry notch", v(3.9, NB), True)]),
    dict(name="S1 0.00 s: outward start", time="0.60 L wake from the seal, out to 3.00 L at 0.35 s.", notes=[],
         layers=[toll(0, 3.0, "outline", name="footprint"), toll(0, .6, "live", name="wake (live)")], labels=[("wake", (0, -1.2))]),
    dict(name="S1 0.24 s: outward travel", time="Wake 1.65 L to 2.25 L.", notes=[],
         layers=[toll(0, 3.0, "outline", name="footprint"), toll(1.65, 2.25, "live", name="wake (live)")], labels=[("wake", (0, -2.65))]),
    dict(name="S2 0.35 to 0.62 s: pause", time="Nothing live: the surface drops harmlessly.", notes=["Footprint outline only."],
         layers=[toll(0, 3.0, "outline", name="footprint")], labels=[("nothing live", (0, -3.6), True)]),
    dict(name="S3 0.62 s: inward start", time="Crest 0.60 L deep starts inward at 3.00 L.", notes=[],
         layers=[toll(0, 3.0, "outline", name="footprint"), toll(2.4, 3.0, "live", name="crest (live)")], labels=[("crest", (0, -3.55))]),
    dict(name="S3 0.91 s: inward travel", time="Crest 0.78 L to 1.38 L; it breaks into the seal at 1.05 s.", notes=[],
         layers=[toll(0, 3.0, "outline", name="footprint"), toll(.78, 1.38, "live", name="crest (live)")], labels=[("crest", (0, -1.95))]),
  ],
  foot=["Card B5: outward wake 0.60 L deep, 0.00 to 0.35 s to 3.0 L; harmless 0.35 to 0.62 s; the same crest inward 0.62 to 1.05 s. The notch stays dry both times."],
  changes=["Notch bearing 45 degrees (a fixed arena diagonal, 'the nearest legal axis'); take 1 used 32 degrees, which is not an axis."],
  picks=["Drain seal at the arena centre (STATED in take 1; the card places the seal on the map, not on the plate)."])

# AT145-1 D1 Twin Pillar Sight (LA4): two plate codes, one state each
D1A, D1B = [(-4.0, -1.3), (3.0, -1.3)], [(-4.0, 1.3), (3.0, 1.3)]
_d1 = dict(tile="AT145-1", land="LA4", sub=SUBF,
  foot=["Card D1: two 0.8 L Bolt lines, one from each pillar toward the locked rider bearing, 1.8 L clear between inner edges, up to 7 L, clipped at the rim; both light at 0.22 s."])
S["AT145-1_plate1"] = dict(_d1, title="AT145-1 plate 1: Twin Pillar Sight (card D1), Pharaoh of Dust: the tell",
  caption="Twin Pillar Sight, the tell: two parallel 0.8 L lines from the two stones with the clear 1.8 L seam between them.",
  panels=[dict(name="The tell (1.40 s)", time="Two 0.80 L lines, 7.00 L long, from the stones toward the rider (east).",
       notes=["A glint slides through each line from its own stone.", "The 1.80 L seam between them is never filled."],
       layers=[lane(*D1A, .8, state="warn", progress=.5, cue=("bolt", *D1A, .8, .4), name="line 1"), lane(*D1B, .8, state="warn", progress=.5, cue=("bolt", *D1B, .8, .4), name="line 2")],
       labels=[("stone 1", (-4.9, -2.2)), ("stone 2", (-4.9, 2.2)), ("seam 1.8 L", (.5, 0), True)])])
S["AT145-1_plate2"] = dict(_d1, title="AT145-1 plate 2: Twin Pillar Sight (card D1), Pharaoh of Dust: the strike",
  caption="Twin Pillar Sight, the strike at 0.22 s: both beams live together on the same lines; the seam stays clear.",
  panels=[dict(name="Strike 0.22 s: both beams live", time="Both fixed beams light together and stay live to cutoff (0.45 s).",
       notes=["No burn after the beams fade."],
       layers=[lane(*D1A, .8, state="live", name="beam 1 (live)"), lane(*D1B, .8, state="live", name="beam 2 (live)")],
       labels=[("stone 1", (-4.9, -2.2)), ("stone 2", (-4.9, 2.2)), ("seam 1.8 L", (.5, 0), True)])])

# AT145-2 D2 Sandstorm Wall (LA4): gate at the bottom; start at the back rim (north), travel south to 2 L past centre
BA, BB = (0.0, -8.6), (0.0, 2.0)
def crest(lead): return lane((0, max(lead - .75, -8.6)), (0, lead), 2.4, state="live", name="crest (live)")
_d2 = dict(tile="AT145-2", land="LA4", sub=SUBF,
  foot=["Card D2: one 2.4 L wide bank from the rim farther from the rider, through the centre to 2 L beyond it, clipped at the rim; a 0.75 L front crosses it in 1.35 s (7.4 L/s here)."],
  changes=["Laid along the gate-to-back axis with the gate at the bottom (the pick of my AT151 to AT159 plates); take 1 ran it east-west."],
  picks=["The bank starts at the back rim (north): the rider is taken to stand nearer the gate."])
lead = lambda t: -8.0 + 10.0 * t / 1.35
S["AT145-2_plate1"] = dict(_d2, title="AT145-2 plate 1: Sandstorm Wall (card D2), Pharaoh of Dust: the tell", caption="Sandstorm Wall, the tell: the fixed 2.4 L bank path from the back rim through the centre to 2 L beyond it; both flanks open.",
  panels=[dict(name="The tell (1.40 s)", time="Fixed path 2.40 L wide, from the back rim (north) to 2.00 L past the centre.",
       notes=["Arrows point through the footprint; both flanks are exits."],
       layers=[lane(BA, BB, 2.4, state="warn", progress=.5, cue=[("dirticks", 3, (0, y), 90) for y in (-6.0, -3.0, 0.2)], name="bank path")],
       labels=[("flank: open", (-2.4, -1.5), True), ("flank: open", (2.4, -1.5), True), ("stop", (0, 2.6)), ("gate", (0, 7.2))])])
for j, (t, nm) in enumerate(((0.12, "Strike 0.12 s: crest near the rim"), (0.68, "Strike 0.68 s: crest halfway"), (1.35, "Strike 1.35 s: crest at the stop")), 2):
    S[f"AT145-2_plate{j}"] = dict(_d2, title=f"AT145-2 plate {j}: Sandstorm Wall (card D2), Pharaoh of Dust: {nm.split(': ')[0].lower()}",
      caption=f"Sandstorm Wall, {nm[7:]}: one 0.75 L live front on the fixed path; the rest of the path is outline only.",
      panels=[dict(name=nm, time=f"Front leads at {lead(t):+.2f} L on the axis (0.75 L deep).", notes=["The two flanks are never live."],
           layers=[lane(BA, BB, 2.4, state="outline", name="bank path"), crest(lead(t))],
           labels=[("front", (2.0, lead(t) - .4)), ("gate", (0, 7.2))])])

# AT146-1 D5 Crossed Horizons (LA4): crossing 1.5 L ahead (east) of the Pharaoh at (-1, 0)
CR = (0.5, 0.0); PH_ = (-1.0, 0.0)
def diag(h, **k): return lane(v(-9.5, h, CR), v(9.5, h, CR), 1.0, **k)
_d5 = dict(tile="AT146-1", land="LA4", sub=SUBF,
  foot=["Card D5: two 1.0 L bands at diagonals 90 degrees apart, crossing 1.5 L ahead of the Pharaoh, clipped at the rim; first live 0.00 to 0.25 s, neither 0.25 to 0.60 s, second 0.60 to 0.85 s."])
D5P = [("The tell (1.60 s)", "Both diagonals appear together: the first with one stripe, the second with twin dashes.", "warn", "warn"),
       ("Strike 0.00 s: first diagonal live", "S1 and S2, 0.00 to 0.25 s: only the first beam hurts.", "live", "outline"),
       ("0.25 to 0.60 s: neither live", "S3: the mask turns; no beam is active.", "outline", "outline"),
       ("Strike 0.60 s: second diagonal live", "S4, 0.60 to 0.85 s: only the second beam hurts, to cutoff.", "outline", "live")]
for j, (nm, tm, s1, s2) in enumerate(D5P, 1):
    S[f"AT146-1_plate{j}"] = dict(_d5, title=f"AT146-1 plate {j}: Crossed Horizons (card D5), Pharaoh of Dust",
      caption=["Crossed Horizons, the tell: two 1.0 L diagonals crossing at a right angle 1.5 L ahead of the Pharaoh.",
               "Crossed Horizons at 0.00 s: only the first diagonal is live.", "Crossed Horizons, 0.25 to 0.60 s: neither diagonal is live.",
               "Crossed Horizons at 0.60 s: only the second diagonal is live."][j - 1],
      panels=[dict(name=nm, time=tm, notes=["Pharaoh's place is labelled; the crossing is 1.50 L ahead of it."],
           layers=[diag(45, state=s1, progress=.5, cue=("bolt", v(-9.5, 45, CR), v(9.5, 45, CR), 1.0, .62) if s1 == "warn" else None, name="diagonal 1" + (" (live)" if s1 == "live" else "")),
                   diag(135, state=s2, progress=.5, cue=[("bolt", v(-9.5, 135, CR), v(9.5, 135, CR), 1.0, f) for f in (.6, .625)] if s2 == "warn" else None, name="diagonal 2" + (" (live)" if s2 == "live" else ""))],
           labels=[("Pharaoh", (PH_[0] - 1.3, PH_[1])), ("1", v(4.6, 45, CR)), ("2", v(4.6, 135, CR), True)])])

# AT146-2 D6 The Two Sand Glasses (LA4)
NEAR, FAR = (-2.4, 1.0), (2.4, 1.0)
nt = ("notches", 1, (FAR[0] + .78, FAR[1]), 0)
_d6 = dict(tile="AT146-2", land="LA4", sub=SUBF,
  foot=["Card D6: two 1 L radius disks across the rider's line; near disk live 0.00 to 0.30 s, far disk 0.35 to 0.65 s; with no D4 after it the far disk drains at strike end."],
  picks=["Disk centres (-2.40, 1.00) and (2.40, 1.00) L kept from take 1 (an illustrative lock); the notch on the far disk is a pale bar at its east edge (the mark's area is not cut)."])
D6P = [("The tell (1.40 s)", "Each disk fills in the opposite direction; the far disk carries the longer-life notch.",
        [disk(NEAR, 1.0, state="warn", progress=.5, cue=("chord", NEAR, 1.0, .2), name="near disk"), disk(FAR, 1.0, state="warn", progress=.5, cue=[("chord", FAR, 1.0, -.2), nt], name="far disk")]),
       ("Strike 0.00 s: near disk live", "0.00 to 0.30 s: only the near disk hurts; the far disk is still a warning.",
        [disk(NEAR, 1.0, state="live", name="near disk (live)"), disk(FAR, 1.0, state="warn", progress=.8, cue=nt, name="far disk")]),
       ("0.30 to 0.35 s: both off", "Neither disk hurts.", [disk(NEAR, 1.0, state="outline", name="near disk"), disk(FAR, 1.0, state="outline", name="far disk")]),
       ("Strike 0.35 s: far disk live", "0.35 to 0.65 s: only the far disk hurts.", [disk(NEAR, 1.0, state="outline", name="near disk"), disk(FAR, 1.0, state="live", name="far disk (live)")]),
       ("0.65 s: far disk drains (no D4)", "Strike end: no D4 follows, so nothing stays live.", [])]
for j, (nm, tm, lay) in enumerate(D6P, 1):
    S[f"AT146-2_plate{j}"] = dict(_d6, title=f"AT146-2 plate {j}: The Two Sand Glasses (card D6), Pharaoh of Dust",
      caption=["The Two Sand Glasses, the tell: two 1 L disks filling in opposite directions; the far disk is notched.",
               "The Two Sand Glasses at 0.00 s: only the near disk is live.", "The Two Sand Glasses, 0.30 to 0.35 s: both disks are off.",
               "The Two Sand Glasses at 0.35 s: only the far disk is live.", "The Two Sand Glasses at 0.65 s: the far disk has drained; nothing is live."][j - 1],
      panels=[dict(name=nm, time=tm, notes=["Fill arrows: the near disk fills west to east, the far disk east to west."] if j == 1 else [],
           layers=lay, labels=[("near", (NEAR[0], NEAR[1] - 1.55)), ("far", (FAR[0], FAR[1] - 1.55), True)] + ([("nothing live", (0, 1.0), True)] if j == 5 else []))])

# AT147-1 D7 Pillars of the Last Door (LA4)
OFF = 2.1 / 2 + 1.25 / 2
def pair(k, st, **kw):
    if k == 1: return [lane((-9, s * OFF), (9, s * OFF), 1.25, state=st, name=f"pair 1 line {i}" + (" (live)" if st == "live" else ""), **kw) for i, s in enumerate((-1, 1), 1)]
    return [lane((s * OFF, -9), (s * OFF, 9), 1.25, state=st, name=f"pair 2 line {i}" + (" (live)" if st == "live" else ""), **kw) for i, s in enumerate((-1, 1), 1)]
def pcue(k):
    if k == 1: return [("bolt", (-9, s * OFF), (9, s * OFF), 1.25, .3) for s in (-1, 1)]
    return [[("bolt", (s * OFF, -9), (s * OFF, 9), 1.25, f) for f in (.3, .325)] for s in (-1, 1)]
def tellpairs():
    a = pair(1, "warn", progress=.5); b = pair(2, "warn", progress=.5)
    for L, c in zip(a, pcue(1)): L["cue"] = c
    for L, c in zip(b, pcue(2)): L["cue"] = c
    return a + b
_d7 = dict(tile="AT147-1", land="LA4", sub=SUBF,
  foot=["Card D7: two 1.25 L Bolt lines with a 2.1 L clear corridor, and an identical pair at 90 degrees about the same point, clipped at the rim; first pair 0.00 to 0.45 s, harmless pivot 0.45 to 1.10 s, second pair 1.10 to 1.70 s."],
  picks=["Shared intersection at the arena centre (kept from take 1)."])
D7P = [("The tell (1.60 s)", "Both pairs lock together: one stripe marks the first pair, two stripes the second.", tellpairs()),
       ("Strike 0.00 s: first pair live", "S1, 0.00 to 0.45 s: the east-west pair hurts.", pair(1, "live") + pair(2, "outline")),
       ("0.45 to 1.10 s: harmless pivot", "S2 and S3: the pillars turn 90 degrees; no beam is active.", pair(1, "outline") + pair(2, "outline")),
       ("Strike 1.10 s: second pair live", "S4, 1.10 to 1.70 s: the north-south pair hurts.", pair(1, "outline") + pair(2, "live"))]
for j, (nm, tm, lay) in enumerate(D7P, 1):
    S[f"AT147-1_plate{j}"] = dict(_d7, title=f"AT147-1 plate {j}: Pillars of the Last Door (card D7), Pharaoh of Dust",
      caption=["Pillars of the Last Door, the tell: two perpendicular pairs of 1.25 L lines with 2.1 L corridors, one stripe and two stripes.",
               "Pillars of the Last Door at 0.00 s: the first pair is live.", "Pillars of the Last Door, 0.45 to 1.10 s: the harmless pivot, no beam live.",
               "Pillars of the Last Door at 1.10 s: the second pair is live."][j - 1],
      panels=[dict(name=nm, time=tm, notes=["Corridors 2.10 L wide cross at the centre."], layers=lay,
           labels=[("1", (-5.8, -OFF)), ("1", (-5.8, OFF)), ("2", (-OFF, -5.8), True), ("2", (OFF, -5.8), True)])])

# AT148-1 F1 Boreal Sweep (LA5): Sovereign at (-3.9, -0.65) facing east; start edge 40 degrees to his left (north)
SOV = (-3.9, -0.65); START = -40
S["AT148-1_plate1"] = dict(tile="AT148-1", land="LA5", title="AT148-1 plate 1: Boreal Sweep (card F1), The Winter Sovereign", sub=SUBF,
  caption="Boreal Sweep at 0.00 s: one live 0.75 L beam, 6.5 L long, on the start edge of the 80 degree fan; the rest of the fan is not live.",
  panels=[dict(name="Strike 0.00 s: first beam at the start edge", time="One 0.75 L x 6.50 L beam, live; it sweeps 80 degrees at a steady pace to 0.75 s.",
       notes=["The fan is outline only and is never live; icy blue is only the beam's interior."],
       layers=[wedge(0, 6.5, -40, 40, c=SOV, state="outline", name="fan footprint"), lane(SOV, v(6.5, START, SOV), .75, state="live", icy=True, name="beam (live)")],
       labels=[("Sovereign", (SOV[0] - 1.5, SOV[1] + .9)), ("start edge", v(5.2, START - 9, SOV)), ("stop edge", v(5.2, 49, SOV))])],
  foot=["Card F1: 80 degree Cone to 6.5 L; the beam starts 40 degrees left of the rider's direction and ends 40 degrees right; only the 0.75 L beam hurts."],
  changes=["Start edge 40 degrees to the Sovereign's left (north on the plate), as the card says; take 1 put it on his right."])

# AT148-2 F3 Glacier Draws In (LA5): no damage anywhere
BRK = (12, 99, 143, 187, 231, 275, 319); ROUTE = 57
def bracket_mask(deg):
    ax = np.array([math.cos(math.radians(deg)), math.sin(math.radians(deg))]); tg = np.array([-ax[1], ax[0]])
    P = lambda a, b: tuple(ax * a + tg * b)
    return [P(7.70, -.55), P(6.70, 0), P(7.70, .55), P(7.70, .27), P(7.05, 0), P(7.70, -.27)]
def brackets(fade):
    def f(img):
        for deg in BRK:
            L = dict(geom=dict(kind="poly", pts=bracket_mask(deg))); m = K.make_mask(L["geom"])
            out, *_ = K.lay6.paint(img, m, None, "neutral", 0.0, 6, 3, keep_rgb=img)
            img = np.where(m[..., None], (img * fade + out * (1 - fade)).astype(np.uint8), img) if fade else out
        return img
    return f
def newrim(img): out, _ = ring_band(img, 6.25 - .12, 6.25); return out
def ice(img):
    X, Y = K._grid(); R = np.hypot(X, Y); A = np.degrees(np.arctan2(Y, X)); dA = np.abs((A - ROUTE + 180) % 360 - 180)
    m = (R > 6.33) & (R < 6.66) & (dA >= 20)
    img = img.copy(); img[m] = (img[m] * .3 + np.array([170, 205, 228]) * .7).astype(np.uint8); return img
def oldrim(img): out, _ = ring_band(img, 7.88, 8.0); return out
_f3 = dict(tile="AT148-2", land="LA5", sub=SUBF,
  foot=["Card F3: a harmless future rim of 6.25 L, concentric with the old 8 L rim; broad hollow brackets point inward between them; no damage at any time."],
  picks=["Seven brackets, with an inward route kept clear on the 57 degree bearing (kept from take 1)."])
S["AT148-2_plate1"] = dict(_f3, title="AT148-2 plate 1: Glacier Draws In (card F3), The Winter Sovereign: the tell",
  caption="Glacier Draws In, the tell: the old 8 L rim, the future 6.25 L rim and hollow brackets pointing inward between them; nothing hurts.",
  panels=[dict(name="The tell (2.00 s)", time="Future rim 6.25 L (harmless) inside the old 8.00 L rim; brackets between them point inward.",
       notes=["No danger colour anywhere: the shrink does no damage."], layers=[], post=lambda im: brackets(0)(newrim(oldrim(im))),
       labels=[("future rim 6.25 L", (0, -5.6)), ("old rim 8 L", (3.15, -6.2))])])
S["AT148-2_plate2"] = dict(_f3, title="AT148-2 plate 2: Glacier Draws In (card F3), The Winter Sovereign: the cast",
  caption="Glacier Draws In, the cast: the brackets fade and the ice wall rises at the new 6.25 L rim; still no damage.",
  panels=[dict(name="Cast 0.40 s of 0.80 s", time="The brackets fade as the slabs rise behind the new rim; the inward route stays passable.",
       notes=["No damage; a rider still outside may pass inward, not outward."], layers=[], post=lambda im: ice(brackets(.58)(newrim(oldrim(im)))),
       labels=[("ice rising", (0, -6.95))])])
S["AT148-2_plate3"] = dict(_f3, title="AT148-2 plate 3: Glacier Draws In (card F3), The Winter Sovereign: the recovery",
  caption="Glacier Draws In, the recovery: only the new 6.25 L rim remains; the old rim is gone.",
  panels=[dict(name="Recovery 0.30 s of 0.60 s", time="Only the new, harmless 6.25 L rim remains; the old 8 L rim is no boundary now.",
       notes=["The floor beyond the new rim is dimmed: it is outside the ring."], layers=[], ring=6.25, rimline=False,
       labels=[("new rim 6.25 L", (0, -5.6))])])

# AT149-1 F5 Glass Faults (LA5): corner (2.9, -0.8); one arm toward the gate (south), the other west
CO = (2.9, -0.8)
ARMW = [(CO[0] + .45, CO[1]), (CO[0] - 4.0, CO[1])]; ARMS = [(CO[0], CO[1] - .45), (CO[0], CO[1] + 4.0)]
def arms(st, cue=False, **k):
    return [lane(*ARMW, .9, state=st, name="arm west" + (" (live)" if "live" in st else ""), cue=("dirticks", 3, (CO[0] - 2.2, CO[1]), 0) if cue else None, **k),
            lane(*ARMS, .9, state=st, name="arm south" + (" (live)" if "live" in st else ""), cue=("dirticks", 3, (CO[0], CO[1] + 2.2), -90) if cue else None, **k)]
S["AT149-1_plate1"] = dict(tile="AT149-1", land="LA5", title="AT149-1 plate 1: Glass Faults (card F5), The Winter Sovereign, Phase III", sub=SUBF,
  caption="Glass Faults: two joined 0.9 L ridges at a right angle, both live at 0.12 s; after the strike they hold only when F2 follows.",
  panels=[
    dict(name="The tell (1.65 s)", time="Two 0.90 L ridges, each 4.00 L from the shared corner, joined at a right angle.",
         notes=["Crystal segments assemble toward the corner."], layers=arms("warn", cue=True, progress=.6), labels=[("corner", (CO[0] + 1.25, CO[1] - .9)), ("outside: open", (5.0, -3.4), True)]),
    dict(name="Strike 0.12 s: both ridges live", time="Both fixed ridges turn live together and stay live to the strike end (0.50 s).", notes=[],
         layers=arms("live"), labels=[("corner", (CO[0] + 1.25, CO[1] - .9))]),
    dict(name="Recovery, F2 does not follow", time="Nothing live after the strike.", notes=["Only flakes beyond the edges, harmless."],
         layers=arms("outline"), labels=[("nothing live", (0, 1.8), True)]),
    dict(name="Recovery, F2 follows: 1.30 s hold", time="Both arms stay live for 1.30 s after the strike end (dotted: the hold).",
         notes=["This hold belongs to the F2 branch only."], layers=arms("livedotted"), labels=[("F2 hold", (0, 1.8), True)]),
  ],
  foot=["Card F5: two 0.9 L ridges up to 4.0 L from a shared right-angle corner, live from 0.12 s through the strike; held 1.30 s more only when F2 follows."],
  changes=["One arm points toward the gate (south), as the card asks; take 1's arms ran west and north."])

# AT149-2 F6 Avalanche Gate (LA5): reduced ring 6.25 L; 120-degree arc centred east with a 36-degree gate in its middle
def arc(r1, r2, st, **k): return [wedge(r1, r2, 18, 60, state=st, name="arc south half" + (" (live)" if st == "live" else ""), **k),
                                   wedge(r1, r2, -60, -18, state=st, name="arc north half" + (" (live)" if st == "live" else ""), **k)]
F6P = [("The tell (1.45 s)", "120 degree inward arc from 6.00 L to 3.20 L, with a 36 degree open gate.", arc(3.2, 6.0, "warn", progress=.5)),
       ("Strike 0.00 s: front at 6.0 L", "The 0.70 L deep front, 5.30 L to 6.00 L, moves inward.", arc(3.2, 6.0, "outline") + arc(5.3, 6.0, "live")),
       ("Strike 0.725 s: halfway", "Front 4.25 L to 4.95 L.", arc(3.2, 6.0, "outline") + arc(4.25, 4.95, "live")),
       ("Strike 1.45 s: cutoff at 3.2 L", "Front 3.20 L to 3.90 L; the wall caves at the inner stop.", arc(3.2, 6.0, "outline") + arc(3.2, 3.9, "live"))]
for L in F6P[0][2]: L["cue"] = [("ringticks", (0, 0), 4.6, -60, 60)]
S["AT149-2_plate1"] = dict(tile="AT149-2", land="LA5", title="AT149-2 plate 1: Avalanche Gate (card F6), The Winter Sovereign, Phase II", sub=SUBF,
  caption="Avalanche Gate in the reduced 6.25 L ring: the 120 degree inward arc with its 36 degree gate, and the 0.7 L front at onset, halfway and cutoff.",
  panels=[dict(name=nm, time=tm, notes=["Current ring 6.25 L (Phase II); the dimmed floor is outside it."] if j == 0 else [], layers=lay, ring=6.25,
               labels=[("gate", (5.0, 0), True)] + ([("front", v(6.6, 39))] if j else [])) for j, (nm, tm, lay) in enumerate(F6P)],
  foot=["Card F6: 120 degree arc from 6 L to 3.2 L with a 36 degree opening, inside the reduced ring; a 0.70 L front over 1.45 s.",
        "The front is drawn 0.70 L deep at each sample and stays inside the arc (take 1's reading)."],
  picks=["Arc centred east, the gate on the east bearing (kept from take 1)."])

# AT150-1 F7 Crown of Rime (LA5): rim 6.25 L; refuge 1.8 L; 75-degree wedge at 32 degrees (kept)
GB_ = 32
def band(r1, r2, st, **k): return wedge(r1, r2, GB_ + 37.5, GB_ - 37.5 + 360, state=st, **k)
F7P = [("The tell (1.65 s)", "Refuge 1.80 L, bands 1.80 to 4.05 L and 4.05 to 6.25 L, one 75 degree wedge clear.",
        [band(4.05, 6.25, "warn", progress=.6, cue=("ringticks", (0, 0), 5.15, GB_ + 37.5, GB_ - 37.5 + 360), name="outer band"),
         band(1.8, 4.05, "warn", progress=.6, cue=("ringticks", (0, 0), 2.9, GB_ + 37.5, GB_ - 37.5 + 360), name="inner band")]),
       ("0.00 to 0.45 s: outer band live", "The outer band hurts; the inner band is outline.", [band(1.8, 4.05, "outline", name="inner band"), band(4.05, 6.25, "live", name="outer band (live)")]),
       ("0.45 to 0.90 s: neither live", "The outer band has collapsed; nothing hurts.", [band(1.8, 4.05, "outline", name="inner band")]),
       ("0.90 to 1.50 s: inner band live", "The inner band hurts, to 1.50 s.", [band(1.8, 4.05, "live", name="inner band (live)")]),
       ("After 1.50 s: both off", "After 1.50 s the inner crystals shatter; nothing is live.", [])]
S["AT150-1_plate1"] = dict(tile="AT150-1", land="LA5", title="AT150-1 plate 1: Crown of Rime (card F7), The Winter Sovereign, Phase III", sub=SUBF,
  caption="Crown of Rime in the 6.25 L Phase III ring: the refuge and the 75 degree wedge never fill; the outer band is live first, then the inner band.",
  panels=[dict(name=nm, time=tm, notes=["Current ring 6.25 L (Phase III); the dimmed floor is outside it."] if j == 0 else [], layers=lay, ring=6.25,
               labels=[("refuge", (0, 0.0), True), ("wedge", v(4.2, GB_), True)] + ([("nothing live", (0, -5.0), True)] if j in (2, 4) else []))
          for j, (nm, tm, lay) in enumerate(F7P)],
  foot=["Card F7: centre refuge 1.8 L, a 75 degree clear wedge, bands split at 4.05 L out to the 6.25 L rim; outer live 0.00 to 0.45 s, inner 0.90 to 1.50 s."],
  picks=["Wedge bearing 32 degrees, the rider's illustrative bearing (kept from take 1)."])

if __name__ == "__main__":
    for c in (sys.argv[1:] or S):
        r = render(c, S[c]); print(c, r["out"], r["size"], "fonts", r["fonts_px"], "cap@sheet", r["cap_px_at_sheet_size_expected"],
                                   [p["live_px"] for p in r["panels"]], "text clear", all(p["text_clear_of_arena"] for p in r["panels"]))
