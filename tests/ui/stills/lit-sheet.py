#!/usr/bin/env python3
"""The Found-weapon banner's lit word, the page beside the record: a sheet a window, and the proof that its stills differ.

The lead's mail of Dec 4, 2026, 5:09 AM MT, (a): "a still of the banner at 100 and 400 percent beside the
record's". And the rule of Dec 3, 11:34 PM MT: a sheet that sets two states side by side is made by a script
that proves the stills differ before the sheet is mailed, read from the DRAWN picture.

Run (stills of a build with the lit word drawn in one folder, stills of a build without it in another; the
record's proofs are read out of git, nothing of research/ is checked out):

    python3 tests/ui/stills/lit-sheet.py <stills with> <stills without> [<folder for the sheets>]

For each file of src/ui/layouts/found_banner/ at Text size 100% it reads the element that holds `hl` and its
plate (the element it lies in), pairs the record's proof and the two stills by their size, and
  PROVES, from the pictures: in the word's box (drawn in by the plate's rim where the two share an edge) the record holds pixels of the lit colour, the still WITH holds
  some, the still WITHOUT holds none; WITH and WITHOUT differ inside the word's box and nowhere outside it.
  A window that fails a clause is printed as FAIL and the tool ends 1; no sheet is to be mailed then.
  DRAWS out/work/stills/screens-3/lit-sheet/found_banner_<family>.png: the plate at 100 percent (a pixel a
  pixel) from the record, WITHOUT and WITH, and under it the lit pixels' own box at 400 percent of each.

The lit colour and the word's colour are the data's (src/data/ui/styles.json `hl_color`, the treatment's
`color`); no number of the game is typed. Needs: pip install pillow numpy.
"""
import io, json, os, subprocess, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
SCREEN = 'found_banner'
RECORD = f'origin/main:research/round7/compose/gallery/{SCREEN}'
NEAR = 60        # a pixel is of a colour when it lies this near it (the three channels' distance) and nearer than the other
RIM = 2          # points the word's box is drawn in at an edge it shares with its plate (the plate's rim is of the lit colour too)
ROOM = 6         # pixels shown round the lit pixels' box at 400 percent
TIMES = 4
GAP, HEAD = 12, 26

try:
    FONT = ImageFont.load_default(size=18)
except TypeError:          # an older Pillow has one size only
    FONT = ImageFont.load_default()


def rgb(css):
    return np.array([int(css[i:i + 2], 16) for i in (1, 3, 5)], dtype=float)


def find(elements, ox=0.0, oy=0.0, plate=None):
    for e in elements:
        b = e.get('box') or [0, 0, 0, 0]
        box = (ox + b[0], oy + b[1], b[2], b[3])
        if e.get('hl'):
            return e, box, plate or box
        got = find(e.get('children', []), box[0], box[1], box)
        if got:
            return got
    return None


def lit_mask(picture, lit, word):
    a = np.asarray(picture.convert('RGB')).astype(float)
    to_lit, to_word = np.sqrt(((a - lit) ** 2).sum(axis=2)), np.sqrt(((a - word) ** 2).sum(axis=2))
    return (to_lit < NEAR) & (to_lit < to_word)


def main(with_dir, without_dir, out_dir):
    styles = json.load(open(os.path.join(REPO, 'src', 'data', 'ui', 'styles.json'), encoding='utf-8'))
    os.makedirs(out_dir, exist_ok=True)
    failed = 0
    folder = os.path.join(REPO, 'src', 'ui', 'layouts', SCREEN)
    for f in sorted(os.listdir(folder)):
        layout = json.load(open(os.path.join(folder, f), encoding='utf-8')) if f.endswith('.json') else None
        if layout is None or not f.endswith(f"_{layout.get('shape')}.json"):
            continue                      # a Text size over 100% ends otherwise
        family, moment = layout['shape'], f[:-len(f"_{layout['shape']}.json")]
        el, box, plate = find(layout['elements'])
        lit = rgb(el.get('hl_color') or styles['hl_color'])
        word = rgb(styles['treatments'][styles['styles'][el['style']]['treatment']]['color'])
        got = subprocess.run(['git', '-C', REPO, 'show', f'{RECORD}/{moment}_{family}.webp'], capture_output=True)
        if got.returncode != 0:
            print(f'lit-sheet: {family}: FAIL: no proof in the record'); failed += 1; continue
        record = Image.open(io.BytesIO(got.stdout)).convert('RGB')
        pair = []
        for d in (without_dir, with_dir):
            same = [n for n in sorted(os.listdir(d)) if n.startswith(moment + '_') and n.endswith('.png') and Image.open(os.path.join(d, n)).size == record.size and '_t' not in n[len(moment):]]
            pair.append(Image.open(os.path.join(d, same[0])).convert('RGB') if same else None)
        if None in pair:
            print(f'lit-sheet: {family}: FAIL: no still of the proof\'s size {record.size[0]} x {record.size[1]} in both folders'); failed += 1; continue
        without, with_ = pair
        k = record.size[0] / max((e.get('box') or [0, 0, 0, 0])[2] for e in layout['elements'])
        px = lambda b: (int(b[0] * k), int(b[1] * k), int((b[0] + b[2]) * k), int((b[1] + b[3]) * k))
        wx0, wy0, wx1, wy1 = px(box)
        px0, py0, px1, py1 = px(plate)
        rim = int(RIM * k)
        wx0, wy0, wx1, wy1 = wx0 + (rim if wx0 <= px0 else 0), wy0 + (rim if wy0 <= py0 else 0), wx1 - (rim if wx1 >= px1 else 0), wy1 - (rim if wy1 >= py1 else 0)
        inside = np.zeros((record.size[1], record.size[0]), dtype=bool)
        inside[wy0:wy1, wx0:wx1] = True
        n_rec, n_without, n_with = (int((lit_mask(p, lit, word) & inside).sum()) for p in (record, without, with_))
        differ = (np.asarray(without).astype(int) != np.asarray(with_).astype(int)).any(axis=2)
        d_in, d_out = int((differ & inside).sum()), int((differ & ~inside).sum())
        ok = n_rec > 0 and n_with > 0 and n_without == 0 and d_in > 0 and d_out == 0
        failed += 0 if ok else 1
        print(f"lit-sheet: {family} ({k:g} px a point): {'ok' if ok else 'FAIL'}: px of the lit colour in the word's box: the record {n_rec}, the page WITHOUT {n_without}, WITH {n_with}; px that differ between WITHOUT and WITH: in the word's box {d_in}, outside it {d_out}")
        # The sheet: the plate at 100 percent, then the lit pixels' own box (the record's and the page's together) at 400 percent.
        both = (lit_mask(record, lit, word) | lit_mask(with_, lit, word)) & inside
        ys, xs = np.nonzero(both)
        zoom = (max(0, int(xs.min()) - ROOM), max(0, int(ys.min()) - ROOM), int(xs.max()) + ROOM, int(ys.max()) + ROOM) if len(xs) else (wx0, wy0, wx1, wy1)
        pictures = (('the record', record), ('the page WITHOUT', without), ('the page WITH', with_))
        whole = [p.crop(px(plate)) for _, p in pictures]
        near = [p.crop(zoom).resize(((zoom[2] - zoom[0]) * TIMES, (zoom[3] - zoom[1]) * TIMES), Image.NEAREST) for _, p in pictures]
        col = max(whole[0].size[0], near[0].size[0])
        sheet = Image.new('RGB', (GAP + (col + GAP) * 3, HEAD * 2 + GAP * 3 + whole[0].size[1] + near[0].size[1]), (40, 40, 40))
        draw = ImageDraw.Draw(sheet)
        for i, (label, _) in enumerate(pictures):
            x = GAP + (col + GAP) * i
            draw.text((x, 2), f'{label}, 100 percent ({family})', fill=(255, 255, 255), font=FONT)
            sheet.paste(whole[i], (x, HEAD))
            draw.text((x, HEAD + whole[i].size[1] + GAP), f'{label}, 400 percent', fill=(255, 255, 255), font=FONT)
            sheet.paste(near[i], (x, HEAD * 2 + whole[i].size[1] + GAP))
        path = os.path.join(out_dir, f'{moment}_{family}.png')
        sheet.save(path, optimize=True)
        print(f'lit-sheet: {family}: sheet {os.path.relpath(path, REPO)} ({sheet.size[0]} x {sheet.size[1]}, {os.path.getsize(path)} bytes)')
    print(f'lit-sheet: {failed} failed')
    return 1 if failed else 0


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    sys.exit(main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else os.path.join(REPO, 'out', 'work', 'stills', 'screens-3', 'lit-sheet')))
