#!/usr/bin/env python3
"""THE WHITE OF THE HIT THAT FELLS THE KNIGHT AND THE FIRST PICTURES OF THE DEATH MOMENT, UNDER THE THREE WORDS OF
FLASHING, ON THE PALEST AND THE DARKEST FLOOR OF LAND 1 (the lead's row O1801 of Dec 6, 2026, 5:56 PM MT: "ONE
sheet of the first eight pictures of the death moment under Flashing on, reduced and off, on the palest and the
darkest floor of land 1, computer at true size. If the white does not follow the Flashing setting, that is a
fault"; his word of 6:08 PM MT: "add to it one still under Defeat with Flashing on, so that we see whether the
white of the enemies lasts there").

  python3 -B assets-src/rider/death-white-sheet.py pick
        The palest and the darkest piece of the floor of the game's own picture of the ride's FLOOR_STEP
        (death-white.mjs floor), printed as --place for death-white.mjs ride.
  python3 -B assets-src/rider/death-white-sheet.py sheet
        The sheet and proof/death-white-sheet.json, from the pictures of death-white.mjs (pictures, defeat,
        floor) of the two rides `palest` and `darkest` in out/work/rider/death-white/. The words that are not
        measured stand in death-white-sheet.json.

WHAT IT MEASURES ON THE PICTURES BEFORE IT WRITES (and STOPS where a line says so):
  - THE FLOOR: the mean lightness (Rec. 709 luma of the picture's own 0 to 255) of every piece PIECE_L square of
    the floor's picture, EDGE_L clear of the window's edges and of the knight; of the piece he was felled on (the
    ride's own `stood`, laid from his place at the start), its lightness and where it stands among them all.
  - WHERE HE IS: the white shape of picture 1 under on that is not white under off (the largest piece of it); the
    cell is laid about it, the same cell for every picture of a ride. STOPS if anything that moves in the eight
    pictures under off lies outside the cell (the world stands; what moves is horse and knight).
  - THE SETTING IS FOLLOWED: a picture is one of THE WHITE'S when, under on, the shape of picture 1 is white.
    STOPS unless the white's pictures are the first ones and no later one; unless on each of them on differs
    from off, reduced from off and on from reduced; unless under off no white lies in the shape; unless under
    reduced less white lies in it than under on.
  - WHAT DIFFERS AFTER THE WHITE, AND UNDER DEFEAT: counted and written, with the box of it; nothing stops there.
  - NEIGHBOURS: for each row the pixels that differ between a picture and the next.
No number of the game is typed: the sizes below are this sheet's own, in pixels of a picture, bytes of a colour
and L of the floor's pick.
"""
import bisect, hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(os.path.dirname(HERE))
WORK = os.path.join(ROOT, 'out', 'work', 'rider', 'death-white')
PICS = os.path.join(WORK, 'pictures')
FONT = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'
BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
MOST = 3_000_000            # no proof over 3,000,000 B a file
QUALITY = 92                # the JPEG's quality
STATUS = ('Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.')
RIDES = ['palest', 'darkest']
WORDS = ['on', 'reduced', 'off']
PIECE_L, EDGE_L = 1.25, 2.5  # PICK: the floor's piece and its clear way, as moment-proof.py floor-pick has them
RIDER_AT = (0.5, 0.54)       # PICK: his place on the floor's picture, as shares of the window (looked at: his feet); the pick clears EDGE_L about it
HIDE = (150, 190)            # PICK: half the box about his place that is greyed before the two floor pictures are held together, px
SAME = 24                    # PICK: a pixel of the cell is the floor's own where no byte of it is further than this from the floor's picture
SHIFT_OFF = 3                # PICK: the floor's way may be this many px off his way on an axis, no more
WHITE = 250                  # PICK: a byte of a colour from which a pixel counts as white
WHITE_SHARE = 0.9            # PICK: the share of picture 1's shape that is white on one of the white's pictures
CELL_W, CELL_H, UNDER = 288, 288, 56   # PICK: the cell about the white shape, and how far it reaches under the shape's foot
DEFEAT_SCALE = 0.4           # PICK: the whole window under Defeat, at this share of its size
PAD, LABEL_W, CAP = 14, 150, 20


def stop(why):
    print('death-white-sheet: STOPPED: ' + why)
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


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB')).astype(np.int16)


def differ(a, b):
    return np.abs(a - b).max(axis=2) > 0


def box_of(mask):
    ys, xs = np.nonzero(mask)
    return None if len(xs) == 0 else [int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1]


def white(a):
    return (a >= WHITE).all(axis=2)


def luma_of(px):
    return 0.2126 * px[..., 0] + 0.7152 * px[..., 1] + 0.0722 * px[..., 2]


def floor():
    fact = json.load(open(os.path.join(PICS, 'palest.floor.json')))['floor']
    px = rgb(os.path.join(ROOT, fact['file'])).astype(float)
    luma = luma_of(px)
    h, w = luma.shape
    rx, ry = w * RIDER_AT[0], h * RIDER_AT[1]
    # THE PIXELS OF AN L, MEASURED: how far the floor has gone between the picture of FLOOR_STEP and the picture
    # of the step at which the ride `palest` let the stick go (he stands from there: the ride's own `stood`),
    # by the peak of the two pictures' phase correlation, the knight's own box greyed in both.
    went = json.load(open(os.path.join(WORK, 'palest.ride.json')))
    later = luma_of(rgb(os.path.join(PICS, f"palest.floor-{went['letGoStep']}.png")).astype(float))
    first = luma.copy()
    for m in (first, later): m[round(ry - HIDE[1]):round(ry + HIDE[1]), round(rx - HIDE[0]):round(rx + HIDE[0])] = m.mean()
    A, B = np.fft.fft2(first - first.mean()), np.fft.fft2(later - later.mean())
    r = np.fft.ifft2(A * np.conj(B) / (np.abs(A * np.conj(B)) + 1e-9)).real
    sy, sx = np.unravel_index(np.argmax(r), r.shape)
    sy, sx = (sy - h if sy > h // 2 else sy), (sx - w if sx > w // 2 else sx)
    p = float(np.hypot(sx, sy) / np.hypot(went['stood']['dx'], went['stood']['dy']))
    if abs(sx - went['stood']['dx'] * p) > SHIFT_OFF or abs(sy - went['stood']['dy'] * p) > SHIFT_OFF:
        stop(f"the floor went {sx}, {sy} px while he went {went['stood']}: not one size of an L on both axes")
    S, E = int(PIECE_L * p), int(EDGE_L * p)
    def light(cx, cy): return float(luma[round(cy - S / 2):round(cy + S / 2), round(cx - S / 2):round(cx + S / 2)].mean())
    pieces = sorted((light(cx, cy), cx, cy) for cy in range(E, h - E, 8) for cx in range(E, w - E, 8) if not (abs(cx - rx) < E and abs(cy - ry) < E))
    return dict(fact=fact, px=px, p=p, rx=rx, ry=ry, light=light, pieces=pieces, went=[int(sx), int(sy)])


def pick():
    f = floor()
    dark, pale = f['pieces'][0], f['pieces'][-1]
    print(f"an L is {f['p']:.2f} px (the floor went {f['went'][0]}, {f['went'][1]} px)")
    print(f"darkest {dark[0]:.1f}, palest {pale[0]:.1f} of 255, over {len(f['pieces'])} pieces of the game's own picture of step {f['fact']['step']}")
    for name, c in (('palest', pale), ('darkest', dark)):
        print(f"{name}: --place \"{(c[1] - f['rx']) / f['p']:.2f},{(c[2] - f['ry']) / f['p']:.2f}\"")


def ride(name, f):
    fact = json.load(open(os.path.join(WORK, f'{name}.ride.json')))
    rec = json.load(open(os.path.join(PICS, f'{name}.pictures.json')))
    if rec['replaySha256'] != fact['replaySha256']: stop(f'{name}: the pictures are of another ride than {name}.ride.json')
    if rec.get('faults'): stop(f"{name}: the page said faults: {rec['faults']}")
    pic = {w: [rgb(os.path.join(ROOT, q['file'])) for q in rec['pictures'][w]] for w in WORDS}
    n = len(pic['on'])
    # the floor he was felled on
    lights = [q[0] for q in f['pieces']]
    cx, cy = f['rx'] + fact['stood']['dx'] * f['p'], f['ry'] + fact['stood']['dy'] * f['p']
    l = f['light'](cx, cy)
    out = dict(name=name, replaySha256=fact['replaySha256'], endStep=fact['steps'], stoodL=fact['stood'], offPlaceL=round(fact['offPlaceL'], 3),
               floor=dict(piece=round(l, 1), below=bisect.bisect_left(lights, l), pieces=len(lights), darkest=round(lights[0], 1), palest=round(lights[-1], 1)))
    # where he is: the white shape of picture 1
    shape = white(pic['on'][0]) & ~white(pic['off'][0])
    lab, count = ndimage.label(shape)
    if count == 0: stop(f'{name}: picture 1 under on holds no white that off does not')
    sizes = ndimage.sum(shape, lab, range(1, count + 1))
    shape = lab == (int(np.argmax(sizes)) + 1)
    sb = box_of(shape)
    mid = (sb[0] + sb[2]) // 2
    cell = [mid - CELL_W // 2, sb[3] + UNDER - CELL_H, mid + CELL_W // 2, sb[3] + UNDER]
    cut = lambda a: a[cell[1]:cell[3], cell[0]:cell[2]]
    moved = np.zeros(shape.shape, bool)
    for k in range(1, n): moved |= differ(pic['off'][0], pic['off'][k])
    mb = box_of(moved)
    if mb is not None and not (mb[0] >= cell[0] and mb[1] >= cell[1] and mb[2] <= cell[2] and mb[3] <= cell[3]):
        stop(f'{name}: what moves under off lies in {mb}, not inside the cell {cell}')
    out.update(shapePx=int(shape.sum()), shapeBox=sb, cell=cell, movedBox=mb)
    # the floor of the cell is the floor of the piece: the floor's picture shifted by the ride's own way
    sx, sy = round(fact['stood']['dx'] * f['p']), round(fact['stood']['dy'] * f['p'])
    same = []
    for oy in range(-SHIFT_OFF, SHIFT_OFF + 1):
        for ox in range(-SHIFT_OFF, SHIFT_OFF + 1):
            if cell[1] + sy + oy < 0 or cell[0] + sx + ox < 0: continue
            fl = f['px'][cell[1] + sy + oy:cell[3] + sy + oy, cell[0] + sx + ox:cell[2] + sx + ox]
            if fl.shape[:2] == (CELL_H, CELL_W): same.append(float((np.abs(fl - cut(pic['off'][0])).max(axis=2) <= SAME).mean()))
    if same: out['floorSame'] = round(max(same), 3)
    # the setting, picture by picture
    rows, whites = [], []
    for k in range(n):
        on, red, off = (cut(pic[w][k]) for w in WORDS)
        m = cut(shape)
        w_on, w_red, w_off = (int((white(a) & m).sum()) for a in (on, red, off))
        is_white = w_on >= WHITE_SHARE * out['shapePx']
        if is_white: whites.append(k + 1)
        rows.append(dict(picture=k + 1, white=is_white, onOff=int(differ(on, off).sum()), reducedOff=int(differ(red, off).sum()), onReduced=int(differ(on, red).sum()),
                         whiteInShape=dict(on=w_on, reduced=w_red, off=w_off), onOffBox=box_of(differ(pic['on'][k], pic['off'][k]))))
    if not whites or whites != list(range(1, len(whites) + 1)): stop(f'{name}: the white stands on pictures {whites}, not on the first ones alone')
    for r in rows:
        if r['white']:
            if not (r['onOff'] > 0 and r['reducedOff'] > 0 and r['onReduced'] > 0): stop(f"{name}, picture {r['picture']}: the three words do not differ ({r})")
            if r['whiteInShape']['off'] > 0: stop(f"{name}, picture {r['picture']}: under off white lies in the shape ({r['whiteInShape']})")
            if not r['whiteInShape']['reduced'] < r['whiteInShape']['on']: stop(f"{name}, picture {r['picture']}: under reduced as much white as under on")
    out.update(whites=whites, rows=rows)
    out['next'] = {w: [int(differ(cut(pic[w][k]), cut(pic[w][k + 1])).sum()) for k in range(n - 1)] for w in WORDS}
    # under Defeat
    d = json.load(open(os.path.join(PICS, f'{name}.defeat.json')))
    if d['replaySha256'] != fact['replaySha256']: stop(f'{name}: the Defeat stills are of another ride')
    df = {w: {k: rgb(os.path.join(ROOT, d['defeat'][w][k]['file'])) for k in ('first', 'field', 'rest')} for w in ('on', 'off')}
    out['defeat'] = dict(calls=d['defeat']['on']['callsToDefeat'], restCalls=d['defeat']['on']['restCalls'], screen=d['defeat']['on']['first']['screen'],
                         firstOnOff=int(differ(df['on']['first'], df['off']['first']).sum()), restOnOff=int(differ(df['on']['rest'], df['off']['rest']).sum()),
                         firstRest=int(differ(df['on']['first'], df['on']['rest']).sum()),
                         fieldOnOff=int(differ(df['on']['field'], df['off']['field']).sum()), fieldOnOffBox=box_of(differ(df['on']['field'], df['off']['field'])),
                         fieldWhiteInCell=dict(on=int(white(cut(df['on']['field'])).sum()), off=int(white(cut(df['off']['field'])).sum())),
                         lastOfMomentWhiteInCell=dict(on=int(white(cut(pic['on'][n - 1])).sum()), off=int(white(cut(pic['off'][n - 1])).sum())))
    cells = {w: [Image.fromarray(cut(pic[w][k]).astype(np.uint8)) for k in range(n)] for w in WORDS}
    whole = Image.fromarray(df['on']['first'].astype(np.uint8))
    whole = whole.resize((round(whole.width * DEFEAT_SCALE), round(whole.height * DEFEAT_SCALE)), Image.LANCZOS)
    under = [Image.fromarray(cut(df[w]['field']).astype(np.uint8)) for w in ('on', 'off')]
    return out, cells, whole, under


def sheet():
    words = json.load(open(os.path.join(HERE, 'death-white-sheet.json')))
    f = floor()
    got = [ride(name, f) for name in RIDES]
    n = len(got[0][1]['on'])
    f_title, f_head, f_text, f_cap = ImageFont.truetype(BOLD, 24), ImageFont.truetype(BOLD, 16), ImageFont.truetype(FONT, 15), ImageFont.truetype(FONT, 13)
    whole_w = got[0][2].width
    width = PAD + LABEL_W + max(n * CELL_W, 0) + PAD
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    tw = width - 2 * PAD
    measured = []
    for g, _, _, _ in got:
        fl, d = g['floor'], g['defeat']
        w = g['whites']
        after = [r for r in g['rows'] if not r['white']]
        measured.append(
            f"{g['name'].upper()} FLOOR, MEASURED: he was felled on step {g['endStep']} of the ride, {g['offPlaceL']} L off the place asked; the piece of floor under him {fl['piece']} of 255 "
            f"({fl['below']} of the window's {fl['pieces']} pieces are darker; the darkest {fl['darkest']}, the palest {fl['palest']})"
            + (f"; {round(g['floorSame'] * 100)} percent of the cell's pixels under off are the floor's own picture laid at his way from the start" if 'floorSame' in g else '') + '. '
            f"THE WHITE stands on pictures {w[0]} to {w[-1]} and on no later one: there, in the cell, on differs from off in {g['rows'][0]['onOff']} px, reduced from off in {g['rows'][0]['reducedOff']} px, on from reduced in {g['rows'][0]['onReduced']} px; "
            f"of the shape's {g['shapePx']} px, white under on {g['rows'][0]['whiteInShape']['on']}, under reduced {g['rows'][0]['whiteInShape']['reduced']}, under off {g['rows'][0]['whiteInShape']['off']}. "
            f"Pixels that differ from a picture to the next, on: {', '.join(map(str, g['next']['on']))}; off: {', '.join(map(str, g['next']['off']))}. "
            f"AFTER THE WHITE on still differs from off in {', '.join(str(r['onOff']) for r in after)} px of the cell (pictures {after[0]['picture']} to {after[-1]['picture']}). "
            f"UNDER DEFEAT ({d['screen']}, first standing {d['calls']} calls after the ending step): the whole window under on differs from off in {d['firstOnOff']} px, and {d['restCalls']} calls later in {d['restOnOff']} px; "
            f"the same picture with the interface not drawn differs in {d['fieldOnOff']} px" + (f" (box {d['fieldOnOffBox']})" if d['fieldOnOffBox'] else '') + '.')
    intro = [l for t in words['intro'] for l in wrap(probe, t, f_text, tw)]
    meas = [wrap(probe, t, f_text, tw) for t in measured]
    foot = [l for t in words['faults'] + [STATUS] for l in wrap(probe, t, f_text, tw)]
    row_h = CELL_H + CAP
    def_h = max(got[0][2].height, CELL_H) + CAP
    title = wrap(probe, words['title'], f_title, tw)
    height = PAD + len(title) * 30 + 4 + len(intro) * 19 + PAD
    tops = []
    for (g, cells, whole, under), ml in zip(got, meas):
        tops.append(height)
        height += 24 + len(ml) * 19 + 6 + len(WORDS) * row_h + def_h + PAD
    height += len(foot) * 19 + PAD
    sh = Image.new('RGB', (width, height), (18, 18, 20))
    dr = ImageDraw.Draw(sh)
    y = PAD
    for l in title:
        dr.text((PAD, y), l, fill=(240, 240, 240), font=f_title); y += 30
    y += 4
    for l in intro:
        dr.text((PAD, y), l, fill=(215, 215, 215), font=f_text); y += 19
    for (g, cells, whole, under), ml, top in zip(got, meas, tops):
        y = top
        dr.text((PAD, y), words['rides'][g['name']], fill=(240, 205, 120), font=f_head); y += 24
        for l in ml:
            dr.text((PAD, y), l, fill=(215, 215, 215), font=f_text); y += 19
        y += 6
        for w in WORDS:
            dr.text((PAD, y + CAP + 4), 'Flashing', fill=(235, 235, 235), font=f_head)
            dr.text((PAD, y + CAP + 24), w, fill=(240, 205, 120), font=f_title)
            for k, im in enumerate(cells[w]):
                x = PAD + LABEL_W + k * CELL_W
                sh.paste(im, (x, y + CAP))
                cap = f'picture {k + 1}: ' + ('the ending step' if k == 0 else f'{k} call{"s" if k > 1 else ""} after')
                dr.text((x + 3, y + 3), cap, fill=(235, 235, 235), font=f_cap)
            y += row_h
        dr.text((PAD, y + CAP + 4), 'Under', fill=(235, 235, 235), font=f_head)
        dr.text((PAD, y + CAP + 24), 'Defeat', fill=(240, 205, 120), font=f_title)
        x = PAD + LABEL_W
        sh.paste(whole, (x, y + CAP))
        dr.text((x + 3, y + 3), f"Flashing on: Defeat's first picture, the whole window at {round(DEFEAT_SCALE * 100)} percent", fill=(235, 235, 235), font=f_cap)
        x += whole.width + PAD
        for im, cap in zip(under, ('the same picture, the interface not drawn, the cell at true size: Flashing on', 'and Flashing off')):
            sh.paste(im, (x, y + CAP))
            dr.text((x + 3, y + 3), cap if dr.textlength(cap, font=f_cap) < CELL_W + PAD else cap, fill=(235, 235, 235), font=f_cap)
            x += max(CELL_W, int(dr.textlength(cap, font=f_cap)) + 6) + PAD
    y = height - PAD - len(foot) * 19
    for l in foot:
        dr.text((PAD, y), l, fill=(200, 200, 200), font=f_text); y += 19
    out = os.path.join(HERE, 'proof', f"Dusk Knight - {words['what']} - {sh.width}x{sh.height}.jpg")
    sh.save(out, quality=QUALITY, optimize=True, progressive=True)
    size = os.path.getsize(out)
    if size > MOST:
        _removes_nothing(out)
        stop(f'the sheet is {size} B, over {MOST}')
    record = dict(sheet=os.path.relpath(out, ROOT), bytes=size, sha256=hashlib.sha256(open(out, 'rb').read()).hexdigest(), share=json.load(open(os.path.join(PICS, 'palest.pictures.json')))['share'],
                  floorPicture=dict(step=f['fact']['step'], sha256=f['fact']['sha256'], pxPerL=f['p']), rides=[g for g, _, _, _ in got])
    json.dump(record, open(os.path.join(HERE, 'proof', 'death-white-sheet.json'), 'w'), indent=1)
    for t in measured: print('MEASURED', t)
    print('SHEET', os.path.relpath(out, ROOT), size, 'B', record['sha256'])


if len(sys.argv) > 1 and sys.argv[1] == 'pick': pick()
elif len(sys.argv) > 1 and sys.argv[1] == 'sheet': sheet()
else: stop('pick | sheet')
