#!/usr/bin/env python3
"""THE CROWD AT THE SIZE OF THE UPRIGHT PHONE: as built beside the dark edge one step thinner. One sheet, nothing built.

The lead's row of Dec 6, 2026, 2:14 PM MT: "THE CROWD READS AS ONE DARK MASS AT THE SIZE OF THE UPRIGHT PHONE: one
sheet, as built beside the outline one step thinner at the scale of the phone alone. The dark outline is the choice of
Brandon and stays." No picture is generated.

  node src/world/bodies/dev/crowd-edge.mjs
  python3 assets-src/body-common/crowd-edge-proof.py

Reads out/work/bodies/crowd-edge/CROWD-EDGE.json and its stills: the real level of land 1 as the game draws it, a
stored ride of the repo played to the step at which the most living bodies stand in the view (found, not picked), the
whole window as built and with the trial's packs (assets-src/body-common/edge-thin-trial.py: of every body's dark edge
the part inside its contour alone). THE SCRIPT STOPS where the two stills are one picture, or are not of one state of
the rules. FOUND, not picked by eye: the band of the window, BAND of its height, and the square of CUT_L L a side
that hold the most ground points of living bodies. MEASURED on the stills, in the band and in the square: the pixels
that differ (at all, and by more than differ.SEEN, what a reader sees), the pixels in the edge's own dark (each colour within NEAR of `edge_dark_rgb`), and the mean luminance.
Writes assets-src/body-common/proof/crowd-edge.json (tests/world/bodies/crowd-edge.test.ts holds it) and one sheet.
The sizes below are the sheet's own, none a number of the game.
"""
import hashlib, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
import sheet as S
import differ as D

OUT = os.path.join(ROOT, 'out', 'work', 'bodies', 'crowd-edge')
PROOF = os.path.join(HERE, 'proof')
STEM = "Dusk Knight - The crowd as built beside the dark edge one step thinner, the real level at its fullest view"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
BAND = 0.5      # the band shown at 100 percent: this share of the window's height, its whole width
CUT_L = 3.5     # the square shown enlarged: this many L a side
ZOOM = 3
NEAR = 24       # a pixel is in the edge's dark where each of its colours is within this of the edge's, of 255
GAP = 14
GROUND, WORDS, TITLE, BOX = (24, 24, 26), (236, 236, 236), (255, 222, 150), (120, 200, 255)
WAYS = {
    'built': "AS BUILT: the dark edge of the plan's whole width, half of it inside the body's contour and half outside",
    'thin': "THE TRIAL, ONE STEP THINNER: the part inside the contour alone; nothing dark is laid outside a body",
}


def sha(path):
    return hashlib.sha256(open(path, 'rb').read()).hexdigest()


def lum(a):
    c = a.astype(np.float64) / 255.0
    lin = np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
    return lin @ np.array([0.2126, 0.7152, 0.0722])


def label(text, width, colour=WORDS, size=17):
    f = ImageFont.load_default(size=size)
    probe = ImageDraw.Draw(Image.new('RGB', (8, 8)))
    lines = S.wrap(probe, text, f, width)
    im = Image.new('RGB', (width, round(size * 1.35) * len(lines) + 2), GROUND)
    d = ImageDraw.Draw(im)
    for i, l in enumerate(lines):
        d.text((0, i * round(size * 1.35)), l, font=f, fill=colour)
    return im


def under(parts, gap=4):
    out = Image.new('RGB', (max(p.width for p in parts), sum(p.height for p in parts) + gap * (len(parts) - 1)), GROUND)
    y = 0
    for p in parts:
        out.paste(p, (0, y))
        y += p.height + gap
    return out


def beside(parts, gap=GAP):
    out = Image.new('RGB', (sum(p.width for p in parts) + gap * (len(parts) - 1), max(p.height for p in parts)), GROUND)
    x = 0
    for p in parts:
        out.paste(p, (x, 0))
        x += p.width + gap
    return out


def main():
    said = json.load(open(os.path.join(OUT, 'CROWD-EDGE.json')))
    st = said['stills']
    if st['built']['sha256'] != st['built-again']['sha256'] or st['built']['hash'] != st['thin']['hash']:
        sys.exit('STOPPED: the stills are not of one state of the rules, or the picture as built is not one picture twice')
    pics = {}
    for way in WAYS:
        path = os.path.join(ROOT, st[way]['file'])
        if sha(path) != st[way]['sha256']:
            sys.exit(f"STOPPED: {st[way]['file']} is not the still the facts name")
        pics[way] = np.asarray(Image.open(path).convert('RGB'))
    H, W = pics['built'].shape[:2]
    apart = np.abs(pics['built'].astype(np.int16) - pics['thin'].astype(np.int16)).max(axis=2)
    differ, seen = apart > 0, apart > D.SEEN
    if not seen.any():
        sys.exit('STOPPED, no sheet: the two stills set side by side are one picture')
    k = said['pxPerL']
    bodies = st['built']['crowd']['bodies']
    pts = np.array([[b['px'], b['py']] for b in bodies])
    # the band and the square that hold the most ground points (the first of the fullest, from the top and the left)
    tall, side = round(BAND * H), round(CUT_L * k)
    best = (-1, 0)
    for y0 in range(0, H - tall + 1):
        n = int(((pts[:, 1] >= y0) & (pts[:, 1] < y0 + tall)).sum())
        if n > best[0]:
            best = (n, y0)
    band_n, band_y = best
    best = (-1, 0, 0)
    step = max(1, round(k / 8))
    for y0 in range(0, H - side + 1, step):
        iny = (pts[:, 1] >= y0) & (pts[:, 1] < y0 + side)
        if int(iny.sum()) <= best[0]:
            continue
        for x0 in range(0, W - side + 1, step):
            n = int((iny & (pts[:, 0] >= x0) & (pts[:, 0] < x0 + side)).sum())
            if n > best[0]:
                best = (n, x0, y0)
    cut_n, cut_x, cut_y = best
    dark = np.array([int(said['edge']['darkRgb'][i:i + 2], 16) for i in (1, 3, 5)])
    figures = {}
    for name, (x0, y0, w, h) in {'window': (0, 0, W, H), 'band': (0, band_y, W, tall), 'square': (cut_x, cut_y, side, side)}.items():
        f = {'px': w * h, 'differPx': int(differ[y0:y0 + h, x0:x0 + w].sum()), 'seenPx': int(seen[y0:y0 + h, x0:x0 + w].sum())}
        for way in WAYS:
            cut = pics[way][y0:y0 + h, x0:x0 + w]
            f[way] = {'edgeDarkPx': int((np.abs(cut.astype(np.int16) - dark).max(axis=2) <= NEAR).sum()), 'luminance': round(float(lum(cut).mean()), 4)}
        figures[name] = f
    if figures['square']['seenPx'] == 0:
        sys.exit('STOPPED, no sheet: the two squares set side by side are one picture')

    cells, bands = [], []
    heads = {way: label(f"{WAYS[way]}. THE BAND OF THE WINDOW WITH THE MOST BODIES ({band_n} of {len(bodies)} in view), its whole width at 100 percent. In it {figures['band'][way]['edgeDarkPx']} px stand in the edge's dark, mean luminance {figures['band'][way]['luminance']:.4f}. The blue square is cut below.", W, TITLE) for way in WAYS}
    head_h = max(h.height for h in heads.values())
    for way in WAYS:
        band = Image.fromarray(pics[way][band_y:band_y + tall]).copy()
        ImageDraw.Draw(band).rectangle([cut_x, cut_y - band_y, cut_x + side - 1, cut_y - band_y + side - 1], outline=BOX, width=2)
        # the two bands stand at one height whatever their words' lines
        head = Image.new('RGB', (W, head_h), GROUND)
        head.paste(heads[way], (0, 0))
        bands.append(under([head, band]))
        g = figures['square'][way]
        sq = Image.fromarray(pics[way][cut_y:cut_y + side, cut_x:cut_x + side])
        cells.append(under([label(f"{'AS BUILT' if way == 'built' else 'THE TRIAL'}: the square with the most bodies ({cut_n}), at {ZOOM}00 percent (nearest pixel): {g['edgeDarkPx']} px in the edge's dark, mean luminance {g['luminance']:.4f}", side * ZOOM, TITLE), sq.resize((side * ZOOM, side * ZOOM), Image.NEAREST)]))
    body = under([beside(bands), beside(cells)], gap=GAP)
    framed = Image.new('RGB', (body.width + 2 * GAP, body.height + 2 * GAP), GROUND)
    framed.paste(body, (GAP, GAP))
    e, w = said['edge'], figures['window']
    lines = [
        f"THE REAL LEVEL (the lead's row of Dec 6, 2026, 2:14 PM MT): land 1 as the game draws it, the stored ride {said['ride']} played step for step, {S.WINDOWS[said['window']]} {said['width']}x{said['height']} at {k:.2f} px a L. THE STEP IS FOUND, not picked: of the ride's {said['steps']} steps, step {said['found']['step']} is the first with the most living bodies in the view ({said['found']['inView']}). Both stills are of that step and of one state of the rules; the still as built was made twice and is one picture byte for byte.",
        f"THE STEP THINNER, A TRIAL AND NOTHING BUILT: the plan's dark edge is `edge_dark_L` wide ({e['darkL']} L, {e['darkPx']:.2f} px on this window), `edge_dark_inside_L` of it inside the body's contour ({e['insideL']} L, {e['insidePx']:.2f} px) and the rest outside. PICK (game-plan/BALANCE-feel.md l.214): one step thinner is the inside part alone, a width the plan names and one pixel less at this size. Made for the sheet from the sources by {said['thin']['script']} ({said['thin']['parts']} parts of bodies, {said['thin']['files']} pictures, {said['thin']['coverageKept']:.3f} of the edge's coverage kept) and packed by the sheets' own packer into out/. The colour and the strength of the edge stay; the knight, the props, the walls, the marks and the effects are as built.",
        f"MEASURED on the two stills: {w['differPx']} of the window's {w['px']} px differ at all ({100 * w['differPx'] / w['px']:.2f} percent; the trial's pack cuts and scales each picture anew), {w['seenPx']} by more than {D.SEEN} of 255, {figures['square']['seenPx']} of them in the square. In the edge's dark (each colour within {NEAR} of {e['darkRgb']}): the window {w['built']['edgeDarkPx']} px as built, {w['thin']['edgeDarkPx']} in the trial; the band {figures['band']['built']['edgeDarkPx']} and {figures['band']['thin']['edgeDarkPx']}; the square {figures['square']['built']['edgeDarkPx']} and {figures['square']['thin']['edgeDarkPx']}. Mean luminance of the square: {figures['square']['built']['luminance']:.4f} as built, {figures['square']['thin']['luminance']:.4f} in the trial.",
        FAULT,
        "THE SHEET'S FLOOR is land 1's painted floor as the game draws it. No comparison set holds an approved key of a crowd on the phone: no picture here carries a number of the look.",
        STATUS,
    ]
    out = S.legend(framed, f"THE CROWD AT THE SIZE OF THE UPRIGHT PHONE: as built beside the dark edge one step thinner, at 100 and {ZOOM}00 percent", lines)
    os.makedirs(PROOF, exist_ok=True)
    for f in os.listdir(PROOF):
        if f.startswith(STEM):
            os.remove(os.path.join(PROOF, f))
    file = f"{STEM}, {S.WINDOWS[said['window']]}, {S.main_of()} - {out.width}x{out.height}.jpg"
    size = S.write(out, os.path.join(PROOF, file))
    record = {
        'tree': said['tree'], 'browser': said['browser'], 'drawing': said['drawing'], 'page': said['page'], 'kept': said['kept'],
        'ride': said['ride'], 'window': said['window'], 'width': W, 'height': H, 'pxPerL': round(k, 4), 'steps': said['steps'], 'found': said['found'],
        'edge': {'darkL': e['darkL'], 'insideL': e['insideL'], 'darkRgb': e['darkRgb'], 'darkPx': round(e['darkPx'], 3), 'insidePx': round(e['insidePx'], 3)},
        'thin': said['thin'], 'rulesHash': {way: st[way]['hash'] for way in WAYS}, 'stills': {way: st[way]['sha256'] for way in ('built', 'built-again', 'thin')},
        'inView': len(bodies), 'band': {'y': band_y, 'height': tall, 'bodies': band_n}, 'square': {'x': cut_x, 'y': cut_y, 'side': side, 'bodies': cut_n},
        'near': NEAR, 'figures': figures, 'sheet': file,
    }
    json.dump(record, open(os.path.join(PROOF, 'crowd-edge.json'), 'w'), indent=1)
    print(f'{file}  {size} bytes')
    for name, f in figures.items():
        print(f"MEASURED {name}: {f['differPx']} of {f['px']} px differ, {f['seenPx']} by more than {D.SEEN}; edge's dark {f['built']['edgeDarkPx']} px as built, {f['thin']['edgeDarkPx']} in the trial; luminance {f['built']['luminance']:.4f}, {f['thin']['luminance']:.4f}")


# what a fresh eye would fault, written after the sheet was looked at at its full size (the painter's word, no measure)
FAULT = ("A FRESH EYE (the painter's word after looking at this sheet at its full size; no measure; the kinds of kit/FAULTS.md): AS BUILT, `one thing reads as another`: where bodies stand shoulder to shoulder the edges of two neighbours meet into black bands as wide as a limb, "
         "and with the contact shadows the middle of the crowd reads as a dark net with brown in its holes. THE TRIAL: the black bands are gone, each body's own colours reach its rim and the crowd is lighter; but a body over a body of its own brown is told from it by a line of one pixel, in places by none "
         "(the same kind, milder), and against the floor a body is held less firmly than as built. What stays in both: the mass is of the number of bodies standing into each other, which no edge mends. "
         "TO BUILD IT AT THE PHONE ALONE (not built): the edge is baked into every key, so a thinner edge at one window's scale needs a second set of keys in the pack or the edge laid as a picture of its own again.")

if __name__ == '__main__':
    main()
