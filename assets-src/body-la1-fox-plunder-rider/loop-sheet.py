#!/usr/bin/env python3
"""THE FOX PLUNDER-RIDER'S GALLOP AS A LOOP, BEFORE IT IS CUT (the lead's order of Dec 5, 2026, 4:17 AM MT: `THE
NEXT SHEET IS THE GALLOP AS A LOOP, step by step at the game's rate on land 1's floor beside a Boar Raider running,
wide and upright phone at 100 percent, as the Herald's walk sheet was; I look at it before any other key is taken`).

  python3 assets-src/body-la1-fox-plunder-rider/loop-sheet.py <main> "<the tree's words>"
      from the repo's root, after the floor's stills (look.json's `floors`, the game's own page)

Nothing of the game is typed. The step rate is `sim_step_hz`; the poses a second are the row Move of the clip table
(src/data/plan-tables/ENEMIES-behaviours.json, the column Regular) at the gait look.json's `loop.gait` names with
the card's line; the key at a tick is the code's rule (src/world/bodies/clip.ts, `keyAt`: the whole part of
tick * rate / step rate, round the clip); the ground a second is `speed_run` (or the gait's own) of
`knight_ride_speed_L_s`, as src/sim/boss/kit.ts reads a boss's gaits. The Boar Raider's keys, size and anchor are
its builder's part as this tree holds it, at its own gait in src/data/rosters.json.

HOW A KEY OF THE FOX IS SET: one factor for the take (its scale figure as tall as the approved body); DOWN, by
look.json's `plant`: 'take' (the PICK of this sheet) leaves every key over the take's ONE ground line (the lowest
planted hoof of the take), as high as it was painted, so the rider keeps his height and the body comes down once
a turn; 'own' sets each planted key (`onGround`) on its own lowest hoof, which was run and not kept: the rider
then dips for one key in four (the figure is in RECIPE.md); ACROSS, the rider on one column: the fox, the cloak
and the chest of each key are laid over those of key 1 at the shift at which they differ least (found on the pictures, the top share of
key 1), so the legs move under a rider who does not jump sideways. The same shift gives how far the rider rises and
falls from key to key, which is said. The code's squash and lean are NOT laid and neither body is moved over the
floor.

IT PROVES BEFORE IT WRITES: the take holds the figures named; no two keys are one picture; in each window every
tick's cell differs from the tick before it exactly where a key of either body changes; each of the Fox's keys,
read back from the DRAWN cell (the cell less the floor), stands as tall as its factor says, within 1.5 px. Where
one does not hold it stops with `NOT PROVEN`. A film of three seconds goes under out/work/ and is never committed.
"""
import glob, hashlib, importlib.util, io, json, os, re, subprocess, sys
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
spec = importlib.util.spec_from_file_location('look_sheet', os.path.join(ROOT, 'assets-src/body-la1-warhorn-herald/look-sheet.py'))
LS = importlib.util.module_from_spec(spec); spec.loader.exec_module(LS)

# the sheet's own picks, no number of the game
PER_ROW = 8                     # cells a row of the strip
CELL_W_L, CELL_UP_L, CELL_DOWN_L = 3.8, 2.2, 0.4   # a cell: its width; the floor over and under the ground line
FOX_AT_L, MATE_AT_L = 1.5, 3.35# the rider's column and the Boar Raider's anchor, from the cell's left
BESIDE_L = 1.25                 # the cell's left edge stands this far to the right of the knight (he is not in it)
GROUND_UP_L = 2.6               # and its ground line this far up the floor from him (a plain place, no flowers under the hooves)
BAND = 0.42                     # the rider: this top share of key 1
REACH = (66, 45)                # the search for the rider's shift, in px of the take, across and down
BIG = 3
SECONDS = 3
M, PAD = 28, 6
OUT = 'out/work/bodies-q4/fox'


def data(path):
    return json.load(open(os.path.join(ROOT, 'src/data', path)))


def move_cell():
    for table in data('plan-tables/ENEMIES-behaviours.json')['tables']:
        if table['header'][:2] == ['Clip', 'Regular']:
            return next(r for r in table['rows'] if r[0] == 'Move')[1]
    LS.stop('the clip table has no row Move')


def rate(cell, gait):
    keys = int(re.match(r'(\d+) frames', cell).group(1))
    found = re.search(r'(\d+) frames/s ' + gait + r'\b', cell) or re.search(r'(\d+) ' + gait + r'\b', cell)
    if not found:
        LS.stop(f'the row Move gives no rate at {gait}: {cell}')
    return keys, int(found.group(1))


def gait_of(name):
    for land in data('rosters.json')['lands']:
        for body in land['bodies']:
            if body['name'] == name:
                c = body['fields']['Stats']['classes']
                return (c.get('gait') or c.get('speed'))['class']
    LS.stop(f'the rosters name no {name}')


def setting(name):
    return data('settings.json')[name]['value']


def body_only(im):
    """The key without its loose pieces (the coins in the air): the largest piece of paint."""
    a = np.asarray(im)[..., 3] > LS.ALPHA_MIN
    lab, n = ndimage.label(a)
    sizes = ndimage.sum(a, lab, range(1, n + 1))
    return lab == 1 + int(np.argmax(sizes))


def shade(im):
    p = np.asarray(im).astype(float)
    return (p[..., :3].mean(-1) * p[..., 3] / 255.0), p[..., 3]


def rider_shift(a, b):
    """(dx, dy): the paint of key b at (x + dx, y + dy) lies over the paint of key a at (x, y), where the rider
    (the top BAND of a) differs least. Coarse, then fine."""
    ga, aa = shade(a); gb, ab = shade(b)
    rows = int(a.height * BAND)
    ga, aa = ga[:rows], aa[:rows]
    rx, ry = REACH
    gp = np.pad(gb, ((ry, ry + a.height), (rx, rx + a.width))); ap = np.pad(ab, ((ry, ry + a.height), (rx, rx + a.width)))

    def cost(dx, dy):
        y, x = ry + dy, rx + dx
        return float(np.abs(gp[y:y + rows, x:x + a.width] - ga).mean() + np.abs(ap[y:y + rows, x:x + a.width] - aa).mean())

    best = min(((cost(dx, dy), dx, dy) for dx in range(-rx, rx + 1, 3) for dy in range(-ry, ry + 1, 3)))
    best = min(((cost(dx, dy), dx, dy) for dx in range(max(-rx, best[1] - 3), min(rx, best[1] + 3) + 1) for dy in range(max(-ry, best[2] - 3), min(ry, best[2] + 3) + 1)))
    if abs(best[1]) == rx or abs(best[2]) == ry:
        LS.stop('the rider\'s shift lies at the edge of the search')
    return best[1], best[2], best[0]


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    main_sha, tree = sys.argv[1], sys.argv[2]
    look = json.load(open(os.path.join(HERE, 'look.json')))
    lp = look['loop']
    hz = setting('sim_step_hz')
    cell = move_cell()
    n, per_s = rate(cell, lp['gait'])
    _, burst_s = rate(cell, lp['burstGait'])
    mate = lp['mate']
    mate_gait = gait_of(mate['name'])
    mate_n, mate_per_s = rate(cell, mate_gait)
    ride = setting('knight_ride_speed_L_s')
    ground = {g: setting('speed_' + g.lower()) * ride for g in (lp['gait'], lp['burstGait'], mate_gait)}

    L = LS.drawn_length(look['className'])
    approved = LS.trim(Image.open(os.path.join(HERE, look['approved'])).convert('RGBA'))
    t = look['takes']['move']
    take = Image.open(os.path.join(HERE, t['file'])).convert('RGBA')
    figs = LS.figures(take)
    if len(figs) != len(t['figures']):
        LS.stop(f"{t['file']} holds {len(figs)} figures, look.json names {len(t['figures'])}")
    by = {nme: dict(box=box, im=cut) for nme, (box, cut) in zip(t['figures'], figs)}
    names = lp['keys']
    if len(names) != n:
        LS.stop(f'look.json names {len(names)} keys of the gallop, the table\'s row Move gives {n}')
    f = approved.height / by[t['cal']]['im'].height
    ground_row = max(by[k]['box'][3] for k in t['onGround'])
    if len({by[k]['im'].tobytes() for k in names}) != n:
        LS.stop('two keys of the gallop are one picture')
    first = by[names[0]]
    shifts = {names[0]: (0, 0, 0.0)}
    for k in names[1:]:
        shifts[k] = rider_shift(first['im'], by[k]['im'])
    col_take = first['im'].width * lp['riderColumnShare']         # the rider's column on key 1, px of the take
    # per key, in px of the take: the column's place in the key's own cut; the lift of its lowest paint; the rider's rise
    geo = {}
    for k in names:
        dx, dy, _ = shifts[k]
        own_ground = by[k]['box'][3] if (lp['plant'] == 'own' and k in t['onGround']) else ground_row   # look.json's `plant`: 'own' sets a planted key on its own lowest paint, 'take' leaves every key over the take's one ground line
        geo[k] = dict(col=col_take + dx, lift=own_ground - by[k]['box'][3], riderUp=own_ground - (by[k]['box'][1] + dy))
    for k in names:
        geo[k]['rise'] = geo[k]['riderUp'] - geo[names[0]]['riderUp']
    part = json.load(open(os.path.join(ROOT, mate['part'], 'part.json')))
    mate_names = part['looks'][0]['sets']['move']
    if len(mate_names) != mate_n:
        LS.stop(f"the {mate['name']} holds {len(mate_names)} keys of its move, the table says {mate_n}")
    mate_L = LS.drawn_length(mate['className'])
    if abs(part['size']['L'] - mate_L) > 1e-9:
        LS.stop(f"the {mate['name']}'s part says {part['size']['L']} L, the plan's table {mate_L}")
    mate_files = [next(fr['file'] for fr in part['frames'] if fr['name'] == m) for m in mate_names]
    mate_ims = [Image.open(os.path.join(ROOT, mate['part'], p)).convert('RGBA') for p in mate_files]

    def key_at(tick, keys_n, rate_s):
        return int(tick * rate_s // hz) % keys_n

    ticks = lp['ticks']
    f_t, f_h, f_b, f_s = (ImageFont.truetype(LS.BOLD, 30), ImageFont.truetype(LS.BOLD, 20), ImageFont.truetype(LS.FONT, 18), ImageFont.truetype(LS.FONT, 15))
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    blocks, auto, rec_w = [], [], {}
    wide_keys = None
    for win, fl in look['floors'].items():
        facts = json.load(open(os.path.join(ROOT, fl['facts'])))
        if facts.get('secondRideEqual') is not True: LS.stop(f'{win}: the ride was not found equal on a second ride')
        g = glob.glob(os.path.join(ROOT, fl['still'], '*.png'))
        if len(g) != 1: LS.stop(f'{win}: {len(g)} stills')
        still = Image.open(g[0]).convert('RGB')
        v, r = facts['floor']['view'], facts['floor']['rider']
        per = still.width / v['w']
        kx, ky = (r['x'] - (v['x'] - v['w'] / 2)) * per, (r['y'] - (v['y'] - v['h'] / 2)) * per
        cw, ch = round(CELL_W_L * per), round((CELL_UP_L + CELL_DOWN_L) * per)
        x0, y0 = round(kx + BESIDE_L * per), round(ky - (GROUND_UP_L + CELL_UP_L) * per)
        if x0 + cw > still.width or y0 < 0 or y0 + ch > still.height: LS.stop(f'{win}: the cell leaves the still')
        floor = still.crop((x0, y0, x0 + cw, y0 + ch))
        gy = round(CELL_UP_L * per)
        F = f * L * per / approved.height
        keys = {k: LS.scaled(by[k]['im'], F) for k in names}
        mf = mate_L * per / part['size']['px']
        mates = [LS.scaled(m, mf) for m in mate_ims]
        split = round((FOX_AT_L + MATE_AT_L) / 2 * per + 0.35 * per)

        def frame(tick):
            c = floor.copy()
            k = names[key_at(tick, n, per_s)]
            c.paste(keys[k], (round(FOX_AT_L * per - geo[k]['col'] * F), round(gy - geo[k]['lift'] * F - keys[k].height)), keys[k])
            m = mates[key_at(tick, mate_n, mate_per_s)]
            c.paste(m, (round(MATE_AT_L * per - part['anchor'][0] * mf), round(gy - part['anchor'][1] * mf)), m)
            return c

        cells = [frame(tk) for tk in range(ticks)]
        for tk in range(1, ticks):
            same = key_at(tk, n, per_s) == key_at(tk - 1, n, per_s) and key_at(tk, mate_n, mate_per_s) == key_at(tk - 1, mate_n, mate_per_s)
            if (cells[tk].tobytes() == cells[tk - 1].tobytes()) != same:
                LS.stop(f'{win}: tick {tk} and the tick before it do not differ as their keys do')
        drawn = {}
        for i, k in enumerate(names):
            tk = next(x for x in range(ticks) if key_at(x, n, per_s) == i)
            d = np.abs(np.asarray(cells[tk]).astype(int) - np.asarray(floor).astype(int)).sum(-1)[:, :split] > 24
            ys, xs = np.where(d)
            want = by[k]['im'].height * F
            if abs((ys.max() + 1 - ys.min()) - want) > 1.5: LS.stop(f'{win}, {k}: drawn {ys.max() + 1 - ys.min()} px tall, the factor says {want:.1f}')
            if xs.max() + 1 >= split: LS.stop(f'{win}, {k}: the Fox reaches the Boar Raider\'s half of the cell')
            drawn[k] = [int(xs.max() + 1 - xs.min()), int(ys.max() + 1 - ys.min())]
        rec_w[win] = dict(pxPerL=round(per, 3), step=facts['floor']['step'], seed=facts['seed'], level=facts['level'], capRow=facts['capRow'], handedView=facts['view'],
                          replaySha256=facts['replaySha256'], secondRideEqual=True, cell=[cw, ch], drawnPx=drawn,
                          liftPx={k: round(geo[k]['lift'] * F, 1) for k in names}, riderRisePx={k: round(geo[k]['rise'] * F, 1) for k in names},
                          legsShiftPx={k: round(shifts[k][0] * F, 1) for k in names})
        auto.append(f"{fl['short'].capitalize()}: the floor is the game's own page (npm run view) on step {facts['floor']['step']} of my ride of {facts['level']}, seed {facts['seed']}; "
                    f"the rules were handed a view {facts['view']['w']:.3f} by {facts['view']['h']:.3f} L with the '{facts['capRow']}' row of caps; the replay came equal on a second ride (sha256 {facts['replaySha256'][:12]}).")
        blocks.append((win, fl, per, cw, ch, cells, floor, keys, gy, F, frame))
        if wide_keys is None: wide_keys = (per, keys, floor, gy, F, cw, ch, frame)

    stay = [sum(1 for x in range(n * hz) if key_at(x, n, per_s) == i) / per_s for i in range(n)]
    cycle_s = n / per_s
    first_w = next(iter(rec_w.values()))
    per0 = first_w['pxPerL']
    lines = [
        f"THE STRIPS: {ticks} ticks of the rules ({hz} a second) from tick 0, a cell a tick, left to right and down, at 100 percent of each window. The Fox's {n} gallop keys at {per_s} a second "
        f"(the row Move at {lp['gait']}: {lp['gaitPick']}), so a key stands {hz / per_s:.2f} ticks ({', '.join(str(sum(1 for x in range(ticks) if x < n * hz // per_s + 1 and key_at(x, n, per_s) == i and x // (n * hz / per_s) < 1)) for i in range(n))} ticks in the first turn) and the loop turns in {cycle_s * hz:.1f} ticks ({cycle_s:.3f} s); in a burst at {lp['burstGait']} {burst_s} a second. "
        f"Beside him the regular {mate['name']} ({mate_n} keys at {mate_per_s} a second, {mate_gait}, its builder's part as this tree holds it). Under each cell: the tick, his key | the {mate['name']}'s key.",
        f"THE GROUND, by the data's names: at {lp['gait']} he covers {ground[lp['gait']]:.2f} L a second ({ground[lp['gait']] * cycle_s:.2f} L a turn of the loop, {ground[lp['gait']] / per_s:.2f} L a key); "
        f"at {lp['burstGait']} {ground[lp['burstGait']]:.2f} L a second ({ground[lp['burstGait']] * n / burst_s:.2f} L a turn). His stretched key is {first_w['drawnPx'][names[2]][0] / per0:.2f} L from nose to hind hoof. "
        f"The {mate['name']} at {mate_gait} covers {ground[mate_gait]:.2f} L a second.",
        "MEASURED on the keys at the wide window's size: " + '; '.join(
            f"{lp['says_keys'][k]} {first_w['drawnPx'][k][0]}x{first_w['drawnPx'][k][1]} px, lowest hoof {first_w['liftPx'][k]:g} px over the line, the rider {first_w['riderRisePx'][k]:+g} px against key 1" for k in names)
        + f". The rider's rise and fall across the loop is {max(v for v in first_w['riderRisePx'].values()) - min(v for v in first_w['riderRisePx'].values()):g} px.",
        "HOW IT IS LAID: the keys change by a cut, as the game changes them; the code's squash and lean are NOT laid and the bodies stand in place (the game moves them over the floor). "
        "The Fox's keys are figures of a working take laid by this script: in no pack, no shadow, no edge. The Boar Raider's keys are its cut keys without their edge and shadow.",
    ] + auto + [tree, LS.STATUS]
    says = ['WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md). ' + lp['says']]
    W = max(M * 2 + PER_ROW * (b[3] + PAD) for b in blocks)
    per_w, wkeys, wfloor, wgy, wF, wcw, wch, wframe = wide_keys
    zw, zh = round(2.75 * per_w) * BIG, wch * BIG
    title = LS.wrap(probe, lp['title'], f_t, W - 2 * M)
    w_lines = [l for para in lines for l in LS.wrap(probe, para, f_s, W - 2 * M)]
    w_says = [l for para in says for l in LS.wrap(probe, para, f_b, W - 2 * M)]
    rows_n = -(-ticks // PER_ROW)
    H = M + len(title) * 38 + 10 + len(w_says) * 24 + 12 + sum(30 + rows_n * (b[4] + 22 + PAD) + 10 for b in blocks) + 30 + zh + 50 + len(w_lines) * 20 + M
    sheet = Image.new('RGB', (W, H), (24, 24, 28)); d = ImageDraw.Draw(sheet)
    y = M
    for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 38
    y += 10
    for l in w_says: d.text((M, y), l, font=f_b, fill=(232, 232, 232)); y += 24
    y += 12
    for win, fl, per, cw, ch, cells, floor, keys, gy, F, frame in blocks:
        d.text((M, y), fl['label'].format(per=round(per, 1)), font=f_h, fill=(255, 214, 120)); y += 30
        for r0 in range(0, ticks, PER_ROW):
            for i, tk in enumerate(range(r0, min(ticks, r0 + PER_ROW))):
                x = M + i * (cw + PAD)
                sheet.paste(cells[tk], (x, y))
                d.text((x + 2, y + ch + 2), f'tick {tk}   key {key_at(tk, n, per_s) + 1} | {key_at(tk, mate_n, mate_per_s) + 1}', font=f_s, fill=(210, 210, 210))
            y += ch + 22 + PAD
        y += 10
    d.text((M, y), f"THE {n} KEYS AT {BIG}00 PERCENT of the wide window, the same pixels: the white line is the rider's column, the pale line the floor's line", font=f_h, fill=(255, 214, 120)); y += 30
    for i, k in enumerate(names):
        c = wfloor.copy()
        c.paste(wkeys[k], (round(FOX_AT_L * per_w - geo[k]['col'] * wF), round(wgy - geo[k]['lift'] * wF - wkeys[k].height)), wkeys[k])
        c = c.crop((0, 0, round(2.75 * per_w), wch)).resize((zw, zh), Image.NEAREST)
        dz = ImageDraw.Draw(c)
        dz.line([(0, wgy * BIG), (zw, wgy * BIG)], fill=(255, 222, 150), width=1)
        dz.line([(round(FOX_AT_L * per_w) * BIG, 0), (round(FOX_AT_L * per_w) * BIG, zh)], fill=(255, 255, 255), width=1)
        x = M + i * (zw + PAD)
        sheet.paste(c, (x, y))
        d.text((x + 2, y + zh + 4), f"key {i + 1}, {lp['says_keys'][k]}", font=f_b, fill=(232, 232, 232))
    y += zh + 50
    for l in w_lines: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 20
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    name = f"Dusk Knight - {lp['what']} on main {main_sha} - {W}x{H}.jpg"
    for old in glob.glob(os.path.join(out, f"Dusk Knight - {lp['what']} on main *")): _removes_nothing(old)
    sheet.save(os.path.join(out, name), quality=LS.QUALITY)
    size = os.path.getsize(os.path.join(out, name))
    if size > LS.MOST: LS.stop(f'{name}: {size} B is over the proof\'s limit')

    # the film: SECONDS at the step rate, a frame a tick, the wide window's cell at 100 and at 300 percent. Never committed.
    os.makedirs(os.path.join(ROOT, OUT), exist_ok=True)
    fw, fh = wcw + wcw * BIG + 3 * PAD, wch * BIG + 2 * PAD
    fw, fh = fw + fw % 2, fh + fh % 2
    film = os.path.join(ROOT, OUT, f"Dusk Knight - {lp['filmWhat']} - {fw}x{fh}.mp4")
    enc = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{fw}x{fh}', '-r', str(hz), '-i', '-',
                            '-c:v', 'libx264', '-crf', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', film], stdin=subprocess.PIPE)
    seen = {}
    for tk in range(SECONDS * hz):
        c = wframe(tk)
        fr = Image.new('RGB', (fw, fh), (24, 24, 28))
        fr.paste(c, (PAD, (fh - wch) // 2)); fr.paste(c.resize((wcw * BIG, wch * BIG), Image.NEAREST), (wcw + 2 * PAD, PAD))
        raw = fr.tobytes()
        seen[(key_at(tk, n, per_s), key_at(tk, mate_n, mate_per_s))] = hashlib.sha256(raw).hexdigest()
        enc.stdin.write(raw)
    enc.stdin.close()
    if enc.wait() != 0: LS.stop('the film was not written')
    if len(set(seen.values())) != len(seen): LS.stop('two frames of the film with different keys are one picture')
    json.dump(dict(main=main_sha, tree=tree, take=t['file'], takeSha256=hashlib.sha256(open(os.path.join(HERE, t['file']), 'rb').read()).hexdigest(), stepHz=hz,
                   gait=lp['gait'], keys=names, posesPerS=per_s, burstGait=lp['burstGait'], burstPosesPerS=burst_s, ticksAKey=hz / per_s, loopS=cycle_s,
                   groundLs=ground, factor=round(f, 5), groundRow=ground_row, riderShiftTakePx={k: list(shifts[k][:2]) for k in names},
                   mate=dict(body=mate['name'], part=mate['part'], gait=mate_gait, keys=mate_n, posesPerS=mate_per_s, files=mate_files),
                   windows=rec_w, sheet=dict(file=name, bytes=size),
                   film=dict(name=os.path.basename(film), bytes=os.path.getsize(film), frames=SECONDS * hz, differentPictures=len(seen), committed=False)),
              open(os.path.join(out, 'loop-sheet-record.json'), 'w'), indent=1)
    print(name, size)
    print(film, os.path.getsize(film))
    for l in lines[:3]: print(l)
    print({k: shifts[k] for k in names})


if __name__ == '__main__':
    main()
