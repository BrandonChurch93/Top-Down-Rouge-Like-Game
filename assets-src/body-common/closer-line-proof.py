#!/usr/bin/env python3
"""THE CAUSE MEASURED (the lead's order of Dec 7, 2026, 11:59 PM MT: "(1) at the three places, old cut against closer cut,
the lightness of the dark line and of what stands behind it, and which of the two moved the judge's number; (2) over all
eight bodies in the four windows, the dark line's mean and lightest lightness in both cuts, standing and walking").
A measure, no cure, no picture: it writes proof/closer-line.json alone.

  python3 assets-src/body-common/closer-line-proof.py --old-walk <stills> --old-stand <stills> --closer-walk <stills>
        --closer-stand <stills> --old-record <the judge's record of the old cut> [--stills-root <tree>] <body, window> ...

Each folder of stills is one run of `node src/world/bodies/dev/outline-still.mjs --judge --only <the eight> --out <folder>`
(with `--standing` for the two that stand), its TREE.txt beside it. WALKING is the judge's own still: an item that says no
speed, whose painter lays its move at tick 0 (clip.ts l.216). STANDING is the same item with speed 0. ONE KEY OF EACH, the
key of tick 0: not every key of a clip.

LIGHTNESS is the judge's own (outline-proof.py, `lum`): the relative luminance of a pixel, 0 black, 1 white.

(1) AT A PLACE the judge's sum is taken apart (outline-judge.py, `number`): for every pixel of the body's contour it reads
the darkest and the lightest ink within the plan's search (`lo`, `hi`) and the floor at the nearest pixel the body does not
cover (`floor`), and keeps the greater contrast of the two; the number is the 10th of 100 of those. Said here for each cut:
the number; over the tenth of the contour that decides it, the mean of `lo` (THE DARK LINE as the judge reads it) and of
`floor` (WHAT STANDS BEHIND IT), how far from the contour that floor pixel lies, and the still's own lightness at it with
no body laid (the laying holds the body's contact shadow, the still alone does not); and the number with ONE of the three things the sum reads taken from the other cut (the
ink, the floor's pixels, the contour), which says which of them moved it. The script holds its sum to the judge's as
closer-places-proof.py does and stops where it parts from it.

(2) OVER THE EIGHT, on the body's own stills (no floor): the dark line is where the still with the outline covers a pixel
at the plan's half and the still without it does not. Said for each body, window, pose and cut: the line's pixels, its
mean share of a pixel (how much of the floor it hides), the mean and the lightest of its OWN colour (the still on black
over its share), and, as the judge reads a line, the mean and the lightest over the contour of the darkest ink within the
search on the still on flat white.
"""
import argparse, importlib.util, json, os, sys
import numpy as np
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S  # noqa: E402

spec = importlib.util.spec_from_file_location('closer_places', os.path.join(HERE, 'closer-places-proof.py'))
C = importlib.util.module_from_spec(spec)
spec.loader.exec_module(C)
O, J = C.O, C.J
SAME = C.SAME


def parts_of(b, under, x, y):
    """What the judge's sum reads of the body laid at (x, y): each contour pixel's lo, hi and floor are made from these."""
    laid, n = C.number(b, under, x, y)
    L = O.lum(laid)
    return {'L': L, 'ink': b['ink'], 'iy': b['iy'], 'ix': b['ix'], 'contour': b['contour'], 'reach': b['reach'], 'n': n,
            'behind': O.lum(under[y:y + L.shape[0], x:x + L.shape[1]])}


def summed(ink, floor, contour):
    """The judge's sum with the ink of one laying, the floor's pixels of another and the contour of a third."""
    size = 2 * ink['reach'] + 1
    hi = ndimage.maximum_filter(np.where(ink['ink'], ink['L'], -1.0), size=size)
    lo = ndimage.minimum_filter(np.where(ink['ink'], ink['L'], 9.0), size=size)
    fl = floor['L'][floor['iy'], floor['ix']]
    c = np.maximum(O.ratio(hi, fl), O.ratio(lo, fl))[contour['contour']]
    p10 = float(np.percentile(c, 10))
    low = c <= p10
    # how far from a contour pixel the pixel lies that the floor is read at, and the still's own lightness there with no body laid
    yy, xx = np.indices(fl.shape)
    far = np.hypot(floor['iy'] - yy, floor['ix'] - xx)[contour['contour']]
    bare = floor['behind'][floor['iy'], floor['ix']][contour['contour']]
    return {'p10': p10, 'lowTenthPx': int(low.sum()), 'lineLo': float(lo[contour['contour']][low].mean()), 'floor': float(fl[contour['contour']][low].mean()),
            'floorWithNoBody': float(bare[low].mean()), 'floorAwayPx': float(far[low].mean()), 'floorAwayPxWholeContour': float(far.mean()),
            'byTheDark': float((O.ratio(lo, fl) >= O.ratio(hi, fl))[contour['contour']][low].mean())}


def line_of(run, body, window, half, search_l):
    """(2): the dark line of a body's own stills."""
    k0, a0 = run.cover(body, 'none', 'b', window)
    k, a = run.cover(body, 'pair', 'be', window)
    one = run.ones[(body, 'pair', 'be', window, 'white')]
    white = O.lum(run.pic(one))
    art, ink = a0 >= half, a >= half
    line = ink & ~art
    if not line.any():
        sys.exit(f'STOPPED: {body}, {window}: the still with the outline covers no pixel the still without it does not')
    own = O.lum(np.clip(k[line] / a[line][:, None], 0, 255))
    reach = max(1, round(search_l * one['pxPerL']))
    lo = ndimage.minimum_filter(np.where(ink, white, 9.0), size=2 * reach + 1)[art & ~ndimage.binary_erosion(art)]
    return {'linePx': int(line.sum()), 'contourPx': int(lo.size), 'share': float(a[line].mean()), 'own': float(own.mean()), 'ownLightest': float(own.max()),
            'judgeLo': float(lo.mean()), 'judgeLoLightest': float(lo.max()), 'boxPx': [int(a.shape[1]), int(a.shape[0])], 'pxPerL': one['pxPerL'], 'frames': None}


def main():
    p = argparse.ArgumentParser()
    for name in ('old-walk', 'old-stand', 'closer-walk', 'closer-stand', 'old-record'):
        p.add_argument(f'--{name}', required=True)
    p.add_argument('--stills-root', default=ROOT)
    p.add_argument('pairs', nargs='+')
    args = p.parse_args()
    runs = {('old', 'walk'): C.Run(args.old_walk), ('old', 'stand'): C.Run(args.old_stand), ('closer', 'walk'): C.Run(args.closer_walk), ('closer', 'stand'): C.Run(args.closer_stand)}
    for (cut, pose), r in runs.items():
        if r.tree != runs[(cut, 'walk')].tree or bool(r.said.get('standing')) != (pose == 'stand'):
            sys.exit(f'STOPPED: the stills named {cut}, {pose} are of another tree or of the other pose')
    record = json.load(open(os.path.join(HERE, 'proof', 'outline-judge.json')))
    was = json.load(open(args.old_record))
    settings = json.load(open(os.path.join(ROOT, 'src', 'data', 'settings.json')))
    search_l = settings[J.SEARCH]['value']
    half = float(O.plan_line('edge_contour_alpha_pct')) / 100
    old, new = runs[('old', 'walk')], runs[('closer', 'walk')]

    places = []
    for pair in args.pairs:
        body, window = pair.split(', ')
        t, t_was = record['bodies'][body]['windows'][window]['touching'], was['bodies'][body]['windows'][window]['touching']
        b_new, b_old = new.body(body, window, half, search_l), old.body(body, window, half, search_l)
        under, _ = C.still_of(args.stills_root, record, window, t['solid']['still'])
        x, y = t['atPx']
        P_new = parts_of(b_new, under, x, y)
        if abs(P_new['n'] - t['worst']) > SAME:
            sys.exit(f"STOPPED: {pair}: the closer cut at the record's place gives {P_new['n']}, the record says {t['worst']}")
        under_was, _ = C.still_of(args.stills_root, was, window, t_was['solid']['still'])
        if abs(C.number(b_old, under_was, *t_was['atPx'])[1] - t_was['worst']) > SAME:
            sys.exit(f"STOPPED: {pair}: the old cut's stills do not give the old record's number at the old record's place")
        gx, gy = x + b_new['foot']['x'], y + b_new['foot']['y']
        xo, yo = round(gx - b_old['foot']['x']), round(gy - b_old['foot']['y'])
        P_old = parts_of(b_old, under, xo, yo)
        if (xo, yo) != (x, y) or P_old['L'].shape != P_new['L'].shape:
            sys.exit(f'STOPPED: {pair}: the two cuts\' boxes do not lie pixel on pixel; one thing of the sum cannot be taken from the other cut')
        whole = {'old': summed(P_old, P_old, P_old), 'closer': summed(P_new, P_new, P_new)}
        if abs(whole['closer']['p10'] - P_new['n']) > SAME or abs(whole['old']['p10'] - P_old['n']) > SAME:
            sys.exit(f'STOPPED: {pair}: the sum taken apart is not the sum')
        swaps = {'fromOld': {'inkOfCloser': summed(P_new, P_old, P_old)['p10'], 'floorOfCloser': summed(P_old, P_new, P_old)['p10'], 'contourOfCloser': summed(P_old, P_old, P_new)['p10']},
                 'fromCloser': {'inkOfOld': summed(P_old, P_new, P_new)['p10'], 'floorOfOld': summed(P_new, P_old, P_new)['p10'], 'contourOfOld': summed(P_new, P_new, P_old)['p10']}}
        band = {}
        for cut, P, b in (('old', P_old, b_old), ('closer', P_new, b_new)):
            _, a0 = runs[(cut, 'walk')].cover(body, 'none', 'b', window)
            line = P['ink'] & ~(a0 >= half)
            band[cut] = {'linePx': int(line.sum()), 'laid': float(P['L'][line].mean()), 'laidLightest': float(P['L'][line].max()), 'behind': float(P['behind'][line].mean()), 'share': float(b['a'][line].mean()),
                         'inkDarkest': float(P['L'][P['ink']].min()), 'barePx': int((b['a'] < O.BARE).sum()), 'inkPx': int(P['ink'].sum()), 'contourPx': int(P['contour'].sum())}
        places.append({'pair': pair, 'still': t['solid']['still'], 'atPx': [x, y], 'sum': whole, 'oneThingFromTheOtherCut': swaps, 'line': band})
        print(f"{pair}: floor away {whole['old']['floorAwayPx']:.2f} -> {whole['closer']['floorAwayPx']:.2f} px (whole contour {whole['old']['floorAwayPxWholeContour']:.2f} -> {whole['closer']['floorAwayPxWholeContour']:.2f}); floor with no body {whole['old']['floorWithNoBody']:.4f} -> {whole['closer']['floorWithNoBody']:.4f}; bare px {band['old']['barePx']} -> {band['closer']['barePx']}; line share {band['old']['share']:.3f} -> {band['closer']['share']:.3f}; line laid {band['old']['laid']:.4f} -> {band['closer']['laid']:.4f}; behind line {band['old']['behind']:.4f} -> {band['closer']['behind']:.4f}")
        print(f"{pair}: {whole['old']['p10']:.3f} -> {whole['closer']['p10']:.3f}; lo {whole['old']['lineLo']:.4f} -> {whole['closer']['lineLo']:.4f}; floor {whole['old']['floor']:.4f} -> {whole['closer']['floor']:.4f}; from old with closer's ink {swaps['fromOld']['inkOfCloser']:.3f}, floor {swaps['fromOld']['floorOfCloser']:.3f}, contour {swaps['fromOld']['contourOfCloser']:.3f}; from closer with old's ink {swaps['fromCloser']['inkOfOld']:.3f}, floor {swaps['fromCloser']['floorOfOld']:.3f}, contour {swaps['fromCloser']['contourOfOld']:.3f}")

    eight = {}
    for b in new.said['bodies']:
        body = f"{b['look']}.{b['form']}"
        eight[body] = {}
        for window in new.said['windows']:
            eight[body][window] = {}
            for pose in ('stand', 'walk'):
                eight[body][window][pose] = {}
                for cut in ('old', 'closer'):
                    r = runs[(cut, pose)]
                    m = line_of(r, body, window, half, search_l)
                    m['frames'] = next(x for x in r.said['bodies'] if f"{x['look']}.{x['form']}" == body).get('frames', [])
                    eight[body][window][pose][cut] = m
    keys = ('share', 'own', 'ownLightest', 'judgeLo', 'judgeLoLightest')
    over = {pose: {cut: {k: float(np.mean([eight[b][w][pose][cut][k] for b in eight for w in eight[b]])) for k in keys} for cut in ('old', 'closer')} for pose in ('stand', 'walk')}
    for pose in over:
        print(pose, {cut: {k: round(v, 4) for k, v in over[pose][cut].items()} for cut in over[pose]})
    json.dump({'tree': S.tree(), 'old': old.tree, 'closer': new.tree, 'searchL': search_l, 'half': half, 'windows': new.said['windows'], 'places': places,
               'eight': eight, 'meanOverTheEightAndTheWindows': over}, open(os.path.join(HERE, 'proof', 'closer-line.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
