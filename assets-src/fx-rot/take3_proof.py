#!/usr/bin/env python3
"""A LOOK, TAKE 3 OF THE BLIGHT DEATH'S SPLASH (fx-rot): low, and as wide against its body as the approved FX5-6
shows it (the manager's BUILD-55, Dec 4, 2026, 9:44 AM MT, point 4), laid by this script over stills of the built
game at the game's size. NOTHING IS CUT, no pack and no painter reads the take.

    python3 assets-src/fx-rot/take3_proof.py <stills of the keys as built> "<the tree, in words>" [<approved pictures>]

<stills of the keys as built>: the folders of assets-src/fx-rot/keys_built_proof.py (the four deaths; `-ground`: the
stain and curls as built and no burst; `-whole`: the burst of take 2's keys as built).

WHAT IT READS, MEASURES AND PROVES before a sheet is written (it stops where a claim does not hold):
- ON THE APPROVED FX5-6, moment 2: how wide the pool lies against its body, for each of its two bodies: READ BY EYE
  (BODIES below), both readings drawn on the sheet so that they can be checked. STATED, not measured.
- ON EVERY LAID STILL, as the change from the still it was laid on: that it differs; the laid piece's width against
  the body's box, its height, how much of it lies outside the box and how far under the box's foot.
- That the take laid differs from the keys as built on the same tick.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageDraw
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import look_proof as L  # noqa: E402
from look_proof import about, cell, change, fit, lay, on_grey, row, share, still, finish  # noqa: E402

KEYS, TREE = os.path.abspath(sys.argv[1]), sys.argv[2]
REF = sys.argv[3] if len(sys.argv) > 3 else '/tmp/ref'
ROT_TICKS = (1, 4, 8, 15)
EDGE = 2
# READ BY EYE on references/approved/ FX5-6_m2 (1671x941), in the picture's pixels: each body's left and right side
# and its foot (the body with what it carries, without the slime that runs from it), and the left and right end of
# the pool it stands in (the outermost dark ripple). STATED, not measured by a program: a measure by colour was
# tried and does not part the pool from the grass (both are yellow-green; the pool's glow lies wide over the
# grass), so the two readings are DRAWN on the sheet, where they can be checked against the picture.
BODIES = (('the left body', 351, 690, 532, 216, 906), ('the right body', 941, 1280, 702, 725, 1479))
STATUS = 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.'


def pool_of(ref):
    """For each body of BODIES: its width, its pool's width and the one over the other, as read; and the picture with both drawn."""
    out, shown = [], ref.copy()
    d = ImageDraw.Draw(shown)
    for name, x0, x1, foot, left, right in BODIES:
        bw = x1 - x0
        out.append((name, bw, right - left, (right - left) / bw, left, right))
        d.rectangle((x0, foot - bw, x1, foot), outline=(255, 255, 255), width=3)
        y = foot + round(0.3 * bw)
        d.line((left, y, right, y), fill=(255, 255, 255), width=4)
        d.line((left, y - 14, left, y + 14), fill=(255, 255, 255), width=4)
        d.line((right, y - 14, right, y + 14), fill=(255, 255, 255), width=4)
    return out, shown


def widest_row(piece):
    """The row of a piece at which it is widest: where its pool lies on the ground (the middle of the widest rows)."""
    a = np.asarray(piece.split()[3]) > 8
    w = a.sum(axis=1)
    rows = np.nonzero(w >= w.max() * 0.97)[0]
    return float(rows.mean())


def main():
    take = Image.open(os.path.join(HERE, 'original', 't3_rot.png'))
    take2 = Image.open(os.path.join(HERE, 'original', 't2_rot.png'))
    assert take.mode == 'RGBA' and take.getpixel((2, 2))[3] == 0, 'the take has no clear ground'
    pieces = L.rot_pieces(take)
    names = ('BURSTING', 'WHOLE', 'SINKING')
    ref = Image.open(os.path.join(REF, 'FX5-6_m2.png')).convert('RGB')
    assert ref.size == (1671, 941), ref.size
    pools, shown = pool_of(ref)
    wide = sum(p[3] for p in pools) / len(pools)
    low, sag = share('const ROT_KEYS', 'lowUntil'), share('const ROT_KEYS', 'sagFrom')
    life_s, life = L.burst_ticks()
    widest = max(p.width for p in pieces)

    def at(m):
        t = m / life
        if t < low:
            return 0, 1.0, t
        if t < sag:
            return 1, 1.0, t
        u = (t - sag) / (1 - sag)
        return 2, max(0.0, 1 - u * u), t

    said_pool = '; '.join(f'{n}: the body {bw} px wide, its pool {pw} px (x {l} to {r}): {k:.2f} of its body' for n, bw, pw, k, l, r in pools)
    flat = [f'{names[i].lower()} {p.width}x{p.height} px as painted, {p.width / p.height:.1f} wide to 1 high' for i, p in enumerate(pieces)]
    rows = [row('DUSK KNIGHT: A LOOK, TAKE 3, NOTHING CUT: THE SPLASH AT A ROTTED BODY\'S DEATH, LOW AND AS WIDE AGAINST ITS BODY AS THE APPROVED FX5-6 SHOWS IT, LAID ON THE BUILT GAME\'S FLOOR AT THE GAME\'S SIZE.', size=40),
            row(f'THE TAKE: assets-src/fx-rot/original/t3_rot.png, {take.width}x{take.height}, GENERATED by generate_image with the model gpt_image_2_6_flare named in the call; the tool\'s file, bytes untouched. Passed in: the approved FX5-6 moments 1 to 3, FX5-5 and FX7-1. A WORKING PICTURE: Brandon has not seen it. '
                f'THE ORDER (the manager\'s BUILD-55, Dec 4, 9:44 AM MT): "the splash at a rotted body\'s death is low and as wide against its body as FX5-6 shows it (the painter measures it on the picture; about twice the width is my eye)"; no longer than the death, never the danger colour. '
                f'THREE PIECES OF ONE SPLASH at one scale: {"; ".join(flat)}. THE TREE of the stills: {TREE}. THE STILLS: the four deaths of the sheets before; each is the built game with the stain and the curls as built and NO burst. '
                f'LAID BY THIS SCRIPT IN MEMORY OVER THE STILL, nothing cut or kept: the widest piece {wide:.2f} widths of the dying body\'s box (the reading of the row below), the others at the same scale; each piece\'s middle on the box\'s middle and its widest row on the box\'s foot (the pool lies on the ground about the feet); '
                f'over the burst\'s shown life ({life_s} s, {life} ticks, read by name) as the built keys are laid: bursting until {low} of it, whole until {sag}, then sinking and thinning to nothing. '
                f'THE PIECE IS LAID OVER THE BODIES HERE; whether the pool lies under the dying body is a thing of the build. ' + STATUS, size=24),
            row(f'THE READING ON THE APPROVED PICTURE (FX5-6, moment 2 of 3; references/approved/), STATED: READ BY EYE AND DRAWN, NOT MEASURED BY A PROGRAM (a measure by colour was tried: it does not part the pool from the grass). White boxes: each body\'s two sides and foot. White bars: the two ends of its pool (the outermost dark ripple). {said_pool}. THE MEAN: {wide:.2f} (the manager\'s eye: about twice). '
                f'Beside it: take 3 whole and take 2 whole (each on a mid grey: its ground is clear). None at the game\'s size.',
                [cell(fit(shown, 900), 'FX5-6 moment 2 (approved), with the reading drawn'), cell(on_grey(take, 1060), 'TAKE 3, whole: bursting, whole, sinking'), cell(on_grey(take2, 330), 'TAKE 2, whole')], gap=16, size=24)]
    numbers = {'pool': [[n, bw, pw, round(k, 3)] for n, bw, pw, k, _, _ in pools], 'wide': round(wide, 3)}
    side = []
    for key, title, window, death in L.CASES:
        cells, said = [], []
        for m in ROT_TICKS:
            s_g, base, _ = still(os.path.join(KEYS, f'{key}-ground'), death + m, window)
            s_w, built, _ = still(os.path.join(KEYS, f'{key}-whole'), death + m, window)
            k0 = [k for k in s_w['rot']['deaths'] if k['tick'] == death][0]
            x0, y0, x1, y1 = k0['box']
            bw, bh = x1 - x0, y1 - y0
            mid = (x0 + x1) / 2
            which, alpha, t = at(m)
            p = pieces[which]
            f = wide * bw / widest
            w, h = p.width * f, p.height * f
            top = y1 - widest_row(p) * f
            out = lay(base, p, mid - w / 2, top, w, h, alpha)
            d = change(out, base).sum(axis=2) > 0
            n = int(d.sum())
            assert n > 0, (key, m, 'the still with the take laid equals the still it was laid on')
            ys, xs = np.nonzero(d)
            gw, gh = int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)
            assert abs(gw - w) <= EDGE + 1, (key, m, 'the laid piece is not as wide as claimed', gw, w)
            inside = np.zeros(d.shape, bool)
            inside[max(0, int(np.floor(y0))):int(np.ceil(y1)) + 1, max(0, int(np.floor(x0))):int(np.ceil(x1)) + 1] = True
            outside = int((d & ~inside).sum())
            differ = int((change(out, built).sum(axis=2) > 0).sum())
            assert differ > 0, (key, m, 'the take laid equals the keys as built')
            said.append(f'+{m} (t {t:.2f}): {names[which].lower()} at {alpha:.2f}, {gw}x{gh} px = {gw / bw:.2f} of the box\'s width and {gh / bh:.2f} of its height; {outside} of its {n} px outside the body\'s box; its lowest paint {ys.max() - y1:+.1f} px under the box\'s foot, its highest {y1 - ys.min():.0f} px over it; its middle {(xs.min() + xs.max()) / 2 - mid:+.1f} px from the box\'s (0 wanted)')
            cx, cy = round(mid), round((y0 + y1) / 2)
            cells.append((out, cx, cy, f'+{m}: {names[which]}' + ('' if alpha > 0.985 else f' {alpha:.2f}')))
            if m == ROT_TICKS[1] and key in ('wide-pale', 'up-dark'):
                side.append([cell(about(built, cx, cy, 130, 130), f'{title.split(" ")[0]} +{m}: TAKE 2 AS BUILT', 3), cell(about(out, cx, cy, 130, 130), f'TAKE 3 LAID ({differ} px differ)', 3)])
        numbers[key] = said
        rows.append(row(f'{title}. The death at tick {death} of a {k0["body"].replace("enemy_la1_", "").replace("_", " ")}; the body\'s box {round(bw)}x{round(bh)} px (STATED by the bodies\' painter, read by the camera of the drawn picture). MEASURED on the laid stills: ' + '; '.join(said) + '. Left: 100 percent, the game\'s size. Right: the same at 300 percent (enlarged: not the game\'s size).',
                        [cell(about(o, cx, cy, 170, 170), t) for o, cx, cy, t in cells] + [cell(about(o, cx, cy, 130, 130), t.split(":")[0] + ', at 300 percent', 3) for o, cx, cy, t in cells], gap=10, size=22))
    rows.append(row('BESIDE TAKE 2\'S KEYS AS BUILT (held in the body\'s box), the same tick of the same death, at 300 percent (enlarged: not the game\'s size). MEASURED: the two stills of each pair differ.', [c for pair in side for c in pair], gap=16, size=24))
    w = L.words('rot3')
    if w:
        rows.append(row(w, size=26))
    finish(rows, os.path.join(HERE, 'proof'), 'Dusk Knight - Look take 3 of the blight death splash low and as wide against its body as FX5-6 read on it laid on the built floor at the game size beside take 2 as built nothing cut 100 and 300 percent')
    print(json.dumps(numbers, indent=1))


if __name__ == '__main__':
    main()
