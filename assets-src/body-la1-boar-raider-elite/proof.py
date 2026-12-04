#!/usr/bin/env python3
"""The proof of an elite and its rim (proof/), from the strips and the stills that
src/world/bodies/dev/still.mjs wrote under out/work/bodies/ and the approved picture of the elite versions.

Run: node src/world/bodies/dev/still.mjs --seed <seed> --at <second>
     python3 assets-src/<the part>-elite/proof.py <approved EN27 sheet>

One sheet (JPEG, quality 92), a row a window (wide, iPad, upright phone, sideways phone), each on the strips'
own flat ground:
  1. the approved elite of EN27 (this body's tile, the white round it made clear), scaled so that the side that
     stands for the body's length is the Elite's drawn length in that window's pixels (the rim outside it);
  2. the elite as the game draws it alone, walking: four moments at 100 percent (the window's own pixels);
  3. the first of those at 300 percent (nearest pixel), where the rim's two lines can be counted;
  4. where the level's still of that window holds this elite: the place round it at 100 percent and its
     middle at 300 percent.
No size is typed: the pixels a L are read from out/work/bodies/FACTS.json, the length from this part's
part.json, and which side stands for it from keys.json. The pictures hold no word.
"""
import json, os, sys
import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'body-common'))
import differ  # noqa: E402  (the proof that two stills set side by side are two pictures)
import sheet as S  # noqa: E402  (the approved figure at the plan's length, and the legend on the picture)
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
NAME = os.path.basename(HERE)
OUT = os.path.join(ROOT, 'out/work/bodies')
PROOF = os.path.join(HERE, 'proof')
PART = json.load(open(os.path.join(HERE, 'part.json')))
SPEC = json.load(open(os.path.join(HERE, 'keys.json')))
SHORT = NAME.split('-', 2)[2]
PAD = 16
ZOOM = 3
LABELS = {'wide': 'wide', 'ipad': 'iPad', 'phoneUpright': 'upright phone', 'phoneSideways': 'sideways phone'}
# EN27's four tiles as shares of the sheet: which one holds this body (left, top, right, bottom)
TILES = {'boar-raider-elite': (0.0, 0.0, 0.5, 0.5), 'gargoyle-hound-elite': (0.5, 0.0, 1.0, 0.5)}


def save(im, what, legend=()):
    """A sheet of proof/: under its legend (the title, `legend` a line a thing, the tree; body-common/sheet.py)."""
    os.makedirs(PROOF, exist_ok=True)
    im = S.legend(im, what, list(legend))
    name = f'Dusk Knight - {what} - {im.width}x{im.height}.jpg'
    for old in os.listdir(PROOF):
        if old.startswith(f'Dusk Knight - {what} - '):
            os.remove(os.path.join(PROOF, old))
    path = os.path.join(PROOF, name)
    S.write(im, path)
    print(f'{name}  {os.path.getsize(path)} bytes')


def approved(path):
    """This body's tile of EN27, trimmed to its paint, the sheet's white made clear; and the paint's size."""
    im = Image.open(path).convert('RGBA')
    l, t, r, b = TILES[SHORT]
    tile = np.array(im.crop((int(l * im.width), int(t * im.height), int(r * im.width), int(b * im.height))))
    # the sheet's own clear margin is no paint (it reads as black under its alpha: counted as paint, it kept the
    # whole tile and the figure stood at about four fifths of the plan's length; the lead, Dec 4, 2026, 12:03 AM MT)
    paint = (tile[..., :3].min(axis=2) < 244) & (tile[..., 3] > 0)
    ys, xs = np.where(paint)
    tile = tile[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    # clear the white that the paint does not enclose: what a flood from the border reaches
    from scipy import ndimage
    white = tile[..., :3].min(axis=2) >= 244
    lab, _ = ndimage.label(white)
    border = set(lab[0]) | set(lab[-1]) | set(lab[:, 0]) | set(lab[:, -1])
    border.discard(0)
    tile[np.isin(lab, list(border)), 3] = 0
    return Image.fromarray(tile, 'RGBA')


UPRIGHT = 'heightPx' in SPEC['reference']
TILE = {'boar-raider-elite': 'top left', 'gargoyle-hound-elite': 'top right'}


def beside(ref, f, ground, got):
    """The approved figure at the plan's length in the window of the still `f`, proven within 1 px (sheet.at_length); its measure is kept in `got` for the legend."""
    want = PART['size']['L'] * f['pxPerL']
    fig, px = S.at_length(ref, want, UPRIGHT, ground, f"{SHORT}, {f['window']}")
    got[f['window']] = (px, want)
    return fig


def legend_first(got):
    side = 'height' if UPRIGHT else 'width'
    said = ', '.join(f'{LABELS[w]} {px} px for {want:.1f} px' for w, (px, want) in got.items())
    return (f"FIRST FIGURE OF EACH ROW AT 100 PERCENT, NOT BUILT: the approved elite of EN27 (the {TILE[SHORT]} figure of the approved picture EN27), cut to its paint and scaled so that "
            f"its painted {side}, from its outermost painted pixel to its outermost with EN27's gold rim, is the plan's {PART['size']['L']} L in that window. MEASURED on the figure as it lies here: {said}. "
            f"The built body's own {PART['size']['L']} L is its keys' {side} without the rim: its rim and its shadow lie outside it.")


def legend_rows(facts, after=''):
    said = ', '.join(f"{label} ({next(s['pxPerL'] for s in facts['stills'] if s.get('window') == w and s.get('painter') == 'on'):.2f} px a L)" for w, label in LABELS.items()
                     if any(s.get('window') == w and s.get('painter') == 'on' for s in facts['stills']))
    return f'ROWS, top to bottom: {said}, each at 100 percent of its window{after}.'


def same_rows(got, rows):
    """Which of a sheet's rows at 100 percent are one picture: MEASURED on the rows themselves (the first rows of `rows`, a window each, in the order of `got`)."""
    ws, out = list(got), []
    for i, a in enumerate(ws):
        for j in range(i + 1, len(ws)):
            if differ.measure(rows[i], rows[j]) == (0, 0):
                out.append(f'the row of the {LABELS[a]} and the row of the {LABELS[ws[j]]}')
    if not out:
        return 'MEASURED on this sheet: no two of its rows at 100 percent are one picture.'
    return ('MEASURED on this sheet: ' + '; '.join(out) + ' are one and the same picture, pixel for pixel. That is right and no fault of the sheet: the two windows have one count of pixels a L, '
            'and on the flat ground the body alone is drawn by that count only.')


BUILT = "BUILT: every figure but the approved one (the first of each row at 100 percent) is drawn by the game's own painter of this body from this tree's frames, on the dev page's flat ground (src/world/bodies/dev): no level, no knight, no effect."


def main():
    facts = json.load(open(os.path.join(OUT, 'FACTS.json')))
    ref = approved(sys.argv[1])
    upright = UPRIGHT
    rows, got, inlevel = [], {}, False
    walk_ms = next(s['moments'] for s in facts['stills'] if s.get('part') == PART['part'] and s.get('strip') == 'walk' and s.get('zoom') == 1)
    walks = {}
    for window, label in LABELS.items():
        f = next((s for s in facts['stills'] if s.get('window') == window and s.get('painter') == 'on'), None)
        if f is None:
            continue
        px = f['pxPerL']
        walk = Image.open(os.path.join(OUT, f'strip-{window}-{SHORT}-walk-1x.png')).convert('RGB')
        walks[label] = walk
        big = Image.open(os.path.join(OUT, f'strip-{window}-{SHORT}-walk-{ZOOM}x.png')).convert('RGB')
        big = big.crop((0, 0, big.width // len(walk_ms), big.height))   # the first key alone
        g = walk.getpixel((0, 0))
        want = PART['size']['L'] * px
        r = beside(ref, f, g, got)
        cell = Image.new('RGB', (r.width + 2 * PAD, walk.height), g)
        cell.paste(r, (PAD, (walk.height - r.height) // 2), r)
        parts = [cell, walk, big]
        mine = [e for e in f.get('elitesInView', []) if e['body'] == PART['looks'][0]['look']]
        if mine:
            inlevel = True
            on = Image.open(os.path.join(OUT, f'level-{window}-on.png')).convert('RGB')
            # the body stands on its place and rises from it: the middle of the look is half its length up
            cx = on.width / 2 + mine[0]['x'] * px
            cy = on.height / 2 + mine[0]['y'] * px - (want / 2 if upright else want / 4)
            half = int(want * 1.5)
            x0 = int(min(max(cx - half, 0), on.width - 2 * half)); y0 = int(min(max(cy - half, 0), on.height - 2 * half))
            parts.append(on.crop((x0, y0, x0 + 2 * half, y0 + 2 * half)))
            q = int(want * 0.75)
            x1 = int(min(max(cx - q, 0), on.width - 2 * q)); y1 = int(min(max(cy - q, 0), on.height - 2 * q))
            parts.append(on.crop((x1, y1, x1 + 2 * q, y1 + 2 * q)).resize((2 * q * ZOOM, 2 * q * ZOOM), Image.NEAREST))
        h = max(p.height for p in parts)
        row = Image.new('RGB', (sum(p.width for p in parts) + PAD * (len(parts) + 1), h + 2 * PAD), (24, 24, 24))
        x = PAD
        for p in parts:
            row.paste(p, (x, PAD + (h - p.height) // 2))
            x += p.width + PAD
        rows.append(row)
    # the four windows side by side: the measure of each pair is said (body-common/differ.py). Two windows of one
    # px a L (the two phones) may rightly give one picture, so this does not stop the sheet.
    labels = list(walks)
    for i, a in enumerate(labels):
        for b in labels[i + 1:]:
            differ.said(walks[a], walks[b], f'{SHORT}, the walk with the rim: {a} and {b}')
    sheet = Image.new('RGB', (max(r.width for r in rows), sum(r.height for r in rows)), (24, 24, 24))
    y = 0
    for r in rows:
        sheet.paste(r, (0, y))
        y += r.height
    f0 = next(s for s in facts['stills'] if s.get('painter') == 'on')
    body = ' '.join(w.capitalize() for w in SHORT.split('-')[:-1])
    level = f' and in the level second {round(f0["clockS"])} seed {f0["seed"]}' if any(e['body'] == PART['looks'][0]['look'] for s in facts['stills'] for e in (s.get('elitesInView') or [])) else ''
    save(sheet, f'{body} elite with the rim in the four windows beside EN27 at the game size, walking at 100 and {ZOOM}00 percent{level}', [
        legend_rows(facts),
        legend_first(got),
        same_rows(got, rows),
        f"COLUMNS after the first figure: the walk's keys at 100 percent ({S.moments(walk_ms)}); the first of them at {ZOOM}00 percent, nearest pixel"
        + (f"; then, where an elite of this body stands in the level at second {round(f0['clockS'])} of seed {f0['seed']}, a cut of the level round it at 100 percent and a closer one at {ZOOM}00 percent (the game's own window, painter on)." if inlevel else '.'),
        BUILT,
    ])


if __name__ == '__main__':
    main()
