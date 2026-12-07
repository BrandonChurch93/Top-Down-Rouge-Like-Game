#!/usr/bin/env python3
"""
THE BADGER'S HOOF-DUST, A SHEET (the mapper's row O1463; the lead's ruling of Dec 7, 2026, 7:25 AM MT: "the sheet shows the puff by the knights radius at each
stride through a Keg Lobs tell while he rides, and none from the stride he stops. The cards word is a small ring of hoof-dust: show the ruled puff beside one
small ring on that sheet, with your faults and pick."). A draft on the dev page (src/world/effects/dev/hoof.ts); nothing of the game. No take.
  P   the ruled puff (the Ogre's dust, T) by the knight's radius            O   one small ring of hoof-dust by the knight's radius
  K   MY OFFER: the ring by the horse's own length, its pieces the firm shape of the keg's puff in the pale colour, held whole for the first half of its life
  Kg  K listed in the scene's layer of the ground looks (over the marks' fill, under every body, held to the plan's cap) in place of under the marks

THE STILLS (still.mjs --hoof: ONE ride of the page a window, the real Powder-Badger of level 1.5; the page's rider lets the reins go at tick 13745):
    node src/world/effects/dev/still.mjs --windows wide --level 1.5 --zoom 0.75 --packed public/assets --halt 13745 --hoof 12917,12925,13740,13748,13766 --hoofways bare,P,O,U,K,Kg --out out/work/hf_wide
    (the same with --windows phoneUpright --out out/work/hf_phoneUpright; two at once at the most, never beside a tsc or a packer)
    DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-hoof/hoof_dust_sheet.py

WHAT THE SCRIPT PROVES before it writes the sheet, on the drawn pictures alone (it stops where one fails):
  RIDING, each set   the rules say a throw's tell is on and count no standing tick; the page says ONE living stride of the age the set claims;
                     every offer differs from the game as it is and from every other offer; outside FAR lengths of the horse about the place the stride fell
                     each offer IS the game as it is, pixel for pixel; no offer is broader than the draft says (P and O: `ruledWide` of the knight's radius;
                     K and Kg: the horse's own length as his rig marks it)
  STOPPED            the rules say a throw's tell is on and count standing ticks; the page saw a stride's tick fall in that tell while he stood; every offer
                     IS the game as it is, pixel for pixel: no puff from the stride he stops
SAID, not held: how many px each offer lightens by FOUND or more, the most it lightens one, and how far the middle of what is SEEN of it lies from the place the
stride fell (0 wanted; the horse stands over part of every offer, so what is seen is not the whole).
It writes proof/hoof-dust-measures.json and one sheet of cuts at 100 percent under proof/ and in out/work/mail.
"""
import json
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / 'fx-ogre'))
from ogre_dust_strength_sheet import CAP_B, FOUND, LINE, SLACK, font, light_of, load, picks  # noqa: E402  (the Ogre's sheet's own measures)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent.parent
WORK = ROOT / 'out/work'
MAIL = WORK / 'mail'
PROOF = HERE / 'proof'
MAIN = os.environ.get('DK_MAIN', '')
HEAD = os.environ.get('DK_HEAD', '')
FAR = 1.5            # PICK: the box about the place the stride fell inside which its dust may lie, in lengths of the horse
CUT = (3.0, 2.4)     # PICK: a cut of the sheet is so many L wide and high, about the knight
BG, INK, DIM, WARM = (24, 24, 28), (236, 232, 222), (170, 166, 158), (255, 214, 140)
WINDOWS = [('wide', 'the computer'), ('phoneUpright', 'the upright phone')]
HALT = 13745
# (the tick, the stride's tick, its age, the words of the row)
RIDING = [(12917, 12913, 4, 'HE RIDES down the screen, the first Keg Lob: 4 ticks after a stride fell'),
          (13740, 13736, 4, 'HE RIDES across, the second Keg Lob: 4 ticks after a stride fell'),
          (13748, 13736, 12, f'the same stride 12 ticks on (the reins let go at tick {HALT}: he slows)')]
STOPPED = (13766, 13762, 'HE HAS STOPPED: 4 ticks after the tick a stride would have fallen, the tell still on')
COLS = [('bare', 'the game as it is'), ('P', 'P: ruled puff'), ('O', 'O: small ring'), ('K', 'K: MY OFFER'), ('Kg', 'Kg: K over the fill')]
OFFERS = [c for c, _ in COLS[1:]]


def die(msg):
    sys.exit(f'hoof_dust_sheet.py: {msg}')


def horse_long():
    rig = json.loads((ROOT / 'src/world/rider/rig.json').read_text())
    first = rig['states'][rig['gallop'][0]]
    return first['muzzle'][0] - first['dock'][0]


def cut_of(pic, knight, ppl):
    H, W = pic.shape[:2]
    w, h = int(round(CUT[0] * ppl)), int(round(CUT[1] * ppl))
    x0 = min(max(int(round(knight['px'])) - w // 2, 0), W - w)
    y0 = min(max(int(round(knight['py'])) - int(h * 0.62), 0), H - h)
    return Image.fromarray(pic[y0:y0 + h, x0:x0 + w].astype(np.uint8)), (w, h)


def sets_of(name, P, long_l):
    src = WORK / f'hf_{name}'
    facts = json.loads((src / f'hoof-{name}.json').read_text())
    rows, out = [], {'riding': [], 'stopped': None}
    for tick, stride, age, words in RIDING:
        by = {f['what']: f for f in facts if f['tick'] == tick}
        for what in ['bare'] + OFFERS:
            if what not in by:
                die(f'{name} tick {tick}: no picture `{what}`')
        b = by['bare']
        if b['card'] != 'Powder-Badger' or b['told'] is not True or b['still'] != 0:
            die(f'{name} tick {tick}: the rules do not say a throw\'s tell with no standing tick (card {b["card"]}, told {b["told"]}, still {b["still"]})')
        if b['halt'] != HALT:
            die(f'{name} tick {tick}: the page\'s rider lets go at {b["halt"]}, not {HALT}')
        pic = {k: load(src / by[k]['file']) for k in ['bare'] + OFFERS}
        ppl = b['pxPerL']
        m = {'tick': tick, 'strideTick': stride, 'age': age, 'pxPerL': ppl, 'still': b['still'], 'told': b['told'], 'lifeTicks': by['P']['laid']['lifeTicks'], 'offers': {}}
        for o in OFFERS:
            live = by[o]['laid']['live']
            if len(live) != 1 or live[0]['tick'] != stride or live[0]['age'] != age:
                die(f'{name} tick {tick} {o}: the page does not say one living stride of tick {stride}, {age} ticks old ({[(s["tick"], s["age"]) for s in live]})')
            st = live[0]
            if (o == 'Kg') != (by[o]['laid']['layer'] == 'ground'):
                die(f'{name} tick {tick} {o}: listed in the layer `{by[o]["laid"]["layer"]}`')
            differs = (pic[o] != pic['bare']).any(2)
            if not differs.any():
                die(f'{name} tick {tick}: {o} is the game as it is, pixel for pixel')
            far = FAR * long_l * ppl
            ys, xs = np.nonzero(differs)
            if xs.min() < st['px'] - far or xs.max() > st['px'] + far or ys.min() < st['py'] - far or ys.max() > st['py'] + far:
                die(f'{name} tick {tick}: {o} differs from the game as it is outside {FAR} lengths of the horse about the stride')
            may = (P['ruledWide'] * st['rPx']) if o in ('P', 'O') else long_l * ppl
            li = light_of(pic[o], pic['bare'])
            if li['px'] == 0:
                die(f'{name} tick {tick}: {o} lightens no px by FOUND or more')
            if li['wide'] > may + SLACK:
                die(f'{name} tick {tick}: {o} is {li["wide"]} px broad, over the most the draft says ({round(may, 1)})')
            bx = li['box']
            m['offers'][o] = {'differPx': int(differs.sum()), 'litPx': li['px'], 'mostOf765': li['most'], 'widePx': li['wide'], 'highPx': li['high'], 'mayBeWidePx': round(may, 1),
                              'pageSaysWidePx': st['widePx'], 'strideFellPx': [st['px'], st['py']], 'knightRadiusPx': st['rPx'],
                              'seenMiddleOffStridePx': [round((bx[0] + bx[2]) / 2 - st['px'], 1), round((bx[1] + bx[3]) / 2 - st['py'], 1)]}
        for i, p in enumerate(OFFERS):
            for q in OFFERS[i + 1:]:
                if not (pic[p] != pic[q]).any():
                    die(f'{name} tick {tick}: {p} and {q} are equal pixel for pixel')
        cuts = [cut_of(pic[c], b['knight'], ppl) for c, _ in COLS]
        out['riding'].append(m)
        rows.append((words, m, cuts))
    tick, stride, words = STOPPED
    by = {f['what']: f for f in facts if f['tick'] == tick}
    b = by['bare']
    if b['told'] is not True or not b['still'] > 0:
        die(f'{name} tick {tick}: the rules do not say a throw\'s tell with standing ticks (told {b["told"]}, still {b["still"]})')
    fell = [s for s in b['lastStrides'] if s['tick'] == stride]
    if len(fell) != 1 or fell[0]['told'] is not True or fell[0]['rode'] is not False:
        die(f'{name} tick {tick}: the page saw no stride\'s tick at {stride} in a tell while he stood ({fell})')
    pic = {k: load(src / by[k]['file']) for k in ['bare'] + OFFERS}
    for o in OFFERS:
        if by[o]['laid']['live']:
            die(f'{name} tick {tick} {o}: the page says a living stride')
        if (pic[o] != pic['bare']).any():
            die(f'{name} tick {tick}: {o} is NOT the game as it is: {int((pic[o] != pic["bare"]).any(2).sum())} px differ')
    m = {'tick': tick, 'strideTickWhileHeStood': stride, 'still': b['still'], 'told': b['told'], 'everyOfferEqualsTheGameAsItIs': True}
    out['stopped'] = m
    rows.append((words + f' (the rules count {b["still"]} standing ticks)', m, [cut_of(pic[c], b['knight'], b['pxPerL']) for c, _ in COLS]))
    return out, rows


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    P, long_l = picks(), horse_long()
    PROOF.mkdir(parents=True, exist_ok=True)
    MAIL.mkdir(parents=True, exist_ok=True)
    out = {'main': MAIN, 'head': HEAD, 'picks': {'FOUND': FOUND, 'FAR_lengths': FAR, 'SLACK': SLACK, 'CUT_L': CUT}, 'horseLongL': round(long_l, 4), 'ruledWide': P['ruledWide'], 'windows': {}}
    blocks = []
    for name, plain in WINDOWS:
        out['windows'][name], rows = sets_of(name, P, long_l)
        blocks.append((plain, rows))
    PAD, HEAD_H, ROW_H = 6, 132, 40
    Wd = 24 + max(len(COLS) * (rows[0][2][0][1][0] + PAD) for _, rows in blocks)
    foot = [
        'MEASURED on these pictures by hoof_dust_sheet.py (it stops before the sheet is written if one fails): in the riding rows the rules say a throw\'s tell is on and count no',
        'standing tick, and the page says one living stride of the age claimed; every offer differs from the game as it is and from every other, is the game as it is far',
        'from the stride, and is no broader than the draft says. In the stopped row the rules count standing ticks inside a tell, a stride\'s tick fell while he stood, and',
        'every offer IS the game as it is, pixel for pixel: no puff from the stride he stops. The numbers under a cut: px the offer lightens / the most it lightens one px.',
        'The life of a puff is one stride of the gallop\'s painted keys. No picture here is drawn larger than its file. A draft on the dev page: nothing of it is in the game.',
        LINE[:LINE.index(' Nothing')],
        LINE[LINE.index(' Nothing') + 1:],
    ]
    Hd = HEAD_H + sum(26 + sum(ROW_H + r[2][0][1][1] + PAD for r in rows) for _, rows in blocks) + len(foot) * 18 + 16
    sheet = Image.new('RGB', (Wd, Hd), BG)
    dr = ImageDraw.Draw(sheet)

    def put(xy, words, f, fill):
        if xy[0] + dr.textlength(words, font=f) > Wd - 6:
            die(f'a line of the sheet runs off it: {words[:70]}...')
        dr.text(xy, words, font=f, fill=fill)
    put((12, 10), 'THE BADGER\'S HOOF-DUST: the ruled puff beside one small ring, riding and stopped, computer and upright phone at true size', font(18, True), INK)
    put((12, 36), f'A draft on the dev page over main {MAIN[:8]} (head {HEAD[:8]}); seed 20261202; the real Powder-Badger of level 1.5; every cut at 100 percent.', font(13), DIM)
    put((12, 55), 'A puff at each stride that falls through a Keg Lob\'s tell while he rides, left where the stride fell, under the marks and under the bodies;', font(13), DIM)
    put((12, 73), 'none from the stride he stops. P and O as ordered; K and Kg are my offers of a cure (the same ring by the horse\'s own length, in a firmer shape).', font(13), DIM)
    put((12, 91), 'P: the ruled puff (the Ogre\'s dust, T) by the knight\'s radius.  O: one small ring of hoof-dust by the knight\'s radius.  K: the ring by the horse\'s own length, its pieces', font(12), DIM)
    put((12, 108), 'the keg puff\'s firm shape in the pale colour, held whole for half its life.  Kg: K listed over the marks\' fill (the ground looks\' capped layer).  EQUAL: the game as it is.', font(12), DIM)
    y = HEAD_H
    for plain, rows in blocks:
        put((12, y), plain.upper(), font(15, True), INK)
        y += 26
        for words, m, cuts in rows:
            put((12, y), words, font(12, True), WARM)
            for i, (cut, (cw, ch)) in enumerate(cuts):
                x = 12 + i * (cw + PAD)
                o = COLS[i][0]
                tail = ''
                if 'offers' in m and o in m['offers']:
                    tail = f'  {m["offers"][o]["litPx"]} px / {m["offers"][o]["mostOf765"] // 3}'
                elif o != 'bare' and 'offers' not in m:
                    tail = '  EQUAL'
                put((x, y + 18), COLS[i][1] + tail, font(11, i >= 3), WARM if i >= 3 else DIM)
                sheet.paste(cut, (x, y + ROW_H))
            y += ROW_H + cuts[0][1][1] + PAD
    for k, text in enumerate(foot):
        put((12, y + 4 + k * 18), text, font(12, k >= len(foot) - 2), INK if k >= len(foot) - 2 else DIM)
    stem = 'Dusk Knight - The Badgers hoof-dust, the ruled puff beside one small ring and two offers of a cure, riding and stopped'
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
    (PROOF / 'hoof-dust-measures.json').write_text(json.dumps(out, indent=1) + '\n')
    print(f'{title} ({size} B)')
    for name, w in out['windows'].items():
        for m in w['riding']:
            print(f'  {name} {m["tick"]} age {m["age"]}: ' + '; '.join(f'{o} {v["litPx"]} px, most {v["mostOf765"] // 3}, {v["widePx"]}x{v["highPx"]} (may {v["mayBeWidePx"]}), off {v["seenMiddleOffStridePx"]}' for o, v in m['offers'].items()))
        print(f'  {name} stopped {w["stopped"]}')


if __name__ == '__main__':
    main()
