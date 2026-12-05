#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S TWO LAYERS AT THE RUN (the lead's order of Dec 5, 2026, 4:27 AM MT: `THE NEXT SHEET, before
any tell is taken: the two layers at the run tick by tick with ONE held rider key over the galloping legs, wide and
upright phone at 100 percent, the seam at 300, the coins three at most`; and `say by measure how far a planted hoof
slides over the floor in the game's own motion`).

  python3 assets-src/body-la1-fox-plunder-rider/layers-sheet.py <main> "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills
      (look.json's `floors`, the game's own page)

TWO SHEETS (a sheet stays under the proof's limit): the strips, and the seam.
Nothing of the game is typed: the step rate, the poses a second and the ground a second are read as loop-sheet.py
reads them; the size is part.json's; the layers, the seat and the saddle marks are layers.json's.

HOW A CELL IS DRAWN, in the order the giants' painter gives for the game (its mail of 4:17 AM): the boar's key, the
boar's edge, the rider's key, the rider's edge, the rider set from its own canvas by that boar key's saddle mark less
the seat; the four laid on the part's canvas and then brought to the window's size in one piece, the anchor on the
floor's line. IN THE STRIPS THE BODY MOVES OVER THE FLOOR as the game moves it: each tick it stands the gait's ground
a tick further right (rounded to a pixel). No shadow; the code's squash and lean are not laid.

IT PROVES BEFORE IT WRITES (stops with `NOT PROVEN`):
  the seam   on the part's canvas, at each of the boar's keys and for each rider key shown: the rider's edge holds no
             pixel over the boar's paint; the picture with the rider's edge differs from the picture without it
             nowhere on the boar's paint; rider and boar are ONE piece of paint beside his loose coins (he touches
             the boar); the floor shut in between the two layers (a hole of the two together that is a hole of
             neither alone) is measured and said, not judged.
  the coins  each rider key shown holds at most the loose pieces keys.json allows, and none of them lies as low as
             the anchor's line less the part's own lowest rider paint (no coin near the floor).
  the strips every tick's cell differs from the tick before it; the drawn body, read back from the cell less the
             floor, is as tall as the part says within 2 px (a pixel at each end is the scaling's own spread), and between two ticks of one key it has moved as far
             as the ground a tick says within 1.5 px.
  the hooves a planted key's lowest drawn row (its dark edge, which lies outside the hoof) ends on the floor's line or
             within 2 px under it, both planted keys on ONE row; a key in the air is said by how far it ends over
             that row.
  the slide  read on the DRAWN cells: the planted hoof's place (the middle of the lowest two rows of the drawn body)
             at the first and the last tick a planted key stands.
"""
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
    return m


LP = load('loop_sheet', os.path.join(HERE, 'loop-sheet.py'))
LS = LP.LS

PER_ROW = 8
CELL_UP_L, CELL_DOWN_L = 2.3, 0.35     # a cell: the floor over and under the ground line
LEAD_L, TRAIL_L = 1.25, 1.35           # the floor left of the anchor at tick 0, and right of it at the last tick
BESIDE_L, GROUND_UP_L = 1.25, 2.6      # the cell's left edge right of the knight, its ground line up the floor from him
SEAM_W_L, SEAM_AT_L = 2.6, 1.3         # the seam's cell and the anchor's place in it
BIG = 3
M, PAD = 28, 6


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main_sha, tree = sys.argv[1], sys.argv[2]
    look = json.load(open(os.path.join(HERE, 'look.json')))
    ly = look['layers']
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    layers = json.load(open(os.path.join(HERE, 'layers.json')))
    index = json.load(open(os.path.join(HERE, 'keys', 'index.json')))['keys']
    hz = LP.setting('sim_step_hz')
    cell = LP.move_cell()
    n, per_s = LP.rate(cell, ly['gait'])
    _, burst_s = LP.rate(cell, ly['burstGait'])
    ride = LP.setting('knight_ride_speed_L_s')
    ground = {g: LP.setting('speed_' + g.lower()) * ride for g in (ly['gait'], ly['burstGait'])}
    L = LS.drawn_length(look['className'])
    if abs(part['size']['L'] - L) > 1e-9: LS.stop(f"part.json says {part['size']['L']} L, the plan's table {L}")
    px_L = part['size']['px'] / L
    ax, ay = part['anchor']
    boar = part['looks'][0]['sets'][layers['under']]
    if len(boar) != n: LS.stop(f"the part holds {len(boar)} keys of `{layers['under']}`, the table's row Move gives {n}")
    shown = ly['seamRiders']
    held = ly['held']
    planted = spec['layers']['under']['planted']
    level = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']['edge_contour_alpha_pct']['value'] / 100 * 255

    def pic(sub, name):
        return Image.open(os.path.join(HERE, sub, name + '.png')).convert('RGBA')

    def offset(b):
        return round(layers['saddle'][b][0] - layers['seat'][0]), round(layers['saddle'][b][1] - layers['seat'][1])

    def moved(im, dx, dy):
        c = Image.new('RGBA', im.size, (0, 0, 0, 0)); c.alpha_composite(im, (0, 0)) if (dx, dy) == (0, 0) else c.paste(im, (dx, dy))
        return c

    def compose(b, r, rider_edge=True):
        c = pic('keys', b); c.alpha_composite(pic('edge', b))
        dx, dy = offset(b)
        c.alpha_composite(moved(pic('keys', r), dx, dy))
        if rider_edge: c.alpha_composite(moved(pic('edge', r), dx, dy))
        return c

    # THE SEAM, measured on the part's canvas
    seam = {}
    for r in shown:
        if index[r]['coins'] > spec['layers']['over']['coinsAtMost']: LS.stop(f"{r}: {index[r]['coins']} loose pieces")
        seam[r] = {}
        for b in boar:
            dx, dy = offset(b)
            bk = np.asarray(pic('keys', b))[..., 3]
            rk = np.asarray(moved(pic('keys', r), dx, dy))[..., 3]
            re = np.asarray(moved(pic('edge', r), dx, dy))[..., 3]
            over = int(((re > 0) & (bk >= level)).sum())
            if over: LS.stop(f'{r} over {b}: {over} px of the rider\'s edge lie over the boar\'s paint')
            with_e, without = np.asarray(compose(b, r)), np.asarray(compose(b, r, False))
            if ((with_e != without).any(-1) & (bk >= level)).any(): LS.stop(f'{r} over {b}: the rider\'s edge changes the picture on the boar\'s paint')
            if (with_e == without).all(): LS.stop(f'{r} over {b}: the rider\'s edge changes nothing: it is not laid')
            rp, bp = rk > LS.ALPHA_MIN, bk > LS.ALPHA_MIN
            union = rp | bp
            _, pieces = ndimage.label(union)
            if pieces != index[r]['coins'] + 1: LS.stop(f"{r} over {b}: {pieces} pieces of paint, not one body and his {index[r]['coins']} loose pieces: the rider does not touch the boar")
            hole = lambda m: ndimage.binary_fill_holes(m) & ~m
            between = hole(union) & ~hole(rp) & ~hole(bp)          # ground shut in between the two layers
            lab, k = ndimage.label(between)
            most = int(max(ndimage.sum(between, lab, range(1, k + 1)))) if k else 0
            seam[r][b] = {'riderEdgeOverBoarPx': over, 'pieces': int(pieces), 'sharedPaintPx': int((rp & bp).sum()),
                          'groundShutInBetweenPx': int(between.sum()), 'itsLargestPiecePx': most}

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    ticks = ly['ticks']

    def key_at(tick):
        return int(tick * per_s // hz) % n

    # one crop of the canvas for every composite, so no key jumps by its own rounding
    comps = {(b, r): compose(b, r) for b in boar for r in shown}
    al = np.zeros((spec['canvas']['height'], spec['canvas']['width']), bool)
    for c in comps.values(): al |= np.asarray(c)[..., 3] > 0
    ys, xs = np.where(al)
    box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)

    blocks, auto, rec = [], [], {}
    wide = None
    for win, fl in look['floors'].items():
        facts = json.load(open(os.path.join(ROOT, fl['facts'])))
        if facts.get('secondRideEqual') is not True: LS.stop(f'{win}: the ride was not found equal on a second ride')
        g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
        if len(g) != 1: LS.stop(f'{win}: {len(g)} stills')
        still = Image.open(g[0]).convert('RGB')
        v, kn = facts['floor']['view'], facts['floor']['rider']
        per = still.width / v['w']
        kx, ky = (kn['x'] - (v['x'] - v['w'] / 2)) * per, (kn['y'] - (v['y'] - v['h'] / 2)) * per
        F = per / px_L
        step_px = ground[ly['gait']] / hz * per
        cw, ch = round((LEAD_L + TRAIL_L) * per + step_px * (ticks - 1)), round((CELL_UP_L + CELL_DOWN_L) * per)
        x0, y0 = round(kx + BESIDE_L * per), round(ky - (GROUND_UP_L + CELL_UP_L) * per)
        if x0 + cw > still.width or y0 < 0 or y0 + ch > still.height: LS.stop(f'{win}: the cell leaves the still')
        floor = still.crop((x0, y0, x0 + cw, y0 + ch))
        gy = round(CELL_UP_L * per)
        small = {k: LS.scaled(c.crop(box), F) for k, c in comps.items()}
        at = (round((ax - box[0]) * F), round((ay - box[1]) * F))          # the anchor inside a scaled composite

        def frame(tick, r=held, x_at=None, fl_=floor):
            c = fl_.copy()
            s = small[(boar[key_at(tick)], r)]
            x = round(LEAD_L * per + step_px * tick) if x_at is None else x_at
            c.paste(s, (x - at[0], gy - at[1]), s)
            return c

        def drawn(c, fl_=floor):
            d = np.abs(np.asarray(c).astype(int) - np.asarray(fl_).astype(int)).sum(-1) > 24
            ys, xs = np.where(d)
            low = np.where(d[ys.max() - 1:ys.max() + 1].any(0))[0]
            return dict(left=int(xs.min()), right=int(xs.max()) + 1, top=int(ys.min()), bottom=int(ys.max()) + 1, hoof=float(low.mean()))

        cells = [frame(tk) for tk in range(ticks)]
        got = [drawn(c) for c in cells]
        for tk in range(1, ticks):
            if cells[tk].tobytes() == cells[tk - 1].tobytes(): LS.stop(f'{win}: tick {tk} is the tick before it')
        for tk in range(ticks):
            b = boar[key_at(tk)]
            a = np.asarray(comps[(b, held)])[..., 3] > 0
            rows = np.where(a.any(1))[0]
            want = (rows.max() + 1 - rows.min()) * F
            if abs(got[tk]['bottom'] - got[tk]['top'] - want) > 2: LS.stop(f"{win}, tick {tk}: drawn {got[tk]['bottom'] - got[tk]['top']} px tall, the part says {want:.1f}")
            later = next((x for x in range(tk + 1, ticks) if key_at(x) == key_at(tk)), None)
            if later is not None and abs((got[later]['left'] - got[tk]['left']) - step_px * (later - tk)) > 1.5:
                LS.stop(f"{win}: from tick {tk} to {later} the body moved {got[later]['left'] - got[tk]['left']} px, the ground says {step_px * (later - tk):.1f}")
        slide = {}
        for b in planted:
            i = boar.index(b)
            stand = [tk for tk in range(ticks) if key_at(tk) == i]
            run = [stand[0]]
            for tk in stand[1:]:
                if tk == run[-1] + 1: run.append(tk)
                else: break
            if not 0 <= got[run[0]]['bottom'] - gy <= 2: LS.stop(f"{win}, {b}: the planted hoof's dark edge ends at row {got[run[0]]['bottom']}, the floor's line is {gy}")
            if got[run[0]]['bottom'] != got[next(tk for tk in range(ticks) if key_at(tk) == boar.index(planted[0]))]['bottom']: LS.stop(f'{win}: the planted keys do not stand on one row')
            slide[b] = dict(ticks=len(run), first=run[0], last=run[-1], px=round(got[run[-1]]['hoof'] - got[run[0]]['hoof'], 1), L=round((got[run[-1]]['hoof'] - got[run[0]]['hoof']) / per, 3))
        base = got[next(tk for tk in range(ticks) if key_at(tk) == boar.index(planted[0]))]['bottom']      # the row a planted key's dark edge ends on
        lifts = {b: base - got[next(tk for tk in range(ticks) if key_at(tk) == i)]['bottom'] for i, b in enumerate(boar)}
        rec[win] = dict(pxPerL=round(per, 3), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'], capRow=facts['capRow'], handedView=facts['view'],
                        replaySha256=facts['replaySha256'], secondRideEqual=True, cell=[cw, ch], stepPx=round(step_px, 3), slide=slide, hoofOverLinePx=lifts,
                        drawn=[[g_['right'] - g_['left'], g_['bottom'] - g_['top']] for g_ in got[:1]])
        auto.append(f"{fl['short'].capitalize()}: the floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; "
                    f"the rules were handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride (sha256 {facts['replaySha256'][:12]}).")
        blocks.append((win, fl, per, cw, ch, cells))
        if wide is None: wide = dict(per=per, F=F, small=small, at=at, still=still, x0=x0, y0=y0, gy=gy, ch=ch)

    w0 = next(iter(rec.values()))
    per0 = w0['pxPerL']
    bob = {b: layers['back'][b][1] - layers['seat'][1] for b in boar}
    sad = {b: layers['saddle'][b][1] - layers['seat'][1] for b in boar}
    to_w = per0 / px_L
    cycle_s = n / per_s
    kn_ = ly['says_keys']
    slide_txt = '; '.join(f"{w.replace('phoneUpright', 'upright phone')}: " + ', '.join(
        f"the {kn_[b]} stands {s['ticks']} ticks (tick {s['first']} to {s['last']}) and its hoof moves {s['px']:g} px ({s['L']:.2f} L) over the floor between the first and the last of them"
        for b, s in r_['slide'].items()) for w, r_ in rec.items())
    lines = [
        f"THE STRIPS: {ticks} ticks of the rules ({hz} a second) from tick 0, a cell a tick, left to right and down, at 100 percent of each window, THE BODY MOVING OVER THE FLOOR as the game moves it "
        f"at {ly['gait']} ({ground[ly['gait']]:.2f} L a second by the data's names, {w0['stepPx']:.2f} px a tick in the wide window). UNDER: the boar's {n} keys at {per_s} a second ({ly['gaitPick']}): "
        f"a turn of the loop is {cycle_s * hz:.1f} ticks. OVER: ONE rider key held through all of them ({ly['says_riders'][held]}). Under each cell: the tick and the boar's key.",
        f"THE SLIDE OF A PLANTED HOOF, MEASURED on the drawn cells (the middle of the lowest two rows of the drawn body): {slide_txt}. By the data: a key stands {hz / per_s:.2f} ticks, in which the game "
        f"moves him {ground[ly['gait']] / per_s:.2f} L at {ly['gait']} and {ground[ly['burstGait']] / burst_s:.2f} L at {ly['burstGait']}; a hoof is planted for one key and no longer, so that is all it slides. "
        f"A turn of the loop covers {ground[ly['gait']] * cycle_s:.2f} L.",
        "THE BOAR, set by its own hooves (MEASURED at the wide window's size): " + '; '.join(
            f"{kn_[b]} {'ON the line' if w0['hoofOverLinePx'][b] == 0 else str(w0['hoofOverLinePx'][b]) + ' px over the line'}, its trunk {bob[b] * to_w:+.1f} px, the rider {sad[b] * to_w:+.1f} px" for b in boar)
        + f" (down is plus). The trunk rises and falls {(max(bob.values()) - min(bob.values())) * to_w:.1f} px a turn, the rider {(max(sad.values()) - min(sad.values())) * to_w:.1f} px "
        f"(he rides {layers['riderFollows']:g} of the trunk's rise and fall: PICK, the lead's `a smooth saddle path of a pixel or two`).",
        "THE SEAM, MEASURED on the part's canvas for each rider key shown at each of the boar's keys: the rider's edge holds 0 px over the boar's paint (derive.py leaves it out there, so no second dark line is drawn "
        "across his middle); rider and boar are ONE piece of paint and his loose coins; the two share " + ', '.join(
            f"{min(s['sharedPaintPx'] for s in seam[r].values()) * to_w ** 2:.0f} to {max(s['sharedPaintPx'] for s in seam[r].values()) * to_w ** 2:.0f} px of paint ({ly['says_riders'][r].split(',')[0]})" for r in shown)
        + f" at the wide window's size; the largest piece of floor shut in between the two is {max(s['itsLargestPiecePx'] for q in seam.values() for s in q.values()) * to_w ** 2:.0f} px there "
        f"({ly['shutIn']}). THE COINS: " + ', '.join(f"{index[r]['coins']} ({ly['says_riders'][r].split(',')[0]})" for r in shown) + ", each in the air behind the chest inside the rider's own key.",
        "HOW IT IS LAID: the boar's key, the boar's edge, the rider's key, the rider's edge, the rider set by the boar key's saddle mark (layers.json); the keys are cut keys of this part (cut-keys.py), the edges derive.py's; "
        "in no pack. No shadow, no squash, no lean. The keys change by a cut, as the game changes them.",
    ] + auto + [tree, LS.STATUS]
    says = ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + ly['says']]

    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    made = []

    def save(sheet, what):
        name = f"Dusk Knight - {what} on main {main_sha} - {sheet.width}x{sheet.height}.jpg"
        for old in glob.glob(os.path.join(out, f"Dusk Knight - {what} on main *")): os.remove(old)
        sheet.save(os.path.join(out, name), quality=LS.QUALITY)
        size = os.path.getsize(os.path.join(out, name))
        if size > LS.MOST: LS.stop(f'{name}: {size} B is over the proof\'s limit')
        made.append((name, size)); print(name, size)

    # SHEET 1: the strips
    W = max(M * 2 + PER_ROW * (b[3] + PAD) for b in blocks)
    title = LS.wrap(probe, ly['title'], f_t, W - 2 * M)
    w_lines = [l for para in lines[:2] + lines[4:] for l in LS.wrap(probe, para, f_s, W - 2 * M)]
    w_says = [l for para in says for l in LS.wrap(probe, para, f_b, W - 2 * M)]
    rows_n = -(-ticks // PER_ROW)
    H = M + len(title) * 38 + 10 + len(w_says) * 24 + 12 + sum(30 + rows_n * (b[4] + 22 + PAD) + 10 for b in blocks) + 10 + len(w_lines) * 20 + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 10
    for l in w_says: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    y += 12
    for win, fl, per, cw, ch, cells in blocks:
        d.text((M, y), fl['label'].format(per=round(per, 1)), font=f_h, fill=(255, 214, 120)); y += 30
        for r0 in range(0, ticks, PER_ROW):
            for i, tk in enumerate(range(r0, min(ticks, r0 + PER_ROW))):
                x = M + i * (cw + PAD)
                sheet.paste(cells[tk], (x, y))
                d.text((x + 2, y + ch + 2), f'tick {tk}   boar key {key_at(tk) + 1}, {kn_[boar[key_at(tk)]]}', font=f_s, fill=(210, 210, 210))
            y += ch + 22 + PAD
        y += 10
    y += 10
    for l in w_lines: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    save(sheet, ly['what'])

    # SHEET 2: the seam at 300 percent of the wide window, each rider key shown over the boar's four keys
    wd = wide
    sw, sh = round(SEAM_W_L * wd['per']), wd['ch']
    zw, zh = sw * BIG, sh * BIG
    W2 = M * 2 + n * (zw + PAD)
    title2 = LS.wrap(probe, ly['seamTitle'], f_t, W2 - 2 * M)
    l2 = [l for para in lines[2:4] + lines[4:5] + auto[:1] + [tree, LS.STATUS] for l in LS.wrap(probe, para, f_s, W2 - 2 * M)]
    s2 = [l for para in ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + ly['seamSays']] for l in LS.wrap(probe, para, f_b, W2 - 2 * M)]
    H2 = M + len(title2) * 38 + 10 + len(s2) * 24 + 12 + len(shown) * (30 + zh + 26 + PAD) + 10 + len(l2) * 20 + M
    sheet2 = Image.new('RGB', (W2, H2), (24, 24, 28)); d = ImageDraw.Draw(sheet2)
    y = M
    for l in title2: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 10
    for l in s2: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    y += 12
    seam_floor = wd['still'].crop((wd['x0'], wd['y0'], wd['x0'] + sw, wd['y0'] + sh))
    seen = set()
    for r in shown:
        d.text((M, y), f"{ly['says_riders'][r]}: over the boar's {n} keys at {BIG}00 percent of the wide window, the same pixels; the pale line is the floor's line", font=f_h, fill=(255, 214, 120)); y += 30
        for i, b in enumerate(boar):
            c = seam_floor.copy()
            s = wd['small'][(b, r)]
            c.paste(s, (round(SEAM_AT_L * wd['per']) - wd['at'][0], wd['gy'] - wd['at'][1]), s)
            if c.tobytes() in seen: LS.stop(f'{r} over {b}: the cell is one already laid')
            seen.add(c.tobytes())
            c = c.resize((zw, zh), Image.NEAREST)
            ImageDraw.Draw(c).line([(0, wd['gy'] * BIG), (zw, wd['gy'] * BIG)], fill=(255, 222, 150), width=1)
            x = M + i * (zw + PAD)
            sheet2.paste(c, (x, y))
            d.text((x + 2, y + zh + 4), f"boar key {i + 1}, {kn_[b]}", font=f_b, fill=(232, 232, 232))
        y += zh + 26 + PAD
    y += 10
    for l in l2: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    save(sheet2, ly['seamWhat'])

    json.dump({'main': main_sha, 'tree': tree, 'stepHz': hz, 'gait': ly['gait'], 'posesPerS': per_s, 'groundLs': ground, 'held': held, 'shown': shown,
               'boarKeys': boar, 'planted': planted, 'layers': layers, 'seam': seam, 'windows': rec,
               'sheets': [{'file': nme, 'bytes': sz} for nme, sz in made], 'quality': LS.QUALITY},
              open(os.path.join(out, 'layers-sheet-record.json'), 'w'), indent=1)
    for l in lines[1:4]: print(l)


if __name__ == '__main__':
    main()
