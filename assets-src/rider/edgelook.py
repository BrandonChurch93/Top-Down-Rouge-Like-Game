"""THE LEGS, A LOOK (the lead's order of Dec 4, 2026, 4:19 PM MT): two cures of the dark edge on a thin dark limb, by
the bake's script, for a sheet. NOTHING BUILT: build-rig.py calls this only when RIDER_EDGE_LOOK names a cure, and
refuses that in the clone itself (legs-look.sh bakes each cure in a thrown-away copy of the tree).

The fault (the lead's words): `a dark edge of 0.0207 lengths on both sides of a thin dark limb leaves little of the
limb's own paint`: half of that edge lies inside the paint (edge_dark_inside_L).

  thin   the dark edge lies wholly outside the paint where the body under it is thin: its inner half is not laid,
         the outer half stays where it is (so the envelope is the ruled one and the plan's outer limit is kept).
         `Thin` is paint that a disc of `thin.halfWidthEdges` widths of the dark edge cannot enter.
  warm   the dark edge is drawn in a warm dark brown where the paint under it is darker than `warm.darkUnder`
         (relative luminance of the paint within one edge's width of the contour); width and place as ruled.

The levers lie in legs-look.json: the painter's picks for the look, no number of the game.
"""
import json, math, os
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
MARKS = json.load(open(os.path.join(HERE, 'legs-look.json')))
CURES = ('thin', 'warm')


def luminance(rgb):
    u = rgb / 255
    v = np.where(u <= .04045, u / 12.92, ((u + .055) / 1.055) ** 2.4)
    return .2126 * v[..., 0] + .7152 * v[..., 1] + .0722 * v[..., 2]


def soft(share, px):
    """One soft change along the edge, no speckle (as build-rig.py does for the fine tips)."""
    return np.clip(ndimage.uniform_filter(share.astype(float), size=2 * int(math.ceil(px)) + 1), 0, 1)


def dark_under(im, m, near, edge):
    """The share (0 to 1) by which the paint under the edge counts as dark: its relative luminance within one edge's
    width of the contour, by the nearest paint, against `warm.darkUnder`; one soft change along the edge."""
    a = m.astype(float)
    sigma = edge / 2
    cover = np.maximum(ndimage.gaussian_filter(a, sigma), 1e-6)
    paint = np.stack([ndimage.gaussian_filter(im[..., c].astype(float) * a, sigma) / cover for c in range(3)], -1)
    lum = luminance(paint)[near[0], near[1]]
    at = MARKS['warm']['darkUnder']
    return soft(np.clip((at - lum) / (at / 4) + .5, 0, 1), edge)


def cure(name, im, m, s, near, fine, band, inside, outside, dark):
    """(the dark band's share of each pixel, the dark's colour: one colour or one a pixel). `m` the paint, `s` the
    signed distance to the contour (inside positive), `near` the nearest paint pixel of every pixel, `fine` the fine
    tips' share, `band` build-rig.py's own band; `inside` and `outside` the two halves of the dark edge in pixels."""
    edge = inside + outside
    if name.startswith('thin'):
        r = MARKS['thin']['halfWidthEdges'] * edge
        deep = ndimage.distance_transform_edt(m) > r                       # where a disc of that radius lies whole in the paint
        entered = ndimage.distance_transform_edt(~deep) <= r if deep.any() else np.zeros_like(m)   # what that disc covers
        thin = soft((m & ~entered)[near[0], near[1]], edge)
        if 'dark' in name:                                                 # on the dark paint alone (the warm cure's own test)
            thin = thin * dark_under(im, m, near, edge)
        if 'half' in name:                                                 # the inner half laid at a share, not gone
            thin = thin * MARKS['thin']['halfShare']
        cd = band(s, -outside, inside * (1 - thin)) * (1 - fine) + band(s, 0, inside) * fine
        return cd, dark
    if name == 'warm':
        cd = band(s, -outside, inside) * (1 - fine) + band(s, 0, inside) * fine
        w = dark_under(im, m, near, edge)[..., None]
        h = MARKS['warm']['rgb'].lstrip('#')
        brown = np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float)
        return cd, dark * (1 - w) + brown * w
    raise SystemExit(f'RIDER_EDGE_LOOK={name}: no such cure; the cures are {CURES}')
