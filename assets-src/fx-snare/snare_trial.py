#!/usr/bin/env python3
"""
A TRIAL FOR THE LEAD'S RULING, no build: THE IRON AT THE PLAN'S CAP AND THE IRON WHOLE, side by side. The head
lays the trap under the plan's cap of a ground effect (game-plan/BALANCE-weapons.md l.1211: "ground effects
(Censer smoke, Plague Mire pools, snares, Fireball scorch) never draw above this opacity anywhere, so a ground
danger mark under them reads"); at that strength the trap is a faint ghost of itself (my fault 1). The trial is
a scratch of three words in src/world/effects/snares.ts (the iron's alpha without `most`; the burst and the pull
stay under the cap), never committed and never pushed.

  python3 assets-src/fx-snare/snare_trial.py out/work/snare/cells --main 988badfc --out assets-src/fx-snare/proof

Reads <cells>/with (the head's look, the cap), <cells>/whole (the trial) and <cells>/without (the head as the
game draws it today), all cut by assets-src/fx-falcon/falcon_stills.py at the same steps of the same rides by
the same boxes. PROVES before a leaf is written, and breaks if a proof fails: the two of a pair stood at the
same step and tick of the same ride on a screen of the level; they are not equal pixel for pixel; each differs
from the twin without the look. MEASURES on the stills themselves: the mean change of a pixel inside the iron's
own circle against the twin (how far the trap stands off its floor), at the cap and whole.
A leaf a window: a floor, a form and a case a row; three steps, each at the cap and whole, true size.
"""
import hashlib
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from snare_sheet import BAND, SEEN, BOLD, CASE_WORDS, COL_WORDS, DIM, FLOOR_NAME, FONT, GROUND, INK, PARTNER, WARN, WINDOW_WORDS, fit_text, head_of, named, save_under  # noqa: E402

CROP = (300, 220)   # PICK: the window's own pixels about the rules' place, no scaling
COLS = ['armed', 'sprung-1', 'sprung-2']
SCREENS = ('hud', 'boss_bar', 'boss_warning')


def load(src, which):
    out = {}
    for f in sorted(os.listdir(os.path.join(src, which))):
        if f.endswith('.cells.json'):
            for c in json.load(open(os.path.join(src, which, f)))['cells']:
                # a cell's name carries its place in its own run's row: the three sets are matched by level, window, form, case and column
                out[(c['level'], c['window'], c['form'], c['case'], c['col'])] = c
    return out


def main():
    src = sys.argv[1]
    main_sha = sys.argv[sys.argv.index('--main') + 1]
    out = sys.argv[sys.argv.index('--out') + 1]
    n = named()
    cap, whole, bare = load(src, 'with'), load(src, 'whole'), load(src, 'without')
    pairs = []
    for key, w in sorted(whole.items()):
        c, t = cap.get(key), bare.get(key)
        name = w['file']
        if c is None or t is None:
            raise SystemExit(f'snare trial: {name} has no twin at the cap or without the look')
        for k in ('step', 'tick', 'replaySha256', 'cut', 'stillSize'):
            if not (c[k] == w[k] == t[k]):
                raise SystemExit(f"snare trial: {name}: {k} is not the same in the three")
        for who in (c, w, t):
            if who['screen'] not in SCREENS or who['stateEqual'] is None:
                raise SystemExit(f"snare trial: {name}: screen {who['screen']}, state {who['stateEqual']}")
        px = {k: np.asarray(Image.open(os.path.join(src, k, who['file'])).convert('RGB')).astype(int) for k, who in (('with', c), ('whole', w), ('without', t))}
        if (px['with'] == px['whole']).all():
            raise SystemExit(f'snare trial: {name}: the trial is the head, pixel for pixel')
        for k in ('with', 'whole'):
            if (px[k] == px['without']).all():
                raise SystemExit(f'snare trial: {name}: {k} is the twin without the look, pixel for pixel')
        ex, ey = w['place']
        radius = n['ironL'][w['form']] * w['pxPerL']
        yy, xx = np.mgrid[0:px['with'].shape[0], 0:px['with'].shape[1]]
        disc = np.hypot(xx + 0.5 - ex, yy + 0.5 - ey) <= radius
        gapPx = np.hypot(xx + 0.5 - ex, yy + 0.5 - ey)
        # the twin's stand-in ring on the rules' circle is no paint of the look: its band is left out (snare_sheet.py, BAND)
        ring = np.abs(gapPx - w['r'] * w['pxPerL']) <= BAND
        disc = disc & ~ring
        change = {k: float(np.abs(px[k] - px['without']).max(axis=2)[disc].mean()) for k in ('with', 'whole')}
        # THE PLACE, read where the iron is laid whole (the same lay as the head's, but for its strength): the middle of the
        # pixels that differ from the twin inside the iron's circle against the rules' place (0 wanted)
        ys, xs = np.nonzero((np.abs(px['whole'] - px['without']).max(axis=2) > SEEN) & disc)
        offset = [float(xs.mean() + 0.5 - ex), float(ys.mean() + 0.5 - ey)] if len(xs) else None
        cw, ch = CROP
        x0 = min(max(int(round(ex - cw / 2)), 0), px['with'].shape[1] - cw)
        y0 = min(max(int(round(ey - ch / 2)), 0), px['with'].shape[0] - ch)
        crops = {k: Image.fromarray(px[k][y0:y0 + ch, x0:x0 + cw].astype(np.uint8)) for k in ('with', 'whole')}
        pairs.append({'file': name, 'level': w['level'], 'window': w['window'], 'form': w['form'], 'case': w['case'], 'col': w['col'], 'step': w['step'], 'tick': w['tick'],
                      'rank': w['rank'], 'pxPerL': w['pxPerL'], 'marks': w['marks'], 'change': change, 'wholeOffset': offset, 'wholeLaidInCirclePx': int(len(xs)), 'differPx': int((px['with'] != px['whole']).any(axis=2).sum()),
                      'sha256': {k: hashlib.sha256(px[k].astype(np.uint8).tobytes()).hexdigest() for k in ('with', 'whole')}, '_crops': crops})
    print(f"snare trial: {len(pairs)} pairs, none equal: the fewest pixels that differ {min(p['differPx'] for p in pairs)}")
    offs = sorted(float(np.hypot(*p['wholeOffset'])) for p in pairs if p['wholeOffset'] is not None)
    clear = [float(np.hypot(*p['wholeOffset'])) for p in pairs if p['wholeOffset'] is not None and p['case'] == 'alone']
    place = {'pictures': len(offs), 'medianPx': offs[len(offs) // 2], 'worstPx': offs[-1], 'within2Px': sum(1 for o in offs if o <= 2),
             'alone': {'pictures': len(clear), 'worstPx': max(clear), 'meanPx': float(np.mean(clear))}}
    print(f"snare trial: the place, read where the iron is laid whole: {place['pictures']} pictures, the middle of the laid paint off the rules' place by {place['medianPx']:.2f} px at the median, {place['within2Px']} within 2 px, worst {place['worstPx']:.2f} px (0 wanted); the rows named alone: {place['alone']['pictures']} pictures, mean {place['alone']['meanPx']:.2f}, worst {place['alone']['worstPx']:.2f} px")
    summary = {}
    for level in sorted({p['level'] for p in pairs}):
        for form in ('base', 'evolved'):
            ps = [p for p in pairs if p['level'] == level and p['form'] == form and p['col'] == 'armed']
            if ps:
                summary[f'{level}, {form}, armed'] = {'pictures': len(ps), 'cap': [min(p['change']['with'] for p in ps), max(p['change']['with'] for p in ps)],
                                                    'whole': [min(p['change']['whole'] for p in ps), max(p['change']['whole'] for p in ps)]}
                s = summary[f'{level}, {form}, armed']
                print(f"snare trial: {level}, {form}, armed ({len(ps)} pictures): the mean change of a pixel in the iron's circle against the twin: at the cap {s['cap'][0]:.1f} to {s['cap'][1]:.1f}, whole {s['whole'][0]:.1f} to {s['whole'][1]:.1f} of 255")
    leaves = []
    cw, ch = CROP
    for window in sorted({p['window'] for p in pairs}):
        mine = [p for p in pairs if p['window'] == window]
        rows = sorted({(p['level'], p['form'], p['case']) for p in mine})
        strip, gap = 62, 6
        W = 2 * len(COLS) * cw + (2 * len(COLS) - 1) * gap
        dr = ImageDraw.Draw(Image.new('RGB', (8, 8)))
        title = f"DUSK KNIGHT  ·  THE IRON SNARES, A TRIAL (no build): THE IRON AT THE PLAN'S CAP ({n['most']:g}) AND WHOLE  ·  {WINDOW_WORDS[window]}, true size"
        lines = [
            (f"Left of each pair: my head over main {main_sha}, the trap under the plan's cap of a ground effect (BALANCE-weapons.md l.1211, which names the snares). Right: a scratch, the iron laid whole; the burst and the pull stay under the cap.", DIM),
            ("Same ride, same step, same box; every cell is the window's own pixels. change = the mean change of a pixel inside the iron's own circle against the same step drawn without the look, of 255, MEASURED on the still.", DIM),
            ("On this main the snares are listed OVER the bodies (the scene's listing of ground looks is owed): under that listing the iron lies under the bodies in both.", WARN),
            ("FOR THE LEAD'S RULING. The plan's reason for the cap is that a ground danger mark under the effect reads: see the rows IN A FOE'S DANGER MARK.", INK),
            (PARTNER, INK),
        ]
        laid, hfont, head = head_of(lines, W, size=18, lead=23, top=50)
        H = head + len(rows) * (strip + ch + gap) - gap
        im = Image.new('RGB', (W, H), GROUND)
        dr = ImageDraw.Draw(im)
        dr.text((12, 10), title, font=fit_text(dr, title, BOLD, 30, W - 24), fill=INK)
        for t, ink, ty in laid:
            dr.text((16, ty), t, font=hfont, fill=ink)
        for ri, (level, form, case) in enumerate(rows):
            y = head + ri * (strip + ch + gap)
            for p in mine:
                if (p['level'], p['form'], p['case']) != (level, form, case):
                    continue
                ci = COLS.index(p['col'])
                for k, which in enumerate(('with', 'whole')):
                    x = (2 * ci + k) * (cw + gap)
                    l1 = f"{'AT THE CAP' if which == 'with' else 'WHOLE'} · {'BASE' if form == 'base' else 'EVOLVED'} · {CASE_WORDS[case]}"
                    marks = ', '.join(sorted({m[0] for m in p['marks']}))
                    l2 = f"{FLOOR_NAME[level]} · {COL_WORDS[form][p['col']]}"
                    l3 = f"step {p['step']} · MEASURED change {p['change'][which]:.0f}" + (f" · mark: {marks}" if marks else '')
                    dr.text((x + 4, y + 3), l1, font=fit_text(dr, l1, BOLD, 14, cw - 8), fill=INK)
                    dr.text((x + 4, y + 23), l2, font=fit_text(dr, l2, FONT, 13, cw - 8), fill=DIM)
                    dr.text((x + 4, y + 42), l3, font=fit_text(dr, l3, FONT, 13, cw - 8), fill=DIM)
                    im.paste(p['_crops'][which], (x, y + strip))
        tmp = os.path.join(out, '_leaf.jpg')
        q = save_under(im, tmp)
        name = f"Dusk Knight - Iron Snares trial, the iron at the cap and whole, both floors, {WINDOW_WORDS[window].split(' (')[0].replace('the ', '')} at true size - main {main_sha} - {W}x{H}.jpg"
        os.replace(tmp, os.path.join(out, name))
        if Image.open(os.path.join(out, name)).size != (W, H):
            raise SystemExit(f'snare trial: {name} is not {W}x{H}')
        leaves.append({'file': name, 'bytes': os.path.getsize(os.path.join(out, name)), 'quality': q, 'size': [W, H], 'pairs': len(mine)})
        print(f"snare trial: {name}: {leaves[-1]['bytes']} B, quality {q}, {len(mine)} pairs")
    for p in pairs:
        del p['_crops']
    json.dump({'main': main_sha, 'partner': PARTNER, 'named': n, 'leaves': leaves, 'armed': summary, 'placeOfTheWholeIron': place, 'pairs': pairs}, open(os.path.join(out, 'snares-trial-whole.measures.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
