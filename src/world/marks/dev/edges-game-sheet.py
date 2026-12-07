#!/usr/bin/env python3
"""THE TWO EDGE LINES OF A DANGER MARK UNDER A WEAPON'S SHAPE, COUNTED ON STILLS OF THE GAME (Q6's proof).

    python3 -B src/world/marks/dev/edges-game-sheet.py --dir <stills> --stem <window>-<steer>
        --without <label> [<label> ...] --with <label> [<label> ...] [--expect red|none]
        [--bare <label>] [--about <x0>,<y0>,<x1>,<y1>] [--pieces] [--title <words> --out <sheet.png> [--note <words>] ...]

The lead's order of Dec 6, 2026, 10:03 PM MT: "the two edge lines of every danger mark are drawn above every
weapon shape"; its acceptance: "a strip of the game through a Greatsword cut over V1s fan with the switch on,
the lines equal with and without the weapon"; his word of 11:41 PM MT: "the script that counts the differing
px of the two lines, red on the stills of MARKS 97, none outside the two boxes on his flip".

It reads the stills of a filming probe and the JSON beside them (stills[]: label, tick, view, marks[] with
`places`, and `boxes` where the probe wrote them; a probe that writes no places is helped by --about, the
mark's whereabouts in px of the first still, by hand). Everything else is read from the DRAWN pictures:

  the lines' two colours   the two colours most px wear about the mark in the first still of --without (the
                           lines are flat colour; the fill, the ground and the bodies are not). Where a
                           prop of flat colour stands by (an arena's wall), --bare names a still of the
                           same ride with no mark: a colour that still wears there is not the mark's;
  the lines                the largest joined patch of those two colours: the dark outer line and the pale
                           inner one, a loop about the mark; with --pieces every joined patch that holds
                           both colours (a loop that bodies break into pieces: a giant in its own lane);
  a still's shift and turn the picture of the game moves and leans from tick to tick (the shake at a strike
                           and a hit), so the lines are laid on each other still turned about their own
                           middle and shifted by whole px, at the turn and the shift at which most of their
                           px meet their own colour;
  a px of a line GONE      a px of the lines whose colour no px wears within --reach px of it in the other
                           still (the lines' edge falls a part of a px otherwise from still to still, so a px
                           is not asked at its very place). A weapon's shape drawn over a line makes it gone.

Every other still of --without must count none gone (that proves the reach and the shift on lines no weapon
lies over); a still of --with counts what the weapon hides. Where a still's JSON carries `boxes` (the
maker's laid box and the knight's, in px of that still, x0 y0 x1 y1), a gone px inside one is counted apart:
the order lets the lines go there ("less the makers box and the knights box"). --expect red: ends with a
fault unless a still of --with counts a gone px outside the boxes; --expect none: unless none does.

The sheet (--out): the stills side by side at TRUE SIZE, cut to the lines' own box at each still's shift,
and under each the lines alone on black: grey where they stand, the marker's colour where they are gone.
Before it is written the tiles are proved to differ, each from each (differ.py, refuse_equal); a sheet of
3,000,000 B or more is not written. No number of the game is typed here. Reads PIL, numpy and scipy.
"""
import argparse, json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage, signal

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from differ import refuse_equal  # noqa: E402

WHO = 'edges game sheet'
ap = argparse.ArgumentParser()
ap.add_argument('--dir', required=True)
ap.add_argument('--stem', required=True)
ap.add_argument('--without', nargs='+', required=True)
ap.add_argument('--with', dest='with_', nargs='+', required=True)
ap.add_argument('--expect', choices=('red', 'none'))
ap.add_argument('--title')
ap.add_argument('--out')
ap.add_argument('--note', action='append', default=[])
ap.add_argument('--bare', help='a still of the same ride with no mark: its flat colours are not the lines\'')
ap.add_argument('--pieces', action='store_true', help='the lines are every joined patch that holds both colours, not the largest alone: a loop that bodies break')
ap.add_argument('--about', help='x0,y0,x1,y1 in px of the first still: where the mark lies, where the JSON holds no places')
# Reaches of the PICTURE, none of the game.
ap.add_argument('--reach', type=int, default=2, help='how near a px of the same colour must lie, in px')
ap.add_argument('--shift', type=int, default=48, help='how far a still is tried against the first, in px')
a = ap.parse_args()
if (a.title is None) != (a.out is None):
    raise SystemExit(f'{WHO}: a sheet needs --title and --out')

# The turns tried: so many steps of so many degrees either way, then each step in so many finer ones.
TURN_STEP, TURN_STEPS, TURN_FINE = 0.1, 20, 5
# The lines' colours are looked for among so many of the colours most px wear about the mark; the lesser of
# the two holds at least this share of their patch (a line beside a line, not a speck beside a slab); with
# --bare a colour is the mark's own where the still with no mark wears at most this share of its px.
FLAT, LESSER, BARE = 8, 0.15, 0.1
PIECE = 24               # the fewest px of a piece of a broken loop (--pieces): less is a speck
PAD = 14                 # the px of picture left about the lines' box in a tile
MARKER = (255, 226, 0)   # a gone px on the lower tiles: a colour of the sheet, not of the game
GREY = {0: (96, 96, 104), 1: (222, 222, 226)}  # the dark line and the pale one where they stand

facts = json.load(open(os.path.join(a.dir, a.stem + '.json')))
by_label = {s['label']: s for s in facts['stills']}


def still(label):
    if label not in by_label:
        raise SystemExit(f'{WHO}: REFUSED: no still "{label}" in {a.stem}.json')
    rgb = np.asarray(Image.open(os.path.join(a.dir, f'{a.stem}-{label}.png')).convert('RGB'))
    key = (rgb[..., 0].astype(np.int32) << 16) | (rgb[..., 1].astype(np.int32) << 8) | rgb[..., 2]
    return by_label[label], rgb, key


# THE FIRST STILL WITHOUT: where the mark lies (the JSON's places, widened by half its own size each way).
first, first_rgb, first_key = still(a.without[0])
H, W = first_key.shape
if a.about:
    # By hand: the JSON of this probe holds no places of the mark.
    bx0, by0, bx1, by1 = (int(v) for v in a.about.split(','))
    if not (0 <= bx0 < bx1 <= W and 0 <= by0 < by1 <= H):
        raise SystemExit(f'{WHO}: REFUSED: --about {a.about} is no box of a still of {W}x{H}')
else:
    marks = [m for m in first['marks'] if m.get('places')]
    if not marks:
        raise SystemExit(f'{WHO}: REFUSED: the still "{a.without[0]}" holds no mark with its places: name the mark\'s whereabouts by hand with --about')
    view = first['view']
    k = W / view['w']
    px = [((p['x'] - (view['x'] - view['w'] / 2)) * k, (p['y'] - (view['y'] - view['h'] / 2)) * k) for p in marks[0]['places'].values()]
    xs, ys = [p[0] for p in px], [p[1] for p in px]
    grow = max(max(xs) - min(xs), max(ys) - min(ys)) / 2
    bx0, bx1 = max(0, int(min(xs) - grow)), min(W, int(max(xs) + grow))
    by0, by1 = max(0, int(min(ys) - grow)), min(H, int(max(ys) + grow))
near = first_key[by0:by1, bx0:bx1]
colours, counts = np.unique(near, return_counts=True)
flat = [(int(c), int(n)) for c, n in zip(colours[np.argsort(counts)[-FLAT:]], np.sort(counts)[-FLAT:])]
if a.bare:
    # The colours the mark brings: worn about it with the mark, and by next to no px there with none.
    bare_key = still(a.bare)[2][by0:by1, bx0:bx1]
    flat = [(c, n) for c, n in flat if np.count_nonzero(bare_key == c) <= BARE * n]
if len(flat) < 2:
    raise SystemExit(f'{WHO}: REFUSED: fewer than two flat colours about the mark are the mark\'s own: no two lines are read')
lum = lambda c: (c >> 16) + ((c >> 8) & 255) + (c & 255)
# The two lines: of every two of those colours, the two whose largest joined patch is the largest that holds
# both (a body's flat outline may wear more px about a small mark than a line of it: the knight's white one
# about a giant's lane; it joins no second flat colour into a loop).
best = None
for i in range(len(flat)):
    for j in range(i + 1, len(flat)):
        pair = sorted((flat[i][0], flat[j][0]), key=lum)
        labels_, n_ = ndimage.label(np.isin(near, pair), structure=np.ones((3, 3)))
        sizes_ = ndimage.sum(np.ones_like(labels_), labels_, range(1, n_ + 1))
        loop_ = labels_ == 1 + int(np.argmax(sizes_))
        if a.pieces:
            # A loop that bodies break: every joined patch that holds both colours, a line beside a line.
            for k in range(1, n_ + 1):
                piece = labels_ == k
                two = [int(np.count_nonzero(piece & (near == c))) for c in pair]
                if k != 1 + int(np.argmax(sizes_)) and min(two) >= LESSER * sum(two) and sum(two) >= PIECE:
                    loop_ = loop_ | piece
        both_ = [int(np.count_nonzero(loop_ & (near == c))) for c in pair]
        if min(both_) >= LESSER * sum(both_) and (best is None or sum(both_) > best[0]):
            best = (sum(both_), pair, loop_, n_)
if best is None:
    raise SystemExit(f'{WHO}: REFUSED: no two of the {len(flat)} flat colours about the mark join into one patch that holds both: no two lines are read'
                     + ('' if a.bare else '; a prop of flat colour may stand by: name a still of the same ride with no mark by --bare'))
(DARK, PALE), loop, n = best[1], best[2], best[3]
LY, LX = np.nonzero(loop)
LY, LX = LY + by0, LX + bx0
REF = first_key[LY, LX]
CLASS = (REF == PALE).astype(int)  # 0 the dark line, 1 the pale
print(f'{WHO}: the lines as drawn in "{a.without[0]}": dark #{DARK:06x} {int((CLASS == 0).sum())} px, pale #{PALE:06x} {int((CLASS == 1).sum())} px, '
      f'{"the pieces that hold both colours," if a.pieces else "one patch of"} {len(REF)} px in x {LX.min()}..{LX.max()}, y {LY.min()}..{LY.max()} ({n} patches of the two colours about the mark)')
if LX.min() - a.shift - PAD < 0 or LX.max() + a.shift + PAD >= W or LY.min() - a.shift - PAD < 0 or LY.max() + a.shift + PAD >= H:
    raise SystemExit(f'{WHO}: REFUSED: the lines lie nearer the still\'s edge than the shift tried ({a.shift} px) and the tile\'s pad')


CX, CY = float(LX.mean()), float(LY.mean())


def laid(turn):
    """The lines' px turned by `turn` (radians) about their own middle, to whole px."""
    co, si = math.cos(turn), math.sin(turn)
    x, y = LX - CX, LY - CY
    return np.rint(CX + co * x - si * y).astype(int), np.rint(CY + si * x + co * y).astype(int)


def read(label):
    """A still against the first: its turn and its shift, and which px of the lines are gone in it."""
    s, rgb, key = still(label)
    if key.shape != first_key.shape:
        raise SystemExit(f'{WHO}: REFUSED: "{label}" is of another size than "{a.without[0]}"')
    S = a.shift
    wx0, wy0 = LX.min() - PAD, LY.min() - PAD
    ww, wh = LX.max() + PAD + 1 - wx0, LY.max() + PAD + 1 - wy0
    wide = key[wy0 - S:wy0 + wh + S, wx0 - S:wx0 + ww + S]
    stands = [(wide == c).astype(np.float32) for c in (DARK, PALE)]

    def meet(turn):
        x, y = laid(turn)
        score = np.zeros((2 * S + 1, 2 * S + 1))
        for c in (0, 1):
            m = np.zeros((wh, ww), np.float32)
            m[y[CLASS == c] - wy0, x[CLASS == c] - wx0] = 1
            score += signal.fftconvolve(stands[c], m[::-1, ::-1], mode='valid')
        j, i = np.unravel_index(int(np.argmax(score)), score.shape)
        return float(score[j, i]), turn, int(i) - S, int(j) - S

    # Of two turns that meet as many px, the lesser.
    most = lambda found: max(found, key=lambda f: (f[0], -abs(f[1])))
    coarse = most([meet(math.radians(t * TURN_STEP)) for t in range(-TURN_STEPS, TURN_STEPS + 1)])
    met, turn, dx, dy = most([meet(coarse[1] + math.radians(t * TURN_STEP / TURN_FINE)) for t in range(-TURN_FINE, TURN_FINE + 1)])
    if max(abs(dx), abs(dy)) == S:
        raise SystemExit(f'{WHO}: REFUSED: "{label}" meets the lines best at the bound of the shift tried ({dx}, {dy}): try a wider --shift')
    if abs(math.degrees(turn)) > TURN_STEP * (TURN_STEPS - 0.5):
        raise SystemExit(f'{WHO}: REFUSED: "{label}" meets the lines best at the bound of the turn tried ({math.degrees(turn):+.2f} degrees)')
    x, y = laid(turn)
    x, y = x + dx, y + dy
    size = 2 * a.reach + 1
    gone = np.zeros(len(REF), bool)
    for c, colour in ((0, DARK), (1, PALE)):
        near_by = ndimage.maximum_filter((key == colour).astype(np.uint8), size=size)
        gone |= (CLASS == c) & (near_by[y, x] == 0)
    inside = np.zeros(len(REF), bool)
    boxes = s.get('boxes') or {}
    for b in boxes.values():
        if b:
            inside |= (x >= b['x0']) & (x <= b['x1']) & (y >= b['y0']) & (y <= b['y1'])
    return dict(label=label, s=s, rgb=rgb, dx=dx, dy=dy, turn=turn, x=x, y=y, met=int(round(met)), gone=gone, inside=inside, boxes=boxes)


def says(r, short=False):
    g, out = r['gone'], r['gone'] & ~r['inside']
    m = r['s']['marks']
    seen = (m[0].get('seen') or m[0].get('phase') or 'a mark') if m else 'no mark'
    line = f'{seen}: {int(g.sum()):,} px gone' if short else f'{r["label"]}, tick {r["s"]["tick"]}, {seen}: {int(g.sum()):,} px of the lines gone ({int((g & (CLASS == 0)).sum()):,} dark, {int((g & (CLASS == 1)).sum()):,} pale)'
    if r['boxes']:
        line += f', {int(out.sum()):,} outside the boxes'
    return line


def where(r):
    out = r['gone'] & ~r['inside']
    if not out.any():
        return ''
    x, y = r['x'][out], r['y'][out]
    return f'; outside the boxes in x {x.min()}..{x.max()}, y {y.min()}..{y.max()} of the still'


without = [read(l) for l in a.without]
with_ = [read(l) for l in a.with_]
for r in without + with_:
    kind = 'without' if r in without else 'with'
    boxes = ', '.join(f'{n} {b["x0"]:.0f},{b["y0"]:.0f}..{b["x1"]:.0f},{b["y1"]:.0f}' if b else f'{n} none' for n, b in r['boxes'].items())
    print(f'{WHO}: {kind}: {says(r)}; shift ({r["dx"]}, {r["dy"]}) px, turn {math.degrees(r["turn"]):+.2f} degrees, {r["met"]} of {len(REF)} px at their very place{where(r)}' + (f'; boxes: {boxes}' if boxes else '; no boxes in the JSON'))
for r in without:
    if r['gone'].any():
        raise SystemExit(f'{WHO}: REFUSED: "{r["label"]}" is named without a weapon over the lines and {int(r["gone"].sum())} px of them are gone in it: '
                         'it is not such a still, or the reach is too short')
red = [r for r in with_ if (r['gone'] & ~r['inside']).any()]
verdict = (f'RED: {len(red)} of {len(with_)} stills with the weapon hide px of the lines outside the boxes ({", ".join(r["label"] for r in red)})'
           if red else f'NONE: no px of the lines is gone outside the boxes in the {len(with_)} stills with the weapon')
print(f'{WHO}: {verdict}')

if a.out:
    x0, x1, y0, y1 = LX.min() - PAD, LX.max() + PAD + 1, LY.min() - PAD, LY.max() + PAD + 1
    tiles, lines_only = [], []
    for r in without + with_:
        dx, dy = r['dx'], r['dy']
        tiles.append(r['rgb'][y0 + dy:y1 + dy, x0 + dx:x1 + dx])
        flat = np.zeros((y1 - y0, x1 - x0, 3), np.uint8)
        tx, ty = r['x'] - dx - x0, r['y'] - dy - y0
        for c in (0, 1):
            flat[ty[CLASS == c], tx[CLASS == c]] = GREY[c]
        flat[ty[r['gone']], tx[r['gone']]] = MARKER
        img = Image.fromarray(flat)
        dr = ImageDraw.Draw(img)
        for b in r['boxes'].values():
            if b:
                dr.rectangle((b['x0'] - dx - x0, b['y0'] - dy - y0, b['x1'] - dx - x0, b['y1'] - dy - y0), outline=(90, 200, 255))
        lines_only.append(img)
    for line in refuse_equal([(r['label'], t) for r, t in zip(without + with_, tiles)], WHO):
        print(line)
    font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 15)
    bold = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 17)
    BG, INK, DIM = (22, 22, 28), (236, 236, 236), (190, 190, 190)
    GAP, LINE = 10, 20
    TW, TH = x1 - x0, y1 - y0
    foot = [f'Lower tiles: the two lines as drawn in "{a.without[0]}", laid at each still\'s own shift and turn.',
            f'Grey: a px of the line\'s colour stands within {a.reach} px. Yellow: none does (gone). Blue: a box of the JSON.', verdict + '.']
    upper = lambda r: ('WITHOUT the weapon: ' if r in without else 'WITH: ') + f'{r["label"]}, tick {r["s"]["tick"]}, shift ({r["dx"]}, {r["dy"]}) px, turn {math.degrees(r["turn"]):+.2f}'
    rows = [(tiles, [upper(r) for r in without + with_]), (lines_only, [says(r, True) for r in without + with_])]
    measure = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    # A tile's place is as wide as the tile, or as the widest words under a tile where the mark is small.
    SLOT = max(TW, max(int(measure.textlength(w, font=font)) + 1 for _, words in rows for w in words))
    SW = GAP + (SLOT + GAP) * len(tiles)
    SH = 12 + LINE + 4 + LINE * len(a.note) + 8 + 2 * (TH + LINE + 12) + LINE * len(foot) + 12
    sheet = Image.new('RGB', (SW, SH), BG)
    dr = ImageDraw.Draw(sheet)
    dr.text((GAP, 10), a.title, font=bold, fill=INK)
    y = 12 + LINE + 4
    for note in a.note:
        dr.text((GAP, y), note, font=font, fill=DIM)
        y += LINE
    y += 8
    for row, words in rows:
        for i, (t, say) in enumerate(zip(row, words)):
            x = GAP + i * (SLOT + GAP)
            sheet.paste(t if isinstance(t, Image.Image) else Image.fromarray(t), (x, y))
            dr.text((x, y + TH + 3), say, font=font, fill=INK)
        y += TH + LINE + 12
    for i, line in enumerate(foot):
        dr.text((GAP, y + i * LINE), line, font=font, fill=INK)
    for words, f in [(a.title, bold)] + [(w, font) for w in a.note + foot]:
        if dr.textlength(words, font=f) > SW - GAP * 2:
            raise SystemExit(f'{WHO}: REFUSED: a line of the sheet is {dr.textlength(words, font=f):.0f} px wide and the sheet {SW}: it would be cut')
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    sheet.save(a.out, optimize=True)
    size = os.path.getsize(a.out)
    if size >= 3_000_000:
        os.remove(a.out)
        raise SystemExit(f'{WHO}: REFUSED: the sheet is {size} B, 3,000,000 B or more')
    print(f'{WHO}: {a.out}  {SW}x{SH}  {size} B')

if a.expect == 'red' and not red:
    raise SystemExit(f'{WHO}: FAULT: red was expected and no still with the weapon hides a px of the lines outside the boxes')
if a.expect == 'none' and red:
    raise SystemExit(f'{WHO}: FAULT: none was expected: {verdict}')
