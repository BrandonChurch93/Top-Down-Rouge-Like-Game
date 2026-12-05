#!/usr/bin/env python3
"""A LOOK, ONE TAKE, NOTHING CUT: THE FROST LINE'S BREATH AS THE MOUNT'S BREATH (the manager's BUILD-56 (4), by the
lead's mails of Dec 4, 2026, 11:07 and 11:09 AM MT: "THE FROST BREATH IS THE MOUNT'S (MU6-1 to MU6-3): cold air
with fine ice leaving the muzzle. FX4-6 was the wrong measure. A new take, first as a look sheet beside MU6-1 and
MU6-3 ... on land 1's floor and on the palest floor, land 5, nothing cut before my yes"; BUILD-57, question 7, by
the lead's mail of 12:17 PM MT: "THE BREATH FOLLOWS THE PICTURE, RIGHT OR LEFT; no up and down ... the paint begins
at the muzzle, the hit shape stays the rule's, and the sheet says so").

    python3 assets-src/fx-frost/take2_proof.py <stills wide> <stills upright> "<the tree, in words>" [<refs>]

<stills ...>: a folder each of the still tool (src/world/effects/dev/still.mjs) with calm ticks of the built game,
one at least in which the knight rides to the right and one to the left (RIGHT and LEFT below name the ticks; which
way he rides in a still is READ BY EYE on the still, the facts of a still do not carry it). <refs>: the folder with
MU6-1.png, MU6-2.png, MU6-3.png read out of origin/main (references/approved/).

THE TAKE IS LAID BY THIS SCRIPT IN MEMORY OVER THE STILL; nothing is cut, kept or built. HOW IT IS LAID (the lead's
and the knight's painter's words of 11:17 to 11:32 AM MT): the paint BEGINS AT THE MUZZLE and its far end lies where
the rule's sector's far end lies, on the ground line of the knight's place: so it comes down from the muzzle's
height. THE HIT SHAPE STAYS THE RULE'S: a sector whose point is the knight's place, along the way he faces, its
length and its angle read by name from src/data (mutation_frost_frost_breath, _rime_horns, _winter_crown). THE
MUZZLE'S POINT is STATED by the knight's painter (MUZZLE: his measure on his ten keys of the horse, in L ahead of
and above the knight's place; read out of his branch); which key a still draws is UNKNOWN to this script, so the
mean of the six keys of the gallop is laid and the spread of the six is said on the sheet.

PROVED before the sheet is written (assert), MEASURED on the laid still itself as its change from the still it was
laid on: every laid still differs from its base; the paint's point lies on the muzzle's point and its far end on the
sector's far end, the two offsets said in px (0 wanted) and each at the most PLACE; the left lay is not the right
lay; the thinned lay differs from the whole one.
"""
import io, json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(HERE, '..', 'fx-rot'))
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, row, setting, fit, on_grey, finish  # noqa: E402

WIDE, UP, TREE = os.path.abspath(sys.argv[1]), os.path.abspath(sys.argv[2]), sys.argv[3]
REF = sys.argv[4] if len(sys.argv) > 4 else '/tmp/ref'
MUZZLE_TREE = 'origin/agent/world-rider-24'
MUZZLE = 'assets-src/mount-destrier/proof/muzzle.json'
GALLOP = 'horse-gallop'    # the keys of the horse whose name begins so are the ones a riding knight is drawn with
# which way the knight rides in each still: READ BY EYE on the stills (the facts of a still do not carry it)
RIGHT = {'wide': 18300, 'phoneUpright': 18300}
LEFT = {'wide': None, 'phoneUpright': 18330}
STAGES = (('FROST BREATH (stage 1)', 'mutation_frost_frost_breath'), ('RIME HORNS (stage 2)', 'mutation_frost_rime_horns'), ('WINTER CROWN (stage 3)', 'mutation_frost_winter_crown'))
THIN = 0.45          # the working number over a crowd (the lead, 9:21 and 11:07 AM MT: "0.45 over a crowd stands as the working number")
SEEN = 24            # of 765: a pixel whose three channels changed by more than this in sum counts as painted
PLACE = 4            # px: a place holds within this (the take's point is a hair thin: its first pixels change less than SEEN)
CELL = 394           # px: a cell of the sheet is at the most this wide, so that six stand in a row
FAN = 1 / 3          # the offer by script: two more plumes, turned this share of the sector's angle to each side
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'
MARK = (255, 255, 255)   # the sheet's own marks: white, never the danger colour


def show(ref):
    return subprocess.run(['git', 'show', ref], cwd=ROOT, capture_output=True, check=True).stdout


def muzzle():
    """The muzzle's point in L ahead of and above the knight's place, facing right: the mean of the gallop's keys, and their spread. STATED by the knight's painter."""
    keys = [k for k in json.loads(show(f'{MUZZLE_TREE}:{MUZZLE}'))['keys'] if str(k.get('key', k.get('name', ''))).startswith(GALLOP)]
    pts = np.array([k['fromRiderL'] for k in keys], float)   # x ahead, y down (his words: "y down"): above is -y
    assert len(pts) >= 2 and (pts[:, 0] > 0).all() and (pts[:, 1] < 0).all(), ('the muzzle is not ahead of and above the knight\'s place', pts)
    return float(pts[:, 0].mean()), float(-pts[:, 1].mean()), (float(pts[:, 0].min()), float(pts[:, 0].max()), float(-pts[:, 1].max()), float(-pts[:, 1].min())), len(pts)


def plumes(take):
    """The take's three plumes, small to large, each cropped to what is painted, with its point (the middle of its paint in its first columns) and its length."""
    out = []
    for p in L.rot_pieces(take):   # parted at the two widest clear runs of columns, as the rot's take is
        a = np.asarray(p.split()[3]) > 40
        near = np.nonzero(a[:, :12].any(axis=1))[0]
        out.append((p, float(near.mean())))
    assert out[0][0].width < out[1][0].width < out[2][0].width, 'the plumes are not small, middle, large from the left'
    return out


def overlay(piece, ya, ppl, start, ends, side):
    """A clear square about the knight's place with the plume laid from `start` to each of `ends` (L, x ahead, y
    down, about the knight's place, facing right): scaled so that its length is the way between the two, turned
    about its point; mirrored for the left. Its middle is the knight's place."""
    half = int(math.ceil((max(math.hypot(*e) for e in ends) + 1.5) * ppl))
    out = Image.new('RGBA', (2 * half + 1, 2 * half + 1), (0, 0, 0, 0))
    for end in ends:
        dx, dy = (end[0] - start[0]) * ppl, (end[1] - start[1]) * ppl
        k = math.hypot(dx, dy) / piece.width
        p = piece.resize((max(1, round(piece.width * k)), max(1, round(piece.height * k))), Image.LANCZOS)
        one = Image.new('RGBA', out.size, (0, 0, 0, 0))
        mx, my = half + start[0] * ppl, half + start[1] * ppl
        one.paste(p, (round(mx), round(my - ya * k)))
        one = one.rotate(-math.degrees(math.atan2(dy, dx)), resample=Image.BICUBIC, center=(mx, my))
        out.alpha_composite(one)
    return out.transpose(Image.FLIP_LEFT_RIGHT) if side < 0 else out


def laid(base, over, kx, ky, alpha=1.0):
    o = over
    if alpha < 1:
        o = over.copy()
        o.putalpha(over.split()[3].point(lambda v: round(v * alpha)))
    out = base.convert('RGBA')
    layer = Image.new('RGBA', out.size, (0, 0, 0, 0))
    layer.paste(o, (round(kx) - over.width // 2, round(ky) - over.height // 2))
    out.alpha_composite(layer)
    return out.convert('RGB')


def measure(out, base, kx, ky, ppl, start, end, side):
    """On the laid still: the paint's first and last pixel along the line from the muzzle to the sector's far end, as offsets from the two (px; 0 wanted), and how wide it is across that line."""
    d = change(out, base).sum(axis=2) > SEEN
    assert d.any(), 'the still with the take laid equals the still it was laid on'
    ys, xs = np.nonzero(d)
    mx, my = kx + side * start[0] * ppl, ky + start[1] * ppl
    ex, ey = kx + side * end[0] * ppl, ky + end[1] * ppl
    n = math.hypot(ex - mx, ey - my)
    ux, uy = (ex - mx) / n, (ey - my) / n
    along = (xs - mx) * ux + (ys - my) * uy
    across = -(xs - mx) * uy + (ys - my) * ux
    return float(along.min()), float(along.max() - n), float(across.max() - across.min()), int(d.sum())


def marked(im, kx, ky, ppl, length, angle, start, side):
    """The sheet's own marks on a copy: the rule's sector (its point the knight's place), a cross on the knight's place and a ring on the muzzle's point."""
    out = im.copy()
    d = ImageDraw.Draw(out)
    r = length * ppl
    a = math.radians(angle) / 2
    mid = 0 if side > 0 else 180
    d.arc((kx - r, ky - r, kx + r, ky + r), mid - angle / 2, mid + angle / 2, fill=MARK, width=1)
    for s in (-1, 1):
        d.line((kx, ky, kx + side * r * math.cos(a), ky + s * r * math.sin(a)), fill=MARK, width=1)
    d.line((kx - 5, ky, kx + 5, ky), fill=MARK, width=1)
    d.line((kx, ky - 5, kx, ky + 5), fill=MARK, width=1)
    mx, my = kx + side * start[0] * ppl, ky + start[1] * ppl
    d.ellipse((mx - 4, my - 4, mx + 4, my + 4), outline=MARK, width=1)
    return out


def rows_of(label, cells, size=22, gap=4):
    """Rows of the sheet from a run of cells, as many to a row as fit; the label on the first."""
    out, line, used = [], [], gap
    for c in cells:
        if line and used + c.width + gap > L.R.W:
            out.append(line)
            line, used = [], gap
        line.append(c)
        used += c.width + gap
    out.append(line)
    return [row(label if i == 0 else 'The same, on.', r, gap=gap, size=size) for i, r in enumerate(out)]


def main():
    name = os.path.join(HERE, 'original', 't2_frost.png')
    take = Image.open(name)
    three = plumes(take)
    ahead, up, (a0, a1, u0, u1), nkeys = muzzle()
    start = (ahead, -up)
    stages = [(label, setting(key)[1], setting(key)[2], key) for label, key in STAGES]
    refs = [(n, Image.open(os.path.join(REF, n + '.png')).convert('RGB')) for n in ('MU6-1', 'MU6-2', 'MU6-3')]
    rows = [row('DUSK KNIGHT: A LOOK, ONE TAKE, NOTHING CUT: THE FROST LINE\'S BREATH AS THE MOUNT\'S BREATH, COLD AIR WITH FINE ICE LEAVING THE MUZZLE, TO THE APPROVED MU6-1 TO MU6-3; LAID RIGHT AND LEFT ON LAND 1\'S BUILT FLOOR AND ON THE PALEST FLOOR (LAND 5) AT THE GAME\'S SIZE.', size=40),
            row(f'THE TAKE: assets-src/fx-frost/original/t2_frost.png, {take.width}x{take.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved MU6-1, MU6-2, MU6-3, FX7-1 and LA5. A WORKING PICTURE: Brandon has not seen it. NOTHING IS CUT; the keys of 761280f3 ride until the lead\'s yes. '
                f'THE TREE of the stills: {TREE}. LAID BY THIS SCRIPT IN MEMORY OVER A STILL OF THE BUILT GAME (land 1) AND OVER A CUT OF LAND 5\'S APPROVED FLOOR PICTURE: it is not the build. HOW: the paint BEGINS AT THE MUZZLE and ends where the rule\'s sector ends, on the ground line of the knight\'s place, so it comes down from the muzzle\'s height; each plume at its own painted shape, scaled alone. '
                f'THE HIT SHAPE STAYS THE RULE\'S: a sector whose point is THE KNIGHT\'S PLACE along the way he faces, right or left (no up, no down: BUILD-57, question 7); its length and angle read by name from src/data: ' + '; '.join(f'{label} {length:g} L, {angle:g} degrees' for label, length, angle, _ in stages) + '. '
                f'THE MUZZLE, STATED by the knight\'s painter ({MUZZLE} of {MUZZLE_TREE}): the mean of his {nkeys} keys of the gallop, {ahead:.3f} L ahead of and {up:.3f} L above the knight\'s place (the six run from {a0:.3f} to {a1:.3f} ahead and {u0:.3f} to {u1:.3f} above); which key a still draws is UNKNOWN to this script. WHICH WAY HE RIDES in a still is READ BY EYE. '
                f'THE SMALL, THE MIDDLE AND THE LARGE PLUME of the take are laid for the line\'s three stages. ' + STATUS, size=24),
            row('THE TAKE WHOLE (on a mid grey; its ground is clear), and the measure of the look: the approved MU6-1, MU6-2 and MU6-3, the mount\'s frost breath (references/approved/). None at the game\'s size.',
                [cell(on_grey(take, 1000), 'THE TAKE, whole')] + [cell(fit(im, 440), f'{n} (approved)') for n, im in refs], gap=12, size=24)]
    numbers = {'muzzle': [ahead, up]}
    for folder, window, title in ((WIDE, 'wide', 'WIDE 1920x1080'), (UP, 'phoneUpright', 'UPRIGHT PHONE 1179x2556')):
        whole_cells, thin_cells, mark_cells, said = [], [], [], []
        ppl = None
        for side, ticks, way in ((1, RIGHT, 'RIGHT'), (-1, LEFT, 'LEFT')):
            if ticks[window] is None:
                continue
            s, base, _ = L.still(folder, ticks[window], window)
            kx, ky, ppl = s['knight'][0]['px'], s['knight'][0]['py'], s['pxPerL']
            cw, ch = min(round(4.6 * ppl), CELL), round(2.6 * ppl)
            mid = 1.6 if cw < CELL else 1.7   # a cell cut to CELL is moved on so that the far end of the longest sector stays in it
            for (label, length, angle, _), (piece, ya) in zip(stages, three):
                end = (length, 0.0)
                over = overlay(piece, ya, ppl, start, [end], side)
                out, thin = laid(base, over, kx, ky), laid(base, over, kx, ky, THIN)
                first, last, across, px = measure(out, base, kx, ky, ppl, start, end, side)
                assert abs(first) <= PLACE and abs(last) <= PLACE, (window, way, label, 'the paint does not run from the muzzle to the sector\'s far end', first, last)
                assert change(out, thin).any(), (window, way, label, 'the thinned lay equals the whole one')
                if side < 0:
                    assert change(out, laid(base, overlay(piece, ya, ppl, start, [end], 1), kx, ky)).any(), (window, label, 'the left lay is the right lay')
                chord = 2 * length * math.tan(math.radians(angle) / 2) * ppl
                said.append(f'{way}, {label}: the paint\'s point {first:+.1f} px from the muzzle\'s point and its far end {last:+.1f} px from the sector\'s far end along its line (0 wanted); {across:.0f} px across at its widest, the sector {chord:.0f} px across at its far end ({across / chord:.2f} of it)')
                cx, cy = round(kx + side * mid * ppl), round(ky - 0.2 * ppl)
                short = label.split(' (')[0]
                whole_cells.append(cell(about(out, cx, cy, cw, ch), f'{way}: {short}, as painted'))
                thin_cells.append(cell(about(thin, cx, cy, cw, ch), f'{way}: {short}, at {THIN:g}'))
                if label == stages[-1][0]:
                    mark_cells.append(cell(about(marked(out, kx, ky, ppl, length, angle, start, side), cx, cy, cw, ch), f'{way}: {short}, THE SHEET\'S MARKS'))
                    a = math.radians(angle) * FAN
                    fan = overlay(piece, ya, ppl, start, [(length * math.cos(a), -length * math.sin(a)), (length * math.cos(a), length * math.sin(a)), end], side)
                    f_out = laid(base, fan, kx, ky, THIN)
                    assert change(f_out, thin).any(), (window, way, 'the fanned lay equals the single one')
                    mark_cells.append(cell(about(f_out, cx, cy, cw, ch), f'{way}: AN OFFER: three plumes fanned, at {THIN:g}'))
                    mark_cells.append(cell(about(marked(f_out, kx, ky, ppl, length, angle, start, side), cx, cy, cw, ch), 'the offer, THE SHEET\'S MARKS'))
        numbers[window] = said
        rows += rows_of(f'{title}, LAND 1\'S BUILT FLOOR, {ppl:.1f} px a L; a calm tick of the stored ride as recorded. AS PAINTED (its whole opacity), over the floor and the bodies. MEASURED on the laid stills: ' + '; '.join(said) + '. 100 percent, the game\'s size.', whole_cells)
        rows += rows_of(f'{title}: the same, THE PAINT AT {THIN:g} OF ITS OPACITY: the working number over a crowd (inside a danger mark and round a drawn enemy shot it would be effect_in_mark_alpha, lower still). 100 percent.', thin_cells)
        rows += rows_of(f'{title}: WINTER CROWN WITH THE SHEET\'S OWN MARKS (white; no mark is of the game): the rule\'s sector, its point a cross on the knight\'s place; the muzzle\'s point a ring, where the paint begins. AND AN OFFER BY SCRIPT, no take: the same plume three times, one to the sector\'s far end and one turned {FAN:.2f} of its angle to each side, at {THIN:g}. 100 percent.', mark_cells)
        # THE PALEST FLOOR (land 5): a cut of the land's approved floor picture; no knight is laid: a cross where his place would be, a ring where the muzzle would be
        ground, f = L.land_floor('palest', window, ppl, L.FLOOR_L)
        kx, ky = round(1.2 * ppl), ground.height // 2
        pale, pale_said = [], []
        for (label, length, angle, _), (piece, ya) in zip(stages, three):
            over = overlay(piece, ya, ppl, start, [(length, 0.0)], 1)
            cw, ch = min(round(4.6 * ppl), CELL), round(2.6 * ppl)
            cx, cy = round(kx + (1.6 if cw < CELL else 1.7) * ppl), round(ky - 0.2 * ppl)
            short = label.split(' (')[0]
            for alpha, how in ((1.0, 'as painted'), (THIN, f'at {THIN:g}')):
                out = laid(ground, over, kx, ky, alpha)
                d = change(out, ground).sum(axis=2)
                assert (d > 0).any(), (window, label, how, 'the floor with the take laid equals the floor')
                pale_said.append(f'{short} {how}: {int((d > SEEN).sum())} px change by more than {SEEN} of 765, the mean change of those {float(d[d > SEEN].mean()) if (d > SEEN).any() else 0:.0f}')
                pale.append(cell(about(marked(out, kx, ky, ppl, 0.0001, 1, start, 1) if alpha == 1.0 else out, cx, cy, cw, ch), f'{short}, {how}'))
        numbers[window + ' palest'] = pale_said
        rows += rows_of(f'{title}, THE PALEST FLOOR OF THE EIGHT LANDS (land 5, {f["picture"].split("/")[-1]}; the place and the width of the picture STATED by the bodies\' painter), {ppl:.1f} px a L. A CUT OF THE APPROVED FLOOR PICTURE, NOT A STILL OF THE GAME; NO KNIGHT IS LAID: on the cells as painted a cross stands where his place would be and a ring where the muzzle would be. '
                        f'HOW MUCH OF IT IS SEEN, MEASURED as the change from the bare floor: ' + '; '.join(pale_said) + '. 100 percent.', pale)
    w = L.words('frost2')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - Look take 2 of the frost breath as the mount breath from the muzzle beside MU6-1 to MU6-3 laid right and left on land 1 built floor and on the palest floor at the game size nothing cut')
    print(json.dumps(numbers, indent=1))


if __name__ == '__main__':
    main()
