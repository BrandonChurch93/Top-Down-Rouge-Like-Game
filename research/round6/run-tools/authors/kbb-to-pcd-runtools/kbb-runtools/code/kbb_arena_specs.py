"""knight_builder_b, Round 6: arena plate specs (card numbers from game-plan/ENEMIES-lords.md, the A and R cards).
World units are L about the fixed arena centre; x east, y south (down the plate); angles clockwise from east as on screen.
Working pick (all plates): the gate line runs north-south on the plate, gate at the bottom (south); layouts are one legal
illustrative lock each, not new encounter anchors.
usage: python3 r6/code/kbb_arena_specs.py [TILE ...]"""
import json, math, sys
sys.path.insert(0, "/home/user/workspace/r6/code")
import numpy as np
import kbb_arena as K
from kbb_arena import v

def lane(a, b, w, **k): return dict(geom=dict(kind="lane", a=tuple(a), b=tuple(b), w=w), **k)
def wedge(r1, r2, a0, a1, c=(0, 0), **k): return dict(geom=dict(kind="wedge", r1=r1, r2=r2, a0=a0, a1=a1, c=tuple(c)), **k)
def disk(c, r, **k): return dict(geom=dict(kind="disk", c=tuple(c), r=r), **k)
def square(c, a, **k): return dict(geom=dict(kind="square", c=tuple(c), a=a), **k)
def poly(pts, **k): return dict(geom=dict(kind="poly", pts=[tuple(p) for p in pts]), **k)
def along(a, b, s):
    a, b = np.array(a, float), np.array(b, float); u = (b - a) / np.linalg.norm(b - a); return tuple(a + u * s)
def ann(r1, r2):
    return K.make_mask(dict(kind="wedge", r1=r1, r2=r2, a0=0, a1=360))
def funnel(angle):
    n, m = v(.45, angle - 90), v(.45, angle + 90); tip = v(2.8, angle); ap = math.degrees(math.asin(1.2 / 8))
    return [(tip[0] + n[0], tip[1] + n[1])] + [v(8, x) for x in np.linspace(angle - ap, angle + ap, 24)] + [(tip[0] + m[0], tip[1] + m[1])]

S = {}

# AT151-1 plate1, A1 Furnace Lance (LA6)
A, B = (-2.5, 0.0), (2.5, 0.0); CONE = dict(r1=0, r2=1.65, a0=125, a1=235)
def front(a, b, lead, depth, w):
    return lane(along(a, b, max(0.0, lead - depth)), along(a, b, lead), w, state="live", name="lance front (live)")
S["AT151-1"] = dict(j=1, land="LA6", title="AT151-1 plate 1  |  Ashen Monarch, A1 Furnace Lance  |  card A1",
  panels=[
    dict(name="the tell", time="tell 1.50 s: lane and rear cone lock together before it",
         notes=["Lane 5.00 L (maximum) x 1.60 L from the locked foot toward the rider.", "Rear cone 110 degrees, radius 1.65 L, apex on the stop, axis back along the lane."],
         layers=[lane(A, B, 1.6, state="warn", progress=.5, cue=("chevrons", A, B, 1.6, .55), name="Charge lane (FX11-2)"),
                 wedge(**CONE, c=B, state="warn", progress=.5, cue=("arc", B, 1.0, 125, 235), name="rear cone (FX12-1)")],
         labels=[("1", (-1.6, 0)), ("2", (1.72, .0), True), ("lock: foot", (-2.5, 1.35)), ("stop", (2.5, -1.35))]),
    dict(name="strike, the front in the lane", time="strike 0.30 s (front runs 5 L per 0.60 s, 0.00 to 0.60 s)",
         notes=["Only the 1.60 L wide lance front hurts; the lane ahead is the warning.", "Front depth 0.50 L (working pick: the card gives width only)."],
         layers=[lane(A, B, 1.6, state="outline", name="lane footprint (warning, not live)"),
                 front(A, B, 2.5, .5, 1.6), wedge(**CONE, c=B, state="outline", name="rear cone (not yet live)")],
         labels=[("front", (-.25, -1.25))]),
    dict(name="the stop: rear fan live", time="0.60 to 0.82 s: rear spark fan live for 0.22 s after the actual stop",
         notes=["The spent lane is gone. Sparks only inside the 110-degree cone.", "Tip drops and sparks die at stop + 0.22 s."],
         layers=[wedge(**CONE, c=B, state="live", name="rear fan (live)")],
         labels=[("stop", (2.5, -1.35)), ("2", (1.72, .0), True)]),
    dict(name="legal rim stop (example lock)", time="travel shortened at the rim: front stops at the 8.00 L rim",
         notes=["Foot locked 4.5 L east of centre: travel 3.50 L, not 5.", "The cone's apex moves with the actual stop."],
         layers=[lane((4.5, 0), (8.0, 0), 1.6, state="warn", progress=.5, cue=("chevrons", (4.5, 0), (8.0, 0), 1.6, .55), name="Charge lane, rim stop"),
                 wedge(**CONE, c=(8.0, 0), state="warn", progress=.5, cue=("arc", (8.0, 0), 1.0, 125, 235), name="rear cone at the rim stop")],
         labels=[("rim stop", (6.3, -1.4))]),
  ],
  foot=["Card A1: lane to 5 L or the first rim stop, 1.6 L wide front at 5 L per 0.60 s; rear cone 110 degrees, 1.65 L, live 0.22 s after the actual stop. No hit outside either mark."])

# AT151-3 plate1, A3 Bellows Close (LA6)
S["AT151-3"] = dict(j=1, land="LA6", title="AT151-3 plate 1  |  Ashen Monarch, A3 Bellows Close  |  card A3",
  panels=[
    dict(name="the tell", time="tell 1.50 s: both inward bands previewed",
         notes=["Outer band 6.00 to 4.50 L, inner band 2.20 to 1.00 L, full 360 degrees.", "The middle belt 2.20 to 4.50 L is never filled."],
         layers=[wedge(4.5, 6.0, 0, 360, state="warn", progress=.5, cue=("ringticks", (0, 0), 5.25, 0, 360), name="outer band (FX11-8)"),
                 wedge(1.0, 2.2, 0, 360, state="warn", progress=.5, cue=("ringticks", (0, 0), 1.6, 0, 360), name="inner band (FX11-8)")],
         labels=[("1", (0, -5.25)), ("2", (0, -1.6), True), ("middle belt: dry", (0, -3.35))]),
    dict(name="S1 onset: outer front", time="0.00 s: outer front onset (0.00 to 0.45 s, folding inward)",
         notes=["0.60 L deep outer front at its onset, 5.40 to 6.00 L; it runs in to 4.50 L by 0.45 s.", "Inner band still a warning only."],
         layers=[wedge(4.5, 6.0, 0, 360, state="outline", name="outer band footprint"),
                 wedge(5.4, 6.0, 0, 360, state="live", name="outer front (live)"),
                 wedge(1.0, 2.2, 0, 360, state="warn", progress=.5, cue=("ringticks", (0, 0), 1.6, 0, 360), name="inner band (warning)")],
         labels=[("front", (0, -5.7))]),
    dict(name="S3: the harmless gap", time="0.45 to 0.65 s: nothing live",
         notes=["Outer band spent and gone; inner band still the warning."],
         layers=[wedge(1.0, 2.2, 0, 360, state="warn", progress=.7, cue=("ringticks", (0, 0), 1.6, 0, 360), name="inner band (warning)")],
         labels=[("2", (0, -1.6), True)]),
    dict(name="S4 onset: inner front", time="0.65 s: inner front onset (0.65 to 1.10 s)",
         notes=["0.60 L deep inner front at its onset, 1.60 to 2.20 L, all the way round; in to 1.00 L by 1.10 s.", "No inner-disk wash; no outer hit survives."],
         layers=[wedge(1.0, 2.2, 0, 360, state="outline", name="inner band footprint"),
                 wedge(1.6, 2.2, 0, 360, state="live", name="inner front (live)")],
         labels=[("front", (0, -2.65))]),
  ],
  foot=["Card A3: inward rings on the fixed arena centre, 0.6 L moving fronts; S1-S2 0.00-0.45 s outer, S3 0.45-0.65 s harmless gap, S4 0.65-1.10 s inner. Neither front reaches the middle belt."])

# AT152-1 plate1, A4 Rake the Furnace (+ A5 carry-over disk) (LA6)
GA, GB = (0.0, 1.2), (2.0, 1.2); A5D = (0.9, -0.6)
S["AT152-1"] = dict(j=1, land="LA6", title="AT152-1 plate 1  |  Ashen Monarch, A4 Rake the Furnace  |  card A4 (A5 carry-over)",
  panels=[
    dict(name="the tell, after A5", time="tell 0.96 s; the dotted A5 disk still live (A5 strike end + 1.32 s)",
         notes=["Gash 2.00 x 0.70 L along the rider's last tangent.", "Only one prior 0.95 L ring, because A4 follows A5."],
         layers=[lane(GA, GB, .7, state="warn", progress=.5, cue=("bolt", GA, GB, .7, .5), name="gash (FX11-1)"),
                 disk(A5D, .95, state="livedotted", name="A5 carry-over ring (live, dotted)")],
         labels=[("A4", (1.0, 2.0)), ("A5*", (0.9, -1.9), True)], route=[((-3.0, 3.2), (-0.8, 1.2)), ((-0.8, 1.2), (-0.6, -0.2)), ((-0.6, -0.2), (-1.6, -2.6))]),
    dict(name="strike onset", time="0.00 s: ball contacts; 0.65 L head at the gash start",
         notes=["Active head 0.65 L deep; the rest of the gash is outline only."],
         layers=[lane(GA, GB, .7, state="outline", name="gash footprint"), lane(GA, along(GA, GB, .65), .7, state="live", name="head (live)"),
                 disk(A5D, .95, state="livedotted", name="A5 carry-over ring (live, dotted)")],
         labels=[("head", (.3, 2.0))]),
    dict(name="mid-drag", time="0.36 s (strike 0.72 s; head travels the 2.00 L gash)",
         notes=["Cinders behind the head are harmless: no active trail.", "The A5 ring has run out."],
         layers=[lane(GA, GB, .7, state="outline", name="gash footprint"), lane(along(GA, GB, .675), along(GA, GB, 1.325), .7, state="live", name="head (live)")],
         labels=[("head", (1.0, 2.0))]),
    dict(name="cutoff", time="0.72 s: the ball hits its stop",
         notes=["Head at the far end; nothing else live."],
         layers=[lane(GA, GB, .7, state="outline", name="gash footprint"), lane(along(GA, GB, 1.35), GB, .7, state="live", name="head (live)")],
         labels=[("head", (1.7, 2.0))]),
  ],
  foot=["Card A4: gash 2 L x 0.70 L, clipped to legal basalt; 0.65 L active head drags down it over 0.72 s; no damaging trail. After A5, stay outside its dotted ember disk.",
        "Safe route (pale blue dashes): cross the short side of the gash, outside the A5 ring. No sweeping fan is marked anywhere."])

# AT152-2 plate1, A5 Ember Litany (LA6)
RID = (0.6, 0.6); G1 = [RID, (RID[0] + 2.3, RID[1])]; G2 = [(RID[0], RID[1] - 2.3), (RID[0], RID[1] + 2.3)]
def ring(c, st, n, f=.6): return disk(c, .95, state=st, progress=.5, cue=("ring", c, .17 + 1.1 * .5 * f / .6 * .6) if st in ("warn", "dotted") else None, name=n)
S["AT152-2"] = dict(j=1, land="LA6", title="AT152-2 plate 1  |  Ashen Monarch, A5 Ember Litany  |  card A5",
  panels=[
    dict(name="the tell", time="tell 1.70 s: four rings, two groups",
         notes=["Radius 0.95 L. Group 1 on the rider and 2.30 L along travel (east).", "Group 2 2.30 L either side, at right angles. 2* is the dotted first legal ring."],
         layers=[ring(G1[0], "warn", "1a"), ring(G1[1], "warn", "1b"), ring(G2[0], "dotted", "2* (dotted)"), ring(G2[1], "warn", "2b")],
         labels=[("1", (G1[0][0] + 1.15, G1[0][1] + 1.1)), ("1", (G1[1][0], G1[1][1] + 1.35)), ("2*", (G2[0][0] - 1.4, G2[0][1]), True), ("2", (G2[1][0] - 1.4, G2[1][1]), True), ("rider lock", (RID[0] - 2.1, RID[1]))]),
    dict(name="first embers", time="0.00 to 0.30 s: group 1 live",
         notes=["Group 2 is still only the warning."],
         layers=[disk(G1[0], .95, state="live", name="1a live"), disk(G1[1], .95, state="live", name="1b live"), ring(G2[0], "dotted", "2* (dotted warn)"), ring(G2[1], "warn", "2b warn")],
         labels=[("1", (G1[0][0] + 1.15, G1[0][1] + 1.1)), ("1", (G1[1][0], G1[1][1] + 1.35))]),
    dict(name="second embers", time="0.75 to 1.05 s: group 2 live",
         notes=["Group 1 is spent and gone. Harmless gap 0.30 to 0.75 s."],
         layers=[disk(G2[0], .95, state="livedotted", name="2* live (dotted)"), disk(G2[1], .95, state="live", name="2b live")],
         labels=[("2*", (G2[0][0] - 1.4, G2[0][1]), True), ("2", (G2[1][0] - 1.4, G2[1][1]), True)]),
    dict(name="A4 follows: the linger", time="1.05 s to strike end + 1.32 s, only if A4 follows",
         notes=["Only the dotted ring 2* stays live, same one-hit cap.", "If A4 does not follow, nothing is live after 1.05 s."],
         layers=[disk(G2[0], .95, state="livedotted", name="2* lingers (dotted)")],
         labels=[("2*", (G2[0][0] - 1.4, G2[0][1]), True)]),
  ],
  foot=["Card A5: radius 0.95 L landing rings, 2.30 L offsets along and across travel; 1: 0.00-0.30 s, 2: 0.75-1.05 s; the dotted first legal ring of group 2 lingers 1.32 s iff A4 follows. Illegal centres are dropped (none here: all four inside the rim)."])

# AT152-3 plate1, A6 Hung Chain (LA6)
LORD = (-0.6, 0.0); RD = (1.3, 0.0); FAN = dict(r1=0, r2=3.1, a0=130, a1=230)
S["AT152-3"] = dict(j=1, land="LA6", title="AT152-3 plate 1  |  Ashen Monarch, A6 Hung Chain  |  card A6",
  panels=[
    dict(name="the tell", time="tell 1.50 s: the disk first, then the fan",
         notes=["1: disk radius 1.40 L on the rider (one notch).", "2: reverse cone 100 degrees to 3.10 L behind his facing (two notches)."],
         layers=[disk(RD, 1.4, state="warn", progress=.5, cue=("notches", 1, (RD[0], RD[1] - 1.15), 90), name="disk (FX11-7), one notch"),
                 wedge(**FAN, c=LORD, state="warn", progress=.5, cue=("notches", 2, v(2.85, 180, LORD), 180), name="reverse cone (FX12-1), two notches")],
         labels=[("1", (RD[0], RD[1] + 1.9)), ("2", v(1.9, 205, LORD), True), ("lord", (LORD[0], LORD[1] + .6))],
         route=[((1.3, 3.4), (-0.6, 2.4)), ((-0.6, 2.4), (-3.0, 3.6))]),
    dict(name="the disk lives first", time="0.00 to 0.40 s: censer drop, disk live",
         notes=["The fan is still only the warning."],
         layers=[disk(RD, 1.4, state="live", name="disk live"), wedge(**FAN, c=LORD, state="warn", progress=.5, cue=("notches", 2, v(2.85, 180, LORD), 180), name="fan warning")],
         labels=[("1", (RD[0], RD[1] + 1.9))]),
    dict(name="harmless gap", time="0.40 to 0.85 s: disk cleared, nothing live",
         notes=["Rear heel turns; the lance has not entered the fan."],
         layers=[wedge(**FAN, c=LORD, state="warn", progress=.8, cue=("notches", 2, v(2.85, 180, LORD), 180), name="fan warning")],
         labels=[("2", v(1.9, 205, LORD), True)]),
    dict(name="the lance head in the fan", time="1.10 s (lance head live 0.85 to 1.35 s, sweeping to the far edge)",
         notes=["Only the lance's leading head hurts, inside the 100-degree fan.", "Head 14 degrees wide (working pick); no chain damage or trail."],
         layers=[wedge(**FAN, c=LORD, state="outline", name="fan footprint"), wedge(0.5, 3.1, 173, 187, c=LORD, state="live", name="lance head (live)")],
         labels=[("head", v(3.6, 180, LORD))]),
  ],
  foot=["Card A6: disk 1.4 L live 0.00-0.40 s; reverse cone 100 degrees to 3.1 L, the lance head enters at 0.85 s and the elbow catch ends damage at 1.35 s. A reachable side route (pale blue) stays clear of both."])

# AT153-1 plate1, A7 Last Draught (LA6)
AX = (-40, 85)
def ffront(angle, r_lead, st="live"):
    return dict(geom=dict(kind="poly", pts=funnel(angle)), clip=ann(r_lead, r_lead + .8), state=st, name=f"front at {r_lead:.2f}-{r_lead + .8:.2f} L (live)")
S["AT153-1"] = dict(j=1, land="LA6", title="AT153-1 plate 1  |  Ashen Monarch, A7 Last Draught  |  card A7",
  panels=[
    dict(name="the tell", time="tell 1.70 s: two tapered funnels from the rim",
         notes=["Axes 125 degrees apart; 2.40 L wide at the 8 L rim to 0.90 L at 2.80 L.", "One notch on the first, two on the second. The hub stays dry."],
         layers=[poly(funnel(AX[0]), state="warn", progress=.5, cue=("notches", 1, v(7.3, AX[0]), AX[0]), name="funnel 1 (FX11-5)"),
                 poly(funnel(AX[1]), state="warn", progress=.5, cue=("notches", 2, v(7.3, AX[1]), AX[1]), name="funnel 2 (FX11-5)")],
         labels=[("1", v(5.0, AX[0])), ("2", v(5.0, AX[1]), True), ("dry hub", (0, -.7))]),
    dict(name="front 1 onset", time="0.00 s: front 1 enters at the rim mouth (0.00 to 0.85 s, 5.2 L per 0.85 s)",
         notes=["0.80 L deep front at the mouth, 7.20 to 8.00 L; it runs in to the 2.80 L tip.", "Funnel 2 is still only the warning."],
         layers=[poly(funnel(AX[0]), state="outline", name="funnel 1 footprint"), ffront(AX[0], 7.2),
                 poly(funnel(AX[1]), state="warn", progress=.5, cue=("notches", 2, v(7.3, AX[1]), AX[1]), name="funnel 2 warning")],
         labels=[("front 1", v(6.2, AX[0] - 17))]),
    dict(name="the gap", time="0.85 to 0.95 s: nothing live",
         notes=["Funnel 1 spent and gone."],
         layers=[poly(funnel(AX[1]), state="warn", progress=.8, cue=("notches", 2, v(7.3, AX[1]), AX[1]), name="funnel 2 warning")],
         labels=[("2", v(5.0, AX[1]), True)]),
    dict(name="front 2 onset", time="0.95 s: front 2 enters at the rim mouth (0.95 to 1.80 s)",
         notes=["Same fixed pace from the mouth, 7.20 to 8.00 L; cutoff at 1.80 s at the 2.80 L tip."],
         layers=[poly(funnel(AX[1]), state="outline", name="funnel 2 footprint"), ffront(AX[1], 7.2)],
         labels=[("front 2", v(6.2, AX[1] + 17))]),
  ],
  foot=["Card A7: two inward Stampede funnels on axes 125 degrees apart, 2.4 L at the 8 L rim tapering to 0.9 L at 2.8 L; 0.8 L deep fronts; 1: 0.00-0.85 s, gap, 2: 0.95-1.80 s. Hub and the outer turn stay dry."])

# AT157-1 plate1, R1 Justiciar Point (LA8)
FA, FB = (-2.6, 0.0), (2.6, 0.0)
S["AT157-1"] = dict(j=1, land="LA8", title="AT157-1 plate 1  |  Dawn Archon, R1 Justiciar Point  |  card R1",
  panels=[
    dict(name="the tell", time="tell 1.60 s: the whole legal path, from the front foot",
         notes=["1.10 L wide line, 5.20 L (maximum) from the locked front foot through the rider.", "The body may step at most 0.65 L inside the line."],
         layers=[lane(FA, FB, 1.1, state="warn", progress=.5, cue=("bolt", FA, FB, 1.1, .5), name="Bolt line (FX11-1)")],
         labels=[("front foot", (-2.6, 1.2)), ("stop", (2.6, -1.2)), ("step <= 0.65 L", (-2.25, -1.2))]),
    dict(name="strike, the head mid-line", time="0.225 s (strike 0.45 s; only the moving head hurts)",
         notes=["Head 0.60 L deep (working pick: the card names only the head).", "The rest of the line is outline only."],
         layers=[lane(FA, FB, 1.1, state="outline", name="line footprint"), lane(along(FA, FB, 2.0), along(FA, FB, 2.6), 1.1, state="live", name="head (live)")],
         labels=[("head", (0.0 - .3, -1.2))]),
    dict(name="strike end", time="0.45 s: the head at the stop",
         notes=["Point falls; the body has not moved past the marked line."],
         layers=[lane(FA, FB, 1.1, state="outline", name="line footprint"), lane(along(FA, FB, 4.6), FB, 1.1, state="live", name="head (live)")],
         labels=[("head", (2.3, -1.2))]),
  ],
  foot=["Card R1: 1.1 L wide Bolt line to 5.2 L from the front foot through the rider; body step up to 0.65 L inside it, never across; 0.45 s strike, only the moving head hurts."])

# AT157-2 plate1, R2 Divide the Terrace (LA8)
def rays(off, st, **k):
    return [lane((0, 0), v(8.0, a + off), .85, state=st, progress=.5, cue=("sweep", (0, 0), v(8.0, a + off), .85, .5) if st == "warn" else None, name=f"ray {a + off}") for a in (0, 90, 180, 270)]
S["AT157-2"] = dict(j=1, land="LA8", title="AT157-2 plate 1  |  Dawn Archon, R2 Divide the Terrace  |  card R2",
  panels=[
    dict(name="Phase I/II tell", time="tell 1.60 s: four 0.85 L rays, centre to rim",
         notes=["Axes along and across the gate line; all four end at the 8.00 L rim.", "Four dry quadrants between them."],
         layers=rays(0, "warn"), labels=[("dry", v(4.5, 45)), ("dry", v(4.5, 135)), ("dry", v(4.5, 225)), ("dry", v(4.5, 315))]),
    dict(name="Phase I/II strike", time="0.25 to 0.50 s: all four ignite together",
         notes=["Live only within the warned lines."], layers=rays(0, "live")),
    dict(name="Phase III tell", time="tell 1.60 s: the same cross rotated 45 degrees",
         notes=["Same centre, same scale; locked before the tell, never rotated after."], layers=rays(45, "warn"),
         labels=[("dry", v(4.5, 0)), ("dry", v(4.5, 90)), ("dry", v(4.5, 180)), ("dry", v(4.5, 270))]),
    dict(name="Phase III strike", time="0.25 to 0.50 s: all four ignite together", notes=["One damage event."], layers=rays(45, "live")),
  ],
  foot=["Card R2: four radial 0.85 L Bolt lines from arena centre to the rim; live together 0.25-0.50 s.",
        "Phase III rotates the same cross by 45 degrees about the same centre, without relock after the tell starts."])

# AT157-3 plate1, R3 Procession of Blades (LA8)
def chord(off, ang):
    e = math.sqrt(64 - off * off); u = v(1, ang); n = v(1, ang + 90)
    return (n[0] * off - u[0] * e, n[1] * off - u[1] * e), (n[0] * off + u[0] * e, n[1] * off + u[1] * e)
def proc(ang, st, lead=None):
    out = []
    for off, rev in ((-2.0, False), (2.0, True)):
        a, b = chord(off, ang); a, b = (b, a) if rev else (a, b)
        if st == "warn": out.append(lane(a, b, 1.25, state="warn", progress=.5, cue=("sweep", a, b, 1.25, .5), name=f"lane {off:+.0f} L"))
        else:
            out.append(lane(a, b, 1.25, state="outline", name=f"lane {off:+.0f} L footprint"))
            out.append(lane(along(a, b, lead - .8), along(a, b, lead), 1.25, state="live", name=f"front {off:+.0f} L (live)"))
    return out
S["AT157-3"] = dict(j=1, land="LA8", title="AT157-3 plate 1  |  Dawn Archon, R3 Procession of Blades  |  card R3",
  panels=[
    dict(name="Phase I tell (cardinal axis)", time="tell 1.60 s: both full chords, opposite starts",
         notes=["Two 1.25 L lanes, centres 2.00 L either side of the axis, rim to rim.", "The 2.75 L middle aisle stays clear."],
         layers=proc(0, "warn"), labels=[("start >", (-6.6, -3.0)), ("< start", (6.6, 3.0)), ("aisle", (0, 0))]),
    dict(name="Phase I strike", time="0.50 s (strike 0.00 to 1.00 s): two 0.80 L fronts, opposite ways",
         notes=["Only the fronts hurt; the rest of each lane is outline only."], layers=proc(0, "live", lead=7.746)),
    dict(name="Phase II option (diagonal axis)", time="tell 1.60 s: the same pair on the diagonal, when safe",
         notes=["Label only: the card's Phase II diagonal, at the same numbers."], layers=proc(45, "warn"), labels=[("aisle", (0, 0))]),
  ],
  foot=["Card R3: parallel 1.25 L strips, each centre 2 L off the chosen axis, opposite rim-to-rim chords; 0.8 L deep fronts during the 1.0 s strike. Phase II uses the diagonal when safe."])

# AT157-4 plate1, R4 Marble Sentence (LA8)
PC = (0.8, 0.4); a2 = 1.125
SQ = [((PC[0] + sx * a2, PC[1] + sy * a2), 1 if sx * sy > 0 else 2) for sx in (-1, 1) for sy in (-1, 1)]
def slabs(live=None, gone=()):
    out = []
    for c, pair in SQ:
        if pair in gone: continue
        st = "live" if pair == live else "warn"
        out.append(square(c, 2.25, state=st, progress=.5, cue=("notches", pair, (c[0], c[1] - .75), 0) if st == "warn" else None, name=f"slab pair {pair}"))
    return out
S["AT157-4"] = dict(j=1, land="LA8", title="AT157-4 plate 1  |  Dawn Archon, R4 Marble Sentence  |  card R4",
  panels=[
    dict(name="the tell", time="tell 1.60 s: four adjacent 2.25 L slabs, checkerboard",
         notes=["One bar on the first opposite pair, two bars on the second.", "No slab crosses the rim; the exterior route stays dry."],
         layers=slabs(), labels=[(str(p), (c[0], c[1] + .55), p == 2) for c, p in SQ], route=[((-4.6, 4.2), (-4.6, -3.4)), ((-4.6, -3.4), (4.4, -3.6))]),
    dict(name="first pair raised", time="0.00 to 0.65 s: pair 1 live", notes=["Pair 2 is still flush: warning only."], layers=slabs(live=1)),
    dict(name="the gap", time="0.65 to 0.78 s: nothing live", notes=["Pair 1 drops flush; no overlap in the gap."], layers=slabs(gone=(1,))),
    dict(name="second pair raised", time="0.78 to 1.45 s: pair 2 live", notes=["At 1.45 s both drop flush."], layers=slabs(live=2, gone=(1,))),
  ],
  foot=["Card R4: four adjacent 2.25 L squares in a checkerboard about a legal interior point; opposite pairs live 0.00-0.65 s and 0.78-1.45 s; staying outside all four is always valid (pale blue route)."])

# AT158-1 plate1, R5 The Three Edicts (LA8)
VT = [v(4.8, a) for a in (-90, 30, 150)]
def sides(live=None, gone=()):
    out = []
    for i in range(3):
        if i + 1 in gone: continue
        a, b = VT[i], VT[(i + 1) % 3]; ang = math.degrees(math.atan2(b[1] - a[1], b[0] - a[0])); mid = ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2)
        st = "live" if live == i + 1 else "warn"
        out.append(lane(a, b, .85, state=st, progress=.5, cue=("dirticks", i + 1, mid, ang) if st == "warn" else None, name=f"side {i + 1}"))
    return out
LB = [(str(i + 1), v(3.2, -30 + 120 * i)) for i in range(3)]
S["AT158-1"] = dict(j=1, land="LA8", title="AT158-1 plate 1  |  Dawn Archon, R5 The Three Edicts  |  card R5",
  panels=[
    dict(name="the tell", time="tell 1.60 s: all three sides shown", notes=["0.85 L sides, vertices at 4.80 L; one, two, three ticks clockwise.", "Inside and outside the triangle stay unfilled."], layers=sides(), labels=LB),
    dict(name="S1", time="0.00 to 0.25 s: side 1 live", notes=["Sides 2 and 3 are still warnings."], layers=sides(live=1), labels=LB[:1]),
    dict(name="S2", time="0.25 to 0.45 s: no side live", notes=["Side 1 is spent."], layers=sides(gone=(1,))),
    dict(name="S3", time="0.45 to 0.70 s: side 2 live (harmless from 0.70 s)", notes=["Live sides end at their vertices."], layers=sides(live=2, gone=(1,)), labels=LB[1:2]),
    dict(name="S4", time="0.90 to 1.15 s: side 3 live", notes=["Harmless after 1.15 s; strike ends 1.20 s."], layers=sides(live=3, gone=(1, 2)), labels=LB[2:]),
  ],
  foot=["Card R5: equilateral triangle on the arena centre, vertices at 4.8 L (one on the rider bearing, north here), sides 0.85 L numbered clockwise; exactly one live side at 0.00, 0.45 and 0.90 s and none at 0.25 s."])

# AT158-2 plate1, R6 First Light (LA8)
P1 = [(45, 135), (225, 315)]; P2 = [(-45, 45), (135, 225)]
def sect(pair, st, n):
    return [wedge(1.5, 8.0, a0, a1, state=st, progress=.5, cue=("arc", (0, 0), 5.0 if n == 1 else 4.0, a0, a1) if st in ("warn", "outline") else None, name=f"pair {n} sector {a0}-{a1}") for a0, a1 in pair]
def sect2(pair, st):
    return [wedge(1.5, 8.0, a0, a1, state=st, progress=.5, cue=[("arc", (0, 0), 4.0, a0, a1), ("arc", (0, 0), 6.0, a0, a1)] if st in ("warn", "outline") else None,
                  name=f"pair 2 sector {a0}-{a1}") for a0, a1 in pair]
S["AT158-2"] = dict(j=1, land="LA8", title="AT158-2 plate 1  |  Dawn Archon, R6 First Light  |  card R6",
  panels=[
    dict(name="the tell", time="tell 1.90 s before the first blow: both patterns shown",
         notes=["Four 90-degree sectors from the 1.50 L refuge to the 8.00 L rim, fixed on the inlay.", "Pair 1 (gate line): one set of moving ticks. Pair 2: outline, two sets of hollow ticks."],
         layers=sect(P1, "warn", 1) + sect2(P2, "outline"), labels=[("1", (0, 4.6)), ("1", (0, -4.6)), ("2", (4.6, 0), True), ("2", (-4.6, 0), True), ("refuge", (0, 0))]),
    dict(name="S1 to S2", time="0.00 to 0.35 s: pair 1 live", notes=["Pair 2 is outline only; the refuge is never marked."], layers=sect(P1, "live", 1) + sect2(P2, "outline"), labels=[("refuge", (0, 0))]),
    dict(name="S3: the handover", time="0.35 to 2.35 s: fully harmless (2.00 s)", notes=["Spent pair 1 unfilled; pair 2 fills with two moving ticks."], layers=sect2(P2, "warn"), labels=[("2", (4.6, 0), True), ("2", (-4.6, 0), True), ("refuge", (0, 0))]),
    dict(name="S4", time="2.35 to 2.70 s: pair 2 live", notes=["The two pairs never overlap in time."], layers=sect(P2, "live", 2), labels=[("refuge", (0, 0))]),
  ],
  foot=["Card R6: axis on the fixed arena axis nearest the rider bearing (the gate line here); four alternating 90-degree sectors 1.5-8 L; pair 1 0.00-0.35 s, a harmless handover of at least 2.00 s, pair 2 from 2.35 s."])

# AT158-3 plate1, R7 Hinge Line (LA8)
HA, HB = (-1.6, -1.5), (2.8, -1.5); RA = (4.0, 3.0); RB = (math.sqrt(64 - 9), 3.0)
def hinge(a, b, lead, name="front (live)"):
    return [lane(along(a, b, lead), b, .7, state="outline", name="warned length ahead (outline)") if lead < np.linalg.norm(np.subtract(b, a)) - 1e-6 else None,
            lane(along(a, b, max(0, lead - .6)), along(a, b, lead), .7, state="live", name=name)]
S["AT158-3"] = dict(j=1, land="LA8", title="AT158-3 plate 1  |  Dawn Archon, R7 Hinge Line  |  card R7",
  panels=[
    dict(name="the tell", time="tell 0.90 s: 4.40 x 0.70 L from the nearest hinge", notes=["Anchored at the inlaid hinge nearest the rider, along the nearest legal cardinal."],
         layers=[lane(HA, HB, .7, state="warn", progress=.5, cue=("bolt", HA, HB, .7, .5), name="Hinge line (FX11-1)")], labels=[("hinge", (HA[0], HA[1] - .9))]),
    dict(name="mid-strike", time="0.47 s: 0.60 L front at 2.20 L (4.4 L per 0.94 s)", notes=["The live front excludes the warned length ahead; behind it is spent."],
         layers=[x for x in hinge(HA, HB, 2.2) if x], labels=[("front", (0.4, -2.4))]),
    dict(name="strike end", time="0.94 s: front at the 4.40 L end", notes=["Inlay shuts at the actual cutoff."], layers=[x for x in hinge(HA, HB, 4.4) if x]),
    dict(name="rim stop (example lock)", time="front ends on arrival at the 8.00 L rim", notes=["Hinge 4.0 L east, 3.0 L south: travel clipped to 3.42 L.", "Zero live extent beyond the rim."],
         layers=[x for x in hinge(RA, RB, float(np.linalg.norm(np.subtract(RB, RA)))) if x] + [lane(RA, along(RA, RB, 2.82), .7, state="outline", name="spent length (outline)")], labels=[("hinge", (RA[0], RA[1] - .9))]),
    dict(name="after R8 (named follow-up only)", time="R7 tell while the dotted R8 sector still lives (its 1.24 s)", notes=["Only the dotted R8 sector, and only when R7 follows R8."],
         layers=[wedge(2.1, 7.8, 52.5, 127.5, state="livedotted", name="R8 dotted sector (live)"), lane(HA, HB, .7, state="warn", progress=.5, cue=("bolt", HA, HB, .7, .5), name="Hinge line tell")],
         labels=[("R8*", (0, 5.0), True), ("R7", (.6, -2.4))]),
  ],
  foot=["Card R7: 0.7 L x 4.4 L line from the inlaid hinge nearest the rider along the nearest legal cardinal, clipped at the rim; 0.60 L front at 4.4 L per 0.94 s, ending on arrival at a rim stop."])

# AT159-1 plate1, R8 A Terrace Apart (LA8)
DS, US = (52.5, 127.5), (232.5, 307.5)
S["AT159-1"] = dict(j=1, land="LA8", title="AT159-1 plate 1  |  Dawn Archon, R8 A Terrace Apart  |  card R8",
  panels=[
    dict(name="the tell", time="tell 1.60 s: two opposed 75-degree sectors from one inlay centre",
         notes=["Radius 2.10 to 7.80 L on the gate axis; the rider's side (south) is dotted.", "Connecting quarters stay open."],
         layers=[wedge(2.1, 7.8, *DS, state="dotted", progress=.5, cue=("arc", (0, 0), 4.5, *DS), name="sector 1* (dotted)"),
                 wedge(2.1, 7.8, *US, state="warn", progress=.5, cue=("arc", (0, 0), 4.5, *US), name="sector 1")],
         labels=[("1*", (0, 5.0), True), ("1", (0, -5.0)), ("open", (5.0, 0)), ("open", (-5.0, 0))]),
    dict(name="strike", time="0.00 to 1.45 s: both live together", notes=["Two live masks."],
         layers=[wedge(2.1, 7.8, *DS, state="livedotted", name="sector 1* live"), wedge(2.1, 7.8, *US, state="live", name="sector 1 live")]),
    dict(name="R7 follows", time="1.45 to 2.69 s: only the dotted sector, for 1.24 s", notes=["The undotted sector drops away at 1.45 s."],
         layers=[wedge(2.1, 7.8, *DS, state="livedotted", name="sector 1* lingers")], labels=[("1*", (0, 5.0), True)]),
    dict(name="no R7: cutoff", time="1.45 s on: nothing live", notes=["Zero live masks after cutoff without R7."], layers=[]),
  ],
  foot=["Card R8: two opposing 75-degree sectors 2.1-7.8 L from the inlay centre on R6's axis; both live 0.00-1.45 s; the dotted sector stays live 1.24 s more iff R7 follows."])


def run(tile):
    s = S[tile]
    for P in s["panels"]:
        P["layers"] = [L for L in P["layers"] if L]
    K.EXACT = s.get("exact", False)
    return K.render(tile, s["j"], s["land"], s["panels"], s["title"], s["foot"], take=s.get("take", 1), checks=s.get("checks"))

# Plate take 2s on the desk's faults (painter_cd plate replays, 23:09 MST Nov 29): exact pixel-centre masks, live owns shared pixels.
def chk_r6(owned, rim):
    X, Y = K._grid(); ref = np.hypot(X, Y) <= 1.5
    live = [(n, m) for P in owned for n, (st, m) in P.items() if st in ("live", "livedotted")]
    p1 = np.zeros(ref.shape, bool); p2 = np.zeros(ref.shape, bool); t1 = np.zeros(ref.shape, bool); t2 = np.zeros(ref.shape, bool)
    for n, m in live:
        if n.startswith("pair 1"): p1 |= m
        else: p2 |= m
    for n, (st, m) in owned[0].items():
        if n.startswith("pair 1"): t1 |= m
        else: t2 |= m
    return dict(live_px_inside_strict_1_50_L_circle=int(sum((m & ref).sum() for _, m in live)),
                any_mark_px_inside_1_50_L_circle=int(sum((m & ref).sum() for P in owned for st, m in P.values())),
                pair1_live_vs_pair2_live_shared_px=int((p1 & p2).sum()), tell_pair1_vs_pair2_shared_px=int((t1 & t2).sum()),
                pair1_live_px=int(p1.sum()), pair2_live_px=int(p2.sum()), panels=chk_own(owned, rim))
def chk_own(owned, rim):
    out = []
    for i, P in enumerate(owned):
        lv = np.zeros(rim.shape, bool); ot = np.zeros(rim.shape, bool)
        for n, (st, m) in P.items():
            if st in ("live", "livedotted"): lv |= m
            else: ot |= m
        out.append(dict(panel=i + 1, live_px=int(lv.sum()), live_vs_other_marks_shared_px=int((lv & ot).sum()), live_outside_rim_px=int((lv & ~rim).sum())))
    return out
for _t, _fn in (("AT151-3", chk_own), ("AT153-1", chk_own), ("AT158-2", chk_r6), ("AT158-3", chk_own)):
    S[_t].update(take=2, exact=True, checks=_fn)

# take 2 for AT152-3 (desk: show the fan's onset at 0.85 s) and AT152-2 (desk: make the no-A4 branch explicit)
_P = S["AT152-3"]["panels"]
_P[3]["name"] = "the lance head mid-fan"
_P.insert(3, dict(name="the lance head enters the fan", time="0.85 s: fan onset, the lance's leading head enters at the fan's start edge (130 degrees)",
     notes=["The disk is already clear (it ended at 0.40 s).", "Head 14 degrees wide at the start edge; it sweeps clockwise to the far edge (230 degrees) by 1.35 s."],
     layers=[wedge(**FAN, c=LORD, state="outline", name="fan footprint"), wedge(0.5, 3.1, 130, 144, c=LORD, state="live", name="lance head at onset (live)")],
     labels=[("head", v(3.6, 137, LORD))]))
_Q = S["AT152-2"]["panels"]
_Q[3].update(name="branch A: A4 follows", time="1.05 s to strike end + 1.32 s, A4 follows: 2* lingers",
     notes=["Only the dotted ring 2* stays live, same one-hit cap.", "Branch B (next panel) is the same time with A4 not following."])
_Q.append(dict(name="branch B: A4 does not follow", time="1.05 s to strike end + 1.32 s, A4 does not follow: clear",
     notes=["Same timestamp as branch A. Nothing is live: no mark of any kind on the floor.", "Group 2 ended at 1.05 s; 2* does not linger."],
     layers=[], labels=[("clear, nothing live", (G2[0][0] - 1.0, G2[0][1]), True)]))
def chk_br(owned, rim):
    out = chk_own(owned, rim)
    a, b = out[3], out[4]
    return dict(panels=out, branchA_live_px=a["live_px"], branchB_live_px=b["live_px"], branchB_any_mark_px=int(sum(m.sum() for st, m in owned[4].values())))
for _t, _fn in (("AT152-3", chk_own), ("AT152-2", chk_br)):
    S[_t].update(take=2, exact=True, checks=_fn)

if __name__ == "__main__":
    for t in (sys.argv[1:] or S):
        r = run(t); print(t, r["out"], r["size"], "rim", r["rim_diameter_px"], [p["live_px"] for p in r["panels"]])
