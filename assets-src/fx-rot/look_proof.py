#!/usr/bin/env python3
"""THREE LOOKS, ONE TAKE EACH, ON THE BUILT GAME'S FLOOR AT THE GAME'S SIZE, BEFORE ANYTHING IS CUT (the lead's mails
of Dec 4, 2026, 7:23, 7:51 and 8:21 AM MT: "The look first, one take, and to me before any sheet of keys"; "the sheet
to me on the painted floor at the game's size before anything is cut"):
  rot    the blight death's own burst, splash and stain, to the approved FX5-6   (assets-src/fx-rot/original/t1_rot.png)
  frost  the frost line's breath, to the approved FX4-6                          (assets-src/fx-frost/original/t1_frost.png)
  pulse  the steel line's pulse, to the approved FX4-1                           (assets-src/fx-pulse/original/t1_pulse.png)

NOTHING IS CUT AND NOTHING IS BUILT: this script reads the tool's untouched files, lays them in memory over stills of
the built game (the dev page on the real rules, each ride as recorded) and writes sheets. No piece is kept, no pack
is touched, no painter reads these pictures. The game's sizes are read by name: the body's box and the pixels a L
from the stills' own facts, the lengths, angles and radii from src/data/settings.json, the shares of the built burst
from src/world/effects/mutations.ts.

WHAT IT PROVES ON THE STILLS BEFORE A SHEET IS WRITTEN (the lead's rule of Dec 3, 11:33 PM MT); a check that fails
stops it and no sheet is written:
  every still with the take laid differs from the still it was laid on; and each size or place the sheet claims is
  measured on the laid still itself (the pixels in which it differs from its base):
  rot    the burst and the splash change 0 pixels outside the dying body's box (widened by EDGE);
  frost  the breath's length from the knight's place, against the cone's length of the data;
  pulse  the radius of the ring's brightest round, against the radius of the data; and how far the sparks pass it.

Run: python3 assets-src/fx-rot/look_proof.py <the rot's stills, out/work/rot> <a calm wide still's folder> <a calm
upright still's folder> <tick of the calm still> "<the tree, in words>" [the references' folder] [the sheets asked]

THE SHEETS ASKED (a list with commas; default rot,frost,pulse, the three of 8:30 AM MT), and the two that followed the
lead's word of Dec 4, 2026, 8:31 AM MT ("one more take of burst and splash as ONE bold piece, the stain kept, within
the dying body's box"; "make the two mends by script and show them on a sheet beside take 1 (the sparks beyond the
round left out; the ring broken into turning crescents so that it is never a closed loop); no new take, nothing cut"):
  rot2    take 2 of the rot (assets-src/fx-rot/original/t2_rot.png), burst and splash as one piece, beside take 1
          and what is built; the stain is take 1's. Proved as rot is: 0 pixels changed outside the body's box at +1;
  pulse2  take 1 of the pulse MENDED IN MEMORY by this script (no new take; nothing cut or kept), beside take 1 as it
          is. Proved on the laid stills: the mended still differs from the base and from take 1's; it changes 0
          pixels farther from the knight's place than the front's radius widened by the soft edge (FEATHER) and SMEAR px;
          round the ring there are as many empty wedges (not one pixel changed in them, from half to one and a half
          of the front's radius) as crescents, each at least MIN_GAP degrees wide: no closed loop; and from one
          moment to the next the wedges stand at another angle (the crescents turn).
"""
import json, math, os, re, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rings'))
import redraw_proof as R  # noqa: E402
from redraw_proof import about, big, row, font  # noqa: E402
from sheet_file import write_sheet  # noqa: E402

ROT, CALM_W, CALM_U, CALM_TICK, TREE = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), os.path.abspath(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
REF = sys.argv[6] if len(sys.argv) > 6 else '/tmp/ref'
ASKED = sys.argv[7].split(',') if len(sys.argv) > 7 else ['rot', 'frost', 'pulse']
EDGE = 1
LEGEND = 30
SETTINGS = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
MUT = open(os.path.join(ROOT, 'src', 'world', 'effects', 'mutations.ts')).read()
# the deaths of the sheet of the burst as built (assets-src/fx-curse/rot_burst_proof.py, CASES)
CASES = (
    ('wide-pale', 'WIDE 1920x1080, THE PALEST FLOOR', 'wide', 17394),
    ('wide-dark', 'WIDE 1920x1080, THE DARKEST FLOOR', 'wide', 20780),
    ('up-pale', 'UPRIGHT PHONE 1179x2556, THE PALEST FLOOR', 'phoneUpright', 9795),
    ('up-dark', 'UPRIGHT PHONE 1179x2556, THE DARKEST FLOOR', 'phoneUpright', 14370),
)
# PICKS OF THIS SHEET ALONE (shares of an opacity, of a width; none is a number of the game, none is built)
STAIN_WIDE = 1.6     # the stain is this many widths of the body's box
HALF = 0.5           # the burst thinning, and the stain coming, at the middle moment
FRONT = 0.6          # the pulse's front on its way: this share of the radius
# PICKS OF THE MENDED PULSE'S SHEET ALONE (shares of the take's own ring and angles; none is a number of the game)
CRESCENTS = 4        # the ring is broken into this many crescents
GAP = 0.3            # of each crescent's part of the round, this share is left empty
TURN = 90.0          # the crescents turn this many degrees, clockwise on the screen, while the front runs from 0 to 1
FEATHER = 0.03       # the paint is whole to the brightest round and gone this share of the radius beyond it
BAND = 0.24          # a crescent at its middle is this share of the radius thick, inward of the brightest round (the take's own band)
SOFT = 0.04          # the crescent's inner edge fades over this share of the radius
SMEAR = 3            # pixels: the scaling's own spread at an edge (Lanczos, three pixels of the laid size)
MIN_GAP = 15         # degrees: an empty wedge narrower than this is not counted as a gap
MOMENTS = (0.3, 0.6, 1)   # the front's shares of the radius shown


def setting(name):
    return SETTINGS[name]['value']


def share(block, name):
    """A share by its name out of a block of picks in mutations.ts."""
    b = MUT[MUT.index(block):]
    return float(re.search(r'\b' + name + r':\s*([0-9.]+)', b).group(1))


def change(a, b):
    return np.abs(np.asarray(a.convert('RGB')).astype(int) - np.asarray(b.convert('RGB')).astype(int))


def cell(im, text, k=1):
    pic = big(im, k) if k > 1 else im
    out = Image.new('RGB', (pic.width, pic.height + LEGEND), (16, 16, 20))
    ImageDraw.Draw(out).text((6, 4), text, fill=(255, 255, 255), font=font(19))
    out.paste(pic, (0, LEGEND))
    return out


def fit(im, w):
    return im.resize((w, round(w * im.height / im.width)), Image.LANCZOS)


def by_light(im):
    """A picture painted on black as paint with its own alpha: the alpha is the brightest channel (the floor of 6
    cleared), the colour divided by it (as assets-src/fx-steel/cut.py has it)."""
    a = np.asarray(im.convert('RGB')).astype(float)
    al = a.max(axis=2)
    al[al <= 6] = 0
    rgb = np.where(al[..., None] > 0, np.minimum(255, a * 255 / np.maximum(al[..., None], 1)), 0)
    return Image.fromarray(np.dstack([rgb, al]).astype(np.uint8), 'RGBA')


def lay(base, piece, x0, y0, w, h, alpha=1.0):
    """The piece, scaled to w x h, laid over a copy of the still with its left top at (x0, y0), rounded to a pixel."""
    w, h = max(1, round(w)), max(1, round(h))
    p = piece.resize((w, h), Image.LANCZOS)
    if alpha < 1:
        p.putalpha(p.split()[3].point(lambda v: round(v * alpha)))
    out = base.convert('RGBA')
    over = Image.new('RGBA', out.size, (0, 0, 0, 0))
    over.paste(p, (round(x0), round(y0)))
    out.alpha_composite(over)
    return out.convert('RGB')


def facts_of(folder):
    return json.load(open(os.path.join(folder, [n for n in sorted(os.listdir(folder)) if n.startswith('FACTS')][0])))


def still(folder, tick, window):
    f = facts_of(folder)
    assert f['rideAs'][window].startswith('as recorded'), f['rideAs']
    s = [s for s in f['stills'] if s['tick'] == tick and s.get('mode') == 'painted' and s.get('window') == window][-1]
    return s, Image.open(os.path.join(folder, os.path.basename(s['file']))).convert('RGB'), f


def words(look):
    p = os.path.join(HERE, 'look_words.json')
    return json.load(open(p)).get(look) if os.path.exists(p) else None


def finish(rows, folder, stem):
    sheet = Image.new('RGB', (R.W, sum(r.height for r in rows) + R.PAD), R.BG)
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    for n in write_sheet(sheet, folder, stem):
        print(n, os.path.getsize(os.path.join(folder, n)))


def on_grey(im, w):
    """A picture with a clear ground shown on a mid grey, so that its dark and its bright both read."""
    g = Image.new('RGBA', im.size, (96, 96, 100, 255))
    g.alpha_composite(im)
    return fit(g.convert('RGB'), w)


# ---------------------------------------------------------------------------------------------------------- the rot
def rot_pieces(take):
    """The three pieces of the take, left to right, each cropped to what is painted: parted at the two widest runs
    of columns in which nothing is painted."""
    a = np.asarray(take.split()[3])
    cols = (a > 8).any(axis=0)
    xs = np.nonzero(cols)[0]
    runs, start = [], None
    for x in range(xs.min(), xs.max() + 1):
        if not cols[x] and start is None:
            start = x
        if cols[x] and start is not None:
            runs.append((x - start, start, x))
            start = None
    runs = sorted(sorted(runs, reverse=True)[:2], key=lambda r: r[1])
    assert len(runs) == 2, 'the take does not part into three pieces'
    cuts = [xs.min(), runs[0][1], runs[0][2], runs[1][1], runs[1][2], xs.max() + 1]
    out = []
    for i in range(3):
        sub = a[:, cuts[2 * i]:cuts[2 * i + 1]] > 8
        ys = np.nonzero(sub.any(axis=1))[0]
        out.append(take.crop((int(cuts[2 * i]), int(ys.min()), int(cuts[2 * i + 1]), int(ys.max()) + 1)))
    return out


def whole_piece(take):
    """A take of one piece, cropped to what is painted."""
    a = np.asarray(take.split()[3]) > 8
    ys, xs = np.nonzero(a)
    return take.crop((int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1))


def rot_laid(key, window, death, m, burst, splash, stain, flat, stain_flat, cap, what='the burst and the splash change'):
    """The still `m` ticks after the death with the take laid on it by this script; what was measured on it."""
    s_off, base, _ = still(os.path.join(ROT, f'{key}-off'), death + m, window)
    s_g, _, _ = still(os.path.join(ROT, f'{key}-ground'), death + m, window)
    assert s_off['bodies'] == s_g['bodies'], (key, m)
    k0 = [k for k in s_g['rot']['deaths'] if k['tick'] == death][0]
    x0, y0, x1, y1 = k0['box']
    bw, bh = x1 - x0, y1 - y0
    mid = (x0 + x1) / 2
    out = base
    if m > 1:
        sw = bw * STAIN_WIDE
        sh = sw * stain.height / stain.width * stain_flat
        out = lay(out, stain, mid - sw / 2, y1 - sh / 2, sw, sh, cap * (HALF if m == 8 else 1))
    if m < 15:
        if splash is not None:
            ph = bw * splash.height / splash.width * flat
            out = lay(out, splash, x0, y1 - ph, bw, ph)
        f = min(bw / burst.width, bh / burst.height)
        out = lay(out, burst, mid - burst.width * f / 2, y1 - burst.height * f, burst.width * f, burst.height * f, 1 if m == 1 else HALF)
    d = change(out, base)
    n = int((d.sum(axis=2) > 0).sum())
    assert n > 0, (key, m, 'the still with the take laid equals the still it was laid on')
    ys, xs = np.nonzero(d.sum(axis=2) > 0)
    got = (int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1))
    if m == 1:
        inside = np.zeros(d.shape[:2], bool)
        inside[max(0, int(np.floor(y0)) - EDGE):int(np.ceil(y1)) + EDGE + 1, max(0, int(np.floor(x0)) - EDGE):int(np.ceil(x1)) + EDGE + 1] = True
        outside = int(((d.sum(axis=2) > 0) & ~inside).sum())
        assert outside == 0, (key, 'the take leaves the body\'s box', outside)
        said = f'+1: {what} {n} px, {got[0]}x{got[1]} px, outside the body\'s box {outside} px (0 wanted)'
    else:
        said = f'+{m}: {n} px changed, {got[0]}x{got[1]} px, by at most {int(d.max())} of 255 steps'
    return out, base, k0, (bw, bh), (round(mid), round((y0 + y1) / 2)), said


def rot(take_no=1):
    take1 = Image.open(os.path.join(HERE, 'original', 't1_rot.png'))
    assert take1.mode == 'RGBA' and take1.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
    burst1, splash1, stain = rot_pieces(take1)
    flat, stain_flat, cap = share('export const ROT_BURST', 'splashFlat'), share('const PUFF', 'stainFlat'), SETTINGS['weapon_ground_alpha_max']['value']
    refs = [Image.open(os.path.join(REF, f'FX5-6_m{i}.png')).convert('RGB') for i in (1, 2, 3)]
    if take_no == 1:
        take, burst, splash = take1, burst1, splash1
        rows = [row('DUSK KNIGHT: A LOOK, ONE TAKE, NOTHING CUT: THE BLIGHT DEATH\'S OWN BURST, SPLASH AND STAIN, TO THE APPROVED FX5-6, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE.', size=40),
                row(f'THE TAKE: assets-src/fx-rot/original/t1_rot.png, {take.width}x{take.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX5-6 moments 1 to 3, FX5-5 and FX7-1. A WORKING PICTURE: Brandon has not seen it. '
                    f'THE TREE of the stills: {TREE}. THE STILLS: the same deaths as on the sheet of the burst as built, the ride as it is (no rot), 1, 8 and 15 ticks after the death. LAID BY THIS SCRIPT IN MEMORY OVER THE STILL, nothing cut or kept: '
                    f'at +1 the burst (left piece) the largest that fits THE DYING BODY\'S BOX with its foot on the box\'s (the ruling: within the body\'s own picture) and under it the splash (middle piece) as wide as the box, flat ({flat} of its height, the built burst\'s own share); '
                    f'at +8 the burst at {HALF} of itself, the splash, and the stain (right piece) coming; at +15 the stain alone, {STAIN_WIDE} boxes wide, flat ({stain_flat}), at the plan\'s most for a ground effect (weapon_ground_alpha_max, {cap}). '
                    f'The shares of the middle moment and the stain\'s width are picks of this sheet. THE STAIN IS LAID OVER THE BODIES HERE; in the game it lies under them, in the capped ground layer.', size=24),
                row('THE TAKE WHOLE (on a mid grey: its ground is clear), and the measure of the look: the approved FX5-6, moments 1, 2 and 3 (references/approved/, kit/06-ASSETS.md l.130 to l.132). None at the game\'s size.',
                    [cell(on_grey(take, 1010), 'THE TAKE, whole: burst, splash, stain'), *[cell(fit(r, 430), f'FX5-6 moment {i + 1} of 3 (approved)') for i, r in enumerate(refs)]], gap=16, size=24)]
    else:
        take = Image.open(os.path.join(HERE, 'original', 't2_rot.png'))
        assert take.mode == 'RGBA' and take.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
        burst, splash = whole_piece(take), None
        rows = [row('DUSK KNIGHT: A LOOK, TAKE 2, NOTHING CUT: THE BLIGHT DEATH\'S BURST AND SPLASH AS ONE BOLD PIECE, TO THE APPROVED FX5-6, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE, BESIDE TAKE 1 AND WHAT IS BUILT.', size=40),
                row(f'THE TAKE: assets-src/fx-rot/original/t2_rot.png, {take.width}x{take.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX5-6 moments 1 to 3, FX5-5 and FX7-1. A WORKING PICTURE: Brandon has not seen it. '
                    f'THE TREE of the stills: {TREE}. THE STILLS: the same deaths as on take 1\'s sheet, the ride as it is (no rot), 1, 8 and 15 ticks after the death. LAID BY THIS SCRIPT IN MEMORY OVER THE STILL, nothing cut or kept: '
                    f'at +1 the one piece ({burst.width}x{burst.height} as painted), unstretched, the largest that fits THE DYING BODY\'S BOX with its foot on the box\'s (the ruling: within the body\'s own picture); '
                    f'at +8 the piece at {HALF} of itself and the stain coming; at +15 the stain alone. THE STAIN IS TAKE 1\'S (kept), {STAIN_WIDE} boxes wide, flat ({stain_flat}), at the plan\'s most for a ground effect (weapon_ground_alpha_max, {cap}), '
                    f'LAID OVER THE BODIES HERE; in the game it lies under them, in the capped ground layer. The share of the middle moment and the stain\'s width are picks of this sheet.', size=24),
                row('TAKE 2 WHOLE and TAKE 1 WHOLE (each on a mid grey: its ground is clear), and the measure of the look: the approved FX5-6, moments 1 and 2 (references/approved/, kit/06-ASSETS.md l.130 to l.132). None at the game\'s size.',
                    [cell(on_grey(take, 540), 'TAKE 2, whole: burst and splash, one piece'), cell(on_grey(take1, 840), 'TAKE 1, whole: burst, splash, stain'), *[cell(fit(r, 430), f'FX5-6 moment {i + 1} of 3 (approved)') for i, r in enumerate(refs[:2])]], gap=16, size=24)]
    numbers = {}
    side = []
    for key, title, window, death in CASES:
        cells, said = [], []
        for m in (1, 8, 15):
            out, base, k0, (bw, bh), (cx, cy), line = rot_laid(key, window, death, m, burst, splash, stain, flat, stain_flat, cap, *(() if take_no == 1 else ('the piece changes',)))
            said.append(line)
            cells.append((about(out, cx, cy, 180, 180), f'+{m}'))
            if m == 1 and key in ('wide-pale', 'up-dark'):
                _, built, _ = still(os.path.join(ROT, f'{key}-whole'), death + m, window)
                assert change(built, out).sum() > 0, (key, 'the built still equals the take\'s')
                pair = [cell(about(built, cx, cy, 180, 180), f'{title.split(",")[0]}: AS BUILT TODAY', 3)]
                if take_no == 2:
                    one = rot_laid(key, window, death, m, burst1, splash1, stain, flat, stain_flat, cap)[0]
                    differ = int((change(one, out).sum(axis=2) > 0).sum())
                    assert differ > 0, (key, 'take 2 laid equals take 1 laid')
                    pair += [cell(about(one, cx, cy, 180, 180), 'TAKE 1 LAID', 3), cell(about(out, cx, cy, 180, 180), f'TAKE 2 LAID (differs from take 1 in {differ} px)', 3)]
                else:
                    pair += [cell(about(out, cx, cy, 180, 180), 'THE TAKE LAID', 3)]
                side.append(pair)
        numbers[key] = said
        rows.append(row(f'{title}. The death at tick {death} of a {k0["body"].replace("enemy_la1_", "").replace("_", " ")}; the body\'s box {round(bw)}x{round(bh)} px (STATED by the bodies\' painter, read by the camera of the drawn picture). MEASURED on the laid stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: the same cuts at 300 percent (enlarged: not the game\'s size).',
                        [cell(c, f'{t} ticks') for c, t in cells] + [cell(c, f'{t} ticks, at 300 percent', 3) for c, t in cells], gap=16, size=22))
    if take_no == 1:
        rows.append(row('BESIDE WHAT IS BUILT TODAY (the Blight Curse\'s strike inside the body\'s box, the sheet of the burst as built), one tick after the death, at 300 percent (enlarged: not the game\'s size). MEASURED: each pair of stills differs.', [c for pair in side for c in pair], gap=16, size=24))
    else:
        label = 'BESIDE WHAT IS BUILT TODAY (the Blight Curse\'s strike inside the body\'s box, the sheet of the burst as built) AND BESIDE TAKE 1, one tick after the death, at 300 percent (enlarged: not the game\'s size). MEASURED: the stills of a row differ each from each.'
        for i, pair in enumerate(side):
            rows.append(row(label if i == 0 else 'The same on the upright phone\'s darkest floor.', pair, gap=16, size=24))
    w = words('rot' if take_no == 1 else 'rot2')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - Look take 1 of the blight death burst splash and stain laid on the built floor at the game size beside FX5-6 nothing cut 100 and 300 percent' if take_no == 1
           else 'Dusk Knight - Look take 2 of the blight death burst and splash as one piece laid on the built floor at the game size beside take 1 and FX5-6 nothing cut 100 and 300 percent')
    print(json.dumps(numbers))


# -------------------------------------------------------------------------------------------------------- the frost
def fan_of(piece):
    """The fan as painted: its point (the leftmost painted column, the middle row of what is painted there), its
    far end, and its whole angle in degrees: the middle of the angles the painted rows span, seen from the point,
    over the middle stretch of its length."""
    a = np.asarray(piece.split()[3]) > 40
    xs = np.nonzero(a.any(axis=0))[0]
    x0, x1 = int(xs.min()), int(xs.max())
    near = np.nonzero(a[:, x0:x0 + 12].any(axis=1))[0]
    ya = float(near.mean())
    angles = []
    for x in range(x0 + round(0.3 * (x1 - x0)), x0 + round(0.7 * (x1 - x0))):
        ys = np.nonzero(a[:, x])[0]
        if len(ys) > 4:
            up, down = np.percentile(ys, 2), np.percentile(ys, 98)
            angles.append(math.degrees(math.atan2(ya - up, x - x0) + math.atan2(down - ya, x - x0)))
    ys = np.nonzero(a.any(axis=1))[0]
    return x0, x1, ya, float(np.median(angles)), int(ys.min()), int(ys.max())


def frost():
    name = os.path.join(HERE, '..', 'fx-frost', 'original', 't1_frost.png')
    raw = Image.open(name)
    piece = by_light(raw)
    x0, x1, ya, deg, top, bottom = fan_of(piece)
    half = max(ya - top, bottom - ya)
    fan = piece.crop((x0, round(ya - half), x1 + 1, round(ya + half)))
    ref = Image.open(os.path.join(REF, 'FX4-6.png')).convert('RGB')
    stages = (('Frost Breath, the line\'s first stage', setting('mutation_frost_frost_breath')), ('Winter Crown, its third', setting('mutation_frost_winter_crown')))
    rows = [row('DUSK KNIGHT: A LOOK, ONE TAKE, NOTHING CUT: THE FROST LINE\'S BREATH, TO THE APPROVED FX4-6, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE.', size=40),
            row(f'THE TAKE: assets-src/fx-frost/original/t1_frost.png, {raw.width}x{raw.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX4-6 and FX7-1. A WORKING PICTURE: Brandon has not seen it. '
                f'MEASURED on the take: the fan is {x1 - x0} px long from its point and {deg:.0f} degrees wide over the middle of its length (60 asked). THE TREE of the stills: {TREE}. THE STILLS: a calm tick ({CALM_TICK}) of the judged rides as recorded, the knight on grass. '
                f'LAID BY THIS SCRIPT IN MEMORY OVER THE STILL, nothing cut or kept: painted on black, so its light is its alpha; its point on the knight\'s place, level, to his right (a pick of this sheet: the rules aim it); as long as the cone of the data '
                f'and squeezed across to the cone\'s angle of the data (game-plan/BALANCE-build.md l.155 and l.157, read from src/data). TODAY the breath is drawn with the War Horn\'s gust: not on this sheet (no ride of the page carries the frost line).', size=24),
            row('THE TAKE WHOLE, and the measure of the look: the approved FX4-6, the frost attack (references/approved/). Neither at the game\'s size.',
                [cell(fit(raw, 640), 'THE TAKE, whole, as painted on black'), cell(fit(ref, 1130), 'FX4-6 (approved)')], gap=16, size=24)]
    numbers = {}
    for folder, window, title in ((CALM_W, 'wide', 'WIDE 1920x1080'), (CALM_U, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        s, base, _ = still(folder, CALM_TICK, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        cells, said = [], []
        for label, (_, length, angle, _) in stages:
            w = length * ppl
            h = fan.height * (w / fan.width) * math.tan(math.radians(angle) / 2) / math.tan(math.radians(deg) / 2)
            out = lay(base, fan, kx, ky - h / 2, w, h)
            d = change(out, base).max(axis=2)
            assert (d > 0).any(), (window, label, 'the still with the take laid equals the still it was laid on')
            ys, xs = np.nonzero(d > 25)
            reach = float(np.nonzero((d > 0).any(axis=0))[0].max() + 1 - kx)   # any change at all: its far end is a soft rim
            assert abs(reach - w) <= 3, (window, label, 'the breath is not as long as the cone of the data', reach, w)
            said.append(f'{label} ({length} L, {angle} degrees): the breath reaches {reach:.0f} px from the knight\'s place ({w:.0f} wanted: {length} L at {ppl:.1f} px a L) and is {int(ys.max() - ys.min() + 1)} px across at its widest (the cone\'s chord: {2 * w * math.sin(math.radians(angle) / 2):.0f})')
            cut = about(out, round(kx + 170), round(ky), 440, 300)
            cells.append((cut, label.split(',')[0]))
        numbers[window] = said
        rows.append(row(f'{title}, {ppl:.1f} px a L. MEASURED on the laid stills (the reach: the farthest pixel that changes at all; across: the pixels that change by more than a tenth of the scale): ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: the third stage at 200 percent (enlarged: not the game\'s size).',
                        [cell(c, t) for c, t in cells] + [cell(cells[1][0], f'{cells[1][1]}, at 200 percent', 2)], gap=16, size=22))
    w = words('frost')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-frost', 'proof'), 'Dusk Knight - Look take 1 of the frost breath laid on the built floor at the game size beside FX4-6 nothing cut 100 and 200 percent')
    print(json.dumps(numbers))


# -------------------------------------------------------------------------------------------------------- the pulse
def round_of(light, cx, cy, lo, hi, turn=None):
    """The radius, about (cx, cy), at which the mean of `light` over a round is greatest; `turn` = (from, to) in
    degrees keeps only that side of the round (and the side across from it)."""
    yy, xx = np.mgrid[0:light.shape[0], 0:light.shape[1]]
    r = np.hypot(xx - cx, yy - cy)
    keep = np.ones(light.shape, bool)
    if turn:
        ang = np.degrees(np.arctan2(yy - cy, xx - cx)) % 180
        keep = (ang >= turn[0]) & (ang < turn[1]) if turn[0] < turn[1] else (ang >= turn[0]) | (ang < turn[1])
    best, at = -1.0, lo
    for q in range(int(lo), int(hi)):
        m = keep & (r >= q) & (r < q + 1)
        if m.any():
            v = float(light[m].mean())
            if v > best:
                best, at = v, q + 0.5
    return at


def pulse():
    name = os.path.join(HERE, '..', 'fx-pulse', 'original', 't1_pulse.png')
    raw = Image.open(name)
    piece = by_light(raw)
    a = np.asarray(piece.split()[3]).astype(float)
    ys, xs = np.nonzero(a > 40)
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    big_r = max(raw.size) / 2
    rx = round_of(a, cx, cy, 40, big_r, (160, 20))    # the round where it crosses the level line
    ry = round_of(a, cx, cy, 40, big_r, (70, 110))    # and the upright one
    far = float(np.hypot(xs - cx, ys - cy).max())
    radius = setting('mutation_steel_ironclad')[1]
    ref = Image.open(os.path.join(REF, 'FX4-1.png')).convert('RGB')
    rows = [row('DUSK KNIGHT: A LOOK, ONE TAKE, NOTHING CUT: THE STEEL LINE\'S PULSE, TO THE APPROVED FX4-1, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE.', size=40),
            row(f'THE TAKE: assets-src/fx-pulse/original/t1_pulse.png, {raw.width}x{raw.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX4-1 and FX7-1. A WORKING PICTURE: Brandon has not seen it. '
                f'MEASURED on the take: the ring\'s brightest round lies {rx:.0f} px from its middle across and {ry:.0f} px up and down (a round ring was asked: it is {abs(rx - ry) / max(rx, ry) * 100:.0f} percent out of round); its sparks reach {far:.0f} px, {far / max(rx, ry):.2f} of the ring. '
                f'THE TREE of the stills: {TREE}. THE STILLS: a calm tick ({CALM_TICK}) of the judged rides as recorded, the knight on grass. LAID BY THIS SCRIPT IN MEMORY OVER THE STILL, nothing cut or kept: painted on black, so its light is its alpha; its middle on the knight\'s place; '
                f'made round (each way scaled by its own measure) with its brightest round on the radius of the data (Ironclad\'s pulse, {radius} L: game-plan/BALANCE-build.md l.148, read from src/data), and on its way at {FRONT} of it (a pick of this sheet). TODAY the pulse is drawn with the Bulwark\'s wave: not on this sheet (no ride of the page carries the steel line).', size=24),
            row('THE TAKE WHOLE, and the measure of the look: the approved FX4-1, the steel attack (references/approved/). Neither at the game\'s size.',
                [cell(fit(raw, 640), 'THE TAKE, whole, as painted on black'), cell(fit(ref, 1130), 'FX4-1 (approved)')], gap=16, size=24)]
    numbers = {}
    for folder, window, title in ((CALM_W, 'wide', 'WIDE 1920x1080'), (CALM_U, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        s, base, _ = still(folder, CALM_TICK, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        cells, said = [], []
        for front in (FRONT, 1):
            want = radius * ppl * front
            w, h = raw.width * want / rx, raw.height * want / ry
            out = lay(base, piece, kx - cx * want / rx, ky - cy * want / ry, w, h)
            d = change(out, base).max(axis=2).astype(float)
            assert (d > 0).any(), (window, front, 'the still with the take laid equals the still it was laid on')
            got = round_of(d, kx, ky, want * 0.5, want * 1.5)
            assert abs(got - want) <= 3, (window, front, 'the ring does not lie on the radius', got, want)
            ys2, xs2 = np.nonzero(d > 25)
            out_far = float(np.hypot(xs2 - kx, ys2 - ky).max())
            said.append(f'the front at {front} of the radius: the ring\'s brightest round lies {got:.0f} px from the knight\'s place ({want:.0f} wanted: {radius * front:.2f} L at {ppl:.1f} px a L); its sparks reach {out_far:.0f} px, {out_far - radius * ppl:+.0f} px against the whole radius of the rules')
            cells.append((about(out, round(kx), round(ky), 440, 440), f'THE FRONT AT {front}'))
        numbers[window] = said
        rows.append(row(f'{title}, {ppl:.1f} px a L. MEASURED on the laid stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: the whole front at 200 percent (enlarged: not the game\'s size).',
                        [cell(c, t) for c, t in cells] + [cell(cells[1][0], 'THE FRONT AT 1, at 200 percent', 2)], gap=16, size=22))
    w = words('pulse')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-pulse', 'proof'), 'Dusk Knight - Look take 1 of the steel pulse laid on the built floor at the game size beside FX4-1 nothing cut 100 and 200 percent')
    print(json.dumps(numbers))


def mended(piece, cx, cy, rx, ry, turn):
    """Take 1 of the pulse with its two mends, in memory: nothing beyond the brightest round but a soft edge of FEATHER;
    and the ring broken into CRESCENTS crescents (thick at the middle, a point at each end, the outside on the round),
    turned by `turn` degrees clockwise on the screen."""
    a = np.asarray(piece).astype(float)
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    u, v = (xx - cx) / rx, (yy - cy) / ry
    rho = np.hypot(u, v)
    part = 360.0 / CRESCENTS
    along = ((np.degrees(np.arctan2(v, u)) - turn) % part) / part / (1 - GAP)     # 0 to 1 along a crescent, over 1 in the gap
    thick = np.sin(np.pi * np.clip(along, 0, 1)) ** 0.5
    step = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))  # noqa: E731
    mask = (along < 1) * step((rho - (1 - BAND * thick)) / SOFT) * (1 - step((rho - 1) / FEATHER))
    a[..., 3] = np.round(a[..., 3] * mask)
    return Image.fromarray(a.astype(np.uint8), 'RGBA')


def wedges(d, kx, ky, want):
    """Round the ring as drawn: the empty wedges (whole degrees in which not one pixel changed between half and one
    and a half of the front's radius), each as (the degree it starts at, how many degrees wide)."""
    ys, xs = np.nonzero(d > 0)
    r = np.hypot(xs - kx, ys - ky)
    keep = (r >= want * 0.5) & (r <= want * 1.5)
    full = np.zeros(360, bool)
    full[(np.degrees(np.arctan2(ys[keep] - ky, xs[keep] - kx)) % 360).astype(int)] = True
    if full.all() or not full.any():
        return []
    first = int(np.nonzero(full)[0][0])
    runs, start = [], None
    for i in range(first, first + 361):
        if not full[i % 360] and start is None:
            start = i
        if full[i % 360] and start is not None:
            runs.append((start % 360, i - start))
            start = None
    return [g for g in runs if g[1] >= MIN_GAP]


def pulse2():
    raw = Image.open(os.path.join(HERE, '..', 'fx-pulse', 'original', 't1_pulse.png'))
    piece = by_light(raw)
    a = np.asarray(piece.split()[3]).astype(float)
    ys, xs = np.nonzero(a > 40)
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    big_r = max(raw.size) / 2
    rx, ry = round_of(a, cx, cy, 40, big_r, (160, 20)), round_of(a, cx, cy, 40, big_r, (70, 110))
    radius = setting('mutation_steel_ironclad')[1]
    black = lambda p, w: fit(Image.alpha_composite(Image.new('RGBA', p.size, (0, 0, 0, 255)), p).convert('RGB'), w)  # noqa: E731
    rows = [row('DUSK KNIGHT: THE STEEL LINE\'S PULSE, TAKE 1 WITH TWO MENDS BY SCRIPT, NO NEW TAKE, NOTHING CUT: THE SPARKS BEYOND THE ROUND LEFT OUT; THE RING BROKEN INTO TURNING CRESCENTS, NEVER A CLOSED LOOP. Beside take 1 as it is, on the built game\'s floor at the game\'s size.', size=40),
            row(f'THE PICTURE: assets-src/fx-pulse/original/t1_pulse.png (GENERATED, gpt_image_2_6_flare; the tool\'s file, bytes untouched; A WORKING PICTURE: Brandon has not seen it), read by this script and MENDED IN MEMORY: no file is written but this sheet. '
                f'MEND 1: the paint is whole to the ring\'s brightest round and gone {FEATHER} of the radius beyond it (a soft edge): the sparks and chips that flew past the rules\' reach are left out. '
                f'MEND 2: the ring is broken into {CRESCENTS} crescents, each thick at its middle ({BAND} of the radius, the take\'s own band) and a point at each end, with {GAP} of each crescent\'s part of the round left empty; '
                f'they turn clockwise by {TURN:.0f} degrees while the front runs from 0 to 1. These shares, the count and the turn are picks of this sheet; none is built. '
                f'THE TREE of the stills: {TREE}. THE STILLS: a calm tick ({CALM_TICK}) of the judged rides as recorded, the knight on grass. Laid as take 1 was: its light is its alpha, its middle on the knight\'s place, made round, '
                f'its brightest round on the radius of the data (Ironclad\'s pulse, {radius} L: game-plan/BALANCE-build.md l.148, read from src/data) times the front\'s share. A closed loop and glow on the floor are danger\'s alone (game-plan/LEAD-RULINGS.md l.377).', size=24),
            row(f'THE PICTURE AS PAINTED ON BLACK: take 1 whole, and the same mended, at the front\'s shares {MOMENTS[0]} and {MOMENTS[-1]} (the crescents have turned between them). Not at the game\'s size.',
                [cell(fit(raw, 560), 'TAKE 1, whole'), cell(black(mended(piece, cx, cy, rx, ry, TURN * MOMENTS[0]), 560), f'MENDED, the front at {MOMENTS[0]}'), cell(black(mended(piece, cx, cy, rx, ry, TURN * MOMENTS[-1]), 560), f'MENDED, the front at {MOMENTS[-1]}')], gap=16, size=24)]
    numbers = {}
    for folder, window, title in ((CALM_W, 'wide', 'WIDE 1920x1080'), (CALM_U, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        s, base, _ = still(folder, CALM_TICK, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        whole = radius * ppl
        one = lay(base, piece, kx - cx * whole / rx, ky - cy * whole / ry, raw.width * whole / rx, raw.height * whole / ry)
        d1 = change(one, base).max(axis=2)
        y1, x1 = np.nonzero(d1 > 0)
        far1 = float(np.hypot(x1 - kx, y1 - ky).max())
        cells, said, starts = [cell(about(one, round(kx), round(ky), 440, 440), 'TAKE 1 AS IT IS, the front at 1')], [], []
        last = None
        for front in MOMENTS:
            want = whole * front
            out = lay(base, mended(piece, cx, cy, rx, ry, TURN * front), kx - cx * want / rx, ky - cy * want / ry, raw.width * want / rx, raw.height * want / ry)
            d = change(out, base).max(axis=2).astype(float)
            assert (d > 0).any(), (window, front, 'the mended still equals the still it was laid on')
            ys2, xs2 = np.nonzero(d > 0)
            far = float(np.hypot(xs2 - kx, ys2 - ky).max())
            beyond = int((np.hypot(xs2 - kx, ys2 - ky) > want * (1 + FEATHER) + SMEAR).sum())
            assert beyond == 0, (window, front, 'the mended pulse passes its round', beyond, far, want)
            got = round_of(d, kx, ky, want * 0.5, want * 1.5)
            assert abs(got - want) <= 3, (window, front, 'the crescents do not lie on the radius', got, want)
            gaps = wedges(d, kx, ky, want)
            assert len(gaps) == CRESCENTS, (window, front, 'the ring is not broken as said', gaps)
            starts.append(gaps[0][0])
            said.append(f'the front at {front}: the crescents\' brightest round {got:.0f} px from the knight\'s place ({want:.0f} wanted), the farthest pixel changed {far:.0f} px ({far - want:+.0f} px against this front\'s radius; 0 px changed beyond the soft edge and {SMEAR} px of the scaling\'s spread), '
                        f'{len(gaps)} empty wedges of {", ".join(str(g[1]) for g in gaps)} degrees, the first from {gaps[0][0]} degrees')
            cells.append(cell(about(out, round(kx), round(ky), 440, 440), f'MENDED, the front at {front}'))
            last = out
        assert len(set(starts)) == len(starts), (window, 'the crescents do not turn', starts)
        differ = int((change(last, one).max(axis=2) > 0).sum())
        assert differ > 0, (window, 'the mended still equals take 1\'s')
        d = change(last, base).max(axis=2)
        out_far = float(np.hypot(*(np.nonzero(d > 0)[::-1][0] - kx, np.nonzero(d > 0)[0] - ky)).max())
        numbers[window] = said + [f'take 1 as it is reaches {far1:.0f} px ({far1 - whole:+.0f} against the rules\' radius of {whole:.0f} px); mended {out_far:.0f} px ({out_far - whole:+.0f}); the two stills differ in {differ} px']
        rows.append(row(f'{title}, {ppl:.1f} px a L, 100 percent, the game\'s size. MEASURED on the laid stills (any pixel that changes at all): take 1 as it is reaches {far1:.0f} px from the knight\'s place, {far1 - whole:+.0f} px against the rules\' radius ({whole:.0f} px); '
                        f'mended, the front at 1, {out_far:.0f} px ({out_far - whole:+.0f}); the two stills differ in {differ} px. ' + '; '.join(said) + '.', cells, gap=16, size=22))
        rows.append(row(f'{title}: the front at 1 at 200 percent (enlarged: not the game\'s size): take 1 as it is, and mended.',
                        [cell(about(one, round(kx), round(ky), 440, 440), 'TAKE 1 AS IT IS, at 200 percent', 2), cell(about(last, round(kx), round(ky), 440, 440), 'MENDED, at 200 percent', 2)], gap=16, size=22))
    w = words('pulse2')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-pulse', 'proof'), 'Dusk Knight - The steel pulse take 1 mended by script sparks beyond the round left out and the ring broken into turning crescents beside take 1 on the built floor at the game size 100 and 200 percent')
    print(json.dumps(numbers))


if __name__ == '__main__':
    for look in ASKED:
        {'rot': rot, 'rot2': lambda: rot(2), 'frost': frost, 'pulse': pulse, 'pulse2': pulse2}[look]()
