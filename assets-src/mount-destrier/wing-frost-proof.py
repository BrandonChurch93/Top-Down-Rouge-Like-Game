#!/usr/bin/env python3
"""A LOOK, NOTHING CUT, NOTHING WIRED, NO TAKE: THE NEAR WING BESIDE THE FROST, DRAWN BY THE GAME.
The lead, Dec 7, 2026, 5:20 AM MT: `NEXT: your own NOT DONE list in your own order, each as a look first`. Mine
since the cut: `frost and wing together drawn (a test holds their order, no still shows it)`; and the wing was cut
paler since (7edbdf48), so how it reads beside the pale frost was UNKNOWN.

  bash assets-src/mount-destrier/wing-frost.sh             (the stills: out/work/rider/wing-frost<rank>[-<window>]/)
  python3 assets-src/mount-destrier/wing-frost-proof.py

MY OWN RIDE (the replay's inputs on this tree's rules, the stick let go at the first still). The Holy stage, the
frost's rank, the pose and the tick of the sweep are said by the proof page (src/world/rider/dev/level.ts); every
still is the game's own picture of that tick, cut round him at the window's own pixels; the lower row of a rank is
the same pixels, each made larger. Picks: wing-frost-marks.json.

The sheets set states side by side. The script stops with NOT PROVEN unless
  every run was drawn on the same data of this tree with no error of the page, at the marks' stage and cut, in the window and with the rank of the frost the sheet says;
  on both floors, on both keys and under every rank, the still without the wing, the one with it folded and the one
  with it spread are told from each other (`leastPx` pixels or more differ, inside the cell);
  on both floors, in every column, the stills of the ranks are told from each other (so the frost is drawn and the
  rank is the one said).
It measures, inside the cell, how many pixels the wing changes under each rank, and whether they are the same
pixels under every rank (so whether the frost and the wing meet on these stills).
Writes proof/wing-frost.json and ONE sheet a window under proof/ (JPEG of quality 92; 3,000,000 B or more stops it).
"""
import json, os, sys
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
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
cutm = json.load(open(os.path.join(HERE, 'wing-cut-marks.json')))
M = json.load(open(os.path.join(HERE, 'wing-frost-marks.json')))
FLOORS = ('the palest floor', 'the darkest floor')   # the order assets-src/rider/moment-proof.py floor-pick prints them in
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
WING = {'none': 'no wing (the frost alone)', 'folded': 'the wing folded', 'spread': 'the wing spread'}
HEAD = 'Dusk Knight - The wing beside the frost, drawn by the game, '


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


F, FS, FB, FT = font(17), font(14), font(18, True), font(27, True)
INK, PAPER, GOLD, DIM = (236, 230, 214), (24, 22, 28), (232, 190, 96), (160, 156, 148)
PAD, GAP = 22, 6
probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))


def wrap(text, f, width):
    out, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            out.append(line); line = word
    return out + [line]


def folder(rank, key):
    return os.path.join(ROOT, f'out/work/rider/wing-frost{rank}' + ('' if key == 'wide' else f'-{key}'))


recs = {(key, rank): json.load(open(os.path.join(folder(rank, key), 'wing.json'))) for key in M['windows'] for rank in M['ranks']}
first = next(iter(recs.values()))
for (key, rank), r in recs.items():
    if r['treeData'] != first['treeData'] or not r['sameData'] or r['errors'] or r['outside']:
        sys.exit(f'NOT PROVEN: the stills of {key}, rank {rank} are not of this tree\'s data, or the page erred')
    if r['stage'] != cutm['game']['fromStage'] or r['box'] != cutm['proof']['boxL'] or r['asked'] != f'frost={rank}' or r['key'] != key:
        sys.exit(f'NOT PROVEN: the stills of {key}, rank {rank} are not of the marks\' stage and cut, of that window or of that rank asked of the page')


def cell(key, rank, floor, how, state):
    """One still, cut to the picks' cell round his place."""
    r = recs[(key, rank)]
    im = Image.open(os.path.join(folder(rank, key), f"{floor}-{M['keys'][how]}-{state}.png")).convert('RGB')
    p = r['shots'][0]['pxPerL']
    ox, oy = -r['box'][0] * p, -r['box'][1] * p
    b = M['closeBoxL']
    return im.crop((round(ox + b[0] * p), round(oy + b[1] * p), round(ox + b[2] * p), round(oy + b[3] * p)))


def apart(a, b):
    return int((np.asarray(a).astype(int) != np.asarray(b).astype(int)).any(axis=2).sum())


facts = dict(note='MADE BY assets-src/mount-destrier/wing-frost-proof.py. A LOOK: nothing cut, nothing wired, no take. MEASURED on the game\'s own stills (src/world/rider/dev/proof.mjs --wing '
                  'with --frost <rank>), inside the sheet\'s cell: how many pixels the wing changes against the still of the same tick without it, under each rank of the frost; and the '
                  'least number of pixels by which two stills the sheets set side by side differ.',
             status=STATUS, treeData=first['treeData'], replay=first['replay'], stage=first['stage'], keys=M['keys'], closeBoxL=M['closeBoxL'], windows={}, sheets=[])
least = None
for key in M['windows']:
    w = dict(name=recs[(key, M['ranks'][0])]['window'], pxPerL=recs[(key, M['ranks'][0])]['shots'][0]['pxPerL'], ranks={})
    for rank in M['ranks']:
        row = {}
        for i, floor in enumerate(FLOORS):
            for how in M['keys']:
                got = {s: cell(key, rank, i, how, s) for s in WING}
                for x, y in (('none', 'folded'), ('none', 'spread'), ('folded', 'spread')):
                    n = apart(got[x], got[y])
                    if n < M['leastPx']:
                        sys.exit(f'NOT PROVEN: {key}, rank {rank}, {floor}, {how}: {x} is not told from {y} ({n} px)')
                    least = n if least is None else min(least, n)
                row[f'{floor}, {how}'] = dict(foldedChangesPx=apart(got['none'], got['folded']), spreadChangesPx=apart(got['none'], got['spread']))
        w['ranks'][str(rank)] = row
    # do the frost and the wing meet? The pixels the wing changes, rank by rank: the same pixels under every rank or not
    same = True
    for i in range(len(FLOORS)):
        for how in M['keys']:
            for s in ('folded', 'spread'):
                masks = [(np.asarray(cell(key, rank, i, how, 'none')).astype(int) != np.asarray(cell(key, rank, i, how, s)).astype(int)).any(axis=2) for rank in M['ranks']]
                same = same and all(np.array_equal(masks[0], m) for m in masks[1:])
    w['theWingChangesTheSamePixelsUnderEveryRank'] = bool(same)
    for i, floor in enumerate(FLOORS):
        for how, state in M['columns']:
            got = [cell(key, rank, i, how, state) for rank in M['ranks']]
            for a in range(len(got)):
                for b in range(a + 1, len(got)):
                    n = apart(got[a], got[b])
                    if n < M['leastPx']:
                        sys.exit(f"NOT PROVEN: {key}, {floor}, {how} {state}: rank {M['ranks'][a]} is not told from rank {M['ranks'][b]} ({n} px)")
                    least = min(least, n)
    facts['windows'][key] = w
facts['leastPixelsApartOfTwoStillsSideBySide'] = least

# ---------------------------------------------------------------- the sheets, one a window
for old in os.listdir(os.path.join(HERE, 'proof')):
    if old.startswith(HEAD):
        _removes_nothing(os.path.join(HERE, 'proof', old))
t = M['times']
for key in M['windows']:
    r0 = recs[(key, M['ranks'][0])]
    c = cell(key, M['ranks'][0], 0, *M['columns'][0])
    cw, ch = c.size
    n = len(M['columns'])
    width = max(PAD * 2 + n * cw * t + (n - 1) * GAP, PAD * 2 + 2 * n * cw + (2 * n - 1) * GAP + 30, 1500)
    words = [
        ('title', f"THE WING BESIDE THE FROST, drawn by the game: {r0['window'].upper()}. A LOOK: nothing cut, nothing wired, no take"),
        ('text', "The lead, Dec 7, 2026, 5:20 AM MT: `NEXT: your own NOT DONE list in your own order, each as a look first`. Mine since the cut: frost and wing together, which a test holds in their "
                 "order and no still showed; the wing was cut paler since (7edbdf48)."),
        ('text', f"Every still is the game's own of one tick of my own ride ({('%.2f' % r0['shots'][0]['pxPerL']).rstrip('0').rstrip('.')} px a L), the Holy stage and the frost's rank said by the proof page. "
                 f"Under each rank: the upper row TRUE SIZE, left on {FLOORS[0]}, right on {FLOORS[1]}; the lower row {t * 100} PERCENT (each pixel made larger) on {FLOORS[M['floor']]}. "
                 "Columns: " + '; '.join(f"{how}, {WING[s]}" for how, s in M['columns']) + '.'),
    ]
    foot = [
        ('head', 'PROVEN BY THE SCRIPT BEFORE IT LAID THE SHEET'),
        ('text', f"On both floors, both keys and under every rank the still without the wing, with it folded and with it spread are told from each other; in every column the stills of the ranks are told "
                 f"from each other. The least by which two stills set side by side differ: {least} pixels (both windows). MEASURED: the wing changes " + ('THE SAME PIXELS under every rank of the frost on these stills: the two do not meet.' if facts['windows'][key]['theWingChangesTheSamePixelsUnderEveryRank'] else 'NOT the same pixels under every rank of the frost: the two meet.')),
        ('head', 'WHAT I SAY AFTER LOOKING (no picture is given a number)'),
        ('text', M['verdict']),
        ('head', 'WHAT A FRESH EYE WOULD FAULT (my own list, by the kinds of kit/FAULTS.md)'),
    ] + [('text', f) for f in M['faults']] + [('dim', STATUS)]

    def lay(draw, items, y, real):
        for kind, text in items:
            f = {'title': FT, 'head': FB, 'text': F, 'dim': FS}[kind]
            ink = {'title': GOLD, 'head': GOLD, 'text': INK, 'dim': DIM}[kind]
            if kind == 'head':
                y += 6
            for line in wrap(text, f, width - PAD * 2):
                if real:
                    draw.text((PAD, y), line, font=f, fill=ink)
                y += f.size + 5
            y += 3
        return y

    def body(sheet, y):
        draw = ImageDraw.Draw(sheet) if sheet else None
        for rank in M['ranks']:
            if draw:
                draw.text((PAD, y), f"THE FROST, {M['rankWords'][str(rank)]}", font=FB, fill=GOLD)
            y += FB.size + 8
            x = PAD
            for i in range(len(FLOORS)):
                for how, state in M['columns']:
                    if sheet:
                        sheet.paste(cell(key, rank, i, how, state), (x, y))
                    x += cw + GAP
                x += 30 - GAP
            y += ch + GAP
            x = PAD
            for how, state in M['columns']:
                if sheet:
                    sheet.paste(cell(key, rank, M['floor'], how, state).resize((cw * t, ch * t), Image.NEAREST), (x, y))
                x += cw * t + GAP
            y += ch * t + 14
        return y

    high = lay(None, foot, body(None, lay(None, words, PAD, False)), False) + PAD
    sheet = Image.new('RGB', (width, high), PAPER)
    lay(ImageDraw.Draw(sheet), foot, body(sheet, lay(ImageDraw.Draw(sheet), words, PAD, True)), True)
    name = f"{HEAD}{r0['window']}, true size and {t * 100} percent - {width}x{high}.jpg"
    path = os.path.join(HERE, 'proof', name)
    sheet.save(path, quality=QUALITY)
    size = os.path.getsize(path)
    if size >= MOST:
        _removes_nothing(path)
        sys.exit(f'NOT PROVEN: the sheet of {key} is {size} B, {MOST} or more')
    facts['sheets'].append(dict(file='proof/' + name, bytes=size, quality=QUALITY))
    print(name, size)
json.dump(facts, open(os.path.join(HERE, 'proof', 'wing-frost.json'), 'w'), indent=1)
open(os.path.join(HERE, 'proof', 'wing-frost.json'), 'a').write('\n')
