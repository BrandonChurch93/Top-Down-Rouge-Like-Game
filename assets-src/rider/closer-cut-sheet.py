#!/usr/bin/env python3
"""THE KNIGHT AT THE CLOSER VIEW ON THE IPAD, TODAY BESIDE HIS KEYS CUT AT THAT SIZE (the lead's order of Dec 6, 2026,
1:25 AM MT: `say in one mail what a second cut of his keys at the iPad's closer size would cost in megabytes and
hours, MEASURED on the pack where you can, with one pair at 100 percent (today beside the larger cut). No take`).
A SHEET, NOTHING BUILT. Run by closer-cut.sh after closer-cut.mjs and the stills:
  python3 assets-src/rider/closer-cut-sheet.py
Each floor of the stills (the palest and the darkest piece of the field): the pair at 100 percent, the same pair at 300
(every pixel thrice, nothing smoothed), the megabytes of out/work/rider/closer/cut.json under it.
The script stops with NOT PROVEN unless: the two stills are of one window, one place and one size on the glass; they
differ inside his cut; each differs from the bare field there; they are the same outside a band about him.
JPEG at the kit's quality, colour kept whole (subsampling 0): what is judged here is sharpness, and halved colour
would blur both cells alike. No number of the game is typed: the row and the sizes are read from cut.json and place.json.
"""
import importlib.util, json, os, sys
import numpy as np
from PIL import Image, ImageDraw


def _removes_nothing(path, *args, **kwargs):
    """THIS SCRIPT REMOVES NO FILE AND NO FOLDER (the prober's word of Dec 12, 2026, 9:46 PM MT; the lead's knp10 (2) of
    10:11 PM MT): where it removed one before, it now stops and names it. A COARSE STOP, set by one turning over all the
    painter's scripts and not yet read for this script alone: it is turned finer when this script is next needed."""
    import os as _os
    if _os.path.lexists(path):
        raise SystemExit(f'this script removes nothing: {path} lies there, in its way; it is moved by hand, on its owner\'s word, and never by this script')


HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
_spec = importlib.util.spec_from_file_location('ways_sheet', os.path.join(HERE, 'ways-sheet.py'))
W = importlib.util.module_from_spec(_spec); _spec.loader.exec_module(W)

WORK = os.path.join(ROOT, 'out/work/rider')
WORDS = json.load(open(os.path.join(HERE, 'closer-cut-sheet.json')))
CUT = json.load(open(os.path.join(WORK, 'closer/cut.json')))
# THE SHEET'S OWN (PICKS, none a number of the game): the cut about his ground point in L (the ways sheet's), the band
# about that cut outside which the two stills must be one, in px; the enlargement; the margins
CUT_L, BAND, BIG, M, GAP = W.CUT_L, 24, W.BIG, 24, 10
MB = 1e6


def mb(n):
    return '%.2f' % (n / MB)


def step(a, floor):
    """The mean step from a pixel to its right and lower neighbour, over the pixels that are not the bare field."""
    his = np.abs(a.astype(int) - floor.astype(int)).max(-1) > W.LEVELS
    g = a.astype(float).mean(-1)
    d = (np.abs(np.diff(g, axis=1))[:-1, :] + np.abs(np.diff(g, axis=0))[:, :-1]) / 2
    return float(d[his[:-1, :-1]].mean())


def main():
    row = str(CUT['scratch']['row'])
    place = {t: json.load(open(os.path.join(WORK, 'floor-ipad-%s/place.json' % t))) for t in ('today', 'closer')}
    a, b = place['today'], place['closer']
    for k in ('width', 'height', 'places', 'right', 'step', 'treeData'):
        if a[k] != b[k]: W.stop('the two stills are not of one %s' % k)
    w, h = a['width'], a['height']
    cost = CUT['rows'][row]
    facts = {'made': 'python3 assets-src/rider/closer-cut-sheet.py', 'row': float(row), 'window': [w, h], 'floors': []}
    for i, floor_name in enumerate(WORDS['floors']):
        at = a['right'][i]
        L = at['pxPerL']
        if abs(L - cost['windowsPxPerL']['ipad']) > 1e-6: W.stop('the still is not drawn at the measured size')
        x0, y0 = int(round(at['x'] - CUT_L[0] * L)), int(round(at['y'] - CUT_L[1] * L))
        x1, y1 = int(round(at['x'] + CUT_L[2] * L)), int(round(at['y'] + CUT_L[3] * L))
        if x0 < 0 or y0 < 0 or x1 > w or y1 > h: W.stop('his cut leaves the window on ' + floor_name)
        st = {t: W.still(os.path.join(WORK, 'floor-ipad-%s/right-%d.png' % (t, i))) for t in ('today', 'closer')}
        bare = W.still(os.path.join(WORK, 'floor-ipad-today/plain-%d.png' % i))
        cells = {t: s[y0:y1, x0:x1] for t, s in st.items()}
        field = bare[y0:y1, x0:x1]
        n = W.differ(cells['today'], cells['closer'])
        if n == 0: W.stop('the two stills are one inside his cut on ' + floor_name)
        for t in cells:
            if W.differ(cells[t], field) == 0: W.stop('%s holds no knight on %s' % (t, floor_name))
        out = (np.abs(st['today'].astype(int) - st['closer'].astype(int)).max(-1) > W.LEVELS)
        out[max(0, y0 - BAND):y1 + BAND, max(0, x0 - BAND):x1 + BAND] = False
        if out.any(): W.stop('the two stills differ away from him on ' + floor_name)
        s_a, s_b = step(cells['today'], field), step(cells['closer'], field)
        cw, ch = x1 - x0, y1 - y0
        width = 2 * M + 2 * cw * BIG + GAP
        today_l = CUT['today']['pxPerL']
        fill = {'window': 'the iPad', 'w': w, 'h': h, 'row': row, 'floor': floor_name, 'a': '%.2f' % today_l, 'b': '%.2f' % L,
                'over': '%.0f' % ((L / today_l - 1) * 100)}
        common = CUT['scratch']['sharedPackToday']
        size = sum(os.path.getsize(os.path.join(ROOT, 'public/assets/common', f)) for f in os.listdir(os.path.join(ROOT, 'public/assets/common')) if not f.endswith('.json'))
        ratio = size / common['bytesLoaded']
        rows = '   '.join('At the row %s (%.2f px a L): %s px, %s MB loaded, %s MB more.' % (r, v['pxPerL'], format(v['px'], ','), mb(v['bytesLoaded']), mb(v['more']))
                          for r, v in sorted(CUT['rows'].items(), reverse=True))
        dl = '   '.join('the row %s about %s MB more.' % (r, mb(v['more'] * ratio)) for r, v in sorted(CUT['rows'].items(), reverse=True))
        fill.update(frames=CUT['frames'], t_px=format(CUT['today']['px'], ','), t_mb=mb(CUT['today']['bytesLoaded']), rows=rows,
                    ratio='%.2f' % ratio, t_dl=mb(CUT['today']['bytesLoaded'] * ratio), dl=dl, src=CUT['sourcePxPerL']['rider'],
                    src2=CUT['sourcePxPerL']['mount-destrier'], differ=format(n, ','), s_a='%.2f' % s_a, s_b='%.2f' % s_b)
        alone = CUT['scratch']['sharedPackHisPartsAlone']
        by = lambda sheets: ' and '.join('%dx%d' % tuple(x) for x in sheets)
        fill.update(sheet_a=by(common['sheets']), sheet_b=by(alone['sheets']), sheet_more=mb(alone['more']))
        text = [(WORDS['head'], W.FH)] + [(l, W.F) for l in W.wrap(WORDS['sub'].format(**fill), W.F, width - 2 * M)]
        foot = [l for c in WORDS['cost'] for l in W.wrap(c.format(**fill), W.F, width - 2 * M)] + W.wrap(W.STATUS, W.F, width - 2 * M)
        top = M + 28 + 20 * (len(text) - 1) + 10
        height = top + 24 + 20 + ch + GAP + 24 + 22 + ch * BIG + 14 + 20 * len(foot) + M
        sheet = Image.new('RGB', (width, height), (18, 18, 22)); d = ImageDraw.Draw(sheet)
        y = M
        for l, f in text:
            d.text((M, y), l, font=f, fill=(236, 236, 240)); y += 28 if f is W.FH else 20
        y = top
        d.text((M, y), WORDS['at100'], font=W.FB, fill=(236, 200, 120)); y += 24
        mid = width // 2
        for t, x in (('today', mid - GAP // 2 - cw), ('closer', mid + GAP // 2)):
            sheet.paste(Image.fromarray(cells[t]), (x, y + 20))
        for t, x in (('today', mid - GAP // 2 - cw), ('closer', mid + GAP // 2)):
            d.text((x, y), WORDS[t + 'Short'], font=W.FB, fill=(236, 236, 240))
        y += 20 + ch + GAP
        d.text((M, y), WORDS['at300'], font=W.FB, fill=(236, 200, 120)); y += 24
        for t, x in (('today', M), ('closer', M + cw * BIG + GAP)):
            d.text((x, y), WORDS[t].format(**fill), font=W.F, fill=(236, 236, 240))
        y += 22
        for t, x in (('today', M), ('closer', M + cw * BIG + GAP)):
            sheet.paste(Image.fromarray(cells[t]).resize((cw * BIG, ch * BIG), Image.NEAREST), (x, y))
        y += ch * BIG + 14
        for l in foot:
            d.text((M, y), l, font=W.F, fill=(206, 206, 212)); y += 20
        name = WORDS['name'].format(floor=floor_name, w=width, h=height)
        path = os.path.join(HERE, 'proof', name)
        for old in os.listdir(os.path.join(HERE, 'proof')):
            if old.startswith(WORDS['name'].split(',')[0]) and floor_name in old: _removes_nothing(os.path.join(HERE, 'proof', old))
        sheet.save(path, quality=W.QUALITY, subsampling=0)
        if os.path.getsize(path) >= W.MOST: W.stop('%s is %d bytes' % (name, os.path.getsize(path)))
        facts['floors'].append({'floor': floor_name, 'file': 'proof/' + name, 'bytes': os.path.getsize(path), 'drawnPxPerL': L,
                                'cutTodayPxPerL': today_l, 'pixelsThatDiffer': n, 'probeMeanStep': {'today': s_a, 'closer': s_b}})
        print(name, os.path.getsize(path), 'differ', n, 'step', round(s_a, 2), round(s_b, 2))
    facts['cut'] = {k: CUT[k] for k in ('frames', 'today', 'rows', 'sourcePxPerL', 'windowsPxPerL', 'scratch')}
    json.dump(facts, open(os.path.join(HERE, 'proof', 'closer-cut.json'), 'w'), indent=1)


if __name__ == '__main__':
    main()
