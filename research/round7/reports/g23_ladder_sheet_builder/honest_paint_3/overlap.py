#!/usr/bin/env python3
"""The overlap reading (ORDER-4 part 3): four scenes, each painted three ways, for nine fresh seats.

  python3 honest_paint_3/overlap.py > honest_paint_3/overlap_run.log     (from the builder folder)

Writes honest_paint_3/overlap_lead/ (key.csv, pages.csv, seats.csv, numbers.json, lead overlays) and the neutral folder
/home/user/workspace/overlap_seats/ (pictures/ and seat_1 .. seat_9, each with TASK.txt only; an answers.txt already
there is never touched). By code, no generator call, 96.4 px per L, 1:1. Imports, does not edit, the earlier builders.

The three ways (Board B2's, honest_paint_2/boards.py):
  1  every mark painted over the last with mark_paint.paint (the wash stacks)
  2  one wash over the union at one mark's strength, then every front and every rim (boards.layered)
  3  as 2, and a rim's dark outer line is left out where it lies inside another mark's footprint
Fronts on the footprints (hp2.py); the Bolt's track is C2 way 4: lit from the shooter to the tip at half way, the rest at 0.35.
Attackers: a plain dark grey disk 0.36 L across at the feet point (cone: apex; lane: the attacker's end of the card's
axis; bolt: the shooter's end; Lit Fuse: the disk's centre, where the Sapper stands rooted, ENEMIES-behaviours.md line 274).

Coordinates in SCENES: L from the rider's ground pivot, x to the right, y UP; heading in degrees anticlockwise from east.
"""
import sys, csv, json, math, random, shutil
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp3
from hp3 import hp2, boards, hp, mk, PPL, HURT_R, DT, font, INK, BG

HERE = hp3.HERE; LD = HERE / 'overlap_lead'; SEATS = Path('/home/user/workspace/overlap_seats'); PICS = SEATS / 'pictures'
SEED = 2026113012
W, H, PAD = 1000, 900, 320
STRIP = 44
DIRS = [('up', (0, -1)), ('up-right', (1, -1)), ('right', (1, 0)), ('down-right', (1, 1)), ('down', (0, 1)), ('down-left', (-1, 1)), ('left', (-1, 0)), ('up-left', (-1, -1))]
NEAR = 1.15            # a RIDE answer is right if its distance is within 15% of the shortest
BUILD = 0.85           # built so that the shortest is at most 0.85 of every direction that is not its neighbour
MIN_DEPTH = 0.4 * PPL
DISK_R = 0.18 * PPL    # the attacker's marker: 0.36 L across
GREY = (52, 54, 58)
ANCHOR = {'cone': hp.APEX, 'lane': (-round(1.6 * PPL), 0), 'bolt': boards.SRC, 'disk': (0, 0)}
NAME = {'cone': 'Hook cone', 'lane': 'Ram lane', 'bolt': 'Single Bolt line', 'disk': 'Lit Fuse disk'}
u = lambda deg: np.array((math.cos(math.radians(deg)), -math.sin(math.radians(deg))))


def at(kind, x, y, heading):
    """A mark by its attacker's feet point (L from the pivot, y up) and the way the attack points."""
    return (kind, np.array((x * PPL, -y * PPL)), ANCHOR[kind], tuple(u(heading)), np.array((x * PPL, -y * PPL)))


def s1_marks():
    """Board B2's five marks, tuple for tuple (honest_paint_2/boards.py board_b2): target, anchor, direction, attacker."""
    L, DEG = PPL, hp.DEG; m = [('disk', 1.2 * L * u(DEG['disk']), (0, 0), (1, 0), 1.2 * L * u(DEG['disk']))]
    e = u(DEG['lane']); m.append(('lane', 2.0 * L * e, (round(1.6 * L), 0), tuple(-e), 5.2 * L * e))
    e = u(DEG['bolt']); m.append(('bolt', 4.0 * L * e, boards.SRC, tuple(-e), 4.0 * L * e))
    for n in ('cone1', 'cone2'):
        e = u(DEG[n]); m.append(('cone', .85 * L * e, hp.APEX, tuple(-e), .85 * L * e))
    return m


# scene -> land, the window's top-left corner on the 2314 x 1302 floor, the pivot wanted in the window, the marks
SCENES = {
    1: dict(land=1, origin=(756, 91), pivot=(400, 560), marks=s1_marks,
            what='the B2 frame as it is: five marks, the rider inside the knot'),
    2: dict(land=8, origin=(640, 200), pivot=(500, 400), marks=lambda: [
            at('lane', 1.90, -1.60, 173), at('disk', -3.10, -0.55, 0), at('bolt', 2.10, 2.55, -84), at('cone', -2.45, 1.40, -30)],
            what='four marks that overlap one another, the rider on clear floor with paint on three sides (below, left, right)'),
    3: dict(land=6, origin=(660, 230), pivot=(470, 480), marks=lambda: [
            at('disk', 0.0, 1.15, 0), at('cone', 0.80 * math.cos(math.radians(165)), 1.15 + 0.80 * math.sin(math.radians(165)), 72), at('lane', 3.20, -2.40, 150)],
            what='a Hook cone wholly inside a Lit Fuse disk, a Ram lane crossing the disk\'s rim, the rider inside the disk and outside the cone'),
    4: dict(land=2, origin=(640, 250), pivot=(520, 470), marks=lambda: [
            at('lane', -2.45, -0.55, 15), at('lane', -2.05, -2.35, 75), at('bolt', -2.60, 1.65, -12)],
            what='two Ram lanes crossing at 60 degrees and a Bolt band across both, the rider inside one lane only'),
}


def rays(mask, p, step=.25):
    """Distance in px from pixel-centre point p along each of the eight picture directions to the first pixel whose
    state differs from the state at p (painted -> first unpainted floor; unpainted -> first paint). None = none on the canvas."""
    h, w = mask.shape; here = bool(mask[int(math.floor(p[1] + .5)), int(math.floor(p[0] + .5))]); out = {}
    ts = np.arange(0, 3000, step)
    for name, (dx, dy) in DIRS:
        n = math.hypot(dx, dy); xs = np.floor(p[0] + ts * dx / n + .5).astype(int); ys = np.floor(p[1] + ts * dy / n + .5).astype(int)
        ok = (xs >= 0) & (xs < w) & (ys >= 0) & (ys < h); k = int(ok.sum()) if not ok.all() else len(ts)
        k = int(np.argmin(ok)) if not ok.all() else len(ts)
        v = mask[ys[:k], xs[:k]] != here; out[name] = float(ts[int(np.argmax(v))]) if v.any() else None
    return here, out


def prove_rays():
    """Dummy with a known answer and a must-fail, before the key is trusted."""
    m = np.zeros((400, 500), bool); m[120:220, 100:250] = True          # box: rows 120..219, cols 100..249; edges at 119.5, 219.5, 99.5, 249.5
    here, r = rays(m, (175.0, 170.0)); want = {'up': 50.5, 'right': 74.5, 'down': 49.5, 'left': 75.5, 'up-right': 50.5 * math.sqrt(2),
                                                'down-right': 49.5 * math.sqrt(2), 'down-left': 49.5 * math.sqrt(2), 'up-left': 50.5 * math.sqrt(2)}
    assert here and all(abs(r[k] - want[k]) <= .36 for k in want), r                    # 0.25 px step, 0.35 px on a diagonal
    here2, r2 = rays(m, (175.0, 60.0)); assert not here2 and abs(r2['down'] - 59.5) <= .25 and r2['up'] is None and r2['left'] is None
    assert abs(r2['down-right'] - 59.5 * math.sqrt(2)) <= .36 and abs(r2['down-left'] - 59.5 * math.sqrt(2)) <= .36
    bad = rays(m, (175.0, 173.0))[1]; assert abs(bad['up'] - r['up'] - 3) < 1e-9 and abs(bad['down'] - r['down'] + 3) < 1e-9   # a 3 px slip must read 3 px
    acc = accept({k: v for k, v in want.items()}); assert acc[0] == 'down' and set(acc[1]) == {'down', 'up'}, acc              # 50.5 is within 15% of 49.5
    return dict(box_inside_reads={k: round(v, 2) for k, v in r.items()}, box_inside_wanted={k: round(v, 2) for k, v in want.items()},
                outside_down_reads=r2['down'], outside_down_wanted=59.5, outside_up_reads=r2['up'],
                must_fail_3px_slip_up_reads=bad['up'], must_fail_3px_slip_down_reads=bad['down'])


def accept(dist):
    """(shortest direction, [directions within 15% of the shortest])."""
    d = {k: v for k, v in dist.items() if v is not None}; best = min(d, key=d.get)
    return best, [k for k, _ in DIRS if k in d and d[k] <= NEAR * d[best] + 1e-9]


def grey_disk(img, xy):
    """Plain dark grey disk 0.36 L across, drawn 4x and averaged down for a clean round edge."""
    S = 4; r = DISK_R; x0, y0 = int(xy[0] - r - 3), int(xy[1] - r - 3); n = int(2 * r + 7)
    a = Image.new('L', (n * S, n * S), 0); cx, cy = (xy[0] - x0 + .5) * S, (xy[1] - y0 + .5) * S
    ImageDraw.Draw(a).ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=255)
    al = np.asarray(a.resize((n, n), Image.LANCZOS), np.float32)[..., None] / 255
    sl = np.s_[y0:y0 + n, x0:x0 + n]; img[sl] = np.rint(img[sl] * (1 - al) + np.array(GREY, np.float32) * al).astype(np.uint8)


def build(s, F, rig):
    sc = SCENES[s]; ox, oy = sc['origin']
    floor = F[sc['land']][oy:oy + H, ox:ox + W]; assert floor.shape[:2] == (H, W), floor.shape
    canvas = cv.copyMakeBorder(floor, PAD, PAD, PAD, PAD, cv.BORDER_REFLECT); size = canvas.shape[1::-1]
    P = np.array(hp.rider_pivot((PAD + sc['pivot'][0], PAD + sc['pivot'][1]), rig))
    marks = []
    for kind, t, anchor, d, att in sc['marks']():
        tgt = tuple(P + t); card, fp, tk, dec = hp2.place2(kind, size, tgt, anchor, d); M = hp2.matrix(tgt, anchor, d)
        extra = (lambda img, fp=fp, M=M: boards.bolt_front(img, fp, size, M, 4)) if kind == 'bolt' else None
        marks.append(dict(kind=kind, card=card, fp=fp, tick=tk, decor=dec, extra=extra, att=P + att))
    return dict(s=s, land=sc['land'], canvas=canvas, size=size, P=P, marks=marks, what=sc['what'])


def render(sc, way, rig, people=True):
    if way == 1:
        img = sc['canvas'].copy()
        for m in sc['marks']:
            img = hp2.paint(img, m['fp'], m['tick'], m['decor'])
            if m['extra']: m['extra'](img)
        dropped = 0
    else:
        img, dropped = boards.layered(sc['canvas'], [(m['fp'], m['tick'], m['decor'], m['extra']) for m in sc['marks']], way)
    if people:
        for m in sc['marks']: grey_disk(img, m['att'])
        hp.put_rider(img, sc['P'], rig)
    return img[PAD:PAD + H, PAD:PAD + W].copy(), dropped


def body_mask(sc, rig):
    """The rider's picture on the canvas (alpha over half), where put_rider sets it."""
    srgb, a, frac = rig; ax, ay = hp2.LC.anchor(a, frac); h, w = a.shape
    x0 = round(sc['P'][0] - ax) + (hp2.LC.CW - w) // 2; y0 = round(sc['P'][1] - ay) + 12
    m = np.zeros(sc['size'][::-1], bool); m[y0:y0 + h, x0:x0 + w] = np.asarray(a) > (127 if np.asarray(a).max() > 1 else .5)
    return m


def measure(sc, rig):
    P, marks = sc['P'], sc['marks']; inner = np.zeros(sc['size'][::-1], bool); inner[PAD:PAD + H, PAD:PAD + W] = True
    union = np.zeros_like(inner); count = np.zeros(inner.shape, np.uint8); cards = np.zeros_like(inner)
    for m in marks: union |= m['fp']; count += m['fp']; cards |= m['card']
    inside, dist = rays(union, P); best, ok = accept(dist)
    depth = hp2.signed_depth(union, P)
    # the first edge of any single mark met on the way (where a reader who trusts every rim would stop)
    first_rim = {}
    for name, _ in DIRS:
        ds = [v for v in (rays(m['fp'], P)[1][name] for m in marks) if v is not None]; first_rim[name] = min(ds) if ds else None
    nb = lambda a, b: (DIRS_I[a] - DIRS_I[b]) % 8 in (1, 7)
    far = [k for k, v in dist.items() if k != best and not nb(k, best) and v is not None]
    ratio = min((dist[k] / dist[best] for k in far), default=float('inf'))
    rimbest = min((k for k in first_rim if first_rim[k] is not None), key=lambda k: first_rim[k])
    rec = dict(scene=f"S{sc['s']}", floor=f"LA{sc['land']}", floor_window_mean_Lstar=round(hp3.mean_L(sc['canvas'][PAD:PAD + H, PAD:PAD + W]), 2), marks=len(marks), mark_list=' + '.join(NAME[m['kind']] for m in marks),
               pivot_inside_union='yes' if inside else 'no', danger_right_answer='yes' if inside else 'no',
               pivot_depth_in_union_px=round(depth, 1), pivot_depth_in_union_L=round(depth / PPL, 3),
               hurt_by_the_plans_rule='yes' if -hp2.signed_depth(cards, P) <= HURT_R or cards[round(P[1]), round(P[0])] else 'no',
               pivot_outside_nearest_card_px=round(-hp2.signed_depth(cards, P), 1),
               marks_the_pivot_is_inside=' + '.join(NAME[m['kind']] for m in marks if m['fp'][round(P[1]), round(P[0])]) or 'none',
               measured='to first unpainted floor' if inside else 'to first paint')
    for name, _ in DIRS: rec[f'{name}_L'] = '' if dist[name] is None else round(dist[name] / PPL, 3)
    dx, dy = dict(DIRS)[best]; n_ = math.hypot(dx, dy); q = (P[0] + (dist[best] + .5) * dx / n_, P[1] + (dist[best] + .5) * dy / n_)
    run = rays(union, q)[1][best]                       # from the first px of the other state on along the same line: how far that state lasts
    rec['beyond_L'] = '' if run is None else round(run / PPL, 3)
    rec['beyond_what'] = ('clear floor beyond the way out before more paint' if inside else 'depth of paint beyond the first rim') + (' (none met on the canvas)' if run is None else '')
    rec.update(shortest=best, shortest_L=round(dist[best] / PPL, 3), right_ride_answers=' '.join(ok),
               nearest_other_direction_over_shortest=round(ratio, 3),
               first_rim_direction=rimbest, first_rim_L=round(first_rim[rimbest] / PPL, 3),
               first_rim_is_the_way_out='yes' if abs(first_rim[rimbest] - dist[rimbest]) < 1 and rimbest in ok else 'no',
               union_px=int(union.sum()), union_L2=round(float(union.sum()) / PPL ** 2, 3), px_under_two_or_more=int((count >= 2).sum()),
               px_under_three_or_more=int((count >= 3).sum()), most_marks_on_one_px=int(count.max()), paint_clipped_px=int((union & ~inner).sum()),
               pivot_x=round(float(P[0] - PAD), 2), pivot_y=round(float(P[1] - PAD), 2), window_w=W, window_h=H)
    for name, _ in DIRS: rec[f'first_rim_{name}_L'] = '' if first_rim[name] is None else round(first_rim[name] / PPL, 3)
    body = body_mask(sc, rig); bd = DT(~body)
    gaps = [float(bd[m['fp']].min() - 1) if not (body & m['fp']).any() else 0.0 for m in marks]
    rec['body_px'] = int(body.sum()); rec['body_gap_to_nearest_paint_px'] = round(min(gaps), 1)
    rec['body_nearest_mark'] = NAME[marks[int(np.argmin(gaps))]['kind']]
    rec['body_gap_second_nearest_px'] = round(sorted(gaps)[1], 1)
    per = [dict(mark=NAME[m['kind']], px=int(m['fp'].sum()), body_gap_px=round(g, 1), pivot_depth_px=round(hp2.signed_depth(m['fp'], P), 1),
                pivot_depth_in_card_px=round(hp2.signed_depth(m['card'], P), 1), clipped_px=int((m['fp'] & ~inner).sum())) for m, g in zip(marks, gaps)]
    return rec, per, dict(union=union, cards=cards, ratio=ratio, inside=inside, depth=depth, dist=dist)


DIRS_I = {k: i for i, (k, _) in enumerate(DIRS)}


def check(sc, rec, x):
    """The order's conditions, asserted."""
    assert abs(x['depth']) >= MIN_DEPTH, (rec['scene'], 'pivot within 0.4 L of the union\'s edge', x['depth'])
    assert x['ratio'] >= 1 / BUILD - 1e-9, (rec['scene'], 'shortest not 15% shorter than a far direction', x['ratio'])
    assert (rec['hurt_by_the_plans_rule'] == 'yes') == x['inside'], (rec['scene'], 'paint and rule disagree')
    assert rec['paint_clipped_px'] == 0
    if sc['s'] == 3:
        d, c, l = (m['fp'] for m in sc['marks'])
        rec['cone_px_outside_the_disk'] = int((c & ~d).sum()); rec['lane_px_inside_the_disk'] = int((l & d).sum()); rec['lane_px_outside_the_disk'] = int((l & ~d).sum())
        assert rec['cone_px_outside_the_disk'] == 0 and rec['lane_px_inside_the_disk'] > 1500 and rec['lane_px_outside_the_disk'] > 1500
        assert d[round(sc['P'][1]), round(sc['P'][0])] and not c[round(sc['P'][1]), round(sc['P'][0])]
    if sc['s'] == 4:
        a, b, t = (m['fp'] for m in sc['marks']); y, x_ = round(sc['P'][1]), round(sc['P'][0])
        assert a[y, x_] and not b[y, x_] and not t[y, x_] and (a & b).any() and (a & t).any() and (b & t).any()
    if x['inside']: assert rec['beyond_L'] == '' or rec['beyond_L'] >= 1.0, (rec['scene'], 'the way out has less than 1 L of clear floor beyond it', rec['beyond_L'])
    if not x['inside']:      # S2: the mark nearest his pivot must also be the one nearest his picture, by a clear margin (else the eye is led elsewhere)
        assert rec['body_gap_second_nearest_px'] >= 1.5 * rec['body_gap_to_nearest_paint_px'], rec


def lead_overlay(sc, img, rec, x):
    """For the lead, not for readers: the union's edge (cyan), the cards (yellow), the eight rays to the key's distance."""
    out = img.copy(); sl = np.s_[PAD:PAD + H, PAD:PAD + W]
    cs, _ = cv.findContours(np.uint8(x['union'][sl]), cv.RETR_LIST, cv.CHAIN_APPROX_NONE); cv.drawContours(out, cs, -1, (0, 229, 255), 1)
    cs, _ = cv.findContours(np.uint8(x['cards'][sl]), cv.RETR_LIST, cv.CHAIN_APPROX_NONE); cv.drawContours(out, cs, -1, (255, 230, 0), 1)
    im = Image.fromarray(out); d = ImageDraw.Draw(im); p = sc['P'] - PAD; ok = rec['right_ride_answers'].split()
    for name, (dx, dy) in DIRS:
        v = x['dist'][name]
        if v is None: continue
        n = math.hypot(dx, dy); q = (p[0] + v * dx / n, p[1] + v * dy / n)
        col = '#40ff60' if name in ok else '#ffffff'
        d.line([p[0], p[1], q[0], q[1]], fill=col, width=2); d.ellipse([q[0] - 4, q[1] - 4, q[0] + 4, q[1] + 4], fill=col, outline='#000000')
        d.text((q[0] + 6, q[1] - 7), f'{v / PPL:.2f}', font=font(13, True), fill=col, stroke_width=2, stroke_fill='#000000')
    return np.asarray(im)


def main(probe=False):
    cv.setNumThreads(2)
    pm = hp2.prove_measure(); pr = prove_rays()
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    pl = boards.prove_layered(F)
    if not probe:
        print('PROOF OF THE MEASURE', json.dumps(pm, indent=1)); print('PROOF OF THE RAYS (key)', json.dumps(pr, indent=1)); print('PROOF OF THE LAYERED PAINT', json.dumps(pl, indent=1))
    built = {}; rows = []; pers = {}
    for s in SCENES:
        sc = build(s, F, rig); rec, per, x = measure(sc, rig); built[s] = (sc, rec, x); rows.append(rec); pers[rec['scene']] = per
        print(rec['scene'], rec['floor'], rec['marks'], 'marks; inside', rec['pivot_inside_union'], 'depth px', rec['pivot_depth_in_union_px'], 'hurt', rec['hurt_by_the_plans_rule'],
              '| inside:', rec['marks_the_pivot_is_inside'])
        print('   dist L:', {k: rec[f'{k}_L'] for k, _ in DIRS})
        print('   first rim L:', {k: rec[f'first_rim_{k}_L'] for k, _ in DIRS})
        print('   beyond the shortest:', rec['beyond_L'], rec['beyond_what'])
        print('   body gap px', rec['body_gap_to_nearest_paint_px'], rec['body_nearest_mark'], '; second', rec['body_gap_second_nearest_px'])
        print('   shortest', rec['shortest'], rec['shortest_L'], 'right answers', rec['right_ride_answers'], '| nearest far direction / shortest', rec['nearest_other_direction_over_shortest'],
              '| first rim', rec['first_rim_direction'], rec['first_rim_L'], 'is the way out:', rec['first_rim_is_the_way_out'], '| clipped', rec['paint_clipped_px'])
        for p in per: print('    ', p)
        if not probe: check(sc, rec, x)
    if probe:
        for s in SCENES:
            for way in (1, 3):
                Image.fromarray(render(built[s][0], way, rig)[0]).save(f'/tmp/probe_S{s}_w{way}.png')
        return
    # S1 must be Board B2's marks to the pixel
    b2 = json.load(open(hp3.ROOT / 'honest_paint_2' / 'numbers.json'))['boardB2']
    same = dict(union_px=rows[0]['union_px'] == b2['union_px'], px_under_two_or_more=rows[0]['px_under_two_or_more'] == b2['px_under_two_or_more_marks'],
                per_mark_px=sorted(p['px'] for p in pers['S1']) == sorted(m['px'] for m in b2['marks']))
    print('S1 AGAINST BOARD B2', same); assert all(same.values())
    # ---- pages
    rnd = random.Random(SEED)
    cells = [(s, way) for s in SCENES for way in (1, 2, 3)]; order = cells[:]; rnd.shuffle(order)
    page_of = {c: i + 1 for i, c in enumerate(order)}
    for d_ in (LD, PICS): d_.mkdir(parents=True, exist_ok=True)
    for f in list(PICS.glob('*.png')) + list(LD.glob('*.png')): f.unlink()
    imgs = {}; dropped = {}
    for (s, way) in cells:
        img, drop = render(built[s][0], way, rig); imgs[(s, way)] = img; dropped[f'S{s}_way{way}'] = drop
        page = Image.new('RGB', (W, H + STRIP), BG); ImageDraw.Draw(page).text((10, 4), str(page_of[(s, way)]), font=font(30, True), fill=INK)
        page.paste(Image.fromarray(img), (0, STRIP)); page.save(PICS / f'picture_{page_of[(s, way)]:02d}.png', optimize=True)
    # ---- compare pages: S1's three ways, 512 x 600 round the rider, lettered
    CW_, CH_, G_ = 512, 600, 8; px, py = SCENES[1]['pivot']; x0, y0 = px - 240, 130      # the knot round the rider: all of the paint's height, 68 px of clear floor below it
    groups = {1: (1, 2, 3), 2: (2, 3, 1), 3: (3, 1, 2)}
    for g, ways in groups.items():
        im = Image.new('RGB', (3 * CW_ + 2 * G_, CH_ + 40), BG); d = ImageDraw.Draw(im)
        for j, way in enumerate(ways):
            d.text((j * (CW_ + G_) + 10, 3), 'ABC'[j], font=font(28, True), fill=INK)
            im.paste(Image.fromarray(imgs[(1, way)][y0:y0 + CH_, x0:x0 + CW_]), (j * (CW_ + G_), 40))
        im.save(PICS / f'last_picture_{g}.png', optimize=True)
    # ---- seats
    seats = []
    for k in range(1, 10):
        sd = SEATS / f'seat_{k}'; sd.mkdir(exist_ok=True)
        sord = [1, 2, 3, 4]; random.Random(SEED + k).shuffle(sord)
        pages = [page_of[(s, ((k + s) % 3) + 1)] for s in sord]; g = (k - 1) % 3 + 1
        seats.append(dict(seat=k, scene_order=' '.join(f'S{s}' for s in sord), ways=' '.join(str(((k + s) % 3) + 1) for s in sord),
                          pages=' '.join(map(str, pages)), last_picture=f'last_picture_{g}.png', A=groups[g][0], B=groups[g][1], C=groups[g][2]))
        (sd / 'TASK.txt').write_text(task_text(k, pages, g))
    # ---- lead files
    with open(LD / 'key.csv', 'w', newline='') as f:
        cols = list(rows[0]) + [k for r in rows for k in r if k not in rows[0]]
        w = csv.DictWriter(f, fieldnames=list(dict.fromkeys(cols)), restval=''); w.writeheader(); w.writerows(rows)
    with open(LD / 'pages.csv', 'w', newline='') as f:
        w = csv.writer(f); w.writerow(['page', 'scene', 'way', 'file']); [w.writerow([page_of[c], f'S{c[0]}', c[1], f'picture_{page_of[c]:02d}.png']) for c in sorted(cells, key=lambda c: page_of[c])]
    with open(LD / 'seats.csv', 'w', newline='') as f:
        w = csv.DictWriter(f, fieldnames=list(seats[0])); w.writeheader(); w.writerows(seats)
    for s in SCENES:
        sc, rec, x = built[s]
        Image.fromarray(lead_overlay(sc, imgs[(s, 3)], rec, x)).save(LD / f'overlay_S{s}_way3.png', optimize=True)
    # balance of the design, counted
    reads = {(s, way): 0 for (s, way) in cells}
    for r in seats:
        assert len(set(r['ways'].split())) == 3
        for sname, way in zip(r['scene_order'].split(), r['ways'].split()): reads[(int(sname[1]), int(way))] += 1
    assert set(reads.values()) == {3}
    json.dump(dict(proof_of_measure=pm, proof_of_rays=pr, proof_of_layered_paint=pl, seed=SEED, scenes=rows, per_mark=pers, s1_equals_board_b2=same,
                   way3_dark_rim_px_left_out={k: v for k, v in dropped.items() if k.endswith('3')}, pages={f'S{c[0]}_way{c[1]}': page_of[c] for c in cells}, seats=seats,
                   window_px=[W, H], page_px=[W, H + STRIP], compare_page_px=[3 * CW_ + 2 * G_, CH_ + 40], compare_crop_of_S1=[x0, y0, CW_, CH_],
                   every_cell_read_by_three_seats=True), open(LD / 'numbers.json', 'w'), indent=1, default=float)
    print('PAGES', {f'S{c[0]} way {c[1]}': page_of[c] for c in cells})
    for r in seats: print('SEAT', r)
    print('way 3 dark rim px left out', {k: v for k, v in dropped.items() if k.endswith('3')})


TASK = """A rider on a horse stands on a floor. The pink and red areas on the ground are attacks about to go off. A rider standing in one when it goes off is hurt. A small dark grey disk marks the spot where an attacker stands. Open each picture at full size; do not shrink it. Open no file other than the pictures listed here. Measure nothing by code. Judge as a player would, by looking.

For each of your four pictures, in the order listed, answer three lines:
<number> ATTACKS: <how many separate attacks are about to go off>
<number> DANGER: yes|no|unsure   (is the rider standing in danger right now?)
<number> RIDE: up|up-right|right|down-right|down|down-left|left|up-left   (if he is in danger: which way reaches safe floor soonest; if he is not: which way would put him in danger soonest)
and one line HOW: saying what you looked at.

Then open your last picture, which shows one scene painted three ways, A, B and C. Answer
EASIEST: A|B|C
HARDEST: A|B|C
the one you would find easiest and hardest to read in the middle of play, and one line WHY:

Write your answers to answers.txt in your own folder. Do not go back and change an answer once you have moved on.
"""


def task_text(k, pages, g):
    top = 'Your four pictures, in this order (the number is in the dark strip at the top of each picture):\n'
    top += ''.join(f'  {n}: {PICS}/picture_{n:02d}.png\n' for n in pages)
    top += f'Your last picture:\n  {PICS}/last_picture_{g}.png\nYour own folder (write answers.txt here):\n  {SEATS}/seat_{k}/\n\n'
    return top + TASK


if __name__ == '__main__':
    main(probe='--probe' in sys.argv)
