#!/usr/bin/env python3
"""THE KNIGHT'S FALL AT HIS DEATH, STEP BY STEP: one sheet of the built page's own pictures, the computer's window
and the upright phone's, at their true size (the lead's row of Dec 6, 2026, 9:32 AM MT: `ONE SHEET (step by step
at 0.05 s, computer and upright phone, true size)`).

  python3 -B assets-src/rider/fall-sheet.py <sha of the tree the page was built on> [words of a note]

THE PICTURES are the scene builder's method (his true-film.mjs, mailed Dec 6, 2026, 9:48 AM MT; on no branch): the
built page (dist/, mode=live, a fresh save), its own loop, RIDE pressed and the knight left standing until he
dies; each picture the page paints is told one frame of a 60 Hz screen has gone by and is kept from the page's
canvas. They lie in out/work/scene/film/<window>-true<tag>/ with frames.json (which picture is the end's first,
which Defeat's first) and are never committed. This script reads them and writes nothing but the sheet.

WHAT IT MEASURES ON THEM BEFORE IT WRITES (and stops if it does not hold):
  - WHERE HE IS: the white shape of the hit that felled him, on the end's first picture (the page's own white),
    and from there every pixel that differs between two pictures of the moment (the world stands still in it:
    what moves is horse and knight): the cell is the box of all of that and a margin, the same cell for every
    picture of a window. No place and no side is typed.
  - NO STRETCH STANDS: every kept picture from the end's first to Defeat's first is held against the one before
    it inside the cell; the longest run of pictures in which nothing differs is printed and set on the sheet, and
    the script STOPS if it is longer than the ruling's (`no stretch longer than 0.2 s`).
  - THE STILLS OF THE SHEET DIFFER: neighbour by neighbour, the count of pixels that differ; a pair that does not
    is counted and said on the sheet (the ruling lets a picture stand for up to its length).
No number of the game is typed here: the step of the sheet and the ruling's length are the lead's mail's own.
"""
import hashlib, json, os, sys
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
ROOT = os.path.dirname(os.path.dirname(HERE))
FILM = os.path.join(ROOT, 'out', 'work', 'scene', 'film')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST = 3_000_000            # no proof over 3,000,000 B a file
QUALITY = 92                # the JPEG's quality
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')
# The lead's mail of Dec 6, 2026, 9:32 AM MT: the sheet's step and the longest stretch that may stand.
STEP_S = 0.05
STILL_S = 0.2
# This sheet's own measures, in pixels of a picture and bytes of a colour (no number of the game): what counts
# as the white shape, what counts as a pixel that differs (the kept pictures are JPEGs), and how much of the
# white shape's own size the search for what moves reaches to each side of it and over and under it, and the
# margin of the cell about what moved.
WHITE = 250
DIFFERS = 24
REACH = dict(side=1.6, over=1.3, under=0.5)
MARGIN = 4
COLS = 13
TEXT_W = 2300               # the widest line of the sheet's words, in pixels
WINDOWS = [('wide', 'wide-true', 'computer 1920x1080'), ('phoneUpright', 'phoneUpright-true-393at3', 'upright phone 1179x2556 (393x852 at 3, touch)')]


def stop(why):
    print('fall-sheet: STOPPED: ' + why)
    sys.exit(1)


def wrap(draw, text, font, width):
    lines, line = [], ''
    for word in text.split(' '):
        trial = (line + ' ' + word).strip()
        if draw.textlength(trial, font=font) <= width or not line:
            line = trial
        else:
            lines.append(line); line = word
    if line:
        lines.append(line)
    return lines


def window(folder):
    d = os.path.join(FILM, folder)
    if not os.path.exists(os.path.join(d, 'frames.json')):
        stop(f'no pictures of the film in {d}')
    J = json.load(open(os.path.join(d, 'frames.json')))
    rows, hz = J['rows'], J['hz']
    i_end = next(r['i'] for r in rows if r['end'])
    i_def = next(r['i'] for r in rows if r['laid'].startswith('defeat/'))
    pic = lambda i: Image.open(os.path.join(d, f'f{i:04d}.jpg')).convert('RGB')
    # where he is: the white shape on the end's first picture, less what was white on the picture before it
    a = np.asarray(pic(i_end)).astype(int); b = np.asarray(pic(i_end - 1)).astype(int)
    white = (a.min(axis=2) >= WHITE) & (b.min(axis=2) < WHITE)
    ys, xs = np.where(white)
    if len(xs) == 0:
        stop(f'{folder}: no white shape on the picture of the end: the white of the hit that felled him is not laid')
    # the largest shape alone: the rows and columns that hold most of it
    x0, x1 = np.percentile(xs, [1, 99]).astype(int); y0, y1 = np.percentile(ys, [1, 99]).astype(int)
    w, h = x1 - x0, y1 - y0
    # he may look either way: the search reaches the same to both sides, and the cell is what moved in it
    seek = (max(0, int(x0 - w * REACH['side'])), max(0, int(y0 - h * REACH['over'])), min(a.shape[1], int(x1 + w * REACH['side'])), min(a.shape[0], int(y1 + h * REACH['under'])))
    moved_at = np.zeros((seek[3] - seek[1], seek[2] - seek[0]), dtype=bool)
    moved_at[y0 - seek[1]:y1 - seek[1] + 1, x0 - seek[0]:x1 - seek[0] + 1] = True
    before = None
    for i in range(i_end, i_def):
        g = np.asarray(pic(i).convert('L').crop(seek)).astype(int)
        if before is not None:
            moved_at |= np.abs(g - before) > DIFFERS
        before = g
    my, mx = np.where(moved_at)
    box = (max(0, seek[0] + int(mx.min()) - MARGIN), max(0, seek[1] + int(my.min()) - MARGIN), min(a.shape[1], seek[0] + int(mx.max()) + MARGIN), min(a.shape[0], seek[1] + int(my.max()) + MARGIN))
    step = STEP_S * hz
    if step != int(step):
        stop(f'the sheet\'s step is no whole count of pictures at {hz} a second')
    step = int(step)
    # no stretch stands
    prev, run, longest, at = None, 1, 1, i_end
    moved = []
    for i in range(i_end, i_def):
        now = np.asarray(pic(i).convert('L').crop(box)).astype(int)
        if prev is not None:
            n = int((np.abs(now - prev) > DIFFERS).sum())
            moved.append(n)
            run = run + 1 if n == 0 else 1
            if run > longest:
                longest, at = run, i - run + 1
        prev = now
    picks = list(range(i_end - step, i_def + 1, step))
    if picks[-1] != i_def:
        picks.append(i_def)        # Defeat's first picture closes the row, whatever the step
    cells = [(i, pic(i).crop(box)) for i in picks]
    same = 0
    for (i, x), (j, y) in zip(cells, cells[1:]):
        n = int((np.abs(np.asarray(x.convert('L')).astype(int) - np.asarray(y.convert('L')).astype(int)) > DIFFERS).sum())
        print(f'PROOF {folder}: pictures {i - i_end:+d} and {j - i_end:+d} from the end: {n} px differ by more than {DIFFERS} of 255')
        if n == 0:
            same += 1
    print(f'MEASURED {folder}: the end\'s first picture {i_end}, Defeat\'s first {i_def}: {i_def - i_end} pictures = {(i_def - i_end) / hz:.3f} s; the cell {box}; the longest stand {longest} pictures = {longest / hz:.3f} s, from picture {at - i_end:+d}; neighbour stills of the sheet that do not differ: {same} of {len(cells) - 1}')
    if longest / hz > STILL_S + 1e-9:
        stop(f'{folder}: {longest} pictures = {longest / hz:.3f} s stand still from picture {at - i_end:+d} after the end: longer than the ruling\'s {STILL_S} s')
    return dict(cells=cells, hz=hz, i_end=i_end, i_def=i_def, longest=longest, at=at - i_end, same=same, rows=rows, box=box)


def main():
    if len(sys.argv) < 2:
        stop('say the sha of the tree the page was built on')
    head = sys.argv[1]
    got = [(label, window(folder)) for _, folder, label in WINDOWS]
    f_title = ImageFont.truetype(BOLD, 26); f_head = ImageFont.truetype(BOLD, 19); f_text = ImageFont.truetype(FONT, 16); f_cap = ImageFont.truetype(FONT, 14)
    cap, pad = 20, 14
    width = max(COLS * g['cells'][0][1].width for _, g in got) + 2 * pad
    probe = ImageDraw.Draw(Image.new('RGB', (10, 10)))
    title = 'Dusk Knight: the knight\'s fall at his death, eased. The built page\'s own pictures, step by step at 0.05 s, computer and upright phone, true size.'
    intro = [
        f'Tree {head} (branch agent/knight-fall), built by npm run build; filmed by the scene builder\'s method (the built page, mode=live, a fresh save, RIDE pressed and the knight left standing until he dies; one 60 Hz frame a painted picture). A sheet and no film: read left to right, row by row; each cell is cut 1:1 from the page\'s canvas about the knight.',
        'RULING (b): at +0.00 s the white shape of the last hit lies on the pose he was struck in; the rear begins after the white. RULING (a): the rear eased up, the knight\'s flight as before, the coming down eased over in-betweens: the horse\'s own keys turned about their hind hooves, no new key, no take. The 1.8 s does not move.',
    ]
    blocks = []
    for label, g in got:
        blocks.append(f'{label}: MEASURED on every kept picture from the end to Defeat ({g["i_def"] - g["i_end"]} pictures = {(g["i_def"] - g["i_end"]) / g["hz"]:.2f} s): the longest stretch in which nothing in the cell differs is {g["longest"]} pictures = {g["longest"] / g["hz"]:.3f} s (from {g["at"] / g["hz"]:+.2f} s); neighbour stills of this sheet that do not differ: {g["same"]} of {len(g["cells"]) - 1}.')
    note = ' '.join(sys.argv[2:])
    foot = ([note] if note else []) + [STATUS]
    lines_intro = [l for t in intro for l in wrap(probe, t, f_text, min(TEXT_W, width - 2 * pad))]
    lines_foot = [l for t in foot for l in wrap(probe, t, f_text, min(TEXT_W, width - 2 * pad))]
    height = pad + 34 + len(lines_intro) * 21 + pad
    lay = []
    for (label, g), text in zip(got, blocks):
        cw, ch = g['cells'][0][1].size
        rows = (len(g['cells']) + COLS - 1) // COLS
        tl = wrap(probe, text, f_text, min(TEXT_W, width - 2 * pad))
        lay.append((height, tl))
        height += 26 + len(tl) * 21 + 6 + rows * (ch + cap) + pad
    height += len(lines_foot) * 21 + pad
    sheet = Image.new('RGB', (width, height), (18, 18, 20))
    dr = ImageDraw.Draw(sheet)
    y = pad
    dr.text((pad, y), title if dr.textlength(title, font=f_title) <= width - 2 * pad else title[:120], fill=(240, 240, 240), font=f_title); y += 34
    for l in lines_intro:
        dr.text((pad, y), l, fill=(215, 215, 215), font=f_text); y += 21
    for ((label, g), text), (top, tl) in zip(zip(got, blocks), lay):
        y = top
        dr.text((pad, y), label.upper(), fill=(240, 205, 120), font=f_head); y += 26
        for l in tl:
            dr.text((pad, y), l, fill=(215, 215, 215), font=f_text); y += 21
        y += 6
        cw, ch = g['cells'][0][1].size
        for k, (i, im) in enumerate(g['cells']):
            x, yy = pad + (k % COLS) * cw, y + (k // COLS) * (ch + cap)
            sheet.paste(im, (x, yy + cap))
            r = g['rows'][i]
            t = (i - g['i_end']) / g['hz']
            what = 'Defeat laid' if r['laid'].startswith('defeat/') else ('struck: the white' if i == g['i_end'] else ('' if r['end'] else 'riding'))
            dr.text((x + 3, yy + 2), f'{t:+.2f} s  {what}', fill=(235, 235, 235), font=f_cap)
    y = height - pad - len(lines_foot) * 21
    for l in lines_foot:
        dr.text((pad, y), l, fill=(200, 200, 200), font=f_text); y += 21
    out = os.path.join(HERE, 'proof', f'Dusk Knight - Knight falls at his death eased, step by step at 0.05 s, the built page on {head[:8]}, computer and upright phone true size - {sheet.width}x{sheet.height}.jpg')
    sheet.save(out, quality=QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(out)
    if size > MOST:
        _removes_nothing(out)
        stop(f'the sheet is {size} B, over {MOST}')
    print('SHEET', os.path.relpath(out, ROOT), size, 'B', hashlib.sha256(open(out, 'rb').read()).hexdigest())


main()
