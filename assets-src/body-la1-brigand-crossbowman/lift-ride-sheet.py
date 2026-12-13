#!/usr/bin/env python3
"""THE LIFTED CROSSBOWMAN IN THE GAME'S OWN STILLS, TICK BY TICK: his walk into the windup, the strike, the recovery
and the walk again (the lead's condition of Dec 5, 2026, 11:31 AM MT: `the games own stills, not figures laid on a
still: walk into windup into strike into recovery, tick by tick, the wide window and the upright phone at 100 and
300 percent, so that a step of lightness at a change of clip is seen or seen absent`).

  node assets-src/body-la1-brigand-crossbowman/lift-ride.mjs --level LA1.2 --window <w> --kept --limit 16000 --out out/work/bodies-q4/lift/ride-<w>.json
  npm run view -- --replay out/work/bodies-q4/lift/ride-<w>.json --tick <the run's first step> --window <w> --clip <the run's seconds> --keep-frames --no-still --out out/work/bodies-q4/lift/view-<w>
  python3 assets-src/body-la1-brigand-crossbowman/lift-ride-sheet.py <w> "<the tree's words>"        w: wide, phoneUpright
      from the repo's root, after `npm run art` on the lifted keys; the ride and the stills are scratch under out/

EVERY PICTURE HERE IS THE GAME'S: one still a step of the rules, cut about him and nothing laid on it. Where he
stands comes from the ride's facts (his place and the view, a step a row); this script draws no figure. The upper
block is each step at 100 percent, the lower block the same cuts three times enlarged without smoothing; a bar over
a cell is coloured by his state by the rules' own word (move, tell, strike, recover), and the step a state begins
carries its name. Under the blocks one line: the mean CIE lightness of a small box on his trunk, a step a point
(the box holds floor where his arm leaves it: a look, STATED, no measure of the keys).

IT PROVES BEFORE IT WRITES: one still a step of the run, each of the window's size; the facts' steps are the
stills' steps and the stills' ride is the facts' ride by its sha256 (view.json); no two neighbouring stills are equal (whole still), and it counts the cuts about him
that equal the cut before (he stands still inside a key: said on the sheet, not hidden).

THE GAME SHAKES THE SCREEN in this stretch: the scene moves and rolls the whole picture when the knight is hit
(src/scenes/level/model.ts, the shake), and a standing knight is hit more often than a run is long (lift-ride.mjs
writes the steps, `riderHitSteps`). The rules' state does not hold the shake, so the facts cannot name it, and a
cut at his place by the facts would jump with every shaken still and hide what the sheet is for. So the shake is
MEASURED from the stills: the floor's shift against the run's first still on PATCHES squares spread over the
window, by phase correlation, and ONE move and ONE roll about the window's middle fitted to them (least squares;
squares more than FIT_OFF px from the fit, where something walks, are left out and it is fitted again). The cut
FOLLOWS the fitted shake at his place, so that he stays in his cell; a shaken step carries a white mark and the
shift at his place in px. It stops if fewer than FIT_LEAST squares agree. Nothing is laid on a still and no pixel
is changed. The view of the facts does not move in the run; the script stops if it does.

PICKS, mine: CUT_L, TRUNK_UP_L, TRUNK_W_L, TRUNK_H_L, PER_ROW_SMALL, PER_ROW_BIG, BIG, PATCH, PATCHES, FIT_OFF, FIT_LEAST, OVERLAP.

A SHEET OVER THE LIMIT OF A PROOF is not made smaller: the run then lies on two sheets cut at the strike, OVERLAP
steps on both, so that every change of clip stands whole on one sheet.
"""
import glob, importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = 'out/work/bodies-q4/lift'
CUT_L = 0.9             # the side of the cut about him, in L (he stands 0.7 L); at 1.0 the wide sheet is over 3 MB
TRUNK_UP_L = 0.33       # the trunk's box: its middle this far over his ground point
TRUNK_W_L, TRUNK_H_L = 0.16, 0.26
BIG = 3
PER_ROW_SMALL, PER_ROW_BIG = 37, 19
M = 20
PATCH = 128             # px a side of a square of floor the shake is read on
PATCHES = (7, 4)        # squares across and down the window
FIT_OFF = 2.0           # px a square may stand from the fitted shake
FIT_LEAST = 10          # squares that must agree
OVERLAP = 4             # steps on both sheets where a run lies on two
COLOUR = {'move': (120, 170, 255), 'tell': (255, 200, 70), 'strike': (255, 90, 90), 'recover': (130, 220, 150)}


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def load(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m


def lightness(rgb):
    c = rgb.astype(np.float64) / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    y = 0.2126 * c[..., 0] + 0.7152 * c[..., 1] + 0.0722 * c[..., 2]
    return np.where(y > 0.008856, 116 * np.cbrt(y) - 16, 903.3 * y)


def shift_of(ref, now):
    """The whole-pixel shift of `now` against `ref` (two grey squares) by phase correlation: (dx, dy)."""
    fa, fb = np.fft.fft2(ref - ref.mean()), np.fft.fft2(now - now.mean())
    r = fb * np.conj(fa); r /= np.maximum(np.abs(r), 1e-9)
    c = np.fft.ifft2(r).real
    y, x = np.unravel_index(np.argmax(c), c.shape); n = c.shape[0]
    return (x - n if x > n // 2 else x), (y - n if y > n // 2 else y)


def shake_of(first, a, W, H):
    """The shake of still `a` against the first still: (tx, ty, roll) of one move and one roll about the window's
    middle, fitted to the squares' shifts; and how many squares agree. A point p is drawn at p + shift_at(p)."""
    if np.array_equal(first, a): return (0.0, 0.0, 0.0), PATCHES[0] * PATCHES[1]
    grey = lambda px: px.astype(np.float64).mean(axis=2)
    xs = [round((i + 1) * W / (PATCHES[0] + 1)) - PATCH // 2 for i in range(PATCHES[0])]
    ys = [round((j + 1) * H / (PATCHES[1] + 1)) - PATCH // 2 for j in range(PATCHES[1])]
    pts, got = [], []
    for x in xs:
        for y in ys:
            pts.append((x + PATCH / 2 - W / 2, y + PATCH / 2 - H / 2)); got.append(shift_of(grey(first[y:y + PATCH, x:x + PATCH]), grey(a[y:y + PATCH, x:x + PATCH])))
    pts, got = np.array(pts, dtype=np.float64), np.array(got, dtype=np.float64)
    keep = np.ones(len(pts), dtype=bool); fit = np.zeros(3)
    for _ in range(6):
        # dx = tx - roll * y ; dy = ty + roll * x
        A = np.concatenate([np.stack([np.ones(keep.sum()), np.zeros(keep.sum()), -pts[keep, 1]], axis=1), np.stack([np.zeros(keep.sum()), np.ones(keep.sum()), pts[keep, 0]], axis=1)])
        fit = np.linalg.lstsq(A, np.concatenate([got[keep, 0], got[keep, 1]]), rcond=None)[0]
        off = np.hypot(got[:, 0] - (fit[0] - fit[2] * pts[:, 1]), got[:, 1] - (fit[1] + fit[2] * pts[:, 0]))
        if keep.sum() == len(pts) and (off > FIT_OFF).any():       # first leave out by the middle, so that a walker's square cannot bend the fit
            med = np.median(got, axis=0); keep = np.hypot(got[:, 0] - med[0], got[:, 1] - med[1]) <= 12
            continue
        new = off <= FIT_OFF
        if new.sum() < 3 or (new == keep).all(): keep = new; break
        keep = new
    return (float(fit[0]), float(fit[1]), float(fit[2])), int(keep.sum())


def shift_at(fit, x, y, W, H):
    return fit[0] - fit[2] * (y - H / 2), fit[1] + fit[2] * (x - W / 2)


def main():
    if len(sys.argv) != 3: raise SystemExit(__doc__)
    w, tree = sys.argv[1], sys.argv[2]
    LS = load(os.path.join(HERE, 'look-sheet.py'), 'look_sheet')
    facts = json.load(open(os.path.join(ROOT, OUT, f'ride-{w}.facts.json')))
    view = json.load(open(os.path.join(ROOT, OUT, f'view-{w}', 'view.json')))
    run = facts['run']; rows = run['rows']
    clip = [f for f in view['files'] if f['kind'] == 'clip']
    if len(clip) != 1: stop('not one clip in view.json')
    clip = clip[0]
    if clip['firstStep'] != rows[0]['step'] or clip['lastStep'] != rows[-1]['step'] or clip['pictures'] != len(rows): stop("the stills' steps are not the run's")
    if clip['window'] != w or facts['window'] != w: stop('another window')
    if clip['replaySha256'] != facts['replaySha256']: stop('the stills are of another ride than the facts')
    files = sorted(glob.glob(os.path.join(ROOT, clip['file'] + '-frames', 'frame-*.png')))
    if len(files) != len(rows): stop(f'{len(files)} stills for {len(rows)} steps')
    W, H = clip['width'], clip['height']
    cuts, trunk, equal_cut, shakes = [], [], 0, []
    before = None; first = None
    v0 = rows[0]['view']
    for r, f in zip(rows, files):
        im = Image.open(f).convert('RGB')
        if im.size != (W, H): stop('a still of another size')
        a = np.asarray(im)
        if before is not None and np.array_equal(a, before): stop(f"step {r['step']}: the still equals the one before")
        before = a
        v = r['view']; per = W / v['w']
        if v != v0: stop(f"step {r['step']}: the view of the facts moved; the shake cannot be read against the first still")
        if first is None: first = a
        fit, agree = shake_of(first, a, W, H)
        if agree < FIT_LEAST: stop(f"step {r['step']}: only {agree} squares agree on the shake")
        x = (r['x'] - (v['x'] - v['w'] / 2)) * per; y = (r['y'] - (v['y'] - v['h'] / 2)) / v['h'] * H
        sx, sy = (round(q) for q in shift_at(fit, x, y, W, H)); shakes.append((sx, sy)); x += sx; y += sy
        side = round(CUT_L * per); cx, cy = round(x), round(y - 0.36 * per)
        box = (cx - side // 2, cy - side // 2, cx - side // 2 + side, cy - side // 2 + side)
        if box[0] < 0 or box[1] < 0 or box[2] > W or box[3] > H: stop(f"step {r['step']}: the cut leaves the window")
        c = im.crop(box)
        if cuts and np.array_equal(np.asarray(c), np.asarray(cuts[-1])): equal_cut += 1
        cuts.append(c)
        tx, ty = round(x), round(y - TRUNK_UP_L * per); tw, th = round(TRUNK_W_L * per), round(TRUNK_H_L * per)
        trunk.append(float(lightness(a[ty - th // 2: ty + th // 2, tx - tw // 2: tx + tw // 2]).mean()))
    side = cuts[0].width; per = W / rows[0]['view']['w']
    begins = {c['step']: c['st'] for c in run['changes']}; begins[rows[0]['step']] = rows[0]['st']
    f_t, f_h, f_s = ImageFont.truetype(LS.BOLD, 24), ImageFont.truetype(LS.BOLD, 16), ImageFont.truetype(LS.FONT, 13)
    f_x = ImageFont.truetype(LS.FONT, 11)
    wide = 2 * M + PER_ROW_BIG * (side * BIG + 4)
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    names = {'wide': 'the wide window', 'phoneUpright': 'the upright phone'}
    title = LS.wrap(probe, f"Dusk Knight: the Brigand Crossbowman, lifted, in the game's own stills tick by tick: the walk into the windup, the strike, the recovery and the walk again, {names[w]} {W}x{H}, at 100 and at 300 percent", f_t, wide - 2 * M)
    n = len(cuts)
    plot_h = 150
    lo, hi = min(trunk), max(trunk)
    out = os.path.join(HERE, 'proof'); os.makedirs(out, exist_ok=True)
    what = f"Brigand Crossbowman, lifted, the game's own stills tick by tick from the walk through windup, strike and recovery, {names[w]} at 100 and 300 percent"

    def sheet(idx, part):
        """One sheet of the steps `idx` (places in the run); `part` is its words where the run lies on more than one."""
        m = len(idx)
        small_rows = -(-m // PER_ROW_SMALL); big_rows = -(-m // PER_ROW_BIG)
        say = (f"One still a step of the rules ({facts['hz']} a second), steps {rows[0]['step']} to {rows[-1]['step']} of my ride of {facts['level']} (the rules' test switch keptAlive, seed {facts['seed']}), Crossbowman {run['id']}, never hit in it; each cut is {side} px square about him ({per:.1f} px a L) and nothing is laid on it. "
               + (f"THIS SHEET HOLDS steps {rows[idx[0]]['step']} to {rows[idx[-1]]['step']}: {part} " if part else '')
               + f"THE GAME SHAKES THE SCREEN on {sum(1 for q in shakes if q != (0, 0))} of the run's {len(shakes)} steps (the knight is hit; a white mark in the cell's corner, the shift at his place in px over the large cell, measured from the floor of the stills as one move and one roll of the whole picture): the cut follows the shake so that he stays in his cell, and no pixel is changed. "
               f"The bar over a cell: blue the walk (move), amber the windup (tell), red the strike, green the recovery; the step a state begins carries its name. "
               f"{equal_cut} of the run's {n - 1} cuts equal the cut before them pixel for pixel (he stands inside one key and nothing passes him); no two neighbouring whole stills are equal. "
               f"The line under the blocks is the mean CIE lightness of a box of {round(TRUNK_W_L * per)}x{round(TRUNK_H_L * per)} px on his trunk, a step a point, the whole run on every sheet: it holds floor where his arm or the crossbow leaves it, so it is a look and no measure of the keys (STATED).")
        foot = [l for para in (say, tree, LS.STATUS) for l in LS.wrap(probe, para, f_s, wide - 2 * M)]
        high = M + len(title) * 30 + 8 + 24 + small_rows * (side + 22) + 14 + 24 + big_rows * (side * BIG + 26) + 10 + 24 + plot_h + 14 + len(foot) * 17 + M
        s = Image.new('RGB', (wide, high), (24, 24, 28)); d = ImageDraw.Draw(s)
        y = M
        for l in title: d.text((M, y), l, font=f_t, fill=(255, 255, 255)); y += 30
        y += 8
        d.text((M, y), 'At 100 percent, a step a cell', font=f_h, fill=(255, 255, 255)); y += 24
        for k, i in enumerate(idx):
            r, c = rows[i], cuts[i]
            x0, y0 = M + (k % PER_ROW_SMALL) * (side + 2), y + (k // PER_ROW_SMALL) * (side + 22)
            d.rectangle((x0, y0 + 12, x0 + side - 1, y0 + 16), fill=COLOUR[r['st']])
            if r['step'] in begins: d.text((x0, y0 - 1), begins[r['step']], font=f_x, fill=COLOUR[r['st']])
            s.paste(c, (x0, y0 + 18))
            if shakes[i] != (0, 0): d.rectangle((x0, y0 + 18, x0 + 5, y0 + 23), fill=(255, 255, 255))
        y += small_rows * (side + 22) + 14
        d.text((M, y), 'At 300 percent, the same cuts enlarged without smoothing', font=f_h, fill=(255, 255, 255)); y += 24
        for k, i in enumerate(idx):
            r, c = rows[i], cuts[i]
            x0, y0 = M + (k % PER_ROW_BIG) * (side * BIG + 4), y + (k // PER_ROW_BIG) * (side * BIG + 26)
            d.rectangle((x0, y0 + 14, x0 + side * BIG - 1, y0 + 19), fill=COLOUR[r['st']])
            d.text((x0, y0), f"{r['step']}" + (f"  {begins[r['step']]} begins" if r['step'] in begins else '') + (f"  shaken {shakes[i][0]:+d},{shakes[i][1]:+d}" if shakes[i] != (0, 0) else ''), font=f_s, fill=COLOUR[r['st']] if r['step'] in begins else (255, 255, 255) if shakes[i] != (0, 0) else (200, 200, 200))
            s.paste(c.resize((side * BIG, side * BIG), Image.NEAREST), (x0, y0 + 22))
            if shakes[i] != (0, 0): d.rectangle((x0, y0 + 22, x0 + 11, y0 + 33), fill=(255, 255, 255))
        y += big_rows * (side * BIG + 26) + 10
        d.text((M, y), f"The trunk's box, mean lightness a step: {lo:.1f} to {hi:.1f}", font=f_h, fill=(255, 255, 255)); y += 24
        pw = wide - 2 * M; px = lambda i: M + round(i * (pw - 1) / (n - 1)); py = lambda v: y + plot_h - 6 - round((v - lo) / max(hi - lo, 1e-9) * (plot_h - 24))
        d.rectangle((M, y, M + pw - 1, y + plot_h - 1), fill=(36, 36, 42))
        for i, r in enumerate(rows):
            d.line((px(i), y + plot_h - 4, px(i), y + plot_h - 1), fill=COLOUR[r['st']], width=max(1, pw // n))
            if r['step'] in begins and i > 0:
                d.line((px(i), y, px(i), y + plot_h - 6), fill=COLOUR[r['st']], width=1); d.text((px(i) + 3, y + 2), begins[r['step']], font=f_x, fill=COLOUR[r['st']])
        d.line([(px(i), py(v)) for i, v in enumerate(trunk)], fill=(240, 240, 240), width=2)
        y += plot_h + 14
        for l in foot: d.text((M, y), l, font=f_s, fill=(210, 210, 210)); y += 17
        return s

    def write(s, tail):
        name = f"Dusk Knight - {what}{tail} - {s.width}x{s.height}.jpg"
        s.save(os.path.join(out, name), quality=LS.QUALITY)
        return name, os.path.getsize(os.path.join(out, name))

    for old in glob.glob(os.path.join(out, f"Dusk Knight - {what}*")): _removes_nothing(old)
    sheets = [write(sheet(list(range(n)), ''), '')]
    if sheets[0][1] > LS.MOST:
        # one sheet is over the limit of a proof: the run lies on two, cut at the strike, OVERLAP steps on both
        _removes_nothing(os.path.join(out, sheets[0][0]))
        at = next(i for i, r in enumerate(rows) if r['st'] == 'strike')
        one, two = list(range(0, at + OVERLAP)), list(range(at - OVERLAP, n))
        sheets = [write(sheet(one, f"part 1 of 2, the walk and the windup and the strike's first {OVERLAP} steps; part 2 begins {OVERLAP} steps before the strike, so the change of clip stands whole on both."), ', part 1 of 2'),
                  write(sheet(two, f"part 2 of 2, from {OVERLAP} steps before the strike: the strike, the recovery and the walk again; part 1 ends {OVERLAP} steps into the strike, so the change of clip stands whole on both."), ', part 2 of 2')]
    for name, size in sheets:
        if size > LS.MOST: _removes_nothing(os.path.join(out, name)); stop(f'the sheet is {size} B, over the limit of a proof')
    steps_at = {}
    for i, r in enumerate(rows):
        if r['step'] in begins and i > 0: steps_at[f"{rows[i - 1]['st']} to {r['st']} at {r['step']}"] = {'before': round(float(np.mean(trunk[max(0, i - 3):i])), 2), 'after': round(float(np.mean(trunk[i:i + 3])), 2)}
    record = {'made_by': 'lift-ride-sheet.py', 'window': w, 'size': [W, H], 'pxPerL': round(per, 3), 'cutPx': side, 'steps': [rows[0]['step'], rows[-1]['step']], 'enemy': run['id'], 'changes': run['changes'],
              'stills': n, 'neighbouringStillsEqual': 0, 'shakenSteps': {str(r['step']): list(q) for r, q in zip(rows, shakes) if q != (0, 0)}, 'cutsEqualToTheCutBefore': equal_cut, 'trunkLightness': {'least': round(lo, 2), 'most': round(hi, 2), 'byStep': [round(v, 2) for v in trunk], 'atAChangeOfClip': steps_at,
              'say': 'the mean of the three steps before and after each change; the box holds floor where his arm leaves it: STATED, a look'},
              'replaySha256': facts['replaySha256'], 'sheets': [{'file': name, 'bytes': size} for name, size in sheets]}
    json.dump(record, open(os.path.join(out, f'lift-ride-{w}.json'), 'w'), indent=1)
    for name, size in sheets: print('written', name, size)
    print('PROVEN:', n, 'stills, no neighbours equal;', equal_cut, 'cuts equal the cut before'); print(json.dumps(steps_at))


if __name__ == '__main__':
    main()
