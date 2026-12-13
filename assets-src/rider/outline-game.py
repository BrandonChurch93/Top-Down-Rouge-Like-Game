#!/usr/bin/env python3
"""THE KNIGHT IN THE GAME WITH THE DARK EDGE ALONE BESIDE THE SAME WITH THE PALE LINE (the lead's order of Dec 4, 2026,
3:56 PM MT, point 5: `THE STILLS: the game with the dark edge alone, the knight at halt and at gallop on the palest and
the darkest place of land 1, in the four windows at 100 percent, each beside the same with the pale line as on main.
They go to Brandon`).

Run (after the stills; RECIPE.md, `The dark edge alone in the game`):
  bash assets-src/rider/outline-game.sh
  python3 assets-src/rider/outline-game.py

The stills are the build's scene on the rules at step 2 of replays/la1-1-none-seed-0.json (no foe on the field yet),
his picture alone laid by the proof page on the palest and on the darkest piece of that window's field (the pieces
found by measure: moment-proof.py floor-pick), as he stands and, his item made to say the whole riding speed by the
page's hand, at the gallop. Two packs made by the pack's own script: this tree's frames (the dark edge alone) and the
same with the 25 edge frames and the frost's frames of 32c0616d (the pale line, as on main).

The sheet sets two states side by side. The script stops with NOT PROVEN unless, on the stills themselves: each pair
is not equal pixel for pixel; the two stills of a pair differ nowhere outside the cut shown; he is drawn in the cut
(the still differs there from the field's own picture, where he stands elsewhere); and where the pair differs the
still with the pale line is the lighter and the nearer the line's colour on four pixels of five (a pixel that
differs: by more than 6 of 255). No number of the game is typed: the cut's reach and
the measure's bound are the sheet's own.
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
PROOF = os.path.join(HERE, 'proof')
WORK = os.path.join(ROOT, 'out/work/rider')
MOST, QUALITY = 3_000_000, 92
STATUS = ("Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store "
          "or given a copyright line before Brandon's word in writing.")
WORDS = json.load(open(os.path.join(HERE, 'outline-game-sheet.json')))
SETTINGS = json.load(open(os.path.join(ROOT, 'src/data/settings.json')))
WINDOWS = [('wide', 'wide screen'), ('ipad', 'iPad'), ('phoneUpright', 'upright phone'), ('phoneSideways', 'sideways phone')]
PACKS = [('pale', 'with the pale line, as on main'), ('edge', 'the dark edge alone')]
POSES = [('plain', 'halt'), ('gallop', 'gallop')]
FLOORS = ['the palest place', 'the darkest place']
# the sheet's own: the cut round his ground point in L (left, up, right, down), the piece of floor whose light is said
# (as moment-proof.py floor-pick), how many levels of 255 count as a pixel that differs to the eye (the two packs lay
# his frames at other places of their sheets, so a pixel may differ by a level or two from that alone), and the share
# of those pixels on which the still with the pale line must be the lighter
CUT_L, PIECE_L, LEVELS, LIGHTER_AT_LEAST = (1.25, 1.45, 1.75, 0.4), 1.25, 6, 0.8


def rgb(name):
    h = SETTINGS[name]['value'].lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)


PALE = rgb('edge_ivory_rgb')


def font(size, bold=False):
    return ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''), size)


def wrap(text, f, width):
    probe = ImageDraw.Draw(Image.new('RGB', (4, 4)))
    lines, line = [], ''
    for word in text.split(' '):
        t = (line + ' ' + word).strip()
        if probe.textlength(t, font=f) <= width:
            line = t
        else:
            lines.append(line); line = word
    return lines + [line]


def folder(key, tag=None):
    return os.path.join(WORK, 'floor' + ('' if key == 'wide' else f'-{key}') + (f'-{tag}' if tag else ''))


def still(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(int)


def stop(why):
    sys.exit(f'NOT PROVEN: {why}')


facts = dict(note='MADE BY assets-src/rider/outline-game.py. MEASURED on the stills themselves, a window, a floor, a pose: the pixels of the pair that differ, the box of them, the pixels of the cut that differ from the field\'s own picture, and on how many of the differing pixels the still with the pale line is the lighter and the nearer the line\'s colour.', windows={})
cells = {}
for key, name in WINDOWS:
    field = still(os.path.join(folder(key), 'floor.png'))
    fj = json.load(open(os.path.join(folder(key), 'floor.json')))
    luma = 0.2126 * field[..., 0] + 0.7152 * field[..., 1] + 0.0722 * field[..., 2]
    places = {tag: json.load(open(os.path.join(folder(key, tag), 'place.json'))) for tag, _ in PACKS}
    if places['pale']['places'] != places['edge']['places'] or places['pale']['step'] != places['edge']['step'] or places['edge']['step'] != fj['step']:
        stop(f'{name}: the two packs\' stills are not of the same step and places')
    w = dict(width=fj['width'], height=fj['height'], step=fj['step'], enemies=fj['enemies'], treeData=fj.get('treeData'), floors={})
    for i, floor in enumerate(FLOORS):
        w['floors'][floor] = {}
        for pose, pose_name in POSES:
            pair = {}
            for tag, _ in PACKS:
                r = places[tag][pose][i]
                pair[tag] = (still(os.path.join(folder(key, tag), f'{pose}-{i}.png')), r)
            (a, ra), (b, rb) = pair['pale'], pair['edge']
            if ra != rb:
                stop(f'{name}, {floor}, {pose_name}: he is not laid on the same place in the two stills')
            p, x, y = ra['pxPerL'], ra['x'], ra['y']
            box = [round(x - CUT_L[0] * p), round(y - CUT_L[1] * p), round(x + CUT_L[2] * p), round(y + CUT_L[3] * p)]
            if box[0] < 0 or box[1] < 0 or box[2] > a.shape[1] or box[3] > a.shape[0]:
                stop(f'{name}, {floor}: the cut leaves the still')
            d = np.abs(a - b).max(axis=2) > 0
            if not d.any():
                stop(f'{name}, {floor}, {pose_name}: the two stills are one still')
            inside = np.zeros_like(d); inside[box[1]:box[3], box[0]:box[2]] = True
            if (d & ~inside).any():
                stop(f'{name}, {floor}, {pose_name}: {int((d & ~inside).sum())} pixels of the pair differ outside the cut')
            d = np.abs(a - b).max(axis=2) > LEVELS
            if not d.any():
                stop(f'{name}, {floor}, {pose_name}: no pixel of the pair differs by more than {LEVELS} of 255')
            ys, xs = np.nonzero(d)
            cut = lambda im: im[box[1]:box[3], box[0]:box[2]]
            drawn = int((np.abs(cut(b) - cut(field)).max(axis=2) > 0).sum())
            if drawn == 0:
                stop(f'{name}, {floor}, {pose_name}: the cut is the field\'s own picture: he is not drawn there')
            # the pale line is what the pair differs by: where the two stills differ, the one with the line is the
            # lighter (the line lies over his painting, and nothing of him is as light), and nearer the line's colour
            light = lambda im: 0.2126 * im[..., 0] + 0.7152 * im[..., 1] + 0.0722 * im[..., 2]
            lighter = int((d & (light(a) > light(b))).sum())
            nearer = int((d & (np.abs(a - PALE).sum(axis=2) < np.abs(b - PALE).sum(axis=2))).sum())
            if lighter < LIGHTER_AT_LEAST * d.sum() or nearer < LIGHTER_AT_LEAST * d.sum():
                stop(f'{name}, {floor}, {pose_name}: of {int(d.sum())} px that differ the still with the pale line is the lighter on {lighter} and the nearer its colour on {nearer}')
            half = round(PIECE_L * p / 2)
            w['floors'][floor][pose_name] = dict(
                pxPerL=round(p, 2), at=[round(x, 1), round(y, 1)], cut=box, pixelsThatDiffer=int(d.sum()),
                boxOfThem=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1], pixelsOfTheCutNotTheFields=drawn,
                ofThemTheStillWithThePaleLineIsTheLighter=lighter, ofThemItIsNearerThePaleLinesColour=nearer,
                floorLight=round(float(luma[round(y) - half:round(y) + half, round(x) - half:round(x) + half].mean()), 1))
            for tag, im in (('pale', a), ('edge', b)):
                cells[(key, i, pose, tag)] = Image.fromarray(cut(im).astype(np.uint8), 'RGB')
    facts['windows'][name] = w

# ---- the sheet: a row a window and a floor, the four cuts at 100 percent
F, FB, FH = font(15), font(15, True), font(22, True)
PAD, LABEL, HEAD = 10, 250, 50
cw = max(c.width for c in cells.values())
ch = {key: max(c.height for (k, *_), c in cells.items() if k == key) for key, _ in WINDOWS}
W = LABEL + 4 * (cw + PAD) + PAD
head_lines = wrap(WORDS['head'], FH, W - 2 * PAD)
foot = []
for para in WORDS['foot'] + [STATUS]:
    foot += wrap(para, F, W - 2 * PAD) + ['']
measured = []
for key, name in WINDOWS:
    w = facts['windows'][name]
    one = [f"{floor}, {pose}: {v['pixelsThatDiffer']} px differ by more than {LEVELS} of 255, the still with the pale line the lighter on {v['ofThemTheStillWithThePaleLineIsTheLighter']} of them" for floor, poses in w['floors'].items() for pose, v in poses.items()]
    measured.append(f"MEASURED on the stills, {name} ({w['width']}x{w['height']}): " + '; '.join(one) + '.')
for para in measured:
    foot += wrap(para, F, W - 2 * PAD) + ['']
H = PAD + 28 * len(head_lines) + HEAD + sum(2 * (ch[key] + PAD) for key, _ in WINDOWS) + PAD + 19 * len(foot)
sheet = Image.new('RGB', (W, H), (24, 24, 26))
d = ImageDraw.Draw(sheet)
y = PAD
for line in head_lines:
    d.text((PAD, y), line, font=FH, fill=(240, 240, 236)); y += 28
cols = [(pose, tag) for pose, _ in POSES for tag, _ in PACKS]
for c, (pose, tag) in enumerate(cols):
    for n, line in enumerate(wrap(f"{dict(POSES)[pose]}, {dict(PACKS)[tag]}", FB, cw)):
        d.text((LABEL + PAD + c * (cw + PAD), y + 6 + 18 * n), line, font=FB, fill=(240, 240, 236))
y += HEAD
for key, name in WINDOWS:
    w = facts['windows'][name]
    for i, floor in enumerate(FLOORS):
        v = w['floors'][floor]['halt']
        for n, line in enumerate([name, f"{w['width']}x{w['height']}", f"{v['pxPerL']:g} px a L, 100 percent", floor, f"floor's light {v['floorLight']:g} of 255"]):
            d.text((PAD, y + 8 + 20 * n), line, font=FB if n in (0, 3) else F, fill=(240, 240, 236) if n in (0, 3) else (190, 190, 186))
        for c, (pose, tag) in enumerate(cols):
            sheet.paste(cells[(key, i, pose, tag)], (LABEL + PAD + c * (cw + PAD), y))
        y += ch[key] + PAD
y += PAD
for line in foot:
    d.text((PAD, y), line, font=F, fill=(205, 205, 200)); y += 19

name = f'Dusk Knight - The knight in the game with the dark edge alone beside the same with the pale line, halt and gallop on the palest and the darkest place of land 1, four windows at 100 percent - {W}x{H}.jpg'
for old in os.listdir(PROOF):
    if old.startswith('Dusk Knight - The knight in the game with the dark edge alone beside'):
        _removes_nothing(os.path.join(PROOF, old))
quality = QUALITY
while True:
    sheet.save(os.path.join(PROOF, name), quality=quality, subsampling=0)
    if os.path.getsize(os.path.join(PROOF, name)) <= MOST or quality <= 60:
        break
    quality -= 4
facts['sheet'] = dict(file=name, bytes=os.path.getsize(os.path.join(PROOF, name)), jpegQuality=quality)
json.dump(facts, open(os.path.join(PROOF, 'outline-game.json'), 'w'), indent=1)
print(name, os.path.getsize(os.path.join(PROOF, name)), 'B, JPEG quality', quality)
for line in measured:
    print(line)
