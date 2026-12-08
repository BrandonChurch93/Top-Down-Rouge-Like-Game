#!/usr/bin/env python3
"""THE QUARRELMASTER'S CRANK GLINT, THE BUILT PAINTER BESIDE THE FILM'S DRAFT: a LOOK, read from the drawn pictures.

PROOF OF A LOOK MADE, KEPT AS IT WAS; IT DOES NOT RUN ON THIS TREE: the dev draft C it holds the built glint against (src/world/effects/dev/crank.ts) is gone
by the lead's ruling of Dec 7, 2026, 6:10 PM MT ("THE OFFERS ARE CLOSED"). MEASURED on 6fed8117a1eca00a754e4612353898906f478a8b (its measures' file says so);
the pictures it reads were drawn last by 5cf21056ec819af72e9488b927bc7ffaa70e67c5 (STATED: not run again there). The look that stands in its place on this
tree: crank_wired_look.py.

The lead's ruling of Dec 7, 2026, 3:58 PM MT: "(1) C, your pick ... (2) Built, the glint takes the place of the handles knuckle from the layers book and from
no point picked by eye on your page". The built painter (src/world/effects/crank.ts) is in no line of the game yet (the Quarrelmaster's line is the giants'
painter's), so the dev page lays it as that line would: after the body's painter, on the body's own item (dev.ts, crankWrap, the way `built`). The standing
rule: "A stand-in laid on a dev page is read back from the DRAWN picture, never from the state it was laid into ... say the offset measured (0 wanted)."

THE STILLS (the film's own ride: level 1.4, the Longbow as the first weapon, seed 20261202; --crankbuilt: on each tick `bare` the game as it is, `C` the
film's draft on the page's own point, `built` the game's painter on the book's knuckle, and the three again under the player's Flashing off):
  node src/world/effects/dev/still.mjs --windows wide --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76 --crankbuilt
    --crankbox 960,280,360,320 --out out/work/cb_w
  node src/world/effects/dev/still.mjs --windows phoneUpright --level 1.4 --zoom 0.75 --packed public/assets --starter longbow --crank film:16264:76 --crankbuilt
    --crankbox 80,760,480,780 --out out/work/cb_p
  DK_MAIN=<main> DK_HEAD=<this tree's head> python3 -u assets-src/fx-crank/crank_built_look.py

WHAT IT HOLDS, on the drawn pictures alone, for each window and each tick, under Flashing on and under Flashing off:
  THE CUT        the first cut is the whole window's picture in its box, pixel for pixel
  NO SPIN        on every tick his item says no spin, the built way IS the game as it is, pixel for pixel
  THE WINDOW     on every tick his item says a spin, the built way differs from the game as it is (a glint is drawn), and every px it changes lies within
                 the piece's own reach of the middle of what it changes (one small light, nothing elsewhere in the cut)
  THE PLACE      on every tick the draft C lays its glint too: the middle of what the built way changes stands no further than PLACE_LEAVE px from the
                 middle of what C changes (0 wanted; said tick by tick), and how many px of the two pictures differ is said
  THE DOWN LAYER on a tick the draft lays nothing (the body shows a layer the draft knew no handle of) and the built way does: said, by the body's frame
It writes proof/crank-built-look-measures.json and ONE strip under proof/ (the cells' rows proved to differ before it is written).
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
MAIN, HEAD = os.environ.get('DK_MAIN', ''), os.environ.get('DK_HEAD', '')
WINDOWS = [('wide', 'computer', 'cb_w'), ('phoneUpright', 'upright phone', 'cb_p')]
PIECE = 'fx-steel/glint'
KINDS = ('bare', 'C', 'built', 'bareoff', 'Coff', 'builtoff')
PLACE_LEAVE = 1.0   # PICK of this script: px the two middles may stand apart (0 wanted)
SHOW = (0, 9, 20, 49, 57)   # PICK of this script: the window's ticks the strip shows
CELL = (140, 110)   # PICK of this script: a cell of the strip, the middle of the built glint's light in its middle
CAP_B = 3_000_000
BG, INK, DIM = (24, 24, 28), (236, 232, 222), (170, 166, 158)
LINE = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def die(msg):
    sys.exit(f'crank_built_look.py: {msg}')


def font(size, bold=False):
    return ImageFont.truetype(f'/usr/share/fonts/truetype/dejavu/DejaVuSans{"-Bold" if bold else ""}.ttf', size)


def load(p):
    return np.asarray(Image.open(p).convert('RGB'))


def change(a, b):
    """Every px of a that is not b's: how many, their box, the middle weighed by the change, the greatest change (the three colours summed)."""
    ab = np.abs(a.astype(np.int32) - b.astype(np.int32)).sum(2)
    ys, xs = np.nonzero(ab)
    if not len(xs):
        return None
    w = ab[ys, xs].astype(np.float64)
    mx, my = float(((xs + 0.5) * w).sum() / w.sum()), float(((ys + 0.5) * w).sum() / w.sum())
    far = float(np.max(np.hypot(xs + 0.5 - mx, ys + 0.5 - my)))
    return {'px': int(len(xs)), 'box': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())], 'mx': mx, 'my': my, 'most': int(ab.max()), 'far': far}


def main():
    if not MAIN or not HEAD:
        die('DK_MAIN and DK_HEAD name the main the pictures were made over and this tree\'s head')
    pack = json.loads((ROOT / 'public/assets/common/pack.json').read_text())
    piece = pack['frames'].get(PIECE)
    if not piece:
        die(f'the pack holds no {PIECE}')
    measures = {'main': MAIN, 'head': HEAD, 'piece': {'name': PIECE, 'filePx': [piece['w'], piece['h']]}, 'picks': {'PLACE_LEAVE': PLACE_LEAVE, 'SHOW': list(SHOW), 'CELL': list(CELL)}, 'windows': {}}
    shown = {}
    for window, said, folder in WINDOWS:
        D = WORK / folder / f'crankfilm-{window}'
        facts = json.loads((WORK / folder / f'crankfilm-{window}.json').read_text())
        box, P, ppl = facts['box'], facts['pictures'], facts['pxPerL']
        if [p['tick'] for p in P] != list(range(facts['from'], facts['from'] + len(P))):
            die(f'{window}: the pictures are not one tick after another')
        pic = {k: [load(D / f'{k}-{p["frame"]:04d}.png') for p in P] for k in KINDS}
        whole = load(D / facts['wholeOfFirst'])
        if whole.shape[1] != facts['width'] or whole.shape[0] != facts['height']:
            die(f'{window}: the whole picture is not the window\'s size')
        if not np.array_equal(whole[box[1]:box[1] + box[3], box[0]:box[0] + box[2]], pic['C'][0]):
            die(f'{window}: the first cut is not the whole picture\'s px in its box')
        # the piece's own reach in px of this window: half its diagonal as the pack holds it, never laid larger (2 px left for the smoothing of an edge)
        reach = float(np.hypot(piece['wL'], piece['hL']) / 2 * ppl) + 2 if 'wL' in piece else None
        if reach is None:
            die('the pack says no size in L of the piece')
        rows, spun, off_most, down, first, two_most = [], 0, {'on': 0.0, 'off': 0.0}, [], None, {'on': 0, 'off': 0}
        for i, p in enumerate(P):
            spin = p.get('spinSaid')
            row = {'tick': p['tick'], 'his_item_says_spin': spin, 'frame_of_the_bow': p.get('frameShown')}
            for word, b, c, g in (('on', 'bare', 'C', 'built'), ('off', 'bareoff', 'Coff', 'builtoff')):
                cb, cc = change(pic[g][i], pic[b][i]), change(pic[c][i], pic[b][i])
                if not spin:
                    if cb or cc:
                        die(f'{window} tick {p["tick"]}, Flashing {word}: his item says no spin and a glint is drawn')
                    continue
                if not cb:
                    die(f'{window} tick {p["tick"]}, Flashing {word}: his item says a spin of {spin} and the built way draws nothing')
                if cb['far'] > reach:
                    die(f'{window} tick {p["tick"]}, Flashing {word}: a px the built way changes lies {cb["far"]:.1f} px from the middle of its light, past the piece\'s reach of {reach:.1f}')
                r = {'built_px': cb['px'], 'built_most_of_765': cb['most'], 'built_middle_in_the_cut': [round(cb['mx'], 2), round(cb['my'], 2)], 'built_furthest_px_from_its_middle': round(cb['far'], 1)}
                if cc:
                    off = float(np.hypot(cb['mx'] - cc['mx'], cb['my'] - cc['my']))
                    if off > PLACE_LEAVE:
                        die(f'{window} tick {p["tick"]}, Flashing {word}: the built glint stands {off:.2f} px from the draft\'s')
                    off_most[word] = max(off_most[word], off)
                    two = np.abs(pic[g][i].astype(np.int32) - pic[c][i].astype(np.int32)).sum(2)
                    r.update({'draft_px': cc['px'], 'built_from_the_draft_px': round(off, 3), 'px_the_two_pictures_differ': int(np.count_nonzero(two)), 'the_most_a_px_of_the_two_differs_of_765': int(two.max())})
                    two_most[word] = max(two_most[word], int(two.max()))
                else:
                    r['the_draft_lays_nothing'] = True
                    if word == 'on':
                        down.append({'tick': p['tick'], 'frame_of_the_bow': p.get('frameShown')})
                row[f'flashing_{word}'] = r
            if spin:
                spun += 1
                if first is None:
                    first = i
            rows.append(row)
        if not spun or first is None:
            die(f'{window}: his item says a spin on no tick of the pictures')
        # under Flashing off the built glint is fainter than under on, on every tick both are drawn (paint and no light)
        fainter = sum(1 for r in rows if 'flashing_on' in r and r['flashing_off']['built_most_of_765'] <= r['flashing_on']['built_most_of_765'])
        measures['windows'][window] = {'said': said, 'size': [facts['width'], facts['height']], 'box': box, 'px_per_L': ppl, 'level': facts['level'], 'first_weapon': facts['starter'], 'seed': facts['seed'],
                                      'pictures_ticks': [P[0]['tick'], P[-1]['tick']], 'ticks_his_item_says_a_spin': spun, 'ticks_it_says_none_and_the_built_way_is_the_game_as_it_is': len(P) - spun,
                                      'the_pieces_reach_px': round(reach, 1), 'built_from_the_draft_px_at_the_most': {k: round(v, 3) for k, v in off_most.items()}, 'the_most_a_px_of_the_built_picture_differs_from_the_drafts_of_765': two_most,
                                      'ticks_the_draft_lays_nothing_and_the_built_way_a_glint': down, 'ticks_the_glint_under_off_is_no_stronger_than_under_on': fainter, 'tick_by_tick': rows}
        print(f'{window}: {spun} ticks of spin, {len(P) - spun} of none; the built glint from the draft\'s: {off_most["on"]:.3f} px at the most under on, {off_most["off"]:.3f} under off; the draft lays nothing on {len(down)} ticks the built way lays a glint; a px of the two pictures differs by {two_most["on"]} of 765 at the most under on, {two_most["off"]} under off')
        shown[window] = (said, facts, pic, P, first, rows)

    # THE STRIP: each window, Flashing on then off: the game as it is, the film's draft C, the built painter; SHOW ticks of the window; the built light's middle in each cell's middle
    f_h, f_b, f_t = font(15, True), font(13, True), font(11)
    cw, ch = CELL
    gap, bar, lab, head, side = 6, 92, 30, 22, 150
    W = side + len(SHOW) * (cw + gap) + gap
    blocks = []
    for window, _, _ in WINDOWS:
        said, facts, pic, P, first, rows = shown[window]
        for word, kinds in (('on', ('bare', 'C', 'built')), ('off', ('bareoff', 'Coff', 'builtoff'))):
            cells = []
            for t in SHOW:
                i = first + t
                if i >= len(P) or not P[i].get('spinSaid'):
                    die(f'{window}: the window\'s tick {t} is not a tick of spin')
                r = next(x for x in rows if x['tick'] == P[i]['tick'])[f'flashing_{word}']
                mx, my = r['built_middle_in_the_cut']
                x0 = int(min(max(mx - cw / 2, 0), facts['box'][2] - cw)); y0 = int(min(max(my - ch / 2, 0), facts['box'][3] - ch))
                cut = {k: pic[k][i][y0:y0 + ch, x0:x0 + cw] for k in kinds}
                if np.array_equal(cut[kinds[2]], cut[kinds[0]]):
                    die(f'{window} tick {P[i]["tick"]}: the strip\'s cell of the built way is the game as it is')
                cells.append((t, P[i]['tick'], cut, r))
            blocks.append((f'{said} ({facts["width"]}x{facts["height"]}), Flashing {word}', kinds, cells))
    H = bar + sum(head + 3 * (ch + gap) + lab + 8 for _ in blocks) + 8
    heads = ['The Quarrelmaster\'s crank glint: the BUILT painter beside the film\'s draft C and the game as it is',
             f'A LOOK on the dev page (the built painter is in no line of the game yet). The stills\' own px at 100 percent. Level 1.4, seed 20261202; main {MAIN[:8]}, tree {HEAD[:8]}.',
             'The draft lies on the page\'s own point, the built painter on the knuckle the layers\' book tells. A working picture; Brandon has not seen it.', LINE]
    # the strip is as wide as its widest line of words wants: no line is cut
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    W = max(W, int(max(probe.textlength(t_, font=f_h if n == 0 else f_t) for n, t_ in enumerate(heads))) + 2 * gap + 2)
    # the cells stand to the strip's right edge; the rows' names take what is left of it
    side = W - gap - len(SHOW) * (cw + gap)
    img = Image.new('RGB', (W, H), BG)
    dr = ImageDraw.Draw(img)
    for n, (t_, y_) in enumerate(zip(heads, (8, 30, 48, 68))):
        dr.text((gap, y_), t_, font=f_h if n == 0 else f_t, fill=INK if n == 0 else DIM)
    y = bar
    names = {'bare': 'the game as it is', 'C': 'the film\'s draft C', 'built': 'the built painter', 'bareoff': 'the game as it is', 'Coff': 'the film\'s draft C', 'builtoff': 'the built painter'}
    for title, kinds, cells in blocks:
        dr.text((gap, y + 2), title, font=f_b, fill=INK)
        y += head
        for k in kinds:
            dr.text((gap, y + ch // 2 - 6), names[k], font=f_t, fill=INK)
            for n, (t, tick, cut, r) in enumerate(cells):
                img.paste(Image.fromarray(cut[k]), (side + n * (cw + gap), y))
            y += ch + gap
        for n, (t, tick, cut, r) in enumerate(cells):
            for m_, text in enumerate((f'tick {tick}', f'{r["built_from_the_draft_px"]:.3f} px from the draft' if 'built_from_the_draft_px' in r else 'the draft lays none')):
                if dr.textlength(text, font=f_t) > cw:
                    die(f'a caption is wider than its cell: {text}')
                dr.text((side + n * (cw + gap), y + m_ * 13), text, font=f_t, fill=DIM)
        y += lab + 8
    name = f'Dusk Knight - The Quarrelmasters crank glint by the built painter beside the films draft C and the game as it is, Flashing on and off, computer and upright phone at true size, a look on the dev page - main {MAIN[:8]} - {W}x{H}.png'
    if len(name.encode()) > 255:
        die(f'the strip\'s name is {len(name.encode())} bytes long')
    (HERE / 'proof').mkdir(exist_ok=True)
    out = HERE / 'proof' / name
    img.save(out, optimize=True)
    if out.stat().st_size > CAP_B:
        out.unlink()
        die('the strip is over the cap')
    back = Image.open(out)
    if back.size != (W, H):
        die('the strip is not the size its name says')
    measures['strip'] = {'name': name, 'bytes': out.stat().st_size, 'window_ticks_shown': list(SHOW)}
    (HERE / 'proof' / 'crank-built-look-measures.json').write_text(json.dumps(measures, indent=1) + '\n')
    print(f'strip: {name} ({out.stat().st_size} B)')


if __name__ == '__main__':
    main()
