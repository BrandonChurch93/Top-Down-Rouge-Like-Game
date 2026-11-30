#!/usr/bin/env python3
"""The overlap reading again, at half size (ORDER-5 part 3): four scenes, four ways, twelve fresh seats.

  python3 honest_paint_4/overlap2.py > honest_paint_4/overlap2_run.log      (from the builder folder)
  python3 honest_paint_4/overlap2.py --probe                               (numbers only, writes nothing outside /tmp)

Writes honest_paint_4/overlap2_lead/ and the neutral folder /home/user/workspace/overlap_seats_2/ (pictures/ and
seat_1 .. seat_12 with TASK.txt only). It REFUSES to run if any seat already holds an answers.txt.
By code, no generator call. Painted at 96.4 px per L, 1:1, then the whole picture reduced by an exact 2 x 2 average.

Scenes: S1 to S4 of reading 1 (honest_paint_3/overlap.py SCENES, imported): the same marks at the same places, the same
rider. Changed: each mark's front now has its own progress (PROG), the marks are drawn the soonest last, and the
attackers' grey disks are replaced by lettered disks laid after reducing.
Ways: 1 washes stack, every rim whole; 2 one wash, every rim whole; 3 BD4 (dark rim left out inside another mark,
pale inner line 3 px); 4 as 3 with the pale line 6 px where the dark line is left out.
"""
import sys, csv, json, math, random
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp4
from hp4 import hp3, hp2, boards, hp, mk, PPL, HURT_R, DT, font, INK, BG
import overlap as ov1                       # reading 1's builder (honest_paint_3/overlap.py): scenes, rays, key measure, checks
from overlap import W, H, PAD, DIRS, NAME

HERE = hp4.HERE; LD = HERE / 'overlap2_lead'; SEATS = Path('/home/user/workspace/overlap_seats_2'); PICS = SEATS / 'pictures'
SEED = 2026113052
WAYS = (1, 2, 3, 4); NSEAT = 12
STRIP = 22; DISK = 20
# progress of each mark's front, in the order of ov1.SCENES[s]['marks'](); the furthest along is the key for FIRST
PROG = {1: [.30, .35, .80, .20, .20],      # Lit Fuse disk, Ram lane, Single Bolt line, Hook cone, Hook cone
        2: [.40, .80, .30, .20],           # Ram lane, Lit Fuse disk, Single Bolt line, Hook cone
        3: [.30, .90, .35],                # Lit Fuse disk, Hook cone, Ram lane (the cone first: no solid near the rider, so the lane's edge 0.30 L from him is told by its line alone)
        4: [.55, .85, .30]}                # Ram lane (his own), Ram lane, Single Bolt line (his own lane at .55 so that its front stands clear of the other lane's solid)
LAST = {1: (140, 60), 3: (200, 40)}        # the two last pages: top-left of the 720 x 800 crop (full size) of S1 and of S3
LW, LH = 720, 800


def build(s, F, rig):
    sc = ov1.SCENES[s]; ox, oy = sc['origin']
    floor = F[sc['land']][oy:oy + H, ox:ox + W]; assert floor.shape[:2] == (H, W)
    canvas = cv.copyMakeBorder(floor, PAD, PAD, PAD, PAD, cv.BORDER_REFLECT); size = canvas.shape[1::-1]
    P = np.array(hp.rider_pivot((PAD + sc['pivot'][0], PAD + sc['pivot'][1]), rig)); marks = []
    for i, ((kind, t, anchor, d, att), f) in enumerate(zip(sc['marks'](), PROG[s])):
        card, fp, tk, dec, extra = hp4.place4(kind, size, tuple(P + t), anchor, d, f)
        marks.append(dict(i=i, kind=kind, card=card, fp=fp, tick=tk, decor=dec, extra=extra, att=P + att, f=f, share=hp4.share(kind, f)))
    order = sorted(range(len(marks)), key=lambda i: marks[i]['share'])       # stable: ties keep the order the attacks are listed in
    return dict(s=s, land=sc['land'], canvas=canvas, size=size, P=P, marks=marks, order=order, what=sc['what'])


def render(sc, way, rig):
    """Full size, the rider on, no attackers' disks (they are laid after reducing)."""
    ms = [sc['marks'][i] for i in sc['order']]
    img, info = hp4.stacked(sc['canvas'], ms) if way == 1 else hp4.layered2(sc['canvas'], ms, way)
    hp.put_rider(img, sc['P'], rig)
    return img[PAD:PAD + H, PAD:PAD + W].copy(), info


def edge_facts(sc):
    """Per mark: the pivot's distance to that mark's own painted edge, and whether the nearest point of that edge lies
    inside another mark's footprint (then the edge there runs inside the union and way 3 leaves its dark line out)."""
    P = sc['P']; x, y = round(P[0]), round(P[1]); out = []
    for m in sc['marks']:
        fp = m['fp']; inside = bool(fp[y, x]); d = hp2.signed_depth(fp, P)
        edge = fp & (cv.erode(np.uint8(fp), np.ones((3, 3), np.uint8)) == 0)            # the footprint's own outermost pixels
        ys, xs = np.nonzero(edge); k = int(np.argmin((xs - P[0]) ** 2 + (ys - P[1]) ** 2)); ex, ey = int(xs[k]), int(ys[k])
        other = any(o['fp'][ey, ex] for o in sc['marks'] if o is not m)
        out.append(dict(mark=m['i'], name=NAME[m['kind']], progress=m['f'], share=round(m['share'], 3), holds_pivot='yes' if inside else 'no',
                        pivot_to_own_edge_px=round(d, 1), pivot_to_own_edge_L=round(d / PPL, 3),
                        nearest_edge_point_x=ex - PAD, nearest_edge_point_y=ey - PAD, nearest_edge_runs_inside_union='yes' if other else 'no',
                        attacker_x_half=round(float(m['att'][0] - PAD - .5) / 2, 1), attacker_y_half=round(float(m['att'][1] - PAD - .5) / 2, 1)))
    return out


def prove_edge_facts():
    """Dummy: two boxes that overlap; a point 20 px inside box A's right edge, which lies inside box B. Must-fail: with B away."""
    z = np.zeros((300, 400), bool); a = z.copy(); a[100:200, 50:200] = True; b = z.copy(); b[80:220, 150:350] = True; c = z.copy(); c[80:220, 250:350] = True
    mk_ = lambda fps: dict(P=np.array((179.0, 150.0)), marks=[dict(i=i, kind='lane', fp=f, f=.5, share=.5, att=np.array((0.0, 0.0))) for i, f in enumerate(fps)])
    global PAD_SAVE
    r = edge_facts(mk_([a, b])); r2 = edge_facts(mk_([a, c]))
    assert r[0]['holds_pivot'] == 'yes' and abs(r[0]['pivot_to_own_edge_px'] - 20.5) < 1e-6 and r[0]['nearest_edge_runs_inside_union'] == 'yes', r[0]
    assert r[1]['holds_pivot'] == 'yes' and abs(r[1]['pivot_to_own_edge_px'] - 29.5) < 1e-6 and r[1]['nearest_edge_runs_inside_union'] == 'yes', r[1]
    assert r2[0]['nearest_edge_runs_inside_union'] == 'no' and r2[1]['holds_pivot'] == 'no' and abs(r2[1]['pivot_to_own_edge_px'] + 70.5) < 1e-6, r2
    return dict(box_A_reads_px=r[0]['pivot_to_own_edge_px'], box_A_wanted_px=20.5, box_A_edge_inside_union=r[0]['nearest_edge_runs_inside_union'],
                box_B_reads_px=r[1]['pivot_to_own_edge_px'], box_B_wanted_px=29.5, must_fail_other_box_away_reads=r2[0]['nearest_edge_runs_inside_union'],
                outside_reads_px=r2[1]['pivot_to_own_edge_px'], outside_wanted_px=-70.5)


def lay_disk(im, xy, letter=None):
    """After reducing: a dark disk 20 px across on the attacker's spot, drawn 4x and averaged for a round edge; a white letter."""
    S = 4; r = DISK / 2; x0, y0 = int(math.floor(xy[0] - r - 2)), int(math.floor(xy[1] - r - 2)); n = DISK + 5
    a = Image.new('L', (n * S, n * S), 0); cx, cy = (xy[0] - x0 + .5) * S, (xy[1] - y0 + .5) * S
    ImageDraw.Draw(a).ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=255)
    im.paste(Image.new('RGB', (n, n), (24, 25, 28)), (x0, y0), a.resize((n, n), Image.LANCZOS))
    if letter: ImageDraw.Draw(im).text((xy[0] + .5, xy[1] + .5), letter, font=font(14, True), fill='#ffffff', anchor='mm')


def main(probe=False):
    cv.setNumThreads(2)
    if not probe and any((SEATS / f'seat_{k}' / 'answers.txt').exists() for k in range(1, NSEAT + 1)):
        sys.exit('REFUSED: a seat already holds answers.txt; the pictures are not rewritten.')
    pm = hp2.prove_measure(); pr = ov1.prove_rays(); pe = prove_edge_facts()
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']; p4 = hp4.prove(F)
    if not probe:
        for n_, v in (('MEASURE', pm), ('RAYS (key)', pr), ('EDGE FACTS (key)', pe), ('FRONTS, LAYERED PAINT, HALVING', p4)): print('PROOF OF THE', n_, json.dumps(v, indent=1))
    old = {r['scene']: r for r in csv.DictReader(open(hp3.HERE / 'overlap_lead' / 'key.csv', encoding='utf-8-sig'))}
    built = {}; rows = []; mrows = []
    for s in ov1.SCENES:
        sc = build(s, F, rig); rec, per, x = ov1.measure(sc, rig); ov1.check(sc, rec, x); ef = edge_facts(sc)
        # the marks and the rider stand where they stood in reading 1 (its key.csv), to the pixel count
        for k in ('union_px', 'px_under_two_or_more', 'pivot_depth_in_union_px', 'right_ride_answers', 'shortest_L', 'pivot_x', 'pivot_y'):
            assert str(rec[k]) == old[rec['scene']][k], (rec['scene'], k, rec[k], old[rec['scene']][k])
        shares = [m['share'] for m in sc['marks']]; first = int(np.argmax(shares)); lead = shares[first] - sorted(shares)[-2]
        under = [e['mark'] for e in ef if e['holds_pivot'] == 'yes']
        assert lead >= .25 - 1e-9, (rec['scene'], shares); assert sc['order'][-1] == first
        assert all(abs(e['pivot_to_own_edge_L']) >= .30 for e in ef), (rec['scene'], ef); assert abs(rec['pivot_depth_in_union_L']) >= .4
        assert (rec['danger_right_answer'] == 'yes') == bool(under)
        rec.update(under_marks=' '.join(map(str, under)) or 'none', under_names=' + '.join(NAME[sc['marks'][i]['kind']] for i in under) or 'none',
                   first_mark=first, first_name=NAME[sc['marks'][first]['kind']], first_share=round(shares[first], 3), first_lead_over_next_share=round(lead, 3),
                   draw_order_soonest_last=' '.join(map(str, sc['order'])))
        close = [e for e in ef if .30 <= abs(e['pivot_to_own_edge_L']) <= .45 and e['nearest_edge_runs_inside_union'] == 'yes']
        rec['close_inner_edge'] = '; '.join(f"{e['name']} {e['pivot_to_own_edge_L']:+.3f} L" for e in close) or 'none'
        for e in ef: mrows.append(dict(scene=rec['scene'], **e))
        built[s] = (sc, rec, x, ef, close); rows.append(rec)
        print(rec['scene'], rec['floor'], '| danger', rec['danger_right_answer'], '| ride', rec['right_ride_answers'], rec['shortest_L'], 'L | depth in union', rec['pivot_depth_in_union_L'], 'L',
              '| UNDER', rec['under_names'], '| FIRST', rec['first_name'], rec['first_share'], 'lead', rec['first_lead_over_next_share'], '| close inner edge:', rec['close_inner_edge'])
        for e in ef: print('    ', e)
    ins = [s for s in built if any(e['pivot_to_own_edge_L'] > 0 for e in built[s][4])]; outs = [s for s in built if any(e['pivot_to_own_edge_L'] < 0 for e in built[s][4])]
    print('scenes with the pivot 0.30 to 0.45 L just INSIDE a mark whose edge runs inside the union:', ins, '; just OUTSIDE:', outs)
    assert ins and outs and len(set(ins) | set(outs)) >= 2
    if probe: return
    # ---- pages
    rnd = random.Random(SEED); cells = [(s, w) for s in ov1.SCENES for w in WAYS]; order = cells[:]; rnd.shuffle(order)
    page_of = {c: i + 1 for i, c in enumerate(order)}
    for d_ in (LD, PICS): d_.mkdir(parents=True, exist_ok=True)
    for f in list(PICS.glob('*.png')) + list(LD.glob('*.png')): f.unlink()
    full = {}; info = {}; prow = []; overlaps = {}
    for (s, w) in cells:
        sc, rec, x, ef, _ = built[s]; img, inf = render(sc, w, rig); full[(s, w)] = img; info[f'S{s}_way{w}'] = inf
        n = page_of[(s, w)]; small = hp4.half(img); assert small.shape[:2] == (H // 2, W // 2)
        letters = list('ABCDE'[:len(sc['marks'])]); random.Random(SEED * 100 + n).shuffle(letters)      # letters[i] = the letter of mark i on this page
        page = Image.new('RGB', (W // 2, H // 2 + STRIP), BG); page.paste(Image.fromarray(small), (0, STRIP))
        ImageDraw.Draw(page).text((6, 1), str(n), font=font(16, True), fill=INK)
        for e, L_ in zip(ef, letters): lay_disk(page, (e['attacker_x_half'], e['attacker_y_half'] + STRIP), L_)
        page.save(PICS / f'picture_{n:02d}.png', optimize=True)
        prow.append(dict(page=n, scene=f'S{s}', way=w, file=f'picture_{n:02d}.png', letters=' '.join(f'{L_}={e["mark"]}' for e, L_ in zip(ef, letters)),
                         letter_names='; '.join(f'{L_} {e["name"]}' for e, L_ in sorted(zip(ef, letters), key=lambda t: t[1])),
                         under_letters=''.join(sorted(letters[i] for i in map(int, rec['under_marks'].split()))) if rec['under_marks'] != 'none' else 'none',
                         first_letter=letters[rec['first_mark']]))
    # how the lettered disks sit: apart from one another, inside the picture, and how much of the rider's picture they cover
    for s in ov1.SCENES:
        sc, rec, x, ef, _ = built[s]; pts = np.array([(e['attacker_x_half'], e['attacker_y_half']) for e in ef])
        dmin = min(float(np.hypot(*(pts[i] - pts[j]))) for i in range(len(pts)) for j in range(i)); assert dmin >= DISK + 2, (s, dmin)
        assert (pts[:, 0] >= DISK).all() and (pts[:, 0] <= W // 2 - DISK).all() and (pts[:, 1] >= DISK).all() and (pts[:, 1] <= H // 2 - DISK).all(), (s, pts)
        body = ov1.body_mask(sc, rig)[PAD:PAD + H, PAD:PAD + W]; bh = body.reshape(H // 2, 2, W // 2, 2).any((1, 3)); yy, xx = np.mgrid[:H // 2, :W // 2]
        cov = [int((bh & ((xx - px) ** 2 + (yy - py) ** 2 <= (DISK / 2) ** 2)).sum()) for px, py in pts]
        overlaps[f'S{s}'] = dict(nearest_two_disks_px=round(dmin, 1), rider_px_at_half_size=int(bh.sum()), rider_px_under_each_disk=cov)
        print(f'S{s} lettered disks:', overlaps[f'S{s}'])
    # ---- the two last pages: S1 and S3, four ways side by side, four rotations each
    rot = lambda r: [(r + j) % 4 + 1 for j in range(4)]; G_ = 8; lastfile = {}
    for which, s in ((0, 1), (1, 3)):
        sc, rec, x, ef, _ = built[s]; x0, y0 = LAST[s]
        fpu = x['union'][PAD:PAD + H, PAD:PAD + W]; ys, xs = np.nonzero(fpu)
        assert x0 <= xs.min() and xs.max() < x0 + LW and y0 <= ys.min() and ys.max() < y0 + LH, (s, xs.min(), xs.max(), ys.min(), ys.max())
        print(f'S{s} last-page crop x {x0}..{x0 + LW} y {y0}..{y0 + LH}; paint spans x {xs.min()}..{xs.max()} y {ys.min()}..{ys.max()}')
        for r in range(4):
            im = Image.new('RGB', (4 * (LW // 2) + 3 * G_, LH // 2 + 30), BG); d = ImageDraw.Draw(im)
            for j, w in enumerate(rot(r)):
                panel = Image.fromarray(hp4.half(full[(s, w)][y0:y0 + LH, x0:x0 + LW]))
                for e in ef:
                    px, py = e['attacker_x_half'] - x0 / 2, e['attacker_y_half'] - y0 / 2
                    if DISK / 2 <= px <= LW // 2 - DISK / 2 and DISK / 2 <= py <= LH // 2 - DISK / 2: lay_disk(panel, (px, py))
                im.paste(panel, (j * (LW // 2 + G_), 30)); d.text((j * (LW // 2 + G_) + 8, 2), 'ABCD'[j], font=font(22, True), fill=INK)
            name = f'last_picture_{which * 4 + r + 1}.png'; im.save(PICS / name, optimize=True); lastfile[(s, r)] = (name, rot(r))
    # ---- seats
    seats = []
    for k in range(1, NSEAT + 1):
        sd = SEATS / f'seat_{k}'; sd.mkdir(exist_ok=True)
        sord = [1, 2, 3, 4]; rk = random.Random(SEED + k); rk.shuffle(sord)
        while any(q['scene_order'] == ' '.join(f'S{s}' for s in sord) for q in seats if (k - q['seat']) % 4 == 0): rk.shuffle(sord)   # seats k, k+4, k+8 read the same pages: never in the same order
        ways = [((k + s) % 4) + 1 for s in sord]; pages = [page_of[(s, w)] for s, w in zip(sord, ways)]
        (f1, r1), (f2, r2) = lastfile[(1, (k - 1) % 4)], lastfile[(3, (k + 1) % 4)]
        seats.append(dict(seat=k, scene_order=' '.join(f'S{s}' for s in sord), ways=' '.join(map(str, ways)), pages=' '.join(map(str, pages)),
                          last_1=f1, last_1_scene='S1', last_1_ABCD=' '.join(map(str, r1)), last_2=f2, last_2_scene='S3', last_2_ABCD=' '.join(map(str, r2))))
        (sd / 'TASK.txt').write_text(task_text(k, pages, f1, f2))
    # the design, counted
    reads = {c: 0 for c in cells}; rots = {(n, r): 0 for n in (1, 2) for r in range(4)}
    for r in seats:
        assert sorted(r['ways'].split()) == ['1', '2', '3', '4'] and r['last_1_ABCD'] != r['last_2_ABCD']
        for sn, w in zip(r['scene_order'].split(), r['ways'].split()): reads[(int(sn[1]), int(w))] += 1
        rots[(1, int(r['last_1_ABCD'][0]) - 1)] += 1; rots[(2, int(r['last_2_ABCD'][0]) - 1)] += 1
    assert set(reads.values()) == {3} and set(rots.values()) == {3}
    # ---- lead files
    def dump(name, rs):
        with open(LD / name, 'w', newline='') as f:
            cols = list(dict.fromkeys(k for r in rs for k in r)); w = csv.DictWriter(f, fieldnames=cols, restval=''); w.writeheader(); w.writerows(rs)
    dump('key.csv', rows); dump('marks.csv', mrows); dump('pages.csv', sorted(prow, key=lambda r: r['page'])); dump('seats.csv', seats)
    for s in ov1.SCENES:
        sc, rec, x, ef, _ = built[s]; ov = Image.fromarray(ov1.lead_overlay(sc, full[(s, 3)], rec, x)); d = ImageDraw.Draw(ov)
        for e in ef:
            d.text((e['attacker_x_half'] * 2 + 14, e['attacker_y_half'] * 2 - 8), f"mark {e['mark']} {e['name']} share {e['share']} edge {e['pivot_to_own_edge_L']:+.2f} L", font=font(13, True), fill='#ffffff', stroke_width=2, stroke_fill='#000000')
            d.ellipse([e['nearest_edge_point_x'] - 4, e['nearest_edge_point_y'] - 4, e['nearest_edge_point_x'] + 4, e['nearest_edge_point_y'] + 4], outline='#ff40ff', width=2)
        ov.save(LD / f'overlay_S{s}_way3_full_size.png', optimize=True)
    json.dump(dict(proof_of_measure=pm, proof_of_rays=pr, proof_of_edge_facts=pe, proof_of_fronts_layered_paint_halving=p4, seed=SEED, progress=PROG,
                   scenes=rows, marks=mrows, pages=sorted(prow, key=lambda r: r['page']), seats=seats, paint_counts=info, lettered_disks=overlaps,
                   pale_inner_line_px={'way 3': mk.LIGHT_PX, 'way 4 where the dark line is left out': 2 * mk.LIGHT_PX, 'after halving': [mk.LIGHT_PX / 2, mk.LIGHT_PX]},
                   window_px_painted=[W, H], page_px=[W // 2, H // 2 + STRIP], last_page_px=[4 * (LW // 2) + 3 * G_, LH // 2 + 30], last_page_crops_full_size={f'S{s}': [*LAST[s], LW, LH] for s in LAST},
                   every_way_of_every_scene_read_by_three_seats=True, every_rotation_used_by_three_seats=True), open(LD / 'numbers.json', 'w'), indent=1, default=float)
    for r in sorted(prow, key=lambda r: r['page']): print('PAGE', r)
    for r in seats: print('SEAT', r)
    print('PAINT COUNTS', info)


TASK = """A rider on a horse stands on a floor. The pink and red areas on the ground are attacks about to go off. A rider standing in one when it goes off is hurt. A small dark disk with a letter marks the spot where each attacker stands. Each attack shows how soon it goes off: a solid part, a line or a bright bar moves from the attacker toward the far end of the attack's area, and the attack goes off when it gets there. Open each picture at its own size; do not enlarge it. Open no file other than the pictures listed here. Measure nothing by code. Judge as a player would, by looking.

For each of your four pictures, in the order listed, answer four lines:
`<number> DANGER: yes|no|unsure` (is the rider standing in danger right now?)
`<number> RIDE: up|up-right|right|down-right|down|down-left|left|up-left` (if he is in danger: which way reaches safe floor soonest; if he is not: which way would put him in danger soonest)
`<number> UNDER: <the letters of every attack that would hurt him where he stands now, or none>`
`<number> FIRST: <the letter of the attack that will go off first>`
and one line `HOW:` saying what you looked at.
Then open your two last pictures, each one scene painted four ways, A, B, C and D. For each answer `EASIEST: A|B|C|D` and `HARDEST: A|B|C|D`, the one you would find easiest and hardest to read in the middle of play on a phone, and one line `WHY:`.
Write your answers to `answers.txt` in your own folder. Do not go back and change an answer once you have moved on.
"""


def task_text(k, pages, f1, f2):
    top = 'Your four pictures, in this order (the number is in the dark strip at the top of each picture):\n'
    top += ''.join(f'  {n}: {PICS}/picture_{n:02d}.png\n' for n in pages)
    top += f'Your two last pictures, in this order:\n  {PICS}/{f1}\n  {PICS}/{f2}\nYour own folder (write answers.txt here):\n  {SEATS}/seat_{k}/\n\n'
    return top + TASK


if __name__ == '__main__':
    main(probe='--probe' in sys.argv)
