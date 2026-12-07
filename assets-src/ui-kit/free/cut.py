"""THE FALLEN KNIGHT OF DEFEAT CUT FREE OF HIS OWN GROUND: the outline, the shadow and the pool (KIT 77).

NO NET, NO MODEL. The outline is free/outline.json: two lists of points set by hand on the picked picture (the
knight with his cloak, plume and hands; his sword), and hand-set thresholds of colour that clear the grass that
still stands in the outline's innermost rim. Every colour of a piece is a px of the picked picture, px for px,
not scaled and not painted; the alpha alone is made here. (KIT 75's first outline was the answer of a net, IS-Net;
its weights carry no licence of their own that I could read, so it was dropped: RECIPE.md, KIT 77.)

  alphas()                        the knight's and the sword's alpha, the picked picture's size, 0 to 1
  piece(box, with_sword, ...)     a box of the picture under that alpha, over his shadow, over a pool if asked

THE SHADOW is no px of the picture: the outline itself, blurred, dropped a few px and laid dark under him.
THE POOL (KIT 77's trial; in the piece with the sword since KIT 78, at POOL_DARK) is a soft dark field as broad as
the box: whole inside, to nothing at the box's four sides over POOL_RIM of its shorter side, corners round.

Reads no clock and no random number. Needs Pillow and numpy.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
KIT = HERE.parent
OUTLINE = json.loads((HERE / 'outline.json').read_text())
PICKED = KIT / OUTLINE['picture']
FINE = 8                    # the outline is filled this many times finer and brought down, so its rim is smooth
SHADOW_BLUR = 5.0           # px, the Gaussian's radius
SHADOW_DROP = (2, 4)        # px right and down
SHADOW_DARK = 0.80          # its alpha where it is darkest (KIT 75 drew 0.55; the lead, 12:56 PM MT: "a step darker")
SHADOW_INK = (14, 10, 8)
EDGE = 6                    # px at a piece's four sides over which the shadow goes to nothing
POOL_RIM = 0.30             # the share of the box's shorter side over which the pool goes to nothing
POOL_DARK = 0.45            # the pool's alpha where it is whole, in the piece the game ships (the lead's ruling of
                            # Dec 6, 2026, 1:15 PM MT, after the sheet of KIT 77: "the hand outline, the shadow at 0.80,
                            # the pool at 0.45; at 0.65 I too read a dark plate on open ground")


def picked():
    return Image.open(PICKED).convert('RGB')


def step(t):
    t = np.clip(t, 0, 1)
    return t * t * (3 - 2 * t)


def grass(rgb):
    """The px the thresholds call grass (free/outline.json, `ground`)."""
    g = OUTLINE['ground']
    c = rgb.astype(np.float32)
    hi, lo = c.max(axis=2), c.min(axis=2)
    span = np.maximum(hi - lo, 1e-6)
    r, gg, b = c[..., 0], c[..., 1], c[..., 2]
    hue = np.where(hi == r, ((gg - b) / span) % 6, np.where(hi == gg, (b - r) / span + 2, (r - gg) / span + 4)) * 60
    sat = np.where(hi > 0, (hi - lo) / np.maximum(hi, 1e-6) * 255, 0)
    gilt = (hue <= g['gilt_hue_to']) & (hi >= g['gilt_value_from']) & (sat >= g['gilt_sat_from'])
    return (hue >= g['hue_from']) & (hue <= g['hue_to']) & (sat >= g['sat_from']) & (hi < g['value_under']) & ~gilt & (hi > lo)


def alphas():
    src = picked()
    w, h = src.size
    green = grass(np.asarray(src))
    side = 2 * OUTLINE['ground']['rim'] + 1
    out = []
    for name in ('knight', 'sword'):
        fine = Image.new('L', (w * FINE, h * FINE), 0)
        ImageDraw.Draw(fine).polygon([(x * FINE, y * FINE) for x, y in OUTLINE['outlines'][name]], fill=255)
        soft = fine.resize((w, h), Image.BOX)
        a = np.asarray(soft, np.float32) / 255
        inside = a >= 0.5
        deep = np.asarray(Image.fromarray((inside * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(side))) > 0
        out.append(np.where(inside & ~deep & green, 0, a).astype(np.float32))
    return out


def pool_of(w, h):
    """The pool's shape in a box: 1 inside, to nothing at the four sides, the corners round."""
    rim = min(w, h) * POOL_RIM
    x = np.minimum(np.arange(w), np.arange(w)[::-1]).astype(np.float32)[None, :] / rim
    y = np.minimum(np.arange(h), np.arange(h)[::-1]).astype(np.float32)[:, None] / rim
    far = np.sqrt(np.clip(1 - x, 0, 1) ** 2 + np.clip(1 - y, 0, 1) ** 2)      # 0 inside, 1 at a side, more in a corner
    return step(1 - far)


def piece(box, with_sword, knight, sword, dark=SHADOW_DARK, pool=0.0):
    """The piece of a box: the picture's own colours under the outline's alpha, over the shadow, over the pool."""
    a = np.maximum(knight, sword) if with_sword else knight
    whole = Image.fromarray((a * 255).round().astype(np.uint8))
    blurred = np.asarray(whole.filter(ImageFilter.GaussianBlur(SHADOW_BLUR)), np.float32) / 255
    dx, dy = SHADOW_DROP
    dropped = np.zeros_like(blurred)
    dropped[dy:, dx:] = blurred[:blurred.shape[0] - dy, :blurred.shape[1] - dx]
    x0, y0, x1, y1 = box
    s = dropped[y0:y1, x0:x1] * dark
    hh, ww = s.shape
    ramp = lambda n: step(np.minimum(np.arange(n), np.arange(n)[::-1]).astype(np.float32) / EDGE)
    s = s * ramp(hh)[:, None] * ramp(ww)[None, :]
    if pool: s = 1 - (1 - s) * (1 - pool * pool_of(ww, hh))      # the pool under the shadow, both of the one ink
    k = a[y0:y1, x0:x1]
    if k[0].max() > 0 or k[-1].max() > 0 or k[:, 0].max() > 0 or k[:, -1].max() > 0: raise SystemExit(f'the box {box} cuts the knight or his sword')
    rgb = np.asarray(picked(), np.float32)[y0:y1, x0:x1]
    alpha = k + s * (1 - k)
    colour = np.where(alpha[..., None] > 0, (rgb * k[..., None] + np.array(SHADOW_INK, np.float32) * (s * (1 - k))[..., None]) / np.maximum(alpha, 1e-6)[..., None], 0)
    return Image.fromarray(np.dstack([colour.round().clip(0, 255), (alpha * 255).round()]).astype(np.uint8), 'RGBA')
