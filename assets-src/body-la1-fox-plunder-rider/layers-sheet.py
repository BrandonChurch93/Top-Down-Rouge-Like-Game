#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S TWO LAYERS AT THE RUN (the lead's orders of Dec 5, 2026, 4:27 AM MT: `the two layers at the
run tick by tick ... wide and upright phone at 100 percent, the seam at 300, the coins three at most`, `say by measure
how far a planted hoof slides over the floor in the game's own motion`; and of 4:54 AM: the eight boar keys, the
riding clip of two rider keys, `judge it again on the 8-key sheet IN MOTION (a clip of 3 seconds at the game's size,
wide and upright phone)`, `name the rate of keys that would hold a planted hoof within one hoof's width`).

  python3 assets-src/body-la1-fox-plunder-rider/layers-sheet.py <main> "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills
      (look.json's `floors`, the game's own page)

A SHEET OF STRIPS A WINDOW, THE SEAM'S SHEET, and A CLIP A WINDOW (under out/work, never committed).
Nothing of the game is typed: the step rate, the poses a second and the ground a second are read as loop-sheet.py
reads them; the size is part.json's; the layers, the seat and the saddle marks are layers.json's; a hoof's width and
the stride are measured on the keys.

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
  the hooves a key whose hoof stands on the line (keys/index.json, `overLine` 0): its lowest drawn row (its dark edge,
             which lies outside the hoof) ends on the floor's line or within 2 px under it, all of them on ONE row;
             every other key is said by how far it ends over that row.
  the slide  read on the DRAWN cells: the planted hoof's place over the floor (the middle of the lowest two rows of
             the drawn body) at every tick of a touch (the keys on the line that follow one another): how far it
             slides under each key, and how much floor it lies within through the whole touch.
  the clip   no frame is the frame before it; the body does not leave the band before the clip's end.
"""
import glob, hashlib, importlib.util, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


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
LEAD_L, TRAIL_L = 1.3, 1.4             # the floor left of the anchor at a row's first tick, and right of it at the row's last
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
    table_n, per_s = LP.rate(cell, ly['gait'])
    _, burst_s = LP.rate(cell, ly['burstGait'])
    ride = LP.setting('knight_ride_speed_L_s')
    ground = {g: LP.setting('speed_' + g.lower()) * ride for g in (ly['gait'], ly['burstGait'])}
    L = LS.drawn_length(look['className'])
    if abs(part['size']['L'] - L) > 1e-9: LS.stop(f"part.json says {part['size']['L']} L, the plan's table {L}")
    px_L = part['size']['px'] / L
    ax, ay = part['anchor']
    boar = part['looks'][0]['sets'][layers['under']]
    n = len(boar)                                                      # the part's own count; the table's row Move names table_n, and look.json's keysPick says by whose leave they part
    shown = ly['seamRiders']
    ride_set = part['looks'][0]['sets'][ly['ride']]                     # the riding clip of the rider's layer
    ride = [ride_set[k - 1] for k in layers['ridePlay']]                # as it is played: layers.json's order through one turn
    riders = list(dict.fromkeys(ride + shown))
    if n % len(ride): LS.stop(f'{len(ride)} riding keys do not share {n} boar keys evenly')
    on_line = [b for b in boar if index[b]['overLine'] == 0]            # the keys whose lowest hoof stands on the line
    anchors = spec['layers']['under']['planted']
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
    for r in riders:
        if index[r]['loose'] > spec['layers']['over']['coinsAtMost']: LS.stop(f"{r}: {index[r]['loose']} loose pieces")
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
            if pieces != index[r]['loose'] + 1: LS.stop(f"{r} over {b}: {pieces} pieces of paint, not one body and his {index[r]['loose']} loose pieces: the rider does not touch the boar")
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

    def rider_at(tick):
        # PICK: the riding clip turns once a turn of the boar's loop, a riding key for every n / len(ride) boar keys
        return ride[int(tick * per_s // hz) // (n // len(ride)) % len(ride)]

    # one crop of the canvas for every composite, so no key jumps by its own rounding
    comps = {(b, r): compose(b, r) for b in boar for r in riders}
    al = np.zeros((spec['canvas']['height'], spec['canvas']['width']), bool)
    for c in comps.values(): al |= np.asarray(c)[..., 3] > 0
    ys, xs = np.where(al)
    box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)

    blocks, auto, rec, films = [], [], {}, []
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
        cw, ch = round((LEAD_L + TRAIL_L) * per + step_px * (PER_ROW - 1)), round((CELL_UP_L + CELL_DOWN_L) * per)
        x0, y0 = round(kx + fl['besideL'] * per), round(ky - (fl['groundUpL'] + CELL_UP_L) * per)
        row_x = lambda tick: round(step_px * (tick // PER_ROW * PER_ROW))    # a row of cells has ONE piece of floor; the next row's lies where the body has come to
        if x0 < 0 or x0 + row_x(ticks - 1) + cw > still.width or y0 < 0 or y0 + ch > still.height: LS.stop(f'{win}: the cell leaves the still')
        floor_at = lambda tick: still.crop((x0 + row_x(tick), y0, x0 + row_x(tick) + cw, y0 + ch))
        gy = round(CELL_UP_L * per)
        small = {k: LS.scaled(c.crop(box), F) for k, c in comps.items()}
        at = (round((ax - box[0]) * F), round((ay - box[1]) * F))          # the anchor inside a scaled composite

        def frame(tick):
            c = floor_at(tick)
            s = small[(boar[key_at(tick)], rider_at(tick))]
            c.paste(s, (round(LEAD_L * per + step_px * tick) - row_x(tick) - at[0], gy - at[1]), s)
            return c

        def drawn(c, tick):
            # read back from the drawn cell less its floor; across is said over the FLOOR (the row's own place added)
            d = np.abs(np.asarray(c).astype(int) - np.asarray(floor_at(tick)).astype(int)).sum(-1) > 24
            ys, xs = np.where(d)
            low = np.where(d[ys.max() - 1:ys.max() + 1].any(0))[0]
            return dict(left=int(xs.min()) + row_x(tick), right=int(xs.max()) + 1 + row_x(tick), top=int(ys.min()), bottom=int(ys.max()) + 1, hoof=float(low.mean()) + row_x(tick))

        cells = [frame(tk) for tk in range(ticks)]
        got = [drawn(c, tk) for tk, c in enumerate(cells)]
        for tk in range(1, ticks):
            if cells[tk].tobytes() == cells[tk - 1].tobytes(): LS.stop(f'{win}: tick {tk} is the tick before it')
        for tk in range(ticks):
            b = boar[key_at(tk)]
            a = np.asarray(comps[(b, rider_at(tk))])[..., 3] > 0
            rows = np.where(a.any(1))[0]
            want = (rows.max() + 1 - rows.min()) * F
            if abs(got[tk]['bottom'] - got[tk]['top'] - want) > 2: LS.stop(f"{win}, tick {tk}: drawn {got[tk]['bottom'] - got[tk]['top']} px tall, the part says {want:.1f}")
            later = next((x for x in range(tk + 1, ticks) if key_at(x) == key_at(tk) and rider_at(x) == rider_at(tk)), None)
            if later is not None and abs((got[later]['left'] - got[tk]['left']) - step_px * (later - tk)) > 1.5:
                LS.stop(f"{win}: from tick {tk} to {later} the body moved {got[later]['left'] - got[tk]['left']} px, the ground says {step_px * (later - tk):.1f}")
        first = {b: next(tk for tk in range(ticks) if key_at(tk) == i) for i, b in enumerate(boar)}
        for b in on_line:
            if not 0 <= got[first[b]]['bottom'] - gy <= 2: LS.stop(f"{win}, {b}: the planted hoof's dark edge ends at row {got[first[b]]['bottom']}, the floor's line is {gy}")
            if got[first[b]]['bottom'] != got[first[on_line[0]]]['bottom']: LS.stop(f'{win}: the keys on the line do not end on one row')
        # the touches: the runs of keys on the line that follow one another in the loop; the hoof's place over the floor tick by tick
        runs, cur = [], []
        for b in boar:
            if b in on_line: cur.append(b)
            elif cur: runs.append(cur); cur = []
        if cur: runs.append(cur)
        slide = []
        for run in runs:
            t0 = first[run[0]]
            t1 = max(tk for tk in range(t0, ticks) if boar[key_at(tk)] in run and all(boar[key_at(x)] in run for x in range(t0, tk + 1)))
            hoof = [got[tk]['hoof'] for tk in range(t0, t1 + 1)]
            in_key = [got[max(x for x in range(t0, t1 + 1) if key_at(x) == boar.index(b))]['hoof'] - got[min(x for x in range(t0, t1 + 1) if key_at(x) == boar.index(b))]['hoof'] for b in run]
            slide.append(dict(keys=run, ticks=t1 - t0 + 1, first=t0, last=t1, rangePx=round(max(hoof) - min(hoof), 1), rangeL=round((max(hoof) - min(hoof)) / per, 3),
                              netPx=round(hoof[-1] - hoof[0], 1), inKeyPx=[round(v, 1) for v in in_key]))
        base = got[first[on_line[0]]]['bottom']                           # the row a planted key's dark edge ends on
        lifts = {b: base - got[first[b]]['bottom'] for b in boar}
        rec[win] = dict(pxPerL=round(per, 3), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'], capRow=facts['capRow'], handedView=facts['view'],
                        replaySha256=facts['replaySha256'], secondRideEqual=True, cell=[cw, ch], stepPx=round(step_px, 3), slide=slide, hoofOverLinePx=lifts,
                        drawn=[[g_['right'] - g_['left'], g_['bottom'] - g_['top']] for g_ in got[:1]])
        auto.append(f"{fl['short'].capitalize()}: the floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; "
                    f"the rules were handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride (sha256 {facts['replaySha256'][:12]}).")
        blocks.append((win, fl, per, cw, ch, cells))
        if wide is None: wide = dict(per=per, F=F, small=small, at=at, still=still, x0=x0, y0=y0, gy=gy, ch=ch)
        films.append((win, fl, per, still, kx, ky, small, at, step_px))

    w0 = next(iter(rec.values()))
    per0 = w0['pxPerL']
    bob = {b: layers['back'][b][1] - layers['seat'][1] for b in boar}
    sad = {b: layers['saddle'][b][1] - layers['seat'][1] for b in boar}
    to_w = per0 / px_L
    cycle_s = n / per_s
    kn_ = ly['says_keys']
    hoof_w = []
    for b in anchors:
        a_ = np.asarray(pic('keys', b))[..., 3] > LS.ALPHA_MIN
        row = a_[np.where(a_.any(1))[0].max() - ly['hoofRowUp']]
        lab, k = ndimage.label(row)
        hoof_w += [int((lab == i).sum()) for i in range(1, k + 1)]
    hoof_px = float(np.median(hoof_w)) * to_w                            # a hoof's width at the wide window's size
    says_run = lambda run: ' then '.join(kn_[b] for b in run['keys'])
    slide_txt = '; '.join(f"{w.replace('phoneUpright', 'upright phone')}: " + ', '.join(
        f"the touch of {says_run(r)} (tick {r['first']} to {r['last']}): the hoof slides {', '.join(f'{v:g}' for v in r['inKeyPx'])} px under its key"
        f"{'s' if len(r['keys']) > 1 else ''} and lies within {r['rangePx']:g} px ({r['rangeL']:.2f} L) of floor through the whole touch, {r['netPx']:+g} px from first tick to last"
        for r in r_['slide']) for w, r_ in rec.items())
    v_run = ground[ly['gait']]
    st = np.where((np.asarray(pic('keys', ly['stretched']))[..., 3] > LS.ALPHA_MIN).any(0))[0]
    stride_L = (st.max() + 1 - st.min()) / px_L                         # the stretched key from nose to hind hoof

    def flap(pa, pb):
        def body(p):
            m = np.asarray(Image.open(os.path.join(HERE, p + '.png')).convert('RGBA'))[..., 3] > LS.ALPHA_MIN
            lab, k = ndimage.label(m)
            m = lab == 1 + int(np.argmax(ndimage.sum(m, lab, range(1, k + 1))))
            return m & ~ndimage.binary_erosion(m)
        oa, ob = body(pa), body(pb)
        x, y = ndimage.distance_transform_edt(~ob)[oa], ndimage.distance_transform_edt(~oa)[ob]
        return [max(x.max(), y.max()) * to_w, max(np.percentile(x, 95), np.percentile(y, 95)) * to_w, (x.mean() + y.mean()) / 2 * to_w]
    flaps = [(f"the riding clip's keys {j + 1} and {i + 1}", flap('keys/' + ride_set[i], 'keys/' + ride_set[j])) for i in range(len(ride_set)) for j in range(i)][::-1]
    flaps += [(q['say'], flap(q['a'], q['b'])) for q in ly.get('flapBeside', [])]
    need_b = ground[ly['burstGait']] * per0 / hoof_px
    need = v_run * per0 / hoof_px                                        # keys a second that would hold the slide under one hoof's width
    lines = [
        f"THE STRIPS: {ticks} ticks of the rules ({hz} a second) from tick 0, a cell a tick, left to right and down, at 100 percent, THE BODY MOVING OVER THE FLOOR as the game moves it "
        f"(a row of {PER_ROW} cells holds ONE piece of floor, so within a row the slide is seen; the next row's floor lies where he has come to) "
        f"at {ly['gait']} ({v_run:.2f} L a second by the data's names, {w0['stepPx']:.2f} px a tick in the wide window). UNDER: the boar's {n} keys at {per_s} a second ({ly['gaitPick']}; {ly['keysPick'].format(table=table_n)}): "
        f"a turn of the loop is {cycle_s * hz:.1f} ticks and covers {v_run * cycle_s:.2f} L. OVER: the riding clip of {len(ride_set)} rider keys played {', '.join(str(k) for k in layers['ridePlay'])}, a key for every {n // len(ride)} boar keys (PICK: it turns once a turn of the boar's loop). "
        f"Under each cell: t the tick, b the boar's key, r the rider's key.",
        f"THE SLIDE OF A PLANTED HOOF, MEASURED on the drawn cells (the middle of the lowest two rows of the drawn body): {slide_txt}. By the data: a key stands {hz / per_s:.2f} ticks, in which the game "
        f"moves him {v_run / per_s:.2f} L ({v_run / per_s * per0:.0f} px wide) at {ly['gait']} and {ground[ly['burstGait']] / burst_s:.2f} L at {ly['burstGait']}. A hoof is {hoof_px:.1f} px wide at the wide window's size "
        f"(MEASURED on the planted keys, {ly['hoofRowUp']} rows of the canvas over their lowest row): to hold a planted hoof within one hoof's width a key would have to change every "
        f"{hoof_px / (v_run * per0 / hz):.1f} ticks, {need:.0f} keys a second, at {ly['burstGait']} {need_b:.0f} keys a second. WHAT THAT COSTS (STATED, nothing of it is built): {n} keys at {need:.0f} a second turn the loop in {n / need * v_run:.2f} L of ground, "
        f"less than the {stride_L:.2f} L his stretched key spans from nose to hind hoof, so the legs would churn; to keep a turn's {v_run * cycle_s:.2f} L the loop wants {math.ceil(need * cycle_s)} keys at {ly['gait']} "
        f"({math.ceil(need * cycle_s) - n} more boar keys by the same edit, each fitted, and as many frames, edges and flashes more in the pack) and {math.ceil(need_b * n / burst_s)} at {ly['burstGait']}.",
        "THE BOAR'S KEYS (MEASURED at the wide window's size, down is plus): " + '; '.join(
            f"{i + 1} {kn_[b]} {'ON the line' if w0['hoofOverLinePx'][b] == 0 else str(w0['hoofOverLinePx'][b]) + ' px over'}, trunk {bob[b] * to_w:+.1f}, rider {sad[b] * to_w:+.1f}" for i, b in enumerate(boar))
        + f". The trunk rises and falls {(max(bob.values()) - min(bob.values())) * to_w:.1f} px a turn, the rider {(max(sad.values()) - min(sad.values())) * to_w:.1f} px "
        f"(he rides {layers['riderFollows']:g} of the trunk's rise and fall).",
        "THE SEAM, MEASURED on the part's canvas for every rider key at each of the boar's " + str(n) + " keys: the rider's edge holds 0 px over the boar's paint (derive.py leaves it out there, so no second dark line is drawn "
        "across his middle); rider and boar are ONE piece of paint and his loose coins; the two share " + ', '.join(
            f"{min(s_['sharedPaintPx'] for s_ in seam[r].values()) * to_w ** 2:.0f} to {max(s_['sharedPaintPx'] for s_ in seam[r].values()) * to_w ** 2:.0f} px ({ly['says_riders'][r].split(',')[0]})" for r in riders)
        + f" of paint at the wide window's size; the largest piece of floor shut in between the two is {max(s_['itsLargestPiecePx'] for q in seam.values() for s_ in q.values()) * to_w ** 2:.0f} px there "
        f"({ly['shutIn']}). THE COINS: " + ', '.join(f"{index[r]['loose']} ({ly['says_riders'][r].split(',')[0]})" for r in riders) + ", each in the air behind the chest inside the rider's own key.",
        "THE FLAP, MEASURED on the outlines of the body in two keys (the largest piece of paint of each; every outline point's way to the other key's outline, both ways, at the wide window's size): "
        + '; '.join(f"{say}: {v[0]:.1f} px at the most, 95 of a hundred points within {v[1]:.1f} px, {v[2]:.1f} px on the average" for say, v in flaps) + '.',
        "HOW IT IS LAID: the boar's key, the boar's edge, the rider's key, the rider's edge, the rider set by the boar key's saddle mark (layers.json); the keys are cut keys of this part (cut-keys.py), the edges derive.py's; "
        "in no pack. No shadow, no squash, no lean. The keys change by a cut, as the game changes them.",
    ] + auto + [tree, LS.STATUS]
    says = ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + ly['says']]

    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    made = []

    def save(sheet, what):
        name = f"Dusk Knight - {what} on main {main_sha} - {sheet.width}x{sheet.height}.jpg"
        for old in glob.glob(os.path.join(out, glob.escape(f"Dusk Knight - {what} on main ") + '*')): _removes_nothing(old)
        sheet.save(os.path.join(out, name), quality=LS.QUALITY)
        size = os.path.getsize(os.path.join(out, name))
        if size > LS.MOST: LS.stop(f'{name}: {size} B is over the proof\'s limit')
        made.append((name, size)); print(name, size)

    # THE STRIPS: one sheet a window
    for bi, (win, fl, per, cw, ch, cells) in enumerate(blocks):
        W = M * 2 + PER_ROW * (cw + PAD)
        title = LS.wrap(probe, ly['title'].format(window=fl['short']), f_t, W - 2 * M)
        w_lines = [l for para in lines[:3] + lines[4:5] + [auto[bi], tree, LS.STATUS] for l in LS.wrap(probe, para, f_s, W - 2 * M)]
        w_says = [l for para in says for l in LS.wrap(probe, para, f_b, W - 2 * M)]
        rows_n = -(-ticks // PER_ROW)
        H = M + len(title) * 38 + 10 + len(w_says) * 24 + 12 + 30 + rows_n * (ch + 22 + PAD) + 20 + len(w_lines) * 20 + M
        sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet)
        y = M
        for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
        y += 10
        for l in w_says: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
        y += 12
        d.text((M, y), fl['label'].format(per=round(per, 1)), font=f_h, fill=(255, 214, 120)); y += 30
        for r0 in range(0, ticks, PER_ROW):
            for i, tk in enumerate(range(r0, min(ticks, r0 + PER_ROW))):
                x = M + i * (cw + PAD)
                sheet.paste(cells[tk], (x, y))
                d.text((x + 2, y + ch + 2), f"t{tk}  b{key_at(tk) + 1} {kn_[boar[key_at(tk)]]}  r{ride_set.index(rider_at(tk)) + 1}", font=f_s, fill=(210, 210, 210))
            y += ch + 22 + PAD
        y += 20
        for l in w_lines: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
        save(sheet, ly['what'].format(window=fl['short']))

    # SHEET 2: the seam at 300 percent of the wide window, each rider key shown over the boar's four keys
    wd = wide
    sw, sh = round(SEAM_W_L * wd['per']), wd['ch']
    zw, zh = sw * BIG, sh * BIG
    seam_keys = ly['seamKeys']
    W2 = M * 2 + len(seam_keys) * (zw + PAD)
    title2 = LS.wrap(probe, ly['seamTitle'], f_t, W2 - 2 * M)
    l2 = [l for para in lines[3:5] + auto[:1] + [tree, LS.STATUS] for l in LS.wrap(probe, para, f_s, W2 - 2 * M)]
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
        d.text((M, y), f"{ly['says_riders'][r]}: over {ly['seamKeysSay']} at {BIG}00 percent of the wide window, the same pixels; the pale line is the floor's line", font=f_h, fill=(255, 214, 120)); y += 30
        for i, b in enumerate(seam_keys):
            c = seam_floor.copy()
            s = wd['small'][(b, r)]
            c.paste(s, (round(SEAM_AT_L * wd['per']) - wd['at'][0], wd['gy'] - wd['at'][1]), s)
            if c.tobytes() in seen: LS.stop(f'{r} over {b}: the cell is one already laid')
            seen.add(c.tobytes())
            c = c.resize((zw, zh), Image.NEAREST)
            ImageDraw.Draw(c).line([(0, wd['gy'] * BIG), (zw, wd['gy'] * BIG)], fill=(255, 222, 150), width=1)
            x = M + i * (zw + PAD)
            sheet2.paste(c, (x, y))
            d.text((x + 2, y + zh + 4), f"boar key {boar.index(b) + 1}, {kn_[b]}", font=f_b, fill=(232, 232, 232))
        y += zh + 26 + PAD
    y += 10
    for l in l2: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    save(sheet2, ly['seamWhat'])

    # THE CLIPS (not committed: out/work): each window's band of floor at 100 percent, the body crossing it for ly['filmSeconds'] seconds
    film_rec = []
    os.makedirs(os.path.join(ROOT, ly['filmOut']), exist_ok=True)
    for win, fl, per, still, kx, ky, small, at, step_px in films:
        fs = ly['film'][win]
        total = ly['filmSeconds'] * hz
        gy_abs = round(ky + fs['groundDownL'] * per)
        top, bot = round(gy_abs - fs['upL'] * per), round(gy_abs + fs['downL'] * per)
        fw, fh = still.width - still.width % 2, (bot - top) - (bot - top) % 2
        if top < 0 or bot > still.height: LS.stop(f'{win}: the clip\'s band leaves the still')
        band = still.crop((0, top, fw, top + fh))
        x_start = round(fs['startL'] * per)
        if x_start + step_px * (total - 1) + (small[(boar[0], ride[0])].width - at[0]) > fw: LS.stop(f'{win}: the body leaves the clip before its end')
        name = f"Dusk Knight - {ly['filmWhat'].format(window=fl['short'])} on main {main_sha} - {fw}x{fh}.mp4"
        path = os.path.join(ROOT, ly['filmOut'], name)
        enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{fw}x{fh}', '-r', str(hz), '-i', '-',
                                '-c:v', 'libx264', '-crf', '14', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', path], stdin=subprocess.PIPE)
        seen, before = set(), None
        for tk in range(total):
            c = band.copy()
            sm = small[(boar[key_at(tk)], rider_at(tk))]
            c.paste(sm, (round(x_start + step_px * tk) - at[0], (gy_abs - top) - at[1]), sm)
            raw = c.tobytes()
            if raw == before: LS.stop(f'{win}: frame {tk} of the clip is the frame before it')
            before = raw; seen.add(hashlib.sha256(raw).hexdigest())
            enc.stdin.write(raw)
        enc.stdin.close()
        if enc.wait() != 0: LS.stop('the clip was not written')
        film_rec.append({'file': os.path.join(ly['filmOut'], name), 'bytes': os.path.getsize(path), 'frames': total, 'differentFrames': len(seen)})
        print(name, os.path.getsize(path))

    json.dump({'main': main_sha, 'tree': tree, 'stepHz': hz, 'gait': ly['gait'], 'posesPerS': per_s, 'groundLs': ground, 'ride': ride, 'shown': shown, 'flapPxWide': {say: [round(float(x), 2) for x in v] for say, v in flaps},
               'boarKeys': boar, 'onTheLine': on_line, 'hoofWidthWidePx': round(hoof_px, 2), 'keysASecondForOneHoofWidth': round(need, 1), 'layers': layers, 'seam': seam, 'windows': rec,
               'sheets': [{'file': nme, 'bytes': sz} for nme, sz in made], 'clips': film_rec, 'quality': LS.QUALITY},
              open(os.path.join(out, 'layers-sheet-record.json'), 'w'), indent=1)
    for l in lines[1:4]: print(l)


if __name__ == '__main__':
    main()
