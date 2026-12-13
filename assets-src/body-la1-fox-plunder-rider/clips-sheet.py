#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S CLIPS, KEY BY KEY (the lead's order of Dec 5, 2026, 4:17 AM MT: `the three tells (Caltrop
Spill, Knife Flick, Wheel and Gore), Head Off, the opening pose, flinch, entry, escape, death`, a sheet a clip; of
4:54 AM: the knives `bright steel with the dark edge and room between them so they read as knives at 100 percent in
the wide window`).

  python3 assets-src/body-la1-fox-plunder-rider/clips-sheet.py <sheet> <main> "<the tree's words>"
      from the repo's root, after cut-keys.py, make-part.py and derive.py, and after the floor's stills
      (look.json's `floors`, the game's own page). <sheet> is a name of look.json's `clips`.

ONE SHEET A CLIP: its keys left to right, three times: at 100 percent of the wide window, at 100 percent of the
upright phone, and at 300 percent of the wide window (nearest pixel), each on land 1's floor from the game's own
page. A cell names a key of the rider's layer and the boar key under it (the boar gallops on under a clip the rider
makes at the run), or one baked key alone. Nothing of the game is typed: the size is part.json's, the layers and the
saddle marks are layers.json's.

HOW A CELL IS DRAWN: as the game lays the part: the boar's key, the boar's edge, the rider's key, the rider's edge,
the rider set by that boar key's saddle mark; a baked key: the key, its edge. No shadow (the code's), no squash.

WHAT IT PROVES BEFORE IT WRITES (it stops with NOT PROVEN otherwise):
  the keys     no two keys of the sheet are one picture, and no two cells of a strip are equal pixel for pixel.
  the size     the drawn body read back from the 100 percent cell (the cell less its floor) is as tall and as wide as
               the part's key says within 2 px.
  the seam     for every rider key of the sheet at EVERY boar key: the rider's edge holds no pixel over the boar's
               paint, and rider and boar are one piece of paint beside the rider's loose pieces.
  loose pieces each rider key holds at most the coins keys.json allows (and, where keys.json names them, the loose
               things its own act throws), and none of them reaches as low as the floor's line.
  the steel    (a sheet that names `steel`): on the DRAWN cell of the wide window at 100 percent, the bright steel
               over the named key is read back from the picture (pale, nearly grey pixels that the floor did not
               hold): how many pieces it stands in, how long and how thick each is, the narrowest gap between two of
               them, and how far their tips (their outer halves) stand clear of each other.
"""
import glob, importlib.util, json, os, sys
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
CELL_UP_L, CELL_DOWN_L = 2.45, 0.3      # a cell: the floor over and under the ground line
CELL_W_L, CELL_AT_L = 2.3, 1.2          # a cell's width, and the anchor's place in it
BIG = 3
M, PAD = 28, 6
STEEL_MIN, STEEL_GREY = 170, 26         # steel read back from a picture: every channel over the first, the channels within the second of each other


def main():
    if len(sys.argv) != 4: raise SystemExit(__doc__)
    which, main_sha, tree = sys.argv[1:]
    look = json.load(open(os.path.join(HERE, 'look.json')))
    cl = look['clips'][which]
    spec = json.load(open(os.path.join(HERE, 'keys.json')))
    part = json.load(open(os.path.join(HERE, 'part.json')))
    layers = json.load(open(os.path.join(HERE, 'layers.json')))
    whole = json.load(open(os.path.join(HERE, 'keys', 'index.json')))
    index = {**whole['keys'], **whole.get('beside', {})}                # `beside-<name>`: a choice cut as a key is, shown beside a key, no key of the part
    L = LS.drawn_length(look['className'])
    if abs(part['size']['L'] - L) > 1e-9: LS.stop(f"part.json says {part['size']['L']} L, the plan's table {L}")
    px_L = part['size']['px'] / L
    ax, ay = part['anchor']
    sets = part['looks'][0]['sets']
    boar = sets[layers['under']]
    level = json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']['edge_contour_alpha_pct']['value'] / 100 * 255
    over = spec['layers']['over']
    cells = cl['cells']                                                  # [{rider, boar, say}] or [{key, say}]
    cell_w, cell_at = cl.get('cellWideL', CELL_W_L), cl.get('cellAnchorL', CELL_AT_L)   # a sheet of wider keys (a stretched flight) names a wider cell
    for c in cells:
        for k in ('rider', 'boar', 'key'):
            if k in c and c[k] not in index: LS.stop(f"{c[k]} is no key of the part")

    def pic(sub, name):
        if name.startswith('beside-'):
            return Image.open(os.path.join(HERE, 'beside', ('edge-' if sub == 'edge' else '') + name + '.png')).convert('RGBA')
        return Image.open(os.path.join(HERE, sub, name + '.png')).convert('RGBA')

    def offset(b):
        return round(layers['saddle'][b][0] - layers['seat'][0]), round(layers['saddle'][b][1] - layers['seat'][1])

    def moved(im, dx, dy):
        c = Image.new('RGBA', im.size, (0, 0, 0, 0)); c.paste(im, (dx, dy))
        return c

    def compose(c):
        if 'key' in c:
            k = pic('keys', c['key']); k.alpha_composite(pic('edge', c['key']))
            return k
        k = pic('keys', c['boar']); k.alpha_composite(pic('edge', c['boar']))
        dx, dy = offset(c['boar'])
        k.alpha_composite(moved(pic('keys', c['rider']), dx, dy)); k.alpha_composite(moved(pic('edge', c['rider']), dx, dy))
        return k

    # the keys: no two one picture
    names = [c.get('rider', c.get('key')) for c in cells]
    seen = {}
    for n in dict.fromkeys(names):
        b = pic('keys', n).tobytes()
        if b in seen: LS.stop(f'{n} and {seen[b]} are one picture')
        seen[b] = n

    # the seam and the loose pieces, on the part's canvas
    seam, loose = {}, {}
    for n in dict.fromkeys(c['rider'] for c in cells if 'rider' in c):
        allowed = over['coinsAtMost'] + over.get('looseBeside', {}).get(n, 0)
        if index[n]['loose'] > allowed: LS.stop(f"{n}: {index[n]['loose']} loose pieces, {allowed} allowed")
        loose[n] = index[n]['loose']
        worst_shared = None
        for b in boar:
            dx, dy = offset(b)
            bk = np.asarray(pic('keys', b))[..., 3]
            rk = np.asarray(moved(pic('keys', n), dx, dy))[..., 3]
            re = np.asarray(moved(pic('edge', n), dx, dy))[..., 3]
            n_over = int(((re > 0) & (bk >= level)).sum())
            if n_over: LS.stop(f"{n} over {b}: {n_over} px of the rider's edge lie over the boar's paint")
            rp, bp = rk > LS.ALPHA_MIN, bk > LS.ALPHA_MIN
            lab, pieces = ndimage.label(rp | bp)
            if pieces > index[n]['loose'] + 1: LS.stop(f"{n} over {b}: {pieces} pieces of paint, not one body and his {index[n]['loose']} loose pieces")
            low = np.where(rp.any(1))[0].max()
            if low >= ay: LS.stop(f"{n} over {b}: the rider's paint reaches the floor's line")
            shared = int((rp & bp).sum())
            worst_shared = shared if worst_shared is None else min(worst_shared, shared)
        seam[n] = {'riderEdgeOverBoarPx': 0, 'leastSharedPaintPx': worst_shared, 'loose': index[n]['loose']}

    comps = [compose(c) for c in cells]
    al = np.zeros((spec['canvas']['height'], spec['canvas']['width']), bool)
    for c in comps: al |= np.asarray(c)[..., 3] > 0
    ys, xs = np.where(al)
    box = (int(xs.min()) - 2, int(ys.min()) - 2, int(xs.max()) + 3, int(ys.max()) + 3)

    strips, auto, rec, steel_rec = [], [], {}, None
    per_wide = None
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
        if per_wide is None: per_wide = per
        cw, ch = round(cell_w * per), round((CELL_UP_L + CELL_DOWN_L) * per)
        x0, y0 = round(kx + fl['besideL'] * per), round(ky - (fl['groundUpL'] + CELL_UP_L) * per)
        if x0 < 0 or x0 + cw > still.width or y0 < 0 or y0 + ch > still.height: LS.stop(f'{win}: the cell leaves the still')
        floor = still.crop((x0, y0, x0 + cw, y0 + ch))
        gy = round(CELL_UP_L * per)
        at = (round((ax - box[0]) * F), round((ay - box[1]) * F))
        drawn, sizes = [], []
        for c, comp in zip(cells, comps):
            s = LS.scaled(comp.crop(box), F)
            cell = floor.copy(); cell.paste(s, (round(cell_at * per) - at[0], gy - at[1]), s)
            d = np.abs(np.asarray(cell).astype(int) - np.asarray(floor).astype(int)).sum(-1) > 24
            dy_, dx_ = np.where(d)
            a = np.asarray(comp)[..., 3] > 0
            rows, cols = np.where(a.any(1))[0], np.where(a.any(0))[0]
            want_h, want_w = (rows.max() + 1 - rows.min()) * F, (cols.max() + 1 - cols.min()) * F
            got_h, got_w = int(dy_.max() + 1 - dy_.min()), int(dx_.max() + 1 - dx_.min())
            if abs(got_h - want_h) > 2 or abs(got_w - want_w) > 2:
                LS.stop(f"{win}, {c.get('rider', c.get('key'))}: drawn {got_w} by {got_h} px, the part says {want_w:.1f} by {want_h:.1f}")
            drawn.append(cell); sizes.append([got_w, got_h])
        for i in range(len(drawn)):
            for j in range(i):
                if drawn[i].tobytes() == drawn[j].tobytes(): LS.stop(f'{win}: cells {j + 1} and {i + 1} are equal pixel for pixel')
        rec[win] = dict(pxPerL=round(per, 3), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'], capRow=facts['capRow'], handedView=facts['view'],
                        replaySha256=facts['replaySha256'], secondRideEqual=True, cell=[cw, ch], drawn=sizes)
        auto.append(f"{fl['short'].capitalize()}: the floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; "
                    f"the rules were handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride (sha256 {facts['replaySha256'][:12]}).")
        strips.append((fl, per, cw, ch, drawn, floor))
        # THE STEEL, read back from the drawn cell of the first window (the wide one)
        if steel_rec is None and cl.get('steel'):
            steel_rec = {}
            for want in cl['steel']:
                i = names.index(want['key'])
                p, f0 = np.asarray(drawn[i]).astype(int), np.asarray(floor).astype(int)
                m = (p.min(-1) >= STEEL_MIN) & (p.max(-1) - p.min(-1) <= STEEL_GREY) & (np.abs(p - f0).sum(-1) > 24)
                # the part of the cell over a row of the part's canvas (look.json: over the fox's ear tips, where only the raised blades stand)
                row = gy - round((ay - want['overCanvasRow'] - offset(cells[i]['boar'])[1]) * F)
                reg = np.zeros_like(m); reg[:row] = True
                m &= reg
                lab, k = ndimage.label(m, structure=np.ones((3, 3)))
                pcs = []
                for q in range(1, k + 1):
                    yy, xx = np.where(lab == q)
                    if len(yy) < want['leastPx']: continue
                    pcs.append({'px': int(len(yy)), 'longPx': round(float(np.hypot(xx.max() - xx.min() + 1, yy.max() - yy.min() + 1)), 1),
                                'thickPx': round(float(2 * ndimage.distance_transform_edt(lab == q).max() - 1), 1), 'mask': lab == q})
                gap = None
                for a_ in range(len(pcs)):
                    for b_ in range(a_):
                        dist = float(ndimage.distance_transform_edt(~pcs[a_]['mask'])[pcs[b_]['mask']].min())
                        gap = dist if gap is None else min(gap, dist)
                # THE TIPS (the lead, Dec 5, 2026, 5:45 AM MT: `the tips clear of each other by at least 3 px`): a piece's
                # outer half is the half of it, along its own long axis, that lies farther from the other pieces (the
                # blades part from one fist); the least distance between two pieces' outer halves is how far the tips
                # stand clear of each other
                tips = None
                if len(pcs) > 1:
                    outer = []
                    for i_, q in enumerate(pcs):
                        yy, xx = np.where(q['mask'])
                        pts = np.stack([xx, yy], 1).astype(float)
                        c = pts.mean(0)
                        t = (pts - c) @ np.linalg.svd(pts - c, full_matrices=False)[2][0]
                        oc = np.concatenate([np.stack(np.where(o['mask'])[::-1], 1) for j_, o in enumerate(pcs) if j_ != i_]).mean(0)
                        far = max((pts[t.argmin()], pts[t.argmax()]), key=lambda e: float(np.hypot(*(e - oc))))
                        half = (t > 0) if ((far - c) @ np.linalg.svd(pts - c, full_matrices=False)[2][0]) > 0 else (t < 0)
                        outer.append(pts[half])
                    for a_ in range(len(outer)):
                        for b_ in range(a_):
                            d_ = float(np.sqrt(((outer[a_][:, None, :] - outer[b_][None, :, :]) ** 2).sum(-1)).min())
                            tips = d_ if tips is None else min(tips, d_)
                steel_rec[want['key']] = {'pieces': len(pcs), 'tipsClearPx': None if tips is None else round(tips, 1), 'longPx': [q['longPx'] for q in pcs], 'px': [q['px'] for q in pcs], 'thickPx': [q['thickPx'] for q in pcs],
                                          'narrowestGapPx': None if gap is None else round(gap, 1),
                                          'steelPxInRegion': int(m.sum())}

    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    wfl, wper, wcw, wch, wdrawn, wfloor = strips[0]
    zw, zh = wcw * BIG, wch * BIG
    n = len(cells)
    W = M * 2 + n * (zw + PAD)
    lines = []
    if seam:
        lines.append("THE SEAM AND THE LOOSE PIECES, MEASURED on the part's canvas for each rider key of this sheet at EVERY one of the boar's "
                     f"{len(boar)} keys: the rider's edge holds 0 px over the boar's paint; rider and boar are one piece of paint beside his loose pieces; no paint of the rider's key reaches the floor's line. Loose pieces a key: "
                     + ', '.join(f"{c['say'].split(':')[0].replace('BESIDE, no key of the part', 'beside, ' + c['say'].split(': ')[1].split(' with')[0])} {loose[c['rider']]}" for c in cells if 'rider' in c) + '.')
    if steel_rec:
        def said(k): return next(c['say'] for c in cells if c.get('rider', c.get('key')) == k).split(':')[0].replace('BESIDE, no key of the part', 'the choice beside')
        lines.append("THE STEEL, MEASURED on the DRAWN cell of the wide window at 100 percent (pale, nearly grey pixels that the floor did not hold, in the part of the cell over the fox's ear tips, where only the raised blades stand): "
                     + '; '.join(f"{said(k)} ({cl['steelSay'][k]}): {sum(v['px'])} px of bright steel in {v['pieces']} piece{'s' if v['pieces'] != 1 else ''}"
                                 + (f", {', '.join(f'{x:g}' for x in v['longPx'])} px long and {', '.join(f'{x:g}' for x in v['thickPx'])} px thick" if v['pieces'] else '')
                                 + (f", the narrowest gap between two {v['narrowestGapPx']:g} px" if v['narrowestGapPx'] is not None else '')
                                 + (f", the tips (the blades' outer halves) clear of each other by {v['tipsClearPx']:g} px" if v.get('tipsClearPx') is not None else '') for k, v in steel_rec.items())
                     + ". The dark edge takes its own width from each side of a blade: derive.py lays it "
                     + f"{json.load(open(os.path.join(ROOT, 'src/world/bodies/plan-lines.json')))['values']['edge_dark_inside_L']['value'] * per_wide:.1f} px inside the paint in this window.")
    lines += [cl['how'], "THE SIZE, MEASURED: each drawn body read back from its 100 percent cell is as wide and as tall as the part's key says within 2 px. No two keys are one picture; no two cells of a strip are equal."]
    # THE RULER'S FIGURES of this sheet's keys (ruler.json, written by ruler.py from the keys that lie in keys/ now, or it stops)
    RU = load('ruler', os.path.join(HERE, 'ruler.py'))
    rj = json.load(open(os.path.join(HERE, 'ruler.json')))
    if RU.keys_sha(rj['keys']) != rj.get('ofKeys'): LS.stop('NOT PROVEN: ruler.json was not written from the keys that lie in keys/ now; run ruler.py')
    ruled = [(c['say'].split(':')[0], rj['keys'].get(c.get('rider', c.get('key')))) for c in cells if not c.get('rider', c.get('key')).startswith('beside-')]
    lines.append(f"HIS SIZE KEY BY KEY, MEASURED by the ruler (ruler.py: the hamper's wooden face in the first riding key, {rj['breadthPx']} px broad on the part's canvas, laid over each key at every size; "
                 "the breadth is that times the size that agrees best). THE RULER IS COARSE: the tool draws the hamper afresh in every key, so a size has a play of several percent, and it rules only where its play is narrower than twice the 3 percent. "
                 + '; '.join(f"{say}: " + (f"{k['breadthPx']:g} px, {k['verdict']}" if 'breadthPx' in k else k['verdict']) + (f", RESCALED AT THE CUT by {k['rescaledAtTheCut']:g}" if 'rescaledAtTheCut' in k else '') for say, k in ruled if k)
                 + ". A key is rescaled only where two measures call it off on the same side (keys.json, `rescale`); the ruler's own sheet shows every key with the cut laid on it.")
    lines += auto + [tree, LS.STATUS]
    title = LS.wrap(probe, cl['title'], f_t, W - 2 * M)
    w_says = [l for l in LS.wrap(probe, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + cl['says'], f_b, W - 2 * M)]
    w_lines = [l for para in lines for l in LS.wrap(probe, para, f_s, W - 2 * M)]
    H = M + len(title) * 38 + 10 + len(w_says) * 24 + 12 + sum(30 + s[3] + PAD for s in strips) + 30 + zh + 44 + 16 + len(w_lines) * 20 + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 10
    for l in w_says: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    y += 12
    for fl, per, cw, ch, drawn, floor in strips:
        d.text((M, y), fl['label'].format(per=round(per, 1)), font=f_h, fill=(255, 214, 120)); y += 30
        for i, c in enumerate(drawn): sheet.paste(c, (M + i * (zw + PAD), y))
        y += ch + PAD
    d.text((M, y), f"Wide window at {BIG}00 percent, the same pixels", font=f_h, fill=(255, 214, 120)); y += 30
    for i, (c, cell) in enumerate(zip(cells, wdrawn)):
        x = M + i * (zw + PAD)
        sheet.paste(cell.resize((zw, zh), Image.NEAREST), (x, y))
        for k, l in enumerate(LS.wrap(probe, c['say'] + (f" (over boar key {boar.index(c['boar']) + 1})" if 'boar' in c else ''), f_s, zw - 4)[:2]):
            d.text((x + 2, y + zh + 4 + k * 19), l, font=f_s, fill=(232, 232, 232))
    y += zh + 44 + 16
    for l in w_lines: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20

    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {cl['what']} on main {main_sha} - {sheet.width}x{sheet.height}.jpg"
    for old in glob.glob(os.path.join(out, glob.escape(f"Dusk Knight - {cl['what']} on main ") + '*')): _removes_nothing(old)
    sheet.save(os.path.join(out, name), quality=LS.QUALITY)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: LS.stop(f"{name}: {size} B is over the proof's limit")
    if steel_rec:
        for v in steel_rec.values(): v.pop('mask', None)
    json.dump({'main': main_sha, 'tree': tree, 'cells': cells, 'seam': seam, 'steel': steel_rec, 'windows': rec, 'sheet': {'file': name, 'bytes': size}, 'quality': LS.QUALITY},
              open(os.path.join(out, f'clips-sheet-{which}-record.json'), 'w'), indent=1)
    print(name, size)
    for l in lines[:2 if steel_rec else 1]: print(l)


if __name__ == '__main__':
    main()
