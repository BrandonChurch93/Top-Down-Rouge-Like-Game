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

THE KEYS' SHEETS (the lead's word of Dec 4, 2026, 8:47 AM MT: "TAKE 2 HOLDS as the working look of burst and splash,
with take 1's stain; next its keys by script (bursting low, whole, sagging); no third take"). The keys are made IN
MEMORY from the kept originals; no file is written but the sheet, no pack is touched, no painter reads them:
  rotkeys three keys of take 2 (its ropes, the upper part, made lower over its splash, which is left as painted):
          bursting low, whole, sagging; laid on the same four deaths 1, 4, 8 and 15 ticks after the death, each the
          key and the opacity of that share of the burst's shown life (LIFE_S.burst of the scene, read by name).
          Proved: every laid still differs from its base; the burst alone changes 0 pixels outside the dying
          body's box at every moment; the three keys laid on one still differ each from each.
  pulsekeys the keys of the steel pulse (the lead, the same mail: "THE MENDED LOOK HOLDS as a working look; next its
          keys by script, the first tenth of the wave left out"): take 1 made round and mended as `pulse2` has it,
          then cut into its CRESCENTS crescents, each from its own part of the ring; laid as a painter would lay
          them, turned as pieces by the wave's own t, the front run out as the built pulseOf runs it (FLASH.pulseFrom,
          read by name), over the life of a shape of one tick (w_lance_hit_s, read by name), nothing while t is
          under LEFT_OUT. Also: one moment of the real ride with bodies inside the radius; and the lead's offer,
          the crescents' blue taken down by half toward steel white, beside them as they are, on grass and on the
          darkest floor. Proved: every laid still differs from its base; nothing changes beyond the front's round;
          the crescents lie on the front's radius; the ring is broken CRESCENTS times and turns; the offer's still
          differs from the still as it is and the paint's blue over its red is half of what it was.
  frostkeys the keys of the frost breath (the lead, the same mail: "THE LOOK HOLDS as a working look; go on to its
          keys", with five things for the sheet). The take at ONE size, its painted size: the size at which the whole
          fan is as long as the longest cone of the data; a stage's key is the near part of it to that stage's
          length, squeezed across to that stage's angle, its sides and its far end soft, nothing inside the
          rider's body's round; its mist thinned more than its shards. Three moments of a gust by a window along
          the cone (the front runs out; then the near part goes). Laid: on the calm tick; on a crowd of the real
          rides, aimed where the most bodies stand; on cuts of the palest and the darkest land's floor; and once
          on bodies the dev page holds as frozen, in a scratch tree that carries the bodies' ice (argument 8: the
          folder of those stills, the wide in wide/, the upright phone in up/). Proved: every laid still differs
          from its base; no pixel changes beyond the cone of the data (its length, its two sides) by more than
          SMEAR px, nor nearer the knight's place than his body's round less SMEAR; the three moments differ
          each from each; the two ways of the first stage differ.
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

# As a library (the parts' cut.py scripts read the keys' makers from here): no argument is asked.
_A = sys.argv[1:] if __name__ == '__main__' else []
ROT, CALM_W, CALM_U = (os.path.abspath(_A[i]) if len(_A) > i else '' for i in range(3))
CALM_TICK, TREE = (int(_A[3]) if len(_A) > 3 else 0), (_A[4] if len(_A) > 4 else '')
REF = _A[5] if len(_A) > 5 else '/tmp/ref'
ASKED = _A[6].split(',') if len(_A) > 6 else ['rot', 'frost', 'pulse']
ICE = os.path.abspath(_A[7]) if len(_A) > 7 else None
ICE_TREE = _A[8] if len(_A) > 8 else ''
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
# PICKS OF THE ROT'S KEYS' SHEET ALONE (shares of the take's own height, of the burst's shown life, of an opacity)
ROPES = 0.62         # the upper share of take 2's height that is its ropes; under it the splash, left as painted
KEY_LOW = 0.35       # bursting low: the ropes at this share of their height
KEY_SAG = 0.6        # sagging: the ropes at this share of their height
T_LOW = 0.15         # the key bursting low is laid until this share of the burst's shown life
T_SAG = 0.4          # from this share on the key sagging is laid, thinning to nothing at the end
STAIN_FROM = 0.3     # the stain comes from this share of the life, whole (at the plan's most) at its end
ROT_TICKS = (1, 4, 8, 15)   # the ticks after the death shown
# PICKS OF THE PULSE'S KEYS' SHEET ALONE (shares of the wave's shown life, of a colour)
LEFT_OUT = 0.1       # nothing is laid while the wave's t is under this (the lead: the first tenth of the wave left out)
PULSE_TICKS = (1, 3, 7)   # the ticks after the pulse was let off that are shown
FLOOR_L = 6.0        # the side, in L, of a cut of a land's floor (wider than the pulse's round and than the frost's longest cone)
FADE = 0.6           # the wave's opacity is 1 less this share of the cube of its t: it ends seen, at its whole reach
STEEL = 0.5          # the offer: the paint's colour brought this share of the way to white (the lead: by half toward steel white)
# PICKS OF THE FROST'S KEYS' SHEET ALONE (shares of the cone's length, of the breath's shown life, of an opacity; degrees of a soft edge)
F_SOFT = 0.08        # the breath's far end fades over this share of the cone's length
F_SIDE = 3.0         # degrees: the breath's two sides fade over this much, inside the cone's half angle
F_FROM = 0.45        # the breath's front is at this share of the cone's length on the tick it is laid
F_OUT = 0.35         # and at the whole length from this share of its shown life
F_TAIL = 0.5         # from this share of its life the near part goes
F_GONE = 0.6         # at the end of its life the nearest share of the length that is gone
F_FADE = 0.5         # at the end of its life the breath has lost this share of its opacity
F_THIN = 0.7         # the breath's most opacity: laid thin, so that a body in it is read
F_MIST = 1.6         # the paint's opacity is its light raised to this: the mist between the shards is thinned more than the shards
F_TICKS = (0, 3, 6)  # the ticks after the breath was laid that are shown
F_SHARDS = 7         # the first stage carries this many of the take's shards: the largest that fit
F_FIT = 0.25         # a shard fits if it is no longer or wider than this share of the cone's length
F_UNDER = 0.6        # under the shards the near part of the fan is thinned to this share
F_BRIGHT = 150       # of 255: a shard is a piece of the take brighter than this that touches no other
F_RIM = 6            # px of the take kept round a shard, fading
F_REACH = 0.9        # the shards' middles are spread over this share of the way from the rider's body's round to the cone's end
F_OFFER = 0.45       # an offer: the paint's opacity at the most this, for the bodies under it
F_SEEN = 64          # of 255: a pixel changed by more than this counts as covered by paint
SHORT = ('LOW', 'WHOLE', 'SAGGING')   # a still's legend at 100 percent is 170 px wide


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
    ends = []
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
        ends.append(y)   # a sheet is parted at a row's end alone (sheet_file.parts_of)
    for n in write_sheet(sheet, folder, stem, ends):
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


BODIES_TREE = 'origin/agent/world-bodies'
RIM = 'assets-src/body-common/proof/rim-measures.json'


def land_floor(floor, window, ppl, cut_l):
    """A cut of the palest or the darkest floor of the eight approved land pictures, as the bodies' ice sheet has
    them: the land, the place in its picture and the picture's width in L are STATED by the bodies' painter
    (RIM in BODIES_TREE: picked by the plan's own proof procedure, game-plan/BALANCE-feel.md l.217); the picture is
    read from origin/main, scaled to that width at `ppl` px a L and cut `cut_l` L a side about the place."""
    import io
    import subprocess
    show = lambda ref: subprocess.run(['git', 'show', ref], cwd=ROOT, capture_output=True, check=True).stdout  # noqa: E731
    f = json.loads(show(f'{BODIES_TREE}:{RIM}'))['floors'][window][floor]
    im = Image.open(io.BytesIO(show(f"origin/main:{f['picture']}"))).convert('RGB')
    k = f['pictureWidthL'] * ppl / im.width
    whole = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    side = round(cut_l * ppl)
    x0, y0 = round(whole.width * f['place'][0] - side / 2), round(whole.height * f['place'][1] - side / 2)
    assert x0 >= 0 and y0 >= 0 and x0 + side <= whole.width and y0 + side <= whole.height, (floor, window, 'the cut leaves the land\'s picture')
    return whole.crop((x0, y0, x0 + side, y0 + side)), f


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


def rot_key(piece, k, sag=False):
    """A key of take 2: its ropes (the upper ROPES of its height) at `k` of their height over its splash as painted.
    Bursting low: every row of the ropes made lower alike. Sagging: the ropes' feet stay as painted and their heads
    come down (a row `u` of the ropes' height over the splash in the key is the take's row u + (1 - k)(u / k)^2)."""
    if k == 1:
        return piece
    cut = round(piece.height * ROPES)
    high = max(1, round(cut * k))
    if not sag:
        top = piece.crop((0, 0, piece.width, cut)).resize((piece.width, high), Image.LANCZOS)
    else:
        src = np.asarray(piece.crop((0, 0, piece.width, cut))).astype(float)
        src[..., :3] *= src[..., 3:] / 255          # colour times alpha, so that a clear row mixes in no colour
        u = (high - 1 - np.arange(high)) / cut      # a row's height over the splash, in ropes' heights
        ys = np.clip(cut - 1 - (u + (1 - k) * (u / k) ** 2) * cut, 0, cut - 1)
        lo = np.floor(ys).astype(int)
        hi = np.minimum(lo + 1, cut - 1)
        w = (ys - lo)[:, None, None]
        got = src[lo] * (1 - w) + src[hi] * w
        al = got[..., 3:]
        got[..., :3] = np.where(al > 0, got[..., :3] * 255 / np.maximum(al, 1), 0)
        top = Image.fromarray(np.clip(np.round(got), 0, 255).astype(np.uint8), 'RGBA')
    out = Image.new('RGBA', (piece.width, top.height + piece.height - cut), (0, 0, 0, 0))
    out.paste(top, (0, 0))
    out.paste(piece.crop((0, cut, piece.width, piece.height)), (0, top.height))
    return out


def burst_ticks():
    """The ticks the scene shows a burst: LIFE_S.burst (src/scenes/level/standin-style.ts) at sim_step_hz, by LR86 (src/sim/contract/ticks.ts, ticksOf); both read by name."""
    style = open(os.path.join(ROOT, 'src', 'scenes', 'level', 'standin-style.ts')).read()
    life = float(re.search(r'\bburst:\s*([0-9.]+)', style[style.index('export const LIFE_S'):]).group(1))
    hz = SETTINGS['sim_step_hz']['value']
    return life, (round(life * 1000) * hz + 999) // 1000


def rot_keys():
    take = Image.open(os.path.join(HERE, 'original', 't2_rot.png'))
    take1 = Image.open(os.path.join(HERE, 'original', 't1_rot.png'))
    assert take.mode == 'RGBA' and take.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
    piece = whole_piece(take)
    stain = rot_pieces(take1)[2]
    keys = (('BURSTING LOW', rot_key(piece, KEY_LOW)), ('WHOLE', piece), ('SAGGING', rot_key(piece, KEY_SAG, True)))
    stain_flat, cap = share('const PUFF', 'stainFlat'), SETTINGS['weapon_ground_alpha_max']['value']
    life_s, life = burst_ticks()

    def at(m):
        """The key, its opacity and the stain's share of the cap, m ticks after the death."""
        t = m / life
        if t < T_LOW:
            return 0, 1.0, 0.0, t
        stain_a = min(1.0, max(0.0, (t - STAIN_FROM) / (1 - STAIN_FROM)))
        if t < T_SAG:
            return 1, 1.0, stain_a, t
        u = (t - T_SAG) / (1 - T_SAG)
        return 2, max(0.0, 1 - u * u), stain_a, t

    grey = Image.new('RGBA', (sum(k.width for _, k in keys) + 80 * 4, piece.height + 160), (96, 96, 100, 255))
    x = 80
    for _, k in keys:
        grey.alpha_composite(k, (x, grey.height - 80 - k.height))
        x += k.width + 80
    rows = [row('DUSK KNIGHT: THE KEYS OF THE BLIGHT DEATH\'S BURST, BY SCRIPT FROM TAKE 2, NOTHING CUT: BURSTING LOW, WHOLE, SAGGING, WITH TAKE 1\'S STAIN, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE.', size=40),
            row(f'THE PICTURES: assets-src/fx-rot/original/t2_rot.png (the burst and the splash, one piece) and t1_rot.png (its right piece, the stain); both GENERATED, gpt_image_2_6_flare, the tool\'s files, bytes untouched; WORKING PICTURES: Brandon has not seen them. '
                f'THE KEYS ARE MADE IN MEMORY by this script (no file but this sheet; no pack, no painter): the take\'s upper {ROPES} of its height, the ropes, made lower over its splash, which is left as painted: bursting low (every row of the ropes at {KEY_LOW} of its height), whole, sagging (the ropes\' feet as painted, their heads brought down to {KEY_SAG} of the height). '
                f'THE TREE of the stills: {TREE}. THE STILLS: the four deaths of the looks\' sheets, the ride as it is (no rot), {", ".join(str(m) for m in ROT_TICKS)} ticks after the death. LAID BY THIS SCRIPT OVER THE STILL: every key at ONE scale, the largest at which the whole key fits THE DYING BODY\'S BOX, its foot on the box\'s; '
                f'over the burst\'s shown life (LIFE_S.burst, {life_s} s, {life} ticks, read by name): bursting low until {T_LOW} of it, whole until {T_SAG}, then sagging and thinning to nothing at its end; the stain (take 1\'s, {STAIN_WIDE} boxes wide, flat {stain_flat}) comes from {STAIN_FROM} of the life to the plan\'s most for a ground effect '
                f'(weapon_ground_alpha_max, {cap}) at its end. These shares are picks of this sheet; none is built. THE STAIN IS LAID OVER THE BODIES HERE; in the game it lies under them, in the capped ground layer.', size=24),
            row('THE THREE KEYS at one scale on a mid grey (their ground is clear): bursting low, whole, sagging. Not at the game\'s size.', [cell(fit(grey.convert('RGB'), 1500), 'BURSTING LOW, WHOLE, SAGGING: take 2\'s ropes made lower by script over its splash as painted')], gap=16, size=24)]
    numbers = {}
    for key, title, window, death in CASES:
        cells, said = [], []
        for m in ROT_TICKS:
            s_off, base, _ = still(os.path.join(ROT, f'{key}-off'), death + m, window)
            s_g, _, _ = still(os.path.join(ROT, f'{key}-ground'), death + m, window)
            assert s_off['bodies'] == s_g['bodies'], (key, m)
            k0 = [k for k in s_g['rot']['deaths'] if k['tick'] == death][0]
            x0, y0, x1, y1 = k0['box']
            bw, bh = x1 - x0, y1 - y0
            mid = (x0 + x1) / 2
            which, alpha, stain_a, t = at(m)
            f = min(bw / piece.width, bh / piece.height)

            def laid(on, i, a):
                k = keys[i][1]
                return lay(on, k, mid - k.width * f / 2, y1 - k.height * f, k.width * f, k.height * f, a)
            alone = laid(base, which, alpha)
            d = change(alone, base).sum(axis=2) > 0
            n = int(d.sum())
            assert n > 0, (key, m, 'the still with the key laid equals the still it was laid on')
            inside = np.zeros(d.shape, bool)
            inside[max(0, int(np.floor(y0)) - EDGE):int(np.ceil(y1)) + EDGE + 1, max(0, int(np.floor(x0)) - EDGE):int(np.ceil(x1)) + EDGE + 1] = True
            outside = int((d & ~inside).sum())
            assert outside == 0, (key, m, 'the key leaves the body\'s box', outside)
            ys, xs = np.nonzero(d)
            if m == ROT_TICKS[0]:
                three = [laid(base, i, 1.0) for i in range(3)]
                unlike = [int((change(three[i], three[j]).sum(axis=2) > 0).sum()) for i, j in ((0, 1), (1, 2), (0, 2))]
                assert all(u > 0 for u in unlike), (key, 'two keys laid on one still are equal', unlike)
                said.append(f'the three keys laid whole on the still of +{m} differ each from each (low from whole {unlike[0]} px, whole from sagging {unlike[1]}, low from sagging {unlike[2]})')
            out = base
            if stain_a > 0:
                sw = bw * STAIN_WIDE
                sh = sw * stain.height / stain.width * stain_flat
                out = lay(out, stain, mid - sw / 2, y1 - sh / 2, sw, sh, cap * stain_a)
            out = laid(out, which, alpha)
            assert change(out, base).sum() > 0, (key, m)
            said.append(f'+{m} (t {t:.2f}): {keys[which][0].lower()} at {alpha:.2f}, {int(xs.max() - xs.min() + 1)}x{int(ys.max() - ys.min() + 1)} px, {n} px changed, outside the body\'s box 0 px; the stain at {stain_a:.2f} of the cap')
            cx, cy = round(mid), round((y0 + y1) / 2)
            cells.append((out, cx, cy, f'+{m}: {SHORT[which]}' + ('' if alpha > 0.985 else f' {alpha:.2f}')))
        numbers[key] = said
        rows.append(row(f'{title}. The death at tick {death} of a {k0["body"].replace("enemy_la1_", "").replace("_", " ")}; the body\'s box {round(bw)}x{round(bh)} px (STATED by the bodies\' painter, read by the camera of the drawn picture). MEASURED on the laid stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: the same at 300 percent (enlarged: not the game\'s size).',
                        [cell(about(o, cx, cy, 170, 170), t) for o, cx, cy, t in cells] + [cell(about(o, cx, cy, 130, 130), t.split(":")[0] + ', at 300 percent', 3) for o, cx, cy, t in cells], gap=10, size=22))
    w = words('rotkeys')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - The keys of the blight death burst by script from take 2 bursting low whole and sagging with the stain laid on the built floor at the game size nothing cut 100 and 300 percent')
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


def frost_fan():
    """Take 1 of the frost as paint by its light, cut to its fan: its point at the middle of the left side. With the fan's own whole angle, in degrees."""
    piece = by_light(Image.open(os.path.join(HERE, '..', 'fx-frost', 'original', 't1_frost.png')))
    x0, x1, ya, deg, top, bottom = fan_of(piece)
    half = max(ya - top, bottom - ya)
    return piece.crop((x0, round(ya - half), x1 + 1, round(ya + half))), deg


def frost_polar(w, h, unit):
    """Of every pixel of a key w x h whose point is the middle of its left side: its way from the point in L, and its angle off the middle line in degrees."""
    yy, xx = np.mgrid[0:h, 0:w]
    dx, dy = xx + 0.5, yy + 0.5 - h / 2
    return np.hypot(dx, dy) / unit, np.degrees(np.abs(np.arctan2(dy, dx)))


def frost_stage_key(fan, deg, length, angle, span, body):
    """The key of a stage, its point at the middle of its left side, and the take's px a L in it. `span`: the
    length in L the WHOLE fan stands for (the longest cone: the take at its painted size); `deg`: the fan's own
    whole angle; `body`: the rider's body's round, inside which nothing is laid."""
    unit = fan.width / span
    sq = fan.resize((fan.width, max(2, round(fan.height * math.tan(math.radians(angle) / 2) / math.tan(math.radians(deg) / 2)))), Image.LANCZOS)
    sq = sq.crop((0, 0, min(sq.width, int(math.ceil(length * unit)) + 1), sq.height))
    a = np.asarray(sq).astype(float)
    r, th = frost_polar(sq.width, sq.height, unit)
    mask = np.clip((length - r) / (F_SOFT * length), 0, 1) * np.clip((angle / 2 - th) / F_SIDE, 0, 1) * np.clip((r - body) / (body / 2), 0, 1)
    a[..., 3] = np.round(255 * (a[..., 3] / 255) ** F_MIST * mask)
    return Image.fromarray(a.astype(np.uint8), 'RGBA'), unit


def frost_keys():
    from scipy import ndimage
    fan, deg = frost_fan()
    stages = (('FROST BREATH (stage 1)', setting('mutation_frost_frost_breath')), ('RIME HORNS (stage 2)', setting('mutation_frost_rime_horns')), ('WINTER CROWN (stage 3)', setting('mutation_frost_winter_crown')))
    longest = max(st[1][1] for st in stages)
    body = setting('rider_body_radius_L')
    life = (round(setting('w_lance_hit_s') * 1000) * SETTINGS['sim_step_hz']['value'] + 999) // 1000   # index.ts, sunderLifeTicks: ticksOf(w_lance_hit_s), LR86
    ref = Image.open(os.path.join(REF, 'FX4-6.png')).convert('RGB')
    polar = frost_polar

    def stage_key(length, angle, span=longest):
        return frost_stage_key(fan, deg, length, angle, span, body)

    def gust(tk):
        """The breath tk ticks after it was laid: its t, its front and its tail as shares of the cone's length, its opacity."""
        t = tk / life
        u = 1 - min(1.0, t / F_OUT)
        late = min(1.0, max(0.0, (t - F_TAIL) / (1 - F_TAIL)))
        return t, F_FROM + (1 - F_FROM) * (1 - u * u * u), F_GONE * late, F_THIN * (1 - F_FADE * late)

    def moment(key, unit, length, tk, most=None):
        t, front, tail, alpha = gust(tk)
        if most is not None:
            alpha = alpha * most / F_THIN
        a = np.asarray(key).astype(float)
        r, _ = polar(key.width, key.height, unit)
        m = np.clip((front * length - r) / (F_SOFT * length), 0, 1) * alpha
        if tail > 0:
            m = m * np.clip((r - tail * length) / (F_SOFT * length), 0, 1)
        a[..., 3] = np.round(a[..., 3] * m)
        return Image.fromarray(a.astype(np.uint8), 'RGBA')

    def laid(base, img, unit, kx, ky, ppl, aim):
        big_r = int(math.ceil(math.hypot(img.width, img.height / 2))) + 2
        canvas = Image.new('RGBA', (2 * big_r, 2 * big_r), (0, 0, 0, 0))
        canvas.paste(img, (big_r, round(big_r - img.height / 2)))
        k = ppl / unit
        return lay(base, canvas.rotate(-aim, Image.BICUBIC), kx - big_r * k, ky - big_r * k, 2 * big_r * k, 2 * big_r * k)

    def measure(base, out, kx, ky, ppl, length, angle, aim, where):
        d = change(out, base).max(axis=2)
        assert (d > 0).any(), (where, 'the still with the key laid equals the still it was laid on')
        ys, xs = np.nonzero(d > 0)
        r = np.hypot(xs - kx, ys - ky)
        dev = np.abs((np.degrees(np.arctan2(ys - ky, xs - kx)) - aim + 180) % 360 - 180) - angle / 2
        past = np.where(dev > 0, r * np.sin(np.radians(np.minimum(dev, 90))), 0)
        assert r.max() <= length * ppl + SMEAR, (where, 'the breath passes the cone\'s length', float(r.max()), length * ppl)
        assert past.max() <= SMEAR, (where, 'the breath passes the cone\'s side', float(past.max()))
        assert r.min() >= body * ppl - SMEAR, (where, 'the breath lies inside the rider\'s body\'s round', float(r.min()), body * ppl)
        return d, float(r.max()), float(r.min()), float(past.max())

    def in_cone(s, kx, ky, ppl, length, angle, aim):
        got = []
        for b in s['inView']:
            r = math.hypot(b['px'] - kx, b['py'] - ky)
            if body * ppl < r <= length * ppl and abs((math.degrees(math.atan2(b['py'] - ky, b['px'] - kx)) - aim + 180) % 360 - 180) <= angle / 2:
                got.append(b)
        return got

    def aim_of(s, kx, ky, ppl, length, angle):
        """The whole degree at which the cone holds the most bodies; of equals, the first."""
        return max(range(360), key=lambda a: (len(in_cone(s, kx, ky, ppl, length, angle, a)), -a))

    def cover(d, bodies):
        """Over the squares of these bodies on the still: the share of pixels the paint changes by more than F_SEEN, the mean and the most over the bodies; and the mean change."""
        shares, means = [], []
        for b in bodies:
            box = d[max(0, round(b['py'] - b['rPx'])):round(b['py'] + b['rPx']) + 1, max(0, round(b['px'] - b['rPx'])):round(b['px'] + b['rPx']) + 1]
            if box.size:
                shares.append(float((box > F_SEEN).mean()))
                means.append(float(box.mean()))
        return (float(np.mean(shares)), float(np.max(shares)), float(np.mean(means))) if shares else (0.0, 0.0, 0.0)

    def shards(img, unit, ppl):
        """The key at the game's size on black: its separate bright pieces (light over half, 4 px or more), their count and their middle size; the share of its lit pixels that are bright."""
        k = ppl / unit
        small = img.resize((max(1, round(img.width * k)), max(1, round(img.height * k))), Image.LANCZOS)
        c = np.asarray(small).astype(float)
        light = c[..., :3].max(axis=2) * c[..., 3] / 255
        lab, n = ndimage.label(light > 127)
        sizes = np.bincount(lab.ravel())[1:] if n else np.array([])
        sizes = sizes[sizes >= 4]
        lit = int((light > 24).sum())
        shards.largest = float(sizes.max()) if len(sizes) else 0.0
        return len(sizes), float(np.median(sizes)) if len(sizes) else 0.0, float((light > 127).sum() / max(1, lit)), lit

    def take_shards(fit):
        """The take's F_SHARDS largest shards no longer or wider than `fit` px, as pieces of their own: each a bright
        piece of the fan (light over F_BRIGHT of 255) that touches no other, with F_RIM px of the take round it, and where its middle lies seen
        from the fan's point (px, degrees)."""
        light = np.asarray(fan.split()[3])
        lab, n = ndimage.label(light > F_BRIGHT)
        sizes = np.bincount(lab.ravel())
        sizes[0] = 0
        got = []
        boxes = ndimage.find_objects(lab)
        fits = [i for i in np.argsort(sizes)[::-1] if i and max(boxes[i - 1][0].stop - boxes[i - 1][0].start, boxes[i - 1][1].stop - boxes[i - 1][1].start) <= fit]
        for i in fits[:F_SHARDS]:
            ys, xs = np.nonzero(lab == i)
            x0, y0, x1, y1 = max(0, xs.min() - F_RIM), max(0, ys.min() - F_RIM), min(fan.width, xs.max() + 1 + F_RIM), min(fan.height, ys.max() + 1 + F_RIM)
            near = ndimage.gaussian_filter(ndimage.binary_dilation(lab[y0:y1, x0:x1] == i, iterations=F_RIM).astype(float), F_RIM / 2)
            c = np.asarray(fan.crop((x0, y0, x1, y1))).astype(float)
            c[..., 3] *= np.clip(near, 0, 1)
            mx, my = float(xs.mean()) + 0.5, float(ys.mean()) + 0.5 - fan.height / 2
            got.append((Image.fromarray(np.round(c).astype(np.uint8), 'RGBA'), math.hypot(mx, my), math.degrees(math.atan2(my, mx))))
        return sorted(got, key=lambda g: g[1])

    def shard_key(length, angle):
        """A WAY TRIED for a short cone and not kept: the near part of the fan (stage_key) thinned and, over it, the take's own shards that fit
        at their painted size, each brought in along its own line from the point (its angle squeezed as the fan
        is, turned by as much), the nearest first, spread evenly between the rider's body's round and the cone's
        end; then the cone's soft end and sides again (the sides' fade squared), so that nothing passes the rule."""
        under, unit = stage_key(length, angle)
        h = under.height
        out = Image.new('RGBA', under.size, (0, 0, 0, 0))
        got = take_shards(F_FIT * length * unit)
        assert len(got) == F_SHARDS, ('the take has too few shards of this size', len(got))
        dim = np.asarray(under).astype(float)
        dim[..., 3] = np.round(dim[..., 3] * F_UNDER)
        under = Image.fromarray(dim.astype(np.uint8), 'RGBA')
        k = angle / deg
        for n, (pc, r, th) in enumerate(got):
            rr = (body + (length - body) * (n + 0.5) / len(got) * F_REACH) * unit
            t2 = th * k
            turned = pc.rotate(-(t2 - th), Image.BICUBIC, expand=True)
            layer = Image.new('RGBA', under.size, (0, 0, 0, 0))
            layer.paste(turned, (round(rr * math.cos(math.radians(t2)) - turned.width / 2), round(h / 2 + rr * math.sin(math.radians(t2)) - turned.height / 2)))
            out.alpha_composite(layer)
        a = np.asarray(out).astype(float)
        r, th = polar(out.width, out.height, unit)
        # the sides' fade squared: a bright shard at the cone's side, made small, smears farther than the dim fan does
        a[..., 3] = np.round(a[..., 3] * np.clip((length - r) / (F_SOFT * length), 0, 1) * np.clip((angle / 2 - th) / F_SIDE, 0, 1) ** 2 * np.clip((r - body) / (body / 2), 0, 1))
        both = under.copy()
        both.alpha_composite(Image.fromarray(a.astype(np.uint8), 'RGBA'))
        return both, unit

    black = lambda p: Image.alpha_composite(Image.new('RGBA', p.size, (0, 0, 0, 255)), p).convert('RGB')  # noqa: E731
    keys = [(label, st, *stage_key(st[1], st[2])) for label, st in stages]
    unit = keys[0][3]
    tried_key = shard_key(keys[0][1][1], keys[0][1][2])[0]
    for i in range(len(keys)):
        for j in range(i + 1, len(keys)):
            assert keys[i][2].size != keys[j][2].size, ('two stages\' keys are one size', i, j)
    top_label, top_st, top_key, _ = keys[-1]
    whole_tk = F_TICKS[1]
    assert gust(F_TICKS[0])[1] < 1 and gust(whole_tk)[1] == 1 and gust(whole_tk)[2] == 0 and gust(F_TICKS[2])[2] > 0, 'the three moments are not: on its way, whole, its near part gone'
    show_k = 520 / top_key.width
    rows = [row('DUSK KNIGHT: THE KEYS OF THE FROST LINE\'S BREATH, BY SCRIPT FROM TAKE 1, NOTHING CUT: THE THREE CONES OF THE DATA AT ONE PAINTED SIZE, THREE MOMENTS OF A GUST, LAID THIN. With bodies in the cone, on the palest and the darkest land\'s floor, and once with the bodies\' ice.', size=40),
            row(f'THE PICTURE: assets-src/fx-frost/original/t1_frost.png (GENERATED, gpt_image_2_6_flare; the tool\'s file, bytes untouched; A WORKING PICTURE: Brandon has not seen it). THE KEYS ARE MADE IN MEMORY by this script (no file but this sheet; no pack, no painter). '
                f'ONE SIZE: the take\'s painted size is the size at which the whole fan is as long as the longest cone of the data ({longest} L); a stage\'s key is THE NEAR PART of the fan to that stage\'s own length, not the whole fan made small, squeezed across from the take\'s {deg:.0f} degrees to the stage\'s angle '
                f'(the three rows of game-plan/BALANCE-build.md l.155 to l.157, read from src/data: ' + ', '.join(f'{st[1]} L and {st[2]} degrees' for _, st in stages) + f'). Its far end fades over {F_SOFT} of the length, its sides over {F_SIDE:.0f} degrees inside the cone; nothing is laid within the rider\'s body\'s round ({body} L, rider_body_radius_L). '
                f'LAID THIN: the paint\'s opacity is its light raised to {F_MIST} (the mist thinned more than the shards), at the most {F_THIN}. A GUST over the shown life of a shape of one tick ({life} ticks, w_lance_hit_s, read by name): the front runs from {F_FROM} of the length to the whole by {F_OUT} of the life; '
                f'from {F_TAIL} of it the near part goes (to {F_GONE} of the length at the end) and the breath thins by {F_FADE}. All these shares are picks of this sheet; none is built. LAID OVER THE STILL, so over the bodies: the worst case for reading a body. THE TREE of the stills: {TREE}.', size=24),
            row(f'(1) WHAT THE BREATH IS: the approved FX4-6 has tall crystals standing about the struck bodies. In the game as it will stand those crystals are THE FREEZE\'S ICE ON THE BODIES, which the bodies\' painter builds as crystals (offer B; ruled by the manager in Brandon\'s place, Dec 4, 2026, 8:25 AM MT, STATED by the lead); '
                f'THIS BREATH IS THE SPRAY BETWEEN THEM. The keys on black (their light is their alpha), all at one scale, not the game\'s size: the three stages whole; then the third stage {", ".join(f"+{tk}" for tk in F_TICKS)} ticks after it was laid.',
                [cell(fit(black(k), max(1, round(k.width * show_k))), label) for label, _, k, _ in keys] + [cell(fit(ref, 560), 'FX4-6 (approved): the measure of the look')], gap=12, size=24),
            row('', [cell(fit(black(moment(top_key, unit, top_st[1], tk)), 520), f'{top_label}, +{tk}: front {gust(tk)[1]:.2f}, near part gone {gust(tk)[2]:.2f}, opacity {gust(tk)[3]:.2f}') for tk in F_TICKS], gap=12, size=24)]
    numbers = {'unit': unit, 'life': life, 'take degrees': deg}
    three = [moment(top_key, unit, top_st[1], tk) for tk in F_TICKS]
    for i, j in ((0, 1), (1, 2), (0, 2)):
        assert change(three[i], three[j]).sum() > 0 or np.abs(np.asarray(three[i]).astype(int) - np.asarray(three[j]).astype(int)).sum() > 0, ('two moments are one picture', i, j)

    # (4) and (5): the first stage two ways, and where the breath leaves him; the calm tick, the knight facing right
    s, base, _ = still(CALM_W, CALM_TICK, 'wide')
    kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
    label1, st1, key1, _ = keys[0]
    small_key, small_unit = stage_key(st1[1], st1[2], st1[1])
    near = laid(base, moment(key1, unit, st1[1], whole_tk), unit, kx, ky, ppl, 0)
    tried = laid(base, moment(tried_key, unit, st1[1], whole_tk), unit, kx, ky, ppl, 0)
    small = laid(base, moment(small_key, small_unit, st1[1], whole_tk), small_unit, kx, ky, ppl, 0)
    _, far_n, near_n, _ = measure(base, near, kx, ky, ppl, st1[1], st1[2], 0, 'stage 1, the key')
    measure(base, tried, kx, ky, ppl, st1[1], st1[2], 0, 'stage 1, shards laid over')
    measure(base, small, kx, ky, ppl, st1[1], st1[2], 0, 'stage 1, the whole fan small')
    unlike = [int((change(x, y).max(axis=2) > 0).sum()) for x, y in ((small, near), (near, tried), (small, tried))]
    assert all(u > 0 for u in unlike), ('two ways of the first stage are one picture', unlike)
    ways = (('THE WHOLE FAN MADE SMALL', moment(small_key, small_unit, st1[1], whole_tk), small_unit, small), ('THE KEY: the near part at the painted size', moment(key1, unit, st1[1], whole_tk), unit, near),
            ('TRIED, NOT KEPT: the near part thinned, ' + str(F_SHARDS) + ' of the take\'s shards over it', moment(tried_key, unit, st1[1], whole_tk), unit, tried))
    counted = []
    for word, img, un, _ in ways:
        n, mid, bright, lit = shards(img, un, ppl)
        counted.append(f'{word}: {n} pieces, the middle one {mid:.0f} px, the largest {shards.largest:.0f} px, {bright * 100:.0f} percent of its {lit} lit px bright')
    said4 = (f'the three stills differ each from each ({unlike[0]}, {unlike[1]}, {unlike[2]} px). On black at this size, the bright pieces (light over half, 4 px or more, each apart from the next): ' + '; '.join(counted))
    numbers['first stage'] = said4
    cx, cy = round(kx + st1[1] * ppl / 2), round(ky)
    rows.append(row(f'(4) THE FIRST STAGE ({st1[1]} L, {st1[1] * ppl:.0f} px long in the wide window, {st1[2]} degrees), THREE WAYS, the calm tick ({CALM_TICK}), the knight on grass facing right, the breath whole (+{whole_tk}): the whole fan made small (as the look\'s sheet had it); THE KEY, the near part of the fan at its painted size; '
                    f'and a way TRIED AND NOT KEPT: that near part thinned to {F_UNDER} and, over it, {F_SHARDS} of the take\'s own shards at their painted size (the largest that are no longer than {F_FIT} of the cone), each brought in along its own line from the point and spread to the cone\'s end. MEASURED: {said4}. Upper row: 100 percent, the game\'s size. Lower row: 300 percent (enlarged).',
                    [cell(about(o, cx, cy, 260, 200), word.split(':')[0]) for word, _, _, o in ways], gap=12, size=22))
    rows.append(row('', [cell(about(o, cx, cy, 200, 150), word.split(':')[0] + ', at 300 percent', 3) for word, _, _, o in ways], gap=12, size=22))
    numbers['point'] = f'the nearest pixel the breath changes lies {near_n:.0f} px from the knight\'s place (his body\'s round: {body * ppl:.0f} px); the farthest {far_n:.0f} px (the cone: {st1[1] * ppl:.0f})'
    rows.append(row(f'(5) WHERE IT LEAVES HIM. FX4-6 lets the frost leave the knight at his lance\'s point. No part of the tree says where the lance\'s point is in each facing (asked of the knight\'s painter in one line for kit/REQUESTS.md). UNTIL THEN, MY PICK, as laid on this whole sheet: the cone is the rules\' own, from the knight\'s place along his aim, '
                    f'and the paint begins at the edge of his body\'s round on that line, so that the picture is as long and as wide as the rule and nothing lies on him. MEASURED on the still above: {numbers["point"]}. With the point given, the first shards are laid from it; the cone stays the rules\'.',
                    [cell(about(near, round(kx + 40), round(ky), 240, 150), 'THE KEY at the knight, at 300 percent (enlarged)', 3)], gap=12, size=22))

    # (2) bodies inside the cone: the real rides, a crowd; aimed where the most bodies stand
    crowd = ((os.path.join(ROT, 'wide-dark-off'), 'wide', 'WIDE 1920x1080', [c for c in CASES if c[0] == 'wide-dark'][0][3] + 1),
             (os.path.join(ROT, 'up-dark-off'), 'phoneUpright', 'UPRIGHT PHONE 1179x2556', [c for c in CASES if c[0] == 'up-dark'][0][3] + 8))
    for folder, window, title, tick in crowd:
        s, base, _ = still(folder, tick, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        aim = aim_of(s, kx, ky, ppl, top_st[1], top_st[2])
        cells, said = [], []
        cx, cy = round(kx + math.cos(math.radians(aim)) * top_st[1] * ppl / 2), round(ky + math.sin(math.radians(aim)) * top_st[1] * ppl / 2)
        cw = min(560, round(top_st[1] * ppl * 1.5))
        cells.append(cell(about(base, cx, cy, cw, cw), 'THE RIDE AS IT IS'))
        for tk in F_TICKS:
            out = laid(base, moment(top_key, unit, top_st[1], tk), unit, kx, ky, ppl, aim)
            d, far, near_px, past = measure(base, out, kx, ky, ppl, top_st[1], top_st[2], aim, (window, tk))
            inside = in_cone(s, kx, ky, ppl, top_st[1], top_st[2], aim)
            assert len(inside) > 0, (window, 'no body stands in the cone')
            mean_share, most_share, mean_change = cover(d, inside)
            said.append(f'+{tk}: reach {far:.0f} px (the cone {top_st[1] * ppl:.0f}), past its sides {past:.1f} px, nearest {near_px:.0f}; on the squares of the {len(inside)} bodies in the cone the paint changes {mean_share * 100:.0f} percent of the pixels by more than {F_SEEN} of 255 (the most covered body {most_share * 100:.0f} percent), the mean change {mean_change:.0f} of 255')
            cells.append(cell(about(out, cx, cy, cw, cw), f'{top_label}, +{tk}'))
            if tk == whole_tk:
                whole_out = out
        numbers[window] = said
        rows.append(row(f'(2) BODIES IN THE CONE: {title}, {ppl:.1f} px a L, tick {tick} of the ride as recorded; the third stage ({top_st[1]} L, {top_st[2]} degrees) aimed by this script at {aim} degrees, where the most bodies stand ({len(in_cone(s, kx, ky, ppl, top_st[1], top_st[2], aim))}; the rules aim it by his facing; the ride carries no frost line and no body is chilled here). '
                        f'MEASURED on the laid stills: ' + '; '.join(said) + '. 100 percent, the game\'s size.', cells, gap=12, size=22))
        o1 = laid(base, moment(key1, unit, st1[1], whole_tk), unit, kx, ky, ppl, aim)
        measure(base, o1, kx, ky, ppl, st1[1], st1[2], aim, (window, 'stage 1'))
        thin = laid(base, moment(top_key, unit, top_st[1], whole_tk, F_OFFER), unit, kx, ky, ppl, aim)
        dt = measure(base, thin, kx, ky, ppl, top_st[1], top_st[2], aim, (window, 'the offer'))[0]
        assert (change(thin, whole_out).max(axis=2) > 0).any(), (window, 'the offer equals the breath as it is')
        t_mean, t_most, t_change = cover(dt, in_cone(s, kx, ky, ppl, top_st[1], top_st[2], aim))
        numbers[window + ' offer'] = f'at the most {F_OFFER} in place of {F_THIN}: on the squares of the bodies in the cone the paint changes {t_mean * 100:.0f} percent of the pixels by more than {F_SEEN} of 255 (the most covered body {t_most * 100:.0f} percent), the mean change {t_change:.0f} of 255'
        rows.append(row(f'{title}: the same crowd, the breath whole (+{whole_tk}), at 200 percent (enlarged: not the game\'s size): the ride as it is, the third stage, the first stage. AN OFFER, lower row: the third stage ' + numbers[window + ' offer'] + '; the two stills differ (MEASURED).',
                        [cell(about(base, cx, cy, 380, 300), 'THE RIDE AS IT IS, at 200 percent', 2), cell(about(whole_out, cx, cy, 380, 300), f'{top_label}, at 200 percent', 2), cell(about(o1, cx, cy, 380, 300), f'{label1}, at 200 percent', 2)], gap=12, size=22))
        rows.append(row('', [cell(about(thin, cx, cy, cw, cw), f'THE OFFER: at the most {F_OFFER}, +{whole_tk}'), cell(about(thin, cx, cy, 380, 300), f'THE OFFER, at 200 percent', 2)], gap=12, size=22))

    # (3) over a cut of the palest and of the darkest land's floor
    for window, folder, title in (('wide', CALM_W, 'WIDE'), ('phoneUpright', CALM_U, 'UPRIGHT PHONE')):
        ppl = still(folder, CALM_TICK, window)[0]['pxPerL']
        cells, said = [], []
        for floor, word in (('palest', 'THE PALEST FLOOR'), ('darkest', 'THE DARKEST FLOOR')):
            cut, f = land_floor(floor, window, ppl, FLOOR_L)
            kx, ky = cut.width * 0.2, cut.height / 2
            for label, st, key, _ in (keys[-1], keys[0]):
                out = laid(cut, moment(key, unit, st[1], whole_tk), unit, kx, ky, ppl, 0)
                d, far, _, _ = measure(cut, out, kx, ky, ppl, st[1], st[2], 0, (window, floor, label))
                ch = d > 0
                B, A = np.asarray(cut).astype(float), np.asarray(out).astype(float)
                said.append(f'{word} ({f["land"]}), {label}: over the {int(ch.sum())} px the breath changes, the floor\'s mean light {B[ch].mean():.0f} of 255, with the breath {A[ch].mean():.0f}; the mean change {d[ch].mean():.0f}; {float((d[ch] > F_SEEN).mean()) * 100:.0f} percent of them change by more than {F_SEEN}')
                cells.append(cell(out, f'{word} ({f["land"]}): {label}'))
        numbers['floors ' + window] = said
        rows.append(row(f'(3) OVER THE PALEST AND THE DARKEST LAND\'S FLOOR, {title}, {ppl:.1f} px a L: cuts {FLOOR_L} L a side of the approved land pictures (land and place STATED by the bodies\' painter, {RIM} of {BODIES_TREE}: as the bodies\' ice sheet has them). NOT STILLS OF THE GAME: these lands are not built; no knight, no body. The breath whole (+{whole_tk}). '
                        f'MEASURED on the laid pictures: ' + '; '.join(said) + '. 100 percent, the game\'s size.', cells, gap=12, size=22))

    # (1) once with the bodies' ice: bodies the dev page holds as frozen, in a tree that carries the bodies' ice
    if ICE:
        for sub, window, title in (('wide', 'wide', 'WIDE 1920x1080'), ('up', 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
            f = facts_of(os.path.join(ICE, sub))
            s = [x for x in f['stills'] if x['mode'] == 'painted' and x['window'] == window][-1]
            base = Image.open(os.path.join(ICE, sub, os.path.basename(s['file']))).convert('RGB')
            held = [b for b in s['inView'] if b['id'] in s['stun']['ids']]
            assert len(held) == len(s['stun']['ids']) > 0, (window, 'the held bodies are not all in view')
            kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
            only = {**s, 'inView': held}
            aim = aim_of(only, kx, ky, ppl, top_st[1], top_st[2])
            got = in_cone(only, kx, ky, ppl, top_st[1], top_st[2], aim)
            assert len(got) > 0, (window, 'no held body stands in the cone')
            out = laid(base, moment(top_key, unit, top_st[1], whole_tk), unit, kx, ky, ppl, aim)
            d, far, _, past = measure(base, out, kx, ky, ppl, top_st[1], top_st[2], aim, (window, 'ice'))
            mean_share, most_share, mean_change = cover(d, got)
            said = f'{len(got)} of the {len(held)} held bodies stand in the cone (aimed at {aim} degrees, where the most of them stand); on their squares the paint changes {mean_share * 100:.0f} percent of the pixels by more than {F_SEEN} of 255 (the most covered {most_share * 100:.0f} percent), the mean change {mean_change:.0f}; reach {far:.0f} px'
            numbers['ice ' + window] = said
            cx, cy = round(kx + math.cos(math.radians(aim)) * top_st[1] * ppl / 2), round(ky + math.sin(math.radians(aim)) * top_st[1] * ppl / 2)
            cw = min(520, round(top_st[1] * ppl * 1.4))
            rows.append(row(f'(1) BOTH TOGETHER, ONCE: {title}, {ppl:.1f} px a L, tick {s["tick"]}. THE ICE IS THE BODIES\' PAINTER\'S AS BUILT (the crystals), drawn by the game in a scratch tree, never pushed: {ICE_TREE}; the {len(held)} living bodies nearest the knight are shown to the scene as held, in a copy of the state, by the dev page ({s["stun"]["by"]}). '
                            f'THE BREATH is laid by this script over that still (the third stage, whole). MEASURED: {said}. Left pair: 100 percent, the game\'s size. Right: 200 percent (enlarged).',
                            [cell(about(base, cx, cy, cw, cw), 'THE ICE ALONE, as the game draws it'), cell(about(out, cx, cy, cw, cw), 'THE ICE AND THE BREATH'), cell(about(out, cx, cy, 330, 330), 'THE ICE AND THE BREATH, at 200 percent', 2)], gap=12, size=22))
    w = words('frostkeys')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-frost', 'proof'), 'Dusk Knight - The keys of the frost breath by script the three cones at one painted size three moments of a gust laid thin with bodies in the cone on the palest and darkest floor and with the bodies ice 100 200 and 300 percent')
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


def pulse_master():
    """Take 1 of the pulse as paint by its light, mended at no turn, made round (each way by its own measure), its
    middle in the middle of a square. With half the square's side and the brightest round's radius in it, in px."""
    raw = Image.open(os.path.join(HERE, '..', 'fx-pulse', 'original', 't1_pulse.png'))
    piece = by_light(raw)
    a = np.asarray(piece.split()[3]).astype(float)
    ys, xs = np.nonzero(a > 40)
    cx, cy = (xs.min() + xs.max() + 1) / 2, (ys.min() + ys.max() + 1) / 2
    big_r = max(raw.size) / 2
    rx, ry = round_of(a, cx, cy, 40, big_r, (160, 20)), round_of(a, cx, cy, 40, big_r, (70, 110))
    big = max(rx, ry)
    m = mended(piece, cx, cy, rx, ry, 0).resize((round(raw.width * big / rx), round(raw.height * big / ry)), Image.LANCZOS)
    half = int(np.ceil(big * (1 + FEATHER))) + 4
    master = Image.new('RGBA', (2 * half, 2 * half), (0, 0, 0, 0))
    master.alpha_composite(m, (round(half - cx * big / rx), round(half - cy * big / ry)))
    return master, half, big


def pulse_crescents(master, half):
    """The master's crescents, each as (the piece cut to what is painted, its box in the master), from its own part of the round."""
    ma = np.asarray(master.split()[3])
    my, mx = np.nonzero(ma > 8)
    part = 360.0 / CRESCENTS
    which = ((np.degrees(np.arctan2(my - half, mx - half)) % 360) // part).astype(int)
    out = []
    for q in range(CRESCENTS):
        sel = which == q
        assert sel.any(), q
        box = (int(mx[sel].min()), int(my[sel].min()), int(mx[sel].max()) + 1, int(my[sel].max()) + 1)
        only = np.asarray(master).copy()
        yy, xx = np.mgrid[0:2 * half, 0:2 * half]
        only[((np.degrees(np.arctan2(yy - half, xx - half)) % 360) // part).astype(int) != q] = 0
        out.append((Image.fromarray(only, 'RGBA').crop(box), box))
    return out


def steel(im):
    """The offer, RULED (the lead, Dec 4, 2026, 9:21 AM MT): the paint's colour brought STEEL of the way to white."""
    c = np.asarray(im).astype(float)
    c[..., :3] += (255 - c[..., :3]) * STEEL
    return Image.fromarray(np.round(c).astype(np.uint8), 'RGBA')


def pulse_keys():
    master, half, big = pulse_master()
    radius = setting('mutation_steel_ironclad')[1]
    life = (round(setting('w_lance_hit_s') * 1000) * SETTINGS['sim_step_hz']['value'] + 999) // 1000   # index.ts, sunderLifeTicks: ticksOf(w_lance_hit_s), LR86
    start = share('export const FLASH', 'pulseFrom')
    keys = [k for k, _ in pulse_crescents(master, half)]
    for i in range(CRESCENTS):
        for j in range(i + 1, CRESCENTS):
            assert keys[i].size != keys[j].size or change(keys[i], keys[j]).sum() > 0, ('two keys are one picture', i, j)

    def blue_over_red(im):
        c = np.asarray(im).astype(float)
        w = c[..., 3]
        return float(((c[..., 2] - c[..., 0]) * w).sum() / max(1.0, w.sum()))
    offer = steel(master)
    b0, b1 = blue_over_red(master), blue_over_red(offer)
    assert b0 > 0 and abs(b1 - b0 * (1 - STEEL)) <= 1, ('the offer is not the paint brought half way to white', b0, b1)

    def state(tk):
        """The wave tk ticks after it was let off: its t, the front's share of the radius (as pulseOf runs it), its turn, its opacity."""
        t = tk / life
        u = 1 - t
        return t, start + (1 - start) * (1 - u * u * u), TURN * t, 1 - FADE * t * t * t

    def laid(base, kx, ky, ppl, tk, src=None):
        t, front, turn, alpha = state(tk)
        if t < LEFT_OUT or t >= 1:
            return base, front * radius * ppl
        want = front * radius * ppl
        p = (src or master).rotate(-turn, Image.BICUBIC)     # clockwise on the screen
        side = 2 * half * want / big
        return lay(base, p, kx - side / 2, ky - side / 2, side, side, alpha), want

    def measure(base, out, kx, ky, want, where):
        d = change(out, base).max(axis=2).astype(float)
        assert (d > 0).any(), (where, 'the still with the keys laid equals the still it was laid on')
        ys2, xs2 = np.nonzero(d > 0)
        r = np.hypot(xs2 - kx, ys2 - ky)
        beyond = int((r > want * (1 + FEATHER) + SMEAR).sum())
        assert beyond == 0, (where, 'the keys pass the front\'s round', beyond, float(r.max()), want)
        got = round_of(d, kx, ky, want * 0.5, want * 1.5)
        assert abs(got - want) <= 3, (where, 'the crescents do not lie on the radius', got, want)
        gaps = wedges(d, kx, ky, want)
        assert len(gaps) == CRESCENTS, (where, 'the ring is not broken as said', gaps)
        return got, float(r.max()), float(r.min()), gaps

    black = lambda p: Image.alpha_composite(Image.new('RGBA', p.size, (0, 0, 0, 255)), p).convert('RGB')  # noqa: E731
    t0 = state(0)[0]
    assert t0 < LEFT_OUT <= state(PULSE_TICKS[0])[0], 'the first tick shown is not the first the wave is laid on'
    rows = [row('DUSK KNIGHT: THE KEYS OF THE STEEL LINE\'S PULSE, BY SCRIPT FROM TAKE 1 WITH ITS TWO MENDS, NOTHING CUT: THE CRESCENTS AS PIECES, TURNED BY THE WAVE\'S OWN TIME, THE FIRST TENTH OF THE WAVE LEFT OUT. With one moment where the wave strikes bodies, and the lead\'s offer: the blue taken down by half toward steel white.', size=40),
            row(f'THE PICTURE: assets-src/fx-pulse/original/t1_pulse.png (GENERATED, gpt_image_2_6_flare; the tool\'s file, bytes untouched; A WORKING PICTURE: Brandon has not seen it). THE KEYS ARE MADE IN MEMORY by this script (no file but this sheet; no pack, no painter): take 1 made round, mended as the sheet before had it '
                f'(nothing beyond {FEATHER} of the radius past its brightest round; {CRESCENTS} crescents, {GAP} of each one\'s part of the round empty), then each crescent cut out as a piece of its own, from its own part of the ring. '
                f'LAID BY THIS SCRIPT AS A PAINTER WOULD LAY THEM: the pieces turned about the knight\'s place, clockwise, {TURN:.0f} degrees over the wave\'s shown life; the front run out as the built pulseOf runs it (from FLASH.pulseFrom, {start}, of the rules\' radius, fast at first, whole at the end; '
                f'the radius: Ironclad\'s pulse, {radius} L, game-plan/BALANCE-build.md l.148, read from src/data); the shown life of a shape of one tick, {life} ticks (w_lance_hit_s, read by name, as index.ts has it); NOTHING LAID while the wave\'s t is under {LEFT_OUT}: on the tick it is let off; '
                f'the opacity 1 less {FADE} of the cube of t, so that the wave is still seen where it is whole. The turn, the first tenth and the opacity are picks of this sheet; none is built. THE TREE of the stills: {TREE}. A closed loop and glow on the floor are danger\'s alone (game-plan/LEAD-RULINGS.md l.377).', size=24),
            row(f'THE KEYS on black (their light is their alpha): the {CRESCENTS} crescents, each a piece of its own, and the {CRESCENTS} set round as the painter lays them at no turn; then THE OFFER, the same with the paint brought {STEEL} of the way to white. MEASURED on the keys: the paint\'s blue over its red, weighed by its light, is {b0:.0f} of 255 as it is and {b1:.0f} in the offer. Not at the game\'s size.',
                [cell(fit(black(k), round(k.width * 300 / max(k.size))), f'KEY {i + 1}') for i, k in enumerate(keys)] + [cell(fit(black(master), 420), 'THE SET, AS IT IS'), cell(fit(black(offer), 420), 'THE OFFER: half toward steel white')], gap=12, size=24)]
    numbers = {'keys': [k.size for k in keys], 'blue over red': [b0, b1], 'life': life}
    # 1. the wave alone, on grass, a calm tick
    for folder, window, title in ((CALM_W, 'wide', 'WIDE 1920x1080'), (CALM_U, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        s, base, _ = still(folder, CALM_TICK, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        nothing, _ = laid(base, kx, ky, ppl, 0)
        assert change(nothing, base).sum() == 0, 'the tick the wave is let off lays something'
        cells, said, starts = [], [], []
        for tk in PULSE_TICKS:
            out, want = laid(base, kx, ky, ppl, tk)
            got, far, near, gaps = measure(base, out, kx, ky, want, (window, tk))
            starts.append(gaps[0][0])
            t, front, turn, alpha = state(tk)
            said.append(f'+{tk} (t {t:.2f}, the front at {front:.2f}, turned {turn:.0f} degrees, opacity {alpha:.2f}): the crescents\' brightest round {got:.0f} px from the knight\'s place ({want:.0f} wanted), the nearest pixel changed {near:.0f} px from it and the farthest {far:.0f} ({far - radius * ppl:+.0f} px against the rules\' radius of {radius * ppl:.0f}), '
                        f'{len(gaps)} empty wedges of {", ".join(str(g[1]) for g in gaps)} degrees, the first from {gaps[0][0]}')
            cells.append((about(out, round(kx), round(ky), 440, 440), f'+{tk} ticks: the front at {front:.2f}'))
        assert len(set(starts)) == len(starts), (window, 'the crescents do not turn', starts)
        numbers[window] = said
        rows.append(row(f'{title}, {ppl:.1f} px a L, a calm tick ({CALM_TICK}) of the judged ride as recorded, the knight on grass; 100 percent, the game\'s size; right, the last at 200 percent (enlarged). The rider\'s body is {setting("rider_body_radius_L")} L, {setting("rider_body_radius_L") * ppl:.0f} px, about his place. MEASURED on the laid stills: on the tick the pulse is let off (t 0) the laid still equals its base, 0 px changed; ' + '; '.join(said) + '.',
                        [cell(c, t) for c, t in cells] + [cell(cells[-1][0], f'+{PULSE_TICKS[-1]}, at 200 percent', 2)], gap=12, size=22))
    # 2. the wave where bodies stand inside its radius: the real ride, the upright phone
    key, title, window, death = [c for c in CASES if c[0] == 'up-dark'][0]
    cells, said = [], []
    for tk in PULSE_TICKS[1:]:
        s, base, _ = still(os.path.join(ROT, f'{key}-off'), death + 1 + tk, window)
        kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
        inside = [b for b in s['inView'] if np.hypot(b['px'] - kx, b['py'] - ky) <= radius * ppl]
        assert len(inside) > 0, (tk, 'no body stands inside the pulse\'s radius')
        out, want = laid(base, kx, ky, ppl, tk)
        d = change(out, base).max(axis=2)
        assert (d > 0).any(), tk
        on = sum(1 for b in inside if d[max(0, round(b['py'] - b['rPx'])):round(b['py'] + b['rPx']) + 1, max(0, round(b['px'] - b['rPx'])):round(b['px'] + b['rPx']) + 1].any())
        t, front, turn, alpha = state(tk)
        said.append(f'tick {death + 1 + tk} (+{tk}, the front at {front:.2f}): {len(inside)} bodies stand with their middle inside the rules\' radius ({radius * ppl:.0f} px), the crescents\' paint lies on the square of {on} of them')
        cells.append((about(base, round(kx), round(ky), 440, 440), f'tick {death + 1 + tk}, the ride as it is'))
        cells.append((about(out, round(kx), round(ky), 440, 440), f'+{tk}: the front at {front:.2f}'))
    numbers['strike'] = said
    rows.append(row(f'THE WAVE WHERE BODIES STAND INSIDE ITS RADIUS: {title.split(",")[0]}, the judged ride as recorded, a pulse taken as let off at tick {death + 1} (the ride carries no steel line: the crescents are laid by this script; the bodies stand where the ride has them and are NOT pushed here). MEASURED: ' + '; '.join(said) + '. '
                    f'THE GOLD HERE IS THE RIDE\'S OWN: the sparks on the bodies are the game\'s hit sparks of the knight\'s weapons of that tick, in both stills of a pair. STATED by the plan and the rules: the pulse "deals zero pulse damage" (game-plan/BALANCE-build.md l.148) and the rules push and strike nothing there (src/sim/weapons/mutation.ts l.316 to l.317), so THE PULSE LAYS NO HIT SPARK OF ITS OWN; '
                    f'it is let off by a hit ON THE RIDER, whose look is the marks\' painter\'s. Each pair: the ride as it is, then the same with the crescents laid; 100 percent, the game\'s size.',
                    [cell(c, t) for c, t in cells], gap=12, size=22))
    rows.append(row('The same two moments with the crescents laid, at 200 percent (enlarged: not the game\'s size).', [cell(cells[1][0], cells[1][1] + ', at 200 percent', 2), cell(cells[3][0], cells[3][1] + ', at 200 percent', 2)], gap=12, size=22))
    # 3. the offer: half toward steel white, beside the crescents as they are, on grass and on the darkest floor
    tk = PULSE_TICKS[1]
    s, grass, _ = still(CALM_W, CALM_TICK, 'wide')
    ppl = s['pxPerL']
    cases = [(f'ON GRASS: the wide window, the calm tick of the judged ride, {ppl:.1f} px a L', grass, s['knight'][0]['px'], s['knight'][0]['py'])]
    for floor, word in (('darkest', 'THE DARKEST FLOOR'), ('palest', 'THE PALEST FLOOR')):
        cut, f = land_floor(floor, 'wide', ppl, FLOOR_L)
        cases.append((f'ON {word} of the eight approved land pictures ({f["land"]}, a cut {FLOOR_L} L a side about ({f["place"][0]}, {f["place"][1]}) of the picture at this window\'s {ppl:.1f} px a L; land and place STATED by the bodies\' painter, {RIM} of {BODIES_TREE}: '
                      f'as the bodies\' ice sheet has them). NOT A STILL OF THE GAME: the land is not built; no knight, no body', cut, cut.width / 2, cut.height / 2))
    for where, base, kx, ky in cases:
        asis, want = laid(base, kx, ky, ppl, tk)
        off, _ = laid(base, kx, ky, ppl, tk, offer)
        differ = change(asis, off).sum(axis=2) > 0
        assert differ.any(), (where, 'the offer\'s still equals the still as it is')
        ch = change(asis, base).sum(axis=2) > 0
        assert ch.any(), where
        A, O, B = np.asarray(asis).astype(float), np.asarray(off).astype(float), np.asarray(base.convert('RGB')).astype(float)
        fl = float((B[..., 2] - B[..., 0])[ch].mean())
        ba, bo = float((A[..., 2] - A[..., 0])[ch].mean()) - fl, float((O[..., 2] - O[..., 0])[ch].mean()) - fl
        la, lo, lb = float(A[ch].mean()), float(O[ch].mean()), float(B[ch].mean())
        assert ba > bo, (where, 'the offer is no less blue on the floor', ba, bo)
        said = (f'the two pictures differ in {int(differ.sum())} px; over the pixels the crescents change, the floor\'s own blue over red is {fl:+.0f} of 255 and its mean light {lb:.0f} of 255; '
                f'the crescents as they are raise the blue over the red by {ba:.0f} and the light to {la:.0f}; the offer by {bo:.0f} and to {lo:.0f}')
        numbers[where.split(':')[0].split(' of the')[0]] = said
        side = min(400, base.width, base.height)
        rows.append(row(f'THE OFFER, {where}; +{tk} ticks. MEASURED on the laid pictures: {said}. Left pair: 100 percent, the game\'s size. Right pair: 200 percent (enlarged).',
                        [cell(about(asis, round(kx), round(ky), side, side), 'AS THEY ARE'), cell(about(off, round(kx), round(ky), side, side), 'THE OFFER: half toward steel white'),
                         cell(about(asis, round(kx), round(ky), 280, 280), 'AS THEY ARE, at 200 percent', 2), cell(about(off, round(kx), round(ky), 280, 280), 'THE OFFER, at 200 percent', 2)], gap=12, size=22))
    w = words('pulsekeys')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, '..', 'fx-pulse', 'proof'), 'Dusk Knight - The keys of the steel pulse by script the crescents as turning pieces the first tenth left out a moment with bodies in the wave and the blue by half toward steel white on the built floor 100 and 200 percent')
    print(json.dumps(numbers))


if __name__ == '__main__':
    for look in ASKED:
        {'rot': rot, 'rot2': lambda: rot(2), 'rotkeys': rot_keys, 'pulsekeys': pulse_keys, 'frostkeys': frost_keys, 'frost': frost, 'pulse': pulse, 'pulse2': pulse2}[look]()
