#!/usr/bin/env python3
"""What the approved land picture says of its light, read from its pixels (kit/04-LOOK.md section 5: direction,
temperature, fill and rim are UNKNOWN until read from the approved land pictures; work/SAMPLE-MAP.md 1.9).

  python3 tests/world/light/dev/read-land.py <the land picture> [<a still of the game> ...] [--json <file>]

It reads, and decides nothing:
  1. THE KEY'S DIRECTION, ON THE STONE. A block of stone shows its lit faces to the key and its shaded faces
     away from it. The picture is cut into lit stone (light, little colour) and grey of any lightness (little
     colour); for every lit stone pixel, the grey a short reach away is read by the direction it lies in. The
     direction in which the grey beside lit stone is darkest is where the shaded faces lie, which is where the
     shadows fall on the page; the key comes from across it. (The GROUND beside stone is read too, and printed:
     in a land whose paths of pale earth run beside its stones it says the paths, not the shadows.)
  2. THE TEMPERATURE. The mean colour of the lit stone and of the shaded stone, each as red over blue; lit over
     shaded, channel by channel, says how much warmer the key is than the fill.
  3. THE GROUND BESIDE STONE over the ground far from any stone, channel by channel, in its darkest direction.
  4. THE GROUND'S COLOUR: the mean and the median of the grass and of the ochre, in the picture's own numbers
     (sRGB bytes) and in linear light.
A still of the game handed after it is read for 4 alone, so that the two can be laid side by side.
Every figure is of ONE picture, by thresholds this file names; it is a reading, not a rule.
"""
import json, sys
import numpy as np
from PIL import Image

# The thresholds of the cut (of this reader, on bytes 0..255; none is a number of the game).
STONE_MIN_LIGHT = 150      # a stone pixel is at least this light ...
STONE_MAX_CHROMA = 45      # ... and has at most this much colour (max - min)
SHADE_MAX_LIGHT = 110      # a shaded stone pixel is at most this light, with little colour
GRASS_MIN_GREEN_OVER_BLUE = 30
REACH_PX = 14              # how far beside a stone the ground is read
DIRECTIONS = 16


def lin(c):
    c = c / 255.0
    return np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)


def cut(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    mx, mn = np.maximum(np.maximum(r, g), b), np.minimum(np.minimum(r, g), b)
    light = (r + g + b) / 3
    stone = (light >= STONE_MIN_LIGHT) & (mx - mn <= STONE_MAX_CHROMA)
    shade = (light <= SHADE_MAX_LIGHT) & (light >= 35) & (mx - mn <= 25)
    grass = (g - b >= GRASS_MIN_GREEN_OVER_BLUE) & (g >= r - 6) & ~stone
    ochre = (r - b >= 45) & (r > g + 6) & (light >= 70) & ~stone
    return stone, shade, grass, ochre, light


def colour(a, mask):
    if mask.sum() == 0:
        return None
    px = a[mask].astype(float)
    mean = px.mean(axis=0)
    return {
        'pixels': int(mask.sum()), 'share': round(float(mask.mean()), 4),
        'mean_srgb': [round(float(v), 1) for v in mean],
        'median_srgb': [round(float(v), 1) for v in np.median(px, axis=0)],
        'mean_linear': [round(float(v), 4) for v in lin(px).mean(axis=0)],
        'red_over_blue': round(float(mean[0] / max(mean[2], 1e-6)), 3),
    }


def read(path, land):
    a = np.asarray(Image.open(path).convert('RGB'))
    stone, shade, grass, ochre, light = cut(a)
    ground = grass | ochre
    out = {'file': path.split('/')[-1], 'size': [int(a.shape[1]), int(a.shape[0])],
           'whole': colour(a, np.ones(a.shape[:2], bool)), 'grass': colour(a, grass), 'ochre': colour(a, ochre),
           'ground': colour(a, ground)}
    if not land:
        return out
    out['stone_lit'] = colour(a, stone)
    out['stone_shaded'] = colour(a, shade)
    if out['stone_lit'] and out['stone_shaded']:
        out['lit_over_shaded_linear'] = [round(x / max(y, 1e-6), 2) for x, y in zip(out['stone_lit']['mean_linear'], out['stone_shaded']['mean_linear'])]
    # 1 and 3: the ground beside stone, by direction (x right, y down, as the picture lies)
    h, w = stone.shape
    gl = lin(a.astype(float)).mean(axis=2)
    far = ground.copy()
    near_any = np.zeros_like(stone)
    rows = []
    r_, g_, b_ = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    grey = (np.maximum(np.maximum(r_, g_), b_) - np.minimum(np.minimum(r_, g_), b_) <= STONE_MAX_CHROMA) & (light >= 35)
    faces = []
    for k in range(DIRECTIONS):
        ang = 2 * np.pi * k / DIRECTIONS
        dx, dy = int(round(np.cos(ang) * REACH_PX)), int(round(np.sin(ang) * REACH_PX))
        # ground pixel p such that p - (dx, dy) is stone: the ground lies (dx, dy) from the stone
        src = np.zeros_like(stone)
        ys, xs = slice(max(dy, 0), h + min(dy, 0)), slice(max(dx, 0), w + min(dx, 0))
        yo, xo = slice(max(-dy, 0), h + min(-dy, 0)), slice(max(-dx, 0), w + min(-dx, 0))
        src[ys, xs] = stone[yo, xo]
        mg = src & grey
        faces.append({'towards_deg': round(float(np.degrees(ang)), 1), 'pixels': int(mg.sum()), 'grey_linear': round(float(gl[mg].mean()), 4) if mg.sum() else None})
        m = src & ground
        near_any |= m
        rows.append({'towards_deg': round(float(np.degrees(ang)), 1), 'dx': dx, 'dy': dy, 'pixels': int(m.sum()),
                     'ground_linear': round(float(gl[m].mean()), 4) if m.sum() else None,
                     'rgb_linear': [round(float(v), 4) for v in lin(a[m].astype(float)).mean(axis=0)] if m.sum() else None})
    grown = np.zeros_like(stone)
    R = REACH_PX * 3
    ys_, xs_ = np.nonzero(stone[::4, ::4])
    for y, x in zip(ys_ * 4, xs_ * 4):
        grown[max(0, y - R):y + R, max(0, x - R):x + R] = True
    far &= ~grown
    open_l = float(gl[far].mean()) if far.sum() else None
    open_rgb = lin(a[far].astype(float)).mean(axis=0) if far.sum() else None
    got = [r for r in rows if r['ground_linear'] is not None]
    dark = min(got, key=lambda r: r['ground_linear'])
    lightest = max(got, key=lambda r: r['ground_linear'])
    # the mean direction of darkness on the stone: each direction weighed by how much darker than the mean of
    # all directions its grey is
    fg = [f for f in faces if f['grey_linear'] is not None]
    mid = sum(f['grey_linear'] for f in fg) / len(fg)
    vx = sum(max(0.0, mid - f['grey_linear']) * np.cos(np.radians(f['towards_deg'])) for f in fg)
    vy = sum(max(0.0, mid - f['grey_linear']) * np.sin(np.radians(f['towards_deg'])) for f in fg)
    n = float(np.hypot(vx, vy)) or 1.0
    out['stone_faces'] = {'reach_px': REACH_PX, 'by_direction': faces, 'mean_linear': round(mid, 4),
                          'darkest': min(fg, key=lambda f: f['grey_linear']), 'lightest': max(fg, key=lambda f: f['grey_linear'])}
    out['beside_stone'] = {
        'reach_px': REACH_PX, 'by_direction': rows, 'open_ground_linear': round(open_l, 4),
        'open_ground_rgb_linear': [round(float(v), 4) for v in open_rgb],
        'darkest': dark, 'lightest': lightest,
        'shadows_fall_towards': {'x': round(vx / n, 3), 'y': round(vy / n, 3), 'deg': round(float(np.degrees(np.arctan2(vy, vx))) % 360, 1)},
        'shadow_over_open_linear': [round(float(x / max(y, 1e-6)), 3) for x, y in zip(dark['rgb_linear'], open_rgb)],
    }
    return out


def main():
    argv = sys.argv[1:]
    js = None
    if '--json' in argv:
        i = argv.index('--json'); js = argv[i + 1]; del argv[i:i + 2]
    if not argv:
        print(__doc__); sys.exit(2)
    res = {'made': 'python3 tests/world/light/dev/read-land.py', 'thresholds': {'STONE_MIN_LIGHT': STONE_MIN_LIGHT, 'STONE_MAX_CHROMA': STONE_MAX_CHROMA, 'SHADE_MAX_LIGHT': SHADE_MAX_LIGHT, 'REACH_PX': REACH_PX, 'DIRECTIONS': DIRECTIONS},
           'land': read(argv[0], True), 'stills': [read(p, False) for p in argv[1:]]}
    L = res['land']; b = L['beside_stone']
    sf = L['stone_faces']
    print(f"{L['file']}: on the stone, the shaded faces lie towards x {b['shadows_fall_towards']['x']}, y {b['shadows_fall_towards']['y']} ({b['shadows_fall_towards']['deg']} deg, x right and y down); darkest grey at {sf['darkest']['towards_deg']} deg ({sf['darkest']['grey_linear']}), lightest at {sf['lightest']['towards_deg']} deg ({sf['lightest']['grey_linear']})")
    print(f"  ground beside stone: darkest at {b['darkest']['towards_deg']} deg, lightest at {b['lightest']['towards_deg']} deg; darkest over open ground, linear r g b: {b['shadow_over_open_linear']}")
    print(f"  stone lit {L['stone_lit']['mean_srgb']} (red over blue {L['stone_lit']['red_over_blue']}), shaded {L['stone_shaded']['mean_srgb']} (red over blue {L['stone_shaded']['red_over_blue']}); lit over shaded, linear: {L['lit_over_shaded_linear']}")
    for q in [L] + res['stills']:
        print(f"  {q['file'][:70]}: grass {q['grass']['mean_srgb'] if q['grass'] else None} share {q['grass']['share'] if q['grass'] else 0}; ochre {q['ochre']['mean_srgb'] if q['ochre'] else None} share {q['ochre']['share'] if q['ochre'] else 0}; ground {q['ground']['mean_srgb'] if q['ground'] else None}; whole {q['whole']['mean_srgb']}")
    if js:
        with open(js, 'w') as f:
            json.dump(res, f, indent=1); f.write('\n')


main()
