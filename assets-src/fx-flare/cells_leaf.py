"""A LEAF OF A MEASURE, no sheet of looks: the one method (flash_guide.py) on ONE stretch of a stored ride, counted at blocks of several
widths and at several words, so that it can be read off one leaf whether a count over the web guide's bar is a thing of the tool's fine block
(the game's ordinary motion) or stands at coarse blocks too (a flash a player sees as one), and what the player's Flashing and the weapons'
added light do to it. The counts are the tool's own functions (count, lum, coarser); no number of the measure is typed here.

It PROVES before it writes: for every panel the px of marked blocks within the field the leaf draws is counted on the drawn mask itself and
must equal the tool's figure; no two panels are equal pixel for pixel. Every set of marks is laid on a stored picture of Flashing on that
lies in its own worst second (the pictures stored are of `on` alone): said on the leaf.

  python3 assets-src/fx-flare/cells_leaf.py --folder out/work/guide-l5-hit --window wide --where "Land 1 level 5" \
      --words on,on-reduce,on-unlit-all,reduced,off --panels on:1,on:6,on-unlit-all:6,reduced:6 --main <sha of main> --head <sha>
"""
import argparse
import io
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
sys.path.insert(0, str(HERE))
import flash_guide as G  # noqa: E402
import hit_leaf as H     # noqa: E402

CELLS = (1, 2, 3, 6)     # the tool's block and its whole multiples that divide the window's rows and columns of blocks
SAY = {'on': 'Flashing on', 'reduced': 'Flashing reduced', 'off': 'Flashing off', 'on-reduce': 'Flashing on, the scene\'s Reduce Motion on (no shake)',
       'on-unlit-all': 'Flashing on, the added light of every weapon and mutation not laid'}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--folder', required=True)
    ap.add_argument('--window', default='wide')
    ap.add_argument('--where', required=True)
    ap.add_argument('--words', required=True)
    ap.add_argument('--panels', required=True)
    ap.add_argument('--main', required=True)
    ap.add_argument('--head', required=True)
    ap.add_argument('--out', default=str(HERE / 'proof'))
    a = ap.parse_args()
    folder = ROOT / a.folder
    words = a.words.split(',')
    for w_ in words:
        if w_ not in SAY:
            H.die(f'no words for the run {w_}')
    got, facts = {}, {}
    w = None
    for word in words:
        f, S, w = G.load(folder, word, a.window)
        if w['scale'] != 1:
            H.die('this leaf is of a window whose CSS px is its own px (the computer)')
        facts[word] = f
        if f['steps'] != facts[words[0]]['steps']:
            H.die('the runs are not of the same steps')
        block = f['blockPx']
        fw, fh = G.FIELD_CSS
        safe = round(fw * fh * G.QUARTER)
        for k in CELLS:
            if f['rows'] % k or f['cols'] % k:
                H.die(f'{k} blocks do not divide the window')
            got[word, k] = G.count(G.lum(G.coarser(S, k)) if k > 1 else G.lum(S), G.hz(), block * k, fw, fh, safe, 1)
    f0 = facts['on'] if 'on' in facts else H.die('the run of Flashing on is wanted: its pictures are the ones stored')
    share = lambda px: round(px / safe, 3)   # noqa: E731
    panels, measured = [], []
    for p in a.panels.split(','):
        word, k = p.split(':')
        k = int(k)
        g = got[word, k]
        s = g['thatSecond']
        mask = g['over'][s]
        inside = [c for c in f0.get('control') or [] if s <= c['i'] < s + G.hz()]
        if not inside:
            H.die(f'{p}: no stored picture lies in its worst second')
        pic = Image.open(ROOT / inside[0]['file']).convert('RGB')
        if pic.size != (w['width'], w['height']):
            H.die('the stored picture is not the window\'s size')
        x, y, held = H.field_at(mask, block * k, fw, fh)
        if held != g['pxOverInOneSecondInOneField']:
            H.die(f'{p}: the field drawn holds {held} px of marks, the tool said {g["pxOverInOneSecondInOneField"]}')
        im = H.marked(pic, mask, block * k, (x, y, x + fw - 1, y + fh - 1))
        capt = (f'{SAY[word]}; blocks of {block * k} CSS px: {int(mask.sum())} marked in the second from step {f0["steps"][s]}, {held} px in the field = '
                f'{share(held)} of the bar (on the stored picture of step {f0["steps"][inside[0]["i"]]})')
        panels.append((im, capt))
        measured.append({'panel': p, 'theSecondBeginsAtStep': f0['steps'][s], 'blocks': int(mask.sum()), 'inOneField_px': held, 'share': share(held),
                         'fieldAt': [x, y], 'laidOnThePictureOfStep': f0['steps'][inside[0]['i']], 'mostFlashesOfABlock': g['mostFlashes']})
    for i in range(len(panels)):
        for j in range(i + 1, len(panels)):
            if np.array_equal(np.asarray(panels[i][0]), np.asarray(panels[j][0])):
                H.die(f'panels {i + 1} and {j + 1} are equal: nothing is shown by setting them side by side')
    table = {word: {f'{block * k} css px': {'share': share(got[word, k]['pxOverInOneSecondInOneField']), 'mostFlashesOfABlock': got[word, k]['mostFlashes'],
                                             'largeFlashesInASecond_byTheMoment': got[word, k]['largeFlashesInASecond']} for k in CELLS} for word in words}
    name = f'Dusk Knight - Working - The flash measure at blocks of four widths at a hit on the knight, the computer, {a.where}, {a.head[:8]} - main {a.main[:8]}'
    head = [
        f'A LEAF OF A MEASURE, no sheet of looks. THE ONE METHOD (assets-src/fx-flare/flash_guide.py; the web guide\'s terms, NOT a rule of this game: the lead, Dec 11, 12:27 AM) on the stored ride {f0.get("replay")}, '
        f'the {len(f0["steps"])} steps in a row with the most hits on the knight (chosen by the ride: still.mjs --busiestby riderHit), steps {f0["steps"][0]} to {f0["steps"][-1]}.',
        f'MARKED: each block that flashes more than {G.OVER} times within one second (BY THE PLACE), in the second with the most of them in one field; the white box is the guide\'s field of {fw} by {fh} CSS px '
        f'laid where it holds the most. The bar: a quarter of that field, {safe} px; a share over 1 is over. The tool\'s own block is {block} CSS px (its pick where the guide is silent); the wider blocks are whole '
        f'multiples of it, each block the mean of the ones it holds, counted by the same function.',
        'THE SHARE OF THE BAR, MEASURED (the px of marked blocks in the drawn field counted on each drawn mask and equal to the tool\'s figure; no two panels equal pixel for pixel):',
    ]
    f, fbold, ft = H.font(15), H.font(15, True), H.font(21, True)
    pad, gap = 22, 14
    half = (w['width'] // 2, w['height'] // 2)
    small = [im.resize(half, Image.LANCZOS) for im, _ in panels]
    width = half[0] * 2 + gap + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = [l for h in head for l in H.wrap(probe, h, f, width - 2 * pad)]
    tail = [l for h in ('SAID PLAINLY: every set of marks is laid on a stored picture of Flashing ON that lies in its own worst second (pictures are stored of `on` alone); a mark is a place of the SCREEN during '
                        'that second, not a thing on this picture. Each picture is at 50 percent of its file.', G.LINE, H.GUARD) for l in H.wrap(probe, h, f, width - 2 * pad)]
    caps = [H.wrap(probe, c, f, half[0]) for _, c in panels]
    rows_n = (len(panels) + 1) // 2
    cap_h = 20 * max(len(c) for c in caps) + 8
    height = pad + 30 + 20 * len(lines) + 8 + 22 * (len(words) + 1) + 14 + rows_n * (half[1] + cap_h + gap) + 20 * len(tail) + pad
    im = Image.new('RGB', (width, height), H.BG)
    d = ImageDraw.Draw(im)
    yy = pad
    d.text((pad, yy), name, font=ft, fill=H.INK)
    yy += 30
    for l in lines:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    yy += 8
    col0, colw = pad + 640, 150
    d.text((pad, yy), 'the run', font=fbold, fill=H.INK)
    for i, k in enumerate(CELLS):
        d.text((col0 + i * colw, yy), f'{block * k} CSS px', font=fbold, fill=H.INK)
    yy += 22
    for word in words:
        d.text((pad, yy), SAY[word], font=f, fill=H.DIM)
        for i, k in enumerate(CELLS):
            v = share(got[word, k]['pxOverInOneSecondInOneField'])
            d.text((col0 + i * colw, yy), f'{v}' + ('  OVER' if v > 1 else ''), font=fbold if v > 1 else f, fill=H.INK if v > 1 else H.DIM)
        yy += 22
    yy += 14
    for i, p in enumerate(small):
        x = pad + (i % 2) * (half[0] + gap)
        im.paste(p, (x, yy))
        for j, l in enumerate(caps[i]):
            d.text((x, yy + half[1] + 4 + 20 * j), l, font=f, fill=H.DIM)
        if i % 2 == 1 or i == len(small) - 1:
            yy += half[1] + cap_h + gap
    for l in tail:
        d.text((pad, yy), l, font=f, fill=H.DIM)
        yy += 20
    out = Path(a.out)
    out.mkdir(parents=True, exist_ok=True)
    for ext, kw in (('png', {'optimize': True}), ('jpg', {'quality': 92, 'subsampling': 0}), ('jpg', {'quality': 88, 'subsampling': 0}), ('jpg', {'quality': 84})):
        b = io.BytesIO()
        im.save(b, 'PNG' if ext == 'png' else 'JPEG', **kw)
        if len(b.getvalue()) <= H.CAP_B:
            path = out / f'{name} - {im.width}x{im.height}.{ext}'
            if path.exists():
                H.die(f'{path.name} stands already: a leaf mailed is never written over')
            path.write_bytes(b.getvalue())
            print(json.dumps({'leaf': path.name, 'bytes': len(b.getvalue()), 'steps': [f0['steps'][0], f0['steps'][-1]], 'safeAreaPx': safe, 'panels': measured, 'shares': table}))
            return
    H.die('over the cap in every form tried')


if __name__ == '__main__':
    main()
