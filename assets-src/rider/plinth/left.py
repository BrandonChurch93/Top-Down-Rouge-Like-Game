#!/usr/bin/env python3
"""The knight on the plinth of the Loadout, HIS LEFT SIDE, laid by this script and by no take (the mapper's row O1570 (5);
the recipe of owed.json, secondSide.byScript; the keeper's PICK 1586 of Dec 12, 2026, 6:41 PM MT).

Run: python3 assets-src/rider/plinth/left.py              (knight-plinth-left.png and its facts, plinth-left.json)
     python3 assets-src/rider/plinth/left.py --proof      (and the sheet in the four windows; its words: left-sheet.json)

A WORKING PICTURE, NOT APPROVED, IN NO PACK AND BOUND NOWHERE. It stands so that a binder that one day turns him has a
second side that is not the plain mirror: a mirror of his right side puts the lance in his other hand.

HOW IT IS MADE, nothing drawn that the tree does not hold:
  - the first side is cut again by make.py (its own `picture`), and this script STOPS unless that is the file
    knight-plinth.png pixel for pixel: the left side is laid on the canvas of the first, cut by the first's own box
    and set on the first's own shade;
  - the horse, the tail, the mane and the hanging cape are the keys of the first side, laid by rigdraw.py as there;
  - the knight is THE KNIGHT WITHOUT HIS LANCE (assets-src/rider/original/t8_nolance.png, the one take of the lance
    that turns), set on the painted key's canvas by lance-turn-sheet.py's own `knight_without`;
  - THE LANCE is cut from his painted key by lance-turn-sheet.py's own `lance_of` (the butt and the front as painted,
    the shaft under his hands filled from the shaft that lies free) and laid back where it was painted (along its own
    painted line, on the column of the key's mark of his near hand, lance-turn.json key.nearFist, on the row where its
    front lies best on the painted front), UNDER EVERY OTHER LAYER: seen from his left the lance is in his far hand,
    behind the horse's neck and behind him;
  - the whole is mirrored, so he looks to the left.

THE FIT (owed.json, stops.fit): as large as the first; his hooves' middle on the first's column and his lowest hoof on
the first's row. The script STOPS if a pixel of him would lie outside the first's box, if the hooves' middle column
moves in the mirror, if the picture is the plain mirror of the first, or if a pixel of the hooves' rows is not the
first's mirror's.

KNOWN OF THIS PICTURE BEFORE ANY EYE (left-sheet.json, faults): his near fist is closed about nothing (the take's
knight held the lance there; from the left it is his rein hand), and the sun of the cape is the mirror's. A take of
his left side (owed.json, secondSide.byTake) would cure both; none is made before Brandon's word on the look sample.

No number of the game is typed here: sizes are the parts', the rig's and the first picture's own.
"""
import glob, hashlib, importlib.util, io, json, math, os, sys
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
ROOT = os.path.abspath(os.path.join(HERE, '..', '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..'))


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, path)
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


MAKE = load('plinth_make', os.path.join(HERE, 'make.py'))
T = load('lance_turn_sheet', os.path.join(HERE, '..', 'lance-turn-sheet.py'))
R = MAKE.rigdraw
OWED = json.load(open(os.path.join(HERE, 'owed.json')))
SIDE = OWED['secondSide']
OUT, FACTS, WORDS = SIDE['file'], SIDE['facts'], 'left-sheet.json'
# THE SCRIPT'S OWN (PICKS, none a number of the game): the alpha that counts as paint when two pictures are compared;
# the levels by which a pixel of two stills differs; the sheet's margin and the room round a cell
PAINT, LEVELS, M, PAD = 128, 24, 24, 28
# the least share of the lance's front, laid back, that must lie on the key's own painted front (a PICK of the script)
FIT = 0.99
stop = MAKE.stop
sha = MAKE.sha


def straight(p):
    """A premultiplied float RGBA picture as a plain RGBA one."""
    al = p[..., 3:4]
    rgb = np.where(al > 0, p[..., :3] / np.maximum(al, 1e-6) * 255, 0)
    return Image.fromarray(np.clip(np.dstack([rgb, al]), 0, 255).astype(np.uint8), 'RGBA')


def as_file(im):
    """A picture as rigdraw.py opens a key: a PNG held in memory, no file written."""
    b = io.BytesIO()
    im.save(b, 'PNG')
    b.seek(0)
    return b


def sources():
    """The pictures the recipe names, each the file of owed.json by its sha256."""
    by = SIDE['byScript']
    for word in ('knight', 'lance'):
        s = by[word]
        path = os.path.join(ROOT, s['file'] if word == 'knight' else s['cutFrom'])
        if sha(path) != s['sha256']:
            stop(f'{os.path.relpath(path, ROOT)} is not the file of owed.json (secondSide.byScript.{word})')
    return by


def lance_layer(key):
    """The lance alone on the painted key's canvas, laid back WHERE IT WAS PAINTED: along its own painted line, its grip
    point on the column of the mark of his near hand, on the row where its front lies best on the key's painted front."""
    piece, grip, long, facts = T.lance_of(key)
    k = T.LANCE['key']
    gx, gy = k['nearFist']
    phi = math.radians(facts['lineDeg'])
    c, s = math.cos(phi), math.sin(phi)
    size = (key.shape[1], key.shape[0])
    paint = key[..., 3] > PAINT
    f0, f1 = k['frontFree']

    def at(row):
        # output (X, Y) of the key's canvas -> the piece: u = grip + (X - gx) c + (Y - row) s ; v = HALF - (X - gx) s + (Y - row) c
        return T.affine(piece, size, (c, s, grip - gx * c - row * s, -s, c, T.HALF + gx * s - row * c))

    # the mark is the painter's eye on the hand, not on the shaft's middle: the row is looked for about it, as far as
    # the lance's own band is high each way, where the most of the laid front lies on the painted front
    best = max(range(gy - T.HALF, gy + T.HALF + 1), key=lambda row: int(((at(row)[:, f0:f1, 3] > PAINT) & paint[:, f0:f1]).sum()))
    laid = at(best)
    front = laid[:, f0:f1, 3] > PAINT
    on = int((front & paint[:, f0:f1]).sum())
    if on < FIT * int(front.sum()):
        stop(f'the lance laid back lies on its painted front by {on} of {int(front.sum())} px only')
    facts = dict(facts, gripOnKey=[gx, best], markOfTheNearHand=[gx, gy], frontPx=int(front.sum()), frontOnThePaintedFrontPx=on)
    return laid, {n: (float(v) if isinstance(v, (np.floating, float)) else v) for n, v in facts.items()}


def figure():
    """The first side by make.py; and on its canvas, cut by its box, the left side before the mirror, with its facts."""
    by = sources()
    state, px, first, plain, shade, more = MAKE.picture()
    stands = np.array(Image.open(os.path.join(HERE, OWED['shade']['replaces'])).convert('RGBA'))
    if not np.array_equal(stands, np.array(first)):
        stop(f"make.py does not cut {OWED['shade']['replaces']} as it stands: the left side would be laid on another canvas")
    used = [R.RIG['tail'][0], f'horse-{state}', R.RIG['mane'][0], R.RIG['capeHang'][0]]
    if used != by['mirrored']:
        stop(f"the keys the rig lays at the halt are {used}, owed.json names {by['mirrored']}")
    _, c0, horse = MAKE.lay(px)
    hy, hx = np.where(np.array(horse)[..., 3] > 0)
    # the first's box on the canvas, from make.py's own facts of it: where the horse's key lies in the picture
    x0 = int(hx.min()) - more['shade']['horseColumns'][0]
    y0 = int(hy.max()) - more['hoovesRow']
    box = (x0, y0, x0 + first.width, y0 + first.height)
    if not np.array_equal(np.array(c0.crop(box)), np.array(plain)):
        stop('the box read from make.py\'s facts does not cut the first picture')
    key = T.the_key()
    lance, lance_facts = lance_layer(key)
    knight, fist, fist_r, knight_facts = T.knight_without(key)
    _, anchor, own = R._frames['rider/knight']
    st = R.RIG['states'][state]
    seat = (st['seat'][0], st['seat'][1] - st['rise'])
    pivot = (c0.width // 2, c0.height // 2)
    c = Image.new('RGBA', c0.size, (0, 0, 0, 0))
    kept = R._frames['rider/knight']
    R._frames['rider/lance-far'] = (as_file(straight(lance)), anchor, own)
    R._frames['rider/knight'] = (as_file(straight(knight)), anchor, own)
    try:
        R.layer(c, pivot, px, 'rider/lance-far', seat, st['lean'])                    # the lance first: under every other layer
        under = np.array(c)[..., 3]
        R.rig(c, pivot, px, state, edge=False, tail_rot=R.RIG['haltTurn']['tail'], hang=True)
    finally:
        R._frames['rider/knight'] = kept
        del R._frames['rider/lance-far']
    a = np.array(c)[..., 3] > 0
    inside = np.zeros_like(a)
    inside[box[1]:box[3], box[0]:box[2]] = True
    if (a & ~inside).any():
        ys, xs = np.where(a & ~inside)
        stop(f'{int((a & ~inside).sum())} px of the left side lie outside the first\'s box (columns {xs.min() - box[0]} to {xs.max() - box[0]}, rows {ys.min() - box[1]} to {ys.max() - box[1]})')
    fig = c.crop(box)
    laid = Image.new('RGBA', fig.size, (0, 0, 0, 0))
    laid.alpha_composite(shade)
    laid.alpha_composite(fig)
    lance_facts['paintPx'] = int((under > PAINT).sum())
    # what of the lance shows: its paint where nothing of the horse, the cape or him is painted (the same rig laid without it)
    R._frames['rider/knight'] = (as_file(straight(knight)), anchor, own)
    try:
        bare = Image.new('RGBA', c0.size, (0, 0, 0, 0))
        R.rig(bare, pivot, px, state, edge=False, tail_rot=R.RIG['haltTurn']['tail'], hang=True)
    finally:
        R._frames['rider/knight'] = kept
    lance_facts['showsPx'] = int(((under > PAINT) & (np.array(bare)[..., 3] <= PAINT)).sum())
    return dict(state=state, px=px, first=first, plain=plain, shade=shade, more=more, unmirrored=laid, lance=lance_facts, knight=knight_facts, by=by)


def picture():
    f = figure()
    left = f['unmirrored'].transpose(Image.FLIP_LEFT_RIGHT)
    first, more = f['first'], f['more']
    if left.size != first.size:
        stop('the left side is not as large as the first')
    mid = left.width - more['hoovesMiddleX']
    if mid != more['hoovesMiddleX']:
        stop(f"the mirror moves the hooves' middle from column {more['hoovesMiddleX']:g} to {mid:g}")
    mirror = np.array(first.transpose(Image.FLIP_LEFT_RIGHT)).astype(int)
    mine = np.array(left).astype(int)
    differ = np.abs(mine - mirror).sum(-1) > 0
    if not differ.any():
        stop('the left side is the plain mirror of the first')
    # the hooves' rows are the first's mirror's, pixel for pixel: he stands where the first stands
    rows = slice(more['hoovesRow'] - more['hoovesRows'] + 1, left.height)
    if differ[rows].any():
        stop('the hooves\' rows of the left side are not the mirror of the first\'s')
    ys, xs = np.where(differ)
    return left, f, dict(pxThatDifferFromTheMirror=int(differ.sum()), differBox=[int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1])


def cell3(w, ims, ground):
    return [MAKE.cell(w, im, w['scale'], ground, False, PAD) for im in ims]


def proof(left, f, facts):
    words = json.load(open(os.path.join(HERE, WORDS)))
    ground = tuple(json.load(open(os.path.join(HERE, 'proof.json')))['ground'])   # the page's ground as the first's sheet measured it on the approved UI6-2
    first = f['first']
    mirror = first.transpose(Image.FLIP_LEFT_RIGHT)
    rows, rec = [], {}
    for family, w in facts['windows'].items():
        right, plain, mine = cell3(w, (first, mirror, left), ground)
        d = int((np.abs(np.asarray(plain).astype(int) - np.asarray(mine).astype(int)).sum(-1) > LEVELS).sum())
        if d == 0:
            stop(f'{family}: the left side and the plain mirror do not differ in the window')
        rec[family] = dict(pxThatDifferFromTheMirror=d, scale=w['scale'], cellPx=list(mine.size))
        rows.append([(f'{w["window"]}, {w["windowPx"][0]}x{w["windowPx"][1]}: HIS RIGHT SIDE, the picture that stands, laid at {w["scale"]:.3f} of his own size', right),
                     (f'{w["window"]}: THE PLAIN MIRROR of it, NOT BUILT (the lance in his other hand)', plain),
                     (f'{w["window"]}: HIS LEFT SIDE BY THE SCRIPT, a working picture, NOT APPROVED; {d} px differ from the mirror', mine)])
    f_t, f_b, f_s = ImageFont.truetype(MAKE.BOLD, 30), ImageFont.truetype(MAKE.FONT, 18), ImageFont.truetype(MAKE.FONT, 15)
    W = max(sum(im.width for _, im in r) + M * (len(r) + 1) for r in rows)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    ln = facts['lance']
    auto = (f"MEASURED by left.py: the picture is {left.width}x{left.height} px, as large as the first, the hooves' middle on column {facts['hoovesMiddleX']:g} and the lowest hoof on row {facts['hoovesRow']} as in the first; "
            f"{facts['pxThatDifferFromTheMirror']} px of it differ from the plain mirror of the first, none in the hooves' rows; of the lance's {ln['paintPx']} px at his own size {ln['showsPx']} show past the horse, the cape and him. "
            "Every cell is the window's own pixels at 100 percent, the kit's plinth and the picture in the boxes of the Loadout's layouts, the picture's bottom middle on its box's bottom middle. "
            "The page's ground is the colour the first's sheet measured on the approved UI6-2; nothing else of the page is drawn.")
    head = [(f_t, words['title']), (f_b, MAKE.STATUS), (f_b, words['says']), (f_s, auto), (f_b, 'WHAT A FRESH EYE WOULD FAULT (kit/FAULTS.md): ' + words['faults'])]
    lines = [(fo, l) for fo, t in head for l in MAKE.wrap(probe, t, fo, W - 2 * M)]
    hh = sum(fo.size + 7 for fo, _ in lines) + M
    H = hh + sum(max(im.height for _, im in r) + 30 + M for r in rows)
    sheet = Image.new('RGB', (W, H), (24, 24, 26))
    d = ImageDraw.Draw(sheet)
    y = M // 2
    for fo, l in lines:
        d.text((M, y), l, font=fo, fill=(236, 232, 220)); y += fo.size + 7
    y += M // 2
    for r in rows:
        x = M
        for label, im in r:
            for i, l in enumerate(MAKE.wrap(probe, label, f_s, im.width)[:2]):
                d.text((x, y + i * 18 - 12), l, font=f_s, fill=(236, 232, 220))
            sheet.paste(im, (x, y + 30)); x += im.width + M
        y += max(im.height for _, im in r) + 30 + M
    folder = os.path.join(HERE, '..', 'proof')
    name = f'Dusk Knight - {words["file"]} - {sheet.width}x{sheet.height}.jpg'
    for old in glob.glob(os.path.join(folder, f'Dusk Knight - {words["file"]} - *.jpg')):
        _removes_nothing(old)
    out = os.path.join(folder, name)
    sheet.save(out, quality=MAKE.QUALITY)
    if os.path.getsize(out) >= MAKE.MOST:
        stop(f'the sheet is {os.path.getsize(out)} B')
    return dict(file='../proof/' + name, bytes=os.path.getsize(out), sha256=sha(out), ground=list(ground), windows=rec)


def main():
    left, f, cmp = picture()
    path = os.path.join(HERE, OUT)
    left.save(path, optimize=True)
    more = f['more']
    by = f['by']
    made = {by['knight']['file']: by['knight']['sha256'], by['lance']['cutFrom']: by['lance']['sha256'], f"assets-src/rider/plinth/{OWED['shade']['replaces']}": sha(os.path.join(HERE, OWED['shade']['replaces']))}
    for name in [f'mount-destrier/{n}' for n in by['mirrored'][:3]] + [f"rider/{by['mirrored'][3]}"]:
        file = R._frames[name][0]
        made[os.path.relpath(file, ROOT)] = sha(file)
    facts = dict(file=OUT, width=left.width, height=left.height, sha256=sha(path), pxPerL=f['px'], state=f['state'], capeHangs=True, outlinePair=False,
                 looks=SIDE['looks'], approved=False, inAPack=False, take=by['take'], madeBy='left.py',
                 hoovesRow=more['hoovesRow'], hoovesRows=more['hoovesRows'], hoovesMiddleX=left.width - more['hoovesMiddleX'],
                 first=dict(file=OWED['shade']['replaces'], width=f['first'].width, height=f['first'].height, hoovesRow=more['hoovesRow'], hoovesMiddleX=more['hoovesMiddleX']),
                 **cmp, lance=f['lance'], knight=f['knight'], madeFrom=made, windows=MAKE.windows(left.size))
    if '--proof' in sys.argv:
        facts['sheet'] = proof(left, f, facts)
    else:
        old = os.path.join(HERE, FACTS)
        if os.path.exists(old):
            was = json.load(open(old))
            if 'sheet' in was:
                facts['sheet'] = was['sheet']
    with open(os.path.join(HERE, FACTS), 'w') as fh:
        json.dump(facts, fh, indent=1); fh.write('\n')
    print(f"{OUT}: {left.width}x{left.height} px, {os.path.getsize(path)} B; {cmp['pxThatDifferFromTheMirror']} px differ from the plain mirror of the first, box {cmp['differBox']}; "
          f"the lance: {f['lance']['paintPx']} px, {f['lance']['showsPx']} show; laid back, {f['lance']['frontOnThePaintedFrontPx']} of {f['lance']['frontPx']} px of its front lie on the key's painted front")
    if 'sheet' in facts and '--proof' in sys.argv:
        print(facts['sheet']['file'], facts['sheet']['bytes'], 'B')


if __name__ == '__main__':
    main()
