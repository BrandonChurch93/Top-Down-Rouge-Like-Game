#!/usr/bin/env python3
"""
THE OGRE'S SHUFFLE DUST: T AS IT IS BESIDE T WARMED (the lead's ruling of Dec 7, 2026, 7:25 AM MT on the strength sheet: "(a) THE STRENGTH: T, the stronger,
for the scenes row, a working value. ONE CURE with it, your own first fault: in its first third the pale shape reads as a whitish bar, mist and not earth; lay
it in the floors own earth colour, lighter than the floor by no more than T adds now and not toward white; no stronger than T anywhere. One sheet of T as it is
beside T warmed, his real step on the bare earth and the stand-in step on the palest paving, computer and upright phone"). A draft on the dev page
(src/world/effects/dev/ogre.ts: T, and W, which is T with the pale shape's colour alone changed); nothing of the game. No take.

THE STILLS (still.mjs --ogre: one ride of the page a window; `bare` the game as it is, `T`, `W`, and in the real fight `nobody`):
    node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --ogre 15613,15619 --ogreways bare,T,W,nobody --out out/work/ow_rw
    node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --ogre 15050,15056 --ogreways bare,T,W,nobody --out out/work/ow_rp
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.5 --zoom 0.75 --packed public/assets --ogre 13080 --ogreways bare,T,W --ogrestand -2.6,0.6,4 --out out/work/ow_f4
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.5 --zoom 0.75 --packed public/assets --ogre 13080 --ogreways bare,T,W --ogrestand -2.6,0.6,10 --out out/work/ow_f10
    (two at once at the most, each its own --out, never beside a tsc or a packer; the stand-in step is laid inside that level's first fight, where the camera
    stands as in his fight: the script proves the px a L and his radius in px equal the real fight's)
    DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/ogre_dust_warm_sheet.py

WHAT THE SCRIPT PROVES before it writes the sheet, on the drawn pictures alone, for every set (it stops where one fails):
  THE STEP        the page says one living step of the age the set claims
  ONE RIDE        T and W are the game as it is, pixel for pixel, outside FAR radii of his about the boot
  THEY DIFFER     T from the game as it is, W from it, W from T
  NO STRONGER     W is nowhere stronger than T: in no px and in none of the three colours does W stand above T by more than ONE (a rounding's leave)
  NOT TO WHITE    over the px the puff changes, W's own colour is warmer than T's (its red less its blue, the mean) and no paler in colour than the floor it
                  lies on (the same of the game as it is there)
  BREADTH         W is no broader than T, and neither over the most the draft may lay nor (in the real fight) over his two boots as drawn
SAID, not held: how many px W lays DARKER than the game as it is (earth over a pale slab is darker than the slab); the light each adds.
It writes proof/ogre-dust-warm-measures.json and one sheet of cuts at 100 percent under proof/ and in out/work/mail.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ogre_dust_strength_sheet import BAND, BODY, CAP_B, CUT, FAR, FOUND, LINE, SLACK, font, light_of, load, picks  # noqa: E402  (the first sheet's own measures)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
ROUND = 1        # PICK: a rounding's leave, of 255, where W is held to T
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
WINDOWS = [('wide', 'the computer'), ('phoneUpright', 'the upright phone')]
REAL = {'wide': ('ow_rw', [(15613, 4), (15619, 10)]), 'phoneUpright': ('ow_rp', [(15050, 4), (15056, 10)])}
PAVING = [('ow_f4', 4), ('ow_f10', 10)]
COLS = [('bare', 'the game as it is'), ('T', 'T as it is'), ('W', 'T WARMED')]


def die(msg):
    sys.exit(f'ogre_dust_warm_sheet.py: {msg}')


def one_set(name, src, by, age, P, ogre):
    for what in ('bare', 'T', 'W') + (('nobody',) if ogre else ()):
        if what not in by:
            die(f'{src.name} {name}: no picture `{what}`')
    pic = {k: load(src / v['file']) for k, v in by.items()}
    H, W = pic['bare'].shape[:2]
    ppl = by['bare']['pxPerL']
    live = by['W']['laid']['live']
    if len(live) != 1 or live[0]['age'] != age:
        die(f'{src.name} {name} tick {by["W"]["tick"]}: the page does not say one living step of {age} ticks ({[s["age"] for s in live]})')
    st = live[0]
    r, boot = st['body']['rPx'], st['boot']
    far = [boot['px'] - FAR * r, boot['py'] - FAR * r, boot['px'] + FAR * r, boot['py'] + FAR * r]
    m = {'tick': by['W']['tick'], 'level': by['W']['level'], 'age': age, 'lifeTicks': by['W']['laid']['lifeTicks'], 'pxPerL': ppl, 'radiusPx': r, 'bootPx': boot,
         'ogreStands': ogre, 'mayBeWidePx': round(P['ruledWide'] * r, 1)}
    for o in ('T', 'W'):
        differs = (pic[o] != pic['bare']).any(2)
        if not differs.any():
            die(f'{src.name} {name}: {o} is the game as it is, pixel for pixel')
        ys, xs = np.nonzero(differs)
        if xs.min() < far[0] or xs.max() > far[2] or ys.min() < far[1] or ys.max() > far[3]:
            die(f'{src.name} {name}: {o} differs from the game as it is outside FAR radii of the boot')
        li = light_of(pic[o], pic['bare'])
        if li['px'] == 0:
            die(f'{src.name} {name}: {o} adds no light of FOUND or more')
        if li['wide'] > m['mayBeWidePx'] + SLACK:
            die(f'{src.name} {name}: {o} is {li["wide"]} px broad, over the most the draft may lay ({m["mayBeWidePx"]})')
        li['meanRiseOf255'] = round(li['sum'] / li['px'] / 3, 1)
        d = (pic[o] - pic['bare'])[differs].astype(np.float64)
        li['meanChangeRGB'] = [round(float(v), 1) for v in d.mean(0)]
        own = pic[o][differs].astype(np.float64)
        li['redLessBlue'] = round(float((own[:, 0] - own[:, 2]).mean()), 1)
        fl = pic['bare'][differs].astype(np.float64)
        li['floorRedLessBlue'] = round(float((fl[:, 0] - fl[:, 2]).mean()), 1)
        m[o] = {'differPx': int(differs.sum()), **li}
    if not (pic['W'] != pic['T']).any():
        die(f'{src.name} {name}: W and T are equal pixel for pixel')
    m['WdiffersFromTPx'] = int((pic['W'] != pic['T']).any(2).sum())
    # NO STRONGER
    over = pic['W'] - pic['T']
    m['WOverTAtTheMostOf255'] = int(over.max())
    if over.max() > ROUND:
        die(f'{src.name} {name}: W stands above T by {int(over.max())} of 255 in {int((over > ROUND).any(2).sum())} px')
    m['WOfTsLight'] = round(m['W']['sum'] / m['T']['sum'], 2)
    # NOT TO WHITE
    if not m['W']['redLessBlue'] > m['T']['redLessBlue']:
        die(f'{src.name} {name}: W is not warmer than T (red less blue {m["W"]["redLessBlue"]} against {m["T"]["redLessBlue"]})')
    if not m['W']['redLessBlue'] >= m['W']['floorRedLessBlue']:
        die(f'{src.name} {name}: W is paler in colour than the floor under it ({m["W"]["redLessBlue"]} against {m["W"]["floorRedLessBlue"]})')
    # BREADTH
    if m['W']['wide'] > m['T']['wide']:
        die(f'{src.name} {name}: W is broader than T ({m["W"]["wide"]} against {m["T"]["wide"]} px)')
    b = m['T']['box']
    fl = pic['nobody' if ogre else 'bare'][b[1]:b[3] + 1, b[0]:b[2] + 1]
    m['floorLightOf255'] = round(float(np.median(fl[..., 0] * 0.299 + fl[..., 1] * 0.587 + fl[..., 2] * 0.114)), 1)
    m['floorRGB'] = [int(np.median(fl[..., c])) for c in range(3)]
    if ogre:
        his = np.abs(pic['bare'] - pic['nobody']).max(2) >= BODY
        if not his.any():
            die(f'{src.name} {name}: the twin with no body is the game as it is')
        ys, xs = np.nonzero(his)
        band = ys >= ys.max() - BAND * r
        m['hisTwoBootsPx'] = int(xs[band].max() - xs[band].min() + 1)
        for o in ('T', 'W'):
            if m[o]['wide'] > m['hisTwoBootsPx']:
                die(f'{src.name} {name}: {o} is {m[o]["wide"]} px broad, over his two boots as drawn ({m["hisTwoBootsPx"]})')
    side = int(round(CUT * ppl))
    cx, cy = int(round(boot['px'])), int(round(boot['py']))
    x0, y0 = min(max(cx - side // 2, 0), W - side), min(max(cy - side // 2, 0), H - side)
    cuts = [Image.fromarray(pic[c][y0:y0 + side, x0:x0 + side].astype(np.uint8)) for c, _ in COLS]
    return m, cuts, side


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    P = picks()
    PROOF.mkdir(parents=True, exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND': FOUND, 'FAR_radii': FAR, 'BODY': BODY, 'BAND_radii': BAND, 'SLACK': SLACK, 'CUT_L': CUT, 'ROUND': ROUND},
           'picks_read_from_dev_ogre_ts': P, 'windows': {}}
    rows = []
    for name, plain in WINDOWS:
        w = out['windows'][name] = {'realFight': [], 'paving': []}
        folder, ticks = REAL[name]
        facts = json.loads((WORK / folder / f'ogre-{name}.json').read_text())
        real = []
        for tick, age in ticks:
            by = {f['what']: f for f in facts if f['tick'] == tick}
            m, cuts, side = one_set(name, WORK / folder, by, age, P, True)
            w['realFight'].append(m)
            share = age / m['lifeTicks']
            real.append((f'{age} ticks on of {m["lifeTicks"]}' + (' (the pale shape alone: the first third)' if share <= P['ruledPieceFrom'] else ' (the piece coming in)' if share < P['ruledPieceBy'] else ' (the piece whole)'), m, cuts, side))
        boots = min(m['hisTwoBootsPx'] for _, m, _, _ in real)
        rows.append((plain, 'THE REAL FIGHT, level 1.3: his own step on the bare earth', real))
        pav = []
        for folder, age in PAVING:
            facts = json.loads((WORK / folder / f'ogre-{name}.json').read_text())
            by = {f['what']: f for f in facts}
            m, cuts, side = one_set(name, WORK / folder, by, age, P, False)
            if abs(m['pxPerL'] - real[0][1]['pxPerL']) > 1e-6 or abs(m['radiusPx'] - real[0][1]['radiusPx']) > 0.01:
                die(f'{folder} {name}: the stand-in is drawn at {m["pxPerL"]} px a L, radius {m["radiusPx"]} px; the real fight at {real[0][1]["pxPerL"]}, {real[0][1]["radiusPx"]}')
            for o in ('T', 'W'):
                if m[o]['wide'] > boots:
                    die(f'{folder} {name}: {o} is {m[o]["wide"]} px broad, over his two boots as drawn in the real fight ({boots})')
            m['hisTwoBootsPxOfTheRealFight'] = boots
            w['paving'].append(m)
            share = age / m['lifeTicks']
            pav.append((f'{age} ticks on of {m["lifeTicks"]}' + (' (the pale shape alone: the first third)' if share <= P['ruledPieceFrom'] else ' (the piece coming in)' if share < P['ruledPieceBy'] else ' (the piece whole)'), m, cuts, side))
        rows.append((plain, 'THE PALEST PAVING, level 1.5: A STAND-IN STEP of his radius, NO OGRE STANDS (the page\'s ride reaches none there); the camera as in his fight', pav))

    PAD, HEAD_H, ROW_H, GAP = 6, 88, 58, 26
    side_most = max(s for _, _, sets in rows for _, _, _, s in sets)
    Wd = 14 + 2 * (3 * (side_most + PAD) + GAP)
    foot = [
        'MEASURED on these pictures by ogre_dust_warm_sheet.py (it stops before the sheet is written if one fails): T and T warmed are the game as it is outside four radii',
        'about the boot; each differs from it and from the other; T warmed stands above T in no px and in none of the three colours (a rounding of 1 of 255 left); its',
        'own colour is warmer than T\'s and no paler in colour than the floor under it; it is no broader than T, nor than his two boots as drawn in the real fight.',
        'T warmed is T in every share and shape: the pale shape\'s colour alone is changed. The stand-in step is drawn at the px a L of the real fight.',
        'No picture here is drawn larger than its file. A draft on the dev page: nothing of it is in the game.',
        LINE[:LINE.index(' Nothing')],
        LINE[LINE.index(' Nothing') + 1:],
    ]
    Hd = HEAD_H + sum(ROW_H + sets[0][3] + PAD + 44 for _, _, sets in rows) + len(foot) * 18 + 16
    sheet = Image.new('RGB', (Wd, Hd), BG)
    dr = ImageDraw.Draw(sheet)

    def put(xy, words, f, fill):
        if xy[0] + dr.textlength(words, font=f) > Wd - 8:
            die(f'a line of the sheet runs off it: {words[:60]}...')
        dr.text(xy, words, font=f, fill=fill)
    put((12, 10), 'THE OGRE\'S SHUFFLE DUST: T as it is beside T warmed, computer and upright phone at true size', font(19, True), INK)
    put((12, 38), f'A draft on the dev page over main {MAIN[:8]} (head {HEAD[:8]}); seed 20261202; every cut at 100 percent. T is the ruled strength (a working value).', font(13), DIM)
    put((12, 58), 'T warmed: the pale shape laid in land 1\'s own earth colour made lighter evenly in its three colours, in place of the pale cream; nothing else differs.', font(13), DIM)
    y = HEAD_H
    for plain, words, sets in rows:
        put((12, y), f'{plain.upper()}: {words}', font(14, True), INK)
        for j, (head, m, cuts, side) in enumerate(sets):
            x = 14 + j * (3 * (side_most + PAD) + GAP)
            put((x, y + 20), f'{head}; the floor {tuple(m["floorRGB"])}', font(12, True), WARM)
            for i, cut in enumerate(cuts):
                cxp = x + i * (side + PAD)
                put((cxp, y + 38), COLS[i][1], font(12, i == 2), WARM if i == 2 else DIM)
                sheet.paste(cut, (cxp, y + ROW_H))
            yy = y + ROW_H + side + PAD
            put((x, yy), f'T: {m["T"]["wide"]} px broad, changes the floor by {tuple(m["T"]["meanChangeRGB"])}.  Warmed: {m["W"]["wide"]} px, by {tuple(m["W"]["meanChangeRGB"])}.', font(11), DIM)
            put((x, yy + 15), f'Warmed adds {m["WOfTsLight"]} of T\'s light; above T by {max(m["WOverTAtTheMostOf255"], 0)} of 255 at the most; {m["W"]["darker"]} px darker than the game as it is (T {m["T"]["darker"]}).', font(11), DIM)
        y += ROW_H + sets[0][3] + PAD + 44
    for k, text in enumerate(foot):
        put((12, y + k * 18), text, font(12, k >= len(foot) - 2), INK if k >= len(foot) - 2 else DIM)
    stem = 'Dusk Knight - The Ogres shuffle dust, T as it is beside T warmed, a real step on the bare earth and a stand-in step on the palest paving'
    title = f'{stem}, computer and upright phone at true size, a draft on the dev page - main {MAIN[:8]} - {Wd}x{Hd}.png'
    for old in list(PROOF.glob(f'{stem}*.png')) + list(MAIL.glob(f'{stem}*.png')):
        old.unlink()
    sheet.save(PROOF / title, optimize=True)
    size = (PROOF / title).stat().st_size
    if size > CAP_B:
        die(f'{title} is {size} B, over {CAP_B}')
    if Image.open(PROOF / title).size != (Wd, Hd):
        die(f'{title} reads back another size')
    (MAIL / title).write_bytes((PROOF / title).read_bytes())
    out['sheet'] = {'file': title, 'bytes': size, 'px': [Wd, Hd]}
    (PROOF / 'ogre-dust-warm-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(f'{title} ({size} B)')
    for name, w in out['windows'].items():
        for kind in ('realFight', 'paving'):
            for m in w[kind]:
                print(f'  {name} {kind} age {m["age"]}: floor {m["floorRGB"]} light {m["floorLightOf255"]}; T {m["T"]["wide"]}x{m["T"]["high"]} sum {m["T"]["sum"]} most {m["T"]["most"]} change {m["T"]["meanChangeRGB"]} r-b {m["T"]["redLessBlue"]} darker {m["T"]["darker"]}; '
                      f'W {m["W"]["wide"]}x{m["W"]["high"]} sum {m["W"]["sum"]} most {m["W"]["most"]} change {m["W"]["meanChangeRGB"]} r-b {m["W"]["redLessBlue"]} floor r-b {m["W"]["floorRedLessBlue"]} darker {m["W"]["darker"]}; W/T {m["WOfTsLight"]}; over {m["WOverTAtTheMostOf255"]}')


if __name__ == '__main__':
    main()
