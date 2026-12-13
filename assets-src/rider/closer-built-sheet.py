#!/usr/bin/env python3
"""THE CLOSER CUT, BUILT: THE KNIGHT IN THE GAME'S OWN STILLS OF THE FOUR WINDOWS AT THE START OF THE LEVEL'S VIEW,
THE PACK AS MAIN HOLDS IT BESIDE THE PACK WITH THE CLOSER CUT (the lead's order of Dec 6, 2026, 1:53 AM MT).
Run after the two rides (RECIPE.md, `The closer cut, BUILT`), each a `node src/world/rider/dev/proof.mjs --zoom <the start> --still <step>`
with its own base of packs, into out/work/rider/closer-today/ and out/work/rider/closer-cut/:
  python3 assets-src/rider/closer-built-sheet.py
A window: the pair at 100 percent, then the same pair at 300 (every pixel thrice, nothing smoothed).
The script stops with NOT PROVEN unless, in every window: the two stills are of one window, one step and tick of the
rules, one place of the rider and one size on the glass; the two packs say the two cuts; the stills differ inside his
cut. What differs outside a band about his cut is counted and said, not hidden.
JPEG at the kit's quality, colour kept whole. No number of the game is typed: sizes are read from the rides' level.json
and the packs' pack.json.
"""
import glob, json, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
WORK = os.path.join(ROOT, 'out/work/rider')
RUNS = (('today', 'closer-today', 'assets-today'), ('closer', 'closer-cut', 'assets-closer'))
NAME = "Dusk Knight - The knight at the start of the level's view, the pack of main beside the closer cut built, the game's own stills of the four windows at 100 and 300 percent"
STATUS = "Generated pictures are in the game by Partner's ruling of Dec 4, 2026. Nothing of the game is sold, listed on a store or given a copyright line before Brandon's word in writing."
# THE SHEET'S OWN (PICKS, none a number of the game): the cut about his ground point in L (left, up, right, down), the
# band about it in px, the enlargement, the margins, the JPEG's quality (the kit's)
CUT_L, BAND, BIG, M, GAP, QUALITY = (1.0, 1.25, 1.0, 0.45), 24, 3, 24, 10, 92


def stop(why):
    print('NOT PROVEN: ' + why); sys.exit(1)


def font(size, bold=False):
    for p in ('/usr/share/fonts/truetype/dejavu/DejaVuSans%s.ttf' % ('-Bold' if bold else ''),):
        if os.path.exists(p): return ImageFont.truetype(p, size)
    return ImageFont.load_default()


def step(a):
    """The mean step from a pixel to its right and lower neighbour: a measure of sharpness of a cell."""
    g = a.astype(float).mean(-1)
    return float((np.abs(np.diff(g, axis=1))[:-1, :] + np.abs(np.diff(g, axis=0))[:, :-1]).mean() / 2)


def main():
    level = {t: json.load(open(os.path.join(WORK, d, 'level.json'))) for t, d, _ in RUNS}
    pack = {t: json.load(open(os.path.join(WORK, b, 'common/pack.json'))) for t, _, b in RUNS}
    cut = {t: pack[t]['parts']['rider']['pxPerL'] for t in pack}
    if pack['today']['parts']['mount-destrier']['pxPerL'] != cut['today'] or pack['closer']['parts']['mount-destrier']['pxPerL'] != cut['closer']: stop('his two parts are not cut alike')
    if not cut['closer'] > cut['today']: stop('the closer pack does not cut him larger')
    if 'closer' in pack['today']['parts']['rider'] or 'closer' not in pack['closer']['parts']['rider']: stop('the packs do not say the word as they should')
    facts = dict(made='python3 assets-src/rider/closer-built-sheet.py', cutPxPerL=cut,
                 sheetOfThePack={t: [[s['width'], s['height']] for s in pack[t]['sheets']] for t in pack}, windows={})
    rows = []
    for key, a in level['today']['windows'].items():
        b = level['closer']['windows'][key]
        for k in ('width', 'height', 'step', 'tick'):
            if a[k] != b[k]: stop(f'{key}: the two stills are not of one {k}')
        for k in ('x', 'y', 'pxPerL'):
            if abs(a['rider'][k] - b['rider'][k]) > 1e-9: stop(f'{key}: the rider does not stand at one {k}')
        w, h, L, x, y = a['width'], a['height'], a['rider']['pxPerL'], a['rider']['x'], a['rider']['y']
        x0, y0, x1, y1 = (int(round(v)) for v in (x - CUT_L[0] * L, y - CUT_L[1] * L, x + CUT_L[2] * L, y + CUT_L[3] * L))
        if x0 < 0 or y0 < 0 or x1 > w or y1 > h: stop(f'{key}: his cut leaves the window')
        st = {t: np.asarray(Image.open(os.path.join(ROOT, level[t]['windows'][key]['file'])).convert('RGB')) for t in level}
        if st['today'].shape != (h, w, 3) or st['closer'].shape != (h, w, 3): stop(f'{key}: a still is not the window')
        diff = np.any(st['today'] != st['closer'], axis=-1)
        inside = int(diff[y0:y1, x0:x1].sum())
        if not inside: stop(f'{key}: the two stills are one picture inside his cut')
        far = diff.copy(); far[max(0, y0 - BAND):y1 + BAND, max(0, x0 - BAND):x1 + BAND] = False
        cells = {t: st[t][y0:y1, x0:x1] for t in st}
        facts['windows'][key] = dict(name=a['name'], window=[w, h], step=a['step'], tick=a['tick'], drawnPxPerL=L,
                                     timesTheCut={t: L / cut[t] for t in cut}, cut=[x0, y0, x1, y1], pixelsThatDifferInside=inside,
                                     pixelsThatDifferOutsideTheBand=int(far.sum()), meanStep={t: step(cells[t]) for t in cells})
        rows.append((a['name'], w, h, L, cells))
    # the page
    f, fb, fs = font(20), font(22, True), font(16)
    cw = max(c['today'].shape[1] for *_, c in rows); width = M * 2 + cw * 2 + GAP + cw * BIG * 2 + GAP * 2
    says = [f"The game's own stills (the rider's level page, the ride {os.path.basename(level['today']['replay']) if isinstance(level['today'].get('replay'), str) else 'of the record'}, step {rows and facts['windows'][next(iter(facts['windows']))]['step']}, the field begun at the start of the level's view), one a window.",
            f"TODAY: the pack as main holds it, his two parts cut at {cut['today']:.2f} px a L and drawn larger than cut. CLOSER CUT: the pack built on this tree with the word size.closer, both cut at {cut['closer']:.2f} px a L.",
            "Each row: the pair at 100 percent of the window, then the same pair at 300 percent (every pixel thrice, nothing smoothed). Nothing is laid by the sheet's script; no take, no key changed."]
    head = M + 34 + 26 * len(says) + 10
    heights = [26 + 22 + c['today'].shape[0] * BIG + GAP for *_, c in rows]
    page = Image.new('RGB', (width, head + sum(heights) + 30 + M), (18, 18, 20)); d = ImageDraw.Draw(page)
    d.text((M, M), "The knight at the start of the level's view: the pack of main beside the closer cut, built", font=fb, fill=(240, 240, 240))
    for i, s in enumerate(says): d.text((M, M + 34 + 26 * i), s, font=fs, fill=(205, 205, 205))
    y = head
    for (name, w, h, L, cells), hh in zip(rows, heights):
        k = [k for k, v in facts['windows'].items() if v['name'] == name][0]; t = facts['windows'][k]['timesTheCut']
        d.text((M, y), f"{name} {w}x{h}: he is drawn at {L:.2f} px a L: today {t['today']:.2f} times his cut, the closer cut {t['closer']:.2f} times", font=f, fill=(240, 240, 240))
        x = M
        for big in (1, BIG):
            for tname, word in (('today', 'TODAY'), ('closer', 'CLOSER CUT')):
                im = Image.fromarray(cells[tname])
                if big > 1: im = im.resize((im.width * big, im.height * big), Image.NEAREST)
                d.text((x, y + 26), f'{word}, {big * 100} percent', font=fs, fill=(205, 205, 205))
                page.paste(im, (x, y + 48)); x += cw * big + GAP
        y += hh
    d.text((M, y + 4), STATUS, font=fs, fill=(170, 170, 170))
    out = os.path.join(HERE, 'proof'); 
    for old in glob.glob(os.path.join(out, NAME + '*')): _removes_nothing(old)
    file = f'{NAME} - {page.width}x{page.height}.jpg'
    page.save(os.path.join(out, file), quality=QUALITY, subsampling=0)
    facts['sheet'] = dict(file='proof/' + file, bytes=os.path.getsize(os.path.join(out, file)))
    json.dump(facts, open(os.path.join(out, 'closer-built.json'), 'w'), indent=1)
    print(json.dumps(facts, indent=1))


if __name__ == '__main__':
    main()
