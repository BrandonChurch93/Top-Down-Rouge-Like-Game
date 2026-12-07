#!/usr/bin/env python3
"""
THE OGRE'S SHUFFLE DUST: THE FILM'S STRENGTH BESIDE ONE STRONGER, A SHEET BEFORE THE SCENE'S ROW (the lead's mail of Dec 7, 2026, 6:47 AM MT on the film of
f634ddd0: "(a) YES, the clods OUT ... (b) YES: the pale shape alone for the first third of the life, the piece in after it; shown in the sheet that goes with the
scenes row; no second film. ... MY EYE, one thing more: at true size in the whole window the puff is faint, most on the bare earth ... it is a cue, so it must be
found at a glance. In the same sheet therefore: the puff at the films strength beside ONE stronger strength of your pick (strength alone; the breadth stays
within his two boots, the rim soft), on the palest and on the darkest floor of land 1, computer and upright phone at true size, at 10 ticks on; your pick
marked."). The dust is a draft on the dev page (src/world/effects/dev/ogre.ts: S, the ruled puff at the film's strength; T, the same puff stronger); nothing of
the game. No take.

THE STILLS (still.mjs --ogre <ticks> --ogreways ...: one ride of the page a window; `bare` the game as it is, `S`, `T`, and in the real fight `nobody`, the
fight's body left out of the drawn copy):
  THE REAL FIGHT, level 1.3 (the Ogre's own step on the bare earth, the step the film's third was; 4 and 10 ticks on):
    node src/world/effects/dev/still.mjs --windows wide --level 1.3 --zoom 0.75 --packed public/assets --ogre 15614,15620 --ogreways bare,S,T,nobody --out out/work/og_rw
    node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.3 --zoom 0.75 --packed public/assets --ogre 15619,15625 --ogreways bare,S,T,nobody --out out/work/og_rp
  THE TWO FLOORS, a STAND-IN STEP with NO OGRE (the page's ride reaches no Ogre on them: his fights there are the second of level 1.1 and the third of 1.5, and
  the page's rider does not win the first; MEASURED by --ogre scan to ticks 30000 and 45000: 0 steps heard). One step 10 ticks old laid beside the rider
  (dev.ts, ogreStepHere), of the Ogre's own radius, INSIDE THAT LEVEL'S FIRST FIGHT, where the camera stands as it does in his fight (the script proves the
  px a L and his radius in px equal the real fight's: a step laid out of a fight is drawn a third larger than a player ever meets it):
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.1 --zoom 0.75 --packed public/assets --ogre 18480 --ogreways bare,S,T --ogrestand 2.2,-0.6,10 --out out/work/og_f1
    node src/world/effects/dev/still.mjs --windows wide,phoneUpright --level 1.5 --zoom 0.75 --packed public/assets --ogre 13080 --ogreways bare,S,T --ogrestand -2.6,0.6,10 --out out/work/og_f5
    (two at once at the most, each its own --out, never beside a tsc or a packer)
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-ogre/ogre_dust_strength_sheet.py

WHAT THE SCRIPT PROVES before it writes the sheet, on the drawn pictures alone, for every set:
  THE STEP      the page says one living step of the age the set claims (4 or 10 ticks)
  ONE RIDE      S and T are the game as it is, pixel for pixel, outside FAR radii of his about the boot
  THEY DIFFER   S from the game as it is, T from the game as it is, T from S
  STRENGTH      the light the puff adds (the rise of every px lighter than the game as it is by FOUND or more, summed, and the greatest rise of one px): T over S
  ALONE         the breadth of the puff (the px lighter by FOUND or more), S and T, against the most the draft may lay (its share of his radius, read from
                dev/ogre.ts) and, in the real fight, against his two boots AS DRAWN (the px the twin with no body says are his, in the band BAND radii above
                the lowest of them); said: how many px broader T reads than S (a soft rim's faint px cross FOUND when it is laid stronger)
  NO CLODS      the px darker than the game as it is by FOUND or more (0 wanted)
  THE FLOOR     the light of the floor under the puff (the median of the game as it is in the puff's box), so that "palest" and "darkest" are measured
It writes proof/ogre-dust-strength-measures.json and one sheet of cuts at 100 percent under proof/ and in out/work/mail.
"""
import json
import os
import re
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
FOUND = 8        # PICK of this script (as the sheets'): a px is changed where it stands so far off (the three colours' rise summed)
FAR = 4.0        # PICK: the box about the boot inside which the step's dust may lie, in radii of his
BODY = 48        # PICK (the film's script's): a px is his where the picture stands so far off the twin with no body
BAND = 0.3       # PICK (the film's script's): his boots are his px within so many radii above the lowest of them
SLACK = 2        # PICK: px of leave on a breadth (a soft edge's last px)
CUT = 2.4        # PICK: a cut of the sheet is so many L square about the boot
CAP_B = 3_000_000
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
WINDOWS = [('wide', 'the computer'), ('phoneUpright', 'the upright phone')]
# the sets of the sheet: (key, folder, level, the age of the step, the words of the sheet, whether an Ogre stands)
REAL = {'wide': ('og_rw', [(15614, 4), (15620, 10)]), 'phoneUpright': ('og_rp', [(15619, 4), (15625, 10)])}
FLOORS = [('og_f1', '1.1', 'THE DARKEST FLOOR (level 1.1, grass)'), ('og_f5', '1.5', 'THE PALEST FLOOR (level 1.5, paving)')]
COLS = [('bare', 'the game as it is'), ('S', 'the film\'s strength'), ('T', 'STRONGER: MY PICK')]


def die(msg):
    sys.exit(f'ogre_dust_strength_sheet.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def picks():
    src = (ROOT / 'src/world/effects/dev/ogre.ts').read_text()
    def one(name):
        m = re.search(r'\b' + name + r': (-?[0-9.]+(?: / [0-9.]+)?)', src)
        if not m:
            die(f'dev/ogre.ts names no {name}')
        return float(eval(m.group(1)))  # a number or a share of two numbers, the draft's own
    return {k: one(k) for k in ('ruledWide', 'ruledPale', 'ruledPiece', 'ruledPieceFrom', 'ruledPieceBy', 'strongTimes', 'strongPale', 'strongPiece')}


def load(p):
    return np.asarray(Image.open(p).convert('RGB')).astype(np.int32)


def light_of(pic, base):
    rise = (pic - base).sum(2)
    lit = rise >= FOUND
    if not lit.any():
        return {'px': 0, 'box': None, 'wide': 0, 'high': 0, 'sum': 0, 'most': 0, 'darker': int(((-rise) >= FOUND).sum())}
    ys, xs = np.nonzero(lit)
    return {'px': int(lit.sum()), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'wide': int(xs.max() - xs.min() + 1),
            'high': int(ys.max() - ys.min() + 1), 'sum': int(rise[lit].sum()), 'most': int(rise.max()), 'darker': int(((-rise) >= FOUND).sum())}


def one_set(name, src, by, age, P, ogre):
    """One tick's set: the proofs, the measures, and the three cuts."""
    for what in ('bare', 'S', 'T') + (('nobody',) if ogre else ()):
        if what not in by:
            die(f'{src.name} {name}: no picture `{what}`')
    pic = {k: load(src / v['file']) for k, v in by.items()}
    H, W = pic['bare'].shape[:2]
    ppl = by['bare']['pxPerL']
    live = [s for s in by['S']['laid']['live'] if s['age'] == age]
    if len(live) != 1:
        die(f'{src.name} {name} tick {by["S"]["tick"]}: the page says {len(live)} living steps of {age} ticks, not one')
    if len(by['S']['laid']['live']) != 1:
        die(f'{src.name} {name} tick {by["S"]["tick"]}: more than one step lives ({len(by["S"]["laid"]["live"])})')
    st = live[0]
    r, boot = st['body']['rPx'], st['boot']
    far = [boot['px'] - FAR * r, boot['py'] - FAR * r, boot['px'] + FAR * r, boot['py'] + FAR * r]
    m = {'tick': by['S']['tick'], 'level': by['S']['level'], 'age': age, 'lifeTicks': by['S']['laid']['lifeTicks'], 'pxPerL': ppl, 'radiusPx': r, 'bootPx': boot,
         'ogreStands': ogre, 'mayBeWidePx': round(P['ruledWide'] * r, 1)}
    for o in ('S', 'T'):
        differs = (pic[o] != pic['bare']).any(2)
        if not differs.any():
            die(f'{src.name} {name}: {o} is the game as it is, pixel for pixel')
        ys, xs = np.nonzero(differs)
        if xs.min() < far[0] or xs.max() > far[2] or ys.min() < far[1] or ys.max() > far[3]:
            die(f'{src.name} {name}: {o} differs from the game as it is outside FAR radii of the boot')
        li = light_of(pic[o], pic['bare'])
        if li['px'] == 0:
            die(f'{src.name} {name}: {o} adds no light of FOUND or more')
        if li['darker'] != 0:
            die(f'{src.name} {name}: {o} holds {li["darker"]} px darker than the game as it is (no clods wanted)')
        if li['wide'] > m['mayBeWidePx'] + SLACK:
            die(f'{src.name} {name}: {o} is {li["wide"]} px broad, over the most the draft may lay ({m["mayBeWidePx"]})')
        b = li['box']
        li['meanRiseOf255'] = round(li['sum'] / li['px'] / 3, 1)
        m[o] = {'differPx': int(differs.sum()), **li}
    if not (pic['S'] != pic['T']).any():
        die(f'{src.name} {name}: S and T are equal pixel for pixel')
    if not (m['T']['sum'] > m['S']['sum'] and m['T']['most'] > m['S']['most']):
        die(f'{src.name} {name}: T is not stronger than S (sum {m["T"]["sum"]} against {m["S"]["sum"]}, most {m["T"]["most"]} against {m["S"]["most"]})')
    m['TdiffersFromSPx'] = int((pic['S'] != pic['T']).any(2).sum())
    m['strongerBy'] = round(m['T']['sum'] / m['S']['sum'], 2)
    m['TBroaderThanSPx'] = m['T']['wide'] - m['S']['wide']
    b = m['T']['box']
    fl = pic['nobody' if ogre else 'bare'][b[1]:b[3] + 1, b[0]:b[2] + 1]
    m['floorLightOf255'] = round(float(np.median(fl[..., 0] * 0.299 + fl[..., 1] * 0.587 + fl[..., 2] * 0.114)), 1)
    if ogre:
        his = np.abs(pic['bare'] - pic['nobody']).max(2) >= BODY
        if not his.any():
            die(f'{src.name} {name}: the twin with no body is the game as it is')
        ys, xs = np.nonzero(his)
        band = ys >= ys.max() - BAND * r
        m['hisTwoBootsPx'] = int(xs[band].max() - xs[band].min() + 1)
        for o in ('S', 'T'):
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
    out = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND': FOUND, 'FAR_radii': FAR, 'BODY': BODY, 'BAND_radii': BAND, 'SLACK': SLACK, 'CUT_L': CUT},
           'picks_read_from_dev_ogre_ts': P, 'windows': {}}
    rows = []   # (the window's plain name, [ (heading, measures, cuts, side) x 2 ])
    for name, plain in WINDOWS:
        w = out['windows'][name] = {'realFight': [], 'floors': []}
        folder, ticks = REAL[name]
        facts = json.loads((WORK / folder / f'ogre-{name}.json').read_text())
        real = []
        for tick, age in ticks:
            by = {f['what']: f for f in facts if f['tick'] == tick}
            m, cuts, side = one_set(name, WORK / folder, by, age, P, True)
            w['realFight'].append(m)
            share = age / m['lifeTicks']
            real.append((f'{age} ticks on of {m["lifeTicks"]}' + (' (the pale shape alone)' if share <= P['ruledPieceFrom'] else ' (the piece coming in)' if share < P['ruledPieceBy'] else ' (the piece whole)'), m, cuts, side))
        boots = min(m['hisTwoBootsPx'] for _, m, _, _ in real)
        rows.append((plain, 'THE REAL FIGHT, level 1.3: his own step on the bare earth', real))
        floors = []
        for folder, level, words in FLOORS:
            facts = json.loads((WORK / folder / f'ogre-{name}.json').read_text())
            by = {f['what']: f for f in facts}
            m, cuts, side = one_set(name, WORK / folder, by, 10, P, False)
            if abs(m['pxPerL'] - real[0][1]['pxPerL']) > 1e-6 or abs(m['radiusPx'] - real[0][1]['radiusPx']) > 0.01:
                die(f'{folder} {name}: the stand-in is drawn at {m["pxPerL"]} px a L, radius {m["radiusPx"]} px; the real fight at {real[0][1]["pxPerL"]}, {real[0][1]["radiusPx"]}')
            for o in ('S', 'T'):
                if m[o]['wide'] > boots:
                    die(f'{folder} {name}: {o} is {m[o]["wide"]} px broad, over his two boots as drawn in the real fight ({boots})')
            m['hisTwoBootsPxOfTheRealFight'] = boots
            w['floors'].append(m)
            floors.append((words, m, cuts, side))
        if not floors[0][1]['floorLightOf255'] < floors[1][1]['floorLightOf255']:
            die(f'{name}: the floor called darkest ({floors[0][1]["floorLightOf255"]}) is not darker than the one called palest ({floors[1][1]["floorLightOf255"]})')
        rows.append((plain, 'A STAND-IN STEP of his radius 10 ticks on, NO OGRE STANDS (the page\'s ride reaches none on these floors); the camera as in his fight', floors))

    # THE SHEET
    PAD, HEAD_H, ROW_H, GAP = 6, 88, 58, 26
    side_most = max(s for _, _, sets in rows for _, _, _, s in sets)
    Wd = 14 + 2 * (3 * (side_most + PAD) + GAP)
    foot = [
        'MEASURED on these pictures by ogre_dust_strength_sheet.py (it stops before the sheet is written if one fails): both strengths are the game as it is outside four',
        'radii about the boot; each differs from it and from the other; the stronger adds more light than the film\'s (the figure under each set); no px is darker than',
        'the game as it is (the clods are out); neither is broader than his two boots as drawn in the real fight. The stronger is the same shapes laid at the same',
        'breadth, stronger; it READS 2 to 5 px broader because more of the soft rim is seen. The stand-in step is drawn at the px a L of the real fight.',
        'No picture here is drawn larger than its file. A draft on the dev page: nothing of it is in the game.',
        LINE[:LINE.index(' Nothing')],
        LINE[LINE.index(' Nothing') + 1:],
    ]
    Hd = HEAD_H + sum(ROW_H + sets[0][3] + PAD + 44 for _, _, sets in rows) + len(foot) * 18 + 16
    sheet = Image.new('RGB', (Wd, Hd), BG)
    dr = ImageDraw.Draw(sheet)
    class put:  # every word of the sheet goes through here: a line that would run off the sheet stops the script
        @staticmethod
        def text(xy, words, font, fill):
            if xy[0] + dr.textlength(words, font=font) > Wd - 8:
                die(f'a line of the sheet runs off it: {words[:60]}...')
            dr.text(xy, words, font=font, fill=fill)
    put.text((12, 10), 'THE OGRE\'S SHUFFLE DUST: the film\'s strength beside one stronger, computer and upright phone at true size', font=font(19, True), fill=INK)
    put.text((12, 38), f'A draft on the dev page over main {MAIN[:8]} (head {HEAD[:8]}); seed 20261202; every cut at 100 percent. The clods are OUT. The pale shape alone for the '
                       f'first third of the life, the kept piece in after it.', font=font(13), fill=DIM)
    put.text((12, 58), 'Strength alone differs between the two: the shapes, the breadth laid and the soft rim are the same. MY PICK is the stronger (the warm frame).',
             font=font(13), fill=DIM)
    y = HEAD_H
    for plain, words, sets in rows:
        put.text((12, y), f'{plain.upper()}: {words}', font=font(14, True), fill=INK)
        for j, (head, m, cuts, side) in enumerate(sets):
            x = 14 + j * (3 * (side_most + PAD) + GAP)
            put.text((x, y + 20), f'{head}; the floor\'s light {m["floorLightOf255"]} of 255', font=font(12, True), fill=WARM)
            for i, cut in enumerate(cuts):
                cxp = x + i * (side + PAD)
                put.text((cxp, y + 38), COLS[i][1], font=font(12, i == 2), fill=WARM if i == 2 else DIM)
                sheet.paste(cut, (cxp, y + ROW_H))
                if i == 2:
                    dr.rectangle([cxp - 2, y + ROW_H - 2, cxp + side + 1, y + ROW_H + side + 1], outline=WARM, width=2)
            yy = y + ROW_H + side + PAD
            put.text((x, yy), f'film\'s: {m["S"]["wide"]} x {m["S"]["high"]} px, rise {m["S"]["meanRiseOf255"]} of 255 a px, at the most {m["S"]["most"] // 3}.  '
                             f'Stronger: {m["T"]["wide"]} x {m["T"]["high"]} px, rise {m["T"]["meanRiseOf255"]}, at the most {m["T"]["most"] // 3}.', font=font(11), fill=DIM)
            boots = m.get('hisTwoBootsPx', m.get('hisTwoBootsPxOfTheRealFight'))
            put.text((x, yy + 15), f'The stronger adds {m["strongerBy"]} times the light of the film\'s; his two boots {boots} px'
                                  f'{"" if m["ogreStands"] else " (the real fight\'s)"}; the draft may lay {m["mayBeWidePx"]} px.', font=font(11), fill=DIM)
        y += ROW_H + sets[0][3] + PAD + 44
    for k, text in enumerate(foot):
        put.text((12, y + k * 18), text, font=font(12, k >= len(foot) - 2), fill=INK if k >= len(foot) - 2 else DIM)
    title = (f'Dusk Knight - The Ogres shuffle dust, the films strength beside one stronger, a real step and the darkest and palest floor of land 1, computer and '
             f'upright phone at true size, a draft on the dev page - main {MAIN[:8]} - {Wd}x{Hd}.png')
    for old in list(PROOF.glob('Dusk Knight - The Ogres shuffle dust, the films strength beside one stronger*.png')) + list(MAIL.glob('Dusk Knight - The Ogres shuffle dust, the films strength beside one stronger*.png')):
        old.unlink()
    sheet.save(PROOF / title, optimize=True)
    size = (PROOF / title).stat().st_size
    if size > CAP_B:
        die(f'{title} is {size} B, over {CAP_B}')
    if Image.open(PROOF / title).size != (Wd, Hd):
        die(f'{title} reads back another size')
    (MAIL / title).write_bytes((PROOF / title).read_bytes())
    out['sheet'] = {'file': title, 'bytes': size, 'px': [Wd, Hd]}
    (PROOF / 'ogre-dust-strength-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(f'{title} ({size} B)')
    for name, w in out['windows'].items():
        for kind in ('realFight', 'floors'):
            for m in w[kind]:
                print(f'  {name} {kind} level {m["level"]} tick {m["tick"]} age {m["age"]} of {m["lifeTicks"]}: floor {m["floorLightOf255"]}; S {m["S"]["wide"]}x{m["S"]["high"]} px sum {m["S"]["sum"]} '
                      f'most {m["S"]["most"]} mean {m["S"]["meanRiseOf255"]}; T {m["T"]["wide"]}x{m["T"]["high"]} sum {m["T"]["sum"]} most {m["T"]["most"]} mean {m["T"]["meanRiseOf255"]}; '
                      f'T/S {m["strongerBy"]}; T broader by {m["TBroaderThanSPx"]} px; may {m["mayBeWidePx"]}; boots {m.get("hisTwoBootsPx", m.get("hisTwoBootsPxOfTheRealFight"))}; '
                      f'T differs from S {m["TdiffersFromSPx"]} px')
    print('proof/ogre-dust-strength-measures.json written')


if __name__ == '__main__':
    main()
