#!/usr/bin/env python3
"""
THE WING'S LIGHT BY THE LISTING'S `t`: the proof sheet of the fade (the lead's row (3) of Dec 7, 2026, 5:29 AM MT; the scene builder's sweep
d67f7aea listed to the step the knight's wing begins to close; src/world/effects/mutations.ts, sweepListed).

WHAT IS OF THE GAME and what is not: the SCENE lists the light and the GAME'S OWN PAINTER lays it; the dev page tells the scene one sweep alone (the
rules' two boxes and the line's event of that tick: dev.ts, flashHere, `holy`), since no ride of the page reaches the Holy line.

The stills (two jobs at once, never beside a tsc or a packer; the twin is the same ride with the look painted by nothing, still.mjs --hide):
    node src/world/effects/dev/still.mjs --windows <wide|phoneUpright> --level 1.1 --zoom 0.75 --starter knight_lance --meet 900
      --tick <sweep less one> --more <sweep and the steps after it> --pulse <sweep> --flash holy [--hide mutation_holy]
      --packed public/assets --out out/work/wf_<window>_<lit|bare>
Then:  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-flare/wing_fade_sheet.py

THE SCRIPT PROVES, on the stills themselves, and stops where one fails:
  (1) every still on which the scene lists the light is NOT equal to its twin, and the still of the first step on which the scene lists it no more IS
      equal to its twin, pixel for pixel;
  (2) from the strongest still on, the light laid falls on every later still;
  (3) the light rides with him: on every still after the strongest (the whole crescent, both wings) the light's two tips, measured on the drawn
      picture along the light's own long line, lie equally far from the knight's place as his own painter was handed it: half their difference is
      within SLACK px (0 wanted; the offset is said). The light's MIDDLE is no measure of it: the wings lie under the bodies and his own body hides
      the inner part of the wing behind him (the light of the two wings is said apart). A STILL AFTER A HIT ON HIM is measured and said and
      not held to it: the scene's shake moves the whole drawn picture, him and the light alike, and the place handed to his painter is told without
      the shake (the stills' facts say the hit's tick: riderHurt).
No number of the game is typed here: the sweep's tick and the steps are read from the stills' facts.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
LINE = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a '
        'store or given a copyright line before Brandon\'s word in writing.')
SLACK = 4          # PICK of this script: px the two tips may differ by, halved (a soft tip's last px)
CUT_W, CUT_H = 1.5, 3.6   # PICK: a cut of the sheet, in L about him
SKIP = {2, 12, 20}        # PICK: steps measured and not shown (the sheet's weight alone)
CAP_B = 3_000_000
WINDOWS = [('wide', 'THE COMPUTER'), ('phoneUpright', 'THE UPRIGHT PHONE')]
BG, INK, DIM, WARM = (16, 16, 20), (236, 236, 240), (168, 168, 178), (255, 214, 130)


def die(msg):
    print(f'wing fade sheet: STOPPED: {msg}', file=sys.stderr)
    sys.exit(1)


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int32)


def hurt_now(s):
    # a still inside the time the rules keep him safe after a hit (the facts' own two ticks): the scene's shake of that hit may stand on it
    h = s.get('riderHurt') or {}
    return h.get('hitAt') is not None and h.get('endAt') is not None and h['hitAt'] <= s['tick'] < h['endAt']


def one_window(name):
    lit = json.loads((WORK / f'wf_{name}_lit/FACTS-t909.json').read_text()) if (WORK / f'wf_{name}_lit/FACTS-t909.json').exists() else None
    if lit is None:
        die(f'no stills of {name}')
    facts = sorted(WORK.joinpath(f'wf_{name}_lit').glob('FACTS-*.json'))
    lit = json.loads(facts[0].read_text())
    stills = [s for s in lit['stills'] if s.get('pulse')]
    if not stills:
        die(f'{name}: no still says the sweep')
    sweep = stills[0]['pulse']['tick']
    rows = []
    for s in stills:
        a = load(ROOT / s['file'])
        twin = ROOT / s['file'].replace(f'wf_{name}_lit', f'wf_{name}_bare')
        if not twin.exists():
            die(f'{name}: no twin of tick {s["tick"]}')
        b = load(twin)
        if a.shape != b.shape or (a.shape[1], a.shape[0]) != (s['width'], s['height']):
            die(f'{name}: tick {s["tick"]}: the still and its twin are not of the window\'s size')
        d = a - b
        off = np.abs(d).sum(2) > 0
        listed = [x for x in s['shapes'] if x.get('look') == 'mutation_holy']
        k = s['knight'][0]
        rise = np.clip(d, 0, None).sum(2).astype(np.float64)
        row = {'tick': s['tick'], 'step': s['tick'] - sweep, 'listed': len(listed), 'pxDiffer': int(off.sum()), 'lightAdded': int(rise.sum()),
               'pxDarker': int((d.sum(2) < 0).sum()), 'pxPerL': s['pxPerL'], 'knightPx': [k['px'], k['py']], 'cut': None,
               'shaken': hurt_now(s)}
        if off.any():
            ys, xs = np.nonzero(off)
            row['box'] = [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())]
            # THE TWO TIPS FROM HIM: the long line of the light (its own, read from the px that differ) through his place; how far the light reaches
            # along it on either side of him, and half the difference of the two (0 wanted where both wings stand whole)
            pts = np.stack([xs - k['px'], ys - k['py']], 1).astype(np.float64)
            _, vecs = np.linalg.eigh(np.cov((pts - pts.mean(0)).T))
            axis = vecs[:, -1]
            along = pts @ axis
            row['tipsFromHimPx'] = [round(float(-along.min()), 1), round(float(along.max()), 1)]
            row['offHimPx'] = round(abs(float(along.max() + along.min())) / 2, 1)
            lit_px = rise[ys, xs]
            up, dn = float(lit_px[along < 0].sum()), float(lit_px[along >= 0].sum())
            row['lightOfTheTwoWings'] = [int(up), int(dn)]
        # (1)
        if listed and not off.any():
            die(f'{name}: step {row["step"]}: the scene lists the light and the still is equal to its twin')
        if not listed and off.any():
            die(f'{name}: step {row["step"]}: the scene lists no light and the still is not equal to its twin ({row["pxDiffer"]} px)')
        w, h = int(round(CUT_W * s['pxPerL'])), int(round(CUT_H * s['pxPerL']))
        x0, y0 = int(round(k['px'] - w / 2)), int(round(k['py'] - h / 2))
        if x0 < 0 or y0 < 0 or x0 + w > a.shape[1] or y0 + h > a.shape[0]:
            die(f'{name}: step {row["step"]}: the cut leaves the still')
        if off.any() and (row['box'][0] < x0 or row['box'][1] < y0 or row['box'][2] >= x0 + w or row['box'][3] >= y0 + h):
            die(f'{name}: step {row["step"]}: light lies outside the cut ({row["box"]})')
        row['cutBox'] = [x0, y0, w, h]
        row['cut'] = Image.open(ROOT / s['file']).convert('RGB').crop((x0, y0, x0 + w, y0 + h))
        rows.append(row)
    if rows[-1]['listed'] or rows[-1]['pxDiffer']:
        die(f'{name}: the last still is not the step on which the light is listed no more')
    most = max(range(len(rows)), key=lambda i: rows[i]['lightAdded'])
    for i in range(most + 1, len(rows)):
        # (2)
        if not rows[i]['lightAdded'] < rows[i - 1]['lightAdded']:
            die(f'{name}: step {rows[i]["step"]}: the light does not fall ({rows[i - 1]["lightAdded"]} then {rows[i]["lightAdded"]})')
    for i, r in enumerate(rows):
        r['shareOfTheStrongest'] = round(r['lightAdded'] / rows[most]['lightAdded'], 3)
        # (3)
        if i > most and r['listed'] and not r['shaken'] and r.get('offHimPx', 0) > SLACK:
            die(f'{name}: step {r["step"]}: the light\'s middle lies {r["offHimPx"]} px off him (0 wanted, {SLACK} left)')
    return {'sweepTick': sweep, 'strongestStep': rows[most]['step'], 'lastListedStep': rows[-2]['step'], 'closingStep': rows[-1]['step'], 'rows': rows}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    MAIL.mkdir(parents=True, exist_ok=True)
    PROOF.mkdir(parents=True, exist_ok=True)
    got = [(plain, one_window(name)) for name, plain in WINDOWS]
    PAD, LABEL, HEAD_H = 6, 34, 86
    Wd = max(1500, 24 + max(sum(r['cut'].width + PAD for r in g['rows'] if r['step'] not in SKIP) for _, g in got))
    foot = [
        'MEASURED by this script on the stills: every still on which the scene lists the light is not equal to its twin (the same ride, the look painted by nothing); the still of',
        'the closing step is equal to its twin pixel for pixel; from the strongest still on the light falls on every later still; the light\'s two tips lie equally far from him (the offsets under the cuts, 0 wanted).',
        '* a still in the safe time after a hit on him: the scene\'s shake moves the whole picture, him and the light alike, and the place it is measured from is told without the shake; not held to the 0.',
        'The scene lists the light and the game\'s own painter lays it; the page tells the scene one sweep alone (no ride of the page reaches the Holy line). Out of a fight: the level\'s own wider view.',
        LINE,
    ]
    Hd = HEAD_H + sum(24 + g['rows'][0]['cut'].height + LABEL + 14 for _, g in got) + len(foot) * 18 + 14
    sheet = Image.new('RGB', (Wd, Hd), BG)
    dr = ImageDraw.Draw(sheet)

    def put(xy, words, f, fill):
        if xy[0] + dr.textlength(words, font=f) > Wd - 6:
            die(f'a line of the sheet runs off it: {words[:70]}...')
        dr.text(xy, words, font=f, fill=fill)
    put((12, 10), 'THE WING\'S LIGHT BY THE LISTING: the sweep, then the whole crescent thinning to nothing at the step his wing begins to close', font(19, True), INK)
    put((12, 38), f'The game as built over main {MAIN[:8]} (head {HEAD[:8]}); seed 20261202; level 1.1 (the darkest floor), at the gallop, Flashing on; every cut at 100 percent.', font(13), DIM)
    put((12, 58), 'Each cut is the knight at one step after the sweep; under it the step, the light laid as a share of the strongest still, and how far off him the light lies (half the difference of its two tips\' reach from him; 0 wanted).', font(13), DIM)
    y = HEAD_H
    for plain, g in got:
        put((12, y), f'{plain}: the sweep at tick {g["sweepTick"]}; strongest at step {g["strongestStep"]}; last listed at step {g["lastListedStep"]}; '
                     f'no more from step {g["closingStep"]}', font(14, True), INK)
        x = 12
        for r in g['rows']:
            if r['step'] in SKIP:
                continue
            sheet.paste(r['cut'], (x, y + 24))
            yy = y + 24 + r['cut'].height + 3
            put((x, yy), f'step {r["step"]}', font(12, True), WARM)
            put((x, yy + 15), (f'{round(r["shareOfTheStrongest"] * 100)}%, off {r["offHimPx"]} px{" *" if r["shaken"] else ""}' if r['listed'] else 'equal to its twin'), font(11), DIM)
            x += r['cut'].width + PAD
        y += 24 + g['rows'][0]['cut'].height + LABEL + 14
    for k, text in enumerate(foot):
        put((12, y + k * 18), text, font(12, k == len(foot) - 1), INK if k == len(foot) - 1 else DIM)
    stem = 'Dusk Knight - The wings light by the listing, the sweep then the whole crescent thinning to nothing at the closing step, computer and upright phone at true size'
    title = f'{stem} - main {MAIN[:8]} - {Wd}x{Hd}.png'
    for old in list(PROOF.glob(f'{stem}*.png')) + list(MAIL.glob(f'{stem}*.png')):
        old.unlink()
    sheet.save(PROOF / title, optimize=True)
    size = (PROOF / title).stat().st_size
    if size > CAP_B:
        die(f'{title} is {size} B, over {CAP_B}')
    if Image.open(PROOF / title).size != (Wd, Hd):
        die(f'{title} reads back another size')
    (MAIL / title).write_bytes((PROOF / title).read_bytes())
    out = {'main': MAIN, 'head': HEAD, 'picks': {'SLACK': SLACK, 'CUT_L': [CUT_W, CUT_H]}, 'sheet': {'file': title, 'bytes': size, 'px': [Wd, Hd]},
           'windows': {plain: {**{k: v for k, v in g.items() if k != 'rows'}, 'rows': [{k: v for k, v in r.items() if k != 'cut'} for r in g['rows']]} for plain, g in got}}
    (PROOF / 'wing-fade-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    for plain, g in got:
        print(plain, 'sweep', g['sweepTick'], 'strongest', g['strongestStep'], 'last listed', g['lastListedStep'], 'closing', g['closingStep'])
        for r in g['rows']:
            print('  step', r['step'], 'listed', r['listed'], 'px', r['pxDiffer'], 'light', r['lightAdded'], 'share', r['shareOfTheStrongest'], 'off', r.get('offHimPx'), 'darker', r['pxDarker'])
    print(title, size)


if __name__ == '__main__':
    main()
