#!/usr/bin/env python3
"""Seventh order, part A: Brandon's picture "when attacks overlap" (RULING-BOARDS-6 BD8; ORDER-7 part A).

  nice python3 honest_paint_5/brandon_overlap.py > honest_paint_5/brandon_overlap_run.log     (from the builder folder)

Writes honest_paint_5/brandon_overlap_paint.jpg, a lossless twin in /tmp for looking, and the key `brandon_overlap` of
honest_paint_5/numbers.json. Reads (never writes) the three readings' seat folders and their keys.
By code, no generator call. The paintings are reading 3's own: overlap2.build for the scene, hp5.paint_way for the paint,
overlap3.paint for the window with the rider; ways 1c (left) and 3 (right). No letters, no number strip.
Built like picture (a) (honest_paint_4/brandon3.py): page 1318 wide, cells 640 wide at x 14 and 664, its ground, ink and
type (27 bold title, 17 and 17 bold text, 18 for the row headings), its small cross (hp.cross, arm 5).
"""
import sys, csv, json, re
from pathlib import Path
from collections import Counter
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import overlap3 as o3
from overlap3 import hp5, hp4, hp3, hp2, hp, o2, ov1, W, H, PAD, font, INK, BG
BW, GAP, LEFT = 640, 10, 14
PW = 2 * LEFT + 2 * BW + GAP
WIN = dict(x0=240, y0=180, w=640, h=500)          # row 2: one window of S3's one to one painting, for both cells
ARM = 5
BUILDER = HERE.parent
rd = lambda p: list(csv.DictReader(open(p, encoding='utf-8-sig')))


# ------------------------------------------------------------------ the three readings' votes, counted here from the seats' own files
def votes(path, letters='A-D'):
    t = open(path, encoding='utf-8-sig').read()
    return re.findall(rf'EASIEST:\s*([{letters}])\b', t), re.findall(rf'HARDEST:\s*([{letters}])\b', t)


def tallies():
    out = {}
    # reading 1: one last page, three ways A B C
    rows = rd(BUILDER / 'honest_paint_3' / 'overlap_lead' / 'seats.csv'); E = Counter(); Hd = Counter()
    for r in rows:
        e, h = votes(f"/home/user/workspace/overlap_seats/seat_{r['seat']}/answers.txt", 'A-C'); assert len(e) == 1 and len(h) == 1, (r['seat'], e, h)
        E[r[e[0]]] += 1; Hd[r[h[0]]] += 1
    t1 = open('/home/user/workspace/overlap_seats/seat_1/TASK.txt').read()
    out['reading_1'] = dict(seats=len(rows), easiest_by_way=dict(E), hardest_by_way=dict(Hd), votes=sum(E.values()),
                            page_px=list(Image.open('/home/user/workspace/overlap_seats/pictures/picture_01.png').size),
                            asks=[k for k in ('ATTACKS', 'DANGER', 'RIDE', 'UNDER', 'FIRST') if f' {k}:' in t1])
    # reading 2: two last pages (S1, S3), four ways
    rows = rd(BUILDER / 'honest_paint_4' / 'overlap2_lead' / 'seats.csv'); E = Counter(); Hd = Counter()
    for r in rows:
        e, h = votes(f"/home/user/workspace/overlap_seats_2/seat_{r['seat']}/answers.txt"); assert len(e) == 2 and len(h) == 2, (r['seat'], e, h)
        for i, k in enumerate(('last_1', 'last_2')):
            ways = r[k + '_ABCD'].split(); E[(r[k + '_scene'], ways['ABCD'.index(e[i])])] += 1; Hd[(r[k + '_scene'], ways['ABCD'.index(h[i])])] += 1
    t2 = open('/home/user/workspace/overlap_seats_2/seat_1/TASK.txt').read()
    out['reading_2'] = dict(seats=len(rows), votes=sum(E.values()), easiest={f'{a} way {b}': n for (a, b), n in sorted(E.items())}, hardest={f'{a} way {b}': n for (a, b), n in sorted(Hd.items())},
                            way_1_easiest=sum(n for (a, b), n in E.items() if b == '1'), way_3_hardest=sum(n for (a, b), n in Hd.items() if b == '3'),
                            page_px=list(Image.open('/home/user/workspace/overlap_seats_2/pictures/picture_01.png').size),
                            asks=[k for k in ('ATTACKS', 'DANGER', 'RIDE', 'UNDER', 'FIRST') if f' {k}:' in t2])
    # reading 3: two sets of 12, two last pages each
    rows = rd(HERE / 'overlap3_lead' / 'seats.csv'); E = Counter(); Hd = Counter()
    for r in rows:
        e, h = votes(f"/home/user/workspace/overlap_seats_3/seat_{int(r['seat']):02d}/answers.txt"); assert len(e) == 2 and len(h) == 2, (r['seat'], e, h)
        for i, k in enumerate(('last_1', 'last_2')):
            ways = r[k + '_ABCD'].split(); E[(r['set'], r[k + '_scene'], ways['ABCD'.index(e[i])])] += 1; Hd[(r['set'], r[k + '_scene'], ways['ABCD'.index(h[i])])] += 1
    tot = lambda C, way, scene=None: sum(n for (st, sc, w), n in C.items() if w == way and scene in (None, sc))
    t3 = open('/home/user/workspace/overlap_seats_3/seat_01/TASK.txt').read()
    out['reading_3'] = dict(seats=len(rows), votes=sum(E.values()), easiest={f'set {a} {b} way {c}': n for (a, b, c), n in sorted(E.items())}, hardest={f'set {a} {b} way {c}': n for (a, b, c), n in sorted(Hd.items())},
                            easiest_all={w: tot(E, w) for w in hp5.WAYS}, hardest_all={w: tot(Hd, w) for w in hp5.WAYS},
                            easiest_S1={w: tot(E, w, 'S1') for w in hp5.WAYS}, hardest_S1={w: tot(Hd, w, 'S1') for w in hp5.WAYS},
                            easiest_S3={w: tot(E, w, 'S3') for w in hp5.WAYS}, hardest_S3={w: tot(Hd, w, 'S3') for w in hp5.WAYS},
                            page_px={st: list(Image.open(f'/home/user/workspace/overlap_seats_3/pictures_{st}/picture_01.png').size) for st in (1, 2)},
                            asks=[k for k in ('ATTACKS', 'DANGER', 'RIDE', 'UNDER', 'FIRST') if f' {k}:' in t3])
    return out


def check_numbers(T):
    """Every number the page prints, against the counts above. A number that does not agree stops the run."""
    r1, r2, r3 = T['reading_1'], T['reading_2'], T['reading_3']; c = {}
    c['reading 1: 9 readers'] = (r1['seats'], 9); c['reading 1: one outline easiest 9 of 9'] = ((r1['easiest_by_way'].get('3', 0), r1['votes']), (9, 9))
    c['reading 1: computer size (page px)'] = (r1['page_px'], [1000, 944]); c['reading 1 asked'] = (r1['asks'], ['ATTACKS', 'DANGER', 'RIDE'])
    c['reading 2: 12 readers'] = (r2['seats'], 12); c['reading 2: whole outlines easiest 19 of 24'] = ((r2['way_1_easiest'], r2['votes']), (19, 24))
    c['reading 2: one outline hardest 23 of 24'] = (r2['way_3_hardest'], 23); c['reading 2: phone size (page px)'] = (r2['page_px'], [500, 472])
    c['reading 2 asked'] = (r2['asks'], ['DANGER', 'RIDE', 'UNDER', 'FIRST'])
    c['reading 3: 24 readers'] = (r3['seats'], 24); c['reading 3: whole outlines easiest 35 of 48'] = ((r3['easiest_all']['1c'], r3['votes']), (35, 48))
    c['reading 3: one outline hardest 40 of 48'] = (r3['hardest_all']['3'], 40); c['reading 3: in-between paints easiest 4 and 6 of 48'] = ((r3['easiest_all']['5'], r3['easiest_all']['5c']), (4, 6))
    c['reading 3: both sizes (page px)'] = (r3['page_px'], {1: [500, 472], 2: [1000, 944]}); c['reading 3 asked'] = (r3['asks'], ['DANGER', 'RIDE', 'UNDER', 'FIRST'])
    c['stress test: whole outlines easiest 14 of 24, hardest 6'] = ((r3['easiest_S1']['1c'], r3['hardest_S1']['1c'], sum(r3['easiest_S1'].values())), (14, 6, 24))
    c['stress test: one outline easiest 3, hardest 17'] = ((r3['easiest_S1']['3'], r3['hardest_S1']['3']), (3, 17))
    bad = {k: v for k, v in c.items() if json.dumps(v[0]) != json.dumps(v[1])}
    assert not bad, bad
    return {k: dict(counted=v[0], printed=v[1], agree=True) for k, v in c.items()}


# ------------------------------------------------------------------ the paintings, and the proof that they are the ones the readers saw
def paintings(F, rig):
    pages = rd(HERE / 'overlap3_lead' / 'pages.csv'); key = {r['scene']: r for r in rd(HERE / 'overlap3_lead' / 'key.csv')}
    P = {}; proof = {}; facts = {}
    for s in (3, 1):
        sc = o2.build(s, F, rig); ef = o2.edge_facts(sc); S = f'S{s}'
        full = {w: o3.paint(sc, rig, lambda c, m, w=w: hp5.paint_way(c, m, w))[0] for w in ('1c', '3')}
        assert full['1c'].shape == (H, W, 3)
        for w, other in (('1c', '3'), ('3', '1c')):
            for st in ((1, 2) if s == 3 else (1,)):
                r = next(q for q in pages if int(q['set']) == st and q['scene'] == S and q['way'] == w)
                lt = dict((int(b), a) for a, b in (q.split('=') for q in r['letters'].split())); L = [lt[e['mark']] for e in ef]
                theirs = np.asarray(Image.open(o3.PICS[st] / r['file']).convert('RGB')); strip = o3.SET[st]['strip']
                mine = np.asarray(o3.page(full[w], int(r['page']), ef, L, st)); wrong = np.asarray(o3.page(full[other], int(r['page']), ef, L, st))
                pic = hp4.half(full[w]) if st == 1 else full[w]
                d = np.any(theirs[strip:] != pic, axis=-1); ys, xs = np.nonzero(d)
                spots = np.array([o3.spot(e, st) for e in ef]); far = float(np.min(np.maximum(np.abs(xs[:, None] - spots[None, :, 0]), np.abs(ys[:, None] - spots[None, :, 1])), axis=1).max()) if len(xs) else 0.0
                rec = dict(file=f'pictures_{st}/{r["file"]}', page_built_from_this_painting_px_differing_from_the_file=hp5.differ(mine, theirs),
                           must_fail_page_built_from_the_other_way_px_differing=hp5.differ(wrong, theirs),
                           file_under_its_strip_px_differing_from_the_bare_painting=int(d.sum()), those_px_farthest_from_a_lettered_disk_centre_along_x_or_y=round(far, 1), half_side_of_the_square_a_disk_is_pasted_in=(o3.SET[st]['disk'] + 5) / 2,
                           painting_px=list(pic.shape[1::-1]))
                assert rec['page_built_from_this_painting_px_differing_from_the_file'] == 0 and rec['must_fail_page_built_from_the_other_way_px_differing'] > 300, rec
                assert far <= (o3.SET[st]['disk'] + 5) / 2 + 1, rec
                proof[f'{S} way {w} set {st}'] = rec
        P[s] = dict(full=full, half={w: hp4.half(full[w]) for w in full}, ef=ef, sc=sc)
        body = ov1.body_mask(sc, rig)[PAD:PAD + H, PAD:PAD + W]; P[s]['body'] = body
        bb = lambda m: [int(v) for v in (np.nonzero(m.any(0))[0].min(), np.nonzero(m.any(1))[0].min(), np.nonzero(m.any(0))[0].max(), np.nonzero(m.any(1))[0].max())]
        fps = {m['kind'] + str(i): m['fp'][PAD:PAD + H, PAD:PAD + W] for i, m in enumerate(sc['marks'])}
        facts[S] = dict(floor=key[S]['floor'], marks=int(key[S]['marks']), mark_list=key[S]['mark_list'], first_to_land=key[S]['first_name'], first_share=float(key[S]['first_share']),
                        rider_under=key[S]['under_names'], rider_bbox=bb(body), mark_bboxes={k: bb(v) for k, v in fps.items()},
                        most_washes_on_one_px=hp5.paint_way(sc['canvas'], [sc['marks'][i] for i in sc['order']], '1c')[1].get('most_washes_on_one_px'),
                        draw_order_soonest_last=key[S]['draw_order_soonest_last'], shares=[round(m['share'], 3) for m in sc['marks']])
        if s == 3:
            # the caption's claim: in the right-hand painting the small swing has no dark outline left, only its pale line
            ci = next(i for i, m in enumerate(sc['marks']) if m['kind'] == 'cone'); cm = sc['marks'][ci]; outer, pale, _ = hp5.boards.rings(cm['fp'])
            other = np.any([m['fp'] for i, m in enumerate(sc['marks']) if i != ci], axis=0); cut = lambda m: m[PAD:PAD + H, PAD:PAD + W]
            ring = cut(outer) & ~body; pl = cut(pale) & ~body
            fronts = cut(np.any([cv.dilate(np.uint8(m['tick'] > 0), hp5.EL) > 0 for i, m in enumerate(sc['marks']) if i != ci and m['tick'] is not None], axis=0))   # other marks' clock lines, with their dark surround
            dark = lambda a, m: int((a[m].max(axis=1) < 70).sum()); palec = lambda a, m: int(np.all(a[m] == np.array([255, 158, 181]), axis=1).sum())
            facts['small_swing_outline'] = dict(dark_ring_px_clear_of_the_rider=int(ring.sum()), of_those_outside_every_other_mark=int((cut(outer & ~other) & ~body).sum()),
                                                dark_px_on_the_ring_left_painting=dark(full['1c'], ring), dark_px_on_the_ring_right_painting=dark(full['3'], ring),
                                                of_those_where_another_attack_s_clock_line_crosses_the_ring=dark(full['3'], ring & fronts), dark_px_on_the_ring_right_painting_off_those_crossings=dark(full['3'], ring & ~fronts),
                                                pale_line_px_clear_of_the_rider=int(pl.sum()), pale_colour_px_on_it_left=palec(full['1c'], pl), pale_colour_px_on_it_right=palec(full['3'], pl), pale_line_width_px=3,
                                                must_fail_dark_px_on_the_disk_s_ring_right_painting=dark(full['3'], cut(hp5.boards.rings(next(m for m in sc['marks'] if m['kind'] == 'disk')['fp'])[0]) & ~body))
            q = facts['small_swing_outline']
            assert q['dark_ring_px_clear_of_the_rider'] > 500 and q['of_those_outside_every_other_mark'] == 0 and q['dark_px_on_the_ring_right_painting_off_those_crossings'] == 0 and q['dark_px_on_the_ring_right_painting'] < .05 * q['dark_ring_px_clear_of_the_rider'], q
            assert q['dark_px_on_the_ring_left_painting'] > .9 * q['dark_ring_px_clear_of_the_rider'] and q['pale_colour_px_on_it_right'] > .9 * q['pale_line_px_clear_of_the_rider'] and q['must_fail_dark_px_on_the_disk_s_ring_right_painting'] > 500, q
            x0, y0, w_, h_ = WIN['x0'], WIN['y0'], WIN['w'], WIN['h']; cross = fps['lane2'] & fps['disk0']
            inside = lambda m: int(m[y0:y0 + h_, x0:x0 + w_].sum()); held = {}
            for name, m in (('rider', body), ('cone', fps['cone1']), ('place where the lane crosses the disk', cross), ('disk', fps['disk0']), ('lane', fps['lane2'])):
                held[name] = dict(px=int(m.sum()), px_in_window=inside(m), whole=inside(m) == int(m.sum()), bbox=bb(m))
            assert held['rider']['whole'] and held['cone']['whole'] and held['place where the lane crosses the disk']['whole'] and held['disk']['whole']
            att = [(2 * e['attacker_x_half'] + .5, 2 * e['attacker_y_half'] + .5) for e in ef]
            facts['row_2_window'] = dict(**WIN, holds=held, lane_rows_cut_below=[y0 + h_, held['lane']['bbox'][3]],
                                         attackers_spots_full_px={e['name']: [round(a[0], 1), round(a[1], 1)] for e, a in zip(ef, att)},
                                         attackers_spots_in_window={e['name']: bool(x0 + 7 <= a[0] < x0 + w_ - 7 and y0 + 7 <= a[1] < y0 + h_ - 7) for e, a in zip(ef, att)})
    return P, proof, facts


# ------------------------------------------------------------------ the page
TITLE = 'Dusk Knight: when attacks overlap'
UNDER = 'Every attack keeps its whole outline. The one that lands soonest is drawn on top. A pile never gets darker than two attacks deep.'
COLS = ('Chosen: every attack keeps its whole outline.', 'Not chosen: one outline round everything.')
ROWS = [dict(head='A moment from the game, at phone size', sub=None,
             cap="An elite's swing inside a Sapper's blast, with a Charger's lane across. The small swing is the next attack to land. In the right-hand picture it has no dark outline left, only a thin pale line."),
        dict(head='The same moment at computer size (part of the screen)', sub=None, cap=None),
        dict(head='A stress test, not a moment from the game', sub='Five attacks at once on the first land, where the plan allows two, and a third in a set-piece. Phone size.',
             cap='This is where the chosen paint is heaviest. On this pile the readers called whole outlines easiest 14 times of 24 and hardest 6 times; one outline easiest 3 times and hardest 17 times.')]
FOOT_HEAD = 'How it was chosen'
FOOT = ['Reading 1: 9 readers, computer size. Asked: how many attacks, is he in danger, which way out. One outline called easiest 9 of 9.',
        'Reading 2: 12 readers, phone size. Asked also: which attacks cover him, and which lands first.\nWhole outlines called easiest 19 of 24; one outline hardest 23 of 24.',
        'Reading 3: 24 readers, both sizes, the same questions as Reading 2, four paints. Whole outlines as chosen called easiest 35 of 48;\none outline hardest 40 of 48. Two in-between paints: easiest 4 and 6 of 48.',
        'Reading 1 went the other way. It differed in several things: it did not ask which attacks cover him or which lands first,\nit showed three paints, and its attackers had no letters. Why the vote turned is not proven.',
        'The readers are AI readers. Each saw only a picture and the questions.',
        "Since Nov 30 an ordinary enemy's close swing or shot has no ground mark. Piles come from elites, bosses, charges, dives and blasts.",
        'Small cross: where an attacker stands.']


def wrap(text, f, room):
    """One line if it fits. If not: broken after the sentence (or the ';') that leaves the two lines nearest in length,
    both fitting; only if no such break exists, broken between words."""
    fits = lambda t: f.getbbox(t)[2] <= room - 2
    if fits(text): return [text]
    cuts = [m.end() for m in re.finditer(r'[.;:] ', text)]
    best = [(abs(f.getlength(text[:c]) - f.getlength(text[c:])), c) for c in cuts if fits(text[:c].strip()) and fits(text[c:].strip())]
    if best: c = min(best)[1]; return [text[:c].strip(), text[c:].strip()]
    words = text.split(); lines = []; cur = ''
    for w in words:
        t = (cur + ' ' + w).strip()
        if fits(t) or not cur: cur = t
        else: lines.append(cur); cur = w
    return lines + [cur]


def build(P, facts):
    items = []; pics = []; y = 14                                    # items: (text, font, x, y, room); pics: (name, array, x, y, crosses)

    def put(text, f, x, room, pitch, hang=0):
        nonlocal y
        for k, ln in enumerate(wrap(text, f, room - hang)): items.append((ln, f, x + (hang if k else 0), y, room - (hang if k else 0))); y += pitch

    put(TITLE, font(27, True), LEFT, PW - 2 * LEFT, 38)
    put(UNDER, font(17), LEFT, PW - 2 * LEFT, 23); y += 13
    yc = y
    for j, t in enumerate(COLS):
        y = yc; put(t, font(17, True), LEFT + j * (BW + GAP), BW, 23)
    y += 10; rows = []
    for i, R in enumerate(ROWS):
        if i: rules.append(y); y += 16
        y0 = y; put(R['head'], font(18, True), LEFT, PW - 2 * LEFT, 25)
        if R['sub']: put(R['sub'], font(17), LEFT, PW - 2 * LEFT, 23)
        y += 7; ytop = y
        for j, w in enumerate(('1c', '3')):
            if i == 1:
                a = P[3]['full'][w][WIN['y0']:WIN['y0'] + WIN['h'], WIN['x0']:WIN['x0'] + WIN['w']]
                cr = [(2 * e['attacker_x_half'] + .5 - WIN['x0'], 2 * e['attacker_y_half'] + .5 - WIN['y0']) for e in P[3]['ef']]
            else:
                s = 3 if i == 0 else 1; a = P[s]['half'][w]; cr = [(e['attacker_x_half'], e['attacker_y_half']) for e in P[s]['ef']]
            x = LEFT + j * (BW + GAP) + (BW - a.shape[1]) // 2
            pics.append((f'row {i + 1} {"left" if j == 0 else "right"}', a, x, y, cr, (3 if i < 2 else 1, w, 'window' if i == 1 else 'half')))
        y += a.shape[0] + 9; ycap = y
        if R['cap']: put(R['cap'], font(17), LEFT, PW - 2 * LEFT, 23)
        y += 12
        rows.append(dict(row=i + 1, heading=R['head'], y_range=[y0, y - 1], heading_y=y0, pictures_y=[ytop, ytop + a.shape[0] - 1], caption_y=[ycap, y - 13] if R['cap'] else None,
                         picture_px=list(a.shape[1::-1]), pictures_x=[[p[2], p[2] + a.shape[1] - 1] for p in pics[-2:]]))
    rules.append(y); y += 16; yf = y
    put(FOOT_HEAD, font(18, True), LEFT, PW - 2 * LEFT, 27)
    hg = round(font(17).getlength('Reading 1: '))
    for t in FOOT:                                                          # '\n' in a foot line: a break the lead set; the rest hangs under the first words
        for k, part in enumerate(t.split('\n')): put(part, font(17), LEFT + (hg if k else 0), PW - 2 * LEFT - (hg if k else 0), 24, hang=0 if k else hg)
    PH = y + 10
    im = Image.new('RGB', (PW, PH), BG); dr = ImageDraw.Draw(im)
    for yy in rules: dr.line([LEFT, yy, PW - LEFT, yy], fill='#55585e', width=1)
    fit = []; boxes = []
    for text, f, x, yy, room in items:
        dr.text((x, yy), text, font=f, fill=INK); b = dr.textbbox((x, yy), text, font=f)
        fit.append(dict(text=text, x=x, y=yy, drawn_width_px=b[2] - b[0], room_px=room, spare_px=x + room - b[2], rows=[b[1], b[3] - 1])); boxes.append(b)
        assert b[0] >= x - 2 and b[2] <= x + room and b[3] <= PH, text
    rects = [(x, yy, x + a.shape[1], yy + a.shape[0]) for _, a, x, yy, _, _ in pics]
    hit = lambda p, q: p[0] < q[2] and q[0] < p[2] and p[1] < q[3] and q[1] < p[3]
    under = [(fit[i]['text'], pics[k][0]) for i, b in enumerate(boxes) for k, r in enumerate(rects) if hit(b, r)]
    clash = [(fit[i]['text'], fit[k]['text']) for i in range(len(boxes)) for k in range(i) if hit(boxes[i], boxes[k])]
    assert not under and not clash, (under, clash)
    for _, a, x, yy, _, _ in pics: im.paste(Image.fromarray(a), (x, yy))
    # proof on the finished page, before the crosses: each picture's place holds its painting
    page0 = np.asarray(im).copy(); placed = {}
    for name, a, x, yy, _, (s, w, size) in pics:
        ref = (P[s]['half'][w] if size == 'half' else P[s]['full'][w][WIN['y0']:WIN['y0'] + WIN['h'], WIN['x0']:WIN['x0'] + WIN['w']])
        other = (P[s]['half'] if size == 'half' else {k: v[WIN['y0']:WIN['y0'] + WIN['h'], WIN['x0']:WIN['x0'] + WIN['w']] for k, v in P[s]['full'].items()})['3' if w == '1c' else '1c']
        got = page0[yy:yy + a.shape[0], x:x + a.shape[1]]
        placed[name] = dict(scene=f'S{s}', way=w, size='half size, whole' if size == 'half' else 'one to one, window', px=list(a.shape[1::-1]), at=[x, yy],
                            px_differing_from_reading_3s_painting=hp5.differ(got, ref), must_fail_px_differing_from_the_other_way=hp5.differ(got, other))
        assert placed[name]['px_differing_from_reading_3s_painting'] == 0 and placed[name]['must_fail_px_differing_from_the_other_way'] > 300
    # the crosses, after any reduction: the same arm in every row
    crosses = []
    for name, a, x, yy, cr, (s, w, size) in pics:
        arr = np.asarray(im.crop((x, yy, x + a.shape[1], yy + a.shape[0]))).copy(); k = 2 if size == 'half' else 1
        body = P[s]['body']; b = body.reshape(H // 2, 2, W // 2, 2).any((1, 3)) if size == 'half' else body[WIN['y0']:WIN['y0'] + WIN['h'], WIN['x0']:WIN['x0'] + WIN['w']]
        for e, (cx, cy) in zip(P[s]['ef'], cr):
            before = arr.copy(); hp.cross(arr, (cx, cy), arm=ARM); ch = np.any(arr != before, axis=-1)
            rec = dict(picture=name, attacker=e['name'], at_in_picture=[round(cx), round(cy)], at_on_page=[x + round(cx), yy + round(cy)])
            if ch.any():
                ys, xs = np.nonzero(ch); rec.update(span_px=[int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)], px_changed=int(ch.sum()), px_on_the_rider=int((ch & b).sum()),
                                                    whole=bool(ARM + 3 <= round(cx) < a.shape[1] - ARM - 3 and ARM + 3 <= round(cy) < a.shape[0] - ARM - 3))
            else: rec.update(span_px=None, px_changed=0, px_on_the_rider=0, whole=False)
            crosses.append(rec)
        im.paste(Image.fromarray(arr), (x, yy))
    whole = [c for c in crosses if c['whole']]; assert {tuple(c['span_px']) for c in whole} == {(2 * ARM + 3, 2 * ARM + 3)}, {tuple(c['span_px']) for c in whole}
    final = np.asarray(im); outside = np.ones(final.shape[:2], bool)
    for r in rects: outside[r[1]:r[3], r[0]:r[2]] = False
    assert not np.any(final[outside] != page0[outside])                     # no cross spills onto the page's ground
    im.save(HERE / 'brandon_overlap_paint.jpg', quality=93, subsampling=0); im.save('/tmp/brandon_overlap_lossless.png')
    back = np.asarray(Image.open(HERE / 'brandon_overlap_paint.jpg').convert('RGB')).astype(int)
    words = [TITLE, UNDER, *COLS, *[v for R in ROWS for v in (R['head'], R['sub'], R['cap']) if v], FOOT_HEAD, *FOOT]
    banned = [w for w in words if re.search(r'\b(1c|5c|S[1-4]|LA\d|way \d|W[0-2])\b', w)]; assert not banned, banned
    return dict(file='brandon_overlap_paint.jpg', size_px=[PW, PH], megapixels=round(PW * PH / 1e6, 3), cells_x=[LEFT, LEFT + BW + GAP], cell_width=BW,
                jpeg_quality=93, jpeg_largest_channel_error=int(np.abs(back - final.astype(int)).max()), jpeg_mean_channel_error=round(float(np.abs(back - final.astype(int)).mean()), 3),
                head_y_range=[0, rows[0]['y_range'][0] - 1], rows=rows, rules_y=rules, foot_y_range=[yf, PH - 1],
                pictures=placed, crosses=crosses, cross_arm=ARM, cross_span_px_of_every_whole_cross=[2 * ARM + 3, 2 * ARM + 3],
                crosses_cut_or_missing=[c for c in crosses if not c['whole']],
                text_lines=fit, least_spare_px=min(f['spare_px'] for f in fit), lines_under_a_picture=under, lines_on_each_other=clash, words=words)


rules = []

if __name__ == '__main__':
    cv.setNumThreads(2)
    T = tallies(); print('VOTES COUNTED FROM THE SEATS', json.dumps(T, indent=1))
    C = check_numbers(T); print('NUMBERS PRINTED ON THE PAGE', json.dumps(C, indent=1))
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']
    P, proof, facts = paintings(F, rig)
    print('PAINTINGS AGAINST THE FILES THE READERS SAW', json.dumps(proof, indent=1)); print('SCENES', json.dumps(facts, indent=1))
    info = build(P, facts); print('PAGE', json.dumps(info, indent=1, default=float))
    p = HERE / 'numbers.json'; num = json.load(open(p)) if p.exists() else {}
    num['brandon_overlap'] = dict(votes=T, numbers_printed=C, paintings_against_the_readers_files=proof, scenes=facts, page=info)
    json.dump(num, open(p, 'w'), indent=1, default=float)
