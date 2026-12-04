#!/usr/bin/env python3
"""The trail against the floor it lies on (the lead's ASK of Dec 3, 2026, 4:05 PM MT, BUILD-32B 5 (e) I.1).

    python3 assets-src/fx-trail/told.py <folder of a --four> <tick> [window]

From the five pictures of the dev page's --four (white and black floor with the ground shapes and without, and the
level as played): the share the ground shapes lay at each pixel, and the floor that would be seen without them.
  step  = how far the level's pixel stands from that floor: the CIE76 colour distance (Lab, D65)
  rough = how far the floor itself moves about that place: the root mean square distance of the floor from its own
          mean over 9x9 pixels, in the same measure
A place of the trail is NOT TOLD where step <= rough: the floor's own grain is as strong as the trail there.
The floors are parted by the floor's own colour: paving where it is pale and little green (Lab a* > 2), else grass.
The measure is the painter's own: no line of the kit names one.
"""
import json, sys
import numpy as np
from PIL import Image


def lab(rgb):
    c = rgb / 255.0
    c = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    m = np.array([[0.4124564, 0.3575761, 0.1804375], [0.2126729, 0.7151522, 0.0721750], [0.0193339, 0.1191920, 0.9503041]])
    xyz = c @ m.T / np.array([0.95047, 1.0, 1.08883])
    f = np.where(xyz > 216 / 24389, np.cbrt(xyz), (24389 / 27 * xyz + 16) / 116)
    return np.stack([116 * f[..., 1] - 16, 500 * (f[..., 0] - f[..., 1]), 200 * (f[..., 1] - f[..., 2])], axis=-1)


def box(x, r=4):
    k = 2 * r + 1
    c = np.pad(np.pad(x, r, mode='edge').cumsum(0).cumsum(1), ((1, 0), (1, 0)))
    return (c[k:, k:] - c[:-k, k:] - c[k:, :-k] + c[:-k, :-k]) / (k * k)


def read(d, tick, win='wide'):
    """The measure's fields of one --four: on (a ground shape on bare floor), a (the share laid), step, rough, paving."""
    rd = lambda which: np.asarray(Image.open(f'{d}/four-{win}-t{tick}-{which}.png').convert('RGB')).astype(np.float64)
    ww, bw, wo, bo, lv = rd('white-with'), rd('black-with'), rd('white-without'), rd('black-without'), rd('level')
    bare = (np.abs(wo - 255).max(axis=2) < 1) & (bo.max(axis=2) < 1)
    alpha = 1 - (ww - bw) / 255.0
    a = alpha.mean(axis=2)
    floor = np.clip(np.where(alpha < 0.999, (lv - bw) / np.maximum(1 - alpha, 1e-3), lv), 0, 255)
    l1, l0 = lab(lv), lab(floor)
    step = np.sqrt(((l1 - l0) ** 2).sum(axis=2))
    mean = np.stack([box(l0[..., i]) for i in range(3)], axis=-1)
    rough = np.sqrt(box(((l0 - mean) ** 2).sum(axis=2)))
    return {'on': bare & (a > 0.02), 'a': a, 'step': step, 'rough': rough, 'paving': mean[..., 1] > 2, 'floor': floor, 'level': lv,
            'facts': json.load(open(f'{d}/four-{win}-t{tick}.json'))}


def lines(d, tick, win='wide'):
    m = read(d, tick, win)
    on, a, step, rough = m['on'], m['a'], m['step'], m['rough']
    out = [f'tick {tick} {win}: listed {m["facts"].get("listed")}; pixels of a ground shape on bare floor: {int(on.sum())}; the greatest share laid {a[on].max() if on.any() else 0:.3f}']
    if not on.any():
        return out
    amax = a[on].max()
    out.append(f'  the whole trail: {int(on.sum())} px; NOT TOLD {100 * (step[on] <= rough[on]).mean():.1f}%; the weak half is {100 * (on & (a < amax / 2)).sum() / on.sum():.1f}% of it')
    for fname, fsel in (('GRASS', ~m['paving']), ('PAVING', m['paving'])):
        for name, sel in (('strong half of the band', on & fsel & (a >= amax / 2)), ('weak half (soft sides, flame tips, embers)', on & fsel & (a < amax / 2))):
            n = int(sel.sum())
            if n < 20:
                continue
            s, r = step[sel], rough[sel]
            out.append(f'  {fname}, {name}: {n} px; share laid {a[sel].mean():.3f}; floor rgb {m["floor"][sel].mean(axis=0).round().astype(int).tolist()} -> shown rgb {m["level"][sel].mean(axis=0).round().astype(int).tolist()}; '
                       f'step mean {s.mean():.1f}; the floor\'s own rough mean {r.mean():.1f}; NOT TOLD {100 * (s <= r).mean():.1f}%')
    ys, xs = np.nonzero(on)
    out.append(f'  the box of it: x {xs.min()}-{xs.max()}, y {ys.min()}-{ys.max()}')
    return out


if __name__ == '__main__':
    print('\n'.join(lines(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else 'wide')))
