#!/usr/bin/env python3
"""The elite rim's width a side, measured: the approved elite of EN27 at a sheet's scale, and the built elite
as the game's own painter draws it on the dev page (the lead, Dec 4, 2026, 1:08 AM MT).

  python3 assets-src/body-common/rim-measure.py <elite part's folder> <EN27.png> <the wide hook strip at 1x, png>

A PLACE is a pixel of the rim that touches the body's own paint: the rim's width there is that pixel's distance
from the nearest pixel outside the figure (a distance across the line, whatever way the outline runs). The
width a side is the median over all the places; the script stops under 8 of them. No number of the game is
typed here: the rim's two colours and the Elite's length are read by name.

- EN27: the figure is its paint (alpha over half); its gold line is the paint of a gold hue that reaches the
  outside; measured in the source's px, then said at the sheet's scale (the plan's length over the figure's).
- BUILT: the first key of the strip, laid on the page's flat ground; the rim is what lies between the outside
  and the body: the dark line and the gold line of the plan's two colours. Its shadow is left out: only the
  places above the lowest gold pixel count, and the width rim to rim is taken over those rows.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import differ  # noqa: E402

LEAST = 8


def rgb(s):
    return np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], dtype=np.int16)


def near(a, colour, by):
    return np.abs(a[..., :3].astype(np.int16) - colour).max(axis=2) <= by


def widths(figure, rim):
    """The rim's width at each place: `figure` the whole figure, `rim` its rim's pixels. A place is a rim pixel with a figure neighbour that is no rim and lies deeper."""
    deep = ndimage.distance_transform_edt(figure)
    body = figure & ~rim
    touch = ndimage.binary_dilation(body, structure=np.ones((3, 3), bool)) & rim
    # the rim that reaches the outside: grown from the figure's edge through rim pixels only
    edge = figure & ~ndimage.binary_erosion(figure, structure=np.ones((3, 3), bool))
    lab, _ = ndimage.label(rim, structure=np.ones((3, 3), bool))
    outer = np.isin(lab, np.unique(lab[edge & rim])) & rim
    places = touch & outer
    return deep[places], places


def main():
    part_dir, en27, strip = sys.argv[1], sys.argv[2], sys.argv[3]
    spec = importlib.util.spec_from_file_location('elite_proof', os.path.join(part_dir, 'proof.py'))
    argv, sys.argv = sys.argv, [sys.argv[0], en27]
    P = importlib.util.module_from_spec(spec); spec.loader.exec_module(P)
    sys.argv = argv
    lines = json.load(open(os.path.join(ROOT, 'src', 'world', 'bodies', 'plan-lines.json')))['values']
    gold, dark = rgb(lines['elite_rim_gold_rgb']['value']), rgb(lines['elite_rim_dark_rgb']['value'])
    wide = lines['elite_rim_proof_desktop_px']['value']          # the Elite's length in the wide window, px

    # EN27: the gold hue is what is far brighter in red than in blue and not grey (the figure is grey, its own outline black)
    a = np.array(P.approved(en27)).astype(np.int16)
    fig = a[..., 3] > 127
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    hue = fig & (r - b > 70) & (r > 140) & (g > 80)
    w, places = widths(fig, hue)
    ys, xs = np.where(fig)
    length = (xs.max() - xs.min() + 1) if not P.UPRIGHT else (ys.max() - ys.min() + 1)
    k = wide / length
    if len(w) < LEAST:
        sys.exit(f'STOPPED: {len(w)} places on EN27, under {LEAST}')
    print(f"MEASURED {P.SHORT}, EN27's {P.TILE[P.SHORT]} figure: its gold line is {np.median(w):.2f} px a side in the source (median of {len(w)} places; quartiles {np.percentile(w, 25):.2f} to {np.percentile(w, 75):.2f}), "
          f"the figure {length} px long there: at the sheet's scale in the wide window ({wide} px, {k:.4f}) the gold line is {np.median(w) * k:.2f} px a side")
    # BUILT: the first key of the strip
    s = np.array(Image.open(strip).convert('RGB')).astype(np.int16)
    ground = s[0, 0]
    seen = np.abs(s - ground).max(axis=2) > differ.SEEN
    lab, n = ndimage.label(seen, structure=np.ones((3, 3), bool))
    boxes = ndimage.find_objects(lab)
    big = [(bx[1].start, i + 1) for i, bx in enumerate(boxes) if (bx[1].stop - bx[1].start) > wide / 2]
    first = min(big)[1]
    bx = boxes[first - 1]
    pad = 2
    cut = (slice(max(0, bx[0].start - pad), bx[0].stop + pad), slice(max(0, bx[1].start - pad), bx[1].stop + pad))
    c, figure = s[cut], (lab[cut] == first)
    is_gold = figure & near(c, gold, 40)
    lowest = np.where(is_gold.any(axis=1))[0].max()
    is_dark = figure & near(c, dark, 40)
    # the dark line lies outside the gold: a dark pixel of the figure that touches the outside or the gold from outside
    deep = ndimage.distance_transform_edt(figure)
    rim = is_gold | (is_dark & (deep <= lines['elite_rim_dark_px']['value'] + lines['elite_rim_gold_px']['value']))
    above = np.zeros_like(figure); above[:lowest + 1] = True
    w, places = widths(figure, rim)
    w = w[(places & above)[places]]
    if len(w) < LEAST:
        sys.exit(f'STOPPED: {len(w)} places on the built key, under {LEAST}')
    print(f"MEASURED {P.SHORT}, built, the first key of {os.path.basename(strip)}: the rim, dark line and gold line together, is {np.median(w):.2f} px a side "
          f"(median of {len(w)} places above the shadow; quartiles {np.percentile(w, 25):.2f} to {np.percentile(w, 75):.2f}); the plan says {lines['elite_rim_gold_px']['value']} px gold and {lines['elite_rim_dark_px']['value']} px dark")
    # the gold line alone, measured from its own outer edge: the figure without what lies outside the gold
    gold_w, gp = widths(is_gold | (figure & ~rim), is_gold)
    gold_w = gold_w[(gp & above)[gp]]
    print(f"MEASURED {P.SHORT}, built: the gold line alone is {np.median(gold_w):.2f} px a side (median of {len(gold_w)} places; quartiles {np.percentile(gold_w, 25):.2f} to {np.percentile(gold_w, 75):.2f})")
    rows = figure[:lowest + 1 + lines['elite_rim_dark_px']['value']]
    xs = np.where(rows.any(axis=0))[0]
    span = xs.max() - xs.min() + 1
    # the two ends are the rim's and not the shadow's: each end's column holds a rim pixel in those rows
    for x in (xs.min(), xs.max()):
        if not (rim[:lowest + 2, max(0, x - 1):x + 2]).any():
            sys.exit(f'STOPPED: the end at column {x} is not the rim')
    ys_all, xs_all = np.where(figure)
    print(f"MEASURED {P.SHORT}, built, the first key: {span} px wide rim to rim without its shadow; {xs_all.max() - xs_all.min() + 1} px wide with its shadow; {int(ys_all.max() - ys_all.min() + 1)} px tall with it")


if __name__ == '__main__':
    main()
