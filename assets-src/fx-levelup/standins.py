#!/usr/bin/env python3
"""THE STAND-INS OF THE LEVEL UP DEV PAGE (src/world/effects/dev/levelup.html), cut out as pictures, and the places the layer would give.

Nothing here is the game's and nothing is mine to paint: the words, the plate, the pill, the cards, the pips and the tools are the stand-ins of the
first sheets (sheet.py), drawn once each at their rest on nothing, so that the page can lay them as the layer of the apps builder will lay the
real ones (a picture a thing; its light, its size and its place a frame) with the paint's four Containers between them.

  DK_FIELD_wide=<folder of a still> DK_FIELD_phoneUpright=<folder> [DK_STILL=knight_lance,none,3] python3 assets-src/fx-levelup/standins.py <out folder>

For each window it writes into <out>/<window>/: field.png (the game's still, untouched), plate.png, words.png, mask.png (the letters' own picture: what the
layer masks the sweep's Container by), pill.png, card-0..2.png, pips-0..2.png, tools.png, and places.json: every picture's corner at rest, the words'
box at rest, their drop, each card's height and newest pip's box, and THE KNIGHT'S PICTURE'S BOX READ BACK FROM THE DRAWN STILL (the dev page
draws his picture with a pale outline: the box of that outline about his drawn place), never from the state.
"""
import json
import os
import shutil
import sys
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import share_sheet as SS  # noqa: E402

L = SS.L
ROOT = SS.ROOT


def rgba(draw, W, H):
    """What `draw(img)` lays, as a picture of its own: drawn once on black and once on white; the share it covers and its colour follow."""
    b = np.zeros((H, W, 3), np.float32)
    w = np.full((H, W, 3), 255, np.float32)
    draw(b)
    draw(w)
    a = np.clip(1 - (w - b).mean(axis=2) / 255, 0, 1)
    col = np.where(a[..., None] > 1e-4, b / np.maximum(a[..., None], 1e-4), 0)
    out = np.dstack([np.clip(np.rint(col), 0, 255), np.rint(a * 255)]).astype(np.uint8)
    ys, xs = np.nonzero(out[..., 3])
    if len(xs) == 0:
        SS.S.die('a stand-in drew nothing')
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()) + 1, int(ys.min()), int(ys.max()) + 1
    return out[y0:y1, x0:x1], x0, y0


PALE = 185   # of 255, every channel: the knight's pale outline as the game draws it (MEASURED on the two stills: at 200 the outline breaks into pieces, at 185 it is one)


def knight_box(field, at):
    """The box of the pale outline the dev page draws round the knight's picture, about his drawn place: read on the still."""
    pale = (field.min(axis=2) > PALE)
    lab, n = ndimage.label(ndimage.binary_dilation(pale, iterations=2))
    x, y = int(round(at[0])), int(round(at[1]))
    best = None
    for i, sl in enumerate(ndimage.find_objects(lab), start=1):
        ys, xs = sl
        if xs.start - 8 <= x <= xs.stop + 8 and ys.start - 8 <= y <= ys.stop + 8:
            size = (xs.stop - xs.start) * (ys.stop - ys.start)
            if best is None or size > best[0]:
                best = (size, xs.start, ys.start, xs.stop - xs.start, ys.stop - ys.start)
    if best is None or best[3] < 40 or best[4] < 40:
        SS.S.die(f'the knight\'s outline is not found about {at} on the still')
    return {'x': best[1], 'y': best[2], 'width': best[3], 'height': best[4]}


def pips(img, g, i):
    """The pips of card i alone (sheet.py, draw_cards: the same discs and rims, without the card and without the halo)."""
    size, places, newest = L.pip_places(g, i)
    for k, (px, py) in enumerate(places):
        pad = int(size * 2.4)
        bx, by = int(px) - pad, int(py) - pad
        yy, xx = np.mgrid[by:by + 2 * pad, bx:bx + 2 * pad].astype(np.float32)
        d = np.hypot(xx + 0.5 - px, yy + 0.5 - py)
        disc = np.clip(size * 0.36 - d + 0.5, 0, 1)
        rim = np.clip(1 - np.abs(d - size * 0.36) / (0.09 * size + 0.5), 0, 1)
        if k == newest:
            L.over(img, bx, by, L.mix(L.GOLD, L.BONE, 0.75), disc.astype(np.float32))
            L.over(img, bx, by, L.GOLD, rim.astype(np.float32))
        elif k < newest:
            L.over(img, bx, by, L.mix(L.GOLD, L.DARK, 0.25), disc.astype(np.float32))
        else:
            L.over(img, bx, by, L.mix(L.DARK, L.LIGHT, 0.2), (rim * 0.8).astype(np.float32))


def main():
    out = Path(sys.argv[1])
    look, state, age = os.environ.get('DK_STILL', 'knight_lance,none,3').split(',')
    SS.STILL = (look, state, int(age))
    for win in ('wide', 'phoneUpright'):
        folder = os.environ.get(f'DK_FIELD_{win}')
        if not folder:
            continue
        SS.FIELDS = {win: (folder, 'the floor of the still')}
        g = SS.Place(win)
        d = out / win
        d.mkdir(parents=True, exist_ok=True)
        src = ROOT / folder / f'reach-{win}-{look}-{state}-a{age}.png'
        shutil.copyfile(src, d / 'field.png')
        places = {'window': {'width': g.W, 'height': g.H}, 'still': str(src.relative_to(ROOT)), 'tick': g.tick, 'pictures': {}}

        def keep(name, draw):
            pic, x0, y0 = rgba(draw, g.W, g.H)
            Image.fromarray(pic, 'RGBA').save(d / f'{name}.png')
            places['pictures'][name] = {'x': x0, 'y': y0, 'width': pic.shape[1], 'height': pic.shape[0]}
            return pic, x0, y0

        keep('plate', lambda img: L.draw_plate(img, g, 1.0))
        # the words and the pill are one drawer of the stand-in: drawn once, and cut apart on the empty rows between them
        head = {'head': 1.0, 'scale': 1.0, 'drop': 0.0, 'sparks': None, 'steady': 0.0, 'sweep': None}
        both, bx, by = rgba(lambda img: L.draw_heading(img, g, head, frozenset()), g.W, g.H)
        has = both[..., 3].any(axis=1)
        gaps = [i for i in range(1, len(has)) if not has[i] and has[i - 1]]
        if len(gaps) != 1:
            SS.S.die(f'the stand-in words and the pill are not two things one over the other ({len(gaps)} gaps)')
        cut = gaps[0]

        def piece(name, rows_):
            ys, xs = np.nonzero(rows_[..., 3])
            part = rows_[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
            Image.fromarray(part, 'RGBA').save(d / f'{name}.png')
            return part, bx + int(xs.min()), int(ys.min())

        wp, wx, wy = piece('words', both[:cut])
        places['pictures']['words'] = {'x': wx, 'y': by + wy, 'width': wp.shape[1], 'height': wp.shape[0]}
        pp, px_, py_ = piece('pill', both[cut:])
        places['pictures']['pill'] = {'x': px_, 'y': by + cut + py_, 'width': pp.shape[1], 'height': pp.shape[0]}
        # the mask: the letters' own picture (the layer masks the sweep's Container by the words' picture)
        # (the apps builder, Dec 6, 12:43 PM MT: "the mask is a sprite of the words' own picture"; Pixi weighs such a mask by the picture's red
        # times its alpha, so the letters' dark rim lets little through and their gold faces most: the picture itself, not a white cut of it)
        mask = wp.copy()
        Image.fromarray(mask, 'RGBA').save(d / 'mask.png')
        places['pictures']['mask'] = places['pictures']['words']
        places['words'] = {'rest': {'x': g.cx - g.text_w / 2, 'y': g.cy - g.size / 2, 'width': g.text_w, 'height': g.size}, 'drop': SS.LOOK2['drop'] * g.size, 'middle': [g.cx, g.cy]}
        places['cards'] = []
        real = L.pip_places
        for i in range(3):
            m = {'cards': [(1.0, 0.0) if j == i else (0.0, 0.0) for j in range(3)], 'tools': 0, 'chosen': None, 'pip': None}
            L.pip_places = lambda g_, i_: (real(g_, i_)[0], [], real(g_, i_)[2])
            keep(f'card-{i}', lambda img: L.draw_cards(img, g, m, frozenset()))
            L.pip_places = real
            keep(f'pips-{i}', lambda img: pips(img, g, i))
            size, where, newest = real(g, i)
            px, py = where[newest]
            places['cards'].append({'height': int(g.lay['card_h'] * g.p), 'newest': {'x': px - size / 2, 'y': py - size / 2, 'width': size, 'height': size}})
        keep('tools', lambda img: L.draw_cards(img, g, {'cards': [(0.0, 0.0)] * 3, 'tools': 1.0, 'chosen': None, 'pip': None}, frozenset()))
        places['knight'] = {'drawn_at': list(g.knight), 'box': knight_box(g.field, g.knight)}
        (d / 'places.json').write_text(json.dumps(places, indent=1) + '\n')
        print(win, json.dumps({'knight': places['knight'], 'words': places['words'], 'pip': places['cards'][1]['newest']}))


if __name__ == '__main__':
    main()
