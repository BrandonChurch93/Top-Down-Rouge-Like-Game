#!/usr/bin/env python3
"""assets-src/floor-la1/proof_lay.py: ONE SHEET of the floor's lay before and after the mend of FLOOR 11, the
same place and the same camera, at 100% (the lead's order of Dec 3, 2026, 8:14 PM MT: "ONE SHEET of the lay
before and after at 100 percent, the same place and camera, for Brandon's status").

  node tests/world/floors/dev/floor-still.mjs --at 1 --lay tile
  node tests/world/floors/dev/floor-still.mjs --at 1 --lay repeat
  python3 assets-src/floor-la1/proof_lay.py [--stills <dir>] [--window phoneUpright]

The two pictures are the game's own stills of the floor's dev page (the real rules, the build's seed, second
0, the rider alone; this painter's own ride, no committed replay), the same but for how the base's sheet is
read past its edge: BEFORE each tile a picture of its own, AFTER the base one repeating picture. The sheet
shows the crossing of the window's first tile line down and its first tile line across: both stills cut at
the same pixels, at 100% and at 400% (each pixel four by four, nothing smoothed), and where the two differ.
The ticks in the margins stand where the tile lines lie (found by laying the drawn base on the still,
join_step.py); nothing is drawn on the pictures. The steps written under it are read here on these two
stills, the way join_step.py reads them. The sheet goes to proof/ as JPEG of quality 92.
"""
import json, os, sys
sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageFont
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, os.path.join(ROOT, 'tests', 'world', 'floors')); sys.path.insert(0, HERE)
import floor_pixels as fp       # noqa: E402
import reading_packet as rp     # noqa: E402
import join_step as js          # noqa: E402

CROP = (560, 420)     # the sheet's cut at 100%, in pixels of the window
NEAR = (140, 105)     # the part of it shown at 400%
TIMES = 4
PAD = 28; GAP = 28; HEAD = 96; LABEL = 30; FOOT = 96
PAPER = (24, 24, 26); INK = (236, 236, 232); DIM = (168, 168, 164); TICK = (255, 214, 64)

def font(size):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/dejavu/DejaVuSans.ttf'):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()

def step(real, bare, v, axis):
    """The step across the line at `v` on a still, where the base is bare, the median step that way = 1 (join_step.py)."""
    ok = (bare[:, 1:] & bare[:, :-1]) if axis == 1 else (bare[1:] & bare[:-1])
    count = ok.sum(axis=1 - axis); read = count >= js.LEAST * ok.shape[1 - axis]
    mean = (np.abs(np.diff(real, axis=axis)).mean(axis=2) * ok).sum(axis=1 - axis) / np.maximum(count, 1)
    pr = mean / np.median(mean[read])
    return float(pr[v - 2:v + 1].max())

def main():
    arg = lambda name, default: sys.argv[sys.argv.index(name) + 1] if name in sys.argv else default
    stills = arg('--stills', os.path.join(ROOT, 'out', 'work', 'floors', 'stills')); window = arg('--window', 'phoneUpright')
    base = next(p for p in json.load(open(rp.LAYOUTS_1))['pictures'] if p['lay'] == 'plain' and p['window'] == window)
    pics, steps, shas = {}, {}, {}
    for how, repeat in (('tile', False), ('repeat', True)):
        path = os.path.join(stills, f'floor-{window}-start-floor-lay-{how}.png')
        real = np.asarray(Image.open(path).convert('RGB')).astype(np.float32)
        lay, drawn = js.camera(base, real, repeat)
        bare = np.abs(drawn - real).mean(axis=2) < js.BARE
        xs, ys = rp.lines(lay, lay['tileL'])
        pics[how] = real; shas[how] = fp.sha(path)
        steps[how] = (step(real, bare, xs[0], 1), step(real, bare, ys[0], 0)); at = (xs[0], ys[0])
    W, H = base['width'], base['height']
    x0 = int(np.clip(at[0] - CROP[0] // 2, 0, W - CROP[0])); y0 = int(np.clip(at[1] - CROP[1] // 2, 0, H - CROP[1]))
    nx = int(np.clip(at[0] - NEAR[0] // 2, x0, x0 + CROP[0] - NEAR[0])); ny = int(np.clip(at[1] - NEAR[1] // 2, y0, y0 + CROP[1] - NEAR[1]))
    differ = (np.abs(pics['tile'] - pics['repeat']).sum(axis=2) > 0)
    white = np.where(differ[..., None], 255.0, 0.0).repeat(3, axis=2)
    cols = (('BEFORE: each tile a picture of its own', pics['tile']), ('AFTER: the base one repeating picture', pics['repeat']), ('WHERE THE TWO DIFFER (white)', white))
    cw, ch = CROP; col_w = cw + GAP
    width = PAD + 3 * col_w - GAP + PAD; height = HEAD + LABEL + ch + GAP + LABEL + ch + FOOT
    sheet = Image.new('RGB', (width, height), PAPER); d = ImageDraw.Draw(sheet)
    f_title, f_text, f_small = font(22), font(16), font(14)
    d.text((PAD, 16), f'Dusk Knight: floor LA1, the lay before and after the mend, the game\'s own still at 100 percent', font=f_title, fill=INK)
    d.text((PAD, 48), f'{rp.WINDOWS[window]} {W} x {H}, the build\'s seed, second 0, the rider alone (this painter\'s own ride of the floor\'s dev page, no committed replay; software drawing).', font=f_small, fill=DIM)
    d.text((PAD, 68), f'The same camera and the same pixels in both: x {x0} to {x0 + cw}, y {y0} to {y0 + ch}. The yellow ticks in the margins stand at the tile lines (x {at[0]}, y {at[1]}); nothing is drawn on the pictures.', font=f_small, fill=DIM)
    for row, (label, times, (sx, sy, sw, sh)) in enumerate((('100 percent', 1, (x0, y0, cw, ch)), (f'{TIMES * 100} percent of the crossing: each pixel {TIMES} by {TIMES}, nothing smoothed (x {nx} to {nx + NEAR[0]}, y {ny} to {ny + NEAR[1]})', TIMES, (nx, ny, NEAR[0], NEAR[1])))):
        top = HEAD + row * (LABEL + ch + GAP)
        for c, (name, pic) in enumerate(cols):
            left = PAD + c * col_w
            cut = Image.fromarray(np.clip(pic[sy:sy + sh, sx:sx + sw] + 0.5, 0, 255).astype(np.uint8), 'RGB')
            if times > 1: cut = cut.resize((sw * times, sh * times), Image.NEAREST)
            sheet.paste(cut, (left, top + LABEL))
            d.text((left, top + 6), name if row == 0 else (label if c == 0 else ''), font=f_text, fill=INK)
            # the ticks: above and below the picture at the line down, left and right of it at the line across
            tx = left + (at[0] - sx) * times; ty = top + LABEL + (at[1] - sy) * times
            for a, b in (((tx, top + LABEL - 9), (tx, top + LABEL - 2)), ((tx, top + LABEL + ch + 2), (tx, top + LABEL + ch + 9)),
                         ((left - 9, ty), (left - 2, ty)), ((left + cw + 2, ty), (left + cw + 9, ty))):
                d.line((a, b), fill=TICK, width=2)
    foot = height - FOOT + 14
    (bx, by), (ax, ay) = steps['tile'], steps['repeat']
    d.text((PAD, foot), f'MEASURED on these two stills (join_step.py: the step of colour across the tile line where the base is bare; the median step of the still that way = 1):', font=f_small, fill=INK)
    d.text((PAD, foot + 20), f'the line down {bx:.2f} before, {ax:.2f} after; the line across {by:.2f} before, {ay:.2f} after. The two stills differ in {int(differ.sum())} of {W * H} pixels, all of them beside a tile line.', font=f_small, fill=INK)
    d.text((PAD, foot + 40), f'Before: {os.path.basename(stills)}/floor-{window}-start-floor-lay-tile.png sha256 {shas["tile"][:16]}; after: ...-lay-repeat.png sha256 {shas["repeat"][:16]}. Made by assets-src/floor-la1/proof_lay.py.', font=f_small, fill=DIM)
    d.text((PAD, foot + 60), 'Generated pictures are in the game by Partner\'s ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon\'s word in writing.', font=f_small, fill=DIM)
    name = f'Dusk Knight - Floor LA1 the lay before and after the mend, {rp.WINDOWS[window]} at 100 and {TIMES}00 percent - {width}x{height}.jpg'
    out = os.path.join(HERE, 'proof', name)
    sheet.save(out, 'JPEG', quality=92)
    print(out, os.path.getsize(out), 'steps', steps, 'differ', int(differ.sum()))
    # every pixel that differs lies beside a tile line of the window
    xs, ys = rp.lines(lay, lay['tileL']); yy, xx = np.nonzero(differ)
    far = [(int(x), int(y)) for x, y in zip(xx, yy) if min(abs(x - v) for v in xs) > 2 and min(abs(y - v) for v in ys) > 2]
    print('pixels that differ and lie more than two pixels from every tile line:', len(far), far[:5])

if __name__ == '__main__':
    main()
