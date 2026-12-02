#!/usr/bin/env python3
"""Reading 3 of the overlap paint (ORDER-6 part A): reading 2's four scenes and questions, four ways, two picture sets
made from the same one to one paintings, 24 fresh seats.

  nice python3 honest_paint_5/overlap3.py > honest_paint_5/overlap3_run.log     (from the builder folder)
  nice python3 honest_paint_5/overlap3.py --probe                               (proofs and numbers only; writes nothing)

Writes honest_paint_5/overlap3_lead/ and the neutral folder /home/user/workspace/overlap_seats_3/ (pictures_1/, pictures_2/,
seat_01 .. seat_24 with TASK.txt only). It REFUSES to run if any seat already holds an answers.txt.
By code, no generator call. Painted at 96.4 px per L. Reads (never writes) reading 2's key, pages and pictures.

Ways, the order's list: 1 = 1c, 2 = 5, 3 = 5c, 4 = 3 (hp5.paint_way). Scenes, marks, fronts, rider: overlap2.build, unchanged.
Set 1: the picture reduced by an exact 2 x 2 average (hp4.half), 22 px number strip, 20 px lettered disks: reading 2's page.
Set 2: the picture as painted, 44 px number strip, 40 px lettered disks.
"""
import sys, csv, json, math, random, re
from pathlib import Path
import numpy as np, cv2 as cv
from PIL import Image, ImageDraw
sys.path.insert(0, str(Path(__file__).resolve().parent))
import hp5
from hp5 import hp4, hp3, hp2, boards, hp, mk, PPL, DT, font, INK, BG, WAYS
import overlap2 as o2                       # reading 2's builder (imported, never run): build, PROG, edge_facts, lay_disk, TASK
from overlap2 import ov1, W, H, PAD
from overlap import NAME

HERE = hp5.HERE; LD = HERE / 'overlap3_lead'; SEATS = Path('/home/user/workspace/overlap_seats_3')
PICS = {1: SEATS / 'pictures_1', 2: SEATS / 'pictures_2'}
SEED = {1: 2026113061, 2: 2026113062}; assert o2.SEED not in SEED.values()
NSEAT = 24; PER = 12
SET = {1: dict(strip=o2.STRIP, disk=o2.DISK, numf=16, letf=14, numxy=(6, 1), head=30, headf=22, G=8),
       2: dict(strip=2 * o2.STRIP, disk=2 * o2.DISK, numf=32, letf=28, numxy=(12, 2), head=60, headf=44, G=8)}
PW, PH = 360, 520                           # set 2's last pages: every panel this crop, one to one; four side by side
R2 = hp4.HERE / 'overlap2_lead'; R2PICS = Path('/home/user/workspace/overlap_seats_2/pictures')
VOTE = 'For each answer `EASIEST: A|B|C|D` and `HARDEST: A|B|C|D`, the one you would find easiest and hardest to read in the middle of play, and one line `WHY:`.'
TASK = o2.TASK.replace(' to read in the middle of play on a phone, and one line `WHY:`.', ' to read in the middle of play, and one line `WHY:`.')
assert VOTE in TASK and TASK != o2.TASK and len(o2.TASK) - len(TASK) == len(' on a phone') and 'phone' not in TASK


def lay_disk(im, xy, letter=None, disk=20, letf=14):
    """o2.lay_disk with the disk's width and the letter's size open (proved equal to it at 20 and 14)."""
    S = 4; r = disk / 2; x0, y0 = int(math.floor(xy[0] - r - 2)), int(math.floor(xy[1] - r - 2)); n = disk + 5
    a = Image.new('L', (n * S, n * S), 0); cx, cy = (xy[0] - x0 + .5) * S, (xy[1] - y0 + .5) * S
    ImageDraw.Draw(a).ellipse([cx - r * S, cy - r * S, cx + r * S, cy + r * S], fill=255)
    im.paste(Image.new('RGB', (n, n), (24, 25, 28)), (x0, y0), a.resize((n, n), Image.LANCZOS))
    if letter: ImageDraw.Draw(im).text((xy[0] + .5, xy[1] + .5), letter, font=font(letf, True), fill='#ffffff', anchor='mm')


def paint(sc, rig, fn):
    """Full size, the rider on, the visible window."""
    ms = [sc['marks'][i] for i in sc['order']]; img, info = fn(sc['canvas'], ms)
    hp.put_rider(img, sc['P'], rig); return img[PAD:PAD + H, PAD:PAD + W].copy(), info


def page(img, n, ef, letters, st):
    """One numbered page of a set: st 1 reduces the picture, st 2 leaves it as painted."""
    c = SET[st]; pic = hp4.half(img) if st == 1 else img; h, w = pic.shape[:2]
    pg = Image.new('RGB', (w, h + c['strip']), BG); pg.paste(Image.fromarray(pic), (0, c['strip']))
    ImageDraw.Draw(pg).text(c['numxy'], str(n), font=font(c['numf'], True), fill=INK)
    for e, L_ in zip(ef, letters): lay_disk(pg, spot(e, st, c['strip']), L_, c['disk'], c['letf'])
    return pg


def spot(e, st, dy=0.0, x0=0.0, y0=0.0):
    """The attacker's spot on a picture of set st (pixel centres at whole numbers), less a crop's corner given at full size."""
    x, y = e['attacker_x_half'], e['attacker_y_half']
    return (x - x0 / 2, y - y0 / 2 + dy) if st == 1 else (2 * x + .5 - x0, 2 * y + .5 - y0 + dy)


def task_text(k, st, pages, f1, f2):
    top = 'Your four pictures, in this order (the number is in the dark strip at the top of each picture):\n'
    top += ''.join(f'  {n}: {PICS[st]}/picture_{n:02d}.png\n' for n in pages)
    top += f'Your two last pictures, in this order:\n  {PICS[st]}/{f1}\n  {PICS[st]}/{f2}\nYour own folder (write answers.txt here):\n  {SEATS}/seat_{k:02d}/\n\n'
    return top + TASK


def main(probe=False):
    cv.setNumThreads(2)
    if not probe and SEATS.exists() and any(SEATS.rglob('answers.txt')):
        sys.exit('REFUSED: a seat already holds answers.txt; the pictures are not rewritten.')
    pm = hp2.prove_measure(); pr = ov1.prove_rays(); pe = o2.prove_edge_facts()
    F = hp3.floors(); rig = hp2.LC.rigs()['KN1-1']; p4 = hp4.prove(F); p5 = hp5.prove_single(F)
    t = Image.new('RGB', (80, 60), (90, 120, 60)); t2 = t.copy(); o2.lay_disk(t, (33.5, 27.0), 'C'); lay_disk(t2, (33.5, 27.0), 'C', 20, 14)
    assert t.tobytes() == t2.tobytes(); t3 = t.copy(); lay_disk(t3, (33.5, 27.0), 'C', 40, 28); assert t3.tobytes() != t.tobytes()
    for n_, v in (('MEASURE', pm), ('RAYS (key)', pr), ('EDGE FACTS (key)', pe), ('FRONTS, LAYERED PAINT, HALVING (reading 2)', p4), ('CAP AND THINNED LINE ON DUMMIES', p5)):
        print('PROOF OF THE', n_, json.dumps(v, indent=1))
    old = {r['scene']: r for r in csv.DictReader(open(R2 / 'key.csv', encoding='utf-8-sig'))}
    oldp = list(csv.DictReader(open(R2 / 'pages.csv', encoding='utf-8-sig')))
    built = {}; rows = []; mrows = []; full = {}; info = {}; proofs = {}; counts = {}
    for s in ov1.SCENES:
        sc = o2.build(s, F, rig); rec, per, x = ov1.measure(sc, rig); ov1.check(sc, rec, x); ef = o2.edge_facts(sc)
        shares = [m['share'] for m in sc['marks']]; first = int(np.argmax(shares)); lead = shares[first] - sorted(shares)[-2]
        under = [e['mark'] for e in ef if e['holds_pivot'] == 'yes']
        rec.update(under_marks=' '.join(map(str, under)) or 'none', under_names=' + '.join(NAME[sc['marks'][i]['kind']] for i in under) or 'none',
                   first_mark=first, first_name=NAME[sc['marks'][first]['kind']], first_share=round(shares[first], 3), first_lead_over_next_share=round(lead, 3),
                   draw_order_soonest_last=' '.join(map(str, sc['order'])))
        close = [e for e in ef if .30 <= abs(e['pivot_to_own_edge_L']) <= .45 and e['nearest_edge_runs_inside_union'] == 'yes']
        rec['close_inner_edge'] = '; '.join(f"{e['name']} {e['pivot_to_own_edge_L']:+.3f} L" for e in close) or 'none'
        # the scene is reading 2's in every number: every column of its key.csv, and every row of its marks.csv
        bad = [k for k in rec if k in old[rec['scene']] and str(rec[k]) != old[rec['scene']][k]]; assert not bad and len(rec) >= 60, (rec['scene'], bad)
        for e in ef: mrows.append(dict(scene=rec['scene'], **e))
        built[s] = (sc, rec, x, ef); rows.append(rec)
        # ---- the paintings and the order's proofs
        S = f'S{s}'; ms = [sc['marks'][i] for i in sc['order']]
        for w in WAYS: full[(s, w)], info[f'{S}_way_{w}'] = paint(sc, rig, lambda c, m, w=w: hp5.paint_way(c, m, w))
        r2w1 = o2.render(sc, 1, rig)[0]; r2w3 = o2.render(sc, 3, rig)[0]                      # reading 2's own code, run now
        c99 = paint(sc, rig, lambda c, m: hp5.paint5(c, m, 99))[0]; k6 = paint(sc, rig, lambda c, m: hp5.paint5(c, m, 2, 6))[0]
        raw = {w: hp5.paint_way(sc['canvas'], ms, w)[0] for w in ('1c', '5', '5c')}; raw1 = hp4.stacked(sc['canvas'], ms)[0]
        d2 = int(sum(int((boards.rings(m['fp'])[2] & (m['decor'] == 2)).sum()) for m in ms if m['decor'] is not None))
        pf = dict(cap_99_vs_reading_2_way_1_px=hp5.differ(c99, r2w1), cap_99_bytes_equal=c99.tobytes() == r2w1.tobytes(),
                  way_5_with_6_px_kept_vs_1c_px=hp5.differ(k6, full[(s, '1c')]), kept_6_bytes_equal=k6.tobytes() == full[(s, '1c')].tobytes(),
                  way_3_vs_reading_2_way_3_px=hp5.differ(full[(s, '3')], r2w3), way_3_bytes_equal=full[(s, '3')].tobytes() == r2w3.tobytes(),
                  must_fail_1c_vs_way_3_px=hp5.differ(full[(s, '1c')], full[(s, '3')]), marking_2_px_painted=d2)
        assert pf['cap_99_bytes_equal'] and pf['kept_6_bytes_equal'] and pf['way_3_bytes_equal'] and pf['must_fail_1c_vs_way_3_px'] > 1000, (S, pf)
        proofs[S] = pf
        hf = lambda a: hp4.half(a)
        counts[S] = {'1c_vs_reading_2_way_1': dict(window_with_rider=hp5.differ(full[(s, '1c')], r2w1), whole_canvas_no_rider=hp5.differ(raw['1c'], raw1), reduced_picture=hp5.differ(hf(full[(s, '1c')]), hf(r2w1))),
                     '5_vs_1c': dict(window_with_rider=hp5.differ(full[(s, '5')], full[(s, '1c')]), whole_canvas_no_rider=hp5.differ(raw['5'], raw['1c']), reduced_picture=hp5.differ(hf(full[(s, '5')]), hf(full[(s, '1c')]))),
                     '5c_vs_5': dict(window_with_rider=hp5.differ(full[(s, '5c')], full[(s, '5')]), whole_canvas_no_rider=hp5.differ(raw['5c'], raw['5']), reduced_picture=hp5.differ(hf(full[(s, '5c')]), hf(full[(s, '5')])))}
        print(S, rec['floor'], '| danger', rec['danger_right_answer'], '| ride', rec['right_ride_answers'], rec['shortest_L'], 'L | UNDER', rec['under_names'], '| FIRST', rec['first_name'], rec['first_share'],
              '| key equals reading 2 in', sum(k in old[rec['scene']] for k in rec), 'columns')
        print('   PROOFS', pf); print('   PIXELS DIFFERING', counts[S]); print('   PAINT', {w: info[f'{S}_way_{w}'] for w in WAYS})
    oldm = list(csv.DictReader(open(R2 / 'marks.csv', encoding='utf-8-sig')))
    assert len(oldm) == len(mrows) and all(str(v) == o[k] for m, o in zip(mrows, oldm) for k, v in m.items()), 'marks differ from reading 2'
    # reading 2's own pages, rebuilt through this file's page() from cap 99 and from way 3, against the files its seats read
    chain = {}
    for r in oldp:
        if r['way'] not in ('1', '3'): continue
        s = int(r['scene'][1]); sc, rec, x, ef = built[s]
        img = paint(sc, rig, lambda c, m: hp5.paint5(c, m, 99))[0] if r['way'] == '1' else full[(s, '3')]
        lt = dict((int(b), a) for a, b in (q.split('=') for q in r['letters'].split()))
        mine = np.asarray(page(img, int(r['page']), ef, [lt[e['mark']] for e in ef], 1)); theirs = np.asarray(Image.open(R2PICS / r['file']).convert('RGB'))
        chain[f"{r['scene']}_way_{r['way']}_{r['file']}"] = hp5.differ(mine, theirs) if mine.shape == theirs.shape else -1
    them = np.asarray(Image.open(R2PICS / next(r['file'] for r in oldp if r['scene'] == 'S1' and r['way'] == '1')).convert('RGB'))
    r1 = next(r for r in oldp if r['scene'] == 'S1' and r['way'] == '1'); lt = dict((int(b), a) for a, b in (q.split('=') for q in r1['letters'].split()))
    mf = hp5.differ(np.asarray(page(full[(1, '1c')], int(r1['page']), built[1][3], [lt[e['mark']] for e in built[1][3]], 1)), them)
    print('READING 2 PAGES REBUILT (px differing from the file its seats read):', chain, '| must-fail, S1 painted 1c against its way 1 page:', mf)
    assert len(chain) == 8 and set(chain.values()) == {0} and mf > 500
    if probe: return
    # ---- pages: two sets, each its own seed; no (scene, way) keeps its number or any of its letters from set 1 to set 2
    cells = [(s, w) for s in ov1.SCENES for w in WAYS]; page_of = {}; letters = {}; tries = {}
    for st in (1, 2):
        rnd = random.Random(SEED[st]); n_try = 0
        while True:
            order = cells[:]; rnd.shuffle(order); po = {c: i + 1 for i, c in enumerate(order)}; n_try += 1
            if st == 1 or all(po[c] != page_of[1][c] for c in cells): break
        page_of[st] = po; letters[st] = {}; tries[st] = dict(page_order_draws=n_try, letter_draws=0)
        for c in cells:
            rl = random.Random(SEED[st] * 100 + po[c]); n_ = len(built[c[0]][0]['marks'])
            while True:
                L = list('ABCDE'[:n_]); rl.shuffle(L); tries[st]['letter_draws'] += 1
                if st == 1 or all(a != b for a, b in zip(L, letters[1][c])): break
            letters[st][c] = L                                                             # L[i] = the letter of mark i on this page
    assert all(page_of[1][c] != page_of[2][c] and all(a != b for a, b in zip(letters[1][c], letters[2][c])) for c in cells)
    for d_ in (LD, *PICS.values()): d_.mkdir(parents=True, exist_ok=True)
    for f in [f for d_ in PICS.values() for f in d_.glob('*.png')] + list(LD.glob('overlay_*')): f.unlink()
    prow = []; overlaps = {}; sizes = {}
    for st in (1, 2):
        c_ = SET[st]
        for (s, w) in cells:
            sc, rec, x, ef = built[s]; n = page_of[st][(s, w)]; L = letters[st][(s, w)]
            pg = page(full[(s, w)], n, ef, L, st); pg.save(PICS[st] / f'picture_{n:02d}.png', optimize=True); sizes.setdefault(st, set()).add(pg.size)
            prow.append(dict(set=st, page=n, scene=f'S{s}', way=w, way_number=WAYS.index(w) + 1, file=f'picture_{n:02d}.png', letters=' '.join(f'{a}={e["mark"]}' for e, a in zip(ef, L)),
                             letter_names='; '.join(f'{a} {e["name"]}' for e, a in sorted(zip(ef, L), key=lambda t_: t_[1])),
                             under_letters=''.join(sorted(L[i] for i in map(int, rec['under_marks'].split()))) if rec['under_marks'] != 'none' else 'none', first_letter=L[rec['first_mark']]))
        for s in ov1.SCENES:           # how the lettered disks sit: apart, inside the picture, and how much of the rider they hide
            sc, rec, x, ef = built[s]; pts = np.array([spot(e, st) for e in ef]); D = c_['disk']; k = 2 if st == 1 else 1; hh, ww = H // k, W // k
            dmin = min(float(np.hypot(*(pts[i] - pts[j]))) for i in range(len(pts)) for j in range(i)); assert dmin >= D + 2 * (3 - k), (s, dmin)
            assert (pts[:, 0] >= D).all() and (pts[:, 0] <= ww - D).all() and (pts[:, 1] >= D).all() and (pts[:, 1] <= hh - D).all(), (s, pts)
            body = ov1.body_mask(sc, rig)[PAD:PAD + H, PAD:PAD + W]; b = body.reshape(hh, k, ww, k).any((1, 3)); yy, xx = np.mgrid[:hh, :ww]
            cov = [int((b & ((xx - px) ** 2 + (yy - py) ** 2 <= (D / 2) ** 2)).sum()) for px, py in pts]
            overlaps[f'set_{st}_S{s}'] = dict(nearest_two_disks_px=round(dmin, 1), rider_px=int(b.sum()), rider_px_under_each_disk=cov); print(f'set {st} S{s} lettered disks:', overlaps[f'set_{st}_S{s}'])
    assert sizes == {1: {(W // 2, H // 2 + SET[1]['strip'])}, 2: {(W, H + SET[2]['strip'])}}, sizes
    # ---- the last pages: S1 and S3, the four ways side by side, four rotations each
    rot = lambda r: [WAYS[(r + j) % 4] for j in range(4)]; lastfile = {}; crops = {}; lastsize = {}
    for which, s in ((0, 1), (1, 3)):
        sc, rec, x, ef = built[s]; cnt = np.sum([m['fp'] for m in sc['marks']], axis=0)[PAD:PAD + H, PAD:PAD + W]
        body = ov1.body_mask(sc, rig)[PAD:PAD + H, PAD:PAD + W]; ys, xs = np.nonzero((cnt >= 2) | body)
        need = (int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max()))
        for st in (1, 2):
            c_ = SET[st]
            if st == 1: x0, y0 = o2.LAST[s]; cw, ch = o2.LW, o2.LH
            else: cw, ch = PW, PH; x0 = (need[0] + need[2] + 1 - cw) // 2; y0 = (need[1] + need[3] + 1 - ch) // 2
            assert 0 <= x0 and x0 + cw <= W and 0 <= y0 and y0 + ch <= H
            assert x0 <= need[0] and need[2] < x0 + cw and y0 <= need[1] and need[3] < y0 + ch, (s, st, need)
            crops[f'set_{st}_S{s}'] = dict(crop_x0=x0, crop_y0=y0, crop_w=cw, crop_h=ch, rider_and_every_px_under_two_marks_span=need,
                                           clear_px_left_top_right_bottom=[need[0] - x0, need[1] - y0, x0 + cw - 1 - need[2], y0 + ch - 1 - need[3]])
            pw, ph = (cw // 2, ch // 2) if st == 1 else (cw, ch)
            for r in range(4):
                im = Image.new('RGB', (4 * pw + 3 * c_['G'], ph + c_['head']), BG); d = ImageDraw.Draw(im)
                for j, w in enumerate(rot(r)):
                    cr = full[(s, w)][y0:y0 + ch, x0:x0 + cw]; panel = Image.fromarray(hp4.half(cr) if st == 1 else cr)
                    for e in ef:
                        px, py = spot(e, st, 0, x0, y0)
                        if c_['disk'] / 2 <= px <= pw - c_['disk'] / 2 and c_['disk'] / 2 <= py <= ph - c_['disk'] / 2: lay_disk(panel, (px, py), None, c_['disk'])
                    im.paste(panel, (j * (pw + c_['G']), c_['head'])); d.text((j * (pw + c_['G']) + c_['G'] * (1 if st == 1 else 2), 2 if st == 1 else 4), 'ABCD'[j], font=font(c_['headf'], True), fill=INK)
                name = f'last_picture_{which * 4 + r + 1}.png'; im.save(PICS[st] / name, optimize=True); lastfile[(st, s, r)] = (name, rot(r)); lastsize[st] = im.size
    print('LAST PAGES', crops, lastsize)
    assert lastsize[1] == (1464, 430) and lastsize[2][0] * lastsize[2][1] <= 1100000 and max(lastsize[2]) <= 1500
    # ---- seats
    seats = []
    for q in range(1, NSEAT + 1):
        st = 1 if q <= PER else 2; k = q if st == 1 else q - PER; sd = SEATS / f'seat_{q:02d}'; sd.mkdir(exist_ok=True)
        for f in sd.iterdir(): f.unlink()
        sord = [1, 2, 3, 4]; rk = random.Random(SEED[st] + k); rk.shuffle(sord)
        while any(z['scene_order'] == ' '.join(f'S{s}' for s in sord) for z in seats if z['set'] == st and (k - z['k']) % 4 == 0): rk.shuffle(sord)   # seats that read the same pages never read them in the same order
        ways = [WAYS[(k + s) % 4] for s in sord]; pages = [page_of[st][(s, w)] for s, w in zip(sord, ways)]
        (f1, r1), (f2, r2) = lastfile[(st, 1, (k - 1) % 4)], lastfile[(st, 3, (k + 1) % 4)]
        seats.append(dict(seat=q, set=st, k=k, scene_order=' '.join(f'S{s}' for s in sord), ways=' '.join(ways), pages=' '.join(map(str, pages)),
                          last_1=f1, last_1_scene='S1', last_1_ABCD=' '.join(r1), last_2=f2, last_2_scene='S3', last_2_ABCD=' '.join(r2)))
        (sd / 'TASK.txt').write_text(task_text(q, st, pages, f1, f2))
    for st in (1, 2):                  # the design, counted, each set apart
        reads = {c: 0 for c in cells}; rots = {(n, r): 0 for n in (1, 2) for r in range(4)}
        for r in (z for z in seats if z['set'] == st):
            assert sorted(r['ways'].split()) == sorted(WAYS) and r['last_1_ABCD'] != r['last_2_ABCD']
            for sn, w in zip(r['scene_order'].split(), r['ways'].split()): reads[(int(sn[1]), w)] += 1
            rots[(1, WAYS.index(r['last_1_ABCD'].split()[0]))] += 1; rots[(2, WAYS.index(r['last_2_ABCD'].split()[0]))] += 1
        assert set(reads.values()) == {3} and set(rots.values()) == {3}
    # reading 2's plan, seat for seat: the same way numbers and the same rotations for the k-th seat
    old_s = {int(r['seat']): r for r in csv.DictReader(open(R2 / 'seats.csv', encoding='utf-8-sig'))}
    for z in seats:
        o = old_s[z['k']]; mine = {f'S{s}': WAYS.index(w) + 1 for s, w in zip(map(lambda t_: int(t_[1]), z['scene_order'].split()), z['ways'].split())}
        theirs = dict(zip(o['scene_order'].split(), map(int, o['ways'].split())))
        assert mine == theirs and [WAYS.index(w) + 1 for w in z['last_1_ABCD'].split()] == list(map(int, o['last_1_ABCD'].split())) and [WAYS.index(w) + 1 for w in z['last_2_ABCD'].split()] == list(map(int, o['last_2_ABCD'].split())), z
    # ---- what a seat can see: names and words
    names = sorted(str(p.relative_to(SEATS)) for p in SEATS.rglob('*')); texts = {p: p.read_text() for p in SEATS.rglob('TASK.txt')}
    assert len(texts) == NSEAT and all(sorted(f.name for f in (SEATS / f'seat_{q:02d}').iterdir()) == ['TASK.txt'] for q in range(1, NSEAT + 1))
    assert sorted(p.name for p in SEATS.iterdir()) == ['pictures_1', 'pictures_2'] + [f'seat_{q:02d}' for q in range(1, NSEAT + 1)]
    banned = ['half', 'full', 'phone', 'computer', 'desktop', 'mobile', 'screen', '1c', '5c', 'cap', 'stack', 'layer', 'thin', 'wash', 'rim', 'px', 'pixel', 'reduc', 'one to one', '1:1', 'seed', 'reading', 'set']
    hit = lambda b, t_: re.search(r'(?<![a-z0-9])' + re.escape(b), t_.lower()) is not None        # at the start of a word ("player" and "nothing" are reading 2's words and are not hits)
    assert hit('layer', 'a layer') and not hit('layer', 'a player') and hit('5c', 'way_5c') and hit('half', 'x_half_y')
    hits = sorted({(b, 'name' if isinstance(src, str) else 'TASK.txt') for b in banned for src in names + list(texts) if hit(b, src if isinstance(src, str) else texts[src])})
    nums = sorted({m for t_ in texts.values() for m in re.findall(r'\d{3,}', t_)})
    print('WORDS A SEAT CAN SEE: banned words found:', hits, '| numbers of three digits or more in any TASK.txt:', nums, '| files and folders:', len(names))
    assert not hits and not nums
    body = lambda t_: t_.split('\n\n', 1)[1]
    assert all(body(t_) == TASK for t_ in texts.values()) and all(Image.open(p).info == {} or set(Image.open(p).info) <= {'dpi'} for d_ in PICS.values() for p in d_.glob('*.png'))
    # ---- lead files
    def dump(name, rs):
        with open(LD / name, 'w', newline='') as f:
            cols = list(dict.fromkeys(k for r in rs for k in r)); w = csv.DictWriter(f, fieldnames=cols, restval=''); w.writeheader(); w.writerows(rs)
    prow.sort(key=lambda r: (r['set'], r['page']))
    dump('key.csv', rows); dump('marks.csv', mrows); dump('pages.csv', prow); dump('seats.csv', seats)
    for s in ov1.SCENES:
        sc, rec, x, ef = built[s]; ov = Image.fromarray(ov1.lead_overlay(sc, full[(s, '1c')], rec, x)); d = ImageDraw.Draw(ov)
        for e in ef:
            ax, ay = spot(e, 2)
            d.text((ax + 14, ay - 8), f"mark {e['mark']} {e['name']} share {e['share']} edge {e['pivot_to_own_edge_L']:+.2f} L", font=font(13, True), fill='#ffffff', stroke_width=2, stroke_fill='#000000')
        ov.convert('RGB').save(LD / f'overlay_S{s}_way_1c.jpg', quality=90)
    json.dump(dict(proof_of_measure=pm, proof_of_rays=pr, proof_of_edge_facts=pe, proof_of_reading_2_paint=p4, proof_of_cap_and_thinned_line_on_dummies=p5,
                   proofs_by_scene=proofs, pixels_differing_by_scene=counts, reading_2_pages_rebuilt_px_differing=chain, reading_2_must_fail_px=mf,
                   seeds=SEED, reading_2_seed=o2.SEED, draws=tries, ways_in_list_order=WAYS, progress=o2.PROG, scenes=rows, marks=mrows, pages=prow, seats=seats, paint_counts=info,
                   lettered_disks=overlaps, page_px={st: sorted(sizes[st])[0] for st in sizes}, last_page_px=lastsize, last_page_crops=crops,
                   every_way_of_every_scene_read_by_three_seats_in_each_set=True, every_rotation_used_by_three_seats_in_each_set=True,
                   banned_words_found=hits, vote_sentence=VOTE), open(LD / 'numbers.json', 'w'), indent=1, default=lambda o_: o_.item() if hasattr(o_, 'item') else str(o_))
    for r in prow: print('PAGE', r)
    for r in seats: print('SEAT', r)


if __name__ == '__main__':
    main(probe='--probe' in sys.argv)
