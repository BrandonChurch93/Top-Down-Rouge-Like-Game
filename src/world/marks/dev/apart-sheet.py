"""The sheet of THE LIVE PART AGAINST A LANE'S TELL AT ITS LAST STEP (the lead's ruling of Dec 6, 2026, 11:42 AM
MT: "the fill of the live part is judged against the tell of a lane at the LAST step of the tell, where the
tell stands fullest and nearest the fill; the two must tell apart there at 100 percent on the palest and the
darkest floor, upright phone and computer"): on the palest floor (land 5) and the darkest (land 2), hand-set
on the dev page and drawn at the game's own size, nothing made larger:

    a lane's tell at its last step, with the chevrons' word | the same with no word (the band at its fullest) |
    the same lane live | F1 Boreal Sweep's fan at its tell's last step | its strike half run

    python3 apart-sheet.py --window <wide|phoneUpright> --lane <dir> --f1 <dir> --out <file.png>

`--lane` holds <land>-<window>-charge-{floor,a-100,b-100,live-a}.png (dev/chevron-still.mjs --lanes charge);
`--f1` holds <land>-<window>-F1-{filled-100,strike-50}.png (dev/sweep-still.mjs --set look --cards F1 --only
filled-100,strike-50).
PROVED before the sheet is written: every two pictures it holds differ (rows.py, refuse_equal), and the count
of pixels each pair differs in is said under it.
READ FROM THE DRAWN PICTURES and said under each (a tool's figures): the light of 255 (0.2126 R + 0.7152 G +
0.0722 B) of a place's middle colour (the median of each of R, G and B), and how far two such colours stand
apart (CIE76, the distance in L*a*b*: light alone misses a fill that differs in redness):
  the lane: its body in each tell and live (the pixels the mark changes in all three stills, clear of its
  edge, over the bare floor alone), and how many pixels of the fullest band and of the live lane differ, in the body and in all;
  the cone: the live part's fill (found from the differing pixels on the fan's middle line, where FACTS.json
  beside the stills says the beam lies: the largest piece of the differing pixels of that light), the paler
  pixels of its outer line (the 75th of 100 of the differing pixels just outside the fill), the fan's wash
  beside it (a band about it, of the pixels that do not differ), and the fan at its tell's last step on the
  very pixels the live part fills. The cone's cut is the half of the fan with the tell's edge in it.
No number of the game is typed: the cuts and the places read are set by the pixels that differ.
"""
import argparse
import json
import sys

import cv2
import numpy as np
from PIL import Image

from rows import rows

LANDS = (('LA5', 'the palest floor (land 5)'), ('LA2', 'the darkest floor (land 2)'))
# The sheet's own, in pixels of a still: the margin of a cut, how far inside a lane's edge its body is read,
# how far inside the live part's edge its fill is read, the breadth of the outer line read, the band the wash is read in.
MARGIN = 60
INSIDE = 14
EDGE = 8
LINE = 4
# How near the seed's light, of 255, a differing pixel is to be of the live part's fill.
ALIKE = 1.0
# The stretch of the beam read, as shares of its length from the apex: clear of the lord and of its round end.
FROM, TO = 0.3, 0.85
NEAR, FAR = 10, 34


def light(rgb):
    a = rgb.astype(float)
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def colour(rgb, mask):
    """The middle colour of the picture's pixels under the mask (the median of each of R, G and B)."""
    return np.median(rgb[mask].astype(float), axis=0)


def apart(c1, c2):
    """How far two colours stand apart: CIE76 (the distance in L*a*b*, sRGB, D65); about 2.3 is the least a trained eye tells on two flat fields side by side."""
    lab = lambda c: cv2.cvtColor(np.float32(c / 255).reshape(1, 1, 3), cv2.COLOR_RGB2Lab).reshape(3).astype(float)
    return float(np.linalg.norm(lab(c1) - lab(c2)))


def k(n):
    return cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * n + 1, 2 * n + 1))


def still(path):
    return np.asarray(Image.open(path).convert('RGB'))


def box(mask, shape, margin):
    ys, xs = np.nonzero(mask)
    return max(0, xs.min() - margin), min(shape[1], xs.max() + margin), max(0, ys.min() - margin), min(shape[0], ys.max() + margin)


def main():
    ap = argparse.ArgumentParser()
    for name in ('window', 'lane', 'f1', 'out'):
        ap.add_argument('--' + name, required=True)
    a = ap.parse_args()
    grid = []
    facts = json.load(open(f'{a.f1}/FACTS.json'))['stills']
    for land, floor_name in LANDS:
        # THE LANE: its tell at its last step both ways the game draws one (with the chevrons' word: a wash and the
        # chevrons; with no word: the band that fills it, at its fullest), and live.
        floor = still(f'{a.lane}/{land}-{a.window}-charge-floor.png')
        tell = still(f'{a.lane}/{land}-{a.window}-charge-a-100.png')
        full = still(f'{a.lane}/{land}-{a.window}-charge-b-100.png')
        live = still(f'{a.lane}/{land}-{a.window}-charge-live-a.png')
        marked = [np.any(im != floor, axis=2) for im in (tell, full, live)]
        differ = int(np.any(tell != live, axis=2).sum())
        differ_full = int(np.any(full != live, axis=2).sum())
        if differ == 0 or differ_full == 0 or not all(m.any() for m in marked):
            sys.exit(f'apart sheet: REFUSED: {land}, {a.window}: the lane in a tell and live are one picture')
        body = cv2.erode((marked[0] & marked[1] & marked[2]).astype(np.uint8), k(INSIDE)) == 1
        if not body.any():
            sys.exit(f'apart sheet: {land}, {a.window}: the lane has no body {INSIDE} px inside its edge')
        # Over the bare floor alone (the floor's most common colour under the body): a pale patch of the land
        # under a part of the lane would move a middle figure and say nothing of the mark.
        tones, counts = np.unique(floor[body].reshape(-1, 3), axis=0, return_counts=True)
        body &= np.all(floor == tones[counts.argmax()], axis=2)
        ct, cb, cl = colour(tell, body), colour(full, body), colour(live, body)
        lt, lb, ll, lf = light(ct), light(cb), light(cl), light(colour(floor, body))
        # Where the fullest band and the live lane differ at all: in the body, or at the edge alone.
        in_body = int((np.any(full != live, axis=2) & body).sum())
        same = 100 * (1 - in_body / int(body.sum()))
        x0, x1, y0, y1 = box(marked[0] | marked[1] | marked[2], floor.shape, MARGIN)
        cut = lambda im: Image.fromarray(im[y0:y1, x0:x1])
        row = [
            (cut(tell), f'{floor_name}: a lane\'s tell at its last step, with the chevrons\' word. Its body {lt:.1f} (the bare floor there {lf:.1f})'),
            (cut(full), f'the same lane\'s tell at its last step with no word: the band at its fullest. Its body {lb:.1f}'),
            (cut(live), f'the same lane live. Its body {ll:.1f}: {abs(ll - lt):.1f} of light and {apart(cl, ct):.1f} of colour from the tell with the word; {abs(ll - lb):.1f} and {apart(cl, cb):.1f} from the fullest band, and {same:.0f} of 100 of the body\'s pixels are the very same in both: the band at its fullest wears the live fill, and its outline and its far end are what differ'),
        ]
        # THE CONE.
        told = still(f'{a.f1}/{land}-{a.window}-F1-filled-100.png')
        struck = still(f'{a.f1}/{land}-{a.window}-F1-strike-50.png')
        changed = np.any(told != struck, axis=2)
        if not changed.any():
            sys.exit(f'apart sheet: REFUSED: {land}, {a.window}: the cone at its tell\'s last step and in its strike are one picture')
        lum_t, lum_s = light(told), light(struck)
        # The live part: the strike is half run, so the beam stands on the fan's middle line; where it lies is
        # read from the still's own facts (FACTS.json: the apex, the middle of the far edge, the beam's
        # length and breadth in L, the pixels to one L), and of that place only the pixels the two stills
        # differ in are read (a body on the beam is the same in both).
        fact = next(f for f in facts if f['land'] == land and f['window'] == a.window and f['shot'] == 'strike-50')
        ax, ay, mx, my, per = fact['apex']['x'], fact['apex']['y'], fact['mid']['x'], fact['mid']['y'], fact['pxPerL']
        reach = np.hypot(mx - ax, my - ay)
        ux, uy = (mx - ax) / reach, (my - ay) / reach
        yy, xx = np.mgrid[0:told.shape[0], 0:told.shape[1]]
        along = ((xx - ax) * ux + (yy - ay) * uy) / (fact['beamLong'] * per)
        across = np.abs((xx - ax) * -uy + (yy - ay) * ux)
        half = fact['beamWide'] * per / 2
        stretch = (along > FROM) & (along < TO)
        seed = stretch & (across < half - EDGE) & changed
        if seed.sum() < 200:
            sys.exit(f'apart sheet: {land}, {a.window}: the live part is not found on the fan\'s middle line ({int(seed.sum())} px differ there)')
        # The whole of it: the differing pixels of the seed's own light, the largest piece of them (in a tall
        # window the beam does not lie evenly about the middle line: MEASURED on the upright phone).
        alike = (changed & (np.abs(lum_s - np.median(lum_s[seed])) <= ALIKE)).astype(np.uint8)
        n, labels, stats, _ = cv2.connectedComponentsWithStats(alike)
        part = (labels == 1 + int(np.argmax(stats[1:, cv2.CC_STAT_AREA]))).astype(np.uint8)
        inside = cv2.erode(part, k(2)) == 1
        line = (cv2.dilate(part, k(LINE + 2)) == 1) & (part == 0) & changed
        band = (cv2.dilate(part, k(FAR)) == 1) & (cv2.dilate(part, k(NEAR)) == 0) & ~changed
        if inside.sum() < 200 or band.sum() < 200 or line.sum() < 20:
            sys.exit(f'apart sheet: {land}, {a.window}: the live part is not found ({int(inside.sum())} px of fill, {int(line.sum())} of line, {int(band.sum())} of wash)')
        cp, cw, cf = colour(struck, inside), colour(struck, band), colour(told, inside)
        p, w, ft, q = light(cp), light(cw), light(cf), np.percentile(lum_s[line], 75)
        # The cut: the half of the fan that holds the edge of the tell's last step (the side with more differing pixels) and the middle line.
        ex, ey, lx, ly = fact['enters']['x'], fact['enters']['y'], fact['leaves']['x'], fact['leaves']['y']
        side = lambda px, py: int((changed & (((xx - ax) * -uy + (yy - ay) * ux) * ((px - ax) * -uy + (py - ay) * ux) > 0)).sum())
        sx, sy = (ex, ey) if side(ex, ey) > side(lx, ly) else (lx, ly)
        xs_ = [ax, mx, sx]
        ys_ = [ay, my, sy, ay - np.sign(sy - ay) * half * 3]
        x0, x1 = int(max(0, min(xs_) - MARGIN * 2)), int(min(told.shape[1], max(xs_) + MARGIN))
        y0, y1 = int(max(0, min(ys_) - MARGIN)), int(min(told.shape[0], max(ys_) + MARGIN))
        cut = lambda im: Image.fromarray(im[y0:y1, x0:x1])
        row += [
            (cut(told), f'F1\'s fan at its tell\'s last step (the edge stands at the fan\'s side). The fan where the live part will lie {ft:.1f}'),
            (cut(struck), f'F1\'s strike half run. The live part\'s fill {p:.1f}: {abs(p - ft):.1f} of light and {apart(cp, cf):.1f} of colour from the fan\'s tell there, {abs(p - lt):.1f} and {apart(cp, ct):.1f} from the lane\'s tell with the word, {abs(p - lb):.1f} and {apart(cp, cb):.1f} from the lane\'s fullest band, {abs(p - w):.1f} and {apart(cp, cw):.1f} from the fan\'s wash beside it ({w:.1f}); the paler pixels of its outer line {q:.1f}. {int(changed.sum())} px differ'),
        ]
        grid.append(row)
        print(f'apart sheet: {land} {a.window}: ' + ' | '.join(cap for _, cap in row))
    rows(grid, a.out, f'THE LIVE PART AGAINST A TELL AT ITS LAST STEP, {a.window}, at the game\'s own size (nothing made larger): hand-set on the dev page (no builder writes the swept cone\'s word yet), drawn in software. Every picture proved different from every other before the sheet was written. The figures (light of 255; colour apart by CIE76, where about 2.3 is the least a trained eye tells) are read from these pictures by the tool: no test holds them.')
    im = Image.open(a.out)
    print(f'apart sheet: {a.out} {im.width}x{im.height}')


main()
